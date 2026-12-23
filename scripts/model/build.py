"""
Builds the uncompressed brain model from the downloaded sources (see README.md).

Usage: python -I scripts/model/build.py <work-folder> <out.glb> [stage ...]
Stages: cortex deep stem cerebellum. Each stage saves its meshes in <work-folder>/stages, so one part can be
rebuilt alone; the GLB is always written from all saved stages.

All geometry stays in the scanner space of one person (sub-MSC01, millimetres, x right, y front, z up)
until export, where it becomes glTF space: x = left, y = up, z = front, brain length = 2 units.
"""
import gc
import sys
from pathlib import Path

import h5py
import nibabel as nib
import numpy as np
from nibabel.freesurfer import read_annot, read_geometry
from scipy import ndimage

# `python -I` ignores the script's own folder, so add only that folder explicitly.
sys.path.insert(0, str(Path(__file__).resolve().parent))
import meshkit as mk  # noqa: E402

WORK = Path(sys.argv[1]).resolve()
SUBJECT, ATLAS, STAGES = WORK / 'src-msc01', WORK / 'src-allen', WORK / 'stages'

# ---- What each region is made of ------------------------------------------------------------------------------

# FreeSurfer "aparc" (Desikan-Killiany) gyral labels. The paracentral lobule holds both motor and somatosensory
# leg areas, so it is divided by the FreeSurfer BA_exvivo maps (see `region_scores`), as is the premotor strip,
# which stays in the frontal lobe's own mesh.
CORTEX = {
    'frontal-lobe': ['caudalmiddlefrontal'],
    'prefrontal-cortex': ['superiorfrontal', 'rostralmiddlefrontal', 'parsopercularis', 'parstriangularis',
                          'parsorbitalis', 'lateralorbitofrontal', 'medialorbitofrontal', 'frontalpole'],
    'motor-cortex': ['precentral'],
    'parietal-lobe': ['superiorparietal', 'inferiorparietal', 'supramarginal', 'precuneus'],
    'somatosensory-cortex': ['postcentral'],
    'temporal-lobe': ['superiortemporal', 'middletemporal', 'inferiortemporal', 'bankssts', 'fusiform',
                      'parahippocampal', 'entorhinal', 'temporalpole', 'transversetemporal'],
    'occipital-lobe': ['lateraloccipital', 'lingual', 'cuneus', 'pericalcarine'],
    'insula': ['insula'],
    'cingulate-cortex': ['caudalanteriorcingulate', 'rostralanteriorcingulate', 'posteriorcingulate', 'isthmuscingulate'],
}
# FreeSurfer "aseg" voxel labels: (labels, blur in mm, triangle target).
DEEP = {
    'thalamus': ([10, 49], 1.3, 7000),
    'hippocampus': ([17, 53], 1.2, 9000),
    'amygdala': ([18, 54], 1.2, 4000),
    'basal-ganglia': ([11, 12, 13, 26, 50, 51, 52, 58], 1.1, 14000),
    'ventricles': ([4, 5, 14, 15, 43, 44], 0.9, 14000),
}
ASEG_CALLOSUM, ASEG_STEM, ASEG_VENTRAL_DC = [251, 252, 253, 254, 255], [16], [28, 60]
ASEG_CEREBELLUM = [7, 8, 46, 47]
# Allen Human Reference Atlas 3D (2020) labels.
ALLEN_HYPOTHALAMUS = [10467, 10468, 10473, 10483, 10495]
ALLEN_MIDBRAIN = [12181, 12195, 12247, 12251, 12292, 12305, 12330, 12369]
ALLEN_PONS = [12405, 12416, 12354, 12768]
ALLEN_MEDULLA = [12535, 12538, 12600, 12741, 12826]

CORTEX_TRIANGLES, WHITE_TRIANGLES, STEM_TRIANGLES = 112_000, 46_000, 14_000
CEREBELLUM_BASE = 15_000  # before the mesh is cut along the folia, which gives about six times as many

MIDLINE = 2.0  # x of the midline of this person's brain in scanner space (mm)
BORDER_ROUNDS = 90  # smoothing of the region labels along the cortex; more rounds give gentler borders
WHITE_BLUR = 1.6  # mm; rounds the paper-thin crests of the scanned white matter surface

# Cerebellar folia are drawn, not scanned (see `folia_angle`): spacing and depth in mm, and the deeper named
# fissures as steps of 360/64 degrees up (+) or down (-) from the rearmost point, with their extra depth in mm.
FOLIA_WIDTH, FOLIA_DEPTH, FOLIA_STEPS = 1.9, 0.85, 64
FOLIA_SHOULDER = 0.2  # where the round top of a fold meets the groove, as a share of the fold width
FISSURES = {'precentral': (17, 0.9), 'primary': (11, 1.7), 'posterior superior': (5, 1.1), 'horizontal': (-1, 1.7),
            'prebiventer': (-8, 1.3), 'secondary': (-14, 1.1)}

# ---- Reading ------------------------------------------------------------------------------------------------


def volume(path):
    """Loads a volume and its voxel-to-scanner matrix."""
    image = nib.load(path)
    return np.asarray(image.dataobj), image.affine


def surface(hemi, name):
    """Loads a FreeSurfer surface and moves it from FreeSurfer's own space to scanner space."""
    verts, faces = read_geometry(SUBJECT / f'{hemi}.{name}')
    header = nib.load(SUBJECT / 'orig.mgz').header
    matrix = header.get_vox2ras() @ np.linalg.inv(header.get_vox2ras_tkr())
    return mk.apply_affine(matrix, verts.astype(float)), faces.astype(np.int64)


def warp(points, name):
    """
    Moves points through an ITK composite transform file (affine + dense displacement).
    Note the ITK convention: the file that resamples image A onto B moves POINTS from B to A.
    """
    flip = np.array([-1, -1, 1])  # ITK works in LPS, everything here is RAS
    points = points * flip
    with h5py.File(SUBJECT / f'sub-MSC01_{name}_mode-image_xfm.h5') as file:
        group = file['TransformGroup']
        for key in sorted(group, key=int, reverse=True):  # ITK applies the last transform first
            kind = group[key]['TransformType'][0].decode()
            if kind.startswith('Composite'):
                continue
            fixed, values = group[key]['TransformFixedParameters'][...], group[key]['TransformParameters']
            if kind.startswith('Affine'):
                matrix, shift = values[:9].reshape(3, 3), values[9:12]
                points = (points - fixed) @ matrix.T + shift + fixed
            else:
                size = fixed[:3].astype(int)
                field = values[...].reshape(*size[::-1], 3)
                index = (points - fixed[3:6]) @ fixed[9:18].reshape(3, 3) / fixed[6:9]
                points = points + np.stack([
                    ndimage.map_coordinates(field[..., k], index[:, ::-1].T, order=1, mode='nearest') for k in range(3)], 1)
    return points * flip


def to_mni(points):
    """Moves points from the person's scanner space to MNI space."""
    return warp(points, 'from-MNI152NLin2009cAsym_to-T1w')


def save(stage, meshes):
    """Stores one stage's meshes: name -> (positions, normals, openness, faces)."""
    STAGES.mkdir(exist_ok=True)
    flat = {f'{name}|{k}': part for name, mesh in meshes.items() for k, part in enumerate(mesh)}
    np.savez(STAGES / f'{stage}.npz', **flat)
    print(stage, {name: len(mesh[3]) for name, mesh in meshes.items()}, flush=True)


def shaded(verts, faces, occluders, reach, normals=None):
    """Adds normals and baked ambient occlusion to a mesh."""
    normals = mk.vertex_normals(verts, faces) if normals is None else normals
    openness = mk.ambient_occlusion(verts, normals, occluders, reach)
    return verts, normals, mk.diffuse(openness, faces, 1), faces


# ---- Stages ---------------------------------------------------------------------------------------------------


def region_scores(hemi, verts, faces):
    """
    Returns (regions + 1 'none' column) scores per full-resolution vertex, softened so borders become smooth curves.
    """
    codes, _, names = read_annot(SUBJECT / f'{hemi}.aparc.annot')
    names = [n.decode() for n in names]
    areas, _, area_names = read_annot(SUBJECT / f'{hemi}.BA_exvivo.annot')
    area_names = [n.decode() for n in area_names]
    region = np.full(len(codes), len(CORTEX))
    for k, parts in enumerate(CORTEX.values()):
        region[np.isin(codes, [names.index(p) for p in parts])] = k
    order = list(CORTEX)
    # The insula label runs on under the brain toward the midline; that strip belongs to the orbital cortex there.
    stray = (region == order.index('insula')) & (np.abs(verts[:, 0] - MIDLINE) < 20)
    region[stray] = order.index('prefrontal-cortex')

    def nearness(wanted):
        """Returns a smooth map that is high on and around the named Brodmann areas."""
        return mk.diffuse(np.isin(areas, [area_names.index(a) for a in wanted]).astype(float), faces, 60)

    motor, sensory, premotor = (nearness(a) for a in (
        ['BA4a_exvivo', 'BA4p_exvivo'], ['BA1_exvivo', 'BA2_exvivo', 'BA3a_exvivo', 'BA3b_exvivo'], ['BA6_exvivo']))
    paracentral = codes == names.index('paracentral')
    region[paracentral] = np.where(sensory > motor + premotor, order.index('somatosensory-cortex'), order.index('motor-cortex'))[paracentral]
    region[np.isin(codes, [names.index('superiorfrontal'), names.index('rostralmiddlefrontal')]) & (premotor + motor > 0.5)] = order.index('frontal-lobe')
    # No groove marks the front edge of the premotor strip, so replace its ragged outline by one gentle curve.
    front, rest = order.index('prefrontal-cortex'), order.index('frontal-lobe')
    behind = mk.diffuse(np.isin(region, [rest, order.index('motor-cortex')]).astype(float), faces, 300) > 0.45
    split = np.isin(region, [front, rest])
    region[split] = np.where(behind, rest, front)[split]
    return mk.diffuse(np.eye(len(CORTEX) + 1)[region], faces, BORDER_ROUNDS)


def cortex():
    """Cortical regions (outer 'pial' surface) and the white matter surface under them."""
    regions, white = {name: [] for name in CORTEX}, []
    for hemi in ('lh', 'rh'):
        verts, faces = surface(hemi, 'pial.T2')
        faces = mk.outward(verts, faces)
        verts = mk.taubin(verts, faces, 10)
        normals, scores = mk.diffuse(mk.vertex_normals(verts, faces), faces, 4), region_scores(hemi, verts, faces)
        v, f = mk.decimate(verts, faces, CORTEX_TRIANGLES)
        match = mk.matching_vertices(v, mk.vertex_normals(v, f), verts, normals)
        v, n, grey, f = shaded(v, f, [(v, f)], 16, normals[match])
        # Scores are averaged around each kept vertex, as taking single vertices would make the border zigzag.
        local = mk.diffuse(mk.diffuse(scores, faces, 6)[match], f, 4)
        attrs, parts = mk.split_by_score(np.column_stack([v, n, grey]), f, local)
        attrs = mk.smooth_borders(attrs, parts)
        for k, name in enumerate(CORTEX):
            regions[name].append((attrs[:, :3], attrs[:, 3:6], attrs[:, 6], parts[k]))
        white.append(white_matter(hemi))
    save('cortex', {name: join(parts) for name, parts in {**regions, 'white-matter': white}.items()})


def white_matter(hemi):
    """
    White matter of one hemisphere with soft, rounded crests. The scanned surface has crests thinner than a
    millimetre that look like crumpled paper, so its inside is filled, blurred a little and cut again at equal volume.
    The brainstem and hypothalamus are cleared with a margin: two almost coinciding surfaces would show as specks.
    """
    verts, faces = surface(hemi, 'white')
    mask, affine = mk.mask_from_surface(verts, mk.outward(verts, faces), 0.5)
    aseg, scan = volume(SUBJECT / 'aseg.mgz')
    others = stem_mask(aseg, scan) | hypothalamus_mask(aseg, scan)
    grid = np.linalg.inv(scan) @ affine
    near = ndimage.distance_transform_edt(~others) * abs(scan[0, 0])
    mask &= ndimage.affine_transform(near, grid[:3, :3], grid[:3, 3], mask.shape, order=1, cval=99) > 1.6
    mask = ndimage.binary_opening(mask, ndimage.generate_binary_structure(3, 3))  # drop slivers left by the cut
    fine, tri = mk.largest_parts(*mk.surface_from_mask(mask, affine, WHITE_BLUR, step=0.5, rounds=15))
    v, f = mk.largest_parts(*mk.decimate(fine, tri, WHITE_TRIANGLES))
    normals = mk.vertex_normals(fine, tri)
    return shaded(v, f, [(v, f)], 16, normals[mk.matching_vertices(v, mk.vertex_normals(v, f), fine, normals)])


def join(parts):
    """Joins several (positions, normals, grey, faces) pieces into one mesh and drops unused vertices."""
    start = np.cumsum([0] + [len(p[0]) for p in parts])
    faces = np.vstack([p[3] + s for p, s in zip(parts, start)])
    pos, nor, grey = (np.concatenate([p[k] for p in parts]) for k in range(3))
    pos, faces, used = mk.compact(pos, faces)
    nor = nor[used] / np.linalg.norm(nor[used], axis=1, keepdims=True)
    return pos, nor, np.clip(grey[used], 0, 1), faces


def callosum_mask(aseg, affine):
    """
    Returns the corpus callosum mask. FreeSurfer labels only a slab a few millimetres wide around the midline, so
    the fibres are followed sideways through labelled white matter, staying near the midline profile. The plate is
    widest in the middle and rounds off toward its front and back ends.
    """
    voxel = abs(affine[0, 0]) or 0.8
    seed = np.isin(aseg, ASEG_CALLOSUM)
    profile = seed.any(0)  # FreeSurfer volumes: axis 0 runs left-right, axis 1 top-down, axis 2 back-front
    column = np.flatnonzero(profile.any(0))
    for front in column[len(column) // 4: -len(column) // 4]:  # the label also holds the top of the fornix: cut it off
        profile[profile[:, front].argmax() + int(6 / voxel):, front] = False
    seed &= profile
    middle = np.argwhere(seed)[:, 0].mean()
    allowed = np.isin(aseg, [2, 41]) | seed
    reach = ndimage.distance_transform_edt(~profile) * voxel
    side = np.abs(np.arange(aseg.shape[0]) - middle) * voxel
    front = np.arange(aseg.shape[2]) * voxel  # axis 2 runs back to front
    ends = front[profile.any(0)]
    along = (front - ends.mean()) / (np.ptp(ends) / 2 + 3)
    edge = side[:, None] / (13 * np.sqrt(np.clip(1 - along**2, 1e-6, 1)))[None]  # 0 at the midline, 1 at the rim
    allowed &= (reach[None] <= 0.5) & (edge[:, None] < 1)
    return ndimage.binary_closing(ndimage.binary_propagation(seed, mask=allowed), iterations=5)


def deep():
    """Structures inside the hemispheres."""
    aseg, affine = volume(SUBJECT / 'aseg.mgz')
    solids = {}
    for name, (labels, blur, target) in DEEP.items():
        mask = np.isin(aseg, labels)
        if name == 'ventricles':
            mask &= ~exposed_ventricle(aseg)
        solids[name] = simplified(mask, affine, blur, target)
    solids['corpus-callosum'] = simplified(callosum_mask(aseg, affine), affine, 1.8, 7000)
    solids['hypothalamus'] = simplified(hypothalamus_mask(aseg, affine), affine, 1.1, 4000)
    save('deep', {name: shaded(*mesh, [mesh], 14) for name, mesh in solids.items()})


def simplified(mask, affine, blur, target):
    """Smooth closed surface of a mask, without stray fragments, reduced to a triangle target."""
    return mk.decimate(*mk.largest_parts(*mk.surface_from_mask(mask, affine, blur), 0.06), target)


def allen_at(points):
    """Looks up Allen atlas labels at points given in the person's scanner space."""
    atlas, affine = volume(ATLAS / 'annotation_full.nii.gz')
    index = np.round(mk.apply_affine(np.linalg.inv(affine), to_mni(points))).astype(int)
    return atlas[tuple(np.clip(index, 0, np.array(atlas.shape) - 1).T)]


def exposed_ventricle(aseg):
    """Returns ventricle voxels so close to the outside of the brain that they would show as a blue speck."""
    outside = ndimage.binary_opening(np.isin(aseg, [0, 24]))
    return np.isin(aseg, [14, 15]) & ndimage.binary_dilation(outside, iterations=4)


def hypothalamus_mask(aseg, affine):
    """Hypothalamus from the Allen atlas, moved onto this person and kept clear of ventricle, thalamus and callosum."""
    where = np.argwhere(ndimage.binary_dilation(np.isin(aseg, ASEG_VENTRAL_DC + [14, 10, 49]), iterations=14))
    mask = np.zeros(aseg.shape, bool)
    mask[tuple(where.T)] = np.isin(allen_at(mk.apply_affine(affine, where.astype(float))), ALLEN_HYPOTHALAMUS)
    mask &= ~np.isin(aseg, [14, 10, 49, 13, 52, 16, 4, 43])
    # The floor of the third ventricle is hypothalamus: fill the part taken away from the ventricle.
    return mask | (exposed_ventricle(aseg) & (aseg == 14))


def stem_labels(aseg, affine):
    """Returns candidate brainstem voxels, their positions and which of them are midbrain, pons and medulla."""
    where = np.argwhere(np.isin(aseg, ASEG_STEM + ASEG_VENTRAL_DC))
    points = mk.apply_affine(affine, where.astype(float))
    labels = allen_at(points)
    return where, points, [np.isin(labels, group) for group in (ALLEN_MIDBRAIN, ALLEN_PONS, ALLEN_MEDULLA)]


def stem_mask(aseg, affine):
    """Returns the whole brainstem including the cerebral peduncles, which FreeSurfer files under "ventral DC"."""
    where, _, (mid, _, _) = stem_labels(aseg, affine)
    base = np.isin(aseg, ASEG_STEM)
    mask = base.copy()
    mask[tuple(where[mid].T)] = True
    return ndimage.binary_opening(mask, iterations=1) | base


def stem():
    """Midbrain, pons and medulla: one smooth brainstem cut by two planes fitted to the Allen atlas labels."""
    aseg, affine = volume(SUBJECT / 'aseg.mgz')
    _, points, (mid, pons, med) = stem_labels(aseg, affine)
    verts, faces = simplified(stem_mask(aseg, affine), affine, 1.4, STEM_TRIANGLES)

    def plane(upper, lower):
        """Least-squares plane separating two point sets: returns (unit normal pointing up, offset)."""
        a, b = points[upper], points[lower]
        near = 9.0
        gap = (a[:, 2].min() + b[:, 2].max()) / 2
        a, b = a[np.abs(a[:, 2] - gap) < near], b[np.abs(b[:, 2] - gap) < near]
        both = np.vstack([a, b])
        scatter = np.cov(a.T) + np.cov(b.T)
        normal = np.linalg.solve(scatter, a.mean(0) - b.mean(0))
        normal[0] = 0  # keep the cut symmetric
        normal /= np.linalg.norm(normal)
        height, is_up = both @ normal, np.r_[np.ones(len(a)), np.zeros(len(b))]
        order = np.argsort(height)
        errors = np.cumsum(is_up[order]) + (1 - is_up).sum() - np.cumsum(1 - is_up[order])
        return normal, height[order][errors.argmin()]

    (n1, d1), (n2, d2) = plane(mid, pons), plane(pons, med)
    print('stem planes', n1, d1, n2, d2)
    s1, s2 = verts @ n1 - d1, verts @ n2 - d2
    solid = shaded(verts, faces, [(verts, faces)], 14)
    # Two separate cuts keep each border an exact plane.
    attrs, top = mk.split_by_score(np.column_stack(solid[:3]), faces, np.stack([s1, -s1], 1))
    lower = attrs[:, :3] @ n2 - d2
    attrs, rest = mk.split_by_score(attrs, top[1], np.stack([lower, -lower], 1))
    out = {}
    for name, part, lids in (('midbrain', top[0], [(-n1)]), ('pons', rest[0], [n1, -n2]), ('medulla', rest[1], [n2])):
        v, f, used = mk.compact(attrs[:, :3], part)
        pieces = [(v, attrs[used, 3:6], attrs[used, 6], f)]
        ends = mk.cap_loops(v, f, lids[0])
        for lid in lids:
            # Each open end lies on one plane: keep the lid triangles that belong to this one.
            level = d1 if np.allclose(np.abs(lid), np.abs(n1)) else d2
            up = n1 if level == d1 else n2
            lv, lf = np.vstack([v, ends[0]]), ends[1]
            on = np.abs(lv[lf].mean(1) @ up - level) < 0.6
            if on.any():
                cv, cf, _ = mk.compact(lv, lf[on])
                turn = np.cross(cv[cf[0, 1]] - cv[cf[0, 0]], cv[cf[0, 2]] - cv[cf[0, 0]]) @ lid
                pieces.append((cv, np.tile(lid, (len(cv), 1)), np.full(len(cv), 0.85), cf if turn > 0 else cf[:, ::-1]))
        out[name] = join(pieces)
    save('stem', out)


def hinge_offset(points):
    """Returns how far behind and above the cerebellar hinge (see `folia_angle`) each point lies, in mm."""
    side = np.sqrt((points[:, 0] - MIDLINE + 2) ** 2 + 36) - 6
    return -17 + 0.42 * side - points[:, 1], points[:, 2] + 21 + 0.10 * side


def folia_angle(points):
    """
    Returns the direction of each point around the "hinge" of the cerebellum, in turns (0 = straight back, + = up).

    Real folia are leaves of a fan: at the midline they radiate from the roof of the fourth ventricle, and toward the
    sides they bend forward and meet at the middle cerebellar peduncle. A left-right axis through these places is
    that hinge, and lines of equal angle on the surface follow the course of the folia. A slow wobble keeps the
    lines from looking machine-made.
    """
    x, y, z = points.T
    back, up = hinge_offset(points)
    angle = np.arctan2(up, back) / (2 * np.pi)
    wobble = np.sin(x / 9 + y / 14 + 1) + np.sin(x / 15 - z / 8 + 2) + 0.6 * np.sin(x / 5.5 + z / 11 + y / 9)
    return angle + 0.0035 * wobble


def folia_gradient(points, normals):
    """Returns how `folia_angle` changes along the surface, in steps per mm: (direction of steepest change, speed)."""
    def slope(axis):
        """Change of the angle per mm along one axis, ignoring the jump where the angle wraps around."""
        step = np.eye(3)[axis] * 0.05
        change = folia_angle(points + step) - folia_angle(points - step)
        return (change - np.round(change)) / 0.1

    gradient = np.stack([slope(k) for k in range(3)], 1) * FOLIA_STEPS
    gradient -= np.einsum('ij,ij->i', gradient, normals)[:, None] * normals
    speed = np.maximum(np.linalg.norm(gradient, axis=1), 1e-6)
    return gradient / speed[:, None], speed


def folia_split(faces, speed):
    """
    Returns how often the basic folia must be halved at each vertex (as a fraction) to be about FOLIA_WIDTH wide.
    It follows from how fast the angle changes along the surface.
    """
    return np.clip(np.log2(1 / (FOLIA_WIDTH * np.maximum(mk.diffuse(speed, faces, 100), 1e-3))), -3, 3)


def folia_level(split):
    """Turns the fractional `folia_split` into (whole halvings, 0..1 progress of the next halving)."""
    level = np.floor(split)
    blend = np.clip((split - level - 0.3) / 0.4, 0, 1)
    return level, blend**2 * (3 - 2 * blend)


def nearest_line(cycles):
    """Returns the closest fold line (groove bottom or groove shoulder) to positions counted in folds."""
    lines = np.stack([np.round(cycles - at) + at for at in (0, FOLIA_SHOULDER, 1 - FOLIA_SHOULDER)])
    return np.take_along_axis(lines, np.abs(lines - cycles).argmin(0)[None], 0)[0]


def folia_lines(turn, split):
    """
    For mesh edges, given both ends' angle in steps (n, 2) and their mean split, returns the fold line crossing each
    edge nearest its middle: (position 0..1 along the edge, NaN when none). Lines run along the bottom of every
    groove and along both of its shoulders, so the mesh follows the folia instead of cutting across them.
    """
    level, blend = folia_level(split)
    scale = 2 ** (level + (blend > 0))
    a, b = turn[:, 0] * scale, turn[:, 1] * scale
    middle = (a + b) / 2
    best = np.full(len(a), np.nan)
    for shift in (0, FOLIA_SHOULDER, 1 - FOLIA_SHOULDER):
        line = np.round(middle - shift) + shift
        with np.errstate(divide='ignore', invalid='ignore'):
            t = (line - a) / (b - a)
        inside = (t > 1e-6) & (t < 1 - 1e-6) & (np.abs(turn[:, 0] - turn[:, 1]) < FOLIA_STEPS / 4)
        best = np.where(inside & ~(np.abs(best - 0.5) <= np.abs(t - 0.5)), t, best)
    return best


def folia_depth(points, turn, split):
    """
    Returns the drawn groove depth (mm) from the angle in steps and the split at each point.

    Grooves sit at whole steps of `folia_angle`. Where the fan spreads out, each step is split in two again, so folia
    branch like real ones and keep an even width. The named fissures are deeper, wider grooves on the same lines.
    """
    level, blend = folia_level(split)

    def grooves(cycles):
        """Depth across the folia: round tops (0) between narrow grooves (about 1), some shallower than others."""
        number = np.round(cycles)  # changes only on the tops, where the depth is 0
        vary = 0.8 + 0.25 * np.sin(number * 2.4 + points[:, 0] / 13) * np.sin(number * 1.1 + 1)
        return (1 - np.sqrt(np.abs(np.sin(np.pi * cycles)))) * vary

    depth = FOLIA_DEPTH * ((1 - blend) * grooves(turn * 2**level) + blend * grooves(turn * 2 ** (level + 1)))
    for at, extra in FISSURES.values():
        away = (turn - at) * FOLIA_WIDTH * 2**split  # mm along the surface
        depth += extra * np.exp(-np.abs(away / 0.8) ** 1.5)
    return depth * folia_fade(points)


def folia_fade(points):
    """Returns 0..1: all lines run together at the ends of the hinge, where the peduncle enters, so they fade there."""
    return np.clip((np.hypot(*hinge_offset(points)) - 4) / 8, 0, 1)


def cerebellum():
    """
    Cerebellum: outer shape and position measured in the same person as the cortex, folia drawn by rule on top
    (an ordinary scan cannot resolve them). They fade out next to the brainstem, where the peduncles enter.
    """
    aseg, affine = volume(SUBJECT / 'aseg.mgz')
    fine, tri = mk.largest_parts(*mk.surface_from_mask(np.isin(aseg, ASEG_CEREBELLUM), affine, 1.4))
    fine_normals = mk.vertex_normals(fine, tri)
    split = folia_split(tri, folia_gradient(fine, fine_normals)[1])
    base, faces = mk.decimate(fine, tri, CEREBELLUM_BASE)
    match = mk.matching_vertices(base, mk.vertex_normals(base, faces), fine, fine_normals)
    normals, split = fine_normals[match], split[match]
    # Slide every vertex onto the nearest fold line, then add the lines that are still missing between them.
    turn, (way, speed) = folia_angle(base) * FOLIA_STEPS, folia_gradient(base, normals)
    level, blend = folia_level(split)
    scale = 2 ** (level + (blend > 0))
    slide = (nearest_line(turn * scale) / scale - turn) / speed
    slide = np.where(np.abs(slide) < 0.6, slide, 0)
    base, turn = base + way * slide[:, None], turn + slide * speed
    attrs, faces = mk.cut_along_lines(
        np.column_stack([base, normals, turn, split]), faces,
        lambda i, j: folia_lines(np.stack([i[:, 6], j[:, 6]], 1), (i[:, 7] + j[:, 7]) / 2))
    base, normals, turn, split = attrs[:, :3], attrs[:, 3:6], attrs[:, 6], attrs[:, 7]
    normals = normals / np.linalg.norm(normals, axis=1, keepdims=True)
    away = ndimage.distance_transform_edt(aseg != ASEG_STEM[0]) * abs(affine[0, 0])
    gap = ndimage.map_coordinates(away, mk.apply_affine(np.linalg.inv(affine), base).T, order=1)
    fade = np.clip((gap - 1.5) / 3, 0, 1)
    depth = folia_depth(base, turn, split) * fade
    # Shading normals come from the fold formula itself; the few triangles per fold are too coarse to give them.
    way, speed = folia_gradient(base, normals)
    near = 0.12 * 2.0**-split  # a tenth of a fold to either side
    steep = (folia_depth(base, turn + near, split) - folia_depth(base, turn - near, split)) * fade / (2 * near) * speed
    tilted = normals + way * np.clip(steep, -1.5, 1.5)[:, None]
    tilted /= np.linalg.norm(tilted, axis=1, keepdims=True)
    carved = base - normals * depth[:, None]
    v, n, grey, f = shaded(carved, faces, [(carved, faces)], 7, tilted)
    # The folds are shallow on their own, so the grooves also darken the baked shading.
    grey = grey * (1 - 0.4 * np.clip(depth / FOLIA_DEPTH, 0, 1))
    save('cerebellum', {'cerebellum': (v, n, grey, f)})


# ---- Export ---------------------------------------------------------------------------------------------------


def export(path):
    """Writes every saved stage to one GLB, centred on the whole brain and scaled to a length of 2 units."""
    meshes = {}
    for stage in ('cortex', 'deep', 'stem', 'cerebellum'):
        file_path = STAGES / f'{stage}.npz'
        if not file_path.exists():
            continue
        with np.load(file_path) as file:
            for key in {k.split('|')[0]: None for k in file.files}:
                meshes[key] = [file[f'{key}|{k}'] for k in range(4)]
    every = np.vstack([m[0] for m in meshes.values()])
    low, high = every.min(0), every.max(0)
    centre, scale = (low + high) / 2, 2 / (high[1] - low[1])
    print(f'size mm {(high - low).round(1)}, 1 unit = {1 / scale:.1f} mm')
    ready = {}
    for name, (pos, nor, grey, faces) in meshes.items():
        pos, nor = (pos - centre) * scale * [-1, 1, 1], nor * [-1, 1, 1]
        # RAS (right, front, up) -> glTF (left, up, front). The mirror and the axis swap cancel out, winding is kept.
        # Openness 0.25..0.95 is stretched so sulci are dark and gyral crowns stay bright.
        tone = np.clip((grey - 0.12) / 0.62, 0, 1)
        ready[name] = (pos[:, [0, 2, 1]], nor[:, [0, 2, 1]], 0.34 + 0.66 * tone**0.9, faces)
    mk.write_glb(path, ready)
    print('triangles', {n: len(m[3]) for n, m in ready.items()}, 'total', sum(len(m[3]) for m in ready.values()))


if __name__ == '__main__':
    for wanted in sys.argv[3:] or ['cortex', 'deep', 'stem', 'cerebellum']:
        {'cortex': cortex, 'deep': deep, 'stem': stem, 'cerebellum': cerebellum}[wanted]()
        gc.collect()
    export(Path(sys.argv[2]))

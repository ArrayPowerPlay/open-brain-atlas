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
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from skimage.segmentation import watershed

# `python -I` ignores the script's own folder, so add only that folder explicitly.
sys.path.insert(0, str(Path(__file__).resolve().parent))
import meshkit as mk  # noqa: E402

WORK = Path(sys.argv[1]).resolve()
SUBJECT, ATLAS, EXVIVO, STAGES = WORK / 'src-msc01', WORK / 'src-allen', WORK / 'src-exvivo', WORK / 'stages'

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
    'basal-ganglia': ([11, 12, 13, 26, 50, 51, 52, 58], 1.1, 18000),
    'ventricles': ([4, 5, 14, 15, 43, 44], 0.9, 18000),
}
ASEG_CALLOSUM, ASEG_STEM, ASEG_VENTRAL_DC = [251, 252, 253, 254, 255], [16], [28, 60]
ASEG_CEREBELLUM = [7, 8, 46, 47]
# Allen Human Reference Atlas 3D (2020) labels.
ALLEN_HYPOTHALAMUS = [10467, 10468, 10473, 10483, 10495]
ALLEN_MIDBRAIN = [12181, 12195, 12247, 12251, 12292, 12305, 12330, 12369]
ALLEN_PONS = [12405, 12416, 12354, 12768]
ALLEN_MEDULLA = [12535, 12538, 12600, 12741, 12826]
ALLEN_CEREBELLUM = [10658, 10660, 10668, 12384, 12390]

CORTEX_TRIANGLES, WHITE_TRIANGLES, CEREBELLUM_TRIANGLES, STEM_TRIANGLES = 112_000, 36_000, 80_000, 14_000

EXVIVO_TISSUE = 13.0  # scan intensity between the surrounding fluid (about 9) and brain tissue (15 to 35)
FOLIA_GAIN = 1.8  # fissures are tightly closed in the scan, so they are opened a little to be visible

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


def from_mni(points):
    """Moves points from MNI space to the person's scanner space."""
    return warp(points, 'from-T1w_to-MNI152NLin2009cAsym')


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


def region_scores(hemi, faces):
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
    return mk.diffuse(np.eye(len(CORTEX) + 1)[region], faces, 25)


def cortex():
    """Cortical regions (outer 'pial' surface) and the white matter surface under them."""
    regions, white = {name: [] for name in CORTEX}, []
    for hemi in ('lh', 'rh'):
        verts, faces = surface(hemi, 'pial.T2')
        faces = mk.outward(verts, faces)
        verts = mk.taubin(verts, faces, 10)
        normals, scores = mk.diffuse(mk.vertex_normals(verts, faces), faces, 4), region_scores(hemi, faces)
        v, f = mk.decimate(verts, faces, CORTEX_TRIANGLES)
        match = mk.matching_vertices(v, mk.vertex_normals(v, f), verts, normals)
        v, n, grey, f = shaded(v, f, [(v, f)], 16, normals[match])
        attrs, parts = mk.split_by_score(np.column_stack([v, n, grey]), f, scores[match])
        for k, name in enumerate(CORTEX):
            regions[name].append((attrs[:, :3], attrs[:, 3:6], attrs[:, 6], parts[k]))
        verts, faces = surface(hemi, 'white')
        faces = mk.outward(verts, faces)
        verts = mk.taubin(verts, faces, 20)
        v, f = mk.decimate(verts, faces, WHITE_TRIANGLES)
        match = mk.matching_vertices(v, mk.vertex_normals(v, f), verts, mk.vertex_normals(verts, faces))
        white.append(shaded(v, f, [(v, f)], 16, mk.vertex_normals(verts, faces)[match]))
    save('cortex', {name: join(parts) for name, parts in {**regions, 'white-matter': white}.items()})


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
    return ndimage.binary_closing(ndimage.binary_propagation(seed, mask=allowed), iterations=2)


def deep():
    """Structures inside the hemispheres."""
    aseg, affine = volume(SUBJECT / 'aseg.mgz')
    solids = {}
    for name, (labels, blur, target) in DEEP.items():
        solids[name] = simplified(np.isin(aseg, labels), affine, blur, target)
    solids['corpus-callosum'] = simplified(callosum_mask(aseg, affine), affine, 1.3, 9000)
    solids['hypothalamus'] = hypothalamus(aseg, affine)
    save('deep', {name: shaded(*mesh, [mesh], 14) for name, mesh in solids.items()})


def simplified(mask, affine, blur, target):
    """Smooth closed surface of a mask, without stray fragments, reduced to a triangle target."""
    return mk.decimate(*mk.largest_parts(*mk.surface_from_mask(mask, affine, blur), 0.06), target)


def allen_at(points):
    """Looks up Allen atlas labels at points given in the person's scanner space."""
    atlas, affine = volume(ATLAS / 'annotation_full.nii.gz')
    index = np.round(mk.apply_affine(np.linalg.inv(affine), to_mni(points))).astype(int)
    return atlas[tuple(np.clip(index, 0, np.array(atlas.shape) - 1).T)]


def hypothalamus(aseg, affine):
    """Hypothalamus from the Allen atlas, moved onto this person and kept clear of ventricle, thalamus and callosum."""
    where = np.argwhere(ndimage.binary_dilation(np.isin(aseg, ASEG_VENTRAL_DC + [14, 10, 49]), iterations=14))
    mask = np.zeros(aseg.shape, bool)
    mask[tuple(where.T)] = np.isin(allen_at(mk.apply_affine(affine, where.astype(float))), ALLEN_HYPOTHALAMUS)
    mask &= ~np.isin(aseg, [14, 10, 49, 13, 52, 16, 4, 43])
    return simplified(mask, affine, 1.1, 4000)


def stem():
    """Midbrain, pons and medulla: one smooth brainstem cut by two planes fitted to the Allen atlas labels."""
    aseg, affine = volume(SUBJECT / 'aseg.mgz')
    base = np.isin(aseg, ASEG_STEM)
    where = np.argwhere(base | np.isin(aseg, ASEG_VENTRAL_DC))
    points = mk.apply_affine(affine, where.astype(float))
    labels = allen_at(points)
    mid, pons, med = (np.isin(labels, group) for group in (ALLEN_MIDBRAIN, ALLEN_PONS, ALLEN_MEDULLA))
    mask = base.copy()
    mask[tuple(where[mid].T)] = True  # cerebral peduncles, which FreeSurfer files under "ventral DC"
    mask = ndimage.binary_opening(mask, iterations=1) | base
    verts, faces = simplified(mask, affine, 1.4, STEM_TRIANGLES)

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


def exvivo_crop():
    """Cuts the hindbrain out of the 200 micron ex vivo scan, reading slabs so the whole file never sits in memory."""
    cache = STAGES / 'exvivo-crop.npz'
    if not cache.exists():
        image = nib.load(EXVIVO / 'Synthesized_FLASH25_in_MNI_v2_200um.nii.gz')
        (x0, y0, _), (x1, y1, _) = (np.round((np.array(p) - image.affine[:3, 3]) / 0.2).astype(int) for p in ((-62, -102, 0), (62, -18, 0)))
        slabs = [np.asarray(image.dataobj[:, :, k:k + 20], dtype=np.float32)[x0:x1, y0:y1] for k in range(0, 400, 20)]
        affine = image.affine.copy()
        affine[:2, 3] += [x0 * 0.2, y0 * 0.2]
        STAGES.mkdir(exist_ok=True)
        np.savez(cache, data=np.concatenate(slabs, 2), affine=affine)
    with np.load(cache) as file:
        return file['data'], file['affine']


def exvivo_cerebellum():
    """
    Returns the ex vivo cerebellum in MNI space as (smooth outer surface, faces, depth of the fissures below it in mm).
    The outer shape and the folia are kept apart so that the shape can be fitted before the folia are carved.
    """
    scan, affine = exvivo_crop()
    half = scan[::2, ::2, ::2]
    half_affine = affine @ np.diag([2, 2, 2, 1])
    soft = ndimage.gaussian_filter(half, 0.8)
    tissue = soft > EXVIVO_TISSUE
    atlas, atlas_affine = volume(ATLAS / 'annotation_full.nii.gz')
    grid = np.linalg.inv(atlas_affine) @ half_affine
    labels = ndimage.affine_transform(atlas.astype(np.int32), grid[:3, :3], grid[:3, 3], half.shape, order=0)
    target = np.isin(labels, ALLEN_CEREBELLUM)
    core = ndimage.binary_erosion(target, iterations=9) & tissue
    others = ndimage.binary_erosion((labels > 0) & ~target, iterations=7) & tissue
    seeds = core * 1 + others * 2
    # Bright tissue floods first; the thin dark gap to the occipital lobe is where the two floods meet.
    found = watershed(-soft, seeds, mask=tissue) == 1
    found = ndimage.binary_opening(found, iterations=3)
    parts, _ = ndimage.label(found)
    found = parts == np.bincount(parts.ravel())[1:].argmax() + 1
    ball = ndimage.distance_transform_edt(~found) <= 4  # close the fissures (1.6 mm) to get the outer shape
    hull = ndimage.binary_fill_holes(ndimage.distance_transform_edt(ball) > 4)
    verts, faces, _, _ = marching_cubes(ndimage.gaussian_filter(hull.astype(np.float32), 3.0), 0.5)
    faces = mk.outward(verts, faces)
    verts = mk.taubin(verts, faces, 10)
    normals = mk.vertex_normals(verts, faces)
    del soft, labels, seeds, atlas
    gc.collect()
    bright = ndimage.gaussian_filter(ndimage.maximum_filter(half, 7), 3)
    contrast = scan / np.maximum(ndimage.zoom(bright, 2, order=1)[:scan.shape[0], :scan.shape[1], :scan.shape[2]], 1e-3)
    depth = np.zeros(len(verts))
    for mm in np.arange(-0.2, 1.8, 0.2):
        at = (verts - normals * mm / 0.4) * 2
        depth += np.clip((0.86 - ndimage.map_coordinates(contrast, at.T, order=1)) / 0.3, 0, 1) * 0.2
    return mk.apply_affine(half_affine, verts), faces.astype(np.int64), depth


def fit_shape(verts, faces, goal, rounds=14):
    """
    Bends a surface onto a goal surface with a smooth deformation: every round moves each vertex toward the closest
    goal point, but only by the locally averaged amount, so fine detail travels along instead of being squashed.
    """
    goal_verts, goal_faces = goal
    goal_normals, tree = mk.vertex_normals(goal_verts, goal_faces), cKDTree(goal_verts)
    mean = mk.averaging_matrix(faces, len(verts))
    for step in range(rounds):
        idx = tree.query(verts)[1]
        n = mk.vertex_normals(verts, faces)
        gap = goal_verts[idx] - verts
        trust = np.clip(np.einsum('ij,ij->i', n, goal_normals[idx]), 0.02, 1)[:, None]
        push, weight = gap * trust, trust
        for _ in range(int(240 * 0.75**step) + 12):
            push, weight = mean @ push, mean @ weight
        verts = verts + push / weight
    return verts, tree.query(verts)[0]


def cerebellum():
    """
    Cerebellum with real folia: shape and position come from the same person as the cortex, the fine folds from the
    200 micron ex vivo scan, brought together through MNI space and a smooth fit.
    """
    aseg, affine = volume(SUBJECT / 'aseg.mgz')
    goal = mk.surface_from_mask(np.isin(aseg, ASEG_CEREBELLUM), affine, 1.4, step=0.27)
    goal = mk.largest_parts(*goal)
    verts, faces, depth = exvivo_cerebellum()
    verts, faces, used = mk.compact(verts, faces)
    depth = depth[used]
    verts, gap = fit_shape(from_mni(verts), faces, goal)
    normals = mk.vertex_normals(verts, faces)
    print('cerebellum fit: median / 95% distance to the person\'s own surface (mm)', np.percentile(gap, [50, 95]).round(2))
    np.savez(STAGES / 'cerebellum-shape.npz', verts=verts, faces=faces, depth=depth, normals=normals)
    # Carve the folia into the person's own clean surface, reading the depth from the fitted scan next to it.
    base, faces = goal
    out = mk.vertex_normals(base, faces)
    depth = depth[mk.matching_vertices(base, out, verts, normals)]
    depth = mk.smooth_along_folds(depth, base, faces, out)
    # Keep only the grooves themselves, not slow brightness changes of the scan.
    depth = np.clip(depth - 0.8 * mk.diffuse(depth, faces, 120), 0, None) * FOLIA_GAIN
    carved = base - out * depth[:, None]
    fine = mk.vertex_normals(carved, faces)
    v, f = mk.decimate(carved, faces, CEREBELLUM_TRIANGLES)
    match = mk.matching_vertices(v, mk.vertex_normals(v, f), carved, fine)
    v, n, grey, f = shaded(v, f, [(v, f)], 7, fine[match])
    # The grooves are narrower than the mesh can fully hold, so they also darken the baked shading.
    grey = grey * (1 - 0.6 * np.clip(depth[match] / 1.0, 0, 1))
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

"""
Mesh and volume helpers for build.py: smooth surfaces from voxel labels, clean region borders,
baked ambient occlusion and GLB writing. Nothing here knows about brain anatomy.
"""
import json
import struct

import fast_simplification
import numpy as np
import trimesh
from scipy import ndimage, sparse
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from trimesh.ray.ray_pyembree import RayMeshIntersector


def apply_affine(matrix, points):
    """Applies a 4x4 matrix to an (n, 3) array of points."""
    return points @ matrix[:3, :3].T + matrix[:3, 3]


def vertex_normals(verts, faces):
    """Returns area-weighted unit normals, one per vertex."""
    tri = verts[faces]
    face = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    out = np.zeros_like(verts, dtype=float)
    for k in range(3):
        for axis in range(3):
            out[:, axis] += np.bincount(faces[:, k], face[:, axis], len(verts))
    return out / np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-12)


def averaging_matrix(faces, count):
    """Returns the sparse matrix that replaces each vertex value by the mean of its neighbours."""
    i = np.concatenate([faces[:, 0], faces[:, 1], faces[:, 2]])
    j = np.concatenate([faces[:, 1], faces[:, 2], faces[:, 0]])
    link = sparse.csr_matrix((np.ones(2 * len(i)), (np.r_[i, j], np.r_[j, i])), (count, count))
    link.data[:] = 1
    return sparse.diags(1 / np.maximum(np.asarray(link.sum(1)).ravel(), 1)) @ link


def diffuse(values, faces, rounds, weight=0.5):
    """Smooths any per-vertex values over the surface for a number of rounds."""
    mean = averaging_matrix(faces, len(values))
    for _ in range(rounds):
        values = (1 - weight) * values + weight * (mean @ values)
    return values


def taubin(verts, faces, rounds):
    """Smooths a surface without shrinking it (Taubin's alternating shrink/inflate filter)."""
    mean = averaging_matrix(faces, len(verts))
    for _ in range(rounds):
        verts = verts + 0.5 * (mean @ verts - verts)
        verts = verts - 0.53 * (mean @ verts - verts)
    return verts


def decimate(verts, faces, target):
    """Reduces a mesh to about `target` triangles; meshes already below it are returned unchanged."""
    if len(faces) <= target:
        return verts, faces
    v, f = fast_simplification.simplify(
        verts.astype(np.float32), faces.astype(np.int32), target_count=int(target), agg=6)
    return unfold(v.astype(float), f.astype(np.int64)), f.astype(np.int64)


def unfold(verts, faces, rounds=12):
    """Relaxes the few triangles that simplification folded over, which would show up as dark specks."""
    mean = averaging_matrix(faces, len(verts))
    for _ in range(rounds):
        tri = verts[faces]
        normal = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
        smooth = diffuse(vertex_normals(verts, faces), faces, 2)
        folded = np.einsum('ij,ij->i', normal, smooth[faces].mean(1)) <= 0
        if not folded.any():
            break
        move = np.unique(faces[folded])
        verts = verts.copy()
        verts[move] = 0.5 * verts[move] + 0.5 * (mean @ verts)[move]
    return verts


def matching_vertices(points, normals, ref_points, ref_normals, k=12):
    """
    For each point, finds the nearest reference vertex facing the same way.
    The direction check stops values leaking between the two touching walls of a sulcus.
    """
    dist, idx = cKDTree(ref_points).query(points, k=k)
    facing = np.einsum('ijk,ik->ij', ref_normals[idx], normals) > 0.3
    best = np.argmin(np.where(facing, dist, dist + 1e3), axis=1)
    return idx[np.arange(len(points)), best]


def surface_from_mask(mask, affine, sigma, step=0.4, rounds=10):
    """
    Turns a boolean voxel mask into a smooth closed surface in millimetres.
    The mask is blurred, resampled finely, and cut at the level that keeps the original volume,
    so thin parts are not lost and no voxel staircase remains.
    """
    voxel = float(np.abs(np.linalg.det(affine[:3, :3])) ** (1 / 3))
    pad = int(np.ceil(3 * sigma / voxel)) + 2
    box = ndimage.find_objects(mask.astype(np.uint8))[0]
    low = np.array([max(s.start - pad, 0) for s in box])
    high = np.array([min(s.stop + pad, n) for s, n in zip(box, mask.shape)])
    crop = np.pad(mask[tuple(slice(a, b) for a, b in zip(low, high))].astype(np.float32), 1)
    low = low - 1
    soft = ndimage.gaussian_filter(crop, sigma / voxel)
    fine = max(int(round(voxel / step)), 1)
    grid = [np.arange(0, n - 1 + 1e-6, 1 / fine) for n in soft.shape]
    field = ndimage.map_coordinates(soft, np.meshgrid(*grid, indexing='ij'), order=3, prefilter=True)
    level = float(np.sort(field.ravel())[-int(crop.sum() * fine**3)])
    verts, faces, _, _ = marching_cubes(field, float(np.clip(level, 0.2, 0.6)))
    faces = outward(verts, faces)
    verts = apply_affine(affine, taubin(verts, faces, rounds) / fine + low)
    if np.linalg.det(affine[:3, :3]) < 0:
        faces = faces[:, ::-1]
    return verts, faces.astype(np.int64)


def outward(verts, faces):
    """Returns the faces of a closed mesh wound so that normals point outwards."""
    tri = verts[faces]
    volume = np.einsum('ij,ij->', tri[:, 0], np.cross(tri[:, 1], tri[:, 2]))
    return faces if volume > 0 else faces[:, ::-1]


def largest_parts(verts, faces, min_share=0.02):
    """Drops small floating fragments that hold less than `min_share` of the triangles."""
    count, label = sparse.csgraph.connected_components(averaging_matrix(faces, len(verts)))
    size = np.bincount(label[faces[:, 0]], minlength=count)
    keep = size[label[faces[:, 0]]] >= min_share * len(faces)
    return compact(verts, faces[keep])[:2]


def compact(verts, faces):
    """Removes unused vertices. Returns verts, faces and the kept vertex indices."""
    used, inverse = np.unique(faces, return_inverse=True)
    return verts[used], inverse.reshape(-1, 3), used


def split_by_score(attrs, faces, scores):
    """
    Cuts a mesh into regions along smooth lines.

    `attrs` is (n, m) per-vertex data (position first), `scores` is (n, regions). Each vertex belongs to its
    highest score; triangles crossing a border are cut where the two scores are equal, so borders are not jagged
    and neighbouring regions share exactly the same border points. Returns (attrs, {region: faces}).
    """
    label = scores.argmax(1)
    corner = label[faces]
    same = (corner[:, 0] == corner[:, 1]) & (corner[:, 1] == corner[:, 2])
    parts = {r: [faces[same & (corner[:, 0] == r)]] for r in range(scores.shape[1])}
    extra, cuts, total = [], {}, len(attrs)

    def add(row):
        """Stores a new vertex and returns its index."""
        extra.append(row)
        return total + len(extra) - 1

    def cut(i, j):
        """Returns the shared border point on edge i-j, creating it on first use."""
        key = (min(i, j), max(i, j))
        if key not in cuts:
            i, j = key
            gi = scores[i, label[i]] - scores[i, label[j]]
            gj = scores[j, label[i]] - scores[j, label[j]]
            t = np.clip(gi / max(gi - gj, 1e-12), 0.03, 0.97)
            cuts[key] = add((1 - t) * attrs[i] + t * attrs[j])
        return cuts[key]

    for tri in faces[~same]:
        a, b, c = tri
        la, lb, lc = label[tri]
        if la != lb and lb != lc and la != lc:
            mid = add(attrs[tri].mean(0))
            ab, bc, ca = cut(a, b), cut(b, c), cut(c, a)
            parts[la] += [[[a, ab, mid], [a, mid, ca]]]
            parts[lb] += [[[b, bc, mid], [b, mid, ab]]]
            parts[lc] += [[[c, ca, mid], [c, mid, bc]]]
            continue
        while not (label[b] == label[c]):  # rotate so that `a` is the odd one out
            a, b, c = b, c, a
        ab, ca = cut(a, b), cut(c, a)
        parts[label[a]] += [[[a, ab, ca]]]
        parts[label[b]] += [[[ab, b, c], [ab, c, ca]]]
    out = np.vstack([attrs, np.array(extra).reshape(-1, attrs.shape[1])])
    return out, {r: np.vstack([np.asarray(p).reshape(-1, 3) for p in q]).astype(np.int64) for r, q in parts.items()}


def cap_loops(verts, faces, normal):
    """
    Closes the flat open ends of a mesh cut by a plane with separate, flat-shaded lids facing `normal`.
    Returns extra vertices and faces (indices continue after `verts`).
    """
    edges = np.vstack([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    known = {tuple(e) for e in edges.tolist()}
    follow = {b: a for a, b in known if (b, a) not in known}
    new_verts, new_faces = [], []
    while follow:
        start, here = next(iter(follow.items()))
        loop = [start]
        while here != start:
            loop.append(here)
            here = follow.pop(here)
        follow.pop(start, None)
        base = len(verts) + len(new_verts)
        ring = verts[loop]
        new_verts += [*ring, ring.mean(0)]
        fan = [[base + k, base + (k + 1) % len(loop), base + len(loop)] for k in range(len(loop))]
        tri = np.array([new_verts[i - len(verts)] for i in fan[0]])
        if np.dot(np.cross(tri[1] - tri[0], tri[2] - tri[0]), normal) < 0:
            fan = [f[::-1] for f in fan]
        new_faces += fan
    return np.array(new_verts).reshape(-1, 3), np.array(new_faces, dtype=np.int64).reshape(-1, 3)


def ambient_occlusion(verts, normals, occluders, reach, rays=128, seed=1):
    """
    Returns 0..1 openness per vertex: 1 is fully open, 0 is fully enclosed within `reach` millimetres.
    `occluders` is a list of (verts, faces). This is what makes sulci read clearly without heavy real-time effects.
    """
    scene = trimesh.util.concatenate([trimesh.Trimesh(v, f, process=False) for v, f in occluders])
    caster = RayMeshIntersector(scene)
    planes, origins = scene.face_normals, scene.triangles[:, 0]
    rng = np.random.default_rng(seed)
    start = verts + normals * 0.12
    blocked = np.zeros(len(verts))
    for _ in range(rays):
        way = rng.normal(size=verts.shape)
        way = way / np.linalg.norm(way, axis=1, keepdims=True) + normals * 1.001
        way /= np.linalg.norm(way, axis=1, keepdims=True)
        face = caster.intersects_first(start, way)
        hit = np.flatnonzero(face >= 0)
        n = planes[face[hit]]
        slope = np.einsum('ij,ij->i', way[hit], n)
        slope = np.where(np.abs(slope) < 1e-9, 1e-9, slope)
        dist = np.einsum('ij,ij->i', origins[face[hit]] - start[hit], n) / slope
        blocked[hit] += np.sqrt(np.clip(1 - dist / reach, 0, 1))
    return 1 - blocked / rays


def write_glb(path, meshes):
    """
    Writes named meshes to an uncompressed GLB. `meshes` maps a name to
    (positions, normals, grey 0..1, faces). Compression is done afterwards by gltf-transform.
    """
    blob, views, accessors, nodes, items = b'', [], [], [], []

    def push(array, kind, component, target, **more):
        """Appends one array to the binary buffer and returns its accessor index."""
        nonlocal blob
        data = array.tobytes()
        views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data), 'target': target})
        blob += data + b'\0' * (-len(data) % 4)
        accessors.append({'bufferView': len(views) - 1, 'componentType': component, 'count': len(array), 'type': kind, **more})
        return len(accessors) - 1

    for name, (pos, nor, grey, faces) in meshes.items():
        pos = pos.astype('<f4')
        # Shadows keep a little more red, as light does inside soft tissue.
        colour = np.stack([grey**0.82, grey, grey**1.06, np.ones_like(grey)], 1)
        attributes = {
            'POSITION': push(pos, 'VEC3', 5126, 34962, min=pos.min(0).tolist(), max=pos.max(0).tolist()),
            'NORMAL': push(nor.astype('<f4'), 'VEC3', 5126, 34962),
            'COLOR_0': push(np.round(colour * 255).astype('u1'), 'VEC4', 5121, 34962, normalized=True),
        }
        indices = push(faces.astype('<u4').ravel(), 'SCALAR', 5125, 34963)
        items.append({'name': name, 'primitives': [{'attributes': attributes, 'indices': indices, 'material': 0}]})
        nodes.append({'name': name, 'mesh': len(items) - 1})
    doc = {
        'asset': {'version': '2.0', 'generator': 'open-brain-atlas scripts/model/build.py'},
        'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': items,
        'materials': [{'name': 'tissue', 'doubleSided': True, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 0.62}}],
        'accessors': accessors, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}],
    }
    text = json.dumps(doc, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    with open(path, 'wb') as out:
        out.write(struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(blob)))
        out.write(struct.pack('<I4s', len(text), b'JSON') + text)
        out.write(struct.pack('<I4s', len(blob), b'BIN\0') + blob)


def smooth_along_folds(depth, verts, faces, normals, rounds=30):
    """
    Cleans a groove-depth map by averaging it along the grooves but not across them.
    The local groove direction comes from a structure tensor (blurred outer product of the depth gradient).
    Scan noise disappears while long parallel folds become continuous, crisp lines.
    """
    count = len(verts)
    i = np.concatenate([faces[:, 0], faces[:, 1], faces[:, 2], faces[:, 1], faces[:, 2], faces[:, 0]])
    j = np.concatenate([faces[:, 1], faces[:, 2], faces[:, 0], faces[:, 0], faces[:, 1], faces[:, 2]])
    edge = verts[j] - verts[i]
    length = np.maximum(np.linalg.norm(edge, axis=1), 1e-6)
    way = edge / length[:, None]
    slope = (diffuse(depth, faces, 2)[j] - diffuse(depth, faces, 2)[i]) / length
    gradient = np.stack([np.bincount(i, slope * way[:, k], count) for k in range(3)], 1)
    gradient -= np.einsum('ij,ij->i', gradient, normals)[:, None] * normals
    tensor = diffuse(np.einsum('ij,ik->ijk', gradient, gradient).reshape(count, 9), faces, 40).reshape(count, 3, 3)
    across = np.linalg.eigh(tensor)[1][:, :, 2]
    weight = np.exp(-(np.einsum('ij,ij->i', way, across[i]) / 0.3) ** 2)
    link = sparse.csr_matrix((weight, (i, j)), (count, count)) + sparse.identity(count) * 0.5
    link = sparse.diags(1 / np.asarray(link.sum(1)).ravel()) @ link
    for _ in range(rounds):
        depth = link @ depth
    return depth

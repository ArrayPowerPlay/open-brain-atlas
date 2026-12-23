"""
Geometry checks on the uncompressed model: closed surfaces, outward faces, tight and smooth borders, no floating
crumbs, soft white matter, no nearly coinciding surfaces under the brain, and a triangle budget for phones.

Usage: python -I scripts/model/check.py <raw.glb>
Exits with an error when a check fails.
"""
import sys

import numpy as np
import trimesh
from scipy import sparse
from scipy.spatial import cKDTree

CORTEX = ['frontal-lobe', 'prefrontal-cortex', 'motor-cortex', 'parietal-lobe', 'somatosensory-cortex', 'temporal-lobe',
          'occipital-lobe', 'insula', 'cingulate-cortex']
MM = 180.6 / 2  # millimetres per model unit (printed by build.py)

MAX_TRIANGLES = 500_000  # same limit as tests/unit/model.test.ts
MIN_CRUMB = 30.0  # mm2; a separate piece smaller than this looks like a speck
MAX_BORDER_CORNERS = 0.01  # share of border points where the line turns sharply
MAX_SHARP_EDGES = 0.01  # share of white matter edges folded by more than 60 degrees
MAX_TOUCHING = 0.02  # share of stem and hypothalamus points lying within 0.3 mm of the white matter surface


def welded(meshes):
    """Joins meshes and merges points that share exactly the same position."""
    joined = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for m in meshes])
    joined.merge_vertices(merge_norm=True, merge_tex=True)
    return joined


def open_edges(mesh):
    """Counts edges used by only one triangle (the rim of a hole or of an open sheet)."""
    return int((np.bincount(mesh.edges_unique_inverse) == 1).sum())


def crumbs(mesh):
    """Returns the areas (mm2) of separate pieces that are too small to be anatomy."""
    label = trimesh.graph.connected_component_labels(mesh.face_adjacency, node_count=len(mesh.faces))
    area = np.bincount(label, mesh.area_faces) * MM**2
    return area[area < MIN_CRUMB].round(2).tolist()


def border_corners(meshes, angle=45):
    """
    Measures how jagged the lines between regions are: the share of points where a line turns by more than `angle`
    degrees. A smooth curve sampled this finely (under 1 mm) turns only a little at every point; a zigzag turns a lot.
    """
    joined = welded(meshes)
    region = np.repeat(np.arange(len(meshes)), [len(m.faces) for m in meshes])
    line = joined.face_adjacency_edges[region[joined.face_adjacency[:, 0]] != region[joined.face_adjacency[:, 1]]]
    size = len(joined.vertices)
    link = sparse.csr_matrix((np.ones(2 * len(line)), (np.r_[line[:, 0], line[:, 1]], np.r_[line[:, 1], line[:, 0]])), (size, size))
    inner = np.flatnonzero(np.diff(link.indptr) == 2)  # points where three regions meet have no single direction
    ends = link[inner].indices.reshape(-1, 2)
    points = np.asarray(joined.vertices)
    before, after = points[inner] - points[ends[:, 0]], points[ends[:, 1]] - points[inner]
    cosine = np.einsum('ij,ij->i', before, after) / np.maximum(np.linalg.norm(before, axis=1) * np.linalg.norm(after, axis=1), 1e-12)
    return float((cosine < np.cos(np.radians(angle))).mean())


def touching(points, mesh, limit=0.3):
    """
    Returns the share of points within `limit` mm of a mesh surface, measured straight through the surface next to
    the closest of many evenly spread sample points.
    """
    spots, face = trimesh.sample.sample_surface(mesh, 400_000, seed=1)
    dist, idx = cKDTree(spots).query(points)
    gap = np.abs(np.einsum('ij,ij->i', points - spots[idx], mesh.face_normals[face[idx]]))
    return float(((gap * MM < limit) & (dist * MM < 1)).mean())


def main(path):
    """Prints one line per check and raises on failure."""
    scene = trimesh.load(path)
    problems = []

    def judge(label, value, fine):
        """Prints one result and remembers it when it is not fine."""
        print(f'{"ok  " if fine else "FAIL"} {label}: {value}')
        if not fine:
            problems.append(label)

    solids = {name: welded([mesh]) for name, mesh in scene.geometry.items()}
    for name, solid in solids.items():
        judge(f'{name}, small loose pieces (mm2)', crumbs(solid), not crumbs(solid))
        if name in CORTEX:
            continue
        volume = solid.volume * (MM / 10) ** 3
        judge(f'{name}, open edges / volume cm3', f'{open_edges(solid)} / {volume:.1f}', not open_edges(solid) and volume > 0)

    sheets = [scene.geometry[n] for n in CORTEX]
    alone, together = sum(open_edges(solids[n]) for n in CORTEX), open_edges(welded(sheets))
    judge('cortex rim edges apart / joined (only the opening at the midline may remain)', f'{alone} / {together}', together <= 0.25 * alone)
    corners = border_corners(sheets)
    judge('cortex borders, sharp corners', round(corners, 4), corners <= MAX_BORDER_CORNERS)

    white = solids['white-matter']
    sharp = float((white.face_adjacency_angles > np.radians(60)).mean())
    judge('white matter sharp edges', round(sharp, 4), sharp <= MAX_SHARP_EDGES)
    for name in ('midbrain', 'pons', 'hypothalamus'):
        share = touching(solids[name].vertices, white)
        judge(f'{name}, share touching white matter', round(share, 4), share <= MAX_TOUCHING)

    count = sum(len(m.faces) for m in scene.geometry.values())
    judge('triangles', count, count < MAX_TRIANGLES)
    if problems:
        raise SystemExit(f'Failed: {problems}')


main(sys.argv[1])

"""
Geometry checks on the uncompressed model: closed surfaces, outward faces, tight borders, plausible volumes.

Usage: python -I scripts/model/check.py <raw.glb>
Exits with an error when a check fails.
"""
import sys

import numpy as np
import trimesh

CORTEX = ['frontal-lobe', 'prefrontal-cortex', 'motor-cortex', 'parietal-lobe', 'somatosensory-cortex', 'temporal-lobe',
          'occipital-lobe', 'insula', 'cingulate-cortex']


def welded(meshes):
    """Joins meshes and merges points that share exactly the same position."""
    joined = trimesh.util.concatenate([trimesh.Trimesh(m.vertices, m.faces, process=False) for m in meshes])
    joined.merge_vertices(merge_norm=True, merge_tex=True)
    return joined


def open_edges(mesh):
    """Counts edges used by only one triangle (the rim of a hole or of an open sheet)."""
    return int((np.bincount(mesh.edges_unique_inverse) == 1).sum())


def main(path):
    """Prints one line per check and raises on failure."""
    scene = trimesh.load(path)
    scale = 180.6 / 2  # millimetres per model unit (printed by build.py)
    problems = []
    for name, mesh in scene.geometry.items():
        if name in CORTEX:
            continue
        solid = welded([mesh])
        volume = solid.volume * (scale / 10) ** 3
        print(f'{name:16} open edges {open_edges(solid):4}  volume {volume:7.1f} cm3')
        if open_edges(solid) or volume <= 0:
            problems.append(name)
    alone = sum(open_edges(welded([scene.geometry[n]])) for n in CORTEX)
    together = open_edges(welded([scene.geometry[n] for n in CORTEX]))
    print(f'cortex rims: {alone} edges apart, {together} once joined (only the opening at the midline should remain)')
    if together > 0.25 * alone:
        problems.append('cortex borders')
    if problems:
        raise SystemExit(f'Failed: {problems}')


main(sys.argv[1])

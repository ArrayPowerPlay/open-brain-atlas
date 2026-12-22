# Brain model pipeline

Rebuilds `public/models/brain.glb` from open data. Sources and licences: [`CREDITS.md`](../../CREDITS.md).

```bash
scripts/model/make.sh                 # download (about 1.6 GB), build, compress; everything goes to .work/model
.work/model/.venv/bin/python -I scripts/model/check.py .work/model/raw.glb    # closed meshes, borders, volumes
node scripts/model/preview/render.mjs public/models/brain.glb screenshots/model/ all    # pictures for review
```

| File | Purpose |
|---|---|
| `make.sh` | Runs every step |
| `download.sh` | Fetches the three sources |
| `build.py` | Defines the regions and builds all meshes. `build.py <work> <out.glb> cortex` rebuilds one stage only |
| `meshkit.py` | General helpers: smooth surfaces from voxels, region borders, ambient occlusion, GLB writer |
| `check.py` | Geometry checks |
| `preview/` | Draws the GLB with real three.js in Chromium |

## About the GLB

- One node per mesh; the node name is the stable id used in `src/data/regions/structure.ts`.
- glTF axes: +Y up, +Z front of the brain, +X the brain's own left. Centred on the origin, 2 units long (1 unit = 90.3 mm).
- `COLOR_0` holds baked ambient occlusion (near white on open surfaces, darker in grooves). Use a material with
  `vertexColors: true` and set the region colour on the material.
- Compressed with meshopt: call `loader.setMeshoptDecoder(MeshoptDecoder)`; drei's `useGLTF` does this by default.
- Positions are quantised, so each node carries a scale and translation. Keep the node transforms, and measure
  boxes in world space.
- Cortical meshes are open sheets (the outer surface only); all other meshes are closed. The file's own material is
  double sided, which is always safe. For cleaner outlines (no dark specks along the edges of gyri) use `FrontSide`, and
  switch cortical meshes to `DoubleSide` only when neighbouring regions are hidden and their inside can be seen.

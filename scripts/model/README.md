# Brain model pipeline

Rebuilds `public/models/brain.glb` from open data. Sources and licences: [`CREDITS.md`](../../CREDITS.md).

```bash
scripts/model/make.sh                 # download (about 0.2 GB), build, compress; everything goes to .work/model
.work/model/.venv/bin/python -I scripts/model/check.py .work/model/raw.glb    # closed meshes, smooth borders, no specks
node scripts/model/preview/render.mjs public/models/brain.glb screenshots/model/ all    # pictures for review
```

| File | Purpose |
|---|---|
| `make.sh` | Runs every step. `make.sh <work> <out.glb>` writes the result somewhere else |
| `download.sh` | Fetches the two sources |
| `build.py` | Defines the regions and builds all meshes. `build.py <work> <out.glb> cortex` rebuilds one stage only |
| `meshkit.py` | General helpers: smooth surfaces from voxels, region borders, ambient occlusion, GLB writer |
| `check.py` | Geometry checks: closed meshes, border smoothness, loose crumbs, sharp or touching surfaces, triangle budget |
| `slim.mjs` | Makes the three lighter copies: one for the 3D brain and the quiz, two for the lessons. Run it again whenever `brain.glb` changes |
| `outlines.mjs` | Traces the outlines that the lessons draw where the browser has no 3D graphics (`brain3d/outlines.ts`). Same rule |
| `preview/` | Draws the GLB with real three.js in Chromium |

## What is measured and what is drawn

- **Measured in one person's MRI:** the cortex and its folds, the white matter, the deep structures, the brainstem, and
  the outer shape and position of the cerebellum.
- **Drawn by rule (illustration):** the fine leaves (folia) of the cerebellum and its six deeper fissures. An ordinary scan
  cannot resolve them. `folia_angle` in `build.py` places them like a fan: lines radiate from the roof of the fourth
  ventricle at the midline and gather at the middle cerebellar peduncle on each side. Direction and general pattern
  follow anatomy, but the number, width, depth and exact place of single folia and fissures are not measured.
- **Softened on purpose:** white matter crests are blurred by 1.6 mm at equal volume, and a gap of about 1.6 mm is kept
  around the brainstem and hypothalamus, because nearly coinciding surfaces show up as coloured specks. Borders
  between cortical regions are smoothed lines, not exact ones.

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

## The copy for phones and weaker computers

`node scripts/model/slim.mjs` also writes `public/models/brain-medium.glb`, which the 3D brain and the quiz draw at the
qualities `balanced` and `light` (`src/features/brain/scene/quality.ts`). Glass is drawn twice, so what counts is the number
of triangles in a frame: `tests/unit/model.test.ts` keeps it below 290,000 in every view. The cortex keeps the largest share.
People look at this copy from close by, so directions are stored with 12 bits instead of 8, and the simplifier also keeps
points where the baked shading changes.

## The two copies for lessons

`node scripts/model/slim.mjs` writes `public/models/brain-lesson.glb` (computers) and `brain-lesson-light.glb` (phones).
Mesh names, axes, grid and baked shading stay the same. After simplification, vertex normals are transferred from the
closest same-region, same-side point on `brain.glb` (via `three-mesh-bvh`), and `NORMAL_WEIGHT` is kept modest (0.15)
so folds keep their shape instead of bridging across narrow sulci. For the phone copy, more triangles are kept on the
cortex and cerebellum and fewer on white matter, deep structures, and ventricles. A lesson draws every layer twice,
once for its depth and once as glass, together with lines and background, so the full model would be far too heavy there.
Borders of the cortical sheets are locked: a moved border would open a gap between two regions. The simplifier comes with
the type package of three.js.

| File | Triangles | Size |
|---|---|---|
| `brain.glb` | 487,746 | 3.61 MB |
| `brain-medium.glb` | 181,172 | 1.17 MB |
| `brain-lesson.glb` | 90,432 | 0.57 MB |
| `brain-lesson-light.glb` | 65,392 | 0.44 MB |

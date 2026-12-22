#!/usr/bin/env bash
# Rebuilds public/models/brain.glb from scratch: tools, downloads, geometry, compression.
# Usage: scripts/model/make.sh [work-folder]   (default: .work/model, which git ignores)
# Needs: uv, node, curl, about 4 GB of free memory and 2 GB of disk space.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
work="${1:-$root/.work/model}"
mkdir -p "$work" "$root/public/models"

[ -d "$work/.venv" ] || uv venv --python 3.11 "$work/.venv"
uv pip install --quiet --python "$work/.venv/bin/python" -r "$here/requirements.txt"
"$here/download.sh" "$work"
"$work/.venv/bin/python" -I "$here/build.py" "$work" "$work/raw.glb"
# "scene" quantisation puts all meshes on one grid, so neighbouring regions stay tightly joined.
npx --yes --package @gltf-transform/cli@4.5.1 gltf-transform meshopt "$work/raw.glb" "$root/public/models/brain.glb" \
  --level medium --quantize-position 14 --quantize-normal 10 --quantization-volume scene
ls -l "$root/public/models/brain.glb" | awk '{ print "brain.glb:", $5, "bytes" }'

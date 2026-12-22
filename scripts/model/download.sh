#!/usr/bin/env bash
# Downloads the three open data sources used by build.py (about 1.6 GB) into <work-folder>.
# Usage: scripts/model/download.sh <work-folder>
# Files that already exist are kept, so an interrupted run can be repeated.
set -euo pipefail
work="${1:?Usage: download.sh <work-folder>}"

# Fetches one URL into a folder unless the file is already there.
fetch() {
  local folder="$work/$1" url="$2" name
  name="$(basename "$url")"
  mkdir -p "$folder"
  [ -s "$folder/$name" ] && return
  echo "$name"
  curl -fsSL --retry 3 -o "$folder/$name.part" "$url"
  mv "$folder/$name.part" "$folder/$name"
}

# 1. One living adult's brain: Midnight Scan Club sub-MSC01, processed with fMRIPrep/FreeSurfer (CC0).
msc=https://openneuro-derivatives.s3.amazonaws.com/fmriprep/ds000224-fmriprep
subject="$msc/sourcedata/freesurfer/sub-MSC01"
for hemi in lh rh; do
  for file in surf/$hemi.pial.T2 surf/$hemi.white label/$hemi.aparc.annot label/$hemi.BA_exvivo.annot; do
    fetch src-msc01 "$subject/$file"
  done
done
fetch src-msc01 "$subject/mri/aseg.mgz"
fetch src-msc01 "$subject/mri/orig.mgz"
for way in from-MNI152NLin2009cAsym_to-T1w from-T1w_to-MNI152NLin2009cAsym; do
  fetch src-msc01 "$msc/sub-MSC01/anat/sub-MSC01_${way}_mode-image_xfm.h5"
done

# 2. Allen Human Reference Atlas - 3D, 2020 (CC BY 4.0): hypothalamus, brainstem borders, cerebellum mask.
fetch src-allen https://download.alleninstitute.org/informatics-archive/allen_human_reference_atlas_3d_2020/version_1/annotation_full.nii.gz

# 3. 7 tesla ex vivo human brain (CC0): the fine folds of the cerebellum. 1.15 GB.
fetch src-exvivo https://s3.amazonaws.com/openneuro.org/ds002179/derivatives/sub-EXC004/processed_data/MNI/Synthesized_FLASH25_in_MNI_v2_200um.nii.gz

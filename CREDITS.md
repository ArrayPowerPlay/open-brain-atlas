# Credits

## 3D brain model (`public/models/brain.glb`)

The model combines two open datasets. Both were changed; none of the original authors endorse this project.

### 1. Cortex, white matter, deep structures, brainstem, cerebellum shape: The Midnight Scan Club, participant MSC01
- Data: OpenNeuro [ds000224](https://openneuro.org/datasets/ds000224), and its fMRIPrep / FreeSurfer derivatives from
  [OpenNeuroDerivatives/ds000224-fmriprep](https://github.com/OpenNeuroDerivatives/ds000224-fmriprep).
- Authors: Evan M. Gordon, Timothy O. Laumann, Adrian W. Gilmore, Dillan J. Newbold, Deanna J. Greene, Jeffrey J. Berg,
  Mario Ortega, Catherine Hoyt-Drazen, Caterina Gratton, Haoxin Sun, Jacqueline M. Hampton, Rebecca S. Coalson,
  Annie Nguyen, Kathleen B. McDermott, Joshua S. Shimony, Abraham Z. Snyder, Bradley L. Schlaggar, Steven E. Petersen,
  Steven M. Nelson, Nico U.F. Dosenbach.
- Cite: Gordon et al. (2017), *Precision Functional Mapping of Individual Human Brains*, Neuron 95, 791–807,
  [doi:10.1016/j.neuron.2017.07.011](https://doi.org/10.1016/j.neuron.2017.07.011).
  This data was obtained from the OpenNeuro database. Its accession number is ds000224.
- Licence: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), as stated in `dataset_description.json` of
  [the dataset](https://s3.amazonaws.com/openneuro.org/ds000224/dataset_description.json) and of
  [the derivatives](https://openneuro-derivatives.s3.amazonaws.com/fmriprep/ds000224-fmriprep/dataset_description.json).
- Region labels on this brain follow the Desikan-Killiany atlas (Desikan et al. 2006,
  [doi:10.1016/j.neuroimage.2006.01.021](https://doi.org/10.1016/j.neuroimage.2006.01.021)) as computed by FreeSurfer.

### 2. Hypothalamus and brainstem borders: Allen Human Reference Atlas – 3D, 2020
- Song-Lin Ding, Joshua J. Royall, Susan M. Sunkin, Benjamin A.C. Facer, Phil Lesnar, Amy Bernard, Lydia Ng, Ed S. Lein (2020).
  "Allen Human Reference Atlas – 3D, 2020," RRID:SCR_017764, version 1.0.0. © 2019 Allen Institute for Brain Science.
  Available from the [Allen Institute](https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405).
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ("as of Sept. 1, 2022", stated on the page above).

### What was changed
- Surfaces were smoothed, simplified, cut into regions, given baked shading, rescaled, and compressed.
- The Allen labels were moved from MNI space onto the MSC01 brain. They define the hypothalamus, the upper part of the
  midbrain, and the two flat cuts between midbrain, pons and medulla.
- The cerebellum has the outer shape and position of MSC01, but its small folds and its fissures are an illustration
  drawn by rule: their direction and arrangement follow anatomy, while the number, width, depth and place of single folds
  are not measurements.
- White matter crests were softened, and a small gap was kept around the brainstem and the hypothalamus.
- The corpus callosum is labelled only near the midline in the source. It was extended sideways through white matter.
- Left and right come from the real, slightly asymmetric brain. Nothing was mirrored by this project. (The Allen atlas
  itself was drawn on a symmetric template.)

This is a teaching model of one brain, not a medical reference.

### Licence of the resulting model
`brain.glb` contains material adapted from the CC BY 4.0 atlas. It is shared under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): keep the credits above when you reuse it.
The code that builds it is MIT.

## Fonts

Both are self-hosted, unmodified, under the [SIL Open Font License 1.1](https://openfontlicense.org/).

- **Be Vietnam Pro**, © 2021 The Be Vietnam Pro Project Authors ([source](https://github.com/bettergui/BeVietnamPro))
- **Bricolage Grotesque**, © 2022 The Bricolage Grotesque Project Authors ([source](https://github.com/ateliertriay/bricolage))

## Tiếng Việt (tóm tắt)

Mô hình não 3D ghép từ hai bộ dữ liệu mở, đều đã được chỉnh sửa:
- **Vỏ não, chất trắng, vùng sâu, thân não, hình dáng tiểu não:** người tham gia MSC01 của The Midnight Scan Club
  (Gordon và cộng sự, 2017), OpenNeuro ds000224, giấy phép CC0.
- **Vùng dưới đồi và ranh giới trong thân não:** Allen Human Reference Atlas – 3D, 2020, © 2019 Allen Institute for Brain
  Science, giấy phép CC BY 4.0.

Các thay đổi: làm mịn, giảm số tam giác, cắt thành vùng, nướng bóng đổ, căn khớp hai nguồn với nhau, làm mềm gờ chất
trắng, chừa khe nhỏ quanh thân não và vùng dưới đồi, mở rộng thể chai sang hai bên. Nếp nhỏ và các khe của tiểu não là hình
minh hoạ vẽ theo quy tắc: hướng và kiểu xếp theo giải phẫu, còn số lượng, độ rộng, độ sâu và vị trí từng nếp không phải số đo.
Đây là mô hình để học, không dùng cho mục đích y khoa.
Tệp `brain.glb` được chia sẻ theo CC BY 4.0.

Phông chữ Be Vietnam Pro và Bricolage Grotesque dùng theo giấy phép SIL Open Font License 1.1, không chỉnh sửa.

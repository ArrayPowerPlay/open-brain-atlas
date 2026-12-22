# Credits

## 3D brain model (`public/models/brain.glb`)

The model combines three open datasets. All were changed; none of the original authors endorse this project.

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

### 2. Folds of the cerebellum: 7 Tesla MRI of the ex vivo human brain at 100 micron resolution
- Data: OpenNeuro [ds002179](https://openneuro.org/datasets/ds002179), version 1.1.0
  ([doi:10.18112/openneuro.ds002179.v1.1.0](https://doi.org/10.18112/openneuro.ds002179.v1.1.0)).
- Authors: Edlow BL, Mareyam A, Horn A, Polimeni JR, Witzel T, Tisdall MD, Augustinack J, Stockmann JP, Diamond BR,
  Stevens A, Tirrell LS, Folkerth RD, Wald LL, Fischl B, van der Kouwe A.
- Cite: Edlow et al. (2019), Scientific Data 6, [doi:10.1038/s41597-019-0254-8](https://doi.org/10.1038/s41597-019-0254-8).
- Licence: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), as stated in its
  [`dataset_description.json`](https://s3.amazonaws.com/openneuro.org/ds002179/dataset_description.json).

### 3. Hypothalamus and brainstem borders: Allen Human Reference Atlas – 3D, 2020
- Song-Lin Ding, Joshua J. Royall, Susan M. Sunkin, Benjamin A.C. Facer, Phil Lesnar, Amy Bernard, Lydia Ng, Ed S. Lein (2020).
  "Allen Human Reference Atlas – 3D, 2020," RRID:SCR_017764, version 1.0.0. © 2019 Allen Institute for Brain Science.
  Available from the [Allen Institute](https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405).
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ("as of Sept. 1, 2022", stated on the page above).

### What was changed
- Surfaces were smoothed, simplified, cut into regions, given baked shading, rescaled, and compressed.
- The Allen labels were moved from MNI space onto the MSC01 brain. They define the hypothalamus, the upper part of the
  midbrain, and the two flat cuts between midbrain, pons and medulla.
- The cerebellum has the shape of MSC01, but its fine folds come from the ex vivo brain and are carved slightly deeper
  than measured so that they can be seen.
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

Mô hình não 3D ghép từ ba bộ dữ liệu mở, đều đã được chỉnh sửa:
- **Vỏ não, chất trắng, vùng sâu, thân não, hình dáng tiểu não:** người tham gia MSC01 của The Midnight Scan Club
  (Gordon và cộng sự, 2017), OpenNeuro ds000224, giấy phép CC0.
- **Nếp gấp nhỏ của tiểu não:** ảnh MRI 7 Tesla 100 micron của não hiến tặng (Edlow và cộng sự, 2019), OpenNeuro ds002179, CC0.
- **Vùng dưới đồi và ranh giới trong thân não:** Allen Human Reference Atlas – 3D, 2020, © 2019 Allen Institute for Brain
  Science, giấy phép CC BY 4.0.

Các thay đổi: làm mịn, giảm số tam giác, cắt thành vùng, nướng bóng đổ, căn khớp ba nguồn với nhau, khắc nếp tiểu não sâu hơn
một chút cho dễ thấy, mở rộng thể chai sang hai bên. Đây là mô hình để học, không dùng cho mục đích y khoa.
Tệp `brain.glb` được chia sẻ theo CC BY 4.0.

Phông chữ Be Vietnam Pro và Bricolage Grotesque dùng theo giấy phép SIL Open Font License 1.1, không chỉnh sửa.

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

### Lighter copies (`brain-medium.glb`, `brain-lesson.glb`, `brain-lesson-light.glb`)
The first is for the 3D brain and the quiz on phones and weaker computers, the other two are for the lessons. Made from
`brain.glb` by `scripts/model/slim.mjs`: the same meshes with fewer triangles (over a third, about a fifth and a seventh),
with the smooth surface directions (normals) taken from the closest point of `brain.glb`, nothing moved or added. The same credits and licence apply. The spinal cord and the connecting lines in the lessons are not
in any of these files: this project draws them by rule, as an illustration.

### Flat outlines of the same model (`src/features/lessons/brain3d/outlines.ts`)
Traced from `brain.glb` by `scripts/model/outlines.mjs`. The site draws them where the browser has no 3D graphics.
The same credits and licence apply, also to the pictures of the 3D brain in `docs/images/` and to `public/share.jpg`, the
picture beside shared links, which `scripts/share-image.mjs` takes from the glowing brain of the site.

### Licence of the resulting model
`brain.glb`, its three lighter copies and the outlines contain material adapted from the CC BY 4.0 atlas. They are shared under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): keep the credits above when you reuse them.
The code that builds it is MIT.

## Pictures in the History tab (`public/history/`)

All but one come from [Wikimedia Commons](https://commons.wikimedia.org/); the picture of the fly brain comes from an open access article in Nature.
The licence is the one stated on each file page, or in the article, on 2026-12-23.
None of the authors endorse this project. The resized copies keep the licence of the original.

| File | Source | Author | Date | Licence | Changes |
|---|---|---|---|---|---|
| `edwin-smith-papyrus.webp` | [Edwin Smith Papyrus v2](https://commons.wikimedia.org/wiki/File:Edwin_Smith_Papyrus_v2.jpg) | Jeff Dahl | c. 1600 BCE (papyrus) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `aristotle.webp` | [Aristotle Altemps Inv8575](https://commons.wikimedia.org/wiki/File:Aristotle_Altemps_Inv8575.jpg) | Roman copy after Lysippos; photo by Jastrow | 2006 (photo) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `galen.webp` | [Galenus](https://commons.wikimedia.org/wiki/File:Galenus.jpg) | Georg Paul Busch | 18th century | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `book-of-optics.webp` | [Thesaurus opticus Titelblatt](https://commons.wikimedia.org/wiki/File:Thesaurus_opticus_Titelblatt.jpg) | Unknown engraver; copy at the Bavarian State Library | 1572 (Latin edition) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `bencao-gangmu.webp` | [First edition of Bencao Gangmu; Chinese, 1590 Wellcome L0039328](https://commons.wikimedia.org/wiki/File:First_edition_of_Bencao_Gangmu%3B_Chinese,_1590_Wellcome_L0039328.jpg) | Li Shizhen; image from Wellcome Collection | c. 1590 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Resized and saved as WebP. |
| `descartes-pineal.webp` | [Descartes; Coordination of muscle and visual mechanisms. Wellcome L0002392](https://commons.wikimedia.org/wiki/File:Descartes%3B_Coordination_of_muscle_and_visual_mechanisms._Wellcome_L0002392.jpg) | After René Descartes; image from Wellcome Collection | 17th century | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Resized and saved as WebP. |
| `galvani-frog-legs.webp` | [Galvani-frogs-legs-electricity](https://commons.wikimedia.org/wiki/File:Galvani-frogs-legs-electricity.jpg) | David Ames Wells (book), after Luigi Galvani | 19th century | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `phrenology-chart.webp` | [Phrenologychart](https://commons.wikimedia.org/wiki/File:Phrenologychart.png) | Fowlers & Wells (publisher) | 19th century | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `phineas-gage.webp` | [Phineas Gage GageMillerPhoto2010-02-17 Unretouched Color Cropped](https://commons.wikimedia.org/wiki/File:Phineas_Gage_GageMillerPhoto2010-02-17_Unretouched_Color_Cropped.jpg) | Unknown photographer; from the Gage family | before 1861 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `paul-broca.webp` | [Paul Broca](https://commons.wikimedia.org/wiki/File:Paul_Broca.jpg) | Pierre Petit | c. 1860 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `cajal-purkinje.webp` | [PurkinjeCell](https://commons.wikimedia.org/wiki/File:PurkinjeCell.jpg) | Santiago Ramón y Cajal | 1899 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `brodmann-map.webp` | [Human Brodmann areas (K. Brodmann, 1909, p. 131, Fig. 85-86)](https://commons.wikimedia.org/wiki/File:Human_Brodmann_areas_(K._Brodmann,_1909,_p._131,_Fig._85-86).jpg) | Korbinian Brodmann | 1909 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `otto-loewi.webp` | [Otto Loewi in the Institute of Pharmacology in Graz, Austria, with equipment](https://commons.wikimedia.org/wiki/File:Otto_Loewi_in_the_Institute_of_Pharmacology_in_Graz,_Austria,_with_equipment.jpg) | Institute of Pharmacology, Graz | 1930s, as the source states | [CC BY-SA 3.0 DE](https://creativecommons.org/licenses/by-sa/3.0/de/) | Resized and saved as WebP. |
| `first-eeg.webp` | [1st-eeg](https://commons.wikimedia.org/wiki/File:1st-eeg.png) | Hans Berger | 1929 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `lobotomy-instruments.webp` | [Watts-Freeman lobotomy instruments. Wellcome L0026980](https://commons.wikimedia.org/wiki/File:Watts-Freeman_lobotomy_instruments._Wellcome_L0026980.jpg) | Wellcome Collection | 20th century | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Resized and saved as WebP. |
| `motor-map.webp` | [Human motor cortex topography](https://commons.wikimedia.org/wiki/File:Human_motor_cortex_topography.png) | Unknown artist, in a book by Stephen Walter Ranson; modified by Looie496 | 1920, modified 2008 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Cropped to the motor cortex and saved as WebP. |
| `squid.webp` | [Loligo vulgaris](https://commons.wikimedia.org/wiki/File:Loligo_vulgaris.jpg) | Hans Hillewaert | 2005 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Resized and saved as WebP. |
| `hippocampus.webp` | [Hippocampus and seahorse cropped](https://commons.wikimedia.org/wiki/File:Hippocampus_and_seahorse_cropped.JPG) | Professor Laszlo Seress; cropped by Anthonyhcole | 1980 (photo), 2010 (crop) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | Saved as WebP. |
| `torsten-wiesel.webp` | [Nobel Laureate Torsten Wiesel in 2011 Photo by Markus Marcetic for Young Academy of Sweden (cropped)](https://commons.wikimedia.org/wiki/File:Nobel_Laureate_Torsten_Wiesel_in_2011_Photo_by_Markus_Marcetic_for_Young_Academy_of_Sweden_(cropped).jpg) | Markus Marcetic for the Young Academy of Sweden | 2011 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Resized and saved as WebP. |
| `roger-sperry.webp` | [Roger Wolcott Sperry](https://commons.wikimedia.org/wiki/File:Roger_Wolcott_Sperry.jpg) | Unknown; from the U.S. National Library of Medicine | Unknown | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `cajal-hippocampus.webp` | [CajalHippocampus](https://commons.wikimedia.org/wiki/File:CajalHippocampus.jpeg) | Santiago Ramón y Cajal | 1911 | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `fmri-faces.webp` | [Haxby2001](https://commons.wikimedia.org/wiki/File:Haxby2001.jpg) | U.S. National Institute of Mental Health | 2012 (upload) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Resized and saved as WebP. |
| `green-algae.webp` | [Chlamydomonas6-1](https://commons.wikimedia.org/wiki/File:Chlamydomonas6-1.jpg) | Dartmouth Electron Microscope Facility, Dartmouth College | 2007 (upload) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) | Caption bar cropped off, resized and saved as WebP. |
| `fly-brain.webp` | [Neuronal wiring diagram of an adult brain, Fig. 1a](https://pmc.ncbi.nlm.nih.gov/articles/PMC11446842/) | Dorkenwald et al., Nature | 2024 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Panel a cropped, its letter removed, saved as WebP. |

## Fonts

Both are self-hosted, unmodified, under the [SIL Open Font License 1.1](https://openfontlicense.org/).

- **Be Vietnam Pro**, © 2021 The Be Vietnam Pro Project Authors ([source](https://github.com/bettergui/BeVietnamPro))
- **Bricolage Grotesque**, © 2022 The Bricolage Grotesque Project Authors ([source](https://github.com/ateliertriay/bricolage))

## Software in the published site

These libraries are bundled into the site, unmodified apart from the usual minification. All use the
[MIT License](https://opensource.org/license/mit), whose text stands below.

| Library | Copyright |
|---|---|
| [React](https://github.com/facebook/react) (`react`, `react-dom`, `scheduler`, `use-sync-external-store`) | © Meta Platforms, Inc. and affiliates |
| [three.js](https://github.com/mrdoob/three.js) | © 2010–2026 three.js authors |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | © 2019–2025 Poimandres |
| [drei](https://github.com/pmndrs/drei) | © 2020 react-spring |
| [three-stdlib](https://github.com/pmndrs/three-stdlib) | © 2021–2023 Poimandres |
| [meshoptimizer](https://github.com/zeux/meshoptimizer), the decoder that comes with three-stdlib | © 2016–2020 Arseny Kapoulkine |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | © 2018 Garrett Johnson |
| [zustand](https://github.com/pmndrs/zustand) | © 2019 Paul Henschel |
| [suspend-react](https://github.com/pmndrs/suspend-react) | © 2021 Paul Henschel |
| [its-fine](https://github.com/pmndrs/its-fine) | © 2022–2025 Poimandres |
| [react-use-measure](https://github.com/pmndrs/react-use-measure) | © 2019–2025 Poimandres |

<details>
<summary>Text of the MIT License</summary>

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

</details>

## Everything else

The drawings, 3D scenes, icons and texts of the lessons, experiments and other pages were made for this project.
Papers and articles behind the texts are linked on the pages that use them.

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
Tệp `brain.glb`, ba bản nhẹ hơn (một cho Não 3D và Quiz trên điện thoại và máy yếu, hai cho bài học) và các đường viền phẳng vẽ theo mô hình đều được chia sẻ theo CC BY 4.0.

Ảnh trong tab Lịch sử lấy từ Wikimedia Commons, riêng ảnh não ruồi lấy từ một bài báo mở của Nature. Tất cả thuộc phạm vi công cộng hoặc theo giấy phép CC BY, CC BY-SA. Bảng ở trên ghi tác giả,
nguồn, giấy phép và thay đổi của từng ảnh. Bản thu nhỏ giữ nguyên giấy phép của ảnh gốc.

Phông chữ Be Vietnam Pro và Bricolage Grotesque dùng theo giấy phép SIL Open Font License 1.1, không chỉnh sửa.

Các thư viện chạy trong web (React, three.js, React Three Fiber, drei...) dùng theo giấy phép MIT. Bảng ở trên ghi chủ sở hữu và
toàn văn giấy phép. Hình vẽ, cảnh 3D, biểu tượng và chữ còn lại do dự án này tự làm.

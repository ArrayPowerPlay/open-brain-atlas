# Kiểm tra link

Ngày kiểm tra: 2026-12-23. Cột “Đã đọc” ghi đúng mức đã đọc trước khi viết tóm tắt.
Kiểm tra lại tự động: `npm run check:links`. Lệnh này chỉ cho biết link còn mở được, không thay việc đọc lại.

- Link cuối cùng ghi `=` nghĩa là giữ nguyên link gốc.
- Một số trang PMC trả về trang “Checking your browser” cho lệnh tự động. Những bài đó được đọc bằng trình duyệt mở bình thường hoặc qua API chính thức của NCBI, Europe PMC.

## 0. Tổng quan nhanh

| Nguồn | Link gốc | Trạng thái | Đã đọc | Link dùng cuối cùng | Ghi chú |
|---|---|---|---|---|---|
| MIT Tutorial 1 | <https://ocw.mit.edu/courses/res-9-003-brains-minds-and-machines-summer-course-summer-2015/pages/tutorials/tutorial-1--basic-neuroscience/> | Tốt | curl: trang và toàn bộ lời thoại (transcript) của video | = | Không xem hình của video và slide |
| DeepMind 2017 | <https://deepmind.google/discover/blog/ai-and-neuroscience-a-virtuous-circle/> | Đổi địa chỉ | curl, đọc bản chữ của trang, trọn bài | <https://deepmind.google/blog/ai-and-neuroscience-a-virtuous-circle/> |  |

## 1. Neuron và glia

| Nguồn | Link gốc | Trạng thái | Đã đọc | Link dùng cuối cùng | Ghi chú |
|---|---|---|---|---|---|
| Neurons and Glia | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neurons-and-glia-113022> | Tốt | curl, đọc bản chữ của trang, trọn bài | = |  |
| Fields 2010 | <https://www.scientificamerican.com/blog/guest-blog/glia-the-new-frontier-in-brain-science/> | Tốt | curl, đọc bản chữ của trang, trọn bài | = | Con số 85% glia đã cũ, tóm tắt có ghi rõ |
| The Neuron (MSU) | <https://openbooks.lib.msu.edu/neuroscience/chapter/the-neuron> | Tốt | curl, đọc bản chữ của trang, trọn chương | <https://openbooks.lib.msu.edu/neuroscience/chapter/the-neuron/> | Trả 403 cho script tự xưng là bot, mở bình thường thì được |
| Allen & Lyons 2018 | <https://www.pure.ed.ac.uk/ws/files/88857414/Allen_Lyons_Science_Glia_Review_authors_accepted_manuscript.pdf> | Tốt | PDF: tóm tắt, mở đầu, phần đầu về hình thành CNS, kết luận, chú thích hình | = | Chưa đọc hết phần giữa |

## 2. Truyền tín hiệu

| Nguồn | Link gốc | Trạng thái | Đã đọc | Link dùng cuối cùng | Ghi chú |
|---|---|---|---|---|---|
| Ion Channels and Action Potentials | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/ion-channels-and-action-potentials-111422> | Tốt | curl, đọc bản chữ của trang, trọn bài | = |  |
| Action Potential Interactive | <https://www.brainfacts.org/for-educators/for-the-classroom/2025/action-potential-interactive-062325> | Tốt | Playwright (mở như người đọc), đã mở và bấm thử mô phỏng PhET Neuron | = | Trang này dẫn sang PhET, mô phỏng không nằm trong trang |
| Action Potentials (MSU) | <https://openbooks.lib.msu.edu/neuroscience/chapter/action-potentials/> | Tốt | curl, đọc bản chữ của trang, trọn chương | = | 403 cho script như trên |
| Synapses and Neurotransmission | <https://brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/synapses-and-neurotransmission-113022> | Hỏng khi thiếu www | curl, đọc bản chữ của trang, trọn bài | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/synapses-and-neurotransmission-113022> | Tên miền không có www không trả lời |
| Neuron Conversations | <https://www.brainfacts.org/Brain-Anatomy-and-Function/Cells-and-Circuits/2012/Neuron-Conversations> | Tốt | curl, đọc bản chữ của trang, trọn bài | = |  |

## 3. Tính dẻo của não

| Nguồn | Link gốc | Trạng thái | Đã đọc | Link dùng cuối cùng | Ghi chú |
|---|---|---|---|---|---|
| Storing Memories in Your Synapses | <https://www.brainfacts.org/thinking-sensing-and-behaving/learning-and-memory/2018/storing-memories-in-your-synapses-101118> | Tốt | curl, đọc bản chữ của trang, trọn bài | = |  |
| Lüscher & Malenka 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3367554> | Tốt | curl: tóm tắt, mở đầu, phần thụ thể AMPA/NMDA, kết luận | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3367554/> | Chưa đọc hết phần cơ chế phân tử |
| Hebbian theory | <https://en.wikipedia.org/wiki/Hebbian_theory> | Tốt | curl: từ đầu tới mục neuron gương | = | Chưa đọc hết mục neuron gương và phần sau |
| Neuronal Dynamics 19.1 | <https://neuronaldynamics.epfl.ch/online/Ch19.S1.html> | Tốt | curl, đọc bản chữ của trang, trọn mục | = |  |
| Feldman 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3431193> | Tốt | NCBI E-utilities (bản XML): mở đầu, các dạng STDP, kết luận | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3431193/> | Chưa đọc hết phần cơ chế |
| Schultz, Dayan, Montague 1997 | <https://www.gatsby.ucl.ac.uk/~dayan/papers/sdm97.html> | Tốt | Trang tóm tắt và PDF: mở đầu, kết quả ở khỉ, đầu phần mô hình TD | = | Chưa đọc hết phần mô hình |
| Rasch & Born 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3768102> | Tốt | Playwright (mở như người đọc): tóm tắt, đầu phần mở đầu, kết luận | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3768102/> | Bài rất dài, không đọc các chương giữa |
| Tononi & Cirelli 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3921176/> | Tốt | NCBI E-utilities (bản XML): mở đầu, phần lập luận đầu tiên, kết luận và hạn chế | = | Không đọc hết phần bằng chứng |
| Richards et al. 2019 | <https://kriegeskortelab.zuckermaninstitute.columbia.edu/sites/default/files/content/Richards_etal_NatNeurosci_2019.pdf> | Đổi địa chỉ | PDF: tóm tắt, mở đầu, phần đầu kết luận | <https://kriegeskortelab.zuckermaninstitute.columbia.edu/sites/kriegeskortelab.zuckermaninstitute.columbia.edu/files/content/Richards_etal_NatNeurosci_2019.pdf> | Không đọc phần giữa |

## 4. Giải phẫu chức năng

| Nguồn | Link gốc | Trạng thái | Đã đọc | Link dùng cuối cùng | Ghi chú |
|---|---|---|---|---|---|
| Know Your Brain | <https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-know-your-brain> | Tốt | curl, đọc bản chữ của trang, trọn bài | = | 403 cho script tự xưng là bot |
| Major Brain Landmarks | <https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2022/major-brain-landmarks-110822> | Tốt | curl, đọc bản chữ của trang, trọn bài | = |  |
| External Brain Anatomy (MSU) | <https://openbooks.lib.msu.edu/neuroscience/chapter/external-brain-anatomy/> | Tốt | curl, đọc bản chữ của trang, trọn chương | = | 403 cho script như trên |
| Kanwisher 2010 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2895137> | Tốt | Playwright (mở như người đọc): tóm tắt, mở đầu, đầu phần bằng chứng, kết luận | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2895137/> | Không đọc hết phần giữa |
| Miller & Cohen 2001 | <https://ekmillerlab.mit.edu/wp-content/uploads/2013/03/Miller-Cohen-2001.pdf> | **404** | NCBI E-utilities: **chỉ phần tóm tắt** | <https://pubmed.ncbi.nlm.nih.gov/11283309/> | Có bản PDF ở nơi khác nhưng đóng dấu “chỉ dùng cá nhân”, nên không dẫn |
| LeDoux 2000 | <https://www.cns.nyu.edu/ledoux/pdf/155.pdf> | Tốt | PDF: tóm tắt, mở đầu, một phần về LTP ở hạch hạnh nhân, kết luận | = | Không đọc hết phần mạch thần kinh |
| Petersen & Posner 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3413263> | Tốt | curl: tóm tắt, mở đầu, phần lớn mục ba mạng gốc, phần tự điều chỉnh | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3413263/> | Không đọc hết |

## 5. Chất điều biến và stress

| Nguồn | Link gốc | Trạng thái | Đã đọc | Link dùng cuối cùng | Ghi chú |
|---|---|---|---|---|---|
| Classical Neurotransmitters | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2012/classical-neurotransmitters-brain-communicators> | Tốt | curl, đọc bản chữ của trang, trọn bài | = |  |
| How Stress Impacts… | <https://brainfacts.org/brain-anatomy-and-function/body-systems/2022/stress-the-brain-and-body-102822> | Hỏng khi thiếu www | curl, đọc bản chữ của trang, trọn bài | <https://www.brainfacts.org/brain-anatomy-and-function/body-systems/2022/stress-the-brain-and-body-102822> | Tên miền không có www không trả lời |
| HPA Axis (MSU) | <https://openbooks.lib.msu.edu/neuroscience/chapter/hpa-axis/> | Tốt | curl, đọc bản chữ của trang, trọn chương | = | 403 cho script như trên |
| Metalearning | <https://en.wikipedia.org/wiki/Metalearning_(neuroscience)> | Tốt | curl, đọc bản chữ của trang, trọn bài | = | Bài ít nguồn, tóm tắt có ghi rõ |
| Arnsten 2009 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2907136/> | Tốt | curl: tóm tắt, mở đầu, Hộp 1, phần stress kéo dài, kết luận | = | Không đọc hết phần đường tín hiệu nội bào |
| McEwen 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5573220> | Tốt | Europe PMC (bản XML): tóm tắt, mở đầu, định nghĩa stress, kết luận | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5573220/> | Không đọc hết phần giữa |

## 6. Phương pháp

| Nguồn | Link gốc | Trạng thái | Đã đọc | Link dùng cuối cùng | Ghi chú |
|---|---|---|---|---|---|
| Noninvasive Tools | <https://www.brainfacts.org/in-the-lab/tools-and-techniques/2023/tools-used-for-human-research-030923> | Tốt | curl, đọc bản chữ của trang, trọn bài | = |  |
| Logothetis 2012 | <https://sfn.org/~/media/SfN/Documents/Short%20Courses/2012%20Short%20Course%20II/SCII%20%20What%20We%20Can%20and%20What%20We%20Cant%20Do%20with%20fMRI.ashx> | Chuyển hướng sang www | PDF, trọn bài | <https://www.sfn.org/~/media/SfN/Documents/Short%20Courses/2012%20Short%20Course%20II/SCII%20%20What%20We%20Can%20and%20What%20We%20Cant%20Do%20with%20fMRI.ashx> |  |
| Jonas & Kording 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5230747> | Tốt | NCBI E-utilities (bản XML): tóm tắt, mở đầu, thảo luận | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5230747/> | Không đọc từng thí nghiệm ở phần giữa |
| Button et al. 2013 | <https://research-information.bris.ac.uk/en/publications/power-failure-why-small-sample-size-undermines-the-reliability-of/> | Trang chặn (xác minh chống bot) | curl trang Nature: **chỉ tóm tắt và Key Points** | <https://www.nature.com/articles/nrn3475> | Không vượt lớp xác minh, dùng trang nhà xuất bản thay |
| Simons et al. 2016 | <https://www.psychologicalscience.org/publications/brain-training.html> | Tốt | curl, đọc bản chữ của trang, trọn trang giới thiệu; tóm tắt bài gốc qua NCBI | = | Chưa đọc bài gốc hơn 80 trang |

## Nguồn thêm cho mục Sự thật & hiểu nhầm

| Nguồn | Link | Đã đọc |
|---|---|---|
| Herculano-Houzel 2009 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2776484/> | Tóm tắt, các đoạn và bảng về số neuron, glia, tiểu não |
| von Bartheld et al. 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5063692/> | Tóm tắt, mở đầu, các đoạn về tỉ lệ glia và số neuron |
| Nielsen et al. 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3743825/> | Tóm tắt, mở đầu, các đoạn thảo luận về “não trái/não phải” |
| Raichle & Gusnard 2002 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC124895/> | Phần lớn bài bình luận ngắn này |
| Maguire et al. 2000 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC18253/> | Tóm tắt, phương pháp, kết quả chính |
| Schultz 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767/> | Tóm tắt, mở đầu, phần đáp ứng dopamine, kết luận |
| MIT McGovern 2024 | <https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/> | Gần trọn bài |
| BrainFacts 2021, nociceptors | <https://www.brainfacts.org/thinking-sensing-and-behaving/pain/2021/why-doesnt-the-brain-have-nociceptors-020321> | Trọn bài |
| UTHealth, Descending Motor Pathways | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter02.html> | Tải bằng curl ngày 2026-12-23; đọc các đoạn về đường đi xuống tuỷ sống: khoảng 90% sợi của bó vỏ–tuỷ bắt chéo ở hành não, phần còn lại bắt chéo ở tuỷ sống. Dùng cho ý “phần lớn tín hiệu bắt chéo” của mục `crossed-wiring`; trang này không nói về đột quỵ hay lý do bắt chéo |

## Nguồn thêm cho nội dung 20 vùng não

Đọc ngày 2026-12-23. Trang web đọc bằng script với tên khách chung chung (không giả làm trình duyệt). Bài trên PMC đọc qua NCBI E-utilities, không mở trang PMC.
Trang nào từ chối (StatPearls hiện reCAPTCHA; NINDS và MSU trả 403 cho script) thì không dùng làm nguồn cho nội dung vùng. Các mục NINDS, MSU đã được đọc trước đó (xem trên) chỉ xuất hiện ở phần đọc thêm.
OpenStax ghi điều khoản không cho đưa sách vào công cụ AI tạo sinh khi chưa xin phép, nên không dùng làm nguồn và không dẫn link.

Mục có dấu ★ cũng nằm trong tab Tài liệu.

| Nguồn | Link | Đã đọc |
|---|---|---|
| ★ BrainFacts 2012, Different Facets of Memory | <https://www.brainfacts.org/thinking-sensing-and-behaving/learning-and-memory/2012/different-facets-of-memory> | Phần lớn bài, trừ đoạn mở đầu |
| ★ BrainFacts 2018, The Anatomy of Emotions | <https://www.brainfacts.org/thinking-sensing-and-behaving/emotions-stress-and-anxiety/2018/the-anatomy-of-emotions-090618> | Trọn bài |
| ★ QBI, Corpus callosum | <https://qbi.uq.edu.au/brain/brain-anatomy/corpus-callosum> | Gần trọn trang |
| ★ UTHealth, Overview of the Nervous System | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter01.html> | Các đoạn về thuỳ não, thể chai, gian não, thân não; chưa đọc hết phần tuỷ sống và lát cắt |
| ★ UTHealth, Motor Cortex | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter03.html> | Trọn chương |
| ★ UTHealth, Basal Ganglia | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter04.html> | Trọn chương, trừ phần câu hỏi |
| ★ UTHealth, Cerebellum | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter05.html> | Từ đầu tới mục 5.6, chưa đọc hết phần hệ thống điều khiển |
| ★ Khasawneh et al. 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6057699/> | Gần trọn bài |
| ★ Uddin et al. 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6032992/> | Gần trọn bài |
| ★ de Haan et al. 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7305066/> | Tóm tắt, mở đầu, các đoạn bằng chứng chính, phần cuối |
| UTHealth, Somatosensory Processes | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter05.html> | Các mục về vỏ não, cảm giác đau, hội chứng Wallenberg |
| UTHealth, Olfaction and Gustation | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter09.html> | **Chỉ các đoạn về đồi thị** |
| UTHealth, Visual Processing: Cortical Pathways | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter15.html> | Mục 15.1, 15.2 và vài ca minh hoạ |
| UTHealth, Descending Motor Pathways | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter02.html> | **Chỉ các đoạn về đường đi xuống tuỷ sống** |
| UTHealth, Hypothalamus: Structural Organization | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter01.html> | Mở đầu, giải phẫu, các đoạn về nhịp ngày đêm |
| UTHealth, Hypothalamic Control of Pituitary Hormone | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter02.html> | **Chỉ phần tuyến yên sau** |
| UTHealth, Central Control of the Autonomic Nervous System | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter03.html> | Gần trọn chương |
| UTHealth, Limbic System: Hippocampus | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter05.html> | Phần lớn chương |
| UTHealth, Limbic System: Amygdala | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter06.html> | Phần lớn chương |
| UTHealth, Higher Cortical Functions | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter09.html> | Trọn chương |
| BrainFacts 2012, Mapping the Brain | <https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2012/mapping-the-brain> | Gần trọn bài |
| BrainFacts, Glossary | <https://www.brainfacts.org/Glossary> | **Chỉ các mục từ liên quan** |
| QBI, Lobes of the brain | <https://qbi.uq.edu.au/brain/brain-anatomy/lobes-brain> | Gần trọn trang |
| QBI, The limbic system | <https://qbi.uq.edu.au/brain/brain-anatomy/limbic-system> | Phần hồi hải mã và hạch hạnh nhân |
| QBI, Where are memories stored | <https://qbi.uq.edu.au/memory/where-are-memories-stored> | Gần trọn trang |
| Van Horn et al. 2012 (Phineas Gage) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3353935/> | Tóm tắt, mở đầu, vài đoạn thảo luận |
| Fedorenko & Blank 2020 (vùng Broca) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7211504/> | Tóm tắt, phần đầu, hộp về phát âm |
| Gordon et al. 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10172144/> | **Chỉ tóm tắt** |
| Karnath & Rorden 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3348466/> | Tóm tắt và phần đầu |
| Rolls 2019 (hồi đai) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6875144/> | Tóm tắt, mở đầu, đoạn về tổn thương, kết luận |
| Wolff & Vann 2019 (đồi thị) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6325267/> | Tóm tắt, mở đầu, phần cuối |
| Squire 2009 (bệnh nhân H.M.) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2649674/> | Nửa đầu bài |
| Sorrells et al. 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6179355/> | **Chỉ tóm tắt** |
| Ihunwo et al. 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5270414/> | Tóm tắt và mở đầu |
| Adolphs et al. 1995 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6577662/> | **Chỉ tóm tắt** (NCBI không có toàn văn dạng chữ) |
| Adolphs 2008 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2580742/> | Tóm tắt và phần đầu |
| Brinker et al. 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4016637/> | Tóm tắt, phần đầu, vài đoạn sau |
| Yamada et al. 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8056523/> | Tóm tắt và mở đầu |
| Van Overwalle et al. 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7588399/> | **Chỉ mở đầu và kết luận** |
| Zhang et al. 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11034386/> | Tóm tắt và mở đầu |
| Schnetzer et al. 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10064471/> | Tóm tắt, mở đầu, đoạn về giải phẫu |
| Ikeda et al. 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5368202/> | Tóm tắt, mở đầu, phần cầu não |
| Brown et al. 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3621793/> | Bài rất dài: tóm tắt và các đoạn về thân não, giấc ngủ REM |

## Nguồn của 9 cảnh neuron (2026-12-23)

Các cảnh neuron không còn dùng OpenStax. Nguồn thay thế khai báo ở `src/data/lessons/sources.ts`.
Trang của UTHealth, BrainFacts và Neuronal Dynamics tải thẳng về đọc. Bài trên PMC đọc qua NCBI E-utilities,
vì trang web của PMC yêu cầu kiểm tra trình duyệt với truy cập tự động.

| Nguồn | URL | Phần đã đọc | Dùng cho cảnh |
|---|---|---|---|
| UTHealth, chương 2 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter02.html> | Các đoạn về kênh Na⁺, K⁺ và điện thế hoạt động | 2 |
| UTHealth, chương 3 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter03.html> | Các đoạn về lan truyền và myelin | 1, 5 |
| UTHealth, chương 6 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter06.html> | Các đoạn về EPSP, IPSP và cộng dồn | 4, 7 |
| UTHealth, chương 7 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter07.html> | Các đoạn về LTP, LTD | 6 |
| UTHealth, chương 8 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html> | Các đoạn về cấu tạo và loại tế bào | 1, 4 |
| UTHealth, chương 11 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter11.html> | Các đoạn về thụ thể acetylcholine | 4 |
| UTHealth, chương 13 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter13.html> | Các đoạn về glutamate và GABA | 3 |
| Đo điện thế màng (2022) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9661650/> | Tóm tắt và các đoạn liên quan | 2, 4 |
| Suminaite et al. 2019 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6772175/> | Tóm tắt và các đoạn liên quan | 5 |
| Cohen et al. 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6978798/> | Tóm tắt và các đoạn liên quan | 5 |
| Chorghay et al. 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6251003/> | Tóm tắt và các đoạn liên quan | 5 |
| de León-López et al. 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11754374/> | Tóm tắt và các đoạn liên quan | 6 |
| Schultz 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767/> | Tóm tắt và các đoạn liên quan, chú thích hình 2–4 | 8 |
| Buzsáki & Wang 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4049541/> | Tóm tắt và các đoạn liên quan | 9 |
| Interneuron somatostatin (2019) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6627222/> | **Chỉ tóm tắt** | 9 |

Đọc lại cho các cảnh này: BrainFacts "storing memories", Neuronal Dynamics 19.1, Feldman (STDP).
Lüscher & Malenka lần này chỉ mở được phần tóm tắt. Bản PDF của Schultz, Dayan & Montague 1997 lần này không
đọc được chữ, nên cảnh 8 dựa vào Schultz 2016, bài có in lại hình của bài 1997.

## Nguồn của cảnh `brain-map` (2026-12-24)

Các trang tải thẳng về đọc; bài PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| BrainFacts, các phần của não | xem `brainfacts-brain-landmarks` | Trọn bài | Bốn thuỳ, thể chai, vùng sâu, thân não và tiểu não |
| BrainFacts, mạng neuron | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neural-networks-110822> | Trọn bài | Đường nối; ví dụ xem phim: đồi thị, thuỳ chẩm, thái dương, đỉnh, và chẩm gửi ngược về đồi thị |
| UTHealth, phần 2 chương 1 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter01.html> | Mục 1.1–1.4, một phần 1.5–1.6 | Chất trắng, thể chai, các phần của thân não |
| UTHealth, phần 2 chương 13 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter13.html> | Phần câu hỏi và đáp án về đồi thị | Đồi thị nhận tín hiệu của mọi giác quan trừ khứu giác |
| Bài tổng quan về các bó chất trắng, 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10083342/> | Đoạn chia ba kiểu bó sợi | Ba kiểu đường nối: giữa hai nửa, trong một nửa, giữa vỏ não và phần dưới |
| MIT McGovern 2024 | <https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/> | Đoạn nói về việc dùng cả bộ não | Câu cố định "cả bộ não luôn hoạt động" của mọi cảnh trên não 3D |
## Nguồn của tab Lịch sử (2026-12-23)

Trang web tải bằng script với tên khách chung chung; bài PMC đọc qua Europe PMC. “Trích đoạn” nghĩa là chỉ đọc những câu và đoạn
liên quan tới ý được viết, không đọc trọn bài. Trang mô tả của từng ảnh đã được mở đọc (nguồn, tác giả, giấy phép); xem `CREDITS.md`.
Lần soát độc lập đã đọc lại các đoạn liên quan của mọi nguồn trong bảng, trừ những chỗ ghi ở `docs/content-review.md`.

| Nguồn | Link | Đã đọc |
|---|---|---|
| Edwin Smith papyrus (van Middendorp 2010) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2989268/> | Trích đoạn: niên đại, vài ca, kết luận |
| Wikipedia, Edwin Smith Papyrus | <https://en.wikipedia.org/wiki/Edwin_Smith_Papyrus> | Trích đoạn: niên đại, màng não, bề mặt não, dịch não tuỷ, liệt, cách chữa |
| Hippocrates, On the Sacred Disease | <https://classics.mit.edu/Hippocrates/sacred.html> | Trích đoạn: não là nguồn của vui buồn, đờm và mật |
| Aristotle, Parts of Animals II | <https://classics.mit.edu/Aristotle/parts_animals.2.ii.html> | Phần 7: não làm dịu sức nóng của tim |
| Reynolds 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7304406/> | Trích đoạn về Plato, Aristotle, Galen, Fritsch và Hitzig |
| SEP, Galen | <https://plato.stanford.edu/entries/galen/> | Trích đoạn về não, nơi điều khiển, thí nghiệm trên động vật |
| Xiang & Venkatesan 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9877481/> | Trích đoạn về rete mirabile, Berengario, Vesalius |
| Rocca 1997 (Galen và não thất) | <https://doi.org/10.1080/09647049709525710> | **Chỉ tóm tắt** |
| Tbakhi & Amr 2007 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6074172/> | Trích đoạn về thị giác và mắt |
| Wikipedia, Ibn al-Haytham | <https://en.wikipedia.org/wiki/Ibn_al-Haytham> | Trích đoạn: niên đại sách, nhìn hoàn tất trong não, ảnh xuôi chiều |
| Aaen-Stockdale 2008 | <https://doi.org/10.1068/p5940> | **Chỉ tóm tắt** |
| Nguồn gốc câu của Lý Thời Trân (Religions 2025) | <https://www.mdpi.com/2077-1444/16/12/1476/html> | Tóm tắt, mở đầu, đoạn điểm lại tranh luận; không đọc hết phần Đạo giáo |
| Birch 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7906889/> | Các đoạn nói về não và “nguyên thần” |
| Engelhardt 2021 (Descartes) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8283885/> | Trích đoạn: năm xuất bản, tuyến H, tinh khí |
| Caron 2015 (Willis) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4595957/> | Trích đoạn về Descartes và Steno |
| Wikipedia, Pineal gland | <https://en.wikipedia.org/wiki/Pineal_gland> | Trích đoạn về melatonin |
| National MagLab, Luigi Galvani | <https://nationalmaglab.org/magnet-academy/history-of-electricity-magnetism/pioneers/luigi-galvani/> | Trích đoạn: thí nghiệm, năm 1791, Volta |
| Từ điện động vật tới kênh ion (Biomolecules 2024) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11202063/> | Trích đoạn về Galvani, Volta, sợi thần kinh mực |
| Piccolino 1998 | <https://doi.org/10.1016/S0361-9230(98)00026-4> | **Chỉ tóm tắt** |
| Parker Jones 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6143440/> | Tóm tắt và vài đoạn mở đầu |
| Bauerle 2026 (não tướng học) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13526536/> | Tóm tắt, phần về Gall, Spurzheim |
| Smithsonian, Phineas Gage | <https://www.smithsonianmag.com/history/phineas-gage-neurosciences-most-famous-patient-11390067/> | Trích đoạn: Harlow, Macmillan, Chile, năm mất, tấm ảnh |
| Van Horn 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3353935/> | Tóm tắt, mở đầu, đoạn về vùng tổn thương |
| Auffret 2026 | <https://doi.org/10.1080/0964704X.2025.2592020> | **Chỉ tóm tắt** |
| Nasios 2019 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6679886/> | Tóm tắt, mô hình kinh điển |
| Dronkers 2007 | <https://doi.org/10.1093/brain/awm042> | **Chỉ tóm tắt** |
| Engelhardt 2019 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6601299/> | Trích đoạn về Broca, Leborgne, Lelong, Dax |
| García-Lorenzo 2025 (Cajal) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12568619/> | Tóm tắt, mở đầu, đoạn về năm 1888 |
| NobelPrize.org 1906 | <https://www.nobelprize.org/prizes/medicine/1906/article/> | Trích đoạn về đề cử và thuyết lưới |
| Ghosh 2020 (Golgi) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7769101/> | Tóm tắt, mở đầu |
| Torres-Pérez 2026 (Estable) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13874221/> | Trích đoạn: kính hiển vi điện tử, bài năm 1954 về chỗ hai neuron gặp nhau |
| Kettenmann 2025 (tế bào hỗ trợ) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11920685/> | Trích đoạn: khoảng năm 1900, kênh nối giữa tế bào hình sao |
| Zilles 2018 (Brodmann) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6202576/> | Trích đoạn: đời, bản đồ, quan điểm về chức năng |
| Hansson 2025 (vợ chồng Vogt) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12498338/> | **Tóm tắt và mở đầu** |
| Loewi, Nobel Lecture | <https://www.nobelprize.org/prizes/medicine/1936/loewi/lecture/> | Phần đầu và đoạn về “chất vagus” |
| Linda Hall Library, Otto Loewi | <https://www.lindahall.org/about/news/scientist-of-the-day/otto-loewi/> | Trích đoạn: giấc mơ, năm 1938 |
| Bechtel 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10600054/> | Trích đoạn về Loewi, “súp” và “tia lửa”, Eccles |
| Caeira 2023 (Berger) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10756801/> | Trích đoạn: 1924, 1929, alpha, Adrian, năm 1935 |
| Zeidman 2014 (Berger và Quốc xã) | <https://doi.org/10.1177/0883073813486558> | **Chỉ tóm tắt** |
| Coenen & Zayachkivska 2013 (Beck) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3902832/> | Trích đoạn về Caton, Beck, Berger |
| Phillips 2026 (nguồn của EEG) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12903115/> | Mở đầu: công dụng, nguồn gốc tín hiệu |
| Mehta 2024 (Moniz) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11578627/> | Tóm tắt, đoạn về tác hại và đồng ý của người bệnh |
| NobelPrize.org 1949, bài về Moniz | <https://www.nobelprize.org/prizes/medicine/1949/moniz/article/> | Phần lớn các đoạn về Moniz, Freeman, tác hại, thuốc 1952 |
| Gordon 2023 (homunculus) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10172144/> | Tóm tắt, mở đầu |
| Isitan 2020 | <https://doi.org/10.1016/j.eplepsyres.2020.106363> | **Chỉ tóm tắt** |
| Hodgkin & Huxley 1952 | <https://doi.org/10.1113/jphysiol.1952.sp004764> | **Chỉ xác nhận tên bài** (không có tóm tắt) |
| Wikipedia, Hodgkin–Huxley model | <https://en.wikipedia.org/wiki/Hodgkin%E2%80%93Huxley_model> | Mở đầu, các thành phần của mô hình |
| Korngreen 2026 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13336477/> | Tóm tắt, mở đầu |
| Squire 2009 (H.M.) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2649674/> | Đã đọc nửa đầu ở lần trước (xem trên); lần này Europe PMC lỗi 500 |
| Annese 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3916843/> | Tóm tắt, mở đầu |
| Hubel & Wiesel 1959 | <https://doi.org/10.1113/jphysiol.1959.sp006308> | **Chỉ xác nhận tên bài** (không có tóm tắt) |
| NobelPrize.org 1981, thông cáo | <https://www.nobelprize.org/prizes/medicine/1981/press-release/> | Phần lớn thông cáo |
| Barwich 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12381405/> | Tóm tắt và các đoạn về Hubel, Wiesel, Penfield |
| DiCarlo 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3306444/> | **Chỉ tóm tắt** |
| de Haan 2020 (não chia đôi) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7305066/> | Tóm tắt, mở đầu, đoạn mô tả thí nghiệm |
| Nature 2012, A tale of two halves | <https://www.nature.com/articles/483260a> | Trích đoạn |
| Pinto 2017 | <https://doi.org/10.1093/brain/aww358> | **Chỉ tóm tắt** |
| Nielsen 2013 (não trái, não phải) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3743825/> | **Chỉ tóm tắt** ở lần này |
| Bliss & Lømo 1973 | <https://doi.org/10.1113/jphysiol.1973.sp010273> | **Chỉ tóm tắt** |
| Lømo 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11626224/> | Trích đoạn: 1966, 1968, Hebb, lần không lặp lại được |
| LTP 50 năm (2024) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11343267/> | Mở đầu và đoạn về vai trò với hành vi |
| Ogawa 1990 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC55275/> | **Chỉ tóm tắt** |
| Logothetis 2008 | <https://doi.org/10.1038/nature06976> | **Chỉ tóm tắt** |
| Eklund 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4948312/> | **Chỉ tóm tắt**; đã xác nhận có đính chính (doi 10.1073/pnas.1612033113) nhưng chưa đọc bản đính chính |
| Wikipedia, fMRI | <https://en.wikipedia.org/wiki/Functional_magnetic_resonance_imaging> | Phần lịch sử |
| Boyden 2005 | <https://doi.org/10.1038/nn1525> | **Chỉ tóm tắt** |
| Li & Roth 2026 (Nobel 2026) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13869429/> | Phần lớn các đoạn chính |
| Dorkenwald 2024 (FlyWire) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11446842/> | Tóm tắt, mở đầu |
| White 1986 (C. elegans) | <https://doi.org/10.1098/rstb.1986.0056> | **Chỉ tóm tắt** |
| Video TED-Ed về H.M. | <https://www.youtube.com/watch?v=KkaXNvzE4pk> | Xác nhận qua oEmbed, **chỉ đọc phần giới thiệu**, chưa xem |
| Video Nature về quang di truyền | <https://www.youtube.com/watch?v=I64X7vHSHOE> | Xác nhận qua oEmbed, **chỉ đọc phần giới thiệu**, chưa xem |

## Nguồn của tab Thí nghiệm (2026-12-24)

Các con số trong thí nghiệm là số minh hoạ; nguồn chỉ được dùng cho chiều thay đổi (mạnh hơn, chậm hơn, tắt hẳn).

| Nguồn | Link | Trạng thái | Đã đọc | Dùng cho |
|---|---|---|---|---|
| Neuroscience Online, chương 1 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter01.html> | Tốt | Mục 1.2–1.4 | Kích thích neuron |
| Neuronal Dynamics 1.3 | <https://neuronaldynamics.epfl.ch/online/Ch1.S3.html> | Tốt | Các đoạn về ngưỡng và dòng điện không đổi | Kích thích neuron |
| Neuronal Dynamics 1.4 | <https://neuronaldynamics.epfl.ch/online/Ch1.S4.html> | Tốt | Mục 1.4.1 | Kích thích neuron |
| Freeman và cs. 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4735253/> | Tốt | Các đoạn về mất myelin, hệ số an toàn, đường kính sợi trục | Bỏ myelin |
| Felts và cs. 1997 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6573430/> | Tốt | Chỉ đọc tóm tắt; toàn văn chưa đọc | Bỏ myelin |
| Scholarpedia: STDP | <http://www.scholarpedia.org/article/Spike-timing_dependent_plasticity> | Tốt | Hình 1 và các đoạn về thí nghiệm | Dạy hai neuron |
## Nguồn của cảnh `neuron-types` (2026-12-24)

Trang của UTHealth, BrainFacts và Queensland Brain Institute tải thẳng về đọc. Hai bài PMC đọc bản đầy đủ qua Europe PMC.
Không dùng được: trang NINDS "Life and Death of a Neuron" (403) và NCBI Bookshelf NBK11154 (đòi kiểm tra trình duyệt), nên đã đổi sang nguồn khác.

| Nguồn | URL | Phần đã đọc | Dùng cho |
|---|---|---|---|
| BrainFacts, Neurons and Glia | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neurons-and-glia-113022> | Các đoạn về neuron | Neuron có nhiều hình dạng; sợi trục có thể dài hơn một mét |
| UTHealth 1.8 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html> | Mục phân loại neuron và chú thích hình 8.9, 8.10 | Cách gọi tên theo hình dáng, người mô tả; tế bào tháp, Purkinje |
| Queensland Brain Institute | <https://qbi.uq.edu.au/brain/brain-anatomy/types-neurons> | Trọn bài | Ba loại ở tuỷ sống; phân loại neuron trong não chưa xong |
| UTHealth 2.2 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter02.html> | Mục neuron cảm giác ngoại biên và chú thích hình 2.2, 2.3 | Một nhánh ra da, một nhánh vào hệ thần kinh trung ương, thân nằm ngoài sợi |
| UTHealth 3.1 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter01.html> | Các đoạn về neuron vận động alpha và đơn vị vận động | Tuỷ sống tới cơ, cơ co; một neuron nối với nhiều sợi cơ |
| UTHealth 3.5 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter05.html> | Mở đầu, vỏ tiểu não, mục tế bào Purkinje và chú thích hình 5.7 | Quạt sợi nhánh gần như phẳng |
| Zavvarian et al. 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7247430/> | Tóm tắt, mở đầu, đoạn phân loại neuron trung gian | Loại tại chỗ có sợi ngắn, loại khác vươn xa |
| Elston et al. 2011 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3039119/> | Mở đầu và phần phương pháp | Neuron phổ biến nhất ở vỏ não; sợi nhánh ở đỉnh |
| Gómez-Nieto et al. 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7563436/> | Phần 1, đầu phần 5 và chú thích hình 1 | Phản xạ giật mình do thân não tạo ra; đường chính qua cầu não mới được mô tả đầy đủ ở chuột, ở người chưa rõ |
## Nguồn của cảnh `brain-map` (2026-12-24)

Các trang tải thẳng về đọc; bài PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| BrainFacts, các phần của não | xem `brainfacts-brain-landmarks` | Trọn bài | Bốn thuỳ, thể chai, vùng sâu, thân não và tiểu não |
| BrainFacts, mạng neuron | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neural-networks-110822> | Trọn bài | Đường nối; ví dụ xem phim: đồi thị, thuỳ chẩm, thái dương, đỉnh, và chẩm gửi ngược về đồi thị |
| UTHealth, phần 2 chương 1 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter01.html> | Mục 1.1–1.4, một phần 1.5–1.6 | Chất trắng, thể chai, các phần của thân não |
| UTHealth, phần 2 chương 13 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter13.html> | Phần câu hỏi và đáp án về đồi thị | Đồi thị nhận tín hiệu của mọi giác quan trừ khứu giác |
| Bài tổng quan về các bó chất trắng, 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10083342/> | Đoạn chia ba kiểu bó sợi | Ba kiểu đường nối: giữa hai nửa, trong một nửa, giữa vỏ não và phần dưới |
| MIT McGovern 2024 | <https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/> | Đoạn nói về việc dùng cả bộ não | Câu cố định "cả bộ não luôn hoạt động" của mọi cảnh trên não 3D |

## Nguồn của cảnh `neurotransmitters` (2026-12-24)

Các trang tải thẳng về đọc.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| UTHealth, phần 1 chương 13 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter13.html> | Các đoạn về glutamate, GABA, glycine và bệnh liên quan | Hai chất có ở khắp nơi |
| UTHealth, phần 1 chương 12 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter12.html> | Các đoạn giải phẫu của dopamine, noradrenaline, serotonin; đoạn về nhân lục và sự tỉnh táo | Dopamine, serotonin, noradrenaline |
| UTHealth, phần 1 chương 11 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter11.html> | Các đoạn về nơi có acetylcholine, bảng hai loại thụ thể, tác động lên cơ và tim | Acetylcholine, thụ thể |
| BrainFacts, các chất dẫn truyền | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2012/classical-neurotransmitters-brain-communicators> | Trọn bài (bài cũ, 2012) | Phần cơ bản, cơ co lại nhờ acetylcholine |
| Sách Brain Facts, bản 8 (2018) | <https://www.brainfacts.org/the-brain-facts-book> | PDF: trang 36–37 của sách | Đường dopamine từ não giữa tới vỏ não trước trán |

## Nguồn của cảnh `memory-formation` (2026-12-24)

Các trang tải thẳng về đọc.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| Sách Brain Facts, bản 8 (2018) | <https://www.brainfacts.org/the-brain-facts-book> | PDF: chương 4, trang 32–37 | Mọi bước; hạch nền, tiểu não và vỏ não trước trán ở bước cuối |
| UTHealth, phần 4 chương 7 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter07.html> | Các đoạn về loại trí nhớ, H.M., nơi lưu trí nhớ, LTP | Gắn các mảnh, loại trí nhớ khác |
| UTHealth, phần 4 chương 5 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter05.html> | Các đoạn về đường vào và ra của hồi hải mã | Các mảnh tụ về |
| BrainFacts, bệnh nhân H.M. | <https://www.brainfacts.org/in-the-lab/tools-and-techniques/2018/the-curious-case-of-patient-hm-082818> | Trọn bài | Hồi hải mã và vùng lân cận; kỹ năng vẫn học được |
| BrainFacts, hình dạng của ký ức | <https://www.brainfacts.org/thinking-sensing-and-behaving/learning-and-memory/2025/the-shape-of-our-memories-101625> | **Chỉ các câu về ký ức đổi đi khi nhớ lại** | Nhớ lại có thể làm ký ức thay đổi |

## Nguồn của cảnh `fear-response` (2026-12-24)

Các trang tải thẳng về đọc.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| UTHealth, phần 4 chương 6 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter06.html> | Gần trọn chương | Hai đường tới hạch hạnh nhân, đường tới vùng dưới đồi và thân não |
| BrainFacts, phản ứng sợ | <https://www.brainfacts.org/thinking-sensing-and-behaving/emotions-stress-and-anxiety/2024/how-fear-responses-shape-our-actions-031324> | Trọn lời thoại; không dùng ý sai về cortisol | Cái bóng, ký ức cho lần sau |
| BrainFacts, stress | <https://www.brainfacts.org/brain-anatomy-and-function/body-systems/2022/stress-the-brain-and-body-102822> | Trọn bài | Tim, hơi thở, cơ; ghi chú về adrenaline |
| BrainFacts, ra quyết định | <https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2023/decision-making> | Trọn bài | Vỏ não trước trán đánh giá lại |
| Sách Brain Facts, bản 8 (2018) | <https://www.brainfacts.org/the-brain-facts-book> | Các đoạn về hồi hải mã, trang 18–19 của file PDF | Hồi hải mã với ký ức về sự kiện và nơi chốn (bước nhìn lại) |

## Nguồn của cảnh `attention-decision` (2026-12-24)

Các trang tải thẳng về đọc.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| BrainFacts, chú ý | <https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2022/attention-and-focus-082922> | Trọn bài | Ba bước đầu |
| BrainFacts, ra quyết định | <https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2023/decision-making> | Trọn bài | Cân nhắc, đứng chờ |
| UTHealth, phần 4 chương 9 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter09.html> | Khoảng hai phần ba đầu | Từ kế hoạch tới cử động |
| Sách Brain Facts, bản 8 (2018) | <https://www.brainfacts.org/the-brain-facts-book> | PDF: các đoạn về quyết định và chú ý, trang 42–43 và 64–65 | Đối chiếu |

## Nguồn của cảnh `sleep` (2026-12-24)

Các trang tải thẳng về đọc.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| Sách Brain Facts, bản 8 (2018) | <https://www.brainfacts.org/the-brain-facts-book> | PDF: trang 60–62 | Mọi bước, chu kỳ khoảng 90 phút |
| BrainFacts, điều hoà giấc ngủ | <https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2012/how-is-sleep-regulated> | Trọn bài | Hệ thức tỉnh, nhóm neuron ức chế, REM |
| BrainFacts, giấc ngủ là gì | <https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2022/what-on-earth-is-sleep-102522> | Trọn bài | Sóng não, giấc mơ |
| BrainFacts, giấc ngủ và trí nhớ | <https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2015/the-secret-to-memory-a-good-nights-sleep> | Trọn bài | Phát lại |

## Nguồn của cảnh `brain-lifespan` (2026-12-24)

Các trang tải thẳng về đọc.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| Sách Brain Facts, bản 8 (2018) | <https://www.brainfacts.org/the-brain-facts-book> | PDF: các đoạn về synapse, tỉa bớt, myelin, thiếu niên và già đi ở trang 26–29 của file PDF | Mối nối ở trẻ hai tuổi, tỉa bớt, thứ tự bọc myelin, phần lớn neuron còn lại khi già |
| BrainFacts, não khi già | <https://www.brainfacts.org/thinking-sensing-and-behaving/aging/2019/how-the-brain-changes-with-age-083019> | Trọn bài | Khi về già; khả năng ngôn ngữ ở tuổi trung niên |
| BrainFacts, tính dẻo | <https://www.brainfacts.org/thinking-sensing-and-behaving/childhood-and-adolescence/2019/the-plastic-brain-092719> | Trọn bài | Người lớn vẫn thay đổi |
| BrainFacts, não thiếu niên | <https://www.brainfacts.org/thinking-sensing-and-behaving/childhood-and-adolescence/2019/the-teen-brain-in-a-grown-up-world-041919> | Trọn bài | Tuổi thiếu niên |

## Nguồn của cảnh `brain-disorders` (2026-12-24)

Các trang tải thẳng về đọc.

| Nguồn | URL | Phần đã đọc | Dùng cho bước |
|---|---|---|---|
| NHLBI, đột quỵ | <https://www.nhlbi.nih.gov/health/stroke> | Trọn trang giới thiệu, không mở các trang con | Tế bào bắt đầu chết sau vài phút khi thiếu máu; đột quỵ là trường hợp cấp cứu |
| BrainFacts, các loại đột quỵ | <https://www.brainfacts.org/diseases-and-disorders/injury/2018/what-are-the-different-types-of-stroke-and-how-do-they-affect-the-brain-111918> | Trọn bài | Tắc hoặc vỡ, ảnh hưởng tuỳ chỗ, não tự nối lại |
| Tổng quan nhồi máu não, 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10968326/> | Qua Europe PMC: tóm tắt, mở đầu, phần 2 tới 2.4, kết luận; không đọc phần thuốc và liệu pháp tế bào | Não luôn cần máu mang oxy và dưỡng chất |
| BrainFacts, Alzheimer | <https://www.brainfacts.org/diseases-and-disorders/neurodegenerative-disorders/2012/alzheimers-disease> | Trọn bài | Protein vón lại, synapse mất dần, vùng trí nhớ sớm; chưa chứng minh được nguyên nhân |
| BrainFacts, Parkinson | <https://www.brainfacts.org/diseases-and-disorders/neurodegenerative-disorders/2012/parkinsons-disease> | Trọn bài | Neuron dopamine mất dần; nhiều bệnh khác trông tương tự |
| UTHealth, phần 3 chương 6 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter06.html> | Phần Parkinson và các đoạn về vỏ vận động | Đường tới hạch nền yếu đi, cử động khó hơn |

Ngoài các bảng trên, mọi cảnh diễn trên não 3D còn dẫn bài của MIT McGovern (<https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/>): đã mở lại, đọc các câu về việc dùng cả bộ não, kể cả khi ngủ.

## Nguồn của thí nghiệm `when` ("Khi bạn...", 2026-12-24)

Các trang của UTHealth, BrainFacts và Frontiers tải thẳng về đọc. Hai bài trên PMC (Danker & Anderson 2010, Preston & Eichenbaum 2013) **chỉ đọc được phần tóm tắt** qua Europe PMC,
vì trang PMC đòi kiểm tra trình duyệt; vì vậy chỉ dùng cho điều mà phần tóm tắt nói rõ.

| Nguồn | URL | Phần đã đọc | Dùng cho |
|---|---|---|---|
| UTHealth 4.6 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter06.html> | Các đoạn về đường vào, đường ra và học sợ | Sợ: đường ngắn và đường qua vỏ não; nhịp tim, huyết áp, nhịp thở; hồi hải mã với khung cảnh; hạch hạnh nhân cũng học điều dễ chịu |
| UTHealth 4.7 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter07.html> | Các đoạn về H.M. và các hệ trí nhớ | Nhớ lại: ký ức nằm rải ở nhiều nơi; hạch hạnh nhân với ký ức có cảm xúc |
| UTHealth 4.9 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter09.html> | Các đoạn về vỏ não trước trán và nhớ lại | Nhớ lại đi ngược đường đã dùng khi ghi nhớ; vỏ não trước trán nối với hạch hạnh nhân |
| UTHealth 2.15 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter15.html> | Các đoạn về thể gối ngoài và vỏ não thị giác | Mắt, đồi thị, thuỳ chẩm |
| UTHealth 2.13 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter13.html> | Các đoạn về đường đi của âm thanh | Âm thanh qua thân não và đồi thị tới thuỳ thái dương |
| UTHealth 3.3, 3.4, 3.5 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter03.html> (và `chapter04`, `chapter05`) | Các đoạn về vỏ tiền vận động, vòng hạch nền, chức năng và đường nối của tiểu não | Chơi đàn: chọn động tác, kìm động tác khác, đúng nhịp và vừa lực, vòng qua đồi thị |
| BrainFacts, nơi não đọc | <https://www.brainfacts.org/thinking-sensing-and-behaving/language/2025/this-is-where-your-brain-reads-090925> | Trọn bài | Mọi bước của "đọc" |
| BrainFacts, ra quyết định | <https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2023/decision-making> | Đoạn về vỏ não trước trán | Sợ: kìm phản ứng đầu tiên |
| BrainFacts, ba bài về giấc ngủ | <https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2012/how-is-sleep-regulated>, <https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2022/what-on-earth-is-sleep-102522>, <https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2015/the-secret-to-memory-a-good-nights-sleep> | Các đoạn về hệ giữ tỉnh, sóng chậm, phát lại, REM | Mọi bước của "ngủ" |
| BrainFacts, hình dạng của ký ức | <https://www.brainfacts.org/thinking-sensing-and-behaving/learning-and-memory/2025/the-shape-of-our-memories-101625> | Các đoạn về hồi hải mã và nhớ lại | Hồi hải mã buộc các mảnh lại; mỗi lần nhớ là một lần đổi |
| BrainFacts, âm nhạc | <https://www.brainfacts.org/thinking-sensing-and-behaving/hearing/2020/music-a-full-brain-workout-110920> | Trọn bài | Chơi đàn: vùng thị giác, thính giác, vận động, xúc giác, tiểu não |
| Danker & Anderson 2010 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2853176/> | **Chỉ tóm tắt** | Nhớ lại: một phần vùng cũ hoạt động trở lại |
| Preston & Eichenbaum 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3789138/> | **Chỉ tóm tắt** | Nhớ lại: vỏ não trước trán và hồi hải mã cùng làm việc, bối cảnh |
| Olszewska et al. 2021 | <https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2021.630829/full> | Các đoạn về hệ nghe và hệ vận động | Luyện tập làm đổi liên kết giữa nghe và cử động |
| MIT McGovern 2024 | <https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/> | Các đoạn về việc dùng cả bộ não | Câu cố định; khi ngủ cả bộ não vẫn hoạt động |

## Nguồn của thí nghiệm `network` ("Tự nối mạng neuron", 2026-12-25)

Các con số trong thí nghiệm là số minh hoạ; nguồn chỉ được dùng cho nguyên lý.

| Nguồn | URL | Phần đã đọc | Dùng cho |
|---|---|---|---|
| UTHealth, phần mở đầu | <https://nba.uth.tmc.edu/neuroscience/m/s1/introduction.html> | Các đoạn về cộng dồn tín hiệu, "Micronetwork motifs" và mạch lặp ở CA3 | Chuỗi, chỗ tách và chỗ gặp, chặn bằng ức chế, vòng tự duy trì; một tín hiệu thường chưa đủ; tới 10.000 neuron nối vào |
| Scholarpedia: Synfire chains | <http://www.scholarpedia.org/article/Synfire_chains> | Các đoạn mở đầu, "Activity in synfire chains", "Criticism". Sáng 25/12 có lúc trang lỗi 502; thử lại thì mở được và đã đọc lại | Tín hiệu tới cùng lúc truyền được từ lớp này sang lớp kế |

## Nguồn của các cảnh chương 3 (2026-12-24)

Các trang tải thẳng về đọc; hai bài PMC đọc qua Europe PMC. "Các đoạn liên quan" nghĩa là tìm và đọc những đoạn nói về ý được dùng, không đọc hết chương.

| Nguồn | URL | Phần đã đọc | Dùng cho cảnh |
|---|---|---|---|
| BrainFacts, chạm và đau | <https://www.brainfacts.org/thinking-sensing-and-behaving/touch/2020/the-neuroscience-of-touch-and-pain-013020> | Trọn bài | `touch-pain` |
| UTHealth 2.4, 2.5, 2.7, 2.8 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter04.html> (và 05, 07, 08) | Các đoạn liên quan: chỗ bắt chéo, bản đồ cơ thể, đau nhanh và chậm, đường làm dịu đau | `touch-pain` |
| BrainFacts, thị giác | <https://www.brainfacts.org/thinking-sensing-and-behaving/vision/2020/a-look-inside-vision-013120> | Trọn bài | `vision` |
| UTHealth 2.15 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter15.html> | Các đoạn liên quan: giao thoa, tia thị, vỏ thị giác, hai luồng | `vision` |
| BrainFacts, nghe | <https://www.brainfacts.org/thinking-sensing-and-behaving/hearing/2020/how-hearing-works-011020> | Trọn bài | `hearing-speech` |
| BrainFacts, ngôn ngữ | <https://www.brainfacts.org/thinking-sensing-and-behaving/language/2012/language-processing> | Trọn bài | `hearing-speech` |
| UTHealth 2.13 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter13.html> | Trọn phần chữ | `hearing-speech` |
| Shekari & Nozari 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10083342/> | Trích đoạn: mở đầu, hai luồng, bó cung | `hearing-speech` |
| BrainFacts, cử động | <https://www.brainfacts.org/thinking-sensing-and-behaving/movement/2012/complex-movements> | Trọn bài | `hand-movement`, `cerebellum-learning` |
| UTHealth 3.1, 3.2 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter01.html> (và 02) | Trích đoạn: neuron vận động, phản hồi cảm giác, bó vỏ não–tuỷ | `hand-movement` |
| UTHealth 3.3, 3.4 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter03.html> (và 04) | Các đoạn liên quan: vùng vận động, vỏ trước trán, vòng hạch nền | `hand-movement`, `cerebellum-learning` |
| UTHealth 3.5 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter05.html> | Các đoạn về đường nối, học động tác, giả thuyết | `hand-movement`, `cerebellum-learning` |
| BrainFacts, tiểu não | <https://www.brainfacts.org/archives/2012/the-cerebellum> | Trọn bài | `cerebellum-learning` |
| Gordon 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10172144/> | Tóm tắt và mở đầu | `hand-movement`, `cerebellum-learning` |

## Nguồn của bài đọc `sleep` và danh sách từ khó (2026-12-25)

Ba bài BrainFacts về giấc ngủ (đã có ở mục cảnh `sleep`) được đọc lại trọn bài. Bài trên PMC đọc qua Europe PMC. Trang NINDS về giấc ngủ từ chối truy cập tự động nên không dùng.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| NHLBI, các giai đoạn ngủ | <https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep> | Trọn trang | Một đêm, REM |
| Fraigne và cộng sự 2015 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4448509/> | Từ đầu tới hết phần rối loạn hành vi trong REM, gần hết phần hướng nghiên cứu | REM, vì sao cơ bị chặn |
| Simon và cộng sự 2022 (PNAS) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9636951/> | Trọn bài | Trí nhớ, điều chưa chắc |
| Rasch và cộng sự 2007 (Science) | <https://doi.org/10.1126/science.1138581> | Chỉ tóm tắt (toàn văn không mở tự do) | Thí nghiệm mùi hương |
| Cordi & Rasch 2021 | <https://doi.org/10.1016/j.conb.2020.06.002> | Chỉ tóm tắt (toàn văn không mở tự do) | Điều chưa chắc |
| Hu và cộng sự 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7144680/> | Chỉ tóm tắt | Điều chưa chắc |
| Miao và cộng sự 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11156584/> | Tóm tắt và phần mở đầu | Điều chưa chắc |
| UW–Madison, tin về giấc mơ | <https://news.wisc.edu/research-shows-hot-zone-thats-active-during-dreaming/> | Trọn bài | Điều chưa chắc |
| Siclari và cộng sự 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5462120/> | Chỉ tóm tắt | "Đọc thêm" |
| Salvesen và cộng sự 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11009489/> | Tóm tắt và phần mở đầu | Điều chưa chắc |

Nghĩa của các vùng não trong danh sách từ khó rút gọn từ trang của vùng đó (nguồn ở các mục vùng não). Đã mở lại và đối chiếu các đoạn liên quan: BrainFacts "Major Brain Landmarks", "Mapping the Brain", "Synapses and Neurotransmission", "Classical Neurotransmitters"; QBI "Lobes of the brain"; UTHealth phần 2 chương 1, 5, 15. Mở lại sau lần soát: UTHealth phần 4 chương 1 (vùng dưới đồi) và chương 9 (vỏ não trước trán), BrainFacts "The Anatomy of Emotions" (thuỳ đảo). Toàn văn hai bài tổng quan về thuỳ đảo (PMC6032992) và vỏ não trước trán (PMC2907136) không mở được qua Europe PMC, nên không dùng làm nguồn cho hai từ này.

## Nguồn của bài đọc `hearing-speech` (2026-12-25)

Các bài BrainFacts và UTHealth 2.13 đã có ở mục cảnh được mở đọc lại. Trang tin của UCSF từ chối truy cập tự động nên không dùng.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, một giọng giữa đám đông | <https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2013/the-cocktail-party-problem> | Trọn bài | Quán ồn, điều chưa chắc |
| BrainFacts, bệnh nhân Tan | <https://www.brainfacts.org/thinking-sensing-and-behaving/language/2016/struggling-to-speak-the-brain-map-of-patient-tan-062916> | Trọn bài | Người chỉ nói được "tan" |
| BrainFacts, bản đồ lời nói 2026 | <https://www.brainfacts.org/thinking-sensing-and-behaving/language/2026/our-map-of-speech-production-in-the-brain-may-need-a-revamp-111926> | Trọn bài | Điều chưa chắc |
| UTHealth 2.12 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter12.html> | Các đoạn về tế bào lông và ốc tai | Tai trong |
| Saffran và cộng sự 1996 (Science) | <https://doi.org/10.1126/science.274.5294.1926> | Chỉ tóm tắt (toàn văn không mở tự do) | Tìm ranh giới từ |
| Palmer và cộng sự 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6233520/> | Tóm tắt và phần mở đầu | Tìm ranh giới từ |
| Matzinger và cộng sự 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8007974/> | Tóm tắt và phần mở đầu | Tìm ranh giới từ |
| Dronkers và cộng sự 2007 (Brain) | <https://doi.org/10.1093/brain/awm042> | Chỉ tóm tắt | Người chỉ nói được "tan" |
| Tremblay & Dick 2016 | <https://doi.org/10.1016/j.bandl.2016.08.004> | Chỉ tóm tắt | Người chỉ nói được "tan", điều chưa chắc |
| Ahmad và cộng sự 2024 (World Neurosurgery) | <https://doi.org/10.1016/j.wneu.2024.02.103> | Chỉ tóm tắt | Người chỉ nói được "tan" (năm 1874) |
| Silva và cộng sự 2026 (Science) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13862206/> | Chỉ tóm tắt | Điều chưa chắc |

## Nguồn của bài đọc `hand-movement` (2026-12-25)

BrainFacts về cử động, UTHealth 3.1 và Gordon 2023 đã có ở mục cảnh, được mở đọc lại các đoạn liên quan. Trang tin của NIH từ chối truy cập tự động nên không dùng.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Farajian và cộng sự 2020 (eLife) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7176431/> | Tóm tắt và phần mở đầu | Lực nắm |
| Hermsdörfer và cộng sự 2004 | <https://doi.org/10.1016/j.humov.2004.10.005> | Chỉ tóm tắt | Lực nắm |
| Brown University, tin về viết chữ bằng tín hiệu não | <https://www.brown.edu/news/2021-05-12/handwriting> | Trọn bài | Viết chữ |
| Wu Tsai Neurosciences Institute, cùng nghiên cứu | <https://neuroscience.stanford.edu/node/1538> | Trọn bài | Viết chữ |
| Willett và cộng sự 2021 (Nature) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8163299/> | Chỉ tóm tắt | Viết chữ |
| Willett và cộng sự 2020 (Cell) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7166199/> | Chỉ tóm tắt | Bản đồ não |
| Deo và cộng sự 2026 (Nature) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13489936/> | Tóm tắt và các đoạn về bản đồ cơ thể | Bản đồ não |
| UTHealth 3.3 (đã có ở mục cảnh) | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter03.html> | Các đoạn về vỏ tiền vận động | Bản đồ não |
| Schurger và cộng sự 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8192467/> | Tóm tắt, phần mở đầu và các đoạn về mô hình dao động ngẫu nhiên | Quyết định lúc nào |

## Nguồn của bài đọc `cerebellum-learning` (2026-12-25)

UTHealth 3.5 đã có ở mục cảnh, được mở đọc lại các đoạn về học động tác và giả thuyết. Trang tin của UCL từ chối truy cập tự động nên không dùng.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Martin và cộng sự 1996, phần I (Brain) | <https://doi.org/10.1093/brain/119.4.1183> | Chỉ tóm tắt | Cặp kính |
| Martin và cộng sự 1996, phần II (Brain) | <https://doi.org/10.1093/brain/119.4.1199> | Chỉ tóm tắt | Cặp kính |
| Scientific American, Blakemore trả lời | <https://www.scientificamerican.com/article/why-cant-a-person-tickle/> | Trọn bài | Tự cù |
| Blakemore và cộng sự 1999 | <https://doi.org/10.1162/089892999563607> | Chỉ tóm tắt | Tự cù |
| Kilteni 2025 (Science Advances) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12101506/> | Tóm tắt và các đoạn về tự cù | Tự cù |
| Harvard SEAS, trí nhớ kỹ năng | <https://seas.harvard.edu/news/2024/10/how-do-you-remember-how-ride-bike-thank-your-cerebellum> | Trọn bài | Kỹ năng lâu dài |
| Hadjiosif và cộng sự 2024 (PNAS) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11494333/> | Tóm tắt, mở đầu, phần kết quả chính và phương pháp | Kỹ năng lâu dài |
| Kostadinov & Häusser 2022 (Neuron) | <https://doi.org/10.1016/j.neuron.2022.02.015> | Chỉ tóm tắt | Điều chưa chắc |
| Trach và cộng sự 2026 (J Neurosci) | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13326866/> | Chỉ tóm tắt | Điều chưa chắc |
| Deng và cộng sự 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11253423/> | Tóm tắt, hai ca bệnh và phần bàn luận | Điều chưa chắc |
## Nguồn của bài đọc `ltp-ltd` (2026-12-25)

Bài trên PMC đọc qua Europe PMC. Mở lại và đọc trọn: BrainFacts "Storing Memories in Your Synapses", UTHealth 1.7. Lüscher & Malenka 2012 lần này chỉ mở được tóm tắt. Trang tin của NIH về thí nghiệm năm 2014 từ chối truy cập tự động nên không dùng.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Lømo 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11626224/> | Mục 1–3, phần lớn mục 4–5, đầu mục 6 | Phát hiện tình cờ, còn câu hỏi |
| Bliss & Lømo 1973 | <https://doi.org/10.1113/jphysiol.1973.sp010273> | Chỉ tóm tắt | Phát hiện tình cờ |
| Abraham và cộng sự 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11343267/> | Gần trọn bài | Hai ổ khoá, yếu đi, còn câu hỏi |
| Shouval và cộng sự 2010 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2922937/> | Tóm tắt, mở đầu, lịch sử, đầu phần STDP | Hai ổ khoá |
| Morris và cộng sự 1986 | <https://doi.org/10.1038/319774a0> | Chỉ tóm tắt | Khi học thật |
| Whitlock và cộng sự 2006 | <https://doi.org/10.1126/science.1128134> | Chỉ tóm tắt | Khi học thật |
| UC San Diego, tin về Nabavi 2014 | <https://biology.ucsd.edu/about/news/article_060114.html> | Trọn bài (và tóm tắt bài gốc) | Khi học thật |

## Nguồn của bài đọc `hebbian-stdp` (2026-12-25)

Mở lại: Neuronal Dynamics 19.1 (phần Hebb, LTP và đầu phần STDP); Feldman 2012 lần này chỉ mở được tóm tắt. Lømo 2025 và Abraham 2024: xem mục `ltp-ltd`.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Bi & Poo 1998 | <https://doi.org/10.1523/JNEUROSCI.18-24-10464.1998> | Chỉ tóm tắt | Hai neuron trong đĩa |
| Inglebert & Debanne 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8488271/> | Từ đầu tới phần mức canxi bên ngoài, và kết luận | Bằng cách nào, một trong nhiều quy tắc |
| Yao & Dan 2001 | <https://doi.org/10.1016/S0896-6273(01)00460-3> | Chỉ tóm tắt | Điều bạn thấy |
| Milstein và cộng sự 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8776257/> | Tóm tắt, phần tóm lược cho người đọc phổ thông, các đoạn liên quan ở mở đầu | Một trong nhiều quy tắc |

## Nguồn của bài đọc `dopamine-prediction-error` (2026-12-25)

Schultz 2016 (đã có ở mục cảnh) được đọc lại gần trọn bài qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, dopamine và sai số dự đoán | <https://www.brainfacts.org/brain-anatomy-and-function/genes-and-molecules/2021/discovering-dopamines-role-in-reward-prediction-error-122121> | Trọn bài | Phát xung sai lúc |
| Steinberg và cộng sự 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3705924/> | Tóm tắt, mở đầu, kết quả phần "blocking" | Tín hiệu dạy được không |
| Pessiglione và cộng sự 2006 | <https://doi.org/10.1038/nature05051> | Chỉ tóm tắt | Tín hiệu dạy được không |
| Berridge & Robinson 1998 | <https://doi.org/10.1016/S0165-0173(98)00019-8> | Chỉ tóm tắt | Muốn và thích |
| Berridge & Robinson 2016 | <https://doi.org/10.1037/amp0000059> | Chỉ tóm tắt | Muốn và thích |
| Diederen & Fletcher 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7804370/> | Tóm tắt, mở đầu, phần sai số không dấu, bất ngờ về loại phần thưởng, kết luận | Đang được thử thách |
| Jeong và cộng sự 2022 | <https://doi.org/10.1126/science.abq6740> | Chỉ tóm tắt | Đang được thử thách |
| Qian và cộng sự 2025 | <https://doi.org/10.1038/s41593-025-01915-4> | Chỉ tóm tắt | Đang được thử thách |
| The Transmitter, mạch dopamine | <https://www.thetransmitter.org/systems-neuroscience/reward-learning-algorithm-hardwired-into-dopamine-circuit/> | Trọn bài | Đang được thử thách |
## Nguồn của bài đọc `synapse` (2026-12-25)

Các trang tải thẳng về đọc; bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, synapse | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/synapses-and-neurotransmission-113022> | Trọn bài | Khe hở |
| BrainFacts, mạng thần kinh | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neural-networks-110822> | Trọn bài | Khe hở |
| UTHealth 1.5 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter05.html> | Gần trọn phần chữ, bỏ các câu hỏi ôn tập | Theo gói |
| UTHealth 1.6 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter06.html> | Gần trọn phần chữ, bỏ các câu hỏi ôn tập | Khe hở, synapse điện |
| UTHealth 1.13 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter13.html> | Gần trọn phần chữ, bỏ các câu hỏi ôn tập | Im lặng |
| NobelPrize.org, Bernard Katz | <https://www.nobelprize.org/prizes/medicine/1970/katz/facts/> | Trọn trang | Theo gói |
| Körber & Kuner 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4773589/> | Tóm tắt, mở đầu, các đoạn liên quan và kết luận | Im lặng, còn tìm hiểu |
| Allen & Stevens 1994 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC45023/> | Chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Im lặng |
| Todman 2008 | <https://doi.org/10.1159/000145336> | Trọn bài, từ bản PDF đăng ở trang môn học của Stanford (trang nhà xuất bản trả 403) | Synapse điện |
| Curti và cộng sự 2022 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8773336/> | Tóm tắt và các đoạn liên quan: truyền điện, hai chiều, phát xung cùng lúc | Synapse điện, còn tìm hiểu |

## Nguồn của bài đọc `excitation-inhibition` (2026-12-25)

UTHealth 1.6, 1.13 và Todman 2008: đã ghi ở mục bài đọc `synapse`. Bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Callister & Graham 2010 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2889717/> | Từ đầu tới thí nghiệm điện cực trong tế bào, và các đoạn về strychnine | Đầu gối, Eccles, phanh |
| Zhou & Yu 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5801300/> | Tóm tắt, mở đầu, các đoạn liên quan | Phanh |
| Isaacson & Scanziani 2011 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3236361/> | Chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Phanh |
| Ben-Ari và cộng sự 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3428604/> | Tóm tắt và phần mở đầu | GABA ở não non |
| Bregestovski & Bernard 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3329772/> | Tóm tắt, mở đầu và phần so sánh lát cắt với động vật sống | GABA ở não non |
| Kirmse và cộng sự 2015 | <https://doi.org/10.1038/ncomms8750> | Chỉ tóm tắt, đọc qua Europe PMC (trang tạp chí trả 503) | GABA ở não non |
| Megías và cộng sự 2001 | <https://doi.org/10.1016/S0306-4522(00)00496-6> | Chỉ tóm tắt, đọc qua Europe PMC | Xô thủng |

## Nguồn của bài đọc `neurotransmitters` (2026-12-25)

UTHealth 1.6 và 1.13: đã ghi ở mục bài đọc `synapse`. Bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Reichert và cộng sự 2022 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9541543/> | Tóm tắt, mở đầu, các đoạn về adenosine tích lại, caffeine và khác biệt do gen | Cà phê |
| UTHealth 1.12 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter12.html> | Phần đường đi, thụ thể, cách thả, thu hồi, và các đoạn về vai trò | Thư tay và loa, biệt danh |
| BrainFacts, dopamine và cử động | <https://www.brainfacts.org/thinking-sensing-and-behaving/movement/2015/dopamine-and-movement> | Trọn bài | Carlsson |
| NobelPrize.org, thông cáo 2000 | <https://www.nobelprize.org/prizes/medicine/2000/press-release/> | Phần chung, phần về Carlsson, đầu phần về Greengard | Thư tay và loa, Carlsson |
| BrainFacts, các chất dẫn truyền | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2012/classical-neurotransmitters-brain-communicators> | Trọn bài | Biệt danh |
| Svensson và cộng sự 2019 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6352749/> | Tóm tắt và phần mở đầu | Còn bỏ ngỏ |
| Breton-Provencher và cộng sự 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8215268/> | Tóm tắt và phần mở đầu | Còn bỏ ngỏ |
| Ohmura & Nagayasu 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12010045/> | Tóm tắt và phần mở đầu | Còn bỏ ngỏ |

## Nguồn của bài đọc `network-firing` (2026-12-25)

BrainFacts về mạng thần kinh và UTHealth 1.13: đã ghi ở mục bài đọc `synapse`. Bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Caeira và cộng sự 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10756801/> | Tóm tắt và các đoạn về nhịp alpha, việc mở mắt, năm 1934 | Nhắm mắt |
| BrainFacts, giấc ngủ là gì | <https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2022/what-on-earth-is-sleep-102522> | Các đoạn về điện não | Nhắm mắt, đều nhịp |
| Buzsáki & Wang 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4049541/> | Lần này chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Đèn giao thông |
| Cardin và cộng sự 2009 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3655711/> | Trọn bài, từ bản PDF đăng ở trang môn học của Caltech (toàn văn qua Europe PMC lỗi 500) | Đèn giao thông, thí nghiệm ánh sáng |
| Han và cộng sự 2022 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9279528/> | Trọn phần chữ | Còn tranh luận |
| Webster & Ro 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6944479/> | Tóm tắt và phần mở đầu | Còn tranh luận |
## Nguồn của bài đọc `reflex-arc` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| UTHealth 3.2 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter02.html> | Trọn phần chữ, trừ câu hỏi ôn tập | Rụt tay, hai chân, gõ gối, não điều chỉnh |
| UTHealth, chương mở đầu | <https://nba.uth.tmc.edu/neuroscience/m/s1/introduction.html> | Các đoạn về phản xạ gõ gối | Cái gõ dưới đầu gối |
| Sherrington 1932, bài diễn thuyết Nobel | <https://www.nobelprize.org/prizes/medicine/1932/sherrington/lecture/> | Các đoạn về phản xạ tuỷ sống và bước chân | Hai chân cùng làm việc |
| Thompson & Wolpaw 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3957063/> | Tóm tắt, phần mô hình, kết quả trên khỉ, chuột và người, phần cơ chế | Luyện phản xạ, điều chưa chắc |
| Eckert & Riley 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3886789/> | Tóm tắt, cách làm, kết quả và đoạn thảo luận về tư thế tay | Điều chưa chắc |
| Peterson và cộng sự 2014 | <https://doi.org/10.1002/mus.23987> | Chỉ tóm tắt (qua Europe PMC) | Điều chưa chắc |

## Nguồn của bài đọc `brain-map` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, Mapping the Brain | <https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2012/mapping-the-brain> | Trọn bài | Vỏ não gấp lại |
| Budday và cộng sự 2015 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4495345/> | Tóm tắt, mở đầu, vài đoạn về mốc thời gian | Vỏ não gấp lại, điều chưa chắc |
| Parker Jones và cộng sự 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6143440/> | Tóm tắt, mở đầu, đoạn chính của kết quả và thảo luận | Vẽ ranh giới |
| Glasser và cộng sự 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4990127/> | Tóm tắt, phần cách vẽ ranh giới, phần khác biệt giữa từng người | Vẽ ranh giới, điều chưa chắc |
| BrainFacts, mạng lưới | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neural-networks-110822> | Trọn bài | Cây cầu |
| QBI, thể chai | <https://qbi.uq.edu.au/brain/brain-anatomy/corpus-callosum> | Trọn trang | Cây cầu |
| de Haan và cộng sự 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7305066/> | Gần trọn bài | Cây cầu, điều chưa chắc |
| Uddin và cộng sự 2019 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7325607/> | Chỉ tóm tắt (qua Europe PMC) | Điều chưa chắc |

## Nguồn của bài đọc `touch-pain` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, chạm và đau | <https://www.brainfacts.org/thinking-sensing-and-behaving/touch/2020/the-neuroscience-of-touch-and-pain-013020> | Trọn bài | Một điểm hay hai điểm |
| UTHealth 2.2 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter02.html> | Các đoạn về thụ thể thích nghi nhanh và chậm | Một điểm hay hai điểm |
| UTHealth 2.6 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter06.html> | Các đoạn về sợi A delta, sợi C và hai đợt đau | Hai đường dây |
| NCCIH (NIH), tin về gen PIEZO2 | <https://www.nccih.nih.gov/news/press-releases/sixth-sense-may-be-more-than-just-a-feeling> | Trọn bài | Hai đường dây |
| Chesler và cộng sự 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5911918/> | Chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Hai đường dây |
| UTHealth 2.8 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter08.html> | Trọn phần chữ | Xoa khuỷu tay, điều ta chờ đợi |
| Katz & Rosenbloom 2015 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4676495/> | Gần trọn bài | Xoa khuỷu tay |
| Zunhammer và cộng sự 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7925520/> | Tóm tắt, mở đầu, một phần bảng nghiên cứu, đoạn về tương quan với mức đau | Điều ta chờ đợi, điều chưa chắc |
| Eippert và cộng sự 2009 | <https://doi.org/10.1126/science.1180142> | Chỉ tóm tắt (qua Europe PMC) | Điều ta chờ đợi |
| Wager và cộng sự 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3691100/> | Chỉ tóm tắt (qua Europe PMC) | Điều chưa chắc |
| Kross và cộng sự 2011 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3076808/> | Chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Điều chưa chắc |
| Heitler 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10768827/> | Chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Xoa khuỷu tay |
| Mendell 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4009371/> | Chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Xoa khuỷu tay |
| Lenoir và cộng sự 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5498736/> | Chỉ tóm tắt (toàn văn qua Europe PMC lỗi 500) | Điều chưa chắc |

## Nguồn của bài đọc `vision` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, thị giác | <https://www.brainfacts.org/thinking-sensing-and-behaving/vision/2020/a-look-inside-vision-013120> | Gần trọn bài | Chỉ rõ ở giữa |
| UTHealth 2.14 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter14.html> | Các đoạn về điểm mù, hố trung tâm, tế bào nón | Chỉ rõ ở giữa |
| UTHealth 2.15 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter15.html> | Các đoạn về bản đồ thị giác trên vỏ não | Chỉ rõ ở giữa |
| Hubel 1981, bài diễn thuyết Nobel | <https://www.nobelprize.org/prizes/medicine/1981/hubel/lecture/> | Đoạn kể về phát hiện nhờ tấm kính | Mép tấm kính |
| Scientific American, Hubel và Wiesel | <https://www.scientificamerican.com/article/how-1-scientist-cracked-the-brains-visual-code/> | Phần kể về phát hiện năm 1958 và chú thích hình | Mép tấm kính |
| Whitwell và cộng sự 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4259122/> | Tóm tắt, mở đầu, các đoạn về tổn thương và bài thử với thẻ | Bàn tay biết, điều chưa chắc |
| Milner 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5380689/> | Tóm tắt và các đoạn về bệnh nhân D.F. | Bàn tay biết, điều chưa chắc |
| Roelfsema 2023 | <https://doi.org/10.1016/j.neuron.2023.03.016> | Chỉ tóm tắt (qua Europe PMC) | Điều chưa chắc |
| Gardner và cộng sự 2026 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC13581216/> | Tóm tắt và vài đoạn mở đầu | Điều chưa chắc |
## Nguồn của bài đọc `memory-formation` (2026-12-25)

Bài trên PMC đọc qua Europe PMC. Các bài không mở tự do chỉ đọc tóm tắt, và bài viết chỉ dùng điều tóm tắt nói.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| UTHealth 4.7 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter07.html> | Từ đầu tới hết phần các chất và gen liên quan tới nhớ lâu | Tấm ảnh bị xé nhỏ, H.M., sên biển |
| BrainFacts, bệnh nhân H.M. | <https://www.brainfacts.org/in-the-lab/tools-and-techniques/2018/the-curious-case-of-patient-hm-082818> | Trọn bài | H.M. |
| Hirst và cộng sự 2015 | <https://doi.org/10.1037/xge0000055> | Chỉ tóm tắt | Tin chắc mà vẫn sai |
| Loftus 1997 (Scientific American) | <https://staff.washington.edu/eloftus/Articles/sciam.htm> | Từ đầu tới phần tưởng tượng làm tăng niềm tin | Biển báo |
| Roediger & Karpicke 2006 | <https://doi.org/10.1111/j.1467-9280.2006.01693.x> | Chỉ tóm tắt | Tự nhớ lại |
| Moscovitch & Gilboa 2022 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9720899/> | Tóm tắt, mở đầu và các đoạn về ký ức lâu năm | Điều còn tranh luận |
| Nader và cộng sự 2000 (Nature) | <https://doi.org/10.1038/35021052> | Chỉ tóm tắt | Điều còn tranh luận |
| Stemerding và cộng sự 2022 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8831535/> | Tóm tắt và phần mở đầu | Điều còn tranh luận |

## Nguồn của bài đọc `fear-response` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| UTHealth 4.6 | <https://nba.uth.tmc.edu/neuroscience/m/s4/chapter06.html> | Trọn phần chữ | Cái ống nước, bốn màu và tiếng còi |
| BrainFacts, stress | <https://www.brainfacts.org/brain-anatomy-and-function/body-systems/2022/stress-the-brain-and-body-102822> | Trọn bài | Máu dồn đi đâu |
| Bechara và cộng sự 1995 (Science) | <https://doi.org/10.1126/science.7652558> | Chỉ tóm tắt | Bốn màu và tiếng còi |
| Feinstein và cộng sự 2011 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3030206/> | Chỉ tóm tắt (Europe PMC trả lỗi 500 cho toàn văn) | SM |
| Feinstein và cộng sự 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3739474/> | Từ đầu tới hết phần bàn luận và phần lớn cách làm | SM và khí carbonic |
| Pessoa & Adolphs 2010 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3025529/> | Chỉ tóm tắt (toàn văn lỗi 500) | Chuyện còn chưa rõ |
| Méndez-Bértolo và cộng sự 2016 | <https://doi.org/10.1038/nn.4324> | Chỉ tóm tắt | Chuyện còn chưa rõ |
| LeDoux 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3939902/> | Chỉ tóm tắt (toàn văn lỗi 500) | Chuyện còn chưa rõ |

Bài BrainFacts "How Fear Responses Shape Our Actions" cũng được mở lại nhưng không dùng cho bài này, vì có lỗi về cortisol (xem `docs/lessons-plan.md`, 4.2).

## Nguồn của bài đọc `attention-decision` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, chú ý | <https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2022/attention-and-focus-082922> | Trọn bài | Khỉ đột |
| Simons 2010 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3563049/> | Phần chính của bài | Khỉ đột |
| Drew và cộng sự 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3964612/> | Chỉ tóm tắt (toàn văn lỗi 500) | Khỉ đột |
| Wood & Cowan 1995 | <https://doi.org/10.1037/0278-7393.21.1.255> | Chỉ tóm tắt, qua Europe PMC (trang của APA chặn truy cập tự động) | Tên mình |
| Dux và cộng sự 2006 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2527865/> | Chỉ tóm tắt (toàn văn lỗi 500) | Hai việc cùng lúc |
| Garner & Dux 2015 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4655506/> | Chỉ tóm tắt | Hai việc cùng lúc |
| Simons và cộng sự 2016 (đã có trong tab Tài liệu) | <https://www.psychologicalscience.org/publications/brain-training.html> | Chỉ tóm tắt, qua Europe PMC | Hai việc cùng lúc |
| Shadlen & Newsome 2001 | <https://doi.org/10.1152/jn.2001.86.4.1916> | Chỉ tóm tắt | Quyết định lớn dần lên |
| BrainFacts, ra quyết định | <https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2023/decision-making> | Trọn bài | Quyết định lớn dần lên |
| Watts và cộng sự 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6050075/> | Chỉ tóm tắt (toàn văn lỗi 500) | Viên kẹo |
| Michaelson & Munakata 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7197218/> | Chỉ tóm tắt (toàn văn lỗi 500) | Viên kẹo |
| Sperber và cộng sự 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11581930/> | Chỉ tóm tắt | Viên kẹo |
| Kidd và cộng sự 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3730121/> | Chỉ tóm tắt (toàn văn lỗi 500) | Viên kẹo |
| University of Rochester 2012 | <https://rochester.edu/news/email.php?refno=4622> | Trọn thông cáo | Viên kẹo: 12 phút và 3 phút |

## Nguồn của bài đọc `brain-lifespan` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| National Eye Institute, dự án Prakash | <https://www.nei.nih.gov/about/our-impact/nei-research-initiatives/international-vision-research/project-prakash-enlightens-our-understanding-vision> | Gần trọn bài | Học nhìn |
| BrainFacts, não tuổi teen | <https://www.brainfacts.org/thinking-sensing-and-behaving/childhood-and-adolescence/2019/the-teen-brain-in-a-grown-up-world-041919> | Trọn bài | Đèn vàng |
| Woollett & Maguire 2011 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3268356/> | Gần trọn bài | Taxi London |
| Hartshorne & Germine 2015 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4441622/> | Chỉ tóm tắt (toàn văn lỗi 500) | Nhiều đỉnh cao |
| MIT News 2015 | <https://news.mit.edu/2015/brain-peaks-at-different-ages-0306> | Phần lớn bài | Nhiều đỉnh cao |
| BrainFacts, não lớn lúc nào | <https://www.brainfacts.org/thinking-sensing-and-behaving/aging/2018/when-the-brain-starts-adulting-112018> | Trọn bài | Nhiều đỉnh cao, não lớn hẳn |
| BrainFacts, não khi có tuổi | <https://www.brainfacts.org/thinking-sensing-and-behaving/aging/2019/how-the-brain-changes-with-age-083019> | Trọn bài | Nhiều đỉnh cao, neuron mới |
| Mousley và cộng sự 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12647875/> | Tóm tắt, mở đầu, một phần bàn luận và phần hạn chế | Não lớn hẳn lúc nào |
| Sorrells và cộng sự 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6179355/> | Chỉ tóm tắt | Neuron mới |
| Moreno-Jiménez và cộng sự 2019 | <https://doi.org/10.1038/s41591-019-0375-9> | Chỉ tóm tắt | Neuron mới |
| Dumitru và cộng sự 2025 | <https://doi.org/10.1126/science.adu9575> | Chỉ tóm tắt, qua Europe PMC | Neuron mới |

## Nguồn của bài đọc `brain-disorders` (2026-12-25)

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| NHLBI, đột quỵ là gì | <https://www.nhlbi.nih.gov/health/stroke> | Trọn trang | Con đường bị chặn |
| BrainFacts, các loại đột quỵ | <https://www.brainfacts.org/diseases-and-disorders/injury/2018/what-are-the-different-types-of-stroke-and-how-do-they-affect-the-brain-111918> | Trọn bài | Con đường bị chặn, đường vòng, còn đi tìm |
| Salaudeen và cộng sự 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10968326/> | Tóm tắt và phần mở đầu | Vùng quanh ổ đột quỵ |
| Hippius & Neundörfer 2003 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3181715/> | Từ đầu tới đoạn bệnh được đặt tên | Bà Auguste |
| BrainFacts, bệnh Alzheimer | <https://www.brainfacts.org/diseases-and-disorders/neurodegenerative-disorders/2012/alzheimers-disease> | Trọn phần chính | Bà Auguste, còn đi tìm |
| Guzmán-Vélez và cộng sự 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4175156/> | Chỉ tóm tắt (toàn văn lỗi 500) | Cảm xúc vẫn ở lại |
| James Parkinson 1817 (Project Gutenberg) | <https://www.gutenberg.org/ebooks/23777> | Lời tựa, định nghĩa, các ca I–VI | Vị bác sĩ quan sát |
| University of Bristol 2017 | <https://www.bristol.ac.uk/news/2017/april/james-parkinson.html> | Trọn bài | Vị bác sĩ quan sát |
| BrainFacts, bệnh Parkinson | <https://www.brainfacts.org/diseases-and-disorders/neurodegenerative-disorders/2012/parkinsons-disease> | Trọn phần chính | Parkinson, còn đi tìm |
| UTHealth 3.6 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter06.html> | Các đoạn về hạch nền và bệnh Parkinson | Chiếc phanh, còn đi tìm |
## Nguồn của bài đọc `neuron-anatomy` (2026-12-25)

Các chương UTHealth đọc những đoạn nói về ý được dùng, không đọc hết chương. Bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| BrainFacts, neuron và tế bào đệm | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neurons-and-glia-113022> | Trọn bài | Một tế bào dài tới tận bàn chân |
| UTHealth 3.1 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter01.html> | Các đoạn liên quan: neuron vận động | Một tế bào dài tới tận bàn chân |
| UTHealth, mở đầu | <https://nba.uth.tmc.edu/neuroscience/m/s1/introduction.html> | Các đoạn liên quan: cộng dồn, ngưỡng, hội tụ | Một tế bào dài tới tận bàn chân, Hàng nghìn tiếng nói |
| UTHealth 1.8 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html> | Gần trọn chương | Hàng nghìn tiếng nói |
| UTHealth 1.6 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter06.html> | Mục 6.4 về cộng dồn | Hàng nghìn tiếng nói |
| UTHealth 1.3 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter03.html> | Nửa đầu chương: tín hiệu lan truyền | Những chuyến hàng |
| Guillaud và cộng sự 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7531239/> | Mở đầu, phần khung tế bào, đầu phần protein vận chuyển | Những chuyến hàng |
| Nagano & Araki 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8236635/> | Tóm tắt, mở đầu, phần vận chuyển trong sợi trục | Những chuyến hàng |
| Maday và cộng sự 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4269290/> | Chỉ tóm tắt | Những chuyến hàng |
| Ghosh 2020 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC7769101/> | Phần về thuốc nhuộm đen và cuộc tranh luận với Cajal | Thuốc nhuộm |
| García-Lorenzo và cộng sự 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12568619/> | Mở đầu, đầu mục 2 | Thuốc nhuộm |
| NobelPrize.org, Golgi và Cajal | <https://www.nobelprize.org/prizes/medicine/1906/article/> | Trọn bài | Thuốc nhuộm |
| Sorrells và cộng sự 2021 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8018729/> | Chỉ tóm tắt | Người lớn có còn sinh neuron mới |
| Karolinska Institutet, tin về neuron mới | <https://news.ki.se/new-research-confirms-that-neurons-form-in-the-adult-brain> | Trọn bài | Người lớn có còn sinh neuron mới |

## Nguồn của bài đọc `neuron-types` (2026-12-25)

Các chương UTHealth đọc những đoạn liên quan. Bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| UTHealth 2.2 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter02.html> | Các đoạn liên quan: neuron cảm giác bậc một | Vuốt ve chú mèo |
| UTHealth 1.8 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html> | Gần trọn chương | Vuốt ve chú mèo, Hàng xóm sát vách |
| UTHealth 3.5 | <https://nba.uth.tmc.edu/neuroscience/m/s3/chapter05.html> | Các đoạn liên quan: các tế bào ở vỏ tiểu não | Người khổng lồ |
| Busch & Hansel 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11999696/> | Tóm tắt, mở đầu, một phần kết quả và phương pháp | Người khổng lồ |
| Aponte và cộng sự 2011 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3049940/> | Tóm tắt, kết quả với hai loại neuron, một phần bàn luận | Hàng xóm sát vách |
| Allen Institute, neuron rosehip | <https://alleninstitute.org/news/scientists-identify-a-new-kind-of-human-brain-cell> | Trọn bài | Hai nhóm cùng tìm ra |
| Siletti và cộng sự 2023 | <https://doi.org/10.1126/science.add7046> | Chỉ tóm tắt (toàn văn không mở tự do) | Bao nhiêu loại |
| Scientific American, bản đồ não người | <https://www.scientificamerican.com/article/this-is-the-largest-map-of-the-human-brain-ever-made/> | Trọn bài | Bao nhiêu loại |
| QBI, các loại neuron | <https://qbi.uq.edu.au/brain/brain-anatomy/types-neurons> | Trọn trang | Bao nhiêu loại |

## Nguồn của bài đọc `action-potential` (2026-12-25)

Các chương UTHealth đọc những đoạn liên quan. Bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Adrian, bài giảng Nobel 1932 | <https://www.nobelprize.org/prizes/medicine/1932/adrian/lecture/> | Trọn bài | Chạm nhẹ và ấn mạnh, Một sợi thần kinh |
| The Transmitter, "The neural code at 100" | <https://www.thetransmitter.org/history-of-neuroscience/the-neural-code-at-100/> | Trọn bài | Một sợi thần kinh |
| UTHealth, mở đầu | <https://nba.uth.tmc.edu/neuroscience/m/s1/introduction.html> | Các đoạn liên quan: ngưỡng, xung điện | Chạm nhẹ và ấn mạnh, Nửa xung |
| UTHealth 2.2 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter02.html> | Các đoạn liên quan: thích nghi, cảm nhận ở lông | Một sợi thần kinh |
| UTHealth 1.2 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter02.html> | Mục 2.1 tới 2.9 | Nửa xung, Các cổng không mở được |
| UTHealth 1.3 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter03.html> | Nửa đầu chương | Các cổng không mở được |
| Körner và cộng sự 2022 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8996304/> | Tóm tắt, mở đầu, các đoạn về dùng thuốc tê | Các cổng không mở được |
| Johansson & Birznieks 2004 | <https://doi.org/10.1038/nn1177> | Chỉ tóm tắt (toàn văn không mở tự do) | Nhịp có phải là tất cả |
| Saal và cộng sự 2009 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6666033/> | Chỉ tóm tắt | Nhịp có phải là tất cả |
| Mackevicius và cộng sự 2012 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3752122/> | Chỉ tóm tắt | Nhịp có phải là tất cả |

## Nguồn của bài đọc `myelin` (2026-12-25)

Các chương UTHealth đọc những đoạn liên quan. Bài trên PMC đọc qua Europe PMC.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| UTHealth 2.4 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter04.html> | Bảng tốc độ sợi thần kinh, mục 4.3 | Va trước, nhức sau |
| UTHealth 2.7 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter07.html> | Các đoạn liên quan: đau nhanh và đau chậm | Va trước, nhức sau |
| BrainFacts, tổng quan về myelin | <https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2015/myelin> | Trọn bài | Đặt nhầm tên, Khi myelin bị mất |
| UTHealth 1.8 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html> | Gần trọn chương | Đặt nhầm tên |
| Sampaio-Baptista & Johansen-Berg 2017 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5766826/> | Tóm tắt, mở đầu, các khung về chụp não, một phần bằng chứng ở người | Đặt nhầm tên, Luyện tập |
| Marner và cộng sự 2003 | <https://doi.org/10.1002/cne.10714> | Chỉ tóm tắt | Đặt nhầm tên |
| Chorghay và cộng sự 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6251003/> | Các đoạn liên quan: đúng lúc, định vị âm thanh, hạn chế của ảnh chụp | Đúng lúc, Luyện tập |
| Suminaite và cộng sự 2019 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6772175/> | Từ đầu tới phần về kênh kali | Đúng lúc |
| Scholz và cộng sự 2009 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2770457/> | Trọn phần chính | Luyện tập |
| McKenzie và cộng sự 2014 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6324726/> | Chỉ tóm tắt | Luyện tập |
| Yeung và cộng sự 2014 | <https://doi.org/10.1016/j.cell.2014.10.011> | Chỉ tóm tắt | Luyện tập |

## Nguồn của bài đọc `glia` (2026-12-25)

Bài trên PMC đọc qua Europe PMC. Hai bài về lịch sử chỉ đọc các đoạn nói về Virchow và tên gọi.

| Nguồn | URL | Phần đã đọc | Dùng cho mục |
|---|---|---|---|
| Mahmoud và cộng sự 2019 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6406900/> | Tóm tắt, mở đầu, đầu mục 2: ai thu lại glutamate | Nghĩ xong rồi, ai dọn |
| von Bartheld và cộng sự 2016 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5063692/> | Chỉ tóm tắt | Nghĩ xong rồi, ai dọn |
| UTHealth 1.8 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html> | Gần trọn chương | Nghĩ xong rồi, ai dọn |
| Kettenmann và cộng sự 2025 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11920685/> | Các đoạn liên quan: Virchow và năm 1856 | Nghĩ xong rồi, ai dọn |
| Kettenmann 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC11584505/> | Các đoạn liên quan: tên gọi "glia" | Nghĩ xong rồi, ai dọn |
| Pfrieger & Barres 1997 | <https://doi.org/10.1126/science.277.5332.1684> | Chỉ tóm tắt (toàn văn không mở tự do) | Neuron sống một mình |
| Ullian và cộng sự 2001 | <https://doi.org/10.1126/science.291.5504.657> | Chỉ tóm tắt (toàn văn không mở tự do) | Neuron sống một mình |
| BrainFacts, vi bào đệm | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2016/recasting-microglia-042116> | Trọn bài | Người gác không ngồi yên, Hai cuộc tranh luận |
| Han và cộng sự 2013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3700554/> | Chỉ tóm tắt | Tế bào người trong não chuột |
| Đại học Rochester, tin về nghiên cứu này | <https://www.urmc.rochester.edu/news/story/support-cells-found-in-human-brain-make-mice-smarter> | Trọn bài | Tế bào người trong não chuột |
| Brown và cộng sự 2024 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12778394/> | Chỉ tóm tắt | Hai cuộc tranh luận |
| The Transmitter, vi bào đệm có tỉa synapse không | <https://www.thetransmitter.org/spectrum/microglias-pruning-function-called-into-question/> | Gần trọn bài | Hai cuộc tranh luận |
| Fiacco & McCarthy 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC5761435/> | Chỉ tóm tắt | Hai cuộc tranh luận |
| de Ceglia và cộng sự 2023 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC10550825/> | Tóm tắt, đầu phần kết quả, đầu phần bàn luận | Hai cuộc tranh luận |

## Nguồn của các từ khó thêm sau (2026-12-26)

16 từ mới trong `src/data/glossary/terms.ts`. Mọi trang dưới đây được mở lại trong ngày. Hai trang của NINDS về động kinh và sa sút trí tuệ từ chối truy cập tự động (403) nên không dùng, thay bằng MedlinePlus.

| Nguồn | URL | Phần đã đọc | Dùng cho từ |
|---|---|---|---|
| BrainFacts, neuron và tế bào đệm | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neurons-and-glia-113022> | Đoạn về các phần của neuron và về tế bào đệm | Sợi trục, sợi nhánh, myelin |
| UTHealth phần 1 chương 3 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter03.html> | Đoạn về myelin | Myelin |
| BrainFacts, điện thế hoạt động | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/ion-channels-and-action-potentials-111422> | Đoạn về ion, ngưỡng và xung điện | Xung điện |
| BrainFacts, synapse | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/synapses-and-neurotransmission-113022> | Đoạn về thụ thể | Thụ thể |
| BrainFacts, dopamine và cử động | <https://www.brainfacts.org/thinking-sensing-and-behaving/movement/2015/dopamine-and-movement> | Phần mở đầu, chú thích hình | Dopamine |
| BrainFacts, sai số dự đoán | <https://www.brainfacts.org/brain-anatomy-and-function/genes-and-molecules/2021/discovering-dopamines-role-in-reward-prediction-error-122121> | Các đoạn nói về dopamine | Dopamine |
| UTHealth phần 1 chương 7 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter07.html> | Các đoạn nói về canxi | Canxi |
| MedlinePlus, canxi | <https://medlineplus.gov/calcium.html> | Phần "canxi là gì" | Canxi |
| MedlinePlus, hormone | <https://medlineplus.gov/hormones.html> | Phần tóm tắt | Hormone |
| MedlinePlus, điện não đồ | <https://medlineplus.gov/ency/article/003931.htm> | Các đoạn nói về điện cực | Điện cực |
| MedlinePlus, kích thích não sâu | <https://medlineplus.gov/ency/article/007453.htm> | Các đoạn nói về điện cực | Điện cực |
| Khadria 2022 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9661650/> | Các đoạn nói về điện cực (qua Europe PMC) | Điện cực |
| MedlinePlus, động kinh | <https://medlineplus.gov/epilepsy.html> | Phần tóm tắt | Động kinh |
| MedlinePlus, sa sút trí tuệ | <https://medlineplus.gov/dementia.html> | Phần định nghĩa và các loại | Sa sút trí tuệ |
| BrainFacts, các mốc chính của não | <https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2022/major-brain-landmarks-110822> | Đoạn về các thuỳ và thân não | Thuỳ trán, thuỳ đỉnh, thuỳ thái dương, thuỳ chẩm |
| QBI, các thuỳ não | <https://qbi.uq.edu.au/brain/brain-anatomy/lobes-brain> | Trọn trang | Thuỳ trán, thuỳ đỉnh, thuỳ thái dương, thuỳ chẩm |
| UTHealth phần 2 chương 1 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter01.html> | Các đoạn nói về tuỷ sống | Tuỷ sống |

## Nguồn cho thuật ngữ tiếng Việt (2026-12-26)

Mục đích: chọn một tên cho mỗi khái niệm và biết các tên khác người đọc sẽ gặp. Mỗi tài liệu được tải về, tìm từ rồi đọc đoạn quanh từ đó, **không đọc trọn**. Các tài liệu này chỉ dùng cho tên gọi, không dùng cho ý khoa học.
**Chưa có người trong ngành y xem lại các tên này.**

| Mã | Nguồn | URL | Phần đã đọc |
|---|---|---|---|
| MSD | Cẩm nang MSD tiếng Việt, bản cho chuyên gia | <https://www.msdmanuals.com/vi/professional/rối-loạn-thần-kinh> | Các đoạn có từ cần tra ở 29 trang, phần lớn về thần kinh |
| GPD | Giải phẫu người, trang Điều trị | <https://www.dieutri.vn/giaiphaunguoi/dai-cuong-giai-phau-he-than-kinh> | Trang này và các trang đoan não, gian não, thân não, tiểu não, tuỷ gai, giác quan, tuyến nội tiết |
| MPH | Bài "Mô thần kinh", bản quét một sách mô học, trang không ghi tên sách | <https://ykhoa.org/mo-phoi-so-4-mo-than-kinh/> | Các đoạn về neuron, synapse, tế bào thần kinh đệm |
| YK | Sinh lý học Guyton 15e và Nội khoa Harrison 23e, bản tiếng Việt | <https://ykhoa.org/sinh-ly-guyton-15e-chuong-46-to-chuc-he-than-kinh-va-chuc-nang-co-ban-cua-synap/> | 18 chương Guyton, 10 chương Harrison. Cùng một trang đăng nên **chỉ tính là một nguồn**; chính tả không đều, có thể có máy hỗ trợ dịch |
| TTT | Trung tâm thuốc, sinh lý hệ thần kinh và sinh lý tế bào | <https://trungtamthuoc.com/bai-viet/sinh-ly-he-than-kinh-cau-tao-va-chuc-nang-cua-he-thong-than-kinh> | Hai bài |
| TAH | Bệnh viện Tâm Anh, mục Cơ thể người | <https://tamanhhospital.vn/co-the-nguoi/nao/> | 11 trang về não, các thuỳ, thính lực, trí nhớ |
| VIN | Vinmec | <https://www.vinmec.com/vie/co-the-nguoi/te-bao-than-kinh-165> | 10 trang về não và tế bào thần kinh |
| NLU | Bài giảng Hệ thần kinh, Đại học Nông Lâm TP.HCM | <https://www2.hcmuaf.edu.vn/data/nhtri/CHUONG%207_%20He%20than%20kinh(2).pdf> | Các đoạn có từ cần tra |

Có tra thêm hướng dẫn đột quỵ của Bộ Y tế và tám bài tạp chí y học Việt Nam cho vài từ. Trang ICD-10 của Bộ Y tế và trang Long Châu từ chối truy cập tự động nên không dùng.

**Khái niệm có nhiều cách gọi.** "Tên khác" chỉ ghi ở khung nghĩa khi có từ hai nguồn độc lập.

| Tên trên web | Tên khác | Nguồn có tên trên web | Nguồn có tên khác |
|---|---|---|---|
| tế bào thần kinh đệm | tế bào đệm (không dùng nữa) | MSD, MPH, TAH, VIN, YK, NLU | VIN |
| vỏ não thính giác | vỏ thính giác (chỉ để tìm kiếm) | MSD, TAH, VIN, YK | MSD, YK |
| vỏ não tiền vận động | vỏ tiền vận động (chỉ để tìm kiếm) | TTT, YK | YK |
| cơ gấp | cơ gập (không dùng nữa) | MSD, TTT, YK, NLU | không thấy |
| phản xạ căng cơ | phản xạ kéo giãn (không dùng nữa) | YK; MSD viết "phản xạ gân xương (căng cơ)" | không thấy |
| xung điện | xung thần kinh | MSD, VIN, YK | MSD, VIN, YK, NLU |
| noradrenaline | norepinephrine (gặp nhiều hơn trong sách) | MSD, GPD, NLU | MSD, VIN, TTT, YK, NLU |
| hạch nền | nhân nền | MSD, TAH, VIN, TTT, YK | GPD, YK |
| vùng dưới đồi | vùng hạ đồi | MSD, TAH, VIN, TTT, YK | GPD, VIN |
| não giữa | trung não | MSD, TAH, VIN, TTT, YK, NLU | MSD, GPD, TAH, VIN, TTT, YK |
| hành não | hành tuỷ | MSD, GPD, TAH, VIN, YK | MSD, TAH, VIN, TTT, YK, NLU |
| tuỷ sống | tuỷ gai | mọi nguồn trừ GPD | GPD, VIN |
| vỏ não hồi đai | vỏ não đai | chỉ YK (MSD, YK có tên khác) | MSD, YK |
| sợi nhánh | đuôi gai | MSD, MPH, TAH, VIN, TTT, YK | MSD, VIN, TTT, YK, NLU |
| neuron | nơ-ron, nơron | mọi nguồn trừ GPD | MSD, MPH, TAH, VIN, YK |
| synapse | synap, khớp thần kinh | VIN, TTT, YK, NLU | MSD, MPH, VIN, YK, NLU |
| hạch hạnh nhân | thể hạnh nhân (chỉ để tìm kiếm) | MSD, TAH, VIN, YK | chỉ GPD |
| đồi thị | đồi não (chỉ để tìm kiếm) | MSD, GPD, TAH, VIN, TTT, YK, NLU | chỉ GPD |

**Chưa đủ hai nguồn, tạm giữ:** tăng cường dài hạn (LTP), suy giảm dài hạn (LTD), gai nhánh, nhân trám dưới, não tướng học (không thấy ở nguồn nào đã đọc); sóng não, neuron gương, chất xám quanh cống não, nhân trên giao thoa thị giác, mù mặt, vỏ não hồi đai (mỗi từ một nguồn).

Tên tiếng Anh "mesencephalon" và "medulla oblongata" lấy từ UTHealth phần 2 chương 1, đã có ở mục trên.

## Nguồn của 15 từ thêm vào Từ điển não (2026-12-29)

Mở lại từng trang trong ngày và đọc các đoạn quanh từ cần giải thích, không đọc trọn, trừ khi ghi khác. Hai nguồn đã đọc lần trước (xem ở trên) và không mở lại toàn văn được hôm nay: Feldman 2012 cho STDP (chỉ mở lại được tóm tắt), Allen & Lyons 2018 cho tế bào thần kinh đệm.

| Nguồn | URL | Phần đã đọc | Dùng cho từ |
|---|---|---|---|
| MedlinePlus, chất trắng | <https://medlineplus.gov/ency/article/002344.htm> | Trọn trang | Chất xám, chất trắng |
| UTHealth phần 2 chương 1 | <https://nba.uth.tmc.edu/neuroscience/m/s2/chapter01.html> | Các đoạn nói về chất xám, chất trắng, não thất | Chất xám, chất trắng, não thất |
| QBI, thể chai | <https://qbi.uq.edu.au/brain/brain-anatomy/corpus-callosum> | Các đoạn nói về thể chai | Thể chai |
| BrainFacts, các mốc chính của não | <https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2022/major-brain-landmarks-110822> | Đoạn về thể chai | Thể chai |
| Khasawneh 2018 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC6057699/> | Các đoạn nói về não thất (qua Europe PMC) | Não thất |
| BrainFacts, neuron và tế bào thần kinh đệm | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neurons-and-glia-113022> | Các đoạn về tế bào thần kinh đệm | Tế bào thần kinh đệm, tế bào hình sao |
| QBI, các loại tế bào thần kinh đệm | <https://qbi.uq.edu.au/brain-basics/brain/brain-physiology/types-glia> | Các đoạn về từng loại | Tế bào hình sao |
| BrainFacts, điện thế hoạt động | <https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/ion-channels-and-action-potentials-111422> | Các đoạn nói về ion | Ion |
| BrainFacts, cất giữ ký ức trong synapse | <https://www.brainfacts.org/thinking-sensing-and-behaving/learning-and-memory/2018/storing-memories-in-your-synapses-101118> | Các đoạn về LTP và LTD | LTP, LTD |
| QBI, tính mềm dẻo dài hạn | <https://qbi.uq.edu.au/brain-basics/brain/brain-physiology/long-term-synaptic-plasticity> | Các đoạn về LTP và LTD | LTP, LTD |
| Neuronal Dynamics chương 19.1 | <https://neuronaldynamics.epfl.ch/online/Ch19.S1.html> | Các đoạn về thứ tự phát xung | STDP |
| UTHealth phần 1 chương 2 | <https://nba.uth.tmc.edu/neuroscience/m/s1/chapter02.html> | Các đoạn nói về natri và kali | Ion |
| QBI, chất dẫn truyền thần kinh | <https://qbi.uq.edu.au/brain/brain-functions/what-are-neurotransmitters> | Các đoạn về glutamate và GABA | Glutamate, GABA |
| Cleveland Clinic, glutamate | <https://my.clevelandclinic.org/health/articles/22839-glutamate> | Các đoạn nói về tác dụng | Glutamate |
| Cleveland Clinic, GABA | <https://my.clevelandclinic.org/health/articles/22857-gamma-aminobutyric-acid-gaba> | Các đoạn nói về tác dụng | GABA |
| NHLBI, đột quỵ | <https://www.nhlbi.nih.gov/health/stroke> | Phần đột quỵ là gì | Đột quỵ |
| MedlinePlus, đột quỵ | <https://medlineplus.gov/stroke.html> | Phần tóm tắt | Đột quỵ |
| MedlinePlus, điện não đồ | <https://medlineplus.gov/ency/article/003931.htm> | Các đoạn về cách đo | Điện não đồ |
| BrainFacts, công cụ nghiên cứu trên người | <https://www.brainfacts.org/in-the-lab/tools-and-techniques/2023/tools-used-for-human-research-030923> | Các đoạn về EEG và fMRI | Điện não đồ, fMRI |
| RadiologyInfo, fMRI não | <https://www.radiologyinfo.org/en/info/fmribrain> | Phần fMRI là gì | fMRI |

**Tên tiếng Việt** (mã nguồn như bảng ngày 26/12). **Chưa có người trong ngành y xem lại.**

| Tên trên web | Nguồn có tên này |
|---|---|
| chất trắng, não thất, thể chai | TAH, GPD |
| chất xám | TAH, MPH |
| tế bào hình sao | TAH |
| glutamate | YK, TTT |
| GABA | YK, [Vinmec](https://www.vinmec.com/vie/bai-viet/8-cach-lam-tang-gaba-trong-nao-bo-vi) |
| ion | YK |
| đột quỵ | MSD, TAH ("tai biến mạch máu não" mới thấy ở TAH nên không ghi "Còn gọi là") |
| điện não đồ | [MSD](https://www.msdmanuals.com/vi/professional/rối-loạn-thần-kinh/các-xét-nghiệm-và-thủ-thuật-thần-kinh/điện-não-đồ), [Hello Bacsi](https://hellobacsi.com/suc-khoe/xet-nghiem-y-khoa/dien-nao-do/) |
| cộng hưởng từ chức năng | [Bangkok Hospital](https://www.bangkokhospital.com/vn/bangkok-bone-brain/content/electroencephalography-functional-magnetic-resonance-imaging); [Vinmec](https://www.vinmec.com/vie/chu-de/fmri) chỉ viết "thông tin chức năng (fMRI)" |
| tăng cường dài hạn, suy giảm dài hạn | vẫn chưa tìm thấy nguồn tiếng Việt nào, giữ tên đang dùng |

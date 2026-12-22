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

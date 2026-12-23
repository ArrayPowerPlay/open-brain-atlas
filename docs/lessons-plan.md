# Kế hoạch tab "Bài học": 4 chương, 25 cảnh

Trạng thái: đã chốt ngày 23/12/2026. Tên vùng não dùng đúng id trong `src/data/regions/structure.ts`.
Mã nguồn dạng [BF-…], [UTH-…], [PMC-…] tra ở mục 8.

## 1. Kết luận

- **Khung 4 chương là đúng**, giữ nguyên số chương và chủ đề. Đề xuất phù hợp người mới nếu sửa vài điểm dưới đây.
- **Từ 24 lên 25 cảnh:** thêm một cảnh "Phản xạ". Đủ 9 cảnh cũ, id giữ nguyên. Cần làm mới 16 cảnh.
- Đối chiếu ba khung nhập môn (mục 2): lỗ hổng rõ nhất của bản đề xuất là phản xạ và tuỷ sống. Các phần còn thiếu khác đưa được vào cảnh có sẵn.

### Thay đổi so với đề xuất

| # | Thay đổi | Lý do |
|---|---|---|
| 1 | **Thêm** `reflex-arc`, mở đầu chương 3 | Core Concepts gọi phản xạ là mạch đơn giản nhất; Brain Facts và Neuroscience Online đều dạy. Nó nối "hai neuron" (chương 2) với "cả bộ não" (chương 3), và giới thiệu tuỷ sống mà mô hình 3D không có |
| 2 | **Đổi thứ tự:** `network-firing` lên trước `ltp-ltd` | Cảnh mạng chỉ cần kích thích/ức chế. Học "cùng phát xung" trước thì câu của Hebb trong `hebbian-stdp` mới dễ hiểu |
| 3 | **Đổi thứ tự:** `neurotransmitters` ngay sau `excitation-inhibition` | `ltp-ltd` dùng glutamate, `dopamine-prediction-error` dùng dopamine và não giữa: nên gặp các tên này trước |
| 4 | **Đổi thứ tự:** chạm và đau lên trước nhìn, nghe | Tiếp nối cảnh phản xạ (cùng bàn tay, cùng tín hiệu đau). Quy tắc "bên trái cơ thể, bên phải não" ở xúc giác dễ hiểu hơn ở thị giác |
| 5 | **Đổi tên và thu hẹp:** "Cảm xúc và nỗi sợ" thành "Khi ta sợ" | Một cảnh không gánh nổi mọi cảm xúc. Nỗi sợ có mạch được nghiên cứu nhiều, lại cho thấy não điều khiển cơ thể (vùng dưới đồi) |
| 6 | **Giữ gộp, nhưng kể một câu chuyện:** chú ý và ra quyết định = "Sang đường" | Tách đôi thì thành 26 cảnh. Một tình huống nối được cả hai ý trong 6 bước |
| 7 | **Đặt lại khung:** "khi não gặp trục trặc" = ba kiểu hỏng khác nhau | Tránh danh sách triệu chứng. Dùng lại đúng kiến thức đã học: vị trí, trí nhớ, dopamine |

Đã cân nhắc nhưng **không làm**:
- *Cảnh tổng quan mở đầu chương 1:* thay bằng 1–2 câu giới thiệu ở đầu mỗi chương, kèm link sang tab Não 3D.
- *Gộp các loại neuron với tế bào đệm:* sẽ có hơn 7 ý trong một cảnh.
- *Cảnh riêng cho khứu giác, vị giác, thăng bằng, nhịp sinh học, stress kéo dài, cách chụp não:* ghi thành một câu ở cảnh gần nhất hoặc để tab Sự thật/Tài liệu lo. Đây là phần cố ý chưa phủ.

## 2. Đối chiếu với giáo trình

| Khung | Link | Đã đọc | Rút ra |
|---|---|---|---|
| Neuroscience Core Concepts (SfN) | https://www.brainfacts.org/core-concepts | Danh sách 8 khái niệm, và các ý con của 6 khái niệm đầu | Có: 86 tỉ neuron, tín hiệu điện và hoá, phản xạ, mạch cảm giác/vận động, trải nghiệm thay đổi não, suy luận và cảm xúc, ngôn ngữ |
| Brain Facts, bản 8, 2018 (SfN) | https://www.brainfacts.org/the-brain-facts-book | Mục lục, phần giới thiệu, và các đoạn về phản xạ, phát triển não, giấc ngủ, đột quỵ, Alzheimer (PDF). Không đọc hết sách | Thứ tự: cơ bản, giác quan, vận động, học/trí nhớ/cảm xúc, tư duy, phát triển và già đi, trạng thái não, cơ thể, bệnh |
| Neuroscience Online (UTHealth) | https://nba.uth.tmc.edu/neuroscience/toc.htm | Toàn bộ mục lục; tìm và đọc các đoạn liên quan trong khoảng 25 chương | Thứ tự: tế bào và synapse, cảm giác, vận động, chức năng bậc cao |
| Foundations of Neuroscience (MSU) | https://openbooks.lib.msu.edu/neuroscience/ | **Không mở được** (403 với lệnh tự động), không vượt qua. Chỉ đọc 6 phần lớn trên trang Open Textbook Library | Thứ tự: neuron, giao tiếp, tổ chức hệ thần kinh, cảm giác, vận động, hành vi |

| Chủ đề nền tảng | Core Concepts | Brain Facts | UTHealth | Cảnh của mình |
|---|---|---|---|---|
| Neuron, glia, điện thế hoạt động | có | ch. 1 | phần 1 | chương 1 |
| Synapse, chất dẫn truyền, tính dẻo | có | ch. 1, 4 | phần 1 | chương 2 |
| Phản xạ, tuỷ sống | có | ch. 3 | phần 1, 3 | `reflex-arc` (**mới thêm**) |
| Bản đồ não | có | ch. 1 | phần 2, ch. 1 | `brain-map` |
| Giác quan | có | ch. 2 | phần 2 | `touch-pain`, `vision`, `hearing-speech`; chưa có khứu giác, vị giác |
| Vận động | có | ch. 3 | phần 3 | `hand-movement`, `cerebellum-learning` |
| Trí nhớ, cảm xúc | có | ch. 4 | phần 4 | `memory-formation`, `fear-response` |
| Tư duy, quyết định, ngôn ngữ | có | ch. 5 | phần 4 | `attention-decision`, `hearing-speech` |
| Phát triển, già đi | có | ch. 6–8 | phần 1, 4 | `brain-lifespan` |
| Giấc ngủ | chưa thấy trong phần đã đọc | ch. 9 | không có chương riêng | `sleep` |
| Cơ thể, hormone | có | ch. 10 | phần 4 | một bước trong `fear-response` |
| Bệnh | có | ch. 11–15 | phần 3, 4 | `brain-disorders` |

**Có hợp người mới hoàn toàn không?** Có, với ba điều kiện:
1. Mỗi cảnh chỉ thêm khoảng 3 từ mới (trừ `neuron-anatomy` và `brain-map`, vốn để làm quen tên gọi); từ đã học thì nhắc lại bằng vài chữ.
2. `ltp-ltd` và `hebbian-stdp` khó hơn hẳn phần còn lại. Gắn nhãn "Đi sâu hơn", lộ trình cho người mới được phép bỏ qua.
3. Mỗi chương mở bằng 1–2 câu nói vì sao nên xem.

**Thứ tự** đã kiểm theo dòng "Cần có trước" của từng cảnh: không cảnh nào cần khái niệm chỉ xuất hiện ở cảnh sau. Hai chỗ nhắc trước nhẹ:
tên vài vùng não ở chương 2 (dán nhãn ngay trên hình là đủ), và chữ "vỏ não" trong `network-firing`.

## 3. Danh sách chương

| id | Tên (Anh / Việt) | Mô tả (Anh / Việt) | Số cảnh |
|---|---|---|---|
| `brain-cells` | Brain cells / Tế bào não | Meet the cells of the brain and see how one of them sends a signal. / Làm quen với các tế bào trong não và xem một tế bào gửi tín hiệu ra sao. | 5 |
| `connections-learning` | Connections and learning / Kết nối và học | See how neurons talk to each other, and how their connections change when we learn. / Xem các neuron trò chuyện với nhau thế nào, và mối nối giữa chúng thay đổi ra sao khi ta học. | 7 |
| `sensing-moving` | Sensing and moving / Cảm nhận và cử động | Follow signals from the skin, eyes and ears to the brain, and back out to the hand. / Đi theo tín hiệu từ da, mắt, tai lên não, rồi từ não ra bàn tay. | 7 |
| `everyday-brain` | The brain in daily life / Não trong đời sống | Remembering, being afraid, choosing, sleeping and growing older: what happens in the brain? / Nhớ, sợ, lựa chọn, ngủ và già đi: chuyện gì diễn ra trong não? | 6 |

| # | Chương 1 | Chương 2 | Chương 3 | Chương 4 |
|---|---|---|---|---|
| 1 | `neuron-anatomy` (cũ) | `synapse` (cũ) | `reflex-arc` (thêm) | `memory-formation` |
| 2 | `neuron-types` | `excitation-inhibition` (cũ) | `brain-map` | `fear-response` |
| 3 | `action-potential` (cũ) | `neurotransmitters` | `touch-pain` | `attention-decision` |
| 4 | `myelin` (cũ) | `network-firing` (cũ) | `vision` | `sleep` |
| 5 | `glia` | `ltp-ltd` (cũ) | `hearing-speech` | `brain-lifespan` |
| 6 | | `hebbian-stdp` (cũ) | `hand-movement` | `brain-disorders` |
| 7 | | `dopamine-prediction-error` (cũ) | `cerebellum-learning` | |

## 4. Chi tiết từng cảnh

Quy ước chung:
- Mỗi bước dài 5–10 giây như cảnh cũ, lời giải thích 1–3 câu ngắn.
- "Đốm" là một điểm sáng nhỏ bên trong một vùng (mục 6). "Đường" là đường nối minh hoạ, tín hiệu chạy dọc theo nó.
- Chín cảnh cũ giữ nguyên nội dung và nguồn; các bước dưới đây chép từ dữ liệu đang có.

### Chương 1: `brain-cells`

#### 1.1 `neuron-anatomy` · Parts of a neuron / Cấu tạo neuron · ĐÃ CÓ
- **Mục tiêu:** chỉ ra các bộ phận chính của neuron và hướng tín hiệu đi.
- **Các bước đang có (8):** toàn cảnh; sợi nhánh; thân; gò sợi trục; sợi trục; myelin; đầu tận cùng; tín hiệu chạy trọn đường.
- **Cách dựng:** 3D neuron riêng (theo mục 10 của `TASKS.md`). **Vùng não:** không.
- **Cần có trước:** không. **Tránh hiểu nhầm:** mọi neuron đều giống hình này (cảnh sau chữa ngay).
- **Nguồn:** giữ nguồn cũ.

#### 1.2 `neuron-types` · Many shapes of neurons / Neuron có nhiều hình dạng · LÀM MỚI
- **Mục tiêu:** nhận ra rằng hình dạng neuron gắn với việc nó nhận và gửi tín hiệu tới đâu.
- **Các bước:**
  1. Neuron mẫu ở 1.1 thu nhỏ lại, ba neuron khác hiện ra cạnh nó.
  2. Neuron cảm giác: tín hiệu chạy từ da, dọc sợi dài, đi ngang qua thân nằm lệch một bên.
  3. Neuron vận động: tín hiệu chạy từ thân ra một sợi trục dài tới cơ, cơ co lại.
  4. Neuron trung gian: sợi ngắn, tín hiệu chuyển qua lại giữa các neuron ở gần.
  5. Hai hình dạng nổi tiếng hiện lên: tế bào tháp ở vỏ não và tế bào Purkinje với tán nhánh dày ở tiểu não.
  6. Ba loại đầu xếp thành chuỗi vào, xử lý, ra; tín hiệu chạy hết chuỗi.
- **Cách dựng:** SVG phát sáng. **Vùng não:** không; nếu muốn, một hình não nhỏ chỉ chỗ của tế bào tháp và Purkinje.
- **Cần có trước:** 1.1.
- **Tránh hiểu nhầm:** chỉ có ba loại neuron; "trung gian" là không quan trọng. Đừng nói kích thích/ức chế ở đây (chưa học).
- **Nguồn:** [BF-GLIA], [UTH-1.8], [UTH-1.0].

#### 1.3 `action-potential` · Action potential / Điện thế hoạt động · ĐÃ CÓ
- **Mục tiêu:** hiểu xung điện sinh ra do ion đi qua các kênh đóng mở đúng lúc.
- **Các bước đang có (7):** nghỉ; tới ngưỡng; khử cực; đỉnh; tái cực; tăng phân cực; về nghỉ.
- **Cách dựng:** SVG có khối và ánh sáng. **Vùng não:** không.
- **Cần có trước:** 1.1. **Tránh hiểu nhầm:** kích thích mạnh hơn thì xung cao hơn (thật ra chủ yếu là phát dày hơn; để dành cho tab Thí nghiệm).
- **Nguồn:** giữ nguồn cũ.

#### 1.4 `myelin` · Myelin and jumping signals / Myelin và dẫn truyền nhảy cóc · ĐÃ CÓ
- **Mục tiêu:** hiểu vì sao sợi trục có myelin dẫn tín hiệu nhanh hơn.
- **Các bước đang có (5):** hai sợi trục; sợi trần; sợi có myelin; chạy đua; tốc độ thật.
- **Cách dựng:** 3D neuron riêng. **Vùng não:** không.
- **Cần có trước:** 1.1, 1.3. **Tránh hiểu nhầm:** tín hiệu thật sự biến mất rồi hiện ra ở chỗ khác (cảnh đã ghi chú).
- **Nguồn:** giữ nguồn cũ.

#### 1.5 `glia` · Glia, the brain's other cells / Tế bào thần kinh đệm · LÀM MỚI
- **Mục tiêu:** kể được việc chính của ba loại tế bào đệm và hiểu chúng không chỉ là "keo dán".
- **Các bước:**
  1. Neuron mờ đi, các tế bào đệm xung quanh sáng lên.
  2. Tế bào ít nhánh vươn tay, quấn nhiều lớp myelin quanh vài sợi trục.
  3. Tế bào hình sao chạm một đầu vào mạch máu, một đầu vào neuron; hạt dinh dưỡng chuyển qua, ion thừa được hút đi.
  4. Tế bào hình sao ôm quanh một synapse.
  5. Vi bào đệm thò thụt các nhánh, tiến tới một mảnh vụn và nuốt nó.
  6. Cả nhóm cùng làm việc quanh một neuron đang phát tín hiệu.
- **Cách dựng:** SVG phát sáng. **Vùng não:** không.
- **Cần có trước:** 1.1, 1.4.
- **Tránh hiểu nhầm:** tế bào đệm nhiều gấp 10 lần neuron; chúng chỉ để chống đỡ; vi bào đệm giống bạch cầu trong máu. Tế bào ống nội tuỷ chỉ nhắc ở mục "Đã đơn giản hoá".
- **Nguồn:** [BF-GLIA], [UTH-1.8], bài Allen & Lyons 2018 có sẵn trong `docs/source-links.md` (chưa mở lại hôm nay).

### Chương 2: `connections-learning`

#### 2.1 `synapse` · Crossing a synapse / Truyền tin qua synapse · ĐÃ CÓ
- **Mục tiêu:** hiểu tín hiệu điện chuyển thành hoá chất để vượt qua khe synapse.
- **Các bước đang có (6):** xung tới; canxi vào; túi thả chất; gắn thụ thể; kênh mở; dọn dẹp.
- **Cách dựng:** SVG có khối. **Vùng não:** không. **Cần có trước:** 1.1, 1.3, 1.5.
- **Tránh hiểu nhầm:** hai neuron dính liền; chất dẫn truyền chui vào neuron sau. **Nguồn:** giữ nguồn cũ.

#### 2.2 `excitation-inhibition` · Excite or inhibit / Kích thích và ức chế · ĐÃ CÓ
- **Mục tiêu:** hiểu neuron cộng dồn các tín hiệu đẩy và kìm rồi mới phát xung.
- **Các bước đang có (6):** bốn đầu vào; một tín hiệu; cộng dồn; phát xung; ức chế; cả bốn.
- **Cách dựng:** SVG có khối. **Vùng não:** không. **Cần có trước:** 1.3, 2.1.
- **Tránh hiểu nhầm:** ức chế là xấu. **Nguồn:** giữ nguồn cũ.

#### 2.3 `neurotransmitters` · Chemical messengers / Các chất dẫn truyền chính · LÀM MỚI
- **Mục tiêu:** phân biệt chất truyền tin nhanh tại chỗ (glutamate, GABA) với chất do ít neuron tiết ra nhưng toả đi rất rộng.
- **Các bước:**
  1. Não thuỷ tinh đầy chớp sáng nhỏ: glutamate và GABA, hai ký hiệu + và −, có ở khắp nơi.
  2. Mọi thứ dịu xuống; hai đốm ở não giữa sáng lên, đường dopamine toả tới hạch nền và vỏ não trước trán.
  3. Các đốm dọc giữa thân não sáng lên, đường serotonin toả rộng.
  4. Một đốm rất nhỏ ở cầu não sáng lên, đường noradrenaline toả gần khắp não.
  5. Đốm ở nền não trước sáng lên, đường acetylcholine toả ra vỏ não; góc hình có một cơ nhỏ co lại vì cùng chất đó.
  6. Cùng một chất gặp hai thụ thể khác nhau, gây ra hai tác động khác nhau.
- **Cách dựng:** diễn trên não 3D; bước 6 là hình phụ SVG đặt cạnh.
- **Vùng sáng:** `midbrain`, `pons`, `medulla`, `basal-ganglia`, `prefrontal-cortex`, `thalamus`, `hypothalamus`.
- **Mô hình không có:** chất đen và VTA (đốm trong `midbrain`), nhân lục (đốm trong `pons`), các nhân raphe (chuỗi đốm dọc thân não), nền não trước (đốm tự do ngay trước `hypothalamus`).
- **Cần có trước:** 2.1, 2.2.
- **Tránh hiểu nhầm:** dopamine là "chất vui vẻ", serotonin là "chất hạnh phúc"; mỗi chất một việc. **Không** nói tới "mất cân bằng hoá học", thuốc hay trầm cảm.
- **Nguồn:** [BF-NT] (cũ, 2012; chỉ lấy phần cơ bản), [UTH-1.11], [UTH-1.12], [UTH-1.13].

#### 2.4 `network-firing` · Neurons firing together / Mạng neuron cùng phát xung · ĐÃ CÓ
- **Mục tiêu:** thấy một mạng có kích thích và ức chế có thể tạo ra nhịp chung.
- **Các bước đang có (5):** mạng nhỏ; lan ra; ức chế; nhịp chung; nhịp tan.
- **Cách dựng:** 3D neuron riêng. **Vùng não:** không. **Cần có trước:** 2.2.
- **Tránh hiểu nhầm:** cùng nhịp là não hoạt động tốt hơn. **Nguồn:** giữ nguồn cũ.

#### 2.5 `ltp-ltd` · Stronger or weaker synapses / Synapse mạnh lên, yếu đi · ĐÃ CÓ
- **Mục tiêu:** hiểu mối nối mạnh lên hay yếu đi tuỳ mức hoạt động. Nhãn "Đi sâu hơn".
- **Các bước đang có (7):** hai thụ thể; tín hiệu thường; hoạt động mạnh; thêm thụ thể; LTP; hoạt động yếu; LTD.
- **Cách dựng:** SVG có khối. **Vùng não:** không. **Cần có trước:** 2.1, 2.2, 2.3 (glutamate).
- **Tránh hiểu nhầm:** LTD là xấu hoặc là trầm cảm; một synapse là một ký ức. **Nguồn:** giữ nguồn cũ.

#### 2.6 `hebbian-stdp` · Who fires first? / Ai phát xung trước? · ĐÃ CÓ
- **Mục tiêu:** hiểu thứ tự phát xung có thể quyết định mối nối mạnh lên hay yếu đi. Nhãn "Đi sâu hơn".
- **Các bước đang có (5):** ý tưởng của Hebb; A trước B; A sau B; khung thời gian; không phải synapse nào cũng vậy.
- **Cách dựng:** SVG có khối. **Vùng não:** không. **Cần có trước:** 2.4, 2.5.
- **Tránh hiểu nhầm:** đây là quy tắc duy nhất của việc học. **Nguồn:** giữ nguồn cũ.

#### 2.7 `dopamine-prediction-error` · Dopamine and prediction error / Dopamine và sai số dự đoán · ĐÃ CÓ
- **Mục tiêu:** hiểu dopamine báo độ chênh giữa điều nhận được và điều đã đoán.
- **Các bước đang có (6):** mức nền; bất ngờ; học; đúng dự đoán; không tới; sai số.
- **Cách dựng:** SVG có khối. **Vùng não:** không bắt buộc. **Cần có trước:** 1.3, 2.3.
- **Tránh hiểu nhầm:** dopamine là khoái cảm. **Nguồn:** giữ nguồn cũ.

### Chương 3: `sensing-moving`

#### 3.1 `reflex-arc` · Reflex: faster than thought / Phản xạ: nhanh hơn suy nghĩ · LÀM MỚI (THÊM)
- **Mục tiêu:** hiểu một mạch ngắn qua tuỷ sống có thể rụt tay lại trước khi ta kịp thấy đau.
- **Các bước:**
  1. Bàn tay chạm vật nóng, đầu dây cảm giác ở da sáng lên.
  2. Xung chạy dọc cẳng tay vào lát cắt tuỷ sống.
  3. Trong tuỷ, neuron trung gian chuyển tiếp: kích thích neuron tới cơ gập, đồng thời kìm neuron tới cơ duỗi.
  4. Xung chạy ra, cơ gập co, tay rụt lại.
  5. Lúc đó một nhánh tín hiệu khác mới lên tới não: giờ ta mới thấy đau.
  6. Tín hiệu từ não đi xuống, cho thấy não có thể làm phản xạ mạnh hay yếu đi.
- **Cách dựng:** SVG phát sáng: bàn tay, cẳng tay, lát cắt tuỷ sống. Não chỉ là biểu tượng nhỏ, **không vẽ đầu người**.
- **Vùng não:** không (mô hình không có tuỷ sống). **Cần có trước:** 1.2, 1.3, 2.1, 2.2.
- **Tránh hiểu nhầm:** não không biết gì hoặc không can thiệp được; mọi phản ứng nhanh đều là phản xạ tuỷ.
- **Nguồn:** [BOOK] chương 3, [UTH-3.2], [UTH-1.0].

#### 3.2 `brain-map` · A map of the brain / Bản đồ não và các đường nối · LÀM MỚI
- **Mục tiêu:** gọi tên các phần lớn của não và hiểu mọi việc cần nhiều vùng nối với nhau.
- **Các bước:**
  1. Não xoay chậm, bốn thuỳ lần lượt sáng và hiện tên.
  2. Vỏ não thành thuỷ tinh, chất trắng hiện ra: các bó sợi trục có myelin.
  3. Ba kiểu đường nối lần lượt chạy sáng: giữa hai bán cầu (thể chai), trong cùng một bán cầu, giữa vỏ não và phần dưới.
  4. Chất trắng mờ đi, đồi thị và các vùng sâu sáng lên.
  5. Thân não và tiểu não sáng lên; một đường đi tiếp xuống tuỷ sống.
  6. Nhiều vùng cùng nhấp nháy, tín hiệu chạy qua lại giữa chúng.
- **Cách dựng:** não 3D. **Làm cảnh này đầu tiên** trong nhóm 3D vì nó thử đủ mọi tính năng của khung chung.
- **Vùng sáng:** `frontal-lobe`, `parietal-lobe`, `temporal-lobe`, `occipital-lobe`, `corpus-callosum`, `thalamus`, `hippocampus`, `basal-ganglia`, `midbrain`, `pons`, `medulla`, `cerebellum`.
- **Mô hình không có:** từng bó sợi (vẽ đường minh hoạ), tuỷ sống (đường mờ dần đi xuống từ `medulla`, có nhãn). `white-matter` là mesh ngữ cảnh, không phải vùng bấm được: khung chung phải cho phép hiện nó theo lớp.
- **Cần có trước:** 1.4. **Tránh hiểu nhầm:** mỗi vùng một việc; người "não trái", "não phải"; chỉ dùng 10% não.
- **Nguồn:** [BF-MAP], [BF-NET], [UTH-2.1].

#### 3.3 `touch-pain` · Touch and pain / Chạm và đau · LÀM MỚI
- **Mục tiêu:** hiểu chạm và đau đi hai đường khác nhau, và cơn đau do nhiều vùng não cùng tạo ra.
- **Các bước:**
  1. Bàn tay trái (hình phụ) được chạm nhẹ, tín hiệu chạy lên theo tuỷ sống.
  2. Ở hành não, đường này bắt chéo sang bên phải, qua đồi thị tới vỏ cảm giác thân thể **bên phải**.
  3. Dải vỏ cảm giác hiện các đốm tay, mặt, chân: tay và môi chiếm nhiều chỗ.
  4. Tay chạm vật nhọn: hai tín hiệu đau, sợi có myelin tới trước (đau nhói), sợi trần tới sau (đau âm ỉ). Đường đau bắt chéo ngay trong tuỷ sống.
  5. Vỏ cảm giác, thuỳ đảo và hồi đai cùng sáng.
  6. Từ não giữa, tín hiệu đi xuống làm dịu tín hiệu đau đang đi lên.
- **Cách dựng:** não 3D, có hình phụ SVG bàn tay và tuỷ sống ở góc.
- **Vùng sáng:** `medulla`, `midbrain`, `thalamus`, `somatosensory-cortex` (chỉ bên phải), `insula`, `cingulate-cortex`.
- **Mô hình không có:** tuỷ sống, dây thần kinh, phần tay của vỏ cảm giác (đốm), chất xám quanh cống não (đốm trong `midbrain`).
- **Cần có trước:** 1.4, 3.1, 3.2.
- **Tránh hiểu nhầm:** đau nằm ở chỗ bị thương hoặc ở một "trung tâm đau"; đau do cảm xúc là tưởng tượng. Không nói về thuốc giảm đau.
- **Nguồn:** [BF-TOUCH], [UTH-2.4], [UTH-2.5], [UTH-2.7].

#### 3.4 `vision` · From light to sight / Từ ánh sáng tới hình ảnh · LÀM MỚI
- **Mục tiêu:** đi theo tín hiệu từ võng mạc tới vỏ thị giác và hiểu não dựng hình ảnh qua nhiều bước.
- **Các bước:**
  1. Hai mắt vẽ cách điệu ở trước não; ánh sáng từ một vật đổi thành tín hiệu ở võng mạc.
  2. Nửa phải của khung cảnh tô một màu kèm hoạ tiết, nửa trái màu và hoạ tiết khác. Tại giao thoa thị giác, một phần sợi đổi bên.
  3. Tín hiệu qua đồi thị.
  4. Phía sau thuỳ chẩm sáng: nửa phải khung cảnh ở bên trái não và ngược lại. Hình phụ hiện các cạnh và hướng.
  5. Hai luồng toả ra: lên thuỳ đỉnh (ở đâu, di chuyển ra sao), xuống thuỳ thái dương (là gì).
  6. Hai luồng trao đổi với nhau, hình phụ ghép thành vật hoàn chỉnh.
- **Cách dựng:** não 3D, góc nhìn từ trên xuống ở bước 1–4, xoay sang bên ở bước 5.
- **Vùng sáng:** `thalamus`, `occipital-lobe`, `parietal-lobe`, `temporal-lobe`.
- **Mô hình không có:** mắt, võng mạc, dây thần kinh thị giác, giao thoa thị giác, nhân thể gối ngoài, vỏ thị giác sơ cấp. Mắt là hai đĩa phát sáng cách điệu nối vào đường; giao thoa là điểm tự do ngay trước dưới `hypothalamus`; phần còn lại là đốm.
- **Cần có trước:** 3.2, 3.3 (đồi thị, bắt chéo).
- **Tránh hiểu nhầm:** mắt trái nối với não phải (đúng ra là **nửa khung cảnh**, không phải con mắt); não chụp ảnh như máy ảnh; hai luồng tách rời hẳn.
- **Nguồn:** [BF-VISION], [UTH-2.14], [UTH-2.15].

#### 3.5 `hearing-speech` · Hearing and understanding speech / Nghe và hiểu lời nói · LÀM MỚI
- **Mục tiêu:** hiểu âm thanh thành tín hiệu thế nào, và hiểu lời nói cần cả một mạng lưới.
- **Các bước:**
  1. Hình phụ: sóng âm làm rung màng nhĩ, rồi tới ốc tai; âm cao và âm thấp làm rung hai chỗ khác nhau.
  2. Tín hiệu vào thân não, đi sang **cả hai bên**.
  3. Qua não giữa và đồi thị, tới vỏ thính giác ở phía trên thuỳ thái dương hai bên.
  4. Từ âm tới nghĩa: tín hiệu lan dọc thuỳ thái dương hai bên.
  5. Từ âm tới cách phát âm: đường nối sang thuỳ trán, thiên về bên trái.
  6. Người nghe đáp lại: vùng trán trái và vỏ vận động cùng sáng.
- **Cách dựng:** não 3D; hình phụ SVG tai và ốc tai ở bước 1.
- **Vùng sáng:** `pons`, `medulla`, `midbrain`, `thalamus`, `temporal-lobe`, `prefrontal-cortex`, `motor-cortex`.
- **Mô hình không có:** tai, ốc tai, vỏ thính giác, vùng Wernicke, vùng Broca, bó cung. Vùng Broca là đốm trong `prefrontal-cortex` (mô hình gộp hồi trán dưới vào đây), Wernicke là đốm phía sau trên `temporal-lobe` trái, bó cung là đường minh hoạ.
- **Cần có trước:** 3.2, 3.4 (ý "hai luồng").
- **Tránh hiểu nhầm:** Broca = nói, Wernicke = hiểu, chỉ có hai vùng; ngôn ngữ chỉ ở bán cầu trái; tai trái chỉ nối với não phải.
- **Nguồn:** [BF-HEAR], [BF-LANG], [UTH-2.13], [PMC-LANG].

#### 3.6 `hand-movement` · Moving your hand / Cử động bàn tay · LÀM MỚI
- **Mục tiêu:** hiểu một cử động chủ ý đi từ dự định tới cơ, có nhiều vùng cùng chỉnh.
- **Các bước:**
  1. Muốn cầm chiếc cốc: vùng trước trán và phần chuẩn bị vận động sáng lên.
  2. Vòng lặp vỏ não, hạch nền, đồi thị, vỏ não chạy sáng: ủng hộ động tác muốn làm, kìm động tác khác.
  3. Đốm tay ở vỏ vận động **bên trái** sáng, lệnh đi xuống qua não giữa và cầu não.
  4. Ở hành não, phần lớn sợi đổi bên, rồi xuống tuỷ sống.
  5. Hình phụ: neuron vận động thả acetylcholine, cơ bàn tay **phải** co lại.
  6. Cảm giác từ tay quay về vỏ cảm giác và tiểu não để chỉnh tiếp.
- **Cách dựng:** não 3D, hình phụ SVG bàn tay và cơ.
- **Vùng sáng:** `prefrontal-cortex`, `frontal-lobe` (mesh riêng là dải trước vận động), `basal-ganglia`, `thalamus`, `motor-cortex` (bên trái), `midbrain`, `pons`, `medulla`, `somatosensory-cortex` (bên trái), `cerebellum` (bên phải).
- **Mô hình không có:** bó vỏ não–tuỷ, tuỷ sống, cơ, đốm tay ở vỏ vận động. Muốn sáng riêng dải trước vận động thì khung chung phải nhận **tên mesh**, vì vùng `frontal-lobe` gồm cả vùng con.
- **Cần có trước:** 2.2, 2.3, 3.1, 3.3.
- **Tránh hiểu nhầm:** các bước diễn ra lần lượt gọn gàng (thực tế chồng lên nhau); "người tí hon" là bản đồ liền mạch (nghiên cứu 2023 cho thấy có các vùng xen giữa); hạch nền tự ra lệnh.
- **Nguồn:** [BF-MOVE], [UTH-3.2], [UTH-3.3], [UTH-3.4], [PMC-SCAN].

#### 3.7 `cerebellum-learning` · Learning a movement / Tiểu não và học động tác · LÀM MỚI
- **Mục tiêu:** hiểu tiểu não giúp động tác chính xác dần nhờ so sánh dự định với kết quả.
- **Các bước:**
  1. Ném bóng vào đích (hình phụ). Vỏ vận động gửi lệnh, một bản sao đi qua cầu não tới tiểu não.
  2. Bóng lệch. Thông tin từ mắt và cơ thể về tiểu não: có sai lệch.
  3. Tín hiệu sai lệch đi vào từ hành não; một số mối nối trong tiểu não đổi độ mạnh.
  4. Tiểu não gửi chỉnh sửa qua đồi thị về vỏ vận động.
  5. Các lượt ném sau gần đích dần; tín hiệu sai lệch yếu dần.
  6. Động tác đã trơn tru, mạng lưới sáng đều và nhẹ.
- **Cách dựng:** não 3D nhìn từ phía sau, hình phụ SVG đích và bóng.
- **Vùng sáng:** `motor-cortex` (trái), `pons`, `cerebellum` (phải), `medulla`, `thalamus`.
- **Mô hình không có:** nhân trám dưới (đốm trong `medulla`), nhân sâu tiểu não, sợi leo.
- **Cần có trước:** 2.5 (chỉ cần ý "mối nối đổi độ mạnh", nhắc lại bằng một câu), 3.6.
- **Tránh hiểu nhầm:** tiểu não ra lệnh cử động; ký ức động tác chỉ nằm ở tiểu não; tiểu não chỉ lo vận động. Bước 3 là lý thuyết được ủng hộ nhiều nhưng còn tranh luận: viết "được cho là".
- **Nguồn:** [UTH-3.5] (có thí nghiệm ném bóng đeo kính lăng trụ), [BF-MOVE], [BF-CEREB].

### Chương 4: `everyday-brain`

#### 4.1 `memory-formation` · How a memory forms / Một ký ức hình thành · LÀM MỚI
- **Mục tiêu:** hiểu hồi hải mã giúp gắn các mảnh trải nghiệm lại, và có nhiều loại trí nhớ.
- **Các bước:**
  1. Một bữa sinh nhật: các đốm ở vùng nhìn, nghe, chạm cùng sáng.
  2. Các đường từ những đốm này đổ về hồi hải mã.
  3. Hồi hải mã sáng, các mối nối giữa những đốm được giữ lại.
  4. Về sau chỉ một mảnh (bài hát) sáng lên, hồi hải mã giúp các mảnh kia sáng lại: nhớ ra.
  5. Qua thời gian, đường nối trực tiếp giữa các đốm trên vỏ não đậm dần.
  6. Loại trí nhớ khác: đi xe đạp, với hạch nền và tiểu não sáng thay cho hồi hải mã.
- **Cách dựng:** não 3D. **Vùng sáng:** `occipital-lobe`, `temporal-lobe`, `somatosensory-cortex`, `hippocampus`, `prefrontal-cortex`, `basal-ganglia`, `cerebellum`.
- **Mô hình không có:** vỏ não quanh hồi hải mã, vòm não (đường minh hoạ).
- **Cần có trước:** 2.5 (nhắc lại một câu), 3.3–3.5, 3.7.
- **Tránh hiểu nhầm:** hồi hải mã là "ổ cứng"; nhớ lại là phát lại video chính xác; ký ức "chuyển" hẳn sang vỏ não (viết "dần bớt phụ thuộc", vẫn còn tranh luận). Ca H.M. mất nhiều hơn riêng hồi hải mã.
- **Nguồn:** [BF-HM], [UTH-4.7], [UTH-4.5], [BOOK] chương 4.

#### 4.2 `fear-response` · When something scares you / Khi ta sợ · LÀM MỚI
- **Mục tiêu:** hiểu não phát hiện mối đe doạ, chuẩn bị cơ thể, rồi đánh giá lại.
- **Các bước:**
  1. Một cái bóng lướt qua: tín hiệu từ mắt qua đồi thị.
  2. Hai đường tới hạch hạnh nhân: một đường ngắn, một đường qua vỏ não nhiều chi tiết hơn.
  3. Hạch hạnh nhân sáng, tín hiệu tới vùng dưới đồi và thân não.
  4. Hình phụ: tim đập nhanh, thở gấp, cơ sẵn sàng.
  5. Hồi hải mã thêm bối cảnh, vùng trước trán đánh giá: chỉ là chiếc áo khoác.
  6. Hạch hạnh nhân dịu đi, cơ thể dịu chậm hơn; một dấu vết ký ức còn lại.
- **Cách dựng:** não 3D, hình phụ SVG nhịp tim và hơi thở (không vẽ đầu người).
- **Vùng sáng:** `thalamus`, `occipital-lobe`, `temporal-lobe`, `amygdala`, `hypothalamus`, `midbrain`, `medulla`, `hippocampus`, `prefrontal-cortex`.
- **Mô hình không có:** tuyến yên, tuyến thượng thận, dây thần kinh tự chủ (hình phụ).
- **Cần có trước:** 3.4, 4.1.
- **Tránh hiểu nhầm:** hạch hạnh nhân là "trung tâm sợ hãi"; phản ứng cơ thể và cảm giác sợ là một. Đường ngắn chủ yếu biết từ nghiên cứu trên động vật, với âm thanh.
- **Cẩn thận nguồn:** lời thoại [BF-FEAR] nói vùng dưới đồi tiết cortisol. **Không chép ý này**: cortisol do tuyến thượng thận tiết ra. Dẫn nguồn khác nếu muốn nhắc cortisol, ví dụ [BF-STRESS].
- **Nguồn:** [BF-FEAR], [UTH-4.6], [BF-STRESS], LeDoux 2000 trong `docs/source-links.md` (chưa mở lại hôm nay).

#### 4.3 `attention-decision` · Attention and choice: crossing the road / Chú ý và quyết định: sang đường · LÀM MỚI
- **Mục tiêu:** hiểu não chọn lọc thông tin rồi cân nhắc trước khi hành động.
- **Các bước:**
  1. Đứng ở lề đường: quá nhiều tín hiệu cùng đổ vào vùng nhìn và nghe.
  2. Chủ động tìm đèn tín hiệu: vùng trán và đỉnh sáng, tín hiệu về cái đèn mạnh lên, phần khác mờ đi.
  3. Tiếng còi bất ngờ kéo sự chú ý sang: mạng trán–đỉnh, thiên về bên phải.
  4. Cân nhắc: đang muộn (muốn đi ngay) và nguy hiểm (nên chờ), hai thanh so nhau trên hình phụ; phần trước trán và hạch nền sáng.
  5. Vùng trước trán bên giúp kìm ý muốn đi ngay: đứng chờ.
  6. Đèn xanh, vỏ vận động sáng, bước đi. Kết quả giúp lần sau đoán tốt hơn.
- **Cách dựng:** não 3D, hình phụ SVG con đường tối giản.
- **Vùng sáng:** `occipital-lobe`, `temporal-lobe`, `prefrontal-cortex`, `parietal-lobe`, `basal-ganglia`, `amygdala`, `motor-cortex`.
- **Mô hình không có:** vỏ trán ổ mắt, vỏ trước trán bên, vỏ đỉnh trên (đốm). Nhân accumbens nằm trong `basal-ganglia`.
- **Cần có trước:** 2.7, 3.4–3.6, 4.2.
- **Tránh hiểu nhầm:** lý trí ở vỏ não đánh nhau với cảm xúc ở "não bò sát"; có một "ông chủ" ngồi trong vùng trước trán; ta làm tốt hai việc cần chú ý cùng lúc.
- **Nguồn:** [BF-ATTN], [BF-DECIDE], [UTH-4.9], [PMC-ATTN].

#### 4.4 `sleep` · What the brain does in sleep / Não làm gì khi ngủ · LÀM MỚI
- **Mục tiêu:** hiểu giấc ngủ là trạng thái não thay đổi theo chu kỳ, không phải lúc não tắt.
- **Các bước:**
  1. Thức: chớp sáng lệch nhau, sóng điện não nhỏ và nhanh ở hình phụ; các hệ thức tỉnh ở thân não và vùng dưới đồi sáng.
  2. Buồn ngủ: một nhóm neuron ở vùng dưới đồi kìm các hệ thức tỉnh.
  3. Ngủ sâu: vỏ não sáng và tối cùng nhau theo sóng lớn, chậm.
  4. Trong ngủ sâu, hồi hải mã và vỏ não trao đổi tín hiệu: phát lại điều vừa trải qua.
  5. Ngủ REM: vỏ não lại sáng lệch nhau như lúc thức, mắt đảo nhanh, tín hiệu xuống cơ bị chặn.
  6. Cả đêm rút gọn: các chu kỳ khoảng 90 phút, REM dài dần về sáng.
- **Cách dựng:** não 3D, hình phụ SVG sóng điện não và biểu đồ đêm.
- **Vùng sáng:** `hypothalamus`, `midbrain`, `pons`, `thalamus`, `hippocampus`, bốn thuỳ.
- **Mô hình không có:** nhân VLPO, nhân trên chéo, các nhân thức tỉnh (đốm trong `hypothalamus`, `midbrain`, `pons`).
- **Cần có trước:** 2.3, 2.4, 4.1.
- **Tránh hiểu nhầm:** não nghỉ hẳn khi ngủ; chỉ mơ trong REM (đúng ra là "chủ yếu"); học được kiến thức mới khi ngủ. Không đưa lời khuyên về giấc ngủ.
- **Nguồn:** [BF-SLEEP1], [BF-SLEEP2], [BF-SLEEP3], [BOOK] chương 9 (chu kỳ khoảng 90 phút), [PMC-SLEEP].

#### 4.5 `brain-lifespan` · A changing brain / Não thay đổi theo tuổi · LÀM MỚI
- **Mục tiêu:** hiểu não luôn thay đổi, từ lúc nhiều mối nối dư tới khi tỉa bớt, bọc myelin và già đi.
- **Các bước:**
  1. Thanh tuổi chạy. Trẻ nhỏ: mối nối mọc rất nhiều (hình phụ phóng to).
  2. Tỉa bớt: mối nối hay dùng đậm lên, mối nối ít dùng mất dần.
  3. Myelin tăng: tín hiệu trên não 3D chạy nhanh dần, vùng nhìn và nghe trước, vùng trước trán sau.
  4. Tuổi thiếu niên: vùng liên quan tới phần thưởng đã mạnh, vùng trước trán vẫn đang hoàn thiện.
  5. Người lớn: học điều mới, vài mối nối thay đổi.
  6. Tuổi già: một số vùng nhỏ lại dần, có việc chậm đi, có khả năng vẫn giữ tốt.
- **Cách dựng:** não 3D cho nhịp độ từng vùng, hình phụ SVG cho mối nối.
- **Vùng sáng:** `occipital-lobe`, `temporal-lobe`, `parietal-lobe`, `prefrontal-cortex`, `basal-ganglia`, `hippocampus`, `cerebellum`.
- **Mô hình không có:** não trẻ em hay não già. Mô hình là não của **một người lớn**: không bóp méo hình, chỉ đổi ánh sáng và đường nối, và ghi rõ điều này.
- **Cần có trước:** 1.4, 2.5, 2.7, 3.2.
- **Tránh hiểu nhầm:** não "xong" ở tuổi 25; tỉa bớt là mất mát; già là lú lẫn; mỗi ngày chết rất nhiều neuron.
- **Nguồn:** [BOOK] chương 6–8, [BF-AGE], [BF-PLASTIC], [BF-TEEN].

#### 4.6 `brain-disorders` · When things go wrong / Khi não gặp trục trặc · LÀM MỚI
- **Mục tiêu:** hiểu ba bệnh làm hỏng não theo ba cách khác nhau, nên biểu hiện cũng khác nhau.
- **Các bước:**
  1. Não khoẻ, có mạng mạch máu cách điệu, tín hiệu chạy đều. Dòng chữ "Chỉ để hiểu biết, không phải lời khuyên y tế" hiện suốt cảnh.
  2. Đột quỵ: một mạch bị tắc (hoặc vỡ), vùng phía sau mất máu và tối đi trong thời gian ngắn.
  3. Cùng chuyện đó ở chỗ khác thì ảnh hưởng khác: vỏ vận động, vùng ngôn ngữ, vùng nhìn.
  4. Alzheimer: protein tích tụ, mối nối và neuron mất dần qua nhiều năm; vùng trí nhớ mờ đi sớm, rồi lan rộng.
  5. Parkinson: một nhóm nhỏ neuron dopamine ở não giữa mất dần, đường tới hạch nền yếu đi, vòng vận động chạy chậm.
  6. Ba hình cạnh nhau: mất máu nuôi, mất dần nhiều mạng lưới, mất một nhóm nhỏ neuron.
- **Cách dựng:** não 3D. **Vùng sáng/mờ:** `motor-cortex`, `temporal-lobe`, `occipital-lobe`, `hippocampus`, `parietal-lobe`, `prefrontal-cortex`, `midbrain`, `basal-ganglia`, `thalamus`.
- **Mô hình không có:** mạch máu (vài đường minh hoạ có nhãn, không vẽ như giải phẫu thật), **chất đen** (cặp đốm trong `midbrain`, nhãn "chất đen, vị trí gần đúng").
- **Cần có trước:** 2.3, 2.7, 3.2–3.6, 4.1, 4.5.
- **Tránh hiểu nhầm:** hay quên là Alzheimer; run tay là Parkinson; protein tích tụ đã được chứng minh là nguyên nhân duy nhất; Parkinson chỉ là thiếu dopamine; đột quỵ là bệnh tim.
- **Nguồn:** [BF-STROKE], [NHLBI], [BF-ALZ], [BF-PARK], [BOOK] chương 14–15 (vùng trí nhớ bị ảnh hưởng sớm trong Alzheimer), [UTH-3.6]; đọc sâu [PMC-STROKE].

## 5. Quy tắc riêng cho phần bệnh

- Chỉ giải thích cơ chế. **Không** có danh sách triệu chứng để tự kiểm tra, không quiz kiểu "người này bị bệnh gì", không nói về thuốc, liều, cách chữa hay cách phòng.
- Luôn có câu: "Trang này chỉ để hiểu biết. Nếu lo lắng về sức khoẻ, hãy hỏi bác sĩ."
- Riêng đột quỵ có thể thêm một câu trung tính "Đột quỵ là tình huống khẩn cấp", kèm link [NHLBI] hoặc [CDC]. Đây không phải lời khuyên điều trị, nhưng nên để chủ dự án duyệt câu chữ.
- Màu dịu, không dùng đỏ máu, không âm thanh, không hình người bệnh. Vùng bị ảnh hưởng thì mờ và có hoạ tiết, không chỉ đổi màu.
- Dùng "người mắc bệnh Alzheimer", không gọi người bằng tên bệnh.

## 6. Khung dùng chung cho cảnh diễn trên não 3D

Có 13 trên 16 cảnh mới diễn trên não 3D, nên làm khung trước, thử bằng `brain-map` rồi `touch-pain`.

### Rủi ro lớn nhất
**Người xem hiểu sai rằng "vùng sáng = nơi làm việc đó", và mô hình thiếu đúng những phần cần chỉ.** Cụ thể:

| Rủi ro | Hệ quả | Cách xử lý |
|---|---|---|
| Vùng của mô hình quá to (cả thuỳ thái dương thay cho vỏ thính giác) | Sai khoa học, mọi cảnh trông giống nhau | "Đốm": quầng sáng có tâm và bán kính, chỉ hiện trong một vùng |
| **Mỗi vùng là một mesh gồm cả hai bên trái và phải** | Không diễn được "bàn tay trái, não phải" | Ánh sáng có tham số bên: `left`, `right`, `both`. Tính theo dấu toạ độ x trong shader, không cần dựng lại mô hình |
| Vùng sâu bị vỏ não che | Không thấy gì | Dùng lại chế độ kính trong đang có; mỗi bước khai báo lớp nào thành kính |
| `BrainCanvas` chuyển trạng thái dần theo thời gian thực | Kéo thanh thời gian hoặc 0,1× sẽ lệch hình | Cảnh bài học phải tính ánh sáng và camera **thẳng từ thời điểm t**, không dùng phần chuyển dần sẵn có |
| Đường nối trông như giải phẫu thật | Hiểu nhầm | Kiểu nét riêng, và câu cố định "Đường nối là minh hoạ" |
| Não 3D nặng trên điện thoại | Giật, nóng máy | Một canvas duy nhất, giới hạn số đường và hạt, bản nhẹ, dừng vẽ khi tạm dừng |

Đã kiểm tra trong `brain.glb`: hộp bao của mọi vùng có đôi trải cả hai phía x âm và x dương trong cùng một mesh.
Hướng trục theo `regionViews.ts`: +X là **bên trái** của não, +Y lên trên, +Z phía trước.

### Dữ liệu cần khai báo
Phần chữ (bước, thời lượng, nhãn, đã đơn giản hoá, nguồn) dùng nguyên `defineScene`. Thêm một khối riêng cho hình:

```ts
/** Gợi ý, tên có thể đổi khi code. */
type Side = 'left' | 'right' | 'both';
type Point = readonly [number, number, number];      // toạ độ của mô hình

interface BrainStory<Phase extends string> {
  anchors: Record<string, {                          // điểm có tên: đốm hoặc cấu trúc mô hình không có
    at: Point;                                       // điểm bên trái; bên phải lấy đối xứng qua x = 0
    region?: RegionId;                               // có: đốm nằm trong vùng này. Không có: điểm tự do
    radius: number;
    label?: Localized;
    approximate?: true;                              // hiện chữ "vị trí gần đúng"
  }>;
  paths: Record<string, {                            // đường nối
    through: readonly AnchorRef[];                   // các điểm có tên kèm bên; được đổi bên giữa đường để vẽ bắt chéo
    kind: 'excite' | 'inhibit' | 'modulate' | 'plain'; // đổi cả nét vẽ, không chỉ đổi màu
  }>;
  cues: readonly {                                   // dòng thời gian
    phase: Phase; from: number; to: number;          // 0–1 trong bước, nên đổi thời lượng không vỡ cảnh
    glow?: { target: RegionId | MeshId | AnchorId; side: Side; level: number };
    pulse?: { path: PathId; speed: number; repeat?: number };
    dim?: { target: RegionId | MeshId | AnchorId; side: Side; level: number };
  }[];
  shots: Record<Phase, {                             // một góc nhìn cho mỗi bước
    direction: Direction; lookAt?: RegionId | AnchorId; zoom?: number;
    glass: readonly Layer[]; hidden: readonly Layer[];
  }>;
  inset?: ComponentType<{ time: number }>;           // hình phụ SVG (bàn tay, sóng điện não…)
}
```

### Quy tắc của khung
1. Trạng thái hình là **hàm thuần của thời gian**: `stateAt(story, t)` trả về độ sáng từng vùng và đốm, vị trí xung, góc camera. Viết unit test cho hàm này, không cần WebGL.
2. Camera tự bay khi sang bước mới. Người xem xoay tay thì camera ngừng tự bay cho tới khi bấm "Về góc nhìn của cảnh".
3. Mỗi lúc tối đa 3 vùng sáng mạnh và 4 nhãn (điện thoại: 2 nhãn). Vùng khác giữ ánh sáng nền nhẹ, để không ai nghĩ chúng "tắt".
4. Luôn có nhãn Trái/Phải khi cảnh nói về một bên. **Góc nhìn từ phía trước làm trái phải đảo chiều với người xem**: cảnh bắt chéo nên nhìn từ sau hoặc từ trên.
5. Test dữ liệu: id vùng, điểm, đường phải tồn tại; mỗi bước có góc nhìn; điểm có `region` phải nằm trong hộp bao của vùng đó; `from < to`.
6. Câu cố định trong "Đã đơn giản hoá": cả não luôn hoạt động; ánh sáng chỉ đánh dấu phần đang nói tới, không phải ảnh chụp não; đường nối là minh hoạ.
7. Bộ điểm có tên dùng chung cho mọi cảnh, đặt trong **một** tệp: chất đen, giao thoa thị giác, vỏ thị giác, vỏ thính giác, vùng tay (cảm giác và vận động), Broca, Wernicke, đầu tuỷ sống, hai mắt.
8. WebGL không chạy thì vẫn đọc được chữ từng bước, kèm một hình tĩnh.
9. Tab Thí nghiệm ("Khi bạn…") nên dùng lại đúng khung này.

### Điểm khởi đầu để đặt đốm (toạ độ mô hình, suy từ hộp bao, **phải chỉnh bằng mắt**)
| Cấu trúc | Đặt trong / gần | Khoảng tìm |
|---|---|---|
| Chất đen | `midbrain` (x ±0,21; y −0,22…−0,02; z −0,24…0,12) | hai bên, phần trước dưới: x ±0,08 |
| Nhân lục | `pons` (z −0,25…0,09) | phần sau trên, sát đường giữa |
| Giao thoa thị giác | ngoài mô hình | x 0, ngay trước và dưới `hypothalamus` (z trên 0,24; y dưới −0,19) |
| Vỏ thị giác sơ cấp | `occipital-lobe` (z tới −1,00) | mặt trong, sát cực sau, gần x 0 |
| Tuỷ sống | ngoài mô hình | bắt đầu từ đáy `medulla` (y −0,76) đi xuống |
| Nơi đổi bên của đường vận động | đáy `medulla` | x 0, y khoảng −0,72 |

## 7. Thứ tự làm và những điều cần biết

1. Khung chương, câu mở chương, sắp lại 9 cảnh cũ. Không đổi id.
2. Khung diễn trên não 3D, làm cùng `brain-map` và `touch-pain`; cho chủ dự án xem trước khi làm tiếp.
3. Ba cảnh SVG làm song song được: `neuron-types`, `glia`, `reflex-arc`.
4. Phần còn lại của chương 3, `neurotransmitters`, rồi chương 4. Làm `brain-disorders` cuối cùng.
5. Nếu phải cắt vì thiếu thời gian: gác `cerebellum-learning` trước, tới `neuron-types`. Không gác `reflex-arc` và `brain-map`.

## 8. Nguồn

"Mở được" nghĩa là đã tải trang ngày 23/12/2026 và đọc các đoạn liên quan, **không** phải đọc hết. Agent viết nội dung vẫn phải tự mở và đọc kỹ.

| Mã | Nguồn | Trạng thái |
|---|---|---|
| BOOK | Brain Facts, bản 8 (2018), PDF: https://www.brainfacts.org/the-brain-facts-book | Mở được; PDF 67 MB, tải lâu |
| BF-GLIA | https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neurons-and-glia-113022 | Mở được |
| BF-NT | https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2012/classical-neurotransmitters-brain-communicators | Mở được |
| BF-NET | https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neural-networks-110822 | Mở được |
| BF-MAP | https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2022/major-brain-landmarks-110822 | Mở được, chưa đọc kỹ |
| BF-TOUCH | https://www.brainfacts.org/thinking-sensing-and-behaving/touch/2020/the-neuroscience-of-touch-and-pain-013020 | Mở được |
| BF-VISION | https://www.brainfacts.org/thinking-sensing-and-behaving/vision/2020/a-look-inside-vision-013120 | Mở được |
| BF-HEAR | https://www.brainfacts.org/thinking-sensing-and-behaving/hearing/2020/how-hearing-works-011020 | Mở được |
| BF-LANG | https://www.brainfacts.org/thinking-sensing-and-behaving/language/2012/language-processing | Mở được |
| BF-MOVE | https://www.brainfacts.org/thinking-sensing-and-behaving/movement/2012/complex-movements | Mở được |
| BF-CEREB | https://www.brainfacts.org/archives/2012/the-cerebellum | Mở được |
| BF-HM | https://www.brainfacts.org/in-the-lab/tools-and-techniques/2018/the-curious-case-of-patient-hm-082818 | Mở được |
| BF-FEAR | https://www.brainfacts.org/thinking-sensing-and-behaving/emotions-stress-and-anxiety/2024/how-fear-responses-shape-our-actions-031324 | Mở được; có lỗi về cortisol, xem 4.2 |
| BF-STRESS | https://www.brainfacts.org/brain-anatomy-and-function/body-systems/2022/stress-the-brain-and-body-102822 | Mở được, chưa đọc kỹ |
| BF-ATTN | https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2022/attention-and-focus-082922 | Mở được |
| BF-DECIDE | https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2023/decision-making | Mở được |
| BF-SLEEP1 | https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2012/how-is-sleep-regulated | Mở được |
| BF-SLEEP2 | https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2022/what-on-earth-is-sleep-102522 | Mở được |
| BF-SLEEP3 | https://www.brainfacts.org/thinking-sensing-and-behaving/sleep/2015/the-secret-to-memory-a-good-nights-sleep | Mở được |
| BF-AGE | https://www.brainfacts.org/thinking-sensing-and-behaving/aging/2019/how-the-brain-changes-with-age-083019 | Mở được |
| BF-PLASTIC | https://www.brainfacts.org/thinking-sensing-and-behaving/childhood-and-adolescence/2019/the-plastic-brain-092719 | Mở được |
| BF-TEEN | https://www.brainfacts.org/thinking-sensing-and-behaving/childhood-and-adolescence/2019/the-teen-brain-in-a-grown-up-world-041919 | Mở được |
| BF-STROKE | https://www.brainfacts.org/diseases-and-disorders/injury/2018/what-are-the-different-types-of-stroke-and-how-do-they-affect-the-brain-111918 | Mở được |
| BF-ALZ | https://www.brainfacts.org/diseases-and-disorders/neurodegenerative-disorders/2012/alzheimers-disease | Mở được |
| BF-PARK | https://www.brainfacts.org/diseases-and-disorders/neurodegenerative-disorders/2012/parkinsons-disease | Mở được |
| NHLBI | https://www.nhlbi.nih.gov/health/stroke | Mở được, chưa đọc kỹ |
| CDC | https://www.cdc.gov/stroke/about/index.html | Mở được, chưa đọc kỹ |
| UTH-a.b | https://nba.uth.tmc.edu/neuroscience/m/sA/chapterBB.html (ví dụ UTH-3.5 là `s3/chapter05`); UTH-1.0 là `s1/introduction.html` | Mọi chương dẫn ở trên đều mở được; UTH-3.6 chưa đọc kỹ |
| PMC-LANG | https://pmc.ncbi.nlm.nih.gov/articles/PMC10083342/ (tổng quan các bó sợi và ngôn ngữ) | Mở được qua Europe PMC |
| PMC-SCAN | https://pmc.ncbi.nlm.nih.gov/articles/PMC10172144/ (Gordon và cộng sự, 2023) | Mở được qua Europe PMC, đọc tóm tắt và mở đầu |
| PMC-STROKE | https://pmc.ncbi.nlm.nih.gov/articles/PMC10968326/ (sinh lý bệnh nhồi máu não) | Mở được qua Europe PMC |
| PMC-ATTN | https://pmc.ncbi.nlm.nih.gov/articles/PMC3413263/ (Petersen & Posner 2012) | **Hôm nay không mở được**; `docs/link-check.md` ghi đã đọc một phần ở bản 1 |
| PMC-SLEEP | https://pmc.ncbi.nlm.nih.gov/articles/PMC3768102/ (Rasch & Born 2013) | **Hôm nay không mở được**; `docs/link-check.md` ghi đã đọc một phần ở bản 1 |

**Truy cập PMC:** hôm nay NCBI E-utilities chuyển lệnh tải sang trang báo lạm dụng, nên đã ngừng gọi. Europe PMC
(`https://www.ebi.ac.uk/europepmc/webservices/rest/PMC<số>/fullTextXML`) đọc được một số bài, nhiều bài khác trả lỗi 500.
Trang MSU và NINDS trả 403. Vì vậy mỗi cảnh ở trên đều có ít nhất hai nguồn không cần PMC, MSU hay NINDS.

**Lỗi hoặc điểm cũ trong nguồn, đừng chép theo:**
- [BF-FEAR]: vùng dưới đồi tiết cortisol (đúng ra là tuyến thượng thận).
- UTH-4.10: nói đám rối trong neuron ở Alzheimer chứa β-amyloid; [BF-ALZ] nói đó là protein tau. Theo [BF-ALZ], không dùng UTH-4.10.
- UTH-2.1: "khoảng một nghìn tỉ tế bào" trong não. Dùng con số khoảng 86 tỉ neuron mà web đang ghi.
- [BOOK]: myelin làm nhanh "tới 100 lần". Cảnh `myelin` đang ghi khoảng 10 lần, đo ở một nhóm sợi trục; khi nhắc lại hãy nói "nhanh hơn nhiều" để không mâu thuẫn.

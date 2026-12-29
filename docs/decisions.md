# Nhật ký quyết định kỹ thuật

Mỗi mục ghi quyết định và lý do. Mục mới thêm xuống cuối.

## Giai đoạn 0: Khởi tạo (2026-12-23)

### TypeScript 6.0, chưa lên 7
`typescript-eslint` 8.77 chỉ hỗ trợ TypeScript dưới 6.1. Dùng 6.0 để giữ được lint có kiểm tra kiểu.
Nâng lên 7 khi `typescript-eslint` hỗ trợ.

### ESLint 10 và ghi đè điều kiện của `eslint-plugin-jsx-a11y`
Plugin này chỉ khai báo hỗ trợ tới ESLint 9. Đã chạy thử với ESLint 10: cấu hình nạp được và bắt đúng lỗi ảnh
thiếu `alt` (mới thử một luật này). Vì web cần dùng tốt cho mọi người, giữ plugin và khai báo `overrides` trong
`package.json`. Nếu sau này một luật bị lỗi khi chạy thì tắt luật đó hoặc thay plugin.

### Khoá cứng `@playwright/test` 1.66.1
Mỗi bản Playwright đi kèm đúng một bản Chromium (bản này là 1260). Khoá cứng để ảnh chụp và kết quả không đổi ngoài ý muốn.

### E2E vẽ WebGL bằng phần mềm (SwiftShader)
Dùng cờ `--use-angle=swiftshader --enable-unsafe-swiftshader`. Cách này không cần GPU và có sẵn trong Chromium,
nên máy cá nhân và GitHub Actions vẽ giống nhau.

Đo trên máy phát triển (WSL2, khung 1440×900, chỉ mang tính tham khảo vì kết quả dao động):

| Cách vẽ | Cảnh tạm (vài khối) | Cảnh thử 300.000 tam giác |
|---|---|---|
| SwiftShader (đang dùng) | khoảng 30 khung/giây | khoảng 300 ms mỗi khung |
| Vulkan qua llvmpipe | khoảng 50 khung/giây | khoảng 140 ms mỗi khung |

Các cờ `gl`, `gl-egl` và `--ignore-gpu-blocklist` đều tự quay về SwiftShader. Vulkan nhanh hơn nhưng phụ thuộc
driver Mesa cài trên từng máy nên không chọn. Đây là tốc độ khi test, không phải tốc độ trên máy người dùng có GPU.
Test cảnh não thật cần chờ theo điều kiện, không chờ theo số giây cố định.

### E2E chạy trên bản build, cổng riêng, 2 luồng
Kiểm tra đúng thứ sẽ đăng, kể cả base path `/open-brain-atlas/`. Cổng 4319 tách khỏi server đang mở khi phát triển.
Giới hạn 2 luồng vì vẽ bằng phần mềm tốn CPU.

### Thư viện hệ thống thiếu: `scripts/setup-browser-libs.sh`
Chromium cần `libasound.so.2`, một số máy WSL2 không có. Script tải gói chính thức của Ubuntu/Debian và giải nén vào
`.work/browser-libs`, không cài vào hệ thống. Cấu hình Playwright chỉ dùng thư mục này khi nó tồn tại.

### Triển khai: một workflow, hai job
Job `check` chạy cho cả pull request và `main`. Job `deploy` chỉ chạy trên `main` sau khi `check` qua, và chỉ job này có
quyền ghi lên Pages. Bản được đăng chính là bản đã qua E2E, không build lại.

## Giai đoạn 1: Mô hình não 3D (2026-12-23)

### Nguồn đã khảo sát
Giấy phép đọc tại trang gốc hoặc trong tệp mô tả đi kèm dữ liệu. Ba ứng viên đầu được dựng thử, chụp cùng góc và ánh sáng.

| Nguồn | Giấy phép | Nhận xét | Kết quả |
|---|---|---|---|
| Midnight Scan Club, người MSC01 (OpenNeuro ds000224, bản xử lý FreeSurfer) | CC0 | Bề mặt vỏ não thật của một người, mịn dưới mức voxel, rãnh sâu rõ. Có sẵn nhãn vùng | **Chọn làm nền** |
| Allen Human Reference Atlas 3D 2020 | CC BY 4.0 | Đủ 141 cấu trúc, nhưng vẽ trên não trung bình nên hồi não phồng, rãnh nông, nhìn gần thấy vân voxel | Chỉ lấy vùng dưới đồi và ranh giới thân não |
| BodyParts3D 4.0 | CC BY 4.0 | Hồi não to, phẳng, ít chi tiết, giống mô hình nhựa | Loại |
| MRI não hiến tặng 100 micron (OpenNeuro ds002179) | CC0 | Thấy từng nếp tiểu não | Dùng ở bản 1 cho nếp tiểu não; bản 2 bỏ vì nhiễu (xem "Dựng lại hình khối não") |
| OrganUI | Trang giới thiệu ghi CC BY 4.0 | Không tìm được nguồn gốc mô hình | Loại |
| NIH 3D, mục 3DPX-021161 | CC BY | Không nêu rõ dữ liệu gốc và các vùng | Loại, chưa dựng thử |

### Vì sao ghép ba nguồn
Bản quét của MSC01 không tách rõ nếp tiểu não và không có nhãn vùng dưới đồi. Bộ dữ liệu này có sẵn phép biến đổi phi tuyến
giữa não người đó và không gian chuẩn MNI. Hai nguồn kia đều nằm trong không gian MNI nên căn khớp được thật.
Kiểm tra độ khớp giữa nhãn Allen và nhãn riêng của MSC01 (hệ số Dice): tiểu não 0,94, nhân bèo sẫm 0,85, nhân đuôi 0,82,
thân não 0,76 (hai atlas quy ước ranh giới thân não khác nhau).

### Danh sách 20 vùng và cách định nghĩa
Nhãn cụ thể nằm ở đầu `scripts/model/build.py`. Các mesh vỏ não dùng chung đường biên và không chồng lên nhau.

- **Thuỳ trán** = mesh riêng (dải trước vận động) + vỏ não trước trán + vỏ vận động. Vỏ vận động là cả hồi trước trung tâm
  cộng phần trước của tiểu thuỳ cạnh trung tâm, rộng hơn vùng vận động sơ cấp theo nghĩa hẹp. Vỏ trước trán gồm cả hồi trán dưới.
- **Thuỳ đỉnh** = mesh riêng + vỏ cảm giác thân thể (hồi sau trung tâm và phần sau của tiểu thuỳ cạnh trung tâm).
- **Thuỳ thái dương, thuỳ chẩm, thuỳ đảo, hồi đai**: gộp nhãn Desikan-Killiany. Hồi đai để riêng, không tính vào thuỳ nào.
- **Hạch nền** = nhân đuôi, nhân bèo sẫm, cầu nhạt, nhân accumbens. Chưa có nhân dưới đồi và chất đen.
- **Thể chai** thuộc lớp "vùng sâu" để vẫn thấy khi đã bóc chất trắng. Nguồn chỉ có nhãn gần đường giữa nên phần hai bên được
  kéo dài theo chất trắng: đúng vị trí nhưng bề rộng chỉ là gần đúng.
- **Não giữa, cầu não, hành não**: một thân não liền, cắt bằng hai mặt phẳng khớp theo nhãn Allen.
- **Chất trắng** là mesh ngữ cảnh, không bấm được. Không có vùng nào phải phản chiếu.

### Kỹ thuật
- Vùng dựng từ voxel: làm mờ nhãn, lấy mặt ở mức giữ nguyên thể tích, rồi làm mịn Taubin để không co và không rỗ bậc thang.
- Biên giữa hai vùng cắt xuyên qua tam giác theo đường cong mịn nên không răng cưa. Normal tính trước khi cắt nên không lộ đường nối.
- Nướng sẵn độ che khuất ánh sáng vào màu đỉnh: rãnh nổi rõ mà trình duyệt không phải tính thêm.
- Nén meshopt vì bộ giải nén đi kèm three/drei, không cần CDN. Lượng tử hoá theo cả cảnh để các vùng cạnh nhau không hở.
- Vỏ não là mặt hở (chỉ có mặt ngoài) để đỡ gấp đôi số tam giác. Nên vẽ một mặt (`FrontSide`) cho viền sạch,
  chỉ vẽ hai mặt (`DoubleSide`) cho mesh vỏ não khi các vùng bên cạnh bị ẩn và nhìn được vào trong.
- `brain.glb` chia sẻ theo CC BY 4.0 vì có phần phỏng theo atlas Allen.

## Giai đoạn 2: Khung web (2026-12-23)

- **Font tự lưu, không gọi CDN.** Thân bài Be Vietnam Pro (bản tĩnh 400/500/600 vì không có bản variable), tiêu đề Bricolage Grotesque. Cả hai theo giấy phép OFL 1.1, đủ dấu tiếng Việt.
- **Màu.** Nền xám sứ, một màu nhấn xanh cổ vịt. 20 màu vùng não chọn sao cho cách xa nhau, dùng chung cho hai nền. Vài màu có tương phản thấp trên nền sáng nên màu luôn phải đi kèm tên hoặc viền.
- **Song ngữ và router tự viết.** Nhu cầu nhỏ nên không thêm thư viện. Thiếu khoá ngôn ngữ thì TypeScript báo lỗi.
- **Route lạ về trang chính**, không thêm mục vào lịch sử trình duyệt.
- **Đổi tab** thì cuộn về đầu và đưa focus vào phần nội dung. Đổi vùng, cảnh hay chế độ trong cùng tab thì không.
- **Chỉ cảnh 3D và 4 tab còn lại tải lazy.** Khung trang chính tải ngay để không bị trống.
- **Dưới 896px** thanh tab chuyển xuống đáy cho vừa ngón cái.
- **Nút sáng/tối chỉ có hai trạng thái.** Chưa bấm thì theo hệ thống, bấm rồi thì nhớ lựa chọn.

## Giai đoạn 3: Nội dung (2026-12-23)

- **Mức đã đọc của từng nguồn** ghi trong `docs/link-check.md`. Nguồn chỉ đọc được phần tóm tắt thì web ghi rõ như vậy.
- **Miller & Cohen (2001)** dẫn về PubMed vì PDF gốc 404. **Button (2013)** dẫn về trang Nature vì trang của đại học Bristol có lớp chống bot.
- **Tài liệu** chia 7 chủ đề, mỗi chủ đề xếp từ cơ bản tới chuyên sâu.
- **Số neuron** ghi "khoảng 86 tỉ" và nói rõ các nghiên cứu cho kết quả từ khoảng 67 tới 86 tỉ.
- **`npm run check:links`** chỉ báo trang còn trả lời, không chứng minh nội dung còn đúng. Không chạy trong CI vì phụ thuộc mạng ngoài.

- **Không dùng OpenStax làm nguồn.** Sách ghi không cho đưa nội dung vào công cụ AI khi chưa xin phép.

## Giai đoạn 4: Trang não 3D (2026-12-23)

- **Vùng che khuất vẽ như kính trong** để thấy vùng sâu mà vẫn biết nó nằm đâu trong não. Riêng thuỳ đảo thì ẩn cả chất trắng vì bị che gần hết.
- **Bấm vào vỏ vận động thì chọn vỏ vận động, không chọn cả thuỳ trán.** Muốn xem cả thuỳ thì bấm link "Thuộc" trong bảng, chọn từ danh sách hoặc tìm kiếm. Khi chọn cả thuỳ, vùng con giữ màu riêng.
- **Chọn vùng thuộc lớp đã bóc** thì lớp đó tạm hiện lại, đóng bảng thì về mức cũ.
- **Bấm ra nền trống không đóng bảng**, để tránh đóng nhầm khi xoay.
- **Thêm thư viện `three-mesh-bvh`** vì dò con trỏ trên khoảng 463.000 tam giác quá chậm nếu không có nó.
- **Chỉ vẽ lại khi có thay đổi** để đỡ tốn pin.

## Giai đoạn 5: Animation neuron (2026-12-23)

- **Mỗi cảnh là hàm thuần của thời gian.** Cùng một thời điểm thì luôn ra cùng một hình, nên đổi tốc độ không làm nhảy cảnh, kéo thanh tiến trình được và test được đúng khoảnh khắc.
- **Vẽ bằng SVG** để nét ở mọi cỡ màn hình, đổi màu theo sáng/tối và có bố cục riêng cho điện thoại.
- **Cảnh tự phát khi mở và dừng ở cuối.** Tốc độ đã chọn được giữ khi đổi cảnh, không lưu qua lần tải lại trang.
- **Nguồn:** BrainFacts, Neuroscience Online (UTHealth) và các bài tổng quan trên PMC. Điện thế trong cảnh kích thích/ức chế là mô hình minh hoạ, có ghi trong mục "Đã đơn giản hoá".
- **Máy chậm:** mỗi khung hình được tính tối đa 0,5 giây, nên cảnh vẫn chạy đúng tốc độ thật khi máy vẽ chậm, mà không nhảy vọt khi quay lại tab.
- **Cảnh dopamine và cảnh mạng neuron** dùng thời điểm xung do mình sắp đặt để minh hoạ, không phải số liệu đo.

## Giai đoạn 6: Quiz (2026-12-23)

- **Lặp lại câu theo số câu đã qua, không theo ngày**, vì người xem thường chơi vài lượt liền. Câu sai quay lại sau 3 câu khác, câu đúng giãn dần 4, 12, 40, 120, 360 câu.
- **Khi còn câu mới, câu sai chiếm tối đa một nửa số câu**, để người sai nhiều không bị kẹt ở vài câu.
- **Tiến độ lưu ở `localStorage`, lượt đang chơi ở `sessionStorage`**, nên mở trang vùng rồi bấm back vẫn về đúng câu.
- **Trong chế độ nhìn não, mọi vùng cùng màu trung tính** cho tới khi trả lời, để màu không làm lộ đáp án.
- **Đáp án nhiễu không bao giờ là vùng cha hay vùng con của đáp án đúng.**

## Giai đoạn 7: Tab Sự thật và Tài liệu (2026-12-23)

- **Giải thích ở tab Sự thật đóng sẵn** để quét nhanh 16 mục, bấm vào mới mở.
- **Bộ lọc tài liệu dùng ô chọn gốc của trình duyệt** cho gọn và dễ dùng trên điện thoại. Bộ lọc không lưu vào địa chỉ trang.
- **Ngôn ngữ của nguồn chỉ hiện khi khác ngôn ngữ giao diện.**
- **Link ra ngoài mở tab mới**, có icon và lời báo cho trình đọc màn hình.

## Quiz chế độ "Tìm vùng" (2026-12-23)

- **Bấm để đánh dấu rồi mới xác nhận**, vì ngón tay che vùng nhỏ và chạm nhầm khi xoay không nên làm mất câu.
- **Thuỳ đảo và vỏ não hồi đai được giữ lại ở nấc "Chất trắng"** trong riêng chế độ này. Nếu không, bóc vỏ não là mất cả hai và không bấm được.
- **Hỏi cả thuỳ mà bấm vùng con thì đúng.** Hỏi vùng con mà bấm phần khác của thuỳ thì sai, có giải thích.
- **Có cách trả lời không cần não 3D:** chọn theo mô tả vị trí, dùng được bằng bàn phím và trình đọc màn hình.

## Quiz chế độ "Vùng bị che" (2026-12-23)

- **5 hình cố định** (các thuỳ, vùng nhỏ của vỏ não, vùng sâu, vỏ não khuất, thân não). Mỗi vùng được hỏi ở một hình để luôn nhìn thấy rõ.
- **Thuỳ và phần của thuỳ không bao giờ ở cùng một hình**, tránh nhập nhằng. Vùng không có nhãn thì tô xám hoặc trong suốt.
- **Người chơi tự chấm "nhớ" hoặc "chưa nhớ"** như flashcard, nên kết quả ghi "nhớ được" thay cho "đúng".

## E2E trên GitHub Actions (2026-12-23)

- **Chia E2E ra 4 máy, mỗi máy một luồng.** Vẽ não 3D bằng CPU chiếm hết một máy, chạy hai trang cùng lúc chỉ làm chậm cả hai. Bản đăng lên web chính là bản đã test.
- **Chỉ dùng GPU giả lập cho phần 3D** (`--disable-gpu-rasterization`). Trước đó cả chữ và SVG cũng vẽ bằng nó, làm trang đứng tới 5 giây.
- **`expect` chờ tối đa 15 giây**, vì khi rời trang 3D phải đợi các khung hình đang vẽ dở. Đo được 3 giây với 4 nhân, gần 7 giây với 2 nhân; card đồ hoạ thật chỉ mất vài mili giây.
- **E2E điện thoại vẽ ở tỉ lệ điểm ảnh 1**, ảnh để xem bằng mắt vẫn là 2.
- **Camera trôi và bay tính theo thời gian**, không theo số khung hình, để máy yếu không bị trôi lâu.

## Sửa tab Neuron sau soát thiết kế vòng 1 (2026-12-23)

- **Hình, điều khiển và lời giải thích phải nằm gọn trong một màn hình**, có E2E đo ở 5 cỡ từ 390×664 tới 1440×900. Màn thấp hơn vẫn phải cuộn, vì thu nhỏ hình nữa thì chữ khó đọc.
- **Chỉ có hai bản vẽ mỗi cảnh** (rộng và gọn), không thêm bản thứ ba cho màn thấp.
- **Ion ở cảnh điện thế hoạt động:** Na⁺ luôn nhiều ở ngoài, K⁺ luôn nhiều ở trong, có unit test. Có ghi rằng thực tế tỉ lệ ion đi qua nhỏ hơn hình vẽ nhiều.
- **Cam là kích thích, xanh dương là ức chế** ở mọi cảnh, luôn kèm dấu +/−.

## Sửa não 3D, quiz và tab đọc sau soát thiết kế vòng 1 (2026-12-23)

- **Chọn vùng thì khung hình lấy trọn cả não, lệch về vùng đó**, để luôn biết vùng nằm ở đâu. Vùng nhỏ ở sâu trông nhỏ hơn trước nhưng vẫn rõ, ai muốn xem gần thì phóng to.
- **Nhãn khi trỏ vào vùng con ghi thêm vùng cha** ("Thuộc Thuỳ trán"). Trỏ vào thuỳ thì cả thuỳ sáng lên.
- **"Tìm vùng" trả lời sai thì hiện cả vùng đã chọn (✕) và đáp án (✓)**, không chỉ dựa vào màu.
- **Mô hình 3D tải lỗi thì vẫn đọc được từng vùng** qua tìm kiếm và danh sách.
- **Tab Tài liệu mở đầu bằng bài nhập môn về não**; bài quan điểm về AI chuyển sang nhóm tính dẻo.

## Sửa sau soát thiết kế vòng 2 (2026-12-23)

- **Mọi nhãn có đường chỉ trong cảnh neuron được test tự động**: đầu đường chỉ phải nằm trên đúng thứ mà nhãn gọi tên, ở 91 thời điểm mỗi cảnh. Trước đó nhãn "Thụ thể AMPA" ở bản vẽ gọn chỉ nhầm sang NMDA.
- **Lời giải thích đủ chậm để đọc**: tối đa 4 âm tiết/giây (Việt) và 3 từ/giây (Anh) ở tốc độ 1×. Mỗi cảnh không dài quá 45 giây nên có chỗ rút chữ.
- **Điện thoại xoay ngang có bố cục riêng** (cao tới 500px, rộng từ 35rem): tab nằm trên header, hình bên trái, chữ bên phải.
- **Chọn phần của thân não thì tiểu não cũng trong như kính**, để vùng được chọn nổi lên.
- **Lớp "Chất trắng" chỉ hiện chất trắng**, vùng sâu chờ tới lớp của nó.
- **Không dựng lại mô hình** chỉ vì vài đốm nhỏ ở mặt dưới não và mép chất trắng hơi góc cạnh. Gộp vào lần dựng sau.
- **28 đáp án quiz sai quá lộ được thay**, danh sách ở `docs/content-review.md`.

## Sửa sau soát thiết kế vòng 3 (2026-12-23)

- **Hình động chính của mỗi bước neuron bắt đầu khoảng 1,5–2,5 giây sau khi chữ hiện**, để đọc xong mới xem.
- **Mốc 20 ms và 100 ms ở cảnh STDP** lấy theo Feldman 2012, bài mới đọc được một phần. Lần này trang gốc từ chối truy cập tự động nên chưa đối chiếu lại được.
- **Quiz "Tìm vùng" báo khi bấm vào chất trắng**; mọi vùng bấm được ở lớp này sẫm hơn cùng một mức nên không lộ đáp án.
- **Tìm kiếm cả theo chức năng và vị trí**, khớp tên xếp trước, có dòng cho biết vì sao khớp. Có một danh sách từ đồng nghĩa ngắn.
- **Để nguyên màn hình rất rộng (2560px)**: cột chữ hẹp ở giữa dễ đọc hơn dòng chữ kéo dài.

# Bản 2

## Chốt danh sách bài học (2026-12-23)

Một agent riêng đối chiếu với Core Concepts và sách Brain Facts của SfN, cùng Neuroscience Online của UTHealth. Bản đầy đủ ở `docs/lessons-plan.md`.

- **4 chương, 25 cảnh**: giữ 9 cảnh cũ và id của chúng, làm mới 16 cảnh. Giữ khung 4 chương vì khớp với các giáo trình.
- **Thêm "Phản xạ"**: mạch đơn giản nhất, nối "hai neuron" với "cả bộ não", và giới thiệu tuỷ sống.
- **Mạng neuron lên trước LTP/LTD; các chất dẫn truyền ngay sau kích thích/ức chế**: để cảnh sau chỉ dùng khái niệm đã gặp.
- **Chạm và đau lên trước nhìn và nghe**: nối tiếp cảnh phản xạ, và việc bắt chéo trái/phải ở xúc giác dễ hiểu hơn.
- **"Cảm xúc và nỗi sợ" thu hẹp thành "Khi ta sợ"**, vì một cảnh không gánh nổi mọi cảm xúc.
- **LTP/LTD và Hebb/STDP gắn nhãn "Đi sâu hơn"**, vì khó hơn hẳn phần còn lại.
- **Giữ cảnh "Khi não gặp trục trặc"** (chủ dự án chốt): kể ba kiểu hỏng khác nhau của não, không liệt kê triệu chứng.
  Không thêm câu "Đột quỵ là tình huống khẩn cấp", vì cảnh này để hiểu về não, không phải để hướng dẫn y tế.
- **Cảnh trên não 3D tính hình thẳng từ thời điểm**, không dùng phần chuyển dần của trang Não 3D, để kéo thanh thời gian không bị lệch.
  Ánh sáng có tham số bên trái/phải và "đốm" nhỏ trong vùng, làm bằng shader, không dựng lại mô hình.

## Nền tối mặc định và tab "Bài học" (2026-12-23)

- **Lần đầu mở web luôn là nền tối**, không theo hệ thống, vì hình ảnh bản 2 được thiết kế cho nền xanh đậm. Ai đã chọn nền sáng thì giữ nguyên.
- **Token cho phong cách phát sáng**: `--stage-depth` (nền sân khấu), `--glow-primary`, `--glow-secondary`, `--glass-body`, `--glass-rim`.
  Màu kính là màu đặc, độ trong do chất liệu 3D quyết định, vì Three.js không đọc được màu trong suốt từ CSS. Tín hiệu ấm dùng lại `--scene-signal`.
- **Tương phản chữ được test tự động** theo WCAG AA ở cả hai nền.
- **Địa chỉ mới `#/lessons/<id>`**, link cũ `#/neuron/<id>` vẫn mở đúng cảnh. Thanh địa chỉ giữ nguyên link cũ, không tự đổi.
- **E2E đo não bằng "màu rực" chạy ở nền sáng**, vì nền xanh đậm cũng bị tính là màu rực. Ngưỡng đo giữ nguyên.
- **`App.test.tsx` nạp sẵn trang Bài học trước khi test**: khi máy bận, riêng việc biên dịch trang mất hơn 2 giây, quá mức chờ 1 giây.

## Dựng lại hình khối não (2026-12-23)

- **Mô hình chỉ còn hai nguồn** (MSC01 và atlas Allen). Nếp tiểu não lấy từ bản quét ds002179 bị nhiễu nên trông như cục đá.
- **Nếp tiểu não vẽ theo quy tắc.** Dáng ngoài và vị trí vẫn đo từ MRI của MSC01. Hướng và kiểu xếp nếp theo giải phẫu chung; số lượng, độ rộng,
  độ sâu và vị trí từng nếp không phải số đo. Cách xếp chưa đối chiếu với nguồn đã mở đọc, nên không đặt tên cho từng khe trên web.
- **Ranh giới vùng**: làm mượt cả nhãn lẫn đường biên, hai vùng dùng chung điểm biên nên không hở. Điểm bị gập trên 45° giảm từ 8,4% xuống 0,33%.
- **Chất trắng** lấp đặc, làm mờ 1,6 mm rồi dựng lại để gờ tròn mềm.
- **Đốm ở mặt dưới não** do các mặt gần trùng nhau và do nhãn lan nhầm: chừa khe 1,6 mm quanh não giữa và vùng dưới đồi, cắt phần não thất ba
  chọc ra ngoài, chuyển dải nhãn thuỳ đảo lạc ở đường giữa sang vỏ não trước trán.
- Dung lượng 3,48 lên 3,61 MB, tam giác 463.341 lên 487.746 (giới hạn của test là 500.000).

## Cảnh mẫu 3D "Cấu tạo neuron" (2026-12-23)

- **Sân khấu 3D dùng chung** ở `src/features/lessons/stage3d/`: ánh sáng, chất liệu kính phát sáng, sinh neuron theo seed cố định, camera theo bước,
  nhãn HTML có đường chỉ. Cảnh vẫn là hàm thuần của thời gian; khi dừng thì không vẽ lại.
- **Camera tự bay theo bước**, người xem đã tự xoay thì camera đứng yên cho tới khi bấm "Về góc nhìn của cảnh".
- **Lăn chuột vẫn cuộn trang**, chỉ thu phóng khi người xem đã tự chỉnh góc hoặc giữ Ctrl. Trên điện thoại vuốt dọc vẫn cuộn trang.
- **Đồng hồ bắt đầu khi hình đầu tiên hiện ra**, để không mất đoạn mở đầu lúc đang tải.
- **Không có WebGL thì dùng bản SVG cũ.** Cảnh SVG khác không phải tải Three.js.
- **Quầng sáng làm bằng fresnel và sprite cộng màu**, không dùng bloom toàn màn hình và không thêm thư viện, để điện thoại chạy được.
- Đo bằng SwiftShader (không có GPU): khoảng 13 lệnh vẽ mỗi khung, 212 nghìn tam giác ở bản đầy đủ và 108 nghìn ở bản nhẹ. Chưa đo trên thiết bị thật.
- **Chủ dự án đã duyệt phong cách này**; các cảnh sau làm theo, lấy `stage3d/` làm nền.

## Khung chia chương của tab "Bài học" (2026-12-23)

- **`#/lessons` là trang tổng quan**: một sợi trục chạy từ neuron đầu tiên xuống hết trang, mỗi nút là một cảnh. Không dùng lưới thẻ vì các bài có thứ tự.
- **Chương khai báo ở `src/data/lessons/chapters.ts`.** Thêm cảnh mới gồm ba bước: viết dữ liệu, thêm vào chương, đăng ký hình vẽ. Có test bắt cảnh sót, trùng, sai thứ tự.
- **Chương chưa có cảnh thì tự ẩn**, không ghi "sắp có". Số chương tính theo các chương đang hiện.
- **Màn rộng có cột danh sách, chỉ mở chương hiện tại.** Màn khác dùng một thanh chọn gọn. Nút trước/sau đi qua cả ranh giới chương.
- **Ở trang cảnh, tên cảnh là tiêu đề cấp 1, tên bước là cấp 2.** Quay về tổng quan thì focus vào cảnh vừa xem.
- **Chỗ chừa cho lộ trình cá nhân**: nút bắt đầu thành "Học tiếp", nút tròn trên sợi thành dấu đã xem, dòng "Chương N" thêm tiến độ, cuối danh sách đặt quiz.

## Cảnh "Điện thế hoạt động" 3D (2026-12-23)

- **Sợi trục cắt mở nửa trước, mỗi kênh có 3 thuỳ**, để thấy lỗ kênh và ion đi qua. Phần cắt bỏ được ghi trong mục "đã đơn giản hoá".
- **Đồ thị là bảng kính HTML/SVG đặt trên hình 3D**, cập nhật trong cùng một khung vẽ nên luôn khớp với ion và kênh.
- **Mặt kính của bảng nằm ở lớp vẽ riêng**, vì chung lớp với đồ thị thì viền bo góc bị vẽ hơi khác nhau mỗi lần.
- **Ion mờ dần trước khi tới gần bảng hoặc tên**, không bị cắt ngang.
- Thời điểm, cổng và điện thế vẫn lấy từ `actionPotentialModel.ts`, chung với bản SVG dự phòng.
- Đo được 12 lệnh vẽ mỗi khung; 157.579 tam giác, bản nhẹ 52.503. Chưa đo trên card đồ hoạ thật.

## Não 3D bản 2: chất liệu mới và "Não phát sáng" (2026-12-23)

- **"Não phát sáng" bật sẵn khi mở lần đầu** (chủ dự án chốt), có nút tắt để về não màu, có ghi nhớ. Quiz vẫn dùng não màu, vì ở đó phải phân biệt vùng.
  Luôn ghi rõ đường tín hiệu là minh hoạ, không phải bó sợi thần kinh đo được.
- **Mô não ẩm**: vệt bóng, viền sáng lạnh, màu loang nhẹ. Khi chọn vùng, phần còn lại thành thuỷ tinh phát sáng. Không dùng bloom, không thêm thư viện.
- **Độ dốc của hạt bề mặt tính bằng công thức, không dùng `dFdx/dFdy`**, vì cách đó tạo lưới 2×2 điểm ảnh trong vệt bóng. Có E2E canh.
- **Ba mức chất lượng**: đoán theo máy, tự hạ khi dưới 45 khung/giây, không tự tăng lại trong lần mở đó, không lưu mức tự hạ.
  Máy không có card đồ hoạ bắt đầu ngay ở mức nhẹ nhất và không khử răng cưa, vì khử răng cưa ngốn hơn nửa thời gian vẽ.
- **Chuyển động theo thời gian thật**; chuyến bay camera mới nối tiếp vận tốc của chuyến cũ.
- **E2E đo màu hoặc so hai ảnh thì tắt chế độ phát sáng trước**, vì chỉ não màu mới đứng yên. Ngưỡng đo giữ nguyên.
- Đo được khoảng 44 lệnh vẽ và 800 nghìn tam giác mỗi khung (tính cả các lượt vẽ lặp). Chưa đo trên card đồ hoạ thật và điện thoại thật.

## Cảnh "Truyền tin qua synapse" 3D (2026-12-23)

- **Hai tế bào được cắt đôi khi camera vào gần**, để thấy túi synapse, kênh và thụ thể ở hai bên khe. Tín hiệu luôn chạy từ trái sang phải.
- **Túi hoà màng là một cung tròn mở dần vào màng**, tính thẳng từ thời điểm. Thời điểm dùng chung `synapseModel.ts` với bản SVG dự phòng.
- **Ion là hạt thuỷ tinh có ký hiệu**, cùng kiểu với cảnh "Điện thế hoạt động". Hạt chờ thưa ra để không che nhau và không che ký hiệu.
- Phần dùng lại được cho LTP/LTD và STDP: `Beads.tsx`, `glassShapes.ts`, `membraneCut.ts` trong `stage3d/`.
- Đo được 24–25 lệnh vẽ; 177 nghìn tam giác, bản nhẹ 90 nghìn; dựng hình khoảng 0,3 giây lúc máy bận. Chưa đo trên card đồ hoạ thật.

## Cảnh "Mạng neuron" 3D (2026-12-23)

- **Hai loại neuron khác nhau ở hình thân, đầu sợi và dấu ±**, không chỉ ở màu. Neuron có nhãn sáng hơn hẳn phần còn lại.
- **Bảng xung xếp hàng theo thứ tự sóng chạm tới**, nên sóng lan hiện thành một đường chéo. Hàng của neuron đang có nhãn được tô nền.
- **Trên điện thoại bảng xung là cửa sổ 18 giây trượt theo thời gian**; máy tính hiện cả cảnh.
- **Mỗi kết nối vẽ một sợi riêng** để dễ theo dõi; mục "đã đơn giản hoá" ghi rõ sợi trục thật chia nhánh.
- Đo được 9 lệnh vẽ; 196 nghìn tam giác, bản nhẹ 107 nghìn. Chưa đo trên card đồ hoạ thật.

## Cảnh "Myelin và dẫn truyền nhảy cóc" 3D (2026-12-23)

- **Tín hiệu chạy trong lòng sợi, yếu dần dưới myelin rồi bừng sáng lại ở eo Ranvier**, để không ai hiểu là nó "nhảy qua không khí".
  Lớp myelin chỉ bắt 10% ánh sáng, vì nhiều lớp chồng nhau sẽ cộng thành trắng.
- **Cuộc đua nhìn ngang, camera gần như đứng yên**, tên hai sợi hiện ngay sau khi xuất phát.
- **Kênh Na⁺ của sợi có myelin chỉ vẽ ở eo.** Ở eo, cứ hai kênh mới vẽ một ion để không che mất eo.
- **Tế bào ít nhánh chỉ quấn một đoạn myelin của sợi này**, vì các đoạn kề nhau là của những tế bào khác nhau. Có ghi ở "đã đơn giản hoá".
- Đo được khoảng 19 lệnh vẽ; 205 nghìn tam giác, bản nhẹ 109 nghìn. Chưa đo trên card đồ hoạ thật.

## Cảnh "Kích thích và ức chế" 3D (2026-12-23)

- **Đồ thị phóng to phần dưới −50 mV** (62% chiều cao, có dấu `//` ở chỗ đổi thang), vì vẽ đều tỉ lệ thì tác động của một tín hiệu gần như
  không thấy. Có ghi ở "đã đơn giản hoá".
- **Kích thích là đầu tròn mang dấu +, ức chế là đầu dẹt mang dấu −.** Trên đồ thị, hai loại dấu nằm ở hai hàng riêng.
- **Độ sáng thân tế bào tính từ chính điện thế của đồ thị**, nên hình và số luôn khớp. Đoạn tụt dưới mức nghỉ sau xung không tô xanh trên
  neuron, vì đó không phải ức chế.
- **Trên điện thoại cả cảnh xoay 90°** cho sợi trục chỉ xuống; đồ thị chiếm 38% bên phải (máy tính 33%).
- Đo được 19 lệnh vẽ; 205 nghìn tam giác, bản nhẹ 108 nghìn. Chưa đo trên card đồ hoạ thật.

## Cảnh "Dopamine và sai số dự đoán" 3D (2026-12-23)

- **Mỗi vạch của hàng được tô nền là một xung chạy thật trên neuron 3D.** Bước cuối, neuron diễn lại ba kết quả.
- **Bảng gọi tên phản ứng bằng ký hiệu và chữ** (↑ tăng vọt, = không đổi, ↓ lặng đi), không chỉ bằng màu. Chữ chỉ hiện sau lúc nước quả đáng lẽ tới.
- **Bóng đèn và giọt nước là ký hiệu đặt cạnh neuron**, không chạm vào neuron. Có ghi ở "đã đơn giản hoá".
- **Nhiều xung cùng lúc được gộp thành một dải 256 điểm dọc sợi trục**, nên chi phí vẽ không tăng theo số xung.
- **Khi dựng neuron chỉ xét những phần đủ gần để hoà vào nhau**, nhanh hơn 20–25%. Hình của các cảnh khác lệch tối đa 0,00006 đơn vị.
- Đo được 22 lệnh vẽ; 196 nghìn tam giác, bản nhẹ 93 nghìn. Chưa đo trên card đồ hoạ thật.

## Nút "Não phát sáng" nằm bên trái (2026-12-24)

- **Ở mọi cỡ màn hình, nút nằm ngay dưới ô tìm kiếm, thẳng mép trái với ô đó**, theo yêu cầu của chủ dự án.
- **Nút ẩn khi danh sách vùng hay kết quả tìm kiếm đang mở**, vì quầng sáng của nút lem ra ngoài mép danh sách.
- **Trên màn rộng, khi mở bảng thông tin, não nằm giữa cột tìm kiếm và bảng** để nút không đè lên não.

## Tab "Lịch sử" (2026-12-24)

- **Mỗi thời kỳ là một neuron, mỗi mốc là một nút trên sợi trục.** Tín hiệu màu cam đuổi theo chỗ đang đọc, nên người xem luôn biết mình ở đâu.
- **Mặc định gọn:** mỗi mốc chỉ có năm, tên, nhãn, ảnh và vài câu. "Đúng sai ở đâu, và ngày nay", nguồn và link nằm trong phần mở ra.
- **Mở một mốc thì địa chỉ đổi để chia sẻ được**, nhưng không thêm bước Back. Link thẳng tới mốc đang bị lọc ẩn thì bộ lọc tự xoá.
- **Thanh điều hướng đã tính cho 7 tab:** điện thoại hiện 4 tab và nút "Thêm"; từ 896px một hàng nhãn ngắn, từ 1152px nhãn đầy đủ.
- **Đúng/sai luôn có biểu tượng và chữ**, không chỉ màu.
- Hai ảnh còn chút ngờ về giấy phép (Sperry, fMRI của Haxby) đã được cân nhắc và giữ lại; lý do ở `docs/content-review.md`.

## Cảnh "Synapse mạnh lên, yếu đi" và "Ai phát xung trước?" 3D (2026-12-24)

- **Đồ thị nằm trên bảng kính cạnh hình 3D**, cùng một mốc thời gian với hình, nên chấm trên đồ thị và synapse luôn đổi cùng lúc.
- **Synapse to ra hay nhỏ lại so với đường nét đứt "Cỡ lúc đầu"**, kèm chữ ↑ Mạnh lên / ↓ Yếu đi, nên không phải nhớ hình cũ hay dựa vào màu.
- **Neuron A và B mang chữ cái ngay trên thân tế bào**; trên điện thoại cả cảnh xoay dọc để chừa chỗ cho đồ thị.
- LTP/LTD: 21 lệnh vẽ, 153 nghìn tam giác (điện thoại 81 nghìn). Hebb/STDP: 30 lệnh vẽ, 208 nghìn (điện thoại 93 nghìn). Chưa đo trên card đồ hoạ thật.
- **Test "vừa màn hình" tách mỗi cảnh một test**, vì một test đi hết mọi cảnh sẽ quá giờ khi thêm cảnh. Phép kiểm giữ nguyên.
- **Mọi cảnh cũ đều đã thành 3D**, nên test "không tải Three.js khi chưa cần" dùng trang tổng quan Bài học thay cho một cảnh phẳng.

## Lộ trình cá nhân (2026-12-24)

- **Vệt sáng trên sợi trục dừng đúng ở cảnh cuối của chuỗi đã xem liền nhau.** Cảnh đã xem có dấu tích, chương ghi "Đã xem 2/3".
- **Câu hỏi "Bắt đầu từ đâu?" chỉ là một dòng, bỏ qua được**, và không chọn sẵn đáp án. Không khoá cảnh nào.
- **"Nên xem lại" gợi ý vùng não mà người xem từng nhầm trong quiz**, tối đa 3 vùng. Chỉ kèm bài học khi chữ của bài đó thật sự nhắc tới vùng ấy.
- Lưu ở `localStorage`, có số phiên bản và nút xoá.

## Tab "Thí nghiệm" (2026-12-24)

- **Đứng thứ ba, ngay sau Bài học.** `#/lab` mở luôn thí nghiệm đầu tiên thay cho một trang danh sách, để người xem bấm thử được ngay.
- **Ba thí nghiệm đầu: Kích thích một neuron, Bỏ myelin, Dạy hai neuron.** Mỗi cái có mẫu sẵn, thử thách, nút Đặt lại, câu giải thích đổi theo kết quả, và link tới bài học.
- **Kết quả tính bằng mô hình đơn giản, tách khỏi phần vẽ**, nên kiểm tra được bằng unit test. Số nào chọn để minh hoạ thì nói rõ trong "Đã đơn giản hoá".
- **Lúc mới mở, câu giải thích là "đang chờ"** chứ không kết luận: tín hiệu chưa chạy tới nơi thì chưa có gì để kết luận.
- "Khi bạn..." làm sau, vì cần khung não 3D của chương 3 và 4.

## Khung bài học trên não 3D và cảnh "Bản đồ bộ não" (2026-12-24)

- **Chương 3 và 4 dùng chung một khung** (`src/features/lessons/brain3d/`): mỗi cảnh chỉ là một bản kể gồm vùng sáng, đường nối, camera và nhãn; hình ở mọi thời điểm là hàm thuần của thời gian.
- **Mô hình não riêng cho bài học, nhẹ hơn bản ở trang Não 3D**, và một bản nhẹ nữa cho điện thoại. Trang Não 3D và Quiz đã so từng điểm ảnh, không đổi.
- **Vùng tổn thương thì tối đi và có sọc chéo**, không chỉ đổi màu. Vùng nào vừa sáng vừa tối thì tối thắng.
- **Cảnh về bệnh có một câu nhắc đứng suốt cảnh**, vì người xem có thể mở thẳng vào giữa cảnh.
- Hai câu "cả não vẫn luôn hoạt động" và "đường nối là minh hoạ" có ở mọi cảnh trên não.

## Cảnh "Phản xạ" và "Neuron có nhiều hình dạng" (2026-12-24)

- **Tay, cơ và tuỷ sống nặn bằng trường khoảng cách** nên các phần liền nhau không có đường nối; khuỷu tay gập ngay trong shader để da, cơ, dây thần kinh cùng gập.
- **Não ở cảnh phản xạ chỉ là biểu tượng nhỏ và ghi rõ như vậy.** Không nêu số mili giây vì nguồn đã đọc không có.
- **Các loại neuron nằm chung một khung**, camera đi từ loại này sang loại khác rồi lùi ra cho thấy cảm giác, trung gian và vận động nối thành chuỗi.
- Số tam giác giới hạn theo khung nhìn: khoảng 220 nghìn trên máy tính, 110 nghìn trên điện thoại. Chưa đo trên card đồ hoạ thật.

## Câu hỏi cuối chương (2026-12-24)

- **Mỗi chương 5 câu, chỉ hỏi điều các cảnh đã nói.** Câu sai có link mở đúng bước cần xem lại.
- **Lối vào là nút hình thoi "?" ở cuối sợi trục của chương** và một lời mời ở cảnh cuối. Bỏ qua được, không khoá gì.
- Kết quả lưu cùng lộ trình cá nhân. Dữ liệu người xem đã lưu từ bản trước vẫn đọc được.

## Cảnh "Tế bào thần kinh đệm" (2026-12-24)

- **Ba loại tế bào đệm đứng quanh một neuron trong cùng một khung**: ít nhánh bọc myelin cho ba sợi trục, hình sao nối mạch máu với neuron và ôm synapse, vi bào đệm dọn mảnh vụn.
- **Mỗi thứ di chuyển có hình riêng** (cầu: dinh dưỡng, khối tám mặt: K⁺, cầu hồng: chất dẫn truyền), nên không chỉ phân biệt bằng màu.
- Ở bước cuối, K⁺ và chất dẫn truyền chỉ hiện sau khi tín hiệu đã đi qua, để đúng thứ tự nguyên nhân và kết quả.

## Chương 4 và "Các chất dẫn truyền" trên não 3D (2026-12-24)

- **Bảy cảnh dùng chung khung não 3D**, mỗi cảnh thêm nhiều nhất một khung phụ nhỏ (tim và phổi, sóng não, mối nối giữa hai neuron) để nối điều xảy ra trong não với thứ người xem quen thuộc.
- **"Khi não gặp trục trặc":** vùng bị ảnh hưởng tối đi và có sọc chéo, không dùng màu đỏ báo động. Dòng "Chỉ để hiểu biết, không phải lời khuyên y tế" hiện suốt cảnh. Không liệt kê triệu chứng; chỉ nói nghi đột quỵ là trường hợp cấp cứu, theo nguồn NHLBI.
- **Bước về Parkinson nhìn từ dưới lên**, vì nhìn ngang thì hạch nền và hồi hải mã che mất chất đen. Vị trí chất đen là gần đúng và cảnh có ghi rõ.
- **Một vùng não chỉ được gắn bài học khi chữ của bài thật sự nhắc tới vùng đó.**

## Vỏ não mịn hơn trên điện thoại (2026-12-24)

- **Mô hình bài học cho điện thoại nay có vỏ não chi tiết bằng bản máy tính** (433 KB). Bản trước quá ít tam giác nên nhìn như giấy gấp.
- **Vùng đang sáng không còn bị vẽ chồng hai lần**, nên tuy mịn hơn mà mỗi khung hình vẫn dưới 150 nghìn tam giác trên điện thoại. Trần cũ là 110 nghìn; nâng lên vì hình đẹp quan trọng hơn. Chưa đo trên điện thoại thật.

## Thí nghiệm "Khi bạn..." (2026-12-24)

- **Năm tình huống (sợ, đọc, ngủ, nhớ lại, chơi đàn), mỗi cái bốn bước trên não 3D.** Đứng cuối danh sách, nên `#/lab` vẫn mở "Kích thích neuron".
- **So hai tình huống, hoặc theo một vùng qua cả năm**, để thấy cùng một vùng góp phần vào nhiều việc. Cố ý dùng vùng lớn và viết "chỉ nhắc tới khi...", tránh kiểu "vùng X = chức năng Y".
- **Đổi lựa chọn thì ánh sáng và camera chuyển dần** trên cùng một não, không chạy lại từ đầu. Nếu đang tạm dừng thì hình tự chạy tiếp, để hình luôn khớp với chữ.
- **Trên điện thoại, chữ nằm ngay dưới hình, phần chỉnh nằm sau**, vì thí nghiệm này là một câu chuyện để đọc.
- Bấm thẳng vào một vùng trên hình để xem vùng đó có mặt ở đâu thì chưa làm; hiện chọn trong danh sách "Xem".

## Thí nghiệm "Tự nối mạng neuron" (2026-12-25)

- **Vì sao chọn:** bốn thí nghiệm trước chỉ chỉnh thông số của thứ có sẵn. Ở đây người xem tự dựng một mạng, chưa nơi nào trên trang có, và gắn với cảnh "Mạng neuron" và "Kích thích và ức chế".
- **Sáu neuron, tối đa 10 kết nối.** Đủ để tạo chuỗi, chỗ tách, chỗ gặp, vòng lặp và chỗ bị chặn, mà mỗi neuron vẫn đủ to để bấm bằng ngón tay. Neuron 1 là nơi bắt đầu, neuron 6 là đích.
- **Nối bằng cách chạm neuron gửi rồi chạm neuron nhận, hoặc kéo từ neuron này sang neuron kia; làm lại thì gỡ.** Mỗi neuron là một nút HTML thật đặt trên hình, nên bàn phím và trình đọc màn hình dùng được như nhau, có 3D hay không.
- **Còn chỉnh được:** neuron nào là ức chế, và cần một hay hai tín hiệu để phát xung.
- **Mô hình:** mỗi neuron cộng các tín hiệu tới gần nhau rồi quên dần; ức chế trừ mạnh hơn; phát xung xong thì nghỉ. Mọi kết nối mất thời gian như nhau, để kết quả chỉ tuỳ cách nối. Neuron chờ một chút rồi mới phát xung, nên tín hiệu tới cùng lúc luôn được cộng đủ.
- **Mạng im thì neuron 1 tự được kích thích lại**, vì thế nối xong là thấy kết quả. Khi tín hiệu đang chạy vòng thì không kích thích thêm, để thấy vòng tự giữ hoạt động.
- **Hình dùng lại neuron và chất liệu của cảnh "Mạng neuron"**, dựng sẵn mọi neuron ở cả hai loại và mọi đường nối, rồi chỉ vẽ phần đang dùng. Nhờ đó nối, gỡ hay đổi loại là chuyển dần, không khựng.
- Không có đồ thị: mạng cần trọn khung hình để bấm, nhất là trên điện thoại.
- **Kết nối là nhân vật chính:** sợi nối dày và sáng gấp đôi sợi nhánh, sợi nhánh ngắn lại và mờ dần về ngọn, cả sáu neuron nằm trọn trong khung. Chọn một neuron thì neuron đó sáng lên, các neuron khác lùi lại.
- **Ánh sáng trên thân chảy liền sang sợi nhánh và sợi nối**, không còn ranh ở cổ. Bài "Mạng neuron" không dùng phần này, nên hình bài đó giữ nguyên từng điểm ảnh.
- **Chỉ gọi là vòng tự duy trì khi tín hiệu đã quay lại cùng một neuron hai lần**, vì có mạng chỉ quay một vòng rồi bị chính neuron ức chế trong vòng dập tắt. Thử thách "dập tắt vòng" chỉ tính khi người xem có đổi neuron ức chế sau đó.
- **Bấm "Gửi tín hiệu" liên tục thì lần kích thích sau chờ tín hiệu trước đi hết** (1,8 giây), để không đốm sáng nào biến mất giữa đường.
- Nút sao chép link ở đây chỉ có biểu tượng, vì hàng nút đã có thêm "Gửi tín hiệu".

## Chương 3 "Cảm nhận và cử động" trên não 3D (2026-12-25)

- **Chạm và đau đi hai đường khác nhau:** đường chạm bắt chéo ở hành não, đường đau bắt chéo ngay trong tuỷ sống. Không vẽ "trung tâm đau": nhiều vùng cùng sáng, và có một bước nói thẳng điều này.
- **"Nhìn": nét liền là nửa phải khung cảnh, nét chấm là nửa trái**, dù tín hiệu đến từ mắt nào. Hai kiểu nét không chỉ mắt trái hay mắt phải: mỗi mắt đều gửi tín hiệu về cả hai nửa não.
- **"Nghe": ba bước giữa nhìn thẳng từ phía sau** để hai nửa não hiện ngang nhau, vì tiếng từ một tai tới cả hai bên. Ở các bước này, vỏ thính giác và hai đầu luồng là quầng sáng, còn thuỳ thái dương chỉ ửng nhẹ: nhìn từ sau, thuỳ này bị che gần hết nên tô đậm chỉ thấy vài mảnh vụn.
- **"Cử động tay": hạch nền "hỗ trợ" và "kìm lại"**, có dấu + và −, không vẽ như nơi ra lệnh.
- **"Tiểu não": chỉ sửa cho lần sau, không ra lệnh.** Lỗi chỉ được báo sau khi bóng rơi, và yếu dần qua từng lượt ném. Cảnh ghi rõ đây là một trong nhiều giả thuyết.
- **Không để kết quả hiện ra trước nguyên nhân:** vùng nhận chỉ sáng khi tín hiệu đã tới. Những chỗ dễ sai nhất có test riêng (`causes.test.ts`).
- **Hình phụ vẽ nét đứt bằng từng chấm hoặc từng đoạn riêng, không dùng `strokeDasharray`**, vì trình duyệt không vẽ nét đứt giống nhau mỗi lần.

## Não 3D và Quiz mượt hơn trên điện thoại và máy yếu (2026-12-25)

- **Vì sao:** đo trên card đồ hoạ thật (Intel UHD), trang Não 3D chỉ đạt 25–38 khung hình/giây ở mọi mức chất lượng. Thứ làm chậm là số tam giác (khoảng 800 nghìn mỗi khung), không phải số điểm ảnh, nên hạ độ phân giải không giúp được.
- **Thêm bản `brain-medium.glb`** (181 nghìn tam giác, 1,17 MB) cho mức "balanced" và "light". Mức "full" giữ nguyên mô hình và hình. Test giữ trần 290 nghìn tam giác mỗi khung ở mọi cách xem, chưa kể vài nghìn của tín hiệu.
- **Vỏ não giữ phần tam giác lớn nhất**, vì nếp nhăn là thứ người xem nhìn. Hướng bề mặt lưu mịn hơn bản bài học để ánh bóng không bị vằn khi lại gần.
- **Vẫn vẽ hai lượt (độ sâu rồi màu) cho phần trong suốt.** Bỏ lượt độ sâu thì các nếp phía sau chồng lên nhau và hình sẽ khác.
- **Máy yếu chỉ tải bản nhẹ.** Máy bắt đầu ở "full" mà đo thấy chậm thì tải bản nhẹ ở nền rồi chỉ thay hình khối, còn camera, màu, ánh sáng và tín hiệu chạy tiếp. Tải lỗi thì giữ bản đang có. Trong lúc chờ không hạ chất lượng thêm.

## Chỉ còn nền tối (2026-12-25)

- **Vì sao:** đổi màu lúc animation đang chạy thì hình bị loé trắng, và nền trắng không thêm lợi ích gì. Chủ dự án đã đồng ý bỏ hẳn. Các mục cũ nói về nền sáng không còn áp dụng.
- **Hình trên nền tối giữ y như cũ:** so ảnh trước và sau ở Não 3D, Quiz, 25 bài học, các thí nghiệm và các tab đọc. Phần thân trang trùng khít, trừ vài điểm ảnh ở hai thí nghiệm lệch tối đa 3/255.
- **Không xoá lựa chọn `oba-theme` cũ trong trình duyệt:** không còn code nào đọc nó, còn xoá thì phải thêm code cho trường hợp trình duyệt chặn lưu trữ.
- **Thêm thẻ `color-scheme`** để trình duyệt vẽ nền tối ngay cả khi CSS chưa tải xong.
- **E2E đo não bằng độ đục của hình 3D**, thay cho "màu rực" vốn cần nền sáng. Bóng đổ dưới não che chưa tới một phần ba nên không bị tính là não.

## Ghi nhớ mức chất lượng đã đo của não 3D (2026-12-25)

- **Máy yếu không còn chậm vài giây đầu mỗi lần mở Não 3D hay Quiz:** khi việc đo làm hạ mức, mức đó được lưu ở `oba-brain-quality-measured` và dùng ngay ở lần sau, nên cũng không phải tải mô hình nặng nữa.
- **Chỉ nhớ một ngày.** Máy mạnh có thể chỉ bận nhất thời, mà hình đẹp là thứ quan trọng nhất, nên không giữ mức thấp lâu hơn.
- Mức đã nhớ chỉ được hạ, không bao giờ nâng so với mức đoán. Khoá đặt tay `oba-brain-quality` vẫn luôn thắng.

## Về đầu trang khi trang còn đang cuộn êm (2026-12-25)

- **Nguyên nhân quiz trên điện thoại dừng lệch vài điểm ảnh:** trong Chromium, một lệnh `scrollTo(0, 0)` không huỷ hẳn lần cuộn êm đang chạy; khung hình sau vẫn cộng nốt phần còn lại. `src/lib/scrollToTop.ts` cuộn về đầu ngay rồi chốt lại ở khung hình kế tiếp.
- **Vẫn dùng cuộn êm của trình duyệt**, không tự viết hoạt ảnh cuộn.

## Bàn tay và các hình phụ của bài học (2026-12-25)

- **Bàn tay dựng từ khung xương bằng hàm thuần**, các xương hoà vào nhau thành một đường viền liền. Vẫn là SVG: không thêm thư viện hay khung WebGL thứ hai.
- **"Cử động bàn tay" nhìn từ mắt chính người đang cầm cốc**, cùng phía với não nhìn từ sau, nên trái và phải khớp nhau. Trước đây tay vẽ như của người đối diện.
- **Góc gập lúc nắm được tính bằng cách gập từng đốt tới khi chạm cốc.** Cốc thuỷ tinh không quai để thấy các ngón phía sau.
- **Đường phóng to nối đầu dây thần kinh và sợi cơ với cẳng tay**, vì cơ gập ngón nằm ở đó. Nhãn vẫn nằm ở `labels` của cảnh, đánh dấu `'inset'` trong story.
- **Chữ trong hình phụ trên điện thoại cao ít nhất 12 điểm ảnh**, nên khung hình phụ có bề rộng tối thiểu ở mọi bài.
- **Hình phụ luôn được vẽ lại cả khung** (một lớp gần như trong suốt đổi theo thời gian), để trình duyệt không để sót đường viền mảnh khi chỉ vẽ lại một phần.

## Bài đọc dưới bài học và nghĩa của từ khó (2026-12-25)

- **Mỗi bài đọc là một file tải riêng**, chỉ tải khi mở đúng bài học đó. Bài mẫu là `sleep`; chờ chủ dự án duyệt độ dài và giọng văn rồi mới viết 24 bài còn lại.
- **Từ khó được tự dò theo một danh sách chung** (`src/data/glossary/`), không phải đánh dấu tay trong câu chữ. Một test ghi rõ từ nào được gạch chân ở từng bài.
- **Khung hình và bài đọc đánh dấu riêng**, mỗi nơi chỉ ở lần gặp đầu tiên. Từ được giải thích ngay tại chỗ thì khai `explainedIn` để không gạch.
- **Khung nghĩa dùng popover có sẵn của trình duyệt**, không thêm thư viện. Mở nghĩa trong lúc cảnh đang chạy thì cảnh tạm dừng và không tự chạy lại, để người xem không bị mất bước.
- **Cảnh 3D tạm dừng khi cả khung hình khuất màn hình** và chạy tiếp khi quay lại. Trước đó cảnh vẫn vẽ ngầm lúc người xem đọc bài bên dưới, làm trang chậm. Theo dõi từng phần của khung hình chứ không theo dõi cả khung: khi điện thoại xoay ngang, khung là `display: contents` nên không có kích thước, và trình duyệt luôn coi nó là khuất.

## Viết các bài đọc còn lại (2026-12-25)

- **Khuôn chung theo bài mẫu `sleep`** (650–870 chữ mỗi ngôn ngữ, bốn hoặc năm mục): mở bằng chuyện người đọc thấy hay làm được, có ít nhất một thí nghiệm cụ thể, kết bằng điều khoa học còn chưa chắc.
- **Mỗi bài qua hai agent:** người viết mở nguồn rồi mới viết và ghi bảng ý → nguồn → câu gốc; người soát tự đối chiếu lại rồi sửa thẳng vào bài. Bài gốc nào chỉ đọc được tóm tắt thì chỉ viết điều tóm tắt nói, và `docs/link-check.md` ghi rõ.
- **Số synapse ức chế lấy từ một bài đếm trực tiếp** (hồi hải mã chuột cống) thay cho con số của một giáo trình, vì con số ấy dễ bị hiểu là của cả neuron.
- **Mọi bài học đều có bài đọc**, có unit test giữ. Test "bài học không có bài đọc" nay dùng một bài học giả, vì không còn bài thật nào thiếu. E2E mở một bài ở mỗi chương thay vì cả 25, vì vẽ đủ 25 cảnh 3D bằng phần mềm quá lâu.
- **Tế bào hình sao dọn phần lớn glutamate** (theo hai bài tổng quan), khác với một trang giáo trình; bài `glia` bỏ trang đó khỏi nguồn. Cảnh `glia` có thêm nguồn đếm tế bào năm 2016 cho ý "xấp xỉ số neuron".

## Bố cục bài đọc theo ý chủ dự án (2026-12-26)

- **Bài đọc rộng bằng khung hình, mục lục "Trong bài này" nằm dưới cột lời giải thích.** Hai cột dùng chung biến `--side-column` với khung hình nên luôn thẳng hàng. Dòng chữ vì thế dài hơn mức 75 ký tự thường khuyên (khoảng 90–100 ký tự trên màn hình rộng); đây là lựa chọn của chủ dự án. Phần "Đã đơn giản hoá" và "Đọc thêm" chia cột theo cùng đường đó.
- **Mục lục hiện từ bề rộng 60rem** thay vì 72rem, vì nay nó có sẵn chỗ dưới cột giải thích.
- **Bỏ mẹo tìm điểm mù khỏi bài `vision`** cùng hai nguồn chỉ dùng cho nó: chủ dự án thấy không ai rảnh vẽ giấy để thử. Bài mở đầu bằng mục "Chỉ rõ ở chính giữa".

## Ngón út của bàn tay cầm cốc (2026-12-26)

- **Chủ dự án thấy ngón út trông dị tật.** Nguyên nhân: xương ngắn và khớp gốc lùi về phải, nên đốt cuối chĩa thẳng về phía người xem như một mẩu cụt. Nay bốn ngón gần song song, móng nhìn ra móng.
- **Gian nhẹ hai chỗ để hình đọc được:** ngón út dài hơn thật khoảng 1/10 so với ngón giữa, và khớp gốc của nó nằm gần ngang các ngón khác.
- **Ngón vẽ theo đường cong mềm qua các khớp**, nên không còn chỗ thắt eo như củ lạc. Viền chỉ tính ở gần xương, để vẽ không chậm đi.
- **Test giữ hình dáng:** đốt cuối đủ dài, đầu ngón song song, móng đủ rộng, không thắt eo, ngón út nhỏ nhất, hai ngón cạnh nhau không xuyên nhau.

## Thêm nghĩa cho 15 từ khó (2026-12-26)

- **Mỗi trang tối đa 9 từ khác nhau được gạch chân**, tính cả bước và bài đọc, có test giữ. Trang đã đầy thì khai trong `explainedIn`; vì vậy bài `hand-movement` bớt "neuron" và "hạch nền".
- **"Phát xung" và "xung điện" dùng chung một nghĩa.** "Loạt xung điện" của máy (bài `ltp-ltd`) không đánh dấu.
- **Không thêm GABA, glutamate, tế bào đệm, chất xám**, vì bài nào dùng cũng đã giải thích ngay tại chỗ.
- **Không gạch chân "thụ thể" ở `touch-pain`**, vì ở đó từ này chỉ bộ phận cảm nhận ở da chứ không phải protein trên tế bào.

## Chế độ quiz "Ôn bài học" (2026-12-26)

- **Dùng lại 20 câu hỏi cuối chương** (mỗi chương 5 câu), không viết thêm câu nào. Cả bốn chương chung một bộ tiến độ trong khoá `localStorage` cũ, nên đổi chương không mất gì và tiến độ cũ của bốn chế độ kia còn nguyên.
- **Một lượt dài bằng số câu có, tối đa 10**, nên ôn một chương là 5 câu. Câu vừa hỏi chỉ quay lại sau ít nhất 3 câu khác, kể cả khi đã hỏi hết chương.
- **Thẻ câu hỏi của bộ giãn câu có `group` thay cho `regionId`**: nhóm là vùng não ở bốn chế độ cũ, là cảnh ở chế độ này. Bốn chế độ cũ đã được so trước và sau: câu hỏi và dữ liệu lưu giống hệt.
- **Đổi chương giữa lượt thì bắt đầu lượt mới ngay; ở trang kết quả thì áp dụng cho lượt sau**, để kết quả không biến mất.
- **Kết quả ở đây không đổi gợi ý ôn trong lộ trình cá nhân.** Câu hỏi cuối chương trong tab Bài học vẫn lưu riêng.

## Nối Não 3D sang Bài học, và ảnh xem trước khi gửi link (2026-12-26)

- **Mục "Vùng này có trong bài" nằm sau "Chức năng chính"**, luôn hiện, tối đa 3 bài. Chỉ não thất không có bài nào nên không có mục này.
- **Thứ tự bài đã soát lại sau khi có đủ 25 bài đọc.** Chữ ở các bước tính nặng hơn bài đọc, vì ai cũng thấy các bước; ngang nhau thì bài dễ đứng trước. Vì vậy hồi hải mã nay dẫn tới "Một ký ức hình thành" thay vì bài LTP/LTD, cả ở gợi ý ôn của lộ trình cá nhân.
- **Tên bài học được chép ra một file nhỏ** (`src/data/lessons/titles.ts`), có test giữ cho khớp, để trang Não 3D không phải tải chữ của 25 bài: gói của bảng chỉ thêm khoảng 1,2 kB sau khi nén.
- **Mọi link chia sẻ dùng chung một ảnh và một câu bằng cả hai ngôn ngữ**, vì phần sau dấu # không tới được các app nhắn tin và không biết ai sẽ xem.
- **Ảnh `public/share.jpg` chụp từ chính não phát sáng của web** bằng `scripts/share-image.mjs`; não và tên web nằm trong ô vuông ở giữa, phòng khi app cắt ảnh.

## Tên gọi tiếng Việt (2026-12-26)

- **Một khái niệm một tên.** Các tên được đối chiếu với tài liệu tiếng Việt, mỗi tên cố gắng có hai nguồn độc lập; bảng và nguồn ở `docs/link-check.md`. **Chưa có người trong ngành y xem lại.**
- **Hai tên cùng đúng thì giữ tên đang dùng**, vì chủ dự án đã duyệt chữ. Đã đổi bảy tên: tế bào thần kinh đệm, vỏ não thính giác, vỏ não tiền vận động, cơ gấp, phản xạ căng cơ, xung điện, noradrenaline.
- **Bốn tên đổi chủ yếu để thống nhất**, không phải vì tên cũ sai: vỏ não thính giác, vỏ não tiền vận động, xung điện, noradrenaline. Sách tiếng Việt hay viết "norepinephrine" hơn.
- **Tên khác nằm ở dòng "Còn gọi là" trong khung nghĩa** (trường `alsoCalled`), tách khỏi câu giải thích. Tên tiếng Việt phải có từ hai nguồn độc lập; "thể hạnh nhân" và "đồi não" mới có một nên chỉ dùng để tìm kiếm.
- **Ô tìm kiếm nhận cả tên cũ lẫn tên khác** của vùng não. Bỏ bí danh "nhân cạp" vì không nguồn nào có, thay bằng "nhân accumbens".
- **Từ chưa đủ nguồn thì giữ nguyên và ghi rõ**, ví dụ "tăng cường dài hạn (LTP)" và "gai nhánh".
- **Có unit test chặn tên đã bỏ** quay lại trong mọi chữ tiếng Việt của web (`tests/unit/content/terminology.test.ts`).

## Thanh tốc độ 0.5× đến 2× (2026-12-26)

- **Chủ dự án đổi dải 0.1×–1× thành 0.5×–2×**, mặc định vẫn 1×. Tốc độ thường nay là hằng số riêng (`NORMAL_SPEED`), để đổi trần không làm bài học hay thí nghiệm tự chạy nhanh. Tab Thí nghiệm dùng chung đồng hồ nhưng không có thanh này, vẫn chạy 1×.
- **Bước 0.25, có vạch nhỏ ở 1×.** Phím mũi tên và Home/End tới đúng 0.5, 1 và 2.
- **2× hợp để xem lại, không hợp để xem lần đầu:** lời giải thích được viết vừa đủ đọc ở 1×, nên ở 2× hầu như bước nào cũng quá nhanh để đọc kịp. Thời lượng các cảnh giữ nguyên.

## Từ điển não và từ khó ở các tab khác (2026-12-26)
- Từ điển là một trang con của tab Tài liệu (`#/glossary`, mỗi từ có link riêng `#/glossary/<id>`), không thêm tab thứ 8: menu điện thoại đã đầy, và tra từ cùng loại việc với đọc thêm. Lối vào khác: thẻ nghĩa của từng từ và trang Bài học.
- Từ xếp theo 5 nhóm, trong nhóm theo bảng chữ cái. Khi tìm, từ gõ đủ tên đứng đầu. Gõ tên một vùng não không có trong từ điển thì trang chỉ sang não 3D.
- Bài học liên quan của mỗi từ được chọn tay (`src/data/glossary/lessonLinks.ts`, có test giữ). Từ là vùng não thì dùng chung danh sách với bảng của vùng đó.
- Quy tắc "gạch lần đầu, tối đa 9 từ" tính theo từng mục (một mốc lịch sử, một sự thật, một vùng não), vì người xem thường mở thẳng một mục. Riêng trang thí nghiệm, lời kể kết quả và phần "Đã đơn giản hoá" đứng xa nhau nên gạch riêng; cả trang vẫn không quá 9 từ khác nhau.
- Không gạch ở: quiz (có thể lộ đáp án), tiêu đề, nút, link, danh sách Tài liệu, câu "Thử xem", và phần so sánh hai tình huống (gần như toàn tên vùng).
- Bấm từ khó trong lời kể của thí nghiệm thì thí nghiệm tạm dừng, để chữ không đổi khi đang đọc.
- Hai ngôn ngữ phải gạch cùng một từ. Vì vậy 8 câu tiếng Việt và 2 câu tiếng Anh ở Thí nghiệm được viết rõ hơn (ví dụ "sợi" thành "sợi trục", "xung" thành "xung điện"). Bốn câu ở Lịch sử và Não 3D giữ nguyên văn, từ bị lệch ở đó không được gạch.

## Dùng thử cả web, và Safari, Firefox (2026-12-27)

- **Nút Back đưa về đúng chỗ đang đọc.** Chỗ cuộn, bước và tốc độ bài học, bộ lọc, bảng vùng não và câu hỏi cuối chương được nhớ theo từng lượt xem, trong bộ nhớ và `history.state` (tối đa 30 lượt), không dùng `sessionStorage`. Tải lại trang thì chỉ giữ chỗ cuộn; link thường vẫn mở ở đầu trang với tốc độ mặc định.
- **Chữ của 20 vùng nằm trong gói chính.** Gói nặng thêm khoảng 6 kB sau khi nén, đổi lại trên mạng chậm đọc được bảng vùng não sớm hơn khoảng 3 lần. Dấu từ khó và danh sách đọc thêm tới sau.
- **`src/features/brain/panel/wordPlaces.json` là file sinh tự động**, giữ chỗ xuống dòng để chữ không nhảy khi từ khó hiện ra. Sửa chữ của vùng não hoặc từ điển thì chạy `npx vitest run src/features/brain/panel -u`, rồi chạy lại một lần.
- **Mọi địa chỉ sai đều có một câu báo** và mở trang gần nhất. Vùng não sai vẫn có câu riêng.
- **Đổi thông số thí nghiệm thì rút lời giải thích cũ ngay**, vì hình đã khác. Ngoại lệ: câu "vừa xuất phát", và câu về vòng tín hiệu đang chạy ở "Tự nối mạng neuron".
- **Số và đơn vị nối bằng dấu cách không ngắt** (`\u00a0`), `tests/unit/content/units.test.ts` giữ quy tắc này.
- **Tìm vùng não:** nhiều vùng cùng có từ đó trong câu tóm tắt thì câu ngắn nhất đứng trước. "Broca" chỉ là tên để tìm, dẫn tới vỏ não trước trán, vì mô hình không có ranh giới riêng cho vùng này.
- **Tốc độ sợi đau nhanh giữ hai số** (5–30 và 5–40 m/giây): mỗi bài đúng với nguồn của mình.
- **Trong SVG dùng bộ lọc SVG**, không dùng `blur()` hay `drop-shadow()` của CSS, vì nhân của Safari bỏ qua chúng.
- **Khung 3D lấp chỗ chứa bằng `position: absolute; inset: 0`**, không dùng `height: 100%`, vì Safari tính chiều cao trước khi giới hạn và nút bị che. Phần tử chứa nó phải có `position`.
- **GitHub Actions vẫn chỉ chạy Chromium.** Hai trong bốn lỗi của WebKit không hiện ra ở Chromium, nên trước khi đổi khung hình bài học nên chạy `other-browsers.spec.ts` bằng WebKit trên máy.

## Thêm câu hỏi ôn bài (2026-12-29)

- **63 câu thay vì 20, mỗi bài 2–3 câu.** 20 câu cũ giữ nguyên id nên tiến độ đã lưu còn nguyên. Câu mới chỉ hỏi điều các bước của bài đã nói, nên không cần nguồn mới.
- **Cuối chương vẫn hỏi 5 câu**, rút từ 12–18 câu của chương, mỗi câu một bài nếu được, xếp theo thứ tự bài. Lượt sau hỏi lại câu đã sai trước, rồi tới câu chưa gặp. Kết quả đã lưu của người xem giữ nguyên.
- **"Ôn bài học" dùng cả 63 câu, một lượt 10 câu**, kể cả khi chỉ ôn một chương (trước là 5). Thay cho quyết định "dùng lại 20 câu" ngày 26/12.
- **Độ dài không được lộ đáp án:** test giữ cho đáp án đúng là câu dài nhất hoặc ngắn nhất ở không quá 40% số câu.

## Thêm 15 từ vào Từ điển não (2026-12-29)

- **Từ điển có 55 từ.** Thêm: não thất, thể chai, chất trắng, chất xám, tế bào thần kinh đệm, tế bào hình sao, ion, LTP, LTD, STDP, glutamate, GABA, đột quỵ, điện não đồ, cộng hưởng từ chức năng. Thay cho quyết định "không thêm GABA, glutamate, tế bào đệm, chất xám" ngày 26/12: từ điển nay là một trang riêng để tra, nên có ích cả khi bài đã giải thích tại chỗ.
- **Chỗ nào bài đã giải thích ngay thì không gạch chân** (`explainedIn`). Nhờ vậy không trang nào vượt 9 từ.
- **Cả 20 vùng não nay đều có trong từ điển**, có test giữ, nên bỏ phần "gõ tên vùng không có trong từ điển thì chỉ sang não 3D".
- **Não thất và fMRI không có bài học liên quan**, vì không bài nào nói tới. Test có danh sách riêng cho hai từ này.
- **Tên trong từ điển không có ngoặc**, vì bản tiếng Việt đã ghi tên tiếng Anh trong ngoặc ngay sau.

## Lối về vùng não từ bài học (2026-12-29)

- **Chỉ bài được mở từ bảng vùng não mới có link "Về não 3D: ..."**, đúng vùng vừa xem. Sang bài kế tiếp thì link không còn, vì bài đó không phải do vùng ấy dẫn tới.
- **Web biết điều này nhờ nhớ trang trước của mỗi lượt xem** (`cameFrom` trong `src/router/visits.ts`), không thêm gì vào địa chỉ, nên link chia sẻ vẫn như cũ. Tải lại trang hay bấm Back về bài thì link vẫn còn; mở bài ở thẻ mới thì không có.
- **Trên điện thoại link nằm ngay dưới hình**, không nằm ở thanh trên: đã thử một nút chỉ có hình bộ não ở đó, tên bài bị cắt và nút trông giống tab "Não 3D".

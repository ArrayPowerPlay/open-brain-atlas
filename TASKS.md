# TASKS

Quy ước: `[ ]` chưa làm, `[~]` đang làm, `[x]` xong **và đã kiểm chứng**, `[!]` bị chặn (ghi lý do).
Mỗi giai đoạn: test trước, code, kiểm tra bằng mắt nếu có giao diện, commit, push.

## 0. Khởi tạo
- [x] `git init`, `.gitignore`, `LICENSE` (MIT), README song ngữ ngắn
- [x] Tạo repo public `open-brain-atlas` trên GitHub, push lần đầu
- [x] Dựng Vite + React + TypeScript, lint, Vitest, Playwright
- [x] Xác nhận Playwright chụp được cảnh WebGL trên máy này (ảnh không bị đen)
- [x] GitHub Actions: lint, test, build, đăng lên GitHub Pages

## 1. Mô hình não 3D (rủi ro lớn nhất, làm sớm)
- [x] Khảo sát 2–3 nguồn, đọc giấy phép tại trang gốc. Ứng viên:
  - Allen Human Reference Atlas 3D 2020: 141 cấu trúc, CC BY 4.0, dữ liệu voxel nên phải tạo mesh và làm mịn.
    Ảnh nền ICBM 2009b có điều khoản riêng.
  - OrganUI Brain Viewer: khoảng 19 cấu trúc, mô hình ghi CC BY 4.0, cần xác minh nguồn gốc.
  - NIH 3D (3d.nih.gov): giấy phép khác nhau theo từng mục.
- [x] Dựng thử, chụp cạnh nhau cùng góc và ánh sáng, chọn theo: độ đẹp, độ chi tiết, tách được vùng, giấy phép, dung lượng
- [x] Ghi lựa chọn và lý do vào `docs/decisions.md`
- [x] Chốt 15–20 vùng theo những gì mô hình tách được. Gợi ý:
  - Vỏ não: thuỳ trán, thuỳ đỉnh, thuỳ thái dương, thuỳ chẩm, vỏ não trước trán, vỏ vận động, vỏ cảm giác thân thể, thuỳ đảo, hồi đai
  - Vùng sâu: thể chai, đồi thị, vùng dưới đồi, hồi hải mã, hạch hạnh nhân, hạch nền, não thất
  - Phía dưới: tiểu não, não giữa, cầu não, hành não
- [x] Vùng con nằm trong thuỳ (ví dụ vỏ vận động) có quan hệ cha/con rõ ràng, bấm không bị nhập nhằng
- [x] Xuất GLB đã nén, mỗi vùng một mesh có ID ổn định. Lưu script xử lý để làm lại được
- [x] Test: mọi vùng trong dữ liệu đều có mesh và ngược lại
- [x] `CREDITS.md`

## 2. Khung web
- [x] Token thiết kế, chế độ sáng/tối
- [x] Song ngữ Anh/Việt. Test: không thiếu khoá ở ngôn ngữ nào
- [x] Thanh điều hướng 5 tab, dùng được trên điện thoại

## 3. Nội dung
- [x] Schema cho vùng não, link, sự thật; test kiểm tra dữ liệu
- [x] Kiểm tra toàn bộ link trong `docs/source-links.md`, sửa hoặc thay link hỏng
- [x] Đọc từng nguồn, viết tóm tắt tổng quan 2–4 câu, song ngữ
- [x] Viết nội dung từng vùng: vị trí, chức năng, kiến thức cơ bản, link liên quan (bổ sung link nếu thiếu)
- [x] Sự thật thú vị và hiểu nhầm, khoảng 12–16 mục có nguồn. Gợi ý: chỉ dùng 10% não, người não trái/não phải,
      app luyện não, glia chỉ là "keo dán", mỗi vùng chỉ làm một việc, ảnh fMRI là ảnh chụp suy nghĩ

## 4. Trang não 3D
- [x] Xoay, thu/phóng, nút về góc nhìn ban đầu
- [x] Hover, bấm, camera bay tới vùng, vùng khác mờ đi
- [x] Bảng thông tin và phần "Tìm hiểu thêm"
- [x] Thanh trượt bóc lớp
- [x] Tìm kiếm theo tên Anh, Việt (có dấu và không dấu)
- [x] URL riêng cho từng vùng, nút back hoạt động đúng
- [x] Danh sách vùng dạng chữ để dùng bằng bàn phím; thông báo dễ hiểu khi máy không có WebGL

## 5. Animation neuron
- [x] Đồng hồ animation dùng chung: phát, dừng, phát lại, tốc độ 0.1×–1×. Test: đổi tốc độ không làm nhảy tiến trình
- [x] Cấu tạo neuron
- [x] Điện thế hoạt động
- [x] Truyền tin qua synapse
- [x] Kích thích và ức chế
- [x] Myelin và dẫn truyền nhảy cóc
- [x] LTP và LTD
- [x] Hebbian và STDP
- [x] Dopamine và sai số dự đoán phần thưởng
- [x] Mạng neuron cùng phát tín hiệu

## 6. Quiz (tab riêng)
- [x] Khung quiz: điểm, giải thích, lặp lại câu sai, lưu tiến độ
- [x] Chế độ 1: Vùng này là gì?
- [x] Chế độ 2: Tìm vùng
- [x] Chế độ 3: Vùng bị che
- [x] Chế độ 4: khoảng 100 câu theo chức năng, song ngữ. Mỗi câu có 4 đáp án, đúng 1 đáp án đúng, giải thích, nguồn, độ khó
- [x] Test bộ câu hỏi: đủ số lượng, không trùng, ID vùng hợp lệ, đủ hai ngôn ngữ, câu chia đều các vùng
- [x] Một agent khác với agent viết soát lại từng câu: có hai đáp án cùng đúng không, nguồn có nói đúng ý đó không

## 7. Hai tab còn lại
- [x] Sự thật & hiểu nhầm
- [x] Tài liệu: lọc theo chủ đề, loại và độ khó; sắp từ dễ tới sâu

## 8. Soát và hoàn thiện
- [x] Sửa E2E chập chờn trên GitHub Actions: tìm nguyên nhân từng test (xem `docs/decisions.md`), chia E2E ra 4 máy
- [x] Agent soát thiết kế (Opus 5.6, high) xem toàn bộ web, trả danh sách lỗi theo mức độ
- [x] Sửa lỗi, soát lại
- [!] Kiểm tra tốc độ tải và độ mượt. Tải lần đầu 3,4 MB; giả lập 4G 9 Mbit/s: giao diện 0,8 giây, não hiện xong 4,4 giây (đo trên bản đã đăng). Chưa đo được độ mượt trên card đồ hoạ thật
- [x] Toàn bộ test, lint, build đều qua
- [x] Mở bản đã đăng trên GitHub Pages, xem bằng mắt lần cuối
- [x] README có ảnh chụp thật và link web

## Để sau (không làm ở bản đầu)
- "Khi bạn sợ / đọc / ngủ": các vùng liên quan sáng lên
- Lộ trình học có đánh dấu tiến độ

## Nhật ký
<!-- Mỗi mốc 1–2 dòng: thời gian, đã xong gì, commit, còn vướng gì -->
- 23/12 00:52: Tạo repo, bật Pages (nguồn GitHub Actions). Xong khung dự án, lint/test/build/E2E qua trên máy. Tiếp theo: giai đoạn 1 và 2 song song.
- 23/12 01:05: CI và Pages chạy tốt. Xong giai đoạn 2 (khung web, song ngữ, sáng/tối, router), 75 unit và 32 E2E qua. Đang làm: mô hình 3D, kiểm tra link và viết sự thật/hiểu nhầm.
- 23/12 01:23: Xong 38 link có tóm tắt và 16 sự thật/hiểu nhầm, song ngữ. Đang làm: mô hình 3D, animation neuron (đợt 1).
- 23/12 01:35: Xong mô hình 3D: 20 vùng, 3,5 MB, vỏ não từ Midnight Scan Club (CC0), nếp tiểu não từ ds002179 (CC0), vùng dưới đồi từ Allen (CC BY 4.0). Đang làm: trang não 3D, animation neuron đợt 1.
- 23/12 01:56: Xong khung tab Neuron và 4 cảnh đầu. Đang làm: trang não 3D, nội dung 20 vùng. Tiếp theo: 5 cảnh neuron còn lại (điện thoại: đưa thanh điều khiển lên ngay dưới hình).
- 23/12 02:23: Xong trang não 3D và nội dung 20 vùng, 398 unit và 71 E2E qua. Đang làm: bộ 100 câu quiz, 5 cảnh neuron còn lại (kèm thay nguồn OpenStax ở 4 cảnh đầu). Tiếp theo: giao diện quiz, tab Sự thật và Tài liệu.
- 23/12 02:32: Xong 100 câu quiz, agent khác đã soát: 90 đạt, 10 sửa (docs/content-review.md). Đang làm: giao diện quiz, 5 cảnh neuron còn lại.
- 23/12 02:59: Xong đủ 9 cảnh neuron, đã gỡ nguồn OpenStax. Đang làm: khung quiz, chế độ 1 và 4. Tiếp theo: chế độ 2 và 3, tab Sự thật, tab Tài liệu, rồi soát thiết kế. Lỗi nhỏ cần sửa khi soát: nhãn "Phân tử glutamate" sát mép trái ở cảnh LTP/LTD; cảnh mạng neuron chưa ghi rằng kết nối kích thích chỉ vẽ một chiều.
- 23/12 03:05: Xong khung quiz, chế độ 1 và 4. Đang làm: giao diện tab Sự thật và Tài liệu, sửa bộ chọn link chập chờn trong shell.spec. Tiếp theo: chế độ quiz 2 và 3, rồi soát thiết kế.
- 23/12 03:17: Xong giao diện tab Sự thật và Tài liệu, 1042 unit qua, E2E còn 1 test chập chờn. CI đang đỏ, xem mục ưu tiên ở giai đoạn 8. Đang làm: quiz chế độ 2 "Tìm vùng" (có thể đang dở trong thư mục, chưa commit). Tiếp theo: sửa CI, quiz chế độ 3, soát thiết kế.
- 23/12 03:36: Xong quiz chế độ 2, 1085 unit và 121 E2E qua. **Dừng vì hạn mức phiên 90%**, đã hẹn làm tiếp 05:16. Không có phần nào dở trong thư mục. Việc tiếp theo, theo thứ tự:
  1. Sửa E2E chập chờn (mục ưu tiên ở giai đoạn 8), cân nhắc chia CI thành hai job máy tính/điện thoại chạy song song.
  2. Quiz chế độ 3 "Vùng bị che": cần cách gắn nhãn vào vùng trong `BrainCanvas`; tâm hộp bao của vùng có đôi rơi vào giữa não nên phải lấy điểm trên bề mặt. `answer()` chỉ nhận giá trị có trong `question.options`.
  3. Soát thiết kế (agent mới, high), kèm các lỗi nhỏ đã biết: hai mục ghi ở dòng 02:59; link trong bảng thông tin não (`LearnMore.tsx`) chưa mở tab mới như các tab khác.
  4. Kiểm tra tốc độ tải, README có ảnh thật, xem bản đã đăng, chạy lại toàn bộ kiểm tra.
- 23/12 06:36: Xong quiz chế độ 3 và sửa E2E chập chờn. 1158 unit qua; E2E 136 qua, 1 trượt: hình "areas" của "Vùng bị che" trên điện thoại đo vị trí khi nhãn còn đang dời (lặp lại 2/8 lần), đang sửa. Soát thiết kế vòng 1: 0 nặng, 8 vừa, 14 nhẹ. Đang làm (chưa commit): một agent sửa tab Neuron, một agent sửa não 3D, quiz và hai tab đọc. Tiếp theo: soát vòng 2, README, xem bản trên web.
- 23/12 07:24: Đã sửa xong lỗi soát vòng 1 (trừ đốm nhỏ ở mặt dưới não, cần dựng lại mô hình). 1195 unit và 179 E2E qua, không trượt. GitHub Actions xanh từ 06:38. Đang làm: soát vòng 2. README đã viết lại nhưng chưa commit, còn chờ ảnh ở docs/images. Tiếp theo: sửa lỗi vòng 2, đo tốc độ tải, chụp ảnh README, xem bản trên web.
- 23/12 12:28: Đã sửa xong lỗi soát vòng 2 (1 nặng, 5 vừa, 11 nhẹ), trừ hai điểm phải dựng lại mô hình. 1216 unit và 452 E2E qua, không trượt. Đang làm: soát vòng 3. Tiếp theo: sửa nếu còn lỗi nặng/vừa, chụp lại ảnh README, tự xem bản trên web, báo cáo cuối. Script phụ trợ lưu ở .work/tools/.
- 23/12 13:37: Soát vòng 3: không còn lỗi nặng, "đăng được". Đã sửa 3 lỗi vừa và hầu hết lỗi nhẹ. 1314 unit và 486 E2E qua, không trượt. Còn lại: xem bản đã đăng, báo cáo cuối.
- 23/12 13:51: GitHub Actions xanh, đã đăng. Đã mở bản trên web xem cả 5 tab, sáng/tối, Anh/Việt, máy tính và điện thoại. Xong bản đầu. Chưa kiểm được: độ mượt trên card đồ hoạ thật, điện thoại thật, Safari/Firefox.

# open-brain-atlas

Web tĩnh, song ngữ Anh/Việt, giúp người mới khám phá não bộ qua một mô hình 3D bấm được.
Repo public trên GitHub, đăng bằng GitHub Pages. Danh sách việc nằm ở `TASKS.md`.

## Sản phẩm gồm những gì

| Tab | Nội dung |
|---|---|
| **Não 3D** (trang chính) | Xoay, thu/phóng, hover, bấm từng vùng, thanh trượt bóc lớp, tìm kiếm |
| **Bài học** | 4 chương, 25 cảnh animation từ tế bào tới não trong đời sống, có thanh chỉnh tốc độ và lộ trình cá nhân |
| **Thí nghiệm** | Người xem tự chỉnh thông số và thấy kết quả ngay |
| **Quiz** | Tab riêng, 4 chế độ đoán vùng não và 1 chế độ ôn bài học |
| **Lịch sử** | Dòng thời gian khoa học về bộ não: mỗi mốc có ảnh, mô tả, link và nhận xét đúng hay sai |
| **Sự thật & hiểu nhầm** | Sự thật thú vị và những điều hay bị hiểu nhầm về não |
| **Tài liệu** | Link, blog, video, paper cho người mới, mỗi link có tóm tắt; trang con **Từ điển não** gom mọi từ khó, từ nào cũng có link riêng |

### Não 3D
- Hover: vùng sáng nhẹ, hiện tên. Bấm: camera bay tới, vùng khác mờ đi, mở bảng thông tin.
- Bảng thông tin: tên, vị trí, chức năng chính. Bấm "Tìm hiểu thêm" thì mở kiến thức cơ bản và các
  link liên quan, mỗi link có tóm tắt tổng quan do mình viết. Muốn hiểu sâu thì người xem bấm vào link.
- Bóc lớp theo thứ tự: vỏ não, chất trắng, vùng sâu, thân não và tiểu não. **Không có hộp sọ.**
- Mỗi vùng có URL riêng để chia sẻ.
- Mô hình phải đẹp và chi tiết: thấy rõ nếp nhăn vỏ não, bề mặt mịn, không rỗ bậc thang.
- Có 20 vùng được viết kỹ, không chạy theo số lượng.
- Mở lần đầu là chế độ "Não phát sáng": trong suốt, tín hiệu chạy bên trong. Có nút tắt để về não màu từng vùng, có ghi nhớ.
  Quiz vẫn dùng não màu.

### Bài học
- 4 chương: Tế bào não; Kết nối và học; Cảm nhận và cử động; Não trong đời sống. Danh sách cảnh, mục tiêu, thứ tự và
  nguồn gợi ý nằm ở `docs/lessons-plan.md`. Id của cảnh không đổi; link cũ `#/neuron/<id>` vẫn phải mở được.
- Chương 3 và 4 diễn trên não 3D bằng một khung chung. Trạng thái hình là hàm thuần của thời gian.
  Luôn ghi rõ: cả não vẫn luôn hoạt động, ánh sáng chỉ đánh dấu phần đang nói tới, đường nối là minh hoạ.
- Phần bệnh chỉ để hiểu biết: không chẩn đoán, không danh sách triệu chứng để tự kiểm tra, không khuyên chữa trị.
- Cuối mỗi chương có vài câu quiz.
- **Lộ trình cá nhân** nằm trong tab này: đánh dấu đã xem, "Học tiếp", gợi ý ôn lại. Chỉ gợi ý, không khoá cảnh nào.
  Tự lưu ở `localStorage` (không dùng `sessionStorage`), có nút xoá, không xuất/nhập file.
- Mỗi cảnh có phát/tạm dừng, phát lại và **thanh tốc độ** từ 0.5× đến 2×, bước 0.25 (mặc định 1×).
  Thanh này đổi tốc độ ngay khi đang chạy, không làm cảnh nhảy hay chạy lại từ đầu.
- Mỗi cảnh có 1–3 câu giải thích điều đang diễn ra và ghi rõ chỗ nào đã đơn giản hoá.
- Chủ dự án đã quyết **không làm** chế độ "giảm chuyển động".

### Thí nghiệm
- Danh sách gốc: "Khi bạn..." (sợ, đọc, ngủ, nhớ lại, chơi đàn), kích thích neuron, bỏ myelin, dạy hai neuron.
- Mỗi thí nghiệm có câu "Thử xem", giải thích điều vừa xảy ra và link tới bài học liên quan.
- Ưu tiên tính tuỳ biến: nhiều thông số, mẫu sẵn, nút đặt lại.

### Quiz
1. **Vùng này là gì?** Một vùng sáng lên, chọn 1 trong 4 tên.
2. **Tìm vùng.** Cho tên, bấm đúng vùng trên não 3D.
3. **Vùng bị che.** Che nhãn trên hình có nhiều vùng, đoán rồi lật như flashcard.
4. **Đoán theo chức năng.** Bộ khoảng 100 câu viết sẵn, chọn 1 trong 4 đáp án.
5. **Ôn bài học.** Dùng lại câu hỏi cuối chương ở `src/data/lessons/questions/`, chọn từng chương hoặc tất cả.

- Trả lời xong hiện giải thích ngắn và nút mở trang của vùng đó (chế độ 5 thì mở đúng bài, đúng bước).
- Câu sai hỏi lại sớm hơn, câu đúng giãn dần. Tiến độ lưu ở `localStorage`, không cần tài khoản.
- Đổi chương ở chế độ 5 không mất tiến độ chương khác. Kết quả câu hỏi cuối chương trong tab Bài học lưu riêng.
- Chế độ 1–3 sinh câu hỏi từ dữ liệu vùng não, không viết tay.

### Ngôn ngữ và màu
- Lần đầu vào: theo ngôn ngữ trình duyệt, không phải tiếng Việt thì hiện tiếng Anh. Có nút đổi, có ghi nhớ.
- Tên vùng ở bản tiếng Việt kèm tên tiếng Anh: "Hồi hải mã (Hippocampus)".
- **Chỉ có nền tối**, không theo hệ thống, không có nút đổi. Không chớp màu khi tải trang.

## Công nghệ
- React + TypeScript (strict) + Vite. Three.js qua React Three Fiber và drei.
- Vitest + Testing Library cho unit/component, Playwright cho E2E và chụp màn hình.
- Không có backend, không theo dõi người dùng, không cần khoá API.
- Đăng trên GitHub Pages với base path `/open-brain-atlas/`. Dùng hash route để link từng vùng không bị 404.
- Tab chính tải phần 3D theo kiểu lazy. Mô hình GLB được nén, mục tiêu dưới khoảng 10 MB.

## Thiết kế
- Tối giản, thoáng, thân thiện. Não 3D là nhân vật chính, giao diện lùi lại phía sau.
- **Hình ảnh là thứ quan trọng nhất.** Phong cách: nền xanh đậm, vật thể trong suốt phát sáng, có chiều sâu, tín hiệu chạy dọc
  sợi trục. Tự dựng hình, không dùng lại ảnh có bản quyền. Không có đầu người hay hộp sọ.
- **Chuẩn hình ảnh cho mọi bài học, thí nghiệm và animation là cảnh "Cấu tạo neuron" 3D** (chủ dự án rất ưng). Cảnh nào cũng phải đẹp ngang
  cảnh đó, dùng chung `src/features/lessons/stage3d/`. Cảnh có đồ thị hay nhãn vẫn phải dễ đọc, nhưng không được là hình phẳng.
- **Animation phải mượt**: vị trí và tốc độ liên tục, tăng giảm tốc êm, không khựng, vòng lặp không lộ chỗ nối. Chủ dự án tự duyệt chuyển động.
- Ánh sáng mềm, một màu nhấn. Màu các vùng phân biệt được trên nền tối.
- Vài animation bắt mắt là tốt, nhưng mỗi cái phải giúp hiểu hoặc định hướng. Không loè loẹt, không nhồi nhét.
- Khai báo màu, cỡ chữ, khoảng cách bằng token chung, không viết giá trị rải rác.
- Dùng tốt trên điện thoại và bàn phím. Chữ đủ tương phản. Màu không phải tín hiệu duy nhất.

## Nội dung
- Mọi ý khoa học phải có nguồn, và nguồn phải được mở đọc thật trước khi tóm tắt. Không viết theo trí nhớ.
- Không mở được nguồn thì không bịa tóm tắt: thay bằng nguồn khác hoặc bỏ link.
- Chỉ viết tổng quan bằng lời của mình, không chép nguyên văn dài.
- Một vùng não tham gia nhiều chức năng. Tránh kiểu "vùng X = chức năng Y", nhất là với quiz.
- Tiếng Việt viết tự nhiên, không dịch từng chữ. Hai ngôn ngữ phải cùng ý.
- Danh sách link gốc: `docs/source-links.md`.

## Giấy phép
- Chỉ dùng mô hình, ảnh, font có giấy phép cho phép đăng lại công khai. Tự kiểm tra giấy phép tại trang gốc.
- Ghi nguồn, tác giả, giấy phép và những gì đã chỉnh sửa vào `CREDITS.md` và trên web.
- Mã nguồn: MIT. Mô hình 3D giữ giấy phép gốc của nó.

## Quy tắc code
- **Viết test trước**, chạy thấy test fail đúng lý do, rồi mới code cho pass.
- Sửa lỗi thì tái hiện lỗi bằng E2E giống thao tác người dùng thật trước khi sửa.
- Mỗi file code có comment đầu file. Mỗi class và hàm có mô tả mục đích và hành vi.
- Nội dung (vùng não, link, câu hỏi, chữ giao diện) nằm trong file dữ liệu có schema, tách khỏi component.
- Ưu tiên đơn giản, bền, dễ bảo trì. Không thêm thư viện khi chưa thật sự cần.
- Không xoá, bỏ qua hay nới lỏng test để cho qua.

## Kiểm tra bằng mắt (bắt buộc)
- Xong giao diện nào thì chạy web, chụp màn hình bằng Playwright và **mở ảnh ra xem**. Test pass chưa phải là đẹp.
- Xem đủ: Anh/Việt, máy tính 1440px và điện thoại 390px, trạng thái hover/đang chọn/bảng mở.
- Chỉnh từng phần tử: căn lề, khoảng cách, chữ tràn, nhãn đè nhau, tương phản, vùng bấm.
- Với animation, chụp nhiều thời điểm và ở tốc độ chậm.

## Git
- Commit nhỏ, message rõ ràng. **Không bao giờ thêm agent làm co-author.**
- Không commit khoá, token, email cá nhân, đường dẫn máy cá nhân, `node_modules` hay file tạm.

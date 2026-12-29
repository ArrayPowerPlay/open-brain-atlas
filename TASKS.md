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

# Bản 2: đẹp hơn, đủ nền tảng hơn (phiên sau làm)

Chủ dự án đã duyệt hướng này ngày 23/12/2026. Chỗ nào khác với `CLAUDE.md` thì theo phần này, và mục 9 cập nhật lại
`CLAUDE.md` cho khớp. Mục có ghi **(chờ chủ dự án chốt)**: làm xong, tự kiểm tra xong thì báo kèm ảnh; để `[~]` tới khi
chủ dự án duyệt.

## 9. Chốt kế hoạch và nền móng
- [x] Một agent (Opus 5.6, medium) soát lại danh sách chương ở mục 11: có phù hợp với người mới, đủ nền tảng, đúng thứ tự
      không. Được thêm, bớt, gộp, đổi thứ tự. Ghi danh sách cuối cùng và lý do vào `docs/decisions.md`, sửa lại mục 11
- [x] Cập nhật `CLAUDE.md`: 6 tab, "Neuron" thành "Bài học", tab "Thí nghiệm", nền tối mặc định, phong cách phát sáng
- [x] Mở web lần đầu là **nền tối**, không theo hệ thống nữa. Vẫn có nút đổi, có ghi nhớ, không chớp màu
      (sửa cả `index.html` và `src/theme/theme.ts`). Ai đã tự chọn nền sáng thì giữ nguyên
- [x] Đổi tab "Neuron" thành "Bài học" (Lessons). Link cũ tới từng cảnh vẫn phải mở được

## 10. Phong cách hình ảnh
Hướng: nền xanh đậm, vật thể trong suốt phát sáng, có chiều sâu, tín hiệu chạy dọc sợi trục. Tự dựng hình, không dùng lại
ảnh có bản quyền. Không có đầu người hay hộp sọ. Nền sáng vẫn phải đẹp và đọc được.

- [x] Não 3D. **Chủ dự án đã duyệt thiết kế ngày 23/12/2026** và duyệt chuyển động sau khi xem trên web. Giữ mô hình gốc vì nếp nhăn vỏ não đã tốt, chỉnh:
  - [x] Màu và chất liệu: đang giống đất nặn. Màu hài hoà hơn, bề mặt hơi bóng ẩm, có ánh sáng viền
  - [x] Tiểu não: đang giống cục đá, cần nếp mảnh và đều hơn
  - [x] Ranh giới giữa các vùng: còn răng cưa, làm mượt
  - [x] Chất trắng: mép sắc và góc cạnh như giấy nhàu, làm mềm
  - [x] Đốm nhỏ ở mặt dưới não (còn lại từ bản đầu)
  - [x] Nền tối, lúc chọn vùng: phần não còn lại quá chìm, làm thành não thuỷ tinh phát sáng
  - [x] Chế độ "não phát sáng": trong suốt, có tín hiệu chạy bên trong. **Bật sẵn khi mở lần đầu** (chủ dự án chốt 23/12)
- [x] Làm thử cảnh "Cấu tạo neuron" 3D phát sáng, xoay được. **Chủ dự án đã duyệt ngày 23/12/2026**, dùng làm phong cách chung
- [x] Theo phong cách đó, làm 3D cho "Myelin" và "Mạng neuron"
- [x] **Làm trước:** vẽ lại "Truyền tin qua synapse" đẹp ngang cảnh "Cấu tạo neuron" (chủ dự án thấy hình cũ xấu hơn hẳn, 23/12)
- [x] Vẽ lại các cảnh cần đọc nhãn, ion, đồ thị (điện thế hoạt động, kích thích/ức chế, LTP/LTD, STDP, dopamine):
      vẫn dễ đọc, nhưng phải đẹp ngang cảnh "Cấu tạo neuron": có khối, ánh sáng, nền sâu (chủ dự án chốt: chuẩn chung cho mọi bài học)
- [x] (chủ dự án xem bản trên web và thấy ổn, 25/12) Animation mượt là điều kiện bắt buộc, chủ dự án tự duyệt chuyển động. Đã đo trên card thật (Intel UHD, Chromium trong WSL, trang trống cũng chỉ 36–51 hình/giây): bài học và thí nghiệm 30–48 hình/giây ở cỡ máy tính, 46–60 ở cỡ điện thoại
- [x] Bản nhẹ cho máy yếu và điện thoại: `brain-medium.glb`, 1,17 MB thay vì 3,61 MB, dưới 300 nghìn tam giác mỗi khung thay vì 800 nghìn. Não 3D trên cùng máy: cỡ điện thoại 31–38 lên 43–50 hình/giây, cỡ máy tính 25–29 lên 34–41

## 11. Tab "Bài học": 4 chương, 25 cảnh (đã chốt, chi tiết ở `docs/lessons-plan.md`)
Mỗi cảnh theo đủ yêu cầu của cảnh neuron trong `CLAUDE.md`: phát/dừng, thanh tốc độ, giải thích ngắn, ghi chỗ đơn giản hoá,
nguồn đã mở đọc thật, song ngữ. Agent khác với agent viết soát lại nội dung khoa học.

| Chương | Các cảnh theo thứ tự (★ đã có) |
|---|---|
| 1. Tế bào não | Cấu tạo neuron★; các loại neuron; điện thế hoạt động★; myelin★; tế bào thần kinh đệm |
| 2. Kết nối và học | Synapse★; kích thích/ức chế★; các chất dẫn truyền chính; mạng neuron★; LTP/LTD★; Hebb/STDP★; dopamine★ |
| 3. Cảm nhận và cử động | Phản xạ; bản đồ não và các đường nối; chạm và đau; nhìn; nghe và hiểu lời nói; cử động tay; tiểu não và học động tác |
| 4. Não trong đời sống | Trí nhớ; khi ta sợ; chú ý và quyết định; giấc ngủ; não thay đổi theo tuổi; khi não gặp trục trặc |

- [x] Khung chung để diễn cảnh trên não 3D, thử bằng "Bản đồ não" và "Chạm và đau"
- [x] Giao diện chia chương, gắn 9 cảnh cũ vào chương 1 và 2. **Chủ dự án đã duyệt ngày 23/12/2026**
- [x] Các cảnh mới của chương 1 và 2
- [x] Chương 3, diễn trên não 3D
- [x] Chương 4, diễn trên não 3D. Phần bệnh chỉ để hiểu biết, không chẩn đoán hay khuyên chữa trị
- [x] Vài câu quiz cuối mỗi chương

## 12. Lộ trình cá nhân (nằm trong tab "Bài học", không làm tab riêng)
Không tài khoản, không máy chủ. Tiến độ lưu bằng `localStorage` trên trình duyệt của từng người, như quiz đang làm.
**Không dùng `sessionStorage`** vì đóng tab là mất.

- [x] Đánh dấu cảnh đã xem, tiến độ từng chương, nút "Học tiếp" về đúng chỗ đang dở
- [x] Lần đầu hỏi 1–2 câu, bỏ qua được (muốn tìm hiểu gì, đã biết tới đâu), để gợi ý nên bắt đầu ở đâu
- [x] Gợi ý ôn lại theo vùng và chủ đề hay trả lời sai ở quiz, kèm lý do vì sao gợi ý
- [x] Mọi cảnh luôn mở tự do, lộ trình chỉ gợi ý chứ không khoá
- [x] Tự lưu tiến độ vào `localStorage`, người dùng không phải bấm gì. Có nút xoá tiến độ, nói rõ tiến độ chỉ nằm trên máy này.
      **Không làm** xuất/nhập tiến độ bằng file (chủ dự án đã quyết)
- [x] Dữ liệu lưu có số phiên bản; dữ liệu hỏng hoặc trình duyệt chặn lưu thì web vẫn chạy. Không làm mất tiến độ quiz đang có

## 13. Tab "Thí nghiệm" (Lab)
Người xem tự chỉnh và thấy kết quả ngay. Agent làm phần này **được tự thiết kế và thêm thí nghiệm theo ý mình** nếu hợp lý,
đúng khoa học và có nguồn. Trước khi code, ghi thiết kế ngắn vào `docs/decisions.md`.

- [x] Danh sách gốc:
  - [x] **Khi bạn...** sợ, đọc, ngủ, nhớ lại, chơi đàn: các vùng sáng lần lượt trên não 3D. Ghi rõ đây là hình minh hoạ,
        cả não vẫn luôn hoạt động
  - [x] **Kích thích neuron:** kéo độ mạnh, xem khi nào nó phát tín hiệu
  - [x] **Bỏ myelin:** xem tín hiệu chậm lại hoặc tắt
  - [x] **Dạy hai neuron:** đổi thứ tự phát tín hiệu, xem kết nối mạnh lên hay yếu đi
- [x] Thí nghiệm agent tự đề xuất thêm
- [x] Tăng tính tuỳ biến để thu hút người dùng. Gợi ý, agent chọn cái hợp lý: chỉnh nhiều thông số cùng lúc, tự nối một
      mạng neuron nhỏ, so sánh hai thiết lập cạnh nhau, thử thách nhỏ, có mẫu sẵn và nút đặt lại, chia sẻ thiết lập bằng link
- [x] Mỗi thí nghiệm có câu "Thử xem", giải thích điều vừa xảy ra, và link tới bài học liên quan

## 15. Tab "Lịch sử" (History): con người đã hiểu về bộ não như thế nào
Chủ dự án yêu cầu ngày 23/12/2026. Dòng thời gian các mốc của khoa học về bộ não, từ thời cổ đại tới nay.

- [x] Chọn khoảng 18–24 mốc, có cả ý tưởng đúng, sai và nửa đúng nửa sai. Không chỉ kể về phương Tây hay về các "thiên tài" đơn lẻ
- [x] Mỗi mốc có: năm, tên, mô tả ngắn, **ảnh** (giấy phép cho đăng lại, ghi nguồn và tác giả), **link** bài báo gốc hoặc bài tổng quan, blog, video
- [x] Mỗi mốc có **nhận xét**: khi đó họ đúng ở đâu, sai ở đâu, ngày nay hiểu thế nào. Có nhãn: đúng / đúng một phần / sai / còn tranh luận
- [x] Nối tới vùng não 3D và bài học liên quan
- [x] (chủ dự án xem bản trên web và thấy ổn, 25/12) Giao diện dòng thời gian phát sáng, đẹp ngang các tab khác, animation mượt. Lọc theo thời kỳ hoặc theo nhãn đúng/sai
- [x] Thanh điều hướng vẫn gọn khi có 7 tab, nhất là trên điện thoại
- [x] Agent khác với agent viết soát lại nội dung và giấy phép ảnh

## 14. Hoàn thiện bản 2
- [x] Soát thiết kế đủ 7 tab, sửa hết lỗi nặng và vừa
- [x] Toàn bộ test, lint, build đều qua (6531b78, Actions xanh); đo lại tốc độ tải trên web thật, 9 Mbit/s: 3,54 MB, giao diện hiện sau 0,6 giây, não đứng yên sau 4,4 giây (máy tính) và 4,3 giây (điện thoại)
- [x] Cập nhật README, ảnh chụp, `CREDITS.md`
- [x] (chủ dự án đã xem 25/12, góp ý nằm ở mục 16) Đăng, xem bản trên web, rồi báo chủ dự án kèm ảnh để **chốt và sửa lần cuối**. Đã đăng và đã xem đủ 7 tab

## 16. Bản 3: góp ý của chủ dự án (chốt ngày 25/12/2026, phiên sau làm)
Chủ dự án đã xem bản 2 trên web: ngoài các điểm dưới đây thì ổn, câu chữ hiện tại giữ nguyên. Ảnh góp ý nằm trên máy này ở `screenshots/v3-gop-y/`.
Làm đúng thứ tự, mỗi phần xong thì đăng. Chỗ nào khác với `CLAUDE.md` thì theo mục này.

### 16.1 Bỏ hẳn nền trắng (chủ dự án đã đồng ý)
Lý do: đang chạy animation ở "Bài học" hoặc "Thí nghiệm" mà đổi màu thì hình bị loé trắng (ảnh 3), và nền trắng không thêm lợi ích gì.
- [x] Chỉ còn nền tối. Gỡ nút đổi màu, token và nhánh code của nền sáng, chữ giao diện và test liên quan. Test của riêng nền sáng thì xoá cùng tính năng; test hành vi khác đang
      chạy trên nền sáng (ví dụ đo màu não ở Quiz) thì chuyển sang nền tối, không bỏ
- [x] Ai từng chọn nền sáng (`oba-theme` trong `localStorage`) thì mở ra là nền tối, không lỗi, không chớp màu khi tải trang (`index.html`)
- [x] Sửa `CLAUDE.md` và skill `glowing-3d-scene` cho khớp (bỏ yêu cầu "nền sáng vẫn phải đẹp", "sáng/tối" khi kiểm tra); chụp lại ảnh README nếu có ảnh nền sáng (không có ảnh nền sáng; đã chụp lại vì ảnh cũ còn nút đổi màu)

### 16.2 Vẽ lại hai bàn tay
- [x] "Chạm và đau" (`scenes/insets/TouchHand.tsx`, ảnh 1): bàn tay đang ghép từ các ống quanh một khối vuông nên trông dị. Vẽ thành một hình liền: ngón có độ dài và độ thuôn
      đúng, có khớp, ngón cái mọc ra từ gốc bàn tay, cổ tay liền. Vẫn là tay trái nhìn từ mu bàn tay; đường thần kinh, thụ thể ở đầu ngón, chỗ gai đâm phải khớp hình mới
- [x] "Cử động bàn tay" (`scenes/insets/GripHand.tsx`, ảnh 2): vẽ lại cùng kiểu, thêm ngón cái (đang thiếu), tay nắm quanh cốc tự nhiên từ lúc mở tới lúc đóng.
      Đầu dây thần kinh và sợi cơ ở dưới phải có nhãn Việt/Anh và cho thấy chúng thuộc về bàn tay
- [x] Rà các hình phụ khác (`insets/`) xem có chỗ nào sai hình tương tự. Xem ảnh nhiều thời điểm ở 1440px và 390px

### 16.3 Bài đọc đầy đủ dưới mỗi bài học
Chủ dự án thấy nội dung quá ngắn, "không học được gì" (ví dụ giấc ngủ REM chỉ có hai câu). Thứ tự trang mới:
video và các bước ngắn (giữ đơn giản như bây giờ) → **"Tìm hiểu kỹ hơn"** (mới) → "Đã đơn giản hoá" → "Đọc thêm".
- [x] Bài đọc dài **500–900 chữ mỗi ngôn ngữ**, chia mục nhỏ. Không viết dài hơn: ai muốn sâu nữa thì đọc paper đã gắn link ở "Đọc thêm"
- [x] Nội dung nằm trong file dữ liệu có schema, có test giữ độ dài và đủ hai ngôn ngữ. Chữ dễ đọc trên nền tối: đủ tương phản, cỡ chữ và giãn dòng thoáng, dòng không quá dài
- [x] Mọi ý khoa học có nguồn đã mở đọc thật, ghi nguồn theo từng mục. Agent khác soát lại (chủ dự án không phải người trong ngành nên không tự soát được). Giọng văn theo
      `.work/writing-style.md`
- [x] **Làm mẫu bài "Não làm gì khi ngủ" trước**, gồm: một đêm ngủ diễn ra thế nào, ngủ sâu, giấc ngủ REM (não và cơ thể lúc đó, vì sao hay mơ, vì sao cơ bị chặn), giấc ngủ và
      trí nhớ, điều khoa học còn chưa chắc. **(đã đăng; chủ dự án xem và cho làm tiếp 25/12)**
- [x] 24 bài còn lại, theo từng chương, sau khi bài mẫu được duyệt

### 16.4 Bấm từ khó hiện nghĩa (chủ dự án giao agent quyết, đã chọn làm)
- [x] Từ khó có gạch chân chấm, bấm vào hiện 1–2 câu giải thích, kèm link tới vùng não nếu có. Mỗi bài chỉ đánh dấu lần đầu từ xuất hiện. Dùng được bằng bàn phím và điện thoại
- [x] Danh sách từ nằm trong một file dữ liệu song ngữ có nguồn, dùng chung cho mọi bài. Làm cùng bài mẫu 16.3. Cần có ít nhất: "thuỳ đảo", "vỏ não hồi đai", "cầu não",
      "hành não", "não giữa", "vỏ não thị giác sơ cấp"

## Việc tiếp theo (ghi 26/12/2026, phiên sau làm từ đây)
Bản 3 (mục 16) đã xong, đã lên web và được chủ dự án duyệt: 25 bài đọc, bố cục bài đọc, bàn tay cầm cốc, 39 từ khó. Chủ dự án giao phiên sau các việc A đến H; nên làm theo thứ tự đó:

### A. Đối chiếu thuật ngữ tiếng Việt với tài liệu y khoa tiếng Việt
Lý do: nội dung khoa học đã đối chiếu nguồn, nhưng phần lớn nguồn là tiếng Anh. Tên gọi tiếng Việt chưa được đối chiếu với sách hay từ điển y khoa nào.
- [x] Lập bảng thuật ngữ đang dùng (vùng não, tế bào, tín hiệu, chất, bệnh) từ `src/data/glossary/terms.ts`, `src/data/regions/`, bài học, bài đọc, quiz, thí nghiệm, lịch sử, sự thật và giao diện
- [x] Đối chiếu từng từ với ít nhất hai tài liệu tiếng Việt đáng tin (giáo trình giải phẫu hay sinh lý của trường y, từ điển y khoa, trang bệnh viện hay Bộ Y tế). Phải mở đọc thật, ghi vào `docs/link-check.md`; không kết luận theo trí nhớ
- [x] Xem kỹ các từ có nhiều cách gọi: sợi nhánh / đuôi gai; hạch nền / nhân nền; hạch hạnh nhân / thể hạnh nhân; synapse / khớp thần kinh / xi-náp; tế bào đệm / tế bào thần kinh đệm; hành não / hành tuỷ; vỏ thính giác / vỏ não thính giác (trên web đang lẫn cả hai). Cột "cách gọi khác" này ghi theo trí nhớ, cũng phải kiểm
- [x] Từ chưa chuẩn thì sửa ở mọi nơi, một khái niệm dùng một tên. Từ đúng nhưng có tên khác phổ biến thì ghi thêm trong khung nghĩa ("còn gọi là...")
- [x] Vẫn ưu tiên dễ hiểu: hai từ cùng đúng thì chọn từ người mới dễ hiểu hơn. Lý do ghi vào `docs/decisions.md`

### B. Đổi thanh tốc độ bài học từ 0.1×–1× thành 0.5×–2× (chủ dự án yêu cầu 26/12)
- [x] `MIN_SPEED` và `MAX_SPEED` trong `src/features/lessons/clock/clock.ts`. Mặc định vẫn là 1×: `LessonsPage.tsx`, `createClock` và `clampSpeed` đang lấy `MAX_SPEED` làm tốc độ thường, phải tách thành hằng số riêng (`NORMAL_SPEED = 1`), nếu không bài sẽ tự chạy ở 2×
- [x] Bước của thanh trong `Controls.tsx`: gợi ý 0.25 (0.5, 0.75, 1, 1.25, 1.5, 1.75, 2) để dễ kéo về đúng 1×. Xem chữ "0.75×" có làm chật hàng nút trên điện thoại và cửa sổ thấp không
- [x] Test: sửa trước, thấy trượt rồi mới đổi code. Các test đang kéo tốc độ về 0.1–0.4: `clock.test.ts`, `LessonsPage.test.tsx`, `lessons.spec.ts`, `pathway.spec.ts` và các `lessons-3d*.spec.ts`. Test 3D nào cần cảnh gần như đứng yên thì dùng tạm dừng, đừng nới mức kiểm
- [x] Xem chuyển động ở 2×: có giật hay quá nhanh để kịp đọc không, nhất là các cảnh có xung chạy
- [x] Sửa chữ mô tả: `CLAUDE.md` (mục Bài học), `README.md` (cả hai ngôn ngữ), câu giới thiệu `lessons.intro` ở `vi.ts` và `en.ts` (đang chỉ nói "quay chậm")

### C. Trang "Từ điển não" (chủ dự án chọn 26/12)
- [x] Gom mọi từ khó trong `src/data/glossary/terms.ts` (hiện 39 từ) vào một trang: tìm được, có nghĩa, tên gọi khác, nguồn, link tới vùng não và bài học liên quan. Có link riêng cho từng từ. Làm sau mục A để dùng tên đã chuẩn
- [x] Chọn chỗ đặt sao cho menu không chật (đang có 7 tab, điện thoại có nút "Thêm"); ghi lý do vào `docs/decisions.md`

### D. Gạch chân từ khó ở các tab khác (chủ dự án chọn 26/12)
- [x] Hiện chỉ Bài học dùng `MarkedText`. Mở rộng sang Thí nghiệm, Lịch sử, Sự thật & hiểu nhầm, bảng thông tin vùng não và Tài liệu nếu hợp. Giữ quy tắc: chỉ gạch lần đầu, tối đa 9 từ khác nhau mỗi trang hoặc mỗi mục, từ đã giải thích tại chỗ thì không gạch
- [x] Không gạch chân trong câu hỏi và đáp án quiz, vì có thể lộ đáp án

### E. Chế độ "Ôn bài học" trong tab Quiz (chủ dự án chọn 26/12)
- [x] Tab Quiz hiện chỉ hỏi về vùng não. Thêm chế độ thứ 5 dùng lại câu hỏi cuối chương ở `src/data/lessons/questions/`, chọn được theo chương hoặc tất cả. Trả lời xong hiện giải thích và link về bài học
- [x] Câu sai hỏi lại sớm hơn, dùng chung cách giãn câu của Quiz. Tiến độ lưu ở `localStorage`, không làm hỏng tiến độ cũ. Kiểm xem số câu có đủ để ôn không; viết thêm câu nào thì câu đó phải có nguồn
- [x] Cập nhật mục Quiz trong `CLAUDE.md` và `README.md`

### F. Nối Não 3D sang Bài học (chủ dự án đồng ý 26/12)
- [x] Bảng thông tin vùng não (`src/features/brain/panel/`) có mục "Vùng này có trong bài: ...", tối đa 3 bài, bấm là mở bài. Dùng `REGION_LESSON_LINKS` trong `src/data/lessons/regionLinks.ts` (đã có 18/20 vùng). Vùng chưa có bài thì không hiện mục này
- [x] Dữ liệu nối viết trước khi có đủ bài đọc: soát lại cho khớp, bài nói nhiều nhất về vùng đứng đầu. Xem trên điện thoại bảng có bị dài quá không

### G. Ảnh xem trước khi gửi link (chủ dự án đồng ý 26/12)
- [x] Thêm thẻ Open Graph và Twitter vào `index.html`: tên web, câu giới thiệu, ảnh (địa chỉ tuyệt đối, khoảng 1200×630, nhẹ). Ảnh chụp từ mô hình não phát sáng của mình, không có chữ quá nhỏ
- [x] Web dùng hash route nên mọi link hiện chung một ảnh và một câu; chấp nhận, không đổi cách làm link. Test thẻ có đủ và ảnh có thật; sau khi đăng thì mở ảnh trên web thật

### I. Thêm câu hỏi ôn bài (chủ dự án chọn 26/12, xong 29/12)
- [x] Mỗi chương chỉ có 5 câu (20 câu cho 25 bài), chơi hai lượt là thuộc đáp án thay vì nhớ bài. Viết thêm vào `src/data/lessons/questions/` để mỗi bài có 2–3 câu, hai ngôn ngữ cùng ý, mỗi câu dẫn về đúng bài và đúng bước
- [x] Hỏi điều bài học thật sự nói, đáp án sai phải hợp lý và có giải thích ngắn. Ý khoa học lấy từ nguồn đã có của bài; ý mới thì mở đọc nguồn rồi ghi vào `docs/link-check.md`
- [x] Bộ câu này dùng chung cho "Ôn bài học" (tab Quiz) và câu hỏi cuối chương (tab Bài học). Quyết định cuối chương hỏi mấy câu, đừng để dài; tiến độ và kết quả đã lưu của người xem không được mất

### K. Thêm từ vào Từ điển não (chủ dự án chọn 26/12, xong 29/12)
- [x] Gợi ý: não thất, thể chai, chất trắng, chất xám, tế bào hình sao, LTP, STDP, fMRI, EEG. Tìm thêm từ khó khác đang xuất hiện nhiều trên web mà chưa có nghĩa
- [x] Mỗi từ: nghĩa ngắn dễ hiểu ở hai ngôn ngữ, ít nhất hai nguồn mở đọc thật, nhóm, bài học liên quan (`lessonLinks.ts`), vùng não nếu có. Tên tiếng Việt đối chiếu tài liệu y khoa tiếng Việt như mục A
- [x] Giữ quy tắc gạch chân (tối đa 9 từ mỗi mục, hai ngôn ngữ gạch cùng một từ); xem lại các trang đang gần đủ 9 từ

### L. Lối về vùng não từ bài học (chủ dự án chọn 29/12)
- [x] Bài học mở từ bảng vùng não có link về lại vùng đó: ở menu bên cạnh hình (điện thoại: ngay dưới hình) và ở cuối bài

### Ý đã đề xuất, chủ dự án đã bỏ (29/12, đừng làm)
- Link góp ý ở cuối bài, một ô tìm chung cho cả web, nhớ tốc độ bài học cho lần sau, ảnh não tĩnh trong lúc chờ hình 3D, dùng được khi mất mạng

### H. Xem còn gì nên làm thêm hay sửa thêm
- [x] Dùng thử cả web như một người mới (đủ 7 tab, Việt và Anh, máy tính và điện thoại), ghi lại chỗ khó hiểu, xấu, chậm hay lỗi. Lỗi rõ ràng thì sửa luôn; ý tưởng mới thì xếp theo mức đáng làm rồi hỏi chủ dự án trước
- [x] Đọc lại tiếng Việt: chỗ nào nghe như dịch, dài dòng hoặc còn từ khó chưa có nghĩa. Không đổi câu chữ các bước mà chủ dự án đã duyệt nếu chỉ vì sở thích; sai thuật ngữ thì sửa và báo lại
- [x] Chạy thử trên Firefox và WebKit (nhân của Safari) bằng Playwright. Không thay được iPhone thật; chủ dự án không có iPhone và chấp nhận điều đó
- [x] Xem lại các điểm nhỏ ngay dưới đây

**Điểm nhỏ đã biết, chưa sửa:** laptop yếu có màn hình thường không được giảm tải thêm; máy ở chế độ tiết kiệm pin 30 hình/giây thì hình kém nét hơn; trên máy rất chậm, đốm tín hiệu ở tab Lịch sử nằm sai chỗ hơn một giây lúc mới mở. Chưa kiểm được: điện thoại thật, Safari thật (đã thử nhân WebKit và Firefox trên Linux ngày 27/12).

**Lưu ý khi chạy kiểm tra:** việc nặng đi qua `.work/tools/slot.sh` và đặt `timeout` bên trong nó. Khi máy quá tải, vài unit test (`gliaStage`, `HistoryPage`,
`dopamineStage`) có thể quá 5 giây; chạy lại riêng thì qua, đừng nới test.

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
- 23/12: Đã bàn và ghi kế hoạch bản 2 (mục 9–14). Chưa sửa code. Phiên sau bắt đầu từ mục 9.
- 23/12 14:40: Chốt 4 chương, 25 cảnh (`docs/lessons-plan.md`), cập nhật `CLAUDE.md`. Đang làm: nền tối và đổi tên tab. Tiếp theo: não 3D và cảnh mẫu "Cấu tạo neuron".
- 23/12 15:05: Xong mục 9 (nền tối, tab "Bài học", danh sách chương). Hình khối não 3D mới đã làm xong, chưa đưa vào web. Đang làm: chất liệu và chế độ não phát sáng; cảnh mẫu "Cấu tạo neuron" 3D. Tiếp theo: gửi ảnh chủ dự án chốt.
- 23/12: Chủ dự án duyệt cảnh mẫu "Cấu tạo neuron" 3D. Đang làm: chất liệu não 3D và não phát sáng; khung chia chương. Tiếp theo: tab Thí nghiệm, "Myelin" và "Mạng neuron" 3D.
- 23/12: Chủ dự án duyệt trang tổng quan "Bài học". Đang dựng lại 6 cảnh cũ bằng 3D (synapse, điện thế hoạt động, myelin, mạng neuron, kích thích/ức chế, dopamine) và hoàn thiện não 3D phát sáng.
- 23/12 17:08: Khung chia chương xong, chờ nốt E2E rồi đăng. Não 3D phát sáng gần xong. Đang dở trong các worktree: 6 cảnh 3D và tab Lịch sử. Tiếp theo: đăng khung chương, chốt não 3D, hoàn thiện từng cảnh 3D (synapse trước).
- 23/12 18:48: Đã đăng khung chia chương (c4bef36), CI xanh. Tạm dừng vì hạn mức phiên 98%, hẹn chạy tiếp 19:05. Đang dở: synapse 3D (gần xong), não 3D phát sáng (kiểm tra), điện thế hoạt động 3D, dữ liệu tab Lịch sử, đốm sáng lệch sợi trục ở trang Bài học trên điện thoại. Tiếp theo: làm nốt các phần này rồi ghép từng cảnh, sau đó myelin, mạng neuron, kích thích/ức chế, dopamine.
- 23/12 19:20: Chủ dự án duyệt thiết kế não 3D và chốt "Não phát sáng" bật sẵn khi mở lần đầu. Đã đăng bản sửa đốm sáng (1618e73). Đang làm: não 3D, synapse, điện thế hoạt động, soát nội dung tab Lịch sử.
- 23/12 20:08: Đã đăng "Điện thế hoạt động" 3D (bc9af78), CI xanh, đã mở bản trên web. Tạm dừng vì hạn mức phiên 98%, hẹn 00:05 chạy tiếp. Đang dở (xem progress trong `.work/`): não 3D với "Não phát sáng" bật sẵn, synapse 3D, soát nội dung tab Lịch sử. Tiếp theo: ghép các phần đó, rồi myelin, mạng neuron, kích thích/ức chế, dopamine (mỗi lúc 2–3 agent), sau đó giao diện tab Lịch sử.
- 23/12 22:15: Tài khoản khác tiếp quản. Não 3D bản 2 đã qua đủ kiểm tra (1495 unit, E2E brain/quiz/shell/webgl cả hai cỡ), đã đăng. Synapse 3D xong, đang ghép. Tab Lịch sử: dữ liệu đã soát, chưa có giao diện.
- 23/12 22:40: Synapse 3D xong (f2f15f3). CI trượt một test não 3D trên điện thoại vì máy GitHub có 4 nhân nên bắt đầu ngay ở mức nhẹ; đã tái hiện và cho test giả lập máy mạnh. Đang làm: myelin, mạng neuron, kích thích/ức chế. Tiếp theo: dopamine, giao diện tab Lịch sử.
- 23/12 23:05: Đã đăng não 3D bản 2 và Synapse 3D (9322424), chủ dự án xem trên điện thoại và **duyệt cả hình lẫn chuyển động**. Yêu cầu thêm: đưa nút "Não phát sáng" sang bên trái cho dễ bấm. Mạng neuron 3D xong, nằm ở worktree `fixes` (6c59102), chờ gộp kiểm tra. Đang làm: myelin, kích thích/ức chế, dopamine.
- 23/12 23:25: Mạng neuron 3D và Myelin 3D xong, 1614 unit, E2E máy tính 195 và điện thoại 157 qua; push để đăng. Ý "neuron nhiều hình dạng, sợi trục chia nhánh" đã đối chiếu với UTHealth chương 8. Đang làm: kích thích/ức chế, dopamine, nút "Não phát sáng" sang trái.
- 24/12 00:00: Mạng neuron và Myelin đã lên web. Kích thích/ức chế 3D và Dopamine 3D xong: 1650 unit, E2E máy tính 204, điện thoại 166, không trượt; push để đăng. Test trên GitHub chia 4 phần mỗi cỡ vì phần chậm nhất đã mất 16/20 phút. Còn nút "Não phát sáng" sang trái (worktree `ui`), rồi tới tab Lịch sử và LTP/LTD, Hebb/STDP 3D.
- 24/12 00:15: Kích thích/ức chế và Dopamine đã lên web, đã mở xem, không lỗi. Nút "Não phát sáng" chuyển sang trái, dưới ô tìm kiếm: push để đăng. Tiếp theo: giao diện tab Lịch sử, LTP/LTD và Hebb/STDP 3D.
- 24/12 07:05: Nút "Não phát sáng" bên trái đã lên web (b77edce). Phiên bàn giao lúc 00:26 bị kẹt ở hộp xin quyền nên đêm qua không làm thêm được gì. Đang làm: giao diện tab Lịch sử, LTP/LTD 3D, Hebb/STDP 3D.
- 24/12 08:35: Chủ dự án viết skill `glowing-3d-scene` và cho dùng thêm agent Gemini. Tab Lịch sử: giao diện xong, đang kiểm tra. LTP/LTD, Hebb/STDP 3D: code xong, còn vòng ảnh. Đang dở: khung não 3D + "Bản đồ não", các loại neuron, tế bào thần kinh đệm, phản xạ, lộ trình cá nhân. Chuyển tài khoản vì hạn mức phiên 94%.
- 24/12 09:25: Tab Lịch sử đã lên web (137df87), Actions xanh cả 8 phần, chờ chủ dự án duyệt chuyển động. Chủ dự án dặn ngừng tài khoản này (hạn mức tuần 76%). Dở trong worktree, chưa ghép: LTP/LTD 3D (hình đạt, còn E2E), Hebb/STDP 3D (còn vòng ảnh cuối, E2E), khung não 3D + "Bản đồ não" (đã chạy, còn chỉnh hình), các loại neuron, glia, phản xạ, lộ trình cá nhân.
- 24/12 14:35: LTP/LTD 3D, Hebb/STDP 3D (cả 9 cảnh cũ đều đã 3D) và lộ trình cá nhân đã ghép, push để đăng. Lint, build, 2051 unit qua; điện thoại trượt 1 test vì vệt sáng dừng sai nút, đã sửa và chạy lại qua; máy tính chưa chạy trọn vì máy quá tải (các test hết 30 giây), GitHub chạy lại trọn bộ. Đang dở trong worktree: khung não 3D và Bản đồ não, phản xạ, chương 3, các chất dẫn truyền và chương 4, tab Thí nghiệm, glia, các loại neuron. Đã có bản soát khoa học 4 cảnh mới.
- 24/12 22:25: Bản 6a4b6a0 (LTP/LTD, Hebb/STDP 3D, lộ trình) đã lên web, đã mở xem trên web thật. Tab Thí nghiệm với ba thí nghiệm đầu đã ghép, push để đăng: lint, build, 2179 unit qua; E2E của tab và các cảnh dùng chung qua trên cả hai màn hình (một test hết giờ khi máy bận, chạy lại riêng qua). "Khi bạn..." làm sau.
- 24/12 22:35: Đợt ghép hai: khung bài học trên não 3D và "Bản đồ bộ não", "Phản xạ", "Neuron có nhiều hình dạng", "Tế bào thần kinh đệm", câu hỏi cuối chương 1 và 2. Lint, build, 2374 unit qua; E2E của phần mới qua trên cả hai màn hình; đã sửa khung hình cảnh phản xạ trên điện thoại và bố cục xoay ngang ở cảnh cuối chương. Tab Thí nghiệm (2c877e5) đã lên web, đã mở xem trên web thật. Đang dở: chương 3 và 4, "Khi bạn...", vỏ não mịn hơn trên điện thoại.
- 24/12 23:40: Đợt hai (f7a7465) đã lên web, đã mở xem trên web thật. Đợt ba: 6 cảnh của chương 4 và "Các chất dẫn truyền", vỏ não mịn hơn trên điện thoại. Lint, build, 2573 unit qua. Còn: 5 cảnh chương 3, "Khi bạn...", câu hỏi cuối chương 3 và 4, soát thiết kế cuối (mục 14).
- 24/12 23:55: Xong thí nghiệm "Khi bạn...". Đang chạy song song: chương 3, câu hỏi cuối chương 3 và 4, soát thiết kế. Việc còn lại xem mục "Việc tiếp theo" ở trên.
- 25/12 07:35: Web đăng lại được: test trên GitHub chia đều thành 18 phần, phần chậm nhất khoảng 8 phút (trước vượt 20 phút nên bị huỷ). Đã lên web và đã mở xem: chương 4, "Các chất dẫn truyền", "Khi bạn...", toàn bộ chữ Việt và Anh viết lại cho tự nhiên (a718286, agent khác đã soát nghĩa), thiết kế 7 tab (b82c652). Đã sửa lỗi địa chỉ bị ghi đè ở tab Thí nghiệm. Quy ước viết: `.work/writing-style.md`. Tạm dừng vì hạn mức phiên 92%.
- 25/12 10:20: Chương 4 nhẹ hơn trên điện thoại (cả 6 cảnh dưới 150 nghìn tam giác), đã lên web và đã mở xem (8b47aef). Xong thí nghiệm "Tự nối mạng neuron", đang đăng. Đang làm: ghép chương 3, sửa cơ chế tự giảm độ nét của cảnh 3D khi máy chậm. README và CREDITS mới viết xong trong worktree `docs2`, chờ ghép cuối cùng cùng ảnh mới.
- 25/12 10:40: Ghép chương 3 (đủ 25 cảnh) và câu hỏi cuối chương 3, 4. Cảnh 3D của mọi bài học và thí nghiệm trước đây chỉ vẽ một trên hai khung hình (khoảng 30 hình/giây dù máy mạnh), nay vẽ đủ; máy chậm thì tự giảm độ nét. Còn: mép vùng hơi rách ở nền sáng ("Chạm và đau", "Cử động bàn tay", "Học một động tác"), đo trên card thật, README và ảnh.
- 25/12 10:50: Chương 3, câu hỏi cuối chương 3 và 4, bản vẽ đủ khung hình đã lên web (c661911), Actions xanh; đã mở 5 cảnh mới và trang câu hỏi trên web thật, không lỗi. README, ảnh và CREDITS mới: push cùng dòng này. Bản sửa mép vùng não đã qua test trong worktree `edges`, chưa soát, chưa ghép. Chủ dự án dặn dừng ở đây, phiên sau làm tiếp từ "Việc tiếp theo". Hạn mức phiên 81%.
- 25/12 12:15: Ghép bản sửa mép vùng não bị rách (c19a1f9). Chủ dự án hỏi chữ đã dễ hiểu cho người thường chưa: soát lại chữ của 25 cảnh, câu hỏi cuối chương và 5 thí nghiệm, giải thích từ khó ngay tại chỗ, đổi tên cảnh thành "Xung điện (điện thế hoạt động)" (6531b78). Actions xanh cả hai lần. Đã mở web thật xem đủ 7 tab, sáng/tối, Việt/Anh, máy tính/điện thoại: không lỗi, không tràn. Chưa đo được khung hình trên card thật. Chủ dự án bỏ mốc dừng 90% hạn mức phiên.
- 25/12 13:20: Đo trên card thật thấy Não 3D chậm vì 800 nghìn tam giác mỗi khung. Thêm bản mô hình nhẹ cho điện thoại và máy yếu; máy mạnh giữ nguyên. Lint, build, 3056 unit qua, E2E quiz/webgl/shell qua. Lúc đổi mô hình trên card thật độ sáng không nhảy. Dừng vì hết hạn mức phiên.
- 25/12: Bản não nhẹ (217bdb0) đã lên web, Actions xanh. Chủ dự án xem bản 2, thấy ổn, góp ý và chốt mục 16 (bỏ nền trắng, vẽ lại hai bàn tay, bài đọc 500–900 chữ, bấm từ khó). Chưa sửa code, phiên sau làm.
- 25/12 15:35: Bỏ nền trắng (16.1): lint, build, unit qua; hình trên nền tối trùng khít bản cũ. Đang làm: hai bàn tay (hình xong, chờ test), bài đọc mẫu về giấc ngủ (đã soát khoa học, đang sửa), hai lỗi nhỏ và ghi nhớ mức chất lượng (agent Gemini). Chủ dự án cho dùng hết hạn mức tuần này.
- 25/12 15:45: Bỏ nền trắng (86d1f8a) đã lên web, Actions xanh, đã mở 8 trang trên web thật ở hai cỡ màn hình, cả khi trình duyệt còn nhớ nền trắng: nền tối, không lỗi. Ghi nhớ mức chất lượng của não 3D: đã ghép, push cùng dòng này.
- 25/12 15:55: Sửa hai điểm nhỏ đã biết: quiz trên điện thoại không về đúng đầu trang khi bấm tiếp lúc trang còn đang cuộn êm (đã tái hiện 5/5, sửa xong 40/40 qua), và hàng nút ở "Tự nối mạng neuron" nằm gọn một hàng khi xoay ngang.
- 25/12 16:10: Vẽ lại hai bàn tay và hình tai (16.2), đã xem đủ 11 hình phụ ở 390px: ổn. Lint, build, unit của bài học qua; E2E bốn bài liên quan qua ở hai cỡ. Đang làm: bài đọc mẫu về giấc ngủ và bấm từ khó.
- 25/12 16:30: Xong bài đọc mẫu "Não làm gì khi ngủ" (866 chữ Việt, 759 chữ Anh, đã soát khoa học và sửa) và bấm từ khó (24 từ, dùng cho mọi bài). Cảnh 3D nay tạm dừng khi người xem cuộn xuống đọc. Chụp lại ảnh README. Tiếp theo: chờ duyệt bài mẫu.
- 25/12 19:20: GitHub Actions chặn được lỗi thật: xoay ngang điện thoại thì bài học không tự chạy (do phần tạm dừng khi khuất). Đã thêm test tái hiện và sửa, chạy đủ nhóm "first screen" ở ba cỡ xoay ngang. Lượt của hai bàn tay (48f0ce8) bị huỷ vì mạng GitHub chậm; bản này gồm cả hai bàn tay và bài đọc mẫu.
- 25/12 21:20: Bài đọc mẫu, từ khó và hai bàn tay đã lên web (ff51ea4), đã kiểm trên web thật ở hai cỡ và khi xoay ngang. Bắt đầu viết 24 bài đọc còn lại, sáu agent song song.
- 25/12 21:54: Xong bài đọc của chương 2 và chương 3 (14 bài), đã soát khoa học (1 lỗi nặng, 17 vừa, đều đã sửa) và xem ảnh ở hai cỡ. Đang soát: chương 1 và chương 4. Khi đủ 25 bài: test "lessons without one" (unit và `reading.spec`) phải đổi, vì không còn bài nào thiếu bài đọc.
- 25/12 21:57: Xong bài đọc của chương 4 (5 bài), đã soát khoa học (0 lỗi nặng, 6 vừa, 7 nhẹ, đều đã sửa) và xem ảnh. Còn chương 1 đang soát.
- 25/12 22:18: Xong bài đọc của chương 1 (5 bài: 0 lỗi nặng, 3 vừa, 14 nhẹ, đều đã sửa), đủ 25/25 bài. Lần đăng chương 2 và 3 bị Actions chặn vì một E2E cũ (`a slow device remembers...`) xem danh sách tải trước khi trang kịp tải mô hình; đã cho test đợi hình vẽ xong. Unit test của trang bài học nay đợi bài đọc tải xong.
- 25/12 22:35: Đủ 25 bài đọc đã lên web, Actions xanh. Đã mở từng bài trên web thật (máy tính tiếng Việt, điện thoại Việt và Anh): đủ mục, không tràn ngang, không lỗi.
- 26/12 12:56: Theo ý chủ dự án: bài đọc rộng bằng khung hình, mục lục nằm dưới cột lời giải thích, bỏ mẹo tìm điểm mù, vẽ lại ngón út của bàn tay cầm cốc. Thêm nghĩa cho 15 từ khó (tổng 39).
- 26/12 13:19: Ba thay đổi trên đã lên web (c058387), Actions xanh. Đã mở web thật xem bố cục bài đọc, bàn tay cầm cốc và nghĩa của ba từ mới: đúng, không lỗi. Chờ chủ dự án xem chuyển động bàn tay.
- 26/12: Chủ dự án duyệt bàn tay cầm cốc, bố cục bài đọc và từ khó. Hết việc trong danh sách.
- 26/12: Chủ dự án giao phiên sau: đối chiếu thuật ngữ tiếng Việt với tài liệu y khoa, đổi thanh tốc độ thành 0.5×–2×, và xem còn gì nên làm hay sửa thêm (xem "Việc tiếp theo").
- 26/12: Chủ dự án chọn thêm ba việc: trang từ điển, gạch chân từ khó ở các tab khác, chế độ ôn bài học trong Quiz.
- 26/12: Chủ dự án đồng ý thêm: nối Não 3D sang Bài học, ảnh xem trước khi gửi link.
- 26/12 15:12: Bắt đầu các việc A đến H, bốn agent song song. Xong chế độ quiz thứ 5 "Ôn bài học" (E): lint, build, 3312 unit qua, E2E của Quiz, câu hỏi cuối chương, lộ trình và các trang qua ở hai cỡ màn hình, đã xem ảnh. Đang làm: thuật ngữ (A), thanh tốc độ (B), nối não sang bài học và ảnh xem trước (F, G).
- 26/12 17:10: Xong thuật ngữ (A): khoảng 130 khái niệm đối chiếu với tài liệu y khoa tiếng Việt, đổi 7 tên ở 43 chỗ, 10 từ khó có thêm dòng "Còn gọi là"; vài từ chưa đủ hai nguồn (LTP/LTD, gai nhánh, nhân trám dưới) giữ nguyên; chưa có người ngành y xem lại. Xong nối Não 3D sang Bài học và ảnh xem trước (F, G). Sửa hai lỗi GitHub bắt được ở "Ôn bài học": link mở lại bài đôi khi chạy từ đầu (lỗi có từ trước, cả ở "Học tiếp"), và nút "Câu tiếp" khuất khi câu dài trên điện thoại thấp. Đang làm: thanh tốc độ (B), Từ điển não và gạch chân từ khó (C, D).
- 26/12 18:15: Xong thanh tốc độ 0.5×–2× (B): E2E bài học, lộ trình và mọi cảnh 3D qua ở hai cỡ màn hình, đã xem hàng nút. Ở 2× hình vẫn liền mạch nhưng lời giải thích trôi quá nhanh để đọc kịp (hợp để xem lại); chủ dự án cần xem chuyển động ở 2×.
- 26/12 21:30: Năm phần A, B, E, F, G đã lên web (7d034b6), Actions xanh; đã mở web thật xem quiz ôn bài học, thanh tốc độ, thẻ từ khó và bài học trong bảng vùng não. Xong Từ điển não (C, 40 từ, thêm "Thuỳ chẩm") và gạch chân từ khó ở Não 3D, Thí nghiệm, Lịch sử, Sự thật (D). Còn lại: H.
- 27/12 02:10: Từ điển não và từ khó ở các tab khác (C, D) đã lên web (76b7cbe), Actions xanh, sau khi sửa lỗi bấm Esc nhanh hai lần không đóng được bảng vùng não. Đã mở web thật xem từ điển, thẻ từ khó ở Lịch sử và bảng vùng não ở hai cỡ màn hình.
- 27/12: Xong H. Dùng thử cả web ra 11 lỗi (0 nặng, 3 vừa, 8 nhẹ), sửa đủ: nút Back về đúng chỗ đang đọc, bảng vùng não hiện chữ sớm hơn khoảng 3 lần trên mạng chậm, câu hỏi cuối chương trên điện thoại, câu báo địa chỉ sai, lời giải thích trong thí nghiệm, tìm vùng não, nguồn ảnh tiếng Việt, vài câu tiếng Việt. Firefox không có lỗi riêng; WebKit có 4 lỗi hiển thị, đã sửa. Còn lại cho phiên sau: I và K.
- 27/12: Các bản sửa của H đã lên web (1ebe223), Actions xanh ở lần thứ ba (hai lần đầu trượt vì ba bài kiểm tra chưa hợp với dấu cách không ngắt và chuyển động bị thay, không phải lỗi web). Đã mở web thật thử nút Back, địa chỉ sai, tìm "tri nho" và thí nghiệm ở hai cỡ màn hình: đúng, không lỗi. Đổi chữ hay đơn vị ở nhiều nơi thì phải chạy trọn bộ E2E trước khi đẩy.
- 29/12: Xong I và K. Câu hỏi ôn bài từ 20 lên 63 (mỗi bài 2–3 câu), cuối chương vẫn hỏi 5 câu và hỏi lại câu đã sai trước, "Ôn bài học" một lượt 10 câu. Từ điển từ 40 lên 55 từ. Trọn bộ E2E: 1644 qua, 6 test bài học trên máy tính quá 30 giây lúc máy quá tải, chạy lại riêng thì qua. Còn vướng: chưa có nguồn tiếng Việt cho tên của LTP và LTD, "tế bào hình sao" và "ion" mới có một nguồn; chưa có người ngành y xem lại.
- 29/12: Xong L (lối về vùng não từ bài học). Lint, build, 3610 unit qua; E2E của nút Back, địa chỉ sai, lộ trình, bài học và khung web qua ở hai cỡ màn hình, đã xem ảnh ở sáu cỡ. Một test nút Back trên điện thoại trượt một lần lúc máy bận (lệch 163 px), chạy lại 45 lần đều qua, chưa rõ nguyên nhân.

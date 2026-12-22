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

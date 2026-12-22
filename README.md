# Open Brain Atlas

[English](#english) · [Tiếng Việt](#tiếng-việt)

## English

A free, bilingual (English/Vietnamese) website that helps beginners explore the brain through a clickable 3D model.

> 🚧 **Under construction.** The list below is the plan, not what already works.
> Site: https://arraypowerplay.github.io/open-brain-atlas/

Planned tabs:

- **3D Brain**: rotate the brain, peel its layers and open each region to learn about it.
- **Neuron**: animations of how neurons work and connect, with a speed control.
- **Quiz**: four ways to test what you remember about brain regions.
- **Facts & Myths**: interesting facts and common misunderstandings.
- **Resources**: beginner-friendly links, each with a short summary.

### Run it locally

Requires Node.js 22.22.2 or newer.

```bash
npm ci
npm run dev        # development server
npm run lint       # code style
npm run typecheck  # types
npm test           # unit tests

# End-to-end tests run against the production build
npx playwright install chromium   # first time only
npm run build
npm run test:e2e
```

If Chromium reports that `libasound.so.2` is missing, run `sudo npx playwright install-deps chromium`,
or `./scripts/setup-browser-libs.sh` on Debian/Ubuntu without administrator rights.

### License

The code is [MIT](LICENSE). 3D models and other third-party assets keep their original licenses,
which will be listed in `CREDITS.md`.

## Tiếng Việt

Trang web miễn phí, song ngữ Anh/Việt, giúp người mới khám phá não bộ qua một mô hình 3D bấm được.

> 🚧 **Đang xây dựng.** Danh sách dưới đây là kế hoạch, chưa phải những gì đã dùng được.
> Trang web: https://arraypowerplay.github.io/open-brain-atlas/

Các tab dự kiến:

- **Não 3D**: xoay não, bóc từng lớp và mở từng vùng để tìm hiểu.
- **Neuron**: animation về cách neuron hoạt động và liên kết, chỉnh được tốc độ.
- **Quiz**: bốn kiểu câu hỏi để ôn lại các vùng não.
- **Sự thật & hiểu nhầm**: những điều thú vị và những điều hay bị hiểu sai.
- **Tài liệu**: các link hợp với người mới, mỗi link có tóm tắt ngắn.

### Chạy trên máy

Cần Node.js 22.22.2 trở lên. Các lệnh giống [phần tiếng Anh](#run-it-locally): `npm ci`, rồi `npm run dev`.

Nếu Chromium báo thiếu `libasound.so.2` khi chạy test E2E: chạy `sudo npx playwright install-deps chromium`,
hoặc `./scripts/setup-browser-libs.sh` nếu dùng Debian/Ubuntu mà không có quyền quản trị.

### Giấy phép

Mã nguồn theo giấy phép [MIT](LICENSE). Mô hình 3D và tài nguyên của bên thứ ba giữ giấy phép gốc,
sẽ được liệt kê trong `CREDITS.md`.

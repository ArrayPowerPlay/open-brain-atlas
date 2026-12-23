# Open Brain Atlas

[English](#english) · [Tiếng Việt](#tiếng-việt)

## English

A free, bilingual (English/Vietnamese) website that helps beginners explore the brain through a clickable 3D model.

**Open it: https://arraypowerplay.github.io/open-brain-atlas/**

![The 3D brain with the hippocampus selected and its information panel open](docs/images/brain-en.webp)

| Animated lessons | Quiz |
|---|---|
| ![The action potential scene, with ions, a voltage graph and a speed control](docs/images/neuron-en.webp) | ![The quiz mode Hidden labels, with covered names on a coloured brain](docs/images/quiz-en.webp) |

- **3D Brain**: turn and zoom the brain, peel its layers, search, and open 20 regions. Every region has its own link to share.
- **Lessons**: nine animations, from the parts of a neuron to networks firing together, at any speed from 0.1× to 1×.
- **Quiz**: name a region, find it on the brain, recall covered labels, or guess from what it does.
  Questions you miss come back sooner. Progress stays in your browser.
- **Facts & myths**: surprising facts and common misunderstandings, each with its sources.
- **Resources**: 48 links for beginners, each with a short summary, filtered by topic, type and level.

It works on phones and computers, in light and dark mode. There is no account, no tracking and no server.

This is a learning site, not medical advice. Animations and region borders are simplified; the site says where.
Found a mistake? Please [open an issue](https://github.com/ArrayPowerPlay/open-brain-atlas/issues).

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

The code is [MIT](LICENSE). The 3D model and other third-party assets keep their original licenses,
listed in [CREDITS.md](CREDITS.md).

## Tiếng Việt

Trang web miễn phí, song ngữ Anh/Việt, giúp người mới khám phá não bộ qua một mô hình 3D bấm được.

**Mở web: https://arraypowerplay.github.io/open-brain-atlas/**

![Não 3D đang chọn hồi hải mã, bảng thông tin mở bên cạnh](docs/images/brain-vi.webp)

- **Não 3D**: xoay, thu phóng, bóc từng lớp, tìm kiếm và mở 20 vùng. Mỗi vùng có link riêng để chia sẻ.
- **Bài học**: chín animation, từ cấu tạo neuron tới cả mạng cùng phát xung, chỉnh tốc độ từ 0.1× đến 1×.
- **Quiz**: gọi tên vùng, tìm vùng trên não, nhớ lại nhãn bị che, hoặc đoán theo chức năng.
  Câu sai được hỏi lại sớm hơn. Tiến độ lưu ngay trong trình duyệt.
- **Sự thật & hiểu nhầm**: những điều bất ngờ và những điều hay bị hiểu sai, mục nào cũng có nguồn.
- **Tài liệu**: 48 link cho người mới, mỗi link có tóm tắt ngắn, lọc theo chủ đề, loại và độ khó.

Dùng được trên điện thoại và máy tính, có nền sáng và nền tối. Không cần tài khoản, không theo dõi, không có máy chủ.

Đây là trang để học, không phải lời khuyên y tế. Animation và ranh giới các vùng đã được đơn giản hoá, trên web có ghi rõ chỗ nào.
Thấy chỗ sai? Mời bạn [mở một issue](https://github.com/ArrayPowerPlay/open-brain-atlas/issues).

### Chạy trên máy

Cần Node.js 22.22.2 trở lên. Các lệnh giống [phần tiếng Anh](#run-it-locally): `npm ci`, rồi `npm run dev`.

Nếu Chromium báo thiếu `libasound.so.2` khi chạy test E2E: chạy `sudo npx playwright install-deps chromium`,
hoặc `./scripts/setup-browser-libs.sh` nếu dùng Debian/Ubuntu mà không có quyền quản trị.

### Giấy phép

Mã nguồn theo giấy phép [MIT](LICENSE). Mô hình 3D và tài nguyên của bên thứ ba giữ giấy phép gốc,
liệt kê trong [CREDITS.md](CREDITS.md).

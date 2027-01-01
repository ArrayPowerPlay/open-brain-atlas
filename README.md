# Open Brain Atlas

[English](#english) · [Tiếng Việt](#tiếng-việt)

## English

A free, bilingual (English/Vietnamese) website that helps beginners explore the brain through a clickable 3D model.

**Open it: https://arraypowerplay.github.io/open-brain-atlas/**

![The 3D brain with the hippocampus selected and its information panel open](docs/images/brain-en.webp)

| Lessons | Experiments |
|---|---|
| ![A glowing 3D neuron with its parts named, above a speed control](docs/images/neuron-en.webp) | ![An experiment with its settings beside a glowing 3D picture](docs/images/lab-en.webp) |

| Quiz | History |
|---|---|
| ![The quiz mode Hidden labels, with covered names on a coloured brain](docs/images/quiz-en.webp) | ![The timeline of brain science, with a picture and a verdict for each idea](docs/images/history-en.webp) |

- **3D Brain**: turn and zoom the brain, peel its layers, search, and open 20 regions. Every region has its own link to
  share. The brain starts out see-through, with signals running inside; one button brings back the coloured regions.
- **Lessons**: 25 animated scenes in 4 chapters, from a single cell to sleep, fear and memory. Play any scene from
  half to double speed, and answer a few questions at the end of each chapter. The site remembers what you have seen and
  suggests what to watch next or go over again. Nothing is locked.
- **Experiments**: change the settings and watch what happens. Stimulate a neuron, take away its myelin, teach two
  neurons, wire a small network, or see which brain regions join in when you read, sleep or play the piano.
- **Quiz**: name a region, find it on the brain, recall covered labels, or guess from what it does.
  A fifth mode goes back over the lessons, one chapter or all of them. Questions you miss come back sooner.
- **History**: 24 moments in the study of the brain, from ancient Egypt to today, and what people got right or wrong.
- **Facts & myths**: surprising facts and common misunderstandings, each with its sources.
- **Resources**: 48 links for beginners, each with a short summary, filtered by topic, type and level. Its **brain dictionary** explains the 55 difficult words of the site.

It works on phones and computers. There is no account, no tracking and no server:
your progress stays in your own browser.

This is a learning site, not medical advice. Animations and region borders are simplified, and the site says where.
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
  Lúc mới mở, não trong suốt và có tín hiệu chạy bên trong; bấm một nút là về não tô màu từng vùng.
- **Bài học**: 4 chương, 25 cảnh động, từ một tế bào cho tới giấc ngủ, nỗi sợ và trí nhớ. Cảnh nào cũng xem được từ
  0.5× đến 2×, cuối chương có vài câu hỏi. Web nhớ bạn đã xem gì, gợi ý cảnh nên xem tiếp hoặc ôn lại, và không khoá cảnh nào.
- **Thí nghiệm**: tự chỉnh thông số rồi xem chuyện gì xảy ra. Bạn có thể kích thích neuron, bỏ myelin, dạy hai neuron,
  tự nối một mạng neuron nhỏ, hoặc xem vùng não nào cùng tham gia khi bạn đọc, ngủ hay chơi đàn.
- **Quiz**: gọi tên vùng, tìm vùng trên não, nhớ lại nhãn bị che, hoặc đoán theo chức năng.
  Chế độ thứ năm giúp bạn ôn lại bài học, từng chương hoặc cả bốn chương. Câu sai được hỏi lại sớm hơn.
- **Lịch sử**: 24 cột mốc tìm hiểu bộ não, từ Ai Cập cổ đại tới nay, kèm nhận xét người xưa đúng hay sai ở đâu.
- **Sự thật & hiểu nhầm**: những điều bất ngờ và những điều hay bị hiểu sai, mục nào cũng có nguồn.
- **Tài liệu**: 48 link cho người mới, mỗi link có tóm tắt ngắn, lọc theo chủ đề, loại và độ khó. Mục **Từ điển não** giải thích 55 từ khó trên web.

Dùng được trên điện thoại và máy tính. Không cần tài khoản, không theo dõi, không có máy chủ:
tiến độ của bạn chỉ nằm trong trình duyệt của bạn.

Đây là trang để học, không phải lời khuyên y tế. Animation và ranh giới các vùng đã được đơn giản hoá, chỗ nào đơn giản hoá thì web có ghi rõ.
Thấy chỗ sai? Mời bạn [mở một issue](https://github.com/ArrayPowerPlay/open-brain-atlas/issues).

### Chạy trên máy

Cần Node.js 22.22.2 trở lên. Các lệnh giống [phần tiếng Anh](#run-it-locally): `npm ci`, rồi `npm run dev`.

Nếu Chromium báo thiếu `libasound.so.2` khi chạy test E2E: chạy `sudo npx playwright install-deps chromium`,
hoặc `./scripts/setup-browser-libs.sh` nếu dùng Debian/Ubuntu mà không có quyền quản trị.

### Giấy phép

Mã nguồn theo giấy phép [MIT](LICENSE). Mô hình 3D và tài nguyên của bên thứ ba giữ giấy phép gốc,
liệt kê trong [CREDITS.md](CREDITS.md).

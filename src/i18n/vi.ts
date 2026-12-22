/**
 * Vietnamese interface texts. The type makes a missing or misspelled key a compile error.
 */
import type { MessageKey } from './index.ts';

export const vi: Record<MessageKey, string> = {
  'site.pageTitle': '{page} · Open Brain Atlas',
  'site.skipToContent': 'Bỏ qua tới nội dung',
  'site.loading': 'Đang tải…',
  'site.loadError': 'Trang này chưa tải được. Hãy kiểm tra kết nối mạng rồi tải lại.',
  'site.reload': 'Tải lại trang',

  'settings.switchLanguage': 'Chuyển sang tiếng Anh',
  'settings.useDarkTheme': 'Chuyển sang giao diện tối',
  'settings.useLightTheme': 'Chuyển sang giao diện sáng',

  'nav.label': 'Điều hướng chính',
  'nav.brain': 'Não 3D',
  'nav.brain.short': 'Não 3D',
  'nav.neuron': 'Neuron',
  'nav.neuron.short': 'Neuron',
  'nav.quiz': 'Quiz',
  'nav.quiz.short': 'Quiz',
  'nav.facts': 'Sự thật & hiểu nhầm',
  'nav.facts.short': 'Sự thật',
  'nav.resources': 'Tài liệu',
  'nav.resources.short': 'Tài liệu',

  'brain.loading': 'Đang tải não 3D…',

  'neuron.title': 'Neuron hoạt động thế nào',
  'neuron.intro': 'Xem neuron phát tín hiệu, kết nối và thay đổi, ở tốc độ thường hoặc quay chậm.',

  'quiz.title': 'Quiz về não',
  'quiz.intro': 'Gọi tên từng vùng, tìm chúng trên não 3D và nhớ lại chúng giúp ta làm gì.',

  'facts.title': 'Sự thật & hiểu nhầm',
  'facts.intro': 'Những điều bất ngờ mà có thật về não, và những điều nhiều người tin nhưng không đúng.',

  'resources.title': 'Tài liệu',
  'resources.intro': 'Video, bài viết và paper cho người mới, mỗi mục có tóm tắt ngắn để bạn chọn chỗ bắt đầu.',
};

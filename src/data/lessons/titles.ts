/**
 * The titles of all lessons on their own, for pages that only link to a lesson. Taking them from the lessons themselves
 * would make those pages download the texts of all 25. A test keeps the titles equal to those in scenes/.
 */
import type { Localized } from '../../i18n/index.ts';

/** Title of every lesson, by the id of its scene and in teaching order. */
export const LESSON_TITLES = {
  'neuron-anatomy': { en: 'Parts of a neuron', vi: 'Cấu tạo neuron' },
  'neuron-types': { en: 'Neurons come in many shapes', vi: 'Neuron có nhiều hình dạng' },
  'action-potential': { en: 'The nerve impulse (action potential)', vi: 'Xung điện (điện thế hoạt động)' },
  myelin: { en: 'Myelin and jumping signals', vi: 'Myelin và tín hiệu nhảy cóc' },
  glia: { en: "Glia, the brain's other cells", vi: 'Tế bào thần kinh đệm' },
  synapse: { en: 'Crossing a synapse', vi: 'Truyền tin qua synapse' },
  'excitation-inhibition': { en: 'Excite or inhibit', vi: 'Kích thích và ức chế' },
  neurotransmitters: { en: 'Chemical messengers', vi: 'Các chất dẫn truyền chính' },
  'network-firing': { en: 'Neurons firing together', vi: 'Mạng neuron cùng phát xung' },
  'ltp-ltd': { en: 'Stronger or weaker synapses (LTP/LTD)', vi: 'Synapse mạnh lên, yếu đi (LTP/LTD)' },
  'hebbian-stdp': { en: 'Who fires first? (Hebb, STDP)', vi: 'Ai phát xung trước? (Hebb, STDP)' },
  'dopamine-prediction-error': { en: 'Dopamine and prediction error', vi: 'Dopamine và sai số dự đoán' },
  'reflex-arc': { en: 'Reflex: faster than thought', vi: 'Phản xạ: nhanh hơn suy nghĩ' },
  'brain-map': { en: 'A map of the brain', vi: 'Bản đồ bộ não' },
  'touch-pain': { en: 'Touch and pain', vi: 'Chạm và đau' },
  vision: { en: 'From light to sight', vi: 'Từ ánh sáng tới hình ảnh' },
  'hearing-speech': { en: 'Hearing and speech', vi: 'Nghe và hiểu lời nói' },
  'hand-movement': { en: 'Moving your hand', vi: 'Cử động bàn tay' },
  'cerebellum-learning': { en: 'Learning a movement', vi: 'Học một động tác' },
  'memory-formation': { en: 'How a memory forms', vi: 'Một ký ức hình thành' },
  'fear-response': { en: 'When something scares you', vi: 'Khi ta sợ' },
  'attention-decision': { en: 'Attention and choice', vi: 'Chú ý và lựa chọn' },
  sleep: { en: 'What the brain does in sleep', vi: 'Não làm gì khi ngủ' },
  'brain-lifespan': { en: 'A changing brain', vi: 'Não thay đổi theo tuổi' },
  'brain-disorders': { en: 'When things go wrong', vi: 'Khi não gặp trục trặc' },
} as const satisfies Readonly<Record<string, Localized>>;

/** Id of a lesson that can be linked to by its title. */
export type LessonId = keyof typeof LESSON_TITLES;

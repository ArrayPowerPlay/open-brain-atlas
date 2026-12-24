/**
 * Experiment 3: teach two neurons by choosing which one fires first.
 */
import { defineExperiment } from './schema.ts';
import { STDP_OVERVIEW } from './sources.ts';

export const teach = defineExperiment({
  id: 'teach',
  title: { en: 'Teach two neurons', vi: 'Dạy hai neuron' },
  intro: {
    en: 'Choose who fires first and how far apart, then train. Does their link get stronger or weaker?',
    vi: 'Chọn neuron nào phát trước, cách nhau bao lâu, rồi bấm Dạy. Mối nối mạnh lên hay yếu đi?',
  },
  description: {
    en: 'Neuron A sends signals to neuron B across a large synapse. After each training the synapse has grown or shrunk. A graph collects your tries: the interval against the change.',
    vi: 'Neuron A gửi tín hiệu cho neuron B qua một synapse lớn. Sau mỗi lần dạy, synapse to ra hoặc nhỏ lại. Đồ thị ghi lại các lần thử của bạn: khoảng cách thời gian và mức thay đổi.',
  },
  params: [
    {
      id: 'first', kind: 'choice', label: { en: 'Who fires first?', vi: 'Neuron nào phát trước?' }, initial: 1,
      options: [{ value: 0, label: { en: 'B first', vi: 'B trước' } }, { value: 1, label: { en: 'A first', vi: 'A trước' } }],
    },
    { id: 'gap', kind: 'range', label: { en: 'Time between them', vi: 'Cách nhau' }, min: 1, max: 60, step: 1, initial: 10, unit: { en: ' ms', vi: ' ms' } },
    { id: 'repeats', kind: 'range', label: { en: 'Repeats', vi: 'Số lần lặp' }, min: 10, max: 60, step: 10, initial: 30, unit: { en: '×', vi: ' lần' } },
  ],
  presets: [
    { id: 'before', label: { en: 'A just before B', vi: 'A ngay trước B' }, settings: { first: 1, gap: 10, repeats: 60 } },
    { id: 'after', label: { en: 'B just before A', vi: 'B ngay trước A' }, settings: { first: 0, gap: 10, repeats: 60 } },
    { id: 'far', label: { en: 'Too far apart', vi: 'Cách quá xa' }, settings: { first: 1, gap: 60, repeats: 60 } },
  ],
  challenges: [
    {
      id: 'strengthen',
      text: { en: 'Make the link at least 40% stronger than at first.', vi: 'Làm mối nối mạnh hơn lúc đầu ít nhất 40%.' },
      done: { en: 'Done. A fired shortly before B, many times over.', vi: 'Được rồi. A phát ngay trước B, lặp lại nhiều lần.' },
    },
    {
      id: 'undo',
      text: { en: 'Now make it weaker than at first, without the reset button.', vi: 'Giờ làm nó yếu hơn lúc đầu, mà không bấm Đặt lại.' },
      done: { en: 'Weaker than at first. A link can be trained in both directions.', vi: 'Yếu hơn lúc đầu rồi. Mối nối có thể thay đổi theo cả hai chiều.' },
    },
  ],
  outcomes: {
    ready: { en: 'A sends test signals now and then, too few to change the link. Set the timing, then train.', vi: 'Thỉnh thoảng A gửi một tín hiệu thử, quá ít để làm đổi mối nối. Hãy chọn thời điểm rồi bấm Dạy.' },
    training: { en: 'Training: both neurons fire again and again, {gap} ms apart. Watch the synapse.', vi: 'Đang dạy: hai neuron lặp lại việc phát xung, cách nhau {gap} ms. Hãy nhìn synapse.' },
    stronger: {
      en: 'A fired {gap} ms before B, so its signal came in time to have helped. The link changed by +{percent}%.',
      vi: 'A phát trước B {gap} ms, nên tín hiệu của nó tới kịp để góp phần. Mối nối thay đổi +{percent}%.',
    },
    weaker: {
      en: 'B fired {gap} ms before A, so A came too late to have helped. The link changed by −{percent}%.',
      vi: 'B phát trước A {gap} ms, nên A tới quá muộn để góp phần. Mối nối thay đổi −{percent}%.',
    },
    barely: {
      en: 'The link hardly changed. {gap} ms is too far apart for much to happen, or it is already near its limit.',
      vi: 'Mối nối gần như không đổi. Cách nhau {gap} ms là quá xa để có tác động rõ, hoặc mối nối đã gần chạm giới hạn.',
    },
  },
  labels: {
    synapse: { en: 'Synapse', vi: 'Mối nối' },
    atFirst: { en: 'Size at first', vi: 'Cỡ lúc đầu' },
    strength: { en: 'Strength of the link', vi: 'Độ mạnh mối nối' },
    tries: { en: 'Your tries', vi: 'Các lần thử' },
    senderFirst: { en: 'A first', vi: 'A trước' },
    receiverFirst: { en: 'B first', vi: 'B trước' },
    stronger: { en: 'Stronger', vi: 'Mạnh lên' },
    weaker: { en: 'Weaker', vi: 'Yếu đi' },
  },
  simplified: [
    {
      en: 'The percentages are chosen for illustration. Measured values scatter widely, and some synapses follow the opposite rule or hardly care about timing.',
      vi: 'Các mức phần trăm là để minh hoạ. Số đo thật rất phân tán, và có synapse theo quy tắc ngược lại hoặc gần như không để ý tới thời điểm.',
    },
    {
      en: 'One pair in the picture stands for ten. Experiments repeat such pairs 50 to 100 times. The milliseconds are stretched so that the order can be seen.',
      vi: 'Mỗi cặp xung trong hình thay cho mười cặp. Trong thí nghiệm, người ta lặp lại 50 tới 100 lần. Các mili giây được kéo dài để thấy rõ thứ tự.',
    },
    {
      en: 'The synapse is drawn far too large, and its size stands for its strength. How often the neurons fire matters too, which is left out here.',
      vi: 'Synapse được vẽ to hơn thật rất nhiều, và kích thước của nó tượng trưng cho độ mạnh. Tần số phát xung cũng quan trọng, nhưng ở đây được bỏ qua.',
    },
  ],
  lesson: 'hebbian-stdp',
  sources: [STDP_OVERVIEW, 'neuronal-dynamics-hebb', 'feldman-stdp'],
});

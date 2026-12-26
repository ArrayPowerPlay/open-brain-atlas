/**
 * Experiment 3: teach two neurons by choosing which one fires first.
 */
import { defineExperiment } from './schema.ts';
import { STDP_OVERVIEW } from './sources.ts';

export const teach = defineExperiment({
  id: 'teach',
  title: { en: 'Teach two neurons', vi: 'Dạy hai neuron' },
  intro: {
    en: 'Choose which neuron fires first and how far apart they fire, then train them. Does their connection get stronger or weaker?',
    vi: 'Chọn neuron nào phát xung trước, cách nhau bao lâu, rồi bấm Dạy. Kết nối mạnh lên hay yếu đi?',
  },
  description: {
    en: 'Neuron A sends signals to neuron B across a large synapse. After each training, the synapse has grown or shrunk. A graph collects your tries, showing the time between the two and how much changed.',
    vi: 'Neuron A gửi tín hiệu cho neuron B qua một synapse lớn. Sau mỗi lần dạy, synapse to ra hoặc nhỏ lại. Đồ thị ghi lại các lần thử của bạn: hai neuron cách nhau bao lâu và kết nối thay đổi bao nhiêu.',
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
      text: { en: 'Make the connection at least 40% stronger than at the start.', vi: 'Làm kết nối mạnh hơn lúc đầu ít nhất 40%.' },
      done: { en: 'Done. A fired just before B, many times over.', vi: 'Được rồi. A phát xung ngay trước B, lặp lại nhiều lần.' },
    },
    {
      id: 'undo',
      text: { en: 'Now make it weaker than at the start, without the reset button.', vi: 'Giờ làm kết nối yếu hơn lúc đầu, mà không bấm Đặt lại.' },
      done: { en: 'Weaker than at the start. Training can change a connection in both directions.', vi: 'Yếu hơn lúc đầu rồi. Dạy có thể làm kết nối mạnh lên, mà cũng có thể làm yếu đi.' },
    },
  ],
  outcomes: {
    ready: { en: 'A sends a test signal now and then, too few to change the connection. Set the timing, then train.', vi: 'Thỉnh thoảng A gửi một tín hiệu thử, quá ít để làm kết nối thay đổi. Hãy chọn thời điểm rồi bấm Dạy.' },
    training: { en: 'Training: the two neurons fire again and again, {gap}\u00a0ms apart. Watch the synapse, where they meet.', vi: 'Đang dạy: hai neuron phát xung lặp đi lặp lại, cách nhau {gap}\u00a0ms. Hãy nhìn synapse, chỗ hai neuron gặp nhau.' },
    stronger: {
      en: 'A fired {gap}\u00a0ms before B, so its signal came in time to have helped. The connection changed by +{percent}%.',
      vi: 'A phát xung trước B {gap}\u00a0ms, nên tín hiệu tới kịp để góp phần. Kết nối thay đổi +{percent}%.',
    },
    weaker: {
      en: 'B fired {gap}\u00a0ms before A, so A came too late to have helped. The connection changed by −{percent}%.',
      vi: 'B phát xung trước A {gap}\u00a0ms, nên A tới quá muộn, không góp phần được. Kết nối thay đổi −{percent}%.',
    },
    barely: {
      en: 'The connection hardly changed. Either {gap}\u00a0ms is too far apart, or the connection is already near its limit.',
      vi: 'Kết nối gần như không đổi. Có thể cách nhau {gap}\u00a0ms là quá xa, hoặc kết nối đã gần tới giới hạn.',
    },
  },
  labels: {
    synapse: { en: 'Synapse', vi: 'Kết nối' },
    atFirst: { en: 'Size at first', vi: 'Cỡ lúc đầu' },
    strength: { en: 'Connection strength', vi: 'Độ mạnh kết nối' },
    tries: { en: 'Your tries', vi: 'Các lần thử' },
    senderFirst: { en: 'A first', vi: 'A trước' },
    receiverFirst: { en: 'B first', vi: 'B trước' },
    stronger: { en: 'Stronger', vi: 'Mạnh lên' },
    weaker: { en: 'Weaker', vi: 'Yếu đi' },
  },
  simplified: [
    {
      en: 'The percentages are made up for illustration. Real measurements scatter widely, and some synapses follow the opposite rule or hardly respond to timing.',
      vi: 'Các mức phần trăm chỉ để minh hoạ. Số đo thật rất phân tán, và có synapse theo quy tắc ngược lại hoặc gần như không phụ thuộc vào thời điểm.',
    },
    {
      en: 'One pair of spikes in the picture stands for ten. Experiments repeat such pairs 50 to 100 times. The milliseconds (ms, thousandths of a second) are stretched so that you can see which came first.',
      vi: 'Mỗi cặp xung trong hình thay cho mười cặp. Trong thí nghiệm, người ta lặp lại 50 tới 100 lần. Các mili giây (ms, phần nghìn giây) được kéo dài để bạn thấy rõ bên nào trước.',
    },
    {
      en: 'The synapse is drawn far too large, and its size stands for its strength. How often the neurons fire matters too, but that is left out here.',
      vi: 'Synapse được vẽ to hơn thật rất nhiều, và kích thước tượng trưng cho độ mạnh. Neuron phát xung dày hay thưa cũng quan trọng, nhưng ở đây được bỏ qua.',
    },
  ],
  lesson: 'hebbian-stdp',
  sources: [STDP_OVERVIEW, 'neuronal-dynamics-hebb', 'feldman-stdp'],
});

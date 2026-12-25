/**
 * Scene 7: Hebb's idea and spike-timing-dependent plasticity (STDP), where the order of two spikes matters.
 */
import { defineScene } from '../schema.ts';
import { UTH_CENTRAL_SYNAPSES } from '../sources.ts';

export const hebbianStdp = defineScene({
  id: 'hebbian-stdp',
  title: { en: 'Who fires first? (Hebb, STDP)', vi: 'Ai phát xung trước? (Hebb, STDP)' },
  description: {
    en: 'Neuron A sends signals to neuron B, next to a graph of how timing changes their connection. When A fires just before B, the connection gets stronger; when the order is reversed, it gets weaker.',
    vi: 'Neuron A gửi tín hiệu cho neuron B, bên cạnh là đồ thị cho biết kết nối thay đổi ra sao theo thời điểm. Khi A phát xung ngay trước B thì kết nối mạnh lên, đảo thứ tự lại thì yếu đi.',
  },
  phases: [
    {
      id: 'hebb',
      seconds: 8,
      title: { en: 'Hebb’s idea', vi: 'Ý tưởng của Hebb' },
      text: {
        en: 'If neuron A keeps helping to make neuron B fire, the connection from A to B grows stronger. In short: “fire together, wire together”.',
        vi: 'Nếu neuron A nhiều lần góp phần làm neuron B phát xung, kết nối từ A tới B sẽ mạnh lên. Nói gọn: “cùng phát xung thì nối với nhau”.',
      },
    },
    {
      id: 'before',
      seconds: 9.5,
      title: { en: 'A just before B: stronger', vi: 'A ngay trước B: mạnh lên' },
      text: {
        en: 'That slogan leaves out the order. Here A fires about 10\u00a0milliseconds (ms) before B, so A may have helped. After many repeats, the connection (synapse) is stronger.',
        vi: 'Câu nói gọn ấy bỏ mất thứ tự. Ở đây A phát xung trước B khoảng 10\u00a0mili giây (ms), nên có thể A đã góp phần. Lặp lại nhiều lần, kết nối (synapse) mạnh lên.',
      },
    },
    {
      id: 'after',
      seconds: 7.5,
      title: { en: 'A just after B: weaker', vi: 'A ngay sau B: yếu đi' },
      text: {
        en: 'Now B fires first and A follows 10\u00a0ms later. A came too late to have helped, and the synapse gets weaker.',
        vi: 'Giờ B phát xung trước, 10\u00a0ms sau mới tới A. A đến quá muộn, không góp phần gì được, và synapse yếu đi.',
      },
    },
    {
      id: 'window',
      seconds: 10,
      title: { en: 'A window of milliseconds', vi: 'Chỉ trong vài chục mili giây' },
      text: {
        en: 'This rule is called spike-timing-dependent plasticity (STDP). The connection strengthens if A leads by up to about 20\u00a0ms. It weakens if B leads, sometimes even by 100\u00a0ms.',
        vi: 'Quy tắc này gọi là STDP: synapse thay đổi tuỳ thời điểm phát xung. Synapse mạnh lên khi A đi trước tối đa khoảng 20\u00a0ms, và yếu đi khi B đi trước, có khi tới tận 100\u00a0ms.',
      },
    },
    {
      id: 'variety',
      seconds: 8,
      title: { en: 'Not every synapse', vi: 'Không phải synapse nào cũng vậy' },
      text: {
        en: 'Some synapses follow the opposite rule. It also matters how often neurons fire and where the synapse sits, and sometimes timing hardly counts.',
        vi: 'Có synapse theo quy tắc ngược lại. Neuron phát xung dày hay thưa và synapse nằm ở đâu cũng quan trọng, và đôi khi thời điểm gần như không ảnh hưởng gì.',
      },
    },
  ],
  labels: {
    sender: { en: 'A sends', vi: 'A gửi tín hiệu' },
    receiver: { en: 'B receives', vi: 'B nhận tín hiệu' },
    synapse: { en: 'Synapse', vi: 'Kết nối' },
    stronger: { en: 'Stronger', vi: 'Mạnh lên' },
    weaker: { en: 'Weaker', vi: 'Yếu đi' },
    atFirst: { en: 'Size at first', vi: 'Cỡ lúc đầu' },
    spikes: { en: 'When A and B fire', vi: 'Lúc A và B phát xung' },
    change: { en: 'Change in strength', vi: 'Thay đổi độ mạnh' },
    senderFirst: { en: 'A first', vi: 'A trước' },
    receiverFirst: { en: 'B first', vi: 'B trước' },
    opposite: { en: 'Opposite rule', vi: 'Quy tắc ngược' },
  },
  simplified: [
    {
      en: 'The synapse is drawn far too large next to the two neurons. Its size and its number of receptors stand for its strength, and they change much faster here than in a real brain.',
      vi: 'Synapse được vẽ to hơn thật rất nhiều so với hai neuron. Kích thước và số thụ thể tượng trưng cho độ mạnh của synapse, và ở đây chúng thay đổi nhanh hơn nhiều so với trong não thật.',
    },
    {
      en: 'The curve is drawn by hand after the classic textbook form. Real measurements scatter widely, and the time window is wider at some synapses than at others.',
      vi: 'Đường cong được vẽ phỏng theo dạng kinh điển trong sách. Số đo thật phân tán nhiều, và khung thời gian rộng hay hẹp là tuỳ từng synapse.',
    },
    {
      en: 'The scene shows only a few pairs of spikes. In experiments, they have to be repeated many times before a change can be measured.',
      vi: 'Cảnh này chỉ chiếu vài cặp xung. Trong thí nghiệm, phải lặp lại nhiều lần mới đo được thay đổi.',
    },
    {
      en: 'Real neurons fire in long, irregular series, not in neat pairs. A single input is rarely enough to make the next neuron fire.',
      vi: 'Neuron thật phát xung thành chuỗi dài, không đều, chứ không theo từng cặp gọn gàng. Chỉ một đầu vào thì hiếm khi đủ làm neuron kế tiếp phát xung.',
    },
  ],
  sources: ['neuronal-dynamics-hebb', 'feldman-stdp', UTH_CENTRAL_SYNAPSES],
});

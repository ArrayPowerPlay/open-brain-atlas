/**
 * Scene 7: Hebb's idea and spike-timing-dependent plasticity (STDP), where the order of two spikes matters.
 */
import { defineScene } from '../schema.ts';
import { UTH_CENTRAL_SYNAPSES } from '../sources.ts';

export const hebbianStdp = defineScene({
  id: 'hebbian-stdp',
  title: { en: 'Who fires first? (Hebb, STDP)', vi: 'Ai phát xung trước? (Hebb, STDP)' },
  description: {
    en: 'Neuron A sends signals to neuron B, next to a graph of how their link changes with timing. When A fires just before B, the link gets stronger, and when the order is reversed it gets weaker.',
    vi: 'Neuron A gửi tín hiệu cho neuron B, bên cạnh là đồ thị cho biết mối nối thay đổi theo thời điểm ra sao. A phát xung ngay trước B thì mối nối mạnh lên, đảo thứ tự lại thì nó yếu đi.',
  },
  phases: [
    {
      id: 'hebb',
      seconds: 8,
      title: { en: 'Hebb’s idea', vi: 'Ý tưởng của Hebb' },
      text: {
        en: 'If neuron A keeps helping to make neuron B fire, the link from A to B grows stronger. In short: “fire together, wire together”.',
        vi: 'Nếu neuron A nhiều lần góp phần làm neuron B phát xung, mối nối từ A tới B sẽ mạnh lên. Nói gọn: “cùng phát xung thì nối với nhau”.',
      },
    },
    {
      id: 'before',
      seconds: 9.5,
      title: { en: 'A just before B: stronger', vi: 'A ngay trước B: mạnh lên' },
      text: {
        en: 'That short version leaves out the order. Here A fires about 10\u00a0milliseconds (ms) before B, so A may have helped. After many repeats, the synapse is stronger.',
        vi: 'Câu nói gọn ấy bỏ mất thứ tự. Ở đây A phát xung trước B khoảng 10\u00a0mili giây (ms), nên có thể A đã góp phần. Lặp lại nhiều lần, synapse mạnh lên.',
      },
    },
    {
      id: 'after',
      seconds: 7.5,
      title: { en: 'A just after B: weaker', vi: 'A ngay sau B: yếu đi' },
      text: {
        en: 'Now B fires first and A follows 10\u00a0ms later. A came too late to have helped, and the synapse gets weaker.',
        vi: 'Giờ B phát xung trước, 10\u00a0ms sau mới tới A. A đến quá muộn nên không thể góp phần, và synapse yếu đi.',
      },
    },
    {
      id: 'window',
      seconds: 10,
      title: { en: 'A window of milliseconds', vi: 'Khung thời gian vài chục mili giây' },
      text: {
        en: 'This rule is called spike-timing-dependent plasticity (STDP). The link strengthens if A leads by up to about 20\u00a0ms. It weakens if B leads, sometimes even by 100\u00a0ms.',
        vi: 'Quy tắc này gọi là STDP: tính dẻo phụ thuộc thời điểm phát xung. Synapse mạnh lên khi A đi trước tối đa khoảng 20\u00a0ms. Nó yếu đi khi B đi trước, có khi tới tận 100\u00a0ms.',
      },
    },
    {
      id: 'variety',
      seconds: 8,
      title: { en: 'Not every synapse', vi: 'Không phải synapse nào cũng vậy' },
      text: {
        en: 'Some synapses follow the opposite rule. How often neurons fire and where the synapse sits matter too, and sometimes timing hardly counts.',
        vi: 'Có synapse theo quy tắc ngược lại. Tần số phát xung và vị trí của synapse cũng quan trọng, và đôi khi thời điểm gần như không có vai trò gì.',
      },
    },
  ],
  labels: {
    sender: { en: 'A sends', vi: 'A gửi tín hiệu' },
    receiver: { en: 'B receives', vi: 'B nhận tín hiệu' },
    synapse: { en: 'Synapse', vi: 'Mối nối' },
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
      en: 'The synapse is drawn far too large beside the two neurons. Its size and its number of receptors stand for its strength here, and they change much faster than in a real brain.',
      vi: 'Synapse được vẽ to hơn thật rất nhiều so với hai neuron. Ở đây, kích thước và số thụ thể của nó tượng trưng cho độ mạnh, và chúng thay đổi nhanh hơn nhiều so với trong não thật.',
    },
    {
      en: 'The curve is drawn by hand after the classic form. Measured points scatter widely, and the width of the window differs from synapse to synapse.',
      vi: 'Đường cong được vẽ phỏng theo dạng kinh điển. Số đo thật phân tán nhiều, và khung thời gian rộng hẹp tuỳ từng synapse.',
    },
    {
      en: 'The scene shows a few pairs of spikes. Experiments repeat them many times before a change can be measured.',
      vi: 'Cảnh này chỉ chiếu vài cặp xung. Trong thí nghiệm phải lặp lại nhiều lần mới đo được thay đổi.',
    },
    {
      en: 'Real neurons fire in long, irregular trains, not in neat pairs. A single input rarely makes the next neuron fire by itself.',
      vi: 'Neuron thật phát xung thành chuỗi dài, không đều, chứ không theo từng cặp gọn gàng. Một đầu vào đơn lẻ hiếm khi đủ làm neuron kế tiếp phát xung.',
    },
  ],
  sources: ['neuronal-dynamics-hebb', 'feldman-stdp', UTH_CENTRAL_SYNAPSES],
});

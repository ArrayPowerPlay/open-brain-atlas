/**
 * Scene 7: Hebb's idea and spike-timing-dependent plasticity (STDP), where the order of two spikes matters.
 */
import { defineScene } from '../schema.ts';
import { UTH_CENTRAL_SYNAPSES } from '../sources.ts';

export const hebbianStdp = defineScene({
  id: 'hebbian-stdp',
  title: { en: 'Hebbian learning and STDP', vi: 'Quy tắc Hebb và STDP' },
  description: {
    en: 'Neuron A sends signals to neuron B, next to a graph of how their link changes with timing. When A fires just before B, the link gets stronger, and when the order is reversed it gets weaker.',
    vi: 'Neuron A gửi tín hiệu cho neuron B, bên cạnh là đồ thị cho biết mối nối thay đổi theo thời điểm ra sao. A phát xung ngay trước B thì mối nối mạnh lên, đảo thứ tự lại thì nó yếu đi.',
  },
  phases: [
    {
      id: 'hebb',
      seconds: 6.5,
      title: { en: 'Hebb’s idea', vi: 'Ý tưởng của Hebb' },
      text: {
        en: 'If neuron A keeps helping to make neuron B fire, the link from A to B grows stronger. People often shorten this to “fire together, wire together”.',
        vi: 'Nếu neuron A nhiều lần góp phần làm neuron B phát xung, mối nối từ A tới B sẽ mạnh lên. Người ta hay nói gọn thành “cùng phát xung thì nối với nhau”.',
      },
    },
    {
      id: 'before',
      seconds: 7.5,
      title: { en: 'A just before B: stronger', vi: 'A ngay trước B: mạnh lên' },
      text: {
        en: 'The short version leaves out the order. Here A fires about 10 ms before B, so A may have helped. After many repeats, the synapse is stronger.',
        vi: 'Câu nói gọn ấy bỏ mất thứ tự. Ở đây A phát xung trước B khoảng 10 ms, nên có thể A đã góp phần. Lặp lại nhiều lần, synapse mạnh lên.',
      },
    },
    {
      id: 'after',
      seconds: 7.5,
      title: { en: 'A just after B: weaker', vi: 'A ngay sau B: yếu đi' },
      text: {
        en: 'Now B fires first and A follows 10 ms later. A came too late to have helped, and the synapse gets weaker.',
        vi: 'Giờ B phát xung trước, 10 ms sau mới tới A. A đến quá muộn nên không thể góp phần, và synapse yếu đi.',
      },
    },
    {
      id: 'window',
      seconds: 9,
      title: { en: 'A window of milliseconds', vi: 'Khung thời gian vài chục mili giây' },
      text: {
        en: 'This rule is called spike-timing-dependent plasticity, or STDP. Strengthening needs A to lead by up to about 20 ms. Weakening reaches further, to 20–100 ms, and beyond that little changes.',
        vi: 'Quy tắc này gọi là STDP, tính dẻo phụ thuộc thời điểm phát xung. Synapse mạnh lên khi A đi trước trong khoảng 20 ms. Phía yếu đi rộng hơn, tới 20–100 ms, còn xa hơn nữa thì hầu như không đổi.',
      },
    },
    {
      id: 'variety',
      seconds: 7.5,
      title: { en: 'Not every synapse', vi: 'Không phải synapse nào cũng vậy' },
      text: {
        en: 'Some synapses follow the opposite rule. How often the neurons fire and where the synapse sits matter as well, and sometimes timing hardly counts at all.',
        vi: 'Có synapse theo quy tắc ngược lại. Tần số phát xung và vị trí của synapse trên tế bào cũng quan trọng, và đôi khi thời điểm gần như không có vai trò gì.',
      },
    },
  ],
  labels: {
    sender: { en: 'A sends', vi: 'A gửi tín hiệu' },
    receiver: { en: 'B receives', vi: 'B nhận tín hiệu' },
    synapse: { en: 'Synapse', vi: 'Mối nối' },
    stronger: { en: 'Stronger', vi: 'Mạnh lên' },
    weaker: { en: 'Weaker', vi: 'Yếu đi' },
    spikes: { en: 'When A and B fire', vi: 'Lúc A và B phát xung' },
    change: { en: 'Change of the synapse', vi: 'Thay đổi của synapse' },
    senderFirst: { en: 'A first', vi: 'A trước' },
    receiverFirst: { en: 'B first', vi: 'B trước' },
    opposite: { en: 'Opposite rule', vi: 'Quy tắc ngược' },
  },
  simplified: [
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

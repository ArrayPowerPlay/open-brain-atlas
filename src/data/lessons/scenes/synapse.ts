/**
 * Scene 3: a signal crossing a chemical synapse that excites the next cell.
 */
import { defineScene } from '../schema.ts';
import { UTH_AMINO_ACIDS } from '../sources.ts';

export const synapse = defineScene({
  id: 'synapse',
  title: { en: 'Crossing a synapse', vi: 'Truyền tin qua synapse' },
  description: {
    en: 'The bulb at the end of an axon faces a small bump on a dendrite of the next neuron, with a narrow gap between them. An impulse arrives, calcium enters, and vesicles release neurotransmitter that opens channels on the other side.',
    vi: 'Đầu tận cùng của một sợi trục nằm sát một chỗ lồi nhỏ trên sợi nhánh của neuron kế tiếp, giữa chúng là một khe hẹp. Xung điện tới, canxi đi vào, các túi thả chất dẫn truyền và chất này mở kênh ở phía bên kia.',
  },
  phases: [
    {
      id: 'arrival',
      seconds: 7.5,
      title: { en: 'An impulse arrives', vi: 'Xung điện tới nơi' },
      text: {
        en: 'An action potential, the neuron’s electrical impulse, reaches the axon terminal. It cannot jump the gap, so chemicals must carry the message.',
        vi: 'Điện thế hoạt động, tức xung điện của neuron, chạy tới đầu tận cùng. Xung điện không vượt được khe hở nên phải nhờ hoá chất mang tin sang.',
      },
    },
    {
      id: 'calcium',
      seconds: 6.5,
      title: { en: 'Calcium enters', vi: 'Canxi đi vào' },
      text: {
        en: 'The change in voltage opens calcium channels. Calcium ions (Ca²⁺) flow into the terminal.',
        vi: 'Điện thế thay đổi làm các kênh canxi mở ra. Ion canxi (Ca²⁺) chảy vào đầu tận cùng.',
      },
    },
    {
      id: 'release',
      seconds: 6.5,
      title: { en: 'Vesicles release', vi: 'Các túi thả chất dẫn truyền' },
      text: {
        en: 'Ca²⁺ makes small packages, vesicles, fuse with the membrane. They empty their neurotransmitter into the gap, the synaptic cleft.',
        vi: 'Ca²⁺ khiến những túi nhỏ (vesicle) hoà vào màng. Chúng trút chất dẫn truyền thần kinh vào khe hở, gọi là khe synapse.',
      },
    },
    {
      id: 'binding',
      seconds: 6.5,
      title: { en: 'Receptors catch it', vi: 'Gắn vào thụ thể' },
      text: {
        en: 'The molecules drift across the cleft and dock on receptors that fit them, like a key in a lock.',
        vi: 'Các phân tử trôi qua khe và gắn vào những thụ thể vừa khớp với chúng, như chìa khoá với ổ khoá.',
      },
    },
    {
      id: 'response',
      seconds: 7,
      title: { en: 'Channels open', vi: 'Kênh mở ra' },
      text: {
        en: 'These receptors are also channels, and docking opens them. Sodium (Na⁺) flows in, nudging the next neuron closer to firing.',
        vi: 'Thụ thể ở đây cũng là kênh, có phân tử gắn vào thì mở. Natri (Na⁺) đi vào, đẩy neuron kế tiếp tới gần mức phát xung hơn.',
      },
    },
    {
      id: 'cleanup',
      seconds: 7.5,
      title: { en: 'Clearing up', vi: 'Dọn dẹp' },
      text: {
        en: 'The channels close. The terminal takes some molecules back (reuptake), and a neighbouring helper cell, the astrocyte, clears the rest.',
        vi: 'Kênh đóng lại. Đầu tận cùng thu hồi một phần (tái hấp thu), còn tế bào hình sao, một tế bào hỗ trợ ở cạnh, dọn phần còn lại.',
      },
    },
  ],
  labels: {
    terminal: { en: 'Axon terminal', vi: 'Đầu tận cùng' },
    vesicle: { en: 'Vesicle', vi: 'Túi synapse' },
    calciumChannel: { en: 'Ca²⁺ channel', vi: 'Kênh Ca²⁺' },
    cleft: { en: 'Synaptic cleft', vi: 'Khe synapse' },
    transmitter: { en: 'Neurotransmitter', vi: 'Chất dẫn truyền' },
    receptor: { en: 'Receptor', vi: 'Thụ thể' },
    nextNeuron: { en: 'Next neuron', vi: 'Neuron kế tiếp' },
    reuptake: { en: 'Reuptake', vi: 'Tái hấp thu' },
    astrocyte: { en: 'Astrocyte', vi: 'Tế bào hình sao' },
  },
  simplified: [
    {
      en: 'This is an excitatory synapse whose receptors are channels themselves. Other receptors work indirectly, and other synapses make the next cell less likely to fire.',
      vi: 'Đây là một synapse kích thích, có thụ thể cũng chính là kênh. Có loại thụ thể tác động gián tiếp, và có synapse lại làm tế bào kế tiếp khó phát xung hơn.',
    },
    {
      en: 'Sizes, distances and numbers are not to scale, the colours are invented, and everything is slowed down a great deal. The front of the cells is left out to show what is inside.',
      vi: 'Kích thước, khoảng cách và số lượng không đúng tỉ lệ, màu sắc là tự chọn, và mọi thứ được làm chậm đi rất nhiều. Mặt trước của các tế bào được bỏ đi để nhìn thấy bên trong.',
    },
    {
      en: 'How the gap is cleared depends on the neurotransmitter. Some are broken down by enzymes, which is not shown.',
      vi: 'Cách dọn khe tuỳ vào từng chất dẫn truyền. Có chất bị enzyme phân giải, điều này không vẽ ở đây.',
    },
  ],
  sources: ['brainfacts-synapses', UTH_AMINO_ACIDS],
});

/**
 * Scene 3: a signal crossing a chemical synapse that excites the next cell.
 */
import { defineScene } from '../schema.ts';
import { UTH_AMINO_ACIDS } from '../sources.ts';

export const synapse = defineScene({
  id: 'synapse',
  title: { en: 'Crossing a synapse', vi: 'Truyền tin qua synapse' },
  description: {
    en: 'The bulb at the end of an axon faces a small bump on a dendrite of the next neuron, with a narrow gap between them. An impulse arrives, calcium flows in, and small packages release a messenger chemical that opens channels on the other side.',
    vi: 'Đầu tận cùng của một sợi trục nằm sát một chỗ lồi nhỏ trên sợi nhánh của neuron kế tiếp, ở giữa là một khe hẹp. Khi xung điện tới, canxi tràn vào, các túi nhỏ thả chất dẫn truyền, và chất này mở kênh ở phía bên kia.',
  },
  phases: [
    {
      id: 'arrival',
      seconds: 7.5,
      title: { en: 'An impulse arrives', vi: 'Xung điện tới nơi' },
      text: {
        en: 'An action potential, the neuron’s electrical impulse, reaches the axon’s end. It cannot jump the gap, so chemicals must carry the message.',
        vi: 'Điện thế hoạt động, tức xung điện của neuron, chạy tới đầu tận cùng. Xung điện không vượt được khe hở nên phải nhờ hoá chất chuyển tin.',
      },
    },
    {
      id: 'calcium',
      seconds: 6.5,
      title: { en: 'Calcium enters', vi: 'Canxi đi vào' },
      text: {
        en: 'The change in voltage opens calcium channels, tiny gates. Calcium ions (Ca²⁺), charged particles, flow into the terminal.',
        vi: 'Điện thế thay đổi làm kênh canxi, những cổng nhỏ, mở ra. Ion canxi (Ca²⁺), một loại hạt mang điện, chảy vào đầu tận cùng.',
      },
    },
    {
      id: 'release',
      seconds: 6.5,
      title: { en: 'Vesicles empty out', vi: 'Các túi thả chất dẫn truyền' },
      text: {
        en: 'Ca²⁺ makes small packages called vesicles merge with the membrane. Their neurotransmitter spills into the gap, the synaptic cleft.',
        vi: 'Ca²⁺ khiến những túi nhỏ (vesicle) hoà vào màng. Chất dẫn truyền thần kinh trong túi đổ ra khe hở, gọi là khe synapse.',
      },
    },
    {
      id: 'binding',
      seconds: 6.5,
      title: { en: 'Receptors catch it', vi: 'Gắn vào thụ thể' },
      text: {
        en: 'The molecules drift across and dock on receptors of the next neuron, fitting like a key in a lock.',
        vi: 'Các phân tử trôi qua khe rồi gắn vào thụ thể, chỗ đón tin ở neuron kế tiếp, vừa khít như chìa với ổ.',
      },
    },
    {
      id: 'response',
      seconds: 7,
      title: { en: 'Channels open', vi: 'Kênh mở ra' },
      text: {
        en: 'These receptors are also channels, and docking opens them. Sodium (Na⁺) flows in and nudges the next neuron closer to firing.',
        vi: 'Thụ thể ở đây cũng là kênh: có phân tử gắn vào thì mở. Natri (Na⁺) đi vào, đẩy neuron kế tiếp tới gần mức phát xung hơn.',
      },
    },
    {
      id: 'cleanup',
      seconds: 7.5,
      title: { en: 'Clearing up', vi: 'Dọn dẹp' },
      text: {
        en: 'The channels close. The terminal takes some molecules back (reuptake), and a helper cell next to it, the astrocyte, clears the rest.',
        vi: 'Kênh đóng lại. Đầu tận cùng thu về một phần chất dẫn truyền (tái hấp thu), tế bào hình sao ở cạnh dọn phần còn lại.',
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
      en: 'This synapse excites the next cell, and its receptors are channels themselves. Other receptors work indirectly, and other synapses make the next cell less likely to fire.',
      vi: 'Synapse này kích thích tế bào kế tiếp, và thụ thể của nó cũng chính là kênh. Có loại thụ thể tác động gián tiếp, và có synapse lại làm tế bào kế tiếp khó phát xung hơn.',
    },
    {
      en: 'Sizes, distances and numbers are not to scale, the colours are invented, and everything is slowed down a great deal. The front of the cells is left out so that you can see inside.',
      vi: 'Kích thước, khoảng cách và số lượng không đúng tỉ lệ, màu sắc là tự chọn, và mọi thứ được làm chậm đi rất nhiều. Mặt trước của các tế bào được bỏ đi để bạn nhìn thấy bên trong.',
    },
    {
      en: 'How the gap is cleared depends on the neurotransmitter. Enzymes break some of them down, which is not shown here.',
      vi: 'Mỗi chất dẫn truyền được dọn khỏi khe theo cách riêng. Có chất bị enzyme phân giải, cảnh này không vẽ điều đó.',
    },
  ],
  sources: ['brainfacts-synapses', UTH_AMINO_ACIDS],
});

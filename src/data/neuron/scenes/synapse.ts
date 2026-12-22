/**
 * Scene 3: a signal crossing a chemical synapse that excites the next cell.
 */
import { defineScene } from '../schema.ts';
import { OPENSTAX_COMMUNICATION } from '../sources.ts';

export const synapse = defineScene({
  id: 'synapse',
  title: { en: 'Crossing a synapse', vi: 'Truyền tin qua synapse' },
  description: {
    en: 'The bulb at the end of an axon sits above the dendrite of the next neuron, with a narrow gap between them. An impulse arrives, calcium enters, and vesicles release neurotransmitter that opens channels on the other side.',
    vi: 'Đầu tận cùng của một sợi trục nằm trên sợi nhánh của neuron kế tiếp, giữa chúng là một khe hẹp. Xung điện tới, canxi đi vào, các túi thả chất dẫn truyền và chất này mở kênh ở phía bên kia.',
  },
  phases: [
    {
      id: 'arrival',
      seconds: 4.5,
      title: { en: 'An impulse arrives', vi: 'Xung điện tới nơi' },
      text: {
        en: 'An action potential reaches the axon terminal. Electricity cannot jump the gap, so the message has to be carried across by chemicals.',
        vi: 'Một điện thế hoạt động chạy tới đầu tận cùng sợi trục. Tín hiệu điện không vượt qua được khe hở, nên thông điệp phải nhờ hoá chất mang sang.',
      },
    },
    {
      id: 'calcium',
      seconds: 5,
      title: { en: 'Calcium enters', vi: 'Canxi đi vào' },
      text: {
        en: 'The change in voltage opens calcium channels. Ca²⁺ flows into the terminal.',
        vi: 'Điện thế thay đổi làm các kênh canxi mở ra. Ca²⁺ chảy vào đầu tận cùng.',
      },
    },
    {
      id: 'release',
      seconds: 5,
      title: { en: 'Vesicles release', vi: 'Các túi thả chất dẫn truyền' },
      text: {
        en: 'Ca²⁺ makes small packages called vesicles fuse with the membrane. They empty their neurotransmitter into the gap, the synaptic cleft.',
        vi: 'Ca²⁺ khiến những túi nhỏ (vesicle) hoà vào màng. Chúng trút chất dẫn truyền thần kinh vào khe synapse.',
      },
    },
    {
      id: 'binding',
      seconds: 5,
      title: { en: 'Receptors catch it', vi: 'Gắn vào thụ thể' },
      text: {
        en: 'The molecules drift across the cleft and dock on receptors that fit them, like a key in a lock.',
        vi: 'Các phân tử trôi qua khe và gắn vào những thụ thể vừa khớp với chúng, như chìa khoá với ổ khoá.',
      },
    },
    {
      id: 'response',
      seconds: 5,
      title: { en: 'Channels open', vi: 'Kênh mở ra' },
      text: {
        en: 'The receptors here are also channels, and docking opens them. Na⁺ flows in and nudges the next neuron closer to firing.',
        vi: 'Thụ thể ở đây cũng chính là kênh, có phân tử gắn vào thì mở. Na⁺ đi vào, đẩy neuron kế tiếp tới gần mức phát xung hơn.',
      },
    },
    {
      id: 'cleanup',
      seconds: 6.5,
      title: { en: 'Clearing up', vi: 'Dọn dẹp' },
      text: {
        en: 'The molecules let go and the channels close. The terminal takes some back in, called reuptake, and a neighboring astrocyte mops up the rest.',
        vi: 'Các phân tử rời ra và kênh đóng lại. Đầu tận cùng thu hồi một phần, gọi là tái hấp thu, còn tế bào hình sao bên cạnh dọn nốt phần còn lại.',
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
      en: 'Sizes, distances and numbers are not to scale, and everything is slowed down a great deal.',
      vi: 'Kích thước, khoảng cách và số lượng không đúng tỉ lệ, và mọi thứ được làm chậm đi rất nhiều.',
    },
    {
      en: 'How the gap is cleared depends on the neurotransmitter. Some are broken down by enzymes, which is not shown.',
      vi: 'Cách dọn khe tuỳ vào từng chất dẫn truyền. Có chất bị enzyme phân giải, điều này không vẽ ở đây.',
    },
  ],
  sources: ['brainfacts-synapses', OPENSTAX_COMMUNICATION],
});

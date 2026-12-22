/**
 * Scene 6: how one synapse gets stronger (LTP) or weaker (LTD) by adding or removing AMPA receptors.
 */
import { defineScene } from '../schema.ts';
import { AMPA_RECEPTORS, UTH_PLASTICITY } from '../sources.ts';

export const ltpLtd = defineScene({
  id: 'ltp-ltd',
  title: { en: 'LTP and LTD', vi: 'LTP và LTD' },
  description: {
    en: 'A synapse on a small spine, with AMPA and NMDA receptors, next to a chart of the response. Strong activity lets in a lot of calcium and adds AMPA receptors, while long, weak activity lets in little and removes some.',
    vi: 'Một synapse trên gai nhánh có thụ thể AMPA và NMDA, bên cạnh là hình so sánh đáp ứng. Hoạt động mạnh cho nhiều canxi vào và thêm thụ thể AMPA, còn hoạt động yếu, kéo dài cho ít canxi vào và rút bớt thụ thể.',
  },
  phases: [
    {
      id: 'before',
      seconds: 6,
      title: { en: 'An ordinary signal', vi: 'Một tín hiệu bình thường' },
      text: {
        en: 'Glutamate opens the AMPA receptors, and Na⁺ flows into the spine. It also reaches the NMDA receptors, but a magnesium ion (Mg²⁺) plugs them.',
        vi: 'Glutamate làm thụ thể AMPA mở ra và Na⁺ đi vào gai nhánh. Nó cũng gắn vào thụ thể NMDA, nhưng một ion magiê (Mg²⁺) đang bịt chỗ này.',
      },
    },
    {
      id: 'strong',
      seconds: 7,
      title: { en: 'Strong activity', vi: 'Hoạt động mạnh' },
      text: {
        en: 'Now many signals arrive in quick succession. The inside of the spine turns so positive that Mg²⁺ is pushed out, and a lot of Ca²⁺ flows in through the NMDA receptors.',
        vi: 'Giờ nhiều tín hiệu tới dồn dập. Bên trong gai nhánh trở nên dương tới mức đẩy Mg²⁺ ra, và nhiều Ca²⁺ đi vào qua thụ thể NMDA.',
      },
    },
    {
      id: 'insertion',
      seconds: 5,
      title: { en: 'More receptors', vi: 'Thêm thụ thể' },
      text: {
        en: 'The high Ca²⁺ level sets off reactions that put more AMPA receptors into the membrane.',
        vi: 'Lượng Ca²⁺ cao khởi động các phản ứng đưa thêm thụ thể AMPA lên màng.',
      },
    },
    {
      id: 'stronger',
      seconds: 5.5,
      title: { en: 'LTP: a bigger response', vi: 'LTP: đáp ứng lớn hơn' },
      text: {
        en: 'The same amount of glutamate now opens more channels, so the response is bigger. This lasting gain is long-term potentiation, or LTP.',
        vi: 'Vẫn lượng glutamate đó, nhưng giờ có nhiều kênh mở hơn nên đáp ứng lớn hơn. Sự tăng lâu dài này gọi là tăng cường dài hạn (LTP).',
      },
    },
    {
      id: 'weak',
      seconds: 8.5,
      title: { en: 'Weak activity that goes on', vi: 'Hoạt động yếu, kéo dài' },
      text: {
        en: 'At another synapse, slow signals keep coming for a long time. Only a little Ca²⁺ gets in. That sets off different reactions, and AMPA receptors are taken out of the membrane.',
        vi: 'Ở một synapse khác, tín hiệu thưa thớt nhưng kéo dài. Chỉ một ít Ca²⁺ vào được. Mức này khởi động những phản ứng khác, và một số thụ thể AMPA bị rút khỏi màng.',
      },
    },
    {
      id: 'weaker',
      seconds: 6,
      title: { en: 'LTD: a smaller response', vi: 'LTD: đáp ứng nhỏ hơn' },
      text: {
        en: 'The same glutamate now gives a smaller response. This is long-term depression, or LTD. Thanks to it, synapses do not get stuck at their maximum and can still learn something new.',
        vi: 'Cùng lượng glutamate nay cho đáp ứng nhỏ hơn, gọi là suy giảm dài hạn (LTD). Nhờ có nó, các synapse không bị kẹt ở mức mạnh nhất và vẫn còn học được điều mới.',
      },
    },
  ],
  labels: {
    sender: { en: 'Sending neuron', vi: 'Neuron gửi' },
    spine: { en: 'Dendritic spine', vi: 'Gai nhánh' },
    ampa: { en: 'AMPA receptor', vi: 'Thụ thể AMPA' },
    nmda: { en: 'NMDA receptor', vi: 'Thụ thể NMDA' },
    glutamate: { en: 'Glutamate', vi: 'Chất glutamate' },
    response: { en: 'Response to one signal', vi: 'Đáp ứng với một tín hiệu' },
    before: { en: 'Before', vi: 'Trước' },
    potentiated: { en: 'After LTP', vi: 'Sau LTP' },
    depressed: { en: 'After LTD', vi: 'Sau LTD' },
  },
  simplified: [
    {
      en: 'This is the best-known kind of LTP and LTD, studied mostly in the hippocampus. Other synapses change in other ways, for example by releasing more transmitter.',
      vi: 'Đây là dạng LTP và LTD được biết rõ nhất, nghiên cứu chủ yếu ở hồi hải mã. Synapse khác có thể thay đổi theo cách khác, chẳng hạn thả nhiều chất dẫn truyền hơn.',
    },
    {
      en: 'Real experiments use many more signals. The numbers of receptors and the sizes of the responses are made up to show the direction.',
      vi: 'Thí nghiệm thật dùng nhiều tín hiệu hơn hẳn. Số thụ thể và độ lớn đáp ứng ở đây chỉ để cho thấy chiều thay đổi.',
    },
    {
      en: 'The reactions between Ca²⁺ and the receptors involve many proteins, which are left out here.',
      vi: 'Từ Ca²⁺ tới việc thêm hay bớt thụ thể còn nhiều protein tham gia, cảnh này lược bỏ.',
    },
  ],
  sources: ['brainfacts-storing-memories', UTH_PLASTICITY, 'luscher-malenka-ltp-ltd', AMPA_RECEPTORS],
});

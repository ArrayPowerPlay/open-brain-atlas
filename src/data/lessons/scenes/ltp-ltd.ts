/**
 * Scene 6: how one synapse gets stronger (LTP) or weaker (LTD) by adding or removing AMPA receptors.
 */
import { defineScene } from '../schema.ts';
import { AMPA_RECEPTORS, UTH_PLASTICITY } from '../sources.ts';

export const ltpLtd = defineScene({
  id: 'ltp-ltd',
  title: { en: 'Stronger or weaker synapses (LTP/LTD)', vi: 'Synapse mạnh lên, yếu đi (LTP/LTD)' },
  description: {
    en: 'A synapse on a small bump with AMPA and NMDA receptors, next to a chart of how strongly it responds. Strong activity lets in a lot of calcium and adds AMPA receptors, while weak, drawn-out activity lets in little and removes some.',
    vi: 'Một synapse trên gai nhánh có thụ thể AMPA và NMDA, bên cạnh là hình so sánh độ mạnh của phản ứng. Hoạt động mạnh cho nhiều canxi vào và gắn thêm thụ thể AMPA, còn hoạt động yếu mà kéo dài cho ít canxi vào và rút bớt thụ thể.',
  },
  phases: [
    {
      id: 'receptors',
      seconds: 6.5,
      title: { en: 'Two kinds of receptor', vi: 'Hai loại thụ thể' },
      text: {
        en: 'At a synapse, two neurons meet. The receiving bump, a spine, has two kinds of receptor: AMPA and NMDA.',
        vi: 'Synapse là chỗ hai neuron gặp nhau. Trên gai nhánh, phía nhận tin, có hai loại thụ thể đón hoá chất: AMPA và NMDA.',
      },
    },
    {
      id: 'before',
      seconds: 6.5,
      title: { en: 'An ordinary signal', vi: 'Một tín hiệu bình thường' },
      text: {
        en: 'The sender releases glutamate, a chemical messenger. AMPA receptors let sodium (Na⁺) in; magnesium (Mg²⁺) plugs the NMDA ones.',
        vi: 'Neuron gửi thả ra glutamate, một chất dẫn truyền. Thụ thể AMPA cho natri (Na⁺) vào, còn thụ thể NMDA vẫn bị magiê (Mg²⁺) bịt lại.',
      },
    },
    {
      id: 'strong',
      seconds: 7,
      title: { en: 'Strong activity', vi: 'Hoạt động mạnh' },
      text: {
        en: 'Signals now come thick and fast. The spine turns so positive that Mg²⁺ is pushed out and much calcium (Ca²⁺) enters.',
        vi: 'Giờ tín hiệu tới dồn dập. Bên trong gai nhánh dương lên tới mức đẩy bật Mg²⁺ ra, và nhiều canxi (Ca²⁺) đi vào.',
      },
    },
    {
      id: 'insertion',
      seconds: 5,
      title: { en: 'More receptors', vi: 'Thêm thụ thể' },
      text: {
        en: 'All that Ca²⁺ makes the cell add AMPA receptors to its membrane, its outer skin.',
        vi: 'Nhiều Ca²⁺ như vậy khiến tế bào đưa thêm thụ thể AMPA lên màng, lớp vỏ bọc ngoài.',
      },
    },
    {
      id: 'stronger',
      seconds: 5.5,
      title: { en: 'LTP: a bigger response', vi: 'LTP: phản ứng mạnh hơn' },
      text: {
        en: 'The same glutamate now gets a bigger response. This lasting gain is called long-term potentiation (LTP).',
        vi: 'Vẫn lượng glutamate đó mà neuron phản ứng mạnh hơn. Synapse mạnh lên lâu dài: đó là tăng cường dài hạn (LTP).',
      },
    },
    {
      id: 'weak',
      seconds: 7.5,
      title: { en: 'Weak activity that goes on', vi: 'Hoạt động yếu, kéo dài' },
      text: {
        en: 'At another synapse, slow signals go on for long. Only a little Ca²⁺ gets in, and some AMPA receptors are removed.',
        vi: 'Ở một synapse khác, tín hiệu thưa thớt nhưng kéo dài. Chỉ một ít Ca²⁺ vào được, và một số thụ thể AMPA bị rút khỏi màng.',
      },
    },
    {
      id: 'weaker',
      seconds: 7,
      title: { en: 'LTD: a smaller response', vi: 'LTD: phản ứng yếu đi' },
      text: {
        en: 'The response is now smaller: long-term depression (LTD). It keeps synapses from getting stuck at full strength, so learning can continue.',
        vi: 'Phản ứng giờ yếu đi: đó là suy giảm dài hạn (LTD). Nhờ vậy synapse không bị kẹt ở mức mạnh nhất và ta vẫn học tiếp được.',
      },
    },
  ],
  labels: {
    sender: { en: 'Sending neuron', vi: 'Neuron gửi' },
    spine: { en: 'Dendritic spine', vi: 'Gai nhánh' },
    ampa: { en: 'AMPA receptor', vi: 'Thụ thể AMPA' },
    nmda: { en: 'NMDA receptor', vi: 'Thụ thể NMDA' },
    glutamate: { en: 'Glutamate', vi: 'Chất glutamate' },
    response: { en: 'Response to one signal', vi: 'Phản ứng với một tín hiệu' },
    count: { en: 'AMPA receptors', vi: 'Số thụ thể AMPA' },
    before: { en: 'Before', vi: 'Trước' },
    potentiated: { en: 'After LTP', vi: 'Sau LTP' },
    depressed: { en: 'After LTD', vi: 'Sau LTD' },
  },
  simplified: [
    {
      en: 'This is the best-known kind of LTP and LTD, studied mostly in the hippocampus. Other synapses change in other ways, for example by releasing more of their messenger chemical.',
      vi: 'Đây là dạng LTP và LTD được hiểu rõ nhất, chủ yếu nhờ nghiên cứu ở hồi hải mã. Synapse khác có thể thay đổi theo cách khác, chẳng hạn thả ra nhiều chất dẫn truyền hơn.',
    },
    {
      en: 'Real experiments use many more signals. The numbers of receptors and the sizes of the responses are made up, only to show which way things change.',
      vi: 'Thí nghiệm thật dùng nhiều tín hiệu hơn hẳn. Số thụ thể và độ mạnh của phản ứng ở đây chỉ để cho thấy chiều thay đổi, không phải số đo.',
    },
    {
      en: 'Receptors are drawn coming and going right at the synapse, in small bubbles of membrane. In reality, many enter next to it and then drift in.',
      vi: 'Ở đây thụ thể tới và rời đi trong các bọc màng nhỏ ngay tại synapse. Thật ra nhiều thụ thể vào màng ở chỗ bên cạnh rồi mới trôi tới.',
    },
    {
      en: 'Many proteins take part between the arrival of Ca²⁺ and the change in receptors. They are left out here.',
      vi: 'Từ lúc có Ca²⁺ tới lúc thêm hay bớt thụ thể còn nhiều protein tham gia. Cảnh này lược bỏ phần đó.',
    },
  ],
  sources: ['brainfacts-storing-memories', UTH_PLASTICITY, 'luscher-malenka-ltp-ltd', AMPA_RECEPTORS],
});

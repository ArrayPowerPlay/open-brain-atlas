/**
 * Scene 1: the parts of a neuron, then a signal passing through them.
 */
import { defineScene } from '../schema.ts';
import { UTH_CELL_TYPES, UTH_PROPAGATION } from '../sources.ts';

export const neuronAnatomy = defineScene({
  id: 'neuron-anatomy',
  title: { en: 'Parts of a neuron', vi: 'Cấu tạo neuron' },
  description: {
    en: 'A neuron with branching dendrites, a round cell body and a long axon wrapped in myelin. Each part lights up in turn, then a signal runs from the dendrites to the axon terminals.',
    vi: 'Một neuron có các sợi nhánh toả ra, thân tròn và một sợi trục dài bọc myelin. Từng phần lần lượt sáng lên, rồi một tín hiệu chạy từ sợi nhánh tới các đầu tận cùng.',
  },
  phases: [
    {
      id: 'overview',
      seconds: 5.5,
      title: { en: 'Meet a neuron', vi: 'Làm quen với neuron' },
      text: {
        en: 'A neuron is a cell that passes on electrical signals. Most share the same basic parts.',
        vi: 'Neuron là tế bào chuyên truyền tín hiệu điện. Hầu hết neuron đều có chung vài bộ phận cơ bản.',
      },
    },
    {
      id: 'dendrites',
      seconds: 4.5,
      title: { en: 'Dendrites', vi: 'Sợi nhánh (dendrite)' },
      text: {
        en: 'These branches pick up signals from other neurons at contact points called synapses.',
        vi: 'Các nhánh này nhận tín hiệu từ neuron khác, tại những điểm tiếp xúc gọi là synapse.',
      },
    },
    {
      id: 'soma',
      seconds: 5.5,
      title: { en: 'Cell body', vi: 'Thân tế bào (soma)' },
      text: {
        en: 'The cell body holds the nucleus and makes the cell’s proteins. Incoming signals pass through here.',
        vi: 'Thân tế bào chứa nhân và làm ra protein cho tế bào. Tín hiệu nhận được sẽ đi qua đây.',
      },
    },
    {
      id: 'hillock',
      seconds: 5,
      title: { en: 'Axon hillock', vi: 'Gò sợi trục (axon hillock)' },
      text: {
        en: 'Here the cell body becomes the axon, and the neuron starts its own signal.',
        vi: 'Tại đây, thân tế bào nối sang sợi trục và neuron bắt đầu phát tín hiệu của riêng mình.',
      },
    },
    {
      id: 'axon',
      seconds: 5.5,
      title: { en: 'Axon', vi: 'Sợi trục (axon)' },
      text: {
        en: 'The axon carries the signal away. Some are under a centimetre long, others over a metre.',
        vi: 'Sợi trục đưa tín hiệu đi xa. Có sợi chưa tới một xentimét, có sợi dài hơn một mét.',
      },
    },
    {
      id: 'myelin',
      seconds: 6.5,
      title: { en: 'Myelin', vi: 'Bao myelin' },
      text: {
        en: 'Helper cells called glia wrap many axons in fatty insulation: myelin. The small gaps are called nodes of Ranvier.',
        vi: 'Tế bào thần kinh đệm quấn myelin quanh nhiều sợi trục. Đó là lớp chất béo cách điện, có khe hở gọi là eo Ranvier.',
      },
    },
    {
      id: 'terminals',
      seconds: 5.5,
      title: { en: 'Axon terminals', vi: 'Đầu tận cùng sợi trục' },
      text: {
        en: 'The axon ends in small bulbs. They release neurotransmitters, the chemicals that carry the message on.',
        vi: 'Cuối sợi trục là các đầu phình. Chúng thả chất dẫn truyền thần kinh để báo tin cho tế bào kế tiếp.',
      },
    },
    {
      id: 'signal',
      seconds: 7,
      title: { en: 'The whole trip', vi: 'Trọn hành trình' },
      text: {
        en: 'Now all together: signals cross the dendrites and cell body, then a new signal starts and runs along the axon.',
        vi: 'Giờ ghép lại: tín hiệu đi qua sợi nhánh và thân tế bào, rồi một tín hiệu mới bật lên, chạy dọc sợi trục tới cuối.',
      },
    },
  ],
  labels: {
    dendrites: { en: 'Dendrites', vi: 'Sợi nhánh' },
    soma: { en: 'Cell body', vi: 'Thân tế bào' },
    nucleus: { en: 'Nucleus', vi: 'Nhân' },
    hillock: { en: 'Axon hillock', vi: 'Gò sợi trục' },
    axon: { en: 'Axon', vi: 'Sợi trục' },
    myelin: { en: 'Myelin', vi: 'Bao myelin' },
    node: { en: 'Node of Ranvier', vi: 'Eo Ranvier' },
    terminals: { en: 'Axon terminals', vi: 'Đầu tận cùng' },
  },
  simplified: [
    {
      en: 'This is one shape from the textbook. Real neurons vary a lot, and not every axon has myelin.',
      vi: 'Đây chỉ là một hình mẫu trong sách. Neuron thật rất đa dạng, và không phải sợi trục nào cũng có myelin.',
    },
    {
      en: 'Nothing is drawn to scale. Next to the cell body, a real axon is far thinner and longer, and the messenger chemicals are far too small to see as dots.',
      vi: 'Hình không theo tỉ lệ. So với thân tế bào, sợi trục thật mảnh và dài hơn nhiều, còn chất dẫn truyền thì quá nhỏ để thấy thành từng chấm.',
    },
    {
      en: 'Real neurons do not glow. The colours and light are only there to help you tell the parts apart.',
      vi: 'Neuron thật không phát sáng. Màu sắc và ánh sáng chỉ giúp bạn dễ phân biệt các phần.',
    },
    {
      en: 'The signal is slowed down and drawn as one smooth glow. In reality it travels differently in dendrites, bare axon and myelin; that is left out here.',
      vi: 'Tín hiệu được làm chậm lại và vẽ thành một vệt sáng chạy đều. Thật ra tín hiệu đi qua sợi nhánh, sợi trục trần và đoạn có myelin theo những cách khác nhau.',
    },
  ],
  sources: ['brainfacts-neurons-glia', UTH_CELL_TYPES, UTH_PROPAGATION],
});

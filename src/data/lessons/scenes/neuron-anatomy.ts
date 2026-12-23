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
    vi: 'Một neuron có các sợi nhánh toả ra, thân tròn và sợi trục dài bọc myelin. Từng phần lần lượt sáng lên, rồi một tín hiệu chạy từ sợi nhánh tới đầu tận cùng.',
  },
  phases: [
    {
      id: 'overview',
      seconds: 5.5,
      title: { en: 'Meet a neuron', vi: 'Làm quen với neuron' },
      text: {
        en: 'A neuron is a cell that passes on electrical signals. Most share the same basic parts.',
        vi: 'Neuron là loại tế bào chuyên truyền tín hiệu điện. Đa số neuron có chung vài bộ phận cơ bản.',
      },
    },
    {
      id: 'dendrites',
      seconds: 4.5,
      title: { en: 'Dendrites', vi: 'Sợi nhánh (dendrite)' },
      text: {
        en: 'These branches collect signals from other neurons at contact points called synapses.',
        vi: 'Các nhánh này nhận tín hiệu của neuron khác tại những điểm tiếp xúc gọi là synapse.',
      },
    },
    {
      id: 'soma',
      seconds: 5.5,
      title: { en: 'Cell body', vi: 'Thân tế bào (soma)' },
      text: {
        en: 'The cell body holds the nucleus and makes the cell’s proteins. Incoming signals pass through it.',
        vi: 'Thân tế bào chứa nhân và tạo ra protein mà tế bào cần. Tín hiệu nhận được đi qua đây.',
      },
    },
    {
      id: 'hillock',
      seconds: 5,
      title: { en: 'Axon hillock', vi: 'Gò sợi trục (axon hillock)' },
      text: {
        en: 'In this area, where the cell body becomes the axon, the neuron’s own signal starts.',
        vi: 'Ở vùng này, nơi thân tế bào chuyển thành sợi trục, neuron bắt đầu phát tín hiệu của chính nó.',
      },
    },
    {
      id: 'axon',
      seconds: 5.5,
      title: { en: 'Axon', vi: 'Sợi trục (axon)' },
      text: {
        en: 'The axon carries the signal away. Some are under a centimetre long, others over a metre.',
        vi: 'Sợi trục dẫn tín hiệu đi xa. Có sợi chưa tới một xentimét, có sợi dài hơn một mét.',
      },
    },
    {
      id: 'myelin',
      seconds: 6.5,
      title: { en: 'Myelin', vi: 'Bao myelin' },
      text: {
        en: 'Helper cells called glia wrap many axons in myelin, a fatty insulating layer. Its gaps are nodes of Ranvier.',
        vi: 'Tế bào thần kinh đệm bọc nhiều sợi trục bằng myelin, một lớp chất béo cách điện. Các khe hở nhỏ gọi là eo Ranvier.',
      },
    },
    {
      id: 'terminals',
      seconds: 5.5,
      title: { en: 'Axon terminals', vi: 'Đầu tận cùng sợi trục' },
      text: {
        en: 'The axon ends in branches with bulbs. These release neurotransmitters, chemical messengers for the next cell.',
        vi: 'Cuối sợi trục là các đầu phình. Chúng thả chất dẫn truyền thần kinh, chất mang tin tới tế bào kế tiếp.',
      },
    },
    {
      id: 'signal',
      seconds: 7,
      title: { en: 'The whole trip', vi: 'Trọn hành trình' },
      text: {
        en: 'All together: signals cross dendrites and cell body, then a new signal starts and runs along the axon to the terminals.',
        vi: 'Ghép lại: tín hiệu qua sợi nhánh và thân tế bào, rồi một tín hiệu mới bật lên và chạy dọc sợi trục tới các đầu tận cùng.',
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
      en: 'This is one textbook shape. Real neurons vary a lot, and not every axon has myelin.',
      vi: 'Đây là một hình mẫu trong sách. Neuron thật rất đa dạng, và không phải sợi trục nào cũng có myelin.',
    },
    {
      en: 'Nothing is to scale: a real axon is far thinner and longer compared with the cell body, and messengers are far too small to be seen as dots.',
      vi: 'Hình không theo tỉ lệ: so với thân tế bào, sợi trục thật mảnh và dài hơn nhiều, còn chất dẫn truyền nhỏ tới mức không thể thấy thành từng chấm.',
    },
    {
      en: 'Real neurons do not glow: colours and light only help to tell the parts apart.',
      vi: 'Neuron thật không phát sáng: màu sắc và ánh sáng chỉ để dễ phân biệt các phần.',
    },
    {
      en: 'The signal is slowed down and drawn as one smooth glow. How it differs between dendrites, bare axon and myelin is left out.',
      vi: 'Tín hiệu được làm chậm lại và vẽ thành một vệt sáng chạy đều. Cảnh này bỏ qua khác biệt giữa sợi nhánh, sợi trục trần và đoạn có myelin.',
    },
  ],
  sources: ['brainfacts-neurons-glia', UTH_CELL_TYPES, UTH_PROPAGATION],
});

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
      seconds: 4,
      title: { en: 'Meet a neuron', vi: 'Làm quen với neuron' },
      text: {
        en: 'This is a neuron, a cell that passes on electrical signals. Neurons come in many shapes, but most share the same basic parts.',
        vi: 'Đây là neuron, loại tế bào chuyên truyền tín hiệu điện. Neuron có nhiều hình dạng, nhưng đa số có chung vài bộ phận cơ bản.',
      },
    },
    {
      id: 'dendrites',
      seconds: 4.5,
      title: { en: 'Dendrites', vi: 'Sợi nhánh (dendrite)' },
      text: {
        en: 'Dendrites branch out from the cell body. They collect signals from other neurons at contact points called synapses.',
        vi: 'Sợi nhánh toả ra từ thân tế bào. Chúng nhận tín hiệu của các neuron khác tại những điểm tiếp xúc gọi là synapse.',
      },
    },
    {
      id: 'soma',
      seconds: 4.5,
      title: { en: 'Cell body', vi: 'Thân tế bào (soma)' },
      text: {
        en: 'The cell body, or soma, holds the nucleus and the machinery that builds the proteins the cell needs. Incoming signals pass through it on their way to the axon.',
        vi: 'Thân tế bào chứa nhân và bộ máy tạo ra protein mà tế bào cần. Tín hiệu nhận được đi qua đây để tới sợi trục.',
      },
    },
    {
      id: 'hillock',
      seconds: 4.5,
      title: { en: 'Axon hillock', vi: 'Gò sợi trục (axon hillock)' },
      text: {
        en: 'Here the cell body narrows into the axon. The hillock and the first stretch of axon form the trigger zone, where the neuron’s own signal starts.',
        vi: 'Đây là chỗ thân tế bào thu hẹp lại thành sợi trục. Gò sợi trục cùng đoạn đầu sợi trục là nơi neuron bắt đầu phát ra tín hiệu của chính nó.',
      },
    },
    {
      id: 'axon',
      seconds: 4.5,
      title: { en: 'Axon', vi: 'Sợi trục (axon)' },
      text: {
        en: 'The axon carries the signal away from the cell body. Some are only a fraction of a centimeter long, others more than a meter.',
        vi: 'Sợi trục dẫn tín hiệu rời khỏi thân tế bào. Có sợi chưa tới một xentimét, có sợi dài hơn một mét.',
      },
    },
    {
      id: 'myelin',
      seconds: 5,
      title: { en: 'Myelin', vi: 'Bao myelin' },
      text: {
        en: 'Many axons are wrapped in myelin, a fatty layer made by glial cells that insulates them. The small gaps in it, the nodes of Ranvier, matter for how the signal travels.',
        vi: 'Nhiều sợi trục được bọc myelin, lớp chất béo cách điện do tế bào thần kinh đệm tạo ra. Các khe hở nhỏ, gọi là eo Ranvier, có vai trò quan trọng trong cách tín hiệu truyền đi.',
      },
    },
    {
      id: 'terminals',
      seconds: 4.5,
      title: { en: 'Axon terminals', vi: 'Đầu tận cùng sợi trục' },
      text: {
        en: 'At its end the axon splits into branches tipped with small bulbs. These release chemical messengers, neurotransmitters, to the next cell.',
        vi: 'Ở cuối, sợi trục chia nhánh, mỗi nhánh kết thúc bằng một chỗ phình nhỏ. Từ đây chất dẫn truyền thần kinh được thả ra cho tế bào kế tiếp.',
      },
    },
    {
      id: 'signal',
      seconds: 7,
      title: { en: 'The whole trip', vi: 'Trọn hành trình' },
      text: {
        en: 'Now all together: signals arrive at the dendrites, cross the cell body, set off a new signal at the start of the axon, and run to the terminals.',
        vi: 'Giờ ghép lại: tín hiệu tới sợi nhánh, qua thân tế bào, làm bật lên một tín hiệu mới ở đầu sợi trục, rồi chạy tới các đầu tận cùng.',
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
      en: 'Nothing is to scale: a real axon is far thinner and longer compared with the cell body.',
      vi: 'Hình không theo tỉ lệ: so với thân tế bào, sợi trục thật mảnh và dài hơn nhiều.',
    },
    {
      en: 'The signal is slowed down and drawn as one smooth glow. How it differs between dendrites, bare axon and myelin is left out.',
      vi: 'Tín hiệu được làm chậm lại và vẽ thành một vệt sáng chạy đều. Cảnh này bỏ qua khác biệt giữa sợi nhánh, sợi trục trần và đoạn có myelin.',
    },
  ],
  sources: ['brainfacts-neurons-glia', UTH_CELL_TYPES, UTH_PROPAGATION],
});

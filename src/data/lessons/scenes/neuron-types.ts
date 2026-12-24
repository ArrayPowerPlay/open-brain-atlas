/**
 * Scene "Many shapes of neurons": five neurons that can be told apart by their outline alone, then three of them passing
 * one signal on. The shape follows from where a neuron collects signals and where it sends them.
 */
import { defineScene } from '../schema.ts';
import {
  PYRAMIDAL_CELLS, QBI_NEURON_TYPES, SPINAL_INTERNEURONS, UTH_CELL_TYPES, UTH_CEREBELLUM, UTH_INTRO, UTH_MOTOR_UNITS, UTH_TOUCH,
} from '../sources.ts';

export const neuronTypes = defineScene({
  id: 'neuron-types',
  title: { en: 'Many shapes of neurons', vi: 'Neuron có nhiều hình dạng' },
  description: {
    en: 'Five neurons side by side, each with its own outline: a sensory neuron coming from the skin, a motor neuron leading to a muscle, small interneurons, a pyramidal cell and a Purkinje cell. At the end a signal runs from the skin through three of them to the muscle, which shortens.',
    vi: 'Năm loại neuron đặt cạnh nhau, mỗi loại một dáng: neuron cảm giác đi từ da, neuron vận động dẫn tới cơ, các neuron trung gian nhỏ, tế bào tháp và tế bào Purkinje. Cuối cảnh, một tín hiệu chạy từ da qua ba loại đầu tới cơ, và cơ co lại.',
  },
  phases: [
    {
      id: 'lineup',
      seconds: 5,
      title: { en: 'Not all look alike', vi: 'Không neuron nào cũng giống nhau' },
      text: {
        en: 'The neuron you just met is only one shape. Here are some others.',
        vi: 'Neuron bạn vừa gặp chỉ là một kiểu dáng. Đây là vài kiểu khác.',
      },
    },
    {
      id: 'sensory',
      seconds: 7,
      title: { en: 'Sensory neuron', vi: 'Neuron cảm giác' },
      text: {
        en: 'One long fibre brings news from the skin to the spinal cord. The cell body sits to one side.',
        vi: 'Một sợi dài đưa tin từ da về tuỷ sống. Thân tế bào nằm lệch sang một bên sợi này.',
      },
    },
    {
      id: 'motor',
      seconds: 7,
      title: { en: 'Motor neuron', vi: 'Neuron vận động' },
      text: {
        en: 'Dendrites gather signals around the cell body. One long axon carries orders to a muscle, which shortens.',
        vi: 'Sợi nhánh gom tín hiệu quanh thân tế bào. Một sợi trục dài đưa lệnh tới cơ, làm cơ co lại.',
      },
    },
    {
      id: 'interneuron',
      seconds: 6.5,
      title: { en: 'Interneurons', vi: 'Neuron trung gian' },
      text: {
        en: 'They stand between other neurons. The ones here have short fibres and pass signals around among neighbours.',
        vi: 'Loại này đứng giữa các neuron khác. Ở đây chúng có sợi ngắn, chuyền tín hiệu qua lại với neuron ở gần.',
      },
    },
    {
      id: 'pyramidal',
      seconds: 6,
      title: { en: 'Pyramidal cell', vi: 'Tế bào tháp (pyramidal cell)' },
      text: {
        en: 'A pyramid-shaped body with a long dendrite on top: the most common neuron in the cerebral cortex.',
        vi: 'Thân hình tháp, có sợi nhánh dài vươn lên từ đỉnh. Đây là neuron phổ biến nhất ở vỏ não, lớp ngoài của não.',
      },
    },
    {
      id: 'purkinje',
      seconds: 6.5,
      title: { en: 'Purkinje cell', vi: 'Tế bào Purkinje' },
      text: {
        en: 'This cell of the cerebellum has dendrites like a large fan. From the side, the fan is almost flat.',
        vi: 'Tế bào này ở tiểu não, có sợi nhánh xoè như chiếc quạt lớn. Nhìn từ bên cạnh, chiếc quạt gần như phẳng.',
      },
    },
    {
      id: 'chain',
      seconds: 7,
      title: { en: 'In, processed, out', vi: 'Vào, xử lý, ra' },
      text: {
        en: 'Sensory neurons bring signals in, interneurons handle them and pass them on, motor neurons carry signals out to muscles.',
        vi: 'Neuron cảm giác đưa tín hiệu vào, neuron trung gian xử lý rồi chuyển tiếp, neuron vận động đưa tín hiệu ra tới cơ.',
      },
    },
  ],
  labels: {
    met: { en: 'The neuron you just met', vi: 'Neuron bạn vừa gặp' },
    skin: { en: 'Skin', vi: 'Da' },
    fibre: { en: 'Long fibre', vi: 'Sợi dài' },
    sideBody: { en: 'Cell body', vi: 'Thân tế bào' },
    dendrites: { en: 'Dendrites', vi: 'Sợi nhánh' },
    axon: { en: 'Long axon', vi: 'Sợi trục dài' },
    muscle: { en: 'Muscle', vi: 'Cơ' },
    short: { en: 'Short axon', vi: 'Sợi trục ngắn' },
    apical: { en: 'Long dendrite', vi: 'Sợi nhánh dài' },
    pyramid: { en: 'Pyramid-shaped body', vi: 'Thân hình tháp' },
    fan: { en: 'Fan of dendrites', vi: 'Quạt sợi nhánh' },
    sensory: { en: 'Sensory', vi: 'Cảm giác' },
    between: { en: 'Interneuron', vi: 'Trung gian' },
    motor: { en: 'Motor', vi: 'Vận động' },
  },
  simplified: [
    {
      en: 'These are only a few well-known shapes. The brain has a huge variety of neurons, and scientists are still working out how to sort them.',
      vi: 'Đây chỉ là vài hình dạng quen thuộc. Neuron trong não rất đa dạng, và các nhà khoa học vẫn đang tìm cách phân loại chúng.',
    },
    {
      en: 'Sensory, inter- and motor neuron are names for a job; this three-way split fits the spinal cord best. Pyramidal cells are named after their shape and Purkinje cells after a scientist, and both live elsewhere than drawn here.',
      vi: 'Cảm giác, trung gian, vận động là tên theo nhiệm vụ; cách chia ba này hợp nhất với tuỷ sống. Tế bào tháp gọi theo hình dáng, tế bào Purkinje theo tên nhà khoa học, và chúng không nằm cạnh ba loại kia như trong hình.',
    },
    {
      en: 'Not all interneurons are short: some reach distant parts of the spinal cord. And one signal never does the job alone, as many neurons work together.',
      vi: 'Không phải neuron trung gian nào cũng ngắn: có loại vươn tới những đoạn tuỷ sống ở xa. Một tín hiệu cũng không làm việc một mình, vì có nhiều neuron cùng tham gia.',
    },
    {
      en: 'Nothing is to scale: the long fibres are drawn far too short and thick, signals are slowed down, and every neuron passes them on in the same simple way here.',
      vi: 'Hình không theo tỉ lệ: các sợi dài được vẽ ngắn và dày hơn thật rất nhiều, tín hiệu chạy chậm lại, và ở đây neuron nào cũng chuyển tiếp theo cùng một cách đơn giản.',
    },
  ],
  sources: [
    'brainfacts-neurons-glia', UTH_INTRO, UTH_CELL_TYPES, QBI_NEURON_TYPES, UTH_TOUCH, UTH_MOTOR_UNITS, SPINAL_INTERNEURONS, PYRAMIDAL_CELLS, UTH_CEREBELLUM,
  ],
});

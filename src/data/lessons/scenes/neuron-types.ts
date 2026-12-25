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
  title: { en: 'Neurons come in many shapes', vi: 'Neuron có nhiều hình dạng' },
  description: {
    en: 'Five neurons side by side, each with its own shape: a sensory neuron coming from the skin, a motor neuron leading to a muscle, small interneurons, a pyramidal cell and a Purkinje cell. At the end a signal runs from the skin through the first three to the muscle, which contracts.',
    vi: 'Năm loại neuron đặt cạnh nhau, mỗi loại một dáng: neuron cảm giác đi từ da, neuron vận động dẫn tới cơ, các neuron trung gian nhỏ, tế bào tháp và tế bào Purkinje. Cuối cảnh, một tín hiệu chạy từ da qua ba loại đầu tới cơ, và cơ co lại.',
  },
  phases: [
    {
      id: 'lineup',
      seconds: 5,
      title: { en: 'They don’t all look alike', vi: 'Mỗi neuron một dáng' },
      text: {
        en: 'Neurons, the cells that pass on signals, come in many shapes. Here are a few.',
        vi: 'Neuron, tế bào chuyên truyền tín hiệu, không chỉ có một dáng. Đây là vài kiểu quen thuộc.',
      },
    },
    {
      id: 'sensory',
      seconds: 7,
      title: { en: 'Sensory neuron', vi: 'Neuron cảm giác' },
      text: {
        en: 'One long fibre carries news from the skin to the spinal cord. The cell body sits off to one side.',
        vi: 'Một sợi dài đưa tin từ da về tuỷ sống. Thân tế bào nằm lệch sang một bên của sợi.',
      },
    },
    {
      id: 'motor',
      seconds: 7,
      title: { en: 'Motor neuron', vi: 'Neuron vận động' },
      text: {
        en: 'Dendrites collect signals around the cell body. One long axon carries the orders to a muscle, which then contracts.',
        vi: 'Các sợi nhánh quanh thân tế bào gom tín hiệu về. Một sợi trục dài đưa lệnh tới cơ, khiến cơ co lại.',
      },
    },
    {
      id: 'interneuron',
      seconds: 6.5,
      title: { en: 'Interneurons', vi: 'Neuron trung gian' },
      text: {
        en: 'These sit between other neurons. The ones here have short fibres and pass signals around among their neighbours.',
        vi: 'Loại này đứng giữa các neuron khác. Neuron ở đây có sợi ngắn, chuyền tín hiệu cho nhau trong phạm vi gần.',
      },
    },
    {
      id: 'pyramidal',
      seconds: 6,
      title: { en: 'Pyramidal cell', vi: 'Tế bào tháp (pyramidal cell)' },
      text: {
        en: 'A pyramid-shaped body with a long dendrite on top. It is the most common neuron in the cortex.',
        vi: 'Thân có hình tháp, một sợi nhánh dài vươn lên từ đỉnh. Đây là neuron phổ biến nhất ở vỏ não.',
      },
    },
    {
      id: 'purkinje',
      seconds: 6.5,
      title: { en: 'Purkinje cell', vi: 'Tế bào Purkinje' },
      text: {
        en: 'This cell of the cerebellum spreads its dendrites like a large fan. From the side, it is almost flat.',
        vi: 'Tế bào này ở tiểu não, sợi nhánh xoè ra như chiếc quạt lớn. Nhìn từ bên cạnh, chiếc quạt gần như phẳng.',
      },
    },
    {
      id: 'chain',
      seconds: 7,
      title: { en: 'In, processed, out', vi: 'Vào, xử lý, ra' },
      text: {
        en: 'Sensory neurons bring signals in. Interneurons handle them and pass them on. Motor neurons carry signals out to the muscles.',
        vi: 'Neuron cảm giác đưa tín hiệu vào, neuron trung gian xử lý rồi chuyển tiếp, neuron vận động đưa tín hiệu ra tới cơ.',
      },
    },
  ],
  labels: {
    met: { en: 'The textbook neuron', vi: 'Neuron trong sách' },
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
      vi: 'Đây chỉ là vài hình dạng quen thuộc. Neuron trong não rất đa dạng, và các nhà khoa học vẫn đang tìm cách phân loại.',
    },
    {
      en: '“Sensory”, “inter-” and “motor” describe a job, and this three-way split fits the spinal cord best. Pyramidal cells are named after their shape and Purkinje cells after a scientist; in the body, neither sits next to the other three as drawn here.',
      vi: '“Cảm giác”, “trung gian”, “vận động” là gọi theo nhiệm vụ, và cách chia ba này hợp nhất với tuỷ sống. Tế bào tháp gọi theo hình dáng, tế bào Purkinje theo tên một nhà khoa học, và chúng không nằm cạnh ba loại kia như trong hình.',
    },
    {
      en: 'Not all interneurons are short: some reach distant parts of the spinal cord. And no single signal does the job alone, because many neurons work together.',
      vi: 'Không phải neuron trung gian nào cũng ngắn: có loại vươn tới những đoạn tuỷ sống ở xa. Và chỉ một tín hiệu thì không đủ, vì thật ra có nhiều neuron cùng tham gia.',
    },
    {
      en: 'Nothing is drawn to scale. The long fibres are far too short and thick, the signals are slowed down, and every neuron passes them on in the same simple way.',
      vi: 'Hình không theo tỉ lệ. Các sợi dài được vẽ ngắn và dày hơn thật rất nhiều, tín hiệu chạy chậm lại, và neuron nào cũng chuyển tín hiệu theo cùng một cách đơn giản.',
    },
  ],
  sources: [
    'brainfacts-neurons-glia', UTH_INTRO, UTH_CELL_TYPES, QBI_NEURON_TYPES, UTH_TOUCH, UTH_MOTOR_UNITS, SPINAL_INTERNEURONS, PYRAMIDAL_CELLS, UTH_CEREBELLUM,
  ],
});

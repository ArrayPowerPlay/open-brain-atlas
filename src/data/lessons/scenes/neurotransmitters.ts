/**
 * Scene: the chemicals that neurons use to talk, two that work nearly everywhere and four that come from small groups of
 * neurons but reach far. It plays on the 3D brain; what lights up when is in neurotransmittersStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_NEUROTRANSMITTERS, BRAIN_FACTS_BOOK, UTH_ACETYLCHOLINE, UTH_AMINES, UTH_AMINO_ACIDS, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const neurotransmitters = defineScene({
  id: 'neurotransmitters',
  title: { en: 'Chemical messengers', vi: 'Các chất dẫn truyền chính' },
  description: {
    en: 'A glass brain full of small signals. Then four groups of neurons deep inside light up in turn, their lines reaching far across the brain, while in the corner one and the same chemical makes a muscle contract and slows the heart.',
    vi: 'Một bộ não bằng kính đầy tín hiệu nhỏ. Rồi bốn nhóm neuron nằm sâu lần lượt sáng lên, đường nối toả đi rất xa, còn ở góc hình, cùng một chất làm cơ co lại nhưng làm tim đập chậm đi.',
  },
  phases: [
    {
      id: 'everywhere',
      seconds: 7,
      title: { en: 'Two that work everywhere', vi: 'Hai chất có ở khắp nơi' },
      text: {
        en: 'Two chemicals carry most of the messages in the brain. Glutamate excites other neurons; GABA inhibits them, holding them back.',
        vi: 'Hai chất lo phần lớn việc truyền tin trong não. Glutamate kích thích neuron khác, còn GABA thì ức chế, tức là kìm lại.',
      },
    },
    {
      id: 'dopamine',
      seconds: 8,
      title: { en: 'Dopamine from the midbrain', vi: 'Dopamine từ não giữa' },
      text: {
        en: 'Other chemicals come from small groups of neurons with very long axons. Midbrain dopamine takes part in movement and in learning from rewards.',
        vi: 'Có những chất chỉ do vài nhóm neuron nhỏ tiết ra, nhưng sợi trục vươn rất xa. Dopamine từ não giữa góp phần vào cử động và việc học từ phần thưởng.',
      },
    },
    {
      id: 'serotonin',
      seconds: 7.5,
      title: { en: 'Serotonin along the brainstem', vi: 'Serotonin dọc thân não' },
      text: {
        en: 'Serotonin comes from neurons along the middle of the brainstem. Their axons spread through the brain and down the spinal cord.',
        vi: 'Serotonin đến từ các nhóm neuron nằm dọc giữa thân não. Sợi trục của chúng toả khắp não và xuống cả tuỷ sống.',
      },
    },
    {
      id: 'noradrenaline',
      seconds: 7.5,
      title: { en: 'Noradrenaline from a tiny spot', vi: 'Noradrenaline từ một chấm nhỏ' },
      text: {
        en: 'A tiny spot in the pons sends noradrenaline to almost the whole brain. It is quiet in sleep and answers strong stimuli.',
        vi: 'Một chấm rất nhỏ ở cầu não gửi noradrenaline đi gần khắp não. Khi ta ngủ, nơi này im ắng; khi có kích thích mạnh, nó hoạt động hẳn lên.',
      },
    },
    {
      id: 'acetylcholine',
      seconds: 7.5,
      title: { en: 'Acetylcholine in brain and muscle', vi: 'Acetylcholine ở não và cơ' },
      text: {
        en: 'In the basal forebrain, another group sends acetylcholine to the cortex. The same chemical makes your muscles contract.',
        vi: 'Ở nền não trước, một nhóm khác gửi acetylcholine ra vỏ não. Cũng chính chất này làm cơ bắp của bạn co lại.',
      },
    },
    {
      id: 'receptors',
      seconds: 7.5,
      title: { en: 'The receptor decides', vi: 'Thụ thể mới quyết định' },
      text: {
        en: 'What a chemical does depends on the receptor that catches it. Acetylcholine excites the muscles in your arm but slows your heart.',
        vi: 'Một chất tác động ra sao còn tuỳ thụ thể, nơi tế bào đón nhận chất đó. Acetylcholine kích thích cơ ở cánh tay nhưng làm tim đập chậm đi.',
      },
    },
  ],
  labels: {
    glutamate: { en: 'Glutamate excites', vi: 'Glutamate kích thích' },
    gaba: { en: 'GABA inhibits', vi: 'GABA ức chế' },
    midbrain: { en: 'Midbrain', vi: 'Não giữa' },
    basalGanglia: { en: 'Basal ganglia', vi: 'Hạch nền' },
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    brainstem: { en: 'Middle of the brainstem', vi: 'Dọc giữa thân não' },
    pons: { en: 'A spot in the pons', vi: 'Một chấm ở cầu não' },
    basalForebrain: { en: 'Basal forebrain', vi: 'Nền não trước' },
    cortex: { en: 'Cortex', vi: 'Vỏ não' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'The 3D model does not contain these small groups of neurons. Their places are approximate, and only a few of their axons are drawn.',
      vi: 'Mô hình không có những nhóm neuron nhỏ này, nên vị trí của chúng chỉ là gần đúng. Hình cũng chỉ vẽ vài sợi trục.',
    },
    {
      en: 'The brain uses many more chemicals, and each one takes part in many things. None of them stands for a single feeling.',
      vi: 'Não còn dùng nhiều chất khác, và chất nào cũng tham gia nhiều việc. Không chất nào đại diện cho riêng một cảm xúc.',
    },
    {
      en: 'Other groups of neurons release these chemicals too. The acetylcholine that reaches the muscles and heart comes from other neurons, not from the basal forebrain.',
      vi: 'Còn những nhóm neuron khác cũng tiết ra các chất này. Acetylcholine tới cơ và tim là do neuron khác tiết ra, không phải từ nền não trước.',
    },
  ],
  sources: [UTH_AMINO_ACIDS, UTH_AMINES, UTH_ACETYLCHOLINE, BF_NEUROTRANSMITTERS, BRAIN_FACTS_BOOK, WHOLE_BRAIN_ACTIVE],
});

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
    en: 'A glass brain full of small signals; then four groups of neurons deep inside light up in turn, and their lines spread far. In the corner, one chemical makes a muscle contract and slows the heart.',
    vi: 'Một bộ não bằng kính đầy tín hiệu nhỏ, rồi bốn nhóm neuron nằm sâu lần lượt sáng lên và đường nối của chúng toả rất xa. Ở góc hình, cùng một chất làm cơ co lại nhưng làm tim đập chậm đi.',
  },
  phases: [
    {
      id: 'everywhere',
      seconds: 7,
      title: { en: 'Two that work everywhere', vi: 'Hai chất có ở khắp nơi' },
      text: {
        en: 'Two chemicals carry most of the messages in the brain. Glutamate excites other neurons, GABA inhibits them.',
        vi: 'Hai chất lo phần lớn việc truyền tin trong não. Glutamate kích thích neuron khác, còn GABA ức chế chúng.',
      },
    },
    {
      id: 'dopamine',
      seconds: 8,
      title: { en: 'Dopamine from the midbrain', vi: 'Dopamine từ não giữa' },
      text: {
        en: 'Other chemicals come from small groups of neurons with far-reaching axons. Dopamine from the midbrain takes part in movement and in learning from rewards.',
        vi: 'Có chất chỉ do vài nhóm neuron nhỏ tiết ra, nhưng sợi trục vươn rất xa. Dopamine từ não giữa góp phần vào cử động và học từ phần thưởng.',
      },
    },
    {
      id: 'serotonin',
      seconds: 7.5,
      title: { en: 'Serotonin along the brainstem', vi: 'Serotonin dọc thân não' },
      text: {
        en: 'Serotonin comes from groups along the middle of the brainstem. Their axons spread through the brain and down the spinal cord.',
        vi: 'Serotonin đến từ các nhóm neuron nằm dọc giữa thân não. Sợi trục của chúng toả khắp não và xuống cả tuỷ sống.',
      },
    },
    {
      id: 'noradrenaline',
      seconds: 7.5,
      title: { en: 'Noradrenaline from a tiny spot', vi: 'Noradrenaline từ một đốm nhỏ' },
      text: {
        en: 'A tiny spot in the pons sends noradrenaline to almost the whole brain. Quiet in sleep, it speaks up at strong stimuli.',
        vi: 'Một đốm rất nhỏ ở cầu não gửi noradrenaline tới gần khắp não. Nó im ắng khi ta ngủ, và lên tiếng khi có kích thích mạnh.',
      },
    },
    {
      id: 'acetylcholine',
      seconds: 7.5,
      title: { en: 'Acetylcholine in brain and muscle', vi: 'Acetylcholine ở não và cơ' },
      text: {
        en: 'In the basal forebrain, another group sends acetylcholine to the cortex. The same chemical makes your muscles contract.',
        vi: 'Ở nền não trước, một nhóm khác gửi acetylcholine ra vỏ não. Cũng chính chất này làm các cơ của bạn co lại.',
      },
    },
    {
      id: 'receptors',
      seconds: 7.5,
      title: { en: 'The receptor decides', vi: 'Thụ thể mới quyết định' },
      text: {
        en: 'What a chemical does depends on the receptor. Acetylcholine excites the muscle of your arm, but it slows the heart.',
        vi: 'Một chất gây ra tác động gì là tuỳ vào thụ thể nhận nó. Acetylcholine kích thích cơ ở cánh tay, nhưng lại làm tim đập chậm đi.',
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
    pons: { en: 'A spot in the pons', vi: 'Một đốm ở cầu não' },
    basalForebrain: { en: 'Basal forebrain', vi: 'Nền não trước' },
    cortex: { en: 'Cortex', vi: 'Vỏ não' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'The model does not contain these small groups of neurons. Their places are approximate, and only a few of their axons are drawn.',
      vi: 'Mô hình không có những nhóm neuron nhỏ này. Vị trí của chúng là gần đúng, và hình chỉ vẽ vài sợi trục.',
    },
    {
      en: 'The brain uses many more chemicals, and each takes part in many things. None of them stands for a single feeling.',
      vi: 'Não còn dùng nhiều chất khác, và mỗi chất tham gia nhiều việc. Không chất nào đại diện cho riêng một cảm xúc.',
    },
    {
      en: 'Other groups of neurons release these chemicals too. The acetylcholine for muscles and heart comes from other neurons, not from the basal forebrain.',
      vi: 'Còn những nhóm neuron khác cũng tiết ra các chất này. Acetylcholine tới cơ và tim là do neuron khác tiết ra, không phải từ nền não trước.',
    },
  ],
  sources: [UTH_AMINO_ACIDS, UTH_AMINES, UTH_ACETYLCHOLINE, BF_NEUROTRANSMITTERS, BRAIN_FACTS_BOOK, WHOLE_BRAIN_ACTIVE],
});

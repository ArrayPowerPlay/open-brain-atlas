/**
 * Scene: three diseases that harm the brain in three different ways. For understanding only: no list of symptoms, nothing
 * about treatment. It plays on the 3D brain; what lights up when is in src/features/lessons/scenes/brainDisordersStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_ALZHEIMERS, BF_PARKINSONS, BF_STROKE, ISCHAEMIC_STROKE, NHLBI_STROKE, UTH_BASAL_GANGLIA_DISORDERS, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const brainDisorders = defineScene({
  id: 'brain-disorders',
  title: { en: 'When things go wrong', vi: 'Khi não gặp trục trặc' },
  description: {
    en: 'A healthy brain with a few sketched blood vessels. One area loses its blood supply and dims, then many connections slowly fade, beginning near the hippocampus, and finally a small group of cells in the midbrain goes out.',
    vi: 'Một bộ não khoẻ mạnh với vài mạch máu vẽ phác. Một vùng mất máu nuôi và tối đi, sau đó nhiều kết nối mờ dần, bắt đầu từ gần hồi hải mã, và cuối cùng một nhóm nhỏ tế bào ở não giữa tắt dần.',
  },
  phases: [
    {
      id: 'healthy',
      seconds: 7,
      title: { en: 'A brain needs blood', vi: 'Não cần máu' },
      text: {
        en: 'For understanding only, not medical advice. The brain needs a constant flow of blood to bring it oxygen and nutrients.',
        vi: 'Chỉ để hiểu biết, không phải lời khuyên y tế. Lúc nào não cũng cần dòng máu mang oxy và chất dinh dưỡng tới.',
      },
    },
    {
      id: 'stroke',
      seconds: 8,
      title: { en: 'Stroke: the supply is cut', vi: 'Đột quỵ: mất máu nuôi' },
      text: {
        en: 'In a stroke, a blood vessel in the brain gets blocked or bursts. Cells cut off from the blood begin to die within minutes.',
        vi: 'Khi đột quỵ, một mạch máu trong não bị tắc hoặc vỡ. Chỉ trong vài phút, những tế bào không còn máu nuôi bắt đầu chết.',
      },
    },
    {
      id: 'place',
      seconds: 7.5,
      title: { en: 'The place matters', vi: 'Còn tuỳ vị trí' },
      text: {
        en: 'What is affected depends on the place: movement, speech or sight, for example. The brain can rewire itself and regain some abilities.',
        vi: 'Ảnh hưởng ra sao còn tuỳ vị trí: cử động, lời nói hay thị giác chẳng hạn. Não có thể nối lại và lấy lại một phần khả năng.',
      },
    },
    {
      id: 'alzheimers',
      seconds: 7.5,
      title: { en: 'Alzheimer’s: a slow loss', vi: 'Alzheimer: mất từ từ' },
      text: {
        en: 'In Alzheimer’s disease, proteins clump together and synapses are gradually lost. Areas that matter for memory are affected early.',
        vi: 'Ở bệnh Alzheimer, một số protein vón lại và synapse mất dần theo thời gian. Những vùng quan trọng với trí nhớ bị ảnh hưởng sớm.',
      },
    },
    {
      id: 'parkinsons',
      seconds: 8,
      title: { en: 'Parkinson’s: one small group', vi: 'Parkinson: một nhóm nhỏ' },
      text: {
        en: 'In Parkinson’s disease, a small group of neurons that release dopamine slowly dies. Their signals to the basal ganglia weaken, and moving gets harder.',
        vi: 'Ở bệnh Parkinson, một nhóm nhỏ neuron tiết dopamine chết dần. Tín hiệu từ chúng tới hạch nền yếu đi, nên người bệnh khó cử động hơn.',
      },
    },
    {
      id: 'three-ways',
      seconds: 7,
      title: { en: 'Three diseases, three ways', vi: 'Ba bệnh, ba cách' },
      text: {
        en: 'Each harms the brain differently: blood is cut off, many networks fade, or one small group of cells is lost.',
        vi: 'Mỗi bệnh làm hại não theo một cách: mất máu nuôi, nhiều mạng lưới mờ dần, hoặc một nhóm nhỏ tế bào mất đi.',
      },
    },
  ],
  labels: {
    vessels: { en: 'Blood vessels (sketch)', vi: 'Mạch máu (vẽ phác)' },
    blocked: { en: 'Blocked here', vi: 'Tắc ở đây' },
    noBlood: { en: 'Gets no blood', vi: 'Không có máu nuôi' },
    movement: { en: 'Movement', vi: 'Cử động' },
    speech: { en: 'Speech', vi: 'Lời nói' },
    sight: { en: 'Sight', vi: 'Thị giác' },
    hippocampus: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    substantiaNigra: { en: 'Substantia nigra', vi: 'Chất đen' },
    basalGanglia: { en: 'Basal ganglia', vi: 'Hạch nền' },
  },
  simplified: [
    {
      en: 'This page is for understanding only. If you are worried about your health, please ask a doctor; a suspected stroke is an emergency, so call for emergency help at once.',
      vi: 'Trang này chỉ để hiểu biết. Nếu lo lắng về sức khoẻ, bạn hãy hỏi bác sĩ; nếu nghi là đột quỵ thì phải gọi cấp cứu ngay.',
    },
    ...BRAIN_NOTES,
    {
      en: 'Every person is affected differently. This scene cannot tell anyone whether they have a disease.',
      vi: 'Mỗi người bị ảnh hưởng một khác. Cảnh này không thể cho biết ai có mắc bệnh hay không.',
    },
    {
      en: 'Each disease is shown through one main change only. Parkinson’s affects more than movement, and Alzheimer’s affects more than memory.',
      vi: 'Mỗi bệnh ở đây chỉ được kể qua một thay đổi chính. Bệnh Parkinson không chỉ ảnh hưởng tới cử động, và bệnh Alzheimer không chỉ ảnh hưởng tới trí nhớ.',
    },
    {
      en: 'Clumped proteins are found in Alzheimer’s disease, but it is not proven that they cause it. Nor is it fully known why the neurons die in Parkinson’s disease.',
      vi: 'Bệnh Alzheimer đi kèm với protein vón lại, nhưng chưa chứng minh được đó là nguyên nhân. Vì sao neuron chết trong bệnh Parkinson cũng chưa rõ hết.',
    },
    {
      en: 'The model has no blood vessels and no substantia nigra. The vessels are sketched in, and the substantia nigra is only roughly in the right place.',
      vi: 'Mô hình không có mạch máu và chất đen. Mạch máu chỉ là vẽ phác, còn vị trí chất đen là gần đúng.',
    },
    {
      en: 'Only a blocked blood vessel is shown, not one that bursts.',
      vi: 'Hình chỉ cho thấy mạch máu bị tắc, không có mạch máu bị vỡ.',
    },
  ],
  sources: [BF_STROKE, NHLBI_STROKE, ISCHAEMIC_STROKE, BF_ALZHEIMERS, BF_PARKINSONS, UTH_BASAL_GANGLIA_DISORDERS, WHOLE_BRAIN_ACTIVE],
});

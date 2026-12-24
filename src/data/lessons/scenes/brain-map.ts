/**
 * Scene: the large parts of the brain, and the connections that let them work together. It plays on the 3D brain; what
 * lights up when is in src/features/lessons/scenes/brainMapStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_NEURAL_NETWORKS, UTH_HEARING_PATHWAYS, UTH_NERVOUS_SYSTEM, WHITE_MATTER_REVIEW, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const brainMap = defineScene({
  id: 'brain-map',
  title: { en: 'A map of the brain', vi: 'Bản đồ bộ não' },
  description: {
    en: 'A brain of glowing glass. Its lobes light up one by one, then the bundles of axons under the cortex, the deep parts, the brainstem and the cerebellum, until signals run from the thalamus to several lobes, one after the other.',
    vi: 'Một bộ não bằng kính phát sáng. Các thuỳ lần lượt sáng lên, rồi tới các bó sợi trục dưới vỏ não, các vùng sâu, thân não và tiểu não, và cuối cùng tín hiệu lần lượt chạy từ đồi thị tới nhiều thuỳ não.',
  },
  phases: [
    {
      id: 'lobes',
      seconds: 9,
      title: { en: 'Four lobes', vi: 'Bốn thuỳ não' },
      text: {
        en: 'The cortex is the folded outer layer of the brain. Each half has four main lobes: frontal, parietal, temporal and occipital.',
        vi: 'Vỏ não là lớp ngoài đầy nếp gấp của não. Mỗi nửa não có bốn thuỳ chính: trán, đỉnh, thái dương và chẩm.',
      },
    },
    {
      id: 'white-matter',
      seconds: 5.5,
      title: { en: 'White matter below', vi: 'Chất trắng bên dưới' },
      text: {
        en: 'Under the cortex lies the white matter: axons wrapped in myelin and bundled together.',
        vi: 'Dưới vỏ não là chất trắng, gồm các sợi trục bọc myelin, bó lại với nhau.',
      },
    },
    {
      id: 'links',
      seconds: 11,
      title: { en: 'Three kinds of connections', vi: 'Ba kiểu kết nối' },
      text: {
        en: 'Some bundles join the two halves; the largest is the corpus callosum. Others connect regions within one half. Still others connect the cortex with the parts below.',
        vi: 'Có bó nối hai nửa não, lớn nhất là thể chai. Có bó nối các vùng trong cùng một nửa. Có bó nối vỏ não với các phần bên dưới.',
      },
    },
    {
      id: 'deep',
      seconds: 6.5,
      title: { en: 'Deep inside', vi: 'Các vùng sâu' },
      text: {
        en: 'The thalamus passes on signals from most senses. The hippocampus helps form memories; the basal ganglia help guide movement.',
        vi: 'Đồi thị chuyển tiếp tín hiệu từ hầu hết giác quan. Hồi hải mã giúp tạo ký ức, hạch nền giúp điều chỉnh cử động.',
      },
    },
    {
      id: 'brainstem',
      seconds: 6.5,
      title: { en: 'Brainstem and cerebellum', vi: 'Thân não và tiểu não' },
      text: {
        en: 'The brainstem joins the brain to the spinal cord and helps control breathing. The cerebellum helps coordinate movement.',
        vi: 'Thân não nối não với tuỷ sống và giúp điều chỉnh nhịp thở. Tiểu não giúp phối hợp cử động.',
      },
    },
    {
      id: 'together',
      seconds: 6.5,
      title: { en: 'Always as a team', vi: 'Luôn làm việc cùng nhau' },
      text: {
        en: 'No region works alone. When you watch a film, signals pass through the thalamus and several lobes.',
        vi: 'Không vùng nào làm việc một mình. Khi bạn xem phim, tín hiệu đi qua đồi thị và nhiều thuỳ não.',
      },
    },
  ],
  labels: {
    frontal: { en: 'Frontal lobe', vi: 'Thuỳ trán' },
    parietal: { en: 'Parietal lobe', vi: 'Thuỳ đỉnh' },
    temporal: { en: 'Temporal lobe', vi: 'Thuỳ thái dương' },
    occipital: { en: 'Occipital lobe', vi: 'Thuỳ chẩm' },
    whiteMatter: { en: 'White matter', vi: 'Chất trắng' },
    leftHalf: { en: 'Left half', vi: 'Nửa trái' },
    rightHalf: { en: 'Right half', vi: 'Nửa phải' },
    callosum: { en: 'Corpus callosum', vi: 'Thể chai' },
    within: { en: 'Within one half', vi: 'Trong cùng một nửa' },
    below: { en: 'Cortex and parts below', vi: 'Vỏ não và phần dưới' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    hippocampus: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    basalGanglia: { en: 'Basal ganglia', vi: 'Hạch nền' },
    brainstem: { en: 'Brainstem', vi: 'Thân não' },
    cerebellum: { en: 'Cerebellum', vi: 'Tiểu não' },
    spinalCord: { en: 'Spinal cord', vi: 'Tuỷ sống' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'Every region takes part in many tasks, and most tasks need many regions. The jobs named here are only examples.',
      vi: 'Vùng nào cũng tham gia nhiều việc, và hầu như việc gì cũng cần nhiều vùng. Các chức năng nêu ở đây chỉ là ví dụ.',
    },
    {
      en: 'Only a few bundles are shown, much thicker and slower than in reality. The spinal cord is not part of the model; it is sketched in and fades out.',
      vi: 'Hình chỉ vẽ vài bó sợi, dày hơn và chậm hơn thật rất nhiều. Mô hình không có tuỷ sống; phần này được vẽ phác và mờ dần.',
    },
  ],
  sources: ['brainfacts-brain-landmarks', BF_NEURAL_NETWORKS, UTH_NERVOUS_SYSTEM, UTH_HEARING_PATHWAYS, WHITE_MATTER_REVIEW, WHOLE_BRAIN_ACTIVE],
});

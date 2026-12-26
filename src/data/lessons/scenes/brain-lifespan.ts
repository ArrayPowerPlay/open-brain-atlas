/**
 * Scene: how the brain changes from the first years to old age. It plays on the 3D brain; what lights up when is in
 * src/features/lessons/scenes/brainLifespanStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_AGEING, BF_PLASTIC_BRAIN, BF_TEEN_BRAIN, BRAIN_FACTS_BOOK, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const brainLifespan = defineScene({
  id: 'brain-lifespan',
  title: { en: 'A changing brain', vi: 'Não thay đổi theo tuổi' },
  description: {
    en: 'Large numbers of connections appear on the cortex, then some fade while others grow brighter, and signals speed up. In the corner, a branch of a neuron gains and loses synapses above a line of ages from 0 to 80.',
    vi: 'Rất nhiều kết nối hiện lên trên vỏ não, rồi một số mờ đi, số khác sáng hơn, và tín hiệu chạy nhanh dần. Ở góc hình, một nhánh neuron mọc thêm rồi bớt đi synapse, bên dưới là thước tuổi từ 0 tới 80.',
  },
  phases: [
    {
      id: 'bloom',
      seconds: 7,
      title: { en: 'A burst of connections', vi: 'Kết nối mọc rộ' },
      text: {
        en: 'In early life, connections between neurons (synapses) grow very fast. A two-year-old has about 50\u00a0percent more synapses than an adult.',
        vi: 'Những năm đầu đời, kết nối giữa các neuron (synapse) mọc rất nhanh. Trẻ hai tuổi có nhiều synapse hơn người lớn khoảng 50%.',
      },
    },
    {
      id: 'pruning',
      seconds: 7.5,
      title: { en: 'Trimming', vi: 'Tỉa bớt' },
      text: {
        en: 'Then the brain trims back. Synapses used often get stronger; those hardly used disappear. This is fine-tuning, not damage.',
        vi: 'Rồi não tỉa bớt. Synapse nào hay dùng thì mạnh lên, ít dùng thì mất đi. Đó là tinh chỉnh, không phải hư hại.',
      },
    },
    {
      id: 'myelin',
      seconds: 8,
      title: { en: 'Faster signals', vi: 'Tín hiệu nhanh hơn' },
      text: {
        en: 'More and more axons get wrapped in insulating myelin, so signals travel faster. Areas for sight and hearing come early, the frontal lobe late.',
        vi: 'Ngày càng nhiều sợi trục được bọc lớp cách điện myelin, nên tín hiệu chạy nhanh hơn. Vùng nhìn và vùng nghe được bọc sớm, thuỳ trán thì muộn.',
      },
    },
    {
      id: 'teens',
      seconds: 7.5,
      title: { en: 'The teenage years', vi: 'Tuổi thiếu niên' },
      text: {
        en: 'In teenagers, deep areas involved in reward seem to mature before the prefrontal cortex. It is a great time to learn, too.',
        vi: 'Ở tuổi thiếu niên, các vùng sâu liên quan tới phần thưởng có vẻ trưởng thành sớm hơn vỏ não trước trán. Đây cũng là lúc ta học rất tốt.',
      },
    },
    {
      id: 'adult',
      seconds: 7,
      title: { en: 'Never finished', vi: 'Không bao giờ “xong”' },
      text: {
        en: 'There is no birthday on which your brain is finished. Whenever you learn something new, some connections change.',
        vi: 'Không có tuổi nào mà não được coi là đã “xong”. Mỗi khi bạn học điều mới, một số kết nối lại thay đổi.',
      },
    },
    {
      id: 'old-age',
      seconds: 8,
      title: { en: 'Growing old', vi: 'Khi về già' },
      text: {
        en: 'With age, some areas slowly shrink and names take longer to recall. Skills such as cycling mostly stay, and most neurons live on.',
        vi: 'Về già, một số vùng não nhỏ dần và ta nhớ tên chậm hơn. Kỹ năng như đạp xe thì hầu như vẫn còn, và phần lớn neuron vẫn sống.',
      },
    },
  ],
  labels: {
    links: { en: 'New connections', vi: 'Kết nối mới' },
    kept: { en: 'Often used', vi: 'Hay dùng' },
    sight: { en: 'Sight: early', vi: 'Nhìn: sớm' },
    hearing: { en: 'Hearing: early', vi: 'Nghe: sớm' },
    frontal: { en: 'Frontal lobe: late', vi: 'Thuỳ trán: muộn' },
    reward: { en: 'Basal ganglia', vi: 'Hạch nền' },
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    learned: { en: 'Something new learned', vi: 'Vừa học điều mới' },
    hippocampus: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    cerebellum: { en: 'Cerebellum', vi: 'Tiểu não' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'The model is the brain of one adult. Its shape stays the same here; only light and lines show how a brain changes over a lifetime.',
      vi: 'Mô hình là não của một người lớn. Hình dạng được giữ nguyên trong cả cảnh; chỉ ánh sáng và đường nối thể hiện thay đổi qua các tuổi.',
    },
    {
      en: 'In the last step, the light marks three areas that shrink the most.',
      vi: 'Ở bước cuối, ánh sáng đánh dấu ba vùng nhỏ đi nhiều nhất.',
    },
    {
      en: 'The ages are rough and the steps overlap. Trimming starts early and goes on into the teens, and adults still gain myelin.',
      vi: 'Các mốc tuổi chỉ là áng chừng và các bước chồng lên nhau. Việc tỉa bắt đầu sớm và kéo dài tới tuổi thiếu niên, còn myelin vẫn tăng thêm ở người lớn.',
    },
    {
      en: 'Growing old is not the same as dementia, which is caused by diseases. Some abilities, such as using words, even improve up to middle age.',
      vi: 'Già đi không đồng nghĩa với sa sút trí tuệ, vốn do bệnh gây ra. Có những khả năng, như dùng từ ngữ, còn tốt lên cho tới tuổi trung niên.',
    },
  ],
  sources: [BRAIN_FACTS_BOOK, BF_AGEING, BF_PLASTIC_BRAIN, BF_TEEN_BRAIN, WHOLE_BRAIN_ACTIVE],
});

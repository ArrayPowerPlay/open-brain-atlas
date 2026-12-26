/**
 * Scene: a night's sleep, to show that the brain changes its rhythm but never switches off. It plays on the 3D brain; what
 * lights up when is in src/features/lessons/scenes/sleepStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import {
  BF_SLEEP_MEMORY, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, BRAIN_FACTS_BOOK, FUNCTIONS_OF_SLEEP, NEURAL_CORRELATES_OF_DREAMING, NHLBI_SLEEP_STAGES,
  REM_SLEEP_CORE, WHOLE_BRAIN_ACTIVE,
} from '../sources.ts';

export const sleep = defineScene({
  id: 'sleep',
  title: { en: 'What the brain does in sleep', vi: 'Não làm gì khi ngủ' },
  description: {
    en: 'Awake, many spots on the cortex flicker out of step. In deep sleep they rise and fall together, and in REM sleep they part again, while in the corner a line of brain waves turns from small and fast to large and slow and back.',
    vi: 'Khi thức, nhiều đốm trên vỏ não chớp lệch nhau; khi ngủ sâu, chúng cùng sáng cùng tối, rồi lại lệch nhau trong giấc ngủ REM. Ở góc hình, đường sóng não đổi từ nhỏ và nhanh sang lớn và chậm, rồi trở lại như trước.',
  },
  phases: [
    {
      id: 'awake',
      seconds: 7.5,
      title: { en: 'Awake', vi: 'Khi thức' },
      text: {
        en: 'Neurons in the cortex fire out of step, so brain waves are small and fast. Brainstem and hypothalamus systems keep you awake.',
        vi: 'Neuron vỏ não phát xung lệch nhau, nên sóng não nhỏ và nhanh. Các hệ thống ở thân não và vùng dưới đồi giữ cho bạn tỉnh.',
      },
    },
    {
      id: 'falling-asleep',
      seconds: 6.5,
      title: { en: 'Falling asleep', vi: 'Chìm vào giấc ngủ' },
      text: {
        en: 'Then a small group of neurons in the hypothalamus holds these systems back. You drift off to sleep.',
        vi: 'Rồi một nhóm nhỏ neuron ở vùng dưới đồi kìm các hệ thống ấy lại. Bạn chìm vào giấc ngủ.',
      },
    },
    {
      id: 'deep-sleep',
      seconds: 7,
      title: { en: 'Deep sleep', vi: 'Ngủ sâu' },
      text: {
        en: 'Now huge numbers of neurons in the cortex fall silent together, then fire again together. This makes large, slow waves.',
        vi: 'Giờ rất nhiều neuron vỏ não cùng im lặng rồi cùng hoạt động trở lại. Vì thế sóng não lớn và chậm.',
      },
    },
    {
      id: 'replay',
      seconds: 7.5,
      title: { en: 'The day is replayed', vi: 'Chuyện trong ngày phát lại' },
      text: {
        en: 'Meanwhile the hippocampus sends signals to the cortex. Patterns from the day are replayed, which seems to help memories last.',
        vi: 'Cùng lúc, hồi hải mã gửi tín hiệu tới vỏ não. Một số mẫu hoạt động ban ngày được phát lại, có vẻ nhờ vậy mà ta nhớ lâu hơn.',
      },
    },
    {
      id: 'rem',
      seconds: 7.5,
      title: { en: 'REM sleep', vi: 'Giấc ngủ REM' },
      text: {
        en: 'In REM sleep the cortex looks almost awake. Your eyes dart about, most muscles go slack, and dreams are most vivid.',
        vi: 'Trong giấc ngủ REM, vỏ não trông gần như lúc thức. Mắt đảo nhanh, hầu hết các cơ mềm ra, và giấc mơ sống động nhất.',
      },
    },
    {
      id: 'night',
      seconds: 7.5,
      title: { en: 'The whole night', vi: 'Cả một đêm' },
      text: {
        en: 'The two kinds of sleep take turns, in cycles of about 90\u00a0minutes. Towards morning, the REM stretches grow longer.',
        vi: 'Hai loại giấc ngủ thay phiên nhau, mỗi chu kỳ khoảng 90\u00a0phút. Càng về sáng, các đoạn REM càng dài.',
      },
    },
  ],
  labels: {
    brainstem: { en: 'Brainstem', vi: 'Thân não' },
    hypothalamus: { en: 'Hypothalamus', vi: 'Vùng dưới đồi' },
    sleepSwitch: { en: 'Inhibiting group', vi: 'Nhóm ức chế' },
    together: { en: 'Cortex, in step', vi: 'Vỏ não, đều nhịp' },
    hippocampus: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    cortex: { en: 'Cortex', vi: 'Vỏ não' },
    apart: { en: 'Cortex, out of step', vi: 'Vỏ não, lệch nhịp' },
    muscles: { en: 'Signals to muscles blocked', vi: 'Tín hiệu xuống cơ bị chặn' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'The brain stays active in sleep; it never switches off. Dreams come mostly, but not only, in REM sleep.',
      vi: 'Khi ngủ, não vẫn hoạt động chứ không tắt. Ta chủ yếu mơ trong giấc ngủ REM, nhưng không chỉ lúc đó.',
    },
    {
      en: 'Replay was first seen in rats, neuron by neuron. In people it is studied from outside the head, and researchers are still exploring how it helps memory.',
      vi: 'Hiện tượng phát lại được thấy đầu tiên ở chuột, trên từng neuron. Ở người, các nhà nghiên cứu đo từ bên ngoài đầu và vẫn đang tìm hiểu nó giúp trí nhớ ra sao.',
    },
    {
      en: 'The waves and the chart of the night are drawings, not recordings. Lighter stages of sleep are left out, and the small groups of neurons sit only roughly in the right place.',
      vi: 'Sóng não và biểu đồ cả đêm là hình vẽ, không phải bản ghi thật. Hình bỏ qua các giai đoạn ngủ nông, và vị trí các nhóm neuron nhỏ chỉ là gần đúng.',
    },
  ],
  sources: [
    BRAIN_FACTS_BOOK, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, BF_SLEEP_MEMORY, WHOLE_BRAIN_ACTIVE, NHLBI_SLEEP_STAGES,
    // Papers for those who want to go deeper than the article.
    FUNCTIONS_OF_SLEEP, 'rasch-born-sleep-memory', REM_SLEEP_CORE, NEURAL_CORRELATES_OF_DREAMING,
  ],
});

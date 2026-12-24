/**
 * Scene: a night's sleep, to show that the brain changes its rhythm but never switches off. It plays on the 3D brain; what
 * lights up when is in src/features/lessons/scenes/sleepStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_SLEEP_MEMORY, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, BRAIN_FACTS_BOOK, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const sleep = defineScene({
  id: 'sleep',
  title: { en: 'What the brain does in sleep', vi: 'Não làm gì khi ngủ' },
  description: {
    en: 'Awake, many spots on the cortex flicker out of step; in deep sleep they rise and fall together, and in REM sleep they part again. In the corner a line of brain waves turns from small and fast to large and slow and back.',
    vi: 'Khi thức, nhiều đốm trên vỏ não chớp lệch nhau; khi ngủ sâu, chúng cùng sáng cùng tối, rồi lại lệch nhau trong giấc ngủ REM. Ở góc hình, đường sóng não đổi từ nhỏ và nhanh sang lớn và chậm, rồi trở lại.',
  },
  phases: [
    {
      id: 'awake',
      seconds: 7.5,
      title: { en: 'Awake', vi: 'Khi thức' },
      text: {
        en: 'Awake, cortical neurons fire out of step: brain waves are small and fast. Arousal systems in brainstem and hypothalamus keep you alert.',
        vi: 'Khi thức, neuron vỏ não phát xung lệch nhau, nên sóng não nhỏ và nhanh. Các hệ thức tỉnh ở thân não và vùng dưới đồi giữ bạn tỉnh.',
      },
    },
    {
      id: 'falling-asleep',
      seconds: 6.5,
      title: { en: 'Falling asleep', vi: 'Chìm vào giấc ngủ' },
      text: {
        en: 'Then a small group of neurons in the hypothalamus inhibits these systems. You drift off to sleep.',
        vi: 'Rồi một nhóm nhỏ neuron ở vùng dưới đồi ức chế các hệ thức tỉnh ấy. Bạn chìm vào giấc ngủ.',
      },
    },
    {
      id: 'deep-sleep',
      seconds: 7,
      title: { en: 'Deep sleep', vi: 'Ngủ sâu' },
      text: {
        en: 'In deep sleep, great numbers of cortical neurons fall silent together, then fire again together. This makes large, slow waves.',
        vi: 'Khi ngủ sâu, rất nhiều neuron vỏ não cùng im lặng rồi cùng hoạt động trở lại. Vì thế sóng não lớn và chậm.',
      },
    },
    {
      id: 'replay',
      seconds: 7.5,
      title: { en: 'The day is replayed', vi: 'Phát lại chuyện trong ngày' },
      text: {
        en: 'Meanwhile the hippocampus sends signals to the cortex. Patterns from the day are replayed, which seems to help memories last.',
        vi: 'Cùng lúc, hồi hải mã gửi tín hiệu tới vỏ não. Một số mẫu hoạt động trong ngày được phát lại, có vẻ nhờ vậy mà ký ức bền hơn.',
      },
    },
    {
      id: 'rem',
      seconds: 7.5,
      title: { en: 'REM sleep', vi: 'Giấc ngủ REM' },
      text: {
        en: 'In REM sleep the cortex looks almost awake. The eyes dart about, most muscles go slack, and dreams are most vivid.',
        vi: 'Trong giấc ngủ REM, vỏ não trông gần như lúc thức. Mắt đảo nhanh, hầu hết các cơ mềm ra, và giấc mơ sống động nhất.',
      },
    },
    {
      id: 'night',
      seconds: 7.5,
      title: { en: 'The whole night', vi: 'Cả một đêm' },
      text: {
        en: 'The two kinds of sleep take turns, in cycles of about 90 minutes. Towards morning, the REM stretches grow longer.',
        vi: 'Hai loại giấc ngủ thay phiên nhau, mỗi chu kỳ khoảng 90 phút. Càng về sáng, các đoạn REM càng dài.',
      },
    },
  ],
  labels: {
    brainstem: { en: 'Brainstem', vi: 'Thân não' },
    hypothalamus: { en: 'Hypothalamus', vi: 'Vùng dưới đồi' },
    sleepSwitch: { en: 'Inhibiting group', vi: 'Nhóm ức chế' },
    together: { en: 'Cortex, in step', vi: 'Vỏ não, cùng nhịp' },
    hippocampus: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    cortex: { en: 'Cortex', vi: 'Vỏ não' },
    apart: { en: 'Cortex, out of step', vi: 'Vỏ não, lệch nhịp' },
    muscles: { en: 'Signals to muscles blocked', vi: 'Tín hiệu xuống cơ bị chặn' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'Sleep is active: the brain never switches off. Dreams happen mostly, but not only, in REM sleep.',
      vi: 'Khi ngủ, não vẫn hoạt động chứ không tắt. Ta chủ yếu mơ trong giấc ngủ REM, nhưng không chỉ lúc đó.',
    },
    {
      en: 'Replay was first seen neuron by neuron in rats. In people it is studied from outside the head, and how it helps memory is still being explored.',
      vi: 'Việc phát lại được thấy đầu tiên ở từng neuron của chuột. Ở người, nó được đo từ bên ngoài đầu, và nó giúp trí nhớ ra sao vẫn đang được tìm hiểu.',
    },
    {
      en: 'The waves and the night are drawn, not recorded. Lighter stages of sleep are left out, and the small groups of neurons sit in approximate places.',
      vi: 'Sóng não và biểu đồ đêm là hình vẽ, không phải bản ghi thật. Hình bỏ qua các giai đoạn ngủ nông, và vị trí các nhóm neuron nhỏ là gần đúng.',
    },
  ],
  sources: [BRAIN_FACTS_BOOK, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, BF_SLEEP_MEMORY, WHOLE_BRAIN_ACTIVE],
});

/**
 * Scene: a shadow in the dark. The brain warns the body first and checks afterwards. It plays on the 3D brain; what lights
 * up when is in src/features/lessons/scenes/fearResponseStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_DECISIONS, BF_FEAR, BF_STRESS, BRAIN_FACTS_BOOK, UTH_AMYGDALA, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const fearResponse = defineScene({
  id: 'fear-response',
  title: { en: 'When something scares you', vi: 'Khi ta sợ' },
  description: {
    en: 'Signals from the eyes reach the amygdala by a short route and a long one, then go on to the hypothalamus and brainstem. In the corner, a glass heart and lungs speed up, then slow down once the shadow turns out to be a coat.',
    vi: 'Tín hiệu từ mắt tới hạch hạnh nhân bằng một đường ngắn và một đường dài, rồi đi tiếp tới vùng dưới đồi và thân não. Ở góc hình, tim đập và phổi thở nhanh lên, rồi chậm lại khi cái bóng hoá ra chỉ là chiếc áo.',
  },
  phases: [
    {
      id: 'shadow',
      seconds: 7,
      title: { en: 'A shadow in the dark', vi: 'Một cái bóng trong đêm' },
      text: {
        en: 'Something dark appears at the edge of your view. Eye signals run through a relay, the thalamus, to the visual cortex.',
        vi: 'Có gì đó tối tối hiện ra nơi khoé mắt. Tín hiệu từ mắt đi qua đồi thị, một trạm trung chuyển, rồi tới vỏ não thị giác.',
      },
    },
    {
      id: 'two-ways',
      seconds: 8,
      title: { en: 'A short route and a long route', vi: 'Đường ngắn và đường dài' },
      text: {
        en: 'The amygdala, deep inside, gets news by two routes. The short one is fast but crude; the long one, through the cortex, adds detail.',
        vi: 'Hạch hạnh nhân, nằm sâu trong não, nhận tin theo hai đường. Đường ngắn thì nhanh nhưng sơ sài, đường dài qua vỏ não cho nhiều chi tiết hơn.',
      },
    },
    {
      id: 'alarm',
      seconds: 7,
      title: { en: 'The alarm goes out', vi: 'Báo động lan đi' },
      text: {
        en: 'From the amygdala, signals go to the hypothalamus and the brainstem, which help control your heart and breathing.',
        vi: 'Từ hạch hạnh nhân, tín hiệu tới vùng dưới đồi và thân não, những nơi góp phần điều khiển nhịp tim và hơi thở.',
      },
    },
    {
      id: 'body',
      seconds: 6.5,
      title: { en: 'The body gets ready', vi: 'Cơ thể vào thế sẵn sàng' },
      text: {
        en: 'Your heart races, you breathe faster, your muscles tense. You may jump before you even know what it is.',
        vi: 'Tim đập nhanh, hơi thở gấp, cơ căng lên. Có khi bạn giật mình trước cả khi biết đó là gì.',
      },
    },
    {
      id: 'second-look',
      seconds: 8,
      title: { en: 'A second look', vi: 'Nhìn lại lần nữa' },
      text: {
        en: 'The hippocampus helps add the setting: this is your own hallway. The prefrontal cortex helps you judge again. It is only a coat.',
        vi: 'Hồi hải mã giúp bạn nhận ra khung cảnh: đây là hành lang nhà mình. Vỏ não trước trán giúp xét lại. Hoá ra chỉ là chiếc áo khoác.',
      },
    },
    {
      id: 'calm',
      seconds: 7,
      title: { en: 'Calm again', vi: 'Bình tĩnh lại' },
      text: {
        en: 'The alarm fades. Your brain may keep a memory of it, which can shape how you react next time.',
        vi: 'Báo động lắng xuống. Não có thể nhớ chuyện này, và lần sau bạn có thể phản ứng khác đi.',
      },
    },
  ],
  labels: {
    eyes: { en: 'From the eyes', vi: 'Từ mắt' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    visual: { en: 'Visual cortex', vi: 'Vỏ não thị giác' },
    short: { en: 'Short route', vi: 'Đường ngắn' },
    long: { en: 'Long route', vi: 'Đường dài' },
    amygdala: { en: 'Amygdala', vi: 'Hạch hạnh nhân' },
    hypothalamus: { en: 'Hypothalamus', vi: 'Vùng dưới đồi' },
    brainstem: { en: 'Brainstem', vi: 'Thân não' },
    hippocampus: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'The amygdala is not a fear centre. It also takes part in pleasant feelings and in learning, and fear involves many regions.',
      vi: 'Hạch hạnh nhân không phải là “trung tâm sợ hãi”. Vùng này còn tham gia vào cảm xúc dễ chịu và việc học, và nỗi sợ liên quan tới nhiều vùng não.',
    },
    {
      en: 'The scene shows how the body reacts. That is not the same thing as feeling afraid.',
      vi: 'Cảnh này cho thấy cơ thể phản ứng ra sao. Phản ứng ấy và cảm giác sợ không phải là một.',
    },
    {
      en: 'The body reacts through nerves and also through hormones such as adrenaline. Only one nerve pathway, down the spinal cord, is drawn.',
      vi: 'Cơ thể phản ứng nhờ cả dây thần kinh lẫn hormone như adrenaline. Hình chỉ vẽ một đường thần kinh đi xuống tuỷ sống.',
    },
    {
      en: 'What we know about the short route comes mostly from animals that learned to fear a sound. The eyes and spots are approximate, and only the left half is drawn.',
      vi: 'Ta biết về đường ngắn chủ yếu nhờ nghiên cứu trên những con vật học cách sợ một âm thanh. Vị trí mắt và các đốm chỉ là gần đúng, và hình chỉ vẽ nửa trái.',
    },
  ],
  sources: [UTH_AMYGDALA, BF_FEAR, BF_STRESS, BF_DECISIONS, BRAIN_FACTS_BOOK, WHOLE_BRAIN_ACTIVE],
});

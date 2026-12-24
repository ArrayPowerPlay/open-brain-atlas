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
    en: 'Signals from the eyes reach the amygdala by a short and by a long way, and go on to the hypothalamus and brainstem. In the corner, a glass heart and lungs speed up, then slow down once the shadow turns out to be a coat.',
    vi: 'Tín hiệu từ mắt tới hạch hạnh nhân bằng một đường ngắn và một đường dài, rồi đi tiếp tới vùng dưới đồi và thân não. Ở góc hình, tim và phổi bằng kính chạy nhanh lên, rồi chậm lại khi cái bóng hoá ra chỉ là chiếc áo.',
  },
  phases: [
    {
      id: 'shadow',
      seconds: 7,
      title: { en: 'A shadow in the dark', vi: 'Một cái bóng trong đêm' },
      text: {
        en: 'Something dark appears at the edge of your view. Signals from the eyes run through the thalamus to the visual cortex.',
        vi: 'Có gì đó tối tối hiện ra nơi khoé mắt. Tín hiệu từ mắt đi qua đồi thị rồi tới vỏ não thị giác.',
      },
    },
    {
      id: 'two-ways',
      seconds: 8,
      title: { en: 'A short way and a long way', vi: 'Đường ngắn và đường dài' },
      text: {
        en: 'The amygdala gets the news in two ways. The short one is fast but crude; the long one, through the cortex, brings more detail.',
        vi: 'Hạch hạnh nhân nhận tin theo hai đường. Đường ngắn thì nhanh nhưng thô, đường dài qua vỏ não cho nhiều chi tiết hơn.',
      },
    },
    {
      id: 'alarm',
      seconds: 7,
      title: { en: 'The alarm goes out', vi: 'Báo động lan đi' },
      text: {
        en: 'From the amygdala, signals go to the hypothalamus and the brainstem. These help to control the heart and the breathing.',
        vi: 'Từ hạch hạnh nhân, tín hiệu tới vùng dưới đồi và thân não. Những nơi này góp phần điều khiển nhịp tim và hơi thở.',
      },
    },
    {
      id: 'body',
      seconds: 6.5,
      title: { en: 'The body gets ready', vi: 'Cơ thể sẵn sàng' },
      text: {
        en: 'Your heart races, you breathe faster, your muscles tense. You may jump before you know what it is.',
        vi: 'Tim đập nhanh, hơi thở gấp, cơ căng lên. Có khi bạn giật mình trước cả khi biết đó là gì.',
      },
    },
    {
      id: 'second-look',
      seconds: 8,
      title: { en: 'A second look', vi: 'Nhìn lại lần nữa' },
      text: {
        en: 'The hippocampus helps to add the setting: this is your own hallway. The prefrontal cortex helps to judge again. It is only a coat.',
        vi: 'Hồi hải mã giúp thêm bối cảnh: đây là hành lang nhà mình. Vỏ não trước trán giúp đánh giá lại. Hoá ra chỉ là chiếc áo khoác.',
      },
    },
    {
      id: 'calm',
      seconds: 7,
      title: { en: 'Calm again', vi: 'Dịu lại' },
      text: {
        en: 'The alarm fades. The brain may keep a memory of it, which can shape how you react next time.',
        vi: 'Báo động dịu dần. Não có thể giữ lại ký ức về chuyện này, và nó ảnh hưởng tới phản ứng của bạn lần sau.',
      },
    },
  ],
  labels: {
    eyes: { en: 'From the eyes', vi: 'Từ mắt' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    visual: { en: 'Visual cortex', vi: 'Vỏ não thị giác' },
    short: { en: 'Short way', vi: 'Đường ngắn' },
    long: { en: 'Long way', vi: 'Đường dài' },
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
      vi: 'Hạch hạnh nhân không phải là "trung tâm sợ hãi". Nó còn tham gia vào cảm xúc dễ chịu và việc học, và nỗi sợ cần tới nhiều vùng.',
    },
    {
      en: 'The scene shows how the body reacts. That is not the same as the feeling of fear.',
      vi: 'Cảnh này cho thấy cơ thể phản ứng ra sao. Phản ứng đó và cảm giác sợ không phải là một.',
    },
    {
      en: 'The body reacts through nerves and through hormones such as adrenaline. Only a nerve path down the spinal cord is drawn.',
      vi: 'Cơ thể phản ứng nhờ cả dây thần kinh lẫn hormone như adrenaline. Hình chỉ vẽ một đường thần kinh đi xuống tuỷ sống.',
    },
    {
      en: 'The short way is known mostly from studies of animals that learned to fear a sound. Eyes and spots are approximate, and only the left half is drawn.',
      vi: 'Đường ngắn chủ yếu được biết từ nghiên cứu trên động vật học cách sợ một âm thanh. Vị trí mắt và các đốm là gần đúng, và hình chỉ vẽ nửa trái.',
    },
  ],
  sources: [UTH_AMYGDALA, BF_FEAR, BF_STRESS, BF_DECISIONS, BRAIN_FACTS_BOOK, WHOLE_BRAIN_ACTIVE],
});

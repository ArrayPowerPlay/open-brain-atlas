/**
 * Scene: from a sound to an understood word and an answer. It plays on the 3D brain; what lights up when is in
 * src/features/lessons/scenes/hearingSpeechStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_HEARING, BF_LANGUAGE, UTH_HEARING_PATHWAYS, WHITE_MATTER_REVIEW, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const hearingSpeech = defineScene({
  id: 'hearing-speech',
  title: { en: 'Hearing and speech', vi: 'Nghe và hiểu lời nói' },
  description: {
    en: 'Signals from one ear, drawn in the corner, spread to both sides of the brainstem and climb to both temporal lobes. From there, one stream runs along the temporal lobes and another to the left frontal lobe.',
    vi: 'Tín hiệu từ một tai, vẽ ở góc hình, toả sang cả hai bên thân não rồi lên hai thuỳ thái dương. Từ đó, một luồng chạy dọc thuỳ thái dương, một luồng tới thuỳ trán trái.',
  },
  phases: [
    {
      id: 'ear',
      seconds: 9,
      title: { en: 'Sound shakes the ear', vi: 'Âm thanh làm rung tai' },
      text: {
        en: 'Sound shakes the eardrum, then the fluid in the snail-shaped cochlea. High notes shake its entrance, low notes its far end. Tiny-haired cells turn this into signals.',
        vi: 'Âm thanh làm rung màng nhĩ, rồi chất lỏng trong ốc tai hình xoắn. Âm cao rung phần gần cửa, âm thấp rung tận trong. Tế bào có lông nhỏ đổi rung động thành tín hiệu.',
      },
    },
    {
      id: 'both-sides',
      seconds: 7,
      title: { en: 'One ear, both sides', vi: 'Một tai, cả hai bên' },
      text: {
        en: 'Take the left ear. In the brainstem, some fibres stay on this side but many cross, so signals reach both halves.',
        vi: 'Thử xem tai trái. Ở thân não, một số sợi ở lại bên này, nhiều sợi bắt chéo, nên tín hiệu tới cả hai nửa não.',
      },
    },
    {
      id: 'to-cortex',
      seconds: 7,
      title: { en: 'Up to the auditory cortex', vi: 'Lên vỏ não thính giác' },
      text: {
        en: 'Signals pass the midbrain and thalamus, then reach the auditory cortex, which helps process sound, atop both temporal lobes.',
        vi: 'Tín hiệu đi qua não giữa và đồi thị, rồi lên vỏ não thính giác, vùng giúp xử lý âm thanh, ở mặt trên hai thuỳ thái dương.',
      },
    },
    {
      id: 'meaning',
      seconds: 7,
      title: { en: 'From sound to meaning', vi: 'Từ âm thanh tới nghĩa' },
      text: {
        en: 'Which word was that? Both temporal lobes help recognise sounds and words. This stream links sound with meaning.',
        vi: 'Từ vừa nghe là gì? Cả hai thuỳ thái dương cùng giúp nhận ra âm và từ. Luồng này gắn âm với nghĩa.',
      },
    },
    {
      id: 'speech-sounds',
      seconds: 7.5,
      title: { en: 'From sound to speaking', vi: 'Từ âm thanh tới phát âm' },
      text: {
        en: 'A second stream links sounds with the movements that make them. It runs to the frontal lobe, mainly on the left.',
        vi: 'Luồng thứ hai gắn âm với các cử động tạo ra âm đó. Luồng này chạy tới thuỳ trán, chủ yếu ở bên trái.',
      },
    },
    {
      id: 'answer',
      seconds: 7.5,
      title: { en: 'A whole network answers', vi: 'Cả mạng lưới cùng trả lời' },
      text: {
        en: 'Now you answer. Frontal areas, temporal lobe and motor cortex team up: the famous language areas, Broca’s and Wernicke’s, are not enough.',
        vi: 'Giờ bạn trả lời. Vùng trán, thuỳ thái dương và vỏ não vận động cùng làm việc. Chỉ hai vùng ngôn ngữ nổi tiếng Broca và Wernicke thì chưa đủ.',
      },
    },
  ],
  labels: {
    leftEar: { en: 'From the left ear', vi: 'Từ tai trái' },
    brainstem: { en: 'Brainstem', vi: 'Thân não' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    leftAuditory: { en: 'Left auditory cortex', vi: 'Vỏ não thính giác trái' },
    rightAuditory: { en: 'Right auditory cortex', vi: 'Vỏ não thính giác phải' },
    meaning: { en: 'Sound and meaning', vi: 'Âm và nghĩa' },
    speaking: { en: 'Sound and speaking', vi: 'Âm và phát âm' },
    broca: { en: 'Broca’s area', vi: 'Vùng Broca' },
    wernicke: { en: 'Wernicke’s area', vi: 'Vùng Wernicke' },
    motor: { en: 'Motor cortex', vi: 'Vỏ não vận động' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'The model has no ear, and no borders for the auditory cortex, Broca’s area and Wernicke’s area. Their places are approximate.',
      vi: 'Mô hình không có tai, cũng không có ranh giới của vỏ não thính giác, vùng Broca và vùng Wernicke. Vị trí trên hình chỉ là gần đúng.',
    },
    {
      en: 'It is too simple to say that Broca’s area speaks and Wernicke’s area understands. Both belong to a wide network, and scientists still debate its details.',
      vi: 'Nói vùng Broca lo việc nói, vùng Wernicke lo việc hiểu là quá đơn giản. Cả hai thuộc một mạng lưới rộng, và giới khoa học vẫn còn bàn luận về chi tiết.',
    },
    {
      en: 'The two streams are a widely used model. Several stops in the brainstem are left out.',
      vi: 'Cách chia thành hai luồng là một mô hình được dùng rộng rãi. Hình bỏ bớt nhiều trạm ở thân não.',
    },
  ],
  sources: [BF_HEARING, BF_LANGUAGE, UTH_HEARING_PATHWAYS, WHITE_MATTER_REVIEW, WHOLE_BRAIN_ACTIVE],
});

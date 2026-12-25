/**
 * Scene: how touch and pain travel from the left hand to the brain. It plays on the 3D brain; what lights up when is in
 * src/features/lessons/scenes/touchPainStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_TOUCH, UTH_PAIN, UTH_PAIN_MODULATION, UTH_SOMATOSENSORY_PATHWAYS, UTH_SOMATOSENSORY_PROCESSES, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const touchPain = defineScene({
  id: 'touch-pain',
  title: { en: 'Touch and pain', vi: 'Chạm và đau' },
  description: {
    en: 'Seen from behind, signals from the left hand climb the spinal cord, cross over and reach the right half of the brain. Pain takes another path and lights up several regions, then signals run down from the brain and dampen it.',
    vi: 'Nhìn từ phía sau, tín hiệu từ bàn tay trái chạy lên tuỷ sống, bắt chéo rồi tới nửa não phải. Cơn đau đi đường khác và làm nhiều vùng cùng sáng, rồi tín hiệu từ não chạy xuống làm dịu bớt.',
  },
  phases: [
    {
      id: 'touch',
      seconds: 7,
      title: { en: 'A light touch', vi: 'Một cái chạm nhẹ' },
      text: {
        en: 'Something brushes your left hand. Skin sensors called receptors send signals into the spinal cord, then up the same side.',
        vi: 'Có gì đó chạm nhẹ vào tay trái bạn. Thụ thể, bộ phận cảm nhận ở da, gửi tín hiệu vào tuỷ sống rồi chạy lên cùng bên.',
      },
    },
    {
      id: 'crossing',
      seconds: 8,
      title: { en: 'Left hand, right half', vi: 'Tay trái, nửa não phải' },
      text: {
        en: 'In the medulla, at the bottom of the brainstem, the path crosses. Through the thalamus, a relay, it reaches the right somatosensory cortex.',
        vi: 'Ở hành não, phần dưới cùng của thân não, đường này bắt chéo. Qua trạm đồi thị, tín hiệu tới vỏ não cảm giác thân thể ở nửa não phải.',
      },
    },
    {
      id: 'body-map',
      seconds: 7,
      title: { en: 'A map of the body', vi: 'Bản đồ cơ thể' },
      text: {
        en: 'Each part of the body has its place on this strip. Fingertips and lips, packed with receptors, take up extra room.',
        vi: 'Mỗi phần cơ thể có chỗ riêng trên dải vỏ não này. Đầu ngón tay và môi có rất nhiều thụ thể nên chiếm chỗ rộng hơn.',
      },
    },
    {
      id: 'pain',
      seconds: 8.5,
      title: { en: 'Two waves of pain', vi: 'Hai đợt đau' },
      text: {
        en: 'Ouch, a thorn! Fibres insulated with myelin bring quick, sharp pain; bare ones a dull ache later. This path already crosses in the spinal cord.',
        vi: 'Ối, gai đâm! Đau nhói tới trước theo sợi thần kinh bọc myelin cách điện, đau âm ỉ tới sau theo sợi trần. Đường báo đau bắt chéo ngay trong tuỷ sống.',
      },
    },
    {
      id: 'many-regions',
      seconds: 7,
      title: { en: 'No single pain centre', vi: 'Không có “trung tâm đau”' },
      text: {
        en: 'No region creates pain on its own. The somatosensory cortex, the insula, the cingulate cortex and others all take part.',
        vi: 'Không vùng nào một mình tạo ra cơn đau. Vỏ não cảm giác thân thể, thuỳ đảo, vỏ não hồi đai và nhiều vùng khác cùng tham gia.',
      },
    },
    {
      id: 'dampening',
      seconds: 7.5,
      title: { en: 'The brain can turn it down', vi: 'Não có thể làm dịu cơn đau' },
      text: {
        en: 'Signals run down from the midbrain and weaken pain signals in the spinal cord. Mood and situation also change how pain feels.',
        vi: 'Từ não giữa, tín hiệu chạy xuống làm yếu tín hiệu đau ở tuỷ sống. Tâm trạng và hoàn cảnh cũng khiến ta thấy đau nhiều hay ít.',
      },
    },
  ],
  labels: {
    leftHand: { en: 'From the left hand', vi: 'Từ bàn tay trái' },
    cord: { en: 'Spinal cord', vi: 'Tuỷ sống' },
    crossing: { en: 'Crosses in the medulla', vi: 'Bắt chéo ở hành não' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    rightCortex: { en: 'Right half', vi: 'Nửa não phải' },
    foot: { en: 'Foot', vi: 'Bàn chân' },
    hand: { en: 'Hand', vi: 'Bàn tay' },
    face: { en: 'Face and lips', vi: 'Mặt và môi' },
    painCrossing: { en: 'Crosses in the cord', vi: 'Bắt chéo ở tuỷ sống' },
    sensory: { en: 'Somatosensory cortex', vi: 'Vỏ não cảm giác thân thể' },
    insula: { en: 'Insula', vi: 'Thuỳ đảo' },
    cingulate: { en: 'Cingulate cortex', vi: 'Vỏ não hồi đai' },
    midbrain: { en: 'Midbrain', vi: 'Não giữa' },
    weaker: { en: 'Pain signals weaken', vi: 'Tín hiệu đau yếu đi' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'Pain has several paths; two signals stand for them here. Slow pain winds through more stops, and some of its fibres do not cross, so it reaches both halves of the brain.',
      vi: 'Tín hiệu đau đi theo nhiều đường, hình chỉ vẽ hai tín hiệu làm đại diện. Đau chậm đi vòng qua nhiều trạm hơn, và một phần sợi không bắt chéo nên tín hiệu tới cả hai nửa não.',
    },
    {
      en: 'The places for hand, face and foot are approximate. The model has no spinal cord, so it is only sketched, and real signals are far faster.',
      vi: 'Vị trí của bàn tay, mặt và bàn chân trên vỏ não chỉ là gần đúng. Mô hình không có tuỷ sống nên phần này được vẽ phác, và tín hiệu thật nhanh hơn trong hình rất nhiều.',
    },
    {
      en: 'The way down from the midbrain is drawn as one line. In reality there are more stops along it, for example in the medulla.',
      vi: 'Đường từ não giữa đi xuống chỉ vẽ thành một nét. Thật ra đường này còn qua trạm khác, chẳng hạn ở hành não.',
    },
    {
      en: 'In one study, hypnosis led people to expect pain to be more or less unpleasant. Activity in the cingulate cortex changed with that expectation, while the somatosensory cortex stayed the same.',
      vi: 'Trong một nghiên cứu, người tham gia được thôi miên để tin rằng cơn đau sẽ khó chịu hơn hoặc bớt khó chịu. Hoạt động ở vỏ não hồi đai thay đổi theo, còn ở vỏ não cảm giác thân thể thì không.',
    },
  ],
  sources: [BF_TOUCH, UTH_SOMATOSENSORY_PATHWAYS, UTH_SOMATOSENSORY_PROCESSES, UTH_PAIN, UTH_PAIN_MODULATION, WHOLE_BRAIN_ACTIVE],
});

/**
 * Scene: the way of a picture from the eyes to the back of the brain and on. It plays on the 3D brain; what lights up
 * when is in src/features/lessons/scenes/visionStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_VISION, UTH_VISUAL_PROCESSING, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const vision = defineScene({
  id: 'vision',
  title: { en: 'From light to sight', vi: 'Từ ánh sáng tới hình ảnh' },
  description: {
    en: 'Seen from above, signals from two glowing eyes run to the back of the brain, and some cross on the way. From there, two streams spread to the top and the side of the brain.',
    vi: 'Nhìn từ trên xuống, tín hiệu từ hai mắt chạy ra phía sau não, một phần bắt chéo giữa đường. Từ đó, hai luồng toả ra: một lên phía trên, một ra mặt bên của não.',
  },
  phases: [
    {
      id: 'eyes',
      seconds: 7,
      title: { en: 'Light becomes signals', vi: 'Ánh sáng thành tín hiệu' },
      text: {
        en: 'Light from a boat enters both eyes. Cells in the retina, at the back, turn it into electrical signals.',
        vi: 'Ánh sáng từ chiếc thuyền đi vào cả hai mắt. Các tế bào ở võng mạc, nằm ở đáy mắt, đổi ánh sáng thành tín hiệu điện.',
      },
    },
    {
      id: 'chiasm',
      seconds: 9.5,
      title: { en: 'Split by view, not by eye', vi: 'Chia theo cảnh, không theo mắt' },
      text: {
        en: 'Each eye sees both halves of the view. Where the optic nerves meet, some fibres cross. Each half of the brain gets the opposite half of the view.',
        vi: 'Mắt nào cũng thấy cả hai nửa khung cảnh. Ở chỗ hai dây thần kinh thị giác gặp nhau, một phần sợi bắt chéo. Nhờ vậy, mỗi nửa não nhận nửa khung cảnh phía đối diện.',
      },
    },
    {
      id: 'relay',
      seconds: 6.5,
      title: { en: 'Through the thalamus', vi: 'Qua đồi thị' },
      text: {
        en: 'Both paths pass a relay, the thalamus. From there, fibres fan out to the occipital lobe at the back.',
        vi: 'Cả hai đường đều qua trạm chuyển tiếp ở đồi thị. Từ đây, các sợi toả ra tới thuỳ chẩm ở phía sau não.',
      },
    },
    {
      id: 'edges',
      seconds: 6.5,
      title: { en: 'Edges, movement, colour', vi: 'Đường viền, chuyển động, màu' },
      text: {
        en: 'In the primary visual cortex, many cells respond to edges at a certain angle, others to movement or colour.',
        vi: 'Ở vỏ não thị giác sơ cấp, nhiều tế bào nhạy với đường viền ở một góc nhất định, số khác với chuyển động hay màu.',
      },
    },
    {
      id: 'streams',
      seconds: 8.5,
      title: { en: 'Where is it? What is it?', vi: 'Ở đâu? Là gì?' },
      text: {
        en: 'Two streams leave here. One reaches the parietal lobe: where is it, how does it move? The other reaches the temporal lobe: what is it?',
        vi: 'Từ đây, tín hiệu toả thành hai luồng. Một luồng lên thuỳ đỉnh: vật ở đâu, di chuyển ra sao? Luồng kia tới thuỳ thái dương: đó là gì?',
      },
    },
    {
      id: 'together',
      seconds: 7,
      title: { en: 'Built up, not photographed', vi: 'Dựng nên, không phải chụp lại' },
      text: {
        en: 'The two streams exchange signals. From shape, colour, place and movement, the brain builds up what you see.',
        vi: 'Hai luồng trao đổi tín hiệu với nhau. Từ hình dạng, màu, vị trí và chuyển động, não dựng nên điều bạn thấy.',
      },
    },
  ],
  labels: {
    leftEye: { en: 'Left eye', vi: 'Mắt trái' },
    rightEye: { en: 'Right eye', vi: 'Mắt phải' },
    chiasm: { en: 'Some fibres cross here', vi: 'Một phần sợi bắt chéo' },
    rightView: { en: 'Right half of the view', vi: 'Nửa phải khung cảnh' },
    leftView: { en: 'Left half of the view', vi: 'Nửa trái khung cảnh' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    visual: { en: 'Primary visual cortex', vi: 'Vỏ não thị giác sơ cấp' },
    where: { en: 'Where is it?', vi: 'Ở đâu?' },
    what: { en: 'What is it?', vi: 'Là gì?' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'The model has no eyes and no optic nerves. The eyes, the crossing and the visual cortex are drawn in approximate places.',
      vi: 'Mô hình không có mắt và dây thần kinh thị giác. Vị trí của mắt, chỗ bắt chéo và vỏ não thị giác chỉ là gần đúng.',
    },
    {
      en: 'The picture on the retina is really upside down and reversed left to right; the scene leaves this out. The dotted line and the plain line only tell the two halves of the view apart.',
      vi: 'Ảnh trên võng mạc thật ra lộn ngược và đảo trái phải; cảnh này bỏ qua điều đó. Đường chấm và đường liền chỉ để phân biệt hai nửa khung cảnh.',
    },
    {
      en: 'Both halves of the brain have these two streams; only the left ones are drawn. “Where” and “what” are a rough division, and how separate the streams really are is still being studied.',
      vi: 'Nửa não nào cũng có hai luồng này, hình chỉ vẽ ở nửa trái. “Ở đâu” và “là gì” chỉ là cách chia gần đúng, và hai luồng tách biệt tới mức nào vẫn đang được nghiên cứu.',
    },
  ],
  sources: [BF_VISION, UTH_VISUAL_PROCESSING, WHOLE_BRAIN_ACTIVE],
});

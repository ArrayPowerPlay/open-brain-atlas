/**
 * Scene: how the brain moves the right hand, from the plan to the muscle and back. It plays on the 3D brain; what lights
 * up when is in src/features/lessons/scenes/handMovementStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_MOVEMENT, MOTOR_CORTEX_NETWORK, UTH_REFLEXES, UTH_MOTOR_UNITS, UTH_SOMATOSENSORY_PATHWAYS, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const handMovement = defineScene({
  id: 'hand-movement',
  title: { en: 'Moving your hand', vi: 'Cử động bàn tay' },
  description: {
    en: 'The front of the brain lights up, then a loop through deep regions, and a command runs down from the left half and crosses over. In the corner, the right hand closes around a cup before signals run back.',
    vi: 'Phía trước não sáng lên, rồi tới một vòng qua các vùng sâu, sau đó lệnh từ nửa não trái chạy xuống và bắt chéo. Ở góc hình, bàn tay phải nắm lấy chiếc cốc, rồi tín hiệu chạy ngược về não.',
  },
  phases: [
    {
      id: 'plan',
      seconds: 7,
      title: { en: 'First, a plan', vi: 'Trước hết là ý định' },
      text: {
        en: 'You want to pick up a cup. The prefrontal cortex helps to choose the action; the premotor cortex prepares it.',
        vi: 'Bạn muốn cầm chiếc cốc. Vỏ não trước trán giúp chọn việc cần làm, còn vỏ não tiền vận động chuẩn bị động tác.',
      },
    },
    {
      id: 'loop',
      seconds: 8.5,
      title: { en: 'A loop deep inside', vi: 'Một vòng vào sâu bên trong' },
      text: {
        en: 'Signals loop through the basal ganglia and thalamus. The basal ganglia give no commands; they seem to help the wanted movement and hold back others.',
        vi: 'Tín hiệu vòng qua hạch nền và đồi thị, hai vùng nằm sâu trong não. Hạch nền không ra lệnh, mà dường như giúp động tác cần làm và kìm động tác khác.',
      },
    },
    {
      id: 'command',
      seconds: 7,
      title: { en: 'The command sets off', vi: 'Lệnh lên đường' },
      text: {
        en: 'Now the left motor cortex’s hand area is active. Its command runs down the brainstem, through the midbrain and pons.',
        vi: 'Giờ tới lượt vùng bàn tay ở vỏ não vận động trái. Lệnh từ đây chạy xuống thân não, qua não giữa và cầu não.',
      },
    },
    {
      id: 'crossing',
      seconds: 7,
      title: { en: 'Changing sides', vi: 'Đổi bên' },
      text: {
        en: 'Where the medulla meets the spinal cord, about 90% of these fibres cross. So the left half moves the right hand.',
        vi: 'Ở cuối hành não, nơi thân não nối với tuỷ sống, khoảng 90% số sợi này bắt chéo. Vì vậy, nửa não trái điều khiển bàn tay phải.',
      },
    },
    {
      id: 'muscle',
      seconds: 7.5,
      title: { en: 'The muscle contracts', vi: 'Cơ co lại' },
      text: {
        en: 'The command reaches motor neurons, which link the spinal cord to muscle. Their messenger chemical, acetylcholine, makes it contract; the hand closes.',
        vi: 'Lệnh tới neuron vận động ở tuỷ sống, loại nối thẳng với cơ. Chúng thả acetylcholine, một chất truyền tin, làm cơ co lại và bàn tay nắm vào.',
      },
    },
    {
      id: 'feedback',
      seconds: 8,
      title: { en: 'The hand reports back', vi: 'Bàn tay báo về' },
      text: {
        en: 'Signals from skin and muscles return to the somatosensory cortex and the cerebellum. So you can adjust your grip as you move.',
        vi: 'Tín hiệu từ da và cơ chạy về vỏ não cảm giác thân thể và tiểu não. Nhờ vậy, bạn chỉnh được cách nắm ngay khi đang làm.',
      },
    },
  ],
  labels: {
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    premotor: { en: 'Premotor cortex', vi: 'Vỏ não tiền vận động' },
    basalGanglia: { en: 'Basal ganglia', vi: 'Hạch nền' },
    helps: { en: 'Helps', vi: 'Hỗ trợ' },
    holdsBack: { en: 'Holds back', vi: 'Kìm lại' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    motorHand: { en: 'Hand area, left half', vi: 'Vùng tay, nửa não trái' },
    midbrain: { en: 'Midbrain', vi: 'Não giữa' },
    pons: { en: 'Pons', vi: 'Cầu não' },
    crossing: { en: 'Most fibres cross here', vi: 'Phần lớn sợi bắt chéo' },
    toHand: { en: 'To the right hand', vi: 'Tới bàn tay phải' },
    sensory: { en: 'Somatosensory cortex', vi: 'Vỏ não cảm giác thân thể' },
    cerebellum: { en: 'Cerebellum', vi: 'Tiểu não' },
    nerveEnding: { en: 'Nerve ending', vi: 'Đầu dây thần kinh' },
    muscleFibre: { en: 'Arm muscle fibre', vi: 'Sợi cơ ở cẳng tay' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'In reality the steps overlap and influence each other all the time. They do not run neatly one after the other.',
      vi: 'Thật ra các bước chồng lên nhau và liên tục ảnh hưởng lẫn nhau, không lần lượt gọn gàng như trong hình.',
    },
    {
      en: 'The place of the hand area is approximate. The motor cortex is not one unbroken map of the body either: a 2023 study found other areas between those for foot, hand and mouth.',
      vi: 'Vị trí vùng bàn tay chỉ là gần đúng. Vỏ não vận động cũng không phải một bản đồ cơ thể liền mạch: một nghiên cứu năm 2023 thấy giữa các vùng chân, tay và miệng còn xen những vùng khác.',
    },
    {
      en: 'The lines “helps” and “holds back” show only the overall effect. In reality each is a chain of several cells, and the basal ganglia act on the thalamus like a brake that is eased or pressed harder.',
      vi: 'Hai đường “hỗ trợ” và “kìm lại” chỉ cho thấy kết quả chung. Thật ra mỗi đường là một chuỗi tế bào, và hạch nền tác động lên đồi thị như một cái phanh, lúc nhả ra, lúc siết thêm.',
    },
    {
      en: 'Fibres that carry the command also come from other areas of the cortex. Most of those that do not cross in the medulla cross later, in the spinal cord.',
      vi: 'Sợi mang lệnh còn xuất phát từ nhiều vùng vỏ não khác. Phần lớn những sợi không bắt chéo ở hành não sẽ bắt chéo sau đó, trong tuỷ sống.',
    },
    {
      en: 'The spinal cord is not part of the model; it is sketched in and fades out.',
      vi: 'Mô hình không có tuỷ sống; phần này được vẽ phác và mờ dần.',
    },
  ],
  sources: [BF_MOVEMENT, 'uth-motor-cortex', 'uth-basal-ganglia', UTH_REFLEXES, UTH_MOTOR_UNITS, UTH_SOMATOSENSORY_PATHWAYS, 'uth-cerebellum', MOTOR_CORTEX_NETWORK, WHOLE_BRAIN_ACTIVE],
});

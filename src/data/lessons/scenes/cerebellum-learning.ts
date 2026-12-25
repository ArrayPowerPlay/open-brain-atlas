/**
 * Scene: how the cerebellum helps a throw to become more accurate. It plays on the 3D brain; what lights up when is in
 * src/features/lessons/scenes/cerebellumLearningStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_CEREBELLUM, BF_MOVEMENT, MOTOR_CORTEX_NETWORK, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const cerebellumLearning = defineScene({
  id: 'cerebellum-learning',
  title: { en: 'Learning a movement', vi: 'Học một động tác' },
  description: {
    en: 'Signals about the command and the result meet in the cerebellum, and corrections run back to the cortex. In the corner, the first throw misses its target and the next ones land closer.',
    vi: 'Tín hiệu về lệnh và về kết quả gặp nhau ở tiểu não, rồi tín hiệu điều chỉnh chạy về vỏ não. Ở góc hình, lượt ném đầu trượt đích, các lượt sau gần đích dần.',
  },
  phases: [
    {
      id: 'throw',
      seconds: 8.5,
      title: { en: 'A command and its copy', vi: 'Lệnh và bản sao của lệnh' },
      text: {
        en: 'Your right hand throws. The left motor cortex sends the command; a copy goes via the pons to the right half of the cerebellum.',
        vi: 'Bạn ném bóng bằng tay phải. Vỏ não vận động trái gửi lệnh đi, và một bản sao của lệnh qua cầu não tới nửa phải của tiểu não.',
      },
    },
    {
      id: 'miss',
      seconds: 7,
      title: { en: 'Missed!', vi: 'Trượt rồi!' },
      text: {
        en: 'Your body and eyes tell the cerebellum how it went. It is thought to compare the result with the plan.',
        vi: 'Cơ thể và mắt báo kết quả về cho tiểu não. Người ta cho rằng tiểu não so kết quả đó với dự định.',
      },
    },
    {
      id: 'error',
      seconds: 8.5,
      title: { en: 'The error signal', vi: 'Tín hiệu báo sai lệch' },
      text: {
        en: 'A small cluster of neurons in the medulla is thought to report the error. This seems to change the strength of connections in the cerebellum.',
        vi: 'Một cụm neuron nhỏ ở hành não được cho là nơi báo sai lệch. Tín hiệu này dường như khiến một số kết nối trong tiểu não mạnh lên hoặc yếu đi.',
      },
    },
    {
      id: 'correct',
      seconds: 7,
      title: { en: 'It corrects, it does not command', vi: 'Điều chỉnh chứ không ra lệnh' },
      text: {
        en: 'The cerebellum does not start the movement. For the next throw, it sends corrections through the thalamus to the motor cortex.',
        vi: 'Tiểu não không phát lệnh cử động. Cho lượt ném sau, vùng này gửi tín hiệu điều chỉnh qua đồi thị về vỏ não vận động.',
      },
    },
    {
      id: 'practice',
      seconds: 7,
      title: { en: 'Closer with every throw', vi: 'Càng ném càng gần đích' },
      text: {
        en: 'Throw after throw lands closer to the target. The error shrinks, so there is less to report.',
        vi: 'Ném thêm vài lượt, bóng rơi gần đích dần. Sai lệch nhỏ đi nên cũng ít điều phải báo hơn.',
      },
    },
    {
      id: 'smooth',
      seconds: 7,
      title: { en: 'Now it runs smoothly', vi: 'Giờ đã thuần thục' },
      text: {
        en: 'The throw feels almost automatic now. The cerebellum is not alone: motor cortex, basal ganglia and others play their part.',
        vi: 'Giờ động tác gần như tự động. Không chỉ nhờ tiểu não: vỏ não vận động, hạch nền và nhiều vùng khác đều góp phần.',
      },
    },
  ],
  labels: {
    motor: { en: 'Left motor cortex', vi: 'Vỏ não vận động trái' },
    pons: { en: 'Pons', vi: 'Cầu não' },
    cerebellum: { en: 'Right half of cerebellum', vi: 'Nửa phải tiểu não' },
    fromBody: { en: 'From the body', vi: 'Từ cơ thể' },
    fromEyes: { en: 'Visual signals', vi: 'Tín hiệu thị giác' },
    medulla: { en: 'Neurons in the medulla', vi: 'Cụm neuron ở hành não' },
    connections: { en: 'Connections change', vi: 'Kết nối thay đổi' },
    thalamus: { en: 'Thalamus', vi: 'Đồi thị' },
    corrections: { en: 'Corrections', vi: 'Điều chỉnh' },
    basalGanglia: { en: 'Basal ganglia', vi: 'Hạch nền' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'How the cerebellum works is not settled, and there are several theories. This scene shows a very short version of one of them.',
      vi: 'Tiểu não làm việc thế nào vẫn chưa ngã ngũ, và có nhiều giả thuyết. Cảnh này kể rất gọn một trong số đó.',
    },
    {
      en: 'The cerebellum does more than movement: it also takes part in language and other kinds of thinking.',
      vi: 'Tiểu não không chỉ lo cử động mà còn tham gia vào ngôn ngữ và một số kiểu tư duy khác.',
    },
    {
      en: 'The cluster in the medulla is called the inferior olive. The model does not include it, so its place is approximate, and real practice takes many more throws.',
      vi: 'Cụm neuron ở hành não có tên là nhân trám dưới; mô hình không có cụm này nên vị trí chỉ là gần đúng. Tập thật thì cần ném nhiều lượt hơn thế.',
    },
  ],
  sources: ['uth-cerebellum', BF_MOVEMENT, BF_CEREBELLUM, 'uth-motor-cortex', 'uth-basal-ganglia', MOTOR_CORTEX_NETWORK, WHOLE_BRAIN_ACTIVE],
});

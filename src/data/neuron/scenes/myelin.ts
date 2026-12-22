/**
 * Scene 5: the same signal in an axon without and with myelin, first one by one, then as a race.
 */
import { defineScene } from '../schema.ts';
import { MYELINATED_AXONS, SALTATORY_CONDUCTION, UTH_PROPAGATION, WHITE_MATTER } from '../sources.ts';

export const myelin = defineScene({
  id: 'myelin',
  title: { en: 'Myelin and jumping signals', vi: 'Myelin và dẫn truyền nhảy cóc' },
  description: {
    en: 'Two axons side by side, one bare and one wrapped in myelin with small gaps. In the bare axon the signal is rebuilt at every step, in the wrapped one only at the gaps, so it reaches the end much sooner.',
    vi: 'Hai sợi trục nằm cạnh nhau, một sợi trần, một sợi bọc myelin có các khe hở nhỏ. Ở sợi trần, tín hiệu được tạo lại ở từng đoạn một, còn ở sợi có myelin chỉ tạo lại tại khe hở nên tới đích sớm hơn nhiều.',
  },
  phases: [
    {
      id: 'overview',
      seconds: 5,
      title: { en: 'Two axons', vi: 'Hai sợi trục' },
      text: {
        en: 'These axons are equally thick. The upper one is bare. The lower one is wrapped in myelin, an insulating layer with small gaps called nodes of Ranvier.',
        vi: 'Hai sợi trục này to bằng nhau. Sợi trên để trần, còn sợi dưới được bọc myelin, một lớp cách điện có các khe hở nhỏ gọi là eo Ranvier.',
      },
    },
    {
      id: 'bare',
      seconds: 7,
      title: { en: 'Without myelin: step by step', vi: 'Không có myelin: đi từng bước' },
      text: {
        en: 'Na⁺ channels sit all along the bare axon. Each stretch has to fire its own action potential before the next one can, like a fuse burning along its whole length.',
        vi: 'Kênh Na⁺ nằm dọc khắp sợi trục trần. Mỗi đoạn phải tự phát điện thế hoạt động rồi mới tới đoạn kế tiếp, giống dây cháy chậm cháy dần từ đầu tới cuối.',
      },
    },
    {
      id: 'jumping',
      seconds: 7.5,
      title: { en: 'With myelin: from node to node', vi: 'Có myelin: từ eo này sang eo kia' },
      text: {
        en: 'Under the myelin, the voltage change spreads ahead by itself but gets weaker. The next node fires and makes it strong again, so the signal seems to jump. This is called saltatory conduction.',
        vi: 'Dưới lớp myelin, thay đổi điện thế tự lan tới trước nhưng yếu dần. Eo Ranvier kế tiếp phát xung, làm tín hiệu mạnh trở lại, nên trông như nó nhảy cóc.',
      },
    },
    {
      id: 'race',
      seconds: 7.5,
      title: { en: 'Side by side', vi: 'Chạy đua' },
      text: {
        en: 'Now both start together. With myelin, only a few spots have to fire, and the signal gets to the end first.',
        vi: 'Giờ cả hai xuất phát cùng lúc. Sợi có myelin chỉ cần phát xung ở vài điểm nên tín hiệu tới đích trước.',
      },
    },
    {
      id: 'speeds',
      seconds: 7.5,
      title: { en: 'How fast is it?', vi: 'Nhanh tới mức nào?' },
      text: {
        en: 'Across all nerves, signals travel at less than 0.1 up to about 100 meters per second. Myelin is one way to be fast. A thicker axon is another, but doubling the speed takes four times the width.',
        vi: 'Tính chung các dây thần kinh, tín hiệu chạy từ dưới 0,1 tới khoảng 100 mét mỗi giây. Myelin là một cách để chạy nhanh. Sợi trục to hơn cũng nhanh hơn, nhưng muốn nhanh gấp đôi thì phải to gấp bốn.',
      },
    },
  ],
  labels: {
    bare: { en: 'Without myelin', vi: 'Không có myelin' },
    wrapped: { en: 'With myelin', vi: 'Có myelin' },
    channels: { en: 'Na⁺ channels', vi: 'Kênh Na⁺' },
    sheath: { en: 'Myelin', vi: 'Bao myelin' },
    node: { en: 'Node of Ranvier', vi: 'Eo Ranvier' },
    arrived: { en: 'Arrived', vi: 'Tới đích' },
  },
  simplified: [
    {
      en: 'The race is not to scale. In one group of brain axons, the stretches with myelin conducted about ten times faster than the bare ends of the same axons.',
      vi: 'Cuộc đua không theo tỉ lệ thật. Ở một nhóm sợi trục trong não, đoạn có myelin dẫn nhanh gấp khoảng mười lần đoạn cuối để trần của chính các sợi đó.',
    },
    {
      en: 'The signal does not really vanish and reappear. Under the myelin the voltage changes as well, only later and less strongly than at the nodes.',
      vi: 'Tín hiệu không thật sự biến mất rồi hiện ra ở chỗ khác. Dưới lớp myelin điện thế vẫn thay đổi, chỉ là chậm hơn một chút và yếu hơn so với ở các eo.',
    },
    {
      en: 'Only Na⁺ channels are drawn, and far too few of them. Real stretches of myelin are much longer than the gaps between them.',
      vi: 'Hình chỉ vẽ kênh Na⁺ và vẽ ít hơn thực tế rất nhiều. Các đoạn myelin thật dài hơn hẳn so với khe hở giữa chúng.',
    },
  ],
  sources: [UTH_PROPAGATION, MYELINATED_AXONS, SALTATORY_CONDUCTION, WHITE_MATTER],
});

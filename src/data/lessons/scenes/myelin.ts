/**
 * Scene 5: the same signal in an axon without and with myelin, first one by one, then as a race.
 */
import { defineScene } from '../schema.ts';
import { MYELINATED_AXONS, SALTATORY_CONDUCTION, UTH_PROPAGATION, WHITE_MATTER } from '../sources.ts';

export const myelin = defineScene({
  id: 'myelin',
  title: { en: 'Myelin and jumping signals', vi: 'Myelin và tín hiệu nhảy cóc' },
  description: {
    en: 'Two axons side by side, one bare and one wrapped in myelin with small gaps. The bare axon has to rebuild the signal at every step, the wrapped one only at the gaps, so there it reaches the end much sooner.',
    vi: 'Hai sợi trục nằm cạnh nhau, một sợi trần, một sợi bọc myelin có các khe hở nhỏ. Ở sợi trần, tín hiệu phải được tạo lại ở từng đoạn một, còn ở sợi có myelin chỉ cần tạo lại tại khe hở nên tới đích sớm hơn nhiều.',
  },
  phases: [
    {
      id: 'overview',
      seconds: 8,
      title: { en: 'Two axons', vi: 'Hai sợi trục' },
      text: {
        en: 'Axons carry neurons’ signals. These two are equally thick: the upper bare, the lower wrapped in insulating myelin, with gaps called nodes of Ranvier.',
        vi: 'Sợi trục đưa tín hiệu của neuron đi. Hai sợi này to bằng nhau: sợi trên để trần, sợi dưới bọc myelin cách điện, có khe hở gọi là eo Ranvier.',
      },
    },
    {
      id: 'bare',
      seconds: 8,
      title: { en: 'Without myelin: step by step', vi: 'Không có myelin: đi từng bước' },
      text: {
        en: 'Sodium (Na⁺) channels, tiny gates for charged particles, line the bare axon. Each stretch must fire before the next, like a slowly burning fuse.',
        vi: 'Kênh natri (Na⁺), những cổng nhỏ cho hạt mang điện đi qua, nằm khắp sợi trần. Đoạn này phát xung xong mới tới đoạn kế tiếp, như dây cháy chậm.',
      },
    },
    {
      id: 'jumping',
      seconds: 8.5,
      title: { en: 'With myelin: from node to node', vi: 'Có myelin: từ eo này sang eo kia' },
      text: {
        en: 'Under the myelin, the voltage change spreads ahead but weakens. The next node fires and renews it, so the signal seems to jump (saltatory conduction).',
        vi: 'Dưới lớp myelin, thay đổi điện thế lan tới trước nhưng yếu dần. Tới eo Ranvier kế tiếp, tín hiệu được phát lại mạnh như cũ, trông như đang nhảy cóc.',
      },
    },
    {
      id: 'race',
      seconds: 7.5,
      title: { en: 'Side by side', vi: 'Chạy đua' },
      text: {
        en: 'Now both start at once. With myelin only a few spots have to fire, so the signal reaches the end first.',
        vi: 'Giờ cả hai xuất phát cùng lúc. Sợi có myelin chỉ cần phát xung ở vài điểm nên tín hiệu tới đích trước.',
      },
    },
    {
      id: 'speeds',
      seconds: 9,
      title: { en: 'How fast is it?', vi: 'Nhanh tới mức nào?' },
      text: {
        en: 'Nerve signals travel at under 0.1 to about 100\u00a0metres per second. Thicker axons are faster too, but doubling the speed takes four times the width.',
        vi: 'Tín hiệu thần kinh chạy từ dưới 0,1 tới khoảng 100\u00a0mét mỗi giây. Sợi trục to hơn cũng nhanh hơn, nhưng muốn nhanh gấp đôi thì phải to gấp bốn.',
      },
    },
  ],
  labels: {
    bare: { en: 'Without myelin', vi: 'Không có myelin' },
    wrapped: { en: 'With myelin', vi: 'Có myelin' },
    channels: { en: 'Na⁺ channels', vi: 'Kênh Na⁺' },
    sheath: { en: 'Myelin', vi: 'Bao myelin' },
    node: { en: 'Node of Ranvier', vi: 'Eo Ranvier' },
    glia: { en: 'Oligodendrocyte', vi: 'Tế bào ít nhánh' },
    arrived: { en: 'Arrived', vi: 'Tới đích' },
  },
  simplified: [
    {
      en: 'The race is not to scale. In one group of brain axons, the stretches with myelin carried signals about ten times faster than the bare ends of the same axons.',
      vi: 'Cuộc đua không theo tỉ lệ thật. Ở một nhóm sợi trục trong não, đoạn có myelin dẫn tín hiệu nhanh gấp khoảng mười lần đoạn cuối để trần của chính các sợi đó.',
    },
    {
      en: 'The signal does not really vanish and reappear. The voltage under the myelin changes too, only a little later and less strongly than at the nodes.',
      vi: 'Tín hiệu không thật sự biến mất rồi hiện ra ở chỗ khác. Điện thế dưới lớp myelin vẫn thay đổi, chỉ chậm hơn một chút và yếu hơn so với ở các eo.',
    },
    {
      en: 'Only Na⁺ channels are drawn, and far too few of them. Real stretches of myelin are much longer than the gaps between them.',
      vi: 'Hình chỉ vẽ kênh Na⁺, và vẽ ít hơn thực tế rất nhiều. Các đoạn myelin thật dài hơn hẳn so với khe hở giữa chúng.',
    },
    {
      en: 'Myelin in the brain is made by cells called oligodendrocytes; only one is drawn here. Neighbouring stretches of myelin on an axon belong to different cells, and one cell can wrap several axons.',
      vi: 'Trong não, myelin do tế bào ít nhánh tạo ra; hình chỉ vẽ một tế bào. Các đoạn myelin kề nhau trên một sợi trục thuộc về những tế bào khác nhau, và một tế bào có thể bọc nhiều sợi trục.',
    },
  ],
  sources: [UTH_PROPAGATION, MYELINATED_AXONS, SALTATORY_CONDUCTION, WHITE_MATTER],
});

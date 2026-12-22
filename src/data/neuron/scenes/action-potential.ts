/**
 * Scene 2: one action potential, seen as channels in the membrane and as a voltage trace.
 */
import { defineScene } from '../schema.ts';
import { MEASURING_POTENTIALS, UTH_IONIC_MECHANISMS } from '../sources.ts';

export const actionPotential = defineScene({
  id: 'action-potential',
  title: { en: 'Action potential', vi: 'Điện thế hoạt động' },
  description: {
    en: 'A piece of cell membrane with sodium and potassium channels, next to a graph of the membrane voltage. As channels open and close, ions cross the membrane and the voltage rises, falls and recovers.',
    vi: 'Một đoạn màng tế bào có kênh natri và kênh kali, bên cạnh là đồ thị điện thế màng. Kênh đóng mở, ion đi qua màng, còn điện thế tăng vọt, hạ xuống rồi trở lại như cũ.',
  },
  phases: [
    {
      id: 'rest',
      seconds: 4.5,
      title: { en: 'At rest', vi: 'Trạng thái nghỉ' },
      text: {
        en: 'At rest, the inside of the membrane is at about −70 mV compared with the outside. There is more Na⁺ outside and more K⁺ inside, and these channels are shut.',
        vi: 'Khi nghỉ, mặt trong màng ở khoảng −70 mV so với bên ngoài. Na⁺ có nhiều ở ngoài, K⁺ có nhiều ở trong, và các kênh này đang đóng.',
      },
    },
    {
      id: 'stimulus',
      seconds: 4.5,
      title: { en: 'Towards threshold', vi: 'Tiến tới ngưỡng' },
      text: {
        en: 'A stimulus makes the inside a little less negative. If the voltage falls short of about −55 mV, the threshold, no action potential follows.',
        vi: 'Một kích thích làm bên trong bớt âm đi một chút. Nếu điện thế chưa tới khoảng −55 mV, tức là ngưỡng, thì sẽ không có điện thế hoạt động.',
      },
    },
    {
      id: 'depolarization',
      seconds: 5,
      title: { en: 'Depolarization', vi: 'Khử cực' },
      text: {
        en: 'Threshold reached. Voltage-gated Na⁺ channels open, Na⁺ rushes in, and the inside quickly turns positive.',
        vi: 'Đã chạm ngưỡng. Kênh Na⁺ phụ thuộc điện thế mở ra, Na⁺ ùa vào và bên trong nhanh chóng chuyển sang dương.',
      },
    },
    {
      id: 'peak',
      seconds: 4,
      title: { en: 'Peak', vi: 'Đỉnh' },
      text: {
        en: 'Near +30 mV the Na⁺ channels block themselves, drawn here as a plug, so Na⁺ stops flowing in. The slower K⁺ channels are now opening.',
        vi: 'Gần +30 mV, kênh Na⁺ tự khoá lại (vẽ thành một nút chặn) nên Na⁺ ngừng vào. Lúc này kênh K⁺, vốn chậm hơn, đang mở ra.',
      },
    },
    {
      id: 'repolarization',
      seconds: 5,
      title: { en: 'Repolarization', vi: 'Tái cực' },
      text: {
        en: 'K⁺ flows out and takes positive charge with it. The inside becomes negative again.',
        vi: 'K⁺ đi ra ngoài, mang theo điện tích dương. Bên trong màng trở lại âm.',
      },
    },
    {
      id: 'hyperpolarization',
      seconds: 4.5,
      title: { en: 'Hyperpolarization', vi: 'Tăng phân cực' },
      text: {
        en: 'K⁺ channels are slow to close, so a little more K⁺ leaves. For a short while the voltage dips below its resting value.',
        vi: 'Kênh K⁺ đóng chậm nên thêm một ít K⁺ thoát ra. Trong chốc lát, điện thế xuống thấp hơn cả mức nghỉ.',
      },
    },
    {
      id: 'recovery',
      seconds: 4.5,
      title: { en: 'Back to rest', vi: 'Về trạng thái nghỉ' },
      text: {
        en: 'The K⁺ channels finally shut and the voltage settles near −70 mV again. In the long run the Na⁺/K⁺ pump, not drawn here, keeps the two kinds of ions apart, ready for more signals.',
        vi: 'Kênh K⁺ đóng hẳn và điện thế ổn định lại gần −70 mV. Về lâu dài, bơm Na⁺/K⁺ (không vẽ ở đây) giữ cho hai loại ion luôn chênh lệch, sẵn sàng cho những tín hiệu sau.',
      },
    },
  ],
  labels: {
    outside: { en: 'Outside', vi: 'Bên ngoài' },
    inside: { en: 'Inside the neuron', vi: 'Bên trong neuron' },
    sodiumChannel: { en: 'Na⁺ channel', vi: 'Kênh Na⁺' },
    potassiumChannel: { en: 'K⁺ channel', vi: 'Kênh K⁺' },
    stimulus: { en: 'Stimulus', vi: 'Kích thích' },
    voltage: { en: 'Membrane voltage', vi: 'Điện thế màng' },
    threshold: { en: 'Threshold', vi: 'Ngưỡng' },
    time: { en: 'Time', vi: 'Thời gian' },
  },
  simplified: [
    {
      en: 'A real action potential takes about 1 millisecond. Here it is stretched out thousands of times, some parts more than others.',
      vi: 'Điện thế hoạt động thật chỉ kéo dài khoảng 1 mili giây. Ở đây nó được kéo dài ra hàng nghìn lần, có đoạn kéo nhiều hơn đoạn khác.',
    },
    {
      en: 'Only a few ions and channels are drawn. Leak channels, the Na⁺/K⁺ pump and other ions are left out.',
      vi: 'Hình chỉ vẽ vài ion và vài kênh. Kênh rò, bơm Na⁺/K⁺ và các ion khác được lược bỏ.',
    },
    {
      en: 'In a real cell only a tiny share of all ions crosses during one action potential, so the concentrations inside and outside hardly change. Here that share looks far larger, because so few ions are drawn.',
      vi: 'Ở tế bào thật, mỗi điện thế hoạt động chỉ làm một phần rất nhỏ số ion đi qua màng, nên nồng độ hai bên gần như không đổi. Trong hình, tỉ lệ này trông lớn hơn nhiều vì chỉ vẽ ít ion.',
    },
    {
      en: 'The values −70, −55 and +30 mV are common textbook numbers. They differ from one neuron to another.',
      vi: 'Các mức −70, −55 và +30 mV là số thường dùng trong sách. Mỗi neuron có thể khác đi.',
    },
  ],
  sources: ['brainfacts-action-potentials', MEASURING_POTENTIALS, UTH_IONIC_MECHANISMS],
});

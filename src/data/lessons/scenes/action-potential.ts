/**
 * Scene 2: one action potential, seen as channels in the membrane and as a voltage trace.
 */
import { defineScene } from '../schema.ts';
import { MEASURING_POTENTIALS, UTH_IONIC_MECHANISMS } from '../sources.ts';

export const actionPotential = defineScene({
  id: 'action-potential',
  title: { en: 'Action potential', vi: 'Điện thế hoạt động' },
  description: {
    en: 'The membrane of a piece of axon, with sodium and potassium channels, next to a graph of the membrane voltage. As channels open and close, ions cross the membrane and the voltage rises, falls and recovers.',
    vi: 'Màng của một đoạn sợi trục, có kênh natri và kênh kali, bên cạnh là đồ thị điện thế màng. Kênh đóng mở, ion đi qua màng, còn điện thế tăng vọt, hạ xuống rồi trở lại như cũ.',
  },
  phases: [
    {
      id: 'rest',
      seconds: 7,
      title: { en: 'At rest', vi: 'Trạng thái nghỉ' },
      text: {
        en: 'Inside, a resting neuron is at about −70\u00a0mV compared with outside. Sodium (Na⁺) is plentiful outside, potassium (K⁺) inside.',
        vi: 'Khi nghỉ, bên trong neuron ở khoảng −70\u00a0mV so với bên ngoài. Natri (Na⁺) có nhiều ở ngoài, kali (K⁺) có nhiều ở trong.',
      },
    },
    {
      id: 'stimulus',
      seconds: 7,
      title: { en: 'Towards threshold', vi: 'Tiến tới ngưỡng' },
      text: {
        en: 'A stimulus makes the inside less negative. Only at about −55\u00a0mV, the threshold, does the neuron fire an action potential.',
        vi: 'Một kích thích làm bên trong bớt âm. Tới khoảng −55\u00a0mV, gọi là ngưỡng, neuron mới phát xung, tức là tạo ra điện thế hoạt động.',
      },
    },
    {
      id: 'depolarization',
      seconds: 5.5,
      title: { en: 'Depolarization', vi: 'Khử cực' },
      text: {
        en: 'At the threshold, voltage-sensitive Na⁺ channels open. Na⁺ rushes in, and the inside quickly turns positive.',
        vi: 'Tới ngưỡng, các kênh Na⁺ nhạy với điện thế mở ra. Na⁺ ùa vào, bên trong nhanh chóng chuyển sang dương.',
      },
    },
    {
      id: 'peak',
      seconds: 6,
      title: { en: 'Peak', vi: 'Đỉnh' },
      text: {
        en: 'Near +30\u00a0mV the Na⁺ channels block themselves (drawn as a plug). The slower K⁺ channels now open.',
        vi: 'Gần +30\u00a0mV, kênh Na⁺ tự khoá (vẽ thành nút chặn) nên Na⁺ ngừng vào. Kênh K⁺ chậm hơn, giờ mới mở.',
      },
    },
    {
      id: 'repolarization',
      seconds: 5,
      title: { en: 'Repolarization', vi: 'Tái cực' },
      text: {
        en: 'K⁺ flows out, taking positive charge with it. The inside becomes negative again.',
        vi: 'K⁺ đi ra ngoài, mang theo điện tích dương. Bên trong màng trở lại âm.',
      },
    },
    {
      id: 'hyperpolarization',
      seconds: 5.5,
      title: { en: 'Hyperpolarization', vi: 'Tăng phân cực' },
      text: {
        en: 'K⁺ channels close slowly, so extra K⁺ leaves. The voltage briefly dips below its resting value.',
        vi: 'Kênh K⁺ đóng chậm nên K⁺ còn thoát thêm. Điện thế xuống thấp hơn mức nghỉ trong chốc lát.',
      },
    },
    {
      id: 'recovery',
      seconds: 7.5,
      title: { en: 'Back to rest', vi: 'Về trạng thái nghỉ' },
      text: {
        en: 'The voltage settles near −70\u00a0mV. In the long run, a pump (not drawn) keeps more Na⁺ outside and more K⁺ inside.',
        vi: 'Điện thế ổn định lại gần −70\u00a0mV. Về lâu dài, một loại bơm (không vẽ) giữ cho Na⁺ nhiều ở ngoài, K⁺ nhiều ở trong.',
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
      vi: 'Điện thế hoạt động thật chỉ kéo dài khoảng 1\u00a0mili giây. Ở đây nó được kéo dài ra hàng nghìn lần, có đoạn kéo nhiều hơn đoạn khác.',
    },
    {
      en: 'The 3D picture leaves out the front of the axon and of each channel, so that you can look inside. The warm light stands for the voltage; a real axon does not glow.',
      vi: 'Hình 3D bỏ đi mặt trước của sợi trục và của từng kênh để nhìn được vào trong. Ánh sáng ấm tượng trưng cho điện thế; sợi trục thật không phát sáng.',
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

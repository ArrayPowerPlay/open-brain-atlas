/**
 * Scene 2: one action potential, seen as channels in the membrane and as a voltage trace.
 */
import { defineScene } from '../schema.ts';
import { MEASURING_POTENTIALS, UTH_IONIC_MECHANISMS } from '../sources.ts';

export const actionPotential = defineScene({
  id: 'action-potential',
  title: { en: 'The nerve impulse (action potential)', vi: 'Xung điện (điện thế hoạt động)' },
  description: {
    en: 'A piece of axon membrane with sodium and potassium channels, next to a graph of the voltage across it. As the channels open and close, ions cross the membrane and the voltage rises, falls and recovers.',
    vi: 'Màng của một đoạn sợi trục có kênh natri và kênh kali, bên cạnh là đồ thị điện thế màng. Khi các kênh đóng mở, ion đi qua màng, điện thế tăng vọt, hạ xuống rồi trở lại như cũ.',
  },
  phases: [
    {
      id: 'rest',
      seconds: 7,
      title: { en: 'At rest', vi: 'Trạng thái nghỉ' },
      text: {
        en: 'Ions are charged particles: sodium (Na⁺) mostly outside, potassium (K⁺) mostly inside. The inside is about 70\u00a0millivolts (mV) more negative.',
        vi: 'Ion là hạt mang điện: natri (Na⁺) nhiều ở ngoài, kali (K⁺) nhiều ở trong. Bên trong neuron âm hơn bên ngoài khoảng 70\u00a0mili vôn (mV).',
      },
    },
    {
      id: 'stimulus',
      seconds: 7,
      title: { en: 'Towards threshold', vi: 'Tiến tới ngưỡng' },
      text: {
        en: 'Stimulation makes the inside less negative. Only at the threshold, about −55\u00a0mV, does the neuron fire an impulse (action potential).',
        vi: 'Một kích thích làm bên trong bớt âm. Phải chạm khoảng −55\u00a0mV, gọi là ngưỡng, neuron mới phát một xung điện (điện thế hoạt động).',
      },
    },
    {
      id: 'depolarization',
      seconds: 5.5,
      title: { en: 'Sodium rushes in (depolarization)', vi: 'Natri ùa vào (khử cực)' },
      text: {
        en: 'Na⁺ channels, tiny gates in the membrane, open. Na⁺ rushes in; the inside quickly turns positive.',
        vi: 'Tới ngưỡng, kênh Na⁺, cổng nhỏ trên màng bọc neuron, bật mở. Na⁺ ùa vào, bên trong nhanh chóng thành dương.',
      },
    },
    {
      id: 'peak',
      seconds: 6,
      title: { en: 'Peak', vi: 'Đỉnh' },
      text: {
        en: 'Near +30\u00a0mV the Na⁺ channels block themselves (drawn as a plug). The slower K⁺ channels now open.',
        vi: 'Gần +30\u00a0mV, kênh Na⁺ tự khoá lại (vẽ thành nút chặn) nên Na⁺ ngừng vào. Kênh K⁺ chậm hơn, giờ mới mở.',
      },
    },
    {
      id: 'repolarization',
      seconds: 5,
      title: { en: 'Potassium flows out (repolarization)', vi: 'Kali đi ra (tái cực)' },
      text: {
        en: 'K⁺ flows out and takes positive charge with it. The inside turns negative again.',
        vi: 'K⁺ đi ra ngoài, mang theo điện tích dương. Bên trong màng trở lại âm.',
      },
    },
    {
      id: 'hyperpolarization',
      seconds: 5.5,
      title: { en: 'Dipping too low (hyperpolarization)', vi: 'Tụt quá đà (tăng phân cực)' },
      text: {
        en: 'K⁺ channels close slowly, so extra K⁺ leaves. Briefly, the voltage dips below its resting level.',
        vi: 'Kênh K⁺ đóng chậm nên K⁺ còn thoát ra thêm. Trong chốc lát, điện thế xuống thấp hơn mức nghỉ.',
      },
    },
    {
      id: 'recovery',
      seconds: 7.5,
      title: { en: 'Back to rest', vi: 'Về trạng thái nghỉ' },
      text: {
        en: 'The voltage settles near −70\u00a0mV. Over time, a pump (not drawn) keeps more Na⁺ outside and more K⁺ inside.',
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
      en: 'A real action potential takes about 1\u00a0millisecond. Here it is stretched thousands of times, some parts more than others.',
      vi: 'Điện thế hoạt động thật chỉ kéo dài khoảng 1\u00a0mili giây. Ở đây thời gian được kéo giãn hàng nghìn lần, có đoạn giãn nhiều hơn đoạn khác.',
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
      en: 'In a real cell, only a tiny share of the ions crosses during one action potential, so the concentrations inside and outside hardly change. Here that share looks far larger, because so few ions are drawn.',
      vi: 'Ở tế bào thật, mỗi điện thế hoạt động chỉ làm một phần rất nhỏ số ion đi qua màng, nên nồng độ hai bên gần như không đổi. Trong hình, phần này trông lớn hơn nhiều vì chỉ vẽ ít ion.',
    },
    {
      en: 'The values −70, −55 and +30 mV are common textbook numbers. They vary from neuron to neuron.',
      vi: 'Các mức −70, −55 và +30 mV là số thường gặp trong sách. Ở mỗi neuron, các mức này có thể khác đi.',
    },
  ],
  sources: ['brainfacts-action-potentials', MEASURING_POTENTIALS, UTH_IONIC_MECHANISMS],
});

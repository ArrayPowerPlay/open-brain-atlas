/**
 * Scene 4: excitatory and inhibitory inputs adding up in one neuron.
 */
import { defineScene } from '../schema.ts';
import { MEASURING_POTENTIALS, UTH_ACETYLCHOLINE, UTH_CELL_TYPES, UTH_CENTRAL_SYNAPSES } from '../sources.ts';

export const excitationInhibition = defineScene({
  id: 'excitation-inhibition',
  title: { en: 'Excite or inhibit', vi: 'Kích thích và ức chế' },
  description: {
    en: 'A neuron with three inputs that excite it and one that inhibits it, next to a graph of its voltage. Three excitatory signals together make it fire, but not when the inhibitory input joins in.',
    vi: 'Một neuron có ba đầu vào kích thích và một đầu vào ức chế, bên cạnh là đồ thị điện thế. Ba tín hiệu kích thích cùng lúc làm neuron phát xung, nhưng thêm tín hiệu ức chế thì không.',
  },
  phases: [
    {
      id: 'rest',
      seconds: 8,
      title: { en: 'Four inputs', vi: 'Bốn đầu vào' },
      text: {
        en: 'Three excitatory inputs (+) urge this neuron to fire; one inhibitory input (−) holds it back. At rest, its voltage is about −70\u00a0mV.',
        vi: 'Ba đầu vào kích thích (+) giục neuron phát xung, một đầu vào ức chế (−) kìm lại. Lúc nghỉ, điện thế bên trong neuron khoảng −70\u00a0mV so với bên ngoài.',
      },
    },
    {
      id: 'single',
      seconds: 7.5,
      title: { en: 'One excitatory signal', vi: 'Một tín hiệu kích thích' },
      text: {
        en: 'One excitatory input fires. The voltage rises a little, does not reach the threshold for firing, and fades away.',
        vi: 'Một đầu vào kích thích gửi tín hiệu. Điện thế nhích lên một chút, chưa tới ngưỡng phát xung thì đã tắt dần.',
      },
    },
    {
      id: 'summation',
      seconds: 5,
      title: { en: 'Signals add up', vi: 'Tín hiệu cộng dồn' },
      text: {
        en: 'All three excitatory inputs fire at nearly the same time. Their small effects add up.',
        vi: 'Cả ba đầu vào kích thích gửi tín hiệu gần như cùng lúc. Các tác động nhỏ cộng dồn lại.',
      },
    },
    {
      id: 'spike',
      seconds: 7,
      title: { en: 'The neuron fires', vi: 'Neuron phát xung' },
      text: {
        en: 'At the start of the axon, the total passes about −55\u00a0mV. The neuron fires an impulse, an action potential.',
        vi: 'Ở đầu sợi trục, tổng điện thế vượt khoảng −55\u00a0mV. Neuron phát ra một xung (điện thế hoạt động) chạy dọc sợi trục.',
      },
    },
    {
      id: 'inhibition',
      seconds: 7,
      title: { en: 'An inhibitory signal', vi: 'Một tín hiệu ức chế' },
      text: {
        en: 'Now only the inhibitory input fires. It pushes the voltage down, further away from the threshold.',
        vi: 'Giờ chỉ có đầu vào ức chế gửi tín hiệu. Điện thế bị kéo xuống, càng xa ngưỡng hơn.',
      },
    },
    {
      id: 'balance',
      seconds: 8.5,
      title: { en: 'All four at once', vi: 'Cả bốn cùng lúc' },
      text: {
        en: 'The same three signals arrive, this time together with the inhibitory one. The total stays below the threshold, so the neuron does not fire.',
        vi: 'Vẫn ba tín hiệu kích thích đó, nhưng lần này có thêm tín hiệu ức chế. Tổng không tới ngưỡng nên neuron không phát xung.',
      },
    },
  ],
  labels: {
    excitatory: { en: 'Excitatory', vi: 'Kích thích' },
    inhibitory: { en: 'Inhibitory', vi: 'Ức chế' },
    trigger: { en: 'Added up here', vi: 'Cộng dồn ở đây' },
    fires: { en: 'Fires', vi: 'Phát xung' },
    silent: { en: 'Does not fire', vi: 'Không phát xung' },
    voltage: { en: 'Voltage at axon start', vi: 'Điện thế ở đầu sợi trục' },
    threshold: { en: 'Threshold', vi: 'Ngưỡng' },
    time: { en: 'Time', vi: 'Thời gian' },
  },
  simplified: [
    {
      en: 'Four inputs of similar strength keep the sum easy to follow. Real neurons have many more synapses, some stronger than others.',
      vi: 'Hình chỉ có bốn đầu vào mạnh gần như nhau để bạn dễ theo dõi phép cộng. Neuron thật có nhiều synapse hơn hẳn, cái mạnh cái yếu.',
    },
    {
      en: 'The size and length of the voltage changes, measured in millivolts (mV), were chosen so that three signals are just enough to reach the threshold.',
      vi: 'Độ lớn và độ dài của mỗi thay đổi điện thế, đo bằng mili vôn (mV), được chọn sao cho ba tín hiệu là vừa đủ tới ngưỡng.',
    },
    {
      en: 'Whether an input excites or inhibits also depends on the receptors of the receiving cell. Acetylcholine, for example, can do either.',
      vi: 'Một đầu vào kích thích hay ức chế còn tuỳ thụ thể ở tế bào nhận. Chẳng hạn, acetylcholine có thể gây ra cả hai tác động.',
    },
    {
      en: 'The inputs differ in colour and shape only to tell them apart. The glow stands for the change in voltage; real cells do not light up.',
      vi: 'Các đầu vào khác màu, khác dáng chỉ để dễ phân biệt. Ánh sáng tượng trưng cho thay đổi điện thế; neuron thật không phát sáng.',
    },
    {
      en: 'In the 3D view, the graph enlarges the small voltage changes below the threshold. Drawn to the same scale, they would look tiny next to the impulse.',
      vi: 'Trong hình 3D, đồ thị phóng to các thay đổi điện thế nhỏ dưới ngưỡng. Nếu vẽ đúng tỉ lệ, chúng sẽ bé tí so với xung.',
    },
  ],
  sources: [UTH_CENTRAL_SYNAPSES, UTH_CELL_TYPES, UTH_ACETYLCHOLINE, MEASURING_POTENTIALS],
});

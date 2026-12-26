/**
 * Experiment 1: push a neuron until it fires.
 */
import { MEASURING_POTENTIALS, UTH_CENTRAL_SYNAPSES } from '../lessons/sources.ts';
import { defineExperiment } from './schema.ts';
import { INTEGRATE_AND_FIRE, FIRING_PATTERNS, UTH_POTENTIALS } from './sources.ts';

export const stimulate = defineExperiment({
  id: 'stimulate',
  title: { en: 'Stimulate a neuron', vi: 'Kích thích neuron' },
  intro: {
    en: 'Push harder or hold the neuron back, and find the point where it fires, sending off a signal of its own.',
    vi: 'Đẩy mạnh thêm hoặc kìm lại, xem tới mức nào thì neuron phát xung, tức là gửi đi tín hiệu của mình.',
  },
  description: {
    en: 'A neuron with three excitatory inputs and one inhibitory input. As signals arrive, light gathers in the cell body, and once it reaches the threshold an impulse runs along the axon. A graph shows the voltage.',
    vi: 'Một neuron có ba đầu vào kích thích và một đầu vào ức chế. Khi tín hiệu tới, ánh sáng dồn lại trong thân tế bào, và khi chạm ngưỡng thì một xung chạy dọc sợi trục. Đồ thị cho thấy điện thế.',
  },
  params: [
    { id: 'strength', kind: 'range', label: { en: 'Stimulation', vi: 'Độ mạnh kích thích' }, min: 0, max: 100, step: 5, initial: 30, unit: { en: '%', vi: '%' } },
    {
      id: 'inputs', kind: 'choice', label: { en: 'Excitatory inputs', vi: 'Số đầu vào kích thích' }, initial: 2,
      options: [{ value: 1, label: { en: '1', vi: '1' } }, { value: 2, label: { en: '2', vi: '2' } }, { value: 3, label: { en: '3', vi: '3' } }],
    },
    { id: 'inhibition', kind: 'range', label: { en: 'Inhibition', vi: 'Ức chế' }, min: 0, max: 100, step: 5, initial: 0, unit: { en: '%', vi: '%' } },
  ],
  presets: [
    { id: 'below', label: { en: 'Just below', vi: 'Sát ngưỡng' }, settings: { strength: 35, inputs: 2, inhibition: 0 } },
    { id: 'slow', label: { en: 'Now and then', vi: 'Phát thưa' }, settings: { strength: 45, inputs: 2, inhibition: 0 } },
    { id: 'fast', label: { en: 'Rapid', vi: 'Phát dày' }, settings: { strength: 100, inputs: 3, inhibition: 0 } },
    { id: 'held', label: { en: 'Held back', vi: 'Bị kìm lại' }, settings: { strength: 80, inputs: 2, inhibition: 70 } },
  ],
  challenges: [
    {
      id: 'one-input',
      text: { en: 'Make the neuron fire with a single excitatory input.', vi: 'Làm neuron phát xung chỉ với một đầu vào kích thích.' },
      done: { en: 'It fired. One input can be enough here, but only if you push hard.', vi: 'Phát xung rồi. Ở đây một đầu vào cũng đủ, miễn là đẩy thật mạnh.' },
    },
    {
      id: 'silence',
      text: { en: 'Push hard enough to make it fire, then silence it using inhibition alone.', vi: 'Đẩy đủ mạnh để neuron phát xung, rồi chỉ dùng ức chế để làm neuron im lặng.' },
      done: { en: 'It went silent, although you push as hard as before. What counts is the total.', vi: 'Im lặng rồi, dù bạn vẫn đẩy mạnh như cũ. Quan trọng là tổng của tất cả.' },
    },
  ],
  outcomes: {
    waiting: {
      en: 'Signals are on their way along the inputs. Watch what they do to the voltage inside the neuron when they arrive.',
      vi: 'Tín hiệu đang chạy tới theo các đầu vào. Hãy xem điện thế bên trong neuron thay đổi ra sao khi chúng tới nơi.',
    },
    changed: {
      en: 'You have just changed the settings. Watch how the voltage inside the neuron responds.',
      vi: 'Bạn vừa đổi thông số. Hãy xem điện thế bên trong neuron thay đổi theo ra sao.',
    },
    quiet: { en: 'Nothing pushes the neuron, so its voltage stays at rest and it does not fire.', vi: 'Không có gì đẩy neuron, nên điện thế đứng ở mức nghỉ và neuron không phát xung.' },
    below: {
      en: 'The voltage rises, but stops about {percent}% of the way to the threshold. Until it gets there, there is no impulse, not even a small one.',
      vi: 'Điện thế có nhích lên nhưng chỉ đi được khoảng {percent}% quãng đường tới ngưỡng. Chưa tới ngưỡng thì không có xung điện nào, kể cả xung nhỏ.',
    },
    held: {
      en: 'On its own, this push would make the neuron fire. Inhibition pulls the total back below the threshold, so the neuron stays silent.',
      vi: 'Nếu chỉ có lực đẩy này, neuron đã phát xung. Nhưng ức chế kéo tổng xuống dưới ngưỡng, nên neuron im lặng.',
    },
    lowered: {
      en: 'Inhibition wins. The voltage drops below its resting level, even further from the threshold.',
      vi: 'Ức chế thắng. Điện thế tụt xuống dưới mức nghỉ, càng xa ngưỡng hơn.',
    },
    fires: {
      en: 'The total passes the threshold, and the neuron fires about {rate} impulses per second. Push harder and they come closer together, but each impulse stays the same size.',
      vi: 'Tổng đã vượt ngưỡng, neuron phát khoảng {rate} xung điện mỗi giây. Đẩy mạnh hơn thì các xung dày hơn, nhưng mỗi xung vẫn to như cũ.',
    },
    slowed: {
      en: 'The push still wins, with about {rate} impulses per second. Without inhibition there would be about {free}. The impulses are fewer, not smaller.',
      vi: 'Lực đẩy vẫn thắng, khoảng {rate} xung điện mỗi giây. Nếu không có ức chế thì được khoảng {free}. Xung thưa đi chứ không nhỏ đi.',
    },
  },
  labels: {
    voltage: { en: 'Voltage at axon start', vi: 'Điện thế ở đầu sợi trục' },
    threshold: { en: 'Threshold', vi: 'Ngưỡng' },
    rate: { en: 'impulses/s', vi: 'xung/giây' },
    excitatory: { en: 'Excitatory', vi: 'Kích thích' },
    inhibitory: { en: 'Inhibitory', vi: 'Ức chế' },
  },
  simplified: [
    {
      en: 'All the numbers are made up for illustration: the percentages, the impulses per second and the point where the neuron fires. The picture runs about 100 times slower than a real neuron.',
      vi: 'Mọi con số đều chỉ để minh hoạ: mức phần trăm, số xung mỗi giây và điểm neuron bắt đầu phát xung. Hình chạy chậm hơn neuron thật khoảng 100 lần.',
    },
    {
      en: 'The inputs act like one steady push that leaks away. A real neuron has many more inputs. They arrive irregularly, and their effect depends on where they touch the cell.',
      vi: 'Các đầu vào được tính như một lực đẩy đều, hao dần theo thời gian. Neuron thật có nhiều đầu vào hơn hẳn, tín hiệu tới không đều, và tác động còn tuỳ chỗ chúng chạm vào tế bào.',
    },
    {
      en: 'Many real neurons do not keep an even pace. Some slow down although the push stays the same, and some fire in bursts.',
      vi: 'Nhiều neuron thật không giữ nhịp đều. Có loại chậm dần dù lực đẩy không đổi, có loại phát xung thành từng chùm.',
    },
  ],
  lesson: 'excitation-inhibition',
  sources: [UTH_POTENTIALS, INTEGRATE_AND_FIRE, FIRING_PATTERNS, UTH_CENTRAL_SYNAPSES, MEASURING_POTENTIALS],
});

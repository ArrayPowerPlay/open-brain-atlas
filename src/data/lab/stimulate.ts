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
    en: 'Push harder, or hold it back, and find the point at which the neuron fires.',
    vi: 'Đẩy mạnh hơn hoặc kìm lại, và tìm xem tới đâu thì neuron phát xung.',
  },
  description: {
    en: 'A neuron with three excitatory inputs and one inhibitory input. Signals arrive, light gathers in the cell body, and once it reaches the threshold an impulse runs along the axon. A graph shows the voltage.',
    vi: 'Một neuron có ba đầu vào kích thích và một đầu vào ức chế. Tín hiệu tới, ánh sáng gom lại trong thân tế bào, và khi chạm ngưỡng thì một xung chạy dọc sợi trục. Đồ thị cho thấy điện thế.',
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
      text: { en: 'Make the neuron fire with a single excitatory input.', vi: 'Làm neuron phát xung mà chỉ dùng một đầu vào kích thích.' },
      done: { en: 'It fired. One input can be enough here, but only with a hard push.', vi: 'Phát xung rồi. Ở đây một đầu vào cũng đủ, miễn là đẩy thật mạnh.' },
    },
    {
      id: 'silence',
      text: { en: 'Push hard enough to make it fire, then silence it with inhibition alone.', vi: 'Đẩy đủ mạnh để neuron phát xung, rồi chỉ dùng ức chế để làm nó im lặng.' },
      done: { en: 'Silent, although the push has not changed. What counts is the total.', vi: 'Im lặng rồi, dù lực đẩy vẫn như cũ. Quan trọng là tổng của tất cả.' },
    },
  ],
  outcomes: {
    waiting: {
      en: 'Signals are on their way along the inputs. Watch what the voltage does when they arrive.',
      vi: 'Tín hiệu đang chạy tới theo các đầu vào. Hãy xem điện thế thay đổi ra sao khi chúng tới nơi.',
    },
    quiet: { en: 'Nothing pushes the neuron, so its voltage stays at rest and it does not fire.', vi: 'Không có gì đẩy neuron, nên điện thế nằm ở mức nghỉ và không có xung nào.' },
    below: {
      en: 'The voltage rises, but stops about {percent}% of the way to the threshold. Below it there is no impulse, not even a small one.',
      vi: 'Điện thế có nhích lên nhưng dừng ở khoảng {percent}% quãng đường tới ngưỡng. Chưa tới ngưỡng thì không có xung nào, kể cả xung nhỏ.',
    },
    held: {
      en: 'This push alone would make the neuron fire. Inhibition pulls the total back below the threshold, so it stays silent.',
      vi: 'Riêng lực đẩy này đủ làm neuron phát xung. Nhưng ức chế kéo tổng xuống dưới ngưỡng, nên nó im lặng.',
    },
    lowered: {
      en: 'Inhibition wins: the voltage drops below its resting level, further away from the threshold.',
      vi: 'Ức chế thắng: điện thế tụt xuống dưới mức nghỉ, càng xa ngưỡng hơn.',
    },
    fires: {
      en: 'The total passes the threshold, about {rate} impulses per second. A harder push brings them closer together. Each impulse stays the same size.',
      vi: 'Tổng đã vượt ngưỡng, khoảng {rate} xung mỗi giây. Đẩy mạnh hơn thì các xung dày hơn, còn mỗi xung vẫn to như cũ.',
    },
    slowed: {
      en: 'The push still wins, about {rate} impulses per second. Without inhibition it would be about {free}. The impulses are fewer, not smaller.',
      vi: 'Lực đẩy vẫn thắng, khoảng {rate} xung mỗi giây. Nếu không có ức chế thì khoảng {free}. Xung thưa đi chứ không nhỏ đi.',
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
      en: 'All numbers are chosen for illustration: the percentages, the impulses per second and the point at which the neuron fires. The picture runs about 100 times slower than a real neuron.',
      vi: 'Mọi con số đều để minh hoạ: các mức phần trăm, số xung mỗi giây và điểm neuron bắt đầu phát xung. Hình chạy chậm hơn neuron thật khoảng 100 lần.',
    },
    {
      en: 'The inputs act as one steady push that leaks away. Real inputs are many more, arrive irregularly, and their effect depends on where they touch the cell.',
      vi: 'Các đầu vào được tính như một lực đẩy đều đặn, có rò rỉ dần. Đầu vào thật nhiều hơn hẳn, tới không đều, và tác động còn tuỳ chỗ chúng chạm vào tế bào.',
    },
    {
      en: 'Many real neurons do not keep an even pace: some slow down under a steady push, some fire in bursts.',
      vi: 'Nhiều neuron thật không giữ nhịp đều: có loại chậm dần dù lực đẩy không đổi, có loại phát thành từng chùm.',
    },
  ],
  lesson: 'excitation-inhibition',
  sources: [UTH_POTENTIALS, INTEGRATE_AND_FIRE, FIRING_PATTERNS, UTH_CENTRAL_SYNAPSES, MEASURING_POTENTIALS],
});

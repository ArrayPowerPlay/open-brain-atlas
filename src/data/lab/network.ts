/**
 * Experiment 4: connect six neurons and see how far a signal gets.
 */
import { UTH_INTRO } from '../lessons/sources.ts';
import { packLinks } from './links.ts';
import { defineExperiment } from './schema.ts';
import { SYNFIRE_CHAINS } from './sources.ts';

/** Neurons in the network. The signal starts at the first, and the last one is the goal. */
export const NETWORK_CELLS = 6;
/** Most connections at once. */
export const MOST_LINKS = 10;

export const network = defineExperiment({
  id: 'network',
  title: { en: 'Wire a network', vi: 'Tự nối mạng neuron' },
  intro: {
    en: 'Tap one neuron, then another, to connect them. How far does the signal get?',
    vi: 'Chạm một neuron rồi chạm neuron khác để nối. Xem tín hiệu lan được tới đâu.',
  },
  description: {
    en: 'Six neurons, numbered from left to right. Neuron 1 is stimulated again and again. Its signal runs along the connections that you make, and neuron 6 is the goal. Excitatory neurons are pointed and carry a plus, inhibitory ones are round and carry a minus.',
    vi: 'Sáu neuron, đánh số từ trái sang phải. Neuron 1 được kích thích lặp đi lặp lại. Tín hiệu chạy theo các kết nối bạn tạo ra, và neuron 6 là đích. Neuron kích thích có thân nhọn và dấu cộng, neuron ức chế có thân tròn và dấu trừ.',
  },
  params: [
    { id: 'wires', kind: 'links', cells: NETWORK_CELLS, most: MOST_LINKS, label: { en: 'Connections', vi: 'Kết nối' }, initial: packLinks(NETWORK_CELLS, '1-2', '1-3', '2-4') },
    { id: 'brakes', kind: 'pieces', count: NETWORK_CELLS, label: { en: 'Inhibitory neurons (−)', vi: 'Neuron ức chế (−)' }, initial: 0, piece: { en: 'Neuron {n} inhibits', vi: 'Neuron {n} ức chế' } },
    {
      id: 'need', kind: 'choice', label: { en: 'To fire, a neuron needs', vi: 'Để phát xung cần' }, initial: 1,
      options: [{ value: 1, label: { en: '1 signal', vi: '1 tín hiệu' } }, { value: 2, label: { en: '2 signals', vi: '2 tín hiệu' } }],
    },
  ],
  presets: [
    { id: 'chain', label: { en: 'Chain', vi: 'Nối tiếp' }, settings: { wires: packLinks(NETWORK_CELLS, '1-2', '2-4', '4-6'), brakes: 0, need: 1 } },
    { id: 'loop', label: { en: 'Loop', vi: 'Vòng lặp' }, settings: { wires: packLinks(NETWORK_CELLS, '1-2', '2-4', '4-5', '5-3', '3-2'), brakes: 0, need: 1 } },
    { id: 'blocked', label: { en: 'Blocked', vi: 'Bị chặn' }, settings: { wires: packLinks(NETWORK_CELLS, '1-2', '2-4', '4-6', '1-3', '3-4'), brakes: 0b000100, need: 1 } },
    {
      id: 'together', label: { en: 'Side by side', vi: 'Đi thành cặp' },
      settings: { wires: packLinks(NETWORK_CELLS, '1-2', '1-3', '2-4', '2-5', '3-4', '3-5', '4-6', '5-6'), brakes: 0, need: 2 },
    },
    { id: 'empty', label: { en: 'Start from nothing', vi: 'Nối từ đầu' }, settings: { wires: 0, brakes: 0, need: 1 } },
  ],
  challenges: [
    {
      id: 'reach',
      text: { en: 'Add connections until the signal from neuron 1 gets to neuron 6.', vi: 'Nối thêm để tín hiệu từ neuron 1 tới được neuron 6.' },
      done: { en: 'It got there. Neurons in a row can hand a signal on over a long way.', vi: 'Tới nơi rồi. Các neuron nối tiếp nhau có thể đưa tín hiệu đi xa.' },
    },
    {
      id: 'loop',
      text: { en: 'Connect the neurons so that the signal keeps going round by itself.', vi: 'Nối sao cho tín hiệu tự chạy vòng, không cần kích thích thêm.' },
      done: { en: 'It keeps going. In a loop, the neurons excite each other again and again.', vi: 'Chạy mãi rồi. Trong một vòng, các neuron cứ kích thích lẫn nhau.' },
    },
    {
      id: 'calm',
      text: { en: 'Now silence the loop with an inhibitory neuron, without removing a connection.', vi: 'Giờ dùng neuron ức chế để dập tắt vòng, không gỡ kết nối nào.' },
      done: { en: 'Silent. One inhibitory neuron in the right place can stop the whole loop.', vi: 'Tắt rồi. Một neuron ức chế đặt đúng chỗ có thể làm cả vòng im lặng.' },
    },
    {
      id: 'pair',
      text: { en: 'Choose “2 signals” and still reach neuron 6, without connecting 1 straight to 6.', vi: 'Chọn “2 tín hiệu” mà vẫn tới được neuron 6, không nối thẳng 1 với 6.' },
      done: { en: 'It works when two neurons fire together, because their signals add up.', vi: 'Được rồi. Hai neuron phát xung cùng lúc thì tín hiệu của chúng cộng lại.' },
    },
  ],
  outcomes: {
    waiting: { en: 'Neuron 1 has just been stimulated. Follow the light and see where it goes.', vi: 'Neuron 1 vừa được kích thích. Hãy nhìn theo đốm sáng xem tín hiệu đi đâu.' },
    changed: { en: 'You have just changed the network. The next signal will show what difference it makes.', vi: 'Bạn vừa thay đổi mạng. Hãy chờ tín hiệu tiếp theo xem có gì khác.' },
    alone: {
      en: 'Neuron 1 fires, but it is not connected to any other neuron, so its signal goes nowhere. Tap neuron 1, then another one.',
      vi: 'Neuron 1 phát xung, nhưng chưa nối với neuron nào nên tín hiệu không đi đâu được. Hãy chạm neuron 1 rồi chạm một neuron khác.',
    },
    inhibits: {
      en: 'Neuron 1 is inhibitory now. It fires, but it can only hold other neurons back, so nothing gets going.',
      vi: 'Giờ neuron 1 là neuron ức chế. Neuron này vẫn phát xung, nhưng chỉ kìm các neuron khác lại nên cả mạng im lặng.',
    },
    stopped: {
      en: 'The signal ended at neuron {cell}. From there, no connection carries it on to a neuron that could fire next.',
      vi: 'Tín hiệu dừng ở neuron {cell}. Từ đó không còn kết nối nào đưa tín hiệu tới một neuron có thể phát xung tiếp.',
    },
    weak: {
      en: 'Neuron {cell} got a signal but did not fire. Here it takes two signals that arrive at almost the same time.',
      vi: 'Neuron {cell} có nhận tín hiệu nhưng không phát xung. Ở đây cần hai tín hiệu tới gần như cùng lúc.',
    },
    blocked: {
      en: 'Neuron {cell} was excited, but an inhibitory neuron held it back. Together, the signals were not enough to make it fire.',
      vi: 'Neuron {cell} được kích thích, nhưng một neuron ức chế đã kìm lại. Cộng hết lại thì không đủ để phát xung.',
    },
    arrived: {
      en: 'The signal reached neuron 6. Connections on its way: {steps}. At each step, neurons that fired gave the next one enough of a push to fire too.',
      vi: 'Tín hiệu đã tới neuron 6, đi qua {steps} kết nối. Ở mỗi chặng, các neuron phát xung đã kích thích đủ mạnh để neuron kế tiếp cũng phát xung.',
    },
    loop: {
      en: 'The signal has come back to a neuron where it was before, and sets off again. The loop keeps itself going, although neuron 1 gets no new push.',
      vi: 'Tín hiệu quay lại neuron đã đi qua rồi chạy tiếp vòng nữa. Vòng này tự duy trì, dù neuron 1 không được kích thích thêm.',
    },
    calmed: {
      en: 'The loop has gone silent. Because of the inhibitory neuron, the next neuron did not get enough excitation to fire, so there was nothing left to pass on.',
      vi: 'Vòng đã im lặng. Vì có neuron ức chế, neuron kế tiếp không được kích thích đủ để phát xung, nên không còn gì để truyền tiếp.',
    },
  },
  labels: {},
  simplified: [
    {
      en: 'Here one or two signals make a neuron fire, and one inhibitory signal outweighs two others. These numbers are made up. In a real neuron, a single signal is usually not enough.',
      vi: 'Ở đây chỉ cần một hay hai tín hiệu là neuron phát xung, và một tín hiệu ức chế thắng hai tín hiệu kích thích. Đó là số minh hoạ. Với neuron thật, một tín hiệu đơn lẻ thường không đủ.',
    },
    {
      en: 'There are only six neurons. A real one can receive signals from up to 10,000 others.',
      vi: 'Mạng này chỉ có sáu neuron. Một neuron thật có thể nhận tín hiệu từ tới 10.000 neuron khác.',
    },
    {
      en: 'All connections are equally strong and take equally long, whatever their length. Each has its own strand, while a real axon splits into branches. Everything runs far slower than in life.',
      vi: 'Mọi kết nối đều mạnh như nhau và mất thời gian như nhau, dù dài hay ngắn. Mỗi kết nối là một sợi riêng, còn sợi trục thật chia thành nhiều nhánh. Mọi thứ chạy chậm hơn thật rất nhiều.',
    },
    {
      en: 'Neuron 1 always fires twice in a row, so that it can also get a network going in which neurons need two signals. A loop runs on evenly here because nothing in this model ever tires.',
      vi: 'Neuron 1 luôn phát hai xung liền nhau, để khởi động được cả mạng cần hai tín hiệu. Vòng lặp ở đây chạy đều mãi vì trong mô hình này không có gì biết mệt.',
    },
    {
      en: 'The pointed and round shapes only help you tell the two kinds apart. Real neurons do not change their kind at the press of a button.',
      vi: 'Thân nhọn và thân tròn chỉ để dễ phân biệt hai loại. Neuron thật không đổi loại khi bấm nút.',
    },
  ],
  lesson: 'network-firing',
  moreLessons: ['excitation-inhibition'],
  sources: [UTH_INTRO, SYNFIRE_CHAINS],
});

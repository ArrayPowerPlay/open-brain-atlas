/**
 * Scene 9: a small network of excitatory and inhibitory neurons that wakes up, finds a rhythm and loses it again.
 */
import { defineScene } from '../schema.ts';
import { CORTICAL_INTERNEURONS, GAMMA_OSCILLATIONS, UTH_CELL_TYPES } from '../sources.ts';

export const networkFiring = defineScene({
  id: 'network-firing',
  title: { en: 'Neurons firing together', vi: 'Mạng neuron cùng phát xung' },
  description: {
    en: 'Twenty connected neurons, sixteen excitatory and four inhibitory, next to a chart of when they fire. Activity spreads from one neuron, inhibition calms it, a shared rhythm appears and then falls apart.',
    vi: 'Hai mươi neuron nối với nhau, gồm mười sáu neuron kích thích và bốn neuron ức chế, bên cạnh là biểu đồ các xung. Hoạt động lan ra từ một neuron, lắng xuống nhờ ức chế, thành một nhịp chung rồi lại tan.',
  },
  phases: [
    {
      id: 'quiet',
      seconds: 8,
      title: { en: 'A small network', vi: 'Một mạng nhỏ' },
      text: {
        en: 'Sixteen neurons excite their neighbours (+), four inhibit them (−): a minority, as in the brain’s cortex. For now, each fires on its own.',
        vi: 'Mười sáu neuron kích thích hàng xóm (+), bốn neuron ức chế (−). Trong vỏ não, neuron ức chế cũng là thiểu số. Lúc này mỗi neuron phát xung riêng lẻ.',
      },
    },
    {
      id: 'spread',
      seconds: 7.5,
      title: { en: 'Activity spreads', vi: 'Hoạt động lan ra' },
      text: {
        en: 'One neuron fires and excites its neighbours. Some fire too and excite the next ones, so activity travels through the network.',
        vi: 'Một neuron phát xung và kích thích các neuron bên cạnh. Vài neuron trong đó cũng phát xung rồi kích thích tiếp, cứ thế hoạt động lan khắp mạng.',
      },
    },
    {
      id: 'brake',
      seconds: 8,
      title: { en: 'Inhibition steps in', vi: 'Ức chế vào cuộc' },
      text: {
        en: 'The inhibitory neurons get excited too. When they fire, they hold the others back. Once that wears off, the others can fire again.',
        vi: 'Các neuron ức chế cũng được kích thích. Khi phát xung, chúng kìm các neuron khác lại. Hết tác dụng ấy, các neuron kia lại phát xung được.',
      },
    },
    {
      id: 'rhythm',
      seconds: 9,
      title: { en: 'A shared rhythm', vi: 'Một nhịp chung' },
      text: {
        en: 'Excitation, inhibition, a pause, and again. Set free at about the same time, the neurons begin to fire together, and their spikes line up in columns.',
        vi: 'Kích thích, ức chế, tạm nghỉ, rồi lặp lại. Được “thả” gần như cùng lúc, các neuron bắt đầu phát xung cùng nhau, nên các xung xếp thành cột.',
      },
    },
    {
      id: 'fading',
      seconds: 8.5,
      title: { en: 'The rhythm dissolves', vi: 'Nhịp tan dần' },
      text: {
        en: 'The spikes drift apart again. In the brain, fast rhythms like this, called gamma, also come in short bursts. What they do is still debated.',
        vi: 'Các xung lại lệch nhau dần. Trong não, loại nhịp nhanh này, gọi là gamma, cũng chỉ xuất hiện từng đợt ngắn. Nhịp này để làm gì thì vẫn còn tranh luận.',
      },
    },
  ],
  labels: {
    excitatory: { en: 'Excitatory (+)', vi: 'Kích thích (+)' },
    inhibitory: { en: 'Inhibitory (−)', vi: 'Ức chế (−)' },
    spikes: { en: 'Spikes, one row per neuron', vi: 'Xung, mỗi hàng một neuron' },
    activity: { en: 'Whole network', vi: 'Tổng cả mạng' },
    time: { en: 'Time', vi: 'Thời gian' },
  },
  simplified: [
    {
      en: 'Excitatory neurons are drawn pointed and inhibitory ones round, only so you can tell them apart; real neurons come in many shapes. Each connection has its own strand here, while a real axon splits into branches.',
      vi: 'Neuron kích thích vẽ nhọn, neuron ức chế vẽ tròn chỉ để dễ phân biệt; neuron thật có rất nhiều hình dạng. Ở đây mỗi kết nối là một sợi riêng, còn sợi trục thật chia thành nhiều nhánh.',
    },
    {
      en: 'Real networks have thousands of neurons and far more connections. Twenty are enough to show the idea.',
      vi: 'Mạng thật có hàng nghìn neuron và nhiều kết nối hơn hẳn. Hai mươi neuron là đủ để bạn thấy nguyên lý.',
    },
    {
      en: 'Between two excitatory neurons, the signal runs only one way here: away from the neuron that starts the wave. Excitatory and inhibitory neighbours are connected both ways; inhibitory neurons are not connected with each other.',
      vi: 'Giữa hai neuron kích thích, tín hiệu ở đây chỉ chạy một chiều, đi ra xa neuron khởi đầu làn sóng. Neuron kích thích và ức chế cạnh nhau thì nối hai chiều, còn các neuron ức chế không nối với nhau.',
    },
    {
      en: 'The spike times were arranged by hand to make each step clear. They are not a recording or a simulation.',
      vi: 'Thời điểm các xung được sắp đặt để bạn thấy rõ từng bước. Đây không phải số liệu đo hay kết quả mô phỏng.',
    },
    {
      en: 'Gamma rhythms repeat about 30 to 90 times per second, so this is very slow motion. In reality a single neuron often skips beats and fires irregularly.',
      vi: 'Nhịp gamma lặp lại khoảng 30 tới 90 lần mỗi giây, nên cảnh này quay rất chậm. Thực tế, từng neuron hay bỏ nhịp và phát xung không đều.',
    },
  ],
  sources: [GAMMA_OSCILLATIONS, CORTICAL_INTERNEURONS, UTH_CELL_TYPES],
});

/**
 * Scene 9: a small network of excitatory and inhibitory neurons that wakes up, finds a rhythm and loses it again.
 */
import { defineScene } from '../schema.ts';
import { CORTICAL_INTERNEURONS, GAMMA_OSCILLATIONS, UTH_CELL_TYPES } from '../sources.ts';

export const networkFiring = defineScene({
  id: 'network-firing',
  title: { en: 'Neurons firing together', vi: 'Mạng neuron cùng phát xung' },
  description: {
    en: 'Twenty connected neurons, sixteen excitatory and four inhibitory, next to a chart of their spikes. Activity spreads from one neuron, inhibition calms it, a shared rhythm appears and then falls apart.',
    vi: 'Hai mươi neuron nối với nhau, gồm mười sáu neuron kích thích và bốn neuron ức chế, bên cạnh là biểu đồ các xung. Hoạt động lan ra từ một neuron, được ức chế làm dịu, thành nhịp chung rồi lại tan.',
  },
  phases: [
    {
      id: 'quiet',
      seconds: 8,
      title: { en: 'A small network', vi: 'Một mạng nhỏ' },
      text: {
        en: 'Sixteen neurons excite their neighbours (+), four inhibit them (−), a minority as in the brain’s cortex. For now, each fires on its own.',
        vi: 'Mười sáu neuron kích thích hàng xóm (+), bốn neuron ức chế (−), thiểu số như trong vỏ não. Lúc này mỗi neuron tự phát xung riêng lẻ.',
      },
    },
    {
      id: 'spread',
      seconds: 7.5,
      title: { en: 'Activity spreads', vi: 'Hoạt động lan ra' },
      text: {
        en: 'One neuron fires and excites its neighbours. Some of them fire too and excite the next, so activity travels through the network.',
        vi: 'Một neuron phát xung và kích thích các neuron bên cạnh. Một số trong đó cũng phát xung rồi kích thích tiếp, nên hoạt động lan khắp mạng.',
      },
    },
    {
      id: 'brake',
      seconds: 8,
      title: { en: 'Inhibition steps in', vi: 'Ức chế vào cuộc' },
      text: {
        en: 'The inhibitory neurons get excited too. When they fire, the others are held back. Once that wears off, the others can fire again.',
        vi: 'Các neuron ức chế cũng được kích thích. Khi phát xung, chúng kìm các neuron khác lại. Khi tác dụng ấy hết, các neuron kia lại phát xung được.',
      },
    },
    {
      id: 'rhythm',
      seconds: 9,
      title: { en: 'A shared rhythm', vi: 'Một nhịp chung' },
      text: {
        en: 'Excitation, inhibition, a pause, and again. Released at about the same time, the neurons begin to fire together: their spikes line up in columns.',
        vi: 'Kích thích, ức chế, tạm nghỉ, rồi lặp lại. Được “thả” gần như cùng lúc, các neuron bắt đầu phát xung cùng nhau: các xung xếp thành cột.',
      },
    },
    {
      id: 'fading',
      seconds: 8.5,
      title: { en: 'The rhythm dissolves', vi: 'Nhịp tan dần' },
      text: {
        en: 'The spikes drift apart again. In the brain, such fast rhythms, called gamma, also come in short bursts. What they do is still debated.',
        vi: 'Các xung lại lệch nhau dần. Trong não, loại nhịp nhanh này, gọi là gamma, cũng chỉ xuất hiện từng đợt ngắn. Vai trò của nó vẫn còn tranh luận.',
      },
    },
  ],
  labels: {
    excitatory: { en: 'Excitatory (+)', vi: 'Kích thích (+)' },
    inhibitory: { en: 'Inhibitory (−)', vi: 'Ức chế (−)' },
    spikes: { en: 'Spikes, one row per neuron', vi: 'Xung, mỗi hàng một neuron' },
    activity: { en: 'Whole network', vi: 'Cả mạng cộng lại' },
    time: { en: 'Time', vi: 'Thời gian' },
  },
  simplified: [
    {
      en: 'Excitatory neurons are drawn pointed and inhibitory ones round, only to tell them apart; real neurons come in many shapes. Every connection has a strand of its own here, while a real axon splits into branches.',
      vi: 'Neuron kích thích vẽ nhọn, neuron ức chế vẽ tròn chỉ để dễ phân biệt; neuron thật có rất nhiều hình dạng. Ở đây mỗi kết nối là một sợi riêng, còn sợi trục thật chia thành nhiều nhánh.',
    },
    {
      en: 'Real networks have thousands of neurons and far more connections. Twenty are enough to see the principle.',
      vi: 'Mạng thật có hàng nghìn neuron và nhiều kết nối hơn hẳn. Hai mươi neuron là đủ để thấy nguyên lý.',
    },
    {
      en: 'Between two excitatory neurons the signal runs one way here, away from the neuron that starts the wave. Excitatory and inhibitory neighbours are connected both ways, inhibitory neurons not with each other.',
      vi: 'Giữa hai neuron kích thích, tín hiệu ở đây chỉ chạy một chiều, hướng ra xa neuron khởi đầu làn sóng. Neuron kích thích và ức chế cạnh nhau thì nối hai chiều, còn các neuron ức chế không nối với nhau.',
    },
    {
      en: 'The spike times were arranged by hand to show each step. They are not a recording or a simulation.',
      vi: 'Thời điểm các xung được sắp đặt để cho thấy từng bước. Đây không phải số liệu đo hay kết quả mô phỏng.',
    },
    {
      en: 'Gamma rhythms repeat about 30 to 90 times per second, so this is very slow motion. In reality a single neuron often skips beats and fires irregularly.',
      vi: 'Nhịp gamma lặp lại khoảng 30 tới 90 lần mỗi giây, nên cảnh này quay rất chậm. Thực tế, từng neuron thường bỏ nhịp và phát xung không đều.',
    },
  ],
  sources: [GAMMA_OSCILLATIONS, CORTICAL_INTERNEURONS, UTH_CELL_TYPES],
});

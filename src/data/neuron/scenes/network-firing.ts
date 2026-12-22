/**
 * Scene 9: a small network of excitatory and inhibitory neurons that wakes up, finds a rhythm and loses it again.
 */
import { defineScene } from '../schema.ts';
import { CORTICAL_INTERNEURONS, GAMMA_OSCILLATIONS } from '../sources.ts';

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
      seconds: 6,
      title: { en: 'A small network', vi: 'Một mạng nhỏ' },
      text: {
        en: 'Sixteen neurons here excite their neighbors (+) and four inhibit them (−). In the cortex, too, inhibitory neurons are the minority. For now, each one fires on its own now and then.',
        vi: 'Ở đây có mười sáu neuron kích thích hàng xóm (+) và bốn neuron ức chế (−). Trong vỏ não, neuron ức chế cũng là thiểu số. Lúc này mỗi neuron thỉnh thoảng tự phát xung.',
      },
    },
    {
      id: 'spread',
      seconds: 7,
      title: { en: 'Activity spreads', vi: 'Hoạt động lan ra' },
      text: {
        en: 'One neuron fires and excites its neighbors. Some of them fire as well and excite the next ones, so activity travels through the network.',
        vi: 'Một neuron phát xung và kích thích các neuron bên cạnh. Một số neuron đó cũng phát xung rồi kích thích tiếp, nên hoạt động lan đi khắp mạng.',
      },
    },
    {
      id: 'brake',
      seconds: 6.5,
      title: { en: 'Inhibition steps in', vi: 'Ức chế vào cuộc' },
      text: {
        en: 'The inhibitory neurons get excited too. When they fire, they hold the others back and the network falls quiet. Once that wears off, the others can fire again.',
        vi: 'Các neuron ức chế cũng được kích thích. Khi phát xung, chúng kìm các neuron khác lại và mạng lặng đi. Khi tác dụng ấy hết, các neuron kia lại phát xung được.',
      },
    },
    {
      id: 'rhythm',
      seconds: 9,
      title: { en: 'A shared rhythm', vi: 'Một nhịp chung' },
      text: {
        en: 'Excitation, then inhibition, then a pause, and again. Because everyone is released at about the same time, the neurons begin to fire together. In the chart, their spikes line up in columns.',
        vi: 'Kích thích, rồi ức chế, rồi tạm nghỉ, cứ thế lặp lại. Vì được “thả” gần như cùng lúc, các neuron bắt đầu phát xung cùng nhau. Trên biểu đồ, các xung xếp thành cột.',
      },
    },
    {
      id: 'fading',
      seconds: 8,
      title: { en: 'The rhythm dissolves', vi: 'Nhịp tan dần' },
      text: {
        en: 'The spikes drift apart and the rhythm is gone. In the brain, fast rhythms of this kind, called gamma, also come in short bursts. What they are good for is still debated.',
        vi: 'Các xung lệch nhau dần rồi nhịp biến mất. Trong não, loại nhịp nhanh này, gọi là gamma, cũng chỉ xuất hiện từng đợt ngắn. Nó có vai trò gì thì vẫn còn tranh luận.',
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
      en: 'Real networks have thousands of neurons and far more connections. Twenty are enough to see the principle.',
      vi: 'Mạng thật có hàng nghìn neuron và nhiều kết nối hơn hẳn. Hai mươi neuron là đủ để thấy nguyên lý.',
    },
    {
      en: 'Between two excitatory neurons the signal runs one way here, away from the neuron that starts the wave. Excitatory and inhibitory neighbors are connected both ways, inhibitory neurons not with each other.',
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
  sources: [GAMMA_OSCILLATIONS, CORTICAL_INTERNEURONS],
});

/**
 * Scene 1.5: glia — oligodendrocytes, astrocytes and microglia — working around a neuron.
 * Every scientific claim comes from brainfacts-neurons-glia, UTH_CELL_TYPES, and allen-lyons-glia.
 */
import { defineScene } from '../schema.ts';
import { GLIA_COUNTS, UTH_CELL_TYPES } from '../sources.ts';

export const glia = defineScene({
  id: 'glia',
  title: { en: "Glia, the brain's other cells", vi: 'Tế bào thần kinh đệm' },
  description: {
    en: 'Around a dimmed neuron, three types of glia light up in turn. An oligodendrocyte wraps myelin around three axons, an astrocyte links a blood vessel to the neuron and surrounds a synapse, and a microglial cell clears away debris, until all of them work together as a signal travels along the neuron.',
    vi: 'Quanh một neuron mờ đi, ba loại tế bào thần kinh đệm lần lượt sáng lên. Tế bào ít nhánh quấn myelin quanh ba sợi trục, tế bào hình sao nối mạch máu với neuron và ôm quanh một synapse, vi bào đệm dọn mảnh vụn, rồi cả nhóm cùng làm việc khi tín hiệu chạy dọc neuron.',
  },
  phases: [
    {
      id: 'overview',
      seconds: 6.5,
      title: { en: 'Not just glue', vi: 'Không chỉ là keo dán' },
      text: {
        en: 'Glia are far more than glue. Overall, the brain has roughly as many glia as neurons.',
        vi: 'Tế bào thần kinh đệm không chỉ là lớp keo giữ các neuron lại. Tính cả bộ não, số tế bào này xấp xỉ số neuron.',
      },
    },
    {
      id: 'oligodendrocyte',
      seconds: 7.5,
      title: { en: 'Oligodendrocytes wrap axons', vi: 'Tế bào ít nhánh quấn myelin' },
      text: {
        en: 'One oligodendrocyte can wrap insulation, called myelin, around several axons. That helps the signals in these long fibres travel faster.',
        vi: 'Một tế bào ít nhánh có thể quấn myelin, lớp cách điện, quanh nhiều sợi trục. Nhờ vậy, tín hiệu trong những sợi dài này chạy nhanh hơn.',
      },
    },
    {
      id: 'astrocyte',
      seconds: 8,
      title: { en: 'Astrocytes feed and balance', vi: 'Tế bào hình sao nuôi và giữ cân bằng' },
      text: {
        en: 'Astrocytes reach from blood vessels to neurons. They can supply nutrients and help clear away excess potassium (K⁺).',
        vi: 'Tế bào hình sao vươn từ mạch máu tới neuron. Chúng có thể đưa chất dinh dưỡng sang và giúp dọn bớt kali (K⁺) dư.',
      },
    },
    {
      id: 'synapse-wrap',
      seconds: 7,
      title: { en: 'Wrapping a synapse', vi: 'Ôm quanh synapse' },
      text: {
        en: 'Fine branches of an astrocyte can wrap around a synapse, where two neurons meet, and take up leftover messenger chemicals.',
        vi: 'Các nhánh mảnh của tế bào hình sao có thể ôm quanh synapse, chỗ hai neuron gặp nhau, và thu lại hoá chất truyền tin còn sót.',
      },
    },
    {
      id: 'microglia',
      seconds: 7.5,
      title: { en: 'Microglia clear debris', vi: 'Vi bào đệm dọn dẹp' },
      text: {
        en: 'Microglia are immune cells that live in the brain. When something is damaged, they move in and swallow the debris.',
        vi: 'Vi bào đệm là tế bào miễn dịch sống ngay trong não. Khi mô bị tổn thương, chúng tìm tới và nuốt các mảnh vụn.',
      },
    },
    {
      id: 'together',
      seconds: 8,
      title: { en: 'Working together', vi: 'Cùng nhau hoạt động' },
      text: {
        en: 'While a signal travels along the axon, all three types of glia keep working around it.',
        vi: 'Trong lúc tín hiệu chạy dọc sợi trục, cả ba loại tế bào thần kinh đệm vẫn làm việc quanh đó.',
      },
    },
  ],
  labels: {
    neuron: { en: 'Neuron', vi: 'Một neuron' },
    oligodendrocyte: { en: 'Oligodendrocyte', vi: 'Tế bào ít nhánh' },
    myelin: { en: 'Myelin sheath', vi: 'Bao myelin' },
    astrocyte: { en: 'Astrocyte', vi: 'Tế bào hình sao' },
    vessel: { en: 'Blood vessel', vi: 'Mạch máu' },
    nutrients: { en: 'Nutrients', vi: 'Chất dinh dưỡng' },
    potassium: { en: 'Excess K⁺', vi: 'Ion K⁺ dư' },
    synapse: { en: 'Synapse', vi: 'Chỗ nối synapse' },
    microglia: { en: 'Microglia', vi: 'Vi bào đệm' },
    debris: { en: 'Cell debris', vi: 'Mảnh vụn tế bào' },
  },
  simplified: [
    {
      en: 'Only the three main types are shown here. A fourth, the ependymal cells, lines the fluid-filled spaces of the brain and helps make and move the fluid in them.',
      vi: 'Hình chỉ vẽ ba loại tế bào thần kinh đệm chính. Loại thứ tư là tế bào ống nội tuỷ, lót các khoang chứa dịch trong não, giúp tạo dịch não tuỷ và đẩy dịch lưu thông.',
    },
    {
      en: 'The ratio of glia to neurons differs a lot from one brain region to another.',
      vi: 'Tỉ lệ giữa tế bào thần kinh đệm và neuron khác nhau nhiều tuỳ vùng não.',
    },
    {
      en: 'Real cells are packed far more tightly, and real astrocytes and microglia have many more and much finer branches. One astrocyte can touch thousands of synapses.',
      vi: 'Trong não thật, tế bào nằm chen chúc hơn nhiều, còn tế bào hình sao và vi bào đệm có vô số nhánh nhỏ hơn hẳn. Một tế bào hình sao có thể chạm tới hàng nghìn synapse.',
    },
    {
      en: 'Nutrients are shown as glowing beads moving from the vessel to the neuron. Real astrocytes also process them: for instance, they can store sugar as glycogen, turn it into lactate and pass that on to neurons.',
      vi: 'Chất dinh dưỡng được vẽ thành những đốm sáng đi từ mạch máu sang neuron. Thật ra tế bào hình sao còn chế biến chúng, chẳng hạn tích trữ dưới dạng glycogen, biến thành lactate rồi chuyển cho neuron.',
    },
    {
      en: 'The microglial cell moves and swallows debris much faster here than in reality, and its branches are simplified. Microglia also have a different origin from neurons and other glia.',
      vi: 'Vi bào đệm ở đây di chuyển và nuốt mảnh vụn nhanh hơn thật rất nhiều, hình dáng cũng được vẽ đơn giản. Trong phôi thai, chúng có nguồn gốc khác với neuron và các tế bào thần kinh đệm khác.',
    },
  ],
  sources: ['brainfacts-neurons-glia', GLIA_COUNTS, UTH_CELL_TYPES, 'allen-lyons-glia'],
});

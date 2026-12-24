/**
 * Scene 1.5: glia — oligodendrocytes, astrocytes and microglia — working around a neuron.
 * Every scientific claim comes from brainfacts-neurons-glia, UTH_CELL_TYPES, and allen-lyons-glia.
 */
import { defineScene } from '../schema.ts';
import { UTH_CELL_TYPES } from '../sources.ts';

export const glia = defineScene({
  id: 'glia',
  title: { en: "Glia, the brain's other cells", vi: 'Tế bào thần kinh đệm' },
  description: {
    en: 'Around a dimmed neuron, three types of glial cells shine in turn: an oligodendrocyte wraps myelin around three axons, an astrocyte links a blood vessel to the neuron and hugs a synapse, and a microglial cell clears away cell debris. At the end all of them work together as a signal travels along the neuron.',
    vi: 'Quanh một neuron mờ đi, ba loại tế bào đệm lần lượt sáng lên: tế bào ít nhánh quấn myelin quanh ba sợi trục, tế bào hình sao nối mạch máu với neuron và ôm quanh một synapse, vi bào đệm dọn mảnh vụn tế bào. Cuối cảnh, cả nhóm cùng hoạt động khi tín hiệu chạy dọc neuron.',
  },
  phases: [
    {
      id: 'overview',
      seconds: 6.5,
      title: { en: 'Not just glue', vi: 'Không chỉ là keo dán' },
      text: {
        en: 'Glia are not just glue. Overall, the brain has roughly as many glia as neurons.',
        vi: 'Tế bào đệm không chỉ là keo dán. Tính cả bộ não, số tế bào đệm xấp xỉ số neuron.',
      },
    },
    {
      id: 'oligodendrocyte',
      seconds: 7.5,
      title: { en: 'Oligodendrocytes wrap axons', vi: 'Tế bào ít nhánh quấn myelin' },
      text: {
        en: 'One oligodendrocyte wraps myelin around several axons, helping signals travel faster.',
        vi: 'Một tế bào ít nhánh quấn myelin quanh nhiều sợi trục, giúp xung chạy nhanh hơn.',
      },
    },
    {
      id: 'astrocyte',
      seconds: 8,
      title: { en: 'Astrocytes feed and balance', vi: 'Tế bào hình sao nuôi và giữ cân bằng' },
      text: {
        en: 'Astrocytes reach from blood vessels to neurons. They can supply nutrients and help clear excess potassium (K⁺).',
        vi: 'Tế bào hình sao vươn từ mạch máu tới neuron, có thể chuyển dinh dưỡng sang và giúp dọn bớt kali (K⁺) dư.',
      },
    },
    {
      id: 'synapse-wrap',
      seconds: 7,
      title: { en: 'Wrapping a synapse', vi: 'Ôm quanh synapse' },
      text: {
        en: 'Fine astrocyte branches can surround a synapse and take up leftover messengers, such as glutamate.',
        vi: 'Các nhánh mảnh của tế bào hình sao có thể ôm quanh synapse, thu lại chất dẫn truyền còn sót, như glutamate.',
      },
    },
    {
      id: 'microglia',
      seconds: 7.5,
      title: { en: 'Microglia clear debris', vi: 'Vi bào đệm dọn dẹp' },
      text: {
        en: 'Microglia are the brain’s resident immune cells. After damage, they move in and engulf debris.',
        vi: 'Vi bào đệm là tế bào miễn dịch thường trú trong não. Khi mô bị tổn thương, chúng tìm tới và nuốt mảnh vụn.',
      },
    },
    {
      id: 'together',
      seconds: 8,
      title: { en: 'Working together', vi: 'Cùng nhau hoạt động' },
      text: {
        en: 'As a signal travels along the axon, all three types of glia keep working around it.',
        vi: 'Khi tín hiệu chạy dọc sợi trục, cả ba loại tế bào đệm vẫn làm việc quanh đó.',
      },
    },
  ],
  labels: {
    neuron: { en: 'Neuron', vi: 'Một neuron' },
    oligodendrocyte: { en: 'Oligodendrocyte', vi: 'Tế bào ít nhánh' },
    myelin: { en: 'Myelin sheath', vi: 'Bao myelin' },
    astrocyte: { en: 'Astrocyte', vi: 'Tế bào hình sao' },
    vessel: { en: 'Blood vessel', vi: 'Mạch máu' },
    nutrients: { en: 'Nutrients', vi: 'Dinh dưỡng' },
    potassium: { en: 'Excess K⁺', vi: 'Ion K⁺ dư' },
    synapse: { en: 'Synapse', vi: 'Chỗ nối synapse' },
    microglia: { en: 'Microglia', vi: 'Vi bào đệm' },
    debris: { en: 'Cell debris', vi: 'Mảnh vụn tế bào' },
  },
  simplified: [
    {
      en: 'Only three main glial types are shown here. A fourth type, ependymal cells, lines the brain’s fluid-filled cavities and helps make and move cerebrospinal fluid.',
      vi: 'Hình chỉ vẽ ba loại tế bào đệm chính. Loại thứ tư là tế bào ống nội tuỷ, lót các hốc chứa dịch trong não, giúp tạo và đẩy dịch não tuỷ lưu thông.',
    },
    {
      en: 'The balance of glia and neurons differs a lot between brain regions.',
      vi: 'Tỉ lệ giữa tế bào đệm và neuron khác nhau nhiều tuỳ vùng não.',
    },
    {
      en: 'Real cells are far more densely packed, and astrocytes and microglia have far finer, more numerous branches than shown. One astrocyte can contact thousands of synapses.',
      vi: 'Trong não thật, tế bào nằm dày đặc hơn nhiều; tế bào hình sao và vi bào đệm có vô số nhánh nhỏ hơn hẳn. Một tế bào hình sao có thể chạm tới hàng nghìn synapse.',
    },
    {
      en: 'Nutrient delivery is shown as glowing beads moving from the vessel to the neuron. In reality astrocytes also process molecules: they can, for instance, store glycogen, turn it into lactate and pass that to neurons.',
      vi: 'Hạt dinh dưỡng được vẽ đơn giản hoá như những đốm sáng đi từ mạch máu sang neuron. Thực tế tế bào hình sao còn xử lý phân tử, chẳng hạn có thể tích trữ glycogen, biến nó thành lactate rồi chuyển cho neuron.',
    },
    {
      en: 'The microglia’s movement and engulfment are greatly sped up, and its branches are simplified. Real microglia differ in origin from neurons and other glia.',
      vi: 'Chuyển động và quá trình nuốt mảnh vụn của vi bào đệm được tua nhanh và đơn giản hoá rất nhiều. Vi bào đệm có nguồn gốc phôi thai khác với neuron và các tế bào đệm khác.',
    },
  ],
  sources: ['brainfacts-neurons-glia', UTH_CELL_TYPES, 'allen-lyons-glia'],
});

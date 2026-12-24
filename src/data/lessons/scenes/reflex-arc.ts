/**
 * Scene: a withdrawal reflex arc. A short circuit through the spinal cord pulls the hand away from heat before
 * pain signals reach conscious awareness in the brain, and descending pathways let the brain adjust that reflex.
 */
import { defineScene } from '../schema.ts';
import { UTH_INTRO, UTH_REFLEXES } from '../sources.ts';

export const reflexArc = defineScene({
  id: 'reflex-arc',
  title: { en: 'Reflex: faster than thought', vi: 'Phản xạ: nhanh hơn suy nghĩ' },
  description: {
    en: 'A hand over a hot surface connects to a spinal cord slice and a small brain symbol. A short circuit through the cord pulls the hand back before any pain is felt, and paths from the brain can adjust the reflex.',
    vi: 'Một bàn tay trên vật nóng nối với lát cắt tuỷ sống và biểu tượng não nhỏ. Một mạch ngắn qua tuỷ sống làm tay rụt lại trước khi ta thấy đau, và các đường từ não đi xuống có thể điều chỉnh phản xạ.',
  },
  phases: [
    {
      id: 'stimulus',
      seconds: 6.5,
      title: { en: 'The skin senses the heat', vi: 'Da cảm nhận sức nóng' },
      text: {
        en: 'When a hand touches something hot, sensory endings in the skin detect the danger and start an electrical signal.',
        vi: 'Khi bàn tay chạm vật nóng, các đầu dây cảm giác ở da phát hiện nguy hiểm và khởi phát một tín hiệu điện.',
      },
    },
    {
      id: 'spinal-entry',
      seconds: 7,
      title: { en: 'Into the spinal cord', vi: 'Đi vào tuỷ sống' },
      text: {
        en: 'The signal travels along the sensory neuron, up the arm and into the grey matter of the spinal cord.',
        vi: 'Tín hiệu chạy dọc neuron cảm giác, qua cánh tay rồi vào chất xám của tuỷ sống.',
      },
    },
    {
      id: 'relay',
      seconds: 8,
      title: { en: 'Excite and inhibit', vi: 'Kích thích và kìm hãm' },
      text: {
        en: 'In the cord, one interneuron excites the motor neuron of the flexor muscle (+). Another inhibits the motor neuron of the opposing extensor (−).',
        vi: 'Trong tuỷ, một neuron trung gian kích thích neuron vận động của cơ gập (+), neuron khác kìm hãm neuron vận động của cơ duỗi (−).',
      },
    },
    {
      id: 'withdraw',
      seconds: 7.5,
      title: { en: 'The hand pulls back', vi: 'Tay rụt lại' },
      text: {
        en: 'The motor signal reaches the arm. The flexor contracts and the extensor relaxes, pulling the hand away.',
        vi: 'Tín hiệu vận động tới tay. Cơ gập co, cơ duỗi thả lỏng, kéo tay rời khỏi vật nóng.',
      },
    },
    {
      id: 'pain-later',
      seconds: 7.5,
      title: { en: 'The pain is felt later', vi: 'Cảm giác đau đến sau' },
      text: {
        en: 'Another branch of the signal climbs to the brain. You feel the pain only after the hand has started to move.',
        vi: 'Một nhánh tín hiệu khác đi lên não. Khi tay đã bắt đầu rụt lại, ta mới thấy đau.',
      },
    },
    {
      id: 'modulation',
      seconds: 8,
      title: { en: 'The brain adjusts the reflex', vi: 'Não điều chỉnh phản xạ' },
      text: {
        en: 'Pathways from the cortex and brainstem run down the cord. They can strengthen or suppress the reflex, depending on the situation.',
        vi: 'Các đường từ vỏ não và thân não đi xuống tuỷ sống, có thể làm phản xạ mạnh lên hoặc kìm nó lại, tuỳ tình huống.',
      },
    },
  ],
  labels: {
    heat: { en: 'Hot surface', vi: 'Vật nóng' },
    sensory: { en: 'Sensory neuron', vi: 'Neuron cảm giác' },
    spinalCord: { en: 'Spinal cord', vi: 'Tuỷ sống' },
    interneuron: { en: 'Interneurons', vi: 'Neuron trung gian' },
    flexorMotor: { en: 'To flexor (+)', vi: 'Tới cơ gập (+)' },
    extensorMotor: { en: 'To extensor (−)', vi: 'Tới cơ duỗi (−)' },
    flexor: { en: 'Flexor muscle', vi: 'Cơ gập' },
    extensor: { en: 'Extensor muscle', vi: 'Cơ duỗi' },
    brain: { en: 'Brain (symbol)', vi: 'Não (biểu tượng)' },
    ascending: { en: 'To the brain', vi: 'Đường lên não' },
    descending: { en: 'From the brain', vi: 'Đường từ não xuống' },
  },
  simplified: [
    {
      en: 'The steps are shown one after another. In the body, the signal to the brain is already on its way while the hand pulls back.',
      vi: 'Các bước được chiếu lần lượt. Trong cơ thể, tín hiệu lên não đã chạy trong lúc tay đang rụt lại.',
    },
    {
      en: 'Not every fast reaction comes from the spinal cord. The startled jump at a loud noise, for example, is a reflex that involves the midbrain.',
      vi: 'Không phải phản ứng nhanh nào cũng từ tuỷ sống. Chẳng hạn, cú giật mình khi nghe tiếng động lớn là phản xạ có não giữa tham gia.',
    },
    {
      en: 'Only the main withdrawal loop is drawn. Real flexor reflexes coordinate several joints and muscles, and involve many neurons working together.',
      vi: 'Chỉ vẽ vòng rụt tay chính. Phản xạ gập thật phối hợp nhiều khớp, nhiều cơ và hàng loạt neuron cùng hoạt động.',
    },
    {
      en: 'The arm, its muscles, spinal cord slice and brain emblem are stylised symbols, not to scale. No head or full body is drawn.',
      vi: 'Cánh tay, các cơ, lát cắt tuỷ sống và biểu tượng não chỉ là hình cách điệu, không đúng tỉ lệ. Cảnh không vẽ đầu hay cả cơ thể.',
    },
    {
      en: 'Real neurons do not glow. Orange marks incoming, excitatory and pain signals; cool blue with (−) marks inhibition; the blue path from the brain can do either.',
      vi: 'Neuron thật không phát sáng. Màu cam đánh dấu tín hiệu vào, kích thích và đau; màu xanh dương kèm dấu (−) đánh dấu ức chế; riêng đường xanh từ não xuống có thể làm cả hai việc.',
    },
    {
      en: 'The ascending pain pathway and descending control pathways actually pass through several relay stages in the brainstem and cortex, drawn here as single curved paths.',
      vi: 'Đường đau đi lên và các đường điều chỉnh đi xuống thực tế qua nhiều chặng ở thân não và vỏ não, ở đây gom thành từng đường cong đơn giản.',
    },
  ],
  sources: [UTH_REFLEXES, UTH_INTRO, 'brainfacts-brain-landmarks'],
});

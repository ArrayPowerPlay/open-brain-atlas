/**
 * Scene: a withdrawal reflex arc. A short circuit through the spinal cord pulls the hand away from heat before
 * pain signals reach conscious awareness in the brain, and descending pathways let the brain adjust that reflex.
 */
import { defineScene } from '../schema.ts';
import { STARTLE_REFLEX, UTH_INTRO, UTH_REFLEXES } from '../sources.ts';

export const reflexArc = defineScene({
  id: 'reflex-arc',
  title: { en: 'Reflex: faster than thought', vi: 'Phản xạ: nhanh hơn suy nghĩ' },
  description: {
    en: 'A hand over a hot surface, linked to a slice of spinal cord and a small brain symbol. A short circuit through the spinal cord pulls the hand back before any pain is felt, and pathways from the brain can adjust the reflex.',
    vi: 'Một bàn tay trên vật nóng, nối với lát cắt tuỷ sống và biểu tượng não nhỏ. Một mạch ngắn qua tuỷ sống làm tay rụt lại trước khi ta thấy đau, và các đường từ não xuống có thể điều chỉnh phản xạ này.',
  },
  phases: [
    {
      id: 'stimulus',
      seconds: 6.5,
      title: { en: 'The skin senses the heat', vi: 'Da thấy nóng' },
      text: {
        en: 'Your hand touches something hot. Nerve endings in the skin detect the danger and start an electrical signal.',
        vi: 'Khi tay chạm vào vật nóng, các đầu dây thần kinh ở da phát hiện nguy hiểm và phát ra một tín hiệu điện.',
      },
    },
    {
      id: 'spinal-entry',
      seconds: 7,
      title: { en: 'Into the spinal cord', vi: 'Đi vào tuỷ sống' },
      text: {
        en: 'The signal travels along a sensory neuron, which carries news from the skin, up the arm and into the spinal cord.',
        vi: 'Tín hiệu chạy dọc neuron cảm giác, loại đưa tin từ da về, qua cánh tay rồi vào tuỷ sống.',
      },
    },
    {
      id: 'relay',
      seconds: 8,
      title: { en: 'Excite and inhibit', vi: 'Kích thích và ức chế' },
      text: {
        en: 'Interneurons in the spinal cord are go-betweens. One excites the path that bends the arm (+), another inhibits the one that straightens it (−).',
        vi: 'Ở tuỷ sống, các neuron trung gian chuyền tin. Một neuron kích thích đường tới cơ gấp tay (+), neuron khác ức chế đường tới cơ duỗi tay (−).',
      },
    },
    {
      id: 'withdraw',
      seconds: 7.5,
      title: { en: 'The hand pulls back', vi: 'Tay rụt lại' },
      text: {
        en: 'The signal reaches the arm muscles. The flexor, which bends the arm, contracts, the extensor relaxes, and the hand is pulled away.',
        vi: 'Tín hiệu tới các cơ ở tay. Cơ gấp co lại, cơ duỗi thả lỏng, kéo tay rời khỏi vật nóng.',
      },
    },
    {
      id: 'pain-later',
      seconds: 7.5,
      title: { en: 'The pain is felt later', vi: 'Đau đến sau' },
      text: {
        en: 'Another branch of the signal climbs to the brain. You feel the pain only after your hand has started to move.',
        vi: 'Một nhánh tín hiệu khác đi lên não. Khi tay đã bắt đầu rụt lại, bạn mới thấy đau.',
      },
    },
    {
      id: 'modulation',
      seconds: 8,
      title: { en: 'The brain adjusts the reflex', vi: 'Não điều chỉnh phản xạ' },
      text: {
        en: 'Pathways from the cortex and brainstem run down the spinal cord. Depending on the situation, they can strengthen the reflex or hold it back.',
        vi: 'Các đường từ vỏ não và thân não đi xuống tuỷ sống. Tuỳ tình huống, chúng có thể làm phản xạ mạnh lên hoặc kìm lại.',
      },
    },
  ],
  labels: {
    heat: { en: 'Hot surface', vi: 'Vật nóng' },
    sensory: { en: 'Sensory neuron', vi: 'Neuron cảm giác' },
    spinalCord: { en: 'Spinal cord', vi: 'Tuỷ sống' },
    interneuron: { en: 'Interneurons', vi: 'Neuron trung gian' },
    flexorMotor: { en: 'To flexor (+)', vi: 'Tới cơ gấp (+)' },
    extensorMotor: { en: 'To extensor (−)', vi: 'Tới cơ duỗi (−)' },
    flexor: { en: 'Flexor muscle', vi: 'Cơ gấp' },
    extensor: { en: 'Extensor muscle', vi: 'Cơ duỗi' },
    brain: { en: 'Brain (symbol)', vi: 'Não (biểu tượng)' },
    ascending: { en: 'To the brain', vi: 'Đường lên não' },
    descending: { en: 'From the brain', vi: 'Đường từ não xuống' },
  },
  simplified: [
    {
      en: 'The steps are shown one after another. In your body, the signal is already on its way to the brain while the hand pulls back.',
      vi: 'Các bước được chiếu lần lượt. Trong cơ thể, tín hiệu lên não đã chạy ngay trong lúc tay đang rụt lại.',
    },
    {
      en: 'Not every fast reaction comes from the spinal cord. When a loud noise makes you jump, for example, the brainstem produces that reflex; in rats, its main path runs through the pons.',
      vi: 'Không phải phản ứng nhanh nào cũng từ tuỷ sống. Chẳng hạn, giật mình vì tiếng động lớn là phản xạ do thân não tạo ra, và ở chuột, đường chính của phản xạ này đi qua cầu não.',
    },
    {
      en: 'Only the main loop for pulling the hand back is drawn. The real reflex coordinates several joints and muscles, and many neurons work together.',
      vi: 'Hình chỉ vẽ vòng rụt tay chính. Phản xạ thật phối hợp nhiều khớp, nhiều cơ, và có hàng loạt neuron cùng hoạt động.',
    },
    {
      en: 'The arm, its muscles, the slice of spinal cord and the brain are stylised symbols, not to scale. No head or full body is drawn.',
      vi: 'Cánh tay, các cơ, lát cắt tuỷ sống và não chỉ là hình cách điệu, không đúng tỉ lệ. Cảnh không vẽ đầu hay cả cơ thể.',
    },
    {
      en: 'Real neurons do not glow. Orange marks incoming signals, excitation and pain; blue with (−) marks inhibition; the blue path from the brain can do either.',
      vi: 'Neuron thật không phát sáng. Màu cam đánh dấu tín hiệu vào, kích thích và đau; màu xanh dương kèm dấu (−) đánh dấu ức chế; riêng đường xanh từ não xuống có thể làm cả hai việc.',
    },
    {
      en: 'The pain pathway up to the brain and the control pathways down from it really pass through several stops in the brainstem and cortex. Here each is drawn as a single curve.',
      vi: 'Đường báo đau lên não và các đường điều chỉnh từ não xuống thật ra đi qua nhiều chặng ở thân não và vỏ não. Ở đây mỗi đường chỉ vẽ thành một nét cong.',
    },
  ],
  sources: [UTH_REFLEXES, UTH_INTRO, STARTLE_REFLEX, 'brainfacts-brain-landmarks'],
});

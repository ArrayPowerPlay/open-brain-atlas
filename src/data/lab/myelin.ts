/**
 * Experiment 2: take the myelin off an axon, piece by piece.
 */
import { MYELINATED_AXONS } from '../lessons/sources.ts';
import { defineExperiment } from './schema.ts';
import { DEMYELINATED_AXONS, SODIUM_CLUSTERING } from './sources.ts';

export const removeMyelin = defineExperiment({
  id: 'myelin',
  title: { en: 'Take away the myelin', vi: 'Bỏ myelin' },
  intro: {
    en: 'Take myelin, the insulation, off the lower axon and watch its signal race the one above.',
    vi: 'Gỡ bớt myelin, lớp bọc cách điện, ở sợi trục dưới rồi xem tín hiệu chạy đua với sợi trên.',
  },
  description: {
    en: 'Two axons side by side. The upper one keeps all its myelin. On the lower one, you choose which pieces of myelin come off, and the signal slows down there or fades away.',
    vi: 'Hai sợi trục nằm cạnh nhau. Sợi trên giữ nguyên myelin. Ở sợi dưới, bạn chọn gỡ đoạn myelin nào thì tín hiệu tới đó sẽ chậm lại hoặc tắt dần.',
  },
  params: [
    { id: 'pieces', kind: 'pieces', count: 5, label: { en: 'Myelin on your axon', vi: 'Myelin trên sợi của bạn' }, initial: 0b11011, piece: { en: 'Piece {n}', vi: 'Đoạn {n}' } },
    { id: 'thickness', kind: 'range', label: { en: 'Thickness of your axon', vi: 'Độ dày sợi của bạn' }, min: 60, max: 160, step: 10, initial: 100, unit: { en: '%', vi: '%' } },
  ],
  presets: [
    { id: 'whole', label: { en: 'All there', vi: 'Còn đủ' }, settings: { pieces: 0b11111, thickness: 100 } },
    { id: 'patchy', label: { en: 'Every other one', vi: 'Mất xen kẽ' }, settings: { pieces: 0b01010, thickness: 100 } },
    { id: 'gap', label: { en: 'Three in a row', vi: 'Mất ba đoạn liền' }, settings: { pieces: 0b10001, thickness: 100 } },
    { id: 'thick', label: { en: 'Thicker axon', vi: 'Sợi dày hơn' }, settings: { pieces: 0b11111, thickness: 150 } },
  ],
  challenges: [
    {
      id: 'lose',
      text: { en: 'Make the signal fade out before it reaches the end.', vi: 'Làm tín hiệu tắt giữa đường, trước khi tới đích.' },
      done: { en: 'It faded out: too many bare pieces in a row.', vi: 'Tắt rồi: quá nhiều đoạn trần nằm liền nhau.' },
    },
    {
      id: 'three-gone',
      text: { en: 'Take away three pieces and still get the signal to the end.', vi: 'Bỏ ba đoạn mà vẫn để tín hiệu tới được đích.' },
      done: { en: 'It got through, because after each bare piece comes one with myelin, where the signal can recover.', vi: 'Tới nơi rồi, vì sau mỗi đoạn trần lại có một đoạn myelin giúp tín hiệu mạnh trở lại.' },
    },
  ],
  outcomes: {
    waiting: { en: 'Both signals have just set off. Watch which one gets to the end first.', vi: 'Hai tín hiệu vừa xuất phát. Hãy xem bên nào tới đích trước.' },
    changed: { en: 'You have just changed your axon. The next race will show what difference it makes.', vi: 'Bạn vừa thay đổi sợi trục của mình. Hãy chờ lượt chạy tiếp theo xem có gì khác.' },
    same: { en: 'The two axons are the same, so both signals arrived together.', vi: 'Hai sợi trục giống hệt nhau nên hai tín hiệu tới đích cùng lúc.' },
    thicker: {
      en: 'Your axon has all its myelin and is thicker. Its signal arrived first, in {percent}% of the time the upper one took.',
      vi: 'Sợi trục của bạn còn đủ myelin và dày hơn. Tín hiệu tới trước, chỉ mất {percent}% thời gian của sợi trên.',
    },
    thinner: {
      en: 'Your axon has all its myelin but is thinner. Its signal arrived later and took {times} times as long.',
      vi: 'Sợi trục của bạn còn đủ myelin nhưng mảnh hơn. Tín hiệu tới sau, lâu gấp {times} lần sợi trên.',
    },
    slower: {
      en: 'The signal arrived, but took {times} times as long. Where the myelin is gone, it can no longer jump. It creeps along and gets weaker.',
      vi: 'Tín hiệu vẫn tới đích nhưng lâu gấp {times} lần. Ở chỗ mất myelin, tín hiệu không nhảy cóc được nữa mà bò chậm và yếu dần.',
    },
    made: {
      en: 'Some myelin is gone, but the thicker axon made up for it. The signal took {percent}% of the time of the upper one.',
      vi: 'Dù mất một ít myelin, sợi trục dày hơn đã bù lại. Tín hiệu chỉ mất {percent}% thời gian của sợi trên.',
    },
    lost: {
      en: 'The signal faded out on the bare stretch. It became too weak to set off the next spot, so nothing reached the end.',
      vi: 'Tín hiệu tắt trên đoạn trần. Tín hiệu yếu tới mức không khởi động được chỗ kế tiếp, nên không có gì tới đích.',
    },
  },
  labels: {
    reference: { en: 'All its myelin', vi: 'Đủ myelin' },
    yours: { en: 'Your axon', vi: 'Sợi của bạn' },
    arrived: { en: 'Arrived', vi: 'Tới đích' },
    lost: { en: 'Signal lost', vi: 'Tín hiệu tắt' },
  },
  simplified: [
    {
      en: 'How much the signal slows down, and that it stops after two or three bare pieces in a row, is made up for illustration. Some real axons still carry signals across several bare stretches, only more slowly.',
      vi: 'Tín hiệu chậm đi bao nhiêu, và việc tín hiệu tắt sau hai hay ba đoạn trần liền nhau, chỉ là con số minh hoạ. Có sợi trục thật vẫn dẫn được qua nhiều đoạn trần, chỉ là chậm hơn.',
    },
    {
      en: 'Real myelin does not come off in neat pieces at the press of a button, and a real axon has far more than five of them.',
      vi: 'Myelin thật không mất gọn từng đoạn khi bấm nút, và một sợi trục thật có nhiều hơn năm đoạn rất nhiều.',
    },
    {
      en: 'This only shows how a signal travels. It says nothing about how a person with an illness feels or how the illness develops.',
      vi: 'Thí nghiệm chỉ cho thấy tín hiệu chạy thế nào, không nói gì về cảm giác hay diễn biến của người bệnh.',
    },
  ],
  lesson: 'myelin',
  sources: [SODIUM_CLUSTERING, DEMYELINATED_AXONS, MYELINATED_AXONS],
});

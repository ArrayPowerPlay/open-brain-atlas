/**
 * Scene: how the pieces of an experience become one memory, and how one piece brings the others back. It plays on the 3D
 * brain; what lights up when is in src/features/lessons/scenes/memoryFormationStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_PATIENT_HM, BF_SHAPE_OF_MEMORIES, BRAIN_FACTS_BOOK, UTH_HIPPOCAMPUS, UTH_MEMORY, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const memoryFormation = defineScene({
  id: 'memory-formation',
  title: { en: 'How a memory forms', vi: 'Một ký ức hình thành' },
  description: {
    en: 'Three spots on the cortex light up at a birthday party, and lines run from them to the hippocampus. Later one spot alone brings the others back; at the end the basal ganglia and cerebellum light up for riding a bicycle.',
    vi: 'Trong một bữa tiệc sinh nhật, ba đốm trên vỏ não sáng lên và gửi tín hiệu về hồi hải mã. Về sau, chỉ một đốm cũng gọi được các đốm kia; cuối cùng, hạch nền và tiểu não sáng lên khi nhắc tới việc đạp xe.',
  },
  phases: [
    {
      id: 'party',
      seconds: 7,
      title: { en: 'A birthday party', vi: 'Một bữa tiệc sinh nhật' },
      text: {
        en: 'You see a cake, hear a song and feel a friend’s hand. Different areas of the cortex handle each of these.',
        vi: 'Bạn thấy chiếc bánh, nghe bài hát, chạm tay một người bạn. Mỗi thứ được xử lý ở những vùng vỏ não khác nhau.',
      },
    },
    {
      id: 'gather',
      seconds: 6.5,
      title: { en: 'The pieces come together', vi: 'Các mảnh tụ lại' },
      text: {
        en: 'Their signals come together in the hippocampus and the cortex right beside it, deep in the temporal lobe.',
        vi: 'Tín hiệu từ các vùng ấy tụ về hồi hải mã và phần vỏ não ngay cạnh nó, sâu trong thuỳ thái dương.',
      },
    },
    {
      id: 'bind',
      seconds: 7,
      title: { en: 'Tied into one memory', vi: 'Gắn thành một ký ức' },
      text: {
        en: 'The hippocampus helps to tie the pieces into one memory. For it to last, synapses must change, and some grow stronger.',
        vi: 'Hồi hải mã giúp gắn các mảnh thành một ký ức. Để ký ức ở lại lâu, các synapse phải thay đổi, có synapse mạnh lên.',
      },
    },
    {
      id: 'recall',
      seconds: 8.5,
      title: { en: 'One piece brings the rest', vi: 'Một mảnh gọi các mảnh kia' },
      text: {
        en: 'Later you hear only the song. The hippocampus helps to bring back the cake and the hand. Remembering can also change the memory a little.',
        vi: 'Về sau, bạn chỉ nghe lại bài hát. Hồi hải mã giúp gọi về chiếc bánh và bàn tay ấy. Mỗi lần nhớ lại, ký ức có thể đổi đi một chút.',
      },
    },
    {
      id: 'over-time',
      seconds: 7.5,
      title: { en: 'As time goes by', vi: 'Theo thời gian' },
      text: {
        en: 'Over time, links within the cortex seem to take on more of the work. Old memories then depend less on the hippocampus.',
        vi: 'Theo thời gian, các mối nối trong vỏ não có vẻ gánh dần phần việc. Ký ức cũ nhờ đó bớt phụ thuộc vào hồi hải mã.',
      },
    },
    {
      id: 'skills',
      seconds: 8,
      title: { en: 'Another kind of memory', vi: 'Một loại trí nhớ khác' },
      text: {
        en: 'Riding a bicycle is another kind of memory. It relies more on the basal ganglia, the cerebellum and the prefrontal cortex.',
        vi: 'Biết đi xe đạp là một loại trí nhớ khác. Nó dựa nhiều hơn vào hạch nền, tiểu não và vỏ não trước trán.',
      },
    },
  ],
  labels: {
    cake: { en: 'The cake you see', vi: 'Chiếc bánh bạn thấy' },
    song: { en: 'The song you hear', vi: 'Bài hát bạn nghe' },
    hand: { en: 'Your friend’s hand', vi: 'Tay của người bạn' },
    hippocampus: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    links: { en: 'Links within the cortex', vi: 'Mối nối trong vỏ não' },
    basalGanglia: { en: 'Basal ganglia', vi: 'Hạch nền' },
    cerebellum: { en: 'Cerebellum', vi: 'Tiểu não' },
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'A memory has no single place, and the hippocampus is not a store. Each piece here is one spot, but it really involves many areas.',
      vi: 'Ký ức không nằm ở một chỗ, và hồi hải mã không phải nhà kho. Mỗi mảnh ở đây là một đốm, nhưng thật ra liên quan tới nhiều vùng.',
    },
    {
      en: 'How memories come to depend less on the hippocampus is still being studied. It is a slow and partial change, not a move from one place to another.',
      vi: 'Ký ức dần bớt phụ thuộc vào hồi hải mã như thế nào vẫn đang được nghiên cứu. Đây là thay đổi từ từ và một phần, không phải dọn từ chỗ này sang chỗ khác.',
    },
    {
      en: 'The three spots on the cortex are approximate, and only the left half of the brain is lit.',
      vi: 'Vị trí ba đốm trên vỏ não là gần đúng, và hình chỉ chiếu sáng nửa trái của não.',
    },
  ],
  sources: [BRAIN_FACTS_BOOK, UTH_MEMORY, UTH_HIPPOCAMPUS, BF_PATIENT_HM, BF_SHAPE_OF_MEMORIES, WHOLE_BRAIN_ACTIVE],
});

/**
 * Article of the lesson "Parts of a neuron". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  ADULT_NEUROGENESIS_DOUBTS, ANTEROGRADE_TRANSPORT, AXONAL_TRANSPORT, CAJAL_LEGACY, GOLGI_LIFE, GOLGI_NOBEL, LOCAL_TRANSLATION,
  NEURAL_PROGENITORS, UTH_CELL_TYPES, UTH_CENTRAL_SYNAPSES, UTH_INTRO, UTH_MOTOR_UNITS, UTH_PROPAGATION,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'long-cell',
      title: { en: 'A cell that reaches your foot', vi: 'Một tế bào dài tới tận bàn chân' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Curl your toes. The order to do so has just reached your muscles through neurons, or nerve cells, whose bodies sit in your spinal cord. From there, each one sends a single thread, its axon, all the way down your leg. In people, some axons are about a metre long, or even more.',
            vi: 'Bạn thử co các ngón chân lại. Lệnh vừa tới cơ là nhờ những neuron (tế bào thần kinh) có phần thân nằm trong tuỷ sống. Từ đó, mỗi neuron thả một sợi duy nhất, gọi là sợi trục, chạy dọc xuống chân. Ở người, có sợi trục dài khoảng một mét, thậm chí hơn.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'It is odd to think of something that long as one cell. Such a shape raises two questions. How does a neuron make sense of all the messages it receives? And how does it look after a part of itself that lies so far away?',
            vi: 'Khó mà hình dung một thứ dài như vậy lại chỉ là một tế bào. Hình dáng ấy gợi ra hai câu hỏi. Neuron xoay xở thế nào với bao nhiêu tin nhận được? Và làm sao nuôi được phần nằm cách mình xa đến thế?',
          },
        },
      ],
      sources: ['brainfacts-neurons-glia', UTH_MOTOR_UNITS, UTH_INTRO],
    },
    {
      id: 'counting-votes',
      title: { en: 'Thousands of voices, one decision', vi: 'Hàng nghìn tiếng nói, một quyết định' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'A typical motor neuron in the spinal cord has about 10,000 points of contact with other cells. Some 8,000 are on its dendrites, the rest on the cell body. Many dendrites are also dotted with tiny knobs called spines, which make room for more contacts.',
            vi: 'Một neuron vận động cỡ trung bình trong tuỷ sống có khoảng 10.000 điểm tiếp xúc với các tế bào khác. Chừng 8.000 điểm nằm trên sợi nhánh, còn lại ở thân tế bào. Nhiều sợi nhánh còn mọc đầy gai nhỏ li ti, nhờ vậy có thêm chỗ cho các điểm tiếp xúc.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'A single message is usually too weak to make a neuron fire, that is, send out a signal of its own. So the neuron keeps adding up. Think of a vote in a packed hall: some hands say “fire”, others say “don’t”. Each vote fades within moments, so they count most when they come close together. If the total is high enough, the neuron fires. If not, it stays quiet.',
            vi: 'Một tin đơn lẻ thường quá yếu để làm neuron phát xung, tức là gửi đi tín hiệu của riêng mình. Vì thế neuron phải liên tục cộng dồn. Cứ hình dung một cuộc biểu quyết trong hội trường đông nghịt: có phiếu bảo “phát đi”, có phiếu bảo “đừng”. Phiếu nào cũng mất tác dụng rất nhanh, nên phải tới gần như cùng lúc mới có sức nặng. Tổng đủ cao thì neuron phát xung, không đủ thì im.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Timing matters as well. When the total is already close, two “fire” messages in a row may be enough to set the neuron off. But if a “don’t” arrives just before them, the very same two messages may lead to nothing.',
            vi: 'Thứ tự trước sau cũng quan trọng. Khi tổng đã gần đủ, thêm hai tin “phát đi” nối nhau có thể làm neuron phát xung. Nhưng nếu ngay trước đó có một tin “đừng”, thì vẫn hai tin ấy có khi lại chẳng gây ra gì.',
          },
        },
      ],
      sources: [UTH_CELL_TYPES, UTH_INTRO, UTH_CENTRAL_SYNAPSES],
    },
    {
      id: 'supply-line',
      title: { en: 'Deliveries that take days', vi: 'Những chuyến hàng đi mất mấy ngày' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In the fastest axons, a signal covers a metre in about a hundredth of a second. Supplies are another matter. Much of what the far end needs is made in the cell body and has to be carried there. The carriers are motor proteins, molecules that haul cargo along tracks inside the axon. One family mostly heads outwards. Another motor travels back, bringing worn-out parts home to be broken down and reused.',
            vi: 'Ở sợi trục nhanh nhất, tín hiệu đi hết một mét chỉ trong khoảng một phần trăm giây. Hàng tiếp tế thì khác. Nhiều thứ mà đầu xa cần tới được làm ở thân tế bào rồi mới chở đi. Lo việc chở là các protein vận chuyển, những phân tử kéo hàng dọc theo đường ray bên trong sợi trục. Một nhóm chủ yếu đi ra. Một loại khác đi ngược về, mang theo những phần đã cũ để phân huỷ và tái sử dụng.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Fast cargo moves 50 to 400\u00a0millimetres a day, so a metre takes at least two and a half days. The slowest cargo, such as parts of the axon’s inner skeleton, covers less than 8\u00a0millimetres a day. That trip would take months. Perhaps this is why axons do not rely on deliveries alone: they can also make some proteins on the spot, from instructions sent out earlier.',
            vi: 'Hàng nhanh đi được 50 tới 400\u00a0milimét mỗi ngày, nên một mét mất ít nhất hai ngày rưỡi. Hàng chậm nhất, như vật liệu làm bộ khung bên trong sợi trục, mỗi ngày đi chưa tới 8\u00a0milimét. Quãng đường ấy sẽ mất nhiều tháng. Có lẽ vì vậy mà sợi trục không chỉ trông vào hàng chở tới: sợi trục còn tự làm được một số protein tại chỗ, theo bản hướng dẫn gửi tới từ trước.',
          },
        },
      ],
      sources: [UTH_PROPAGATION, ANTEROGRADE_TRANSPORT, LOCAL_TRANSLATION, AXONAL_TRANSPORT],
    },
    {
      id: 'black-stain',
      title: { en: 'The stain that left most cells out', vi: 'Thuốc nhuộm bỏ sót gần hết tế bào' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'How do we know that a neuron is one separate cell? Brain cells are packed so tightly that, if you stain them all, you can hardly make out a thing. In 1873, Camillo Golgi published a picture made with a new recipe. It turned only 1 to 5 per cent of the cells black, but those it showed whole, branches and all.',
            vi: 'Làm sao biết mỗi neuron là một tế bào riêng? Tế bào não chen chúc tới mức nếu nhuộm hết thì gần như chẳng nhìn ra gì. Năm 1873, Camillo Golgi công bố hình vẽ có được nhờ một cách nhuộm mới. Cách này chỉ làm đen 1 đến 5\u00a0phần trăm số tế bào, nhưng tế bào nào đã đen thì hiện ra trọn vẹn, đủ cả nhánh.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Golgi thought that the axons joined up into one continuous net. Santiago Ramón y Cajal used the same stain on the brains of birds. In 1888 he reported that the branches of the axons simply end, without growing into one another. To him, each nerve cell stood on its own. The two shared a Nobel Prize in 1906, and it is Cajal’s view that became the basis of brain science. It also left a new riddle: if the cells are not joined, how does a message get across?',
            vi: 'Golgi cho rằng các sợi trục nối liền thành một tấm lưới. Santiago Ramón y Cajal dùng chính cách nhuộm ấy trên não chim. Năm 1888, ông cho biết các nhánh của sợi trục cứ thế kết thúc, không mọc dính vào nhau. Với ông, mỗi tế bào thần kinh đứng riêng một mình. Hai người chung giải Nobel năm 1906, còn quan điểm của Cajal trở thành nền tảng của khoa học về não. Quan điểm ấy cũng để lại một câu đố mới: các tế bào không dính liền thì tin truyền sang nhau bằng cách nào?',
          },
        },
      ],
      sources: [GOLGI_LIFE, CAJAL_LEGACY, GOLGI_NOBEL],
    },
    {
      id: 'new-neurons',
      title: { en: 'Do adults still grow new ones?', vi: 'Người lớn có còn sinh neuron mới?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In rodents, the hippocampus, an area that helps form memories, keeps making new neurons in adulthood. In people, researchers disagree. In 2021, one team went through the evidence and concluded that the adult human hippocampus makes very few new neurons, if any. One reason: a marker that many studies had taken as a sign of young neurons also shows up in mature ones. In 2025, another team reported finding dividing cells there that could give rise to neurons. Some adults had many of them, others hardly any. How many new neurons appear, and what difference they make, is still being debated.',
            vi: 'Ở loài gặm nhấm, hồi hải mã, vùng góp phần tạo nên ký ức, vẫn sinh neuron mới khi con vật đã trưởng thành. Còn ở người, các nhà nghiên cứu chưa thống nhất. Năm 2021, một nhóm xem lại các bằng chứng và kết luận: hồi hải mã của người lớn sinh rất ít neuron mới, nếu có. Một lý do: chất đánh dấu mà nhiều nghiên cứu coi là dấu hiệu của neuron non cũng có ở neuron đã trưởng thành. Năm 2025, một nhóm khác cho biết đã tìm thấy ở đó những tế bào đang phân chia và có thể tạo ra neuron. Có người lớn có nhiều, có người hầu như không. Bao nhiêu neuron mới ra đời, và chúng giúp được gì, vẫn còn đang tranh luận.',
          },
        },
      ],
      sources: [ADULT_NEUROGENESIS_DOUBTS, NEURAL_PROGENITORS],
    },
  ],
};

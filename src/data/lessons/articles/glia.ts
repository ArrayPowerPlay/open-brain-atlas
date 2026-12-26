/**
 * Article of the lesson "Glia, the brain's other cells". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  BF_MICROGLIA, GLIA_AROUND_1900, GLIA_COUNTS, GLIOTRANSMISSION_DOUBTS, GLUTAMATE_ASTROCYTES, GLUTAMATE_UPTAKE, HUMAN_GLIA_IN_MICE, HUMAN_GLIA_NEWS,
  MICROGLIA_DISPENSABLE, MICROGLIA_PRUNING_DEBATE, SYNAPSE_NUMBER_GLIA, SYNAPTIC_EFFICACY_GLIA, UTH_CELL_TYPES, VIRCHOW_GLIA,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'clearing-up',
      title: { en: 'Who clears up after a thought?', vi: 'Nghĩ xong rồi, ai dọn?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'While you read this line, neurons in your brain are passing messages to one another. Many of them do it by releasing glutamate, a chemical that urges the next cell to fire. But a message that never stops is no longer a message. The glutamate has to go. Neurons take some of it back themselves, but most of it is mopped up by star-shaped cells called astrocytes.',
            vi: 'Khi bạn đọc dòng này, neuron trong não đang truyền tin cho nhau. Nhiều neuron làm việc đó bằng cách thả ra glutamate, một hoá chất thúc tế bào kế tiếp phát xung. Nhưng tin mà cứ kéo dài mãi thì không còn là tin nữa. Phải có ai dọn glutamate đi. Neuron tự thu lại một phần, nhưng phần lớn là do những tế bào hình sao dọn.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'They even recycle. An astrocyte takes up the glutamate and turns it into a different substance that no longer sends a message. That goes back to the neuron, which makes fresh glutamate from it. It works a little like returning empty bottles so that they can be filled again.',
            vi: 'Chúng còn tái chế nữa. Tế bào hình sao thu glutamate vào rồi biến thành một chất khác, không còn tác dụng báo tin. Chất này được trả về cho neuron, và neuron lại dùng để làm glutamate mới. Hơi giống trả vỏ chai về để người ta đóng lại chai mới.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Astrocytes belong to the glia, a family of cells that Rudolf Virchow described in 1856. The name comes from the Greek word for glue. For a long time, that was roughly what people expected of them: to fill the gaps and hold the neurons together. You may also read that glia outnumber neurons ten to one. Newer counts find roughly as many of one as of the other.',
            vi: 'Tế bào hình sao thuộc nhóm tế bào thần kinh đệm (glia), được Rudolf Virchow mô tả năm 1856. Chữ “glia” có gốc Hy Lạp, nghĩa là keo dán. Suốt một thời gian dài, người ta cũng chỉ trông đợi ở chúng chừng ấy: lấp chỗ trống và giữ neuron lại với nhau. Có thể bạn còn đọc thấy các tế bào này đông gấp mười lần neuron. Các cách đếm mới cho thấy hai bên xấp xỉ nhau.',
          },
        },
      ],
      sources: [GLUTAMATE_UPTAKE, UTH_CELL_TYPES, GLIA_AROUND_1900, VIRCHOW_GLIA, GLIA_COUNTS],
    },
    {
      id: 'neurons-alone',
      title: { en: 'Neurons left on their own', vi: 'Khi neuron phải sống một mình' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'What can neurons do without glia? In the 1990s, Frank Pfrieger and Ben Barres tried it out. They took neurons from the eyes of young rats and grew them in a dish with no glia at all. The cells survived, but hardly spoke to one another. When glia were added, the messages between them became about 70 times as frequent. The young neurons seemed to need something from the glia before they could talk properly.',
            vi: 'Không có tế bào thần kinh đệm, neuron làm được gì? Thập niên 1990, Frank Pfrieger và Ben Barres đã thử. Họ lấy neuron từ mắt chuột cống non rồi nuôi trong đĩa, không kèm một tế bào nào như thế. Neuron vẫn sống, nhưng gần như không truyền tin cho nhau. Khi nuôi chung với các tế bào này, tin truyền giữa các neuron dày lên khoảng 70 lần. Dường như neuron non phải nhận được gì đó từ các tế bào này thì mới truyền tin cho nhau tốt được.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In 2001, Barres’s group added another piece. In a dish, astrocytes gave neurons about seven times as many working synapses, the contact points where messages pass from cell to cell, and were needed to keep them. A dish is not a brain, of course. But it was a strong hint that glia help build the network and do not merely hold it in place.',
            vi: 'Năm 2001, nhóm của Barres tìm thêm được một mảnh ghép. Trong đĩa nuôi, nhờ có tế bào hình sao, số synapse (chỗ tiếp xúc để truyền tin) hoạt động được trên neuron tăng gấp khoảng bảy lần, và phải có tế bào hình sao thì synapse mới giữ được. Tất nhiên, đĩa nuôi không phải bộ não. Nhưng đó là gợi ý mạnh rằng tế bào thần kinh đệm góp phần dựng nên mạng lưới, chứ không chỉ giữ cho mạng lưới đứng yên.',
          },
        },
      ],
      sources: [SYNAPTIC_EFFICACY_GLIA, SYNAPSE_NUMBER_GLIA],
    },
    {
      id: 'never-resting',
      title: { en: 'Guards that never sit still', vi: 'Những người gác không ngồi yên' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Another kind of glia, the microglia, are the brain’s immune cells. They were long believed to rest until something went wrong. The trouble was that to look at them, you had to open the skull, and that alone put them on alert. In 2005, researchers in Germany found a gentler way. In mice whose microglia glowed green, they thinned a tiny patch of the skull until they could see through it.',
            vi: 'Một loại tế bào thần kinh đệm khác là vi bào đệm, tế bào miễn dịch của não. Người ta từng tin rằng chúng nằm nghỉ cho tới khi có chuyện. Khổ nỗi muốn nhìn chúng thì phải mở hộp sọ, mà chỉ riêng việc ấy đã đánh động chúng rồi. Năm 2005, các nhà nghiên cứu ở Đức tìm ra cách nhẹ nhàng hơn. Ở những con chuột có vi bào đệm phát sáng xanh, họ mài mỏng một mảng sọ tí hon tới khi nhìn xuyên qua được.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The films showed no sleepers. The main bodies of the cells stayed where they were, but their fine arms kept stretching out and pulling back, feeling their way around. By the team’s estimate, together they check the whole brain once every few hours.',
            vi: 'Thước phim quay được không có tế bào nào nằm ngủ. Thân tế bào đứng yên, nhưng những nhánh mảnh thì liên tục vươn ra, co lại, dò xét xung quanh. Theo ước tính của nhóm, cứ vài tiếng là chúng cùng nhau rà hết một lượt cả bộ não.',
          },
        },
      ],
      sources: [BF_MICROGLIA],
    },
    {
      id: 'human-glia',
      title: { en: 'Human cells in a mouse’s brain', vi: 'Tế bào người trong não chuột' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Human astrocytes are larger and more branched than those of mice. Does that make a difference? In a study published in 2013, researchers placed human cells that can become astrocytes into the brains of newborn mice. The cells spread and kept their human size.',
            vi: 'Tế bào hình sao của người to hơn và nhiều nhánh hơn của chuột. Điều đó có tạo ra khác biệt không? Trong một nghiên cứu công bố năm 2013, các nhà khoa học đưa vào não chuột sơ sinh những tế bào người có thể trở thành tế bào hình sao. Chúng lan ra và vẫn giữ cỡ của tế bào người.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'As adults, these mice learned several tasks faster than others. Mice given the same kind of cells from other mice did not improve. So something about the human cells themselves seemed to matter. It does not follow that glia are what makes us clever, but they are clearly more than padding.',
            vi: 'Khi lớn lên, những con chuột này học một số bài nhanh hơn chuột khác. Còn chuột được ghép cùng loại tế bào nhưng lấy từ chuột thì không khá hơn. Vậy có vẻ chính tế bào của người đã tạo ra khác biệt. Chưa thể từ đó nói rằng ta thông minh là nhờ tế bào thần kinh đệm, nhưng rõ ràng chúng không chỉ để lấp chỗ trống.',
          },
        },
      ],
      sources: [HUMAN_GLIA_IN_MICE, HUMAN_GLIA_NEWS],
    },
    {
      id: 'arguments',
      title: { en: 'Two arguments still going on', vi: 'Hai cuộc tranh luận chưa ngã ngũ' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Do microglia trim the network?', vi: 'Vi bào đệm có tỉa bớt mạng lưới?' },
              text: {
                en: 'A young brain makes more synapses than it keeps. In 2012, microglia were found swallowing some of the extra ones in one visual pathway of young mice. Yet in a 2024 study, which looked at other parts of the visual system, mice whose microglia had been removed after the first two weeks of life developed normal vision. How much trimming microglia do, and where and when they do it, is still disputed.',
                vi: 'Não lúc nhỏ tạo ra nhiều synapse hơn số sẽ giữ lại. Năm 2012, người ta thấy vi bào đệm nuốt bớt một số synapse thừa trên một đường thị giác của chuột con. Thế nhưng trong một nghiên cứu năm 2024, xem xét những phần khác của hệ thị giác, chuột bị loại bỏ vi bào đệm từ sau hai tuần tuổi vẫn phát triển thị giác bình thường. Vi bào đệm tỉa nhiều tới đâu, ở chỗ nào và lúc nào, vẫn còn tranh cãi.',
              },
            },
            {
              lead: { en: 'Do astrocytes send messages, too?', vi: 'Tế bào hình sao có gửi tin không?' },
              text: {
                en: 'Some researchers think that they release chemicals to signal to neurons. Others reply that this happens only under artificial conditions. In 2023, a team described a small group of astrocytes in mice that seem equipped to release glutamate quickly. That may explain why earlier results clashed.',
                vi: 'Có nhà nghiên cứu cho rằng chúng cũng thả hoá chất để báo tin cho neuron. Người khác lại nói chuyện này chỉ xảy ra trong điều kiện nhân tạo. Năm 2023, một nhóm mô tả một số ít tế bào hình sao ở chuột dường như có đủ “đồ nghề” để thả glutamate thật nhanh. Có thể vì vậy mà các kết quả trước đây trái ngược nhau.',
              },
            },
          ],
        },
      ],
      sources: [BF_MICROGLIA, MICROGLIA_DISPENSABLE, MICROGLIA_PRUNING_DEBATE, GLIOTRANSMISSION_DOUBTS, GLUTAMATE_ASTROCYTES],
    },
  ],
};

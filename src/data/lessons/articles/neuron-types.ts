/**
 * Article of the lesson "Neurons come in many shapes". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  AGRP_FEEDING, HUMAN_CELL_ATLAS, HUMAN_CELL_ATLAS_NEWS, HUMAN_PURKINJE_CELLS, QBI_NEURON_TYPES, ROSEHIP_NEWS, UTH_CELL_TYPES, UTH_CEREBELLUM, UTH_TOUCH,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'touch-shortcut',
      title: { en: 'Stroke a cat', vi: 'Khi bạn vuốt ve một chú mèo' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You stroke a cat and feel the soft fur. The news comes from sensory neurons, nerve cells with an unusual build. Their cell bodies are not in your hand, nor in the spinal cord, but in small clusters right beside it. From each body comes a single stalk, which splits in two like the letter T. One arm runs to your skin, the other into the spinal cord.',
            vi: 'Bạn vuốt ve chú mèo và thấy bộ lông mềm mượt. Báo tin ấy là các neuron cảm giác, những tế bào thần kinh có dáng khá lạ. Thân của chúng không ở bàn tay, cũng không ở trong tuỷ sống, mà nằm thành từng cụm nhỏ ngay bên cạnh tuỷ sống. Từ mỗi thân mọc ra một cuống duy nhất, rồi rẽ đôi như chữ T. Một nhánh chạy ra da, nhánh kia chạy vào tuỷ sống.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So this cell breaks the textbook rule that signals enter through short branches around the body and leave through one long fibre. Here a long fibre brings the signal in as well, and the signal starts far away from the cell body. When you look at an unfamiliar neuron, its shape is a clue to where its messages come from and where they go.',
            vi: 'Vậy là tế bào này không theo quy tắc trong sách, rằng tín hiệu vào qua các nhánh ngắn quanh thân rồi ra bằng một sợi dài. Ở đây, sợi dài cũng là đường đưa tín hiệu vào, và tín hiệu khởi phát ở nơi cách xa thân tế bào. Gặp một neuron lạ, cứ nhìn hình dáng là có manh mối để đoán tin của neuron ấy tới từ đâu và đi về đâu.',
          },
        },
      ],
      sources: [UTH_TOUCH, UTH_CELL_TYPES],
    },
    {
      id: 'giant-and-dwarf',
      title: { en: 'A giant among dwarfs', vi: 'Người khổng lồ giữa đám tí hon' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The most striking pair of shapes lives in the cerebellum. Granule cells are tiny, yet they make up more than half of all the neurons in your brain. Their thin axons run side by side, like the strings of a harp. Across them stand the flat fans of the Purkinje cells, so each fan touches a huge number of strings. And because they are flat, the fans can all face the same way, lined up like the pages of a book.',
            vi: 'Cặp hình dáng tương phản nhất nằm ở tiểu não. Tế bào hạt thì bé tí, vậy mà chiếm hơn nửa số neuron trong não bạn. Sợi trục mảnh của chúng chạy song song như dây đàn hạc. Chắn ngang những sợi dây ấy là tán sợi nhánh phẳng của tế bào Purkinje, nên mỗi tán chạm vào vô số dây. Vì phẳng, các tán còn xếp được cùng một hướng, như những trang sách.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'How big can a fan get? In a study published in 2025, researchers traced human Purkinje cells branch by branch. Laid end to end, the dendrites of a single cell would stretch 6 to 7\u00a0centimetres. By their estimate, such a cell may have 500,000 to a million contact points, compared with 30,000 to 40,000 in a mouse.',
            vi: 'Tán ấy lớn tới đâu? Trong một nghiên cứu công bố năm 2025, các nhà khoa học lần theo từng nhánh của tế bào Purkinje ở người. Nếu nối hết sợi nhánh của chỉ một tế bào lại thì được 6 đến 7\u00a0xentimét. Theo ước tính của họ, một tế bào như vậy có thể có từ 500.000 tới một triệu điểm tiếp xúc, còn ở chuột là 30.000 đến 40.000.',
          },
        },
      ],
      sources: [UTH_CEREBELLUM, HUMAN_PURKINJE_CELLS],
    },
    {
      id: 'neighbours',
      title: { en: 'Close neighbours, opposite effects', vi: 'Hàng xóm sát vách, tác dụng trái ngược' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Shape is not everything. Neurons that look alike can behave quite differently, for example because they use different chemicals. In the hypothalamus of mice, two types of neurons lie mixed together. They are told apart by the substances they make.',
            vi: 'Hình dáng chưa nói lên tất cả. Có những neuron trông giống nhau mà hoạt động rất khác, chẳng hạn vì dùng hoá chất khác nhau. Ở vùng dưới đồi của chuột có hai loại neuron nằm xen lẫn vào nhau. Người ta phân biệt chúng nhờ những chất mà chúng làm ra.',
          },
        },
        {
          kind: 'box',
          title: { en: 'Eating at the flick of a switch', vi: 'Bật công tắc là ăn' },
          text: {
            en: 'In a study published in 2011, researchers made just one of the two types sensitive to light, then lit it up through a thin optical fibre. The mice had eaten their fill and it was a time of day when they normally eat little. Within minutes, they were eating greedily, almost as much in an hour as mice that had gone without food for a day. In other mice, the second type was switched on instead. Over a whole day, those mice ate less than usual.',
            vi: 'Trong một nghiên cứu công bố năm 2011, các nhà khoa học làm cho chỉ một trong hai loại nhạy với ánh sáng, rồi chiếu sáng qua một sợi quang mảnh. Lũ chuột đã được ăn no, lại đang vào lúc bình thường chúng ít ăn. Vậy mà chỉ vài phút sau, chúng ăn ngấu nghiến, trong một tiếng ăn gần bằng lũ chuột đã nhịn đói cả ngày. Ở những con chuột khác, người ta bật loại thứ hai. Tính cả ngày, những con này ăn ít hơn mọi khi.',
          },
        },
      ],
      sources: [UTH_CELL_TYPES, AGRP_FEEDING],
    },
    {
      id: 'rosehip',
      title: { en: 'A cell found by two teams', vi: 'Một tế bào, hai nhóm cùng tìm ra' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'New types still turn up. In Hungary, researchers studying the shapes of human brain cells noticed neurons whose axon forms a dense bundle around the cell body. It reminded them of a rose that has lost its petals, so they called them rosehip neurons. In the United States, another team was sorting cells by the genes they use. When the two compared notes, they realised they had come across the same cell. They described it in 2018.',
            vi: 'Tới nay người ta vẫn gặp những loại mới. Ở Hungary, một nhóm chuyên xem hình dáng tế bào não người để ý thấy những neuron có sợi trục cuộn thành búi dày quanh thân. Trông giống bông hồng đã rụng hết cánh, nên họ gọi là neuron “rosehip”, tức quả tầm xuân. Ở Mỹ, một nhóm khác đang phân loại tế bào theo những gen mà chúng dùng. Khi trao đổi với nhau, hai nhóm nhận ra mình đã gặp cùng một loại tế bào. Họ công bố loại này năm 2018.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Rosehip neurons act as a brake on other neurons. They have not been found in mice, but nobody has shown that only humans have them. What they do for us is unknown.',
            vi: 'Neuron rosehip đóng vai trò như phanh, kìm các neuron khác lại. Ở chuột, người ta không thấy loại này, nhưng cũng chưa ai chứng minh rằng chỉ con người mới có. Còn chúng giúp gì cho ta thì chưa rõ.',
          },
        },
      ],
      sources: [ROSEHIP_NEWS],
    },
    {
      id: 'how-many',
      title: { en: 'So how many types are there?', vi: 'Vậy rốt cuộc có bao nhiêu loại?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'It depends on how you sort them. In 2023, a large survey looked at the active genes of more than three million cells from three donated human brains. It found 461 broad groups and over 3,300 smaller ones, not only of neurons. The brainstem turned out to be surprisingly varied.',
            vi: 'Còn tuỳ cách bạn phân loại. Năm 2023, một cuộc khảo sát lớn xem những gen đang hoạt động trong hơn ba triệu tế bào, lấy từ não của ba người hiến tặng. Kết quả là 461 nhóm lớn và hơn 3.300 nhóm nhỏ, không chỉ gồm neuron. Thân não đa dạng tới mức bất ngờ.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'But is a group with its own set of genes also a group with its own job? Not necessarily. Shape, connections, electrical behaviour and genes each give a different way of sorting, and researchers have not agreed on one. Three brains, all from men, are also too few to show how much people differ. For now, the list of types is less like a finished catalogue than a first draft.',
            vi: 'Nhưng một nhóm có bộ gen hoạt động riêng thì có chắc cũng có nhiệm vụ riêng không? Chưa hẳn. Hình dáng, kết nối, tính chất điện và gen, mỗi thứ cho một cách phân loại, và các nhà nghiên cứu chưa thống nhất dùng cách nào. Ba bộ não, đều của nam giới, cũng quá ít để biết người này khác người kia tới đâu. Lúc này, danh sách các loại neuron giống bản nháp đầu tiên hơn là một cuốn danh mục hoàn chỉnh.',
          },
        },
      ],
      sources: [HUMAN_CELL_ATLAS, HUMAN_CELL_ATLAS_NEWS, QBI_NEURON_TYPES],
    },
  ],
};

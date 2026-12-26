/**
 * Article of the lesson "Myelin and jumping signals". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  BF_MYELIN, JUGGLING_WHITE_MATTER, MYELIN_TURNOVER, MYELINATED_AXONS, MYELINATED_FIBRE_LENGTH, NEW_MYELIN_LEARNING, UTH_CELL_TYPES, UTH_PAIN,
  UTH_SOMATOSENSORY_PATHWAYS, WHITE_MATTER, WHITE_MATTER_ADULT,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'stubbed-toe',
      title: { en: 'First the bump, then the ache', vi: 'Va trước, nhức sau' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You walk into a table leg. You know at once that your toe has hit something, there is a sharp sting, and then you wait, because you can tell the real ache is still on its way. The delay comes largely from the nerve fibres themselves: how thick they are, and whether they wear a fatty wrapping called myelin.',
            vi: 'Bạn đi vấp vào chân bàn. Ngay tức khắc bạn biết ngón chân vừa đụng phải gì đó, rồi nhói lên một cái, và bạn đứng chờ, vì biết cơn đau nhức thật sự còn đang tới. Khoảng trễ ấy phần lớn do chính các sợi thần kinh: sợi to hay mảnh, và có lớp bọc bằng chất béo gọi là myelin hay không.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The fibres that report a touch are fairly thick and wrapped. Their signals travel at 30 to 70\u00a0metres a second. Sharp pain uses thinner fibres, at 5 to 30\u00a0metres a second. The fibres for dull, aching pain are the thinnest and have no myelin. At 0.5 to 2\u00a0metres a second, their signals move at about walking pace. From toe to spinal cord, that can take a second or so, while the touch signal needs only a few hundredths of one.',
            vi: 'Sợi báo tin chạm thì khá to và có lớp bọc. Tín hiệu trong đó chạy 30 đến 70\u00a0mét mỗi giây. Đau nhói đi theo sợi mảnh hơn, 5 đến 30\u00a0mét mỗi giây. Còn sợi báo đau âm ỉ thì mảnh nhất và không có myelin. Với 0,5 đến 2\u00a0mét mỗi giây, tín hiệu chỉ nhanh cỡ người đi bộ. Từ ngón chân tới tuỷ sống có thể mất chừng một giây, trong khi tín hiệu chạm chỉ cần vài phần trăm giây.',
          },
        },
      ],
      sources: [UTH_SOMATOSENSORY_PATHWAYS, UTH_PAIN],
    },
    {
      id: 'wrong-name',
      title: { en: 'A wrapping with the wrong name', vi: 'Lớp bọc bị đặt nhầm tên' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In the middle of the 19th century, scientists looking through microscopes saw something white and glistening on nerve fibres. Rudolf Virchow named it myelin, from a Greek word for marrow. He thought it filled the inside of the fibre, as marrow fills a bone. It is just the other way round: myelin lies outside, wound in many thin layers around the axon, the nerve cell’s long fibre.',
            vi: 'Giữa thế kỷ 19, các nhà khoa học nhìn qua kính hiển vi thấy trên sợi thần kinh có một chất trắng, óng ánh. Rudolf Virchow đặt tên cho chất ấy là myelin, theo một từ Hy Lạp nghĩa là tuỷ. Ông tưởng chất này nằm bên trong sợi, như tuỷ nằm trong xương. Thật ra ngược lại: myelin ở bên ngoài, quấn thành nhiều lớp mỏng quanh sợi trục, tức phần sợi dài của tế bào thần kinh.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In the 1870s, Louis-Antoine Ranvier noticed that the wrapping has gaps. Only decades later did it become clear what they are for. There is plenty to wrap, too. By one estimate, all the myelinated axons in the brain of a 20-year-old, laid end to end, would reach about 160,000\u00a0kilometres, or four times around the Earth. In older people the total is smaller.',
            vi: 'Thập niên 1870, Louis-Antoine Ranvier để ý thấy lớp bọc có những khe hở. Mãi mấy chục năm sau, người ta mới hiểu các khe ấy để làm gì. Mà phải bọc thì nhiều lắm. Theo một ước tính, nếu nối mọi sợi trục có myelin trong não một người 20 tuổi lại với nhau, ta được khoảng 160.000\u00a0kilômét, tức bốn vòng Trái Đất. Ở người lớn tuổi hơn, con số này nhỏ hơn.',
          },
        },
      ],
      sources: [BF_MYELIN, UTH_CELL_TYPES, WHITE_MATTER_ADULT, MYELINATED_FIBRE_LENGTH],
    },
    {
      id: 'on-time',
      title: { en: 'Not only fast, but on time', vi: 'Không chỉ nhanh mà còn đúng lúc' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Faster is not always better. Close your eyes while a friend claps, and you can point to where the sound came from. One clue is that sound reaches the nearer ear a tiny moment earlier, by less than a thousandth of a second. To use it, the brain has to compare signals from the two ears very precisely.',
            vi: 'Không phải cứ nhanh hơn là tốt hơn. Bạn nhắm mắt lại, nhờ ai đó vỗ tay, rồi chỉ về phía có tiếng vỗ. Một manh mối giúp bạn là âm thanh tới tai gần hơn sớm hơn một chút xíu, chưa tới một phần nghìn giây. Muốn dùng manh mối ấy, não phải so tín hiệu từ hai tai thật chính xác.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In birds, researchers have seen how. One neuron sends a short branch to its own side of the brain and a longer one across to the other. You would expect the long route to deliver late. But the long branch is thicker and its stretches of myelin are longer, so its signal travels faster, and both arrive in step. It is like two friends who leave home at different distances from the cinema and still meet at the door on time, because one cycles and the other walks.',
            vi: 'Ở chim, người ta đã thấy chuyện này diễn ra thế nào. Một neuron gửi một nhánh ngắn tới bên não cùng phía và một nhánh dài sang bên kia. Đường dài thì đáng lẽ phải tới trễ. Nhưng nhánh dài lại to hơn, các đoạn myelin cũng dài hơn, nên tín hiệu chạy nhanh hơn và hai bên tới khớp nhau. Giống như hai người bạn, nhà một xa một gần rạp phim, mà vẫn tới cửa cùng lúc, vì người ở xa đạp xe còn người ở gần đi bộ.',
          },
        },
      ],
      sources: [WHITE_MATTER, MYELINATED_AXONS],
    },
    {
      id: 'when-it-is-lost',
      title: { en: 'When myelin is lost', vi: 'Khi myelin bị mất' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'How much myelin matters shows when it goes missing. When researchers in the 1980s stripped it from nerve fibres in the spinal cords of cats, signals slowed down and often did not reach the end of the fibre. In multiple sclerosis, a disease of the brain and spinal cord, immune cells are thought to attack myelin by mistake. How this affects people varies a great deal. How to protect myelin better, and how to rebuild what has been lost, are questions that many researchers are working on.',
            vi: 'Mất đi rồi mới thấy myelin quan trọng tới đâu. Thập niên 1980, các nhà nghiên cứu làm mất myelin của sợi thần kinh trong tuỷ sống mèo: tín hiệu chậm lại, nhiều khi không tới được cuối sợi. Trong đa xơ cứng, một bệnh của não và tuỷ sống, người ta cho rằng tế bào miễn dịch tấn công nhầm myelin. Ảnh hưởng của bệnh ở mỗi người rất khác nhau. Làm sao bảo vệ myelin tốt hơn và dựng lại phần đã mất là câu hỏi mà nhiều nhà nghiên cứu đang theo đuổi.',
          },
        },
      ],
      sources: [BF_MYELIN],
    },
    {
      id: 'practice',
      title: { en: 'Does practice change the wrapping?', vi: 'Luyện tập có làm lớp bọc thay đổi?' },
      blocks: [
        {
          kind: 'box',
          title: { en: 'Jugglers and a tricky wheel', vi: 'Người tung hứng và chiếc bánh xe khó chạy' },
          text: {
            en: 'In a study published in 2009, 24 adults learned to juggle for six weeks. Afterwards, brain scans showed a change in the tissue beneath one area of the cortex, which people who had not practised did not show. In 2014, another team gave mice a running wheel with unevenly spaced rungs. Mice that could not make new myelin-forming cells failed to master it.',
            vi: 'Trong một nghiên cứu công bố năm 2009, 24 người lớn tập tung hứng trong sáu tuần. Sau đó, ảnh chụp não cho thấy mô nằm dưới một vùng vỏ não đã thay đổi, còn ở người không tập thì không. Năm 2014, một nhóm khác cho chuột chạy trên bánh xe có các thanh cách nhau không đều. Những con chuột không tạo được tế bào làm myelin mới thì không chạy thạo được.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So is learning partly a matter of better wrapping? In mice, there are good reasons to think so. In people it is less certain. Scans like these do not show myelin directly, and what they measure can also change for other reasons. And in one bundle of the human brain, the number of cells that make myelin hardly changes after childhood. The myelin itself, though, is constantly being renewed. Perhaps the old cells do the adjusting.',
            vi: 'Vậy có phải học một phần cũng là bọc myelin tốt hơn? Ở chuột, có nhiều lý do để nghĩ thế. Ở người thì chưa chắc bằng. Kiểu ảnh chụp ấy không cho thấy trực tiếp myelin, và thứ đo được còn có thể thay đổi vì lý do khác. Hơn nữa, trong một bó sợi của não người, số tế bào làm myelin hầu như không đổi sau tuổi thơ. Dù vậy, bản thân myelin vẫn liên tục được thay mới. Có thể chính các tế bào cũ đứng ra điều chỉnh.',
          },
        },
      ],
      sources: [JUGGLING_WHITE_MATTER, NEW_MYELIN_LEARNING, WHITE_MATTER, WHITE_MATTER_ADULT, MYELIN_TURNOVER],
    },
  ],
};

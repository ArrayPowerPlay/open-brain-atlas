/**
 * Article of the lesson "A map of the brain". Every source was read before writing;
 * docs/link-check.md tells how much of each page.
 */
import {
  BF_NEURAL_NETWORKS, BRAIN_FOLDING, CORTEX_PARCELLATION, NETWORK_NAMES, PHRENOLOGY_TEST, SPLIT_BRAIN_REVIEW,
} from '../sources.ts';
import { MAPPING_THE_BRAIN } from '../../regions/content/sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'crumpled-sheet',
      title: { en: 'A sheet crumpled up to fit', vi: 'Tấm khăn vò lại cho vừa' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Take a large paper napkin and squeeze it until it fits in your fist. It takes up far less room, but you have not lost a scrap of paper. Your cortex is packed in a similar way. Spread out flat, the cortex of both halves together would cover about three A4 pages, yet on average it is less than three millimetres thick.',
            vi: 'Bạn thử lấy một tờ khăn giấy to rồi vò cho nằm gọn trong nắm tay. Tờ khăn chiếm ít chỗ hơn hẳn, mà chẳng mất đi mẩu giấy nào. Vỏ não của bạn cũng được xếp gọn gần giống vậy. Nếu trải phẳng ra, vỏ não của cả hai nửa não cộng lại rộng cỡ ba tờ giấy A4, nhưng trung bình dày chưa tới ba milimét.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'When you look at a brain from outside, you miss most of this sheet: more than two thirds of it is tucked away in the grooves. The folds were not there from the start. For about the first half of pregnancy, the surface of a baby’s brain is smooth. Then the outer layer expands quickly and begins to buckle into folds.',
            vi: 'Nhìn bộ não từ bên ngoài, bạn không thấy được phần lớn tấm khăn này: hơn hai phần ba nằm khuất trong các rãnh. Nếp gấp cũng không có sẵn từ đầu. Trong khoảng nửa đầu thai kỳ, bề mặt não thai nhi còn nhẵn. Sau đó, lớp ngoài lớn nhanh và bắt đầu gồ lên thành nếp.',
          },
        },
      ],
      sources: [BRAIN_FOLDING, MAPPING_THE_BRAIN],
    },
    {
      id: 'drawing-borders',
      title: { en: 'How do you draw borders on a brain?', vi: 'Vẽ ranh giới trên não bằng cách nào?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Two hundred years ago, followers of phrenology thought they could read a person’s character from the bumps on the head. In 2018, researchers put the idea to a fair test with scans of almost 6,000 people. The bumps said nothing about the traits they looked at, and very little even about the folds of the brain underneath.',
            vi: 'Hai trăm năm trước, những người theo “não tướng học” tin rằng sờ các chỗ gồ trên đầu là đoán được tính cách. Năm 2018, các nhà nghiên cứu kiểm tra nghiêm túc ý tưởng này trên ảnh chụp của gần 6.000 người. Các chỗ gồ không cho biết gì về những đặc điểm được xét, và cũng cho biết rất ít về nếp gấp của não ở bên dưới.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Today’s maps start from the brain itself. For one published in 2016, a team combined several kinds of brain scans from 210 healthy young adults. They drew a border where several things changed at once, such as how much myelin there was, which tasks made the spot more active and which other places it worked in step with. They ended up with 180 areas in each half of the brain, 97 of them never described before.',
            vi: 'Bản đồ ngày nay được vẽ từ chính bộ não. Để làm một bản đồ công bố năm 2016, một nhóm nghiên cứu kết hợp nhiều kiểu ảnh chụp não của 210 người trẻ khoẻ mạnh. Họ vạch ranh giới ở nơi nhiều đặc điểm cùng thay đổi: lượng myelin, việc nào làm chỗ ấy hoạt động mạnh hơn, chỗ ấy hoạt động ăn khớp với những nơi nào khác. Kết quả là 180 vùng ở mỗi nửa não, trong đó 97 vùng chưa ai mô tả trước đây.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So the four lobes of each half are a little like continents: handy for finding your way, but each of them holds many different countries.',
            vi: 'Vậy bốn thuỳ ở mỗi nửa não hơi giống các châu lục: tiện để định hướng, nhưng mỗi châu còn có nhiều nước khác nhau.',
          },
        },
      ],
      sources: [PHRENOLOGY_TEST, CORTEX_PARCELLATION],
    },
    {
      id: 'the-bridge',
      title: { en: 'When the bridge is cut', vi: 'Khi cây cầu bị cắt' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Knowing the places is only half the story; the roads matter as well. When you lift a cup, for example, signals circle between the cortex, the basal ganglia and the cerebellum. These loops help to start the right movement, hold back others and adjust its timing and strength.',
            vi: 'Biết các địa điểm mới là một nửa, còn phải biết đường đi. Chẳng hạn khi bạn nhấc một chiếc cốc, tín hiệu chạy vòng giữa vỏ não, hạch nền và tiểu não. Các vòng này góp phần khởi động đúng cử động cần làm, kìm những cử động khác, và chỉnh sao cho đúng lúc, đúng lực.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The largest road, the corpus callosum, is about ten centimetres long and contains some 300 million axons. What happens without it? Part of the answer comes from people with severe epilepsy. As a last resort, surgeons cut this bridge to stop seizures from spreading from one half of the brain to the other.',
            vi: 'Con đường lớn nhất là thể chai, dài khoảng mười xentimét, có chừng 300 triệu sợi trục. Nếu không có thể chai thì sao? Người ta hiểu được phần nào nhờ những người bị động kinh nặng. Khi không còn cách nào khác, bác sĩ cắt cây cầu này để cơn co giật khỏi lan từ nửa não này sang nửa kia.',
          },
        },
        {
          kind: 'box',
          title: { en: 'Joe and the cowboy hat', vi: 'Joe và chiếc mũ cao bồi' },
          text: {
            en: 'One of them, known as Joe, was shown the word “Texas” on the left side of his view, so that it reached only the right half of his brain. With his left hand he drew a cowboy hat. Yet he could not explain why, because speech relied mainly on the left half of his brain, and that half had not seen the word.',
            vi: 'Một người trong số đó, được gọi là Joe, được cho xem chữ “Texas” ở phía trái tầm nhìn, nên chữ ấy chỉ tới nửa não phải. Tay trái của Joe vẽ ra một chiếc mũ cao bồi. Nhưng Joe không giải thích được vì sao mình vẽ vậy: lời nói của Joe dựa chủ yếu vào nửa não trái, mà nửa này không thấy chữ đó.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Even so, these people mostly behaved as usual in daily life and said that they felt unchanged. In some tests, too, the two halves still managed to act together, perhaps by way of the deeper connections that had been spared.',
            vi: 'Dù vậy, trong đời thường những người này nhìn chung vẫn cư xử như trước và nói rằng họ không thấy mình khác đi. Trong một số bài kiểm tra, hai nửa não vẫn phối hợp được, có thể nhờ các kết nối nằm sâu hơn không bị cắt.',
          },
        },
      ],
      sources: [BF_NEURAL_NETWORKS, 'qbi-corpus-callosum', SPLIT_BRAIN_REVIEW],
    },
    {
      id: 'unfinished-map',
      title: { en: 'A map still being drawn', vi: 'Tấm bản đồ còn vẽ dở' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Is your map the same as mine?', vi: 'Bản đồ của bạn có giống của tôi không?' },
              text: {
                en: 'Not exactly. In the 2016 study, one small area linked to language sat in its usual place in 89% of people. In a few it lay higher up, and in a few others it was split in two.',
                vi: 'Không giống hẳn. Trong nghiên cứu năm 2016, một vùng nhỏ liên quan tới ngôn ngữ nằm đúng chỗ thường gặp ở 89% số người. Ở vài người, vùng này nằm cao hơn; ở vài người khác, vùng này tách làm hai.',
              },
            },
            {
              lead: { en: 'Which regions form a team?', vi: 'Những vùng nào chung một đội?' },
              text: {
                en: 'Regions that often work together are grouped into networks. But researchers have not agreed on what counts as a network, or even on what to call them. A review published in 2019 found six different naming schemes in common use.',
                vi: 'Các vùng hay hoạt động cùng nhau được xếp thành mạng lưới. Nhưng giới nghiên cứu chưa thống nhất thế nào thì được coi là một mạng lưới, thậm chí cả cách gọi tên. Một bài tổng quan năm 2019 đếm được sáu cách đặt tên đang dùng phổ biến.',
              },
            },
            {
              lead: { en: 'One mind or two?', vi: 'Một tâm trí hay hai?' },
              text: {
                en: 'Does somebody whose bridge has been cut have one conscious mind or two? There is not yet enough evidence to say.',
                vi: 'Người bị cắt thể chai có một hay hai ý thức? Đến nay vẫn chưa đủ bằng chứng để trả lời.',
              },
            },
            {
              lead: { en: 'Why does the brain fold just like this?', vi: 'Vì sao não gấp đúng như vậy?' },
              text: {
                en: 'Growth that is faster in some layers than in others is thought to play a part, but how the forces and the growing cells work together is not well understood.',
                vi: 'Người ta cho rằng một phần là do các lớp lớn nhanh chậm khác nhau, nhưng các lực cơ học và các tế bào đang phát triển tác động lẫn nhau ra sao thì chưa ai hiểu rõ.',
              },
            },
          ],
        },
      ],
      sources: [CORTEX_PARCELLATION, NETWORK_NAMES, SPLIT_BRAIN_REVIEW, BRAIN_FOLDING],
    },
  ],
};

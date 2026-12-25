/**
 * Article of the lesson "The brain through life". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  BF_AGEING, BF_BRAIN_ADULTING, BF_TEEN_BRAIN, BRAIN_TURNING_POINTS, COGNITIVE_PEAKS, DIVIDING_CELLS_IN_ADULTS, MIT_COGNITIVE_PEAKS,
  NEW_NEURONS_IN_ADULTS, NO_NEW_NEURONS_IN_ADULTS, PROJECT_PRAKASH, TAXI_TRAINEES,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'learning-to-see',
      title: { en: 'Learning to see late', vi: 'Lớn rồi mới học nhìn' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Suppose you had been unable to see since birth and then, as a teenager, had an operation that let you see. Would you know at once what a chair is? A project called Prakash treats children in India whose blindness can be cured, and it follows how they learn to see.',
            vi: 'Giả sử bạn không nhìn thấy từ lúc mới sinh, rồi tới tuổi thiếu niên thì được mổ sáng mắt. Bạn có nhận ra ngay đâu là cái ghế không? Dự án Prakash chữa mắt cho những trẻ em Ấn Độ bị mù nhưng còn chữa được, rồi theo dõi các em học nhìn ra sao.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In the first months, three of them struggled to tell where one object ended and another began. Shown 50 everyday things, they recognised 13 on average, many of them things that move, such as cars. More than ten months later they did much better at telling shapes apart. Their sight is not perfect, but their brains could still learn to use it at an age when many had thought it was too late. The early years matter a great deal, yet the door does not always slam shut.',
            vi: 'Mấy tháng đầu, ba em trong số đó khó phân biệt vật này hết ở đâu, vật kia bắt đầu từ đâu. Cho xem 50 đồ vật thường ngày, trung bình các em nhận ra 13 thứ, nhiều thứ trong đó là vật hay di chuyển, như ô tô. Hơn mười tháng sau, các em nhận ra hình tốt hơn hẳn. Thị lực không hoàn hảo, nhưng não vẫn học được ở độ tuổi mà nhiều người từng cho là đã quá muộn. Những năm đầu đời rất quan trọng, nhưng không phải cánh cửa nào cũng đóng sập lại.',
          },
        },
      ],
      sources: [PROJECT_PRAKASH],
    },
    {
      id: 'yellow-light',
      title: { en: 'A yellow light, with friends watching', vi: 'Đèn vàng và ánh mắt bạn bè' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You are driving, and the light ahead turns yellow. Brake or step on it? In a driving game, teenagers drove through yellow lights much more often when they knew that their friends were watching. At those moments, brain areas involved in reward were more active too. Adults did not show this effect.',
            vi: 'Bạn đang lái xe thì đèn phía trước chuyển vàng. Phanh lại hay phóng qua? Trong một trò chơi lái xe, các bạn tuổi teen phóng qua đèn vàng nhiều hơn hẳn khi biết bạn bè đang xem. Lúc đó, những vùng não liên quan tới phần thưởng cũng hoạt động mạnh hơn. Ở người lớn thì không thấy như vậy.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'When their friends were not watching, though, the same teenagers drove much more like careful adults. So it is not that teenagers cannot weigh up a risk at all. Approval from friends seems to carry extra weight at that age. The same pull can also draw young people out into the world to try things and learn.',
            vi: 'Nhưng khi không có bạn bè xem, chính các bạn ấy lái cẩn thận gần như người lớn. Vậy không phải tuổi teen không biết cân nhắc rủi ro. Có vẻ ở tuổi này, được bạn bè tán thưởng có sức nặng hơn. Cũng chính sức hút ấy có thể đưa người trẻ bước ra ngoài, thử cái mới và học hỏi.',
          },
        },
      ],
      sources: [BF_TEEN_BRAIN],
    },
    {
      id: 'taxi-trainees',
      title: { en: '25,000 streets in one head', vi: 'Thuộc lòng 25.000 con đường' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'To drive a London taxi, you have to learn about 25,000 streets by heart. It takes years. Researchers scanned the brains of 79 trainees at the start, and scanned 59 of them again three to four years later. At first, there was no difference between those who would pass and those who would not. By the second scan, the back part of the hippocampus had gained grey matter, the tissue where the cell bodies of neurons lie, but only in those who passed.',
            vi: 'Muốn lái taxi ở London, bạn phải thuộc khoảng 25.000 con đường. Việc này mất nhiều năm. Các nhà nghiên cứu chụp não 79 người lúc mới bắt đầu học, rồi ba, bốn năm sau chụp lại 59 người trong số đó. Lúc đầu, người về sau thi đỗ và người không đỗ chẳng khác gì nhau. Tới lần chụp thứ hai, phần sau của hồi hải mã có thêm chất xám, tức phần mô chứa thân neuron, nhưng chỉ ở những người thi đỗ.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Those who passed had also practised about twice as many hours a week. And there seemed to be a price: they did worse than people who had not trained at redrawing a complicated figure from memory. The adult brain can change, then, but that does not make it better at everything. Nor can the study rule out that some people were born with a brain that adapts more easily.',
            vi: 'Người thi đỗ cũng luyện nhiều gấp khoảng hai lần số giờ mỗi tuần. Và có vẻ họ phải đánh đổi: khi vẽ lại một hình phức tạp theo trí nhớ, họ làm kém hơn những người không theo học. Vậy não người lớn vẫn thay đổi được, nhưng không phải vì thế mà giỏi lên mọi mặt. Nghiên cứu này cũng chưa loại trừ được khả năng có người sinh ra đã có bộ não dễ thích nghi hơn.',
          },
        },
      ],
      sources: [TAXI_TRAINEES],
    },
    {
      id: 'many-peaks',
      title: { en: 'Not one peak but many', vi: 'Không chỉ có một đỉnh cao' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'At what age is the brain at its best? That depends on what you ask of it. Tests taken online by more than 48,000 people showed some abilities at their highest around the end of school. Others held steady through early adulthood and began to slip in the thirties. Still others did not peak until the forties or later. The comparison was between people of different ages, not one person followed through life.',
            vi: 'Não ở độ tuổi nào thì giỏi nhất? Còn tuỳ bạn hỏi về việc gì. Bài kiểm tra trên mạng với hơn 48.000 người cho thấy có khả năng lên cao nhất vào khoảng cuối bậc phổ thông. Có khả năng giữ vững suốt những năm đầu trưởng thành rồi bắt đầu giảm từ tuổi ba mươi. Lại có khả năng mãi tới tuổi bốn mươi hoặc muộn hơn mới lên tới đỉnh. Đây là so sánh người ở các độ tuổi khác nhau, không phải theo dõi một người suốt đời.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So a grandchild may be quicker with a new game while a grandparent finds the right word sooner in a crossword. It is less like climbing one mountain than like walking along a range of hills: while one path slopes down, another may still be going up.',
            vi: 'Vì thế, có khi cháu làm quen với trò chơi mới nhanh hơn, còn ông bà lại tìm ra từ đúng cho ô chữ sớm hơn. Đời người không giống leo một ngọn núi, mà giống đi qua một dãy đồi: lối này đang thoải xuống thì lối kia có thể vẫn đang đi lên.',
          },
        },
      ],
      sources: [COGNITIVE_PEAKS, MIT_COGNITIVE_PEAKS, BF_BRAIN_ADULTING, BF_AGEING],
    },
    {
      id: 'open-questions',
      title: { en: 'Two questions without a firm answer', vi: 'Hai câu hỏi chưa có lời đáp chắc chắn' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'When is a brain grown up?', vi: 'Não lớn hẳn lúc nào?' },
              text: {
                en: 'You may have heard “at 25”. But the insulated wiring of the brain goes on growing until about 40. In 2025, a study of scans from about 3,800 people found that the pattern of the brain’s connections changes course at around 9, 32, 66 and 83. Those are averages across different people, not birthdays on which something happens in your head.',
                vi: 'Có thể bạn từng nghe “năm 25 tuổi”. Nhưng phần dây dẫn có lớp bọc trong não vẫn tăng tới khoảng 40 tuổi. Năm 2025, một nghiên cứu ảnh chụp não của khoảng 3.800 người thấy cách các vùng não nối với nhau đổi hướng phát triển vào khoảng 9, 32, 66 và 83 tuổi. Đó là con số trung bình từ nhiều người khác nhau, không phải cứ tới sinh nhật ấy là trong đầu bạn có gì thay đổi.',
              },
            },
            {
              lead: { en: 'Do adults grow new neurons?', vi: 'Người lớn có mọc thêm neuron mới?' },
              text: {
                en: 'In 2018, one team looked in the hippocampus of adults and found no young neurons. A year later, another team, which took great care over how the tissue was collected and prepared, found thousands, even in people in their eighties. In 2025, a third team found dividing cells in adults, of the kind that new neurons come from. The debate goes on.',
                vi: 'Năm 2018, một nhóm tìm trong hồi hải mã của người lớn và không thấy neuron non nào. Một năm sau, một nhóm khác, vốn kiểm soát rất kỹ khâu lấy và xử lý mẫu mô, lại thấy hàng nghìn, kể cả ở người đã ngoài tám mươi. Năm 2025, một nhóm thứ ba tìm thấy ở người lớn những tế bào đang phân chia, thuộc loại có thể sinh ra neuron mới. Chuyện vẫn còn tranh luận.',
              },
            },
          ],
        },
      ],
      sources: [BF_BRAIN_ADULTING, BRAIN_TURNING_POINTS, NO_NEW_NEURONS_IN_ADULTS, NEW_NEURONS_IN_ADULTS, DIVIDING_CELLS_IN_ADULTS, BF_AGEING],
    },
  ],
};

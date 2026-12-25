/**
 * Article of the lesson "Learning a movement". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  CEREBELLUM_REWARD, CEREBELLUM_REWARD_PEOPLE, HALF_A_CEREBELLUM, LASTING_SKILLS, LASTING_SKILLS_STUDY, PRISM_DAMAGE, PRISM_STORAGE,
  ROBOT_TICKLE, SELF_TICKLE, TICKLE_REVIEW, UTH_CEREBELLUM,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'slow-reports',
      title: { en: 'Why looking is not enough', vi: 'Vì sao chỉ nhìn thì không kịp' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You step into an unfamiliar shower. The water is cold, so you turn the tap. Nothing happens, so you turn it further, and suddenly it is scalding. The trouble is the delay: by the time you feel the result, you have already done too much.',
            vi: 'Bạn tắm ở một nơi lạ. Nước lạnh, bạn vặn vòi sang nóng. Chưa thấy gì, bạn vặn thêm, thế là nước bỗng nóng rẫy. Rắc rối nằm ở độ trễ: đến khi cảm thấy kết quả thì bạn đã vặn quá tay.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Your body has the same problem. Reports from the eyes, skin and muscles take time to arrive. For slow things, such as keeping your balance while you stand, correcting as you go works well. A fast reach or a throw is over too soon for that. The command has to be about right before the hand sets off, and that can only be learned by trying, missing and trying again. One theory is that this is where the cerebellum helps: it learns from the last error so that the next command fits better.',
            vi: 'Cơ thể cũng gặp đúng chuyện này. Tin báo từ mắt, da và cơ cần thời gian mới về tới nơi. Với việc chậm, như giữ thăng bằng khi đứng, vừa làm vừa chỉnh là ổn. Còn với tay thật nhanh hay ném bóng thì xong trước khi kịp chỉnh. Lệnh phải gần đúng ngay từ lúc tay chưa động, mà muốn vậy chỉ có cách thử, sai rồi thử lại. Theo một giả thuyết, đây là chỗ tiểu não giúp sức: rút kinh nghiệm từ lần sai trước để lệnh sau khớp hơn.',
          },
        },
      ],
      sources: [UTH_CEREBELLUM],
    },
    {
      id: 'goggles',
      title: { en: 'Goggles that shift the world', vi: 'Cặp kính làm lệch thế giới' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In a study published in 1996, people threw balls of clay at a target while wearing glasses that shifted everything they saw to one side. At first they missed, always on the same side. Within 10 to 30 throws they were hitting the target.',
            vi: 'Trong một nghiên cứu công bố năm 1996, người tham gia ném những viên đất sét vào đích khi đeo cặp kính làm mọi thứ họ nhìn thấy lệch sang một bên. Lúc đầu họ ném trượt, lần nào cũng trượt về cùng một phía. Sau 10 đến 30 lượt, họ ném trúng.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Then the glasses came off, and they missed again, this time on the other side. They knew perfectly well that the glasses were gone, but the arm still aimed as if they were there. The new skill was also oddly narrow: practice with the right hand did not help the left.',
            vi: 'Rồi họ tháo kính, và lại ném trượt, lần này về phía ngược lại. Họ biết rõ là kính đã tháo, nhưng cánh tay vẫn ngắm như thể còn đeo. Kỹ năng mới cũng hẹp đến lạ: tập bằng tay phải thì tay trái không giỏi lên.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Many people with damage to certain parts of the cerebellum, or to the pathways leading into it, adapted poorly or not at all. People with damage in other parts of it usually managed. Two volunteers went on practising for six weeks, with and without the glasses. In the end they hit the target on the first throw either way, and they could still do it more than two years later.',
            vi: 'Nhiều người bị tổn thương ở một số phần của tiểu não, hoặc ở đường dẫn vào tiểu não, thích nghi kém hoặc không thích nghi được. Người bị tổn thương ở phần khác của tiểu não thì thường vẫn làm được. Có hai người tập tiếp suốt sáu tuần, lúc đeo kính, lúc không. Cuối cùng, đeo hay không họ cũng ném trúng ngay lượt đầu, và hơn hai năm sau vẫn làm được.',
          },
        },
      ],
      sources: [PRISM_STORAGE, PRISM_DAMAGE],
    },
    {
      id: 'tickling',
      title: { en: 'Why you cannot tickle yourself', vi: 'Vì sao bạn không tự cù mình được' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Try tickling the sole of your own foot. It hardly works, although somebody else could make you squirm with the same touch. A common explanation is that your brain uses the command to move to predict what you are about to feel, and then turns that feeling down. The cerebellum is thought to help with this prediction.',
            vi: 'Bạn thử tự cù lòng bàn chân mình xem. Gần như chẳng thấy nhột, trong khi người khác chạm y như vậy thì bạn co rúm lại. Cách giải thích thường gặp là não dựa vào lệnh cử động để đoán trước cảm giác sắp tới, rồi vặn nhỏ cảm giác ấy đi. Tiểu não được cho là góp phần vào việc đoán trước này.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'A clever test used robots. People moved a robot arm with the left hand, and a second robot passed the movement on as a touch on the right palm. When the touch came slightly late, it tickled more, and the longer the delay, the more it tickled. The prediction no longer matched. The brain-scan studies behind this explanation used only touches that were light or not ticklish, though, not the kind of tickling that makes you laugh out loud.',
            vi: 'Có một cách kiểm tra khéo léo bằng robot. Người tham gia dùng tay trái đẩy một cánh tay robot, và robot thứ hai lặp lại cử động đó thành cái chạm vào lòng bàn tay phải của họ. Khi cái chạm đến trễ một chút, họ thấy nhột hơn, và càng trễ thì càng nhột. Lúc ấy, điều não đoán không còn khớp nữa. Tuy vậy, các nghiên cứu chụp não ủng hộ cách giải thích này mới chỉ dùng những cái chạm nhẹ hoặc không gây nhột, chưa phải kiểu cù làm bạn cười phá lên.',
          },
        },
      ],
      sources: [SELF_TICKLE, ROBOT_TICKLE, TICKLE_REVIEW],
    },
    {
      id: 'lasting-skills',
      title: { en: 'Skills that stay', vi: 'Kỹ năng ở lại rất lâu' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You may have forgotten what you had for lunch last Tuesday, but not how to ride a bike. The two kinds of memory rely on partly different areas. Some people who can no longer form memories of new facts and events can still learn a new movement and keep it for months.',
            vi: 'Có thể bạn đã quên trưa thứ Ba tuần trước mình ăn gì, nhưng cách đi xe đạp thì không. Hai loại trí nhớ này dựa vào những vùng não khác nhau một phần. Có những người không còn ghi nhớ được sự kiện mới, vậy mà vẫn học được động tác mới và giữ được hàng tháng trời.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In 2024, researchers at Harvard looked again at older experiments with people whose cerebellum was severely damaged. When tries followed each other within seconds, these people did only somewhat worse than others. When the gap was longer, the same people did far worse, as if much of the last try had faded. So the cerebellum may matter most for making a skill last, while other areas can hold it for a moment.',
            vi: 'Năm 2024, các nhà nghiên cứu ở Harvard xem lại những thí nghiệm cũ với người bị tổn thương tiểu não nặng. Khi các lượt thử chỉ cách nhau vài giây, họ chỉ kém người khác một phần. Khi khoảng nghỉ dài hơn, cũng những người ấy làm kém hẳn, như thể điều vừa học đã phai đi nhiều. Vậy có thể tiểu não quan trọng nhất ở khâu giúp kỹ năng bền lâu, còn các vùng khác giữ được kỹ năng ấy trong chốc lát.',
          },
        },
      ],
      sources: [LASTING_SKILLS, LASTING_SKILLS_STUDY],
    },
    {
      id: 'unsolved',
      title: { en: 'What the cerebellum still hides', vi: 'Điều tiểu não còn giấu' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Does it learn only from mistakes?', vi: 'Tiểu não chỉ học từ lỗi sai?' },
              text: {
                en: 'Perhaps not. Newer studies, many of them in animals, have also found signals there about rewards: expected, received or missed. How the two fit together is still being worked out.',
                vi: 'Có lẽ không. Các nghiên cứu gần đây, trong đó có nhiều nghiên cứu trên động vật, còn thấy ở đó tín hiệu về phần thưởng: đang chờ, đã nhận hay bị hụt. Hai loại tín hiệu này phối hợp ra sao thì vẫn đang được tìm hiểu.',
              },
            },
            {
              lead: { en: 'How much of it do we need?', vi: 'Ta cần bao nhiêu phần tiểu não?' },
              text: {
                en: 'A woman of 57 had a brain scan because of dizzy spells. It showed that the left half of her cerebellum was almost entirely missing, yet she did manual work without obvious difficulty. Some others born with such a gap do have problems. Perhaps a growing brain can partly make up for it, but nobody knows exactly when and how.',
                vi: 'Một phụ nữ 57 tuổi đi chụp não vì hay chóng mặt. Ảnh chụp cho thấy bà gần như không có nửa trái tiểu não, vậy mà bà vẫn làm công việc tay chân, không gặp khó khăn rõ rệt. Cũng có người sinh ra đã thiếu một phần như vậy và gặp khó khăn. Có lẽ bộ não đang lớn bù đắp được một phần, nhưng chưa ai biết chính xác khi nào và bằng cách nào.',
              },
            },
          ],
        },
      ],
      sources: [CEREBELLUM_REWARD, CEREBELLUM_REWARD_PEOPLE, HALF_A_CEREBELLUM],
    },
  ],
};

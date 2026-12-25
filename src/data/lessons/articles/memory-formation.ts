/**
 * Article of the lesson "How a memory forms". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  BF_PATIENT_HM, FALSE_MEMORIES, FLASHBULB_MEMORIES, RECONSOLIDATION_IN_RATS, RECONSOLIDATION_REPLICATION, SYSTEMS_CONSOLIDATION,
  TEST_ENHANCED_LEARNING, UTH_MEMORY,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'torn-photo',
      title: { en: 'A photo torn into pieces', vi: 'Tấm ảnh bị xé nhỏ' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Here is a small test. Read these words once, then look away and say them aloud: candy, sugar, honey, cake, sour, bitter, chocolate, taste. Was “sweet” one of them?',
            vi: 'Bạn thử một bài kiểm tra nhỏ nhé. Đọc các từ sau một lượt, rồi nhìn đi chỗ khác và nói lại từng từ: kẹo, đường, mật ong, bánh kem, chua, đắng, sô-cô-la, nếm. Trong đó có từ “ngọt” không?',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'It was not. In tests of this kind, usually with a longer list, many people say that it was, because so many of the other words hint at it. That is not a sign of a bad memory. We tend to think of a memory as a photo kept in a drawer. It is more like a photo torn into small pieces, each put in a different drawer. To remember, you piece it together again, and sometimes a piece slips in that was never there.',
            vi: 'Không hề có. Ở những bài kiểm tra kiểu này, thường với danh sách dài hơn, nhiều người bảo là có, vì quá nhiều từ khác gợi tới vị ngọt. Đó không phải dấu hiệu trí nhớ kém. Ta hay nghĩ ký ức như tấm ảnh cất trong ngăn kéo. Thật ra, ký ức giống tấm ảnh bị xé nhỏ, mỗi mảnh cất một ngăn. Khi nhớ lại, bạn ghép các mảnh với nhau, và đôi khi có mảnh vốn không thuộc tấm ảnh ấy lẫn vào.',
          },
        },
      ],
      sources: [UTH_MEMORY],
    },
    {
      id: 'henry',
      title: { en: 'Getting better without knowing it', vi: 'Giỏi lên mà không hay biết' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 1953, 27-year-old Henry Molaison had surgery to calm his severe seizures. The surgeons removed some tissue from both sides of his brain, in the area where the hippocampus lies. The seizures eased, and he still knew scenes from his childhood. But he could hardly form new memories of what happened to him. If he met someone who then left the room, minutes later he did not know they had ever met.',
            vi: 'Năm 1953, Henry Molaison, 27 tuổi, được mổ để làm dịu những cơn co giật nặng. Bác sĩ lấy đi một ít mô ở cả hai bên não, tại khu vực có hồi hải mã. Cơn co giật bớt hẳn, và ông vẫn nhớ những cảnh thời thơ ấu. Nhưng ông gần như không tạo được ký ức mới về những gì mình trải qua. Gặp một người, người ấy ra khỏi phòng, vài phút sau ông đã không biết là mình từng gặp.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Something in him went on learning, though. He practised tracing a pattern while watching his hand in a mirror. Over time he got better at it, yet he could never recall having done it before. So “memory” is not one single thing. Knowing what you did yesterday and knowing how to keep your balance on a bicycle rely on partly different networks.',
            vi: 'Vậy mà ông vẫn học được. Ông tập đồ theo một hình vẽ trong khi nhìn tay mình qua gương. Càng tập ông càng thạo, nhưng lần nào ông cũng không nhớ là mình từng làm. Vậy “trí nhớ” không phải chỉ là một thứ. Nhớ hôm qua mình làm gì và biết giữ thăng bằng trên xe đạp dựa vào những mạng lưới phần nào khác nhau.',
          },
        },
      ],
      sources: [BF_PATIENT_HM, UTH_MEMORY],
    },
    {
      id: 'sea-slug',
      title: { en: 'What a sea slug showed', vi: 'Bài học từ một con sên biển' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'What does a memory leave behind in the brain? Eric Kandel looked for clues in a sea slug with only about 10,000 neurons, some of them very large. After an unpleasant shock, the slug pulls back harder even from a light touch: it has learned to be on guard.',
            vi: 'Ký ức để lại dấu vết gì trong não? Eric Kandel tìm manh mối ở một loài sên biển chỉ có khoảng 10.000 neuron, trong đó có những neuron rất to. Sau một cú điện giật khó chịu, chỉ cần chạm nhẹ là con sên đã co mình mạnh hơn trước: nó đã học được cách đề phòng.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'If this lesson lasts only a short while, chemical changes make existing connections stronger for a time. If it lasts longer, the cells themselves change shape. A day after training, the neurons that sense touch had more branches and more contact points with other neurons. Connections in our own brains also grow stronger or weaker as we learn. If you still know something from this page next week, your brain will have changed a little, too.',
            vi: 'Nếu con sên chỉ nhớ được một lúc, đó là nhờ những thay đổi hoá học làm kết nối sẵn có mạnh lên tạm thời. Nếu nó nhớ lâu hơn, chính hình dạng tế bào thay đổi. Một ngày sau khi tập, các neuron cảm nhận va chạm có nhiều nhánh hơn và nhiều chỗ tiếp xúc với neuron khác hơn. Trong não ta, kết nối cũng mạnh lên hay yếu đi khi ta học. Nếu tuần sau bạn còn nhớ điều gì ở trang này thì não bạn cũng đã thay đổi một chút.',
          },
        },
      ],
      sources: [UTH_MEMORY],
    },
    {
      id: 'sure-and-wrong',
      title: { en: 'Sure, and still wrong', vi: 'Tin chắc mà vẫn sai' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Many people feel that they remember exactly where they were and what they were doing when they heard some shocking news. Within a week of the attacks of 11 September 2001, researchers across the United States asked people how they had found out, then asked again three times over the next ten years. Much was forgotten in the first year, after which the answers settled down. But people stayed very confident all along, and a detail that had changed was more often repeated than put right.',
            vi: 'Nhiều người tin là mình nhớ như in đã ở đâu, làm gì lúc nghe một tin chấn động. Chưa đầy một tuần sau vụ tấn công ngày 11/9/2001, các nhà nghiên cứu ở Mỹ hỏi nhiều người xem họ biết tin ra sao, rồi hỏi lại ba lần trong mười năm. Người ta quên nhiều trong năm đầu, sau đó thì ít thay đổi. Nhưng họ luôn rất tự tin, và chi tiết nào đã nhớ lệch thì thường được lặp lại hơn là sửa cho đúng.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Other people can shift our memories, too. In one experiment, people watched a staged car accident at a stop sign. Those who were later told of a “yield” sign tended to remember seeing one.',
            vi: 'Lời người khác cũng làm ký ức của ta lệch đi. Trong một thí nghiệm, người tham gia xem cảnh dựng về một vụ va chạm xe cạnh biển “dừng lại”. Ai về sau được gợi ý rằng đó là biển “nhường đường” thì thường nhớ là mình đã thấy biển ấy.',
          },
        },
        {
          kind: 'box',
          title: { en: 'Recalling makes memories last', vi: 'Tự nhớ lại thì nhớ lâu hơn' },
          text: {
            en: 'In a study from 2006, students read a short text. Some then read it again; others wrote down what they could recall. Five minutes later, the readers did better. But after two days or a week, those who had tested themselves remembered much more, even though rereading had made the others feel surer.',
            vi: 'Trong một nghiên cứu năm 2006, sinh viên đọc một đoạn văn. Sau đó, có nhóm đọc lại, có nhóm viết ra những gì mình nhớ. Năm phút sau, nhóm đọc lại nhớ tốt hơn. Nhưng sau hai ngày hoặc một tuần, nhóm tự kiểm tra nhớ được nhiều hơn hẳn, dù chính nhóm đọc lại mới là nhóm tự tin hơn.',
          },
        },
      ],
      sources: [FLASHBULB_MEMORIES, FALSE_MEMORIES, TEST_ENHANCED_LEARNING],
    },
    {
      id: 'open-questions',
      title: { en: 'Still being argued about', vi: 'Những điều còn tranh luận' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Do old memories ever leave the hippocampus behind?', vi: 'Ký ức cũ có lúc nào hết cần tới hồi hải mã?' },
              text: {
                en: 'The classic view says that they can, given time. Other researchers think that this holds for the gist, while vivid details of a single event go on needing the hippocampus, however old they are.',
                vi: 'Theo quan niệm kinh điển thì có, miễn là đủ thời gian. Một số nhà nghiên cứu khác cho rằng điều đó chỉ đúng với phần đại ý, còn chi tiết sống động của một sự việc thì vẫn cần hồi hải mã, dù đã lâu tới đâu.',
              },
            },
            {
              lead: { en: 'Does remembering open a memory up to change?', vi: 'Nhớ lại có làm ký ức dễ thay đổi?' },
              text: {
                en: 'In rats, it seems so: a fear they had learned could be weakened by a drug put into the brain right after they were reminded of it. Without the reminder, the drug did nothing. In people, some experiments pointed the same way, but others could not repeat the result.',
                vi: 'Ở chuột thì có vẻ là vậy: đưa một loại thuốc vào não ngay sau khi gợi chuột nhớ lại nỗi sợ đã học thì nỗi sợ ấy yếu đi. Không gợi lại thì thuốc không có tác dụng. Ở người, có thí nghiệm cho kết quả tương tự, nhưng những thí nghiệm khác làm lại thì không thấy.',
              },
            },
          ],
        },
      ],
      sources: [SYSTEMS_CONSOLIDATION, RECONSOLIDATION_IN_RATS, RECONSOLIDATION_REPLICATION],
    },
  ],
};

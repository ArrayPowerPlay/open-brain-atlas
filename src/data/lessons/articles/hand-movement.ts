/**
 * Article of the lesson "Moving your hand". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  BF_MOVEMENT, GRIP_FORCE, GRIP_WITHOUT_FEELING, HAND_KNOB_WHOLE_BODY, HANDWRITING_BCI, HANDWRITING_BCI_NEWS, HANDWRITING_BCI_TEXT,
  MOTOR_CORTEX_NETWORK, PRECENTRAL_MOSAIC, READINESS_POTENTIAL, UTH_MOTOR_UNITS,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'egg-and-suitcase',
      title: { en: 'An egg, then a suitcase', vi: 'Quả trứng và chiếc va li' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The hand that lifts an egg out of its box can also haul a suitcase up the stairs. How does one hand manage both?',
            vi: 'Bàn tay nhón được quả trứng khỏi hộp cũng xách nổi chiếc va li lên cầu thang. Cùng một bàn tay, sao làm được cả hai việc?',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'A muscle is made of many thin fibres, and they work in teams. Each team has one motor neuron, a nerve cell that tells all its fibres to contract at once. In the muscles that move your fingers, a team may have only 10 to 100 fibres. In a thigh muscle it can have a thousand or more. The smaller the teams, the finer the steps in which force can be adjusted.',
            vi: 'Mỗi cơ gồm rất nhiều sợi mảnh, chia thành từng đội. Đứng đầu mỗi đội là một neuron vận động, tế bào thần kinh báo cho mọi sợi trong đội cùng co lại. Ở các cơ cử động ngón tay, một đội có khi chỉ gồm 10 đến 100 sợi. Ở cơ đùi, một đội có thể có cả nghìn sợi trở lên. Đội càng nhỏ thì lực càng chỉnh được từng chút một.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The teams do not all join in together, either. For the egg, small and weak ones are enough. As you need more force, larger teams are added, and each neuron also fires faster. It is like a choir that starts with a few soft voices and lets the powerful ones in last.',
            vi: 'Các đội cũng không vào việc cùng lúc. Với quả trứng, vài đội nhỏ và yếu là đủ. Khi cần thêm lực, các đội lớn hơn mới lần lượt tham gia, và từng neuron cũng phát xung nhanh hơn. Giống một dàn hợp xướng mở đầu bằng vài giọng khẽ, còn những giọng khoẻ nhất vào sau cùng.',
          },
        },
      ],
      sources: [UTH_MOTOR_UNITS],
    },
    {
      id: 'grip',
      title: { en: 'Fingers that see it coming', vi: 'Những ngón tay biết đoán trước' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Raise a full glass quickly and it pulls harder on your fingers. You do not wait for it to slip: your grip tightens along with the movement, because the brain has learned roughly how heavy and how slippery such things are. When the guess is wrong, for instance because a box turns out to be nearly empty, you have to adjust on the way.',
            vi: 'Khi bạn nhấc nhanh một ly nước đầy, chiếc ly kéo các ngón tay xuống mạnh hơn. Bạn không đợi ly tuột mới giữ: tay siết chặt thêm ngay cùng lúc với động tác, vì não đã học được những vật như vậy nặng và trơn cỡ nào. Khi đoán sai, chẳng hạn chiếc hộp hoá ra gần như rỗng, bạn phải chỉnh lại giữa chừng.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'What does the skin add? Researchers have tested this by numbing people’s fingers with an anaesthetic. The grip still tightened at the right moment, but people no longer matched it well to the object and used more force than they needed. So the timing can come from prediction, while touch helps you to be gentle.',
            vi: 'Vậy làn da góp gì? Các nhà nghiên cứu đã thử gây tê ngón tay người tham gia. Tay vẫn siết đúng lúc, nhưng lực không còn vừa với đồ vật nữa: họ bóp mạnh hơn mức cần thiết. Như vậy, siết lúc nào thì có thể nhờ đoán trước, còn xúc giác giúp bạn nhẹ tay.',
          },
        },
      ],
      sources: [GRIP_FORCE, GRIP_WITHOUT_FEELING, BF_MOVEMENT],
    },
    {
      id: 'handwriting',
      title: { en: 'Writing with a paralysed hand', vi: 'Viết chữ bằng bàn tay đã liệt' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'What happens to the command if it can no longer reach the hand? A man of 65, paralysed from the neck down after a spinal cord injury, helped to find out. Surgeons placed two tiny sensors in an area of his brain linked with moving his right arm and hand.',
            vi: 'Nếu lệnh không tới được bàn tay nữa thì sao? Một người đàn ông 65 tuổi, liệt từ cổ xuống vì chấn thương tuỷ sống, đã giúp trả lời câu hỏi này. Bác sĩ đặt hai cảm biến tí hon vào một vùng não gắn với cử động cánh tay và bàn tay phải của ông.',
          },
        },
        {
          kind: 'box',
          title: { en: 'Ninety characters a minute', vi: 'Chín mươi ký tự mỗi phút' },
          text: {
            en: 'He tried to write letters by hand, as if holding a pen. The hand could no longer write, yet years after the injury the neurons still produced a different pattern for each letter. A computer learned to recognise these patterns and put the letters on a screen. He reached about 90 characters a minute, not far behind what people his age manage on a smartphone. The study, published in 2021, involved only this one person.',
            vi: 'Ông cố viết từng chữ cái, như thể đang cầm bút. Bàn tay không còn viết được nữa, nhưng nhiều năm sau chấn thương, các neuron vẫn tạo ra một kiểu tín hiệu riêng cho mỗi chữ. Máy tính học cách nhận ra những kiểu ấy rồi hiện chữ lên màn hình. Ông viết được khoảng 90 ký tự mỗi phút, chậm hơn không nhiều so với người cùng tuổi gõ trên điện thoại. Nghiên cứu này công bố năm 2021 và mới làm với một mình ông.',
          },
        },
      ],
      sources: [HANDWRITING_BCI_NEWS, HANDWRITING_BCI_TEXT, HANDWRITING_BCI],
    },
    {
      id: 'map',
      title: { en: 'The hand’s place on the map', vi: 'Chỗ của bàn tay trên bản đồ não' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'From the 1930s on, the surgeon Wilder Penfield touched patients’ brains with a weak electric current during operations and noted what moved. Out of this came the famous drawing of a little person stretched along the motor cortex, from the foot at the top to the mouth at the bottom.',
            vi: 'Từ thập niên 1930, trong các ca mổ, bác sĩ Wilder Penfield dùng dòng điện nhẹ chạm vào não bệnh nhân rồi ghi lại bộ phận nào cử động. Từ đó có bức vẽ nổi tiếng: một hình người tí hon nằm dọc vỏ não vận động, bàn chân ở trên cùng, miệng ở dưới.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The real map is less tidy. In people with paralysis, researchers listened in on a “hand” spot in the premotor cortex, which helps prepare movements and lies partly on this same fold of the brain. Its neurons also responded when people tried to move the face, the head or a leg. Curling the toes even looked partly like closing the hand. In 2026, a larger study of eight people found the same kind of mixing, though the order in the old drawing still roughly showed. One idea is that such shared patterns make it easier to carry a skill over from one limb to another.',
            vi: 'Bản đồ thật không gọn gàng như vậy. Ở những người bị liệt, các nhà nghiên cứu ghi tín hiệu tại một vùng “bàn tay” thuộc vỏ não tiền vận động, phần giúp chuẩn bị động tác và cũng nằm một phần trên nếp não này. Neuron ở đó đáp lại cả khi người tham gia cố cử động mặt, đầu hay chân. Tín hiệu lúc co ngón chân còn có phần giống lúc nắm tay. Năm 2026, một nghiên cứu lớn hơn trên tám người cũng thấy sự pha trộn như vậy, dù thứ tự trong bức vẽ cũ vẫn hiện ra đại khái. Có giả thuyết cho rằng nhờ những kiểu tín hiệu chung ấy, kỹ năng dễ chuyển từ chi này sang chi khác hơn.',
          },
        },
      ],
      sources: [MOTOR_CORTEX_NETWORK, HAND_KNOB_WHOLE_BODY, PRECENTRAL_MOSAIC, 'uth-motor-cortex'],
    },
    {
      id: 'who-decides',
      title: { en: 'When did you decide to move?', vi: 'Bạn quyết định cử động từ lúc nào?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In the 1980s, Benjamin Libet asked people to bend a finger or wrist whenever they liked and to note, on a fast clock, when they first felt the urge. On average, the urge came about a fifth of a second before the movement. But a slow electrical signal on the scalp had begun to build up even earlier. Many concluded that the brain decides before we do.',
            vi: 'Vào thập niên 1980, Benjamin Libet cho người tham gia gập ngón tay hoặc cổ tay lúc nào tuỳ thích, rồi nhìn đồng hồ quay nhanh để nhớ xem mình muốn cử động từ lúc nào. Tính trung bình, ý muốn đến trước động tác khoảng một phần năm giây. Nhưng một tín hiệu điện trên da đầu đã tăng dần từ trước đó nữa. Nhiều người kết luận rằng não quyết định trước cả ta.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'There is another reading. Brain activity is always drifting up and down. If nothing presses you to move, you may simply tend to move when it happens to drift up far enough. Average many such moments and you get a slow rise, even though no decision had been made at its start. The debate goes on. And bending a finger on a whim tells us little about choices we weigh for days.',
            vi: 'Nhưng cũng có cách hiểu khác. Hoạt động của não lúc nào cũng trồi sụt. Khi không có gì thúc giục, có thể bạn chỉ hay cử động đúng lúc hoạt động ấy tình cờ dâng đủ cao. Lấy trung bình nhiều lần như thế sẽ ra một đường tăng dần, dù ở đầu đường chưa hề có quyết định nào. Chuyện này còn đang tranh luận. Vả lại, gập ngón tay tuỳ hứng cũng không nói được nhiều về những lựa chọn mà ta cân nhắc nhiều ngày.',
          },
        },
      ],
      sources: [READINESS_POTENTIAL],
    },
  ],
};

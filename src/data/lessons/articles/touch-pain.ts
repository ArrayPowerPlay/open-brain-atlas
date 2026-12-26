/**
 * Article of the lesson "Touch and pain". Every source was read before writing;
 * docs/link-check.md tells how much of each page.
 */
import {
  BF_TOUCH, GATE_REVIEW, GATE_SIMULATION, GATE_THEORY_50, PAIN_SIGNATURE, PLACEBO_META, PLACEBO_SPINAL, REJECTION_AND_PAIN,
  S1_AND_PAIN, TOUCH_GENE, TOUCH_GENE_NEWS, UTH_PAIN_MODULATION, UTH_PAIN_PRINCIPLES, UTH_TOUCH,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'two-points',
      title: { en: 'One point or two?', vi: 'Một điểm hay hai điểm?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Close your eyes and ask a friend to touch your fingertip gently with two blunt pencils held close together. You will probably feel both of them. Now try the same thing on your back. The two points melt into one, unless they are several centimetres apart.',
            vi: 'Bạn hãy nhắm mắt lại, nhờ một người bạn chạm nhẹ hai đầu bút chì đã cùn, đặt sát nhau, vào đầu ngón tay mình. Nhiều khả năng bạn thấy rõ hai điểm. Giờ thử lại ở lưng: hai điểm nhập thành một, trừ khi chúng cách nhau vài xentimét.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Your fingertips are crowded with sensors, while on your back they are few and far between. There are several kinds, too. Some fire only when something changes, such as when a hair bends or a phone buzzes. Others keep reporting for as long as something presses on you. Together they help your brain tell whether you are holding an egg or a stone.',
            vi: 'Đầu ngón tay có cảm biến dày đặc, còn ở lưng thì thưa thớt. Cảm biến cũng có nhiều loại. Có loại chỉ lên tiếng khi có gì đó thay đổi, như lúc một sợi lông bị uốn cong hay điện thoại rung. Có loại báo tin suốt khi còn vật đè lên da. Nhờ gộp các tin ấy, não dễ nhận ra bạn đang cầm quả trứng hay hòn đá.',
          },
        },
      ],
      sources: [BF_TOUCH, UTH_TOUCH],
    },
    {
      id: 'separate-lines',
      title: { en: 'Touch and pain take separate lines', vi: 'Chạm và đau đi hai đường dây riêng' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Is pain just a very strong touch? Two young patients, whose story was published in 2016, suggest that it is not. Both had been born with changes in a gene called PIEZO2, which some cells need to turn pressure into an electrical signal.',
            vi: 'Phải chăng đau chỉ là chạm thật mạnh? Câu chuyện của hai bệnh nhân trẻ, công bố năm 2016, gợi ý là không phải. Cả hai sinh ra đã có biến đổi ở gen PIEZO2, gen giúp một số tế bào đổi lực ép thành tín hiệu điện.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'When two small tips were pressed against their palms, they could not tell whether it was one or two. With their eyes covered, they staggered as they walked, because they could hardly sense where their own limbs were. Yet they felt pain, itch and temperature normally, and they could still feel a brush on hairy skin. So pain is not simply touch with the volume turned up. The body has several lines that work side by side.',
            vi: 'Khi có hai đầu nhỏ ấn vào lòng bàn tay, họ không phân biệt được là một hay hai. Khi bị bịt mắt, họ đi loạng choạng vì khó cảm nhận được tay chân mình đang ở đâu. Vậy mà họ vẫn thấy đau, ngứa, nóng lạnh như thường, và vẫn cảm nhận được chiếc cọ quét trên vùng da có lông. Vậy đau không phải là cảm giác chạm được vặn to lên. Cơ thể có nhiều đường dây chạy song song.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Pain itself also arrives along more than one line. When you stub your toe, a sharp sting comes at once, and a dull ache follows. The fast nerve fibres carry their message at 5 to 40\u00a0metres a second, the slow ones at no more than about 2. Over the long way from your foot, that difference is big enough to feel.',
            vi: 'Ngay cả cơn đau cũng tới theo nhiều đường. Khi bạn vấp ngón chân, cơn đau nhói tới liền, rồi mới tới đau âm ỉ. Sợi thần kinh nhanh đưa tin với tốc độ 5 đến 40\u00a0mét mỗi giây, sợi chậm nhiều nhất cũng chỉ khoảng 2\u00a0mét. Đường từ bàn chân lên khá dài, nên khoảng chênh ấy đủ để bạn nhận ra.',
          },
        },
      ],
      sources: [TOUCH_GENE_NEWS, TOUCH_GENE, UTH_PAIN_PRINCIPLES],
    },
    {
      id: 'rub-it',
      title: { en: 'Why you rub a bumped elbow', vi: 'Vì sao va khuỷu tay thì ta xoa?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You bang your elbow on a table and rub it before you have even thought about it. In 1965, Ronald Melzack and Patrick Wall offered an explanation for why that might help. They proposed that the spinal cord has a kind of gate. Harmless touch helps to close it, so that fewer pain signals get through to the brain. Later experiments showed that some details were wrong, but also that touch really can weaken pain signals in the spinal cord.',
            vi: 'Bạn va khuỷu tay vào bàn, chưa kịp nghĩ gì đã đưa tay lên xoa. Năm 1965, Ronald Melzack và Patrick Wall đưa ra một cách giải thích vì sao làm vậy có thể đỡ đau. Theo họ, trong tuỷ sống có một thứ giống như cánh cổng. Cảm giác chạm vô hại góp phần khép cổng lại, nên ít tín hiệu đau lọt lên não hơn. Các thí nghiệm về sau cho thấy mô hình này có chi tiết chưa đúng, nhưng cảm giác chạm quả thật có thể làm yếu tín hiệu đau ở tuỷ sống.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The brain can push on this gate as well. That may be one reason why soldiers or athletes sometimes say that they felt the pain of an injury only when the battle or the match was over.',
            vi: 'Não cũng có thể đẩy cánh cổng này. Đó có thể là một lý do khiến có những người lính hay vận động viên kể rằng tới khi trận đánh hay trận đấu kết thúc, họ mới thấy vết thương đau.',
          },
        },
      ],
      sources: [UTH_PAIN_MODULATION, GATE_THEORY_50, GATE_SIMULATION, GATE_REVIEW],
    },
    {
      id: 'expectation',
      title: { en: 'What you expect changes what you feel', vi: 'Điều bạn chờ đợi làm đổi điều bạn cảm thấy' },
      blocks: [
        {
          kind: 'box',
          title: { en: 'A cream with no medicine in it', vi: 'Loại kem không có thuốc' },
          text: {
            en: 'In a typical experiment, volunteers receive the same painful heat twice: once as usual, and once after a treatment they believe will ease pain. In fact, it is often just an ordinary cream. Many report less pain with the cream. When researchers pooled the brain scans of 603 healthy people from 20 studies of this kind, activity linked to pain had fallen as well, a little and in many places. In 2009, one team saw a drop even in the spinal cord.',
            vi: 'Trong một thí nghiệm điển hình, người tham gia chịu cùng một mức nóng gây đau hai lần: một lần bình thường, một lần sau khi dùng thứ mà họ tin là giúp giảm đau. Thật ra, đó thường chỉ là kem bôi thông thường. Nhiều người nói họ bớt đau khi có bôi kem. Khi gộp ảnh chụp não của 603 người khoẻ mạnh từ 20 nghiên cứu kiểu này, người ta thấy hoạt động liên quan tới đau cũng giảm, giảm ít nhưng ở nhiều nơi. Năm 2009, một nhóm nghiên cứu còn thấy hoạt động giảm ngay ở tuỷ sống.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'This does not mean that the pain was imaginary. It means that the skin alone does not decide how much something hurts. The brain weighs the signals against what it knows and expects, and the result is what you really feel.',
            vi: 'Điều đó không có nghĩa là cơn đau do tưởng tượng mà ra. Chỉ là cơn đau không do riêng làn da quyết định. Não cân nhắc tín hiệu cùng với điều mình biết và chờ đợi, và kết quả chính là cảm giác có thật của bạn.',
          },
        },
      ],
      sources: [PLACEBO_META, PLACEBO_SPINAL, UTH_PAIN_MODULATION],
    },
    {
      id: 'open-questions',
      title: { en: 'Pain still raises questions', vi: 'Cơn đau vẫn còn nhiều câu hỏi' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Can a scan show how much it hurts?', vi: 'Chụp não có biết bạn đau tới đâu?' },
              text: {
                en: 'Only in part. In a study published in 2013, a pattern of activity across many regions told painful heat from harmless warmth very well in healthy volunteers. But it was less good at telling physical pain from social pain, such as the hurt of being rejected by someone you love. For pain that lasts, doctors still mainly have to ask.',
                vi: 'Chỉ được một phần. Trong một nghiên cứu công bố năm 2013, kiểu hoạt động trải trên nhiều vùng não giúp phân biệt khá chính xác giữa nóng gây đau và ấm vô hại ở người khoẻ mạnh. Nhưng khi phải phân biệt đau thể xác với nỗi đau tình cảm, như khi bị người mình yêu chối bỏ, thì kém hơn. Với những cơn đau kéo dài, cách chính để biết vẫn là hỏi người đang đau.',
              },
            },
            {
              lead: { en: 'What does the map of the body do in pain?', vi: 'Bản đồ cơ thể trên não làm gì khi ta đau?' },
              text: {
                en: 'The somatosensory cortex clearly matters for touch. How much it adds to the feeling of pain is still debated.',
                vi: 'Vỏ não cảm giác thân thể rõ ràng quan trọng với cảm giác chạm. Còn vùng này góp bao nhiêu vào cơn đau thì vẫn đang tranh luận.',
              },
            },
            {
              lead: { en: 'Why do the effects of expectation vary so much?', vi: 'Vì sao tác động của kỳ vọng khi nhiều khi ít?' },
              text: {
                en: 'Results vary a good deal from study to study, perhaps because several mechanisms are at work.',
                vi: 'Kết quả khác nhau khá nhiều giữa các nghiên cứu, có lẽ vì có nhiều cơ chế cùng tác động.',
              },
            },
          ],
        },
      ],
      sources: [PAIN_SIGNATURE, REJECTION_AND_PAIN, S1_AND_PAIN, PLACEBO_META],
    },
  ],
};

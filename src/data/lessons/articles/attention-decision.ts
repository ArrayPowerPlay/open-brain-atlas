/**
 * Article of the lesson "Attention and choice". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  BF_ATTENTION, BF_DECISIONS, GORILLA_AGAIN, GORILLA_RADIOLOGISTS, MARSHMALLOW_ADULTS, MARSHMALLOW_REPLICATION, MARSHMALLOW_SAME_DATA,
  MARSHMALLOW_TRUST, MOVING_DOTS, MULTITASKING_TRAINING, OWN_NAME, RATIONAL_SNACKING, TWO_TASKS_BOTTLENECK,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'gorilla',
      title: { en: 'Missing a gorilla', vi: 'Không thấy con khỉ đột' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Until you read this sentence, you were probably not aware of the clothes touching your skin. The signals were there; your attention was somewhere else. How much can slip past us in this way?',
            vi: 'Trước khi đọc câu này, chắc bạn không để ý quần áo đang chạm vào da mình. Tín hiệu vẫn có đó, chỉ là bạn đang chú ý tới chuyện khác. Ta có thể bỏ sót tới mức nào theo kiểu ấy?',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In a famous experiment, people watched a video of two teams passing balls and counted the passes of one team. In the middle of the game, someone in a gorilla suit walked in, thumped their chest and left. The gorilla was in full view for nine seconds, yet only half of the viewers noticed it. Asked beforehand, 90\u00a0percent of people think that they would.',
            vi: 'Trong một thí nghiệm nổi tiếng, người tham gia xem đoạn phim có hai đội chuyền bóng và đếm số lần chuyền của một đội. Giữa chừng, một người mặc đồ khỉ đột đi vào, đấm ngực rồi đi ra. Khỉ đột hiện rõ trên màn hình suốt chín giây, vậy mà chỉ một nửa người xem nhận ra. Còn nếu hỏi trước thì 90% tin là mình sẽ thấy.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Experts are not immune. When 24 radiologists searched lung scans for small lumps, 83\u00a0percent missed a picture of a gorilla that had been added to one of the scans. Most of those who missed it had looked straight at the spot. Pointing your eyes at something is not the same as noticing it.',
            vi: 'Chuyên gia cũng không ngoại lệ. Khi 24 bác sĩ chẩn đoán hình ảnh tìm những nốt nhỏ trên ảnh chụp phổi, 83% không thấy hình con khỉ đột được ghép vào một ảnh. Phần lớn người bỏ sót đã nhìn thẳng vào đúng chỗ đó. Đưa mắt nhìn chưa chắc đã là nhận ra.',
          },
        },
      ],
      sources: [BF_ATTENTION, GORILLA_AGAIN, GORILLA_RADIOLOGISTS],
    },
    {
      id: 'own-name',
      title: { en: 'Your name in the noise', vi: 'Nghe thấy tên mình giữa đám đông' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'At a noisy party you follow one voice and let the rest blur together. Then someone across the room says your name, and off goes your attention. Does this always happen? In 1995, 34 students were asked to listen to one message and ignore another in which their own name came up. Only about a third remembered hearing it. Those who did lost the thread of the message they were meant to follow, just for a moment.',
            vi: 'Ở một bữa tiệc ồn ào, bạn nghe theo một giọng nói, còn lại chỉ là tiếng rì rầm. Rồi ai đó phía bên kia phòng nhắc tên bạn, thế là bạn chú ý sang đó. Có phải lúc nào cũng vậy không? Năm 1995, 34 sinh viên được yêu cầu nghe một đoạn lời nói và bỏ ngoài tai một đoạn khác, trong đó có tên của chính họ. Chỉ khoảng một phần ba nhớ là đã nghe thấy tên mình. Chính những người này bị xao nhãng khỏi đoạn cần nghe, dù chỉ trong chốc lát.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So attention does not shut a door on everything else. Some things still get through, but not reliably.',
            vi: 'Vậy chú ý không phải là đóng sập cửa với mọi thứ còn lại. Vẫn có thứ lọt vào, chỉ là không chắc lần nào cũng lọt.',
          },
        },
      ],
      sources: [OWN_NAME],
    },
    {
      id: 'two-things',
      title: { en: 'Two things at once', vi: 'Làm hai việc cùng lúc' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You are answering a message when somebody asks you a question. “Sorry, what was that?” When two tasks each need a decision, the second usually has to wait until the first is dealt with, like two people at a door wide enough for one. Brain scans point to areas in the frontal lobe as one place where this queue forms.',
            vi: 'Bạn đang trả lời tin nhắn thì có người hỏi chuyện. “Xin lỗi, bạn vừa nói gì?” Khi hai việc đều cần ta quyết định, việc thứ hai thường phải đợi việc thứ nhất xong đã, như hai người cùng tới một cánh cửa chỉ vừa một người. Ảnh chụp não cho thấy một số vùng ở thuỳ trán có thể là nơi các việc phải xếp hàng như vậy.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Practice helps. In a study of 100 people, those who trained two tasks together got better at doing both, and the brain’s activity patterns for the two tasks became more distinct. Still, do not expect too much: brain training in general mostly improves the very tasks that people train.',
            vi: 'Luyện tập thì có ích. Trong một nghiên cứu với 100 người, những ai tập làm chung hai việc thì về sau làm cả hai tốt hơn, và hoạt động của não ứng với hai việc ấy cũng tách bạch hơn. Nhưng cũng đừng kỳ vọng quá: nhìn chung, luyện não chủ yếu giúp ta giỏi hơn ở chính việc đã luyện.',
          },
        },
      ],
      sources: [TWO_TASKS_BOTTLENECK, MULTITASKING_TRAINING, 'simons-brain-training'],
    },
    {
      id: 'tipping-scale',
      title: { en: 'A decision builds up', vi: 'Quyết định lớn dần lên' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'What does a decision look like inside the brain? Researchers showed two monkeys a cloud of moving dots. Was it drifting one way or the other? The monkeys answered with a glance. Meanwhile the activity of certain neurons in the parietal lobe came to foretell the monkey’s answer more and more reliably, and it changed faster when the movement was clear. It was as if grains were being dropped onto a pair of scales until one side sank.',
            vi: 'Bên trong não, một quyết định trông ra sao? Các nhà nghiên cứu cho hai con khỉ xem một đám chấm chuyển động. Đám chấm trôi về phía này hay phía kia? Khỉ trả lời bằng cách đưa mắt nhìn. Trong lúc đó, hoạt động của một số neuron ở thuỳ đỉnh ngày càng cho biết trước con khỉ sẽ trả lời ra sao, và thay đổi nhanh hơn nếu chuyển động rõ. Cứ như có ai thả dần từng hạt lên hai đĩa cân cho tới khi một bên trĩu xuống.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'That was a very simple choice. In daily life we also weigh what matters to us. When people turn down a little money now to get more later, for example, the outer side of the prefrontal cortex is more active.',
            vi: 'Đó là một lựa chọn rất đơn giản. Hằng ngày, ta còn phải cân nhắc điều gì quan trọng với mình. Chẳng hạn, khi một người từ chối một ít tiền ngay bây giờ để về sau nhận nhiều hơn, mặt ngoài của vỏ não trước trán hoạt động mạnh hơn.',
          },
        },
      ],
      sources: [MOVING_DOTS, BF_DECISIONS],
    },
    {
      id: 'marshmallow',
      title: { en: 'Can one marshmallow tell the future?', vi: 'Một viên kẹo có đoán được tương lai?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'A child sits in front of a marshmallow: eat it now, or wait and get two? A well-known study from 1990 linked longer waiting with doing better as a teenager. In 2018, others looked again, mainly at children whose mothers had not finished college. The link was only half as strong, and it shrank much further once family background and early abilities were taken into account.',
            vi: 'Một đứa trẻ ngồi trước viên kẹo dẻo: ăn ngay, hay đợi để được hai viên? Một nghiên cứu nổi tiếng năm 1990 cho thấy trẻ đợi được lâu hơn thì tới tuổi thiếu niên cũng khá hơn về nhiều mặt. Năm 2018, một nhóm khác xem lại, chủ yếu với trẻ có mẹ chưa học xong đại học. Mối liên hệ chỉ còn bằng một nửa, và giảm nhiều nữa khi tính tới hoàn cảnh gia đình và khả năng lúc nhỏ.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In 2020, another team went through the same data and did find some links with later behaviour, though it traced these more to the support around a child than to self-control. In 2024, a study of 702 people found that the test they took as small children did not reliably predict their lives at 26.',
            vi: 'Năm 2020, một nhóm nữa phân tích lại đúng dữ liệu ấy và vẫn thấy vài mối liên hệ với hành vi về sau, nhưng cho rằng đó là nhờ trẻ được người xung quanh nâng đỡ, hơn là nhờ khả năng tự kiềm chế. Năm 2024, một nghiên cứu với 702 người thấy rằng bài thử họ làm hồi nhỏ không cho biết chắc họ sẽ sống ra sao ở tuổi 26.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'What the test measures is not settled, either. In a small experiment with 28 children, those who had just seen an adult keep a promise waited 12\u00a0minutes on average. Those who had just been let down waited only three. Perhaps grabbing the sweet is not always weak will. If you cannot count on the second one, it may be the sensible choice.',
            vi: 'Bài thử này đo điều gì cũng chưa ngã ngũ. Trong một thí nghiệm nhỏ với 28 trẻ, những em vừa thấy người lớn giữ lời hứa đợi được trung bình 12\u00a0phút. Những em vừa bị thất hứa chỉ đợi ba phút. Có lẽ ăn ngay không phải lúc nào cũng là thiếu ý chí. Nếu không chắc có viên thứ hai, ăn luôn có khi lại là lựa chọn hợp lý.',
          },
        },
      ],
      sources: [MARSHMALLOW_REPLICATION, MARSHMALLOW_SAME_DATA, MARSHMALLOW_ADULTS, RATIONAL_SNACKING, MARSHMALLOW_TRUST],
    },
  ],
};

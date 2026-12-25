/**
 * Article of the lesson "Reflex: faster than thought". Every source was read before writing;
 * docs/link-check.md tells how much of each page.
 */
import {
  ARM_REFLEX_ADAPTS, ARM_REFLEX_FIXED, REFLEX_TRAINING, SHERRINGTON_NOBEL, UTH_INTRO, UTH_REFLEXES,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'hand-first',
      title: { en: 'Your hand does not wait for you', vi: 'Tay bạn không đợi bạn' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You reach for a pan on the stove, and the handle is far too hot. By the time you think “ouch!”, your hand has already let go.',
            vi: 'Bạn với tay cầm chiếc chảo trên bếp, không ngờ cán chảo nóng rẫy. Lúc bạn kịp nghĩ “ối!” thì tay đã buông ra rồi.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The time is saved on the route. If your hand had to wait for a decision, the signal would first have to climb to the brain and reach your awareness, and an order would have to come all the way back. The spinal cord, the thick cord of nerve tissue inside your backbone, can answer on the spot. It works like a guard at a factory gate: the guard shuts the gate at once and phones the manager at the same time.',
            vi: 'Nhanh được như vậy là nhờ đường đi ngắn. Nếu tay phải đợi bạn quyết định, tín hiệu sẽ phải lên tới não, bạn phải nhận ra có chuyện, rồi lệnh mới đi ngược trở xuống. Còn tuỷ sống, dải mô thần kinh nằm trong cột sống, có thể đáp lại ngay tại chỗ. Giống như người gác cổng nhà máy: thấy nguy là đóng cổng liền, vừa đóng vừa gọi báo giám đốc.',
          },
        },
      ],
      sources: [UTH_REFLEXES],
    },
    {
      id: 'both-legs',
      title: { en: 'One tack, two legs', vi: 'Giẫm phải đinh, hai chân cùng làm việc' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Pulling away is more than one muscle twitching. Suppose you step on a tack with your right foot. The knee and the hip bend together to lift the whole leg. But that leg was holding you up! So part of the signal crosses to the other side of the spinal cord and makes the left leg straighten, and you stay on your feet.',
            vi: 'Rụt lại không chỉ là một cơ giật lên. Giả sử bạn giẫm chân phải lên một chiếc đinh ghim. Đầu gối và hông cùng gập để nhấc cả chân lên. Nhưng chân ấy đang đỡ cơ thể bạn! Vì vậy, một phần tín hiệu chạy sang bên kia tuỷ sống, làm chân trái duỗi thẳng ra, nhờ thế bạn không ngã.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'How much can the spinal cord manage without the brain? In his 1932 Nobel lecture, Charles Sherrington described cats and dogs whose spinal cord had been cut off from the brain. When the animals were held upright with their hind legs hanging free, the legs began to step: one bent while the other stretched, then the other way round.',
            vi: 'Không có não, tuỷ sống làm được tới đâu? Trong bài diễn thuyết nhận giải Nobel năm 1932, Charles Sherrington kể về những con mèo và chó có tuỷ sống đã bị cắt rời khỏi não. Khi được giữ thẳng người cho hai chân sau buông thõng, hai chân ấy bắt đầu bước: chân này co thì chân kia duỗi, rồi đổi lại.',
          },
        },
      ],
      sources: [UTH_REFLEXES, SHERRINGTON_NOBEL],
    },
    {
      id: 'knee-tap',
      title: { en: 'The tap below the knee', vi: 'Cái gõ dưới đầu gối' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You may know another reflex from the doctor’s surgery. A small hammer taps just below your knee, and your lower leg kicks. The tap gives the muscle at the front of the thigh a sudden stretch, and the muscle answers by shortening.',
            vi: 'Có thể bạn từng gặp một phản xạ khác ở phòng khám. Bác sĩ lấy chiếc búa nhỏ gõ ngay dưới đầu gối, thế là cẳng chân bạn đá lên. Cú gõ làm cơ phía trước đùi bị kéo giãn đột ngột, và cơ đáp lại bằng cách co lại.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'This loop is even shorter than the one for the hot pan. The sensory neuron passes its message straight to the motor neuron, the cell that makes the muscle contract, with no other neuron in between. Only the branch that quietens the opposite muscle needs a go-between.',
            vi: 'Vòng này còn ngắn hơn vòng của chiếc chảo nóng. Neuron cảm giác báo thẳng cho neuron vận động, tế bào ra lệnh cho cơ co, không cần neuron nào đứng giữa. Chỉ nhánh làm cơ phía đối diện thả lỏng mới cần neuron trung gian.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'You do not have it just for check-ups. If somebody puts a full jug on the tray you are carrying, your arm muscles are stretched and pull back before the tray can drop far. When you stand and begin to sway, the same kind of reflex helps to steady you.',
            vi: 'Phản xạ này không phải sinh ra để đi khám. Bạn đang bưng khay mà có người đặt thêm bình nước đầy lên, cơ tay bị kéo giãn sẽ co lại ngay nên khay không tụt xuống nhiều. Khi bạn đứng mà người bắt đầu nghiêng, cũng kiểu phản xạ ấy giúp bạn đứng vững.',
          },
        },
      ],
      sources: [UTH_REFLEXES, UTH_INTRO],
    },
    {
      id: 'training',
      title: { en: 'The manager can change the rules', vi: 'Giám đốc có thể đổi quy định' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The guard at the gate also takes instructions. Say you touch an iron to find out whether it is hot: your hand may jump back too early. Or say a dish turns hot while you are carrying dinner to the table: you may hold on until you have put it down. In both cases, signals from the brain have changed how easily the reflex starts.',
            vi: 'Người gác cổng cũng nghe lời dặn. Chẳng hạn, bạn chạm thử xem bàn ủi có nóng không: tay có thể giật lại quá sớm. Hoặc bạn đang bưng đồ ăn ra bàn mà đĩa nóng dần lên: bạn có thể cố giữ cho tới lúc đặt xuống. Ở cả hai trường hợp, tín hiệu từ não đã làm phản xạ dễ hoặc khó xảy ra hơn.',
          },
        },
        {
          kind: 'box',
          title: { en: 'Can a reflex be trained?', vi: 'Phản xạ có luyện được không?' },
          text: {
            en: 'In a study published in 1983, monkeys were rewarded whenever a stretch reflex in the arm came out stronger than a set level, or, in others, weaker. Over days and weeks, the reflex moved the right way in 10 of 11 monkeys. Later, people watched a screen that showed whether a similar reflex in the calf had hit the target. In about four out of five, it slowly changed as well.',
            vi: 'Trong một nghiên cứu công bố năm 1983, khỉ được thưởng mỗi khi phản xạ kéo giãn ở tay mạnh hơn một mức định sẵn; với một số con khác thì phải yếu hơn. Qua nhiều ngày, nhiều tuần, phản xạ thay đổi đúng hướng ở 10 trên 11 con. Về sau, người tham gia nhìn màn hình để biết một phản xạ tương tự ở bắp chân đã đạt mức hay chưa. Ở khoảng bốn phần năm số người, phản xạ này cũng dần thay đổi.',
          },
        },
      ],
      sources: [UTH_REFLEXES, REFLEX_TRAINING],
    },
    {
      id: 'open-questions',
      title: { en: 'Simple, but not fully explained', vi: 'Đơn giản mà vẫn chưa hiểu hết' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Even such short loops still hold puzzles:',
            vi: 'Mạch ngắn như vậy mà vẫn còn điều khó hiểu:',
          },
        },
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Does the reflex suit the position of your arm?', vi: 'Phản xạ có tuỳ theo tư thế của tay?' },
              text: {
                en: 'In two small studies, people kept their arm at rest while a finger received short, painful electric pulses. In one of them, the direction of the pull changed with the position of the arm. In the other, with ten people and five positions, the muscles responded in much the same way each time.',
                vi: 'Hai nghiên cứu nhỏ kích điện gây đau ở ngón tay khi người tham gia để yên cánh tay. Trong một nghiên cứu, hướng rụt tay thay đổi theo tư thế. Trong nghiên cứu kia, với mười người và năm tư thế, các cơ lần nào cũng phản ứng gần như nhau.',
              },
            },
            {
              lead: { en: 'Where is a trained reflex stored?', vi: 'Phản xạ đã luyện được giữ ở đâu?' },
              text: {
                en: 'Not in one place, it seems. In animals, training leaves traces in the spinal cord, but also in the brain, and the change in the cord does not last without the brain’s help. How all these changes fit together is still being worked out.',
                vi: 'Có vẻ không chỉ ở một nơi. Ở động vật, việc luyện để lại dấu vết trong tuỷ sống và cả trong não; thiếu não hỗ trợ thì thay đổi ở tuỷ sống không giữ được lâu. Các thay đổi ấy khớp với nhau ra sao thì người ta vẫn đang tìm hiểu.',
              },
            },
          ],
        },
      ],
      sources: [ARM_REFLEX_FIXED, ARM_REFLEX_ADAPTS, REFLEX_TRAINING],
    },
  ],
};

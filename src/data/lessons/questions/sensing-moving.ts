/**
 * Five chapter-end understanding questions for Chapter 3 ("Sensing and moving").
 * Every fact and explanation is grounded strictly in the text of:
 * reflex-arc.ts, touch-pain.ts, vision.ts, hearing-speech.ts, and cerebellum-learning.ts.
 */
import { defineChapterQuestions } from './schema.ts';

export const sensingMovingQuestions = defineChapterQuestions([
  {
    id: 'sm-reflex-timing',
    chapterId: 'sensing-moving',
    sceneId: 'reflex-arc',
    phaseId: 'pain-later',
    prompt: {
      en: 'You touch something hot. Why does your hand start to pull back before you feel any pain?',
      vi: 'Bạn chạm tay vào vật nóng. Vì sao tay bắt đầu rụt lại trước khi bạn thấy đau?',
    },
    options: [
      {
        id: 'brain-first',
        text: {
          en: 'The brain orders the hand to move first and lets the pain through once it is safe',
          vi: 'Não ra lệnh rụt tay trước, đợi tay an toàn rồi mới cho cơn đau đi qua',
        },
      },
      {
        id: 'spinal-shortcut',
        text: {
          en: 'A short pathway in the spinal cord moves the arm before the brain has made you feel the pain',
          vi: 'Một mạch ngắn ở tuỷ sống làm cánh tay cử động trước khi não kịp cho bạn cảm thấy đau',
        },
      },
      {
        id: 'skin-ignores-pain',
        text: {
          en: 'The skin first sends a signal for touch, and detects the heat only after the arm has moved',
          vi: 'Da báo cảm giác chạm trước, tới khi cánh tay cử động xong mới phát hiện ra nóng',
        },
      },
      {
        id: 'extensor-pulls',
        text: {
          en: 'The signal has to pass through the arm muscles before it can enter the spinal cord',
          vi: 'Tín hiệu phải đi qua các cơ ở cánh tay trước rồi mới vào được tuỷ sống',
        },
      },
    ],
    answer: 'spinal-shortcut',
    explanation: {
      en: 'The reflex runs through interneurons in the spinal cord and straight out to the arm muscles. Another branch climbs to the brain, and you feel the pain only once your hand is already moving.',
      vi: 'Phản xạ đi qua neuron trung gian ở tuỷ sống rồi ra thẳng các cơ ở tay. Một nhánh khác đi lên não, nên khi tay đã bắt đầu rụt lại bạn mới thấy đau.',
    },
  },
  {
    id: 'sm-pain-two-waves',
    chapterId: 'sensing-moving',
    sceneId: 'touch-pain',
    phaseId: 'pain',
    prompt: {
      en: 'A thorn pricks your hand. You feel a sharp pain at once, and a dull ache a little later. Why?',
      vi: 'Gai đâm vào tay. Bạn thấy đau nhói ngay, một lúc sau mới đau âm ỉ. Vì sao vậy?',
    },
    options: [
      {
        id: 'only-one-fibre',
        text: {
          en: 'A single kind of fibre sends the same signal twice, more slowly the second time',
          vi: 'Cùng một loại sợi gửi tín hiệu hai lần, lần thứ hai chậm hơn',
        },
      },
      {
        id: 'midbrain-waits',
        text: {
          en: 'The midbrain holds back half of the signal until the touch has been felt',
          vi: 'Não giữa giữ lại một nửa tín hiệu cho tới khi ta cảm nhận được cú chạm',
        },
      },
      {
        id: 'myelin-vs-bare',
        text: {
          en: 'Two kinds of fibre carry the news, and those with myelin are faster',
          vi: 'Có hai loại sợi cùng báo tin, loại có myelin nhanh hơn',
        },
      },
      {
        id: 'cross-delay',
        text: {
          en: 'Half of the signal stays in the hand until the thorn has been pulled out',
          vi: 'Một nửa tín hiệu nằm lại ở bàn tay cho tới khi rút gai ra',
        },
      },
    ],
    answer: 'myelin-vs-bare',
    explanation: {
      en: 'Pain comes in two waves. Fibres wrapped in myelin bring the quick, sharp pain; bare fibres are slower and bring the dull ache.',
      vi: 'Cơn đau tới thành hai đợt. Sợi bọc myelin báo cơn đau nhói rất nhanh, còn sợi trần chậm hơn và báo cơn đau âm ỉ.',
    },
  },
  {
    id: 'sm-vision-chiasm',
    chapterId: 'sensing-moving',
    sceneId: 'vision',
    phaseId: 'chiasm',
    prompt: {
      en: 'Where the two optic nerves meet, only some of the fibres cross to the other side. What is the result?',
      vi: 'Ở chỗ hai dây thần kinh thị giác gặp nhau, chỉ một phần sợi bắt chéo sang bên kia. Kết quả là gì?',
    },
    options: [
      {
        id: 'one-eye-one-half',
        text: {
          en: 'Each half of the brain gets the whole view, but only from the opposite eye',
          vi: 'Mỗi nửa não nhận cả khung cảnh, nhưng chỉ từ mắt ở phía đối diện',
        },
      },
      {
        id: 'colour-and-movement',
        text: {
          en: 'One half of the brain gets the colours, the other half gets the movement',
          vi: 'Một nửa não nhận màu sắc, nửa não còn lại nhận chuyển động',
        },
      },
      {
        id: 'both-same-side',
        text: {
          en: 'Each half of the brain gets its own side of the view, from both eyes',
          vi: 'Mỗi nửa não nhận nửa khung cảnh ở cùng bên với mình, từ cả hai mắt',
        },
      },
      {
        id: 'opposite-view',
        text: {
          en: 'Each half of the brain gets the opposite side of the view, from both eyes',
          vi: 'Mỗi nửa não nhận nửa khung cảnh ở phía đối diện, từ cả hai mắt',
        },
      },
    ],
    answer: 'opposite-view',
    explanation: {
      en: 'Each eye sees both halves of the view. Because some fibres cross, what both eyes see on the left ends up in the right half of the brain, and the other way round.',
      vi: 'Mắt nào cũng thấy cả hai nửa khung cảnh. Nhờ một phần sợi bắt chéo, những gì hai mắt thấy ở bên trái sẽ tới nửa não phải, và ngược lại.',
    },
  },
  {
    id: 'sm-hearing-both-sides',
    chapterId: 'sensing-moving',
    sceneId: 'hearing-speech',
    phaseId: 'both-sides',
    prompt: {
      en: 'You wear only the left earbud. Where do the signals from your left ear end up in the cortex?',
      vi: 'Bạn chỉ đeo tai nghe bên trái. Tín hiệu từ tai trái sẽ lên tới đâu ở vỏ não?',
    },
    options: [
      {
        id: 'both-temporal',
        text: {
          en: 'In both temporal lobes, because only part of the fibres cross over',
          vi: 'Cả hai thuỳ thái dương, vì chỉ một phần sợi bắt chéo',
        },
      },
      {
        id: 'right-only',
        text: {
          en: 'Only in the right temporal lobe, because all the fibres cross over',
          vi: 'Chỉ thuỳ thái dương phải, vì toàn bộ sợi đều bắt chéo',
        },
      },
      {
        id: 'left-only',
        text: {
          en: 'Only in the left temporal lobe, because none of the fibres cross over',
          vi: 'Chỉ thuỳ thái dương trái, vì không có sợi nào bắt chéo',
        },
      },
      {
        id: 'straight-to-frontal',
        text: {
          en: 'Only in the left frontal lobe, because that is where speech is handled',
          vi: 'Chỉ thuỳ trán trái, vì lời nói được xử lý ở đó',
        },
      },
    ],
    answer: 'both-temporal',
    explanation: {
      en: 'In the brainstem, some fibres from the left ear stay on their side and many cross. The signals then pass the midbrain and thalamus and reach the auditory cortex in both temporal lobes.',
      vi: 'Ở thân não, một số sợi từ tai trái ở lại cùng bên, nhiều sợi bắt chéo. Tín hiệu đi tiếp qua não giữa và đồi thị, rồi tới vỏ não thính giác ở cả hai thuỳ thái dương.',
    },
  },
  {
    id: 'sm-cerebellum-correction',
    chapterId: 'sensing-moving',
    sceneId: 'cerebellum-learning',
    phaseId: 'correct',
    prompt: {
      en: 'Your first throw misses. How does the cerebellum help the next one land closer?',
      vi: 'Lượt ném đầu của bạn bị trượt. Tiểu não giúp lượt sau gần đích hơn bằng cách nào?',
    },
    options: [
      {
        id: 'starts-directly',
        text: {
          en: 'It starts the next throw itself, with a command straight to the arm muscles',
          vi: 'Tự khởi động lượt ném sau, gửi lệnh thẳng tới các cơ ở cánh tay',
        },
      },
      {
        id: 'stops-cortex',
        text: {
          en: 'It takes over from the motor cortex, which is no longer needed for the throw',
          vi: 'Làm thay vỏ não vận động, vì lượt ném sau không cần tới vùng này nữa',
        },
      },
      {
        id: 'sends-corrections',
        text: {
          en: 'It sends corrections through the thalamus to the motor cortex',
          vi: 'Gửi tín hiệu điều chỉnh qua đồi thị về vỏ não vận động',
        },
      },
    ],
    answer: 'sends-corrections',
    explanation: {
      en: 'The cerebellum does not start the movement; it sends corrections through the thalamus to the motor cortex, so the next throw can land closer. Other regions, such as the basal ganglia, play their part too.',
      vi: 'Tiểu não không phát lệnh cử động, mà gửi tín hiệu điều chỉnh qua đồi thị về vỏ não vận động để lượt sau gần đích hơn. Hạch nền và nhiều vùng khác cũng góp phần.',
    },
  },
]);

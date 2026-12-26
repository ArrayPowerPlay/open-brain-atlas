/**
 * Quiz questions about the cerebellum and the three parts of the brainstem: five per region, two easy, two medium
 * and one hard.
 */
import {
  AUTONOMIC_CONTROL,
  DESCENDING_PATHWAYS,
  RESPIRATORY_CONTROL,
  SLEEP_AND_WAKEFULNESS,
  SOMATOSENSORY_PROCESSES,
  VISUAL_PATHWAYS,
} from '../../regions/content/sources.ts';
import { regionOptions, type FunctionQuestion } from '../schema.ts';
import { LOCKED_IN_SYNDROME, PERIAQUEDUCTAL_GRAY } from '../sources.ts';

export const brainstemCerebellumQuestions: readonly FunctionQuestion[] = [
  // Cerebellum
  {
    id: 'cerebellum-tucked-under',
    prompt: {
      en: 'Which part lies low at the back of the head, tucked under the occipital lobe, with many fine folds packed close together?',
      vi: 'Phần nào nằm thấp phía sau đầu, nép dưới thuỳ chẩm và có rất nhiều nếp gấp nhỏ xếp sát nhau?',
    },
    options: regionOptions('cerebellum', 'medulla', 'temporal-lobe', 'hypothalamus'),
    answer: 'cerebellum',
    explanation: {
      en: 'The cerebellum, or “little brain”, sits behind the brainstem. Like the cerebrum it is deeply folded and has two halves.',
      vi: 'Tiểu não, đúng nghĩa là “não nhỏ”, nằm phía sau thân não. Giống đại não, tiểu não có nếp gấp sâu và chia làm hai nửa.',
    },
    regionId: 'cerebellum',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks', 'uth-cerebellum'],
  },
  {
    id: 'cerebellum-riding-a-bike',
    prompt: {
      en: 'To stay upright on a bike, you make countless small corrections. Which of these areas contributes most to that fine balance and timing?',
      vi: 'Đi xe đạp, bạn phải chỉnh người từng chút một liên tục để không ngã. Vùng nào dưới đây góp phần nhiều nhất vào việc giữ thăng bằng và canh nhịp khéo léo đó?',
    },
    options: regionOptions('cerebellum', 'hippocampus', 'amygdala', 'occipital-lobe'),
    answer: 'cerebellum',
    explanation: {
      en: 'The cerebellum compares what the body is doing with what was planned and helps adjust the commands. It does not start the movements itself.',
      vi: 'Tiểu não so việc cơ thể đang làm với điều đã định, rồi giúp chỉnh lại mệnh lệnh. Còn cử động thì không bắt đầu từ đây.',
    },
    regionId: 'cerebellum',
    difficulty: 1,
    sources: ['uth-cerebellum'],
  },
  {
    id: 'cerebellum-shifted-glasses',
    prompt: {
      en: 'People throw balls while wearing glasses that shift their view. Most miss at first, then adapt. Damage to which of these areas makes adapting much harder?',
      vi: 'Người ta ném bóng trong khi đeo loại kính làm lệch hình ảnh. Lúc đầu phần lớn ném trượt, rồi quen dần. Tổn thương vùng nào dưới đây khiến việc làm quen khó hơn nhiều?',
    },
    options: regionOptions('cerebellum', 'hippocampus', 'insula', 'amygdala'),
    answer: 'cerebellum',
    explanation: {
      en: 'In the experiment, people with cerebellar damage kept missing to the same side. The cerebellum helps correct movements from one try to the next.',
      vi: 'Trong thí nghiệm, người bị tổn thương tiểu não cứ ném lệch mãi về một phía. Tiểu não giúp ta sửa cử động từ lần này sang lần sau.',
    },
    regionId: 'cerebellum',
    difficulty: 2,
    sources: ['uth-cerebellum'],
  },
  {
    id: 'cerebellum-most-neurons',
    prompt: {
      en: 'Which part takes up only about a tenth of the brain’s volume but holds more than half of its neurons?',
      vi: 'Phần nào chỉ chiếm khoảng một phần mười thể tích não nhưng chứa hơn một nửa số neuron?',
    },
    options: regionOptions('cerebellum', 'frontal-lobe', 'thalamus', 'basal-ganglia'),
    answer: 'cerebellum',
    explanation: {
      en: 'The cerebellum is very densely packed with neurons. Size alone says little about how many neurons a region has, and a count alone says little about how important it is.',
      vi: 'Neuron ở tiểu não nằm dày đặc. Chỉ nhìn kích thước thì khó biết một vùng có bao nhiêu neuron, và chỉ nhìn số lượng cũng không nói được vùng đó quan trọng tới đâu.',
    },
    regionId: 'cerebellum',
    difficulty: 2,
    sources: ['uth-cerebellum', 'brainfacts-brain-landmarks'],
  },
  {
    id: 'cerebellum-same-side',
    prompt: {
      en: 'Only the right half of the cerebellum is damaged. Where do clumsy movements mainly appear?',
      vi: 'Chỉ nửa phải của tiểu não bị tổn thương. Cử động trở nên vụng về chủ yếu ở đâu?',
    },
    options: [
      { id: 'right-side', text: { en: 'On the right side of the body', vi: 'Ở nửa người bên phải' } },
      { id: 'left-side', text: { en: 'On the left side of the body', vi: 'Ở nửa người bên trái' } },
      { id: 'both-equally', text: { en: 'On both sides to the same degree', vi: 'Ở cả hai bên, mức độ như nhau' } },
      { id: 'face-only', text: { en: 'In the face, but not in the limbs', vi: 'Ở mặt, còn tay chân thì không' } },
    ],
    answer: 'right-side',
    explanation: {
      en: 'Each half of the cerebellum works with the same side of the body. That differs from the motor cortex, which mainly works with the opposite side.',
      vi: 'Mỗi nửa tiểu não làm việc với nửa người cùng bên. Điều này khác với vỏ não vận động, vốn chủ yếu làm việc với nửa người đối diện.',
    },
    regionId: 'cerebellum',
    difficulty: 3,
    sources: ['uth-cerebellum'],
  },

  // Midbrain
  {
    id: 'midbrain-top-of-brainstem',
    prompt: {
      en: 'Which part is the uppermost and smallest section of the brainstem, sitting between the thalamus and the pons?',
      vi: 'Phần nào là đoạn trên cùng và nhỏ nhất của thân não, nằm giữa đồi thị và cầu não?',
    },
    options: regionOptions('midbrain', 'medulla', 'cerebellum', 'hippocampus'),
    answer: 'midbrain',
    explanation: {
      en: 'From top to bottom, the brainstem is made up of the midbrain, the pons and the medulla. The midbrain is only about 2\u00a0cm long.',
      vi: 'Từ trên xuống, thân não gồm não giữa, cầu não và hành não. Não giữa chỉ dài khoảng 2\u00a0cm.',
    },
    regionId: 'midbrain',
    difficulty: 1,
    sources: ['uth-nervous-system-overview'],
  },
  {
    id: 'midbrain-flash-of-movement',
    prompt: {
      en: 'Something flashes at the edge of your view, and your eyes jump to it before you think. Which of these areas takes part in this quick turn?',
      vi: 'Có gì đó loé lên ở rìa tầm nhìn, và mắt bạn liếc sang ngay trước khi kịp nghĩ. Vùng nào dưới đây tham gia vào phản ứng nhanh này?',
    },
    options: regionOptions('midbrain', 'hippocampus', 'corpus-callosum', 'medulla'),
    answer: 'midbrain',
    explanation: {
      en: 'On the back of the midbrain are small bumps called the colliculi. They take part in quick reactions to sights and sounds, and in moving the eyes.',
      vi: 'Ở mặt sau não giữa có những gò nhỏ. Chúng tham gia vào các phản ứng nhanh với hình ảnh, âm thanh và vào việc di chuyển mắt.',
    },
    regionId: 'midbrain',
    difficulty: 1,
    sources: [VISUAL_PATHWAYS, 'brainfacts-brain-landmarks'],
  },
  {
    id: 'midbrain-pupils-shrink',
    prompt: {
      en: 'You step into bright sunlight, and your pupils shrink at once. Which of these areas helps control this reflex?',
      vi: 'Bạn bước ra nắng gắt và đồng tử co lại ngay. Vùng nào dưới đây góp phần điều khiển phản xạ này?',
    },
    options: regionOptions('midbrain', 'occipital-lobe', 'cerebellum', 'hippocampus'),
    answer: 'midbrain',
    explanation: {
      en: 'Some fibres from the eyes go straight to a small area in the midbrain that controls this light reflex. The occipital lobe handles what you see, but the reflex uses a separate route.',
      vi: 'Một số sợi từ mắt đi thẳng tới một vùng nhỏ ở não giữa, nơi điều khiển phản xạ với ánh sáng này. Thuỳ chẩm xử lý những gì bạn thấy, còn phản xạ thì đi đường riêng.',
    },
    regionId: 'midbrain',
    difficulty: 2,
    sources: [VISUAL_PATHWAYS],
  },
  {
    id: 'midbrain-dopamine-source',
    prompt: {
      en: 'The basal ganglia need dopamine to help movements get started. In which of these areas are many of the cells that send it?',
      vi: 'Hạch nền cần dopamine để giúp cử động bắt đầu. Nhiều tế bào gửi dopamine tới đó nằm ở vùng nào dưới đây?',
    },
    options: regionOptions('midbrain', 'medulla', 'cerebellum', 'occipital-lobe'),
    answer: 'midbrain',
    explanation: {
      en: 'They lie in the substantia nigra, near the front of the midbrain. The loss of these cells is a main cause of the movement problems in Parkinson’s disease.',
      vi: 'Các tế bào này nằm ở chất đen, gần phía trước của não giữa. Trong bệnh Parkinson, chúng mất dần, và đó là nguyên nhân chính khiến người bệnh khó cử động.',
    },
    regionId: 'midbrain',
    difficulty: 2,
    sources: ['uth-basal-ganglia'],
  },
  {
    id: 'midbrain-gray-around-channel',
    prompt: {
      en: 'Grey matter around the channel between the third and fourth ventricles helps dampen pain and takes part in freezing or fleeing. Where is it?',
      vi: 'Quanh ống dẫn nối não thất ba với não thất bốn có một lớp chất xám giúp làm dịu cơn đau, và tham gia khi ta đứng im hay bỏ chạy vì gặp nguy hiểm. Lớp chất xám này nằm ở đâu?',
    },
    options: regionOptions('midbrain', 'medulla', 'insula', 'amygdala'),
    answer: 'midbrain',
    explanation: {
      en: 'This is the periaqueductal gray, and the channel runs through the midbrain. The insula and the amygdala also take part in pain or defence, but they lie elsewhere. Much of the detail comes from animal studies.',
      vi: 'Đây là chất xám quanh cống não, và ống dẫn này chạy xuyên qua não giữa. Thuỳ đảo và hạch hạnh nhân cũng tham gia khi ta đau hay tự vệ, nhưng nằm ở chỗ khác. Nhiều chi tiết đến từ nghiên cứu trên động vật.',
    },
    regionId: 'midbrain',
    difficulty: 3,
    sources: [PERIAQUEDUCTAL_GRAY, 'uth-nervous-system-overview', 'brainfacts-anatomy-of-emotions'],
  },

  // Pons
  {
    id: 'pons-middle-bulge',
    prompt: {
      en: 'Which part is the bulging middle section of the brainstem, with the cerebellum right behind it?',
      vi: 'Phần nào là đoạn phình ra ở giữa thân não, có tiểu não nằm ngay phía sau?',
    },
    options: regionOptions('pons', 'midbrain', 'medulla', 'thalamus'),
    answer: 'pons',
    explanation: {
      en: 'The pons sits between the midbrain above and the medulla below. Thick bundles of fibres connect it with the cerebellum behind it.',
      vi: 'Cầu não nằm giữa não giữa ở trên và hành não ở dưới. Có những bó sợi dày nối cầu não với tiểu não phía sau.',
    },
    regionId: 'pons',
    difficulty: 1,
    sources: ['uth-nervous-system-overview'],
  },
  {
    id: 'pons-brainstem-parts',
    prompt: { en: 'Which three parts make up the brainstem?', vi: 'Thân não gồm ba phần nào?' },
    options: [
      { id: 'midbrain-pons-medulla', text: { en: 'Midbrain, pons and medulla', vi: 'Não giữa, cầu não và hành não' } },
      { id: 'thalamus-pons-cerebellum', text: { en: 'Thalamus, pons and cerebellum', vi: 'Đồi thị, cầu não và tiểu não' } },
      { id: 'midbrain-amygdala-medulla', text: { en: 'Midbrain, amygdala and medulla', vi: 'Não giữa, hạch hạnh nhân và hành não' } },
      { id: 'insula-pons-hippocampus', text: { en: 'Insula, pons and hippocampus', vi: 'Thuỳ đảo, cầu não và hồi hải mã' } },
    ],
    answer: 'midbrain-pons-medulla',
    explanation: {
      en: 'The midbrain is at the top, the pons in the middle and the medulla at the bottom, where it meets the spinal cord. The cerebellum is attached behind but does not count as part of the brainstem.',
      vi: 'Não giữa ở trên cùng, cầu não ở giữa, hành não ở dưới cùng, nơi nối với tuỷ sống. Tiểu não gắn ở phía sau nhưng không được tính là một phần của thân não.',
    },
    regionId: 'pons',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks'],
  },
  {
    id: 'pons-relay-to-cerebellum',
    prompt: {
      en: 'You reach for a light switch, and a copy of the plan travels from the cortex to the cerebellum. Which of these areas passes many of these messages on?',
      vi: 'Bạn với tay bật đèn, và một bản sao của kế hoạch cử động đi từ vỏ não sang tiểu não. Nhiều tín hiệu trong số đó được chuyển tiếp ở vùng nào dưới đây?',
    },
    options: regionOptions('pons', 'hippocampus', 'amygdala', 'corpus-callosum'),
    answer: 'pons',
    explanation: {
      en: 'Cells in the pons receive the messages from the cortex. Their fibres then cross to the opposite side of the cerebellum, which helps fine-tune the movement.',
      vi: 'Các tế bào ở cầu não nhận tín hiệu từ vỏ não. Sợi của chúng bắt chéo sang phía bên kia của tiểu não, nơi giúp cử động chính xác hơn.',
    },
    regionId: 'pons',
    difficulty: 2,
    sources: ['uth-nervous-system-overview', 'uth-cerebellum'],
  },
  {
    id: 'pons-limp-while-dreaming',
    prompt: {
      en: 'During REM sleep, when we often dream, most of your muscles go limp, so you do not act out your dreams. Cells in which of these areas help cause this?',
      vi: 'Trong giấc ngủ REM, lúc ta hay mơ, phần lớn cơ bắp mềm ra nên bạn không cử động theo giấc mơ. Tế bào ở vùng nào dưới đây góp phần gây ra điều này?',
    },
    options: regionOptions('pons', 'motor-cortex', 'hippocampus', 'occipital-lobe'),
    answer: 'pons',
    explanation: {
      en: 'Cells in the pons act through connections with the medulla and spinal cord to quieten the muscles. When this system fails, people may move or act out dreams while asleep.',
      vi: 'Các tế bào ở cầu não làm cơ bắp lặng đi, thông qua kết nối với hành não và tuỷ sống. Khi hệ thống này trục trặc, người ta có thể cử động theo giấc mơ trong lúc ngủ.',
    },
    regionId: 'pons',
    difficulty: 2,
    sources: [SLEEP_AND_WAKEFULNESS],
  },
  {
    id: 'pons-locked-in',
    prompt: {
      en: 'Rarely, a stroke leaves a person awake and aware but able to move little more than the eyes. The front of which of these areas is most often affected?',
      vi: 'Có trường hợp hiếm gặp: sau đột quỵ, người bệnh vẫn tỉnh, vẫn biết mọi thứ quanh mình nhưng gần như chỉ cử động được mắt. Phần trước của vùng nào dưới đây thường bị ảnh hưởng nhất?',
    },
    options: regionOptions('pons', 'cerebellum', 'thalamus', 'frontal-lobe'),
    answer: 'pons',
    explanation: {
      en: 'Major movement pathways from the cortex to the body run through the front of the pons. This is called locked-in syndrome, and many people living with it report a good quality of life.',
      vi: 'Những đường vận động lớn từ vỏ não xuống cơ thể chạy qua phần trước cầu não. Đây là hội chứng khoá trong, và nhiều người mắc hội chứng này cho biết họ thấy chất lượng cuộc sống của mình tốt.',
    },
    regionId: 'pons',
    difficulty: 3,
    sources: [LOCKED_IN_SYNDROME],
  },

  // Medulla
  {
    id: 'medulla-meets-spinal-cord',
    prompt: {
      en: 'Which part is the lowest section of the brainstem and continues directly as the spinal cord?',
      vi: 'Phần nào là đoạn thấp nhất của thân não và nối liền với tuỷ sống?',
    },
    options: regionOptions('medulla', 'pons', 'midbrain', 'cerebellum'),
    answer: 'medulla',
    explanation: {
      en: 'The medulla lies below the pons and becomes the spinal cord at about the opening in the base of the skull. Pathways between the brain and the body run through it.',
      vi: 'Hành não nằm dưới cầu não, và tới khoảng ngang lỗ dưới đáy hộp sọ thì nối thành tuỷ sống. Các đường dẫn giữa não và cơ thể chạy qua đây.',
    },
    regionId: 'medulla',
    difficulty: 1,
    sources: ['uth-nervous-system-overview', 'brainfacts-brain-landmarks'],
  },
  {
    id: 'medulla-breathing-asleep',
    prompt: {
      en: 'You are fast asleep, yet you keep breathing steadily. Which of these areas helps most to generate the basic rhythm?',
      vi: 'Bạn ngủ say mà vẫn thở đều. Vùng nào dưới đây góp phần nhiều nhất vào việc tạo ra nhịp thở cơ bản?',
    },
    options: regionOptions('medulla', 'occipital-lobe', 'hippocampus', 'basal-ganglia'),
    answer: 'medulla',
    explanation: {
      en: 'Groups of cells in the medulla help produce the breathing rhythm without any conscious effort. Other parts of the brainstem, such as the pons, help shape it.',
      vi: 'Các nhóm tế bào ở hành não góp phần tạo ra nhịp thở mà bạn không cần để tâm. Những phần khác của thân não, như cầu não, giúp điều chỉnh nhịp này.',
    },
    regionId: 'medulla',
    difficulty: 1,
    sources: [RESPIRATORY_CONTROL],
  },
  {
    id: 'medulla-crossing-fibres',
    prompt: {
      en: 'Each half of the brain mainly controls the opposite side of the body. Where do about 90% of the fibres of the main movement pathway cross over?',
      vi: 'Mỗi nửa não chủ yếu điều khiển nửa người đối diện. Khoảng 90% số sợi của đường vận động chính bắt chéo ở đâu?',
    },
    options: regionOptions('medulla', 'corpus-callosum', 'thalamus', 'cerebellum'),
    answer: 'medulla',
    explanation: {
      en: 'These fibres cross near the lower end of the medulla on their way to the spinal cord. The corpus callosum links the two halves of the brain with each other, not with the body.',
      vi: 'Các sợi này bắt chéo gần đầu dưới của hành não, trên đường xuống tuỷ sống. Thể chai thì nối hai nửa não với nhau chứ không nối não với cơ thể.',
    },
    regionId: 'medulla',
    difficulty: 2,
    sources: [DESCENDING_PATHWAYS, 'uth-nervous-system-overview'],
  },
  {
    id: 'medulla-blood-pressure',
    prompt: {
      en: 'You stand up, and your body quickly adjusts your blood pressure without you noticing. Which of these areas takes part in this kind of automatic control?',
      vi: 'Bạn đứng dậy, và cơ thể nhanh chóng chỉnh lại huyết áp mà bạn không hay biết. Vùng nào dưới đây tham gia vào kiểu điều khiển tự động này?',
    },
    options: regionOptions('medulla', 'occipital-lobe', 'corpus-callosum', 'motor-cortex'),
    answer: 'medulla',
    explanation: {
      en: 'The medulla belongs to a network that adjusts the heart and blood vessels from moment to moment. The hypothalamus and emotion-related areas can influence it as well.',
      vi: 'Hành não thuộc một mạng lưới điều chỉnh tim và mạch máu trong từng khoảnh khắc. Vùng dưới đồi và những vùng liên quan tới cảm xúc cũng có thể tác động tới hành não.',
    },
    regionId: 'medulla',
    difficulty: 2,
    sources: [AUTONOMIC_CONTROL, 'uth-nervous-system-overview'],
  },
  {
    id: 'medulla-odd-pattern',
    prompt: {
      en: 'After a small stroke in the medulla, a person cannot feel heat or pain on the left of the face and the right of the body. How can that be?',
      vi: 'Sau một cơn đột quỵ nhỏ ở hành não, một người không cảm thấy nóng hay đau ở mặt bên trái và ở nửa thân bên phải. Sao lại như vậy?',
    },
    options: [
      {
        id: 'packed-pathways',
        text: {
          en: 'Crossed and uncrossed pathways lie close together there',
          vi: 'Đường dẫn đã bắt chéo và chưa bắt chéo nằm sát nhau ở đó',
        },
      },
      {
        id: 'two-strokes',
        text: {
          en: 'There must have been a second stroke in the other half of the brain',
          vi: 'Chắc chắn phải có thêm một cơn đột quỵ ở nửa não bên kia',
        },
      },
      {
        id: 'odd-supply',
        text: { en: 'The medulla only serves the left of the face and the right of the body', vi: 'Hành não chỉ phụ trách mặt bên trái và nửa thân bên phải' },
      },
      {
        id: 'same-crossing',
        text: { en: 'Pathways from the face and the body all cross at one point', vi: 'Đường dẫn từ mặt và từ thân đều bắt chéo ở cùng một chỗ' },
      },
    ],
    answer: 'packed-pathways',
    explanation: {
      en: 'Pain and temperature signals from the body have already crossed over before they reach the medulla, while those from the face have not yet. So one small injury can affect opposite sides.',
      vi: 'Tín hiệu đau và nóng lạnh từ thân mình đã bắt chéo trước khi tới hành não, còn tín hiệu từ mặt thì chưa. Vì vậy một tổn thương nhỏ có thể ảnh hưởng tới hai bên khác nhau.',
    },
    regionId: 'medulla',
    difficulty: 3,
    sources: [SOMATOSENSORY_PROCESSES],
  },
];

/**
 * Written content of the regions in the brainstem and cerebellum layer.
 */
import type { RegionContent } from '../schema.ts';
import {
  AUTONOMIC_CONTROL,
  DESCENDING_PATHWAYS,
  MAPPING_THE_BRAIN,
  RESPIRATORY_CONTROL,
  SLEEP_AND_WAKEFULNESS,
  SOMATOSENSORY_PROCESSES,
  VISUAL_PATHWAYS,
} from './sources.ts';

export const brainstemCerebellumContent: readonly RegionContent[] = [
  {
    id: 'cerebellum',
    location: {
      en: 'At the back of the head, low down, tucked under the occipital lobe and behind the brainstem. Its surface has many fine, tightly packed folds.',
      vi: 'Phía sau đầu, ở dưới thấp, nép dưới thuỳ chẩm và sau thân não. Bề mặt có rất nhiều nếp gấp nhỏ xếp sát nhau.',
    },
    summary: {
      en: 'The cerebellum helps make movements smooth, balanced and well timed, and helps you improve with practice.',
      vi: 'Tiểu não giúp cử động mượt, cân bằng, đúng nhịp, và giúp bạn tiến bộ khi luyện tập.',
    },
    functions: {
      en: [
        'Coordinates the timing and force of muscles during a movement.',
        'Helps with balance and posture.',
        'Corrects errors, so that skills improve with practice.',
        'Also contributes to some aspects of language, thinking and social understanding.',
      ],
      vi: [
        'Phối hợp thời điểm và lực của các cơ khi cử động.',
        'Giúp giữ thăng bằng và tư thế.',
        'Sửa sai số, nhờ đó kỹ năng tốt lên khi luyện tập.',
        'Còn góp phần vào một số khía cạnh của ngôn ngữ, suy nghĩ và hiểu người khác.',
      ],
    },
    basics: {
      en: [
        'The cerebellum does not start movements. It compares what your body is doing with what was planned, using signals from the senses and from the cortex, and helps adjust the commands. Many of the cortex’s messages reach it through the pons.',
        'In one experiment, people threw balls while wearing glasses that shifted their view. They missed at first, then adapted. People with cerebellar damage did not adapt in the same way.',
        'Damage can make walking unsteady, movements jerky, or a hand tremble more as it nears a target. Unlike with the cerebral cortex, the effects appear on the same side of the body as the damage.',
        'It takes up about a tenth of the brain’s volume, yet holds more than half of its neurons. Its role beyond movement is a young and active field, and some findings are still preliminary.',
      ],
      vi: [
        'Tiểu não không phải nơi khởi động cử động. Nó so sánh việc cơ thể đang làm với điều đã định, dựa vào tín hiệu từ giác quan và vỏ não, rồi giúp chỉnh lại mệnh lệnh. Nhiều thông tin từ vỏ não tới đây qua cầu não.',
        'Trong một thí nghiệm, người tham gia ném bóng khi đeo kính làm lệch hình ảnh. Lúc đầu họ ném trượt, sau đó quen dần. Người bị tổn thương tiểu não thì không thích nghi được như vậy.',
        'Tổn thương có thể khiến đi đứng loạng choạng, cử động giật cục, hoặc tay run mạnh hơn khi gần chạm tới vật. Khác với vỏ đại não, ảnh hưởng xuất hiện ở cùng bên cơ thể với bên bị tổn thương.',
        'Tiểu não chiếm khoảng một phần mười thể tích não nhưng chứa hơn một nửa số neuron. Vai trò ngoài vận động là hướng nghiên cứu còn mới và sôi động, và một số kết quả mới chỉ là bước đầu.',
      ],
    },
    sources: [
      'uth-cerebellum',
      'brainfacts-brain-landmarks',
      {
        title: 'Consensus Paper: Cerebellum and Social Cognition',
        publisher: 'The Cerebellum (Van Overwalle et al., 2020)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7588399/',
      },
    ],
    furtherReading: ['uth-cerebellum', 'brainfacts-brain-landmarks'],
  },
  {
    id: 'midbrain',
    location: {
      en: 'The top and smallest part of the brainstem, about 2 cm long. It sits just below the thalamus and above the pons.',
      vi: 'Phần trên cùng và nhỏ nhất của thân não, dài khoảng 2 cm. Nó nằm ngay dưới đồi thị và trên cầu não.',
    },
    summary: {
      en: 'The midbrain helps you turn towards sights and sounds, and sends out dopamine that other areas use.',
      vi: 'Não giữa giúp bạn hướng về hình ảnh, âm thanh, và gửi dopamine tới một số vùng khác.',
    },
    functions: {
      en: [
        'Helps control eye movements and the size of the pupils.',
        'Takes part in quick reactions to sights and sounds.',
        'Sends dopamine to the basal ganglia, which supports movement and learning.',
        'Contributes to pain control, defensive reactions and wakefulness.',
      ],
      vi: [
        'Góp phần điều khiển chuyển động mắt và kích thước đồng tử.',
        'Tham gia phản ứng nhanh với hình ảnh và âm thanh.',
        'Gửi dopamine tới hạch nền, hỗ trợ vận động và học tập.',
        'Góp phần kiểm soát đau, phản ứng tự vệ và giữ tỉnh táo.',
      ],
    },
    basics: {
      en: [
        'A door slams and you flinch and look round before you have time to think. Four small bumps on the back of the midbrain take part in reactions like this. They handle visual and sound signals, and also pass sound signals on to the thalamus.',
        'Near the front lies the substantia nigra. Many of its cells send dopamine to the basal ganglia, and losing them is a main cause of the movement problems in Parkinson’s disease.',
        'Around the central channel is an area called the periaqueductal gray. It helps dampen pain and takes part in defensive reactions such as freezing or fleeing. Much of the detail comes from animal studies.',
      ],
      vi: [
        'Cửa đóng sầm, bạn giật mình và quay lại trước khi kịp nghĩ. Bốn gò nhỏ ở mặt sau não giữa tham gia những phản ứng như thế. Chúng xử lý tín hiệu hình ảnh và âm thanh, đồng thời chuyển tín hiệu âm thanh lên đồi thị.',
        'Gần phía trước là chất đen. Nhiều tế bào ở đây gửi dopamine tới hạch nền, và việc mất chúng là nguyên nhân chính gây khó khăn vận động trong bệnh Parkinson.',
        'Quanh ống dẫn ở giữa là vùng chất xám quanh cống não. Vùng này giúp làm dịu cơn đau và tham gia phản ứng tự vệ như đứng im hay bỏ chạy. Nhiều chi tiết đến từ nghiên cứu trên động vật.',
      ],
    },
    note: {
      en: 'On the model the brainstem is one continuous shape cut into three parts, and inner structures such as the substantia nigra are not marked. The real borders are not flat planes.',
      vi: 'Trên mô hình, thân não là một khối liền được cắt thành ba phần, và các cấu trúc bên trong như chất đen không được đánh dấu. Ranh giới thật không phải mặt phẳng.',
    },
    sources: [
      'uth-nervous-system-overview',
      MAPPING_THE_BRAIN,
      VISUAL_PATHWAYS,
      'uth-basal-ganglia',
      'brainfacts-anatomy-of-emotions',
      SLEEP_AND_WAKEFULNESS,
      {
        title: 'The contribution of periaqueductal gray in the regulation of physiological and pathological behaviors',
        publisher: 'Frontiers in Neuroscience (Zhang et al., 2024)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11034386/',
      },
    ],
    furtherReading: ['uth-nervous-system-overview', 'uth-basal-ganglia', 'brainfacts-anatomy-of-emotions'],
  },
  {
    id: 'pons',
    location: {
      en: 'The bulging middle part of the brainstem, below the midbrain and above the medulla. The cerebellum lies right behind it.',
      vi: 'Phần phình ra ở giữa thân não, dưới não giữa và trên hành não. Tiểu não nằm ngay phía sau nó.',
    },
    summary: {
      en: 'The pons links the cortex with the cerebellum and takes part in breathing, sleep and movements of the face.',
      vi: 'Cầu não nối vỏ não với tiểu não, đồng thời tham gia vào hô hấp, giấc ngủ và cử động khuôn mặt.',
    },
    functions: {
      en: [
        'Passes messages from the cortex on to the cerebellum.',
        'Works with the medulla to shape the pattern of breathing.',
        'Takes part in dreaming (REM) sleep.',
        'Holds nerve cells linked to facial movement, facial sensation, eye movement, hearing and balance.',
      ],
      vi: [
        'Chuyển thông tin từ vỏ não sang tiểu não.',
        'Phối hợp với hành não để định hình nhịp thở.',
        'Tham gia vào giấc ngủ REM, giai đoạn hay có những giấc mơ sống động.',
        'Có các tế bào thần kinh liên quan tới cử động mặt, cảm giác ở mặt, chuyển động mắt, thính giác và thăng bằng.',
      ],
    },
    basics: {
      en: [
        'When you reach for a light switch, information about the plan travels from the cortex to the pons. From there, fibres cross to the opposite side of the cerebellum, which helps fine-tune the movement.',
        'During REM sleep most of your muscles go limp. Cells in the pons help cause this through links with the medulla and spinal cord. When this system fails, a person may move or act out dreams while asleep.',
        'Major pathways from the cortex to the body run through the front of the pons. Rarely, a stroke there causes locked-in syndrome: the person is awake and aware but can move almost only the eyes. Many people with this condition still report a good quality of life.',
      ],
      vi: [
        'Khi bạn với tay bật đèn, thông tin về kế hoạch cử động đi từ vỏ não xuống cầu não. Từ đây các sợi bắt chéo sang phía bên kia của tiểu não, nơi giúp tinh chỉnh cử động.',
        'Trong giấc ngủ REM, phần lớn cơ bắp mềm ra. Các tế bào ở cầu não góp phần gây ra điều này qua liên kết với hành não và tuỷ sống. Khi hệ thống này trục trặc, người ta có thể cử động theo giấc mơ trong lúc ngủ.',
        'Những đường dẫn lớn từ vỏ não xuống cơ thể chạy qua phần trước cầu não. Hiếm khi, đột quỵ ở đây gây hội chứng khoá trong: người bệnh tỉnh và nhận biết được nhưng gần như chỉ cử động được mắt. Nhiều người mắc hội chứng này vẫn cho biết chất lượng sống của họ tốt.',
      ],
    },
    note: {
      en: 'On the model, flat cuts separate the pons from the midbrain and the medulla. In a real brain the fibres and cell groups continue across these borders.',
      vi: 'Trên mô hình, cầu não được tách khỏi não giữa và hành não bằng mặt cắt phẳng. Trong não thật, các bó sợi và nhóm tế bào chạy liền qua những ranh giới này.',
    },
    sources: [
      'uth-nervous-system-overview',
      'uth-cerebellum',
      RESPIRATORY_CONTROL,
      SLEEP_AND_WAKEFULNESS,
      {
        title: 'Locked-in syndrome revisited',
        publisher: 'Therapeutic Advances in Neurological Disorders (Schnetzer et al., 2023)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10064471/',
      },
    ],
    furtherReading: ['uth-nervous-system-overview', 'brainfacts-brain-landmarks', 'uth-cerebellum'],
  },
  {
    id: 'medulla',
    location: {
      en: 'The lowest part of the brainstem, just above the opening at the base of the skull. Below that opening it continues as the spinal cord.',
      vi: 'Phần thấp nhất của thân não, ngay trên lỗ ở đáy hộp sọ. Qua khỏi lỗ đó, nó nối liền với tuỷ sống.',
    },
    summary: {
      en: 'The medulla helps keep breathing, heartbeat and blood pressure going without you having to think about them.',
      vi: 'Hành não giúp duy trì hơi thở, nhịp tim và huyết áp mà bạn không cần để tâm.',
    },
    functions: {
      en: [
        'Helps generate the basic rhythm of breathing.',
        'Takes part in adjusting heart rate and blood pressure.',
        'Contributes to swallowing and other automatic actions.',
        'Carries the pathways between the brain and the spinal cord.',
      ],
      vi: [
        'Góp phần tạo ra nhịp thở cơ bản.',
        'Tham gia điều chỉnh nhịp tim và huyết áp.',
        'Góp phần vào động tác nuốt và các hoạt động tự động khác.',
        'Chứa các đường dẫn truyền giữa não và tuỷ sống.',
      ],
    },
    basics: {
      en: [
        'You keep breathing while you sleep. Groups of cells in the medulla help produce this rhythm, and the pons helps shape it.',
        'The medulla belongs to a larger network that adjusts the heart and blood vessels. The hypothalamus and emotion-related areas such as the amygdala also have a say. That is one reason why worry can make your heart beat faster.',
        'Near its lower end, about 90% of the fibres of the main movement pathway cross to the other side. This is why each half of the brain mainly controls the opposite side of the body.',
        'Because so many pathways are packed together, a stroke here can cause unusual patterns. For example, a person may lose pain and temperature sense on one side of the face and on the opposite side of the body.',
      ],
      vi: [
        'Bạn vẫn thở đều khi ngủ. Các nhóm tế bào ở hành não góp phần tạo ra nhịp này, còn cầu não giúp định hình nó.',
        'Hành não thuộc một mạng lưới lớn hơn chuyên điều chỉnh tim và mạch máu. Vùng dưới đồi và những vùng liên quan tới cảm xúc như hạch hạnh nhân cũng góp tiếng nói. Đó là một lý do khiến tim đập nhanh khi ta lo lắng.',
        'Gần đầu dưới của hành não, khoảng 90% số sợi của đường vận động chính bắt chéo sang bên kia. Vì vậy mỗi nửa não chủ yếu điều khiển nửa người đối diện.',
        'Do nhiều đường dẫn nằm sát nhau, một cơn đột quỵ ở đây có thể gây ra những kiểu triệu chứng lạ. Chẳng hạn, người bệnh có thể mất cảm giác đau và nóng lạnh ở một bên mặt và ở nửa người phía đối diện.',
      ],
    },
    note: {
      en: 'The model stops soon after the medulla. The spinal cord below it is not shown.',
      vi: 'Mô hình dừng lại ngay sau hành não, không thể hiện phần tuỷ sống bên dưới.',
    },
    sources: [
      RESPIRATORY_CONTROL,
      AUTONOMIC_CONTROL,
      DESCENDING_PATHWAYS,
      SOMATOSENSORY_PROCESSES,
      'brainfacts-brain-landmarks',
      'uth-nervous-system-overview',
    ],
    furtherReading: ['brainfacts-brain-landmarks', 'uth-nervous-system-overview'],
  },
];

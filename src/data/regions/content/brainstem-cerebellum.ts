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
      en: 'At the back of the head, low down, tucked under the occipital lobe and behind the brainstem. Its surface is packed with fine folds.',
      vi: 'Phía sau đầu, ở dưới thấp, nép dưới thuỳ chẩm và sau thân não. Bề mặt có rất nhiều nếp gấp nhỏ xếp sát nhau.',
    },
    summary: {
      en: 'The cerebellum helps make movements smooth, balanced and well timed, and helps you improve with practice.',
      vi: 'Tiểu não giúp bạn cử động mượt, giữ thăng bằng, đúng nhịp, và tiến bộ khi luyện tập.',
    },
    functions: {
      en: [
        'Coordinates when and how hard muscles pull during a movement.',
        'Helps you keep your balance and posture.',
        'Corrects errors, so that your skills improve with practice.',
        'Also contributes to some aspects of language, thinking and understanding other people.',
      ],
      vi: [
        'Phối hợp để các cơ co đúng lúc, đúng lực khi cử động.',
        'Giúp bạn giữ thăng bằng và tư thế.',
        'Sửa sai sót, nhờ đó kỹ năng khá lên khi luyện tập.',
        'Còn góp phần vào một số khía cạnh của ngôn ngữ, suy nghĩ và việc hiểu người khác.',
      ],
    },
    basics: {
      en: [
        'The cerebellum does not start movements. Using signals from the senses and the cortex, it compares what your body is doing with what was planned, and helps adjust the commands. Many of the cortex’s messages reach it through the pons.',
        'In one experiment, people threw balls while wearing glasses that shifted their view. They missed at first, then adjusted. Many people with damage to certain parts of the cerebellum did not adjust in the same way.',
        'Damage can make walking unsteady, movements jerky, or a hand tremble more as it nears its target. The effects appear on the same side of the body as the damage, unlike with the cerebral cortex.',
        'It takes up about a tenth of the brain’s volume, yet holds more than half of its neurons. What it does beyond movement is a young and active field of research, and some findings are still preliminary.',
      ],
      vi: [
        'Tiểu não không phải nơi khởi động cử động. Dựa vào tín hiệu từ giác quan và vỏ não, tiểu não so sánh việc cơ thể đang làm với điều đã định, rồi giúp chỉnh lại lệnh cử động. Nhiều thông tin từ vỏ não tới đây qua cầu não.',
        'Trong một thí nghiệm, người tham gia ném bóng khi đeo kính làm lệch hình ảnh. Lúc đầu họ ném trượt, sau đó quen dần. Nhiều người bị tổn thương ở một số phần của tiểu não thì không quen được như vậy.',
        'Tổn thương ở đây có thể khiến người bệnh đi đứng loạng choạng, cử động giật cục, hoặc tay run mạnh hơn khi sắp chạm tới vật. Bên nào của tiểu não bị tổn thương thì bên đó của cơ thể bị ảnh hưởng, khác với vỏ đại não.',
        'Tiểu não chiếm khoảng một phần mười thể tích não nhưng chứa hơn một nửa số neuron. Ngoài vận động, tiểu não còn làm gì là hướng nghiên cứu mới và sôi động, và một số kết quả chỉ mới là bước đầu.',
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
      en: 'The top and smallest part of the brainstem, about 2\u00a0cm long. It sits just below the thalamus and above the pons.',
      vi: 'Phần trên cùng và nhỏ nhất của thân não, dài khoảng 2\u00a0cm. Não giữa nằm ngay dưới đồi thị và trên cầu não.',
    },
    summary: {
      en: 'The midbrain helps you turn towards sights and sounds, and sends out dopamine that other areas use.',
      vi: 'Não giữa giúp bạn hướng về phía có hình ảnh, âm thanh, và gửi dopamine tới một số vùng khác.',
    },
    functions: {
      en: [
        'Helps control eye movements and the size of your pupils.',
        'Takes part in quick reactions to sights and sounds.',
        'Sends dopamine to the basal ganglia, which supports movement and learning.',
        'Helps control pain, react to threats and keep you awake.',
      ],
      vi: [
        'Góp phần điều khiển cử động mắt và độ mở của đồng tử.',
        'Tham gia phản ứng nhanh với hình ảnh và âm thanh.',
        'Gửi dopamine tới hạch nền, giúp ích cho vận động và học tập.',
        'Góp phần kiểm soát cơn đau, phản ứng tự vệ và giữ tỉnh táo.',
      ],
    },
    basics: {
      en: [
        'A door slams, and you look round before you have time to think. Four small bumps on the back of the midbrain take part in reactions like this. They handle visual and sound signals, and also pass sound signals on to the thalamus.',
        'Near the front lies the substantia nigra. Many of its cells send dopamine to the basal ganglia. Losing these cells is a main cause of the movement problems in Parkinson’s disease.',
        'Around the narrow channel in the middle is an area called the periaqueductal gray. It helps dampen pain and takes part in defensive reactions such as freezing or fleeing. Much of what we know about this comes from animal studies.',
      ],
      vi: [
        'Cửa đóng sầm, bạn quay lại nhìn trước khi kịp nghĩ. Bốn gò nhỏ ở mặt sau não giữa tham gia những phản ứng như thế. Chúng xử lý tín hiệu hình ảnh và âm thanh, đồng thời chuyển tín hiệu âm thanh lên đồi thị.',
        'Gần phía trước là một vùng gọi là chất đen. Nhiều tế bào ở đây gửi dopamine tới hạch nền. Mất những tế bào này là nguyên nhân chính khiến người bệnh Parkinson khó cử động.',
        'Bao quanh ống dẫn nhỏ ở giữa là vùng chất xám quanh cống não. Vùng này giúp làm dịu cơn đau và tham gia phản ứng tự vệ như đứng im hay bỏ chạy. Nhiều hiểu biết về vùng này đến từ nghiên cứu trên động vật.',
      ],
    },
    note: {
      en: 'On the model, the brainstem is one continuous shape cut into three parts, and structures inside it, such as the substantia nigra, are not marked. The real borders are not flat like these.',
      vi: 'Trên mô hình, thân não là một khối liền cắt thành ba phần, và các cấu trúc bên trong như chất đen không được đánh dấu. Ranh giới thật không phẳng như vậy.',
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
      vi: 'Phần phình ra ở giữa thân não, dưới não giữa và trên hành não. Tiểu não nằm ngay phía sau.',
    },
    summary: {
      en: 'The pons links the cortex with the cerebellum and takes part in breathing, sleep and movements of the face.',
      vi: 'Cầu não nối vỏ não với tiểu não, đồng thời tham gia vào việc thở, giấc ngủ và cử động của khuôn mặt.',
    },
    functions: {
      en: [
        'Passes messages from the cortex on to the cerebellum.',
        'Works with the medulla to shape the pattern of breathing.',
        'Takes part in REM sleep, the stage known for vivid dreams.',
        'Holds nerve cells involved in moving the face, feeling in the face, moving the eyes, hearing and balance.',
      ],
      vi: [
        'Chuyển thông tin từ vỏ não sang tiểu não.',
        'Cùng với hành não điều chỉnh nhịp thở.',
        'Tham gia vào giấc ngủ REM, giai đoạn hay có những giấc mơ sống động.',
        'Có các tế bào thần kinh liên quan tới cử động và cảm giác ở mặt, cử động mắt, thính giác và thăng bằng.',
      ],
    },
    basics: {
      en: [
        'When you reach for a light switch, information about the plan travels from the cortex to the pons. From there, nerve fibres cross to the opposite side of the cerebellum, which helps fine-tune the movement.',
        'During REM sleep most of your muscles go limp. Cells in the pons help cause this through connections with the medulla and spinal cord. When this system fails, a person may move or act out dreams while asleep.',
        'Major pathways from the cortex to the body run through the front of the pons. In rare cases, a stroke there causes locked-in syndrome: the person is awake and aware but can move almost nothing except the eyes. Many people with this condition still report a good quality of life.',
      ],
      vi: [
        'Khi bạn với tay bật đèn, kế hoạch cử động được báo từ vỏ não xuống cầu não. Từ đây các sợi thần kinh bắt chéo sang phía bên kia của tiểu não, nơi giúp tinh chỉnh cử động.',
        'Trong giấc ngủ REM, phần lớn cơ bắp mềm ra. Các tế bào ở cầu não góp phần gây ra điều này, nhờ kết nối với hành não và tuỷ sống. Khi hệ thống này trục trặc, người ta có thể cử động theo giấc mơ trong lúc ngủ.',
        'Những đường dẫn lớn từ vỏ não xuống cơ thể chạy qua phần trước cầu não. Trong một số ít trường hợp, đột quỵ ở đây gây hội chứng khoá trong: người bệnh tỉnh và nhận biết được nhưng gần như chỉ cử động được mắt. Nhiều người mắc hội chứng này vẫn cho biết họ sống tốt.',
      ],
    },
    note: {
      en: 'On the model, flat cuts separate the pons from the midbrain and the medulla. In a real brain, fibres and cell groups run on across these borders.',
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
      vi: 'Phần thấp nhất của thân não, ngay trên lỗ ở đáy hộp sọ. Qua khỏi lỗ đó, hành não nối liền với tuỷ sống.',
    },
    summary: {
      en: 'The medulla helps keep your breathing, heartbeat and blood pressure going without you having to think about them.',
      vi: 'Hành não giúp duy trì hơi thở, nhịp tim và huyết áp mà bạn không cần để ý.',
    },
    functions: {
      en: [
        'Helps produce the basic rhythm of breathing.',
        'Helps adjust heart rate and blood pressure.',
        'Contributes to swallowing and other automatic actions.',
        'Carries the pathways between the brain and the spinal cord.',
      ],
      vi: [
        'Góp phần tạo ra nhịp thở cơ bản.',
        'Góp phần điều chỉnh nhịp tim và huyết áp.',
        'Góp phần vào động tác nuốt và các hoạt động tự động khác.',
        'Là nơi các đường dẫn giữa não và tuỷ sống đi qua.',
      ],
    },
    basics: {
      en: [
        'You keep breathing while you sleep. Groups of cells in the medulla help produce this rhythm, and the pons helps shape it.',
        'The medulla belongs to a larger network that adjusts the heart and blood vessels. The hypothalamus and emotion-related areas such as the amygdala can influence it too. That is one reason why worry can make your heart beat faster.',
        'Near its lower end, about 90% of the fibres of the main movement pathway cross to the other side. This is why each half of the brain mainly controls the opposite side of the body.',
        'Because so many pathways are packed together here, a stroke can cause unusual patterns. For example, a person may lose the sense of pain and temperature on one side of the face and on the opposite side of the body.',
      ],
      vi: [
        'Khi ngủ bạn vẫn thở đều. Các nhóm tế bào ở hành não góp phần tạo ra nhịp thở này, còn cầu não giúp điều chỉnh.',
        'Hành não thuộc một mạng lưới lớn hơn chuyên điều chỉnh tim và mạch máu. Vùng dưới đồi và những vùng liên quan tới cảm xúc như hạch hạnh nhân cũng tác động vào. Đó là một lý do khiến tim đập nhanh khi ta lo lắng.',
        'Gần đầu dưới của hành não, khoảng 90% số sợi của đường vận động chính bắt chéo sang bên kia. Vì vậy mỗi nửa não chủ yếu điều khiển nửa người đối diện.',
        'Do nhiều đường dẫn nằm sát nhau, một cơn đột quỵ ở đây có thể gây ra những triệu chứng lạ. Chẳng hạn, người bệnh có thể mất cảm giác đau và nóng lạnh ở một bên mặt và ở nửa người phía bên kia.',
      ],
    },
    note: {
      en: 'The model stops soon after the medulla. The spinal cord below it is not shown.',
      vi: 'Mô hình dừng lại ngay dưới hành não, không có phần tuỷ sống bên dưới.',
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

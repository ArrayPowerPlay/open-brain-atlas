/**
 * Quiz questions about the regions in the cortex layer: five per region, two easy, two medium and one hard.
 */
import {
  DESCENDING_PATHWAYS,
  HIGHER_CORTICAL_FUNCTIONS,
  LEGACY_OF_HM,
  LOBES_OF_THE_BRAIN,
  PHINEAS_GAGE,
  SOMATOSENSORY_PROCESSES,
  VISUAL_PATHWAYS,
  WHERE_MEMORIES_ARE_STORED,
} from '../../regions/content/sources.ts';
import { regionOptions, type FunctionQuestion } from '../schema.ts';
import { BROCA_AREA, CINGULATE_REVIEW, MOTOR_MAP_2023, SPATIAL_NEGLECT } from '../sources.ts';

export const cortexQuestions: readonly FunctionQuestion[] = [
  // Frontal lobe
  {
    id: 'frontal-behind-forehead',
    prompt: {
      en: 'Which lobe sits right behind your forehead, just above your eyes?',
      vi: 'Thuỳ nào nằm ngay sau trán, phía trên hai mắt?',
    },
    options: regionOptions('frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'occipital-lobe'),
    answer: 'frontal-lobe',
    explanation: {
      en: 'The frontal lobe fills the front of the head. The parietal lobe starts behind it, the temporal lobe lies at the side, and the occipital lobe is at the very back.',
      vi: 'Thuỳ trán chiếm phần trước của đầu. Thuỳ đỉnh bắt đầu ngay phía sau nó, thuỳ thái dương ở bên cạnh, còn thuỳ chẩm ở tận cùng phía sau.',
    },
    regionId: 'frontal-lobe',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks'],
  },
  {
    id: 'frontal-weekend-trip',
    prompt: {
      en: 'You plan a weekend trip: compare options, put the steps in order, solve a booking problem. Which of these lobes contributes most to that?',
      vi: 'Bạn lên kế hoạch đi chơi cuối tuần: so sánh lựa chọn, sắp thứ tự việc cần làm, xử lý trục trặc khi đặt chỗ. Trong bốn thuỳ này, thuỳ nào góp phần nhiều nhất?',
    },
    options: regionOptions('frontal-lobe', 'occipital-lobe', 'temporal-lobe', 'parietal-lobe'),
    answer: 'frontal-lobe',
    explanation: {
      en: 'Parts of the frontal lobe take part in planning, reasoning and problem-solving. They do not do it alone: the other lobes supply what you see, hear and remember.',
      vi: 'Một số phần của thuỳ trán tham gia lập kế hoạch, suy luận và giải quyết vấn đề. Chúng không làm một mình: các thuỳ khác cung cấp những gì bạn thấy, nghe và nhớ.',
    },
    regionId: 'frontal-lobe',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks', LOBES_OF_THE_BRAIN],
  },
  {
    id: 'frontal-dementia-personality',
    prompt: {
      en: 'In one form of dementia, a change in personality is often among the first signs. Changes in which of these areas best explain this?',
      vi: 'Ở một dạng sa sút trí tuệ, thay đổi tính cách thường là một trong những dấu hiệu đầu tiên. Thay đổi ở vùng nào dưới đây giải thích điều này hợp lý nhất?',
    },
    options: regionOptions('frontal-lobe', 'occipital-lobe', 'parietal-lobe', 'cerebellum'),
    answer: 'frontal-lobe',
    explanation: {
      en: 'It is called frontotemporal dementia, after the frontal and temporal lobes. The frontal lobe takes part in planning and in regulating emotion, so changes there can show in how a person behaves.',
      vi: 'Bệnh có tên là sa sút trí tuệ trán – thái dương, theo tên hai thuỳ bị ảnh hưởng. Thuỳ trán tham gia lập kế hoạch và điều hoà cảm xúc, nên thay đổi ở đó có thể lộ ra qua cách cư xử.',
    },
    regionId: 'frontal-lobe',
    difficulty: 2,
    sources: [LOBES_OF_THE_BRAIN],
  },
  {
    id: 'frontal-central-sulcus',
    prompt: {
      en: 'The central sulcus is a deep groove used as a landmark on the brain. What does it separate?',
      vi: 'Rãnh trung tâm là một rãnh sâu dùng làm mốc trên bề mặt não. Nó ngăn cách những phần nào?',
    },
    options: [
      { id: 'frontal-parietal', text: { en: 'The frontal lobe from the parietal lobe', vi: 'Thuỳ trán với thuỳ đỉnh' } },
      { id: 'temporal-occipital', text: { en: 'The temporal lobe from the occipital lobe', vi: 'Thuỳ thái dương với thuỳ chẩm' } },
      { id: 'left-right', text: { en: 'The left half of the brain from the right half', vi: 'Nửa não trái với nửa não phải' } },
      { id: 'cerebrum-cerebellum', text: { en: 'The cerebral cortex from the cerebellum', vi: 'Vỏ đại não với tiểu não' } },
    ],
    answer: 'frontal-parietal',
    explanation: {
      en: 'The frontal lobe ends at the central sulcus and the parietal lobe begins right behind it. The gap between the two halves of the brain is a different one, running from front to back.',
      vi: 'Thuỳ trán kết thúc ở rãnh trung tâm, thuỳ đỉnh bắt đầu ngay sau đó. Khe ngăn hai nửa não là một khe khác, chạy dọc từ trước ra sau.',
    },
    regionId: 'frontal-lobe',
    difficulty: 2,
    sources: [LOBES_OF_THE_BRAIN, 'uth-nervous-system-overview'],
  },
  {
    id: 'frontal-imagined-fingers',
    prompt: {
      en: 'You rehearse a tricky finger sequence in your head without moving. In a brain-scan study, the supplementary motor area stayed active during this. Which lobe is it in?',
      vi: 'Bạn nhẩm trong đầu một chuỗi động tác ngón tay khó mà không cử động. Trong một nghiên cứu quét não, vùng vận động bổ sung vẫn hoạt động lúc đó. Vùng này thuộc thuỳ nào?',
    },
    options: regionOptions('frontal-lobe', 'parietal-lobe', 'occipital-lobe', 'temporal-lobe'),
    answer: 'frontal-lobe',
    explanation: {
      en: 'The supplementary motor area lies in the frontal lobe, in front of the main motor strip, and helps prepare complex movements. In that study the main motor strip itself was silent during the mental rehearsal.',
      vi: 'Vùng vận động bổ sung nằm ở thuỳ trán, phía trước dải vận động chính, và góp phần chuẩn bị những cử động phức tạp. Trong nghiên cứu đó, dải vận động chính lại im ắng khi người ta chỉ nhẩm trong đầu.',
    },
    regionId: 'frontal-lobe',
    difficulty: 3,
    sources: ['uth-motor-cortex'],
  },

  // Prefrontal cortex
  {
    id: 'prefrontal-six-digit-code',
    prompt: {
      en: 'Someone reads out a six-digit code and you hold it in mind until you have typed it in. Which of these areas supports this most?',
      vi: 'Có người đọc cho bạn mã gồm sáu chữ số, bạn giữ nó trong đầu tới khi gõ xong. Vùng nào dưới đây hỗ trợ việc này nhiều nhất?',
    },
    options: regionOptions('prefrontal-cortex', 'occipital-lobe', 'cerebellum', 'hypothalamus'),
    answer: 'prefrontal-cortex',
    explanation: {
      en: 'Holding information for a moment while you use it is called working memory. It relies heavily on the prefrontal cortex, working with other areas of the cortex.',
      vi: 'Giữ thông tin trong chốc lát để dùng ngay gọi là trí nhớ làm việc. Nó dựa nhiều vào vỏ não trước trán, cùng với các vùng vỏ não khác.',
    },
    regionId: 'prefrontal-cortex',
    difficulty: 1,
    sources: ['brainfacts-facets-of-memory', WHERE_MEMORIES_ARE_STORED],
  },
  {
    id: 'prefrontal-cooking-distraction',
    prompt: {
      en: 'While cooking you ignore the chatter around you, and change plan when an ingredient is missing. Which of these areas helps most to keep you on course?',
      vi: 'Đang nấu ăn, bạn bỏ ngoài tai tiếng nói chuyện xung quanh và đổi kế hoạch khi thiếu nguyên liệu. Vùng nào dưới đây giúp nhiều nhất để bạn bám sát mục tiêu?',
    },
    options: regionOptions('prefrontal-cortex', 'medulla', 'occipital-lobe', 'somatosensory-cortex'),
    answer: 'prefrontal-cortex',
    explanation: {
      en: 'The prefrontal cortex takes part in keeping a goal in mind, resisting distraction and switching strategy. The occipital lobe and the somatosensory cortex supply what you see and feel meanwhile.',
      vi: 'Vỏ não trước trán tham gia giữ mục tiêu trong đầu, bỏ qua điều gây xao nhãng và đổi cách làm. Trong lúc đó, thuỳ chẩm và vỏ não cảm giác thân thể cung cấp những gì bạn thấy và chạm vào.',
    },
    regionId: 'prefrontal-cortex',
    difficulty: 1,
    sources: ['arnsten-stress-prefrontal', HIGHER_CORTICAL_FUNCTIONS],
  },
  {
    id: 'prefrontal-uncontrollable-stress',
    prompt: {
      en: 'Even mild stress that you cannot control can quickly weaken the networks of one of these regions, while well-practised habits hold up. Which region?',
      vi: 'Chỉ một chút stress ngoài tầm kiểm soát cũng có thể nhanh chóng làm yếu mạng lưới của một vùng dưới đây, trong khi thói quen đã thuần thục vẫn giữ được. Đó là vùng nào?',
    },
    options: regionOptions('prefrontal-cortex', 'basal-ganglia', 'amygdala', 'hypothalamus'),
    answer: 'prefrontal-cortex',
    explanation: {
      en: 'Flexible thinking that depends on the prefrontal cortex suffers first. Habits supported by the basal ganglia and emotional reactions that involve the amygdala can even win out over it for a while.',
      vi: 'Kiểu suy nghĩ linh hoạt dựa vào vỏ não trước trán bị ảnh hưởng trước. Thói quen có hạch nền hỗ trợ và phản ứng cảm xúc có hạch hạnh nhân tham gia thậm chí có thể tạm thời lấn át lối suy nghĩ đó.',
    },
    regionId: 'prefrontal-cortex',
    difficulty: 2,
    sources: ['arnsten-stress-prefrontal'],
  },
  {
    id: 'prefrontal-phineas-gage',
    prompt: {
      en: 'In 1848 an iron rod shot through the front of Phineas Gage’s brain. How do researchers now see the famous story about him?',
      vi: 'Năm 1848, một thanh sắt xuyên qua phần trước não của Phineas Gage. Ngày nay các nhà nghiên cứu nhìn câu chuyện nổi tiếng này ra sao?',
    },
    options: [
      {
        id: 'changed-but-exaggerated',
        text: { en: 'His behaviour changed, but many tales are unreliable', vi: 'Hành vi của ông có thay đổi, nhưng nhiều lời kể không đáng tin' },
      },
      {
        id: 'invented',
        text: { en: 'His behaviour never changed; later writers made it all up', vi: 'Hành vi của ông không hề thay đổi, người đời sau dựng chuyện' },
      },
      {
        id: 'never-worked',
        text: { en: 'He never worked or travelled again after the accident', vi: 'Sau tai nạn, ông không bao giờ đi làm hay đi xa được nữa' },
      },
      {
        id: 'all-confirmed',
        text: { en: 'The famous stories about him have all been confirmed', vi: 'Những lời kể nổi tiếng về ông đều đã được xác nhận là đúng' },
      },
    ],
    answer: 'changed-but-exaggerated',
    explanation: {
      en: 'His doctor did report changes in behaviour. But many later stories are largely in error: Gage went on to work and travelled as far as Chile, and seems to have adjusted moderately well.',
      vi: 'Bác sĩ của ông có ghi lại những thay đổi về hành vi. Nhưng nhiều câu chuyện về sau phần lớn là sai: Gage vẫn đi làm, đi tới tận Chile, và có vẻ thích nghi tương đối tốt.',
    },
    regionId: 'prefrontal-cortex',
    difficulty: 2,
    sources: [PHINEAS_GAGE],
  },
  {
    id: 'prefrontal-broca-networks',
    prompt: {
      en: 'Broca’s area is often called “the speech centre”. What does a more recent view say about it?',
      vi: 'Vùng Broca hay được gọi là “trung tâm lời nói”. Một quan điểm gần đây nói gì về vùng này?',
    },
    options: [
      {
        id: 'two-networks',
        text: { en: 'It holds neighbouring parts that belong to different networks', vi: 'Nó gồm những phần cạnh nhau thuộc các mạng lưới khác nhau' },
      },
      {
        id: 'one-uniform-area',
        text: { en: 'It is one uniform area that works for language and nothing else', vi: 'Nó là một vùng đồng nhất, chỉ lo ngôn ngữ chứ không làm gì khác' },
      },
      {
        id: 'mouth-only',
        text: { en: 'It moves the mouth but plays no part in language', vi: 'Nó điều khiển miệng chứ không tham gia vào ngôn ngữ' },
      },
      {
        id: 'all-language',
        text: { en: 'It has several parts, but all of them serve language only', vi: 'Nó gồm nhiều phần, nhưng phần nào cũng chỉ lo ngôn ngữ' },
      },
    ],
    answer: 'two-networks',
    explanation: {
      en: 'Researchers describe at least two neighbouring parts: one belongs to a language network, the other to a network used in many kinds of demanding tasks. So one label for the whole area is too simple.',
      vi: 'Các nhà nghiên cứu mô tả ít nhất hai phần nằm cạnh nhau: một phần thuộc mạng lưới ngôn ngữ, phần kia thuộc mạng lưới tham gia nhiều loại việc khó. Vì vậy, gán một cái tên cho cả vùng là quá đơn giản.',
    },
    regionId: 'prefrontal-cortex',
    difficulty: 3,
    sources: [BROCA_AREA],
  },

  // Motor cortex
  {
    id: 'motor-wiggle-thumb',
    prompt: {
      en: 'You decide to wiggle your thumb, and it moves. Which of these areas sends many of the commands down towards the spinal cord?',
      vi: 'Bạn muốn ngọ nguậy ngón cái, và nó nhúc nhích. Vùng nào dưới đây gửi nhiều mệnh lệnh xuống tuỷ sống để làm việc đó?',
    },
    options: regionOptions('motor-cortex', 'occipital-lobe', 'insula', 'temporal-lobe'),
    answer: 'motor-cortex',
    explanation: {
      en: 'Many fibres that run from the cortex to the spinal cord start in the motor cortex. Other areas help too: some prepare the movement, and the cerebellum and basal ganglia refine it.',
      vi: 'Nhiều sợi chạy từ vỏ não xuống tuỷ sống bắt đầu ở vỏ não vận động. Các vùng khác cũng góp sức: có vùng chuẩn bị cử động, còn tiểu não và hạch nền giúp tinh chỉnh.',
    },
    regionId: 'motor-cortex',
    difficulty: 1,
    sources: ['uth-motor-cortex'],
  },
  {
    id: 'motor-front-of-central-sulcus',
    prompt: {
      en: 'Which strip of cortex lies just in front of the central sulcus, running from the top of the head down the side like a headband?',
      vi: 'Dải vỏ não nào nằm ngay trước rãnh trung tâm, chạy từ đỉnh đầu xuống phía bên như một chiếc băng đô?',
    },
    options: regionOptions('motor-cortex', 'somatosensory-cortex', 'cingulate-cortex', 'insula'),
    answer: 'motor-cortex',
    explanation: {
      en: 'The motor cortex is the strip in front of the central sulcus. Its neighbour just behind the groove is the somatosensory cortex, so the two are easy to mix up.',
      vi: 'Vỏ não vận động là dải nằm trước rãnh trung tâm. Hàng xóm của nó ngay phía sau rãnh là vỏ não cảm giác thân thể, nên hai dải này rất dễ nhầm.',
    },
    regionId: 'motor-cortex',
    difficulty: 1,
    sources: ['uth-motor-cortex', 'uth-nervous-system-overview'],
  },
  {
    id: 'motor-opposite-side',
    prompt: {
      en: 'A stroke damages the motor cortex in the left half of the brain. Where would you mainly expect weakness?',
      vi: 'Một cơn đột quỵ làm tổn thương vỏ não vận động ở nửa não trái. Tình trạng yếu thường xuất hiện chủ yếu ở đâu?',
    },
    options: [
      { id: 'right-side', text: { en: 'On the right side of the body', vi: 'Nửa người bên phải' } },
      { id: 'left-side', text: { en: 'On the left side of the body', vi: 'Nửa người bên trái' } },
      { id: 'both-sides', text: { en: 'On both sides to the same degree', vi: 'Cả hai bên, mức độ như nhau' } },
      { id: 'legs-only', text: { en: 'In both legs, but not in the arms', vi: 'Ở cả hai chân, còn hai tay thì không' } },
    ],
    answer: 'right-side',
    explanation: {
      en: 'Most fibres of the main movement pathway cross to the other side in the medulla. So each half of the brain works mostly with the opposite side of the body.',
      vi: 'Phần lớn sợi của đường vận động chính bắt chéo sang bên kia ở hành não. Vì vậy, mỗi nửa não chủ yếu làm việc với nửa người đối diện.',
    },
    regionId: 'motor-cortex',
    difficulty: 2,
    sources: ['uth-motor-cortex', DESCENDING_PATHWAYS],
  },
  {
    id: 'motor-large-hand-area',
    prompt: {
      en: 'The motor cortex holds a rough map of the body. Why do the hands and face take up so much of it?',
      vi: 'Vỏ não vận động có một tấm bản đồ cơ thể sơ lược. Vì sao bàn tay và khuôn mặt chiếm nhiều chỗ đến vậy?',
    },
    options: [
      { id: 'fine-movements', text: { en: 'They make precise, delicate movements', vi: 'Chúng làm những cử động tinh tế, chính xác' } },
      { id: 'largest-muscles', text: { en: 'They contain the largest muscles of the body', vi: 'Chúng có những cơ lớn nhất trên cơ thể' } },
      { id: 'closest-to-brain', text: { en: 'They are the body parts closest to the brain', vi: 'Chúng là những bộ phận nằm gần não nhất' } },
      { id: 'most-strength', text: { en: 'They need more strength than the trunk and legs', vi: 'Chúng cần nhiều sức hơn thân mình và chân' } },
    ],
    answer: 'fine-movements',
    explanation: {
      en: 'Space on the map follows how finely a part moves, not how big it is. The trunk and legs are far larger but take up less room, because their movements are coarser.',
      vi: 'Diện tích trên bản đồ tuỳ vào độ tinh tế của cử động, không tuỳ kích thước. Thân mình và chân to hơn nhiều nhưng chiếm ít chỗ hơn, vì cử động của chúng thô hơn.',
    },
    regionId: 'motor-cortex',
    difficulty: 2,
    sources: ['uth-motor-cortex'],
  },
  {
    id: 'motor-map-redrawn',
    prompt: {
      en: 'Textbooks draw a tidy body map along the motor cortex. What did a brain-scan study from 2023 add to it?',
      vi: 'Sách giáo khoa vẽ một tấm bản đồ cơ thể gọn gàng dọc theo vỏ não vận động. Một nghiên cứu quét não năm 2023 bổ sung điều gì?',
    },
    options: [
      {
        id: 'alternating-areas',
        text: {
          en: 'Between body-part areas lie others linked to action control',
          vi: 'Xen giữa các vùng ứng với bộ phận là những vùng về kiểm soát hành động',
        },
      },
      {
        id: 'no-map',
        text: {
          en: 'Foot, hand and mouth all share one and the same patch',
          vi: 'Bàn chân, bàn tay và miệng đều dùng chung đúng một mảng vỏ não duy nhất',
        },
      },
      {
        id: 'one-muscle-one-spot',
        text: {
          en: 'Every single muscle has exactly one spot of its own on the map',
          vi: 'Mỗi cơ riêng lẻ có đúng một điểm của riêng nó trên bản đồ',
        },
      },
      {
        id: 'same-side',
        text: {
          en: 'Each half of the map belongs to the same side of the body',
          vi: 'Mỗi nửa bản đồ ứng với nửa người ở cùng bên',
        },
      },
    ],
    answer: 'alternating-areas',
    explanation: {
      en: 'The foot, hand and mouth areas alternate with areas that seem to help coordinate the body as a whole. The map still exists, but it is less simple than the classic drawing.',
      vi: 'Các vùng bàn chân, bàn tay và miệng nằm xen kẽ với những vùng có vẻ giúp phối hợp toàn thân. Tấm bản đồ vẫn có thật, chỉ là không đơn giản như hình vẽ kinh điển.',
    },
    regionId: 'motor-cortex',
    difficulty: 3,
    sources: [MOTOR_MAP_2023],
  },

  // Parietal lobe
  {
    id: 'parietal-top-back',
    prompt: {
      en: 'Which lobe lies near the top of the head, starting right behind the central sulcus?',
      vi: 'Thuỳ nào nằm gần đỉnh đầu, bắt đầu ngay sau rãnh trung tâm?',
    },
    options: regionOptions('parietal-lobe', 'frontal-lobe', 'temporal-lobe', 'occipital-lobe'),
    answer: 'parietal-lobe',
    explanation: {
      en: 'The parietal lobe sits behind the frontal lobe, with the central sulcus as the border. Further back comes the occipital lobe.',
      vi: 'Thuỳ đỉnh nằm sau thuỳ trán, ranh giới là rãnh trung tâm. Lùi về sau nữa là thuỳ chẩm.',
    },
    regionId: 'parietal-lobe',
    difficulty: 1,
    sources: [LOBES_OF_THE_BRAIN, 'brainfacts-brain-landmarks'],
  },
  {
    id: 'parietal-reach-for-glass',
    prompt: {
      en: 'To reach for a glass, your brain must link where the glass is with where your hand is. Which of these areas contributes most to that link?',
      vi: 'Để với lấy chiếc ly, não phải nối vị trí của ly với vị trí của bàn tay. Vùng nào dưới đây góp phần nhiều nhất vào việc nối đó?',
    },
    options: regionOptions('parietal-lobe', 'temporal-lobe', 'occipital-lobe', 'hypothalamus'),
    answer: 'parietal-lobe',
    explanation: {
      en: 'The parietal lobe receives both visual and body signals and helps combine them. The occipital lobe handles much of the early vision, but not the sense of where your hand is.',
      vi: 'Thuỳ đỉnh nhận cả tín hiệu hình ảnh lẫn tín hiệu cơ thể và giúp kết hợp chúng. Thuỳ chẩm lo phần lớn công đoạn đầu của thị giác, nhưng không lo cảm nhận bàn tay đang ở đâu.',
    },
    regionId: 'parietal-lobe',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks', VISUAL_PATHWAYS, SOMATOSENSORY_PROCESSES],
  },
  {
    id: 'parietal-half-clock',
    prompt: {
      en: 'After an injury to the right parietal lobe, a person draws a clock with numbers only on its right half. What best explains this?',
      vi: 'Sau tổn thương thuỳ đỉnh bên phải, một người vẽ mặt đồng hồ chỉ có số ở nửa bên phải. Điều gì giải thích hợp lý nhất?',
    },
    options: [
      { id: 'attention', text: { en: 'Attention no longer goes to the left side', vi: 'Sự chú ý không còn hướng sang bên trái' } },
      { id: 'left-eye-blind', text: { en: 'The left eye has completely lost its sight', vi: 'Mắt trái đã mất hoàn toàn thị lực' } },
      { id: 'numbers-forgotten', text: { en: 'The numbers from 7 to 11 have been forgotten', vi: 'Người đó đã quên các số từ 7 tới 11' } },
      { id: 'hand-weak', text: { en: 'The drawing hand is too weak to reach across', vi: 'Tay vẽ quá yếu nên không với sang được' } },
    ],
    answer: 'attention',
    explanation: {
      en: 'This is called spatial neglect. The eyes can still work, but things on the left go unnoticed, and the person is often unaware of it.',
      vi: 'Hiện tượng này gọi là thờ ơ không gian. Mắt vẫn có thể nhìn, nhưng những thứ ở bên trái không được để ý tới, và người bệnh thường không nhận ra điều đó.',
    },
    regionId: 'parietal-lobe',
    difficulty: 2,
    sources: [HIGHER_CORTICAL_FUNCTIONS],
  },
  {
    id: 'parietal-two-points',
    prompt: {
      en: 'With your eyes closed, you say whether one or two points of a paperclip touch your finger. Which lobe does this test mainly check?',
      vi: 'Bạn nhắm mắt và đoán xem một hay hai đầu chiếc kẹp giấy đang chạm vào ngón tay. Bài thử này chủ yếu kiểm tra thuỳ nào?',
    },
    options: regionOptions('parietal-lobe', 'occipital-lobe', 'temporal-lobe', 'frontal-lobe'),
    answer: 'parietal-lobe',
    explanation: {
      en: 'Telling two nearby touches apart depends on processing in the parietal lobe, whose front strip receives touch signals. It also depends on how many receptors the skin has at that spot.',
      vi: 'Phân biệt hai điểm chạm gần nhau dựa vào quá trình xử lý ở thuỳ đỉnh, nơi có dải phía trước nhận tín hiệu xúc giác. Kết quả còn tuỳ chỗ da đó có nhiều thụ thể hay không.',
    },
    regionId: 'parietal-lobe',
    difficulty: 2,
    sources: [LOBES_OF_THE_BRAIN],
  },
  {
    id: 'parietal-neglect-network',
    prompt: {
      en: 'Some people with a brain injury stop noticing one side of the space around them. What does research say about the areas involved?',
      vi: 'Sau tổn thương não, có người không còn để ý tới một bên của không gian quanh mình. Nghiên cứu nói gì về các vùng liên quan?',
    },
    options: [
      {
        id: 'several-lobes',
        text: { en: 'A network across the parietal, temporal and frontal lobes', vi: 'Một mạng lưới trải qua thuỳ đỉnh, thái dương và trán' },
      },
      {
        id: 'only-occipital',
        text: { en: 'The first visual area at the back of the occipital lobe', vi: 'Vùng thị giác đầu tiên ở phía sau thuỳ chẩm' },
      },
      {
        id: 'only-eyes',
        text: { en: 'The nerves that lead from the eyes to the brain', vi: 'Các dây thần kinh dẫn từ mắt vào não' },
      },
      {
        id: 'only-cerebellum',
        text: { en: 'The half of the cerebellum on the injured side', vi: 'Nửa tiểu não ở cùng bên bị tổn thương' },
      },
    ],
    answer: 'several-lobes',
    explanation: {
      en: 'Spatial neglect is often linked with the right parietal lobe, but studies point to a network that also includes parts of the temporal and frontal lobes. Which areas matter most is still discussed.',
      vi: 'Thờ ơ không gian hay được gắn với thuỳ đỉnh bên phải, nhưng các nghiên cứu cho thấy cả một mạng lưới, gồm một số phần của thuỳ thái dương và thuỳ trán. Vùng nào quan trọng nhất thì vẫn còn đang bàn.',
    },
    regionId: 'parietal-lobe',
    difficulty: 3,
    sources: [SPATIAL_NEGLECT],
  },

  // Somatosensory cortex
  {
    id: 'somatosensory-key-in-bag',
    prompt: {
      en: 'You find your key at the bottom of a bag by feel alone. Which of these areas helps most to work out its shape and texture?',
      vi: 'Bạn mò được chìa khoá dưới đáy túi mà không cần nhìn. Vùng nào dưới đây giúp nhiều nhất để nhận ra hình dạng và chất liệu của nó?',
    },
    options: regionOptions('somatosensory-cortex', 'occipital-lobe', 'amygdala', 'hypothalamus'),
    answer: 'somatosensory-cortex',
    explanation: {
      en: 'Signals about edges, texture and finger position come together in the somatosensory cortex. Nearby parietal areas then help you recognise the object.',
      vi: 'Tín hiệu về cạnh, bề mặt và tư thế ngón tay hội tụ ở vỏ não cảm giác thân thể. Sau đó các vùng gần đó ở thuỳ đỉnh giúp bạn nhận ra đồ vật.',
    },
    regionId: 'somatosensory-cortex',
    difficulty: 1,
    sources: [SOMATOSENSORY_PROCESSES],
  },
  {
    id: 'somatosensory-behind-central-sulcus',
    prompt: {
      en: 'Which strip of cortex lies just behind the central sulcus, at the front edge of the parietal lobe?',
      vi: 'Dải vỏ não nào nằm ngay sau rãnh trung tâm, ở rìa trước của thuỳ đỉnh?',
    },
    options: regionOptions('somatosensory-cortex', 'motor-cortex', 'insula', 'cingulate-cortex'),
    answer: 'somatosensory-cortex',
    explanation: {
      en: 'The somatosensory cortex runs along the back of the central sulcus. The motor cortex runs along the front of it, side by side.',
      vi: 'Vỏ não cảm giác thân thể chạy dọc phía sau rãnh trung tâm. Vỏ não vận động chạy song song ở phía trước rãnh.',
    },
    regionId: 'somatosensory-cortex',
    difficulty: 1,
    sources: ['uth-nervous-system-overview', SOMATOSENSORY_PROCESSES],
  },
  {
    id: 'somatosensory-left-damage',
    prompt: {
      en: 'After an injury in the left half of the brain, a person can hardly tell where their right hand is being touched. Which of these areas is most likely involved?',
      vi: 'Sau một tổn thương ở nửa não trái, một người khó nhận ra bàn tay phải của mình đang bị chạm ở chỗ nào. Vùng nào dưới đây có khả năng liên quan nhất?',
    },
    options: regionOptions('somatosensory-cortex', 'motor-cortex', 'occipital-lobe', 'hippocampus'),
    answer: 'somatosensory-cortex',
    explanation: {
      en: 'The somatosensory cortex mainly receives touch signals from the opposite side of the body and helps pinpoint them. Damage to the motor cortex would mostly show as weakness instead.',
      vi: 'Vỏ não cảm giác thân thể chủ yếu nhận tín hiệu xúc giác từ nửa người đối diện và giúp định vị chúng. Tổn thương vỏ não vận động thì thường biểu hiện bằng yếu cơ.',
    },
    regionId: 'somatosensory-cortex',
    difficulty: 2,
    sources: [SOMATOSENSORY_PROCESSES],
  },
  {
    id: 'somatosensory-not-pain-centre',
    prompt: {
      en: 'Damage to the somatosensory cortex does not take away all pain. Why not?',
      vi: 'Tổn thương vỏ não cảm giác thân thể không làm mất hết cảm giác đau. Vì sao?',
    },
    options: [
      { id: 'other-areas', text: { en: 'Other areas, such as the insula, also process pain', vi: 'Các vùng khác như thuỳ đảo cũng xử lý cảm giác đau' } },
      { id: 'made-in-skin', text: { en: 'Pain is created entirely in the skin, not in the brain', vi: 'Cảm giác đau được tạo ra hoàn toàn ở da chứ không ở não' } },
      { id: 'no-pain-role', text: { en: 'This area receives no pain signals whatsoever', vi: 'Vùng này hoàn toàn không nhận tín hiệu đau nào' } },
      { id: 'other-half', text: { en: 'The same area in the other half of the brain takes over fully', vi: 'Vùng tương ứng ở nửa não bên kia làm thay hoàn toàn' } },
    ],
    answer: 'other-areas',
    explanation: {
      en: 'Painful events also activate the insula and the cingulate cortex, among others. The somatosensory cortex mainly helps tell exactly where it hurts, so calling it “the pain centre” is misleading.',
      vi: 'Khi ta đau, thuỳ đảo, vỏ não hồi đai và những vùng khác cũng hoạt động. Vỏ não cảm giác thân thể chủ yếu giúp biết chính xác đau ở đâu, nên gọi nó là “trung tâm đau” dễ gây hiểu nhầm.',
    },
    regionId: 'somatosensory-cortex',
    difficulty: 2,
    sources: [SOMATOSENSORY_PROCESSES],
  },
  {
    id: 'somatosensory-clumsy-fingers',
    prompt: {
      en: 'Damage to the somatosensory cortex can also make finger movements less precise. What best explains this?',
      vi: 'Tổn thương vỏ não cảm giác thân thể còn có thể khiến ngón tay cử động kém chính xác. Điều gì giải thích hợp lý nhất?',
    },
    options: [
      {
        id: 'less-feedback',
        text: { en: 'Movement areas get less information about touch and position', vi: 'Vùng vận động nhận ít thông tin hơn về xúc giác và tư thế' },
      },
      {
        id: 'direct-orders',
        text: { en: 'This area sends most of the orders to the hand muscles itself', vi: 'Chính vùng này gửi phần lớn mệnh lệnh tới các cơ bàn tay' },
      },
      {
        id: 'spinal-cord-silent',
        text: { en: 'The spinal cord stops carrying any signals to the hand', vi: 'Tuỷ sống ngừng hẳn việc truyền tín hiệu tới bàn tay' },
      },
      {
        id: 'wrong-fingers',
        text: { en: 'Orders from the movement areas now reach the wrong fingers', vi: 'Mệnh lệnh từ vùng vận động nay đi nhầm sang ngón khác' },
      },
    ],
    answer: 'less-feedback',
    explanation: {
      en: 'The somatosensory cortex sends information to the motor areas of the cortex. Fine movements rely on this constant update about what the fingers touch and where they are.',
      vi: 'Vỏ não cảm giác thân thể gửi thông tin tới các vùng vận động của vỏ não. Cử động tinh tế cần được cập nhật liên tục xem ngón tay đang chạm gì và ở vị trí nào.',
    },
    regionId: 'somatosensory-cortex',
    difficulty: 3,
    sources: [SOMATOSENSORY_PROCESSES],
  },

  // Temporal lobe
  {
    id: 'temporal-hear-your-name',
    prompt: {
      en: 'A friend calls your name. Which lobe holds the primary auditory cortex, the area that receives this sound?',
      vi: 'Một người bạn gọi tên bạn. Vùng vỏ não chính tiếp nhận âm thanh này nằm ở thuỳ nào?',
    },
    options: regionOptions('temporal-lobe', 'occipital-lobe', 'parietal-lobe', 'frontal-lobe'),
    answer: 'temporal-lobe',
    explanation: {
      en: 'The primary auditory cortex lies on the upper surface of the temporal lobe. Understanding the words then involves a wider language network.',
      vi: 'Vỏ thính giác sơ cấp nằm ở mặt trên của thuỳ thái dương. Còn để hiểu được lời nói thì cần cả một mạng lưới ngôn ngữ rộng hơn.',
    },
    regionId: 'temporal-lobe',
    difficulty: 1,
    sources: [LOBES_OF_THE_BRAIN, 'uth-nervous-system-overview'],
  },
  {
    id: 'temporal-side-of-head',
    prompt: {
      en: 'Which lobe lies at the side of the brain, at about the level of your eyes and ears?',
      vi: 'Thuỳ nào nằm ở mặt bên của não, ngang tầm mắt và tai?',
    },
    options: regionOptions('temporal-lobe', 'parietal-lobe', 'occipital-lobe', 'frontal-lobe'),
    answer: 'temporal-lobe',
    explanation: {
      en: 'The temporal lobes lie on the two sides of the brain, at and below the level of the eyes. A deep groove separates each one from the frontal and parietal lobes above.',
      vi: 'Hai thuỳ thái dương nằm ở hai bên não, ngang tầm mắt trở xuống. Một rãnh sâu ngăn mỗi thuỳ với thuỳ trán và thuỳ đỉnh ở phía trên.',
    },
    regionId: 'temporal-lobe',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks', 'uth-nervous-system-overview'],
  },
  {
    id: 'temporal-face-blindness',
    prompt: {
      en: 'A person sees a face clearly but cannot tell whose it is until they hear the voice. Besides the occipital lobe, damage to the underside of which area can cause this?',
      vi: 'Một người nhìn rõ khuôn mặt nhưng không biết là ai, tới khi nghe giọng mới nhận ra. Ngoài thuỳ chẩm, tổn thương mặt dưới của vùng nào có thể gây ra điều này?',
    },
    options: regionOptions('temporal-lobe', 'parietal-lobe', 'frontal-lobe', 'cerebellum'),
    answer: 'temporal-lobe',
    explanation: {
      en: 'This is face blindness, or prosopagnosia. It follows damage on the underside of both occipital lobes that extends to the temporal lobes, while recognising voices can remain intact.',
      vi: 'Đây là chứng mù mặt. Nó xảy ra khi tổn thương ở mặt dưới của cả hai thuỳ chẩm lan tới thuỳ thái dương, trong khi khả năng nhận ra giọng nói vẫn có thể còn nguyên.',
    },
    regionId: 'temporal-lobe',
    difficulty: 2,
    sources: [HIGHER_CORTICAL_FUNCTIONS],
  },
  {
    id: 'temporal-what-route',
    prompt: {
      en: 'Visual information leaves the occipital lobe along two broad routes. The one that helps tell what an object is, by shape and colour, runs towards which area?',
      vi: 'Thông tin hình ảnh rời thuỳ chẩm theo hai hướng lớn. Hướng giúp nhận ra một vật là gì, qua hình dạng và màu sắc, đi tới vùng nào?',
    },
    options: regionOptions('temporal-lobe', 'parietal-lobe', 'cingulate-cortex', 'motor-cortex'),
    answer: 'temporal-lobe',
    explanation: {
      en: 'The “what” route runs to the lower part of the temporal lobe. The other route, towards the parietal lobe, helps more with where things are and how they move.',
      vi: 'Hướng “cái gì” đi tới phần dưới của thuỳ thái dương. Hướng còn lại, về phía thuỳ đỉnh, giúp nhiều hơn cho việc biết vật ở đâu và di chuyển ra sao.',
    },
    regionId: 'temporal-lobe',
    difficulty: 2,
    sources: [VISUAL_PATHWAYS],
  },
  {
    id: 'temporal-henry-molaison',
    prompt: {
      en: 'In 1953 surgeons removed the inner part of both of Henry Molaison’s temporal lobes. Which ability did he keep?',
      vi: 'Năm 1953, bác sĩ phẫu thuật lấy đi phần phía trong của cả hai thuỳ thái dương của Henry Molaison. Ông vẫn giữ được khả năng nào?',
    },
    options: [
      { id: 'motor-skills', text: { en: 'Getting better at a motor task with practice', vi: 'Làm một bài tập vận động tốt dần lên nhờ luyện tập' } },
      { id: 'daily-events', text: { en: 'Remembering for good what happened that day', vi: 'Nhớ lâu dài những chuyện xảy ra trong ngày hôm đó' } },
      { id: 'new-names', text: { en: 'Keeping the names of people he had just met', vi: 'Nhớ được tên những người mình vừa mới gặp' } },
      { id: 'practice-sessions', text: { en: 'Recalling the practice sessions of the day before', vi: 'Nhớ lại buổi luyện tập của ngày hôm trước' } },
    ],
    answer: 'motor-skills',
    explanation: {
      en: 'He improved at new motor tasks although he did not remember ever practising them. This was early evidence that the brain has more than one kind of memory.',
      vi: 'Ông làm các bài tập vận động mới ngày càng tốt dù không nhớ mình từng luyện. Đây là bằng chứng ban đầu cho thấy não có nhiều loại trí nhớ khác nhau.',
    },
    regionId: 'temporal-lobe',
    difficulty: 3,
    sources: [LEGACY_OF_HM, WHERE_MEMORIES_ARE_STORED],
  },

  // Occipital lobe
  {
    id: 'occipital-back-of-head',
    prompt: {
      en: 'Which lobe is at the very back of the head, just above the cerebellum?',
      vi: 'Thuỳ nào nằm ở tận cùng phía sau đầu, ngay trên tiểu não?',
    },
    options: regionOptions('occipital-lobe', 'parietal-lobe', 'frontal-lobe', 'temporal-lobe'),
    answer: 'occipital-lobe',
    explanation: {
      en: 'The occipital lobe is the rearmost of the four lobes, and the cerebellum is tucked underneath it. It is the lobe farthest from the eyes, yet it handles much of the early work of seeing.',
      vi: 'Thuỳ chẩm nằm sau cùng trong bốn thuỳ, tiểu não nép ngay bên dưới. Đây là thuỳ xa mắt nhất, vậy mà lại lo phần lớn công đoạn đầu của việc nhìn.',
    },
    regionId: 'occipital-lobe',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks'],
  },
  {
    id: 'occipital-red-apple',
    prompt: {
      en: 'You look at a red apple. Which lobe receives the signals from your eyes first and starts working out edges and colours?',
      vi: 'Bạn nhìn một quả táo đỏ. Thuỳ nào nhận tín hiệu từ mắt trước tiên và bắt đầu phân tích đường nét, màu sắc?',
    },
    options: regionOptions('occipital-lobe', 'temporal-lobe', 'parietal-lobe', 'frontal-lobe'),
    answer: 'occipital-lobe',
    explanation: {
      en: 'The first visual area of the cortex is in the occipital lobe. It passes information on to the temporal and parietal lobes, which help you recognise the apple and reach for it.',
      vi: 'Vùng thị giác đầu tiên của vỏ não nằm ở thuỳ chẩm. Nó chuyển thông tin sang thuỳ thái dương và thuỳ đỉnh, giúp bạn nhận ra quả táo và với tay lấy.',
    },
    regionId: 'occipital-lobe',
    difficulty: 1,
    sources: [LOBES_OF_THE_BRAIN, VISUAL_PATHWAYS],
  },
  {
    id: 'occipital-half-view',
    prompt: {
      en: 'The first visual area is damaged in the left occipital lobe only. What part of the view is typically lost?',
      vi: 'Vùng thị giác đầu tiên chỉ bị tổn thương ở thuỳ chẩm bên trái. Phần nào của tầm nhìn thường bị mất?',
    },
    options: [
      { id: 'right-half-both-eyes', text: { en: 'The right half, in both eyes', vi: 'Nửa bên phải, ở cả hai mắt' } },
      { id: 'left-half-both-eyes', text: { en: 'The left half, in both eyes', vi: 'Nửa bên trái, ở cả hai mắt' } },
      { id: 'whole-left-eye', text: { en: 'Everything seen by the left eye', vi: 'Mọi thứ mắt trái nhìn thấy' } },
      { id: 'whole-right-eye', text: { en: 'Everything seen by the right eye', vi: 'Mọi thứ mắt phải nhìn thấy' } },
    ],
    answer: 'right-half-both-eyes',
    explanation: {
      en: 'Each side of the brain handles the opposite half of the view, not one eye. Signals from both eyes about the right half end up in the left occipital lobe.',
      vi: 'Mỗi bên não lo nửa tầm nhìn phía đối diện chứ không phải lo một con mắt. Tín hiệu từ cả hai mắt về nửa bên phải đều đi tới thuỳ chẩm bên trái.',
    },
    regionId: 'occipital-lobe',
    difficulty: 2,
    sources: [VISUAL_PATHWAYS],
  },
  {
    id: 'occipital-not-alone',
    prompt: {
      en: 'Which statement about seeing fits what we know about the brain?',
      vi: 'Phát biểu nào về việc nhìn đúng với những gì ta biết về não?',
    },
    options: [
      {
        id: 'back-half',
        text: { en: 'Nearly the whole back half of the cortex helps process it', vi: 'Gần như cả nửa sau của vỏ não tham gia xử lý hình ảnh' },
      },
      {
        id: 'occipital-only',
        text: { en: 'The occipital lobe does all the work without other areas', vi: 'Thuỳ chẩm làm hết mọi việc mà không cần vùng nào khác' },
      },
      {
        id: 'finished-picture',
        text: { en: 'The eyes send the brain a picture that is already complete', vi: 'Mắt gửi lên não một bức hình đã hoàn chỉnh sẵn' },
      },
      {
        id: 'one-eye-each',
        text: { en: 'Each half of the brain sees with one eye only', vi: 'Mỗi nửa não chỉ nhìn bằng một con mắt' },
      },
    ],
    answer: 'back-half',
    explanation: {
      en: 'The occipital lobe is where processing in the cortex starts, but parts of the parietal and temporal lobes take it further. Each half of the brain also receives signals from both eyes.',
      vi: 'Thuỳ chẩm là nơi vỏ não bắt đầu xử lý, nhưng một số phần của thuỳ đỉnh và thuỳ thái dương làm tiếp những bước sau. Mỗi nửa não cũng nhận tín hiệu từ cả hai mắt.',
    },
    regionId: 'occipital-lobe',
    difficulty: 2,
    sources: [VISUAL_PATHWAYS],
  },
  {
    id: 'occipital-centre-of-gaze',
    prompt: {
      en: 'The small centre of your gaze takes up a surprisingly large share of the first visual area. Why?',
      vi: 'Phần nhỏ ở giữa tầm nhìn lại chiếm diện tích lớn bất ngờ ở vùng thị giác đầu tiên. Vì sao?',
    },
    options: [
      {
        id: 'more-cells',
        text: { en: 'Many more nerve cells carry information from there', vi: 'Có nhiều tế bào thần kinh hơn hẳn mang thông tin từ đó' },
      },
      {
        id: 'edges-elsewhere',
        text: { en: 'The edges of the view are processed by the cerebellum instead', vi: 'Phần rìa tầm nhìn được tiểu não xử lý thay cho vùng này' },
      },
      {
        id: 'one-eye-centre',
        text: { en: 'The centre is seen by one eye, the edges by both', vi: 'Phần giữa chỉ một mắt thấy, phần rìa thì cả hai mắt' },
      },
      {
        id: 'centre-arrives-late',
        text: { en: 'The centre skips the thalamus and arrives directly', vi: 'Tín hiệu từ phần giữa bỏ qua đồi thị và đi thẳng tới đây' },
      },
    ],
    answer: 'more-cells',
    explanation: {
      en: 'The centre of the retina is packed with receptor cells, and more nerve fibres and cortex serve it. That is why you see fine detail only where you look directly.',
      vi: 'Trung tâm võng mạc dày đặc tế bào cảm nhận, và có nhiều sợi thần kinh cùng diện tích vỏ não phục vụ nó hơn. Vì thế bạn chỉ thấy rõ chi tiết ở đúng chỗ đang nhìn thẳng vào.',
    },
    regionId: 'occipital-lobe',
    difficulty: 3,
    sources: [VISUAL_PATHWAYS],
  },

  // Insula
  {
    id: 'insula-notice-heartbeat',
    prompt: {
      en: 'Before a talk you suddenly notice your heart pounding and feel thirsty. Which of these areas is most linked with sensing such signals from inside the body?',
      vi: 'Sắp lên thuyết trình, bạn chợt nhận ra tim mình đập thình thịch và thấy khát. Vùng nào dưới đây gắn nhiều nhất với việc cảm nhận tín hiệu từ bên trong cơ thể?',
    },
    options: regionOptions('insula', 'occipital-lobe', 'motor-cortex', 'cerebellum'),
    answer: 'insula',
    explanation: {
      en: 'Brain scans show more activity in the insula when people become aware of their heartbeat, thirst or a full stomach. It also has links to areas for emotion and attention.',
      vi: 'Ảnh quét não cho thấy thuỳ đảo hoạt động mạnh hơn khi người ta để ý tới nhịp tim, cơn khát hay bụng no. Nó còn liên kết với những vùng về cảm xúc và sự chú ý.',
    },
    regionId: 'insula',
    difficulty: 1,
    sources: ['uddin-insula'],
  },
  {
    id: 'insula-hidden-in-groove',
    prompt: {
      en: 'Which area of the cortex is hidden deep in the groove at the side of the brain, so you see it only when the frontal and temporal lobes are pulled apart?',
      vi: 'Vùng vỏ não nào ẩn sâu trong rãnh ở mặt bên của não, chỉ thấy được khi tách thuỳ trán và thuỳ thái dương ra?',
    },
    options: regionOptions('insula', 'cingulate-cortex', 'occipital-lobe', 'somatosensory-cortex'),
    answer: 'insula',
    explanation: {
      en: 'The insula lies at the bottom of the lateral sulcus, covered by the lobes around it. The cingulate cortex is hidden too, but on the inner side where the two halves of the brain meet.',
      vi: 'Thuỳ đảo nằm dưới đáy rãnh bên, bị các thuỳ xung quanh che kín. Vỏ não hồi đai cũng khuất, nhưng ở mặt trong, nơi hai nửa não áp vào nhau.',
    },
    regionId: 'insula',
    difficulty: 1,
    sources: ['uth-nervous-system-overview', 'uddin-insula'],
  },
  {
    id: 'insula-sour-lemonade',
    prompt: {
      en: 'You take a sip of lemonade: sour, strong, pleasant. Which of these areas is most involved in processing the taste?',
      vi: 'Bạn nhấp một ngụm nước chanh: chua, đậm, ngon miệng. Vùng nào dưới đây tham gia nhiều nhất vào việc xử lý vị đó?',
    },
    options: regionOptions('insula', 'occipital-lobe', 'motor-cortex', 'hippocampus'),
    answer: 'insula',
    explanation: {
      en: 'The insula is thought to take part in how strong a taste is, what kind it is and how pleasant it feels. The exact taste area is hard to pin down, because the same region also handles touch in the mouth.',
      vi: 'Thuỳ đảo được cho là góp phần cảm nhận vị mạnh hay nhẹ, là vị gì và dễ chịu tới đâu. Khó xác định thật chính xác vùng vị giác, vì khu vực này còn xử lý cả xúc giác trong miệng.',
    },
    regionId: 'insula',
    difficulty: 2,
    sources: ['uddin-insula'],
  },
  {
    id: 'insula-disgust-evidence',
    prompt: {
      en: 'The insula is sometimes called “the source of disgust”. What do studies of people with damage there show?',
      vi: 'Thuỳ đảo đôi khi được gọi là “nơi sinh ra cảm giác ghê tởm”. Nghiên cứu trên người bị tổn thương ở đó cho thấy gì?',
    },
    options: [
      {
        id: 'mixed-results',
        text: { en: 'Results differ: some patients fit the idea, others do not', vi: 'Kết quả không thống nhất: có người khớp với ý này, có người không' },
      },
      {
        id: 'always-lost',
        text: { en: 'Every patient studied has lost the feeling of disgust', vi: 'Mọi người được nghiên cứu đều mất cảm giác ghê tởm' },
      },
      {
        id: 'stronger',
        text: { en: 'Damage always makes the feeling of disgust much stronger', vi: 'Tổn thương luôn khiến cảm giác ghê tởm mạnh lên rất nhiều' },
      },
      {
        id: 'only-disgust',
        text: { en: 'Disgust is the only thing that ever changes', vi: 'Ghê tởm là thứ duy nhất từng bị thay đổi' },
      },
    ],
    answer: 'mixed-results',
    explanation: {
      en: 'One early patient had trouble feeling and recognising disgust, but other studies did not find that specific problem. The insula also takes part in taste, pain and body signals.',
      vi: 'Một bệnh nhân được mô tả từ sớm khó cảm thấy và nhận ra sự ghê tởm, nhưng những nghiên cứu khác lại không thấy đúng vấn đề đó. Thuỳ đảo còn tham gia vào vị giác, cảm giác đau và tín hiệu cơ thể.',
    },
    regionId: 'insula',
    difficulty: 2,
    sources: ['uddin-insula'],
  },
  {
    id: 'insula-hard-to-study',
    prompt: {
      en: 'Scientists often learn about a region from people in whom it is damaged. Why is this so difficult for the insula?',
      vi: 'Giới khoa học thường tìm hiểu một vùng qua những người bị tổn thương ở đó. Vì sao cách này khó áp dụng với thuỳ đảo?',
    },
    options: [
      { id: 'rarely-alone', text: { en: 'It is very rarely damaged on its own', vi: 'Rất hiếm khi chỉ riêng nó bị tổn thương' } },
      { id: 'too-small', text: { en: 'It is too small to appear on any brain scan', vi: 'Nó quá nhỏ nên không hiện trên ảnh quét não nào' } },
      { id: 'few-links', text: { en: 'It has too few links with other areas', vi: 'Nó có quá ít liên kết với các vùng khác' } },
      { id: 'no-effects', text: { en: 'Damage there causes no change that can be noticed', vi: 'Tổn thương ở đó không gây ra thay đổi nào nhận thấy được' } },
    ],
    answer: 'rarely-alone',
    explanation: {
      en: 'It lies deep in a groove, and an injury there usually reaches neighbouring areas too. That makes it hard to tell which effects come from the insula itself.',
      vi: 'Nó nằm sâu trong một rãnh, và tổn thương ở đó thường lan sang cả những vùng bên cạnh. Vì vậy khó biết ảnh hưởng nào thật sự do thuỳ đảo.',
    },
    regionId: 'insula',
    difficulty: 3,
    sources: ['uddin-insula'],
  },

  // Cingulate cortex
  {
    id: 'cingulate-over-corpus-callosum',
    prompt: {
      en: 'Which area lies on the inner side of each half of the brain and curves over the top of the corpus callosum?',
      vi: 'Vùng nào nằm ở mặt trong của mỗi nửa não và uốn cong ngay phía trên thể chai?',
    },
    options: regionOptions('cingulate-cortex', 'insula', 'occipital-lobe', 'motor-cortex'),
    answer: 'cingulate-cortex',
    explanation: {
      en: 'The cingulate cortex follows the curve of the corpus callosum, on the inner side where the two halves face each other. The insula is hidden as well, but in the groove at the side of the brain.',
      vi: 'Vỏ não hồi đai uốn theo thể chai, ở mặt trong nơi hai nửa não áp vào nhau. Thuỳ đảo cũng khuất, nhưng nằm trong rãnh ở mặt bên của não.',
    },
    regionId: 'cingulate-cortex',
    difficulty: 1,
    sources: ['uth-nervous-system-overview', CINGULATE_REVIEW],
  },
  {
    id: 'cingulate-no-single-job',
    prompt: {
      en: 'Why is it misleading to give the whole cingulate cortex one single job?',
      vi: 'Vì sao gán cho cả vỏ não hồi đai một nhiệm vụ duy nhất lại dễ gây hiểu nhầm?',
    },
    options: [
      { id: 'different-links', text: { en: 'Its parts are linked with different areas', vi: 'Mỗi phần của nó liên kết với những vùng khác nhau' } },
      { id: 'receives-only', text: { en: 'It receives signals but sends none out', vi: 'Nó chỉ nhận tín hiệu chứ không gửi đi đâu' } },
      { id: 'place-varies', text: { en: 'It lies in a different place in each person', vi: 'Vị trí của nó ở mỗi người một khác' } },
      { id: 'part-of-callosum', text: { en: 'It is really a part of the corpus callosum', vi: 'Thật ra nó là một phần của thể chai' } },
    ],
    answer: 'different-links',
    explanation: {
      en: 'The front part has strong links with reward and emotion areas, the middle with movement areas, and the back with the parietal lobe and the hippocampus. So the strip takes part in several functions.',
      vi: 'Phần trước liên kết mạnh với các vùng về phần thưởng và cảm xúc, phần giữa với các vùng vận động, phần sau với thuỳ đỉnh và hồi hải mã. Vì vậy dải này tham gia vào nhiều chức năng.',
    },
    regionId: 'cingulate-cortex',
    difficulty: 1,
    sources: [CINGULATE_REVIEW],
  },
  {
    id: 'cingulate-slower-route',
    prompt: {
      en: 'A new route to work turns out slower, so next time you choose another. Which of these areas is thought to help link what you did with how it turned out?',
      vi: 'Bạn thử đường mới đi làm và hoá ra chậm hơn, nên lần sau chọn đường khác. Vùng nào dưới đây được cho là giúp nối việc đã làm với kết quả của nó?',
    },
    options: regionOptions('cingulate-cortex', 'occipital-lobe', 'somatosensory-cortex', 'medulla'),
    answer: 'cingulate-cortex',
    explanation: {
      en: 'Parts of the cingulate cortex receive information about actions and about good or bad outcomes, which could help us learn from both. Other areas, such as the basal ganglia, take part in this kind of learning too.',
      vi: 'Một số phần của vỏ não hồi đai nhận thông tin về hành động và về kết quả tốt hay xấu, nhờ đó có thể giúp ta rút kinh nghiệm. Những vùng khác như hạch nền cũng tham gia kiểu học này.',
    },
    regionId: 'cingulate-cortex',
    difficulty: 2,
    sources: [CINGULATE_REVIEW],
  },
  {
    id: 'cingulate-unpleasant-pain',
    prompt: {
      en: 'You stub your toe. Besides knowing where it hurts, you feel how unpleasant it is. Which of these areas takes part in that unpleasant side?',
      vi: 'Bạn vấp ngón chân. Ngoài việc biết đau ở đâu, bạn còn thấy nó khó chịu tới mức nào. Vùng nào dưới đây tham gia vào mặt khó chịu đó?',
    },
    options: regionOptions('cingulate-cortex', 'occipital-lobe', 'motor-cortex', 'hippocampus'),
    answer: 'cingulate-cortex',
    explanation: {
      en: 'The cingulate cortex and the insula appear to be involved in the emotional reaction to pain. The somatosensory cortex contributes more to telling exactly where it hurts.',
      vi: 'Vỏ não hồi đai và thuỳ đảo có vẻ tham gia vào phản ứng cảm xúc với cơn đau. Vỏ não cảm giác thân thể thì góp phần nhiều hơn vào việc biết chính xác đau ở đâu.',
    },
    regionId: 'cingulate-cortex',
    difficulty: 2,
    sources: [SOMATOSENSORY_PROCESSES, CINGULATE_REVIEW],
  },
  {
    id: 'cingulate-back-part-partners',
    prompt: {
      en: 'The front of the cingulate cortex has strong links with reward and emotion areas. Which partners stand out for its back part?',
      vi: 'Phần trước của vỏ não hồi đai liên kết mạnh với các vùng về phần thưởng và cảm xúc. Còn phần sau nổi bật với những “đối tác” nào?',
    },
    options: [
      { id: 'parietal-hippocampus', text: { en: 'The parietal lobe and the hippocampus', vi: 'Thuỳ đỉnh và hồi hải mã' } },
      { id: 'cerebellum-medulla', text: { en: 'The cerebellum and the medulla', vi: 'Tiểu não và hành não' } },
      { id: 'pons-spinal-cord', text: { en: 'The pons and the spinal cord', vi: 'Cầu não và tuỷ sống' } },
      { id: 'pituitary-hypothalamus', text: { en: 'The pituitary gland and the hypothalamus', vi: 'Tuyến yên và vùng dưới đồi' } },
    ],
    answer: 'parietal-hippocampus',
    explanation: {
      en: 'The back part receives spatial information from the parietal lobe and passes it towards the memory system of the hippocampus. This may help tie memories to places.',
      vi: 'Phần sau nhận thông tin không gian từ thuỳ đỉnh rồi chuyển về phía hệ thống trí nhớ của hồi hải mã. Điều này có thể giúp gắn ký ức với nơi chốn.',
    },
    regionId: 'cingulate-cortex',
    difficulty: 3,
    sources: [CINGULATE_REVIEW],
  },
];

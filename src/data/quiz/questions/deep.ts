/**
 * Quiz questions about the regions in the deep layer: five per region, two easy, two medium and one hard.
 */
import {
  AMYGDALA_CHAPTER,
  AUTONOMIC_CONTROL,
  HIGHER_CORTICAL_FUNCTIONS,
  HIPPOCAMPUS_CHAPTER,
  HYPOTHALAMUS_STRUCTURE,
  MAPPING_THE_BRAIN,
  OLFACTION_CHAPTER,
  PITUITARY_CONTROL,
  VISUAL_PATHWAYS,
  WHERE_MEMORIES_ARE_STORED,
} from '../../regions/content/sources.ts';
import { regionOptions, type FunctionQuestion } from '../schema.ts';
import { COGNITIVE_THALAMUS, FEAR_AND_FACES, FLUID_CIRCULATION, LIMBIC_SYSTEM, TAXI_DRIVERS, VENTRICLE_ENLARGEMENT } from '../sources.ts';

export const deepQuestions: readonly FunctionQuestion[] = [
  // Corpus callosum
  {
    id: 'callosum-largest-bundle',
    prompt: {
      en: 'Which structure is the largest bundle of nerve fibres linking the left and right halves of the brain?',
      vi: 'Cấu trúc nào là bó sợi thần kinh lớn nhất nối nửa não trái với nửa não phải?',
    },
    options: regionOptions('corpus-callosum', 'thalamus', 'basal-ganglia', 'pons'),
    answer: 'corpus-callosum',
    explanation: {
      en: 'The corpus callosum carries information about the senses, movement and much else between the two halves. A few smaller bundles connect them as well.',
      vi: 'Thể chai chuyển thông tin về cảm giác, cử động và nhiều thứ khác qua lại giữa hai nửa não. Ngoài ra còn vài bó nhỏ hơn cũng nối hai bên.',
    },
    regionId: 'corpus-callosum',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks', 'qbi-corpus-callosum'],
  },
  {
    id: 'callosum-made-of',
    prompt: { en: 'What is the corpus callosum mainly made of?', vi: 'Thể chai chủ yếu được tạo nên từ gì?' },
    options: [
      { id: 'nerve-fibres', text: { en: 'A thick bundle of nerve fibres', vi: 'Một bó sợi thần kinh dày' } },
      { id: 'fluid', text: { en: 'A pocket filled with clear fluid', vi: 'Một túi chứa đầy chất lỏng trong suốt' } },
      { id: 'cortex', text: { en: 'A folded sheet of grey matter', vi: 'Một lớp chất xám gấp nếp' } },
      { id: 'blood-vessels', text: { en: 'A dense web of blood vessels', vi: 'Một mạng mạch máu dày đặc' } },
    ],
    answer: 'nerve-fibres',
    explanation: {
      en: 'It holds roughly 300 million nerve fibres and is the largest white-matter structure in the brain. Its job is to carry signals across, not to store fluid or supply the brain with blood.',
      vi: 'Thể chai có khoảng 300 triệu sợi thần kinh và là cấu trúc chất trắng lớn nhất trong não. Phần này truyền tín hiệu qua lại, chứ không chứa dịch hay đưa máu nuôi não.',
    },
    regionId: 'corpus-callosum',
    difficulty: 1,
    sources: ['qbi-corpus-callosum'],
  },
  {
    id: 'callosum-spoon-left-hand',
    prompt: {
      en: 'With your eyes closed, you name a spoon held in your left hand. For most people, which structure helps the right half of the brain share this with language areas on the left?',
      vi: 'Bạn nhắm mắt và nói được tên vật đang cầm ở tay trái: một chiếc thìa. Ở phần lớn mọi người, cấu trúc nào giúp nửa não phải chia sẻ thông tin này với các vùng ngôn ngữ bên trái?',
    },
    options: regionOptions('corpus-callosum', 'hypothalamus', 'medulla', 'ventricles'),
    answer: 'corpus-callosum',
    explanation: {
      en: 'Touch from the left hand mainly reaches the right half of the brain, while language usually relies more on the left. The corpus callosum passes the information across.',
      vi: 'Xúc giác từ tay trái chủ yếu tới nửa não phải, trong khi ngôn ngữ thường dựa nhiều hơn vào bên trái. Thể chai giúp chuyển thông tin sang phía bên kia.',
    },
    regionId: 'corpus-callosum',
    difficulty: 2,
    sources: ['de-haan-split-brain', HIGHER_CORTICAL_FUNCTIONS],
  },
  {
    id: 'callosum-epilepsy-surgery',
    prompt: {
      en: 'As a last resort in some severe epilepsies, surgeons cut the corpus callosum. What is the aim?',
      vi: 'Với một số ca động kinh nặng, khi không còn cách nào khác, bác sĩ cắt thể chai. Làm vậy để làm gì?',
    },
    options: [
      { id: 'stop-spread', text: { en: 'To stop seizures from spreading across the brain', vi: 'Để cơn động kinh không lan rộng trong não' } },
      { id: 'remove-origin', text: { en: 'To remove the place where the seizures begin', vi: 'Để lấy đi chỗ mà cơn động kinh bắt đầu' } },
      { id: 'drain-fluid', text: { en: 'To drain extra fluid from the middle of the brain', vi: 'Để dẫn bớt dịch dư ra khỏi phần giữa não' } },
      { id: 'balance-halves', text: { en: 'To let the weaker half of the brain grow stronger', vi: 'Để nửa não yếu hơn trở nên khoẻ hơn' } },
    ],
    answer: 'stop-spread',
    explanation: {
      en: 'A seizure can travel along the same fibres that normally carry information. Cutting them limits the spread, but the two halves then share less with each other.',
      vi: 'Cơn động kinh có thể lan theo chính những sợi vốn dùng để truyền thông tin. Cắt đi thì cơn khó lan hơn, nhưng hai nửa não cũng chia sẻ với nhau ít hơn.',
    },
    regionId: 'corpus-callosum',
    difficulty: 2,
    sources: ['qbi-corpus-callosum', HIGHER_CORTICAL_FUNCTIONS],
  },
  {
    id: 'callosum-split-brain-test',
    prompt: {
      en: 'In classic tests, people with a cut corpus callosum could not name a picture shown only to the right half of the brain. What could they often still do?',
      vi: 'Trong các thí nghiệm kinh điển, khi một bức hình chỉ hiện cho nửa não phải thấy, người bị cắt thể chai không nói được tên hình. Họ thường vẫn làm được gì?',
    },
    options: [
      { id: 'left-hand', text: { en: 'Pick out the matching object with the left hand', vi: 'Dùng tay trái chọn đúng đồ vật tương ứng' } },
      { id: 'right-hand', text: { en: 'Pick out the matching object with the right hand only', vi: 'Chọn đúng đồ vật, nhưng chỉ bằng tay phải' } },
      { id: 'describe', text: { en: 'Describe the picture in words, just without its name', vi: 'Tả bức hình bằng lời, chỉ là không nói được tên' } },
      { id: 'write-name', text: { en: 'Write down its name with the right hand', vi: 'Dùng tay phải viết tên bức hình ra giấy' } },
    ],
    answer: 'left-hand',
    explanation: {
      en: 'The right half of the brain had seen the picture and mainly controls the left hand. Speech usually relies on the left half, which had not seen it. Results do vary between patients and tasks.',
      vi: 'Nửa não phải đã thấy bức hình, và nửa này chủ yếu điều khiển tay trái. Còn lời nói thường dựa vào nửa não trái, bên không nhìn thấy hình. Kết quả có khác nhau tuỳ người và tuỳ bài thử.',
    },
    regionId: 'corpus-callosum',
    difficulty: 3,
    sources: [HIGHER_CORTICAL_FUNCTIONS, 'de-haan-split-brain'],
  },

  // Thalamus
  {
    id: 'thalamus-shared-stop',
    prompt: {
      en: 'Signals about sight, sound and touch take different paths, yet most of them stop at the same structure before they reach the cortex. Which one?',
      vi: 'Tín hiệu về hình ảnh, âm thanh và xúc giác đi những đường khác nhau, nhưng phần lớn đều dừng ở cùng một cấu trúc trước khi tới vỏ não. Đó là cấu trúc nào?',
    },
    options: regionOptions('thalamus', 'cerebellum', 'amygdala', 'corpus-callosum'),
    answer: 'thalamus',
    explanation: {
      en: 'The thalamus passes most sensory information on to the cortex and helps to decide what comes first. Different parts of it serve different senses.',
      vi: 'Đồi thị chuyển phần lớn thông tin giác quan lên vỏ não và góp phần quyết định cái gì được ưu tiên. Mỗi phần của đồi thị phục vụ những giác quan khác nhau.',
    },
    regionId: 'thalamus',
    difficulty: 1,
    sources: [MAPPING_THE_BRAIN, 'brainfacts-brain-landmarks'],
  },
  {
    id: 'thalamus-above-midbrain',
    prompt: {
      en: 'Which structure lies near the centre of the brain, directly above the midbrain, with one on each side?',
      vi: 'Cấu trúc nào nằm gần chính giữa não, ngay trên não giữa, và mỗi bên có một khối?',
    },
    options: regionOptions('thalamus', 'medulla', 'cerebellum', 'insula'),
    answer: 'thalamus',
    explanation: {
      en: 'The midbrain sits just beneath the thalamus. From this central spot the thalamus exchanges signals with many parts of the cortex.',
      vi: 'Não giữa nằm ngay bên dưới đồi thị. Từ vị trí trung tâm này, đồi thị trao đổi tín hiệu với nhiều phần của vỏ não.',
    },
    regionId: 'thalamus',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks'],
  },
  {
    id: 'thalamus-smell-exception',
    prompt: {
      en: 'One sense has a main route that reaches the cortex without stopping at the thalamus first. Which sense is it?',
      vi: 'Có một giác quan mà đường dẫn chính tới thẳng vỏ não, không dừng ở đồi thị trước. Đó là giác quan nào?',
    },
    options: [
      { id: 'smell', text: { en: 'Smell', vi: 'Khứu giác' } },
      { id: 'sight', text: { en: 'Sight', vi: 'Thị giác' } },
      { id: 'hearing', text: { en: 'Hearing', vi: 'Thính giác' } },
      { id: 'touch', text: { en: 'Touch', vi: 'Xúc giác' } },
    ],
    answer: 'smell',
    explanation: {
      en: 'Smell signals go from the olfactory bulb to the smell areas of the cortex without a direct stop in the thalamus. Sight, hearing and touch all pass through it.',
      vi: 'Tín hiệu mùi đi từ hành khứu tới các vùng khứu giác của vỏ não mà không dừng trực tiếp ở đồi thị. Còn thị giác, thính giác và xúc giác đều đi qua đó.',
    },
    regionId: 'thalamus',
    difficulty: 2,
    sources: [OLFACTION_CHAPTER, VISUAL_PATHWAYS],
  },
  {
    id: 'thalamus-more-than-relay',
    prompt: {
      en: 'People used to describe the thalamus as little more than a relay station. How does newer research see it?',
      vi: 'Trước đây, người ta coi đồi thị gần như chỉ là trạm trung chuyển. Các nghiên cứu mới hơn nhìn đồi thị thế nào?',
    },
    options: [
      { id: 'active-partner', text: { en: 'As an active partner of the cortex in thinking', vi: 'Là đối tác tích cực của vỏ não khi ta suy nghĩ' } },
      { id: 'one-way', text: { en: 'As a relay that gets nothing back from the cortex', vi: 'Là trạm chuyển một chiều, vỏ não không gửi gì ngược lại' } },
      { id: 'memory-store', text: { en: 'As the place where all lifelong memories are stored', vi: 'Là nơi lưu giữ toàn bộ ký ức của cả đời người' } },
      { id: 'movement-only', text: { en: 'As a relay for movement, with no part in the senses', vi: 'Là trạm chuyển cho cử động, không liên quan tới giác quan' } },
    ],
    answer: 'active-partner',
    explanation: {
      en: 'Many of its parts exchange signals with the cortex in both directions. As well as passing on sensory signals, they are thought to help keep and update what we have in mind.',
      vi: 'Nhiều phần của đồi thị trao đổi tín hiệu hai chiều với vỏ não. Ngoài việc chuyển tín hiệu giác quan, những phần này được cho là giúp giữ và cập nhật điều ta đang nghĩ.',
    },
    regionId: 'thalamus',
    difficulty: 2,
    sources: [COGNITIVE_THALAMUS],
  },
  {
    id: 'thalamus-movement-loops',
    prompt: {
      en: 'The basal ganglia and the cerebellum both help shape movements planned by the cortex. Through which structure do their signals reach the motor cortex?',
      vi: 'Hạch nền và tiểu não đều giúp điều chỉnh những cử động mà vỏ não đã lên kế hoạch. Tín hiệu của hai nơi này tới vỏ não vận động qua cấu trúc nào?',
    },
    options: regionOptions('thalamus', 'corpus-callosum', 'hippocampus', 'medulla'),
    answer: 'thalamus',
    explanation: {
      en: 'Signals from the basal ganglia and the cerebellum always reach the motor cortex by way of the thalamus. So the thalamus matters for movement as well as for the senses.',
      vi: 'Tín hiệu từ hạch nền và tiểu não luôn đi qua đồi thị rồi mới tới vỏ não vận động. Vì vậy đồi thị quan trọng với cả cử động, chứ không riêng gì giác quan.',
    },
    regionId: 'thalamus',
    difficulty: 3,
    sources: ['uth-motor-cortex'],
  },

  // Hypothalamus
  {
    id: 'hypothalamus-hot-day',
    prompt: {
      en: 'On a hot day you start to sweat before you think about it. Which of these areas senses that your blood is warming and helps cool you down?',
      vi: 'Trời nóng, bạn đổ mồ hôi trước cả khi kịp nghĩ tới. Vùng nào dưới đây nhận ra máu đang ấm lên và giúp cơ thể hạ nhiệt?',
    },
    options: regionOptions('hypothalamus', 'hippocampus', 'occipital-lobe', 'motor-cortex'),
    answer: 'hypothalamus',
    explanation: {
      en: 'Some cells in the hypothalamus fire faster as the blood warms. They help send more blood to the skin and trigger sweating.',
      vi: 'Một số tế bào ở vùng dưới đồi phát xung nhanh hơn khi máu ấm lên. Nhờ đó, máu dồn ra da nhiều hơn và mồ hôi bắt đầu đổ.',
    },
    regionId: 'hypothalamus',
    difficulty: 1,
    sources: [AUTONOMIC_CONTROL],
  },
  {
    id: 'hypothalamus-pituitary',
    prompt: {
      en: 'Which area sends hormone signals to the body through the pituitary gland, which hangs just below it?',
      vi: 'Ngay bên dưới vùng này là tuyến yên. Qua tuyến yên, vùng này gửi tín hiệu hormone đi khắp cơ thể. Đó là vùng nào?',
    },
    options: regionOptions('hypothalamus', 'cerebellum', 'amygdala', 'corpus-callosum'),
    answer: 'hypothalamus',
    explanation: {
      en: 'The hypothalamus tells the pituitary which hormones to release. It also makes some hormones itself, which enter the blood in the pituitary, and it acts through nerves on the brainstem and spinal cord.',
      vi: 'Vùng dưới đồi báo cho tuyến yên biết cần tiết hormone nào. Có những hormone do chính vùng dưới đồi tạo ra rồi thả vào máu ở tuyến yên, và vùng này còn tác động tới thân não và tuỷ sống qua dây thần kinh.',
    },
    regionId: 'hypothalamus',
    difficulty: 1,
    sources: ['brainfacts-brain-landmarks', PITUITARY_CONTROL, AUTONOMIC_CONTROL],
  },
  {
    id: 'hypothalamus-jet-lag',
    prompt: {
      en: 'After a long flight you are wide awake at 3 a.m. Your body’s main daily clock, a small group of cells, has not caught up yet. Where is it?',
      vi: 'Sau chuyến bay dài, 3\u00a0giờ sáng bạn vẫn tỉnh như sáo. Đồng hồ ngày đêm chính của cơ thể, một nhóm tế bào nhỏ, chưa kịp chỉnh lại. Chiếc đồng hồ này nằm ở đâu?',
    },
    options: regionOptions('hypothalamus', 'hippocampus', 'cerebellum', 'basal-ganglia'),
    answer: 'hypothalamus',
    explanation: {
      en: 'The clock is the suprachiasmatic nucleus, a tiny part of the hypothalamus. Light through the eyes resets it a little each day, so it needs time after a jump across time zones.',
      vi: 'Chiếc đồng hồ này là nhân trên giao thoa thị giác, một phần rất nhỏ của vùng dưới đồi. Mỗi ngày, ánh sáng qua mắt chỉnh lại đồng hồ một chút, nên sau khi bay qua nhiều múi giờ thì cần thời gian để theo kịp.',
    },
    regionId: 'hypothalamus',
    difficulty: 2,
    sources: [HYPOTHALAMUS_STRUCTURE],
  },
  {
    id: 'hypothalamus-fever',
    prompt: {
      en: 'The hypothalamus works a bit like a thermostat. What happens to it during a fever caused by an infection?',
      vi: 'Vùng dưới đồi hoạt động hơi giống bộ điều nhiệt. Khi ta sốt do nhiễm trùng, ở đó có gì thay đổi?',
    },
    options: [
      { id: 'target-raised', text: { en: 'Its target temperature is raised', vi: 'Mức nhiệt mục tiêu bị đẩy lên cao' } },
      { id: 'target-lowered', text: { en: 'Its target temperature is lowered', vi: 'Mức nhiệt mục tiêu bị hạ xuống thấp' } },
      { id: 'switches-off', text: { en: 'It switches off until the infection is over', vi: 'Vùng này ngừng hoạt động tới khi hết nhiễm trùng' } },
      { id: 'only-skin', text: { en: 'Nothing changes there, only the skin gets warm', vi: 'Không có gì thay đổi, chỉ có da nóng lên' } },
    ],
    answer: 'target-raised',
    explanation: {
      en: 'Substances released during an infection shift the balance of temperature-sensing cells, so the body keeps itself at a higher temperature. On a hot summer day you may also get too warm, but then the target has not been raised.',
      vi: 'Các chất tiết ra khi nhiễm trùng làm thay đổi cân bằng giữa những tế bào cảm nhận nhiệt, nên cơ thể tự giữ ở mức nhiệt cao hơn. Khi trời nắng bạn cũng có thể bị nóng quá, nhưng lúc đó mức mục tiêu không bị đẩy lên.',
    },
    regionId: 'hypothalamus',
    difficulty: 2,
    sources: [AUTONOMIC_CONTROL],
  },
  {
    id: 'hypothalamus-saving-water',
    prompt: {
      en: 'You have had little to drink all day. Cells in which area make vasopressin, the hormone that tells the kidneys to hold on to water?',
      vi: 'Cả ngày bạn uống ít nước. Tế bào ở vùng nào tạo ra vasopressin, hormone báo cho thận giữ nước lại?',
    },
    options: regionOptions('hypothalamus', 'medulla', 'amygdala', 'thalamus'),
    answer: 'hypothalamus',
    explanation: {
      en: 'Cells in the hypothalamus make vasopressin and send it down their long fibres to the pituitary gland, which releases it into the blood. The pituitary is the exit, not the place where it is made.',
      vi: 'Tế bào ở vùng dưới đồi tạo ra vasopressin, rồi đưa theo các sợi dài xuống tuyến yên để thả vào máu. Tuyến yên là cửa ra chứ không phải nơi sản xuất.',
    },
    regionId: 'hypothalamus',
    difficulty: 3,
    sources: [PITUITARY_CONTROL, AUTONOMIC_CONTROL],
  },

  // Hippocampus
  {
    id: 'hippocampus-coffee-last-week',
    prompt: {
      en: 'You remember last week’s coffee with a friend: who, where and when. Which of these areas helps most to join these pieces into one new memory?',
      vi: 'Bạn nhớ buổi cà phê với bạn tuần trước: gặp ai, ở đâu, lúc nào. Vùng nào dưới đây giúp nhiều nhất để ghép những mảnh đó thành một ký ức mới?',
    },
    options: regionOptions('hippocampus', 'occipital-lobe', 'motor-cortex', 'medulla'),
    answer: 'hippocampus',
    explanation: {
      en: 'The hippocampus links the what, where and when of an experience. The pieces themselves are handled by various areas of the cortex.',
      vi: 'Hồi hải mã nối “cái gì, ở đâu, khi nào” của một trải nghiệm lại với nhau. Còn từng mảnh riêng thì do nhiều vùng vỏ não khác nhau xử lý.',
    },
    regionId: 'hippocampus',
    difficulty: 1,
    sources: ['brainfacts-facets-of-memory', WHERE_MEMORIES_ARE_STORED],
  },
  {
    id: 'hippocampus-seahorse',
    prompt: {
      en: 'Which curved, folded structure is named after the Greek word for seahorse?',
      vi: 'Cấu trúc uốn cong, cuộn lại nào có tên quốc tế bắt nguồn từ chữ Hy Lạp chỉ con cá ngựa?',
    },
    options: regionOptions('hippocampus', 'amygdala', 'thalamus', 'insula'),
    answer: 'hippocampus',
    explanation: {
      en: 'The hippocampus gets its seahorse shape from the way it folds as the brain develops. The amygdala, just in front of it, is compared to an almond instead.',
      vi: 'Khi não hình thành, hồi hải mã cuộn lại theo cách khiến nó trông giống cá ngựa. Hạch hạnh nhân nằm ngay phía trước thì được ví với hạt hạnh nhân.',
    },
    regionId: 'hippocampus',
    difficulty: 1,
    sources: [HIPPOCAMPUS_CHAPTER, LIMBIC_SYSTEM],
  },
  {
    id: 'hippocampus-taxi-drivers',
    prompt: {
      en: 'London taxi drivers learn to find their way around a huge city. In a study from 2000, the back part of one area was larger in them than in other people. Which area?',
      vi: 'Tài xế taxi London phải thuộc đường khắp một thành phố khổng lồ. Trong một nghiên cứu năm 2000, có một vùng mà phần sau ở họ lớn hơn ở người khác. Đó là vùng nào?',
    },
    options: regionOptions('hippocampus', 'cerebellum', 'motor-cortex', 'occipital-lobe'),
    answer: 'hippocampus',
    explanation: {
      en: 'The hippocampus helps us find our way around. The study was small and found only a link, and the front part was smaller, so it does not mean that driving simply makes the area bigger.',
      vi: 'Hồi hải mã góp phần giúp ta định hướng và tìm đường. Nghiên cứu này nhỏ, chỉ cho thấy mối liên hệ, và phần trước lại nhỏ hơn, nên không thể nói đơn giản là lái xe làm vùng này to ra.',
    },
    regionId: 'hippocampus',
    difficulty: 2,
    sources: [TAXI_DRIVERS, LIMBIC_SYSTEM],
  },
  {
    id: 'hippocampus-not-a-warehouse',
    prompt: {
      en: 'The hippocampus helps form new memories. What is thought to happen to many of them over time?',
      vi: 'Hồi hải mã giúp tạo ký ức mới. Theo thời gian, nhiều ký ức trong số đó được cho là sẽ ra sao?',
    },
    options: [
      { id: 'rely-on-cortex', text: { en: 'They come to rely more on other areas of the cortex', vi: 'Chúng dần dựa nhiều hơn vào các vùng khác của vỏ não' } },
      { id: 'stay-forever', text: { en: 'They all stay in the hippocampus and nowhere else', vi: 'Tất cả nằm lại trong hồi hải mã, không ở đâu khác' } },
      { id: 'move-to-brainstem', text: { en: 'They move down into the brainstem for safekeeping', vi: 'Chúng chuyển xuống thân não để cất giữ lâu dài' } },
      { id: 'one-cell-each', text: { en: 'Each one shrinks into a single nerve cell', vi: 'Mỗi ký ức thu gọn lại vào đúng một tế bào thần kinh' } },
    ],
    answer: 'rely-on-cortex',
    explanation: {
      en: 'The hippocampus is not a warehouse for all memories. Researchers think that information is gradually passed to the cortex, and that sleep helps with this.',
      vi: 'Hồi hải mã không phải nhà kho chứa mọi ký ức. Các nhà nghiên cứu cho rằng thông tin dần được chuyển sang vỏ não, và giấc ngủ giúp cho việc này.',
    },
    regionId: 'hippocampus',
    difficulty: 2,
    sources: [WHERE_MEMORIES_ARE_STORED],
  },
  {
    id: 'hippocampus-reaction-without-recall',
    prompt: {
      en: 'In a study, some colours were followed by a scary horn. The bodies of one group learned to react to those colours, yet these people could not recall which colours they were. Which area was damaged?',
      vi: 'Trong một nghiên cứu, sau vài màu nhất định là một tiếng còi đáng sợ. Có một nhóm mà cơ thể học được cách phản ứng với các màu đó, nhưng họ không nhớ nổi là màu nào. Họ bị tổn thương vùng nào?',
    },
    options: regionOptions('hippocampus', 'amygdala', 'occipital-lobe', 'motor-cortex'),
    answer: 'hippocampus',
    explanation: {
      en: 'Without a healthy hippocampus, people could not remember the facts, but their bodies still learned to react. People with amygdala damage showed the reverse pattern.',
      vi: 'Khi hồi hải mã bị tổn thương, người ta không nhớ được sự việc, nhưng cơ thể vẫn học được cách phản ứng. Người bị tổn thương hạch hạnh nhân thì ngược lại.',
    },
    regionId: 'hippocampus',
    difficulty: 3,
    sources: [AMYGDALA_CHAPTER],
  },

  // Amygdala
  {
    id: 'amygdala-barking-dog',
    prompt: {
      en: 'A dog once bit you, and now a bark makes you tense. Which of these areas helps most to link the sound with the bad experience?',
      vi: 'Bạn từng bị chó cắn, nên giờ cứ nghe tiếng sủa là căng người. Vùng nào dưới đây giúp nhiều nhất để gắn âm thanh đó với trải nghiệm xấu?',
    },
    options: regionOptions('amygdala', 'occipital-lobe', 'motor-cortex', 'corpus-callosum'),
    answer: 'amygdala',
    explanation: {
      en: 'The amygdala receives information from all the senses and helps us learn what signals danger or reward. It then influences areas that change heartbeat and breathing.',
      vi: 'Hạch hạnh nhân nhận thông tin từ mọi giác quan và giúp ta học xem điều gì báo hiệu nguy hiểm hay phần thưởng. Sau đó, tín hiệu từ đây tác động tới những vùng làm thay đổi nhịp tim và hơi thở.',
    },
    regionId: 'amygdala',
    difficulty: 1,
    sources: [AMYGDALA_CHAPTER, 'brainfacts-anatomy-of-emotions'],
  },
  {
    id: 'amygdala-in-front-of-hippocampus',
    prompt: {
      en: 'Which small structure lies deep in the temporal lobe, right at the front end of the hippocampus?',
      vi: 'Cấu trúc nhỏ nào nằm sâu trong thuỳ thái dương, ngay sát đầu trước của hồi hải mã?',
    },
    options: regionOptions('amygdala', 'thalamus', 'pons', 'insula'),
    answer: 'amygdala',
    explanation: {
      en: 'The amygdala sits directly in front of the hippocampus, one on each side. The two neighbours also work together: we tend to remember emotional events better.',
      vi: 'Hạch hạnh nhân nằm ngay trước hồi hải mã, mỗi bên não một cái. Hai vùng cạnh nhau này cũng hay phối hợp: ta thường nhớ rõ hơn những chuyện nhiều cảm xúc.',
    },
    regionId: 'amygdala',
    difficulty: 1,
    sources: [AMYGDALA_CHAPTER, LIMBIC_SYSTEM],
  },
  {
    id: 'amygdala-not-fear-centre',
    prompt: {
      en: 'The amygdala is often called “the fear centre”. Why is that too simple?',
      vi: 'Hạch hạnh nhân hay được gọi là “trung tâm sợ hãi”. Vì sao nói vậy là quá đơn giản?',
    },
    options: [
      { id: 'also-rewards', text: { en: 'It also takes part in learning about rewards', vi: 'Vì vùng này còn tham gia vào việc học về phần thưởng' } },
      { id: 'no-fear', text: { en: 'It has been shown to play no part in fear', vi: 'Vì vùng này đã được chứng minh là không liên quan tới sợ hãi' } },
      { id: 'only-sounds', text: { en: 'It reacts to sounds but never to anything seen', vi: 'Vì vùng này chỉ phản ứng với âm thanh, không bao giờ với hình ảnh' } },
      { id: 'only-when-aware', text: { en: 'It reacts only once we know that we are afraid', vi: 'Vì vùng này chỉ phản ứng khi ta đã biết rõ là mình đang sợ' } },
    ],
    answer: 'also-rewards',
    explanation: {
      en: 'The amygdala helps us learn what matters to us, pleasant as well as frightening. It does play a part in fear, but as one member of a larger network.',
      vi: 'Hạch hạnh nhân giúp ta học xem điều gì đáng để tâm, cả dễ chịu lẫn đáng sợ. Vùng này có tham gia vào nỗi sợ, nhưng chỉ là một thành viên trong mạng lưới lớn hơn.',
    },
    regionId: 'amygdala',
    difficulty: 2,
    sources: [AMYGDALA_CHAPTER, 'brainfacts-anatomy-of-emotions'],
  },
  {
    id: 'amygdala-reading-faces',
    prompt: {
      en: 'People with damage to the amygdala on both sides look at photos of faces. What may they find unusually hard?',
      vi: 'Những người bị tổn thương hạch hạnh nhân ở cả hai bên xem ảnh các khuôn mặt. Điều gì có thể khó với họ hơn bình thường?',
    },
    options: [
      { id: 'recognise-fear', text: { en: 'Recognising that a face looks afraid', vi: 'Nhận ra một khuôn mặt đang sợ hãi' } },
      { id: 'recognise-person', text: { en: 'Telling which familiar person it is', vi: 'Nhận ra người quen trong ảnh là ai' } },
      { id: 'see-colours', text: { en: 'Seeing the colours in the photo', vi: 'Nhìn thấy màu sắc trong bức ảnh' } },
      { id: 'notice-face', text: { en: 'Noticing that there is a face at all', vi: 'Nhận thấy trong ảnh có một khuôn mặt' } },
    ],
    answer: 'recognise-fear',
    explanation: {
      en: 'Such damage can make it hard to see fear in a face, even when you can still tell who the person is. Identifying faces relies more on areas on the underside of the brain, in the temporal and occipital lobes.',
      vi: 'Tổn thương như vậy có thể khiến họ khó nhận ra nỗi sợ trên khuôn mặt, dù vẫn biết đó là ai. Việc nhận ra người quen dựa nhiều hơn vào các vùng ở mặt dưới não, thuộc thuỳ thái dương và thuỳ chẩm.',
    },
    regionId: 'amygdala',
    difficulty: 2,
    sources: [AMYGDALA_CHAPTER, FEAR_AND_FACES, HIGHER_CORTICAL_FUNCTIONS],
  },
  {
    id: 'amygdala-recall-without-reaction',
    prompt: {
      en: 'In a study, some colours were followed by a scary horn. One group could say which colours these were, but their bodies never learned to react to them. Which area was damaged?',
      vi: 'Trong một nghiên cứu, sau vài màu nhất định là một tiếng còi đáng sợ. Có một nhóm nói đúng đó là những màu nào, nhưng cơ thể họ không hề học được cách phản ứng. Họ bị tổn thương vùng nào?',
    },
    options: regionOptions('amygdala', 'hippocampus', 'occipital-lobe', 'motor-cortex'),
    answer: 'amygdala',
    explanation: {
      en: 'They remembered the facts, but the emotional learning did not take place. People with hippocampal damage showed the reverse, a sign that the two areas support different kinds of memory.',
      vi: 'Họ nhớ được sự việc, nhưng cơ thể không học được phản ứng cảm xúc. Người bị tổn thương hồi hải mã thì ngược lại, cho thấy hai vùng này góp sức cho những loại trí nhớ khác nhau.',
    },
    regionId: 'amygdala',
    difficulty: 3,
    sources: [AMYGDALA_CHAPTER],
  },

  // Basal ganglia
  {
    id: 'basal-ganglia-gate',
    prompt: {
      en: 'The cortex can prepare several actions at once. Which of these areas works a bit like a gate, helping one go ahead while the others are held back?',
      vi: 'Vỏ não có thể chuẩn bị nhiều hành động cùng lúc. Vùng nào dưới đây hơi giống một cánh cổng, giúp một hành động đi qua và giữ những hành động khác lại?',
    },
    options: regionOptions('basal-ganglia', 'occipital-lobe', 'hippocampus', 'medulla'),
    answer: 'basal-ganglia',
    explanation: {
      en: 'Loops through the basal ganglia and the thalamus help release the actions we want and quieten those that compete with them. The cortex stays part of the loop all the time.',
      vi: 'Các vòng nối qua hạch nền và đồi thị giúp hành động ta muốn được đi qua và làm lắng những hành động cạnh tranh. Vỏ não luôn là một phần của vòng nối đó.',
    },
    regionId: 'basal-ganglia',
    difficulty: 1,
    sources: ['uth-basal-ganglia'],
  },
  {
    id: 'basal-ganglia-shoelaces',
    prompt: {
      en: 'Tying your shoelaces once needed your full attention; now it runs almost by itself. Which of these deep structures contribute most to forming such habits?',
      vi: 'Hồi mới tập, bạn phải chú ý từng bước mới buộc được dây giày, giờ thì tay gần như tự làm. Cấu trúc nằm sâu nào dưới đây góp phần nhiều nhất vào việc hình thành thói quen như vậy?',
    },
    options: regionOptions('basal-ganglia', 'hypothalamus', 'ventricles', 'corpus-callosum'),
    answer: 'basal-ganglia',
    explanation: {
      en: 'The basal ganglia take part in forming habits and in putting sequences of movements together. The cortex and the cerebellum also help us learn such skills.',
      vi: 'Hạch nền tham gia hình thành thói quen và ghép các động tác thành chuỗi. Vỏ não và tiểu não cũng góp phần vào việc học những kỹ năng này.',
    },
    regionId: 'basal-ganglia',
    difficulty: 1,
    sources: [WHERE_MEMORIES_ARE_STORED, 'uth-basal-ganglia'],
  },
  {
    id: 'basal-ganglia-parkinson',
    prompt: {
      en: 'In Parkinson’s disease, midbrain cells that make dopamine are lost, and movements become slow and hard to start. Which area loses much of its dopamine supply?',
      vi: 'Trong bệnh Parkinson, các tế bào tạo dopamine ở não giữa mất dần, khiến cử động chậm và khó bắt đầu. Vùng nào vì thế mà thiếu đi phần lớn dopamine?',
    },
    options: regionOptions('basal-ganglia', 'occipital-lobe', 'medulla', 'corpus-callosum'),
    answer: 'basal-ganglia',
    explanation: {
      en: 'Dopamine from the midbrain tunes the pathways in the basal ganglia that help release movements. With less of it, the “gate” opens less easily.',
      vi: 'Dopamine từ não giữa điều chỉnh những đường dẫn trong hạch nền giúp cử động bắt đầu. Khi thiếu dopamine, “cánh cổng” khó mở hơn.',
    },
    regionId: 'basal-ganglia',
    difficulty: 2,
    sources: ['uth-basal-ganglia'],
  },
  {
    id: 'basal-ganglia-huntington',
    prompt: {
      en: 'Huntington’s disease affects a circuit of the basal ganglia. Which change in movement is typical?',
      vi: 'Bệnh Huntington ảnh hưởng tới một mạch của hạch nền. Cử động của người bệnh thường thay đổi thế nào?',
    },
    options: [
      { id: 'unintended', text: { en: 'Movements appear that the person does not intend', vi: 'Xuất hiện những cử động ngoài ý muốn' } },
      { id: 'one-side-paralysed', text: { en: 'All movement on one side is suddenly lost', vi: 'Đột ngột mất hẳn cử động ở một bên người' } },
      { id: 'only-eyes', text: { en: 'Every movement is lost except those of the eyes', vi: 'Mất mọi cử động, chỉ còn cử động được mắt' } },
      { id: 'slow-start', text: { en: 'Movements turn slow and become hard to start', vi: 'Cử động trở nên chậm và khó bắt đầu' } },
    ],
    answer: 'unintended',
    explanation: {
      en: 'Cells that normally help hold movements back are lost, so unwanted ones slip through, often in the limbs and face. In many ways this is the opposite of Parkinson’s disease.',
      vi: 'Bệnh làm mất những tế bào vốn góp phần giữ cử động lại, nên các cử động không mong muốn lọt qua, thường ở tay chân và mặt. Về nhiều mặt, điều này trái ngược với bệnh Parkinson.',
    },
    regionId: 'basal-ganglia',
    difficulty: 2,
    sources: ['uth-basal-ganglia'],
  },
  {
    id: 'basal-ganglia-beyond-movement',
    prompt: {
      en: 'Which statement about the basal ganglia fits what we know today?',
      vi: 'Về hạch nền, câu nào đúng với hiểu biết hiện nay?',
    },
    options: [
      {
        id: 'loops-with-thinking',
        text: { en: 'They also form loops with areas for thinking and emotion', vi: 'Còn tạo vòng nối với các vùng về suy nghĩ và cảm xúc' },
      },
      {
        id: 'movement-only',
        text: { en: 'They deal with movement and take part in nothing else at all', vi: 'Chỉ lo cử động và hoàn toàn không tham gia việc gì khác' },
      },
      {
        id: 'direct-to-muscles',
        text: { en: 'They send their commands straight to the muscles', vi: 'Gửi mệnh lệnh thẳng tới các cơ' },
      },
      {
        id: 'single-block',
        text: { en: 'They are one single structure in the middle of the brain', vi: 'Là một khối duy nhất nằm chính giữa não' },
      },
    ],
    answer: 'loops-with-thinking',
    explanation: {
      en: 'Some loops run through the prefrontal cortex and areas linked to emotion, so the basal ganglia are thought to help select thoughts as well as actions. They send most of their signals to the thalamus, not to the muscles.',
      vi: 'Một số vòng nối đi qua vỏ não trước trán và những vùng liên quan tới cảm xúc, nên hạch nền được cho là giúp chọn cả suy nghĩ lẫn hành động. Tín hiệu từ hạch nền chủ yếu đi tới đồi thị, không tới cơ.',
    },
    regionId: 'basal-ganglia',
    difficulty: 3,
    sources: ['uth-basal-ganglia'],
  },

  // Ventricles
  {
    id: 'ventricles-not-tissue',
    prompt: {
      en: 'One of these is not brain tissue but a set of connected spaces filled with fluid. Which one?',
      vi: 'Một trong những phần dưới đây không phải mô não mà là các khoang chứa dịch thông với nhau. Đó là phần nào?',
    },
    options: regionOptions('ventricles', 'corpus-callosum', 'basal-ganglia', 'insula'),
    answer: 'ventricles',
    explanation: {
      en: 'The ventricles are four connected spaces filled with cerebrospinal fluid. The model shows them as a solid shape only so that you can see them.',
      vi: 'Não thất là bốn khoang thông với nhau, chứa đầy dịch não tuỷ. Mô hình vẽ các khoang này thành khối đặc chỉ để bạn nhìn thấy được.',
    },
    regionId: 'ventricles',
    difficulty: 1,
    sources: ['uth-nervous-system-overview', 'khasawneh-csf-circulation'],
  },
  {
    id: 'ventricles-what-fills-them',
    prompt: { en: 'What fills the ventricles of the brain?', vi: 'Bên trong não thất chứa gì?' },
    options: [
      { id: 'cerebrospinal-fluid', text: { en: 'Clear fluid', vi: 'Dịch trong suốt' } },
      { id: 'blood', text: { en: 'Flowing blood', vi: 'Dòng máu chảy' } },
      { id: 'empty', text: { en: 'Nothing at all', vi: 'Không chứa gì cả' } },
      { id: 'white-matter', text: { en: 'Dense white matter', vi: 'Chất trắng dày đặc' } },
    ],
    answer: 'cerebrospinal-fluid',
    explanation: {
      en: 'It is called cerebrospinal fluid and is about 99% water. It also surrounds the brain and spinal cord, where it cushions and protects them.',
      vi: 'Chất này gọi là dịch não tuỷ, khoảng 99% là nước. Dịch còn bao quanh não và tuỷ sống, làm lớp đệm bảo vệ.',
    },
    regionId: 'ventricles',
    difficulty: 1,
    sources: ['khasawneh-csf-circulation', 'uth-nervous-system-overview'],
  },
  {
    id: 'ventricles-hydrocephalus',
    prompt: {
      en: 'Sometimes cerebrospinal fluid cannot drain as it should and builds up inside the brain. What can happen to the ventricles?',
      vi: 'Có khi dịch não tuỷ không thoát đi được như bình thường và ứ lại bên trong não. Não thất lúc đó có thể ra sao?',
    },
    options: [
      { id: 'grow-larger', text: { en: 'They can grow larger', vi: 'Não thất có thể giãn rộng ra' } },
      { id: 'shrink-away', text: { en: 'They can shrink until they close', vi: 'Não thất có thể co lại tới mức khép kín' } },
      { id: 'thicker-walls', text: { en: 'Their walls can thicken and leave less room', vi: 'Thành não thất dày lên và bên trong hẹp lại' } },
      { id: 'no-change', text: { en: 'They always keep the same size', vi: 'Não thất luôn giữ nguyên kích thước' } },
    ],
    answer: 'grow-larger',
    explanation: {
      en: 'When a problem with the fluid makes the ventricles larger, this is called hydrocephalus. Causes include a blocked passage and too little fluid being absorbed.',
      vi: 'Khi dòng dịch bị rối loạn làm não thất giãn rộng, người ta gọi là não úng thuỷ. Nguyên nhân có thể là đường dẫn dịch bị tắc hoặc dịch được hấp thu quá ít.',
    },
    regionId: 'ventricles',
    difficulty: 2,
    sources: [VENTRICLE_ENLARGEMENT, 'khasawneh-csf-circulation'],
  },
  {
    id: 'ventricles-fluid-renewed',
    prompt: {
      en: 'An adult has about 150\u00a0ml of cerebrospinal fluid, yet the body makes around 500\u00a0ml of it a day. What follows from this?',
      vi: 'Người lớn có khoảng 150\u00a0ml dịch não tuỷ, nhưng mỗi ngày cơ thể tạo ra chừng 500\u00a0ml. Điều đó có nghĩa là gì?',
    },
    options: [
      { id: 'renewed', text: { en: 'The fluid is replaced several times a day', vi: 'Dịch được thay mới vài lần trong ngày' } },
      { id: 'keeps-rising', text: { en: 'The amount in the head keeps rising all day', vi: 'Lượng dịch trong đầu tăng dần suốt cả ngày' } },
      { id: 'lifelong', text: { en: 'The same fluid stays in place for a lifetime', vi: 'Cùng một lượng dịch đó nằm yên suốt đời' } },
      { id: 'one-third', text: { en: 'About a third of the fluid is replaced each day', vi: 'Mỗi ngày chỉ khoảng một phần ba lượng dịch được thay' } },
    ],
    answer: 'renewed',
    explanation: {
      en: 'The body absorbs about as much fluid as it makes, so the total stays steady while the fluid itself is renewed. Where exactly all of it is made and absorbed is still debated.',
      vi: 'Cơ thể tạo ra bao nhiêu dịch thì cũng hấp thu gần bấy nhiêu, nên tổng lượng giữ ổn định, còn dịch thì luôn được thay mới. Dịch được tạo ra và hấp thu chính xác ở những đâu thì vẫn còn tranh luận.',
    },
    regionId: 'ventricles',
    difficulty: 2,
    sources: ['khasawneh-csf-circulation'],
  },
  {
    id: 'ventricles-flow-order',
    prompt: {
      en: 'In the classic picture, which way does cerebrospinal fluid mostly flow?',
      vi: 'Theo cách hiểu kinh điển, dịch não tuỷ chủ yếu chảy theo thứ tự nào?',
    },
    options: [
      {
        id: 'side-third-fourth-outside',
        text: { en: 'Side ventricles, third, fourth, around the brain', vi: 'Hai não thất bên, não thất ba, não thất bốn, quanh não' },
      },
      {
        id: 'outside-fourth-third-side',
        text: { en: 'Around the brain, fourth, third, side ventricles', vi: 'Quanh não, não thất bốn, não thất ba, hai não thất bên' },
      },
      {
        id: 'fourth-side-third-outside',
        text: { en: 'Fourth, side ventricles, third, around the brain', vi: 'Não thất bốn, hai não thất bên, não thất ba, quanh não' },
      },
      {
        id: 'third-fourth-side-outside',
        text: { en: 'Third, fourth, side ventricles, around the brain', vi: 'Não thất ba, não thất bốn, hai não thất bên, quanh não' },
      },
    ],
    answer: 'side-third-fourth-outside',
    explanation: {
      en: 'The fluid passes from the two large side ventricles down to the third and fourth, then out around the brain and spinal cord. In reality it also pulses back and forth with heartbeat and breathing.',
      vi: 'Dịch đi từ hai não thất bên lớn xuống não thất ba, não thất bốn, rồi ra quanh não và tuỷ sống. Thực tế, dịch còn dao động tới lui theo nhịp tim và hơi thở.',
    },
    regionId: 'ventricles',
    difficulty: 3,
    sources: ['khasawneh-csf-circulation', FLUID_CIRCULATION],
  },
];

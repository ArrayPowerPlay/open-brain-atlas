/**
 * Written content of the regions in the cortex layer: the lobes, their two model sub-areas, the insula and the
 * cingulate cortex.
 */
import type { RegionContent } from '../schema.ts';
import {
  DESCENDING_PATHWAYS,
  HIGHER_CORTICAL_FUNCTIONS,
  LEGACY_OF_HM,
  LOBES_OF_THE_BRAIN,
  MAPPING_THE_BRAIN,
  PHINEAS_GAGE,
  SOMATOSENSORY_PROCESSES,
  VISUAL_PATHWAYS,
} from './sources.ts';

export const cortexContent: readonly RegionContent[] = [
  {
    id: 'frontal-lobe',
    location: {
      en: 'At the front of the head, behind your forehead and above your eyes. A deep groove called the central sulcus separates it from the parietal lobe behind it.',
      vi: 'Ở phía trước đầu, ngay sau trán và phía trên hai mắt. Phía sau thuỳ trán là thuỳ đỉnh, ngăn cách bằng một rãnh sâu gọi là rãnh trung tâm.',
    },
    summary: {
      en: 'The frontal lobe helps you turn intentions into action, from planning a day to moving a finger.',
      vi: 'Thuỳ trán giúp bạn biến ý định thành hành động, từ lên kế hoạch cho cả ngày tới nhúc nhích một ngón tay.',
    },
    functions: {
      en: [
        'Helps prepare, start and coordinate voluntary movements.',
        'Takes part in planning, problem-solving and weighing up choices.',
        'Contributes to speech, together with areas in other lobes.',
        'Plays a part in emotion, memory and personality.',
      ],
      vi: [
        'Giúp chuẩn bị, bắt đầu và phối hợp các cử động có chủ ý.',
        'Tham gia lập kế hoạch, giải quyết vấn đề và cân nhắc lựa chọn.',
        'Cùng các vùng ở thuỳ khác giúp bạn nói thành lời.',
        'Góp phần vào cảm xúc, trí nhớ và tính cách.',
      ],
    },
    basics: {
      en: [
        'Picture the frontal lobe in three parts, from front to back. The front part helps you set goals, the strip behind it helps prepare movements, and the last strip sends out many of the commands. Deeper areas such as the basal ganglia, along with the cerebellum, also shape what you end up doing.',
        'Try running through a tricky finger sequence in your head without moving. In one brain-scan study, a planning area on the inner side of this lobe was active when people did this, while the main motor strip stayed quiet.',
        'What an injury does depends on where it is and how large it is. Some people have trouble with movement or planning, others with mood or behaviour. In one form of dementia that affects this lobe, a change in personality is often an early sign.',
      ],
      vi: [
        'Hãy hình dung thuỳ trán gồm ba phần, từ trước ra sau. Phần trước giúp bạn đặt mục tiêu, dải kế tiếp giúp chuẩn bị cử động, còn dải sau cùng gửi đi nhiều lệnh cử động. Các vùng nằm sâu hơn như hạch nền, cùng với tiểu não, cũng ảnh hưởng tới việc bạn làm ra sao.',
        'Bạn thử nhẩm trong đầu một chuỗi động tác ngón tay khó mà không nhúc nhích tay. Trong một nghiên cứu chụp não, khi người ta nhẩm như vậy, một vùng lập kế hoạch ở mặt trong của thuỳ này hoạt động, còn dải vận động chính thì im ắng.',
        'Tổn thương ở đây gây ra điều gì còn tuỳ vị trí và mức độ. Có người khó cử động hoặc khó lên kế hoạch, có người thay đổi tâm trạng hay cách cư xử. Ở một dạng sa sút trí tuệ có ảnh hưởng tới thuỳ này, thay đổi tính cách thường là dấu hiệu sớm.',
      ],
    },
    note: {
      en: 'On this model the frontal lobe has three parts: a strip that helps prepare movements, the prefrontal cortex and the motor cortex. The last two also have their own pages.',
      vi: 'Trên mô hình này, thuỳ trán gồm ba phần: dải giúp chuẩn bị cử động, vỏ não trước trán và vỏ não vận động. Hai phần sau có trang riêng.',
    },
    sources: ['brainfacts-brain-landmarks', 'uth-motor-cortex', LOBES_OF_THE_BRAIN],
    furtherReading: ['ninds-know-your-brain', 'brainfacts-brain-landmarks', 'uth-motor-cortex'],
  },
  {
    id: 'prefrontal-cortex',
    location: {
      en: 'The very front of the frontal lobe, right behind your forehead. The areas that help you prepare and make movements are further back.',
      vi: 'Phần trước cùng của thuỳ trán, ngay sau trán bạn. Lùi về phía sau là các vùng giúp bạn chuẩn bị và thực hiện cử động.',
    },
    summary: {
      en: 'The prefrontal cortex helps you keep a goal in mind and guide your thoughts, actions and feelings towards it.',
      vi: 'Vỏ não trước trán giúp bạn nhớ mình đang nhắm tới điều gì, rồi điều chỉnh suy nghĩ, hành động và cảm xúc theo mục tiêu đó.',
    },
    functions: {
      en: [
        'Supports working memory: holding information in mind for a short time while you use it.',
        'Helps you ignore distractions and hold back unsuitable actions.',
        'Takes part in planning, weighing consequences and changing your approach.',
        'Contributes to language, through a part low down on its side.',
      ],
      vi: [
        'Hỗ trợ trí nhớ làm việc, tức là giữ thông tin trong đầu một lúc để dùng ngay.',
        'Giúp bạn bỏ qua những thứ gây xao nhãng và kìm lại hành động không phù hợp.',
        'Tham gia lập kế hoạch, cân nhắc hậu quả và đổi cách làm khi cần.',
        'Góp phần vào ngôn ngữ, nhờ một phần nằm thấp ở mặt bên.',
      ],
    },
    basics: {
      en: [
        'Imagine cooking while someone talks to you. You keep the next step in mind, tune out the chatter and change your plan if an ingredient is missing. The prefrontal cortex helps you do this together with sensory areas, the parietal lobe, the thalamus and areas linked to emotion.',
        'This area is sensitive to stress. Even mild stress that feels out of your control can make it harder to think flexibly for a while. Well-practised habits hold up better.',
        'In 1848 an iron rod went through this part of Phineas Gage’s brain, and he survived. He is often described as a completely changed man, but many of those stories are unreliable: his behaviour did change, yet he seems to have adapted better than the legend says. A modern reconstruction suggests the rod also cut many links to other areas.',
        'Broca’s area is often called “the speech centre”. A more recent view is that it has at least two neighbouring parts: one belongs to a language network, while the other joins in with many kinds of difficult tasks.',
      ],
      vi: [
        'Hãy tưởng tượng bạn đang nấu ăn mà có người đứng cạnh nói chuyện. Bạn vẫn nhớ bước tiếp theo, bỏ ngoài tai tiếng nói và đổi kế hoạch nếu thiếu nguyên liệu. Vỏ não trước trán giúp bạn làm được vậy, cùng với các vùng cảm giác, thuỳ đỉnh, đồi thị và những vùng liên quan tới cảm xúc.',
        'Vùng này nhạy với stress. Chỉ cần hơi căng thẳng mà thấy mình không kiểm soát được tình hình, ta đã có thể tạm thời suy nghĩ kém linh hoạt. Những thói quen đã thuần thục thì ít bị ảnh hưởng hơn.',
        'Năm 1848, một thanh sắt xuyên qua vùng này của Phineas Gage mà ông vẫn sống. Người ta hay kể rằng ông thay đổi hoàn toàn, nhưng nhiều chuyện như vậy không đáng tin: cách cư xử của ông có khác đi, song có vẻ ông thích nghi tốt hơn lời đồn. Mô phỏng hiện đại cho thấy có lẽ thanh sắt còn cắt đứt nhiều kết nối với các vùng khác.',
        'Vùng Broca hay được gọi là “trung tâm lời nói”. Theo một quan điểm gần đây, vùng này có ít nhất hai phần nằm cạnh nhau: một phần thuộc mạng lưới ngôn ngữ, phần kia tham gia nhiều loại việc khó khác nhau.',
      ],
    },
    note: {
      en: 'On this model the region also includes the inferior frontal gyrus, where Broca’s area usually lies on the left side. Some books draw the border differently.',
      vi: 'Trên mô hình này, vỏ não trước trán gồm cả hồi trán dưới, nơi thường có vùng Broca ở bên trái. Có sách vẽ ranh giới khác.',
    },
    sources: [
      'arnsten-stress-prefrontal',
      HIGHER_CORTICAL_FUNCTIONS,
      PHINEAS_GAGE,
      {
        title: 'Broca’s Area Is Not a Natural Kind',
        publisher: 'Trends in Cognitive Sciences (Fedorenko & Blank, 2020)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7211504/',
      },
    ],
    furtherReading: ['brainfacts-facets-of-memory', 'miller-cohen-prefrontal', 'arnsten-stress-prefrontal', 'petersen-posner-attention'],
  },
  {
    id: 'motor-cortex',
    location: {
      en: 'A strip at the back of the frontal lobe, just in front of the central sulcus. It runs from the top of the head down towards the side, roughly like a headband.',
      vi: 'Một dải ở phía sau thuỳ trán, ngay trước rãnh trung tâm. Dải này chạy từ đỉnh đầu xuống hai bên, gần giống một chiếc băng đô.',
    },
    summary: {
      en: 'The motor cortex sends out many of the signals that become voluntary movements.',
      vi: 'Vỏ não vận động gửi đi nhiều tín hiệu để cơ thể cử động theo ý bạn.',
    },
    functions: {
      en: [
        'Sends movement commands down to the brainstem and spinal cord.',
        'Helps set the force, direction and speed of a movement.',
        'Each side mostly moves the opposite side of the body.',
      ],
      vi: [
        'Gửi lệnh cử động xuống thân não và tuỷ sống.',
        'Góp phần quyết định lực, hướng và tốc độ của cử động.',
        'Mỗi bên chủ yếu điều khiển nửa người đối diện.',
      ],
    },
    basics: {
      en: [
        'When you lift a cup, this strip does not work alone. Areas in front of it help prepare the movement, areas behind it report touch and body position, and the basal ganglia and cerebellum help fine-tune it by way of the thalamus.',
        'Different stretches of the strip relate to the leg, trunk, arm, hand and face. The hands and face take up a lot of space because they make fine movements. Still, this is a map of movements rather than of single muscles.',
        'The tidy body map found in textbooks is being redrawn. A 2023 brain-scan study found that the foot, hand and mouth areas alternate with areas that seem to help coordinate the body as a whole.',
        'Most of the nerve fibres heading for the spinal cord cross to the other side in the medulla. That is why damage on one side of the brain, for example from a stroke, can weaken the opposite side of the body.',
      ],
      vi: [
        'Khi bạn nhấc một chiếc cốc, dải này không làm việc một mình. Các vùng phía trước giúp chuẩn bị cử động, các vùng phía sau báo về cảm giác chạm và tư thế cơ thể, còn hạch nền và tiểu não giúp tinh chỉnh thông qua đồi thị.',
        'Mỗi đoạn của dải này ứng với chân, thân mình, cánh tay, bàn tay hoặc mặt. Bàn tay và mặt chiếm nhiều chỗ vì cần những cử động khéo léo. Dù vậy, đây là bản đồ của các cử động chứ không phải của từng cơ.',
        'Tấm bản đồ cơ thể gọn gàng trong sách giáo khoa đang được vẽ lại. Một nghiên cứu chụp não năm 2023 cho thấy các vùng ứng với bàn chân, bàn tay và miệng nằm xen kẽ với những vùng có vẻ giúp phối hợp cả cơ thể.',
        'Phần lớn sợi thần kinh đi xuống tuỷ sống bắt chéo sang bên kia ở hành não. Vì vậy, khi một bên não bị tổn thương, chẳng hạn do đột quỵ, nửa người đối diện có thể bị yếu.',
      ],
    },
    note: {
      en: 'The model colours the whole precentral gyrus, the fold just in front of the central sulcus, and its continuation on the inner side. Strictly speaking, the primary motor cortex is smaller.',
      vi: 'Mô hình tô màu cả hồi trước trung tâm (nếp gấp ngay trước rãnh trung tâm) và phần nối tiếp ở mặt trong của bán cầu. Vỏ não vận động sơ cấp, hiểu theo nghĩa hẹp, nhỏ hơn thế.',
    },
    sources: [
      'uth-motor-cortex',
      DESCENDING_PATHWAYS,
      {
        title: 'A somato-cognitive action network alternates with effector regions in motor cortex',
        publisher: 'Nature (Gordon et al., 2023)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10172144/',
      },
    ],
    furtherReading: ['uth-motor-cortex', 'uth-basal-ganglia', 'uth-cerebellum'],
  },
  {
    id: 'parietal-lobe',
    location: {
      en: 'Near the top of the head, towards the back. It sits behind the frontal lobe, above the temporal lobe and in front of the occipital lobe.',
      vi: 'Gần đỉnh đầu, lệch về phía sau. Thuỳ này nằm sau thuỳ trán, trên thuỳ thái dương và trước thuỳ chẩm.',
    },
    summary: {
      en: 'The parietal lobe combines touch, body position and sight to help you tell where you are and where things around you are.',
      vi: 'Thuỳ đỉnh kết hợp xúc giác, tư thế cơ thể và hình ảnh, giúp bạn biết mình và mọi vật xung quanh đang ở đâu.',
    },
    functions: {
      en: [
        'Processes touch and body position, especially in the strip at its front.',
        'Helps locate objects and guide movements towards them.',
        'Helps you direct your attention to the space around you.',
        'Contributes to language, together with other lobes.',
      ],
      vi: [
        'Xử lý xúc giác và tư thế cơ thể, nhất là ở dải phía trước.',
        'Giúp xác định vị trí đồ vật và hướng cử động về phía đó.',
        'Giúp bạn hướng sự chú ý vào không gian xung quanh.',
        'Cùng với các thuỳ khác góp phần vào ngôn ngữ.',
      ],
    },
    basics: {
      en: [
        'Reaching for a glass sounds simple, but your brain has to match where the glass is with where your hand is. The back of the parietal lobe receives signals from both your eyes and your body, and works with frontal areas that help prepare the reach.',
        'After damage, more often on the right side, some people stop noticing things on their left. Asked to draw a clock, they may put numbers only on the right half. This is called spatial neglect: the eyes can still work, but attention does not go there.',
        'Damage to the parietal lobe is not the only cause of neglect. Researchers link it to a network that also includes parts of the temporal and frontal lobes, and they still debate which areas matter most.',
      ],
      vi: [
        'Với tay lấy ly nước nghe thì đơn giản, nhưng não phải khớp vị trí của chiếc ly với vị trí của bàn tay. Phần sau thuỳ đỉnh nhận tín hiệu từ cả mắt lẫn cơ thể, rồi phối hợp với các vùng ở thuỳ trán để chuẩn bị động tác với tay.',
        'Sau tổn thương, thường gặp hơn khi ở bên phải, có người không còn để ý tới những gì ở bên trái mình. Khi vẽ mặt đồng hồ, họ có thể chỉ ghi số ở nửa bên phải. Hiện tượng này gọi là thờ ơ không gian: mắt vẫn có thể nhìn, nhưng sự chú ý không hướng về phía đó.',
        'Thờ ơ không gian không chỉ do tổn thương ở thuỳ đỉnh. Các nhà nghiên cứu cho rằng cả một mạng lưới có liên quan, gồm một số phần của thuỳ thái dương và thuỳ trán. Họ vẫn đang tranh luận xem vùng nào quan trọng nhất.',
      ],
    },
    note: {
      en: 'On this model the parietal lobe includes the somatosensory cortex, which also has its own page.',
      vi: 'Trên mô hình này, thuỳ đỉnh gồm cả vỏ não cảm giác thân thể. Vùng đó cũng có trang riêng.',
    },
    sources: [
      SOMATOSENSORY_PROCESSES,
      VISUAL_PATHWAYS,
      HIGHER_CORTICAL_FUNCTIONS,
      MAPPING_THE_BRAIN,
      {
        title: 'The anatomy of spatial neglect',
        publisher: 'Neuropsychologia (Karnath & Rorden, 2012)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3348466/',
      },
    ],
    furtherReading: ['ninds-know-your-brain', 'brainfacts-brain-landmarks', 'petersen-posner-attention'],
  },
  {
    id: 'somatosensory-cortex',
    location: {
      en: 'A strip at the front of the parietal lobe, just behind the central sulcus. It runs side by side with the motor cortex, from the top of the head down towards the side.',
      vi: 'Một dải ở phía trước thuỳ đỉnh, ngay sau rãnh trung tâm. Dải này chạy song song với vỏ não vận động, từ đỉnh đầu xuống hai bên.',
    },
    summary: {
      en: 'The somatosensory cortex helps you tell what is touching you, where, and how your body is positioned.',
      vi: 'Vỏ não cảm giác thân thể giúp bạn biết vật gì đang chạm vào mình, chạm ở đâu, và cơ thể đang ở tư thế nào.',
    },
    functions: {
      en: [
        'Receives touch and body-position signals by way of the thalamus.',
        'Helps you judge the shape, size and texture of things you hold.',
        'Helps you pinpoint where something touches or hurts you.',
        'Supports fine movements by sending information to motor areas.',
      ],
      vi: [
        'Nhận tín hiệu xúc giác và tư thế cơ thể do đồi thị chuyển tới.',
        'Giúp nhận ra hình dạng, kích thước và độ nhám mịn của vật đang cầm.',
        'Giúp biết chính xác chỗ nào bị chạm hay bị đau.',
        'Gửi thông tin tới các vùng vận động, giúp cử động khéo léo.',
      ],
    },
    basics: {
      en: [
        'Think of finding a key in your bag without looking. Signals about its edges, its weight and the position of your fingers come together here, then pass to nearby parietal areas, the insula and the motor cortex.',
        'Each side mainly receives signals from the opposite side of the body. After damage, a person may find it hard to recognise an object by touch, to tell where an arm or leg is, or to move the fingers precisely.',
        'This is not “the pain centre”. Pain also involves the insula, the cingulate cortex and other areas. So damage here can change how pain feels and make it harder to locate, without taking all pain away.',
      ],
      vi: [
        'Hãy nghĩ tới lúc bạn mò được chìa khoá trong túi mà không cần nhìn. Tín hiệu về cạnh, độ nặng của chìa và tư thế các ngón tay hội tụ ở đây, rồi được chuyển tới những vùng gần đó trong thuỳ đỉnh, tới thuỳ đảo và vỏ não vận động.',
        'Mỗi bên chủ yếu nhận tín hiệu từ nửa người đối diện. Khi vùng này bị tổn thương, người bệnh có thể khó nhận ra đồ vật nếu chỉ sờ, khó biết tay chân mình đang ở đâu, hoặc khó cử động ngón tay cho chính xác.',
        'Đây không phải “trung tâm đau”. Khi ta đau, thuỳ đảo, vỏ não hồi đai và nhiều vùng khác cũng tham gia. Vì vậy, tổn thương ở đây có thể làm cảm giác đau khác đi và khó biết đau ở đâu, chứ không làm mất hẳn cảm giác đau.',
      ],
    },
    note: {
      en: 'The model shows the postcentral gyrus, the fold just behind the central sulcus, and its continuation on the inner side. A second touch area lies lower down, near the groove above the temporal lobe, and is not marked separately.',
      vi: 'Mô hình thể hiện hồi sau trung tâm (nếp gấp ngay sau rãnh trung tâm) và phần nối tiếp ở mặt trong của bán cầu. Còn một vùng xúc giác thứ hai nằm thấp hơn, gần rãnh phía trên thuỳ thái dương, nhưng không được đánh dấu riêng.',
    },
    sources: [SOMATOSENSORY_PROCESSES, LOBES_OF_THE_BRAIN, 'uddin-insula'],
    furtherReading: ['brainfacts-brain-landmarks', 'uth-nervous-system-overview'],
  },
  {
    id: 'temporal-lobe',
    location: {
      en: 'On each side of the head, roughly behind the temple and around the ear. A deep groove separates it from the frontal and parietal lobes above.',
      vi: 'Ở hai bên đầu, khoảng phía trong thái dương và quanh tai. Một rãnh sâu ngăn thuỳ này với thuỳ trán và thuỳ đỉnh ở phía trên.',
    },
    summary: {
      en: 'The temporal lobe helps you make sense of sounds, words and what you see, and helps form lasting memories.',
      vi: 'Thuỳ thái dương giúp bạn hiểu âm thanh, lời nói và những gì mình nhìn thấy, đồng thời góp phần tạo ra ký ức lâu dài.',
    },
    functions: {
      en: [
        'Receives and analyses sound in the auditory cortex, on its upper surface.',
        'Helps you understand language, as part of a wider network.',
        'Helps you recognise objects, faces and written words.',
        'Helps form new memories through the hippocampus and nearby cortex.',
      ],
      vi: [
        'Tiếp nhận và phân tích âm thanh, nhờ vỏ não thính giác ở mặt trên của thuỳ.',
        'Góp phần giúp bạn hiểu ngôn ngữ, trong một mạng lưới rộng hơn.',
        'Giúp bạn nhận ra đồ vật, khuôn mặt và chữ viết.',
        'Góp phần tạo ký ức mới, nhờ hồi hải mã và phần vỏ não lân cận.',
      ],
    },
    basics: {
      en: [
        'When a friend calls your name, the sound areas at the top of this lobe work with language areas. When you see that friend, areas on its underside use information from the occipital lobe to help you recognise the face.',
        'Damage to the underside of the temporal and occipital lobes can cause face blindness. The person sees that there is a face but cannot tell whose it is, and may have to go by the voice instead.',
        'In 1953 Henry Molaison had the inner part of both temporal lobes removed to treat severe epilepsy. After that he could form hardly any new lasting memories of events, though his general intelligence remained. His case showed how much this area matters for memory.',
      ],
      vi: [
        'Khi bạn nghe một người bạn gọi tên mình, các vùng xử lý âm thanh ở phần trên của thuỳ này làm việc cùng các vùng ngôn ngữ. Khi bạn nhìn thấy người ấy, các vùng ở mặt dưới dùng thông tin từ thuỳ chẩm để giúp bạn nhận ra khuôn mặt.',
        'Tổn thương ở mặt dưới thuỳ thái dương và thuỳ chẩm có thể gây chứng mù mặt. Người bệnh vẫn thấy đó là một khuôn mặt nhưng không biết là của ai, và có thể phải nhận người qua giọng nói.',
        'Năm 1953, Henry Molaison được mổ lấy đi phần phía trong của cả hai thuỳ thái dương để chữa động kinh nặng. Sau đó ông hầu như không nhớ lâu được chuyện gì mới xảy ra, dù trí tuệ nói chung vẫn còn. Trường hợp của ông cho thấy khu vực này quan trọng với trí nhớ tới mức nào.',
      ],
    },
    note: {
      en: 'This page covers the cortex on the surface. The hippocampus and amygdala lie deep inside the same lobe and have their own pages.',
      vi: 'Trang này nói về phần vỏ não ở bề mặt. Hồi hải mã và hạch hạnh nhân nằm sâu bên trong thuỳ này và có trang riêng.',
    },
    sources: ['uth-nervous-system-overview', LOBES_OF_THE_BRAIN, VISUAL_PATHWAYS, HIGHER_CORTICAL_FUNCTIONS, LEGACY_OF_HM],
    furtherReading: ['brainfacts-brain-landmarks', 'brainfacts-facets-of-memory', 'kanwisher-functional-specificity'],
  },
  {
    id: 'occipital-lobe',
    location: {
      en: 'At the very back of the head, above the cerebellum. Much of its main visual area is tucked away on the inner side, where the two halves of the brain face each other.',
      vi: 'Ở tận cùng phía sau đầu, bên trên tiểu não. Phần lớn vùng thị giác chính nằm khuất ở mặt trong, nơi hai nửa não áp vào nhau.',
    },
    summary: {
      en: 'The occipital lobe does much of the first work of turning signals from your eyes into what you see.',
      vi: 'Thuỳ chẩm lo phần lớn những bước đầu tiên để biến tín hiệu từ mắt thành hình ảnh bạn nhìn thấy.',
    },
    functions: {
      en: [
        'Receives signals from the eyes by way of the thalamus.',
        'Picks out edges, colours and motion.',
        'Passes information on to the temporal and parietal lobes, which process it further.',
      ],
      vi: [
        'Nhận tín hiệu từ mắt do đồi thị chuyển tới.',
        'Phân tích đường nét, màu sắc và chuyển động.',
        'Chuyển thông tin tới thuỳ thái dương và thuỳ đỉnh để xử lý tiếp.',
      ],
    },
    basics: {
      en: [
        'When you catch a ball, visual information spreads from here along two broad routes. One, towards the temporal lobe, helps you recognise what it is. The other, towards the parietal lobe, helps you judge where it is and how it moves.',
        'The left side mainly handles the right half of what you see, and the right side handles the left half. The centre of your gaze takes up a large share of this area, because that is where you see the finest detail.',
        'Damage to the first visual area on one side can take away the opposite half of the view, in both eyes. If the areas around it are damaged instead, a person may find it hard to recognise objects, colours or movement.',
        'It is easy to think that we see with the occipital lobe alone. In fact, nearly the whole back half of the cortex takes part in processing what we see.',
      ],
      vi: [
        'Khi bạn bắt một quả bóng, thông tin hình ảnh từ đây toả đi theo hai hướng lớn. Hướng tới thuỳ thái dương giúp bạn nhận ra đó là vật gì. Hướng tới thuỳ đỉnh giúp bạn ước lượng quả bóng đang ở đâu và bay ra sao.',
        'Bên trái chủ yếu xử lý nửa phải của khung cảnh, còn bên phải xử lý nửa trái. Phần giữa tầm nhìn chiếm nhiều diện tích ở vùng này, vì đó là nơi ta nhìn rõ chi tiết nhất.',
        'Khi vùng thị giác đầu tiên ở một bên bị tổn thương, người bệnh có thể không còn thấy nửa khung cảnh phía đối diện, ở cả hai mắt. Nếu tổn thương nằm ở các vùng xung quanh, họ lại có thể khó nhận ra đồ vật, màu sắc hoặc chuyển động.',
        'Ta dễ nghĩ rằng chỉ có thuỳ chẩm lo việc nhìn. Thật ra, gần như cả nửa sau của vỏ não đều tham gia xử lý hình ảnh.',
      ],
    },
    sources: [VISUAL_PATHWAYS, 'brainfacts-brain-landmarks', LOBES_OF_THE_BRAIN],
    furtherReading: ['brainfacts-brain-landmarks', 'msu-external-brain-anatomy', 'kanwisher-functional-specificity'],
  },
  {
    id: 'insula',
    location: {
      en: 'Hidden deep in the groove on the side of the brain, roughly inward from the area above your ear. You can see it only if the frontal and temporal lobes are pulled apart.',
      vi: 'Ẩn sâu trong rãnh ở mặt bên của não, khoảng phía trong vùng trên tai. Phải tách thuỳ trán và thuỳ thái dương ra mới nhìn thấy.',
    },
    summary: {
      en: 'The insula helps link what is going on inside your body with feelings, attention and decisions.',
      vi: 'Thuỳ đảo giúp gắn tín hiệu từ bên trong cơ thể với cảm xúc, sự chú ý và quyết định của bạn.',
    },
    functions: {
      en: [
        'Helps you notice body signals such as thirst, heartbeat or a full stomach.',
        'Takes part in sensing taste, temperature and pain.',
        'Contributes to your emotions and to how you respond to other people’s feelings.',
        'Works with the cingulate cortex to pick out what matters right now.',
      ],
      vi: [
        'Giúp bạn nhận ra tín hiệu của cơ thể như cơn khát, nhịp tim hay bụng no.',
        'Tham gia vào vị giác, cảm nhận nhiệt độ và cảm giác đau.',
        'Góp phần vào cảm xúc và khả năng đồng cảm với người khác.',
        'Cùng với vỏ não hồi đai chọn ra điều đang quan trọng nhất lúc này.',
      ],
    },
    basics: {
      en: [
        'Think of the moment you notice your heart racing before a talk. Areas at the back of the insula receive much of the raw body information. Areas further forward are thought to combine it with emotion and attention.',
        'The insula is connected to the frontal, temporal and parietal lobes, the cingulate cortex and the amygdala. This helps explain why it turns up in studies of very different topics, from taste to risky choices.',
        'It is sometimes called the source of disgust. The evidence is mixed: one patient had trouble feeling and recognising disgust after a stroke that included the insula, but other patients with insula damage did not show that specific problem.',
        'It is rare for damage to affect only the insula, which makes this area hard to study. Reported effects include changes in taste, pain, the sense of temperature, or speech. When only the left insula is damaged, speech problems often improve within days or weeks.',
      ],
      vi: [
        'Hãy nghĩ tới lúc bạn thấy tim mình đập nhanh trước khi lên thuyết trình. Phần sau của thuỳ đảo nhận nhiều thông tin thô từ cơ thể. Phần phía trước được cho là nơi ghép thông tin ấy với cảm xúc và sự chú ý.',
        'Thuỳ đảo nối với thuỳ trán, thuỳ thái dương, thuỳ đỉnh, vỏ não hồi đai và hạch hạnh nhân. Điều này phần nào giải thích vì sao thuỳ đảo xuất hiện trong nghiên cứu về nhiều chủ đề rất khác nhau, từ vị giác tới lựa chọn mạo hiểm.',
        'Thuỳ đảo đôi khi được gọi là nơi sinh ra cảm giác ghê tởm. Bằng chứng chưa thống nhất: có một bệnh nhân khó thấy ghê tởm và khó nhận ra cảm xúc này sau cơn đột quỵ ảnh hưởng tới thuỳ đảo, nhưng những người khác bị tổn thương ở đây lại không gặp đúng vấn đề đó.',
        'Hiếm khi chỉ riêng thuỳ đảo bị tổn thương, nên vùng này khó nghiên cứu. Người ta từng ghi nhận những thay đổi về vị giác, cảm giác đau, cảm giác nóng lạnh hoặc lời nói. Nếu chỉ thuỳ đảo bên trái bị tổn thương, khó khăn khi nói thường đỡ sau vài ngày hoặc vài tuần.',
      ],
    },
    note: {
      en: 'Some books count the insula as a fifth lobe, while others do not treat it as a true lobe.',
      vi: 'Có sách xem thuỳ đảo là thuỳ thứ năm của não, có sách không coi đây là một thuỳ thực sự.',
    },
    sources: ['uddin-insula', 'brainfacts-anatomy-of-emotions', 'uth-nervous-system-overview'],
    furtherReading: ['brainfacts-anatomy-of-emotions', 'uddin-insula'],
  },
  {
    id: 'cingulate-cortex',
    location: {
      en: 'On the inner side of each half of the brain, where the two halves face each other. It curves over the corpus callosum like a belt.',
      vi: 'Ở mặt trong của mỗi nửa não, nơi hai nửa áp vào nhau. Vùng này uốn cong phía trên thể chai như một chiếc đai.',
    },
    summary: {
      en: 'The cingulate cortex helps you link what you do with how it turns out, and takes part in emotion and memory.',
      vi: 'Vỏ não hồi đai giúp gắn việc bạn làm với kết quả của việc đó, đồng thời tham gia vào cảm xúc và trí nhớ.',
    },
    functions: {
      en: [
        'Helps you learn which actions lead to good or bad outcomes.',
        'Takes part in emotion and in how unpleasant pain feels.',
        'At the back, links information about space with the memory system of the hippocampus.',
        'Contributes to attention, together with the insula and prefrontal cortex.',
      ],
      vi: [
        'Giúp bạn học được hành động nào dẫn tới kết quả tốt hay xấu.',
        'Tham gia vào cảm xúc và cảm giác khó chịu khi bị đau.',
        'Ở phần sau, nối thông tin về không gian với hệ thống trí nhớ của hồi hải mã.',
        'Cùng với thuỳ đảo và vỏ não trước trán góp phần vào sự chú ý.',
      ],
    },
    basics: {
      en: [
        'Suppose you try a new route to work and it turns out to be slower. Next time you choose differently. Parts of the cingulate cortex are thought to help here, by linking what you did with how well it turned out.',
        'Its parts have different partners. The front is strongly linked with areas for reward and emotion, the middle with movement areas, and the back with the parietal lobe and the hippocampus. So it makes little sense to give the whole strip a single job.',
        'One study looked at patients who had surgery at the front of this region or in the cortex next to it. Some had trouble reading emotions in faces and voices. Some also noticed changes in their own feelings or social behaviour.',
      ],
      vi: [
        'Giả sử bạn đi làm bằng một đường mới và hoá ra lại chậm hơn. Lần sau bạn sẽ chọn khác. Một số phần của vỏ não hồi đai được cho là có góp sức, bằng cách ghép việc bạn đã làm với kết quả tốt hay xấu của việc đó.',
        'Mỗi phần có những “đối tác” khác nhau. Phần trước nối chặt với các vùng về phần thưởng và cảm xúc, phần giữa với các vùng vận động, phần sau với thuỳ đỉnh và hồi hải mã. Vì vậy, không nên gán cho cả dải này một nhiệm vụ duy nhất.',
        'Một nghiên cứu tìm hiểu những người từng phẫu thuật ở phần trước của vùng này hoặc ở vỏ não ngay cạnh. Một số người khó đọc cảm xúc qua khuôn mặt và giọng nói. Một số cũng thấy cảm xúc hoặc cách cư xử của mình thay đổi.',
      ],
    },
    note: {
      en: 'Here the cingulate cortex stands on its own and does not count towards any lobe. Many books place it in the “limbic lobe”, a group of areas rather than a true lobe.',
      vi: 'Ở đây vỏ não hồi đai được để riêng, không tính vào thuỳ nào. Nhiều sách xếp vùng này vào “thuỳ viền”, thật ra là tên gọi chung của một nhóm vùng chứ không phải một thuỳ đúng nghĩa.',
    },
    sources: [
      {
        title: 'The cingulate cortex and limbic systems for emotion, action, and memory',
        publisher: 'Brain Structure and Function (Rolls, 2019)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6875144/',
      },
      'uth-nervous-system-overview',
      SOMATOSENSORY_PROCESSES,
      'uddin-insula',
      HIGHER_CORTICAL_FUNCTIONS,
    ],
    furtherReading: ['uth-nervous-system-overview', 'petersen-posner-attention'],
  },
];

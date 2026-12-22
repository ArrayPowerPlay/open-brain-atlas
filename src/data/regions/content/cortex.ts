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
      en: 'At the front of the head, behind your forehead and above your eyes. A deep groove, the central sulcus, separates it from the parietal lobe behind.',
      vi: 'Ở phía trước đầu, sau trán và ngay trên hai mắt. Một rãnh sâu gọi là rãnh trung tâm ngăn nó với thuỳ đỉnh ở phía sau.',
    },
    summary: {
      en: 'The frontal lobe helps you turn intentions into action, from planning a day to moving a finger.',
      vi: 'Thuỳ trán góp phần biến ý định thành hành động, từ sắp xếp một ngày tới cử động một ngón tay.',
    },
    functions: {
      en: [
        'Helps prepare, start and coordinate voluntary movements.',
        'Takes part in planning, problem-solving and weighing up choices.',
        'Contributes to speech, together with areas in other lobes.',
        'Plays a part in emotion, memory and personality.',
      ],
      vi: [
        'Góp phần chuẩn bị, khởi đầu và phối hợp các cử động có chủ ý.',
        'Tham gia lập kế hoạch, giải quyết vấn đề và cân nhắc lựa chọn.',
        'Góp phần vào lời nói, cùng với các vùng ở thuỳ khác.',
        'Có vai trò trong cảm xúc, trí nhớ và tính cách.',
      ],
    },
    basics: {
      en: [
        'You can picture the frontal lobe as running from front to back. The front part helps set goals, the strip behind it helps prepare movements, and the last strip sends many of the commands. Deeper partners such as the basal ganglia and cerebellum also shape the result.',
        'Try rehearsing a tricky finger sequence in your head without moving. In a brain-scan study, a planning area on the inner side of this lobe was active during such rehearsal, while the main motor strip stayed quiet.',
        'Effects of an injury depend on where it is and how large it is. They may include trouble with movement, planning, mood or behaviour. In one form of dementia that affects this lobe, a change in personality is often an early sign.',
      ],
      vi: [
        'Có thể hình dung thuỳ trán theo thứ tự từ trước ra sau. Phần trước góp phần đặt mục tiêu, dải kế tiếp giúp chuẩn bị cử động, còn dải sau cùng gửi đi nhiều mệnh lệnh vận động. Những vùng nằm sâu hơn như hạch nền, cùng với tiểu não, cũng tham gia định hình kết quả.',
        'Bạn thử nhẩm trong đầu một chuỗi động tác ngón tay khó mà không cử động. Trong một nghiên cứu quét não, một vùng lập kế hoạch ở mặt trong của thuỳ này hoạt động khi người ta nhẩm như vậy, còn dải vận động chính thì im ắng.',
        'Tổn thương gây ra điều gì còn tuỳ vị trí và mức độ. Người bệnh có thể gặp khó khăn về vận động, lập kế hoạch, tâm trạng hoặc hành vi. Ở một dạng sa sút trí tuệ có ảnh hưởng tới thuỳ này, thay đổi tính cách thường là một trong những dấu hiệu sớm.',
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
      en: 'The front-most part of the frontal lobe, right behind your forehead. It lies in front of the areas that prepare and send out movements.',
      vi: 'Phần trước nhất của thuỳ trán, ngay sau trán bạn. Nó nằm phía trước những vùng chuẩn bị và phát lệnh cử động.',
    },
    summary: {
      en: 'The prefrontal cortex helps keep a goal in mind and steer thoughts, actions and feelings towards it.',
      vi: 'Vỏ não trước trán giúp giữ mục tiêu trong đầu và lái suy nghĩ, hành động, cảm xúc theo mục tiêu đó.',
    },
    functions: {
      en: [
        'Supports working memory: holding information in mind for a short time while using it.',
        'Helps resist distractions and hold back unsuitable actions.',
        'Takes part in planning, weighing consequences and changing strategy.',
        'Contributes to language through part of its lower side area.',
      ],
      vi: [
        'Hỗ trợ trí nhớ làm việc: giữ thông tin trong đầu một lúc ngắn để dùng ngay.',
        'Giúp bỏ qua điều gây xao nhãng và kìm lại hành động không phù hợp.',
        'Tham gia lập kế hoạch, cân nhắc hậu quả và đổi cách làm khi cần.',
        'Góp phần vào ngôn ngữ, qua một phần ở mặt bên phía dưới.',
      ],
    },
    basics: {
      en: [
        'Imagine cooking while someone talks to you. You keep the next step in mind, ignore the chatter and change plan if an ingredient is missing. The prefrontal cortex contributes to this by working with sensory areas, the parietal lobe, the thalamus and emotion-related areas.',
        'Its networks are sensitive to stress. Even mild stress that feels out of your control can temporarily weaken flexible thinking, while well-practised habits hold up better.',
        'Phineas Gage survived an iron rod through this area in 1848 and is often described as a completely changed man. Many of those stories are unreliable: his behaviour did change, but he seems to have adapted better than the legend says. A modern reconstruction suggests the rod also cut many links to other areas.',
        'Broca’s area is often called “the speech centre”. A more recent view is that it holds at least two neighbouring parts: one belongs to a language network, the other to a network used in many demanding tasks.',
      ],
      vi: [
        'Hãy tưởng tượng bạn vừa nấu ăn vừa có người nói chuyện bên cạnh. Bạn nhớ bước tiếp theo, bỏ qua tiếng nói và đổi kế hoạch nếu thiếu nguyên liệu. Vỏ não trước trán góp phần làm việc đó cùng các vùng cảm giác, thuỳ đỉnh, đồi thị và những vùng liên quan tới cảm xúc.',
        'Các mạng lưới ở đây nhạy với stress. Chỉ một chút stress mà ta thấy mình không kiểm soát được cũng có thể tạm thời làm suy nghĩ kém linh hoạt, trong khi những thói quen đã thuần thục ít bị ảnh hưởng hơn.',
        'Năm 1848, Phineas Gage sống sót sau khi một thanh sắt xuyên qua vùng này, và hay được kể như một người thay đổi hoàn toàn. Nhiều câu chuyện như vậy không đáng tin: hành vi của ông có thay đổi, nhưng có vẻ ông thích nghi tốt hơn lời đồn. Mô phỏng hiện đại cho thấy thanh sắt có lẽ còn làm đứt nhiều liên kết với các vùng khác.',
        'Vùng Broca hay được gọi là “trung tâm lời nói”. Theo một quan điểm gần đây, nó chứa ít nhất hai phần nằm cạnh nhau: một phần thuộc mạng lưới ngôn ngữ, phần kia thuộc mạng lưới tham gia nhiều loại việc khó.',
      ],
    },
    note: {
      en: 'On this model the region also includes the inferior frontal gyrus, where Broca’s area usually lies on the left side. Some books draw the border differently.',
      vi: 'Trên mô hình này, vùng gồm cả hồi trán dưới, nơi thường có vùng Broca ở bên trái. Một số sách vẽ ranh giới khác.',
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
      en: 'A strip at the back of the frontal lobe, just in front of the central sulcus. It runs roughly like a headband, from the top of the head down towards the side.',
      vi: 'Một dải ở phía sau thuỳ trán, ngay trước rãnh trung tâm. Nó chạy gần giống chiếc băng đô, từ đỉnh đầu xuống phía bên.',
    },
    summary: {
      en: 'The motor cortex sends out many of the signals that become voluntary movements.',
      vi: 'Vỏ não vận động gửi đi nhiều tín hiệu tạo nên các cử động có chủ ý.',
    },
    functions: {
      en: [
        'Sends movement commands down to the brainstem and spinal cord.',
        'Helps set the force, direction and speed of a movement.',
        'Works mostly with the opposite side of the body.',
      ],
      vi: [
        'Gửi lệnh cử động xuống thân não và tuỷ sống.',
        'Góp phần định lực, hướng và tốc độ của cử động.',
        'Chủ yếu làm việc với nửa người bên đối diện.',
      ],
    },
    basics: {
      en: [
        'When you lift a cup, this strip does not work alone. Areas in front of it help prepare the movement, touch and body-position signals come from behind, and the basal ganglia and cerebellum help refine it through the thalamus.',
        'Different stretches relate to the leg, trunk, arm, hand and face. The hands and face take up a lot of space because they make fine movements. Yet the map is about movements rather than single muscles.',
        'The tidy body map found in textbooks is being redrawn. A 2023 brain-scan study found that the foot, hand and mouth areas alternate with areas that seem to help coordinate the body as a whole.',
        'Most of the fibres to the spinal cord cross over in the medulla. That is why damage on one side of the brain, for example from a stroke, can cause weakness on the opposite side of the body.',
      ],
      vi: [
        'Khi bạn nhấc một chiếc cốc, dải này không làm việc một mình. Các vùng phía trước giúp chuẩn bị cử động, tín hiệu xúc giác và tư thế cơ thể đến từ phía sau, còn hạch nền và tiểu não góp phần tinh chỉnh thông qua đồi thị.',
        'Mỗi đoạn của dải liên quan tới chân, thân, tay, bàn tay hoặc mặt. Bàn tay và mặt chiếm nhiều chỗ vì chúng làm những cử động tinh tế. Tuy vậy, đây là bản đồ của các cử động chứ không phải của từng cơ riêng lẻ.',
        'Tấm bản đồ cơ thể gọn gàng trong sách giáo khoa đang được vẽ lại. Một nghiên cứu quét não năm 2023 cho thấy các vùng bàn chân, bàn tay và miệng nằm xen kẽ với những vùng có vẻ giúp phối hợp toàn thân.',
        'Phần lớn sợi thần kinh đi xuống tuỷ sống bắt chéo ở hành não. Vì vậy, tổn thương ở một bên não, chẳng hạn do đột quỵ, có thể gây yếu ở nửa người bên kia.',
      ],
    },
    note: {
      en: 'The model colours the whole precentral gyrus and its continuation on the inner side. The primary motor cortex in the strict sense is smaller.',
      vi: 'Mô hình tô màu toàn bộ hồi trước trung tâm và phần nối tiếp ở mặt trong bán cầu. Vỏ não vận động sơ cấp theo nghĩa hẹp thì nhỏ hơn.',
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
      vi: 'Gần đỉnh đầu, lệch về phía sau. Nó nằm sau thuỳ trán, trên thuỳ thái dương và trước thuỳ chẩm.',
    },
    summary: {
      en: 'The parietal lobe helps combine touch, body position and sight into a sense of where you and other things are.',
      vi: 'Thuỳ đỉnh giúp kết hợp xúc giác, tư thế cơ thể và hình ảnh để bạn biết mình và mọi vật đang ở đâu.',
    },
    functions: {
      en: [
        'Processes touch and body position, especially in its front strip.',
        'Helps locate objects and guide movements towards them.',
        'Takes part in directing attention to the space around you.',
        'Contributes to language, together with other lobes.',
      ],
      vi: [
        'Xử lý xúc giác và tư thế cơ thể, nhất là ở dải phía trước.',
        'Giúp xác định vị trí đồ vật và dẫn cử động về phía chúng.',
        'Tham gia hướng sự chú ý vào không gian quanh bạn.',
        'Góp phần vào ngôn ngữ, cùng với các thuỳ khác.',
      ],
    },
    basics: {
      en: [
        'Reaching for a glass sounds simple, but your brain must link where the glass is with where your hand is. The back of the parietal lobe receives both visual and body signals, and works with frontal areas that help prepare the reach.',
        'After damage, more often on the right side, some people stop noticing things on their left. They may draw a clock with numbers only on the right half. This is called spatial neglect: the eyes can work, but attention does not go there.',
        'Neglect is not a sign of damage to the parietal lobe alone. Researchers link it to a network that also includes parts of the temporal and frontal lobes, and still discuss which areas matter most.',
      ],
      vi: [
        'Với tay lấy một chiếc ly nghe thì đơn giản, nhưng não phải nối vị trí của ly với vị trí của bàn tay. Phần sau thuỳ đỉnh nhận cả tín hiệu hình ảnh lẫn tín hiệu cơ thể, rồi phối hợp với các vùng ở thuỳ trán giúp chuẩn bị động tác với.',
        'Sau tổn thương, thường gặp hơn khi ở bên phải, có người không còn để ý tới những thứ bên trái mình. Họ có thể vẽ một mặt đồng hồ chỉ có số ở nửa bên phải. Hiện tượng này gọi là thờ ơ không gian: mắt vẫn có thể nhìn, nhưng sự chú ý không hướng tới đó.',
        'Thờ ơ không gian không chỉ do tổn thương ở thuỳ đỉnh. Các nhà nghiên cứu gắn nó với một mạng lưới gồm cả một số phần của thuỳ thái dương và thuỳ trán, và vẫn đang bàn xem vùng nào quan trọng nhất.',
      ],
    },
    note: {
      en: 'On this model the parietal lobe includes the somatosensory cortex, which also has its own page.',
      vi: 'Trên mô hình này, thuỳ đỉnh gồm cả vỏ não cảm giác thân thể, vùng này cũng có trang riêng.',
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
      vi: 'Một dải ở phía trước thuỳ đỉnh, ngay sau rãnh trung tâm. Nó chạy song song với vỏ não vận động, từ đỉnh đầu xuống phía bên.',
    },
    summary: {
      en: 'The somatosensory cortex helps you tell what is touching you, where, and how your body is positioned.',
      vi: 'Vỏ não cảm giác thân thể giúp bạn nhận ra vật gì đang chạm vào mình, ở đâu, và cơ thể đang ở tư thế nào.',
    },
    functions: {
      en: [
        'Receives touch and body-position signals, relayed through the thalamus.',
        'Helps judge the shape, size and texture of things you hold.',
        'Helps pinpoint where something touches or hurts.',
        'Supports fine movements by sending information to motor areas.',
      ],
      vi: [
        'Nhận tín hiệu xúc giác và tư thế cơ thể, chuyển qua đồi thị.',
        'Giúp nhận biết hình dạng, kích thước và chất liệu của vật cầm trong tay.',
        'Giúp xác định chính xác chỗ bị chạm hoặc bị đau.',
        'Hỗ trợ cử động tinh tế bằng cách gửi thông tin tới các vùng vận động.',
      ],
    },
    basics: {
      en: [
        'Finding a key in your bag without looking is a good example. Signals about edges, weight and finger position come together here, then pass to nearby parietal areas, the insula and the motor cortex.',
        'Each side mainly receives signals from the opposite side of the body. After damage, a person may find it hard to recognise an object by touch, to sense a limb’s position or to move the fingers precisely.',
        'It is not “the pain centre”. Painful events also involve the insula and the cingulate cortex, among other areas. So damage here can change how pain feels and how well it is located, without removing all pain.',
      ],
      vi: [
        'Mò tìm chìa khoá trong túi mà không cần nhìn là một ví dụ hay. Tín hiệu về cạnh, độ nặng và tư thế ngón tay hội tụ ở đây, rồi được chuyển tới các vùng gần đó ở thuỳ đỉnh, thuỳ đảo và vỏ não vận động.',
        'Mỗi bên chủ yếu nhận tín hiệu từ nửa người đối diện. Khi vùng này bị tổn thương, người bệnh có thể khó nhận ra đồ vật bằng cách sờ, khó cảm nhận vị trí tay chân hoặc khó cử động ngón tay chính xác.',
        'Đây không phải “trung tâm đau”. Khi ta đau, thuỳ đảo, vỏ não hồi đai và những vùng khác cũng tham gia. Vì vậy tổn thương ở đây có thể làm cảm giác đau khác đi và khó định vị hơn, chứ không làm mất hết cảm giác đau.',
      ],
    },
    note: {
      en: 'The model shows the postcentral gyrus and its continuation on the inner side. A second touch area lies lower down, near the groove above the temporal lobe, and is not marked separately.',
      vi: 'Mô hình thể hiện hồi sau trung tâm và phần nối tiếp ở mặt trong bán cầu. Vùng xúc giác thứ hai nằm thấp hơn, gần rãnh phía trên thuỳ thái dương, và không được đánh dấu riêng.',
    },
    sources: [SOMATOSENSORY_PROCESSES, LOBES_OF_THE_BRAIN, 'uddin-insula'],
    furtherReading: ['brainfacts-brain-landmarks', 'uth-nervous-system-overview'],
  },
  {
    id: 'temporal-lobe',
    location: {
      en: 'On each side of the head, roughly behind the temple and around the ear. A deep groove separates it from the frontal and parietal lobes above.',
      vi: 'Ở hai bên đầu, đại khái phía trong thái dương và quanh tai. Một rãnh sâu ngăn nó với thuỳ trán và thuỳ đỉnh ở trên.',
    },
    summary: {
      en: 'The temporal lobe helps make sense of sounds, words and things you see, and helps form lasting memories.',
      vi: 'Thuỳ thái dương giúp hiểu âm thanh, lời nói và những gì bạn nhìn thấy, đồng thời góp phần tạo ký ức lâu dài.',
    },
    functions: {
      en: [
        'Receives and analyses sound in the auditory cortex, on its upper surface.',
        'Contributes to understanding language, as part of a wider network.',
        'Helps recognise objects, faces and written words.',
        'Supports new memories through the hippocampus and nearby cortex.',
      ],
      vi: [
        'Tiếp nhận và phân tích âm thanh ở vỏ thính giác, nằm trên mặt trên của thuỳ.',
        'Góp phần hiểu ngôn ngữ, trong một mạng lưới rộng hơn.',
        'Giúp nhận ra đồ vật, khuôn mặt và chữ viết.',
        'Hỗ trợ tạo ký ức mới nhờ hồi hải mã và vỏ não lân cận.',
      ],
    },
    basics: {
      en: [
        'When a friend calls your name, sound areas in the upper part of this lobe work with language areas. When you see that friend, areas on the underside build on information from the occipital lobe to help you recognise the face.',
        'Damage to the underside of the temporal and occipital lobes can cause face blindness. The person sees that there is a face, but cannot tell whose it is, and may rely on the voice instead.',
        'In 1953 Henry Molaison had the inner part of both temporal lobes removed to treat severe epilepsy. He could then hardly form new lasting memories of events, yet his general intelligence remained. His case showed how much this area matters for memory.',
      ],
      vi: [
        'Khi một người bạn gọi tên bạn, các vùng âm thanh ở phần trên của thuỳ này làm việc cùng các vùng ngôn ngữ. Khi bạn nhìn thấy người ấy, các vùng ở mặt dưới dùng thông tin từ thuỳ chẩm để giúp bạn nhận ra khuôn mặt.',
        'Tổn thương ở mặt dưới thuỳ thái dương và thuỳ chẩm có thể gây chứng mù mặt. Người bệnh thấy trước mắt là một khuôn mặt nhưng không biết của ai, và có thể phải dựa vào giọng nói.',
        'Năm 1953, Henry Molaison được phẫu thuật lấy đi phần phía trong của cả hai thuỳ thái dương để chữa động kinh nặng. Sau đó ông hầu như không tạo được ký ức lâu dài mới về các sự kiện, dù trí tuệ nói chung vẫn còn. Ca bệnh này cho thấy khu vực ấy quan trọng với trí nhớ tới mức nào.',
      ],
    },
    note: {
      en: 'This page covers the cortex on the surface. The hippocampus and amygdala lie deep inside the same lobe and have their own pages.',
      vi: 'Trang này nói về phần vỏ não ở bề mặt. Hồi hải mã và hạch hạnh nhân nằm sâu bên trong cùng thuỳ này và có trang riêng.',
    },
    sources: ['uth-nervous-system-overview', LOBES_OF_THE_BRAIN, VISUAL_PATHWAYS, HIGHER_CORTICAL_FUNCTIONS, LEGACY_OF_HM],
    furtherReading: ['brainfacts-brain-landmarks', 'brainfacts-facets-of-memory', 'kanwisher-functional-specificity'],
  },
  {
    id: 'occipital-lobe',
    location: {
      en: 'At the very back of the head, above the cerebellum. Much of its main visual area is tucked into the inner side, where the two halves of the brain face each other.',
      vi: 'Ở tận cùng phía sau đầu, bên trên tiểu não. Phần lớn vùng thị giác chính nằm khuất ở mặt trong, nơi hai nửa não áp vào nhau.',
    },
    summary: {
      en: 'The occipital lobe does much of the early work of turning signals from the eyes into what you see.',
      vi: 'Thuỳ chẩm làm phần lớn công đoạn đầu để biến tín hiệu từ mắt thành những gì bạn nhìn thấy.',
    },
    functions: {
      en: [
        'Receives signals from the eyes, relayed through the thalamus.',
        'Picks out edges, colours and motion.',
        'Passes information on to the temporal and parietal lobes for further work.',
      ],
      vi: [
        'Nhận tín hiệu từ mắt, chuyển qua đồi thị.',
        'Phân tích đường nét, màu sắc và chuyển động.',
        'Chuyển thông tin tới thuỳ thái dương và thuỳ đỉnh để xử lý tiếp.',
      ],
    },
    basics: {
      en: [
        'When you catch a ball, visual information spreads from here along two broad routes. One, towards the temporal lobe, helps you recognise what it is. The other, towards the parietal lobe, helps you judge where it is and how it moves.',
        'The left side mainly handles the right half of what you see, and the other way round. The centre of your gaze takes up a large share of the area, because it carries the finest detail.',
        'Damage to the first visual area on one side can cause loss of vision in the opposite half of the view, in both eyes. Damage to the areas around it may instead make it hard to recognise objects, colours or movement.',
        'It is easy to think we see with the occipital lobe alone. In fact, nearly the whole back half of the cortex takes part in processing visual information.',
      ],
      vi: [
        'Khi bạn bắt một quả bóng, thông tin thị giác từ đây lan theo hai hướng lớn. Hướng tới thuỳ thái dương giúp nhận ra đó là gì. Hướng tới thuỳ đỉnh giúp ước lượng nó ở đâu và đang di chuyển ra sao.',
        'Bên trái chủ yếu xử lý nửa phải của khung cảnh, và ngược lại. Phần giữa tầm nhìn chiếm diện tích lớn ở vùng này, vì đó là nơi ta thấy chi tiết nhất.',
        'Tổn thương vùng thị giác đầu tiên ở một bên có thể làm mất nửa tầm nhìn phía đối diện, ở cả hai mắt. Nếu tổn thương ở các vùng xung quanh, người bệnh lại có thể khó nhận ra đồ vật, màu sắc hoặc chuyển động.',
        'Ta dễ nghĩ rằng mình nhìn chỉ bằng thuỳ chẩm. Thật ra, gần như cả nửa sau của vỏ não đều tham gia xử lý thông tin hình ảnh.',
      ],
    },
    sources: [VISUAL_PATHWAYS, 'brainfacts-brain-landmarks', LOBES_OF_THE_BRAIN],
    furtherReading: ['brainfacts-brain-landmarks', 'msu-external-brain-anatomy', 'kanwisher-functional-specificity'],
  },
  {
    id: 'insula',
    location: {
      en: 'Hidden deep in the groove on the side of the brain, roughly inward from the area above your ear. You can see it only when the frontal and temporal lobes are pulled apart.',
      vi: 'Ẩn sâu trong rãnh ở mặt bên của não, đại khái phía trong vùng trên tai. Chỉ thấy được nó khi tách thuỳ trán và thuỳ thái dương ra.',
    },
    summary: {
      en: 'The insula helps link signals from inside your body with feelings, attention and decisions.',
      vi: 'Thuỳ đảo giúp nối các tín hiệu từ bên trong cơ thể với cảm xúc, sự chú ý và quyết định.',
    },
    functions: {
      en: [
        'Helps you notice body signals such as thirst, heartbeat or a full stomach.',
        'Takes part in sensing taste, temperature and pain.',
        'Contributes to emotions and to responding to other people’s feelings.',
        'Works with the cingulate cortex to pick out what matters right now.',
      ],
      vi: [
        'Giúp bạn nhận ra tín hiệu của cơ thể như khát, nhịp tim hay bụng no.',
        'Tham gia cảm nhận vị giác, nhiệt độ và đau.',
        'Góp phần vào cảm xúc và việc đồng cảm với người khác.',
        'Phối hợp với vỏ não hồi đai để chọn ra điều đang quan trọng nhất.',
      ],
    },
    basics: {
      en: [
        'Think of the moment you notice your heart racing before a talk. Areas at the back of the insula receive much of the raw body information. Areas further forward are thought to combine it with emotion and attention.',
        'The insula has links to the frontal, temporal and parietal lobes, the cingulate cortex and the amygdala. This helps explain why it appears in studies of very different topics, from taste to risky choices.',
        'It is sometimes called the source of disgust. The evidence is mixed: one patient had trouble feeling and recognising disgust after a stroke that included the insula, but other patients with insula damage did not show that specific problem.',
        'Damage limited to the insula is rare, which makes it hard to study. Reported effects include changes in taste, pain, temperature sense or speech. Speech problems after damage limited to the left insula often improve within days or weeks.',
      ],
      vi: [
        'Hãy nghĩ tới lúc bạn nhận ra tim mình đập nhanh trước khi thuyết trình. Phần sau của thuỳ đảo nhận nhiều thông tin thô từ cơ thể. Phần phía trước được cho là kết hợp thông tin ấy với cảm xúc và sự chú ý.',
        'Thuỳ đảo có liên kết với thuỳ trán, thuỳ thái dương, thuỳ đỉnh, vỏ não hồi đai và hạch hạnh nhân. Điều này phần nào giải thích vì sao nó xuất hiện trong nghiên cứu về nhiều chủ đề rất khác nhau, từ vị giác tới lựa chọn mạo hiểm.',
        'Thuỳ đảo đôi khi được gọi là nơi sinh ra cảm giác ghê tởm. Bằng chứng chưa thống nhất: có một bệnh nhân khó cảm thấy và nhận ra sự ghê tởm sau cơn đột quỵ ảnh hưởng tới thuỳ đảo, nhưng những người khác bị tổn thương thuỳ đảo lại không gặp đúng vấn đề đó.',
        'Rất hiếm khi chỉ riêng thuỳ đảo bị tổn thương, nên khó nghiên cứu. Những ảnh hưởng từng được ghi nhận gồm thay đổi về vị giác, cảm giác đau, nhiệt độ hoặc lời nói. Khó khăn về lời nói khi chỉ thuỳ đảo bên trái bị tổn thương thường đỡ sau vài ngày hoặc vài tuần.',
      ],
    },
    note: {
      en: 'Some books count the insula as a fifth lobe, while others do not treat it as a true lobe.',
      vi: 'Có sách xem thuỳ đảo là thuỳ thứ năm của não, có sách không coi nó là một thuỳ thực sự.',
    },
    sources: ['uddin-insula', 'brainfacts-anatomy-of-emotions', 'uth-nervous-system-overview'],
    furtherReading: ['brainfacts-anatomy-of-emotions', 'uddin-insula'],
  },
  {
    id: 'cingulate-cortex',
    location: {
      en: 'On the inner side of each half of the brain, where the two halves face each other. It curves over the corpus callosum like a belt.',
      vi: 'Ở mặt trong của mỗi nửa não, nơi hai nửa áp vào nhau. Nó uốn cong phía trên thể chai như một chiếc đai.',
    },
    summary: {
      en: 'The cingulate cortex helps connect what you do with how it turns out, and takes part in emotion and memory.',
      vi: 'Vỏ não hồi đai giúp nối việc bạn làm với kết quả của nó, đồng thời tham gia vào cảm xúc và trí nhớ.',
    },
    functions: {
      en: [
        'Helps learn which actions lead to good or bad outcomes.',
        'Takes part in emotion and in the unpleasant side of pain.',
        'Its back part links spatial information with the memory system of the hippocampus.',
        'Contributes to attention, together with the insula and prefrontal cortex.',
      ],
      vi: [
        'Giúp học xem hành động nào dẫn tới kết quả tốt hay xấu.',
        'Tham gia vào cảm xúc và mặt khó chịu của cảm giác đau.',
        'Phần sau nối thông tin không gian với hệ thống trí nhớ của hồi hải mã.',
        'Góp phần vào sự chú ý, cùng thuỳ đảo và vỏ não trước trán.',
      ],
    },
    basics: {
      en: [
        'Suppose a new route to work turns out to be slower. Next time you choose differently. Parts of the cingulate cortex are thought to help here by bringing together information about the action and about how good the outcome was.',
        'Its parts have different partners. The front has strong links with areas for reward and emotion, the middle with movement areas, and the back with the parietal lobe and the hippocampus. So it makes little sense to give the whole strip one job.',
        'In a study of patients who had surgery at the front of this region or in the cortex next to it, some had trouble reading emotions in faces and voices. Some also noticed changes in their own feelings or social behaviour.',
      ],
      vi: [
        'Giả sử bạn thử một đường mới đi làm và hoá ra lại chậm hơn. Lần sau bạn chọn khác. Một số phần của vỏ não hồi đai được cho là góp sức ở đây, bằng cách ghép thông tin về hành động với thông tin về kết quả tốt hay không.',
        'Mỗi phần có những “đối tác” khác nhau. Phần trước liên kết mạnh với các vùng về phần thưởng và cảm xúc, phần giữa với các vùng vận động, phần sau với thuỳ đỉnh và hồi hải mã. Vì vậy, gán cho cả dải một nhiệm vụ duy nhất là không hợp lý.',
        'Trong một nghiên cứu trên những người từng phẫu thuật ở phần trước của vùng này hoặc vỏ não ngay cạnh, một số người khó đọc cảm xúc qua khuôn mặt và giọng nói. Một số cũng nhận thấy cảm xúc của mình hoặc cách cư xử thay đổi.',
      ],
    },
    note: {
      en: 'Here the cingulate cortex stands on its own and does not count towards any lobe. Many books place it in the “limbic lobe”, a group of areas rather than a true lobe.',
      vi: 'Ở đây vỏ não hồi đai được để riêng, không tính vào thuỳ nào. Nhiều sách xếp nó vào “thuỳ viền”, thật ra là một nhóm vùng chứ không phải một thuỳ đúng nghĩa.',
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

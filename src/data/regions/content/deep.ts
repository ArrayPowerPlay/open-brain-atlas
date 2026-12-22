/**
 * Written content of the regions in the deep layer: the corpus callosum, the grey-matter structures below the
 * cortex and the fluid-filled ventricles.
 */
import type { RegionContent } from '../schema.ts';
import {
  AMYGDALA_CHAPTER,
  AUTONOMIC_CONTROL,
  HIGHER_CORTICAL_FUNCTIONS,
  HIPPOCAMPUS_CHAPTER,
  HYPOTHALAMUS_STRUCTURE,
  LEGACY_OF_HM,
  MAPPING_THE_BRAIN,
  OLFACTION_CHAPTER,
  PITUITARY_CONTROL,
  SLEEP_AND_WAKEFULNESS,
  WHERE_MEMORIES_ARE_STORED,
} from './sources.ts';

export const deepContent: readonly RegionContent[] = [
  {
    id: 'corpus-callosum',
    location: {
      en: 'Deep in the middle of the brain, at the bottom of the long gap between the two halves. From the side it looks like a wide arch, with the cingulate cortex curving over it.',
      vi: 'Sâu ở giữa não, dưới đáy khe dài ngăn hai nửa não. Nhìn từ bên, nó giống một vòm cung rộng, có vỏ não hồi đai uốn theo ở phía trên.',
    },
    summary: {
      en: 'The corpus callosum is the largest bundle of nerve fibres that lets the two halves of the brain share information.',
      vi: 'Thể chai là bó sợi thần kinh lớn nhất giúp hai nửa não chia sẻ thông tin với nhau.',
    },
    functions: {
      en: [
        'Carries signals between the left and right halves of the brain.',
        'Helps bring together what each half sees and feels.',
      ],
      vi: [
        'Truyền tín hiệu giữa nửa não trái và nửa não phải.',
        'Giúp ghép những gì mỗi nửa não nhìn thấy và cảm nhận.',
      ],
    },
    basics: {
      en: [
        'Each half of the brain receives mostly touch and sight from the opposite side. Yet you experience one scene, not two. The corpus callosum helps by passing information across, so an object felt with the left hand can be named with help from language areas that are usually on the left side of the brain.',
        'As a last resort for some severe epilepsies, surgeons may cut it to stop seizures from spreading. In tests, some of these patients could not name a picture shown only to the right half of the brain, yet could pick out the matching object with the left hand.',
        'Does this leave a person with two minds? Researchers do not agree. Seeing becomes largely divided, but many actions remain unified, and results differ between patients and tasks.',
        'An estimated 1 in 4,000 people are born with a corpus callosum that is missing or only partly formed. The effects vary widely: some people need a lot of support, while others live full and productive lives.',
      ],
      vi: [
        'Mỗi nửa não chủ yếu nhận xúc giác và hình ảnh từ phía đối diện. Vậy mà bạn thấy một khung cảnh chứ không phải hai. Thể chai góp phần vào điều đó bằng cách chuyển thông tin qua lại, nhờ vậy vật bạn sờ bằng tay trái có thể được gọi tên với sự hỗ trợ của các vùng ngôn ngữ thường nằm ở não trái.',
        'Với một số ca động kinh nặng, khi không còn cách nào khác, bác sĩ có thể cắt thể chai để cơn không lan rộng. Trong thí nghiệm, vài người sau mổ không gọi được tên bức hình chỉ hiện cho nửa não phải, nhưng vẫn dùng tay trái chọn đúng đồ vật tương ứng.',
        'Vậy một người như thế có hai tâm trí không? Giới nghiên cứu chưa thống nhất. Việc nhìn bị chia tách khá rõ, nhưng nhiều hành động vẫn thống nhất, và kết quả khác nhau tuỳ người, tuỳ bài thử.',
        'Ước tính cứ 4.000 người thì có khoảng 1 người sinh ra đã không có thể chai hoặc thể chai chỉ hình thành một phần. Ảnh hưởng rất khác nhau: có người cần nhiều hỗ trợ, có người vẫn sống trọn vẹn và làm được nhiều việc.',
      ],
    },
    note: {
      en: 'The middle part follows brain-scan labels. The model’s width towards both sides is only approximate: in reality the fibres fan out into the white matter without a clear edge.',
      vi: 'Phần giữa dựa theo nhãn từ ảnh quét não. Bề rộng về hai bên trên mô hình chỉ là gần đúng: thực tế các sợi toả vào chất trắng mà không có ranh giới rõ.',
    },
    sources: ['qbi-corpus-callosum', 'de-haan-split-brain', HIGHER_CORTICAL_FUNCTIONS, 'brainfacts-brain-landmarks'],
    furtherReading: ['qbi-corpus-callosum', 'de-haan-split-brain'],
  },
  {
    id: 'thalamus',
    location: {
      en: 'Near the centre of the brain, just above the midbrain. There is one on each side of the midline, each about the size of a walnut.',
      vi: 'Gần chính giữa não, ngay trên não giữa. Mỗi bên đường giữa có một khối, cỡ quả óc chó.',
    },
    summary: {
      en: 'The thalamus passes signals on to the cortex and helps shape which of them get through.',
      vi: 'Đồi thị chuyển tín hiệu lên vỏ não và góp phần quyết định tín hiệu nào được đi tiếp.',
    },
    functions: {
      en: [
        'Relays sight, hearing, touch and taste signals to the cortex.',
        'Links the basal ganglia and cerebellum with the motor areas of the cortex.',
        'Takes part in staying awake and alert.',
        'Contributes to memory and flexible thinking, in close exchange with the cortex.',
      ],
      vi: [
        'Chuyển tín hiệu thị giác, thính giác, xúc giác và vị giác lên vỏ não.',
        'Nối hạch nền và tiểu não với các vùng vận động của vỏ não.',
        'Tham gia giữ cho ta thức và tỉnh táo.',
        'Góp phần vào trí nhớ và suy nghĩ linh hoạt, qua trao đổi chặt chẽ với vỏ não.',
      ],
    },
    basics: {
      en: [
        'When you look at this page, signals from your eyes stop in the thalamus before they reach the occipital lobe. Sounds and touch make similar stops in other parts of it. Smell is the exception: its main route reaches the cortex without passing through the thalamus first.',
        'It used to be described as little more than a relay station. Newer research gives it a more active role: many of its parts receive signals from the cortex, send signals back, and help keep or update what we have in mind.',
        'The thalamus is a group of many small nuclei with different connections. So the effects of damage depend on the exact spot, and may involve sensation, movement, alertness or memory.',
      ],
      vi: [
        'Khi bạn nhìn trang này, tín hiệu từ mắt dừng ở đồi thị trước khi tới thuỳ chẩm. Âm thanh và xúc giác cũng có những trạm dừng tương tự ở các phần khác của đồi thị. Khứu giác là ngoại lệ: đường chính của nó tới vỏ não mà không qua đồi thị trước.',
        'Trước đây đồi thị thường được mô tả gần như chỉ là trạm trung chuyển. Nghiên cứu mới hơn cho thấy vai trò chủ động hơn: nhiều phần của nó nhận tín hiệu từ vỏ não, gửi tín hiệu trở lại, và giúp duy trì hoặc cập nhật điều ta đang nghĩ.',
        'Đồi thị là một nhóm gồm nhiều nhân nhỏ với các kết nối khác nhau. Vì vậy, tổn thương gây ra điều gì còn tuỳ đúng vị trí nào, có thể liên quan tới cảm giác, vận động, sự tỉnh táo hoặc trí nhớ.',
      ],
    },
    note: {
      en: 'The model shows each thalamus as one smooth shape and does not separate its many nuclei.',
      vi: 'Mô hình thể hiện mỗi bên đồi thị là một khối trơn, không tách riêng các nhân bên trong.',
    },
    sources: [
      {
        title: 'The Cognitive Thalamus as a Gateway to Mental Representations',
        publisher: 'The Journal of Neuroscience (Wolff & Vann, 2019)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6325267/',
      },
      MAPPING_THE_BRAIN,
      OLFACTION_CHAPTER,
      'uth-motor-cortex',
      {
        title: 'Glossary',
        publisher: 'BrainFacts/SfN',
        url: 'https://www.brainfacts.org/Glossary',
      },
      SLEEP_AND_WAKEFULNESS,
    ],
    furtherReading: ['ninds-know-your-brain', 'brainfacts-brain-landmarks', 'uth-nervous-system-overview'],
  },
  {
    id: 'hypothalamus',
    location: {
      en: 'At the base of the brain, below the thalamus and just behind the point where the optic nerves cross. The pituitary gland hangs from it on a thin stalk.',
      vi: 'Ở đáy não, bên dưới đồi thị và ngay sau chỗ hai dây thần kinh thị giác bắt chéo. Tuyến yên treo vào nó bằng một cuống mảnh.',
    },
    summary: {
      en: 'The hypothalamus helps keep the body in balance, including temperature, thirst, hunger and daily rhythm.',
      vi: 'Vùng dưới đồi giúp giữ cơ thể cân bằng, gồm thân nhiệt, khát, đói và nhịp ngày đêm.',
    },
    functions: {
      en: [
        'Senses changes in body temperature and helps correct them.',
        'Guides hormone release through the pituitary gland.',
        'Contains a small group of cells that acts as the body’s main daily clock.',
        'Influences heart rate, blood pressure, appetite and stress responses.',
      ],
      vi: [
        'Nhận biết thay đổi thân nhiệt và giúp điều chỉnh lại.',
        'Điều khiển việc tiết hormone thông qua tuyến yên.',
        'Có một nhóm tế bào nhỏ đóng vai trò đồng hồ ngày đêm chính của cơ thể.',
        'Ảnh hưởng tới nhịp tim, huyết áp, cảm giác thèm ăn và phản ứng với stress.',
      ],
    },
    basics: {
      en: [
        'On a hot day, some cells here fire faster as your blood warms. They help send more blood to the skin and trigger sweating. During an infection the target temperature itself is raised, and that is what we call a fever.',
        'It works through two main channels. One is nerves that reach the brainstem and spinal cord. The other is hormones: some are released into the blood by the pituitary gland, and others tell the pituitary what to release.',
        'Jet lag is an everyday reminder of its clock. The clock takes its cue from light through the eyes and needs time to shift, so you feel sleepy by day and awake at night.',
        'Problems in this area can disturb hormones, water balance, temperature or sleep. Many other conditions cause similar symptoms, so a symptom alone does not point to the hypothalamus.',
      ],
      vi: [
        'Vào ngày nóng, một số tế bào ở đây phát xung nhanh hơn khi máu ấm lên. Chúng góp phần đưa nhiều máu ra da và làm đổ mồ hôi. Khi nhiễm trùng, chính mức nhiệt mục tiêu bị đẩy lên cao, và đó là cơn sốt.',
        'Vùng này tác động qua hai con đường chính. Một là các dây thần kinh tới thân não và tuỷ sống. Hai là hormone: một số được tuyến yên thả vào máu, số khác báo cho tuyến yên biết cần tiết gì.',
        'Lệch múi giờ là lời nhắc quen thuộc về chiếc đồng hồ ở đây. Nó dựa vào ánh sáng qua mắt và cần thời gian để chỉnh lại, nên bạn buồn ngủ ban ngày mà tỉnh ban đêm.',
        'Trục trặc ở vùng này có thể ảnh hưởng tới hormone, cân bằng nước, thân nhiệt hoặc giấc ngủ. Nhiều vấn đề khác cũng gây triệu chứng tương tự, nên chỉ nhìn một triệu chứng thì không thể kết luận là do vùng dưới đồi.',
      ],
    },
    note: {
      en: 'The model does not show the pituitary gland or the separate nuclei of the hypothalamus.',
      vi: 'Mô hình không thể hiện tuyến yên và các nhân riêng lẻ của vùng dưới đồi.',
    },
    sources: [HYPOTHALAMUS_STRUCTURE, AUTONOMIC_CONTROL, PITUITARY_CONTROL, 'brainfacts-stress'],
    furtherReading: ['brainfacts-stress', 'msu-hpa-axis', 'ninds-know-your-brain'],
  },
  {
    id: 'hippocampus',
    location: {
      en: 'Tucked into the inner side of the temporal lobe, one on each side of the brain. It is a curved, folded strip, and its name is the Greek word for seahorse.',
      vi: 'Nằm khuất ở phía trong thuỳ thái dương, mỗi bên não một cái. Đó là một dải cuộn cong, tên gọi bắt nguồn từ chữ Hy Lạp chỉ con cá ngựa.',
    },
    summary: {
      en: 'The hippocampus helps turn what happens to you into memories that can last.',
      vi: 'Hồi hải mã giúp biến những gì bạn trải qua thành ký ức có thể lưu lại lâu dài.',
    },
    functions: {
      en: [
        'Helps form new memories of events and facts.',
        'Links the what, where and when of an experience.',
        'Supports finding your way around.',
      ],
      vi: [
        'Giúp tạo ký ức mới về sự kiện và kiến thức.',
        'Gắn kết các yếu tố “cái gì, ở đâu, khi nào” của một trải nghiệm.',
        'Hỗ trợ việc định hướng và tìm đường.',
      ],
    },
    basics: {
      en: [
        'Remember a coffee with a friend last week: the place, the talk, the smell. Different areas of the cortex handle each of these. The hippocampus helps bind them into one event, working through the cortex next to it.',
        'It is not a warehouse where all memories stay. Over time, many memories come to rely more on other areas of the cortex. Researchers think that sleep helps this process.',
        'Henry Molaison lost most of his ability to form new memories after surgery in 1953, yet he could still learn new motor skills. The surgery also removed tissue around the hippocampus. Damage limited to the hippocampus causes a milder, though still significant, memory problem.',
        'Does the adult human hippocampus keep making new neurons? Some studies say yes. A 2018 study found almost none after childhood. The question is still open.',
      ],
      vi: [
        'Hãy nhớ lại buổi cà phê với bạn tuần trước: quán, câu chuyện, mùi hương. Mỗi thứ do những vùng vỏ não khác nhau xử lý. Hồi hải mã giúp gắn chúng thành một sự kiện, thông qua phần vỏ não ngay bên cạnh.',
        'Đây không phải nhà kho chứa mọi ký ức. Theo thời gian, nhiều ký ức dần dựa nhiều hơn vào các vùng khác của vỏ não. Các nhà nghiên cứu cho rằng giấc ngủ hỗ trợ quá trình này.',
        'Henry Molaison gần như mất khả năng tạo ký ức mới sau ca mổ năm 1953, nhưng vẫn học được kỹ năng vận động mới. Ca mổ còn lấy đi cả mô quanh hồi hải mã. Nếu chỉ hồi hải mã bị tổn thương thì trí nhớ suy giảm nhẹ hơn, dù vẫn đáng kể.',
        'Hồi hải mã ở người lớn có tiếp tục sinh neuron mới không? Có nghiên cứu nói có. Một nghiên cứu năm 2018 lại hầu như không thấy sau tuổi thơ. Câu hỏi này vẫn còn bỏ ngỏ.',
      ],
    },
    sources: [
      HIPPOCAMPUS_CHAPTER,
      'brainfacts-facets-of-memory',
      WHERE_MEMORIES_ARE_STORED,
      LEGACY_OF_HM,
      {
        title: 'The limbic system',
        publisher: 'Queensland Brain Institute, University of Queensland',
        url: 'https://qbi.uq.edu.au/brain/brain-anatomy/limbic-system',
      },
      {
        title: 'Human hippocampal neurogenesis drops sharply in children to undetectable levels in adults',
        publisher: 'Nature (Sorrells et al., 2018)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6179355/',
      },
      {
        title: 'The dynamics of adult neurogenesis in human hippocampus',
        publisher: 'Neural Regeneration Research (Ihunwo et al., 2016)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5270414/',
      },
    ],
    furtherReading: ['brainfacts-facets-of-memory', 'brainfacts-storing-memories', 'rasch-born-sleep-memory'],
  },
  {
    id: 'amygdala',
    location: {
      en: 'Deep inside the front part of the temporal lobe, just ahead of the hippocampus. There is one on each side, shaped roughly like an almond.',
      vi: 'Sâu trong phần trước của thuỳ thái dương, ngay phía trước hồi hải mã. Mỗi bên não có một cái, hình dáng gần giống hạt hạnh nhân.',
    },
    summary: {
      en: 'The amygdala helps the brain notice what matters emotionally and learn from it.',
      vi: 'Hạch hạnh nhân giúp não nhận ra điều gì có ý nghĩa về mặt cảm xúc và học từ đó.',
    },
    functions: {
      en: [
        'Helps learn which sights or sounds signal danger or reward.',
        'Helps make emotional events easier to remember.',
        'Helps trigger body reactions such as a faster heartbeat.',
        'Contributes to reading emotions in faces.',
      ],
      vi: [
        'Giúp học xem hình ảnh, âm thanh nào báo hiệu nguy hiểm hoặc phần thưởng.',
        'Giúp những sự kiện giàu cảm xúc dễ được ghi nhớ hơn.',
        'Góp phần gây ra phản ứng cơ thể như tim đập nhanh.',
        'Góp phần đọc cảm xúc trên khuôn mặt.',
      ],
    },
    basics: {
      en: [
        'If a dog once bit you, a bark may still make you tense. The amygdala receives information from all the senses and helps link the sound with the bad experience. It then influences the hypothalamus and brainstem, which change your heartbeat and breathing.',
        'It does not work alone. Links with the prefrontal cortex and the hippocampus help tie the emotion to context, goals and memory.',
        'Calling it “the fear centre” is too simple. It also responds to rewards and to other things that matter, and some researchers see it as a detector of importance.',
        'People with damage to both amygdalae may find it hard to recognise fear in faces, although they can still tell who the person is. In one study, damage on only one side did not have this effect.',
      ],
      vi: [
        'Nếu từng bị chó cắn, có thể bạn vẫn căng người khi nghe tiếng sủa. Hạch hạnh nhân nhận thông tin từ mọi giác quan và giúp gắn âm thanh đó với trải nghiệm xấu. Sau đó nó tác động tới vùng dưới đồi và thân não, làm nhịp tim và hơi thở thay đổi.',
        'Nó không làm việc một mình. Liên kết với vỏ não trước trán và hồi hải mã giúp gắn cảm xúc với hoàn cảnh, mục tiêu và ký ức.',
        'Gọi đây là “trung tâm sợ hãi” thì quá đơn giản. Nó còn phản ứng với phần thưởng và những thứ quan trọng khác, và một số nhà nghiên cứu xem nó như bộ phận phát hiện điều đáng chú ý.',
        'Người bị tổn thương hạch hạnh nhân ở cả hai bên có thể khó nhận ra nỗi sợ trên khuôn mặt, dù vẫn biết đó là ai. Trong một nghiên cứu, tổn thương chỉ ở một bên không gây ra điều này.',
      ],
    },
    note: {
      en: 'The amygdala is really a cluster of smaller nuclei. The model shows them as a single shape.',
      vi: 'Hạch hạnh nhân thật ra là một cụm gồm nhiều nhân nhỏ. Mô hình thể hiện chúng thành một khối.',
    },
    sources: [
      AMYGDALA_CHAPTER,
      'brainfacts-anatomy-of-emotions',
      {
        title: 'Fear and the human amygdala',
        publisher: 'The Journal of Neuroscience (Adolphs et al., 1995)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6577662/',
      },
      {
        title: 'Fear, Faces, and the Human Amygdala',
        publisher: 'Current Opinion in Neurobiology (Adolphs, 2008)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2580742/',
      },
    ],
    furtherReading: ['brainfacts-anatomy-of-emotions', 'ledoux-emotion-circuits'],
  },
  {
    id: 'basal-ganglia',
    location: {
      en: 'A group of structures deep inside each half of the brain, to the outer side of the thalamus. One of them, the caudate nucleus, curves like the letter C.',
      vi: 'Một nhóm cấu trúc nằm sâu trong mỗi nửa não, ở phía ngoài đồi thị. Một trong số đó, nhân đuôi, uốn cong như chữ C.',
    },
    summary: {
      en: 'The basal ganglia help choose which actions and habits go ahead and which are held back.',
      vi: 'Hạch nền giúp chọn hành động, thói quen nào được tiến hành và cái nào bị giữ lại.',
    },
    functions: {
      en: [
        'Help start wanted movements and hold back competing ones.',
        'Support learning from rewards and building habits.',
        'Take part in thinking and emotion through loops with the front of the brain.',
      ],
      vi: [
        'Giúp khởi động cử động mong muốn và kìm những cử động cạnh tranh.',
        'Hỗ trợ học từ phần thưởng và hình thành thói quen.',
        'Tham gia vào suy nghĩ và cảm xúc qua các vòng nối với phần trước của não.',
      ],
    },
    basics: {
      en: [
        'The basal ganglia work a bit like a gate. The cortex proposes many possible actions. Loops through the basal ganglia and thalamus help let one through while quietening the others.',
        'Think of tying your shoelaces. At first each step needs attention, but after much practice it runs almost by itself. The basal ganglia contribute to this kind of learning, together with the cortex and cerebellum.',
        'Dopamine from the midbrain tunes these loops. In Parkinson’s disease many of the cells that make this dopamine are lost, and movements become slow, stiff and hard to start. In Huntington’s disease, loss of other cells in this circuit leads to movements the person does not intend.',
        'They were long seen as purely for movement. Research now also links them to choices, motivation and learning, though how they do all this is not fully understood.',
      ],
      vi: [
        'Hạch nền hoạt động hơi giống một cánh cổng. Vỏ não đề xuất nhiều hành động có thể làm. Các vòng nối qua hạch nền và đồi thị giúp cho một hành động đi qua và làm dịu những hành động còn lại.',
        'Hãy nghĩ tới việc buộc dây giày. Lúc đầu bước nào cũng phải chú ý, nhưng tập nhiều thì gần như tự chạy. Hạch nền góp phần vào kiểu học này, cùng với vỏ não và tiểu não.',
        'Dopamine từ não giữa điều chỉnh các vòng nối này. Trong bệnh Parkinson, nhiều tế bào tạo ra dopamine đó bị mất, khiến cử động chậm, cứng và khó bắt đầu. Trong bệnh Huntington, việc mất những tế bào khác của mạch này dẫn tới các cử động ngoài ý muốn.',
        'Trước đây người ta coi hạch nền chỉ lo việc vận động. Nay nghiên cứu còn gắn chúng với lựa chọn, động lực và học tập, dù cách chúng làm được tất cả những việc đó vẫn chưa được hiểu hết.',
      ],
    },
    note: {
      en: 'The model shows the caudate nucleus, putamen, globus pallidus and nucleus accumbens. Two partners usually counted in the group, the subthalamic nucleus and the substantia nigra, are not shown.',
      vi: 'Mô hình gồm nhân đuôi, nhân bèo sẫm, cầu nhạt và nhân accumbens. Hai thành phần khác thường được tính vào nhóm này là nhân dưới đồi và chất đen thì chưa có.',
    },
    sources: ['uth-basal-ganglia', WHERE_MEMORIES_ARE_STORED, MAPPING_THE_BRAIN],
    furtherReading: ['uth-basal-ganglia', 'schultz-dayan-montague', 'brainfacts-classical-neurotransmitters'],
  },
  {
    id: 'ventricles',
    location: {
      en: 'Four connected spaces inside the brain. Two large curved ones lie in the left and right halves, a narrow one sits between the two thalami, and the last lies in front of the cerebellum.',
      vi: 'Bốn khoang thông với nhau bên trong não. Hai khoang cong lớn nằm ở nửa trái và nửa phải, một khoang hẹp nằm giữa hai đồi thị, khoang cuối ở phía trước tiểu não.',
    },
    summary: {
      en: 'The ventricles are not brain tissue but spaces filled with a clear liquid called cerebrospinal fluid.',
      vi: 'Não thất không phải mô não mà là những khoang chứa một chất lỏng trong suốt gọi là dịch não tuỷ.',
    },
    functions: {
      en: [
        'Hold part of the cerebrospinal fluid, and contain the tissue that makes much of it.',
        'Let the fluid flow on to the space around the brain and spinal cord.',
        'Through this fluid, help keep the brain’s chemical surroundings stable.',
      ],
      vi: [
        'Chứa một phần dịch não tuỷ, và có loại mô tạo ra phần lớn dịch này.',
        'Cho dịch chảy tới khoang bao quanh não và tuỷ sống.',
        'Thông qua dịch này, góp phần giữ môi trường hoá học quanh não ổn định.',
      ],
    },
    basics: {
      en: [
        'An adult has roughly 90 to 150 ml of cerebrospinal fluid, less than a small glass. Only about a sixth of it is inside the ventricles. The body makes around half a litre a day, so the fluid is renewed several times.',
        'In the classic picture, tissue called the choroid plexus makes most of the fluid. It flows from the two side ventricles through the third and fourth, then out around the brain, and finally back into the blood.',
        'That picture is being revised. The fluid also pulses back and forth with the heartbeat and breathing, and researchers still debate where all of it is made and absorbed.',
        'If the flow is blocked or too little is absorbed, the ventricles can grow larger. This is called hydrocephalus. It has several causes, and doctors identify it with examinations and brain scans.',
      ],
      vi: [
        'Người lớn có khoảng 90 tới 150 ml dịch não tuỷ, chưa đầy một ly nhỏ. Chỉ khoảng một phần sáu nằm trong não thất. Cơ thể tạo ra chừng nửa lít mỗi ngày, nên dịch được thay mới vài lần.',
        'Theo cách hiểu kinh điển, một loại mô gọi là đám rối mạch mạc tạo ra phần lớn dịch. Dịch chảy từ hai não thất bên qua não thất ba và bốn, ra quanh não, rồi trở lại máu.',
        'Cách hiểu đó đang được xem lại. Dịch còn dao động tới lui theo nhịp tim và hơi thở, và giới nghiên cứu vẫn tranh luận xem dịch được tạo ra và hấp thu ở những đâu.',
        'Nếu dòng chảy bị tắc hoặc dịch được hấp thu quá ít, não thất có thể giãn rộng. Tình trạng này gọi là não úng thuỷ. Nó có nhiều nguyên nhân, và bác sĩ xác định bằng thăm khám và chụp não.',
      ],
    },
    note: {
      en: 'The model draws the ventricles as a solid shape so that you can see them. In a real brain they are hollow spaces filled with fluid.',
      vi: 'Mô hình vẽ não thất như một khối đặc để bạn nhìn thấy được. Trong não thật, đó là những khoang rỗng chứa dịch.',
    },
    sources: [
      'khasawneh-csf-circulation',
      {
        title: 'A new look at cerebrospinal fluid circulation',
        publisher: 'Fluids and Barriers of the CNS (Brinker et al., 2014)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4016637/',
      },
      {
        title: 'Exploring mechanisms of ventricular enlargement in idiopathic normal pressure hydrocephalus: a role of cerebrospinal fluid dynamics and motile cilia',
        publisher: 'Fluids and Barriers of the CNS (Yamada et al., 2021)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8056523/',
      },
    ],
    furtherReading: ['uth-nervous-system-overview', 'khasawneh-csf-circulation'],
  },
];

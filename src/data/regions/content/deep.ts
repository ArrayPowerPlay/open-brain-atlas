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
      vi: 'Sâu ở giữa não, dưới đáy khe dài ngăn hai nửa não. Nhìn từ bên cạnh, thể chai giống một vòm cung rộng, phía trên có vỏ não hồi đai uốn theo.',
    },
    summary: {
      en: 'The corpus callosum is the largest bundle of nerve fibres linking the two halves of the brain, and lets them share information.',
      vi: 'Thể chai là bó sợi thần kinh lớn nhất nối hai nửa não, giúp hai bên chia sẻ thông tin với nhau.',
    },
    functions: {
      en: [
        'Carries signals between the left and right halves of the brain.',
        'Helps combine what each half sees and feels.',
      ],
      vi: [
        'Truyền tín hiệu qua lại giữa nửa não trái và nửa não phải.',
        'Giúp ghép lại những gì mỗi nửa não nhìn thấy và cảm nhận.',
      ],
    },
    basics: {
      en: [
        'Each half of the brain mostly receives touch and sight from the opposite side. Yet you experience one scene, not two. The corpus callosum helps by passing information across. That is how you can name an object you feel with your left hand, even though the language areas are usually on the left side of the brain.',
        'As a last resort for some severe epilepsies, surgeons may cut it to stop seizures from spreading. In tests, some of these patients could not name a picture shown only to the right half of the brain, yet they could pick out the matching object with the left hand.',
        'Does this leave a person with two minds? Researchers do not agree. Seeing becomes largely divided, but many actions still work as one, and results differ between patients and tasks.',
        'About 1 in 4,000 people are thought to be born with a corpus callosum that is missing or only partly formed. The effects vary widely: some people need a lot of support, while others live full and productive lives.',
      ],
      vi: [
        'Mỗi nửa não chủ yếu nhận xúc giác và hình ảnh từ phía đối diện. Vậy mà bạn chỉ thấy một khung cảnh chứ không phải hai, một phần là nhờ thể chai chuyển thông tin qua lại. Cũng nhờ vậy, bạn gọi được tên một vật đang sờ bằng tay trái, dù các vùng ngôn ngữ thường nằm ở não trái.',
        'Với một số ca động kinh nặng, khi không còn cách nào khác, bác sĩ có thể cắt thể chai để cơn động kinh không lan rộng. Trong thí nghiệm, vài người sau mổ không gọi được tên bức hình chỉ hiện cho nửa não phải, nhưng vẫn dùng tay trái chọn đúng đồ vật tương ứng.',
        'Vậy một người như thế có hai tâm trí không? Giới nghiên cứu chưa thống nhất. Việc nhìn bị chia tách khá rõ, nhưng nhiều hành động vẫn ăn khớp với nhau, và kết quả khác nhau tuỳ người, tuỳ bài thử.',
        'Ước tính cứ 4.000 người thì có khoảng 1 người sinh ra đã không có thể chai, hoặc thể chai chỉ hình thành một phần. Ảnh hưởng rất khác nhau: có người cần nhiều hỗ trợ, có người vẫn sống trọn vẹn và làm được nhiều việc.',
      ],
    },
    note: {
      en: 'The middle part follows brain-scan labels. How far the model reaches to each side is only approximate: in reality the fibres fan out into the white matter without a clear edge.',
      vi: 'Phần giữa dựa theo nhãn từ ảnh chụp não. Bề rộng sang hai bên trên mô hình chỉ là gần đúng, vì trong não thật các sợi toả vào chất trắng, không có ranh giới rõ.',
    },
    sources: ['qbi-corpus-callosum', 'de-haan-split-brain', HIGHER_CORTICAL_FUNCTIONS, 'brainfacts-brain-landmarks'],
    furtherReading: ['qbi-corpus-callosum', 'de-haan-split-brain'],
  },
  {
    id: 'thalamus',
    location: {
      en: 'Near the centre of the brain, just above the midbrain. There is one on each side of the midline, each about the size of a walnut.',
      vi: 'Gần chính giữa não, ngay trên não giữa. Mỗi bên não có một khối, cỡ quả óc chó.',
    },
    summary: {
      en: 'The thalamus passes signals on to the cortex and helps decide which of them get through.',
      vi: 'Đồi thị chuyển tín hiệu lên vỏ não và góp phần quyết định tín hiệu nào được đi tiếp.',
    },
    functions: {
      en: [
        'Relays sight, hearing, touch and taste signals to the cortex.',
        'Links the basal ganglia and cerebellum with the motor areas of the cortex, which handle movement.',
        'Helps keep you awake and alert.',
        'Contributes to memory and flexible thinking, in constant exchange with the cortex.',
      ],
      vi: [
        'Chuyển tín hiệu thị giác, thính giác, xúc giác và vị giác lên vỏ não.',
        'Nối hạch nền và tiểu não với các vùng vận động của vỏ não.',
        'Góp phần giữ cho ta thức và tỉnh táo.',
        'Góp phần vào trí nhớ và suy nghĩ linh hoạt, nhờ trao đổi chặt chẽ với vỏ não.',
      ],
    },
    basics: {
      en: [
        'When you look at this page, signals from your eyes stop in the thalamus before they reach the occipital lobe. Sound and touch make similar stops in other parts of it. Smell is the exception: its main route reaches the cortex without passing through the thalamus first.',
        'People used to describe it as little more than a relay station. Newer research gives it a more active role: many of its parts receive signals from the cortex, send signals back, and help you hold or update what is on your mind.',
        'The thalamus is a cluster of many small groups of nerve cells, called nuclei, each with different connections. So the effects of damage depend on the exact spot, and may involve sensation, movement, alertness or memory.',
      ],
      vi: [
        'Khi bạn nhìn trang này, tín hiệu từ mắt dừng ở đồi thị rồi mới tới thuỳ chẩm. Âm thanh và xúc giác cũng dừng như vậy ở các phần khác của đồi thị. Khứu giác là ngoại lệ: đường chính của mùi tới vỏ não mà không phải qua đồi thị trước.',
        'Trước đây đồi thị thường được mô tả gần như chỉ là trạm trung chuyển. Nghiên cứu mới hơn cho thấy vùng này chủ động hơn thế: nhiều phần của đồi thị nhận tín hiệu từ vỏ não, gửi tín hiệu trở lại, và giúp ta giữ hoặc cập nhật điều đang nghĩ.',
        'Đồi thị gồm nhiều cụm tế bào thần kinh nhỏ, gọi là nhân, mỗi nhân có những kết nối khác nhau. Vì vậy, tổn thương gây ra điều gì còn tuỳ vào đúng chỗ nào, có thể liên quan tới cảm giác, vận động, sự tỉnh táo hoặc trí nhớ.',
      ],
    },
    note: {
      en: 'The model shows each thalamus as one smooth shape and does not separate the many nuclei inside.',
      vi: 'Mô hình vẽ đồi thị ở mỗi bên thành một khối trơn, không tách riêng các nhân bên trong.',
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
      en: 'At the base of the brain, below the thalamus and just behind the point where the nerves from the two eyes cross. The pituitary gland hangs from it on a thin stalk.',
      vi: 'Ở đáy não, bên dưới đồi thị và ngay sau chỗ hai dây thần kinh thị giác bắt chéo. Tuyến yên treo bên dưới vùng này bằng một cuống mảnh.',
    },
    summary: {
      en: 'The hypothalamus helps keep your body in balance, including temperature, thirst, hunger and the daily rhythm.',
      vi: 'Vùng dưới đồi giúp giữ cơ thể cân bằng, từ thân nhiệt, cơn khát, cơn đói tới nhịp ngày đêm.',
    },
    functions: {
      en: [
        'Notices changes in body temperature and helps correct them.',
        'Guides hormone release through the pituitary gland.',
        'Contains a small group of cells that acts as your body’s main daily clock.',
        'Influences heart rate, blood pressure, appetite and how you respond to stress.',
      ],
      vi: [
        'Nhận biết thân nhiệt thay đổi và giúp điều chỉnh lại.',
        'Điều khiển việc tiết hormone thông qua tuyến yên.',
        'Có một nhóm tế bào nhỏ làm chiếc đồng hồ ngày đêm chính của cơ thể.',
        'Ảnh hưởng tới nhịp tim, huyết áp, cảm giác thèm ăn và phản ứng với stress.',
      ],
    },
    basics: {
      en: [
        'On a hot day, some cells here fire faster as your blood warms up. They help send more blood to the skin and make you sweat. During an infection, the body raises the temperature it is aiming for, and that is what we call a fever.',
        'It works in two main ways. One is through nerves that reach the brainstem and spinal cord. The other is through hormones: the pituitary gland releases some of them into the blood, while others tell the pituitary what to release.',
        'Jet lag reminds you that this clock exists. It takes its cue from the light reaching your eyes and needs time to shift, so you feel sleepy by day and awake at night.',
        'Problems in this area can upset hormones, water balance, temperature or sleep. Many other conditions cause similar symptoms, so a symptom alone does not point to the hypothalamus.',
      ],
      vi: [
        'Vào ngày nóng, khi máu ấm lên, một số tế bào ở đây phát xung nhanh hơn. Nhờ đó máu dồn ra da nhiều hơn và bạn đổ mồ hôi. Khi nhiễm trùng, chính mức nhiệt mà cơ thể nhắm tới bị đẩy lên cao, và đó là cơn sốt.',
        'Vùng này tác động tới cơ thể theo hai cách chính. Một là qua các dây thần kinh tới thân não và tuỷ sống. Hai là qua hormone: một số được tuyến yên thả vào máu, số khác báo cho tuyến yên biết cần tiết gì.',
        'Khi bạn bay lệch múi giờ, chiếc đồng hồ ở đây lộ rõ. Đồng hồ này dựa vào ánh sáng qua mắt và cần thời gian để chỉnh lại, nên bạn buồn ngủ ban ngày mà tỉnh như sáo ban đêm.',
        'Trục trặc ở vùng này có thể ảnh hưởng tới hormone, lượng nước trong cơ thể, thân nhiệt hoặc giấc ngủ. Nhiều vấn đề khác cũng gây triệu chứng tương tự, nên chỉ nhìn một triệu chứng thì không thể kết luận là do vùng dưới đồi.',
      ],
    },
    note: {
      en: 'The model does not show the pituitary gland or the separate cell groups (nuclei) of the hypothalamus.',
      vi: 'Mô hình không có tuyến yên, cũng không tách riêng các nhân (cụm tế bào) của vùng dưới đồi.',
    },
    sources: [HYPOTHALAMUS_STRUCTURE, AUTONOMIC_CONTROL, PITUITARY_CONTROL, 'brainfacts-stress'],
    furtherReading: ['brainfacts-stress', 'msu-hpa-axis', 'ninds-know-your-brain'],
  },
  {
    id: 'hippocampus',
    location: {
      en: 'Tucked into the inner side of the temporal lobe, one on each side of the brain. It is a curved, folded strip, named after the Greek word for seahorse.',
      vi: 'Nằm khuất ở phía trong thuỳ thái dương, mỗi bên não một cái. Đó là một dải cuộn cong, tên gọi lấy từ chữ Hy Lạp chỉ con cá ngựa.',
    },
    summary: {
      en: 'The hippocampus helps turn what happens to you into memories that can last.',
      vi: 'Hồi hải mã giúp biến những gì bạn trải qua thành ký ức nhớ được lâu.',
    },
    functions: {
      en: [
        'Helps form new memories of events and facts.',
        'Links the what, where and when of something you lived through.',
        'Helps you find your way around.',
      ],
      vi: [
        'Giúp tạo ký ức mới về chuyện đã xảy ra và điều đã học.',
        'Gắn “cái gì, ở đâu, khi nào” của một trải nghiệm lại với nhau.',
        'Giúp bạn định hướng và tìm đường.',
      ],
    },
    basics: {
      en: [
        'Think back to having coffee with a friend last week: the place, the talk, the smell. Different areas of the cortex handle each of these. The hippocampus helps tie them into one event, working through the cortex next to it.',
        'It is not a warehouse where all memories stay. Over time, many memories come to rely more on other areas of the cortex. Researchers think that sleep helps with this.',
        'After surgery in 1953, Henry Molaison could form hardly any new memories, yet he could still learn new movement skills. The surgery also removed tissue around the hippocampus. Damage to the hippocampus alone causes a milder, though still significant, memory problem.',
        'Does the adult human hippocampus keep making new neurons? Some studies say yes. A 2018 study found almost none after childhood. The question is still open.',
      ],
      vi: [
        'Bạn thử nhớ lại buổi cà phê với bạn bè tuần trước: quán, câu chuyện, mùi hương. Mỗi thứ do những vùng vỏ não khác nhau xử lý. Hồi hải mã giúp gắn chúng lại thành một sự kiện, thông qua phần vỏ não ngay bên cạnh.',
        'Đây không phải nhà kho chứa mọi ký ức. Theo thời gian, nhiều ký ức chuyển sang dựa vào các vùng khác của vỏ não nhiều hơn. Các nhà nghiên cứu cho rằng giấc ngủ giúp quá trình này.',
        'Sau ca mổ năm 1953, Henry Molaison gần như không tạo được ký ức mới, nhưng vẫn học được kỹ năng vận động mới. Ca mổ còn lấy đi cả mô quanh hồi hải mã. Nếu chỉ hồi hải mã bị tổn thương thì trí nhớ giảm nhẹ hơn, dù vẫn đáng kể.',
        'Ở người lớn, hồi hải mã có còn sinh neuron mới không? Có nghiên cứu nói có. Một nghiên cứu năm 2018 lại hầu như không thấy neuron mới sau tuổi thơ. Câu hỏi này vẫn còn bỏ ngỏ.',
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
      en: 'The amygdala helps your brain notice what matters emotionally and learn from it.',
      vi: 'Hạch hạnh nhân giúp não nhận ra điều gì đáng để tâm về mặt cảm xúc, rồi học từ đó.',
    },
    functions: {
      en: [
        'Helps you learn which sights or sounds signal danger or reward.',
        'Helps make emotional events easier to remember.',
        'Helps trigger body reactions such as a faster heartbeat.',
        'Contributes to reading emotions in faces.',
      ],
      vi: [
        'Giúp bạn học được hình ảnh, âm thanh nào báo hiệu nguy hiểm hoặc phần thưởng.',
        'Giúp những chuyện giàu cảm xúc được ghi nhớ rõ hơn.',
        'Góp phần gây ra phản ứng của cơ thể, như tim đập nhanh.',
        'Góp phần giúp bạn đọc cảm xúc trên khuôn mặt.',
      ],
    },
    basics: {
      en: [
        'If a dog once bit you, a bark may still make you tense. The amygdala receives information from all the senses and helps link that sound with the bad experience. It then acts on the hypothalamus and brainstem, which change your heartbeat and breathing.',
        'It does not work alone. Its connections with the prefrontal cortex and the hippocampus help tie the emotion to the situation, your goals and your memories.',
        'Calling it “the fear centre” is too simple. It also responds to rewards and to other things that matter, and some researchers see it as a detector of what is important.',
        'People with damage to both amygdalae may find it hard to recognise fear in a face, although they can still tell who the person is. In one study, damage on only one side did not have this effect.',
      ],
      vi: [
        'Nếu từng bị chó cắn, có thể bạn vẫn căng người khi nghe tiếng sủa. Hạch hạnh nhân nhận thông tin từ mọi giác quan và giúp gắn âm thanh đó với trải nghiệm xấu. Sau đó vùng này tác động tới vùng dưới đồi và thân não, làm nhịp tim và hơi thở thay đổi.',
        'Hạch hạnh nhân không làm việc một mình. Nhờ kết nối với vỏ não trước trán và hồi hải mã, cảm xúc được gắn với hoàn cảnh, mục tiêu và ký ức của bạn.',
        'Gọi đây là “trung tâm sợ hãi” thì đơn giản quá. Hạch hạnh nhân còn phản ứng với phần thưởng và những thứ quan trọng khác, và một số nhà nghiên cứu xem đây là nơi phát hiện điều đáng chú ý.',
        'Người bị tổn thương hạch hạnh nhân ở cả hai bên có thể khó nhận ra nỗi sợ trên khuôn mặt người khác, dù vẫn biết đó là ai. Trong một nghiên cứu, người chỉ bị tổn thương một bên thì không như vậy.',
      ],
    },
    note: {
      en: 'The amygdala is really a cluster of smaller nuclei. The model shows them as a single shape.',
      vi: 'Hạch hạnh nhân thật ra là một cụm gồm nhiều nhân nhỏ. Mô hình gộp chúng lại thành một khối.',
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
      vi: 'Một nhóm cấu trúc nằm sâu trong mỗi nửa não, ở phía ngoài đồi thị. Một trong số đó là nhân đuôi, uốn cong như chữ C.',
    },
    summary: {
      en: 'The basal ganglia help choose which actions and habits go ahead and which ones are held back.',
      vi: 'Hạch nền giúp chọn xem hành động hay thói quen nào được thực hiện, cái nào bị giữ lại.',
    },
    functions: {
      en: [
        'Help you start the movements you want and hold back competing ones.',
        'Support learning from rewards and building habits.',
        'Take part in thinking and emotion through loops with the front of the brain.',
      ],
      vi: [
        'Giúp bắt đầu cử động bạn muốn và kìm lại những cử động khác đang cạnh tranh.',
        'Giúp bạn học từ phần thưởng và hình thành thói quen.',
        'Tham gia vào suy nghĩ và cảm xúc, qua những vòng kết nối với phần trước của não.',
      ],
    },
    basics: {
      en: [
        'The basal ganglia work a bit like a gate. The cortex suggests many possible actions. Loops through the basal ganglia and thalamus help let one through while quietening the others.',
        'Think of tying your shoelaces. At first you have to pay attention to every step, but after a lot of practice your hands almost do it by themselves. The basal ganglia contribute to this kind of learning, together with the cortex and cerebellum.',
        'Dopamine from the midbrain adjusts these loops. In Parkinson’s disease, many of the cells that make this dopamine are lost, and movements become slow, stiff and hard to start. In Huntington’s disease, other cells in this circuit are lost, which leads to movements the person does not intend.',
        'People long thought they dealt only with movement. Research now also links them to choices, motivation and learning, though how they do all this is not fully understood.',
      ],
      vi: [
        'Hạch nền hơi giống một cánh cổng. Vỏ não gợi ra nhiều hành động có thể làm. Các vòng kết nối qua hạch nền và đồi thị giúp cho một hành động đi qua và làm dịu những hành động còn lại.',
        'Hãy nghĩ tới việc buộc dây giày. Lúc đầu bước nào bạn cũng phải để ý, nhưng tập nhiều thì tay gần như tự làm. Hạch nền góp phần vào kiểu học này, cùng với vỏ não và tiểu não.',
        'Dopamine từ não giữa điều chỉnh các vòng kết nối này. Trong bệnh Parkinson, nhiều tế bào tạo ra dopamine đó bị mất, nên cử động trở nên chậm, cứng và khó bắt đầu. Trong bệnh Huntington, những tế bào khác của mạch này bị mất, dẫn tới các cử động ngoài ý muốn.',
        'Trước đây người ta coi hạch nền chỉ lo việc vận động. Nay nghiên cứu còn cho thấy hạch nền liên quan tới lựa chọn, động lực và học tập, dù cách làm được tất cả những việc đó vẫn chưa được hiểu hết.',
      ],
    },
    note: {
      en: 'The model shows the caudate nucleus, putamen, globus pallidus and nucleus accumbens. Two other members usually counted in the group, the subthalamic nucleus and the substantia nigra, are not shown.',
      vi: 'Mô hình có nhân đuôi, nhân bèo sẫm, cầu nhạt và nhân accumbens. Hai thành phần khác thường được tính vào nhóm này là nhân dưới đồi và chất đen thì chưa có.',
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
      vi: 'Não thất không phải mô não mà là những khoang chứa chất lỏng trong suốt gọi là dịch não tuỷ.',
    },
    functions: {
      en: [
        'Hold part of the cerebrospinal fluid, along with the tissue that makes much of it.',
        'Let the fluid flow on to the space around the brain and spinal cord.',
        'Help keep the chemical surroundings of the brain stable, by means of this fluid.',
      ],
      vi: [
        'Chứa một phần dịch não tuỷ, cùng loại mô tạo ra phần lớn dịch này.',
        'Để dịch chảy ra khoang bao quanh não và tuỷ sống.',
        'Nhờ dịch này, góp phần giữ môi trường hoá học quanh não ổn định.',
      ],
    },
    basics: {
      en: [
        'An adult has roughly 90 to 150\u00a0ml of cerebrospinal fluid, less than a small glass. Only about a sixth of it is inside the ventricles. The body makes around half a litre a day, so the fluid is replaced several times.',
        'In the classic picture, tissue called the choroid plexus makes most of the fluid. It flows from the two side ventricles through the third and fourth, then out around the brain, and finally back into the blood.',
        'That picture is being revised. The fluid also pulses back and forth with the heartbeat and breathing, and researchers still debate where it is all made and absorbed.',
        'If the flow is blocked or too little fluid is absorbed, the ventricles can grow larger. This is called hydrocephalus. It has several causes, and doctors identify it with examinations and brain scans.',
      ],
      vi: [
        'Người lớn có khoảng 90 tới 150\u00a0ml dịch não tuỷ, chưa đầy một ly nhỏ. Chỉ khoảng một phần sáu nằm trong não thất. Mỗi ngày cơ thể tạo ra chừng nửa lít, nên dịch được thay mới vài lần.',
        'Theo cách hiểu lâu nay, một loại mô gọi là đám rối mạch mạc tạo ra phần lớn dịch. Dịch chảy từ hai não thất bên qua não thất ba và bốn, ra quanh não, rồi trở lại máu.',
        'Cách hiểu đó đang được xem lại. Dịch còn đẩy tới đẩy lui theo nhịp tim và hơi thở, và giới nghiên cứu vẫn tranh luận xem dịch được tạo ra và hấp thu ở những đâu.',
        'Nếu dòng chảy bị tắc hoặc dịch được hấp thu quá ít, não thất có thể giãn rộng. Tình trạng này gọi là não úng thuỷ. Có nhiều nguyên nhân khác nhau, và bác sĩ xác định bằng thăm khám và chụp não.',
      ],
    },
    note: {
      en: 'The model draws the ventricles as a solid shape so that you can see them. In a real brain they are hollow spaces filled with fluid.',
      vi: 'Mô hình vẽ não thất thành khối đặc để bạn nhìn thấy được. Trong não thật, đó là những khoang rỗng chứa dịch.',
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

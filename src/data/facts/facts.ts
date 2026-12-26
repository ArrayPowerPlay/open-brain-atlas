/**
 * Facts and myths about the brain, alternating so that the page stays varied. Every source was
 * opened and read; numbers say how certain they are.
 */
import type { SourceLink } from '../sources.ts';
import type { Fact } from './schema.ts';

/** Cited by two entries: neuron counts for the whole brain and for its parts. */
const HUMAN_BRAIN_IN_NUMBERS: SourceLink = {
  title: 'The Human Brain in Numbers: A Linearly Scaled-up Primate Brain',
  publisher: 'Frontiers in Human Neuroscience (Herculano-Houzel, 2009)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2776484/',
};

/** Cited by two entries: a history of counting brain cells. */
const TRUE_NUMBERS_REVIEW: SourceLink = {
  title: 'The Search for True Numbers of Neurons and Glial Cells in the Human Brain: A Review of 150 Years of Cell Counting',
  publisher: 'Journal of Comparative Neurology (von Bartheld et al., 2016)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5063692/',
};

/** Cited by two entries: how much energy the brain uses. */
const BRAIN_ENERGY_BUDGET: SourceLink = {
  title: 'Appraising the brain’s energy budget',
  publisher: 'PNAS (Raichle & Gusnard, 2002)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC124895/',
};

export const facts: readonly Fact[] = [
  {
    id: 'ten-percent',
    kind: 'myth',
    claim: { en: 'We use only 10% of our brain.', vi: 'Con người chỉ dùng 10% bộ não.' },
    reality: { en: 'You use all of it, every day.', vi: 'Ngày nào bạn cũng dùng toàn bộ não.' },
    explanation: {
      en: 'Your brain stays busy even while you rest or sleep, and the energy it uses barely changes with what you are doing. Not every neuron fires at the same moment, and some fire only rarely, but there is no idle 90% waiting to be unlocked. If one part is damaged, others can sometimes adapt, especially in young children.',
      vi: 'Não vẫn bận rộn cả khi bạn nghỉ hay ngủ, và dù bạn đang làm gì, năng lượng não dùng gần như không đổi. Không phải neuron nào cũng phát xung cùng lúc, có neuron còn rất hiếm khi phát xung, nhưng chẳng có 90% nào nằm chờ được “mở khoá”. Khi một phần bị tổn thương, phần khác đôi khi thích nghi để bù lại, nhất là ở trẻ nhỏ.',
    },
    sources: [
      {
        title: 'Do we only use 10\u00a0percent of our brain?',
        publisher: 'MIT McGovern Institute',
        url: 'https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/',
      },
      BRAIN_ENERGY_BUDGET,
    ],
  },
  {
    id: 'eighty-six-billion-neurons',
    kind: 'fact',
    statement: {
      en: 'Your brain has roughly 86 billion neurons.',
      vi: 'Não của bạn có khoảng 86 tỉ neuron.',
    },
    explanation: {
      en: 'For years, textbooks rounded this to 100 billion, usually without giving a source. In 2009, researchers used a new counting method and found an average of about 86 billion in adult men. This is an estimate, not an exact count: studies using the method range from about 67 to 86 billion.',
      vi: 'Nhiều năm liền, sách giáo khoa làm tròn thành 100 tỉ mà thường không ghi nguồn. Năm 2009, các nhà nghiên cứu dùng một cách đếm mới và ra trung bình khoảng 86 tỉ ở nam giới trưởng thành. Đây là ước tính chứ không phải con số chính xác: các nghiên cứu dùng cách này cho kết quả từ khoảng 67 tới 86 tỉ.',
    },
    sources: [HUMAN_BRAIN_IN_NUMBERS, TRUE_NUMBERS_REVIEW],
  },
  {
    id: 'left-right-brained',
    kind: 'myth',
    claim: {
      en: 'Logical people are left-brained and creative people are right-brained.',
      vi: 'Người logic thì thiên não trái, người sáng tạo thì thiên não phải.',
    },
    reality: {
      en: 'Some functions lean to one side, but nobody has a half that is in charge.',
      vi: 'Có chức năng nghiêng về một bên, nhưng không ai có một nửa não “làm chủ”.',
    },
    explanation: {
      en: 'In most right-handed people, language relies more on the left side, while some kinds of visual and spatial attention rely more on the right. But a study of brain scans from 1,011 people aged 7 to 29 found no sign that some people have a stronger left or right network overall. It is particular connections that lean to one side, not a whole person.',
      vi: 'Ở phần lớn người thuận tay phải, ngôn ngữ dựa nhiều hơn vào bên trái, còn một số kiểu chú ý tới hình ảnh và không gian dựa nhiều hơn vào bên phải. Nhưng một nghiên cứu ảnh chụp não của 1.011 người từ 7 tới 29 tuổi không thấy dấu hiệu nào cho biết có người mạnh hẳn về mạng lưới bên trái hay bên phải. Chỉ từng kết nối nghiêng về một bên, chứ không phải cả con người.',
    },
    sources: [
      {
        title: 'An Evaluation of the Left-Brain vs. Right-Brain Hypothesis with Resting State Functional Connectivity Magnetic Resonance Imaging',
        publisher: 'PLoS ONE (Nielsen et al., 2013)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3743825/',
      },
    ],
  },
  {
    id: 'cerebellum-most-neurons',
    kind: 'fact',
    statement: {
      en: 'The cerebellum is about a tenth of the brain’s weight, yet holds more than half of its neurons.',
      vi: 'Tiểu não chỉ nặng khoảng một phần mười bộ não nhưng chứa hơn một nửa số neuron.',
    },
    explanation: {
      en: 'One widely cited count found about 69 billion neurons in the cerebellum and about 16 billion in the much larger cerebral cortex. So size alone tells you little about how many neurons a region has. The cerebellum is best known for coordinating movement, but it also helps us learn skills and takes part in some aspects of thinking and emotion.',
      vi: 'Theo một kết quả đếm hay được trích dẫn, tiểu não có khoảng 69 tỉ neuron, còn vỏ đại não lớn hơn hẳn lại chỉ có khoảng 16 tỉ. Vậy nên chỉ nhìn kích thước thì khó biết một vùng có bao nhiêu neuron. Người ta biết tới tiểu não nhiều nhất nhờ việc phối hợp cử động, nhưng vùng này còn góp phần học kỹ năng và tham gia một số khía cạnh của suy nghĩ, cảm xúc.',
    },
    sources: [HUMAN_BRAIN_IN_NUMBERS, 'brainfacts-brain-landmarks', 'msu-external-brain-anatomy'],
  },
  {
    id: 'one-region-one-job',
    kind: 'myth',
    claim: { en: 'Each brain region does exactly one job.', vi: 'Mỗi vùng não chỉ làm đúng một việc.' },
    reality: {
      en: 'Most tasks need several regions, and most regions help with several tasks.',
      vi: 'Phần lớn việc ta làm cần nhiều vùng, và phần lớn các vùng góp sức vào nhiều việc.',
    },
    explanation: {
      en: 'Attention, for example, depends on several networks spread across the brain. Some areas really are specialised: a few small ones respond very strongly to one kind of thing, such as faces. How far this goes is still debated, so treat labels like “the memory area” as shorthand, not the whole story.',
      vi: 'Chẳng hạn, sự chú ý dựa vào nhiều mạng lưới nằm rải khắp não. Đúng là cũng có những vùng chuyên biệt: vài vùng nhỏ phản ứng rất mạnh với một loại đối tượng, như khuôn mặt. Chuyên biệt tới mức nào thì vẫn còn tranh luận, nên hãy xem những tên gọi như “vùng trí nhớ” là cách nói tắt, chưa phải toàn bộ câu chuyện.',
    },
    sources: ['petersen-posner-attention', 'kanwisher-functional-specificity', 'brainfacts-brain-landmarks'],
  },
  {
    id: 'twenty-percent-energy',
    kind: 'fact',
    statement: {
      en: 'The brain is about 2% of your body weight but uses about 20% of your energy.',
      vi: 'Não nặng khoảng 2% cơ thể nhưng dùng tới khoảng 20% năng lượng.',
    },
    explanation: {
      en: 'These are well-established averages for adults, worked out from how much oxygen the brain uses. Most of the energy goes into background activity that never stops. Even hard concentration changes the total surprisingly little.',
      vi: 'Đây là những con số trung bình khá chắc chắn ở người trưởng thành, tính từ lượng oxy mà não tiêu thụ. Phần lớn năng lượng dành cho hoạt động nền không bao giờ ngừng. Dù bạn tập trung cao độ, tổng năng lượng cũng chỉ thay đổi rất ít.',
    },
    sources: [BRAIN_ENERGY_BUDGET],
  },
  {
    id: 'brain-training-smarter',
    kind: 'myth',
    claim: {
      en: 'Brain-training apps make you smarter in general.',
      vi: 'Chơi app luyện não giúp ta thông minh hơn nói chung.',
    },
    reality: {
      en: 'They mostly make you better at the games themselves.',
      vi: 'Chủ yếu, bạn chỉ chơi giỏi hơn chính các trò đó.',
    },
    explanation: {
      en: 'A large 2016 review checked the studies that brain-training companies cite. It found good evidence that people improve on the tasks they train, less on similar tasks, and little on everyday thinking. Many of the studies were poorly designed, so the question is not fully settled. If you want to learn, testing yourself and spreading out your study sessions have stronger support.',
      vi: 'Một bài tổng quan lớn năm 2016 đã xem lại các nghiên cứu mà những công ty luyện não hay viện dẫn. Người chơi tiến bộ rõ ở chính bài đã luyện, ít hơn ở bài tương tự, còn trong suy nghĩ hằng ngày thì rất ít. Nhiều nghiên cứu thiết kế chưa tốt, nên câu hỏi này chưa khép lại hẳn. Muốn học tốt, tự kiểm tra và chia buổi học cách quãng có cơ sở vững hơn.',
    },
    sources: ['simons-brain-training'],
  },
  {
    id: 'brain-feels-no-pain',
    kind: 'fact',
    statement: {
      en: 'Brain tissue has no pain sensors of its own.',
      vi: 'Bản thân mô não không có cảm biến đau.',
    },
    explanation: {
      en: 'That is why some brain operations can be done while the patient is awake and talking, which helps surgeons avoid harming healthy tissue. Your brain still creates the feeling of pain, using signals sent by the rest of the body. The membranes around the brain do have pain sensors.',
      vi: 'Nhờ vậy, có những ca mổ não mà người bệnh vẫn thức và trò chuyện, giúp bác sĩ tránh làm hại phần mô lành. Dù thế, chính não tạo ra cảm giác đau từ tín hiệu mà phần còn lại của cơ thể gửi về. Các lớp màng bọc quanh não thì có cảm biến đau.',
    },
    sources: [
      {
        title: 'Why Doesn’t the Brain Have Nociceptors?',
        publisher: 'BrainFacts/SfN',
        url: 'https://www.brainfacts.org/thinking-sensing-and-behaving/pain/2021/why-doesnt-the-brain-have-nociceptors-020321',
      },
    ],
  },
  {
    id: 'glia-just-glue',
    kind: 'myth',
    claim: {
      en: 'Glia are just the glue that holds neurons together.',
      vi: 'Tế bào thần kinh đệm (glia) chỉ là “keo dán” giữ các neuron lại.',
    },
    reality: {
      en: 'Glia help build, feed, protect and fine-tune the brain.',
      vi: 'Tế bào thần kinh đệm góp phần xây dựng, nuôi dưỡng, bảo vệ và tinh chỉnh bộ não.',
    },
    explanation: {
      en: 'The name comes from the Greek word for glue, and the idea stuck for over a century. We now know that some glia wrap axons in myelin so that signals travel faster, some fight infection, and some help form and adjust synapses. Researchers are still discovering new roles.',
      vi: 'Tên “glia” bắt nguồn từ chữ “keo” trong tiếng Hy Lạp, và người ta tin như vậy suốt hơn một thế kỷ. Giờ ta biết có loại tế bào thần kinh đệm bọc myelin quanh sợi trục để tín hiệu chạy nhanh hơn, có loại chống nhiễm trùng, có loại giúp hình thành và điều chỉnh synapse. Các nhà khoa học vẫn đang tìm ra thêm vai trò mới.',
    },
    sources: ['allen-lyons-glia', 'brainfacts-neurons-glia'],
  },
  {
    id: 'metre-long-axons',
    kind: 'fact',
    statement: {
      en: 'A single nerve cell can be more than a metre long.',
      vi: 'Một tế bào thần kinh có thể dài hơn một mét.',
    },
    explanation: {
      en: 'Most of that length is the axon, the thin fibre that carries signals away from the cell body. An axon serving your big toe has to reach all the way between the foot and the spinal cord. Others are tiny and only connect to cells a fraction of a centimetre away.',
      vi: 'Dài như vậy là nhờ sợi trục, sợi mảnh đưa tín hiệu ra khỏi thân tế bào. Sợi trục phụ trách ngón chân cái phải kéo dài suốt quãng đường giữa bàn chân và tuỷ sống. Những sợi khác thì rất ngắn, chỉ nối tới tế bào cách đó chưa đầy một xentimét.',
    },
    sources: ['brainfacts-neurons-glia', 'msu-the-neuron'],
  },
  {
    id: 'glia-ten-to-one',
    kind: 'myth',
    claim: {
      en: 'The brain has ten times more glia than neurons.',
      vi: 'Trong não, tế bào thần kinh đệm nhiều gấp 10 lần neuron.',
    },
    reality: {
      en: 'Across the whole brain, the ratio is close to one to one.',
      vi: 'Tính trên toàn bộ não, tỉ lệ này gần một đối một.',
    },
    explanation: {
      en: 'Textbooks repeated the ten-to-one figure for about half a century. A review of 150 years of cell counting found that the original data never supported it, and newer methods agree. The mix does vary a lot from place to place: some deep areas have many glia per neuron, while the cerebellum has far more neurons than glia.',
      vi: 'Con số 10 trên 1 được sách giáo khoa lặp lại suốt khoảng nửa thế kỷ. Một bài tổng quan về 150 năm đếm tế bào cho thấy dữ liệu gốc chưa bao giờ ủng hộ con số này, và các phương pháp mới cũng cho kết quả như vậy. Dù thế, tỉ lệ này thay đổi nhiều tuỳ nơi: có vùng sâu nhiều tế bào thần kinh đệm hơn hẳn neuron, còn ở tiểu não thì neuron đông hơn rất nhiều.',
    },
    sources: [TRUE_NUMBERS_REVIEW, HUMAN_BRAIN_IN_NUMBERS],
  },
  {
    id: 'sleep-helps-memory',
    kind: 'fact',
    statement: {
      en: 'Your brain keeps working on new memories while you sleep.',
      vi: 'Khi bạn ngủ, não vẫn tiếp tục xử lý những ký ức mới.',
    },
    explanation: {
      en: 'More than a century of research supports the idea that sleep helps memory. How it helps is less settled. One leading idea is that recent experiences are replayed during deep sleep and gradually worked into long-term knowledge. Another is that sleep scales back connections that grew stronger during the day.',
      vi: 'Hơn một thế kỷ nghiên cứu cho thấy giấc ngủ có lợi cho trí nhớ. Còn có lợi bằng cách nào thì chưa ngã ngũ. Một giả thuyết hàng đầu là các trải nghiệm gần đây được phát lại trong giấc ngủ sâu và dần hoà vào kiến thức lâu dài. Giả thuyết khác là giấc ngủ làm yếu bớt những kết nối đã mạnh lên trong ngày.',
    },
    sources: ['rasch-born-sleep-memory', 'tononi-cirelli-shy'],
  },
  {
    id: 'dopamine-pleasure',
    kind: 'myth',
    claim: { en: 'Dopamine is the pleasure chemical.', vi: 'Dopamine là chất tạo khoái cảm.' },
    reality: {
      en: 'Many dopamine neurons signal how much better or worse things went than expected.',
      vi: 'Nhiều neuron dopamine báo cho não biết mọi việc tốt hơn hay tệ hơn mong đợi bao nhiêu.',
    },
    explanation: {
      en: 'In recordings from monkeys, dopamine neurons fired for a surprise drop of juice but stopped reacting once the juice was fully expected. When expected juice did not come, they went quieter than usual. This looks like a teaching signal that helps the brain learn about rewards. Dopamine also matters for movement, which is why losing it causes symptoms in Parkinson’s disease.',
      vi: 'Khi đo ở khỉ, các nhà nghiên cứu thấy neuron dopamine phát xung lúc có giọt nước quả bất ngờ, nhưng thôi phản ứng khi con khỉ đã đoán trước được. Nếu nước quả đáng lẽ có mà không tới, chúng lặng hơn bình thường. Tín hiệu này giống như lời nhắc giúp não học về phần thưởng. Dopamine còn quan trọng với vận động, nên thiếu dopamine gây ra triệu chứng ở bệnh Parkinson.',
    },
    sources: [
      'schultz-dayan-montague',
      {
        title: 'Dopamine reward prediction error coding',
        publisher: 'Dialogues in Clinical Neuroscience (Schultz, 2016)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767/',
      },
      'brainfacts-classical-neurotransmitters',
    ],
  },
  {
    id: 'taxi-drivers-hippocampus',
    kind: 'fact',
    statement: {
      en: 'London taxi drivers have a larger back part of the hippocampus.',
      vi: 'Tài xế taxi London có phần sau của hồi hải mã lớn hơn.',
    },
    explanation: {
      en: 'To get a licence, they memorise how to find their way to thousands of places. A study from 2000 compared scans of 16 drivers with those of people who did not drive taxis, and the difference was larger in drivers with more years on the job. The front part was smaller, so the total size was similar. The study is small and only shows a link, but it fits the idea that adult brains can change with experience.',
      vi: 'Để có bằng lái, họ phải thuộc đường tới hàng nghìn địa điểm. Một nghiên cứu năm 2000 so ảnh chụp não của 16 tài xế với người không lái taxi, và thấy người càng nhiều năm trong nghề thì khác biệt càng rõ. Phần trước lại nhỏ hơn, nên tổng kích thước gần như nhau. Nghiên cứu này nhỏ và chỉ cho thấy mối liên hệ, nhưng khớp với ý rằng não người lớn vẫn thay đổi theo trải nghiệm.',
    },
    sources: [
      {
        title: 'Navigation-related structural change in the hippocampi of taxi drivers',
        publisher: 'PNAS (Maguire et al., 2000)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC18253/',
      },
    ],
  },
  {
    id: 'fmri-photo-of-thoughts',
    kind: 'myth',
    claim: {
      en: 'An fMRI image is a photo of someone’s thoughts.',
      vi: 'Ảnh fMRI chụp được suy nghĩ của một người.',
    },
    reality: {
      en: 'fMRI tracks changes in blood oxygen, an indirect sign of brain activity.',
      vi: 'fMRI theo dõi lượng oxy trong máu thay đổi, một dấu hiệu gián tiếp cho biết não đang hoạt động.',
    },
    explanation: {
      en: 'Active areas draw in more oxygen-rich blood, and the scanner picks that up over a few seconds, much more slowly than neurons fire. A bright patch does not tell you what the person was thinking, and it cannot easily show whether neurons were being excited or held back. Used with care, fMRI is still very valuable for finding where activity changes.',
      vi: 'Vùng hoạt động mạnh nhận thêm máu giàu oxy, và máy bắt được điều đó trong khoảng vài giây, chậm hơn nhiều so với tốc độ neuron phát xung. Một mảng sáng không cho biết người đó đang nghĩ gì, cũng khó cho biết neuron đang được kích thích hay bị kìm lại. Nếu dùng cẩn thận, fMRI vẫn rất có giá trị để tìm xem hoạt động thay đổi ở đâu.',
    },
    sources: ['logothetis-fmri', 'brainfacts-noninvasive-tools'],
  },
  {
    id: 'crossed-wiring',
    kind: 'fact',
    statement: {
      en: 'The left half of your brain mostly controls the right side of your body, and vice versa.',
      vi: 'Nửa não trái chủ yếu điều khiển nửa người bên phải, và ngược lại.',
    },
    explanation: {
      en: 'Most signals between the cerebral cortex and the body cross over on the way. That is why a stroke in the right half of the brain can weaken or paralyse the left arm and leg. Nobody yet knows why the wiring crosses at all.',
      vi: 'Phần lớn tín hiệu giữa vỏ đại não và cơ thể bắt chéo trên đường đi. Vì vậy, đột quỵ ở nửa não phải có thể làm yếu hoặc liệt tay chân bên trái. Còn vì sao đường dây lại bắt chéo thì đến nay vẫn chưa ai rõ.',
    },
    sources: [
      'ninds-know-your-brain',
      {
        title: 'Spinal Reflexes and Descending Motor Pathways',
        publisher: 'Neuroscience Online, UTHealth Houston',
        url: 'https://nba.uth.tmc.edu/neuroscience/m/s3/chapter02.html',
      },
    ],
  },
];

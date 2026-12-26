/**
 * The list of difficult words, shared by the dictionary and by every page that marks them. To add one, write its forms as they
 * stand in the texts and its lessons in lessonLinks.ts, then run tests/unit/content/glossary.test.ts and marked-pages.test.ts:
 * they list where the word is now marked.
 */
import {
  BF_DOPAMINE, BF_DOPAMINE_MOVEMENT, BF_NEUROTRANSMITTERS, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, MEASURING_POTENTIALS, NHLBI_SLEEP_STAGES,
  UTH_PLASTICITY, UTH_PROPAGATION,
} from '../lessons/sources.ts';
import {
  HIGHER_CORTICAL_FUNCTIONS, HIPPOCAMPUS_CHAPTER, HYPOTHALAMUS_STRUCTURE, LOBES_OF_THE_BRAIN, MAPPING_THE_BRAIN, SOMATOSENSORY_PROCESSES, VISUAL_PATHWAYS,
} from '../regions/content/sources.ts';
import type { SourceLink } from '../sources.ts';
import type { GlossaryTerm } from './schema.ts';

/** Builds a link to a page of MedlinePlus, which explains health words to the public. */
const medlinePlus = (title: string, path: string): SourceLink => ({ title, publisher: 'MedlinePlus (NIH)', url: `https://medlineplus.gov/${path}` });

export const TERMS: readonly GlossaryTerm[] = [
  // Places in the brain. Their meanings sum up the pages of the regions in src/data/regions/content.
  {
    id: 'cortex',
    group: 'surface',
    name: { en: 'Cortex', vi: 'Vỏ não' },
    forms: { en: ['cortex'], vi: ['vỏ não'] },
    meaning: {
      en: 'The folded outer layer of the brain. Its many areas take part in sensing, moving, remembering and thinking.',
      vi: 'Lớp ngoài cùng đầy nếp gấp của não. Các vùng trên vỏ não tham gia vào cảm nhận, cử động, ghi nhớ và suy nghĩ.',
    },
    explainedIn: ['brain-map'],
    sources: ['brainfacts-brain-landmarks', MAPPING_THE_BRAIN],
  },
  {
    id: 'prefrontal-cortex',
    group: 'surface',
    name: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    forms: { en: ['prefrontal cortex'], vi: ['vỏ não trước trán'] },
    meaning: {
      en: 'The very front of the brain, right behind your forehead. It helps you keep a goal in mind and act on it.',
      vi: 'Phần trước nhất của não, ngay sau trán. Vùng này giúp bạn nhớ mình đang nhắm tới điều gì và làm theo mục tiêu đó.',
    },
    region: 'prefrontal-cortex',
    sources: [HIGHER_CORTICAL_FUNCTIONS],
  },
  {
    id: 'motor-cortex',
    group: 'surface',
    name: { en: 'Motor cortex', vi: 'Vỏ não vận động' },
    forms: { en: ['motor cortex'], vi: ['vỏ não vận động'] },
    meaning: {
      en: 'A strip across the top of the brain, roughly where a headband sits. It sends out many of the signals for movements you make on purpose.',
      vi: 'Một dải vắt ngang đỉnh não, gần giống chỗ đeo băng đô. Vùng này gửi đi nhiều tín hiệu để bạn cử động theo ý mình.',
    },
    region: 'motor-cortex',
    sources: ['uth-motor-cortex'],
  },
  {
    id: 'somatosensory-cortex',
    group: 'surface',
    name: { en: 'Somatosensory cortex', vi: 'Vỏ não cảm giác thân thể' },
    forms: { en: ['somatosensory cortex'], vi: ['vỏ não cảm giác thân thể'] },
    meaning: {
      en: 'A strip just behind the motor cortex. It helps you tell what is touching you, where, and how your body is positioned.',
      vi: 'Một dải nằm ngay sau vỏ não vận động. Vùng này giúp bạn biết vật gì đang chạm vào mình, chạm ở đâu, và cơ thể đang ở tư thế nào.',
    },
    region: 'somatosensory-cortex',
    sources: [SOMATOSENSORY_PROCESSES],
  },
  {
    id: 'auditory-cortex',
    group: 'surface',
    name: { en: 'Auditory cortex', vi: 'Vỏ não thính giác' },
    forms: { en: ['auditory cortex'], vi: ['vỏ não thính giác'] },
    meaning: {
      en: 'The area at the top of the temporal lobe, near your ear, where the cortex receives signals about sound.',
      vi: 'Vùng ở mặt trên thuỳ thái dương, gần tai, nơi vỏ não nhận tín hiệu về âm thanh.',
    },
    explainedIn: ['hearing-speech'],
    region: 'temporal-lobe',
    sources: [LOBES_OF_THE_BRAIN],
  },
  {
    id: 'primary-visual-cortex',
    group: 'surface',
    name: { en: 'Primary visual cortex', vi: 'Vỏ não thị giác sơ cấp' },
    forms: { en: ['primary visual cortex'], vi: ['vỏ não thị giác sơ cấp'] },
    meaning: {
      en: 'The first area of the cortex to receive signals from the eyes, at the very back of the head. Other areas then build on its work.',
      vi: 'Vùng vỏ não đầu tiên nhận tín hiệu từ mắt, nằm ở tận phía sau đầu. Các vùng khác xử lý tiếp từ đó.',
    },
    region: 'occipital-lobe',
    sources: [VISUAL_PATHWAYS],
  },
  {
    id: 'insula',
    group: 'surface',
    name: { en: 'Insula', vi: 'Thuỳ đảo' },
    forms: { en: ['insula'], vi: ['thuỳ đảo'] },
    meaning: {
      en: 'A part of the cortex hidden deep in the groove on the side of the brain. It helps link what goes on inside your body with your feelings.',
      vi: 'Phần vỏ não nằm khuất trong rãnh sâu ở mặt bên của não. Vùng này giúp gắn tín hiệu từ bên trong cơ thể với cảm xúc.',
    },
    region: 'insula',
    sources: ['brainfacts-anatomy-of-emotions', 'uth-nervous-system-overview'],
  },
  {
    id: 'cingulate-cortex',
    group: 'surface',
    name: { en: 'Cingulate cortex', vi: 'Vỏ não hồi đai' },
    forms: { en: ['cingulate cortex'], vi: ['vỏ não hồi đai'] },
    alsoCalled: { vi: ['vỏ não đai'] },
    meaning: {
      en: 'A strip on the inner side of each half of the brain, curved like a belt. It takes part in emotion, pain and learning from how things turn out.',
      vi: 'Dải vỏ não ở mặt trong của mỗi nửa não, uốn cong như chiếc đai. Vùng này tham gia vào cảm xúc, cảm giác đau và việc rút kinh nghiệm từ kết quả.',
    },
    region: 'cingulate-cortex',
    sources: [
      SOMATOSENSORY_PROCESSES,
      {
        title: 'The cingulate cortex and limbic systems for emotion, action, and memory',
        publisher: 'Brain Structure and Function (Rolls, 2019)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6875144/',
      },
    ],
  },
  {
    id: 'thalamus',
    group: 'deep',
    name: { en: 'Thalamus', vi: 'Đồi thị' },
    forms: { en: ['thalamus', 'thalami'], vi: ['đồi thị'] },
    meaning: {
      en: 'A relay near the centre of the brain. It passes signals on to the cortex and helps decide which of them get through.',
      vi: 'Trạm trung chuyển gần giữa não. Đồi thị chuyển tín hiệu lên vỏ não và góp phần quyết định tín hiệu nào được đi tiếp.',
    },
    explainedIn: ['brain-map', 'touch-pain', 'vision', 'fear-response'],
    region: 'thalamus',
    sources: [MAPPING_THE_BRAIN],
  },
  {
    id: 'hypothalamus',
    group: 'deep',
    name: { en: 'Hypothalamus', vi: 'Vùng dưới đồi' },
    forms: { en: ['hypothalamus'], vi: ['vùng dưới đồi', 'vùng dưới đồi thị'] },
    alsoCalled: { vi: ['vùng hạ đồi'] },
    meaning: {
      en: 'A small area at the base of the brain. It helps keep your body in balance: temperature, hunger and the daily rhythm.',
      vi: 'Vùng nhỏ ở đáy não. Vùng này giúp giữ cơ thể cân bằng, từ thân nhiệt, cơn đói tới nhịp ngày đêm.',
    },
    region: 'hypothalamus',
    sources: [HYPOTHALAMUS_STRUCTURE],
  },
  {
    id: 'hippocampus',
    group: 'deep',
    name: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    forms: { en: ['hippocampus'], vi: ['hồi hải mã'] },
    meaning: {
      en: 'A curved strip deep in each temporal lobe, named after the seahorse. It helps turn what happens to you into memories that can last.',
      vi: 'Dải cong nằm sâu trong mỗi thuỳ thái dương, được đặt tên theo con cá ngựa. Vùng này giúp biến những gì bạn trải qua thành ký ức nhớ được lâu.',
    },
    explainedIn: ['brain-map'],
    region: 'hippocampus',
    sources: [HIPPOCAMPUS_CHAPTER],
  },
  {
    id: 'amygdala',
    group: 'deep',
    name: { en: 'Amygdala', vi: 'Hạch hạnh nhân' },
    forms: { en: ['amygdala'], vi: ['hạch hạnh nhân'] },
    meaning: {
      en: 'An almond-shaped group of neurons deep on each side of the brain. It helps you notice what matters emotionally and learn from it.',
      vi: 'Cụm neuron hình hạt hạnh nhân, nằm sâu ở mỗi bên não. Vùng này giúp bạn nhận ra điều gì đáng để tâm về mặt cảm xúc, rồi học từ đó.',
    },
    region: 'amygdala',
    sources: ['brainfacts-anatomy-of-emotions'],
  },
  {
    id: 'basal-ganglia',
    group: 'deep',
    name: { en: 'Basal ganglia', vi: 'Hạch nền' },
    forms: { en: ['basal ganglia'], vi: ['hạch nền'] },
    alsoCalled: { vi: ['nhân nền'] },
    meaning: {
      en: 'A group of structures deep inside each half of the brain. They help choose which actions and habits go ahead and which are held back.',
      vi: 'Nhóm cấu trúc nằm sâu trong mỗi nửa não. Hạch nền giúp chọn xem hành động hay thói quen nào được thực hiện, cái nào bị giữ lại.',
    },
    explainedIn: ['brain-map', 'hand-movement'],
    region: 'basal-ganglia',
    sources: ['uth-basal-ganglia'],
  },
  {
    id: 'cerebellum',
    group: 'deep',
    name: { en: 'Cerebellum', vi: 'Tiểu não' },
    forms: { en: ['cerebellum'], vi: ['tiểu não'] },
    meaning: {
      en: 'The finely folded part at the back of the head, low down. It helps make movements smooth and well timed, and helps you improve with practice.',
      vi: 'Phần có nhiều nếp gấp nhỏ, nằm thấp ở phía sau đầu. Tiểu não giúp bạn cử động mượt, đúng nhịp, và tiến bộ khi luyện tập.',
    },
    explainedIn: ['brain-map'],
    region: 'cerebellum',
    sources: ['uth-cerebellum'],
  },
  {
    id: 'brainstem',
    group: 'deep',
    name: { en: 'Brainstem', vi: 'Thân não' },
    forms: { en: ['brainstem'], vi: ['thân não'] },
    meaning: {
      en: 'The stalk that joins the brain to the spinal cord, made up of the midbrain, pons and medulla. It helps control breathing, heartbeat and sleep.',
      vi: 'Phần nối não với tuỷ sống, gồm não giữa, cầu não và hành não. Thân não góp phần điều khiển hơi thở, nhịp tim và giấc ngủ.',
    },
    explainedIn: ['brain-map'],
    sources: ['brainfacts-brain-landmarks', 'uth-nervous-system-overview', BF_SLEEP_REGULATION],
  },
  {
    id: 'midbrain',
    group: 'deep',
    name: { en: 'Midbrain', vi: 'Não giữa' },
    forms: { en: ['midbrain'], vi: ['não giữa'] },
    alsoCalled: { en: ['mesencephalon'], vi: ['trung não'] },
    meaning: {
      en: 'The top and smallest part of the brainstem. It helps you turn towards sights and sounds, and sends dopamine to other areas.',
      vi: 'Phần trên cùng và nhỏ nhất của thân não. Vùng này giúp bạn hướng về phía có hình ảnh, âm thanh, và gửi dopamine tới một số vùng khác.',
    },
    region: 'midbrain',
    sources: ['uth-nervous-system-overview', MAPPING_THE_BRAIN, 'uth-basal-ganglia'],
  },
  {
    id: 'pons',
    group: 'deep',
    name: { en: 'Pons', vi: 'Cầu não' },
    forms: { en: ['pons'], vi: ['cầu não'] },
    meaning: {
      en: 'The bulging middle part of the brainstem. It links the cortex with the cerebellum and takes part in breathing and sleep.',
      vi: 'Phần phình ra ở giữa thân não. Cầu não nối vỏ não với tiểu não, đồng thời tham gia vào việc thở và giấc ngủ.',
    },
    region: 'pons',
    sources: ['brainfacts-brain-landmarks', 'uth-cerebellum'],
  },
  {
    id: 'medulla',
    group: 'deep',
    name: { en: 'Medulla', vi: 'Hành não' },
    forms: { en: ['medulla'], vi: ['hành não'] },
    alsoCalled: { en: ['medulla oblongata'], vi: ['hành tuỷ'] },
    meaning: {
      en: 'The lowest part of the brainstem, just above the spinal cord. It helps keep your breathing, heartbeat and blood pressure going without any effort from you.',
      vi: 'Phần dưới cùng của thân não, ngay trên tuỷ sống. Vùng này giúp duy trì hơi thở, nhịp tim và huyết áp mà bạn không cần để ý.',
    },
    region: 'medulla',
    sources: ['brainfacts-brain-landmarks', 'uth-nervous-system-overview'],
  },
  {
    id: 'frontal-lobe',
    group: 'surface',
    name: { en: 'Frontal lobe', vi: 'Thuỳ trán' },
    forms: { en: ['frontal lobe', 'frontal lobes'], vi: ['thuỳ trán'] },
    meaning: {
      en: 'The front part of the brain’s surface, behind your forehead and above your eyes. It takes part in planning, moving and speaking.',
      vi: 'Phần phía trước của bề mặt não, nằm sau trán và trên hai mắt. Thuỳ này tham gia vào việc lên kế hoạch, cử động và nói.',
    },
    // The English texts there name two lobes at once: “the frontal and parietal lobes”.
    explainedIn: ['region/temporal-lobe', 'region/insula'],
    region: 'frontal-lobe',
    sources: ['brainfacts-brain-landmarks', LOBES_OF_THE_BRAIN],
  },
  {
    id: 'parietal-lobe',
    group: 'surface',
    name: { en: 'Parietal lobe', vi: 'Thuỳ đỉnh' },
    forms: { en: ['parietal lobe', 'parietal lobes'], vi: ['thuỳ đỉnh'] },
    meaning: {
      en: 'The part of the brain’s surface near the top of the head, towards the back. It helps bring together what your senses report, such as touch and sight.',
      vi: 'Phần bề mặt não gần đỉnh đầu, lệch về phía sau. Thuỳ này giúp ghép những gì các giác quan báo về, chẳng hạn cảm giác chạm và hình ảnh.',
    },
    region: 'parietal-lobe',
    sources: ['brainfacts-brain-landmarks', LOBES_OF_THE_BRAIN],
  },
  {
    id: 'temporal-lobe',
    group: 'surface',
    name: { en: 'Temporal lobe', vi: 'Thuỳ thái dương' },
    forms: { en: ['temporal lobe', 'temporal lobes'], vi: ['thuỳ thái dương'] },
    meaning: {
      en: 'The part of the brain’s surface on each side of the head, at about the height of your eyes and below. It takes part in hearing, recognising words and forming memories.',
      vi: 'Phần bề mặt não ở hai bên đầu, ngang tầm mắt trở xuống. Thuỳ này tham gia vào việc nghe, nhận ra từ ngữ và tạo ký ức.',
    },
    region: 'temporal-lobe',
    sources: ['brainfacts-brain-landmarks', LOBES_OF_THE_BRAIN],
  },
  {
    id: 'occipital-lobe',
    group: 'surface',
    name: { en: 'Occipital lobe', vi: 'Thuỳ chẩm' },
    forms: { en: ['occipital lobe', 'occipital lobes'], vi: ['thuỳ chẩm'] },
    meaning: {
      en: 'The part of the brain’s surface at the very back of the head. It works on signals from the eyes and helps you see colours, shapes and how far away things are.',
      vi: 'Phần bề mặt não ở tận phía sau đầu. Thuỳ này xử lý tín hiệu từ mắt, giúp bạn nhìn ra màu sắc, hình dạng và khoảng cách.',
    },
    // "vision" says where it lies and what it does.
    explainedIn: ['vision'],
    region: 'occipital-lobe',
    sources: ['brainfacts-brain-landmarks', LOBES_OF_THE_BRAIN],
  },
  {
    id: 'spinal-cord',
    group: 'deep',
    name: { en: 'Spinal cord', vi: 'Tuỷ sống' },
    forms: { en: ['spinal cord'], vi: ['tuỷ sống'] },
    alsoCalled: { vi: ['tuỷ gai'] },
    meaning: {
      en: 'The long cord of nerve tissue inside your backbone. It carries signals between the brain and the rest of the body.',
      vi: 'Dải mô thần kinh dài nằm trong cột sống. Tuỷ sống đưa tín hiệu qua lại giữa não và các phần khác của cơ thể.',
    },
    // The page of "hand-movement" is full of other words.
    explainedIn: ['reflex-arc', 'hand-movement'],
    sources: ['uth-nervous-system-overview'],
  },

  // Cells and signals.
  {
    id: 'neuron',
    group: 'cells',
    name: { en: 'Neuron', vi: 'Neuron' },
    forms: { en: ['neuron', 'neurons'], vi: ['neuron'] },
    alsoCalled: { vi: ['nơ-ron'] },
    meaning: {
      en: 'A nerve cell. Neurons pass signals to one another and to other cells, such as muscle cells.',
      vi: 'Tế bào thần kinh. Neuron truyền tín hiệu cho nhau và cho các tế bào khác, như tế bào cơ.',
    },
    // "hand-movement" only has "motor neurons", which it explains, and one more neuron; its page is full of other words.
    explainedIn: ['neuron-anatomy', 'neuron-types', 'hand-movement'],
    sources: ['brainfacts-synapses', BF_NEUROTRANSMITTERS],
  },
  {
    id: 'axon',
    group: 'cells',
    name: { en: 'Axon', vi: 'Sợi trục' },
    forms: { en: ['axon', 'axons'], vi: ['sợi trục'] },
    meaning: {
      en: 'The thin fibre along which a neuron sends its signals to other cells. Some are only a fraction of a centimetre long, others more than a metre.',
      vi: 'Sợi mảnh để neuron gửi tín hiệu tới các tế bào khác. Có sợi chưa tới một xentimét, có sợi dài hơn một mét.',
    },
    explainedIn: ['neuron-anatomy', 'myelin'],
    sources: ['brainfacts-neurons-glia'],
  },
  {
    id: 'dendrite',
    group: 'cells',
    name: { en: 'Dendrite', vi: 'Sợi nhánh' },
    forms: { en: ['dendrite', 'dendrites'], vi: ['sợi nhánh'] },
    alsoCalled: { vi: ['đuôi gai'] },
    meaning: {
      en: 'One of the branches that grow out from the body of a neuron. They collect the signals that arrive from other neurons.',
      vi: 'Các nhánh mọc ra từ thân của neuron. Sợi nhánh gom tín hiệu từ những neuron khác gửi tới.',
    },
    explainedIn: ['neuron-anatomy'],
    sources: ['brainfacts-neurons-glia'],
  },
  {
    id: 'myelin',
    group: 'cells',
    name: { en: 'Myelin', vi: 'Myelin' },
    forms: { en: ['myelin'], vi: ['myelin'] },
    meaning: {
      en: 'A fatty layer wrapped around the long fibres of many neurons, a little like the plastic around a wire. It lets signals travel faster.',
      vi: 'Lớp chất béo quấn quanh sợi dài của nhiều neuron, hơi giống lớp nhựa bọc dây điện. Nhờ lớp này, tín hiệu chạy nhanh hơn.',
    },
    explainedIn: ['neuron-anatomy', 'myelin', 'glia'],
    sources: ['brainfacts-neurons-glia', UTH_PROPAGATION],
  },
  {
    id: 'action-potential',
    group: 'cells',
    name: { en: 'Nerve impulse', vi: 'Xung điện' },
    forms: { en: ['action potential', 'action potentials', 'impulse', 'impulses', 'fire', 'fires', 'fired', 'firing'], vi: ['xung điện', 'điện thế hoạt động', 'phát xung'] },
    alsoCalled: { en: ['action potential'], vi: ['điện thế hoạt động', 'xung thần kinh'] },
    meaning: {
      en: 'The short electrical signal that a neuron sends along its fibre to the next cell. A neuron that does this is said to “fire”.',
      vi: 'Tín hiệu điện rất ngắn mà neuron gửi dọc theo sợi của mình tới tế bào kế tiếp. Khi đó, ta nói neuron “phát xung”.',
    },
    // The Vietnamese article of "touch-pain" says it without this word. Its page and that of "hand-movement" are full of others.
    // So does the Vietnamese text of that event.
    explainedIn: ['neuron-anatomy', 'action-potential', 'synapse', 'touch-pain', 'hand-movement', 'history/optogenetics'],
    sources: ['brainfacts-action-potentials'],
  },
  {
    id: 'synapse',
    group: 'cells',
    name: { en: 'Synapse', vi: 'Synapse' },
    forms: { en: ['synapse', 'synapses'], vi: ['synapse'] },
    alsoCalled: { vi: ['synap', 'khớp thần kinh'] },
    meaning: {
      en: 'The contact point where one neuron passes a signal to the next, usually by releasing chemicals across a tiny gap.',
      vi: 'Chỗ tiếp xúc để neuron này truyền tín hiệu sang neuron kia, thường bằng cách thả hoá chất qua một khe rất nhỏ.',
    },
    explainedIn: ['neuron-anatomy', 'glia', 'synapse', 'ltp-ltd', 'hebbian-stdp', 'brain-lifespan'],
    sources: ['brainfacts-synapses'],
  },
  {
    id: 'neurotransmitter',
    group: 'chemicals',
    name: { en: 'Neurotransmitter', vi: 'Chất dẫn truyền thần kinh' },
    forms: { en: ['neurotransmitter', 'neurotransmitters'], vi: ['chất dẫn truyền thần kinh', 'chất dẫn truyền'] },
    meaning: {
      en: 'A chemical that a neuron releases to pass a message to another cell. It can urge that cell on or hold it back.',
      vi: 'Hoá chất mà neuron thả ra để báo tin cho tế bào khác. Chất này có thể kích thích tế bào đó hoặc kìm lại.',
    },
    explainedIn: ['neuron-anatomy', 'synapse', 'ltp-ltd'],
    sources: [BF_NEUROTRANSMITTERS, 'brainfacts-synapses'],
  },
  {
    id: 'acetylcholine',
    group: 'chemicals',
    name: { en: 'Acetylcholine', vi: 'Acetylcholine' },
    forms: { en: ['acetylcholine'], vi: ['acetylcholine'] },
    meaning: {
      en: 'A chemical messenger. It makes the muscles you move at will contract; in the brain, it helps keep the cortex active when you are awake and in REM sleep.',
      vi: 'Một hoá chất truyền tin. Chất này làm co những cơ bạn điều khiển theo ý muốn; trong não, chất này góp phần giữ vỏ não hoạt động khi bạn thức và khi ngủ REM.',
    },
    explainedIn: ['neurotransmitters', 'hand-movement', 'sleep'],
    sources: [BF_NEUROTRANSMITTERS, BF_SLEEP_REGULATION],
  },
  {
    id: 'receptor',
    group: 'chemicals',
    name: { en: 'Receptor', vi: 'Thụ thể' },
    forms: { en: ['receptor', 'receptors'], vi: ['thụ thể'] },
    meaning: {
      en: 'A protein on a cell that a chemical messenger fits into, like a key into a lock. When the messenger docks there, the cell responds.',
      vi: 'Loại protein trên tế bào, vừa khít với một hoá chất truyền tin như ổ khoá với chìa. Khi chất đó gắn vào, tế bào sẽ phản ứng.',
    },
    // In "touch-pain" the word means the sensors in the skin.
    explainedIn: ['synapse', 'neurotransmitters', 'touch-pain'],
    sources: ['brainfacts-synapses'],
  },
  {
    id: 'dopamine',
    group: 'chemicals',
    name: { en: 'Dopamine', vi: 'Dopamine' },
    forms: { en: ['dopamine'], vi: ['dopamine'] },
    meaning: {
      en: 'A chemical that some neurons release to pass on messages. It takes part in movement, motivation and learning from rewards, among other things.',
      vi: 'Hoá chất mà một số neuron thả ra để truyền tin. Dopamine tham gia vào cử động, động lực, việc học từ phần thưởng và nhiều việc khác.',
    },
    explainedIn: ['neurotransmitters'],
    sources: [BF_DOPAMINE_MOVEMENT, BF_DOPAMINE],
  },
  {
    id: 'calcium',
    group: 'chemicals',
    name: { en: 'Calcium', vi: 'Canxi' },
    forms: { en: ['calcium'], vi: ['canxi'] },
    meaning: {
      en: 'The same mineral that helps keep your bones strong. When it flows into a neuron, it can set off changes that make a connection stronger or weaker.',
      vi: 'Chính là chất khoáng giúp xương chắc khoẻ. Khi chảy vào neuron, canxi có thể khởi động những thay đổi làm một kết nối mạnh lên hoặc yếu đi.',
    },
    explainedIn: ['synapse'],
    sources: [medlinePlus('Calcium', 'calcium.html'), UTH_PLASTICITY],
  },
  {
    id: 'hormone',
    group: 'chemicals',
    name: { en: 'Hormone', vi: 'Hormone' },
    forms: { en: ['hormone', 'hormones'], vi: ['hormone'] },
    meaning: {
      en: 'A chemical messenger that travels in the blood to other parts of the body. Even a tiny amount can cause big changes.',
      vi: 'Hoá chất truyền tin đi theo máu tới các nơi khác trong cơ thể. Chỉ một lượng rất nhỏ cũng có thể gây ra thay đổi lớn.',
    },
    sources: [medlinePlus('Hormones', 'hormones.html')],
  },

  // Research and illness. Illnesses are only named and described, without signs to look for or advice.
  {
    id: 'electrode',
    group: 'research',
    name: { en: 'Electrode', vi: 'Điện cực' },
    forms: { en: ['electrode', 'electrodes'], vi: ['điện cực'] },
    meaning: {
      en: 'A small contact, such as a metal disk or a fine wire, that picks up electrical signals or passes them on. It can sit on the scalp, in the brain or even inside a single cell.',
      vi: 'Đầu tiếp xúc nhỏ, như đĩa kim loại hay sợi dây mảnh, dùng để thu hoặc truyền tín hiệu điện. Điện cực có thể đặt trên da đầu, trong não hay cả bên trong một tế bào.',
    },
    sources: [medlinePlus('Electroencephalogram', 'ency/article/003931.htm'), medlinePlus('Deep brain stimulation', 'ency/article/007453.htm'), MEASURING_POTENTIALS],
  },
  {
    id: 'epilepsy',
    group: 'research',
    name: { en: 'Epilepsy', vi: 'Động kinh' },
    forms: { en: ['epilepsy', 'epilepsies', 'epileptic'], vi: ['động kinh'] },
    meaning: {
      en: 'A brain disorder in which seizures keep coming back. During a seizure, groups of neurons send out the wrong signals.',
      vi: 'Một bệnh của não, trong đó các cơn động kinh cứ tái diễn. Trong mỗi cơn, nhiều nhóm neuron phát ra tín hiệu sai lệch.',
    },
    // The English text there says it without this word.
    explainedIn: ['history/patient-hm'],
    sources: [medlinePlus('Epilepsy', 'epilepsy.html')],
  },
  {
    id: 'dementia',
    group: 'research',
    name: { en: 'Dementia', vi: 'Sa sút trí tuệ' },
    forms: { en: ['dementia'], vi: ['sa sút trí tuệ'] },
    meaning: {
      en: 'A loss of memory, thinking and other mental abilities that is severe enough to affect daily life. Several diseases can cause it; Alzheimer’s is the most common.',
      vi: 'Tình trạng trí nhớ, suy nghĩ và các khả năng trí tuệ khác suy giảm tới mức ảnh hưởng cuộc sống hằng ngày. Nhiều bệnh có thể gây ra, thường gặp nhất là Alzheimer.',
    },
    sources: [medlinePlus('Dementia', 'dementia.html')],
  },

  // Sleep.
  {
    id: 'brain-waves',
    group: 'research',
    name: { en: 'Brain waves', vi: 'Sóng não' },
    forms: { en: ['brain waves'], vi: ['sóng não'] },
    meaning: {
      en: 'The rise and fall of the electrical activity of very many neurons, measured with sensors on the scalp. The more neurons act together, the larger the waves.',
      vi: 'Nhịp lên xuống trong hoạt động điện của rất nhiều neuron, đo bằng các đầu cảm biến đặt trên da đầu. Càng nhiều neuron hoạt động cùng lúc thì sóng càng lớn.',
    },
    sources: [BF_WHAT_IS_SLEEP],
  },
  {
    id: 'rem-sleep',
    group: 'research',
    name: { en: 'REM sleep', vi: 'Giấc ngủ REM' },
    forms: { en: ['REM sleep', 'REM'], vi: ['giấc ngủ REM', 'REM'] },
    meaning: {
      en: 'The kind of sleep in which the eyes move quickly and the brain is almost as active as when awake. Short for “rapid eye movement”.',
      vi: 'Loại giấc ngủ mà mắt đảo nhanh và não hoạt động gần như lúc thức. REM là viết tắt của “rapid eye movement”, nghĩa là mắt chuyển động nhanh.',
    },
    sources: [NHLBI_SLEEP_STAGES, BF_WHAT_IS_SLEEP],
  },
];

/**
 * Longer expressions that contain a form by chance, mean something else or are explained where they stand ("motor neuron"). They are never marked, not even in part:
 * "bán cầu não" is a half of the brain, not the pons. "Loạt xung điện" are the pulses of a machine, not of a neuron.
 */
export const NOT_TERMS: Readonly<{ en: readonly string[]; vi: readonly string[] }> = {
  en: ['your first impulse', 'visual cortex', 'premotor cortex', 'cerebral cortex', 'motor neuron', 'motor neurons', 'sensory neuron', 'sensory neurons'],
  vi: [
    'bán cầu não', 'yêu cầu não', 'nhu cầu não', 'điều hành não', 'vận hành não', 'nửa não giữa', 'bộ não giữa',
    'vỏ não thị giác', 'vỏ não tiền vận động', 'neuron vận động', 'neuron cảm giác', 'loạt xung điện',
  ],
};

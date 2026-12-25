/**
 * The list of difficult words, shared by every lesson. To add one, write its forms as they stand in the texts, then run
 * tests/unit/content/glossary.test.ts: it lists where the word is now marked in each lesson.
 */
import {
  BF_NEUROTRANSMITTERS, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, NHLBI_SLEEP_STAGES,
} from '../lessons/sources.ts';
import {
  HIGHER_CORTICAL_FUNCTIONS, HIPPOCAMPUS_CHAPTER, HYPOTHALAMUS_STRUCTURE, LOBES_OF_THE_BRAIN, MAPPING_THE_BRAIN, SOMATOSENSORY_PROCESSES, VISUAL_PATHWAYS,
} from '../regions/content/sources.ts';
import type { GlossaryTerm } from './schema.ts';

export const TERMS: readonly GlossaryTerm[] = [
  // Places in the brain. Their meanings sum up the pages of the regions in src/data/regions/content.
  {
    id: 'cortex',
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
    name: { en: 'Auditory cortex', vi: 'Vỏ thính giác' },
    forms: { en: ['auditory cortex'], vi: ['vỏ thính giác', 'vỏ não thính giác'] },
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
    name: { en: 'Cingulate cortex', vi: 'Vỏ não hồi đai' },
    forms: { en: ['cingulate cortex'], vi: ['vỏ não hồi đai'] },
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
    name: { en: 'Thalamus', vi: 'Đồi thị' },
    forms: { en: ['thalamus'], vi: ['đồi thị'] },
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
    name: { en: 'Hypothalamus', vi: 'Vùng dưới đồi' },
    forms: { en: ['hypothalamus'], vi: ['vùng dưới đồi', 'vùng dưới đồi thị'] },
    meaning: {
      en: 'A small area at the base of the brain. It helps keep your body in balance: temperature, hunger and the daily rhythm.',
      vi: 'Vùng nhỏ ở đáy não. Vùng này giúp giữ cơ thể cân bằng, từ thân nhiệt, cơn đói tới nhịp ngày đêm.',
    },
    region: 'hypothalamus',
    sources: [HYPOTHALAMUS_STRUCTURE],
  },
  {
    id: 'hippocampus',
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
    name: { en: 'Basal ganglia', vi: 'Hạch nền' },
    forms: { en: ['basal ganglia'], vi: ['hạch nền'] },
    meaning: {
      en: 'A group of structures deep inside each half of the brain. They help choose which actions and habits go ahead and which are held back.',
      vi: 'Nhóm cấu trúc nằm sâu trong mỗi nửa não. Hạch nền giúp chọn xem hành động hay thói quen nào được thực hiện, cái nào bị giữ lại.',
    },
    explainedIn: ['brain-map'],
    region: 'basal-ganglia',
    sources: ['uth-basal-ganglia'],
  },
  {
    id: 'cerebellum',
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
    name: { en: 'Midbrain', vi: 'Não giữa' },
    forms: { en: ['midbrain'], vi: ['não giữa'] },
    meaning: {
      en: 'The top and smallest part of the brainstem. It helps you turn towards sights and sounds, and sends dopamine to other areas.',
      vi: 'Phần trên cùng và nhỏ nhất của thân não. Vùng này giúp bạn hướng về phía có hình ảnh, âm thanh, và gửi dopamine tới một số vùng khác.',
    },
    region: 'midbrain',
    sources: ['uth-nervous-system-overview', MAPPING_THE_BRAIN, 'uth-basal-ganglia'],
  },
  {
    id: 'pons',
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
    name: { en: 'Medulla', vi: 'Hành não' },
    forms: { en: ['medulla'], vi: ['hành não'] },
    meaning: {
      en: 'The lowest part of the brainstem, just above the spinal cord. It helps keep your breathing, heartbeat and blood pressure going without any effort from you.',
      vi: 'Phần dưới cùng của thân não, ngay trên tuỷ sống. Vùng này giúp duy trì hơi thở, nhịp tim và huyết áp mà bạn không cần để ý.',
    },
    region: 'medulla',
    sources: ['brainfacts-brain-landmarks', 'uth-nervous-system-overview'],
  },

  // Cells and signals.
  {
    id: 'neuron',
    name: { en: 'Neuron', vi: 'Neuron' },
    forms: { en: ['neuron', 'neurons'], vi: ['neuron'] },
    meaning: {
      en: 'A nerve cell. Neurons pass signals to one another and to other cells, such as muscle cells.',
      vi: 'Tế bào thần kinh. Neuron truyền tín hiệu cho nhau và cho các tế bào khác, như tế bào cơ.',
    },
    explainedIn: ['neuron-anatomy', 'neuron-types'],
    sources: ['brainfacts-synapses', BF_NEUROTRANSMITTERS],
  },
  {
    id: 'synapse',
    name: { en: 'Synapse', vi: 'Synapse' },
    forms: { en: ['synapse', 'synapses'], vi: ['synapse'] },
    meaning: {
      en: 'The contact point where one neuron passes a signal to the next, usually by releasing chemicals across a tiny gap.',
      vi: 'Chỗ tiếp xúc để neuron này truyền tín hiệu sang neuron kia, thường bằng cách thả hoá chất qua một khe rất nhỏ.',
    },
    explainedIn: ['neuron-anatomy', 'glia', 'synapse', 'ltp-ltd', 'hebbian-stdp', 'brain-lifespan'],
    sources: ['brainfacts-synapses'],
  },
  {
    id: 'neurotransmitter',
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
    name: { en: 'Acetylcholine', vi: 'Acetylcholine' },
    forms: { en: ['acetylcholine'], vi: ['acetylcholine'] },
    meaning: {
      en: 'A chemical messenger. It makes the muscles you move at will contract; in the brain, it helps keep the cortex active when you are awake and in REM sleep.',
      vi: 'Một hoá chất truyền tin. Chất này làm co những cơ bạn điều khiển theo ý muốn; trong não, chất này góp phần giữ vỏ não hoạt động khi bạn thức và khi ngủ REM.',
    },
    explainedIn: ['neurotransmitters', 'hand-movement', 'sleep'],
    sources: [BF_NEUROTRANSMITTERS, BF_SLEEP_REGULATION],
  },

  // Sleep.
  {
    id: 'brain-waves',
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
 * "bán cầu não" is a half of the brain, not the pons.
 */
export const NOT_TERMS: Readonly<{ en: readonly string[]; vi: readonly string[] }> = {
  en: ['visual cortex', 'premotor cortex', 'cerebral cortex', 'motor neuron', 'motor neurons', 'sensory neuron', 'sensory neurons'],
  vi: [
    'bán cầu não', 'yêu cầu não', 'nhu cầu não', 'điều hành não', 'vận hành não', 'nửa não giữa', 'bộ não giữa',
    'vỏ não thị giác', 'vỏ não tiền vận động', 'neuron vận động', 'neuron cảm giác',
  ],
};

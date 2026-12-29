/**
 * Questions about Chapter 4 ("The brain in daily life"), two or three for each lesson, in teaching order.
 * Every fact and explanation comes from the steps, the notes or the article of the lesson that the question names.
 * The end of the chapter asks a few of them; the quiz mode "Review the lessons" uses them all.
 */
import { defineChapterQuestions } from './schema.ts';

export const everydayBrainQuestions = defineChapterQuestions([
  {
    id: 'eb-old-memories',
    chapterId: 'everyday-brain',
    sceneId: 'memory-formation',
    phaseId: 'over-time',
    prompt: {
      en: 'Old memories seem to depend less on the hippocampus than new ones. What is thought to happen over time?',
      vi: 'Ký ức cũ có vẻ ít phụ thuộc vào hồi hải mã hơn ký ức mới. Người ta cho rằng điều gì diễn ra theo thời gian?',
    },
    options: [
      {
        id: 'stored-in-cerebellum',
        text: {
          en: 'The whole memory moves out of the hippocampus and into the cerebellum',
          vi: 'Cả ký ức được chuyển từ hồi hải mã sang tiểu não',
        },
      },
      {
        id: 'cortex-takes-on',
        text: {
          en: 'Connections within the cortex slowly take on more of the work',
          vi: 'Các kết nối trong vỏ não gánh dần thêm phần việc',
        },
      },
      {
        id: 'deleted-after-sleep',
        text: {
          en: 'The hippocampus wipes old memories to make room for new ones',
          vi: 'Hồi hải mã xoá ký ức cũ để lấy chỗ cho ký ức mới',
        },
      },
      {
        id: 'synapses-freeze',
        text: {
          en: 'The synapses involved lock in place, so the memory can no longer change',
          vi: 'Các synapse liên quan khoá cứng lại, nên ký ức không đổi được nữa',
        },
      },
    ],
    answer: 'cortex-takes-on',
    explanation: {
      en: 'Connections within the cortex seem to take on more of the work. The change is slow and partial, not a move from one place to another, and it is still being studied.',
      vi: 'Các kết nối trong vỏ não có vẻ gánh dần thêm phần việc. Thay đổi này từ từ và chỉ một phần, không phải dọn từ chỗ này sang chỗ khác, và vẫn đang được nghiên cứu.',
    },
  },
  {
    id: 'eb-hippocampus-binds',
    chapterId: 'everyday-brain',
    sceneId: 'memory-formation',
    phaseId: 'bind',
    prompt: {
      en: 'At a party you see a cake, hear a song and feel a friend’s hand. Different areas of the cortex handle each. What does the hippocampus help with?',
      vi: 'Ở bữa tiệc, bạn thấy bánh, nghe nhạc và chạm tay một người bạn, mỗi thứ do những vùng vỏ não khác nhau xử lý. Hồi hải mã giúp việc gì?',
    },
    options: [
      {
        id: 'full-copy',
        text: {
          en: 'Keeping a full copy of the evening in one place',
          vi: 'Cất trọn một bản sao của buổi tối ở một chỗ',
        },
      },
      {
        id: 'tie-together',
        text: {
          en: 'Tying the pieces into one memory',
          vi: 'Gắn các mảnh thành một ký ức',
        },
      },
      {
        id: 'sees-hears',
        text: {
          en: 'Seeing the cake',
          vi: 'Nhìn thấy chiếc bánh',
        },
      },
      {
        id: 'picks-favourite',
        text: {
          en: 'Choosing the best piece and wiping out the others',
          vi: 'Chọn mảnh hay nhất rồi xoá các mảnh còn lại',
        },
      },
    ],
    answer: 'tie-together',
    explanation: {
      en: 'The hippocampus helps tie the pieces together. It is not a storeroom: a memory is not kept in one place.',
      vi: 'Hồi hải mã giúp gắn các mảnh lại với nhau. Vùng này không phải kho chứa: ký ức không nằm gọn ở một chỗ.',
    },
  },
  {
    id: 'eb-recall-changes',
    chapterId: 'everyday-brain',
    sceneId: 'memory-formation',
    phaseId: 'recall',
    prompt: {
      en: 'Years later you hear the song again and remember the party. What can happen to the memory when you recall it?',
      vi: 'Nhiều năm sau, bạn nghe lại bài hát và nhớ về bữa tiệc. Khi được nhớ lại, ký ức có thể ra sao?',
    },
    options: [
      {
        id: 'exact-replay',
        text: {
          en: 'It plays back exactly the same each time, like a video',
          vi: 'Lần nào cũng hiện lại y nguyên như một đoạn phim',
        },
      },
      {
        id: 'used-up',
        text: {
          en: 'It gets used up',
          vi: 'Hao dần mỗi lần nhớ',
        },
      },
      {
        id: 'locks',
        text: {
          en: 'It locks for good, so that nothing can alter it any more',
          vi: 'Khoá chặt lại, từ đó không gì thay đổi được nữa',
        },
      },
      {
        id: 'changes-little',
        text: {
          en: 'It can change a little',
          vi: 'Có thể đổi đi một chút',
        },
      },
    ],
    answer: 'changes-little',
    explanation: {
      en: 'Remembering is not like playing a video. Each time you recall something, the memory can change a little.',
      vi: 'Nhớ lại không giống bật lại một đoạn phim. Mỗi lần nhớ, ký ức có thể đổi đi một chút.',
    },
  },
  {
    id: 'eb-two-fear-paths',
    chapterId: 'everyday-brain',
    sceneId: 'fear-response',
    phaseId: 'two-ways',
    prompt: {
      en: 'A dark shape in the hallway makes you jump. Only then do you realise it is a coat. What is thought to let your body react so early?',
      vi: 'Một cái bóng tối tối ở hành lang làm bạn giật mình, rồi bạn mới nhận ra đó là chiếc áo khoác. Người ta cho rằng nhờ đâu cơ thể phản ứng sớm được như vậy?',
    },
    options: [
      {
        id: 'short-fast-crude',
        text: {
          en: 'The amygdala gets a fast, crude signal before the detailed one',
          vi: 'Hạch hạnh nhân nhận được tín hiệu nhanh, sơ sài trước tín hiệu chi tiết',
        },
      },
      {
        id: 'eyes-wait-heart',
        text: {
          en: 'The visual cortex holds the picture back until your heart is racing',
          vi: 'Vỏ não thị giác giữ hình ảnh lại cho tới khi tim đập nhanh',
        },
      },
      {
        id: 'prefrontal-first',
        text: {
          en: 'The prefrontal cortex sounds the alarm before the eyes send anything',
          vi: 'Vỏ não trước trán báo động trước cả khi mắt gửi tín hiệu đi',
        },
      },
      {
        id: 'hippocampus-jumps',
        text: {
          en: 'The hippocampus recognises the coat first but tells you about it later',
          vi: 'Hồi hải mã nhận ra chiếc áo trước nhưng để một lúc sau mới báo cho bạn',
        },
      },
    ],
    answer: 'short-fast-crude',
    explanation: {
      en: 'The short route to the amygdala is fast but crude, so the alarm may go out before the long route through the cortex brings more detail. We know this mostly from animals that learned to fear a sound.',
      vi: 'Đường ngắn tới hạch hạnh nhân nhanh nhưng sơ sài, nên báo động có thể lan đi trước khi đường dài qua vỏ não đưa thêm chi tiết tới. Ta biết điều này chủ yếu nhờ nghiên cứu trên những con vật học cách sợ một âm thanh.',
    },
  },
  {
    id: 'eb-fear-second-look',
    chapterId: 'everyday-brain',
    sceneId: 'fear-response',
    phaseId: 'second-look',
    prompt: {
      en: 'The dark shape in the hallway turns out to be a coat. What helps you see that there is no danger?',
      vi: 'Bóng tối tối ở hành lang hoá ra chỉ là chiếc áo khoác. Điều gì giúp bạn nhận ra là không có nguy hiểm?',
    },
    options: [
      {
        id: 'setting-and-judging',
        text: {
          en: 'The hippocampus adds the setting, and the prefrontal cortex helps you judge again',
          vi: 'Hồi hải mã giúp nhận ra khung cảnh, vỏ não trước trán giúp xét lại',
        },
      },
      {
        id: 'amygdala-alone',
        text: {
          en: 'The amygdala looks at the coat once more and then calls off the alarm, all on its own',
          vi: 'Hạch hạnh nhân tự nhìn lại chiếc áo thêm lần nữa rồi một mình huỷ báo động',
        },
      },
      {
        id: 'hypothalamus-sees',
        text: {
          en: 'The hypothalamus recognises the coat and tells the heart to slow down again',
          vi: 'Vùng dưới đồi nhận ra chiếc áo khoác rồi bảo tim đập chậm lại như cũ',
        },
      },
      {
        id: 'eyes-stop',
        text: {
          en: 'The eyes stop sending signals, so there is nothing left to be afraid of',
          vi: 'Mắt ngừng gửi tín hiệu, nên chẳng còn gì để sợ nữa',
        },
      },
    ],
    answer: 'setting-and-judging',
    explanation: {
      en: 'The hippocampus helps add where you are: your own hallway. The prefrontal cortex helps you judge the situation again, and the alarm fades.',
      vi: 'Hồi hải mã giúp bạn nhận ra mình đang ở hành lang nhà mình. Vỏ não trước trán giúp xét lại tình huống, và báo động lắng xuống.',
    },
  },
  {
    id: 'eb-weigh-choice',
    chapterId: 'everyday-brain',
    sceneId: 'attention-decision',
    phaseId: 'weigh',
    prompt: {
      en: 'You are late, but crossing the busy road now is dangerous, so you wait. How did your brain arrive at that choice?',
      vi: 'Bạn đang muộn, nhưng băng qua đường đông lúc này thì nguy hiểm, nên bạn chờ. Não đi tới lựa chọn đó thế nào?',
    },
    options: [
      {
        id: 'single-boss',
        text: {
          en: 'The prefrontal cortex decided on its own, without help from any deeper region',
          vi: 'Vỏ não trước trán tự quyết định, không cần tới vùng sâu nào',
        },
      },
      {
        id: 'two-brains',
        text: {
          en: 'A thinking brain and a feeling brain fought it out, and the thinking one won',
          vi: 'Bộ não lý trí và bộ não cảm xúc đấu với nhau, và lý trí đã thắng',
        },
      },
      {
        id: 'many-regions',
        text: {
          en: 'Several regions weighed it up together, some of them linked to emotion',
          vi: 'Nhiều vùng cùng cân nhắc, trong đó có vùng liên quan tới cảm xúc',
        },
      },
      {
        id: 'motor-alone',
        text: {
          en: 'The motor cortex kept the legs still, so there was nothing left to weigh up',
          vi: 'Vỏ não vận động giữ yên đôi chân, nên không còn gì phải cân nhắc',
        },
      },
    ],
    answer: 'many-regions',
    explanation: {
      en: 'There is no boss in one spot who decides. The prefrontal cortex helps you weigh the choice, together with deep regions linked to motivation and emotion.',
      vi: 'Không có “ông chủ” nào ngồi một chỗ mà quyết định. Vỏ não trước trán giúp bạn cân nhắc, cùng các vùng sâu liên quan tới động lực và cảm xúc.',
    },
  },
  {
    id: 'eb-horn-network',
    chapterId: 'everyday-brain',
    sceneId: 'attention-decision',
    phaseId: 'horn',
    prompt: {
      en: 'A sudden horn pulls your attention away. Which areas respond to it?',
      vi: 'Tiếng còi bất ngờ khiến bạn chú ý ngay. Những vùng nào phản ứng với âm thanh đó?',
    },
    options: [
      {
        id: 'cerebellum-only',
        text: {
          en: 'The cerebellum, and nothing else',
          vi: 'Chỉ riêng tiểu não',
        },
      },
      {
        id: 'occipital',
        text: {
          en: 'The occipital lobes, because you look towards the sound',
          vi: 'Thuỳ chẩm hai bên, vì bạn quay nhìn về phía tiếng còi',
        },
      },
      {
        id: 'right-network',
        text: {
          en: 'Frontal and parietal areas, mainly in the right half',
          vi: 'Các vùng trán và đỉnh, chủ yếu ở nửa não phải',
        },
      },
      {
        id: 'one-spot',
        text: {
          en: 'One small spot that handles all kinds of attention',
          vi: 'Một điểm nhỏ chuyên lo mọi kiểu chú ý',
        },
      },
    ],
    answer: 'right-network',
    explanation: {
      en: 'A network of frontal and parietal areas, mainly in the right half, responds to the horn. When you steer your attention yourself, frontal and parietal areas are active too.',
      vi: 'Một mạng lưới vùng trán và đỉnh, chủ yếu ở nửa não phải, phản ứng với tiếng còi. Khi bạn chủ động chú ý, các vùng ở thuỳ trán và thuỳ đỉnh cũng hoạt động.',
    },
  },
  {
    id: 'eb-deep-sleep-waves',
    chapterId: 'everyday-brain',
    sceneId: 'sleep',
    phaseId: 'deep-sleep',
    prompt: {
      en: 'In deep sleep, brain waves are larger and slower than when you are awake. Why?',
      vi: 'Khi ngủ sâu, sóng não lớn và chậm hơn lúc thức. Vì sao vậy?',
    },
    options: [
      {
        id: 'neurons-off',
        text: {
          en: 'The neurons in the cortex switch off and stay silent until morning',
          vi: 'Neuron vỏ não tắt đi và im lặng cho tới sáng',
        },
      },
      {
        id: 'hippocampus-stops',
        text: {
          en: 'The hippocampus stops sending signals, so the cortex has nothing to do',
          vi: 'Hồi hải mã ngừng gửi tín hiệu, nên vỏ não không có việc gì làm',
        },
      },
      {
        id: 'out-of-step-faster',
        text: {
          en: 'The neurons in the cortex fire faster, and each one keeps its own time',
          vi: 'Neuron vỏ não phát xung nhanh hơn, mỗi neuron theo một nhịp riêng',
        },
      },
      {
        id: 'in-step-together',
        text: {
          en: 'Huge numbers of neurons in the cortex go quiet and fire in step',
          vi: 'Rất nhiều neuron vỏ não cùng im lặng rồi cùng phát xung',
        },
      },
    ],
    answer: 'in-step-together',
    explanation: {
      en: 'When you are awake, neurons in the cortex fire out of step, which makes small, fast waves. In deep sleep, huge numbers fall silent together and then fire together, so the waves grow large and slow.',
      vi: 'Khi thức, neuron vỏ não phát xung lệch nhau nên sóng nhỏ và nhanh. Khi ngủ sâu, rất nhiều neuron cùng im lặng rồi cùng hoạt động trở lại, nên sóng lớn và chậm.',
    },
  },
  {
    id: 'eb-rem-body',
    chapterId: 'everyday-brain',
    sceneId: 'sleep',
    phaseId: 'rem',
    prompt: {
      en: 'You are in REM sleep, when dreams are most vivid. What is going on in your brain and body?',
      vi: 'Bạn đang trong giấc ngủ REM, lúc giấc mơ sống động nhất. Não và cơ thể lúc này ra sao?',
    },
    options: [
      {
        id: 'big-waves',
        text: {
          en: 'The brain waves are at their largest and slowest',
          vi: 'Sóng não lớn nhất và chậm nhất',
        },
      },
      {
        id: 'awake-slack',
        text: {
          en: 'The cortex looks almost awake, but most muscles are slack',
          vi: 'Vỏ não trông gần như lúc thức, nhưng hầu hết các cơ mềm ra',
        },
      },
      {
        id: 'still-tense',
        text: {
          en: 'The eyes are still, and the muscles are ready to run',
          vi: 'Mắt đứng yên, còn cơ thì căng sẵn như sắp chạy',
        },
      },
      {
        id: 'silent',
        text: {
          en: 'The cortex has gone silent, and only the eyes still move',
          vi: 'Vỏ não im hẳn, chỉ còn đôi mắt là chuyển động',
        },
      },
    ],
    answer: 'awake-slack',
    explanation: {
      en: 'In REM sleep the cortex looks almost awake and the eyes dart about, while most muscles go slack. Large, slow waves belong to deep sleep.',
      vi: 'Trong giấc ngủ REM, vỏ não trông gần như lúc thức, mắt đảo nhanh, còn hầu hết các cơ mềm ra. Sóng lớn và chậm là của giấc ngủ sâu.',
    },
  },
  {
    id: 'eb-night-cycles',
    chapterId: 'everyday-brain',
    sceneId: 'sleep',
    phaseId: 'night',
    prompt: {
      en: 'Sleep runs in cycles of about 90\u00a0minutes. What changes towards morning?',
      vi: 'Giấc ngủ diễn ra theo chu kỳ khoảng 90\u00a0phút. Càng về sáng thì có gì khác?',
    },
    options: [
      {
        id: 'no-rem',
        text: {
          en: 'There is no more REM sleep',
          vi: 'Không còn giấc ngủ REM nữa',
        },
      },
      {
        id: 'longer-deep',
        text: {
          en: 'The stretches of deep sleep grow longer',
          vi: 'Các đoạn ngủ sâu dài ra',
        },
      },
      {
        id: 'one-kind',
        text: {
          en: 'The two kinds of sleep blend into one',
          vi: 'Hai loại giấc ngủ hoà làm một',
        },
      },
      {
        id: 'longer-rem',
        text: {
          en: 'The stretches of REM sleep grow longer',
          vi: 'Các đoạn ngủ REM dài ra',
        },
      },
    ],
    answer: 'longer-rem',
    explanation: {
      en: 'Deep sleep and REM sleep take turns all night, and the REM stretches grow longer towards morning.',
      vi: 'Hai loại giấc ngủ thay phiên nhau suốt đêm, và càng về sáng, các đoạn REM càng dài.',
    },
  },
  {
    id: 'eb-synapse-trimming',
    chapterId: 'everyday-brain',
    sceneId: 'brain-lifespan',
    phaseId: 'pruning',
    prompt: {
      en: 'A two-year-old has more synapses than an adult. Later the brain trims many of them away. What happens during this trimming?',
      vi: 'Trẻ hai tuổi có nhiều synapse hơn người lớn. Về sau, não tỉa bớt rất nhiều. Chuyện gì diễn ra khi não tỉa bớt?',
    },
    options: [
      {
        id: 'all-fade',
        text: {
          en: 'All synapses have the same chance of disappearing, used or not',
          vi: 'Synapse nào cũng dễ mất đi như nhau, dùng nhiều hay ít cũng vậy',
        },
      },
      {
        id: 'fine-tuning',
        text: {
          en: 'Synapses used often get stronger, and those hardly used disappear',
          vi: 'Synapse hay dùng thì mạnh lên, ít dùng thì mất đi',
        },
      },
      {
        id: 'no-more-change',
        text: {
          en: 'The brain fixes the synapses that are left, so they can never change again',
          vi: 'Não cố định các synapse còn lại, từ đó chúng không bao giờ thay đổi nữa',
        },
      },
      {
        id: 'early-damage',
        text: {
          en: 'The brain is being damaged, and loses synapses because of it',
          vi: 'Não đang bị hư hại, và vì thế mà mất synapse',
        },
      },
    ],
    answer: 'fine-tuning',
    explanation: {
      en: 'Synapses used often get stronger and those hardly used disappear: fine-tuning, not damage. Connections go on changing later too, whenever you learn something new.',
      vi: 'Synapse hay dùng thì mạnh lên, ít dùng thì mất đi: đó là tinh chỉnh, không phải hư hại. Về sau, mỗi khi bạn học điều mới, một số kết nối vẫn thay đổi.',
    },
  },
  {
    id: 'eb-myelin-order',
    chapterId: 'everyday-brain',
    sceneId: 'brain-lifespan',
    phaseId: 'myelin',
    prompt: {
      en: 'As a child grows, more and more axons get wrapped in myelin, but not everywhere at once. Which of these is wrapped late?',
      vi: 'Khi trẻ lớn lên, ngày càng nhiều sợi trục được bọc myelin, nhưng không phải vùng nào cũng cùng lúc. Vùng nào dưới đây được bọc muộn?',
    },
    options: [
      {
        id: 'sight',
        text: {
          en: 'The areas for sight',
          vi: 'Vùng nhìn',
        },
      },
      {
        id: 'hearing',
        text: {
          en: 'The areas for hearing',
          vi: 'Vùng nghe',
        },
      },
      {
        id: 'frontal',
        text: {
          en: 'The frontal lobe',
          vi: 'Thuỳ trán',
        },
      },
    ],
    answer: 'frontal',
    explanation: {
      en: 'Areas for sight and hearing get their myelin early, the frontal lobe late. Adults still gain myelin, too.',
      vi: 'Vùng nhìn và vùng nghe được bọc myelin sớm, thuỳ trán thì muộn. Người lớn vẫn còn có thêm myelin.',
    },
  },
  {
    id: 'eb-ageing-neurons',
    chapterId: 'everyday-brain',
    sceneId: 'brain-lifespan',
    phaseId: 'old-age',
    prompt: {
      en: 'As people grow old, some areas of the brain slowly shrink. What happens to most of the neurons?',
      vi: 'Khi về già, một số vùng não nhỏ dần. Phần lớn neuron thì sao?',
    },
    options: [
      {
        id: 'live-on',
        text: {
          en: 'They live on',
          vi: 'Vẫn sống',
        },
      },
      {
        id: 'die',
        text: {
          en: 'They die within a few years',
          vi: 'Chết đi trong vài năm',
        },
      },
      {
        id: 'become-glia',
        text: {
          en: 'They turn into glia',
          vi: 'Biến thành tế bào thần kinh đệm',
        },
      },
      {
        id: 'fixed',
        text: {
          en: 'They can no longer change any of their connections',
          vi: 'Không còn thay đổi được kết nối nào nữa',
        },
      },
    ],
    answer: 'live-on',
    explanation: {
      en: 'Most neurons live on, even though some areas slowly shrink and names take longer to recall. Whenever you learn something new, some connections still change.',
      vi: 'Phần lớn neuron vẫn sống, dù một số vùng não nhỏ dần và ta nhớ tên chậm hơn. Mỗi khi học điều mới, một số kết nối vẫn thay đổi.',
    },
  },
  {
    id: 'eb-stroke-minutes',
    chapterId: 'everyday-brain',
    sceneId: 'brain-disorders',
    phaseId: 'stroke',
    prompt: {
      en: 'In a stroke, brain cells begin to die within minutes. Why so fast?',
      vi: 'Khi đột quỵ, tế bào não bắt đầu chết chỉ sau vài phút. Vì sao nhanh vậy?',
    },
    options: [
      {
        id: 'protein-clumps',
        text: {
          en: 'Proteins clump together around them',
          vi: 'Vì protein vón lại quanh tế bào',
        },
      },
      {
        id: 'no-blood',
        text: {
          en: 'No blood reaches them, so they lack oxygen and nutrients',
          vi: 'Vì không có máu tới nên thiếu oxy và chất dinh dưỡng',
        },
      },
      {
        id: 'too-many-signals',
        text: {
          en: 'All the neurons of the brain stop sending signals at once',
          vi: 'Vì mọi neuron trong não đồng loạt ngừng gửi tín hiệu',
        },
      },
      {
        id: 'no-dopamine',
        text: {
          en: 'The dopamine in the brain has been used up',
          vi: 'Vì dopamine trong não đã cạn',
        },
      },
    ],
    answer: 'no-blood',
    explanation: {
      en: 'The brain needs a constant flow of blood. When a vessel gets blocked or bursts, the cells it feeds are cut off from oxygen and nutrients.',
      vi: 'Lúc nào não cũng cần dòng máu nuôi. Khi một mạch máu bị tắc hoặc vỡ, những tế bào mạch đó nuôi không còn nhận được oxy và chất dinh dưỡng.',
    },
  },
  {
    id: 'eb-stroke-place',
    chapterId: 'everyday-brain',
    sceneId: 'brain-disorders',
    phaseId: 'place',
    prompt: {
      en: 'One person finds it hard to speak after a stroke, another finds it hard to move an arm. What does the difference mainly depend on?',
      vi: 'Sau đột quỵ, người này khó nói, người kia khó cử động cánh tay. Khác nhau như vậy chủ yếu do đâu?',
    },
    options: [
      {
        id: 'left-or-right-handed',
        text: {
          en: 'On which hand they write with',
          vi: 'Do họ thuận tay nào',
        },
      },
      {
        id: 'memory',
        text: {
          en: 'On how good their memory was before',
          vi: 'Do trước đó trí nhớ của họ tốt tới đâu',
        },
      },
      {
        id: 'location',
        text: {
          en: 'On which place in the brain is affected',
          vi: 'Do chỗ bị ảnh hưởng trong não',
        },
      },
      {
        id: 'chemical',
        text: {
          en: 'On which neurotransmitter has run out',
          vi: 'Do chất dẫn truyền nào đã cạn',
        },
      },
    ],
    answer: 'location',
    explanation: {
      en: 'What is affected depends on the place in the brain. The brain can also rewire itself and regain some abilities.',
      vi: 'Ảnh hưởng ra sao còn tuỳ vị trí trong não. Não cũng có thể nối lại và lấy lại một phần khả năng.',
    },
  },
  {
    id: 'eb-parkinson-cells',
    chapterId: 'everyday-brain',
    sceneId: 'brain-disorders',
    phaseId: 'parkinsons',
    prompt: {
      en: 'In Parkinson’s disease, one group of cells slowly dies. Which one?',
      vi: 'Ở bệnh Parkinson, có một nhóm tế bào chết dần. Đó là nhóm nào?',
    },
    options: [
      {
        id: 'muscle-neurons',
        text: {
          en: 'The motor neurons that link the spinal cord to the muscles',
          vi: 'Neuron vận động nối tuỷ sống với các cơ',
        },
      },
      {
        id: 'vessel-cells',
        text: {
          en: 'The cells that make up the walls of the blood vessels',
          vi: 'Tế bào làm nên thành mạch máu',
        },
      },
      {
        id: 'whole-cortex',
        text: {
          en: 'Neurons all over the cortex',
          vi: 'Neuron ở khắp vỏ não',
        },
      },
      {
        id: 'dopamine-cells',
        text: {
          en: 'A small group of neurons that release dopamine',
          vi: 'Một nhóm nhỏ neuron tiết dopamine',
        },
      },
    ],
    answer: 'dopamine-cells',
    explanation: {
      en: 'A small group of neurons that release dopamine slowly dies. Their signals to the basal ganglia weaken, and moving gets harder.',
      vi: 'Một nhóm nhỏ neuron tiết dopamine chết dần. Tín hiệu từ chúng tới hạch nền yếu đi, nên người bệnh khó cử động hơn.',
    },
  },
]);

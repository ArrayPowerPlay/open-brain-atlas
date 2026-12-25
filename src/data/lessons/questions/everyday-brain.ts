/**
 * Five chapter-end understanding questions for Chapter 4 ("The brain in daily life").
 * Every fact and explanation is grounded strictly in the text of:
 * memory-formation.ts, fear-response.ts, attention-decision.ts, sleep.ts, and brain-lifespan.ts.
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
]);

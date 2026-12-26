/**
 * Five chapter-end understanding questions for Chapter 2 ("Connections and learning").
 * Every fact and explanation is grounded strictly in the text of:
 * synapse.ts, excitation-inhibition.ts, ltp-ltd.ts, hebbian-stdp.ts, and dopamine-prediction-error.ts.
 */
import { defineChapterQuestions } from './schema.ts';

export const connectionsLearningQuestions = defineChapterQuestions([
  {
    id: 'cl-synapse-calcium',
    chapterId: 'connections-learning',
    sceneId: 'synapse',
    phaseId: 'release',
    prompt: {
      en: 'An impulse arrives at the end of the axon. What happens right before the vesicles merge with the membrane and release their neurotransmitter?',
      vi: 'Một xung điện vừa tới đầu tận cùng của sợi trục. Chuyện gì xảy ra ngay trước khi các túi synapse hoà vào màng và thả chất dẫn truyền?',
    },
    options: [
      {
        id: 'reuptake',
        text: {
          en: 'The astrocyte takes up all the neurotransmitter in the gap',
          vi: 'Tế bào hình sao hút sạch chất dẫn truyền trong khe',
        },
      },
      {
        id: 'ca-enters',
        text: {
          en: 'Calcium channels open and Ca²⁺ flows into the terminal',
          vi: 'Kênh canxi mở ra và ion Ca²⁺ chảy vào đầu tận cùng',
        },
      },
      {
        id: 'jump-gap',
        text: {
          en: 'The electrical impulse jumps straight across the synaptic cleft',
          vi: 'Xung điện nhảy thẳng qua khe synapse sang neuron kế tiếp',
        },
      },
      {
        id: 'na-next',
        text: {
          en: 'Na⁺ enters the next neuron and pulls the vesicles open',
          vi: 'Na⁺ tràn vào neuron kế tiếp rồi kéo các túi synapse mở ra',
        },
      },
    ],
    answer: 'ca-enters',
    explanation: {
      en: 'The impulse cannot jump the gap. Instead, the change in voltage opens Ca²⁺ channels. The Ca²⁺ that flows in makes the vesicles merge with the membrane and release their neurotransmitter.',
      vi: 'Xung điện không tự vượt qua khe hở được. Điện thế thay đổi làm kênh Ca²⁺ mở ra, rồi Ca²⁺ đi vào khiến các túi synapse hoà vào màng và thả chất dẫn truyền.',
    },
  },
  {
    id: 'cl-ei-balance',
    chapterId: 'connections-learning',
    sceneId: 'excitation-inhibition',
    phaseId: 'balance',
    prompt: {
      en: 'Three excitatory inputs together are just enough to make a neuron fire. What happens if an inhibitory input arrives at the same moment?',
      vi: 'Ba đầu vào kích thích cùng lúc là vừa đủ làm một neuron phát xung. Chuyện gì xảy ra nếu đúng lúc đó có thêm một đầu vào ức chế?',
    },
    options: [
      {
        id: 'fires-twice',
        text: {
          en: 'The neuron fires twice as strongly, because four inputs arrived',
          vi: 'Neuron phát xung mạnh gấp đôi vì nhận tới bốn tín hiệu',
        },
      },
      {
        id: 'stays-below',
        text: {
          en: 'The total stays below the threshold, so the neuron does not fire',
          vi: 'Tổng không tới ngưỡng nên neuron không phát xung',
        },
      },
      {
        id: 'ignores-inhib',
        text: {
          en: 'The inhibitory input is ignored once the excitatory signals add up',
          vi: 'Tín hiệu ức chế bị bỏ qua vì các tín hiệu kích thích đã cộng dồn',
        },
      },
      {
        id: 'fires-backwards',
        text: {
          en: 'The neuron sends an action potential back to the three inputs',
          vi: 'Neuron gửi một xung ngược về cho cả ba đầu vào kia',
        },
      },
    ],
    answer: 'stays-below',
    explanation: {
      en: 'An inhibitory input pushes the voltage down, away from the threshold. Added to the three excitatory inputs, it keeps the total below −55\u00a0mV.',
      vi: 'Đầu vào ức chế kéo điện thế xuống, ra xa ngưỡng. Cộng với ba tín hiệu kích thích, tổng vẫn chưa tới −55\u00a0mV nên neuron không phát xung.',
    },
  },
  {
    id: 'cl-ltp-ltd',
    chapterId: 'connections-learning',
    sceneId: 'ltp-ltd',
    phaseId: 'insertion',
    prompt: {
      en: 'A dendritic spine is the small bump where a neuron receives signals. How does strong activity (LTP) change it, compared with long, weak activity (LTD)?',
      vi: 'Gai nhánh là mấu nhỏ nơi neuron nhận tín hiệu. Hoạt động mạnh (LTP) và hoạt động yếu kéo dài (LTD) làm gai nhánh thay đổi khác nhau thế nào?',
    },
    options: [
      {
        id: 'adds-vs-removes',
        text: {
          en: 'Strong activity adds more AMPA receptors; long, weak activity removes some',
          vi: 'Hoạt động mạnh gắn thêm thụ thể AMPA; hoạt động yếu kéo dài thì rút bớt đi',
        },
      },
      {
        id: 'removes-nmda',
        text: {
          en: 'Strong activity removes all NMDA receptors and blocks glutamate completely',
          vi: 'Hoạt động mạnh rút sạch thụ thể NMDA và chặn hoàn toàn glutamate',
        },
      },
      {
        id: 'same-mg',
        text: {
          en: 'Both keep Mg²⁺ stuck in the NMDA receptors, so Ca²⁺ never gets in',
          vi: 'Cả hai đều để Mg²⁺ bịt kín thụ thể NMDA nên Ca²⁺ không bao giờ vào được',
        },
      },
      {
        id: 'switches-cell',
        text: {
          en: 'Strong activity turns the spine into a piece of axon with myelin',
          vi: 'Hoạt động mạnh biến gai nhánh thành một đoạn sợi trục có myelin',
        },
      },
    ],
    answer: 'adds-vs-removes',
    explanation: {
      en: 'Strong activity pushes Mg²⁺ out of the NMDA receptors, lets in lots of Ca²⁺ and adds AMPA receptors, so the response grows. Long, weak activity lets in only a little Ca²⁺ and removes some AMPA receptors.',
      vi: 'Hoạt động mạnh đẩy Mg²⁺ ra khỏi thụ thể NMDA, cho nhiều Ca²⁺ vào và gắn thêm thụ thể AMPA, nên neuron phản ứng mạnh hơn. Hoạt động yếu kéo dài chỉ cho ít Ca²⁺ vào và rút bớt thụ thể AMPA.',
    },
  },
  {
    id: 'cl-stdp-order',
    chapterId: 'connections-learning',
    sceneId: 'hebbian-stdp',
    phaseId: 'after',
    prompt: {
      en: 'Neuron A sends signals to neuron B. Under the classic STDP rule, what happens if B fires first and A fires 10\u00a0ms later?',
      vi: 'Neuron A gửi tín hiệu cho neuron B. Theo quy tắc STDP kinh điển, chuyện gì xảy ra nếu B phát xung trước, 10\u00a0ms sau A mới phát?',
    },
    options: [
      {
        id: 'stronger',
        text: {
          en: 'The synapse gets stronger, because both neurons fired close together',
          vi: 'Synapse mạnh lên vì hai neuron vẫn phát xung khá sát nhau',
        },
      },
      {
        id: 'no-change',
        text: {
          en: 'Nothing changes, because order does not matter within 20\u00a0ms',
          vi: 'Không có gì thay đổi, vì trong vòng 20\u00a0ms thì thứ tự không quan trọng',
        },
      },
      {
        id: 'weaker',
        text: {
          en: 'The synapse gets weaker, because A came too late to help B fire',
          vi: 'Synapse yếu đi vì A đến quá muộn, không góp phần làm B phát xung',
        },
      },
    ],
    answer: 'weaker',
    explanation: {
      en: 'In classic STDP, the order matters. If A leads B by up to about 20\u00a0ms, the connection gets stronger; if B leads A, it gets weaker.',
      vi: 'Theo STDP kinh điển, thứ tự rất quan trọng. A phát xung trước B trong khoảng 20\u00a0ms thì kết nối mạnh lên, còn B phát trước A thì kết nối yếu đi.',
    },
  },
  {
    id: 'cl-dopamine-expected',
    chapterId: 'connections-learning',
    sceneId: 'dopamine-prediction-error',
    phaseId: 'predicted',
    prompt: {
      en: 'A monkey has learned that a light always comes before a drop of juice. What does its midbrain dopamine neuron do when the juice arrives as announced?',
      vi: 'Con khỉ đã học được rằng đèn sáng là sắp có giọt nước quả. Khi nước quả tới đúng như đã báo, neuron dopamine ở não giữa của nó phản ứng ra sao?',
    },
    options: [
      {
        id: 'big-burst',
        text: {
          en: 'It fires a bigger burst because the juice tastes just as good',
          vi: 'Neuron phát xung còn mạnh hơn vì nước quả vẫn ngon như cũ',
        },
      },
      {
        id: 'falls-silent',
        text: {
          en: 'It drops below its usual level as soon as the juice arrives',
          vi: 'Neuron phát xung ít hơn mức nền ngay khi nước quả tới',
        },
      },
      {
        id: 'no-reaction',
        text: {
          en: 'It does not react to the juice, because the reward was no surprise',
          vi: 'Neuron không phản ứng với nước quả, vì phần thưởng không còn bất ngờ',
        },
      },
      {
        id: 'ignores-light',
        text: {
          en: 'It ignores the light and reacts only to random sounds',
          vi: 'Neuron bỏ qua ánh đèn và chỉ phản ứng với âm thanh ngẫu nhiên',
        },
      },
    ],
    answer: 'no-reaction',
    explanation: {
      en: 'Once the light predicts the juice, the burst shifts to the light. Juice that arrives right on time is exactly what was predicted, so the neuron does not react.',
      vi: 'Khi đèn đã báo trước nước quả, loạt xung chuyển sang lúc đèn sáng. Nước quả tới đúng như dự đoán thì không có gì bất ngờ, nên neuron không phản ứng.',
    },
  },
]);

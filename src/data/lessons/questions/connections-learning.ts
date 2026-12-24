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
      en: 'An impulse arrives at the axon terminal. What happens right before vesicles fuse with the membrane and release neurotransmitter?',
      vi: 'Một xung điện vừa tới đầu tận cùng sợi trục. Điều gì xảy ra ngay trước khi các túi synapse hoà vào màng và thả chất dẫn truyền?',
    },
    options: [
      {
        id: 'reuptake',
        text: {
          en: 'The astrocyte absorbs all neurotransmitter molecules from the cleft',
          vi: 'Tế bào hình sao hút sạch mọi phân tử chất dẫn truyền ở khe',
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
          en: 'The electrical impulse jumps directly across the synaptic cleft',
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
      en: 'The impulse cannot jump the gap. Its voltage change opens Ca²⁺ channels, and incoming Ca²⁺ makes vesicles fuse with the membrane and release neurotransmitter.',
      vi: 'Xung điện không tự vượt qua khe hở được. Nó làm mở kênh Ca²⁺, và Ca²⁺ đi vào khiến các túi synapse hoà vào màng để thả chất dẫn truyền.',
    },
  },
  {
    id: 'cl-ei-balance',
    chapterId: 'connections-learning',
    sceneId: 'excitation-inhibition',
    phaseId: 'balance',
    prompt: {
      en: 'Three excitatory inputs together are just enough to make a neuron fire. What happens when an inhibitory input arrives with them at the same time?',
      vi: 'Ba đầu vào kích thích cùng lúc vừa đủ làm một neuron phát xung. Chuyện gì xảy ra nếu có thêm một đầu vào ức chế tới đúng lúc đó?',
    },
    options: [
      {
        id: 'fires-twice',
        text: {
          en: 'The neuron fires twice as strongly because four inputs arrived',
          vi: 'Neuron phát xung mạnh gấp đôi vì nhận tới bốn tín hiệu cùng lúc',
        },
      },
      {
        id: 'stays-below',
        text: {
          en: 'The total stays below the threshold, so the neuron does not fire',
          vi: 'Tổng điện thế nằm dưới ngưỡng nên neuron không phát xung',
        },
      },
      {
        id: 'ignores-inhib',
        text: {
          en: 'The inhibitory input is ignored once excitatory signals add up',
          vi: 'Tín hiệu ức chế bị bỏ qua khi các tín hiệu kích thích đã cộng dồn',
        },
      },
      {
        id: 'fires-backwards',
        text: {
          en: 'The neuron sends an action potential back to the three inputs',
          vi: 'Neuron gửi một xung ngược trở lại cho cả ba đầu vào kia',
        },
      },
    ],
    answer: 'stays-below',
    explanation: {
      en: 'Inhibitory inputs push the voltage down, away from the threshold. Added together with the three excitatory inputs, the total stays below −55 mV.',
      vi: 'Đầu vào ức chế kéo điện thế xuống, ra xa ngưỡng. Khi cộng cùng ba tín hiệu kích thích, tổng không tới ngưỡng nên neuron không phát xung.',
    },
  },
  {
    id: 'cl-ltp-ltd',
    chapterId: 'connections-learning',
    sceneId: 'ltp-ltd',
    phaseId: 'insertion',
    prompt: {
      en: 'How does the dendritic spine change differently during strong activity (LTP) compared with long, weak activity (LTD)?',
      vi: 'Gai nhánh thay đổi khác nhau thế nào giữa hoạt động mạnh (LTP) và hoạt động yếu kéo dài (LTD)?',
    },
    options: [
      {
        id: 'adds-vs-removes',
        text: {
          en: 'Strong activity adds more AMPA receptors; long, weak activity removes some',
          vi: 'Hoạt động mạnh đưa thêm thụ thể AMPA lên màng; hoạt động yếu kéo dài rút bớt đi',
        },
      },
      {
        id: 'removes-nmda',
        text: {
          en: 'Strong activity removes all NMDA receptors and blocks glutamate completely',
          vi: 'Hoạt động mạnh rút sạch thụ thể NMDA và chặn hoàn toàn chất glutamate',
        },
      },
      {
        id: 'same-mg',
        text: {
          en: 'Both keep Mg²⁺ locked inside NMDA receptors so Ca²⁺ never enters',
          vi: 'Cả hai đều giữ Mg²⁺ bịt kín thụ thể NMDA nên Ca²⁺ không bao giờ vào được',
        },
      },
      {
        id: 'switches-cell',
        text: {
          en: 'Strong activity turns the spine into a myelinated axon segment',
          vi: 'Hoạt động mạnh biến gai nhánh thành một đoạn sợi trục có myelin',
        },
      },
    ],
    answer: 'adds-vs-removes',
    explanation: {
      en: 'Strong activity pushes Mg²⁺ out of NMDA receptors, lets in lots of Ca²⁺, and adds AMPA receptors for a bigger response. Long, weak activity lets in little Ca²⁺ and removes some AMPA receptors.',
      vi: 'Hoạt động mạnh đẩy Mg²⁺ ra khỏi NMDA, cho nhiều Ca²⁺ vào và thêm thụ thể AMPA để đáp ứng lớn hơn. Hoạt động yếu kéo dài chỉ cho ít Ca²⁺ vào và rút bớt thụ thể AMPA.',
    },
  },
  {
    id: 'cl-stdp-order',
    chapterId: 'connections-learning',
    sceneId: 'hebbian-stdp',
    phaseId: 'after',
    prompt: {
      en: 'Neuron A sends signals to neuron B. In the classic STDP rule, what happens if B fires first and A fires 10 ms later?',
      vi: 'Neuron A gửi tín hiệu cho neuron B. Theo quy tắc STDP kinh điển, chuyện gì xảy ra nếu B phát xung trước rồi 10 ms sau A mới phát?',
    },
    options: [
      {
        id: 'stronger',
        text: {
          en: 'The synapse grows stronger because both neurons fired close together',
          vi: 'Synapse mạnh lên vì hai neuron vẫn phát xung khá sát nhau',
        },
      },
      {
        id: 'no-change',
        text: {
          en: 'Order never matters as long as the gap is under 20 ms',
          vi: 'Thứ tự không quan trọng miễn là khoảng cách dưới 20 ms',
        },
      },
      {
        id: 'weaker',
        text: {
          en: 'The synapse gets weaker because A arrived too late to help B fire',
          vi: 'Synapse yếu đi vì A đến quá muộn, không góp phần làm B phát xung',
        },
      },
    ],
    answer: 'weaker',
    explanation: {
      en: 'In classic STDP, timing order matters: A leading B by up to about 20 ms strengthens the link, while B leading A weakens it.',
      vi: 'Ở STDP kinh điển, thứ tự rất quan trọng: A phát xung trước B tới khoảng 20 ms làm mối nối mạnh lên, còn B đi trước A thì làm nó yếu đi.',
    },
  },
  {
    id: 'cl-dopamine-expected',
    chapterId: 'connections-learning',
    sceneId: 'dopamine-prediction-error',
    phaseId: 'predicted',
    prompt: {
      en: 'After a monkey learns that a light always comes before a drop of juice, what does its midbrain dopamine neuron do when the announced juice arrives as predicted?',
      vi: 'Sau khi con khỉ học được rằng ánh đèn luôn báo trước giọt nước quả, neuron dopamine ở não giữa phản ứng ra sao khi nước quả tới đúng như đã báo?',
    },
    options: [
      {
        id: 'big-burst',
        text: {
          en: 'It fires a bigger burst because the juice tastes just as good',
          vi: 'Nó phát xung mạnh hơn nữa vì nước quả vẫn ngon như cũ',
        },
      },
      {
        id: 'falls-silent',
        text: {
          en: 'It drops below its usual level as soon as the juice arrives',
          vi: 'Nó lặng xuống thấp hơn mức nền ngay khi nước quả tới nơi',
        },
      },
      {
        id: 'no-reaction',
        text: {
          en: 'It does not react to the juice, because the reward was no surprise',
          vi: 'Nó không còn phản ứng với nước quả nữa vì phần thưởng không bất ngờ',
        },
      },
      {
        id: 'ignores-light',
        text: {
          en: 'It ignores the light and reacts only to random sounds',
          vi: 'Nó bỏ qua ánh đèn và chỉ phản ứng với những âm thanh ngẫu nhiên',
        },
      },
    ],
    answer: 'no-reaction',
    explanation: {
      en: 'Once the light predicts the juice, the burst shifts to the light. When the juice arrives right on time, it matches what was predicted, so the neuron does not react.',
      vi: 'Khi ánh đèn đã báo trước nước quả, loạt xung chuyển sang lúc đèn sáng. Nước quả tới đúng như dự đoán thì không có bất ngờ nên neuron không phản ứng.',
    },
  },
]);

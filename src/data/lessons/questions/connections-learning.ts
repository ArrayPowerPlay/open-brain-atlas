/**
 * Questions about Chapter 2 ("Connections and learning"), two or three for each lesson, in teaching order.
 * Every fact and explanation comes from the steps, the notes or the article of the lesson that the question names.
 * The end of the chapter asks a few of them; the quiz mode "Review the lessons" uses them all.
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
    id: 'cl-receptor-opens',
    chapterId: 'connections-learning',
    sceneId: 'synapse',
    phaseId: 'response',
    prompt: {
      en: 'In this lesson, neurotransmitter crosses the gap and docks on the receptors of the next neuron. What happens then?',
      vi: 'Trong bài này, chất dẫn truyền trôi qua khe rồi gắn vào thụ thể của neuron kế tiếp. Chuyện gì xảy ra sau đó?',
    },
    options: [
      {
        id: 'always-fires',
        text: {
          en: 'Every docked molecule makes the next neuron fire once',
          vi: 'Cứ một phân tử gắn vào là neuron kế tiếp phát xung một lần',
        },
      },
      {
        id: 'closer',
        text: {
          en: 'Na⁺ flows in and nudges the next neuron closer to firing',
          vi: 'Na⁺ đi vào, đẩy neuron kế tiếp tới gần mức phát xung hơn',
        },
      },
      {
        id: 'close',
        text: {
          en: 'The receptors shut, so that no ions can get in',
          vi: 'Thụ thể đóng lại, không cho ion nào đi vào',
        },
      },
      {
        id: 'into-cell',
        text: {
          en: 'The molecules slip inside and travel on to the cell body',
          vi: 'Các phân tử chui vào trong rồi đi tiếp tới thân tế bào',
        },
      },
    ],
    answer: 'closer',
    explanation: {
      en: 'These receptors are also channels, and docking opens them. The Na⁺ that flows in only brings the neuron closer to firing; one small push is rarely enough.',
      vi: 'Thụ thể ở đây cũng là kênh, có phân tử gắn vào thì mở. Na⁺ đi vào chỉ đẩy neuron tới gần mức phát xung hơn; một cú đẩy nhỏ thường chưa đủ.',
    },
  },
  {
    id: 'cl-synapse-cleanup',
    chapterId: 'connections-learning',
    sceneId: 'synapse',
    phaseId: 'cleanup',
    prompt: {
      en: 'The message has crossed the synapse. What happens to the neurotransmitter that is still in the gap?',
      vi: 'Tin đã truyền qua synapse. Phần chất dẫn truyền còn trong khe đi đâu?',
    },
    options: [
      {
        id: 'waits',
        text: {
          en: 'It stays there until the next impulse pushes it across',
          vi: 'Nằm lại đó tới khi xung điện sau đẩy qua',
        },
      },
      {
        id: 'becomes-impulse',
        text: {
          en: 'It turns back into an electrical impulse',
          vi: 'Biến trở lại thành xung điện',
        },
      },
      {
        id: 'reuptake',
        text: {
          en: 'The terminal takes some back, and an astrocyte clears the rest',
          vi: 'Đầu tận cùng thu về một phần, tế bào hình sao dọn phần còn lại',
        },
      },
      {
        id: 'spreads',
        text: {
          en: 'It moves on through the whole brain with the blood',
          vi: 'Theo máu đi tiếp khắp bộ não',
        },
      },
    ],
    answer: 'reuptake',
    explanation: {
      en: 'At this synapse, the terminal takes some molecules back (reuptake) and the astrocyte beside it clears the rest. At other synapses, enzymes break the chemical down.',
      vi: 'Ở synapse này, đầu tận cùng thu về một phần (tái hấp thu), tế bào hình sao ở cạnh dọn phần còn lại. Ở synapse khác, có khi enzyme phân huỷ chất dẫn truyền.',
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
    id: 'cl-summation',
    chapterId: 'connections-learning',
    sceneId: 'excitation-inhibition',
    phaseId: 'summation',
    prompt: {
      en: 'One excitatory input raises the voltage a little, but the effect soon fades. How can such small effects still make the neuron fire?',
      vi: 'Một đầu vào kích thích chỉ làm điện thế nhích lên một chút rồi tắt dần. Vậy làm sao những tác động nhỏ như thế vẫn khiến neuron phát xung?',
    },
    options: [
      {
        id: 'add-up',
        text: {
          en: 'Several arrive at nearly the same time and add up',
          vi: 'Nhiều tác động tới gần như cùng lúc và cộng dồn lại',
        },
      },
      {
        id: 'grows-alone',
        text: {
          en: 'A single one keeps growing by itself until it reaches the threshold',
          vi: 'Một tác động tự lớn dần lên cho tới khi chạm ngưỡng',
        },
      },
      {
        id: 'inhibition-lifts',
        text: {
          en: 'The inhibitory input joins in and lifts the voltage the rest of the way',
          vi: 'Đầu vào ức chế góp thêm sức, nâng điện thế lên nốt phần còn lại',
        },
      },
      {
        id: 'threshold-falls',
        text: {
          en: 'The threshold sinks with each input',
          vi: 'Có tín hiệu tới là ngưỡng hạ xuống',
        },
      },
    ],
    answer: 'add-up',
    explanation: {
      en: 'When all three excitatory inputs fire at nearly the same time, their small effects add up and pass the threshold. An inhibitory input would push the voltage down instead.',
      vi: 'Khi cả ba đầu vào kích thích gửi tín hiệu gần như cùng lúc, các tác động nhỏ cộng dồn và vượt ngưỡng. Đầu vào ức chế thì ngược lại, kéo điện thế xuống.',
    },
  },
  {
    id: 'cl-glutamate-gaba',
    chapterId: 'connections-learning',
    sceneId: 'neurotransmitters',
    phaseId: 'everywhere',
    prompt: {
      en: 'Two chemicals carry most of the messages in the brain. Which ones, and what do they do?',
      vi: 'Hai chất lo phần lớn việc truyền tin trong não. Đó là hai chất nào, và chúng làm gì?',
    },
    options: [
      {
        id: 'gaba-excites',
        text: {
          en: 'GABA excites, glutamate inhibits',
          vi: 'GABA kích thích, glutamate ức chế',
        },
      },
      {
        id: 'dopamine-serotonin',
        text: {
          en: 'Dopamine excites, serotonin inhibits',
          vi: 'Dopamine kích thích, serotonin ức chế',
        },
      },
      {
        id: 'ach-na',
        text: {
          en: 'Acetylcholine excites, noradrenaline inhibits',
          vi: 'Acetylcholine kích thích, noradrenaline ức chế',
        },
      },
      {
        id: 'glu-excites',
        text: {
          en: 'Glutamate excites, GABA inhibits',
          vi: 'Glutamate kích thích, GABA ức chế',
        },
      },
    ],
    answer: 'glu-excites',
    explanation: {
      en: 'Glutamate excites other neurons, and GABA holds them back. Chemicals such as dopamine and serotonin come from small groups of neurons whose axons reach far.',
      vi: 'Glutamate kích thích neuron khác, còn GABA kìm lại. Những chất như dopamine hay serotonin do vài nhóm neuron nhỏ tiết ra, nhưng sợi trục của chúng vươn rất xa.',
    },
  },
  {
    id: 'cl-same-chemical',
    chapterId: 'connections-learning',
    sceneId: 'neurotransmitters',
    phaseId: 'receptors',
    prompt: {
      en: 'Acetylcholine excites the muscles in your arm but slows your heart. How can one chemical do both?',
      vi: 'Acetylcholine kích thích cơ ở cánh tay nhưng làm tim đập chậm đi. Sao cùng một chất lại làm được cả hai việc?',
    },
    options: [
      {
        id: 'less-heart',
        text: {
          en: 'Less of it reaches the heart',
          vi: 'Lượng tới tim ít hơn',
        },
      },
      {
        id: 'receptors-differ',
        text: {
          en: 'The receptors that catch it are different',
          vi: 'Thụ thể đón nhận ở mỗi nơi một khác',
        },
      },
      {
        id: 'changes',
        text: {
          en: 'On its way to the heart it turns into another chemical',
          vi: 'Trên đường tới tim, chất này biến thành chất khác',
        },
      },
      {
        id: 'brain-decides',
        text: {
          en: 'The heart waits for the brain to say what the chemical means',
          vi: 'Tim đợi não báo chất đó có nghĩa là gì',
        },
      },
    ],
    answer: 'receptors-differ',
    explanation: {
      en: 'What a chemical does depends on the receptor that catches it. The arm muscles and the heart have different receptors for acetylcholine.',
      vi: 'Một chất tác động ra sao còn tuỳ thụ thể đón nhận chất đó. Cơ ở cánh tay và tim có loại thụ thể khác nhau cho acetylcholine.',
    },
  },
  {
    id: 'cl-network-brake',
    chapterId: 'connections-learning',
    sceneId: 'network-firing',
    phaseId: 'brake',
    prompt: {
      en: 'In the network, neurons excite their neighbours, and these excite the next ones. What holds the activity back?',
      vi: 'Trong mạng, neuron kích thích hàng xóm, rồi hàng xóm lại kích thích tiếp. Điều gì kìm hoạt động đó lại?',
    },
    options: [
      {
        id: 'worn-out',
        text: {
          en: 'Each neuron can fire only once and then stays silent',
          vi: 'Mỗi neuron chỉ phát xung được một lần rồi im hẳn',
        },
      },
      {
        id: 'cut',
        text: {
          en: 'The connections between the neurons come apart after each wave',
          vi: 'Kết nối giữa các neuron đứt ra sau mỗi đợt',
        },
      },
      {
        id: 'inhibitory',
        text: {
          en: 'Inhibitory neurons get excited too, and then hold the others back',
          vi: 'Neuron ức chế cũng được kích thích, rồi kìm các neuron khác lại',
        },
      },
      {
        id: 'first-stops',
        text: {
          en: 'The neuron that started it all tells the others to stop',
          vi: 'Neuron khởi đầu ra lệnh cho các neuron khác dừng',
        },
      },
    ],
    answer: 'inhibitory',
    explanation: {
      en: 'Inhibitory neurons are a minority, but they get excited along with the rest. When they fire, they hold the others back for a while, and then those can fire again.',
      vi: 'Neuron ức chế tuy ít nhưng cũng được kích thích cùng các neuron khác. Khi phát xung, chúng kìm các neuron kia lại một lúc, sau đó các neuron ấy lại phát xung được.',
    },
  },
  {
    id: 'cl-network-rhythm',
    chapterId: 'connections-learning',
    sceneId: 'network-firing',
    phaseId: 'rhythm',
    prompt: {
      en: 'After a few rounds, the neurons in the network begin to fire together. Why?',
      vi: 'Sau vài vòng, các neuron trong mạng bắt đầu phát xung cùng nhau. Vì sao?',
    },
    options: [
      {
        id: 'released-together',
        text: {
          en: 'The inhibition wears off for them at about the same time',
          vi: 'Chúng hết bị ức chế gần như cùng lúc',
        },
      },
      {
        id: 'conductor',
        text: {
          en: 'One neuron in the middle is connected to all others and beats time',
          vi: 'Một neuron ở giữa nối với mọi neuron khác và giữ nhịp cho cả mạng',
        },
      },
      {
        id: 'no-inhibition',
        text: {
          en: 'The inhibitory neurons have stopped working for good',
          vi: 'Các neuron ức chế đã ngừng hẳn, không hoạt động nữa',
        },
      },
      {
        id: 'same-speed',
        text: {
          en: 'Every neuron fires at exactly the same speed from the start',
          vi: 'Ngay từ đầu, neuron nào cũng phát xung nhanh y như nhau',
        },
      },
    ],
    answer: 'released-together',
    explanation: {
      en: 'Excitation, inhibition and a pause repeat. Because the neurons are set free at about the same time, they fire at about the same time too. No single neuron has to beat time.',
      vi: 'Kích thích, ức chế, tạm nghỉ rồi lặp lại. Vì được “thả” gần như cùng lúc nên các neuron cũng phát xung gần như cùng lúc, không cần neuron nào đứng ra giữ nhịp.',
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
    id: 'cl-mg-plug',
    chapterId: 'connections-learning',
    sceneId: 'ltp-ltd',
    phaseId: 'strong',
    prompt: {
      en: 'Magnesium (Mg²⁺) plugs the NMDA receptors on a dendritic spine. What pushes the plug out?',
      vi: 'Magiê (Mg²⁺) bịt thụ thể NMDA trên gai nhánh. Điều gì đẩy nút chặn này ra?',
    },
    options: [
      {
        id: 'one-signal',
        text: {
          en: 'A single weak signal, as long as it brings some glutamate',
          vi: 'Chỉ cần một tín hiệu yếu, miễn là có mang theo glutamate',
        },
      },
      {
        id: 'calcium-out',
        text: {
          en: 'Calcium (Ca²⁺) that flows out of the spine',
          vi: 'Canxi (Ca²⁺) từ trong gai nhánh chảy ra',
        },
      },
      {
        id: 'ampa-leave',
        text: {
          en: 'AMPA receptors that leave the membrane and make room',
          vi: 'Thụ thể AMPA rời khỏi màng, nhường chỗ',
        },
      },
      {
        id: 'spine-positive',
        text: {
          en: 'Rapid signals that make the inside of the spine very positive',
          vi: 'Tín hiệu dồn dập làm bên trong gai nhánh dương lên nhiều',
        },
      },
    ],
    answer: 'spine-positive',
    explanation: {
      en: 'When signals come thick and fast, the inside of the spine turns so positive that Mg²⁺ is pushed out. Then a lot of Ca²⁺ can enter, and that starts the strengthening.',
      vi: 'Khi tín hiệu tới dồn dập, bên trong gai nhánh dương lên tới mức đẩy bật Mg²⁺ ra. Lúc đó nhiều Ca²⁺ mới đi vào được và khởi động việc làm synapse mạnh lên.',
    },
  },
  {
    id: 'cl-why-weaken',
    chapterId: 'connections-learning',
    sceneId: 'ltp-ltd',
    phaseId: 'weaker',
    prompt: {
      en: 'Synapses can also become weaker (LTD). Why is that useful?',
      vi: 'Synapse cũng có thể yếu đi (LTD). Điều đó có ích gì?',
    },
    options: [
      {
        id: 'repairs',
        text: {
          en: 'It repairs synapses that were damaged by strong signals',
          vi: 'Để sửa các synapse bị tín hiệu mạnh làm hỏng',
        },
      },
      {
        id: 'keeps-learning',
        text: {
          en: 'Synapses do not get stuck at full strength, so learning can go on',
          vi: 'Synapse không bị kẹt ở mức mạnh nhất, nên ta vẫn học tiếp được',
        },
      },
      {
        id: 'saves-myelin',
        text: {
          en: 'It frees up myelin, which the neuron can use on other axons',
          vi: 'Để dành myelin cho neuron dùng ở các sợi trục khác',
        },
      },
      {
        id: 'erases',
        text: {
          en: 'It wipes out everything learned that day, to start afresh',
          vi: 'Để xoá sạch những gì đã học trong ngày và bắt đầu lại',
        },
      },
    ],
    answer: 'keeps-learning',
    explanation: {
      en: 'If synapses could only get stronger, they would end up stuck at full strength. Weakening some of them leaves room for further learning; it is not damage.',
      vi: 'Nếu chỉ biết mạnh lên, synapse sẽ kẹt ở mức mạnh nhất. Yếu bớt đi thì còn chỗ để học tiếp; đó không phải là hư hại.',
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
    id: 'cl-stdp-not-everywhere',
    chapterId: 'connections-learning',
    sceneId: 'hebbian-stdp',
    phaseId: 'variety',
    prompt: {
      en: 'The STDP rule says that the order of two spikes decides whether a synapse gets stronger or weaker. Does it hold for every synapse?',
      vi: 'Theo quy tắc STDP, thứ tự hai xung quyết định synapse mạnh lên hay yếu đi. Synapse nào cũng theo quy tắc này sao?',
    },
    options: [
      {
        id: 'yes-all',
        text: {
          en: 'Yes, all synapses in the brain follow it in the same way',
          vi: 'Đúng, mọi synapse trong não đều theo y như vậy',
        },
      },
      {
        id: 'yes-if-close',
        text: {
          en: 'Yes, as long as the two neurons are close neighbours',
          vi: 'Đúng, miễn là hai neuron nằm sát nhau',
        },
      },
      {
        id: 'no-varied',
        text: {
          en: 'No, some do the opposite, and at some timing hardly counts',
          vi: 'Không, có synapse làm ngược lại, có nơi thời điểm gần như không quan trọng',
        },
      },
      {
        id: 'no-just-idea',
        text: {
          en: 'No, it has never been seen in any real synapse at all',
          vi: 'Không, chưa ai từng thấy điều này ở một synapse thật nào',
        },
      },
    ],
    answer: 'no-varied',
    explanation: {
      en: 'Some synapses follow the opposite rule. It also matters how often the neurons fire and where the synapse sits, and sometimes timing hardly counts.',
      vi: 'Có synapse theo quy tắc ngược lại. Neuron phát xung dày hay thưa và synapse nằm ở đâu cũng quan trọng, và đôi khi thời điểm gần như không ảnh hưởng gì.',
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
  {
    id: 'cl-dopamine-omission',
    chapterId: 'connections-learning',
    sceneId: 'dopamine-prediction-error',
    phaseId: 'omission',
    prompt: {
      en: 'The monkey has learned that the light announces juice. Now the light comes on, but no juice follows. What does the dopamine neuron do when the juice was due?',
      vi: 'Con khỉ đã học được rằng đèn sáng là sắp có nước quả. Lần này đèn sáng mà không có nước quả. Đúng lúc đáng lẽ phải có, neuron dopamine phản ứng ra sao?',
    },
    options: [
      {
        id: 'drops',
        text: {
          en: 'It fires less than usual',
          vi: 'Phát xung ít hơn bình thường',
        },
      },
      {
        id: 'burst',
        text: {
          en: 'It fires a burst',
          vi: 'Phát một loạt xung',
        },
      },
      {
        id: 'unchanged',
        text: {
          en: 'It keeps firing as usual, as if nothing were missing',
          vi: 'Vẫn phát xung như thường, coi như không thiếu gì',
        },
      },
      {
        id: 'repeat-light',
        text: {
          en: 'It repeats the burst that it gave for the light',
          vi: 'Lặp lại loạt xung đã phát lúc đèn sáng',
        },
      },
    ],
    answer: 'drops',
    explanation: {
      en: 'No juice is worse than predicted, and firing drops below its usual level just when the juice was due.',
      vi: 'Không có nước quả tức là kém hơn dự đoán, nên đúng lúc đáng lẽ phải có, neuron phát xung ít hơn mức bình thường.',
    },
  },
  {
    id: 'cl-dopamine-meaning',
    chapterId: 'connections-learning',
    sceneId: 'dopamine-prediction-error',
    phaseId: 'error',
    prompt: {
      en: 'Think of the unexpected juice, the expected juice and the missing juice together. What does this dopamine neuron seem to report?',
      vi: 'Ghép cả ba lần lại: nước quả bất ngờ, nước quả đã báo trước và nước quả không tới. Neuron dopamine này có vẻ báo điều gì?',
    },
    options: [
      {
        id: 'pleasure',
        text: {
          en: 'How good the juice tastes',
          vi: 'Nước quả ngon tới mức nào',
        },
      },
      {
        id: 'amount',
        text: {
          en: 'How much juice the monkey has drunk so far',
          vi: 'Con khỉ đã uống bao nhiêu nước quả',
        },
      },
      {
        id: 'light',
        text: {
          en: 'How bright the light is',
          vi: 'Ánh đèn sáng tới mức nào',
        },
      },
      {
        id: 'gap',
        text: {
          en: 'How far the reward differs from what was predicted',
          vi: 'Phần thưởng chênh bao nhiêu so với dự đoán',
        },
      },
    ],
    answer: 'gap',
    explanation: {
      en: 'Better than predicted brings a burst, exactly as predicted no reaction, worse than predicted a drop. So the signal is not simply pleasure.',
      vi: 'Tốt hơn dự đoán thì có loạt xung, đúng như dự đoán thì không phản ứng, kém hơn dự đoán thì phát xung ít đi. Vậy tín hiệu này không đơn giản là khoái cảm.',
    },
  },
]);

/**
 * Five chapter-end understanding questions for Chapter 1 ("Brain cells").
 * Every fact and explanation is grounded strictly in the text of:
 * neuron-anatomy.ts, action-potential.ts, and myelin.ts.
 */
import { defineChapterQuestions } from './schema.ts';

export const brainCellsQuestions = defineChapterQuestions([
  {
    id: 'bc-signal-direction',
    chapterId: 'brain-cells',
    sceneId: 'neuron-anatomy',
    phaseId: 'signal',
    prompt: {
      en: 'When a signal passes all the way through a neuron, which path does it take?',
      vi: 'Khi một tín hiệu đi trọn qua neuron, nó đi theo thứ tự nào?',
    },
    options: [
      {
        id: 'axon-first',
        text: {
          en: 'Axon terminals → axon → cell body → dendrites',
          vi: 'Đầu tận cùng → sợi trục → thân tế bào → sợi nhánh',
        },
      },
      {
        id: 'dendrites-to-terminals',
        text: {
          en: 'Dendrites → cell body → axon → axon terminals',
          vi: 'Sợi nhánh → thân tế bào → sợi trục → đầu tận cùng',
        },
      },
      {
        id: 'soma-first',
        text: {
          en: 'Cell body → dendrites → axon terminals → axon',
          vi: 'Thân tế bào → sợi nhánh → đầu tận cùng → sợi trục',
        },
      },
      {
        id: 'myelin-first',
        text: {
          en: 'Myelin → nucleus → dendrites → axon terminals',
          vi: 'Bao myelin → nhân → sợi nhánh → đầu tận cùng',
        },
      },
    ],
    answer: 'dendrites-to-terminals',
    explanation: {
      en: 'Incoming signals cross the dendrites and cell body first. At the axon hillock, a new signal starts and runs along the axon to the terminals.',
      vi: 'Tín hiệu nhận được đi qua sợi nhánh và thân tế bào trước. Ở gò sợi trục, một tín hiệu mới bật lên và chạy dọc sợi trục tới đầu tận cùng.',
    },
  },
  {
    id: 'bc-below-threshold',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'stimulus',
    prompt: {
      en: 'A stimulus makes the inside of a resting neuron less negative, from −70 mV to −60 mV, without reaching −55 mV. What happens?',
      vi: 'Một kích thích làm bên trong neuron bớt âm, từ −70 mV lên −60 mV, nhưng chưa chạm −55 mV. Điều gì xảy ra?',
    },
    options: [
      {
        id: 'fires-smaller',
        text: {
          en: 'It fires a smaller action potential that stops halfway',
          vi: 'Neuron phát một xung nhỏ hơn rồi dừng lại giữa chừng',
        },
      },
      {
        id: 'fires-slowly',
        text: {
          en: 'It fires a normal action potential, just more slowly',
          vi: 'Neuron vẫn phát điện thế hoạt động bình thường nhưng chậm hơn',
        },
      },
      {
        id: 'no-fire',
        text: {
          en: 'It does not fire an action potential',
          vi: 'Neuron không phát điện thế hoạt động',
        },
      },
      {
        id: 'na-plugs',
        text: {
          en: 'Na⁺ channels lock themselves immediately',
          vi: 'Các kênh Na⁺ tự khoá ngay lập tức',
        },
      },
    ],
    answer: 'no-fire',
    explanation: {
      en: 'The neuron only fires an action potential when the voltage reaches the threshold, around −55 mV.',
      vi: 'Neuron chỉ phát điện thế hoạt động khi điện thế đạt tới ngưỡng, vào khoảng −55 mV.',
    },
  },
  {
    id: 'bc-na-k-order',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'peak',
    prompt: {
      en: 'Near the peak of an action potential (+30 mV), why does the voltage start falling back down?',
      vi: 'Khi điện thế hoạt động đạt gần đỉnh (+30 mV), vì sao điện thế bắt đầu hạ xuống?',
    },
    options: [
      {
        id: 'na-locks-k-opens',
        text: {
          en: 'Na⁺ channels block themselves and slower K⁺ channels open, letting K⁺ flow out',
          vi: 'Kênh Na⁺ tự khoá và kênh K⁺ chậm hơn bắt đầu mở để K⁺ đi ra ngoài',
        },
      },
      {
        id: 'k-flows-in',
        text: {
          en: 'K⁺ rushes into the neuron and cancels out the Na⁺',
          vi: 'K⁺ ùa vào trong neuron để trung hoà lượng Na⁺',
        },
      },
      {
        id: 'na-leaves-same-channel',
        text: {
          en: 'The same Na⁺ channels push Na⁺ straight back out',
          vi: 'Chính các kênh Na⁺ đẩy ngược Na⁺ trở ra ngoài',
        },
      },
      {
        id: 'pump-only',
        text: {
          en: 'The Na⁺/K⁺ channels both close tightly and stop all ions',
          vi: 'Cả kênh Na⁺ lẫn K⁺ cùng đóng chặt và chặn hết mọi ion',
        },
      },
    ],
    answer: 'na-locks-k-opens',
    explanation: {
      en: 'Near +30 mV, Na⁺ channels block themselves so Na⁺ stops entering. K⁺ channels then open and K⁺ carries positive charge out, making the inside negative again.',
      vi: 'Gần +30 mV, kênh Na⁺ tự khoá nên Na⁺ ngừng vào. Kênh K⁺ mở ra để K⁺ mang điện tích dương đi ra ngoài, giúp bên trong trở lại âm.',
    },
  },
  {
    id: 'bc-slow-k-close',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'hyperpolarization',
    prompt: {
      en: 'Why does the voltage briefly dip below its resting value of −70 mV before recovering?',
      vi: 'Vì sao điện thế màng tụt xuống dưới mức nghỉ −70 mV trong chốc lát trước khi ổn định lại?',
    },
    options: [
      {
        id: 'extra-na-out',
        text: {
          en: 'Too much Na⁺ rushes in a second time after the peak',
          vi: 'Quá nhiều Na⁺ lại ùa vào lần thứ hai sau đỉnh',
        },
      },
      {
        id: 'na-stays-open',
        text: {
          en: 'The resting neuron normally sits below −70 mV when inactive',
          vi: 'Neuron lúc nghỉ bình thường vốn nằm dưới −70 mV',
        },
      },
      {
        id: 'k-closes-slowly',
        text: {
          en: 'K⁺ channels close slowly, so extra K⁺ leaves',
          vi: 'Kênh K⁺ đóng chậm nên K⁺ còn thoát thêm ra ngoài',
        },
      },
    ],
    answer: 'k-closes-slowly',
    explanation: {
      en: 'Because the K⁺ channels close slowly, extra positive K⁺ ions keep leaving for a moment, pushing the voltage briefly below rest.',
      vi: 'Vì kênh K⁺ đóng chậm nên một lượng K⁺ dương vẫn còn thoát thêm ra ngoài, kéo điện thế tạm thời xuống thấp hơn mức nghỉ.',
    },
  },
  {
    id: 'bc-myelin-race',
    chapterId: 'brain-cells',
    sceneId: 'myelin',
    phaseId: 'race',
    prompt: {
      en: 'Two axons have the exact same width, one bare and one wrapped in myelin. Why does the signal finish first in the wrapped axon?',
      vi: 'Hai sợi trục to bằng nhau, một sợi trần và một sợi bọc myelin. Vì sao tín hiệu tới đích trước ở sợi có myelin?',
    },
    options: [
      {
        id: 'thicker-only',
        text: {
          en: 'Myelin makes the axon thinner, so ions have a shorter way to go',
          vi: 'Myelin làm sợi trục nhỏ đi nên ion có ít quãng đường hơn',
        },
      },
      {
        id: 'only-nodes-fire',
        text: {
          en: 'Under myelin the voltage spreads ahead and only the nodes of Ranvier have to fire',
          vi: 'Dưới lớp myelin điện thế tự lan tới trước, chỉ cần phát xung lại ở các eo Ranvier',
        },
      },
      {
        id: 'vanishes',
        text: {
          en: 'The signal disappears completely under myelin and starts fresh randomly',
          vi: 'Tín hiệu biến mất hẳn dưới myelin rồi tự xuất hiện lại ngẫu nhiên',
        },
      },
      {
        id: 'more-channels',
        text: {
          en: 'The wrapped axon has Na⁺ channels packed everywhere along its length',
          vi: 'Sợi bọc myelin có kênh Na⁺ dày đặc ở mọi đoạn dọc theo sợi',
        },
      },
    ],
    answer: 'only-nodes-fire',
    explanation: {
      en: 'A bare axon must rebuild the signal step by step all along its length. With myelin, only a few gaps (nodes of Ranvier) need to fire and renew it.',
      vi: 'Sợi trục trần phải tạo lại tín hiệu ở từng đoạn một. Với myelin, chỉ vài khe hở (eo Ranvier) cần phát xung để làm tín hiệu mạnh trở lại.',
    },
  },
]);

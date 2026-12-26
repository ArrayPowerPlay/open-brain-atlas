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
      en: 'A signal travels all the way through a neuron. Which path does it take?',
      vi: 'Khi đi trọn một neuron, tín hiệu lần lượt qua những phần nào?',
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
      en: 'Incoming signals cross the dendrites and cell body first. At the axon hillock, where the axon begins, a new signal starts and runs along the axon to the terminals.',
      vi: 'Tín hiệu nhận được đi qua sợi nhánh và thân tế bào trước. Ở gò sợi trục, nơi sợi trục bắt đầu, một tín hiệu mới bật lên và chạy dọc sợi trục tới đầu tận cùng.',
    },
  },
  {
    id: 'bc-below-threshold',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'stimulus',
    prompt: {
      en: 'A stimulus makes the inside of a resting neuron less negative, from −70\u00a0mV to −60\u00a0mV, but it does not reach −55\u00a0mV. What happens?',
      vi: 'Một kích thích làm bên trong neuron bớt âm, từ −70\u00a0mV lên −60\u00a0mV, nhưng chưa tới −55\u00a0mV. Chuyện gì xảy ra?',
    },
    options: [
      {
        id: 'fires-smaller',
        text: {
          en: 'It fires a smaller action potential that stops halfway',
          vi: 'Neuron phát một xung nhỏ hơn rồi dừng giữa chừng',
        },
      },
      {
        id: 'fires-slowly',
        text: {
          en: 'It fires a normal action potential, just more slowly',
          vi: 'Neuron vẫn phát điện thế hoạt động như thường, chỉ chậm hơn',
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
          en: 'Its Na⁺ channels lock themselves immediately',
          vi: 'Các kênh Na⁺ tự khoá ngay lập tức',
        },
      },
    ],
    answer: 'no-fire',
    explanation: {
      en: 'A neuron fires an action potential only when the voltage reaches the threshold, around −55\u00a0mV.',
      vi: 'Chỉ khi điện thế lên tới ngưỡng, khoảng −55\u00a0mV, neuron mới phát điện thế hoạt động.',
    },
  },
  {
    id: 'bc-na-k-order',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'peak',
    prompt: {
      en: 'Near the peak of an action potential (+30\u00a0mV), why does the voltage start to fall?',
      vi: 'Khi điện thế hoạt động gần tới đỉnh (+30\u00a0mV), vì sao điện thế bắt đầu hạ xuống?',
    },
    options: [
      {
        id: 'na-locks-k-opens',
        text: {
          en: 'Na⁺ channels block themselves, and slower K⁺ channels open and let K⁺ flow out',
          vi: 'Kênh Na⁺ tự khoá, còn kênh K⁺ chậm hơn giờ mới mở cho K⁺ đi ra',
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
          vi: 'Chính các kênh Na⁺ đẩy ngược Na⁺ trở ra',
        },
      },
      {
        id: 'pump-only',
        text: {
          en: 'Na⁺ and K⁺ channels all close tightly and stop every ion from crossing',
          vi: 'Kênh Na⁺ và kênh K⁺ cùng đóng chặt, không cho ion nào đi qua',
        },
      },
    ],
    answer: 'na-locks-k-opens',
    explanation: {
      en: 'Near +30\u00a0mV, the Na⁺ channels block themselves, so Na⁺ stops coming in. Then the K⁺ channels open and K⁺ carries positive charge out, which makes the inside negative again.',
      vi: 'Gần +30\u00a0mV, kênh Na⁺ tự khoá nên Na⁺ ngừng vào. Rồi kênh K⁺ mở, K⁺ mang điện tích dương ra ngoài, làm bên trong trở lại âm.',
    },
  },
  {
    id: 'bc-slow-k-close',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'hyperpolarization',
    prompt: {
      en: 'Before it recovers, the voltage briefly dips below its resting value of −70\u00a0mV. Why?',
      vi: 'Trước khi ổn định lại, điện thế tụt xuống dưới mức nghỉ −70\u00a0mV trong chốc lát. Vì sao?',
    },
    options: [
      {
        id: 'extra-na-out',
        text: {
          en: 'Too much Na⁺ rushes in a second time after the peak',
          vi: 'Sau đỉnh, Na⁺ lại ùa vào quá nhiều lần thứ hai',
        },
      },
      {
        id: 'na-stays-open',
        text: {
          en: 'A resting neuron normally sits below −70\u00a0mV anyway',
          vi: 'Lúc nghỉ, neuron vốn đã nằm dưới −70\u00a0mV',
        },
      },
      {
        id: 'k-closes-slowly',
        text: {
          en: 'K⁺ channels close slowly, so extra K⁺ leaves',
          vi: 'Kênh K⁺ đóng chậm nên K⁺ còn thoát ra thêm',
        },
      },
    ],
    answer: 'k-closes-slowly',
    explanation: {
      en: 'The K⁺ channels are slow to close, so positive K⁺ ions keep leaving for a moment longer. That pushes the voltage briefly below its resting level.',
      vi: 'Vì kênh K⁺ đóng chậm, một lượng K⁺ mang điện dương còn thoát ra thêm, kéo điện thế tạm thời xuống thấp hơn mức nghỉ.',
    },
  },
  {
    id: 'bc-myelin-race',
    chapterId: 'brain-cells',
    sceneId: 'myelin',
    phaseId: 'race',
    prompt: {
      en: 'Two axons are equally thick, one bare and one wrapped in myelin. Why does the signal reach the end first in the wrapped one?',
      vi: 'Hai sợi trục to bằng nhau, một sợi trần và một sợi bọc myelin. Vì sao tín hiệu tới đích trước ở sợi có myelin?',
    },
    options: [
      {
        id: 'thicker-only',
        text: {
          en: 'Myelin makes the axon thinner, so the ions have less far to go',
          vi: 'Myelin làm sợi trục nhỏ đi nên ion phải đi ít hơn',
        },
      },
      {
        id: 'only-nodes-fire',
        text: {
          en: 'Under the myelin the voltage spreads ahead, and only the nodes of Ranvier have to fire',
          vi: 'Dưới lớp myelin, điện thế lan tới trước, chỉ các eo Ranvier cần phát xung',
        },
      },
      {
        id: 'vanishes',
        text: {
          en: 'The signal vanishes under the myelin and reappears at a random spot further on',
          vi: 'Tín hiệu biến mất dưới lớp myelin rồi hiện ra ở một chỗ ngẫu nhiên phía trước',
        },
      },
      {
        id: 'more-channels',
        text: {
          en: 'The wrapped axon has Na⁺ channels packed tightly along its whole length',
          vi: 'Sợi bọc myelin có kênh Na⁺ nằm dày đặc suốt chiều dài của sợi',
        },
      },
    ],
    answer: 'only-nodes-fire',
    explanation: {
      en: 'A bare axon must rebuild the signal step by step along its whole length. With myelin, only the few gaps (nodes of Ranvier) need to fire and renew it.',
      vi: 'Sợi trục trần phải tạo lại tín hiệu ở từng đoạn một. Khi có myelin, chỉ vài khe hở (eo Ranvier) cần phát xung để tín hiệu mạnh trở lại.',
    },
  },
]);

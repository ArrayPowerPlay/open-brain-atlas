/**
 * Questions about Chapter 1 ("Brain cells"), two or three for each lesson, in teaching order.
 * Every fact and explanation comes from the steps, the notes or the article of the lesson that the question names.
 * The end of the chapter asks a few of them; the quiz mode "Review the lessons" uses them all.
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
    id: 'bc-terminals-release',
    chapterId: 'brain-cells',
    sceneId: 'neuron-anatomy',
    phaseId: 'terminals',
    prompt: {
      en: 'An axon ends in small bulbs. What do they do?',
      vi: 'Cuối sợi trục có các đầu phình nhỏ. Chúng làm gì?',
    },
    options: [
      {
        id: 'make-proteins',
        text: {
          en: 'Make proteins for the whole cell',
          vi: 'Làm ra protein cho cả tế bào',
        },
      },
      {
        id: 'pick-up',
        text: {
          en: 'Pick up signals from other neurons and pass them to the cell body',
          vi: 'Nhận tín hiệu từ các neuron khác rồi đưa về thân tế bào',
        },
      },
      {
        id: 'release',
        text: {
          en: 'Release chemicals that carry the message on',
          vi: 'Thả hoá chất báo tin cho tế bào kế tiếp',
        },
      },
      {
        id: 'insulate',
        text: {
          en: 'Wrap the axon in a fatty layer of insulation',
          vi: 'Quấn một lớp chất béo cách điện quanh sợi trục',
        },
      },
    ],
    answer: 'release',
    explanation: {
      en: 'The bulbs release neurotransmitters, the chemicals that carry the message to the next cell. Picking up signals is mostly the job of the dendrites, and proteins are made in the cell body.',
      vi: 'Các đầu phình này thả chất dẫn truyền thần kinh, loại hoá chất báo tin cho tế bào kế tiếp. Nhận tín hiệu chủ yếu là việc của sợi nhánh, còn protein được làm ra ở thân tế bào.',
    },
  },
  {
    id: 'bc-purkinje-side',
    chapterId: 'brain-cells',
    sceneId: 'neuron-types',
    phaseId: 'purkinje',
    prompt: {
      en: 'Seen from the front, the dendrites of a Purkinje cell in the cerebellum spread like a large fan. What do they look like from the side?',
      vi: 'Nhìn từ phía trước, sợi nhánh của tế bào Purkinje ở tiểu não xoè ra như chiếc quạt lớn. Nhìn từ bên cạnh thì trông thế nào?',
    },
    options: [
      {
        id: 'flat',
        text: {
          en: 'Almost flat',
          vi: 'Gần như phẳng',
        },
      },
      {
        id: 'ball',
        text: {
          en: 'Round like a ball',
          vi: 'Tròn như quả bóng',
        },
      },
      {
        id: 'pyramid',
        text: {
          en: 'Pointed like a pyramid',
          vi: 'Nhọn như hình tháp',
        },
      },
      {
        id: 'fan-again',
        text: {
          en: 'Just as wide as from the front',
          vi: 'Vẫn rộng y như nhìn từ phía trước',
        },
      },
    ],
    answer: 'flat',
    explanation: {
      en: 'The fan is wide but very thin, so from the side it is almost flat. It is the pyramidal cells of the cortex that have a pyramid-shaped body.',
      vi: 'Chiếc quạt này rộng nhưng rất mỏng, nên nhìn từ bên cạnh gần như phẳng. Thân hình tháp là của tế bào tháp ở vỏ não.',
    },
  },
  {
    id: 'bc-interneuron-role',
    chapterId: 'brain-cells',
    sceneId: 'neuron-types',
    phaseId: 'chain',
    prompt: {
      en: 'A signal goes from the skin to the spinal cord and out to a muscle. What do interneurons do on this path?',
      vi: 'Một tín hiệu đi từ da vào tuỷ sống rồi ra tới cơ. Neuron trung gian làm gì trên đường đi này?',
    },
    options: [
      {
        id: 'detect',
        text: {
          en: 'Detect the touch, right in the skin',
          vi: 'Phát hiện cú chạm ngay ở da',
        },
      },
      {
        id: 'contract',
        text: {
          en: 'Carry the signal out of the spinal cord to the muscle',
          vi: 'Đưa tín hiệu từ tuỷ sống ra tới cơ',
        },
      },
      {
        id: 'wrap',
        text: {
          en: 'Wrap the long fibres so that signals travel faster',
          vi: 'Bọc các sợi dài để tín hiệu chạy nhanh hơn',
        },
      },
      {
        id: 'between',
        text: {
          en: 'Handle incoming signals and pass them on to other neurons',
          vi: 'Xử lý tín hiệu đi vào rồi chuyển tiếp cho neuron khác',
        },
      },
    ],
    answer: 'between',
    explanation: {
      en: 'Interneurons sit between other neurons. Sensory neurons bring the signal in, and motor neurons carry it out to the muscle.',
      vi: 'Neuron trung gian đứng giữa các neuron khác. Đưa tín hiệu vào là neuron cảm giác, đưa tín hiệu ra tới cơ là neuron vận động.',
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
  {
    id: 'bc-axon-width',
    chapterId: 'brain-cells',
    sceneId: 'myelin',
    phaseId: 'speeds',
    prompt: {
      en: 'An axon has no myelin. How much wider would it have to be to carry signals twice as fast?',
      vi: 'Một sợi trục không có myelin phải to lên bao nhiêu thì tín hiệu mới chạy nhanh gấp đôi?',
    },
    options: [
      {
        id: 'twice',
        text: {
          en: 'Twice as wide',
          vi: 'To gấp đôi',
        },
      },
      {
        id: 'four-times',
        text: {
          en: 'Four times as wide',
          vi: 'To gấp bốn',
        },
      },
      {
        id: 'half',
        text: {
          en: 'Half as wide',
          vi: 'Nhỏ đi một nửa',
        },
      },
      {
        id: 'no-effect',
        text: {
          en: 'Width makes no difference to the speed',
          vi: 'To hay nhỏ thì tốc độ vẫn vậy',
        },
      },
    ],
    answer: 'four-times',
    explanation: {
      en: 'Thicker axons are faster, but doubling the speed takes four times the width. Myelin is another way to speed signals up, without such thick fibres.',
      vi: 'Sợi trục to hơn thì nhanh hơn, nhưng muốn nhanh gấp đôi phải to gấp bốn. Myelin là một cách khác để tăng tốc mà sợi không cần to đến vậy.',
    },
  },
  {
    id: 'bc-glia-number',
    chapterId: 'brain-cells',
    sceneId: 'glia',
    phaseId: 'overview',
    prompt: {
      en: 'Glia are the brain’s other cells, besides neurons. In the whole brain, how many are there?',
      vi: 'Ngoài neuron, não còn có tế bào thần kinh đệm. Tính cả bộ não thì có bao nhiêu tế bào này?',
    },
    options: [
      {
        id: 'ten-times',
        text: {
          en: 'About ten times as many as neurons',
          vi: 'Nhiều gấp khoảng mười lần neuron',
        },
      },
      {
        id: 'few',
        text: {
          en: 'Only a few, scattered between the neurons',
          vi: 'Chỉ một ít, nằm rải rác giữa các neuron',
        },
      },
      {
        id: 'about-equal',
        text: {
          en: 'Roughly as many as neurons',
          vi: 'Xấp xỉ số neuron',
        },
      },
    ],
    answer: 'about-equal',
    explanation: {
      en: 'Overall there are roughly as many glia as neurons, though the ratio differs a lot from one region to another.',
      vi: 'Tính cả bộ não, số tế bào thần kinh đệm xấp xỉ số neuron. Tỉ lệ này ở mỗi vùng một khác.',
    },
  },
  {
    id: 'bc-astrocyte-synapse',
    chapterId: 'brain-cells',
    sceneId: 'glia',
    phaseId: 'synapse-wrap',
    prompt: {
      en: 'A synapse has just passed on its message, and some messenger chemicals are left over. Which cells can wrap around the synapse and take them up?',
      vi: 'Một synapse vừa truyền tin xong, còn sót lại ít hoá chất truyền tin. Tế bào nào có thể ôm quanh synapse và thu lại số hoá chất này?',
    },
    options: [
      {
        id: 'oligodendrocytes',
        text: {
          en: 'Oligodendrocytes',
          vi: 'Tế bào ít nhánh',
        },
      },
      {
        id: 'astrocytes',
        text: {
          en: 'Astrocytes',
          vi: 'Tế bào hình sao',
        },
      },
      {
        id: 'purkinje',
        text: {
          en: 'Purkinje cells',
          vi: 'Tế bào Purkinje',
        },
      },
      {
        id: 'sensory',
        text: {
          en: 'Sensory neurons',
          vi: 'Neuron cảm giác',
        },
      },
    ],
    answer: 'astrocytes',
    explanation: {
      en: 'Fine branches of an astrocyte can wrap around a synapse and take up leftover messenger chemicals. Oligodendrocytes are glia as well, but they wrap axons in myelin.',
      vi: 'Các nhánh mảnh của tế bào hình sao có thể ôm quanh synapse và thu lại hoá chất còn sót. Tế bào ít nhánh cũng là tế bào thần kinh đệm, nhưng loại này quấn myelin quanh sợi trục.',
    },
  },
  {
    id: 'bc-microglia-damage',
    chapterId: 'brain-cells',
    sceneId: 'glia',
    phaseId: 'microglia',
    prompt: {
      en: 'Some brain tissue gets damaged. What do microglia do?',
      vi: 'Một chỗ trong não bị tổn thương. Vi bào đệm làm gì?',
    },
    options: [
      {
        id: 'swallow',
        text: {
          en: 'They move in and swallow the debris',
          vi: 'Tìm tới và nuốt các mảnh vụn',
        },
      },
      {
        id: 'become-neurons',
        text: {
          en: 'They turn into new neurons',
          vi: 'Biến thành neuron mới',
        },
      },
      {
        id: 'new-myelin',
        text: {
          en: 'They wrap the torn axons in a new layer of myelin',
          vi: 'Quấn lớp myelin mới quanh các sợi trục bị đứt',
        },
      },
      {
        id: 'carry-signals',
        text: {
          en: 'They carry the signals until the neurons have recovered',
          vi: 'Truyền tín hiệu thay cho tới khi neuron hồi phục',
        },
      },
    ],
    answer: 'swallow',
    explanation: {
      en: 'Microglia are immune cells that live in the brain. They move to damaged places and swallow the debris.',
      vi: 'Vi bào đệm là tế bào miễn dịch sống ngay trong não. Khi mô bị tổn thương, chúng tìm tới và nuốt các mảnh vụn.',
    },
  },
]);

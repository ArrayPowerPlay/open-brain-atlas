/**
 * Article of the lesson "Who fires first? (Hebb, STDP)". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import { LTP_50_YEARS, LTP_ACCIDENT, PLASTICITY_OVER_SECONDS, STDP_AND_CALCIUM, STDP_IN_CULTURE, STIMULUS_TIMING } from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'order',
      title: { en: 'First the lightning, then the thunder', vi: 'Chớp trước, sấm sau' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You see a flash of lightning and brace yourself for the thunder. When you hear thunder, you do not brace yourself for the lightning. Order matters: what comes first may be a cause, or at least a warning. What comes afterwards cannot be.',
            vi: 'Thấy chớp loé, bạn chờ nghe tiếng sấm. Nhưng nghe sấm rồi thì chẳng ai chờ tia chớp của tiếng sấm ấy nữa. Thứ tự rất quan trọng: chuyện xảy ra trước có thể là nguyên nhân, hoặc ít nhất là dấu hiệu báo trước. Chuyện xảy ra sau thì không thể.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The psychologist Donald Hebb built a similar thought into an idea about neurons, published in 1949. He reached it by reasoning, not by measuring synapses. A connection should grow stronger, he wrote, when one cell repeatedly takes part in making another fire. To take part, a cell has to be active slightly earlier. The catchy slogan about firing and wiring together is a later summary, and it loses that detail.',
            vi: 'Nhà tâm lý học Donald Hebb đưa một ý tương tự vào giả thuyết về neuron, công bố năm 1949. Ông suy luận ra chứ không đo synapse nào. Theo ông, kết nối sẽ mạnh lên khi một tế bào nhiều lần góp phần làm tế bào khác phát xung. Mà muốn góp phần thì phải hoạt động sớm hơn một chút. Câu khẩu hiệu “cùng phát xung” quen thuộc là cách tóm tắt có sau này, và đã làm rơi mất chi tiết ấy.',
          },
        },
      ],
      sources: ['neuronal-dynamics-hebb', LTP_ACCIDENT],
    },
    {
      id: 'dish',
      title: { en: 'Two neurons in a dish', vi: 'Hai neuron trong đĩa nuôi' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'To test the role of order, you must decide exactly when each of two connected neurons fires. By the 1990s, fine electrodes made this possible. In a study published in 1998, Guo-qiang Bi and Mu-ming Poo grew neurons from the hippocampus of rats in a dish and made pairs of them fire again and again, sometimes one first, sometimes the other.',
            vi: 'Muốn kiểm tra vai trò của thứ tự, phải điều khiển được chính xác lúc nào từng neuron trong một cặp phát xung. Tới thập niên 1990, các điện cực rất nhỏ cho phép làm điều đó. Trong một nghiên cứu công bố năm 1998, Guo-qiang Bi và Mu-ming Poo nuôi neuron lấy từ hồi hải mã của chuột trong đĩa, rồi cho từng cặp phát xung lặp đi lặp lại, khi thì neuron này trước, khi thì neuron kia trước.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'If the receiving neuron fired within 20\u00a0milliseconds after the signal arrived, the connection became stronger. If it fired within 20\u00a0milliseconds before, the connection became weaker. That is a fiftieth of a second either way: everything hung on who came first. This is called spike-timing-dependent plasticity, or STDP. There was one more surprise: only connections that were fairly weak to begin with grew clearly stronger.',
            vi: 'Nếu neuron nhận phát xung trong vòng 20\u00a0mili giây sau khi có tín hiệu, kết nối mạnh lên. Nếu neuron nhận phát xung trong vòng 20\u00a0mili giây trước đó, kết nối yếu đi. Mỗi phía chỉ là một phần năm mươi giây, và tất cả tuỳ ở chỗ ai tới trước. Kiểu thay đổi tuỳ thời điểm này có tên là STDP. Còn một điều đáng chú ý nữa: chỉ những kết nối lúc đầu còn khá yếu mới mạnh lên rõ rệt.',
          },
        },
      ],
      sources: [STDP_IN_CULTURE, 'neuronal-dynamics-hebb', LTP_50_YEARS],
    },
    {
      id: 'how',
      title: { en: 'How can a synapse tell who was first?', vi: 'Synapse biết ai tới trước bằng cách nào?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'A synapse has no clock. One explanation is that it goes by calcium. When a neuron fires, the pulse does not only race down the axon. It also runs back into the dendrites, where the synapses are. If glutamate, the sender’s neurotransmitter, is already there, tiny gates called NMDA receptors open wide and a lot of calcium comes in: the connection gets stronger.',
            vi: 'Synapse không có đồng hồ. Có một cách giải thích là synapse dựa vào canxi. Khi neuron phát xung, xung điện không chỉ chạy dọc sợi trục mà còn dội ngược vào các sợi nhánh, nơi có synapse. Nếu lúc ấy glutamate, chất dẫn truyền từ neuron gửi, đã có sẵn, thì thụ thể NMDA mở rộng như những cánh cửa nhỏ và nhiều canxi ùa vào: kết nối mạnh lên.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'If the glutamate comes too late, it misses that moment. Less calcium gets in, and the connection weakens. It is like a group photo: whoever is in place when the flash goes off is in the picture, and latecomers are not. The real story is messier, though. In some experiments, the same rise in calcium led to a stronger connection in one case and a weaker one in another.',
            vi: 'Nếu glutamate tới muộn thì lỡ mất khoảnh khắc đó. Canxi vào ít hơn, và kết nối yếu đi. Giống như chụp ảnh chung: ai có mặt đúng lúc đèn loé thì có trong ảnh, ai tới sau thì không. Dù vậy, thực tế rắc rối hơn. Trong một số thí nghiệm, cùng một mức tăng canxi mà có khi kết nối mạnh lên, có khi lại yếu đi.',
          },
        },
      ],
      sources: [STDP_AND_CALCIUM],
    },
    {
      id: 'seeing',
      title: { en: 'Can order change what you see?', vi: 'Thứ tự có đổi được điều bạn thấy?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 2001, Haishan Yao and Yang Dan tested the role of order with pictures instead of electrical pulses. They showed cats two images with different tilts, one right after the other, over and over. Many neurons in the visual cortex respond best to one particular tilt. After the training, this favourite tilt had shifted, and which way it moved depended on which image came first. The gap between the two had to be within about 40\u00a0milliseconds.',
            vi: 'Năm 2001, Haishan Yao và Yang Dan kiểm tra vai trò của thứ tự bằng hình ảnh thay vì xung điện. Họ cho mèo xem hai hình có độ nghiêng khác nhau, hình này ngay sau hình kia, lặp đi lặp lại. Nhiều neuron ở vỏ não thị giác phản ứng mạnh nhất với một độ nghiêng nhất định. Sau khi xem, độ nghiêng “ưa thích” ấy lệch đi, và lệch về phía nào là tuỳ hình nào hiện trước. Hai hình phải cách nhau không quá khoảng 40\u00a0mili giây.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'People who went through similar training also judged tilt a little differently afterwards. That fits the rule found in dishes, but it does not prove that the same mechanism was at work.',
            vi: 'Những người được cho xem các cặp hình theo cách tương tự về sau cũng nhìn độ nghiêng hơi khác đi. Kết quả này khớp với quy tắc tìm ra trong đĩa nuôi, nhưng chưa chứng minh được rằng phía sau là cùng một cơ chế.',
          },
        },
      ],
      sources: [STIMULUS_TIMING],
    },
    {
      id: 'open-questions',
      title: { en: 'One rule among several', vi: 'Một quy tắc trong số nhiều quy tắc' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Is this how the living brain learns? Most experiments in dishes and slices of brain used more calcium than the brain’s own fluid contains. When a team repeated the test at natural levels, in brain tissue from young animals, pairs of single pulses, even repeated many times, did nothing or only weakened the connection. The familiar pattern came back when neurons fired in quick bursts or at a faster pace.',
            vi: 'Bộ não sống có học theo cách này không? Hầu hết thí nghiệm trong đĩa nuôi và lát cắt não dùng nhiều canxi hơn mức có trong dịch não thật. Khi một nhóm làm lại với mức canxi tự nhiên, trên mô não của động vật còn non, từng cặp xung đơn lẻ, dù lặp lại nhiều lần, vẫn không gây thay đổi gì hoặc chỉ làm kết nối yếu đi. Quy luật quen thuộc trở lại khi neuron phát xung thành loạt nhanh hoặc với nhịp dày hơn.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'There is also a gap in time. Smelling smoke and then finding the burnt pan takes seconds, not milliseconds. In the hippocampus of mice, researchers have found another kind of change that spans several seconds and can happen in a single go. It helps neurons start to respond to a particular place, and it does not follow Hebb’s rule. Today, the timing of pulses is seen as one of several things that shape a synapse. How much it counts in everyday learning is still being worked out.',
            vi: 'Còn chuyện thời gian nữa. Từ lúc ngửi thấy mùi khét tới lúc thấy cái chảo cháy phải mất vài giây, chứ không phải vài mili giây. Ở hồi hải mã của chuột, người ta tìm thấy một kiểu thay đổi khác, bao trùm vài giây và có thể xảy ra chỉ sau một lần. Kiểu này giúp neuron bắt đầu phản ứng với một nơi cụ thể, và không theo quy tắc Hebb. Ngày nay, thời điểm phát xung được xem là một trong nhiều yếu tố tác động tới synapse. Yếu tố này quan trọng tới đâu trong việc học hằng ngày thì vẫn đang được tìm hiểu.',
          },
        },
      ],
      sources: [STDP_AND_CALCIUM, PLASTICITY_OVER_SECONDS, 'feldman-stdp'],
    },
  ],
};

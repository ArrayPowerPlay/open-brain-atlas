/**
 * Article of the lesson "Crossing a synapse". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  BERNARD_KATZ, BF_NEURAL_NETWORKS, ELECTRICAL_SYNAPSES, RELEASE_PROBABILITY, SOUP_AND_SPARKS, UNRELIABLE_SYNAPSES, UTH_AMINO_ACIDS,
  UTH_CENTRAL_SYNAPSES, UTH_TRANSMITTER_RELEASE,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'handover',
      title: { en: 'A relay race with gaps', vi: 'Cuộc chạy tiếp sức có những khe hở' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Wiggle a finger. The command has just run from your brain down your spinal cord and out to a muscle, from one cell to the next, like the baton in a relay race. At almost every handover, though, the runners do not touch. There is a gap between them, and that is where this lesson takes place.',
            vi: 'Bạn thử nhúc nhích một ngón tay. Mệnh lệnh vừa chạy từ não xuống tuỷ sống rồi ra tới cơ, từ tế bào này sang tế bào khác, như cây gậy trong cuộc chạy tiếp sức. Có điều, ở hầu hết các điểm trao gậy, hai người chạy không hề chạm vào nhau. Giữa họ có một khe hở, và bài học này diễn ra ở đó.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The gap is so narrow that it was only confirmed in the 1950s, with electron microscopes. Crossing it takes time: the message has to turn from electricity into chemistry and back. That costs about half a thousandth to one thousandth of a second. It is also mostly a one-way street. And unlike a baton, the chemical itself does not travel on: it stays in the gap and is cleared away. Only the message continues.',
            vi: 'Khe này hẹp tới mức mãi những năm 1950, nhờ kính hiển vi điện tử, người ta mới xác nhận được là có thật. Vượt qua khe cũng tốn thời gian, vì tin phải đổi từ điện sang hoá chất rồi đổi lại thành điện: khoảng nửa phần nghìn tới một phần nghìn giây. Đây còn là đường gần như một chiều. Và khác với cây gậy tiếp sức, hoá chất không đi tiếp: chúng ở lại trong khe rồi được dọn đi. Chỉ có tin là được chuyển tiếp.',
          },
        },
      ],
      sources: [BF_NEURAL_NETWORKS, 'brainfacts-synapses', UTH_CENTRAL_SYNAPSES],
    },
    {
      id: 'packages',
      title: { en: 'Delivered in packages', vi: 'Giao hàng theo gói' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'How does the chemical get out: does it trickle, like water from a tap, or come in portions, like sugar in sachets? The answer came from a signal that looked like mere noise.',
            vi: 'Hoá chất ra khỏi tế bào bằng cách nào: chảy rỉ rả như nước từ vòi, hay ra từng phần như đường đóng gói sẵn? Câu trả lời đến từ một tín hiệu thoạt nhìn chỉ như nhiễu.',
          },
        },
        {
          kind: 'box',
          title: { en: 'Blips that nobody had asked for', vi: 'Những gợn sóng không ai gọi mà đến' },
          text: {
            en: 'In the 1950s, Bernard Katz was studying the place where a nerve meets a muscle. With his amplifier turned up high, he saw tiny blips in voltage that came at random, although nobody had stimulated the nerve. They were all of roughly the same size. When he then weakened the nerve’s real signals, those came in steps: as big as one blip, two blips or more, and sometimes there was nothing at all.',
            vi: 'Những năm 1950, Bernard Katz nghiên cứu chỗ dây thần kinh gặp cơ. Khi khuếch đại tín hiệu thật mạnh, ông thấy những gợn điện thế rất nhỏ xuất hiện ngẫu nhiên, dù không ai kích thích dây thần kinh. Gợn nào cũng cỡ gần như nhau. Sau đó ông làm yếu tín hiệu thật của dây thần kinh, và thấy tín hiệu này tăng theo nấc: bằng một gợn, hai gợn hay hơn, có lúc chẳng có gì.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Katz concluded that the chemical comes in packages. They are the vesicles you saw in the scene, and each holds roughly 10,000 molecules. A blip is one package that slipped out by itself. When an impulse reaches a muscle, about a hundred open at almost the same moment. Together they give a signal about a hundred times as strong as a single blip.',
            vi: 'Katz kết luận rằng hoá chất được thả theo gói. Đó chính là các túi nhỏ bạn đã thấy trong cảnh, mỗi túi chứa chừng 10.000 phân tử. Mỗi gợn là một gói tự lọt ra ngoài. Còn khi có xung điện chạy tới cơ, khoảng một trăm gói mở ra gần như cùng lúc, tạo nên tín hiệu mạnh gấp khoảng một trăm lần một gợn lẻ.',
          },
        },
      ],
      sources: [UTH_TRANSMITTER_RELEASE, BERNARD_KATZ],
    },
    {
      id: 'silence',
      title: { en: 'Often, nothing happens', vi: 'Nhiều khi chẳng có gì xảy ra' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The scene shows every step going to plan. At the contact with a muscle, that is a fair picture. In the brain, it is not. At a typical synapse in the forebrain, the largest part of the brain, which includes the cortex, only about 15 in 100 impulses make a vesicle empty out. The others arrive, and the next neuron hears nothing.',
            vi: 'Trong cảnh, bước nào cũng suôn sẻ. Ở chỗ tiếp xúc với cơ thì gần đúng như vậy, nhưng trong não thì không. Ở một synapse điển hình của não trước, tức phần lớn nhất của não, gồm cả vỏ não, cứ 100 xung điện chạy tới thì chỉ khoảng 15 xung làm được một túi mở ra. Số còn lại tới nơi mà neuron kế tiếp chẳng nghe thấy gì.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Was this just a fault of the experiments? In 1994, two researchers checked, using slices of rat brain. They ruled out impulses that got lost on the way and slices that were too cold. That left chance as the main cause: release itself is a bit like rolling dice.',
            vi: 'Hay đó chỉ là lỗi của thí nghiệm? Năm 1994, hai nhà nghiên cứu kiểm tra điều này trên lát cắt não chuột cống. Họ loại trừ khả năng xung điện bị lạc giữa đường và khả năng lát cắt quá lạnh. Nguyên nhân chính còn lại là sự may rủi: bản thân việc thả hoá chất đã giống như gieo xúc xắc.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The dice are not the same everywhere. The odds differ even between synapses on one axon, and they change with use. That gives the brain something to adjust: a synapse that answers more often passes on more. Nor does everything hang on a single throw, because a neuron receives signals through thousands of synapses.',
            vi: 'Mỗi nơi lại có một con xúc xắc khác nhau. Ngay trên cùng một sợi trục, synapse này dễ thả hơn synapse kia, và khả năng ấy còn thay đổi khi synapse hoạt động. Nhờ vậy não có thứ để điều chỉnh: synapse nào đáp lại thường xuyên hơn thì chuyển được nhiều tin hơn. Vả lại, mọi chuyện không phụ thuộc vào một lần gieo, vì mỗi neuron nhận tín hiệu qua hàng nghìn synapse.',
          },
        },
      ],
      sources: [RELEASE_PROBABILITY, UNRELIABLE_SYNAPSES, UTH_AMINO_ACIDS],
    },
    {
      id: 'electrical',
      title: { en: 'Some neurons skip the chemistry', vi: 'Có neuron không cần hoá chất' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'For years, scientists quarrelled over whether neurons in the brain talk by chemicals or by electricity. Chemistry won, but not completely. At some synapses, tiny channels join two neurons directly, like a door between two rooms. Current flows straight through, usually in both directions.',
            vi: 'Suốt nhiều năm, giới khoa học tranh cãi xem neuron trong não nói chuyện bằng hoá chất hay bằng điện. Phe hoá chất thắng, nhưng không thắng tuyệt đối. Ở một số synapse, những kênh rất nhỏ nối thẳng hai neuron, như cánh cửa thông giữa hai phòng. Dòng điện chạy thẳng qua đó, thường là theo cả hai chiều.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Such electrical synapses are the minority, but they occur in many parts of the mammalian brain. They help neighbouring neurons fire together. Often both kinds work side by side in the same circuit.',
            vi: 'Loại synapse điện này là thiểu số, nhưng có ở nhiều nơi trong não động vật có vú. Chúng giúp các neuron cạnh nhau phát xung cùng lúc. Nhiều khi cả hai loại cùng làm việc trong một mạch.',
          },
        },
      ],
      sources: [SOUP_AND_SPARKS, ELECTRICAL_SYNAPSES, UTH_CENTRAL_SYNAPSES],
    },
    {
      id: 'open-questions',
      title: { en: 'Still being worked out', vi: 'Những điều còn đang tìm hiểu' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'What sets the odds?', vi: 'Điều gì quyết định sự may rủi ấy?' },
              text: {
                en: 'Many parts play a role, such as how much calcium flows in and how many vesicles stand ready. How they work together is not fully understood.',
                vi: 'Có nhiều yếu tố góp phần, như lượng canxi tràn vào hay số túi đang chờ sẵn. Chúng phối hợp ra sao thì khoa học vẫn chưa hiểu hết.',
              },
            },
            {
              lead: { en: 'Where do the random blips come from?', vi: 'Những gợn ngẫu nhiên từ đâu ra?' },
              text: {
                en: 'Some researchers think these packages come from the same store as all the others. Some think they have a store of their own.',
                vi: 'Có người cho rằng các gói này lấy từ cùng một kho với những gói khác. Có người lại nghĩ chúng có kho riêng.',
              },
            },
            {
              lead: { en: 'What else do electrical synapses do?', vi: 'Synapse điện còn làm gì nữa?' },
              text: {
                en: 'Their part was long underestimated. Experiments and models suggest that they do more than keep neurons in time, for example by filtering out noise.',
                vi: 'Vai trò của chúng từng bị đánh giá thấp suốt thời gian dài. Thí nghiệm và mô hình gợi ý rằng chúng không chỉ giữ nhịp cho các neuron mà còn có thể giúp lọc bớt nhiễu.',
              },
            },
          ],
        },
      ],
      sources: [RELEASE_PROBABILITY, ELECTRICAL_SYNAPSES],
    },
  ],
};

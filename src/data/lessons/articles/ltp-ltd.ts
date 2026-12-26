/**
 * Article of the lesson "Stronger or weaker synapses (LTP/LTD)". What each source says, sentence by sentence, was compared
 * before writing; docs/link-check.md tells how much of each page was read.
 */
import {
  LEARNING_INDUCES_LTP, LTP_50_YEARS, LTP_ACCIDENT, LTP_FIRST_REPORT, MEMORY_OFF_AND_ON, NMDA_AND_PLACE_LEARNING, PLASTICITY_RULES, UTH_PLASTICITY,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'accident',
      title: { en: 'Found by accident', vi: 'Một phát hiện tình cờ' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Today you learn somebody’s name. Tomorrow you meet again, and the name is still there. So something in your brain must have changed, and stayed changed overnight. Some scientists had long suspected synapses. Yet many still thought that once such a connection had formed, it was about as fixed as two soldered wires.',
            vi: 'Hôm nay bạn biết tên một người. Mai gặp lại, bạn vẫn nhớ. Vậy trong não phải có gì đó đã thay đổi, và giữ được thay đổi ấy qua đêm. Từ lâu đã có nhà khoa học ngờ tới synapse. Nhưng nhiều người vẫn cho rằng kết nối này một khi đã hình thành thì gần như cố định, giống hai sợi dây điện đã hàn vào nhau.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In 1966, in Oslo, Terje Lømo was studying something else in the hippocampus of anaesthetised rabbits. He noticed that after a rapid burst of electrical pulses, neurons went on responding more strongly, sometimes for hours. In earlier work, such a boost had faded within half a minute. He and Tim Bliss then tested it with care. Their report of 1973 describes the effect in 15 of 18 rabbits, lasting from half an hour to ten hours. Today it is called long-term potentiation, or LTP.',
            vi: 'Năm 1966, ở Oslo, Terje Lømo đang nghiên cứu một chuyện khác trong hồi hải mã của thỏ đã gây mê. Ông để ý thấy sau một loạt xung điện dồn dập, neuron cứ phản ứng mạnh hơn trước, có khi suốt mấy tiếng. Trong nghiên cứu trước đó, tác dụng kiểu này chỉ kéo dài chừng nửa phút là cùng. Ông bèn cùng Tim Bliss kiểm tra kỹ lại. Bài báo năm 1973 của họ cho biết hiện tượng này xuất hiện ở 15 trên 18 con thỏ, kéo dài từ nửa giờ tới mười giờ. Ngày nay, hiện tượng này có tên là tăng cường dài hạn (LTP).',
          },
        },
      ],
      sources: [LTP_ACCIDENT, LTP_FIRST_REPORT, UTH_PLASTICITY],
    },
    {
      id: 'two-locks',
      title: { en: 'A door with two locks', vi: 'Cánh cửa có hai ổ khoá' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'How does a synapse tell a passing signal from one worth keeping? In the best-studied synapses, much depends on the NMDA receptor, which sits on the receiving neuron and can let calcium in. Picture it as a door with two locks. Glutamate, the chemical messenger from the sending neuron, opens the first. The second opens only when the receiving neuron is already strongly excited, for instance because many signals arrive almost together. Only then can plenty of calcium flow in.',
            vi: 'Làm sao synapse phân biệt được tín hiệu thoáng qua với tín hiệu đáng giữ lại? Ở những synapse được hiểu rõ nhất, chuyện này phụ thuộc nhiều vào thụ thể NMDA, nằm trên neuron nhận và có thể cho canxi đi vào. Hãy hình dung đó là cánh cửa có hai ổ khoá. Glutamate, chất dẫn truyền từ neuron gửi, mở ổ thứ nhất. Ổ thứ hai chỉ mở khi neuron nhận đang được kích thích mạnh, chẳng hạn vì nhiều tín hiệu tới gần như cùng lúc. Khi đó canxi mới ùa vào nhiều.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'More signals do not always mean a stronger synapse. In one common laboratory recipe, 100 pulses within a single second strengthen it. Yet 900 pulses spread over 15\u00a0minutes weaken it: this is long-term depression, or LTD. The pace matters, because it affects how much calcium gets in, and large and small amounts set off different chemical reactions.',
            vi: 'Không phải cứ nhiều tín hiệu hơn là synapse mạnh hơn. Theo một cách làm quen thuộc trong phòng thí nghiệm, 100 xung dồn trong một giây làm synapse mạnh lên. Nhưng 900 xung rải ra trong 15\u00a0phút lại làm synapse yếu đi: đó là suy giảm dài hạn (LTD). Nhịp độ quan trọng vì ảnh hưởng tới lượng canxi đi vào, mà canxi nhiều hay ít sẽ khởi động những phản ứng hoá học khác nhau.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Adding or removing AMPA receptors, as in the steps above, is only the start. To hold on to the change, the cell generally has to make new proteins, and the synapse itself can change shape. In rats, LTP has been seen to last for up to a year.',
            vi: 'Thêm bớt thụ thể AMPA như ở các bước phía trên mới chỉ là bước đầu. Muốn giữ thay đổi được lâu, tế bào thường phải tạo ra protein mới, và bản thân synapse cũng có thể đổi hình dạng. Ở chuột, người ta từng thấy LTP kéo dài tới một năm.',
          },
        },
      ],
      sources: [UTH_PLASTICITY, PLASTICITY_RULES, 'brainfacts-storing-memories', 'luscher-malenka-ltp-ltd', LTP_50_YEARS],
    },
    {
      id: 'weaker',
      title: { en: 'Why getting weaker is useful', vi: 'Yếu đi cũng có ích' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The “depression” in LTD means a lowering. It has nothing to do with mood. Think of the sliders on a sound mixer. Push every one of them to the top and you get noise rather than music, with no way to make anything stand out. A network of neurons, too, needs to be able to go both ways.',
            vi: 'Chữ “suy giảm” trong LTD chỉ nói về độ mạnh của synapse. Tên tiếng Anh có từ “depression”, nhưng ở đây không liên quan gì tới trầm cảm. Hãy nghĩ tới bàn chỉnh âm thanh có nhiều cần gạt. Đẩy hết lên mức cao nhất thì chỉ còn tiếng ồn, chẳng làm nổi bật được gì nữa. Mạng neuron cũng vậy, phải chỉnh được cả hai chiều.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Studies in rodents suggest that the two may share the work. LTP seems to help the hippocampus build up a record of a place. LTD may help to update that record and keep it distinct from similar ones.',
            vi: 'Các nghiên cứu trên loài gặm nhấm gợi ý rằng hai quá trình này có thể chia việc cho nhau. LTP dường như giúp hồi hải mã ghi lại một nơi chốn. Còn LTD có thể giúp cập nhật bản ghi ấy và phân biệt với những nơi na ná.',
          },
        },
      ],
      sources: ['brainfacts-storing-memories', LTP_50_YEARS],
    },
    {
      id: 'learning',
      title: { en: 'Does real learning use it?', vi: 'Khi học thật, não có dùng cách này?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Electrodes can change a synapse, but does learning? In 1986, researchers gave rats a drug that blocks NMDA receptors. The rats became worse at learning places, though not at learning to tell things apart by sight. In 2006, another team found that after a single lesson in avoiding something unpleasant, the hippocampus of rats showed the same receptor changes as after LTP made with electrodes.',
            vi: 'Điện cực làm synapse thay đổi được, còn việc học thì sao? Năm 1986, các nhà nghiên cứu cho chuột dùng một chất chặn thụ thể NMDA. Chuột học vị trí kém hẳn, nhưng học phân biệt bằng mắt thì không bị ảnh hưởng. Năm 2006, một nhóm khác cho chuột học tránh một điều khó chịu. Chỉ sau một lần học, hồi hải mã của chuột đã có những thay đổi ở thụ thể giống như khi tạo LTP bằng điện cực.',
          },
        },
        {
          kind: 'box',
          title: { en: 'A memory switched off and on', vi: 'Tắt rồi bật lại một ký ức' },
          text: {
            en: 'In 2014, a team in California made certain nerve fibres in rats sensitive to light. Each time they lit up these fibres, the rats got an electric shock to the foot, and soon the light signal alone frightened them. Slow flashes, of the kind that cause LTD, made the fear go away. Fast flashes, of the kind that cause LTP, brought it back, without another shock.',
            vi: 'Năm 2014, một nhóm ở California làm cho một số sợi thần kinh của chuột nhạy với ánh sáng. Mỗi lần chiếu sáng các sợi này, họ cho chân chuột bị điện giật. Chẳng bao lâu, chỉ cần chiếu sáng là chuột đã sợ. Khi họ chiếu những chớp sáng thưa, kiểu gây ra LTD, chuột hết sợ. Khi họ chiếu những chớp dồn dập, kiểu gây ra LTP, nỗi sợ quay lại dù chuột không bị giật thêm lần nào.',
          },
        },
      ],
      sources: [NMDA_AND_PLACE_LEARNING, LEARNING_INDUCES_LTP, MEMORY_OFF_AND_ON],
    },
    {
      id: 'open-questions',
      title: { en: 'Fifty years on, still puzzling', vi: 'Sau 50 năm vẫn còn câu hỏi' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Where is a memory?', vi: 'Một ký ức nằm ở đâu?' },
              text: {
                en: 'Probably not in any single synapse. Researchers think of a pattern of changes spread over many synapses, and the tools to trace such a pattern are still being developed.',
                vi: 'Có lẽ không nằm gọn trong một synapse nào. Các nhà nghiên cứu nghĩ tới cả một kiểu thay đổi trải trên nhiều synapse, và công cụ để lần theo những thay đổi ấy vẫn đang được phát triển.',
              },
            },
            {
              lead: { en: 'Which side changes?', vi: 'Bên nào thay đổi?' },
              text: {
                en: 'For decades, some argued for the receiving neuron and others for the sender. Most now agree that both can change, but not yet on what each contributes.',
                vi: 'Suốt mấy chục năm, người thì cho là neuron nhận, người thì cho là neuron gửi. Nay phần lớn đồng ý rằng cả hai bên đều có thể thay đổi, nhưng mỗi bên góp phần ra sao thì chưa rõ.',
              },
            },
            {
              lead: { en: 'How general is it?', vi: 'Có đúng ở mọi nơi không?' },
              text: {
                en: 'Most of the details come from rats and mice, and the role of LTP seems to depend on the brain area and the circuit. It can be fickle, too. Two years after his work with Bliss, Lømo tried again in the same laboratory and could not produce it. He suspects that the later rabbits were more stressed.',
                vi: 'Phần lớn chi tiết đến từ chuột, và vai trò của LTP có vẻ tuỳ vùng não, tuỳ mạch. LTP cũng có lúc khó tạo ra. Hai năm sau khi làm cùng Bliss, Lømo thử lại ngay trong phòng thí nghiệm cũ mà không được. Ông đoán rằng lứa thỏ về sau bị căng thẳng hơn.',
              },
            },
          ],
        },
      ],
      sources: [LTP_50_YEARS, LTP_ACCIDENT],
    },
  ],
};

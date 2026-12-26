/**
 * Article of the lesson "The nerve impulse (action potential)". What each source says, sentence by sentence, was compared
 * before writing; docs/link-check.md tells how much of each page was read.
 */
import {
  ADRIAN_LECTURE, FIRST_SPIKES, LOCAL_ANESTHETICS, NEURAL_CODE_AT_100, SPIKE_TIMING_TOUCH, TACTILE_INFORMATION, UTH_INTRO, UTH_IONIC_MECHANISMS, UTH_PROPAGATION, UTH_TOUCH,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'light-and-firm',
      title: { en: 'A light touch and a firm press', vi: 'Chạm nhẹ và ấn mạnh' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Rest a fingertip on the table. Now press down as hard as you can. You feel the difference at once. You would probably expect the nerve fibres in your finger to send a small electrical pulse for the light touch and a big one for the firm press. They do not. In any one nerve fibre, the pulses are all the same size.',
            vi: 'Bạn đặt nhẹ đầu ngón tay lên bàn, rồi ấn thật mạnh xuống. Khác nhau thế nào, bạn thấy ngay. Hẳn ai cũng nghĩ các sợi thần kinh ở ngón tay gửi xung điện nhỏ khi chạm nhẹ và xung lớn khi ấn mạnh. Không phải vậy. Trong cùng một sợi thần kinh, xung nào cũng lớn như nhau.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'It is all or nothing: either a full pulse or none. So how does your brain know how hard you are pressing? The answer was found about a hundred years ago, in a frog.',
            vi: 'Chỉ có hai khả năng: phát hẳn một xung trọn vẹn, hoặc không phát gì. Thế thì làm sao não biết bạn đang ấn mạnh tới đâu? Câu trả lời đã được tìm ra cách đây khoảng một trăm năm, ở một con ếch.',
          },
        },
      ],
      sources: [ADRIAN_LECTURE, UTH_INTRO],
    },
    {
      id: 'frog-muscle',
      title: { en: 'One fibre in a Cambridge basement', vi: 'Một sợi thần kinh trong căn hầm ở Cambridge' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The pulses in a nerve are tiny and brief. In the 1920s, a new invention made for radio could finally amplify them. But a nerve is a bundle of many fibres, and all of them were chattering at once. So in 1925, in England, Yngve Zotterman cut away a frog’s muscle bit by bit until only a single sense organ was left, the kind that responds to being stretched. Now he and Edgar Adrian could follow one fibre alone.',
            vi: 'Xung trong dây thần kinh vừa nhỏ vừa ngắn. Tới thập niên 1920, nhờ một phát minh dùng cho máy thu thanh, người ta mới khuếch đại được chúng. Nhưng dây thần kinh là một bó gồm nhiều sợi, và sợi nào cũng lên tiếng cùng lúc. Vì thế năm 1925, ở Anh, Yngve Zotterman cắt bớt dần cơ của một con ếch cho tới khi chỉ còn một cơ quan cảm nhận độ căng. Giờ ông và Edgar Adrian đã theo dõi được riêng một sợi.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'They gently stretched the muscle. The pulses came about 10 times a second, all alike. They stretched it further, and the pulses came 50 times a second or more, still no bigger. Strength was in the rhythm. In the body there is a second clue as well: a stronger stimulus usually sets off more fibres. Adrian shared a Nobel Prize in 1932.',
            vi: 'Hai người kéo nhẹ cơ. Xung xuất hiện khoảng 10 lần mỗi giây, cái nào cũng như cái nào. Kéo căng hơn, xung dồn dập tới 50 lần mỗi giây hoặc hơn, nhưng vẫn không to thêm. Độ mạnh nằm ở nhịp. Trong cơ thể còn một dấu hiệu nữa: kích thích mạnh hơn thường làm nhiều sợi cùng phát xung hơn. Năm 1932, Adrian là một trong hai người nhận giải Nobel.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The rhythm also follows change. When a stretch is held steady, the pulses gradually slow down. Some fibres go even further. Bend a hair on your arm and hold it there: certain fibres send a short burst as the hair moves, then fall silent, although it is still bent.',
            vi: 'Nhịp xung còn cho biết mọi thứ đang thay đổi ra sao. Giữ nguyên độ căng thì xung thưa dần. Có những sợi còn đi xa hơn. Bạn thử bẻ cong một sợi lông tay rồi giữ yên: một số sợi thần kinh phát một loạt xung ngắn khi lông vừa bị bẻ, rồi im hẳn, dù lông vẫn đang cong.',
          },
        },
      ],
      sources: [NEURAL_CODE_AT_100, ADRIAN_LECTURE, UTH_TOUCH],
    },
    {
      id: 'mousetrap',
      title: { en: 'Why there are no half pulses', vi: 'Vì sao không có nửa xung' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Think of a mousetrap. Touch it too lightly and nothing happens. Touch it just hard enough and it snaps shut with full force, and pushing harder makes no difference. A neuron behaves like this because its sodium gates, tiny openings that let charged sodium particles in, drive one another. A few open and make the inside less negative, which opens more gates, which let in more sodium. Past a certain point, the process runs by itself.',
            vi: 'Cứ hình dung một chiếc bẫy chuột. Chạm nhẹ quá thì chẳng có gì xảy ra. Chạm vừa đủ là bẫy sập hết lực, có ấn mạnh hơn cũng vậy thôi. Neuron cũng như thế, vì các cổng natri, những cửa tí hon cho hạt natri mang điện đi vào, kéo nhau cùng mở. Vài cổng mở ra làm bên trong bớt âm, nhờ đó thêm cổng nữa mở, rồi natri lại vào nhiều hơn. Qua một mức nhất định, mọi thứ cứ thế tự diễn ra.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'And, like a trap that has snapped shut, the gates must be reset. For a moment they cannot open again, however strong the push, and they need a few thousandths of a second to recover fully. This rest keeps the pulses apart from one another and puts a limit on how fast a neuron can fire. It is also why a pulse running along an axon does not turn back. Unlike a trap, though, the neuron resets itself.',
            vi: 'Bẫy sập rồi thì phải gài lại, các cổng cũng thế. Trong một thoáng, chúng không mở lại được, dù bị thúc mạnh đến đâu, và phải mất vài phần nghìn giây mới hồi lại hẳn. Nhờ quãng nghỉ này mà các xung tách rời nhau, và neuron cũng chỉ phát xung nhanh được tới một mức nào đó. Cũng nhờ vậy mà xung đang chạy dọc sợi trục không quay ngược lại. Khác với chiếc bẫy, neuron tự “gài” lại.',
          },
        },
      ],
      sources: [UTH_IONIC_MECHANISMS, UTH_INTRO],
    },
    {
      id: 'dentist',
      title: { en: 'When the gates stay shut', vi: 'Khi các cổng không mở được' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'If you have ever had an injection at the dentist’s, you know what it is like when pulses stop. The numbing drug works mainly by blocking sodium gates. Along a fibre, each stretch must set off the next, so a blocked stretch is like a missing piece in a row of dominoes. The drill still works away at your tooth, but the news does not get past the block to your brain. As the drug wears off, the feeling returns.',
            vi: 'Nếu từng được nha sĩ tiêm thuốc tê, bạn đã biết cảm giác khi xung bị chặn. Thuốc tê có tác dụng chủ yếu nhờ chặn các cổng natri. Trên sợi thần kinh, đoạn này phải kích hoạt đoạn kế tiếp, nên một đoạn bị chặn cũng giống hàng domino thiếu mất một khúc. Mũi khoan vẫn chạy trên răng bạn, nhưng tin không qua được chỗ bị chặn để lên não. Thuốc tan dần thì cảm giác trở lại.',
          },
        },
      ],
      sources: [LOCAL_ANESTHETICS, UTH_IONIC_MECHANISMS, UTH_PROPAGATION],
    },
    {
      id: 'reading-the-code',
      title: { en: 'Is rhythm the whole message?', vi: 'Nhịp có phải là tất cả?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Counting pulses takes time, and your fingers seem to be quicker than that. When you pick something up, you adjust your grip sooner than counting could easily explain. In 2004, recordings from people’s nerves showed that the order in which different fibres send their very first pulse already tells something about the shape of an object and the direction of a push.',
            vi: 'Đếm xung thì mất thời gian, mà ngón tay bạn dường như nhanh hơn thế. Khi cầm một vật, bạn chỉnh lực tay sớm tới mức khó giải thích được nếu não phải chờ đếm. Năm 2004, các bản ghi từ dây thần kinh của người cho thấy: chỉ riêng thứ tự các sợi phát xung đầu tiên đã cho biết phần nào hình dạng của vật và hướng của lực.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'A later study found that the number of pulses and their exact timing each carry information of their own. But if information is there, does the brain use it? For touch, there are signs that timing does matter. How the brain combines the two, and whether other parts of it work the same way, is still being studied.',
            vi: 'Một nghiên cứu sau đó thấy số lượng xung và thời điểm chính xác của từng xung đều mang thông tin riêng. Nhưng có thông tin thì não có dùng không? Với xúc giác, đã có dấu hiệu cho thấy thời điểm quả thật quan trọng. Còn não kết hợp hai thứ ấy ra sao, và các phần khác của não có làm giống vậy không, thì vẫn đang được nghiên cứu.',
          },
        },
      ],
      sources: [FIRST_SPIKES, TACTILE_INFORMATION, SPIKE_TIMING_TOUCH],
    },
  ],
};

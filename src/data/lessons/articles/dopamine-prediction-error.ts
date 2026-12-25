/**
 * Article of the lesson "Dopamine and prediction error". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  BF_DOPAMINE, DOPAMINE_AND_CAUSES, DOPAMINE_AND_CHOICES, DOPAMINE_AND_CONTINGENCY, DOPAMINE_BEYOND_REWARD, DOPAMINE_CAUSES_LEARNING, DOPAMINE_DEBATE,
  DOPAMINE_PREDICTION_ERROR, LIKING_AND_WANTING, TASTE_WITHOUT_DOPAMINE,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'machine',
      title: { en: 'Six buttons and no idea', vi: 'Sáu nút bấm, không biết chọn nút nào' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The neuroscientist Wolfram Schultz tells a story about a drinks machine in Japan. It offered six drinks, and he could not read any of the labels. He pressed a button at random, and out came his favourite, blackcurrant juice. What a nice surprise! From then on he pressed the same button. Weeks later, that button gave him a different drink. So he tried others until he found his juice again.',
            vi: 'Nhà thần kinh học Wolfram Schultz kể chuyện ông đứng trước một máy bán nước ở Nhật. Máy có sáu loại, mà ông không đọc được chữ nào. Ông bấm đại một nút, và lon rơi ra đúng là nước lý chua đen ông thích nhất. Bất ngờ thú vị! Từ đó ông cứ bấm nút ấy. Vài tuần sau, cũng nút ấy lại cho ra loại khác. Thế là ông thử các nút còn lại tới khi tìm được đúng loại mình thích.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Notice when he learned something: when things went better than expected, and when they went worse. While the machine did just what he expected, there was nothing new to learn. The gap between what you expected and what you got is called a prediction error. The word “error” does not mean that you did anything wrong.',
            vi: 'Hãy để ý lúc nào ông học được điều mới: khi kết quả tốt hơn mong đợi, và khi kết quả tệ hơn. Còn khi máy cho ra đúng thứ ông chờ thì chẳng có gì mới để học. Độ chênh giữa điều bạn chờ và điều bạn nhận được gọi là sai số dự đoán. Chữ “sai số” ở đây không có nghĩa là bạn đã làm gì sai.',
          },
        },
      ],
      sources: [DOPAMINE_PREDICTION_ERROR],
    },
    {
      id: 'wrong-moment',
      title: { en: 'Neurons that fired at the wrong moment', vi: 'Những neuron phát xung sai lúc' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Schultz did not set out to study surprise. He wanted to know how dopamine contributes to movement, because movement becomes difficult in Parkinson’s disease, when cells that make dopamine are lost. His team recorded from neurons in a monkey as it reached for a treat in a little box. They expected the neurons to fire as the monkey moved. Instead, the neurons fired as the door snapped open. And once the monkey was used to the task, they stopped reacting like this.',
            vi: 'Ban đầu Schultz không định nghiên cứu sự bất ngờ. Ông muốn biết dopamine góp phần vào cử động ra sao, vì người bệnh Parkinson mất dần tế bào tạo dopamine và khó cử động. Nhóm của ông đo neuron của một con khỉ khi nó thò tay lấy đồ ăn trong chiếc hộp nhỏ. Họ tưởng neuron sẽ phát xung lúc khỉ cử động. Nhưng neuron lại phát xung ngay lúc cửa hộp bật mở. Rồi khi khỉ đã quen việc, chúng thôi không phản ứng như vậy nữa.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The puzzle came together with help from theorists such as Peter Dayan, who worked on how computers can learn from reward. Such programs use exactly this kind of signal: better than expected, do it more; worse than expected, do it less. The pattern in the monkey’s neurons fitted. Dopamine neurons also send their axons far and wide, to the amygdala and the front of the cortex among other places, so one short message can reach many areas at once.',
            vi: 'Lời giải đến nhờ các nhà lý thuyết như Peter Dayan, người nghiên cứu cách máy tính học từ phần thưởng. Các chương trình ấy dùng đúng loại tín hiệu này: tốt hơn mong đợi thì làm nhiều hơn, tệ hơn thì bớt làm. Kiểu phát xung của neuron ở khỉ khớp với điều đó. Neuron dopamine còn vươn sợi trục đi rất xa, tới hạch hạnh nhân, phần trước của vỏ não và nhiều nơi khác. Nhờ vậy, một tin ngắn có thể tới nhiều vùng cùng lúc.',
          },
        },
      ],
      sources: [BF_DOPAMINE, DOPAMINE_PREDICTION_ERROR],
    },
    {
      id: 'teaching',
      title: { en: 'Can the signal really teach?', vi: 'Tín hiệu này có dạy được thật không?' },
      blocks: [
        {
          kind: 'box',
          title: { en: 'Creating a surprise', vi: 'Tạo ra một bất ngờ' },
          text: {
            en: 'Rats learned that a sound meant sugar water. Then a light was added to the sound. Normally, rats learn little about such a light, because the sound already tells them everything. In a study from 2013, researchers switched on the rats’ dopamine neurons just as the sugar water arrived, as if it had come as a surprise. These rats did learn that the light, too, was a sign of sugar water.',
            vi: 'Chuột học được rằng nghe một âm thanh là sắp có nước đường. Sau đó, âm thanh ấy luôn đi kèm ánh đèn. Thường thì chuột chẳng học được mấy về ánh đèn, vì âm thanh đã báo đủ rồi. Trong một nghiên cứu năm 2013, các nhà nghiên cứu kích hoạt neuron dopamine của chuột đúng lúc nước đường tới, như thể đó là chuyện bất ngờ. Lần này chuột học được rằng ánh đèn cũng báo có nước đường.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'There are hints in people, too. In a study from 2006, volunteers learned by trial and error which choices paid off. Those given a drug that boosts dopamine tended to pick the most rewarding option more often than those given a drug that dampens its effects.',
            vi: 'Ở người cũng có dấu hiệu tương tự. Trong một nghiên cứu năm 2006, người tham gia vừa thử vừa rút kinh nghiệm xem chọn gì thì có lợi. Nhóm được cho dùng thuốc làm tăng tác dụng của dopamine có xu hướng chọn phương án lợi nhất nhiều hơn nhóm dùng thuốc làm giảm tác dụng ấy.',
          },
        },
      ],
      sources: [DOPAMINE_CAUSES_LEARNING, DOPAMINE_AND_CHOICES],
    },
    {
      id: 'wanting',
      title: { en: 'Wanting is not the same as liking', vi: 'Muốn chưa chắc đã là thích' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You may know the feeling: your hand goes back into the bag of crisps, although you stopped enjoying them a while ago. In the brain, wanting and liking seem to be partly separate. In 1998, Kent Berridge and Terry Robinson described rats that had lost nearly all the dopamine in some deep parts of the brain. The rats still reacted to sweet and bitter tastes in the normal way.',
            vi: 'Có thể bạn từng như vậy: tay cứ thò vào gói khoai tây chiên dù đã hết thấy ngon từ lâu. Trong não, “muốn” và “thích” dường như tách nhau một phần. Năm 1998, Kent Berridge và Terry Robinson mô tả những con chuột đã mất gần hết dopamine ở vài vùng sâu trong não. Vậy mà chúng vẫn phản ứng với vị ngọt và vị đắng như bình thường.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The two researchers concluded that dopamine has more to do with being drawn to something than with enjoying it. They also concluded that learning about rewards does not need dopamine, but many others disagree on this point. Still, their rats are one more reason to be wary of the nickname “pleasure chemical”.',
            vi: 'Hai nhà nghiên cứu kết luận rằng dopamine liên quan tới sức hút của một thứ nhiều hơn là tới cảm giác thích thú khi có được. Họ còn cho rằng việc học về phần thưởng không cần tới dopamine, nhưng điểm này nhiều người không đồng ý. Dù sao, những con chuột ấy cũng cho ta thêm một lý do để dè dặt với biệt danh “chất khoái cảm”.',
          },
        },
      ],
      sources: [TASTE_WITHOUT_DOPAMINE, LIKING_AND_WANTING, DOPAMINE_BEYOND_REWARD],
    },
    {
      id: 'open-questions',
      title: { en: 'A strong idea under test', vi: 'Một ý tưởng mạnh vẫn đang được thử thách' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Prediction error explains a great deal, but probably not everything dopamine does. Some findings suggest that it also signals surprises that have little to do with how good a reward is, for example when one treat is swapped for another that is just as good. Other studies did not find this.',
            vi: 'Sai số dự đoán giải thích được rất nhiều, nhưng có lẽ chưa phải tất cả những gì dopamine làm. Vài kết quả gợi ý rằng dopamine còn báo cả những bất ngờ ít liên quan tới chuyện phần thưởng tốt tới đâu, chẳng hạn khi món này bị đổi sang món khác ngon ngang vậy. Có nghiên cứu khác lại không thấy điều này.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The main idea has been challenged, too. In 2022, a team proposed that dopamine helps animals look back from a reward and work out what caused it. They reported that the dopamine signals they measured fitted this idea, not prediction errors. In 2025, another team reported results in mice that did not fit this proposal but could be explained by prediction errors. The argument is not over. Even supporters of the idea say that learning from rewards also relies on other mechanisms.',
            vi: 'Ngay ý chính cũng bị thách thức. Năm 2022, một nhóm đề xuất rằng dopamine giúp con vật nhìn ngược lại từ phần thưởng để tìm ra điều gì đã mang phần thưởng ấy tới. Họ cho biết tín hiệu dopamine đo được khớp với ý này, chứ không khớp với sai số dự đoán. Năm 2025, một nhóm khác công bố kết quả trên chuột không khớp với đề xuất này, mà giải thích được bằng sai số dự đoán. Cuộc tranh luận chưa kết thúc. Ngay người ủng hộ ý tưởng cũng nói rằng việc học từ phần thưởng còn dựa vào những cơ chế khác.',
          },
        },
      ],
      sources: [DOPAMINE_BEYOND_REWARD, DOPAMINE_AND_CAUSES, DOPAMINE_AND_CONTINGENCY, DOPAMINE_DEBATE],
    },
  ],
};

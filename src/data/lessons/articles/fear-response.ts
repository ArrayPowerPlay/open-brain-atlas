/**
 * Article of the lesson "When something scares you". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  AMYGDALA_MANY_ROADS, BF_STRESS, COMING_TO_TERMS_WITH_FEAR, FAST_AMYGDALA_PATHWAY, FEARLESS_PATIENT, HORN_AND_COLOURS, PANIC_WITHOUT_AMYGDALA,
  UTH_AMYGDALA,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'garden-hose',
      title: { en: 'Better to jump at a garden hose', vi: 'Thà giật mình vì một cái ống nước' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Something long and curled lies in the grass, and you leap back. A moment later you see that it is only the garden hose. You may feel silly, but the bargain is a good one: jumping at a hose costs you almost nothing, while failing to jump at a snake could cost you dearly.',
            vi: 'Có vật gì dài dài, cuộn tròn trong bụi cỏ, thế là bạn nhảy lùi lại. Một thoáng sau bạn mới thấy đó chỉ là ống nước tưới cây. Có thể bạn thấy mình hơi ngớ ngẩn, nhưng tính ra vẫn lời: giật mình vì ống nước thì gần như chẳng mất gì, còn gặp rắn thật mà không kịp tránh thì có thể trả giá đắt.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Experiments with animals show how crude this first alarm can be. The animals learned that one sound was followed by an electric shock and another was not. When the pathway through the hearing part of the cortex was damaged, they still learned to be afraid, but they treated both sounds as the same. Without that part of the cortex, the brain could still say “watch out!”, but no longer “watch out for this one, not for that one”.',
            vi: 'Các thí nghiệm trên động vật cho thấy lời báo động đầu tiên ấy có thể sơ sài tới mức nào. Con vật học rằng sau âm thanh này sẽ có một cú điện giật, còn sau âm thanh kia thì không. Khi đường đi qua phần vỏ não xử lý âm thanh bị tổn thương, con vật vẫn học được cách sợ, nhưng coi hai âm thanh như một. Thiếu phần vỏ não ấy, não vẫn báo được “coi chừng!”, nhưng không còn báo được “coi chừng cái này, cái kia thì không sao”.',
          },
        },
      ],
      sources: [UTH_AMYGDALA],
    },
    {
      id: 'body',
      title: { en: 'Where the blood goes', vi: 'Máu dồn đi đâu?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Within moments, the body starts moving its supplies around. Nerve signals tell the adrenal glands to release adrenaline. The heart pumps faster and the vessels feeding your muscles widen. Meanwhile less blood goes to the skin, the gut and the kidneys: digesting lunch can wait.',
            vi: 'Chỉ trong chốc lát, cơ thể bắt đầu điều phối lại nguồn lực. Tín hiệu thần kinh báo cho tuyến thượng thận tiết ra adrenaline. Tim bơm nhanh hơn, mạch máu nuôi cơ giãn ra. Trong khi đó, máu tới da, ruột và thận bớt đi: bữa trưa tiêu hoá sau cũng được.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'A second wave travels in the blood. Through a chain of hormones that begins in the hypothalamus, the same glands release cortisol, which helps bring stored sugar into use. All this does not need a snake. A looming deadline or singing karaoke for the first time can set off the same reaction. In a real emergency it helps you act. If it goes on for a long time, though, it can harm the body.',
            vi: 'Đợt thứ hai đi theo đường máu. Qua một chuỗi hormone bắt đầu từ vùng dưới đồi, chính tuyến này tiết ra cortisol, giúp cơ thể lấy đường dự trữ ra dùng. Chẳng cần có rắn mới xảy ra chuyện đó. Sắp tới hạn nộp bài hay lần đầu cầm micro hát karaoke cũng có thể gây phản ứng y như vậy. Gặp nguy hiểm thật, phản ứng này giúp bạn hành động. Nhưng nếu kéo dài mãi, nó có thể gây hại cho cơ thể.',
          },
        },
      ],
      sources: [BF_STRESS],
    },
    {
      id: 'two-memories',
      title: { en: 'Afraid without knowing why', vi: 'Sợ mà không biết vì sao' },
      blocks: [
        {
          kind: 'box',
          title: { en: 'Four colours and a horn', vi: 'Bốn màu và một tiếng còi' },
          text: {
            en: 'In an experiment published in 1995, people looked at coloured slides. After certain colours, a loud horn blared. Someone whose amygdala was damaged on both sides could say which colours came before the horn, but their body did not react to those colours. With someone whose hippocampus was damaged, it was the other way round: the body reacted, yet they could not say which colours came before the horn. A third person, with both areas damaged, showed neither.',
            vi: 'Trong một thí nghiệm công bố năm 1995, người tham gia xem các tấm hình màu. Sau vài màu nhất định, một tiếng còi inh ỏi vang lên. Một người bị tổn thương hạch hạnh nhân ở cả hai bên nói được màu nào báo trước tiếng còi, nhưng cơ thể không phản ứng gì với màu ấy. Một người bị tổn thương hồi hải mã thì ngược lại: cơ thể phản ứng, mà không nói được màu nào đi trước tiếng còi. Người thứ ba bị tổn thương cả hai vùng thì mất cả hai.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'These were only single patients, because such injuries are very rare. Still, the result suggests that one event can leave two traces: a story you can tell and a reaction in your body. Either one can be missing while the other is still there.',
            vi: 'Mỗi trường hợp chỉ có một người, vì tổn thương như vậy rất hiếm. Dù thế, kết quả gợi ý rằng một sự việc có thể để lại hai dấu vết: một câu chuyện bạn kể lại được và một phản ứng của cơ thể. Mất dấu vết này, dấu vết kia vẫn có thể còn.',
          },
        },
      ],
      sources: [HORN_AND_COLOURS, UTH_AMYGDALA, PANIC_WITHOUT_AMYGDALA],
    },
    {
      id: 'patient-sm',
      title: { en: 'The woman snakes did not scare', vi: 'Người phụ nữ không sợ rắn' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'A woman known as SM has a rare disease that damaged her amygdala on both sides. Researchers showed her live snakes and spiders, frightening films and a haunted house. She felt little or no fear, although she did feel other emotions. She is, of course, only one person.',
            vi: 'Một phụ nữ được gọi là SM mắc một bệnh hiếm làm tổn thương hạch hạnh nhân ở cả hai bên. Các nhà nghiên cứu cho bà xem rắn và nhện thật, phim rùng rợn, rồi đưa bà vào một ngôi nhà ma. Bà hầu như không thấy sợ, dù vẫn có những cảm xúc khác. Dĩ nhiên, đây mới chỉ là một người.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So is the amygdala where fear lives? A later test showed that it is not that simple. SM and two other women with similar damage breathed in air with a lot of carbon dioxide, which makes you feel short of breath. All three panicked, while only three of twelve people without such damage did. For SM it was the first fear she was known to have felt since childhood. The alarm had come from inside the body, not from the eyes or ears, and it seems to have taken another way.',
            vi: 'Vậy nỗi sợ nằm ở hạch hạnh nhân chăng? Một thí nghiệm về sau cho thấy chuyện không đơn giản như vậy. SM và hai phụ nữ khác có tổn thương tương tự hít vào không khí chứa nhiều khí carbonic, thứ khiến ta thấy ngạt thở. Cả ba đều hoảng loạn, trong khi ở 12 người không bị tổn thương thì chỉ ba người như vậy. Với SM, đó là lần đầu tiên người ta ghi nhận bà thấy sợ kể từ thời thơ ấu. Lần này, báo động đến từ bên trong cơ thể chứ không phải từ mắt hay tai, và có vẻ đã đi theo đường khác.',
          },
        },
      ],
      sources: [FEARLESS_PATIENT, PANIC_WITHOUT_AMYGDALA],
    },
    {
      id: 'open-questions',
      title: { en: 'What is still unclear', vi: 'Chuyện còn chưa rõ' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Do people really use the shortcut for what they see?', vi: 'Khi nhìn, con người có thật sự dùng đường tắt?' },
              text: {
                en: 'In 2010, two researchers argued that the route that skips the cortex plays no big part in us and that the cortex itself does more of the work. In 2016, recordings from inside the human brain showed the amygdala reacting to fearful faces in less than a tenth of a second, sooner than the visual cortex. Photos of emotionally stirring scenes, however, had no such quick effect.',
                vi: 'Năm 2010, hai nhà nghiên cứu cho rằng ở người, con đường không qua vỏ não ấy không quan trọng lắm, còn vỏ não góp phần nhiều hơn. Năm 2016, khi đo từ bên trong não người, một nhóm khác thấy hạch hạnh nhân phản ứng với khuôn mặt sợ hãi sau chưa đầy một phần mười giây, sớm hơn cả vỏ não thị giác. Nhưng với ảnh chụp những cảnh gây xúc động mạnh thì không có phản ứng nhanh như vậy.',
              },
            },
            {
              lead: { en: 'Is a racing heart the same as fear?', vi: 'Tim đập dồn đã là sợ chưa?' },
              text: {
                en: 'Some scientists say no: noticing danger and reacting to it can happen without our being aware of it, while feeling afraid is something else. That matters for research in animals. We can see a rat freeze, but we cannot ask it how it feels.',
                vi: 'Có nhà khoa học cho là chưa: não có thể nhận ra nguy hiểm và phản ứng mà ta không hay biết, còn cảm thấy sợ là chuyện khác. Điều này đáng lưu ý khi nghiên cứu trên động vật. Ta thấy được con chuột đứng im, chứ không hỏi được nó đang cảm thấy gì.',
              },
            },
          ],
        },
      ],
      sources: [AMYGDALA_MANY_ROADS, FAST_AMYGDALA_PATHWAY, COMING_TO_TERMS_WITH_FEAR],
    },
  ],
};

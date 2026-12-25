/**
 * Article of the lesson "When things go wrong". It is for understanding only: no symptom lists, no diagnosis and no
 * treatment. What each source says, sentence by sentence, was compared before writing; docs/link-check.md tells how much
 * of each page was read.
 */
import {
  BF_ALZHEIMERS, BF_PARKINSONS, BF_STROKE, DISCOVERY_OF_ALZHEIMERS, FEELINGS_WITHOUT_MEMORY, ISCHAEMIC_STROKE, JAMES_PARKINSON, NHLBI_STROKE,
  SHAKING_PALSY, UTH_BASAL_GANGLIA_DISORDERS,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'blocked-road',
      title: { en: 'When a road is blocked', vi: 'Khi một con đường bị chặn' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Perhaps someone in your family has had a stroke, or a neighbour lives with Parkinson’s. This page is only meant to help you understand a little of what happens in the brain. It cannot tell you whether anyone is ill, and it does not replace a doctor.',
            vi: 'Có thể nhà bạn từng có người bị đột quỵ, hay bên hàng xóm có người sống với bệnh Parkinson. Trang này chỉ giúp bạn hiểu thêm đôi chút về chuyện xảy ra trong não. Trang không cho biết ai có bệnh hay không, và không thay được bác sĩ.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In most strokes, a blood vessel is blocked. At the centre of the affected area, cells soon run out of oxygen, and most of them die. Around it, though, there is often a zone where cells are in trouble but can still be saved. That is why every minute counts and why a suspected stroke is always an emergency.',
            vi: 'Phần lớn ca đột quỵ là do mạch máu bị tắc. Ở giữa vùng bị ảnh hưởng, tế bào nhanh chóng thiếu oxy và phần lớn sẽ chết. Nhưng quanh đó thường có một vùng mà tế bào tuy đang gặp nguy vẫn còn cứu được. Vì thế từng phút đều quý, và hễ nghi là đột quỵ thì luôn phải coi là cấp cứu.',
          },
        },
      ],
      sources: [NHLBI_STROKE, BF_STROKE, ISCHAEMIC_STROKE],
    },
    {
      id: 'detours',
      title: { en: 'The brain looks for detours', vi: 'Não tìm đường vòng' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Two people can both have a stroke and be affected in quite different ways. One struggles to find words, the other no longer sees part of what is in front of them. It depends on which area lost its blood. For hundreds of years, doctors have learned from people who have had strokes which parts of the brain take part in speaking, seeing or moving. Much of what this site tells you began with them.',
            vi: 'Hai người cùng bị đột quỵ có thể bị ảnh hưởng rất khác nhau. Người này khó tìm ra từ để nói, người kia không còn thấy một phần những gì trước mắt. Khác nhau là do vùng nào bị mất máu nuôi. Suốt mấy trăm năm, nhờ những người từng bị đột quỵ mà giới y khoa biết phần nào của não tham gia vào việc nói, nhìn hay cử động. Nhiều điều bạn đọc trên trang web này bắt đầu từ họ.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Cells that have died usually do not grow back. But the brain can build and strengthen other connections, much as traffic finds its way through side streets when the main road is closed. In this way some abilities may return, at least in part. How much comes back differs from person to person.',
            vi: 'Tế bào đã chết thường không mọc lại. Nhưng não có thể tạo thêm và làm mạnh những kết nối khác, giống như xe cộ len qua các phố nhỏ khi đường chính bị chặn. Nhờ vậy, một số khả năng có thể trở lại, ít nhất là một phần. Trở lại được bao nhiêu thì mỗi người một khác.',
          },
        },
      ],
      sources: [BF_STROKE],
    },
    {
      id: 'auguste',
      title: { en: 'Auguste’s story', vi: 'Câu chuyện của bà Auguste' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 1901, the doctor Alois Alzheimer met a patient named Auguste in Frankfurt. She was only about fifty, yet her memory was failing. Even after he had moved to another city, he wanted to know how she was. After her death in 1906, he examined her brain under the microscope and found two kinds of clumps: some between the neurons, others inside them. When he reported this to his colleagues, hardly anyone took an interest. Four years later, the disease was given his name in a textbook.',
            vi: 'Năm 1901, bác sĩ Alois Alzheimer gặp một bệnh nhân tên là Auguste ở Frankfurt. Bà mới khoảng năm mươi tuổi mà trí nhớ đã sa sút. Cả khi đã chuyển tới thành phố khác, ông vẫn muốn biết tin về bà. Sau khi bà mất năm 1906, ông xem não của bà dưới kính hiển vi và thấy hai loại mảng vón: một loại nằm giữa các neuron, một loại nằm bên trong. Ông báo cáo trước đồng nghiệp, nhưng hầu như chẳng ai quan tâm. Bốn năm sau, căn bệnh được gọi theo tên ông trong một cuốn sách giáo khoa.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Today we know that the first changes in the cells begin ten years or more before anyone notices anything.',
            vi: 'Ngày nay ta biết những thay đổi đầu tiên ở tế bào bắt đầu từ mười năm trở lên trước khi có ai nhận ra điều gì.',
          },
        },
        {
          kind: 'box',
          title: { en: 'The feeling stays', vi: 'Cảm xúc vẫn ở lại' },
          text: {
            en: 'In a study published in 2014, 17 people with Alzheimer’s watched sad and happy film clips. Soon afterwards they remembered little of the films. The feelings lasted longer: some were still sad half an hour later, though they could not remember the film. The study used only film clips, but it gives reason to hope that a pleasant afternoon together can also leave a good feeling, even after the visit itself has been forgotten.',
            vi: 'Trong một nghiên cứu công bố năm 2014, 17 người mắc bệnh Alzheimer xem những đoạn phim buồn và vui. Ngay sau đó, họ chỉ nhớ được rất ít về phim. Nhưng cảm xúc ở lại lâu hơn: có người nửa giờ sau vẫn thấy buồn, dù không nhớ đã xem phim gì. Nghiên cứu chỉ dùng phim, nhưng cho ta lý do để hy vọng rằng một buổi chiều vui vẻ bên nhau cũng để lại cảm giác dễ chịu, dù sau đó người bệnh không còn nhớ là bạn đã tới thăm.',
          },
        },
      ],
      sources: [DISCOVERY_OF_ALZHEIMERS, BF_ALZHEIMERS, FEELINGS_WITHOUT_MEMORY],
    },
    {
      id: 'parkinson',
      title: { en: 'A doctor watches the street', vi: 'Vị bác sĩ quan sát người trên phố' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 1817, the London doctor James Parkinson described six people whose movements had changed in a similar way. Two of them he had simply noticed in the street. About the cause he could only guess, and he said so openly. He hoped that his short essay would prompt others to look into it. In his lifetime he was better known for his books on fossils. Only decades after his death did the disease receive his name.',
            vi: 'Năm 1817, bác sĩ James Parkinson ở London mô tả sáu người có cử động thay đổi theo cách giống nhau. Trong đó, hai người chỉ là người ông tình cờ để ý thấy trên phố. Về nguyên nhân, ông chỉ phỏng đoán được, và nói thẳng như vậy. Ông mong tập sách mỏng của mình sẽ thôi thúc người khác tìm hiểu tiếp. Lúc sinh thời, ông nổi tiếng hơn nhờ những cuốn sách về hoá thạch. Mãi mấy chục năm sau khi ông mất, căn bệnh mới mang tên ông.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'We now know that a small group of dopamine-making neurons in the midbrain is lost. When the disease is far along, it can be as if a brake were on: the person wants to move, the muscles are there, but the command has trouble getting through. Movements that happen by reflex can still be normal. The disease runs a very different course from one person to the next. Some are severely limited, others only slightly.',
            vi: 'Nay ta biết rằng ở người bệnh, một nhóm nhỏ neuron tiết dopamine ở não giữa mất dần. Khi bệnh đã tiến xa, có thể cứ như có chiếc phanh đang bị kéo: người bệnh muốn cử động, cơ bắp vẫn còn đó, nhưng mệnh lệnh khó đi qua. Trong khi đó, những cử động phản xạ vẫn có thể bình thường. Bệnh diễn tiến ở mỗi người rất khác nhau. Có người bị hạn chế nhiều, có người chỉ chút ít.',
          },
        },
      ],
      sources: [SHAKING_PALSY, JAMES_PARKINSON, BF_PARKINSONS, UTH_BASAL_GANGLIA_DISORDERS],
    },
    {
      id: 'open-questions',
      title: { en: 'What researchers are still looking for', vi: 'Điều các nhà nghiên cứu còn đi tìm' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Culprit or trace?', vi: 'Thủ phạm hay dấu vết?' },
              text: {
                en: 'The clumps that Alzheimer saw also occur in people without dementia. Do they set the disease off, or are they partly a result of it? So far, nobody has been able to prove either.',
                vi: 'Những mảng vón mà Alzheimer thấy cũng có ở người không bị sa sút trí tuệ. Chúng gây ra bệnh hay phần nào là hậu quả của bệnh? Tới nay chưa ai chứng minh được.',
              },
            },
            {
              lead: { en: 'Why these cells?', vi: 'Vì sao lại là những tế bào ấy?' },
              text: {
                en: 'In most people with Parkinson’s, genes and environment seem to act together. Why the neurons die is not fully understood.',
                vi: 'Ở phần lớn người mắc bệnh Parkinson, có vẻ gen và môi trường cùng góp phần. Vì sao các neuron chết đi thì vẫn chưa hiểu hết.',
              },
            },
            {
              lead: { en: 'How does the brain find its detours?', vi: 'Não tìm đường vòng bằng cách nào?' },
              text: {
                en: 'If we understood that better, we might be able to give more support to recovery after a stroke.',
                vi: 'Hiểu rõ hơn điều này, ta có thể sẽ giúp được nhiều hơn cho việc hồi phục sau đột quỵ.',
              },
            },
          ],
        },
      ],
      sources: [BF_ALZHEIMERS, BF_PARKINSONS, UTH_BASAL_GANGLIA_DISORDERS, BF_STROKE],
    },
  ],
};

/**
 * Article of the lesson "Hearing and speech". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  BEYOND_BROCA_WERNICKE, BF_COCKTAIL_PARTY, BF_HEARING, BF_LANGUAGE, BF_PATIENT_TAN, BF_SPEECH_MAP, BROCA_CASES_SCANNED, INFANT_WORD_LEARNING,
  SPEECH_SEGMENTATION, SYLLABLE_STREAMS, UTH_COCHLEA, UTH_HEARING_PATHWAYS, WERNICKE_HISTORY, WERNICKE_SPEAKING,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'one-voice',
      title: { en: 'One voice in a noisy café', vi: 'Một giọng nói giữa quán ồn' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Cups clatter, music plays, three tables are talking at once. Yet you follow your friend’s story without much trouble. It feels as if your ears had picked out that one voice.',
            vi: 'Ly tách lanh canh, nhạc đang mở, ba bàn bên cạnh cùng nói chuyện. Vậy mà bạn vẫn nghe được câu chuyện của người bạn ngồi trước mặt. Cứ như đôi tai đã chọn riêng giọng nói ấy.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'They did not. An ear has no way to let one sound in and keep another out, so everything in the café goes in together. The sorting happens in the brain.',
            vi: 'Thật ra tai không chọn. Tai không có cách nào để cho âm này vào mà chặn âm kia lại, nên mọi tiếng động trong quán đều vào cùng một lúc. Việc lựa ra giọng cần nghe diễn ra trong não.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Researchers caught this happening in people with epilepsy who had electrodes implanted in their brains. The volunteers watched clips with two speakers and were asked to follow only one. Signals from both voices reached the auditory cortex. But in areas involved in language and in controlling attention, the researchers found only the voice people were following.',
            vi: 'Các nhà nghiên cứu đã ghi lại được điều này ở những người mắc động kinh được đặt điện cực trong não. Họ xem các đoạn phim có hai người nói và được dặn chỉ chú ý một người. Tín hiệu của cả hai giọng đều lên tới vỏ não thính giác. Nhưng ở những vùng tham gia vào ngôn ngữ và điều khiển sự chú ý, người ta chỉ thấy tín hiệu của giọng đang được theo dõi.',
          },
        },
      ],
      sources: [BF_COCKTAIL_PARTY],
    },
    {
      id: 'inner-ear',
      title: { en: 'A piano that sound plays', vi: 'Cây đàn do âm thanh bấm phím' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Before any of that, trembling air has to become signals. Three tiny bones behind the eardrum strengthen the vibrations and pass them to the fluid in the inner ear. Thousands of cells topped with tiny hairs are lined up there, a little like the keys of a piano. Here, though, sound does the playing: each cell responds best to a narrow range of pitch, with high notes at one end and low notes at the other.',
            vi: 'Trước đó, không khí rung phải được đổi thành tín hiệu. Ba chiếc xương tí hon sau màng nhĩ làm rung động mạnh lên rồi truyền vào chất lỏng ở tai trong. Hàng nghìn tế bào mang chùm lông tí hon, gọi là tế bào lông, xếp hàng ở đó, hơi giống phím đàn piano. Có điều, ở đây chính âm thanh bấm phím: mỗi tế bào đáp lại mạnh nhất với một khoảng cao độ hẹp, âm cao ở đầu này, âm thấp ở đầu kia.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'This order from high to low is kept all the way up to the cortex. These “hair cells” cannot be replaced: once they die, they do not grow back. Losses add up over the years, which is why many older people hear less well, especially high notes.',
            vi: 'Thứ tự từ cao tới thấp này được giữ suốt chặng đường lên tới vỏ não. Còn tế bào lông thì mất đi là không mọc lại. Số bị mất cộng dồn theo năm tháng, vì vậy nhiều người lớn tuổi nghe kém đi, nhất là với âm cao.',
          },
        },
      ],
      sources: [BF_HEARING, UTH_COCHLEA, UTH_HEARING_PATHWAYS],
    },
    {
      id: 'finding-words',
      title: { en: 'Where does one word end?', vi: 'Một từ kết thúc ở đâu?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Listen to a language you do not speak. The words seem to run together into one long ribbon. In fact, your own language is much the same: when people talk naturally, they rarely pause between words. You notice the breaks largely because you already know the words. So how does a baby, who knows none, find out where to cut the ribbon?',
            vi: 'Bạn thử nghe một thứ tiếng mình không biết. Các từ như dính vào nhau thành một dải dài. Thật ra tiếng mẹ đẻ của bạn cũng gần như vậy: khi nói tự nhiên, người ta hiếm khi ngừng giữa các từ. Bạn nghe ra chỗ ngắt phần lớn vì đã biết từ rồi. Vậy một em bé chưa biết từ nào thì cắt dải âm thanh ấy ở đâu?',
          },
        },
        {
          kind: 'box',
          title: { en: 'Two minutes of a made-up language', vi: 'Hai phút với một ngôn ngữ bịa' },
          text: {
            en: 'In 1996, three researchers played eight-month-old babies an unbroken string of syllables. Hidden in it were a few invented words, repeated in random order with nothing to mark where each began. The only clue was that some syllables kept following each other. After just two minutes, the babies could tell the “words” from syllables that had merely ended up side by side. It seems that babies notice which sounds tend to go together.',
            vi: 'Năm 1996, ba nhà nghiên cứu cho các bé tám tháng tuổi nghe một chuỗi âm tiết liền mạch. Trong đó giấu vài từ bịa, lặp đi lặp lại theo thứ tự ngẫu nhiên, không có dấu hiệu nào báo chỗ bắt đầu. Manh mối duy nhất là có những âm tiết cứ đi liền nhau. Chỉ sau hai phút, các bé đã phân biệt được “từ” với những âm tiết chỉ tình cờ đứng cạnh nhau. Có vẻ trẻ nhỏ để ý được âm nào hay đi với âm nào.',
          },
        },
      ],
      sources: [SPEECH_SEGMENTATION, INFANT_WORD_LEARNING, SYLLABLE_STREAMS],
    },
    {
      id: 'tan',
      title: { en: 'The man who could only say “tan”', vi: 'Người đàn ông chỉ nói được “tan”' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 1861, the French doctor Paul Broca met Louis Leborgne, a patient close to death. Leborgne understood what people told him, but whatever he wanted to say, it came out as “tan”. After he died, Broca found damage in the left frontal lobe. In 1874, Carl Wernicke described a woman with nearly the opposite problem. She spoke fluently, but her words made no sense, and she had trouble understanding what others said. The damage was in her left temporal lobe.',
            vi: 'Năm 1861, bác sĩ người Pháp Paul Broca gặp Louis Leborgne, một bệnh nhân sắp qua đời. Leborgne hiểu lời người khác, nhưng muốn nói gì cũng chỉ bật ra được tiếng “tan”. Sau khi ông mất, Broca thấy thuỳ trán trái bị tổn thương. Năm 1874, Carl Wernicke kể về một phụ nữ gần như ngược lại: bà nói trôi chảy nhưng lời không có nghĩa, và khó hiểu người khác nói gì. Chỗ tổn thương nằm ở thuỳ thái dương trái.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'From this grew a tidy picture: one area for speaking, one for understanding. In 2007, researchers scanned Leborgne’s brain, which had been preserved, along with that of another of Broca’s patients. In both, the damage went deeper than Broca had seen on the surface. It had also hit the nerve fibres that link the frontal lobe with language areas further back. It was as if not only a town had been damaged, but also the bridge leading to it.',
            vi: 'Từ đó người ta vẽ ra một bức tranh gọn gàng: một vùng để nói, một vùng để hiểu. Năm 2007, các nhà nghiên cứu chụp lại bộ não còn lưu giữ của Leborgne và của một bệnh nhân khác của Broca. Ở cả hai, tổn thương ăn sâu hơn phần Broca nhìn thấy trên bề mặt. Các sợi thần kinh nối thuỳ trán với những vùng ngôn ngữ phía sau cũng bị hỏng. Giống như không chỉ một thị trấn bị hư hại, mà cả cây cầu dẫn tới đó cũng gãy.',
          },
        },
      ],
      sources: [BF_PATIENT_TAN, BF_LANGUAGE, WERNICKE_HISTORY, BROCA_CASES_SCANNED, BEYOND_BROCA_WERNICKE],
    },
    {
      id: 'moving-map',
      title: { en: 'A map still being redrawn', vi: 'Tấm bản đồ vẫn đang vẽ lại' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'Where are the two famous areas?', vi: 'Hai vùng nổi tiếng nằm chính xác ở đâu?' },
              text: {
                en: 'Researchers do not all draw Broca’s and Wernicke’s areas in the same place. In 2016, two of them even proposed giving up both names for more precise ones.',
                vi: 'Mỗi nơi vẽ vùng Broca và vùng Wernicke một khác. Năm 2016, hai nhà nghiên cứu còn đề nghị bỏ cả hai tên này để dùng những tên chính xác hơn.',
              },
            },
            {
              lead: { en: 'Is Wernicke’s area only for listening?', vi: 'Vùng Wernicke chỉ để nghe thôi sao?' },
              text: {
                en: 'Probably not. In a study published in 2026, 28 people having brain surgery for other reasons agreed to have the surface of their brains recorded. A small part of this area was active not only while they listened, but also a few tenths of a second before they spoke. The result is new, so other teams still have to test it.',
                vi: 'Có lẽ không. Trong một nghiên cứu công bố năm 2026, 28 người phải mổ não vì lý do khác đã đồng ý cho ghi hoạt động ngay trên bề mặt não. Một phần nhỏ của vùng này hoạt động không chỉ khi họ nghe, mà cả vài phần mười giây trước khi họ nói. Kết quả này còn mới, cần các nhóm khác kiểm tra thêm.',
              },
            },
            {
              lead: { en: 'What does the brain hold on to in a noisy café?', vi: 'Giữa quán ồn, não bám vào điều gì?' },
              text: {
                en: 'Perhaps the pitch or the character of a voice, perhaps an accent. Exactly what we follow is not yet well understood.',
                vi: 'Có thể là độ cao, chất giọng hay giọng vùng miền của người nói. Chính xác ta bám theo điều gì thì vẫn chưa rõ.',
              },
            },
          ],
        },
      ],
      sources: [BEYOND_BROCA_WERNICKE, BF_SPEECH_MAP, WERNICKE_SPEAKING, BF_COCKTAIL_PARTY],
    },
  ],
};

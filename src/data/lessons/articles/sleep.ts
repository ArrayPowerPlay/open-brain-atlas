/**
 * Article of the lesson "What the brain does in sleep". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  BF_SLEEP_MEMORY, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, BRAIN_CLEARANCE, DREAMING_HOT_ZONE, DREAMS_AND_SENSES, FUNCTIONS_OF_SLEEP,
  NHLBI_SLEEP_STAGES, ODOR_CUES, REM_SLEEP_CORE, SLEEP_MEMORY_ROBUST, TMR_META_ANALYSIS,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'night',
      title: { en: 'One night, several rounds', vi: 'Một đêm có nhiều vòng' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You lie down, close your eyes, and the next thing you know it is morning. The hours in between feel like a blank. Your brain, though, has been through several very different states.',
            vi: 'Bạn nằm xuống, nhắm mắt, mở mắt ra đã thấy trời sáng. Mấy tiếng ở giữa như khoảng trống. Thật ra, não đã đi qua nhiều trạng thái khác hẳn nhau.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'You start in light sleep and sink into deep sleep. Later comes a stranger kind: REM sleep. Then the round begins again. Each one takes about 80 to 100\u00a0minutes, and a night usually has four to six.',
            vi: 'Lúc đầu bạn ngủ nông, rồi chìm vào giấc ngủ sâu. Sau đó tới một kiểu ngủ lạ hơn: giấc ngủ REM. Rồi vòng mới bắt đầu. Mỗi vòng dài khoảng 80 đến 100\u00a0phút, một đêm thường có bốn đến sáu vòng.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'No two rounds are quite the same. Most deep sleep comes early in the night, most REM sleep later. Age matters, too: deep sleep peaks in early childhood and drops sharply in the teenage years.',
            vi: 'Các vòng không giống hệt nhau. Đầu đêm bạn ngủ sâu nhiều hơn, còn giấc ngủ REM dồn về cuối đêm. Tuổi tác cũng ảnh hưởng: ngủ sâu nhiều nhất ở những năm đầu đời rồi giảm mạnh ở tuổi thiếu niên.',
          },
        },
      ],
      sources: [NHLBI_SLEEP_STAGES, BF_SLEEP_MEMORY],
    },
    {
      id: 'deep-sleep',
      title: { en: 'Deep sleep: a stadium clapping in time', vi: 'Ngủ sâu: cả sân vận động vỗ tay cùng nhịp' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'How can anyone tell what a sleeping brain is doing? Researchers place small sensors on the scalp and record the brain’s electrical activity. It is a bit like hanging a microphone above a packed stadium. While you are awake, everybody chats about something different, and all you pick up is a murmur. In deep sleep, huge parts of the stadium fall silent together, clap together, then fall silent again.',
            vi: 'Làm sao biết bộ não đang ngủ làm gì? Các nhà nghiên cứu đặt đầu cảm biến nhỏ lên da đầu để ghi lại hoạt động điện của não, hơi giống treo micro trên sân vận động chật kín người. Khi bạn thức, mỗi khán giả nói một chuyện, nên micro chỉ thu được tiếng rì rầm. Khi bạn ngủ sâu, từng mảng khán đài cùng im, cùng vỗ tay, rồi lại cùng im.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'That is why the recording shows such tall, slow waves, roughly one every second. The longer you have been awake, the taller they are, and over the night they shrink again.',
            vi: 'Vì vậy, bản ghi hiện ra những con sóng cao và chậm, khoảng mỗi giây một nhịp. Bạn thức càng lâu thì sóng càng cao, rồi sóng thấp dần qua một đêm.',
          },
        },
      ],
      sources: [BF_WHAT_IS_SLEEP, BF_SLEEP_MEMORY],
    },
    {
      id: 'rem',
      title: { en: 'REM sleep: a busy brain in a still body', vi: 'Giấc ngủ REM: não bận rộn, cơ thể nằm yên' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'REM stands for “rapid eye movement”: behind closed lids, your eyes flick to and fro. The recording now looks so much like that of a waking brain that scientists also call this “paradoxical sleep”.',
            vi: 'REM là viết tắt của “rapid eye movement”: dưới mí mắt khép, mắt bạn đảo qua đảo lại rất nhanh. Bản ghi lúc này giống lúc thức tới mức người ta còn gọi đây là “giấc ngủ nghịch lý”.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Dreams are at their most vivid now. One explanation is that neurons in the brainstem stir up the cortex, helped by a chemical messenger called acetylcholine, although hardly anything arrives from the eyes and ears. On this view, a brain that is busy inside, with no world to look at, builds a world of its own.',
            vi: 'Đây cũng là lúc giấc mơ sống động nhất. Có một cách giải thích: neuron ở thân não, cùng với hoá chất truyền tin acetylcholine, khuấy động vỏ não trong khi mắt và tai gần như không gửi gì vào. Theo cách hiểu này, não bận rộn mà không có gì để nhìn, thế là tự dựng lên một thế giới.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So why do your legs stay still when you dream of running? Studies, mostly in animals, point to a small group of neurons in the brainstem. In REM sleep it switches on other neurons, and those hold back the ones in charge of your muscles. Most of your muscles go limp, apart from a twitch now and then, and you do not act out the dream. In some people this brake does not hold. They move while they dream, and may hurt themselves or the person beside them.',
            vi: 'Vậy sao mơ thấy mình đang chạy mà chân vẫn nằm yên? Các nghiên cứu, chủ yếu trên động vật, chỉ ra một nhóm nhỏ neuron ở thân não. Khi bạn ngủ REM, nhóm này kích hoạt những neuron khác để kìm các neuron điều khiển cơ. Hầu hết các cơ mềm ra, chỉ thỉnh thoảng giật nhẹ, nên bạn không làm theo giấc mơ. Ở một số người, phanh này không giữ được: họ cử động ngay trong lúc mơ, có khi làm đau chính mình hoặc người nằm cạnh.',
          },
        },
      ],
      sources: [REM_SLEEP_CORE, BF_SLEEP_REGULATION, BF_WHAT_IS_SLEEP, NHLBI_SLEEP_STAGES],
    },
    {
      id: 'memory',
      title: { en: 'Learning by day, rehearsing by night', vi: 'Ngày học, đêm ôn lại' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 1924, two researchers taught people meaningless syllables and tested them hours later. People remembered more after sleeping than after the same time awake. Perhaps sleep simply kept new distractions away. Later experiments suggested that more was going on.',
            vi: 'Năm 1924, hai nhà nghiên cứu cho người tham gia học những âm tiết vô nghĩa, vài tiếng sau thì kiểm tra. Sau khi ngủ, họ nhớ được nhiều hơn so với khi thức chừng ấy thời gian. Có thể chỉ vì lúc ngủ không có chuyện mới nào chen vào. Nhưng các thí nghiệm sau này gợi ý không chỉ có vậy.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'One clue came from rats. As a rat ran through a maze, neurons in its hippocampus fired in a certain order, place by place. When the rat dozed off, the same order came back, as if it were walking the route again. In people, too, the hippocampus and the cortex seem to “talk” during deep sleep, and this is thought to help new memories settle in.',
            vi: 'Một manh mối đến từ loài chuột. Khi chuột chạy trong mê cung, neuron ở hồi hải mã phát xung theo thứ tự ứng với từng chỗ nó đi qua. Lúc chuột ngủ, thứ tự ấy lặp lại, như thể nó đang đi lại đường cũ. Ở người, khi ngủ sâu, hồi hải mã và vỏ não dường như cũng “trò chuyện” với nhau. Có lẽ nhờ vậy mà ký ức mới bền hơn.',
          },
        },
        {
          kind: 'box',
          title: { en: 'An experiment with a smell', vi: 'Thí nghiệm với một mùi hương' },
          text: {
            en: 'In an experiment published in 2007, volunteers learned something new while there was a certain smell in the air. When they got the same smell again in deep sleep, they later remembered more, though practised skills did not improve. In REM sleep or while awake, the smell did not help. Nor did it help if it had not been there during learning.',
            vi: 'Trong một thí nghiệm công bố năm 2007, người tham gia học điều mới trong lúc ngửi một mùi hương. Khi họ ngủ sâu, nếu cho ngửi lại mùi ấy thì về sau họ nhớ tốt hơn, còn kỹ năng luyện tập thì không khá hơn. Cho ngửi khi ngủ REM hay khi thức thì không có tác dụng. Nếu lúc học không có mùi ấy thì cho ngửi khi ngủ cũng không giúp gì.',
          },
        },
      ],
      sources: [BF_SLEEP_MEMORY, FUNCTIONS_OF_SLEEP, ODOR_CUES],
    },
    {
      id: 'open-questions',
      title: { en: 'What scientists are not sure about', vi: 'Điều khoa học còn chưa chắc' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'We sleep away about a third of our lives, yet nobody can fully explain why. Some of the questions still open:',
            vi: 'Ta dành khoảng một phần ba cuộc đời để ngủ, vậy mà chưa ai giải thích trọn vẹn được vì sao. Vài câu hỏi còn bỏ ngỏ:',
          },
        },
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'How much does sleep help memory?', vi: 'Giấc ngủ giúp trí nhớ nhiều tới đâu?' },
              text: {
                en: 'Some key results did not show up again when the experiments were repeated. The benefit may be smaller, less tied to deep sleep and more dependent on the task than people used to think. Still, when 91 experiments that gave reminders during sleep, as the smell did, were pooled, they did show an effect.',
                vi: 'Có kết quả quan trọng mà làm lại thí nghiệm thì không thấy nữa. Tác dụng có thể nhỏ hơn, ít gắn với ngủ sâu hơn người ta từng nghĩ, và còn tuỳ việc cần nhớ. Dù vậy, khi gộp 91 thí nghiệm gợi nhắc trong lúc ngủ, giống cách dùng mùi hương, vẫn thấy có tác dụng.',
              },
            },
            {
              lead: { en: 'Does sleep wash the brain clean?', vi: 'Ngủ có giúp não “dọn rác”?' },
              text: {
                en: 'You may have read that it does, and some studies support the idea. But in a 2024 study in mice, a dye injected into the brain was cleared more slowly during sleep. The debate goes on.',
                vi: 'Có thể bạn từng đọc là có, và một số nghiên cứu ủng hộ ý này. Nhưng năm 2024, một nghiên cứu thấy chất màu tiêm vào não chuột được dọn đi chậm hơn khi chuột ngủ. Chuyện còn đang tranh luận.',
              },
            },
            {
              lead: { en: 'Where do dreams come from?', vi: 'Giấc mơ từ đâu ra?' },
              text: {
                en: 'They are not limited to REM sleep. In one study, people woken from REM sleep or from other sleep tended to report a dream when an area at the back of the cortex had been active. What dreams are for is still unclear.',
                vi: 'Giấc mơ không chỉ có trong giấc ngủ REM. Trong một nghiên cứu, dù bị đánh thức khi đang ngủ REM hay không, người tham gia cũng thường kể là vừa mơ nếu trước đó một vùng ở phía sau vỏ não hoạt động. Còn mơ để làm gì thì vẫn chưa rõ.',
              },
            },
          ],
        },
      ],
      sources: [FUNCTIONS_OF_SLEEP, SLEEP_MEMORY_ROBUST, TMR_META_ANALYSIS, BRAIN_CLEARANCE, DREAMING_HOT_ZONE, DREAMS_AND_SENSES],
    },
  ],
};

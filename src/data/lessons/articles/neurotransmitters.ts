/**
 * Article of the lesson "Chemical messengers". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  BF_DOPAMINE_MOVEMENT, BF_NEUROTRANSMITTERS, CAFFEINE_AND_ADENOSINE, COTRANSMISSION, LOCUS_COERULEUS, NOBEL_2000, SEROTONIN_DIVERSITY, UTH_AMINES,
  UTH_AMINO_ACIDS, UTH_CENTRAL_SYNAPSES,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'coffee',
      title: { en: 'What coffee does up there', vi: 'Cà phê làm gì trong đầu bạn' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'A cup of coffee, and a while later the world looks sharper. It feels as if you had been given energy. What caffeine mostly does, though, is take somebody else’s seat.',
            vi: 'Uống một tách cà phê, lát sau bạn thấy đầu óc tỉnh hẳn. Cảm giác như vừa được tiếp thêm năng lượng. Thật ra, việc chính caffeine làm là chiếm chỗ ngồi của kẻ khác.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'That somebody is adenosine, a chemical your own brain makes. It is thought to build up when you stay awake for a long time. It makes many neurons release less of their messages. By settling on its receptors, it helps to make you sleepy. Caffeine fits the same receptors but does not switch them on. It just sits there, and adenosine finds the seat taken. You are no more rested than before; the message about it is just not getting through.',
            vi: 'Kẻ đó là adenosine, một chất do chính não bạn tạo ra. Người ta cho rằng khi bạn thức lâu, chất này tích lại nhiều dần. Adenosine khiến nhiều neuron gửi tin đi ít hơn. Khi ngồi vào thụ thể của mình, chất này góp phần làm bạn buồn ngủ. Caffeine cũng ngồi vừa những chỗ ấy nhưng không bật chúng lên. Caffeine chỉ ngồi đó, và adenosine tới thì hết chỗ. Bạn chưa hề được nghỉ thêm, chỉ là tin báo mệt không tới nơi.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Why can one person drink an espresso after dinner and sleep soundly while another lies awake? Part of the answer lies in genes: people differ in the receptors for adenosine. Regular drinkers also seem to adapt to some extent, though how far is still debated.',
            vi: 'Vì sao có người uống cà phê sau bữa tối vẫn ngủ ngon, người khác lại trằn trọc? Một phần do gen: thụ thể adenosine của mỗi người hơi khác nhau. Người uống đều hằng ngày dường như cũng quen dần phần nào, nhưng quen tới mức nào thì còn tranh luận.',
          },
        },
      ],
      sources: [CAFFEINE_AND_ADENOSINE, UTH_AMINO_ACIDS],
    },
    {
      id: 'letters-and-loudspeakers',
      title: { en: 'Letters and loudspeakers', vi: 'Thư tay và loa phát thanh' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'The brain’s messengers do not all work in the same way. Glutamate and GABA mostly act like a letter handed to one person. They cross the gap to the neuron opposite, and the effect is often over within a few hundredths of a second. You need that kind of speed to speak, move or catch a ball.',
            vi: 'Các chất truyền tin trong não không làm việc giống nhau. Glutamate và GABA phần lớn giống lá thư trao tận tay một người. Chúng vượt qua khe sang neuron đối diện, và tác động thường chỉ kéo dài vài phần trăm giây. Phải nhanh như vậy bạn mới nói năng, cử động hay chụp được quả bóng.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Dopamine, noradrenaline and serotonin are often more like a loudspeaker in a station. Many of the nerve endings that release them face no particular partner. The chemical spreads out and reaches several cells nearby. Its effects can last from seconds to hours. Rather than carrying one precise piece of news, it changes how those cells respond to all the letters they receive.',
            vi: 'Còn dopamine, noradrenaline và serotonin nhiều khi giống chiếc loa ở nhà ga. Nhiều đầu dây thần kinh thả các chất này mà không hướng vào đối tượng riêng nào. Chất toả ra xung quanh và tới được vài tế bào gần đó. Tác động có thể kéo dài từ vài giây tới vài giờ. Các chất này không hẳn mang một tin cụ thể, mà làm thay đổi cách những tế bào ấy đáp lại các lá thư nhận được.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Say something crashes in the next room. A tiny group of neurons in the pons fires hard and sends out noradrenaline. In the cortex, this is thought to turn faint signals down and stronger ones up, like an announcement to the whole station: stop chatting and listen!',
            vi: 'Chẳng hạn, phòng bên có tiếng đổ vỡ. Một nhóm neuron rất nhỏ ở cầu não phát xung dồn dập và gửi noradrenaline đi. Ở vỏ não, người ta cho rằng chất này làm tín hiệu yếu mờ đi, còn tín hiệu mạnh hơn thì rõ lên, như lời thông báo cho cả nhà ga: đừng trò chuyện nữa, nghe đây!',
          },
        },
      ],
      sources: [UTH_CENTRAL_SYNAPSES, UTH_AMINO_ACIDS, UTH_AMINES, NOBEL_2000],
    },
    {
      id: 'carlsson',
      title: { en: 'The rabbits that moved again', vi: 'Những con thỏ cử động trở lại' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In the 1950s, hardly anybody took dopamine seriously. It was thought to be a mere halfway stage on the way to noradrenaline. A young Swedish researcher, Arvid Carlsson, thought otherwise after an experiment in 1957.',
            vi: 'Những năm 1950, gần như không ai để ý tới dopamine. Người ta nghĩ đây chỉ là chất trung gian để tạo ra noradrenaline. Sau một thí nghiệm năm 1957, nhà nghiên cứu trẻ người Thuỵ Điển Arvid Carlsson nghĩ khác.',
          },
        },
        {
          kind: 'box',
          title: { en: 'One missing chemical', vi: 'Thiếu đúng một chất' },
          text: {
            en: 'Carlsson gave rabbits a drug that empties the brain’s stores of several messengers. The animals went stiff and stopped moving. Then he gave them L-dopa, which the brain turns into dopamine, and they moved again. In their brains he found plenty of dopamine but little noradrenaline. The raw material for serotonin did not help animals in this state.',
            vi: 'Carlsson cho thỏ dùng một loại thuốc làm cạn kho dự trữ của nhiều chất truyền tin trong não. Thỏ cứng đờ, không cử động nữa. Rồi ông cho chúng L-dopa, chất mà não biến thành dopamine, và chúng cử động trở lại. Trong não thỏ lúc ấy có rất nhiều dopamine nhưng ít noradrenaline. Còn nguyên liệu để tạo serotonin thì không giúp được con vật ở tình trạng này.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'So dopamine was a messenger in its own right. Carlsson also found a lot of it in the basal ganglia, and he noticed that what had happened to the rabbits resembled Parkinson’s disease. That led others to develop L-dopa as a treatment. It does not cure the disease, but it is still in use. Carlsson received a share of the Nobel Prize in 2000.',
            vi: 'Vậy dopamine tự nó đã là một chất truyền tin. Carlsson còn thấy chất này có nhiều ở hạch nền, và nhận ra tình trạng của thỏ lúc ấy giống với bệnh Parkinson. Từ đó, những người khác phát triển L-dopa thành thuốc. Thuốc này không chữa khỏi bệnh, nhưng đến nay vẫn được dùng. Còn Carlsson là một trong ba người nhận giải Nobel năm 2000.',
          },
        },
      ],
      sources: [BF_DOPAMINE_MOVEMENT, NOBEL_2000],
    },
    {
      id: 'nicknames',
      title: { en: 'The trouble with nicknames', vi: 'Rắc rối vì biệt danh' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You may have met dopamine as “the pleasure chemical” and serotonin as “the happiness chemical”. The rabbits already show why that does not work: what they had lost was movement. Dopamine also helps control milk production after birth. Serotonin takes part in sleep and appetite, and there is some in your gut lining and your blood.',
            vi: 'Có thể bạn từng nghe gọi dopamine là “chất khoái cảm”, serotonin là “chất hạnh phúc”. Mấy con thỏ đã cho thấy gọi như vậy là không ổn: thứ chúng mất là khả năng cử động. Dopamine còn góp phần điều khiển việc cơ thể tạo sữa sau khi sinh. Serotonin thì tham gia vào giấc ngủ, sự thèm ăn, và có cả ở niêm mạc ruột lẫn trong máu.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'What is more, each has several kinds of receptor. One family of dopamine receptors makes a neuron easier to excite, another makes it harder. The chemical is the same; the listeners differ.',
            vi: 'Hơn nữa, mỗi chất có nhiều loại thụ thể. Một họ thụ thể dopamine làm neuron dễ bị kích thích hơn, họ khác lại làm khó hơn. Chất thì vẫn vậy, chỉ người nghe là khác.',
          },
        },
      ],
      sources: [BF_NEUROTRANSMITTERS, UTH_AMINES],
    },
    {
      id: 'open-questions',
      title: { en: 'More mixed than we thought', vi: 'Pha trộn hơn ta tưởng' },
      blocks: [
        {
          kind: 'list',
          items: [
            {
              lead: { en: 'One neuron, one chemical?', vi: 'Mỗi neuron một chất?' },
              text: {
                en: 'No: it is now accepted that a neuron can release several. With perhaps 200 or more messengers in the nervous system, what these mixtures do is still largely open.',
                vi: 'Không phải: nay người ta thừa nhận một neuron có thể thả ra nhiều chất. Hệ thần kinh có lẽ có từ 200 chất truyền tin trở lên, nên các hỗn hợp ấy làm gì thì phần lớn vẫn còn bỏ ngỏ.',
              },
            },
            {
              lead: { en: 'One loudspeaker, or many?', vi: 'Một chiếc loa hay nhiều chiếc?' },
              text: {
                en: 'The noradrenaline neurons in the pons were long seen as one loudspeaker for the whole brain. Newer studies, mostly in rodents, suggest groups that reach different areas. Among serotonin neurons, some groups even seem to have opposite effects on emotion.',
                vi: 'Các neuron noradrenaline ở cầu não từ lâu được xem như một chiếc loa chung cho cả não. Nghiên cứu gần đây, chủ yếu trên loài gặm nhấm, gợi ý rằng có những nhóm hướng tới các vùng khác nhau. Còn ở neuron serotonin, một số nhóm dường như thậm chí tác động trái ngược nhau lên cảm xúc.',
              },
            },
          ],
        },
      ],
      sources: [COTRANSMISSION, LOCUS_COERULEUS, SEROTONIN_DIVERSITY],
    },
  ],
};

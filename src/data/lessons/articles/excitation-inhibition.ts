/**
 * Article of the lesson "Excite or inhibit". What each source says, sentence by sentence, was compared before writing;
 * docs/link-check.md tells how much of each page was read.
 */
import {
  BALANCED_CORTEX, GABA_ARTIFACT, GABA_IN_LIVING_PUPS, GABA_IN_YOUNG_BRAINS, GLYCINE_HISTORY, INHIBITION_REVIEW, SOUP_AND_SPARKS,
  SYNAPSE_COUNT, UTH_AMINO_ACIDS, UTH_CENTRAL_SYNAPSES,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'knee',
      title: { en: 'A tap on the knee', vi: 'Gõ nhẹ vào đầu gối' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'You sit on the edge of a table, a doctor taps you just below the kneecap, and your lower leg swings up. It looks like one simple command: kick! In fact, two went out at once.',
            vi: 'Bạn ngồi trên mép bàn, bác sĩ gõ nhẹ ngay dưới xương bánh chè, thế là cẳng chân đá lên. Trông như chỉ có một mệnh lệnh đơn giản: đá! Thật ra có tới hai mệnh lệnh được gửi đi cùng lúc.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The tap stretches a muscle in your thigh for a moment. Neurons that sense the stretch report it to the spinal cord, and there the message splits. One branch excites the neurons that make this muscle pull, and your leg straightens. The other goes through a go-between, a neuron that inhibits. It quiets the neurons of the opposite muscle, the one that bends your knee. Without this second message, the two muscles could end up pulling against each other.',
            vi: 'Cú gõ làm một cơ ở đùi giãn ra trong chốc lát. Các neuron cảm nhận độ giãn báo tin về tuỷ sống, và ở đó tin chia làm hai ngả. Một ngả kích thích những neuron làm chính cơ này co lại, nên chân duỗi ra. Ngả kia đi qua một neuron trung gian chuyên ức chế. Neuron này làm dịu các neuron của cơ đối diện, cơ dùng để gập gối. Thiếu tin thứ hai, hai cơ có thể kéo ngược nhau.',
          },
        },
      ],
      sources: [UTH_CENTRAL_SYNAPSES, GLYCINE_HISTORY],
    },
    {
      id: 'bucket',
      title: { en: 'A leaky bucket', vi: 'Chiếc xô thủng' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'A single impulse from one of those stretch sensors changes the voltage of the next neuron by only about a thousandth of a volt. On its own, that is hardly ever enough. Picture a leaky bucket that has to overflow. One cup of water drains away. You need several people pouring at once, or one person pouring cup after cup before the water has run out. Neurons use both ways.',
            vi: 'Một xung điện lẻ từ neuron cảm nhận độ giãn chỉ làm điện thế của neuron kế tiếp thay đổi khoảng một phần nghìn vôn. Chừng ấy hầu như không bao giờ đủ. Hãy hình dung một chiếc xô thủng mà ta muốn đổ cho tràn. Đổ một cốc thì nước rỉ đi hết. Phải có nhiều người cùng đổ, hoặc một người đổ liên tiếp trước khi nước kịp cạn. Neuron dùng cả hai cách.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Where the water goes in matters, too. When researchers counted synapses on one type of neuron in the rat hippocampus, they arrived at about 30,000 excitatory ones but only about 1,700 inhibitory ones. Many of those few sit on or near the cell body, close to the place where the neuron “decides”, so they carry a lot of weight.',
            vi: 'Tín hiệu đi vào ở đâu cũng quan trọng. Khi đếm synapse trên một loại neuron ở hồi hải mã của chuột cống, các nhà nghiên cứu tính ra khoảng 30.000 synapse kích thích, nhưng chỉ khoảng 1.700 synapse ức chế. Nhiều synapse trong số ít ỏi này nằm ngay trên thân tế bào hoặc gần đó, sát nơi neuron “ra quyết định”, nên tiếng nói rất có sức nặng.',
          },
        },
      ],
      sources: [UTH_CENTRAL_SYNAPSES, UTH_AMINO_ACIDS, SYNAPSE_COUNT],
    },
    {
      id: 'eccles',
      title: { en: 'The man who proved himself wrong', vi: 'Người tự chứng minh mình sai' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'For years, John Eccles was the leading defender of the idea that neurons in the brain and spinal cord pass signals on by electricity alone. Chemicals, he thought, would be too slow. Inhibition put this to the test.',
            vi: 'Suốt nhiều năm, John Eccles là người lên tiếng mạnh mẽ nhất cho ý tưởng rằng neuron ở não và tuỷ sống chuyển tín hiệu cho nhau chỉ bằng điện. Ông cho rằng hoá chất thì quá chậm. Chính sự ức chế đã thử thách ý tưởng này.',
          },
        },
        {
          kind: 'box',
          title: { en: 'August 1951', vi: 'Tháng 8 năm 1951' },
          text: {
            en: 'Eccles and his team placed the tip of a very fine electrode inside a single neuron in the spinal cord of a cat. It belonged to the circuit you know from the knee. When they stimulated the nerve from the neuron’s own muscle, its voltage rose. When they stimulated the nerve from the opposite muscle, it dipped instead. His electrical theory could not explain that dip. Eccles changed his mind at once and wrote to Henry Dale, his chief opponent.',
            vi: 'Eccles và cộng sự đưa đầu một điện cực rất mảnh vào bên trong một neuron ở tuỷ sống mèo, thuộc đúng kiểu mạch ở đầu gối vừa kể. Khi họ kích thích dây thần kinh từ cơ của chính neuron đó, điện thế tăng lên. Khi họ kích thích dây thần kinh từ cơ đối diện, điện thế lại tụt xuống. Thuyết truyền tin bằng điện của ông không giải thích được cú tụt này. Eccles đổi ý ngay và viết thư cho Henry Dale, đối thủ chính của mình.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The two had argued for years, yet always with respect and even with humour. Dale compared the change of heart to Saul on the road to Damascus, who suddenly sees the light. Eccles went on studying chemical signals and received a Nobel Prize in 1963.',
            vi: 'Hai người tranh luận suốt nhiều năm nhưng luôn tôn trọng nhau, có lúc còn đùa vui. Dale ví cú đổi ý này với chuyện Saul trong Kinh Thánh, người bỗng thấy ánh sáng trên đường tới Damascus. Eccles tiếp tục nghiên cứu tín hiệu hoá học và nhận giải Nobel năm 1963.',
          },
        },
      ],
      sources: [SOUP_AND_SPARKS, GLYCINE_HISTORY],
    },
    {
      id: 'brakes',
      title: { en: 'Why a brain needs brakes', vi: 'Vì sao não cần phanh' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: '“Inhibit” sounds like something bad. The poison strychnine shows what happens without it. It blocks one of the chemicals that inhibitory neurons use, mainly in the spinal cord. Neurons become overexcited, and the muscles can no longer relax properly, because the message to let go does not get through.',
            vi: 'Chữ “ức chế” nghe như chuyện không hay. Chất độc strychnine cho thấy điều gì xảy ra khi thiếu sự ức chế. Chất này chặn một trong những hoá chất mà neuron ức chế sử dụng, chủ yếu ở tuỷ sống. Neuron bị kích thích quá mức, còn cơ bắp không thả lỏng được như bình thường, vì mệnh lệnh “buông ra” không tới nơi.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The cortex, too, seems to keep both sides close to balance, at rest as well as when signals arrive from the senses. Balance does not mean standstill. A car with good brakes can be driven faster and more precisely, and researchers think something similar holds here: inhibition helps to shape which neurons answer, and when.',
            vi: 'Vỏ não dường như cũng giữ hai phía gần cân bằng, cả khi nghỉ lẫn khi có tín hiệu từ giác quan. Cân bằng không có nghĩa là đứng yên. Xe có phanh tốt thì chạy được nhanh và chính xác hơn. Các nhà nghiên cứu cho rằng ở đây cũng tương tự: sự ức chế góp phần định hình neuron nào đáp lại, và đáp lại lúc nào.',
          },
        },
      ],
      sources: [UTH_AMINO_ACIDS, GLYCINE_HISTORY, BALANCED_CORTEX, INHIBITION_REVIEW],
    },
    {
      id: 'open-questions',
      title: { en: 'Does the brake start out as an accelerator?', vi: 'Lúc đầu, phanh có phải là chân ga?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'GABA is the chemical behind most inhibition in the adult brain. In very young neurons, however, many experiments found the reverse: GABA pushed the voltage up and sometimes even made the neuron fire. Some researchers see this as a general rule of development that helps the first circuits to form.',
            vi: 'GABA là hoá chất đứng sau phần lớn sự ức chế trong não trưởng thành. Nhưng ở những neuron còn rất non, nhiều thí nghiệm lại thấy điều ngược lại: GABA đẩy điện thế lên, đôi khi còn làm neuron phát xung. Một số nhà nghiên cứu xem đây là quy luật chung của quá trình phát triển, giúp hình thành những mạch đầu tiên.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Others objected in 2012. Much of the evidence, they said, came from thin slices of brain, and cutting may injure the neurons and change how they react. In living rat pups only a few days old, they argued, GABA already holds activity back. The first group answered that the effect is not limited to slices. In 2015, a study of living newborn mice found a bit of both: GABA did push the voltage up in most of the young neurons it tested, but it did not make them fire, and it calmed the network as a whole. The lesson for the rest of us: whether a signal means “go” or “stop” depends on the cell that receives it.',
            vi: 'Năm 2012, có người phản bác. Theo họ, phần lớn bằng chứng đến từ những lát não mỏng, mà nhát cắt có thể làm neuron bị thương và phản ứng khác đi. Còn ở chuột cống con đang sống, mới vài ngày tuổi, họ cho rằng GABA đã kìm hoạt động lại rồi. Nhóm kia đáp rằng hiệu ứng này không chỉ có ở lát cắt. Năm 2015, một nghiên cứu trên chuột nhắt sơ sinh đang sống thấy mỗi bên đúng một phần: GABA có đẩy điện thế lên ở phần lớn neuron non được đo, nhưng không làm chúng phát xung, và nhìn chung vẫn làm dịu cả mạng. Còn với chúng ta, bài học là: một tín hiệu mang nghĩa “đi” hay “dừng” còn tuỳ tế bào nhận.',
          },
        },
      ],
      sources: [UTH_AMINO_ACIDS, GABA_IN_YOUNG_BRAINS, GABA_ARTIFACT, GABA_IN_LIVING_PUPS],
    },
  ],
};

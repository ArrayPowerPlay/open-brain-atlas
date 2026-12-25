/**
 * Article of the lesson "Neurons firing together". What each source says, sentence by sentence, was compared before
 * writing; docs/link-check.md tells how much of each page was read.
 */
import {
  ALPHA_AND_EYES, BERGER_REVIEW, BF_NEURAL_NETWORKS, BF_WHAT_IS_SLEEP, GAMMA_IN_VISION, GAMMA_OSCILLATIONS, GAMMA_WITH_LIGHT, UTH_AMINO_ACIDS,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'close-your-eyes',
      title: { en: 'Close your eyes for a moment', vi: 'Thử nhắm mắt lại một lát' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'If you had sensors on your scalp now, this is what they would probably show: as you close your eyes and relax, even waves appear over the back of your head, about ten every second. Open your eyes, and they shrink away.',
            vi: 'Nếu lúc này trên da đầu bạn có gắn cảm biến, có lẽ chúng sẽ ghi được điều sau: bạn nhắm mắt, thả lỏng, thế là phía sau đầu hiện ra những con sóng đều đặn, khoảng mười sóng mỗi giây. Bạn mở mắt thì sóng xẹp đi.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The German psychiatrist Hans Berger described these waves in 1929, but few people took notice. In 1934, Nobel Prize winner Edgar Adrian and the engineer Brian Matthews set out to show that they were nothing but noise. The waves turned up in their own recordings, and vanished when the eyes opened, just as Berger had said.',
            vi: 'Bác sĩ tâm thần người Đức Hans Berger mô tả những con sóng này vào năm 1929, nhưng ít ai để ý. Năm 1934, Edgar Adrian, người từng nhận giải Nobel, và kỹ sư Brian Matthews định chứng minh đó chỉ là nhiễu. Thế rồi sóng hiện ra trong chính bản ghi của họ, và biến mất khi mở mắt, đúng như Berger đã nói.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The signal of one neuron is far too faint to be noticed from outside. A wave like this means that a great many are rising and falling together. But who sets the beat?',
            vi: 'Tín hiệu của một neuron quá yếu, từ bên ngoài không thể nhận ra. Có sóng như vậy nghĩa là rất nhiều neuron đang cùng lên cùng xuống. Nhưng ai là người bắt nhịp?',
          },
        },
      ],
      sources: [BF_NEURAL_NETWORKS, BERGER_REVIEW, BF_WHAT_IS_SLEEP],
    },
    {
      id: 'traffic-light',
      title: { en: 'A traffic light without a traffic officer', vi: 'Đèn giao thông không cần người điều khiển' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Think of cars on a road. They arrive one by one, at any old time. Then a light turns red, and they all wait. When it turns green, they set off in a bunch. Nobody told the drivers to go together. The stop did that.',
            vi: 'Hãy nghĩ tới xe cộ trên đường. Xe tới lác đác, chẳng theo giờ giấc nào. Rồi đèn đỏ bật lên, tất cả cùng chờ. Đèn chuyển xanh, cả đoàn xe cùng chạy. Không ai bảo các tài xế phải đi cùng lúc. Chính lần dừng ấy đã gom họ lại.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'In the fast rhythm called gamma, inhibitory neurons are thought to play the part of the red light. They hold many neighbours back at once, and the hold wears off for all of them at about the same time. In this network, though, the cars work the light themselves: when the excitatory neurons fire, they set off the inhibitory ones, and everything stops again. A loop like that needs no conductor. And not every car gets through on every green: a single neuron often misses beats, so the rhythm only shows in the crowd.',
            vi: 'Trong nhịp nhanh gọi là gamma, người ta cho rằng neuron ức chế đóng vai đèn đỏ. Chúng kìm nhiều neuron xung quanh cùng một lúc, rồi tác dụng kìm cũng hết gần như cùng lúc ở tất cả. Có điều, trong mạng này chính xe cộ bật đèn: neuron kích thích phát xung thì kéo theo neuron ức chế, và mọi thứ lại dừng. Một vòng lặp như vậy không cần nhạc trưởng. Cũng không phải lần đèn xanh nào xe nào cũng qua được: từng neuron hay bỏ nhịp, nên phải nhìn cả đám đông mới thấy nhịp.',
          },
        },
      ],
      sources: [GAMMA_OSCILLATIONS, GAMMA_WITH_LIGHT],
    },
    {
      id: 'flashes',
      title: { en: 'Setting the beat with light', vi: 'Dùng ánh sáng để bắt nhịp' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'It is a neat idea, but is it true? To find out, you would have to switch on just one type of neuron in a living brain. In 2009, a team in the United States managed to do so.',
            vi: 'Ý tưởng nghe rất gọn, nhưng có đúng không? Muốn biết, phải bật được riêng một loại neuron trong bộ não sống. Năm 2009, một nhóm nghiên cứu ở Mỹ làm được điều đó.',
          },
        },
        {
          kind: 'box',
          title: { en: 'Which neurons can carry the rhythm?', vi: 'Loại neuron nào giữ được nhịp?' },
          text: {
            en: 'The researchers made one kind of inhibitory neuron in mice sensitive to light. Then they flashed light onto the cortex of the anaesthetised animals, at anything from 8 to 200 flashes a second. The network joined in strongly only at about 20 to 80 flashes, most of all around 40: roughly the range of gamma. In other mice they made excitatory neurons sensitive to light. Those could only strengthen slower rhythms, of about 8 to 24 a second.',
            vi: 'Các nhà nghiên cứu làm cho một loại neuron ức chế ở chuột nhạy với ánh sáng. Rồi họ chiếu đèn nháy lên vỏ não của chuột đã được gây mê, từ 8 tới 200 lần mỗi giây. Cả mạng chỉ hoà theo rõ rệt khi đèn nháy khoảng 20 đến 80 lần, mạnh nhất ở quãng 40, tức là gần như trùng với khoảng của nhịp gamma. Ở những con chuột khác, họ làm cho neuron kích thích nhạy với ánh sáng. Các neuron này chỉ làm mạnh được những nhịp chậm hơn, khoảng 8 đến 24 lần mỗi giây.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The rhythm also mattered for what got through. When a whisker was touched, the cortex answered more or less strongly depending on the moment within the beat, a bit like arriving at a light on red or on green.',
            vi: 'Nhịp này còn ảnh hưởng tới việc tín hiệu nào lọt qua. Khi một sợi ria bị chạm vào, vỏ não đáp lại mạnh hay yếu tuỳ lúc đó rơi vào đoạn nào của nhịp, hơi giống khi bạn tới ngã tư đúng lúc đèn đỏ hay đèn xanh.',
          },
        },
      ],
      sources: [GAMMA_WITH_LIGHT],
    },
    {
      id: 'too-much',
      title: { en: 'More in step is not better', vi: 'Càng đều nhịp không có nghĩa là càng tốt' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'It is tempting to think that a brain in step is a brain at its best. Yet when you are awake and concentrating, many neurons are busy with different things, and the waves on the scalp are mostly small. The tall, orderly ones belong to deep sleep. And when inhibition fails, too many neurons may fire at once. That is one explanation for how some epileptic seizures begin.',
            vi: 'Ta dễ nghĩ rằng não càng đều nhịp thì càng làm việc tốt. Nhưng khi bạn thức và đang tập trung, nhiều neuron bận những việc khác nhau, nên sóng trên da đầu thường nhỏ. Những con sóng cao, ngay ngắn lại là của giấc ngủ sâu. Còn khi sự ức chế suy yếu, có thể có quá nhiều neuron phát xung cùng lúc. Đó là một cách giải thích vì sao một số cơn động kinh bắt đầu.',
          },
        },
      ],
      sources: [BF_WHAT_IS_SLEEP, BF_NEURAL_NETWORKS, UTH_AMINO_ACIDS],
    },
    {
      id: 'open-questions',
      title: { en: 'Engine or engine noise?', vi: 'Động cơ, hay chỉ là tiếng động cơ?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'What is gamma good for? In the late 1980s, researchers saw that neurons in the visual cortex of cats fired in step when they responded to parts of the same object. Perhaps, some thought, the shared beat ties the parts into one picture.',
            vi: 'Nhịp gamma để làm gì? Cuối những năm 1980, các nhà nghiên cứu thấy neuron ở vỏ não thị giác của mèo phát xung cùng nhịp khi chúng đáp lại những phần của cùng một vật. Có người nghĩ: biết đâu chính nhịp chung ấy gắn các phần lại thành một hình trọn vẹn.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Others see it as a by-product, like the hum of an engine: it tells you that the engine is running, but it does not turn the wheels. They point out that the beat comes in short, irregular bursts, and that its speed differs from place to place even for one object. A review from 2022 concluded that gamma is still a mystery. The waves you make by closing your eyes hold surprises, too. They were once taken for a sign of idling, but now they are thought to take part in attention.',
            vi: 'Người khác xem đó là sản phẩm phụ, như tiếng ù của động cơ: nghe thì biết máy đang chạy, nhưng tiếng ù không làm quay bánh xe. Họ chỉ ra rằng nhịp này tới từng đợt ngắn, thất thường, và tốc độ mỗi chỗ một khác dù cùng là một vật. Một bài tổng quan năm 2022 kết luận gamma vẫn còn là bí ẩn. Những con sóng khi bạn nhắm mắt cũng gây bất ngờ. Chúng từng bị coi là dấu hiệu não chạy không tải, còn nay được cho là có tham gia vào sự chú ý.',
          },
        },
      ],
      sources: [GAMMA_IN_VISION, ALPHA_AND_EYES],
    },
  ],
};

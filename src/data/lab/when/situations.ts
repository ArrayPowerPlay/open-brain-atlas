/**
 * The five situations of the experiment "When you…": what happens step by step, and what each part of the brain has to do
 * with it. Every sentence rests on the sources in ../sources.ts; docs/link-check.md says which one supports what.
 */
import type { Localized } from '../../../i18n/index.ts';
import type { PartId } from './parts.ts';

export interface SituationStep {
  /** Length at the usual pace, long enough to read the text. */
  seconds: number;
  title: Localized;
  text: Localized;
}

export interface Situation {
  id: string;
  /** The word on the switch, after "When you…". */
  word: Localized;
  /** The same in the middle of a sentence. */
  clause: Localized;
  steps: readonly SituationStep[];
  /** What each part that the steps name has to do here. */
  roles: Partial<Record<PartId, Localized>>;
}

/** Returns the situation unchanged, but lets TypeScript remember its id. */
const situation = <const Id extends string>(content: Situation & { id: Id }): Situation & { id: Id } => content;

export const SITUATIONS = [
  situation({
    id: 'fear',
    word: { en: 'are afraid', vi: 'sợ' },
    clause: { en: 'when you are afraid', vi: 'khi sợ' },
    steps: [
      {
        seconds: 8,
        title: { en: 'A dark shape in the corner', vi: 'Một bóng đen trong góc' },
        text: {
          en: 'You see something, but not what it is. The signals from your eyes reach the thalamus, a relay deep in the brain.',
          vi: 'Bạn thấy một thứ gì đó mà chưa biết là gì. Tín hiệu từ mắt đi tới đồi thị, trạm trung chuyển nằm sâu trong não.',
        },
      },
      {
        seconds: 10,
        title: { en: 'Two ways to the amygdala', vi: 'Hai đường tới hạch hạnh nhân' },
        text: {
          en: 'One way is short: quick, but the message is rough. The other goes through the cortex: slower, but it tells you more about what is there.',
          vi: 'Một đường ngắn: tới nhanh nhưng tin còn sơ sài. Đường kia vòng qua vỏ não: chậm hơn nhưng cho biết rõ hơn đó là gì.',
        },
      },
      {
        seconds: 9,
        title: { en: 'The body gets ready', vi: 'Cơ thể vào thế sẵn sàng' },
        text: {
          en: 'From the amygdala, signals go on to the hypothalamus and the brainstem. Heartbeat, blood pressure and breathing change.',
          vi: 'Từ hạch hạnh nhân, tín hiệu đi tiếp tới vùng dưới đồi và thân não. Nhịp tim, huyết áp và nhịp thở thay đổi.',
        },
      },
      {
        seconds: 9,
        title: { en: 'Only a coat on a hook', vi: 'Hoá ra chỉ là cái áo treo' },
        text: {
          en: 'The front of the brain and the amygdala exchange signals, and the hippocampus helps to tell places apart. So a fright can be judged again.',
          vi: 'Phần trước của não và hạch hạnh nhân trao đổi tín hiệu, còn hồi hải mã giúp phân biệt nơi này với nơi khác. Nhờ vậy ta đánh giá lại được cơn giật mình.',
        },
      },
    ],
    roles: {
      frontal: {
        en: 'Its front part exchanges signals with the amygdala. That helps you to weigh the danger and to hold back a first impulse.',
        vi: 'Phần phía trước trao đổi tín hiệu với hạch hạnh nhân, giúp ta cân nhắc mối nguy và kìm lại phản ứng đầu tiên.',
      },
      occipital: { en: 'It works out what the dark shape looks like. This takes longer than the short way to the amygdala.', vi: 'Nơi đây phân tích xem bóng đen trông ra sao. Việc này lâu hơn đường ngắn tới hạch hạnh nhân.' },
      temporal: { en: 'What has been seen passes through here on its way to the amygdala.', vi: 'Những gì đã nhìn thấy đi qua đây trên đường tới hạch hạnh nhân.' },
      thalamus: { en: 'It passes signals from the eyes on in two directions: straight to the amygdala, and to the cortex.', vi: 'Nơi đây chuyển tín hiệu từ mắt đi hai hướng: thẳng tới hạch hạnh nhân, và lên vỏ não.' },
      hypothalamus: { en: 'It receives signals from the amygdala and takes part in changing heartbeat, blood pressure and breathing.', vi: 'Nhận tín hiệu từ hạch hạnh nhân và góp phần thay đổi nhịp tim, huyết áp, nhịp thở.' },
      hippocampus: { en: 'It helps to tell one surrounding from another: a shadow at home or on a strange road.', vi: 'Góp phần phân biệt khung cảnh này với khung cảnh khác: cái bóng ở nhà hay trên con đường lạ.' },
      amygdala: { en: 'News from many senses comes together here and is linked to past threats. It takes part in pleasant learning, too.', vi: 'Tin từ nhiều giác quan gặp nhau ở đây và được gắn với những lần gặp nguy trước kia. Nó cũng góp phần học những điều dễ chịu.' },
      brainstem: { en: 'Signals from the amygdala arrive here and help to change breathing, heartbeat and blood pressure.', vi: 'Tín hiệu từ hạch hạnh nhân tới đây, góp phần thay đổi nhịp thở, nhịp tim và huyết áp.' },
    },
  }),
  situation({
    id: 'read',
    word: { en: 'read', vi: 'đọc' },
    clause: { en: 'when you read', vi: 'khi đọc' },
    steps: [
      {
        seconds: 9,
        title: { en: 'Black strokes on white', vi: 'Nét đen trên nền trắng' },
        text: {
          en: 'Signals from the eyes travel through the thalamus to the back of the brain. Single letters keep mostly these early visual areas busy.',
          vi: 'Tín hiệu từ mắt qua đồi thị tới phía sau não. Nếu chỉ là từng chữ cái thì chủ yếu những vùng thị giác đầu tiên này bận rộn.',
        },
      },
      {
        seconds: 9,
        title: { en: 'Letters become a word', vi: 'Chữ cái ghép thành từ' },
        text: {
          en: 'More areas join in. One of them, between the occipital and temporal lobes, takes shape while children learn to read.',
          vi: 'Thêm nhiều vùng góp sức. Một vùng nằm giữa thuỳ chẩm và thuỳ thái dương chỉ hình thành khi trẻ học đọc.',
        },
      },
      {
        seconds: 9,
        title: { en: 'Words become a sentence', vi: 'Từ ghép thành câu' },
        text: {
          en: 'Areas for language in the temporal and frontal lobes exchange signals. Together they put the meanings of single words into one thought.',
          vi: 'Các vùng ngôn ngữ ở thuỳ thái dương và thuỳ trán trao đổi tín hiệu, cùng nhau ghép nghĩa từng từ thành một ý trọn vẹn.',
        },
      },
      {
        seconds: 8,
        title: { en: 'The cerebellum reads along', vi: 'Tiểu não cũng đọc theo' },
        text: {
          en: 'It is best known for movement, but it was active in many reading tasks: partly in other places when reading aloud than when reading silently.',
          vi: 'Tiểu não vốn nổi tiếng với cử động, nhưng nó hoạt động trong nhiều bài đọc: đọc to và đọc thầm có phần dùng những chỗ khác nhau.',
        },
      },
    ],
    roles: {
      frontal: { en: 'Areas low on its side work with the temporal lobe on meaning and grammar.', vi: 'Các vùng ở phía dưới, mặt bên của thuỳ trán cùng thuỳ thái dương lo phần nghĩa và ngữ pháp.' },
      parietal: { en: 'Its upper part joins in when letters become words.', vi: 'Phần trên của thuỳ này góp sức khi chữ cái ghép thành từ.' },
      temporal: { en: 'Written words are recognised towards its back; further forward, areas take part in what words and sentences mean.', vi: 'Gần phía sau là nơi nhận ra mặt chữ; phía trước hơn có những vùng góp phần hiểu nghĩa của từ và câu.' },
      occipital: { en: 'It works on lines and shapes. Single letters keep mostly these areas busy.', vi: 'Nơi đây xử lý đường nét và hình dạng. Với từng chữ cái rời, chủ yếu các vùng này bận rộn.' },
      thalamus: { en: 'It passes the signals from the eyes on to the visual cortex.', vi: 'Nơi đây chuyển tín hiệu từ mắt lên vỏ não thị giác.' },
      cerebellum: { en: 'It was active in many reading tasks, aloud as well as silent.', vi: 'Tiểu não hoạt động trong nhiều bài đọc, cả đọc to lẫn đọc thầm.' },
    },
  }),
  situation({
    id: 'sleep',
    word: { en: 'sleep', vi: 'ngủ' },
    clause: { en: 'when you sleep', vi: 'khi ngủ' },
    steps: [
      {
        seconds: 9,
        title: { en: 'Turning down the wake-up calls', vi: 'Vặn nhỏ hệ giữ tỉnh' },
        text: {
          en: 'Groups of cells in the upper brainstem help to keep you awake. In deep sleep, a small group in the hypothalamus actively holds them back.',
          vi: 'Nhiều nhóm tế bào ở phần trên thân não giữ cho bạn tỉnh. Khi ngủ sâu, một nhóm nhỏ ở vùng dưới đồi chủ động kìm chúng lại.',
        },
      },
      {
        seconds: 9,
        title: { en: 'Deep sleep: slow waves', vi: 'Ngủ sâu: những đợt sóng chậm' },
        text: {
          en: 'The brain does not switch off. Its cells fall silent together and fire together, so slow, tall waves run across the cortex.',
          vi: 'Não không tắt. Các tế bào cùng lặng đi rồi cùng phát tín hiệu, tạo thành những đợt sóng chậm và cao trên vỏ não.',
        },
      },
      {
        seconds: 9,
        title: { en: 'The day is played again', vi: 'Chiếu lại chuyện ban ngày' },
        text: {
          en: 'During this deep sleep the hippocampus sends signals to the cortex. Researchers think this helps memories to last.',
          vi: 'Trong giấc ngủ sâu này, hồi hải mã gửi tín hiệu tới vỏ não. Các nhà nghiên cứu cho rằng việc đó giúp ký ức bền hơn.',
        },
      },
      {
        seconds: 9,
        title: { en: 'Dream sleep', vi: 'Giấc ngủ có mơ' },
        text: {
          en: 'Cells in the brainstem start REM sleep. Thalamus and cortex become lively, almost as if awake, while the muscles stay slack.',
          vi: 'Một nhóm tế bào ở thân não khởi động giấc ngủ REM. Đồi thị và vỏ não sôi nổi gần như lúc thức, còn cơ bắp thì mềm ra.',
        },
      },
    ],
    roles: {
      frontal: { en: 'Slow waves run across it in deep sleep. In dream sleep its activity looks much like wakefulness.', vi: 'Sóng chậm chạy qua đây khi ngủ sâu. Lúc ngủ mơ, hoạt động ở đây lại gần giống khi thức.' },
      parietal: { en: 'It swings with the slow waves of deep sleep, like the rest of the cortex.', vi: 'Dao động theo sóng chậm của giấc ngủ sâu, như phần còn lại của vỏ não.' },
      temporal: { en: 'It swings with the slow waves of deep sleep, like the rest of the cortex.', vi: 'Dao động theo sóng chậm của giấc ngủ sâu, như phần còn lại của vỏ não.' },
      occipital: { en: 'The eyes are closed, yet it swings with the slow waves, and becomes lively again in dream sleep.', vi: 'Mắt đã nhắm nhưng nơi đây vẫn dao động theo sóng chậm, rồi lại sôi nổi khi ngủ mơ.' },
      thalamus: { en: 'In dream sleep it is activated, although little news comes in from outside.', vi: 'Khi ngủ mơ, đồi thị được kích hoạt dù ít tin từ bên ngoài đi vào.' },
      hypothalamus: { en: 'A small group of cells here holds back the systems that keep you awake.', vi: 'Một nhóm nhỏ tế bào ở đây kìm lại những hệ giữ cho bạn tỉnh.' },
      hippocampus: { en: 'In deep sleep it becomes busier and sends signals to the cortex.', vi: 'Khi ngủ sâu, hồi hải mã hoạt động mạnh lên và gửi tín hiệu tới vỏ não.' },
      brainstem: { en: 'Some cells here help to keep you awake, others start dream sleep.', vi: 'Có nhóm tế bào ở đây giữ cho bạn tỉnh, có nhóm khởi động giấc ngủ mơ.' },
    },
  }),
  situation({
    id: 'remember',
    word: { en: 'remember', vi: 'nhớ lại' },
    clause: { en: 'when you remember', vi: 'khi nhớ lại' },
    steps: [
      {
        seconds: 9,
        title: { en: 'An old song on the radio', vi: 'Một bài hát cũ vang lên' },
        text: {
          en: 'The sound travels through brainstem and thalamus to the temporal lobe. It is the cue: something in it belongs to an old memory.',
          vi: 'Âm thanh đi qua thân não và đồi thị tới thuỳ thái dương. Đó là gợi ý: có gì đó trong bài hát thuộc về một ký ức cũ.',
        },
      },
      {
        seconds: 8,
        title: { en: 'The hippocampus finds the threads', vi: 'Hồi hải mã lần ra các mối nối' },
        text: {
          en: 'It once tied sounds, light, movement and feelings of that day together. Now one thread is enough to find the others.',
          vi: 'Nó từng buộc âm thanh, ánh sáng, chuyển động và cảm xúc của ngày ấy lại với nhau. Giờ chỉ cần một mối là lần ra những mối khác.',
        },
      },
      {
        seconds: 9,
        title: { en: 'The day comes back', vi: 'Ngày ấy hiện về' },
        text: {
          en: 'Some of the regions that were at work on that day become active again: for what you saw, what you heard and what you felt.',
          vi: 'Một phần những vùng từng làm việc hôm ấy hoạt động trở lại: vùng của điều đã thấy, đã nghe và đã cảm nhận.',
        },
      },
      {
        seconds: 9,
        title: { en: 'Was it really like that?', vi: 'Có đúng là như thế không?' },
        text: {
          en: 'The front of the brain and the hippocampus work together: when and where was this? Each time you remember, the memory may change a little.',
          vi: 'Phần trước của não và hồi hải mã cùng làm việc: chuyện đó khi nào, ở đâu? Mỗi lần nhớ lại, ký ức có thể đổi đi một chút.',
        },
      },
    ],
    roles: {
      frontal: { en: 'Its front part works with the hippocampus and brings in the context in which memories belong together.', vi: 'Phần phía trước cùng làm việc với hồi hải mã và đưa vào bối cảnh gắn các ký ức với nhau.' },
      temporal: { en: 'The song is heard here. Parts of it can become active again when you only remember a sound.', vi: 'Bài hát được nghe ở đây. Một phần nơi này có thể hoạt động trở lại ngay cả khi bạn chỉ nhớ về âm thanh.' },
      occipital: { en: 'Regions that took part in seeing something can become active again when you remember it.', vi: 'Những vùng từng góp phần nhìn một điều gì đó có thể hoạt động trở lại khi bạn nhớ về nó.' },
      thalamus: { en: 'The sound of the song passes through here on its way to the cortex.', vi: 'Tiếng bài hát đi qua đây trên đường lên vỏ não.' },
      hippocampus: { en: 'It ties the pieces of an event together and helps to find them again.', vi: 'Nó buộc các mảnh của một sự việc lại với nhau và giúp tìm lại chúng.' },
      amygdala: { en: 'It has a part in memories that come with strong feelings.', vi: 'Nó góp phần vào những ký ức gắn với cảm xúc mạnh.' },
      brainstem: { en: 'The first stops of the sound on its way from the ear are here.', vi: 'Những trạm đầu tiên của âm thanh trên đường từ tai đi vào nằm ở đây.' },
    },
  }),
  situation({
    id: 'play',
    word: { en: 'play piano', vi: 'chơi đàn' },
    clause: { en: 'when you play the piano', vi: 'khi chơi đàn' },
    steps: [
      {
        seconds: 9,
        title: { en: 'From the notes to a plan', vi: 'Từ nốt nhạc tới kế hoạch' },
        text: {
          en: 'The visual cortex helps to read the notes. The premotor cortex and the basal ganglia help to choose the right movement and hold back others.',
          vi: 'Vỏ não thị giác giúp đọc nốt nhạc. Vỏ tiền vận động và hạch nền giúp chọn đúng động tác và kìm lại các động tác khác.',
        },
      },
      {
        seconds: 9,
        title: { en: 'The right hand strikes', vi: 'Tay phải nhấn phím' },
        text: {
          en: 'Signals leave the motor cortex, run down through the brainstem and change sides. So the left half of the brain moves the right hand.',
          vi: 'Tín hiệu rời vỏ não vận động, chạy xuống qua thân não rồi đổi bên. Vì vậy nửa não trái điều khiển tay phải.',
        },
      },
      {
        seconds: 9,
        title: { en: 'In time with the music', vi: 'Đúng nhịp, vừa lực' },
        text: {
          en: 'A loop runs from the cortex to the cerebellum and back through the thalamus. It helps with the timing and the force of every finger.',
          vi: 'Một vòng tín hiệu đi từ vỏ não tới tiểu não rồi quay về qua đồi thị. Nó giúp từng ngón nhấn đúng lúc và vừa lực.',
        },
      },
      {
        seconds: 9,
        title: { en: 'Hear it, feel it, go on', vi: 'Nghe, chạm và chơi tiếp' },
        text: {
          en: 'You hear each note and feel each key, and the next movement can follow from that. Practice changes the links between hearing and movement.',
          vi: 'Bạn nghe từng nốt và cảm nhận từng phím, rồi động tác kế tiếp dựa vào đó. Luyện tập làm thay đổi liên kết giữa nghe và cử động.',
        },
      },
    ],
    roles: {
      frontal: { en: 'Its rear part plans movements and sends them out. For the right hand that is the left half of the brain.', vi: 'Phần phía sau của thuỳ này lên kế hoạch và phát lệnh cử động. Với tay phải, đó là nửa não trái.' },
      parietal: { en: 'At its front edge you feel the keys under your fingers.', vi: 'Ở rìa trước của thuỳ này, bạn cảm nhận phím đàn dưới ngón tay.' },
      temporal: { en: 'Here you hear what you have just played, and signals go on to the areas for movement.', vi: 'Ở đây bạn nghe điều mình vừa chơi, rồi tín hiệu đi tiếp tới các vùng cử động.' },
      occipital: { en: 'It helps to read the notes and to watch your own hands.', vi: 'Nơi đây giúp đọc nốt nhạc và nhìn theo đôi tay mình.' },
      thalamus: { en: 'Signals from the cerebellum and the basal ganglia pass through here on their way back to the cortex.', vi: 'Tín hiệu từ tiểu não và hạch nền đi qua đây để trở lại vỏ não.' },
      basalGanglia: { en: 'They help to release the movement that fits and hold back those that would get in its way.', vi: 'Chúng giúp thả ra động tác phù hợp và kìm lại những động tác gây vướng.' },
      cerebellum: { en: 'It helps with timing and force, and with getting better through practice.', vi: 'Nó giúp đúng nhịp, vừa lực và chơi tốt dần nhờ luyện tập.' },
      brainstem: { en: 'The commands to the hand run down through it. Stations here also pass signals on to the cerebellum.', vi: 'Lệnh tới bàn tay chạy xuống qua đây. Các trạm ở đây cũng chuyển tín hiệu tới tiểu não.' },
    },
  }),
] as const;

export type SituationId = (typeof SITUATIONS)[number]['id'];

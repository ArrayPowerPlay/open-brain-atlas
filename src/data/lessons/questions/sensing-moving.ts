/**
 * Questions about Chapter 3 ("Sensing and moving"), two or three for each lesson, in teaching order.
 * Every fact and explanation comes from the steps, the notes or the article of the lesson that the question names.
 * The end of the chapter asks a few of them; the quiz mode "Review the lessons" uses them all.
 */
import { defineChapterQuestions } from './schema.ts';

export const sensingMovingQuestions = defineChapterQuestions([
  {
    id: 'sm-reflex-timing',
    chapterId: 'sensing-moving',
    sceneId: 'reflex-arc',
    phaseId: 'pain-later',
    prompt: {
      en: 'You touch something hot. Why does your hand start to pull back before you feel any pain?',
      vi: 'Bạn chạm tay vào vật nóng. Vì sao tay bắt đầu rụt lại trước khi bạn thấy đau?',
    },
    options: [
      {
        id: 'brain-first',
        text: {
          en: 'The brain orders the hand to move first and lets the pain through once it is safe',
          vi: 'Não ra lệnh rụt tay trước, đợi tay an toàn rồi mới cho cơn đau đi qua',
        },
      },
      {
        id: 'spinal-shortcut',
        text: {
          en: 'A short pathway in the spinal cord moves the arm before the brain has made you feel the pain',
          vi: 'Một mạch ngắn ở tuỷ sống làm cánh tay cử động trước khi não kịp cho bạn cảm thấy đau',
        },
      },
      {
        id: 'skin-ignores-pain',
        text: {
          en: 'The skin first sends a signal for touch, and detects the heat only after the arm has moved',
          vi: 'Da báo cảm giác chạm trước, tới khi cánh tay cử động xong mới phát hiện ra nóng',
        },
      },
      {
        id: 'extensor-pulls',
        text: {
          en: 'The signal has to pass through the arm muscles before it can enter the spinal cord',
          vi: 'Tín hiệu phải đi qua các cơ ở cánh tay trước rồi mới vào được tuỷ sống',
        },
      },
    ],
    answer: 'spinal-shortcut',
    explanation: {
      en: 'The reflex runs through interneurons in the spinal cord and straight out to the arm muscles. Another branch climbs to the brain, and you feel the pain only once your hand is already moving.',
      vi: 'Phản xạ đi qua neuron trung gian ở tuỷ sống rồi ra thẳng các cơ ở tay. Một nhánh khác đi lên não, nên khi tay đã bắt đầu rụt lại bạn mới thấy đau.',
    },
  },
  {
    id: 'sm-reflex-extensor',
    chapterId: 'sensing-moving',
    sceneId: 'reflex-arc',
    phaseId: 'relay',
    prompt: {
      en: 'Your hand pulls back from something hot. One interneuron excites the path to the muscle that bends the arm. What does another one do meanwhile?',
      vi: 'Tay bạn rụt khỏi vật nóng. Một neuron trung gian kích thích đường tới cơ gấp tay. Cùng lúc, một neuron trung gian khác làm gì?',
    },
    options: [
      {
        id: 'both-pull',
        text: {
          en: 'It excites the muscle that straightens the arm as well',
          vi: 'Kích thích luôn cả đường tới cơ duỗi tay',
        },
      },
      {
        id: 'relax-extensor',
        text: {
          en: 'It holds back the path to the muscle that straightens the arm',
          vi: 'Ức chế đường tới cơ duỗi tay',
        },
      },
      {
        id: 'asks-brain',
        text: {
          en: 'It asks the brain whether the arm is allowed to move',
          vi: 'Hỏi não xem cánh tay có được cử động không',
        },
      },
      {
        id: 'numbs-skin',
        text: {
          en: 'It turns off the nerve endings in the skin, so that nothing hurts',
          vi: 'Tắt các đầu dây thần kinh ở da để tay khỏi đau',
        },
      },
    ],
    answer: 'relax-extensor',
    explanation: {
      en: 'While the bending muscle contracts, the straightening muscle has to relax, or the two would pull against each other. So its path is inhibited.',
      vi: 'Khi cơ gấp co lại, cơ duỗi phải thả lỏng, nếu không hai cơ sẽ kéo ngược nhau. Vì vậy, đường tới cơ duỗi bị ức chế.',
    },
  },
  {
    id: 'sm-reflex-brain-influence',
    chapterId: 'sensing-moving',
    sceneId: 'reflex-arc',
    phaseId: 'modulation',
    prompt: {
      en: 'The spinal cord can pull your hand back without waiting for the brain. Can the brain still influence the reflex?',
      vi: 'Tuỷ sống có thể rụt tay lại mà không cần đợi não. Vậy não có tác động được tới phản xạ này không?',
    },
    options: [
      {
        id: 'never',
        text: {
          en: 'No, the spinal cord works entirely on its own',
          vi: 'Không, tuỷ sống làm việc hoàn toàn độc lập',
        },
      },
      {
        id: 'one-way',
        text: {
          en: 'No, because signals can only travel up to the brain, never back down',
          vi: 'Không, vì tín hiệu chỉ chạy lên não chứ không chạy xuống',
        },
      },
      {
        id: 'both-ways',
        text: {
          en: 'Yes, it can strengthen the reflex or hold it back',
          vi: 'Có, não có thể làm phản xạ mạnh lên hoặc kìm lại',
        },
      },
      {
        id: 'must-start',
        text: {
          en: 'Yes, because each reflex needs a command from the brain to start',
          vi: 'Có, vì phản xạ nào cũng phải đợi lệnh từ não mới bắt đầu',
        },
      },
    ],
    answer: 'both-ways',
    explanation: {
      en: 'Pathways from the cortex and brainstem run down the spinal cord. Depending on the situation, they can strengthen the reflex or hold it back.',
      vi: 'Các đường từ vỏ não và thân não đi xuống tuỷ sống. Tuỳ tình huống, chúng có thể làm phản xạ mạnh lên hoặc kìm lại.',
    },
  },
  {
    id: 'sm-white-matter',
    chapterId: 'sensing-moving',
    sceneId: 'brain-map',
    phaseId: 'white-matter',
    prompt: {
      en: 'Under the cortex lies the white matter. What is it made of?',
      vi: 'Dưới vỏ não là chất trắng. Chất trắng gồm những gì?',
    },
    options: [
      {
        id: 'wrapped-axons',
        text: {
          en: 'Bundles of axons, wrapped in myelin',
          vi: 'Các bó sợi trục có bọc myelin',
        },
      },
      {
        id: 'cell-bodies',
        text: {
          en: 'Mostly the cell bodies of neurons, packed closely',
          vi: 'Chủ yếu là thân neuron, xếp sát nhau',
        },
      },
      {
        id: 'fluid',
        text: {
          en: 'A clear fluid that the brain floats in',
          vi: 'Một chất lỏng trong suốt mà não nổi trong đó',
        },
      },
      {
        id: 'vessels',
        text: {
          en: 'A dense net of blood vessels',
          vi: 'Một mạng mạch máu dày đặc',
        },
      },
    ],
    answer: 'wrapped-axons',
    explanation: {
      en: 'White matter is made of axons wrapped in myelin and bundled together. These bundles link one part of the brain with another.',
      vi: 'Chất trắng gồm các sợi trục bọc myelin, bó lại với nhau. Những bó này nối các phần của não với nhau.',
    },
  },
  {
    id: 'sm-corpus-callosum',
    chapterId: 'sensing-moving',
    sceneId: 'brain-map',
    phaseId: 'links',
    prompt: {
      en: 'The corpus callosum is a very large bundle of axons. What does it join?',
      vi: 'Thể chai là một bó sợi trục rất lớn. Bó này nối những phần nào với nhau?',
    },
    options: [
      {
        id: 'brain-spine',
        text: {
          en: 'The brain and the spinal cord',
          vi: 'Não và tuỷ sống',
        },
      },
      {
        id: 'front-back',
        text: {
          en: 'The front and the back of the same half',
          vi: 'Phía trước và phía sau của cùng một nửa não',
        },
      },
      {
        id: 'cortex-cerebellum',
        text: {
          en: 'The cortex and the cerebellum',
          vi: 'Vỏ não và tiểu não',
        },
      },
      {
        id: 'two-halves',
        text: {
          en: 'The two halves of the brain',
          vi: 'Hai nửa não',
        },
      },
    ],
    answer: 'two-halves',
    explanation: {
      en: 'Several bundles join the two halves of the brain, and the corpus callosum is the largest. Other bundles connect regions within one half, or the cortex with the parts below.',
      vi: 'Có vài bó nối hai nửa não, và thể chai là bó lớn nhất. Các bó khác nối những vùng trong cùng một nửa, hoặc nối vỏ não với các phần bên dưới.',
    },
  },
  {
    id: 'sm-pain-two-waves',
    chapterId: 'sensing-moving',
    sceneId: 'touch-pain',
    phaseId: 'pain',
    prompt: {
      en: 'A thorn pricks your hand. You feel a sharp pain at once, and a dull ache a little later. Why?',
      vi: 'Gai đâm vào tay. Bạn thấy đau nhói ngay, một lúc sau mới đau âm ỉ. Vì sao vậy?',
    },
    options: [
      {
        id: 'only-one-fibre',
        text: {
          en: 'A single kind of fibre sends the same signal twice, more slowly the second time',
          vi: 'Cùng một loại sợi gửi tín hiệu hai lần, lần thứ hai chậm hơn',
        },
      },
      {
        id: 'midbrain-waits',
        text: {
          en: 'The midbrain holds back half of the signal until the touch has been felt',
          vi: 'Não giữa giữ lại một nửa tín hiệu cho tới khi ta cảm nhận được cú chạm',
        },
      },
      {
        id: 'myelin-vs-bare',
        text: {
          en: 'Two kinds of fibre carry the news, and those with myelin are faster',
          vi: 'Có hai loại sợi cùng báo tin, loại có myelin nhanh hơn',
        },
      },
      {
        id: 'cross-delay',
        text: {
          en: 'Half of the signal stays in the hand until the thorn has been pulled out',
          vi: 'Một nửa tín hiệu nằm lại ở bàn tay cho tới khi rút gai ra',
        },
      },
    ],
    answer: 'myelin-vs-bare',
    explanation: {
      en: 'Pain comes in two waves. Fibres wrapped in myelin bring the quick, sharp pain; bare fibres are slower and bring the dull ache.',
      vi: 'Cơn đau tới thành hai đợt. Sợi bọc myelin báo cơn đau nhói rất nhanh, còn sợi trần chậm hơn và báo cơn đau âm ỉ.',
    },
  },
  {
    id: 'sm-touch-crossing',
    chapterId: 'sensing-moving',
    sceneId: 'touch-pain',
    phaseId: 'crossing',
    prompt: {
      en: 'Something lightly brushes your left hand. Where does the touch signal cross to the right side?',
      vi: 'Có gì đó chạm nhẹ vào tay trái bạn. Tín hiệu chạm bắt chéo sang bên phải ở đâu?',
    },
    options: [
      {
        id: 'cord',
        text: {
          en: 'In the spinal cord, right where it enters',
          vi: 'Ở tuỷ sống, ngay chỗ đi vào',
        },
      },
      {
        id: 'medulla',
        text: {
          en: 'In the medulla, at the bottom of the brainstem',
          vi: 'Ở hành não, phần dưới cùng của thân não',
        },
      },
      {
        id: 'cortex',
        text: {
          en: 'In the cortex, after it has reached the left half',
          vi: 'Ở vỏ não, sau khi đã tới nửa não trái',
        },
      },
      {
        id: 'nowhere',
        text: {
          en: 'Nowhere, because it stays on the left all the way',
          vi: 'Không ở đâu cả, tín hiệu đi bên trái suốt đường',
        },
      },
    ],
    answer: 'medulla',
    explanation: {
      en: 'The path for light touch climbs the spinal cord on the same side and crosses in the medulla. The pain path is different: it already crosses in the spinal cord.',
      vi: 'Đường báo cảm giác chạm nhẹ đi lên cùng bên trong tuỷ sống, tới hành não mới bắt chéo. Đường báo đau thì khác, bắt chéo ngay trong tuỷ sống.',
    },
  },
  {
    id: 'sm-body-map-size',
    chapterId: 'sensing-moving',
    sceneId: 'touch-pain',
    phaseId: 'body-map',
    prompt: {
      en: 'Each part of the body has its place on the somatosensory cortex. Why do fingertips and lips take up so much room there?',
      vi: 'Mỗi phần cơ thể có chỗ riêng trên vỏ não cảm giác thân thể. Vì sao đầu ngón tay và môi chiếm chỗ rộng hơn?',
    },
    options: [
      {
        id: 'strong-muscles',
        text: {
          en: 'They have the strongest muscles',
          vi: 'Vì có những cơ khoẻ nhất',
        },
      },
      {
        id: 'near-brain',
        text: {
          en: 'They are closer to the brain than other parts',
          vi: 'Vì nằm gần não hơn các phần khác',
        },
      },
      {
        id: 'many-receptors',
        text: {
          en: 'They are packed with receptors',
          vi: 'Vì có rất nhiều thụ thể',
        },
      },
      {
        id: 'large-skin',
        text: {
          en: 'They have more skin than the back or the legs',
          vi: 'Vì có nhiều da hơn lưng hay chân',
        },
      },
    ],
    answer: 'many-receptors',
    explanation: {
      en: 'What counts is not how large a part is but how finely it senses. Fingertips and lips are packed with receptors, so they get extra room.',
      vi: 'Quan trọng không phải phần đó to hay nhỏ mà là cảm nhận tinh tới đâu. Đầu ngón tay và môi có rất nhiều thụ thể nên chiếm chỗ rộng hơn.',
    },
  },
  {
    id: 'sm-vision-chiasm',
    chapterId: 'sensing-moving',
    sceneId: 'vision',
    phaseId: 'chiasm',
    prompt: {
      en: 'Where the two optic nerves meet, only some of the fibres cross to the other side. What is the result?',
      vi: 'Ở chỗ hai dây thần kinh thị giác gặp nhau, chỉ một phần sợi bắt chéo sang bên kia. Kết quả là gì?',
    },
    options: [
      {
        id: 'one-eye-one-half',
        text: {
          en: 'Each half of the brain gets the whole view, but only from the opposite eye',
          vi: 'Mỗi nửa não nhận cả khung cảnh, nhưng chỉ từ mắt ở phía đối diện',
        },
      },
      {
        id: 'colour-and-movement',
        text: {
          en: 'One half of the brain gets the colours, the other half gets the movement',
          vi: 'Một nửa não nhận màu sắc, nửa não còn lại nhận chuyển động',
        },
      },
      {
        id: 'both-same-side',
        text: {
          en: 'Each half of the brain gets its own side of the view, from both eyes',
          vi: 'Mỗi nửa não nhận nửa khung cảnh ở cùng bên với mình, từ cả hai mắt',
        },
      },
      {
        id: 'opposite-view',
        text: {
          en: 'Each half of the brain gets the opposite side of the view, from both eyes',
          vi: 'Mỗi nửa não nhận nửa khung cảnh ở phía đối diện, từ cả hai mắt',
        },
      },
    ],
    answer: 'opposite-view',
    explanation: {
      en: 'Each eye sees both halves of the view. Because some fibres cross, what both eyes see on the left ends up in the right half of the brain, and the other way round.',
      vi: 'Mắt nào cũng thấy cả hai nửa khung cảnh. Nhờ một phần sợi bắt chéo, những gì hai mắt thấy ở bên trái sẽ tới nửa não phải, và ngược lại.',
    },
  },
  {
    id: 'sm-vision-edges',
    chapterId: 'sensing-moving',
    sceneId: 'vision',
    phaseId: 'edges',
    prompt: {
      en: 'Signals from the eyes reach the primary visual cortex. What do many of its cells respond to?',
      vi: 'Tín hiệu từ mắt tới vỏ não thị giác sơ cấp. Nhiều tế bào ở đây nhạy với điều gì?',
    },
    options: [
      {
        id: 'edges',
        text: {
          en: 'Edges at a certain angle',
          vi: 'Đường viền ở một góc nhất định',
        },
      },
      {
        id: 'whole-things',
        text: {
          en: 'Whole things, such as a boat or a house',
          vi: 'Cả một vật, như chiếc thuyền hay ngôi nhà',
        },
      },
      {
        id: 'names',
        text: {
          en: 'The names of things',
          vi: 'Tên gọi của những vật bạn thấy',
        },
      },
      {
        id: 'sounds',
        text: {
          en: 'Sounds that belong to the picture',
          vi: 'Âm thanh đi kèm với hình ảnh',
        },
      },
    ],
    answer: 'edges',
    explanation: {
      en: 'Many cells there respond to edges at a certain angle, others to movement or colour. What the thing is becomes clear only further along, with the help of other areas.',
      vi: 'Nhiều tế bào ở đây nhạy với đường viền ở một góc nhất định, số khác với chuyển động hay màu. Đó là vật gì thì phải nhờ các vùng tiếp theo mới rõ.',
    },
  },
  {
    id: 'sm-vision-where',
    chapterId: 'sensing-moving',
    sceneId: 'vision',
    phaseId: 'streams',
    prompt: {
      en: 'From the primary visual cortex, one stream runs to the parietal lobe. Which question does it mainly help to answer?',
      vi: 'Từ vỏ não thị giác sơ cấp, một luồng tín hiệu lên thuỳ đỉnh. Luồng này chủ yếu giúp trả lời câu hỏi nào?',
    },
    options: [
      {
        id: 'what',
        text: {
          en: 'What is it?',
          vi: 'Đó là gì?',
        },
      },
      {
        id: 'name',
        text: {
          en: 'What is it called?',
          vi: 'Vật đó tên là gì?',
        },
      },
      {
        id: 'where',
        text: {
          en: 'Where is it, and how does it move?',
          vi: 'Vật ở đâu, di chuyển ra sao?',
        },
      },
      {
        id: 'remember',
        text: {
          en: 'Have I seen it before?',
          vi: 'Mình đã thấy vật đó bao giờ chưa?',
        },
      },
    ],
    answer: 'where',
    explanation: {
      en: 'Roughly speaking, the stream to the parietal lobe deals with place and movement, and the one to the temporal lobe with what the thing is. The two exchange signals.',
      vi: 'Nói một cách đại khái, luồng lên thuỳ đỉnh lo vị trí và chuyển động, luồng tới thuỳ thái dương lo việc nhận ra đó là gì. Hai luồng vẫn trao đổi tín hiệu với nhau.',
    },
  },
  {
    id: 'sm-hearing-both-sides',
    chapterId: 'sensing-moving',
    sceneId: 'hearing-speech',
    phaseId: 'both-sides',
    prompt: {
      en: 'You wear only the left earbud. Where do the signals from your left ear end up in the cortex?',
      vi: 'Bạn chỉ đeo tai nghe bên trái. Tín hiệu từ tai trái sẽ lên tới đâu ở vỏ não?',
    },
    options: [
      {
        id: 'both-temporal',
        text: {
          en: 'In both temporal lobes, because only part of the fibres cross over',
          vi: 'Cả hai thuỳ thái dương, vì chỉ một phần sợi bắt chéo',
        },
      },
      {
        id: 'right-only',
        text: {
          en: 'Only in the right temporal lobe, because all the fibres cross over',
          vi: 'Chỉ thuỳ thái dương phải, vì toàn bộ sợi đều bắt chéo',
        },
      },
      {
        id: 'left-only',
        text: {
          en: 'Only in the left temporal lobe, because none of the fibres cross over',
          vi: 'Chỉ thuỳ thái dương trái, vì không có sợi nào bắt chéo',
        },
      },
      {
        id: 'straight-to-frontal',
        text: {
          en: 'Only in the left frontal lobe, because that is where speech is handled',
          vi: 'Chỉ thuỳ trán trái, vì lời nói được xử lý ở đó',
        },
      },
    ],
    answer: 'both-temporal',
    explanation: {
      en: 'In the brainstem, some fibres from the left ear stay on their side and many cross. The signals then pass the midbrain and thalamus and reach the auditory cortex in both temporal lobes.',
      vi: 'Ở thân não, một số sợi từ tai trái ở lại cùng bên, nhiều sợi bắt chéo. Tín hiệu đi tiếp qua não giữa và đồi thị, rồi tới vỏ não thính giác ở cả hai thuỳ thái dương.',
    },
  },
  {
    id: 'sm-cochlea-notes',
    chapterId: 'sensing-moving',
    sceneId: 'hearing-speech',
    phaseId: 'ear',
    prompt: {
      en: 'The cochlea in your ear is shaped like a snail shell. Which part of it do high notes shake?',
      vi: 'Ốc tai trong tai bạn cuộn xoắn như vỏ ốc. Âm cao làm rung phần nào?',
    },
    options: [
      {
        id: 'far-end',
        text: {
          en: 'The far end, deep inside',
          vi: 'Phần tận trong cùng',
        },
      },
      {
        id: 'everything',
        text: {
          en: 'All of it, equally strongly',
          vi: 'Toàn bộ ốc tai, chỗ nào cũng rung như nhau',
        },
      },
      {
        id: 'eardrum-only',
        text: {
          en: 'None of it, because they only shake the eardrum',
          vi: 'Không phần nào, vì âm cao chỉ làm rung màng nhĩ',
        },
      },
      {
        id: 'entrance',
        text: {
          en: 'The part near the entrance',
          vi: 'Phần gần cửa',
        },
      },
    ],
    answer: 'entrance',
    explanation: {
      en: 'High notes shake the part near the entrance, low notes the far end. So the place that moves already tells high notes from low ones.',
      vi: 'Âm cao rung phần gần cửa, âm thấp rung tận trong. Nhờ vậy, chỉ riêng chỗ rung đã cho biết âm cao hay thấp.',
    },
  },
  {
    id: 'sm-speech-second-stream',
    chapterId: 'sensing-moving',
    sceneId: 'hearing-speech',
    phaseId: 'speech-sounds',
    prompt: {
      en: 'Two streams carry on with the words you hear. One links sounds with meaning. What does the other one, to the frontal lobe, link them with?',
      vi: 'Có hai luồng xử lý tiếp lời bạn nghe. Một luồng gắn âm với nghĩa. Luồng kia, chạy tới thuỳ trán, gắn âm với điều gì?',
    },
    options: [
      {
        id: 'faces',
        text: {
          en: 'The face of the person speaking',
          vi: 'Khuôn mặt người đang nói',
        },
      },
      {
        id: 'movements',
        text: {
          en: 'The movements that make them',
          vi: 'Các cử động tạo ra âm đó',
        },
      },
      {
        id: 'volume',
        text: {
          en: 'How loud each sound is',
          vi: 'Độ to nhỏ của từng âm',
        },
      },
      {
        id: 'written',
        text: {
          en: 'The letters used to write them',
          vi: 'Chữ cái dùng để viết ra âm đó',
        },
      },
    ],
    answer: 'movements',
    explanation: {
      en: 'The second stream links sounds with the movements that make them. It runs to the frontal lobe, mainly on the left.',
      vi: 'Luồng thứ hai gắn âm với các cử động tạo ra âm đó. Luồng này chạy tới thuỳ trán, chủ yếu ở bên trái.',
    },
  },
  {
    id: 'sm-basal-ganglia-loop',
    chapterId: 'sensing-moving',
    sceneId: 'hand-movement',
    phaseId: 'loop',
    prompt: {
      en: 'You reach for a cup, and signals loop through the basal ganglia. What do they seem to do?',
      vi: 'Bạn với tay lấy cốc, tín hiệu vòng qua hạch nền. Hạch nền dường như làm gì?',
    },
    options: [
      {
        id: 'command-muscles',
        text: {
          en: 'Send the command straight to the muscles of the hand',
          vi: 'Gửi lệnh thẳng tới các cơ ở bàn tay',
        },
      },
      {
        id: 'feel-cup',
        text: {
          en: 'Feel how smooth and how warm the cup is',
          vi: 'Cảm nhận chiếc cốc nhẵn và ấm ra sao',
        },
      },
      {
        id: 'help-and-hold',
        text: {
          en: 'Help the wanted movement and hold back others',
          vi: 'Giúp động tác cần làm và kìm động tác khác',
        },
      },
      {
        id: 'see-cup',
        text: {
          en: 'Find out where on the table the cup is standing',
          vi: 'Tìm xem chiếc cốc đang ở đâu trên bàn',
        },
      },
    ],
    answer: 'help-and-hold',
    explanation: {
      en: 'The basal ganglia give no commands. They seem to help the wanted movement along and hold others back, while the command itself comes from the cortex.',
      vi: 'Hạch nền không ra lệnh. Vùng này dường như giúp động tác cần làm và kìm động tác khác, còn lệnh thì xuất phát từ vỏ não.',
    },
  },
  {
    id: 'sm-hand-crossing',
    chapterId: 'sensing-moving',
    sceneId: 'hand-movement',
    phaseId: 'crossing',
    prompt: {
      en: 'The left half of the brain moves the right hand. Where do most of the fibres that carry the command cross over?',
      vi: 'Nửa não trái điều khiển bàn tay phải. Phần lớn các sợi mang lệnh bắt chéo ở đâu?',
    },
    options: [
      {
        id: 'medulla-cord',
        text: {
          en: 'Where the medulla meets the spinal cord',
          vi: 'Chỗ hành não nối với tuỷ sống',
        },
      },
      {
        id: 'callosum',
        text: {
          en: 'In the corpus callosum, between the two halves',
          vi: 'Ở thể chai, giữa hai nửa não',
        },
      },
      {
        id: 'motor-cortex',
        text: {
          en: 'In the motor cortex, before the command sets off',
          vi: 'Ở vỏ não vận động, trước khi lệnh được gửi đi',
        },
      },
      {
        id: 'shoulder',
        text: {
          en: 'In the shoulder, near the arm',
          vi: 'Ở vai, ngay trước khi tới cánh tay',
        },
      },
    ],
    answer: 'medulla-cord',
    explanation: {
      en: 'About 90% of these fibres cross at the lower end of the medulla, where it meets the spinal cord. Most of the others cross later, in the spinal cord.',
      vi: 'Khoảng 90% số sợi này bắt chéo ở cuối hành não, nơi thân não nối với tuỷ sống. Phần lớn số còn lại bắt chéo muộn hơn, trong tuỷ sống.',
    },
  },
  {
    id: 'sm-cerebellum-correction',
    chapterId: 'sensing-moving',
    sceneId: 'cerebellum-learning',
    phaseId: 'correct',
    prompt: {
      en: 'Your first throw misses. How does the cerebellum help the next one land closer?',
      vi: 'Lượt ném đầu của bạn bị trượt. Tiểu não giúp lượt sau gần đích hơn bằng cách nào?',
    },
    options: [
      {
        id: 'starts-directly',
        text: {
          en: 'It starts the next throw itself, with a command straight to the arm muscles',
          vi: 'Tự khởi động lượt ném sau, gửi lệnh thẳng tới các cơ ở cánh tay',
        },
      },
      {
        id: 'stops-cortex',
        text: {
          en: 'It takes over from the motor cortex, which is no longer needed for the throw',
          vi: 'Làm thay vỏ não vận động, vì lượt ném sau không cần tới vùng này nữa',
        },
      },
      {
        id: 'sends-corrections',
        text: {
          en: 'It sends corrections through the thalamus to the motor cortex',
          vi: 'Gửi tín hiệu điều chỉnh qua đồi thị về vỏ não vận động',
        },
      },
    ],
    answer: 'sends-corrections',
    explanation: {
      en: 'The cerebellum does not start the movement; it sends corrections through the thalamus to the motor cortex, so the next throw can land closer. Other regions, such as the basal ganglia, play their part too.',
      vi: 'Tiểu não không phát lệnh cử động, mà gửi tín hiệu điều chỉnh qua đồi thị về vỏ não vận động để lượt sau gần đích hơn. Hạch nền và nhiều vùng khác cũng góp phần.',
    },
  },
  {
    id: 'sm-cerebellum-error',
    chapterId: 'sensing-moving',
    sceneId: 'cerebellum-learning',
    phaseId: 'error',
    prompt: {
      en: 'A throw misses, and a cluster of neurons in the medulla is thought to report the error. What does this seem to change in the cerebellum?',
      vi: 'Bạn ném trượt, và một cụm neuron ở hành não được cho là nơi báo sai lệch. Tín hiệu này dường như làm tiểu não thay đổi ra sao?',
    },
    options: [
      {
        id: 'new-cells',
        text: {
          en: 'New neurons grow after every miss',
          vi: 'Mỗi lần trượt lại mọc neuron mới',
        },
      },
      {
        id: 'shuts-down',
        text: {
          en: 'The cerebellum pauses until the next throw is over',
          vi: 'Tiểu não tạm nghỉ cho tới khi ném xong lượt sau',
        },
      },
      {
        id: 'film',
        text: {
          en: 'A complete film of the throw is stored',
          vi: 'Cả lượt ném được lưu lại như một đoạn phim',
        },
      },
      {
        id: 'connections',
        text: {
          en: 'Some connections become stronger or weaker',
          vi: 'Một số kết nối mạnh lên hoặc yếu đi',
        },
      },
    ],
    answer: 'connections',
    explanation: {
      en: 'The error signal seems to change the strength of connections in the cerebellum. As the throws get better, there is less error to report.',
      vi: 'Tín hiệu báo sai lệch dường như khiến một số kết nối trong tiểu não mạnh lên hoặc yếu đi. Càng ném trúng, càng ít sai lệch phải báo.',
    },
  },
]);

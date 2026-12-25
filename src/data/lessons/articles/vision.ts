/**
 * Article of the lesson "From light to sight". Every source was read before writing;
 * docs/link-check.md tells how much of each page.
 */
import {
  BF_VISION, BINDING_UNSOLVED, BLIND_SPOT_PLACE, BLIND_SPOT_TEST, FEATURE_BINDING, HUBEL_NOBEL, HUBEL_WIESEL_STORY,
  PATIENT_DF, UTH_EYE, UTH_VISUAL_PROCESSING, VISUAL_STREAMS,
} from '../sources.ts';
import type { LessonArticle } from './schema.ts';

export const article: LessonArticle = {
  sections: [
    {
      id: 'blind-spot',
      title: { en: 'Find the hole in your view', vi: 'Tìm lỗ hổng trong tầm nhìn' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'On a sheet of paper, draw a small dot on the left and a small cross about 10 centimetres to its right. Close your right eye, hold the paper straight in front of you at arm’s length and keep your left eye on the cross. Now bring the paper slowly closer. Somewhere around 35 centimetres from your eye, the dot vanishes. Closer still, it comes back.',
            vi: 'Bạn lấy một tờ giấy, vẽ một chấm tròn nhỏ bên trái và một dấu cộng nhỏ cách đó khoảng 10 xentimét về bên phải. Nhắm mắt phải, duỗi tay cầm tờ giấy thẳng trước mặt, mắt trái nhìn yên vào dấu cộng. Giờ từ từ đưa giấy lại gần. Khi giấy cách mắt chừng 35 xentimét, chấm tròn biến mất. Đưa gần thêm nữa, chấm lại hiện ra.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'You have found your blind spot. It is the place where the optic nerve leaves the eye, and there are no light-sensing cells there. The hole is there all the time, yet you never see a black patch. Your other eye covers the gap, and with one eye closed, the brain fills it in to match the surroundings.',
            vi: 'Đó là điểm mù của bạn, chỗ dây thần kinh thị giác đi ra khỏi mắt nên không có tế bào cảm nhận ánh sáng. Lỗ hổng này lúc nào cũng có, vậy mà bạn chẳng bao giờ thấy mảng đen nào. Mắt bên kia bù vào chỗ thiếu; còn khi nhắm một mắt, não tự lấp cho giống xung quanh.',
          },
        },
      ],
      sources: [BLIND_SPOT_TEST, BLIND_SPOT_PLACE, BF_VISION, UTH_EYE],
    },
    {
      id: 'sharp-centre',
      title: { en: 'Sharp only in the middle', vi: 'Chỉ rõ ở chính giữa' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Keep your eyes on this word: boat. Without moving them, try to read the line three rows further down. It is surprisingly hard. The cells that pick up fine detail are packed most tightly in a tiny area at the centre of the retina. Towards the edge, many cells share one line to the brain, so detail is lost.',
            vi: 'Bạn hãy nhìn yên vào chữ này: thuyền. Đừng đảo mắt, thử đọc dòng cách đó ba hàng xem. Khó hơn bạn tưởng! Các tế bào bắt được chi tiết nhỏ nằm dày nhất ở một khoảng rất nhỏ giữa võng mạc. Càng ra rìa, càng nhiều tế bào phải dùng chung một đường dây lên não, nên chi tiết bị mất.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The brain spends its space in the same uneven way: the small centre of your view gets a far larger share of the visual cortex than its size would suggest. It is like exploring a dark room with a torch. You point the bright spot wherever something matters, again and again, so smoothly that you hardly notice how little is sharp at any one moment.',
            vi: 'Não cũng chia chỗ không đều như vậy: phần giữa nhỏ xíu của tầm nhìn lại chiếm một khoảng rất rộng trên vỏ não thị giác. Giống như bạn cầm đèn pin đi trong phòng tối: cần xem gì thì rọi vào đó, hết chỗ này tới chỗ khác, quen tới mức khó nhận ra rằng mỗi lúc chỉ có một khoảng nhỏ là rõ.',
          },
        },
      ],
      sources: [BF_VISION, UTH_EYE, UTH_VISUAL_PROCESSING],
    },
    {
      id: 'lucky-edge',
      title: { en: 'A lucky accident with a glass slide', vi: 'Phát hiện nhờ mép tấm kính' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 1958, David Hubel and Torsten Wiesel were listening to single neurons in the visual cortex of anaesthetised cats. They showed the animals patterns of light from glass slides, and for a long time hardly anything happened. Then one cell suddenly crackled like a machine gun, but only while a new slide was being put in.',
            vi: 'Năm 1958, David Hubel và Torsten Wiesel nghe tín hiệu của từng neuron trong vỏ não thị giác của những con mèo đã được gây mê. Họ dùng các tấm kính để chiếu các hình sáng vào mắt mèo, nhưng rất lâu mà gần như chẳng có gì. Rồi bỗng một tế bào nổ lách tách như súng máy, nhưng chỉ đúng lúc họ lắp tấm kính mới vào.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'It was not the pattern that the cell cared about, but the thin shadow cast by the edge of the glass, sliding past at just the right tilt. The two stayed with that one cell for nine hours. Many other cells turned out to have a favourite tilt of their own. This was a first clue to how the brain takes a scene apart before putting it together.',
            vi: 'Thứ làm tế bào ấy phản ứng không phải hình trên kính, mà là cái bóng mảnh của mép tấm kính, trượt qua ở đúng một độ nghiêng. Hai người theo dõi riêng tế bào này suốt chín tiếng. Về sau, họ thấy nhiều tế bào khác cũng “ưa” một độ nghiêng riêng. Đó là một manh mối ban đầu cho thấy não tách khung cảnh ra từng phần trước khi ghép lại.',
          },
        },
      ],
      sources: [HUBEL_NOBEL, HUBEL_WIESEL_STORY],
    },
    {
      id: 'hand-knows',
      title: { en: 'When the hand sees more than you do', vi: 'Khi bàn tay biết nhiều hơn điều ta thấy' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'In 1988, a woman now known as D.F. was poisoned by carbon monoxide, and lack of oxygen damaged her brain. She still saw colours and textures, but she could no longer recognise things by their shape, not even simple geometric figures.',
            vi: 'Năm 1988, một phụ nữ, nay được gọi là D.F., bị ngộ độc khí CO, và não bị tổn thương vì thiếu oxy. Người này vẫn thấy màu sắc và bề mặt của đồ vật, nhưng không còn nhận ra được vật gì qua hình dạng, kể cả những hình đơn giản nhất.',
          },
        },
        {
          kind: 'box',
          title: { en: 'The card and the slot', vi: 'Tấm thẻ và khe hẹp' },
          text: {
            en: 'Researchers showed D.F. a slot that could be turned to different angles. Asked how it was tilted, she could not say. But when she was asked to post a card through it, her hand began to turn the right way as soon as it moved. Her vision was guiding her hand, even though she could not report what it was guided by.',
            vi: 'Các nhà nghiên cứu cho D.F. xem một khe hẹp có thể xoay theo nhiều góc. Hỏi khe nghiêng thế nào, D.F. không trả lời được. Nhưng khi được nhờ đút tấm thẻ qua khe, bàn tay vừa đưa ra đã bắt đầu xoay đúng hướng. Thị giác vẫn dẫn đường cho bàn tay, dù chính người ấy không nói ra được mình đang dựa vào điều gì.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'The same happened with wooden blocks. D.F. could not show with her finger and thumb how wide a block was, but when she reached out to pick it up, her fingers opened to the right width. If she first had to wait two seconds with the block out of sight, the skill was gone.',
            vi: 'Với các khối gỗ cũng vậy. D.F. không thể dùng ngón cái và ngón trỏ để cho biết khối gỗ rộng bao nhiêu, nhưng khi với tay nhặt, các ngón lại mở ra vừa đúng bề rộng. Nếu khối gỗ bị giấu đi và phải đợi hai giây mới được với tay, khả năng này biến mất.',
          },
        },
      ],
      sources: [PATIENT_DF, VISUAL_STREAMS],
    },
    {
      id: 'open-questions',
      title: { en: 'How does it all become one picture?', vi: 'Làm sao tất cả thành một hình?' },
      blocks: [
        {
          kind: 'paragraph',
          text: {
            en: 'Cases like D.F.’s made many researchers think that seeing in order to recognise and seeing in order to act follow two routes. But the line between them is not clean. Her injuries reached both routes, some of her hand movements were not quite normal, and in a healthy brain the two routes keep helping each other. How much they share is still being studied.',
            vi: 'Những trường hợp như D.F. khiến nhiều nhà nghiên cứu nghĩ rằng nhìn để nhận ra và nhìn để hành động đi theo hai đường. Nhưng ranh giới không rạch ròi như vậy. Tổn thương của D.F. chạm tới cả hai đường, một số cử động tay cũng không hoàn toàn bình thường, và ở bộ não khoẻ mạnh, hai đường luôn hỗ trợ nhau. Chúng dùng chung tới đâu thì người ta vẫn đang tìm hiểu.',
          },
        },
        {
          kind: 'paragraph',
          text: {
            en: 'Another puzzle is how colour, shape and movement, handled by cells in different places, come together as one boat. Some researchers think that the cells involved fire in time with each other, others that they all simply fire more strongly. The debate is not over.',
            vi: 'Một câu đố khác: màu, hình dạng và chuyển động do các tế bào ở nhiều nơi xử lý, vậy làm sao ghép lại thành một chiếc thuyền? Có người cho rằng các tế bào liên quan phát xung cùng nhịp; có người lại cho rằng chúng chỉ cùng phát xung mạnh hơn. Cuộc tranh luận chưa ngã ngũ.',
          },
        },
      ],
      sources: [PATIENT_DF, VISUAL_STREAMS, FEATURE_BINDING, BINDING_UNSOLVED],
    },
  ],
};

/**
 * History timeline, part 1: from ancient Egypt to 1799. docs/link-check.md says how much of each
 * source was read.
 */
import { commons, link, pmc, t } from '../helpers.ts';
import type { HistoryEvent } from '../schema.ts';

export const ancientToEighteenth: readonly HistoryEvent[] = [
  {
    id: 'edwin-smith-papyrus',
    year: -1600,
    yearLabel: t('About 1600 BCE', 'Khoảng 1600 TCN'),
    name: t('An Egyptian scroll describes brain injuries', 'Cuộn giấy Ai Cập mô tả chấn thương não'),
    summary: t(
      'A scroll now called the Edwin Smith Papyrus lists injuries case by case, starting at the head. It holds the earliest known descriptions of the surface of the brain and the fluid around it. It may be a copy of a much older text.',
      'Cuộn giấy cói này nay gọi là papyrus Edwin Smith. Trong đó ghi từng ca chấn thương, bắt đầu từ vùng đầu, và có những mô tả sớm nhất mà ta biết về bề mặt não và chất dịch quanh não. Có thể cuộn giấy được chép lại từ một văn bản cổ hơn nhiều.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'The writer looked closely and noticed that a head injury can affect other parts of the body, for example by paralysing them.',
        'Người viết quan sát kỹ và nhận ra chấn thương ở đầu có thể ảnh hưởng tới phần khác của cơ thể, chẳng hạn gây liệt.',
      ),
      missed: t(
        'It is a practical guide to treating wounds, not a theory of what the brain does. Some of its treatments, such as raw meat to stop bleeding, are no longer used.',
        'Đây là sách hướng dẫn xử lý vết thương, không phải lý thuyết về việc não làm gì. Một số cách chữa trong đó, như dùng thịt sống để cầm máu, ngày nay không còn dùng nữa.',
      ),
      today: t(
        'We now know for certain that brain injuries can affect movement. The scroll itself is valued as the oldest surviving text on treating injuries.',
        'Ngày nay ta biết chắc tổn thương não có thể ảnh hưởng tới cử động. Còn cuộn giấy được quý trọng vì là văn bản cổ nhất còn lại về cách chữa chấn thương.',
      ),
    },
    image: commons(
      'edwin-smith-papyrus',
      [700, 536],
      t('Two columns of ancient Egyptian handwriting in black and red ink on brown papyrus.', 'Hai cột chữ viết tay Ai Cập cổ bằng mực đen và đỏ trên giấy cói màu nâu.'),
      'Edwin Smith Papyrus v2.jpg',
      { author: 'Jeff Dahl', date: t('c. 1600 BCE (papyrus)', 'khoảng 1600 TCN (cuộn giấy cói)'), license: 'public-domain' },
    ),
    links: [
      link('review', 'The Edwin Smith papyrus: a clinical reappraisal of the oldest known document on spinal injuries', 'European Spine Journal (van Middendorp et al., 2010)', pmc(2989268), t(
        'Modern doctors reread the cases about the spine and compare them with what we know now. The paper also covers how the scroll was dated.',
        'Các bác sĩ ngày nay đọc lại những ca về cột sống và so với hiểu biết hiện tại. Bài cũng cho biết người ta xác định tuổi của cuộn giấy ra sao.',
      )),
      link('article', 'Edwin Smith Papyrus', 'Wikipedia', 'https://en.wikipedia.org/wiki/Edwin_Smith_Papyrus', t(
        'An overview of the scroll: who bought it, what the cases are, and which parts of the head it describes.',
        'Bài tổng quan về cuộn giấy: ai mua, có những ca nào và mô tả những phần nào của đầu.',
      )),
    ],
    regions: ['motor-cortex'],
    lessons: [],
  },
  {
    id: 'brain-or-heart',
    year: -400,
    yearLabel: t('About 400–330 BCE', 'Khoảng 400–330 TCN'),
    name: t('Greek thinkers ask: brain or heart?', 'Người Hy Lạp tranh luận: não hay tim?'),
    summary: t(
      'A medical text linked to Hippocrates says that joy, grief and laughter come from the brain, and that epilepsy is an illness, not a punishment from the gods. A few decades later, Aristotle disagreed. To him the heart did the feeling, and the brain kept it cool.',
      'Một văn bản y học gắn với tên Hippocrates viết rằng niềm vui, nỗi buồn và tiếng cười đều đến từ não, còn động kinh là bệnh chứ không phải thần linh trừng phạt. Vài chục năm sau, Aristotle nghĩ khác: tim mới là nơi cảm nhận, còn não giữ cho tim khỏi nóng.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'The text looked for natural causes, and placed feelings and mental illness in the brain.',
        'Văn bản này đi tìm nguyên nhân tự nhiên, và cho rằng cảm xúc cùng bệnh tâm trí nằm ở não.',
      ),
      missed: t(
        'The text blamed phlegm and bile for upsetting the brain. Aristotle was a careful observer of animals, yet he was wrong to think the brain cools the heart.',
        'Văn bản này cho rằng đờm và mật làm não rối loạn. Còn Aristotle quan sát động vật rất kỹ, nhưng lại sai khi cho rằng não làm mát cho tim.',
      ),
      today: t(
        'Feeling, thinking and moving depend on the brain, working together with the rest of the body. Epilepsy is understood as a condition of the brain.',
        'Ta cảm nhận, suy nghĩ và cử động được là nhờ não phối hợp với phần còn lại của cơ thể. Động kinh được hiểu là một tình trạng của não.',
      ),
    },
    image: commons(
      'aristotle',
      [598, 800],
      t('Marble bust of Aristotle, a bearded man looking slightly to one side.', 'Tượng bán thân Aristotle bằng cẩm thạch, một người đàn ông có râu, mặt hơi nghiêng.'),
      'Aristotle Altemps Inv8575.jpg',
      { author: 'Roman copy after Lysippos; photo by Jastrow', date: t('2006 (photo)', '2006 (ảnh chụp)'), license: 'public-domain' },
    ),
    links: [
      link('original', 'On the Sacred Disease', 'The Internet Classics Archive, MIT', 'https://classics.mit.edu/Hippocrates/sacred.html', t(
        'The text itself in English. Look for the passage saying that our joys and sorrows come from nothing else but the brain.',
        'Chính văn bản này, bản tiếng Anh. Hãy tìm đoạn nói rằng niềm vui và nỗi buồn chỉ đến từ não.',
      )),
      link('original', 'On the Parts of Animals, Book II', 'The Internet Classics Archive, MIT', 'https://classics.mit.edu/Aristotle/parts_animals.2.ii.html', t(
        'Aristotle in his own words, in English. Part 7 explains why he thought the brain cools the heat of the heart.',
        'Chính lời Aristotle, bản tiếng Anh. Phần 7 giải thích vì sao ông cho rằng não làm dịu sức nóng của tim.',
      )),
      link('review', 'Epilepsy and Neuroscience: Evolution and Interaction', 'Frontiers in Neuroanatomy (Reynolds, 2020)', pmc(7304406), t(
        'How ideas about epilepsy and about the brain shaped each other, from antiquity to today.',
        'Hiểu biết về động kinh và về bộ não ảnh hưởng lẫn nhau ra sao, từ thời cổ đại tới nay.',
      )),
    ],
    regions: [],
    lessons: [],
  },
  {
    id: 'galen-nerves',
    year: 170,
    yearLabel: t('About 170 CE', 'Khoảng năm 170'),
    name: t('Galen traces the nerves to the brain', 'Galen lần theo dây thần kinh về tới não'),
    summary: t(
      'Galen, a Greek doctor in the Roman Empire, argued that whatever controls us must sit where the nerves begin, and that place is the brain. He tested this on living animals, which would not be acceptable today. He thought a fine “spirit” flowed through the nerves and carried sensation and movement.',
      'Galen, thầy thuốc người Hy Lạp ở Đế chế La Mã, lập luận rằng nơi điều khiển con người phải là nơi các dây thần kinh bắt đầu, tức là não. Ông thử điều này trên động vật sống, cách làm mà ngày nay không ai chấp nhận. Ông nghĩ có một thứ “khí” rất nhẹ chạy trong dây thần kinh, mang theo cảm giác và cử động.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'He used experiments, not only words, to argue for the brain over the heart. When he tied off an animal’s spinal cord, it lost its voice or could no longer move.',
        'Ông dùng thí nghiệm, chứ không chỉ lời nói, để chứng minh nơi điều khiển là não chứ không phải tim. Khi ông thắt tuỷ sống của con vật, nó mất tiếng hoặc không cử động được.',
      ),
      missed: t(
        'No spirit flows through the nerves. He also described a net of blood vessels under the brain that people do not have. In the 1500s, Berengario da Carpi doubted it, and then Vesalius rejected it.',
        'Không có thứ khí nào chạy trong dây thần kinh. Ông còn tả một mạng mạch máu dưới não mà con người không hề có. Tới thế kỷ 16, Berengario da Carpi nghi ngờ điều này, rồi Vesalius bác bỏ.',
      ),
      today: t(
        'Nerves carry electrical and chemical signals. The hollow spaces in the brain, the ventricles, hold clear fluid. The idea that thoughts live inside them came mostly from later writers; Galen himself only hinted at it.',
        'Dây thần kinh truyền tín hiệu điện và hoá học. Các khoang rỗng trong não, gọi là não thất, chứa dịch trong suốt. Ý nghĩ cho rằng trí tuệ nằm trong não thất chủ yếu là của người đời sau; chính Galen chỉ gợi ý dè dặt.',
      ),
    },
    image: commons(
      'galen',
      [387, 640],
      t('Engraved portrait of Galen as a bearded man in a robe, as an 18th-century artist imagined him.', 'Chân dung khắc của Galen, người đàn ông có râu mặc áo choàng, theo tưởng tượng của hoạ sĩ thế kỷ 18.'),
      'Galenus.jpg',
      { author: 'Georg Paul Busch', date: t('18th century', 'thế kỷ 18'), license: 'public-domain' },
    ),
    links: [
      link('article', 'Galen', 'Stanford Encyclopedia of Philosophy', 'https://plato.stanford.edu/entries/galen/', t(
        'A detailed account of Galen’s thinking, including how he argued that the brain is in charge. Long, but clearly divided into sections.',
        'Bài viết kỹ về tư tưởng của Galen, có cả cách ông lập luận rằng não nắm quyền điều khiển. Bài dài nhưng chia mục rõ ràng.',
      )),
      link('review', 'The role of Vesalius and his contemporaries in the transfiguration of human anatomical science', 'Journal of Anatomy (Xiang & Venkatesan, 2023)', pmc(9877481), t(
        'How anatomists of the 1500s checked old books against real bodies and corrected some of Galen’s claims.',
        'Các nhà giải phẫu thế kỷ 16 đối chiếu sách cũ với cơ thể thật ra sao, và đã sửa những điều gì Galen viết.',
      )),
      link('review', 'Galen and the ventricular system', 'Journal of the History of the Neurosciences (Rocca, 1997)', 'https://doi.org/10.1080/09647049709525710', t(
        'What Galen thought the ventricles were for, and how a careful hint of his hardened into a fixed belief. The abstract is free.',
        'Galen nghĩ não thất dùng để làm gì, và vì sao một gợi ý dè dặt của ông dần thành niềm tin cứng nhắc. Phần tóm tắt đọc miễn phí.',
      )),
    ],
    regions: ['ventricles'],
    lessons: ['action-potential'],
  },
  {
    id: 'ibn-al-haytham-vision',
    year: 1020,
    yearLabel: t('About 1011–1021', 'Khoảng 1011–1021'),
    name: t('Ibn al-Haytham explains how we see', 'Ibn al-Haytham giải thích vì sao ta nhìn thấy'),
    summary: t(
      'In his Book of Optics, the scholar Ibn al-Haytham argued that we see because light travels from objects into the eye. Many thinkers before him believed that the eye sends out rays. He also said that seeing is completed in the brain and shaped by experience.',
      'Trong Sách Quang học, học giả Ibn al-Haytham lập luận rằng ta nhìn thấy vì ánh sáng đi từ vật vào mắt. Nhiều người trước ông tin rằng mắt phát ra tia. Ông cũng cho rằng việc nhìn chỉ hoàn tất khi tới não, và còn tuỳ vào kinh nghiệm.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'Light does enter the eye, and what we see depends on the brain as well as on the eye.',
        'Đúng là ánh sáng đi vào mắt, và điều ta thấy phụ thuộc cả vào não chứ không riêng gì con mắt.',
      ),
      missed: t(
        'He thought that a picture, the right way up, passed through the lens into the optic nerve. Modern praise can also go too far: some call him the founder of psychophysics, the study of how we sense things, but this has been disputed.',
        'Ông nghĩ một hình ảnh xuôi chiều đi qua thuỷ tinh thể rồi vào dây thần kinh thị giác. Lời khen thời nay đôi khi cũng quá đà: có người gọi ông là cha đẻ của tâm vật lý học, ngành nghiên cứu cách ta cảm nhận, nhưng điều này đã bị phản bác.',
      ),
      today: t(
        'The retina, at the back of the eye, turns light into nerve signals. From those signals the brain then builds what we see, step by step.',
        'Võng mạc ở đáy mắt đổi ánh sáng thành tín hiệu thần kinh. Từ những tín hiệu đó, não dựng dần nên hình ảnh ta thấy.',
      ),
    },
    image: commons(
      'book-of-optics',
      [582, 640],
      t('Engraved title page showing light at work: mirrors, a rainbow, and ships set on fire by reflected sunlight.', 'Trang bìa khắc cho thấy ánh sáng: gương, cầu vồng và những con tàu bốc cháy vì nắng phản chiếu.'),
      'Thesaurus opticus Titelblatt.jpg',
      { author: 'Unknown engraver; copy at the Bavarian State Library', date: t('1572 (Latin edition)', '1572 (bản tiếng Latinh)'), license: 'public-domain' },
    ),
    links: [
      link('review', 'Ibn Al-Haytham: Father of Modern Optics', 'Annals of Saudi Medicine (Tbakhi & Amr, 2007)', pmc(6074172), t(
        'A short biography with his ideas on light and the eye. The title is generous; read it as an admiring portrait.',
        'Tiểu sử ngắn cùng những ý tưởng của ông về ánh sáng và con mắt. Tựa bài khá ưu ái, nên hãy đọc như một bài viết đầy ngưỡng mộ.',
      )),
      link('article', 'Ibn al-Haytham', 'Wikipedia', 'https://en.wikipedia.org/wiki/Ibn_al-Haytham', t(
        'A long overview of his life and work, with sections on vision, light and scientific method.',
        'Bài tổng quan dài về cuộc đời và công trình của ông, có các mục về thị giác, ánh sáng và phương pháp khoa học.',
      )),
      link('review', 'Ibn al-Haytham and psychophysics', 'Perception (Aaen-Stockdale, 2008)', 'https://doi.org/10.1068/p5940', t(
        'A critical note. He deserves credit for optics, but the claim that he founded psychophysics is not well supported. Only the abstract is free.',
        'Một bài phản biện: ông xứng đáng được ghi công về quang học, nhưng nói ông lập ra tâm vật lý học thì thiếu căn cứ. Chỉ phần tóm tắt là miễn phí.',
      )),
    ],
    regions: ['occipital-lobe'],
    lessons: [],
  },
  {
    id: 'li-shizhen-brain',
    year: 1590,
    yearLabel: t('1590s', 'Thập niên 1590'),
    name: t('Li Shizhen gives the brain a bigger role', 'Lý Thời Trân đề cao vai trò của não'),
    summary: t(
      'Chinese medicine had long taught that the heart governs the mind. But in his great book on medicines, the Compendium of Materia Medica, the doctor Li Shizhen (1518–1593) wrote that the brain is “the abode of the original spirit”.',
      'Y học Trung Hoa từ lâu dạy rằng tim cai quản tinh thần. Nhưng trong bộ sách lớn về dược liệu, Bản thảo cương mục, thầy thuốc Lý Thời Trân (1518–1593) viết rằng não là “phủ của nguyên thần”, tức nơi ở của tinh thần gốc.',
    ),
    verdict: 'debated',
    review: {
      right: t(
        'The sentence puts the brain at the centre, at a time when many doctors around him still put the heart first.',
        'Câu này đặt não vào vị trí trung tâm, vào thời mà nhiều thầy thuốc quanh ông vẫn coi tim là trước hết.',
      ),
      missed: t(
        '“Original spirit” does not mean the same as “mind” does today. The words may come from Daoist meditation practice, so reading them as modern brain science goes too far.',
        '“Nguyên thần” không hẳn là “tâm trí” như ta hiểu ngày nay. Cách nói này có thể bắt nguồn từ phép tu luyện của Đạo giáo, nên coi đó là khoa học não hiện đại thì đi quá xa.',
      ),
      today: t(
        'Historians still argue about where the idea came from: Chinese medicine, Daoism or the West. That the mind depends on the brain is no longer in doubt.',
        'Các nhà sử học vẫn tranh luận xem ý này đến từ đâu: y học Trung Hoa, Đạo giáo hay phương Tây. Còn việc tâm trí dựa vào não thì không ai nghi ngờ nữa.',
      ),
    },
    image: commons(
      'bencao-gangmu',
      [427, 640],
      t('Woodblock-printed page of Chinese characters, the first page of the first edition of the book.', 'Trang chữ Hán in khắc gỗ, trang đầu của lần in thứ nhất bộ sách.'),
      'First edition of Bencao Gangmu; Chinese, 1590 Wellcome L0039328.jpg',
      { author: 'Li Shizhen; image from Wellcome Collection', date: t('c. 1590', 'khoảng 1590'), license: 'cc-by-4.0' },
    ),
    links: [
      link('review', 'Tracing the Origins of Li Shizhen’s Theory “The Brain Is the Abode of the Original Spirit”', 'Religions (2025)', 'https://www.mdpi.com/2077-1444/16/12/1476/html', t(
        'Lays out the debate over this one sentence and argues that it has Daoist roots. A demanding read, but the introduction sums up the main positions.',
        'Trình bày cuộc tranh luận quanh đúng một câu này và nghiêng về ý rằng nó có gốc từ Đạo giáo. Bài khó, nhưng phần mở đầu tóm tắt các quan điểm chính.',
      )),
      link('review', 'Digging to the heart of things – An essay on patterns of diagnosis in traditional East Asian medicine', 'Integrative Medicine Research (Birch, 2021)', pmc(7906889), t(
        'A second view: early Chinese texts gave the brain a small role, and Western ideas may have helped change that. The part about the brain is short.',
        'Một góc nhìn khác: sách y Trung Hoa thời đầu ít coi trọng não, và có thể ý tưởng phương Tây đã góp phần thay đổi điều đó. Đoạn nói về não khá ngắn.',
      )),
    ],
    regions: [],
    lessons: [],
  },
  {
    id: 'descartes-pineal',
    year: 1662,
    name: t('Descartes puts the soul in a tiny gland', 'Descartes đặt linh hồn vào một tuyến nhỏ xíu'),
    summary: t(
      'René Descartes pictured the body as a machine. In a book printed after his death, fine “animal spirits” flow from the pineal gland, deep in the middle of the brain, through the nerves and into the muscles. He believed that this gland was where the soul sits.',
      'René Descartes hình dung cơ thể như một cỗ máy. Trong cuốn sách in sau khi ông mất, những “tinh khí” mảnh nhẹ chảy từ tuyến tùng, nằm sâu giữa não, qua dây thần kinh rồi tới cơ. Ông tin tuyến này là nơi linh hồn trú ngụ.',
    ),
    verdict: 'wrong',
    review: {
      right: t(
        'He treated the brain like a machine, with parts that cause things to happen. That invited others to test how it really works.',
        'Ông xem não như một cỗ máy, có các bộ phận gây ra việc này việc kia. Cách nhìn ấy mở lối cho người khác kiểm tra xem não thật sự hoạt động ra sao.',
      ),
      missed: t(
        'The gland does not steer any spirits, and he got the anatomy wrong. Nicolas Steno, who knew Thomas Willis’s careful drawings of the brain, said that Descartes had described the gland incorrectly.',
        'Tuyến này không điều khiển tinh khí nào, và ông cũng tả sai về giải phẫu. Nicolas Steno, người biết những hình vẽ não kỹ lưỡng của Thomas Willis, chỉ ra rằng Descartes tả tuyến tùng không đúng.',
      ),
      today: t(
        'The pineal gland makes melatonin, a hormone that follows day and night and helps time our sleep. Nobody has found a single spot in the brain that houses the mind.',
        'Tuyến tùng tiết ra melatonin, hormone thay đổi theo ngày đêm và góp phần định giờ ngủ. Chưa ai tìm thấy một điểm duy nhất nào trong não là nơi chứa tâm trí.',
      ),
    },
    image: commons(
      'descartes-pineal',
      [575, 800],
      t('Old engraving of a figure looking at an arrow; lines run from the arrow through the eyes to a drop-shaped gland in the brain, and on to the pointing arm.', 'Tranh khắc cổ: một người nhìn mũi tên; các đường kẻ đi từ mũi tên qua mắt tới tuyến hình giọt nước trong não, rồi tới cánh tay đang chỉ.'),
      'Descartes; Coordination of muscle and visual mechanisms. Wellcome L0002392.jpg',
      { author: 'After René Descartes; image from Wellcome Collection', date: t('17th century', 'thế kỷ 17'), license: 'cc-by-4.0' },
    ),
    links: [
      link('review', 'Descartes and his project of a fantasized brain', 'Dementia & Neuropsychologia (Engelhardt, 2021)', pmc(8283885), t(
        'Walks through Descartes’s imagined brain piece by piece, with the original figures.',
        'Bài đi qua từng phần của bộ não trong tưởng tượng của Descartes, kèm hình gốc.',
      )),
      link('review', 'Thomas Willis, the Restoration and the First Works of Neurology', 'Medical History (Caron, 2015)', pmc(4595957), t(
        'About Willis, who described the brain far more precisely at around the same time, and about what he and Steno thought of Descartes.',
        'Về Willis, người cùng thời đã mô tả não chính xác hơn nhiều, và về cách ông cùng Steno đánh giá Descartes.',
      )),
      link('article', 'Pineal gland', 'Wikipedia', 'https://en.wikipedia.org/wiki/Pineal_gland', t(
        'What the gland does as far as we know now, including how light and darkness control melatonin.',
        'Theo hiểu biết hiện nay, tuyến này làm gì, và ánh sáng với bóng tối điều khiển melatonin ra sao.',
      )),
    ],
    regions: [],
    lessons: ['action-potential'],
  },
  {
    id: 'galvani-animal-electricity',
    year: 1791,
    name: t('Galvani finds electricity in frogs’ legs', 'Galvani tìm thấy điện ở chân ếch'),
    summary: t(
      'In Bologna, a dead frog’s leg kicked when an assistant of Luigi Galvani touched its nerve with a scalpel, on a table used for experiments with electricity. Galvani spent years testing this, also with two joined metals. He concluded that living tissue has electricity of its own. Alessandro Volta disagreed and said the metals made it.',
      'Ở Bologna, chân một con ếch đã chết giật mạnh khi người phụ tá của Luigi Galvani chạm dao mổ vào dây thần kinh, trên chiếc bàn dùng để thí nghiệm về điện. Galvani thử đi thử lại nhiều năm, cả với hai kim loại nối nhau. Ông kết luận rằng mô sống tự có điện. Alessandro Volta không đồng ý và cho rằng điện do kim loại sinh ra.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'Nerves and muscles really do use electricity made by the body itself. This idea replaced the old “animal spirits” and opened up a new science.',
        'Dây thần kinh và cơ quả thật dùng điện do chính cơ thể tạo ra. Ý tưởng này thay cho “tinh khí” thời xưa và mở ra một ngành khoa học mới.',
      ),
      missed: t(
        'When two metals touched the frog, Volta had a point: two different metals can create a current. Following that idea led him to the battery.',
        'Với thí nghiệm dùng hai kim loại, Volta có lý: hai kim loại khác nhau có thể tạo ra dòng điện. Đi theo hướng đó, ông làm ra chiếc pin.',
      ),
      today: t(
        'Nerve signals come from charged particles, called ions, crossing the cell membrane. They are not like the current in a wire. It took more than 150 years to work that out.',
        'Tín hiệu thần kinh sinh ra khi các hạt mang điện, gọi là ion, đi qua màng tế bào. Tín hiệu này không giống dòng điện trong dây đồng. Phải hơn 150 năm sau người ta mới làm rõ được.',
      ),
    },
    image: commons(
      'galvani-frog-legs',
      [730, 598],
      t('Line drawing of a hand touching a pair of frog legs with two joined pieces of metal; pale lines show the legs kicking.', 'Hình vẽ nét: một bàn tay chạm hai thanh kim loại nối nhau vào đôi chân ếch, nét mờ cho thấy chân đang giật.'),
      'Galvani-frogs-legs-electricity.jpg',
      { author: 'David Ames Wells (book), after Luigi Galvani', date: t('19th century', 'thế kỷ 19'), license: 'public-domain' },
    ),
    links: [
      link('article', 'Luigi Galvani', 'National MagLab, Magnet Academy', 'https://nationalmaglab.org/magnet-academy/history-of-electricity-magnetism/pioneers/luigi-galvani/', t(
        'A short and friendly biography, with the frog experiments and the quarrel with Volta.',
        'Tiểu sử ngắn, dễ đọc, có thí nghiệm với ếch và cuộc tranh cãi với Volta.',
      )),
      link('review', 'The Long Journey from Animal Electricity to the Discovery of Ion Channels and the Modelling of the Human Brain', 'Biomolecules (2024)', pmc(11202063), t(
        'Follows the story from Galvani’s frogs to ion channels and computer models. The first sections are the easiest.',
        'Lần theo câu chuyện từ những con ếch của Galvani tới kênh ion và mô hình máy tính. Các mục đầu dễ đọc nhất.',
      )),
      link('review', 'Animal electricity and the birth of electrophysiology: the legacy of Luigi Galvani', 'Brain Research Bulletin (Piccolino, 1998)', 'https://doi.org/10.1016/S0361-9230(98)00026-4', t(
        'The author argues that Galvani deserves more credit than he usually gets. The abstract is free.',
        'Tác giả cho rằng Galvani xứng đáng được ghi công nhiều hơn. Phần tóm tắt đọc miễn phí.',
      )),
    ],
    regions: [],
    lessons: ['action-potential'],
  },
];

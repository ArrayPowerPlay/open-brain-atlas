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
      'A scroll now called the Edwin Smith Papyrus lists injuries case by case, starting at the head. It holds the earliest known descriptions of the surface of the brain and of the fluid around it. It may be a copy of a much older text.',
      'Cuộn giấy cói nay gọi là papyrus Edwin Smith ghi lại từng ca chấn thương, bắt đầu từ đầu. Đây là nơi có những mô tả sớm nhất còn biết được về bề mặt não và chất dịch quanh não. Có thể nó được chép lại từ một văn bản cổ hơn nhiều.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'The writer looked closely and noticed that an injury to the head can affect other parts of the body, for example by paralysing them.',
        'Người viết quan sát kỹ và nhận ra chấn thương ở đầu có thể ảnh hưởng tới phần khác của cơ thể, chẳng hạn gây liệt.',
      ),
      missed: t(
        'It is a practical guide to wounds, not a theory of what the brain does. Some of its treatments, such as raw meat to stop bleeding, are not used today.',
        'Đây là sách hướng dẫn xử lý vết thương, không phải lý thuyết về việc não làm gì. Một số cách chữa trong đó, như dùng thịt sống để cầm máu, ngày nay không còn dùng.',
      ),
      today: t(
        'The link between brain injury and movement is well established. The scroll itself is valued as the oldest surviving text on treating injuries.',
        'Mối liên hệ giữa tổn thương não và cử động nay đã rất rõ. Bản thân cuộn giấy được quý trọng vì là văn bản cổ nhất còn lại về chữa chấn thương.',
      ),
    },
    image: commons(
      'edwin-smith-papyrus',
      [700, 536],
      t('Two columns of ancient Egyptian handwriting in black and red ink on brown papyrus.', 'Hai cột chữ viết tay Ai Cập cổ bằng mực đen và đỏ trên giấy cói màu nâu.'),
      'Edwin Smith Papyrus v2.jpg',
      { author: 'Jeff Dahl', date: 'c. 1600 BCE (papyrus)', license: 'public-domain' },
    ),
    links: [
      link('review', 'The Edwin Smith papyrus: a clinical reappraisal of the oldest known document on spinal injuries', 'European Spine Journal (van Middendorp et al., 2010)', pmc(2989268), t(
        'Modern doctors reread the cases about the spine and compare them with what is known now. It also covers how the scroll was dated.',
        'Các bác sĩ ngày nay đọc lại những ca về cột sống và so với hiểu biết hiện tại. Bài cũng nói về cách xác định tuổi của cuộn giấy.',
      )),
      link('article', 'Edwin Smith Papyrus', 'Wikipedia', 'https://en.wikipedia.org/wiki/Edwin_Smith_Papyrus', t(
        'An overview of the scroll: who bought it, what the cases are, and which parts of the head it describes.',
        'Tổng quan về cuộn giấy: ai mua nó, gồm những ca nào và mô tả những phần nào của đầu.',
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
      'A medical text linked to Hippocrates says that joy, grief and laughter come from the brain, and that epilepsy is an illness, not a punishment from the gods. A few decades later Aristotle disagreed: for him the heart did the feeling, and the brain kept it cool.',
      'Một văn bản y học gắn với tên Hippocrates viết rằng vui, buồn và tiếng cười đều đến từ não, còn động kinh là bệnh chứ không phải thần linh trừng phạt. Vài chục năm sau, Aristotle nghĩ khác: tim mới là nơi cảm nhận, còn não giữ cho tim bớt nóng.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'The Hippocratic text looked for a natural cause and placed feelings and illness of the mind in the brain.',
        'Văn bản theo trường phái Hippocrates đi tìm nguyên nhân tự nhiên, và đặt cảm xúc cùng bệnh tâm trí vào trong não.',
      ),
      missed: t(
        'It blamed phlegm and bile for upsetting the brain. Aristotle was a careful observer of animals, yet he was wrong about the brain being a cooler for the heart.',
        'Văn bản này cho rằng đờm và mật làm não rối loạn. Aristotle quan sát động vật rất kỹ, nhưng lại sai khi coi não là bộ phận làm mát cho tim.',
      ),
      today: t(
        'Feeling, thinking and moving depend on the brain, working together with the rest of the body. Epilepsy is understood as a condition of the brain.',
        'Cảm nhận, suy nghĩ và cử động dựa vào não, phối hợp với phần còn lại của cơ thể. Động kinh được hiểu là một tình trạng của não.',
      ),
    },
    image: commons(
      'aristotle',
      [598, 800],
      t('Marble bust of Aristotle, a bearded man looking slightly to one side.', 'Tượng bán thân Aristotle bằng cẩm thạch, một người đàn ông có râu, mặt hơi nghiêng.'),
      'Aristotle Altemps Inv8575.jpg',
      { author: 'Roman copy after Lysippos; photo by Jastrow', date: '2006 (photo)', license: 'public-domain' },
    ),
    links: [
      link('original', 'On the Sacred Disease', 'The Internet Classics Archive, MIT', 'https://classics.mit.edu/Hippocrates/sacred.html', t(
        'The Hippocratic text in English. Look for the passage saying that joys and sorrows come from nothing else but the brain.',
        'Văn bản theo trường phái Hippocrates, bản tiếng Anh. Hãy tìm đoạn nói rằng niềm vui và nỗi buồn chỉ đến từ não.',
      )),
      link('original', 'On the Parts of Animals, Book II', 'The Internet Classics Archive, MIT', 'https://classics.mit.edu/Aristotle/parts_animals.2.ii.html', t(
        'Aristotle in his own words, in English. Part 7 explains why he thought the brain cools the heat of the heart.',
        'Chính lời Aristotle, bản tiếng Anh. Phần 7 giải thích vì sao ông cho rằng não làm dịu sức nóng của tim.',
      )),
      link('review', 'Epilepsy and Neuroscience: Evolution and Interaction', 'Frontiers in Neuroanatomy (Reynolds, 2020)', pmc(7304406), t(
        'How ideas about epilepsy and about the brain shaped each other, from antiquity to today.',
        'Hiểu biết về động kinh và về bộ não đã ảnh hưởng lẫn nhau ra sao, từ thời cổ đại tới nay.',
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
      'Galen, a Greek doctor in the Roman Empire, argued that whatever controls us must sit where the nerves begin, and that place is the brain. He tested this on living animals, which would not be acceptable today. He thought a fine “spirit” carried sensation and movement through the nerves.',
      'Galen, thầy thuốc người Hy Lạp ở Đế chế La Mã, lập luận rằng nơi điều khiển con người phải là nơi các dây thần kinh bắt đầu, tức là não. Ông thử điều này trên động vật sống, cách làm ngày nay không chấp nhận được. Ông cho rằng một thứ “khí” tinh tế mang cảm giác và cử động đi theo dây thần kinh.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'He backed the brain against the heart with experiments and not only with words. When he tied off an animal’s spinal cord, it lost its voice or its movement.',
        'Ông bảo vệ vai trò của não trước quan niệm “trái tim” bằng thí nghiệm chứ không chỉ bằng lời. Khi ông thắt tuỷ sống của con vật, nó mất tiếng hoặc mất cử động.',
      ),
      missed: t(
        'No spirit flows through the nerves. He also described a net of blood vessels under the brain that people do not have; Berengario da Carpi doubted it, and Vesalius rejected it in the 1500s.',
        'Không có thứ khí nào chảy trong dây thần kinh. Ông còn tả một mạng mạch máu dưới não mà con người không có; tới thế kỷ 16, Berengario da Carpi nghi ngờ rồi Vesalius bác bỏ nó.',
      ),
      today: t(
        'Nerves carry electrical and chemical signals. The hollow spaces in the brain, the ventricles, hold clear fluid. Placing thought inside them was mostly the work of later writers; Galen himself only hinted at it.',
        'Dây thần kinh truyền tín hiệu điện và hoá học. Các khoang rỗng trong não, gọi là não thất, chứa dịch trong suốt. Chuyện đặt trí tuệ vào não thất chủ yếu do người đời sau; chính Galen chỉ gợi ý dè dặt.',
      ),
    },
    image: commons(
      'galen',
      [387, 640],
      t('Engraved portrait of Galen as a bearded man in a robe, as an 18th-century artist imagined him.', 'Chân dung khắc của Galen, người đàn ông có râu mặc áo choàng, theo tưởng tượng của hoạ sĩ thế kỷ 18.'),
      'Galenus.jpg',
      { author: 'Georg Paul Busch', date: '18th century', license: 'public-domain' },
    ),
    links: [
      link('article', 'Galen', 'Stanford Encyclopedia of Philosophy', 'https://plato.stanford.edu/entries/galen/', t(
        'A detailed account of Galen’s thinking, including how he argued that the brain is in charge. Long, but clearly divided into sections.',
        'Bài viết kỹ về tư tưởng của Galen, có cả cách ông lập luận rằng não nắm quyền điều khiển. Bài dài nhưng chia mục rõ ràng.',
      )),
      link('review', 'The role of Vesalius and his contemporaries in the transfiguration of human anatomical science', 'Journal of Anatomy (Xiang & Venkatesan, 2023)', pmc(9877481), t(
        'How anatomists of the 1500s checked old books against real bodies and corrected some of Galen’s claims.',
        'Các nhà giải phẫu thế kỷ 16 đã đối chiếu sách cũ với cơ thể thật và sửa một số điều Galen viết ra sao.',
      )),
      link('review', 'Galen and the ventricular system', 'Journal of the History of the Neurosciences (Rocca, 1997)', 'https://doi.org/10.1080/09647049709525710', t(
        'What Galen thought the ventricles were for, and how a careful hint of his became a fixed belief. The abstract is free.',
        'Galen nghĩ não thất để làm gì, và một gợi ý dè dặt của ông đã thành niềm tin cứng nhắc ra sao. Phần tóm tắt đọc miễn phí.',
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
      'In his Book of Optics, the scholar Ibn al-Haytham argued that we see because light travels from objects into the eye. Many earlier thinkers believed the eye sends out rays. He also held that seeing is completed in the brain and is shaped by experience.',
      'Trong Sách Quang học, học giả Ibn al-Haytham lập luận rằng ta nhìn thấy vì ánh sáng đi từ vật vào mắt. Nhiều người trước ông tin rằng mắt phát ra tia. Ông cũng cho rằng việc nhìn được hoàn tất trong não và chịu ảnh hưởng của kinh nghiệm.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'Light does enter the eye, and what we see depends on the brain as well as on the eye.',
        'Đúng là ánh sáng đi vào mắt, và điều ta thấy phụ thuộc cả vào não chứ không riêng con mắt.',
      ),
      missed: t(
        'He thought an upright picture passed through the lens into the optic nerve. Modern praise can also go too far: calling him the founder of psychophysics has been disputed.',
        'Ông nghĩ một hình ảnh xuôi chiều đi qua thuỷ tinh thể rồi vào dây thần kinh thị giác. Lời khen thời nay đôi khi cũng quá đà: việc gọi ông là người sáng lập tâm vật lý học đã bị phản bác.',
      ),
      today: t(
        'Light is turned into nerve signals at the back of the eye, in the retina. The brain then builds what we see, step by step, from those signals.',
        'Ánh sáng được đổi thành tín hiệu thần kinh ở đáy mắt, tại võng mạc. Từ những tín hiệu đó, não dựng dần nên điều ta thấy.',
      ),
    },
    image: commons(
      'book-of-optics',
      [582, 640],
      t('Engraved title page showing light at work: mirrors, a rainbow, and ships set on fire by reflected sunlight.', 'Trang bìa khắc cho thấy ánh sáng: gương, cầu vồng và những con tàu bốc cháy vì nắng phản chiếu.'),
      'Thesaurus opticus Titelblatt.jpg',
      { author: 'Unknown engraver; copy at the Bavarian State Library', date: '1572 (Latin edition)', license: 'public-domain' },
    ),
    links: [
      link('review', 'Ibn Al-Haytham: Father of Modern Optics', 'Annals of Saudi Medicine (Tbakhi & Amr, 2007)', pmc(6074172), t(
        'A short biography with his ideas on light and the eye. The title is generous; read it as an admiring portrait.',
        'Tiểu sử ngắn cùng những ý tưởng của ông về ánh sáng và con mắt. Tựa bài khá ưu ái, nên đọc như một chân dung đầy ngưỡng mộ.',
      )),
      link('article', 'Ibn al-Haytham', 'Wikipedia', 'https://en.wikipedia.org/wiki/Ibn_al-Haytham', t(
        'A long overview of his life and work, with sections on vision, light and scientific method.',
        'Tổng quan dài về cuộc đời và công trình của ông, có các mục về thị giác, ánh sáng và phương pháp khoa học.',
      )),
      link('review', 'Ibn al-Haytham and psychophysics', 'Perception (Aaen-Stockdale, 2008)', 'https://doi.org/10.1068/p5940', t(
        'A critical note: he deserves credit for optics, but the claim that he founded psychophysics is not well supported. Only the abstract is free.',
        'Một bài phản biện: ông xứng đáng được ghi công về quang học, nhưng nói ông sáng lập tâm vật lý học thì thiếu căn cứ. Chỉ phần tóm tắt là miễn phí.',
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
      'Chinese medicine had long taught that the heart governs the mind. In his great book on medicines, the Compendium of Materia Medica, the doctor Li Shizhen (1518–1593) wrote that the brain is “the abode of the original spirit”.',
      'Y học Trung Hoa từ lâu dạy rằng tim cai quản tinh thần. Trong bộ sách lớn về dược liệu, Bản thảo cương mục, thầy thuốc Lý Thời Trân (1518–1593) viết rằng não là “phủ của nguyên thần”.',
    ),
    verdict: 'debated',
    review: {
      right: t(
        'The sentence gives the brain a central place, at a time when many doctors around him still put the heart first.',
        'Câu này cho não một vị trí trung tâm, vào thời mà nhiều thầy thuốc quanh ông vẫn đặt trái tim lên trước.',
      ),
      missed: t(
        '“Original spirit” is not the same as “mind” in today’s sense. The words may come from Daoist meditation practice, so reading them as modern brain science goes too far.',
        '“Nguyên thần” không trùng với “tâm trí” theo nghĩa ngày nay. Cách nói này có thể bắt nguồn từ phép tu luyện Đạo giáo, nên coi đó là khoa học não hiện đại thì đi quá xa.',
      ),
      today: t(
        'Historians still argue about where the idea came from: Chinese medicine, Daoism or the West. That the mind depends on the brain is no longer in doubt.',
        'Các nhà sử học vẫn tranh luận ý này đến từ đâu: y học Trung Hoa, Đạo giáo hay phương Tây. Còn việc tâm trí dựa vào não thì không còn phải bàn.',
      ),
    },
    image: commons(
      'bencao-gangmu',
      [427, 640],
      t('Woodblock-printed page of Chinese characters, the first page of the first edition of the book.', 'Trang chữ Hán in khắc gỗ, trang đầu của lần in thứ nhất bộ sách.'),
      'First edition of Bencao Gangmu; Chinese, 1590 Wellcome L0039328.jpg',
      { author: 'Li Shizhen; image from Wellcome Collection', date: 'c. 1590', license: 'cc-by-4.0' },
    ),
    links: [
      link('review', 'Tracing the Origins of Li Shizhen’s Theory “The Brain Is the Abode of the Original Spirit”', 'Religions (2025)', 'https://www.mdpi.com/2077-1444/16/12/1476/html', t(
        'Lays out the debate over this one sentence and argues for a Daoist origin. Demanding, but the introduction sums up the main positions.',
        'Trình bày cuộc tranh luận quanh đúng một câu này và nghiêng về nguồn gốc Đạo giáo. Bài khó, nhưng phần mở đầu tóm tắt các quan điểm chính.',
      )),
      link('review', 'Digging to the heart of things – An essay on patterns of diagnosis in traditional East Asian medicine', 'Integrative Medicine Research (Birch, 2021)', pmc(7906889), t(
        'A second view: early Chinese texts gave the brain a small role, and Western ideas may have helped to change that. The part about the brain is short.',
        'Một góc nhìn khác: sách y Trung Hoa thời đầu ít coi trọng não, và ý tưởng phương Tây có thể đã góp phần thay đổi điều đó. Đoạn nói về não khá ngắn.',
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
      'René Descartes pictured the body as a machine. In a book printed after his death, fine “animal spirits” flow from the pineal gland, deep in the middle of the brain, through the nerves and into the muscles. He took this gland to be the seat of the soul.',
      'René Descartes hình dung cơ thể như một cỗ máy. Trong cuốn sách in sau khi ông mất, những “tinh khí” mảnh nhẹ chảy từ tuyến tùng, nằm sâu giữa não, qua dây thần kinh rồi tới cơ. Ông coi tuyến này là nơi ở của linh hồn.',
    ),
    verdict: 'wrong',
    review: {
      right: t(
        'Treating the brain as something that works by causes and parts, like a machine, invited others to test how it works.',
        'Xem não như thứ vận hành nhờ các bộ phận và nguyên nhân, giống cỗ máy, đã mở lối cho người khác kiểm tra xem nó hoạt động ra sao.',
      ),
      missed: t(
        'The gland does not steer any spirits, and his anatomy was off. Nicolas Steno, who knew Thomas Willis’s careful drawings of the brain, said that Descartes’s description of the gland was mistaken.',
        'Tuyến này không điều khiển tinh khí nào, và phần giải phẫu của ông cũng sai. Nicolas Steno, người biết những hình vẽ não kỹ lưỡng của Thomas Willis, chỉ ra rằng Descartes tả tuyến tùng không đúng.',
      ),
      today: t(
        'The pineal gland makes melatonin, a hormone that follows day and night and helps time sleep. No single spot in the brain has been found to house the mind.',
        'Tuyến tùng tiết ra melatonin, hormone thay đổi theo ngày đêm và góp phần định giờ giấc ngủ. Chưa ai tìm thấy một điểm duy nhất nào trong não là nơi chứa tâm trí.',
      ),
    },
    image: commons(
      'descartes-pineal',
      [575, 800],
      t('Old engraving of a figure looking at an arrow; lines run from the arrow through the eyes to a drop-shaped gland in the brain, and on to the pointing arm.', 'Tranh khắc cổ: một người nhìn mũi tên; các đường kẻ đi từ mũi tên qua mắt tới tuyến hình giọt nước trong não, rồi tới cánh tay đang chỉ.'),
      'Descartes; Coordination of muscle and visual mechanisms. Wellcome L0002392.jpg',
      { author: 'After René Descartes; image from Wellcome Collection', date: '17th century', license: 'cc-by-4.0' },
    ),
    links: [
      link('review', 'Descartes and his project of a fantasized brain', 'Dementia & Neuropsychologia (Engelhardt, 2021)', pmc(8283885), t(
        'Walks through Descartes’s imagined brain piece by piece, with the original figures.',
        'Đi qua từng phần của bộ não trong tưởng tượng của Descartes, kèm hình gốc.',
      )),
      link('review', 'Thomas Willis, the Restoration and the First Works of Neurology', 'Medical History (Caron, 2015)', pmc(4595957), t(
        'About Willis, who described the brain far more precisely at the same time, and about how he and Steno judged Descartes.',
        'Về Willis, người cùng thời đã mô tả não chính xác hơn nhiều, và về cách ông cùng Steno đánh giá Descartes.',
      )),
      link('article', 'Pineal gland', 'Wikipedia', 'https://en.wikipedia.org/wiki/Pineal_gland', t(
        'What the gland does as far as we know now, including how light and darkness control melatonin.',
        'Tuyến này làm gì theo hiểu biết hiện nay, có cả cách sáng và tối điều khiển melatonin.',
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
      'In Bologna, a dead frog’s leg kicked when an assistant of Luigi Galvani touched its nerve with a scalpel, on a table used for experiments with electricity. Galvani spent years testing this, also with two joined metals. He concluded that living tissue has electricity of its own. Alessandro Volta disagreed and said that the metals made it.',
      'Ở Bologna, chân một con ếch đã chết giật mạnh khi người phụ tá của Luigi Galvani chạm dao mổ vào dây thần kinh, trên chiếc bàn từng dùng để thử nghiệm với điện. Galvani thử đi thử lại nhiều năm, cả với hai kim loại nối nhau. Ông kết luận mô sống có điện của riêng nó. Alessandro Volta không đồng ý và cho rằng điện do kim loại sinh ra.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'Nerves and muscles really do use electricity made by the body itself. The idea replaced the old “animal spirits” and opened a new science.',
        'Dây thần kinh và cơ quả thật dùng điện do chính cơ thể tạo ra. Ý tưởng này thay cho “tinh khí” thời xưa và mở ra một ngành khoa học mới.',
      ),
      missed: t(
        'With two metals touching the frog, Volta had a point: two different metals can create a current. That line of work led him to the battery.',
        'Ở thí nghiệm dùng hai kim loại, Volta có lý: hai kim loại khác nhau có thể tạo ra dòng điện. Hướng nghiên cứu đó dẫn ông tới chiếc pin.',
      ),
      today: t(
        'Nerve signals come from charged particles, called ions, crossing the cell membrane. They are not like current in a wire. Working that out took more than 150 years.',
        'Tín hiệu thần kinh đến từ các hạt mang điện, gọi là ion, đi qua màng tế bào. Chúng không giống dòng điện trong dây đồng. Phải hơn 150 năm sau người ta mới làm rõ điều này.',
      ),
    },
    image: commons(
      'galvani-frog-legs',
      [730, 598],
      t('Line drawing of a hand touching a pair of frog legs with two joined pieces of metal; pale lines show the legs kicking.', 'Hình vẽ nét: một bàn tay chạm hai thanh kim loại nối nhau vào đôi chân ếch, nét mờ cho thấy chân đang giật.'),
      'Galvani-frogs-legs-electricity.jpg',
      { author: 'David Ames Wells (book), after Luigi Galvani', date: '19th century', license: 'public-domain' },
    ),
    links: [
      link('article', 'Luigi Galvani', 'National MagLab, Magnet Academy', 'https://nationalmaglab.org/magnet-academy/history-of-electricity-magnetism/pioneers/luigi-galvani/', t(
        'A short and friendly biography, with the frog experiments and the quarrel with Volta.',
        'Tiểu sử ngắn, dễ đọc, có thí nghiệm với ếch và cuộc tranh cãi với Volta.',
      )),
      link('review', 'The Long Journey from Animal Electricity to the Discovery of Ion Channels and the Modelling of the Human Brain', 'Biomolecules (2024)', pmc(11202063), t(
        'Follows the thread from Galvani’s frogs to ion channels and computer models. The first sections are the easiest.',
        'Lần theo câu chuyện từ những con ếch của Galvani tới kênh ion và mô hình máy tính. Các mục đầu dễ đọc nhất.',
      )),
      link('review', 'Animal electricity and the birth of electrophysiology: the legacy of Luigi Galvani', 'Brain Research Bulletin (Piccolino, 1998)', 'https://doi.org/10.1016/S0361-9230(98)00026-4', t(
        'The author argues that Galvani deserves more credit than he usually gets. The abstract is free.',
        'Tác giả cho rằng Galvani xứng đáng được ghi công nhiều hơn thường thấy. Phần tóm tắt đọc miễn phí.',
      )),
    ],
    regions: [],
    lessons: ['action-potential'],
  },
];

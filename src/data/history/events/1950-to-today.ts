/**
 * History timeline, part 3: from 1950 to today. docs/link-check.md says how much of each source was read.
 */
import { commons, link, pmc, t } from '../helpers.ts';
import type { HistoryEvent } from '../schema.ts';

export const modern: readonly HistoryEvent[] = [
  {
    id: 'hodgkin-huxley',
    year: 1952,
    name: t('Hodgkin and Huxley explain the nerve impulse', 'Hodgkin và Huxley giải thích xung điện của neuron'),
    summary: t(
      'Alan Hodgkin and Andrew Huxley worked with a giant nerve fibre of the squid, thick enough to put a wire inside. They measured the sodium and potassium currents behind an impulse and wrote equations that reproduce it. They shared the 1963 Nobel Prize with John Eccles.',
      'Alan Hodgkin và Andrew Huxley nghiên cứu sợi thần kinh khổng lồ của mực, to tới mức luồn được dây đo vào trong. Họ đo dòng natri và kali tạo nên một xung, rồi viết phương trình tái hiện được xung đó. Hai ông cùng John Eccles nhận giải Nobel năm 1963.',
    ),
    verdict: 'right',
    review: {
      right: t(
        'An impulse is a wave of ions crossing the membrane: first sodium goes in, then potassium goes out. The equations are still taught and used.',
        'Xung điện là một đợt ion đi qua màng: natri vào trước, rồi kali ra. Các phương trình ấy vẫn được dạy và sử dụng tới nay.',
      ),
      missed: t(
        'They could not say what the ions pass through. The equations also describe only one kind of squid fibre; other neurons have more kinds of current.',
        'Hai ông chưa biết ion đi qua cái gì. Các phương trình cũng chỉ mô tả một loại sợi thần kinh của mực; neuron khác còn có thêm nhiều loại dòng ion.',
      ),
      today: t(
        'The ions pass through channels, proteins in the membrane that open and close. In 2026, a study took into account how uncertain the 1952 measurements were. It found a whole family of possible behaviours, not one fixed answer.',
        'Ion đi qua các kênh, tức những protein trên màng có thể đóng mở. Một nghiên cứu năm 2026 tính tới việc các số đo năm 1952 có sai số, và thấy mô hình có thể hoạt động theo nhiều kiểu, chứ không chỉ có một đáp án cố định.',
      ),
    },
    image: commons(
      'squid',
      [800, 600],
      t('A live common squid with reddish-brown spots on a black background.', 'Một con mực ống còn sống với các đốm nâu đỏ trên nền đen.'),
      'Loligo vulgaris.jpg',
      { author: 'Hans Hillewaert', date: '2005', license: 'cc-by-sa-4.0' },
    ),
    links: [
      link('original', 'A quantitative description of membrane current and its application to conduction and excitation in nerve', 'The Journal of Physiology (Hodgkin & Huxley, 1952)', 'https://doi.org/10.1113/jphysiol.1952.sp004764', t(
        'The original paper, for readers who are comfortable with equations.',
        'Bài báo gốc, dành cho người đọc quen với phương trình.',
      )),
      link('article', 'Hodgkin–Huxley model', 'Wikipedia', 'https://en.wikipedia.org/wiki/Hodgkin%E2%80%93Huxley_model', t(
        'The model step by step: the membrane as an electrical circuit, then each current in turn.',
        'Mô hình được giải thích từng bước: xem màng như một mạch điện, rồi lần lượt từng dòng ion.',
      )),
      link('review', 'Neuronal excitability and parameter variability in the Hodgkin-Huxley model', 'PLoS Computational Biology (Korngreen, 2026)', pmc(13336477), t(
        'A fresh look at the 1952 numbers: how much would the result change if they were slightly different?',
        'Nhìn lại các con số năm 1952: nếu chúng lệch đi một chút thì kết quả thay đổi tới đâu?',
      )),
    ],
    regions: [],
    lessons: ['action-potential', 'myelin'],
  },
  {
    id: 'patient-hm',
    year: 1957,
    name: t('Patient H.M. changes the study of memory', 'Bệnh nhân H.M. làm thay đổi ngành nghiên cứu trí nhớ'),
    summary: t(
      'In 1953, to stop Henry Molaison’s seizures, the surgeon William Scoville removed the inner parts of both his temporal lobes, including a large part of the hippocampus. Afterwards Henry could hardly form new lasting memories. Scoville and Brenda Milner described this in 1957.',
      'Năm 1953, để chặn các cơn động kinh của Henry Molaison, bác sĩ William Scoville cắt phần phía trong của cả hai thuỳ thái dương, gồm một phần lớn hồi hải mã. Sau đó Henry gần như không tạo được ký ức lâu dài mới. Scoville và Brenda Milner mô tả điều này năm 1957.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'We need the hippocampus and its neighbours to form new memories of facts and events. Yet Henry could still learn skills with his hands, so there is more than one kind of memory.',
        'Muốn tạo ký ức mới về sự kiện và kiến thức, ta cần hồi hải mã và các vùng lân cận. Nhưng Henry vẫn học được kỹ năng tay chân, vậy là có nhiều loại trí nhớ.',
      ),
      missed: t(
        'For decades, the damage was described too simply. In 2014, a study of his brain found that a fair part of the hippocampus was still there, along with other damage.',
        'Suốt nhiều chục năm, người ta kể về vùng tổn thương quá đơn giản. Năm 2014, nghiên cứu trên não của ông cho thấy một phần đáng kể hồi hải mã vẫn còn, và có cả những tổn thương khác.',
      ),
      today: t(
        'Memory depends on many regions working together, and the hippocampus is not a storehouse for everything. Henry took part in many tests over the years, and memory research owes him a great deal.',
        'Trí nhớ dựa vào nhiều vùng cùng làm việc, và hồi hải mã không phải nhà kho chứa mọi thứ. Henry đã tham gia rất nhiều bài kiểm tra suốt nhiều năm, và ngành nghiên cứu trí nhớ mang ơn ông.',
      ),
    },
    image: commons(
      'hippocampus',
      [798, 511],
      t('A human hippocampus taken out of the brain, next to a seahorse: both are curved in the same way. It is not Henry’s.', 'Một hồi hải mã của người được lấy ra khỏi não, đặt cạnh con cá ngựa: cả hai cong giống nhau. Đây không phải của Henry.'),
      'Hippocampus and seahorse cropped.JPG',
      { author: 'Professor Laszlo Seress; cropped by Anthonyhcole', date: t('1980 (photo), 2010 (crop)', '1980 (ảnh chụp), 2010 (cắt ảnh)'), license: 'cc-by-sa-3.0' },
      t('Saved as WebP.', 'Lưu thành WebP.'),
    ),
    links: [
      link('review', 'The Legacy of Patient H.M. for Neuroscience', 'Neuron (Squire, 2009)', pmc(2649674), t(
        'A clear account of who H.M. was and what each round of tests revealed.',
        'Kể rõ H.M. là ai và mỗi đợt kiểm tra đã hé lộ điều gì.',
      )),
      link('review', 'Postmortem examination of patient H.M.’s brain based on histological sectioning and digital 3D reconstruction', 'Nature Communications (Annese et al., 2014)', pmc(3916843), t(
        'What the operation really removed. The article contains photographs of a preserved brain.',
        'Cuộc phẫu thuật thật sự đã lấy đi những gì. Bài có ảnh chụp bộ não được bảo quản.',
      )),
      link('video', 'What happens when you remove the hippocampus? – Sam Kean', 'TED-Ed', 'https://www.youtube.com/watch?v=KkaXNvzE4pk', t(
        'An animated telling of Henry’s story. Its description says he lost his long-term memory; more exactly, he could hardly form new memories.',
        'Kể lại chuyện của Henry bằng hoạt hình. Phần giới thiệu viết rằng ông mất trí nhớ dài hạn; nói chính xác hơn, ông gần như không tạo được ký ức mới.',
      )),
    ],
    regions: ['hippocampus', 'temporal-lobe'],
    lessons: ['ltp-ltd'],
  },
  {
    id: 'hubel-wiesel-vision',
    year: 1959,
    name: t('Hubel and Wiesel find cells that see lines', 'Hubel và Wiesel tìm ra tế bào nhận ra đường nét'),
    summary: t(
      'David Hubel and Torsten Wiesel recorded single cells in the visual cortex of cats. Many cells responded to a line or an edge, and each preferred a certain tilt. Cells with similar preferences sat together in columns. The two shared the Nobel Prize in 1981.',
      'David Hubel và Torsten Wiesel ghi tín hiệu của từng tế bào trong vỏ não thị giác của mèo. Nhiều tế bào phản ứng với một đường hay một cạnh, và mỗi tế bào “thích” một độ nghiêng riêng. Những tế bào có sở thích giống nhau xếp thành cột. Hai ông cùng nhận giải Nobel năm 1981.',
    ),
    verdict: 'right',
    review: {
      right: t(
        'The brain does not receive a finished photo. It analyses contrast, lines and movement step by step. They also showed that early experience shapes this system.',
        'Não không nhận sẵn một tấm ảnh hoàn chỉnh mà phân tích độ tương phản, đường nét và chuyển động qua từng bước. Hai ông còn cho thấy trải nghiệm đầu đời ảnh hưởng tới sự hình thành của hệ thống này.',
      ),
      missed: t(
        'Lines and edges are only the first steps; this work did not explain how we recognise a whole object. Critics also say its success led researchers to see the brain too much as a set of maps.',
        'Đường nét và cạnh mới chỉ là những bước đầu; nghiên cứu này chưa giải thích được vì sao ta nhận ra cả một đồ vật. Cũng có ý kiến cho rằng thành công ấy khiến giới nghiên cứu quá quen nhìn não như một bộ bản đồ.',
      ),
      today: t(
        'That some cells prefer certain tilts is now a basic fact about vision. How the brain goes from lines to recognising whole objects is only partly understood.',
        'Việc có những tế bào ưa một độ nghiêng nhất định nay là kiến thức cơ bản về thị giác. Còn não đi từ đường nét tới chỗ nhận ra cả một đồ vật ra sao thì ta mới hiểu một phần.',
      ),
    },
    image: commons(
      'torsten-wiesel',
      [655, 800],
      t('Colour portrait of Torsten Wiesel in 2011, an older man smiling, in a checked scarf and brown jacket.', 'Ảnh chân dung màu của Torsten Wiesel năm 2011, một người đàn ông lớn tuổi đang cười, quàng khăn kẻ và mặc áo khoác nâu.'),
      'Nobel Laureate Torsten Wiesel in 2011 Photo by Markus Marcetic for Young Academy of Sweden (cropped).jpg',
      { author: 'Markus Marcetic for the Young Academy of Sweden', date: '2011', license: 'cc-by-sa-4.0' },
    ),
    links: [
      link('original', 'Receptive fields of single neurones in the cat’s striate cortex', 'The Journal of Physiology (Hubel & Wiesel, 1959)', 'https://doi.org/10.1113/jphysiol.1959.sp006308', t(
        'The original paper. Technical, and it describes experiments on animals.',
        'Bài báo gốc. Khá chuyên sâu và mô tả thí nghiệm trên động vật.',
      )),
      link('article', 'The Nobel Prize in Physiology or Medicine 1981 – Press release', 'NobelPrize.org', 'https://www.nobelprize.org/prizes/medicine/1981/press-release/', t(
        'Explains columns and step-by-step analysis in plain words. It also covers Roger Sperry.',
        'Giải thích các cột tế bào và cách phân tích từng bước bằng lời dễ hiểu. Có cả phần về Roger Sperry.',
      )),
      link('review', 'Wider Than the Sky: An Alternative to “Mapping” the World Onto the Brain', 'European Journal of Neuroscience (Barwich et al., 2025)', pmc(12381405), t(
        'A critical essay: did the success of brain maps push other ideas aside?',
        'Bài phản biện: phải chăng thành công của các bản đồ não đã đẩy những ý tưởng khác sang một bên?',
      )),
      link('review', 'How does the brain solve visual object recognition?', 'Neuron (DiCarlo et al., 2012)', pmc(3306444), t(
        'What happens after the first lines and edges, and why it is so hard to explain how we recognise an object at a glance. For advanced readers.',
        'Điều gì xảy ra sau những đường nét đầu tiên, và vì sao chuyện nhìn thoáng qua đã nhận ra đồ vật lại khó giải thích đến vậy. Dành cho người muốn đọc sâu.',
      )),
    ],
    regions: ['occipital-lobe', 'thalamus'],
    lessons: ['network-firing'],
  },
  {
    id: 'split-brain',
    year: 1962,
    yearLabel: t('1960s', 'Thập niên 1960'),
    name: t('Split-brain patients puzzle scientists', 'Bệnh nhân “não chia đôi” làm giới khoa học bối rối'),
    summary: t(
      'To stop severe epilepsy, surgeons cut the corpus callosum, the bridge between the two halves of the brain. Roger Sperry, Michael Gazzaniga and Joseph Bogen tested these patients. They could not name a word shown only to the right half, yet the left hand could pick or draw the right thing.',
      'Để chặn động kinh nặng, bác sĩ cắt thể chai, cây cầu nối hai nửa não. Roger Sperry, Michael Gazzaniga và Joseph Bogen kiểm tra những bệnh nhân này. Khi chỉ nửa não phải nhìn thấy một từ, họ không đọc tên được, vậy mà tay trái vẫn chọn hoặc vẽ đúng vật.',
    ),
    verdict: 'debated',
    review: {
      right: t(
        'The two halves do have different strengths, above all in speech, and they need the corpus callosum to share what they know.',
        'Hai nửa não đúng là có thế mạnh khác nhau, rõ nhất là về lời nói, và cần thể chai để chia sẻ thông tin.',
      ),
      missed: t(
        'The popular idea of “left-brained” and “right-brained” people goes far beyond this evidence. And in 2017, two patients could respond with either hand to things anywhere in view, unlike in the textbook account.',
        'Chuyện có người “thiên não trái”, người “thiên não phải” đi quá xa so với bằng chứng này. Năm 2017, có hai bệnh nhân dùng tay nào cũng đáp lại được vật ở mọi phía trong tầm nhìn, khác với điều sách giáo khoa kể.',
      ),
      today: t(
        'Does a split brain hold one mind or two? In 2020, several research groups reviewed the evidence together and concluded that it is not enough to decide.',
        'Bộ não bị chia đôi có một hay hai tâm trí? Năm 2020, nhiều nhóm nghiên cứu cùng xem lại bằng chứng và kết luận rằng chưa đủ để trả lời.',
      ),
    },
    image: commons(
      'roger-sperry',
      [607, 800],
      t('Black-and-white portrait of Roger Sperry, an older man in a suit and tie.', 'Ảnh chân dung đen trắng của Roger Sperry, người đàn ông lớn tuổi mặc vest, đeo cà vạt.'),
      'Roger Wolcott Sperry.jpg',
      { author: 'Unknown; from the U.S. National Library of Medicine', date: t('Unknown', 'không rõ năm'), license: 'public-domain' },
    ),
    links: [
      link('review', 'Split-Brain: What We Know Now and Why This is Important for Understanding Consciousness', 'Neuropsychology Review (de Haan et al., 2020)', pmc(7305066), t(
        'Researchers who disagree with each other list together what is certain and what is not. The best single overview.',
        'Những nhà nghiên cứu vốn bất đồng cùng nhau liệt kê điều gì chắc, điều gì chưa. Nếu chỉ đọc một bài tổng quan thì nên đọc bài này.',
      )),
      link('article', 'The split brain: A tale of two halves', 'Nature (2012)', 'https://www.nature.com/articles/483260a', t(
        'A magazine story about the few remaining patients and the scientists who worked with them for decades.',
        'Bài báo kể về số ít bệnh nhân còn lại và những nhà khoa học đã làm việc với họ hàng chục năm.',
      )),
      link('review', 'Split brain: divided perception but undivided consciousness', 'Brain (Pinto et al., 2017)', 'https://doi.org/10.1093/brain/aww358', t(
        'The study of two patients that challenged the classic view. The abstract is free.',
        'Nghiên cứu trên hai bệnh nhân, đặt lại câu hỏi với quan điểm kinh điển. Phần tóm tắt đọc miễn phí.',
      )),
      link('review', 'An evaluation of the left-brain vs. right-brain hypothesis with resting state functional connectivity magnetic resonance imaging', 'PLoS ONE (Nielsen et al., 2013)', pmc(3743825), t(
        'Brain scans of 1,011 people, used to check whether some of them are “left-brained” or “right-brained” as a whole.',
        'Dùng ảnh chụp não của 1.011 người để kiểm tra xem có ai “thiên não trái” hay “thiên não phải” trên cả bộ não không.',
      )),
    ],
    regions: ['corpus-callosum'],
    lessons: [],
  },
  {
    id: 'ltp-discovery',
    year: 1973,
    name: t('Connections that stay stronger', 'Những kết nối mạnh lên và giữ được lâu'),
    summary: t(
      'In Oslo in 1966, Terje Lømo noticed by accident that a burst of signals made connections in the hippocampus stronger. He studied this in rabbits with Tim Bliss, and they published it in 1973. The effect lasted from half an hour to ten hours. It is now called long-term potentiation, or LTP.',
      'Năm 1966, ở Oslo, Terje Lømo tình cờ thấy một loạt tín hiệu dồn dập làm các kết nối trong hồi hải mã mạnh lên. Ông cùng Tim Bliss nghiên cứu hiện tượng này trên thỏ và công bố năm 1973. Tác dụng kéo dài từ nửa giờ tới mười giờ. Nay hiện tượng này gọi là tăng cường dài hạn, viết tắt là LTP.',
    ),
    verdict: 'right',
    review: {
      right: t(
        'Connections between neurons can change as they are used, and stay changed. That fits an idea Donald Hebb had put forward in 1949, though Lømo says it did not guide him.',
        'Kết nối giữa các neuron có thể thay đổi khi được dùng, và giữ nguyên thay đổi đó. Điều này hợp với ý tưởng Donald Hebb nêu năm 1949, dù Lømo kể rằng ông không dựa vào ý tưởng ấy.',
      ),
      missed: t(
        'The signals were made with electrodes, in animals under anaesthesia. On its own, the 1973 study did not show that memories are stored this way.',
        'Các tín hiệu được tạo bằng điện cực, trên động vật đã gây mê. Riêng nghiên cứu năm 1973 chưa cho thấy ký ức được lưu theo cách này.',
      ),
      today: t(
        'Many researchers see LTP as part of how the brain learns and remembers. Its role depends on the region and the circuit, and more than 50 years on, researchers still debate the details.',
        'Nhiều nhà nghiên cứu xem LTP là một phần trong cách não học và ghi nhớ. Vai trò của LTP tuỳ vùng não và tuỳ mạch, và sau hơn 50 năm người ta vẫn còn tranh luận về chi tiết.',
      ),
    },
    image: commons(
      'cajal-hippocampus',
      [429, 800],
      t('Cajal’s ink drawing of the hippocampus: curved rows of nerve cells with arrows showing the direction of signals.', 'Hình vẽ mực của Cajal về hồi hải mã: những hàng tế bào thần kinh uốn cong, mũi tên chỉ hướng tín hiệu.'),
      'CajalHippocampus.jpeg',
      { author: 'Santiago Ramón y Cajal', date: '1911', license: 'public-domain' },
    ),
    links: [
      link('original', 'Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit following stimulation of the perforant path', 'The Journal of Physiology (Bliss & Lømo, 1973)', 'https://doi.org/10.1113/jphysiol.1973.sp010273', t(
        'The original paper. The abstract reports that the effect appeared in 15 of 18 rabbits and lasted from 30\u00a0minutes to 10\u00a0hours.',
        'Bài báo gốc. Phần tóm tắt cho biết tác dụng xuất hiện ở 15 trên 18 con thỏ và kéo dài từ 30\u00a0phút tới 10\u00a0giờ.',
      )),
      link('review', 'Long-Term Potentiation: The Accidental Discovery', 'Hippocampus (Lømo, 2025)', pmc(11626224), t(
        'Lømo’s own memories: chance, a missed opportunity and an experiment that would not always work again.',
        'Hồi ức của chính Lømo: sự tình cờ, cơ hội bỏ lỡ và một thí nghiệm không phải lúc nào cũng lặp lại được.',
      )),
      link('review', 'Long-term potentiation: 50 years on: past, present and future', 'Philosophical Transactions of the Royal Society B (2024)', pmc(11343267), t(
        'Leading researchers look back on 50 years and list the questions that are still open.',
        'Các nhà nghiên cứu hàng đầu nhìn lại 50 năm và liệt kê những câu hỏi còn bỏ ngỏ.',
      )),
    ],
    regions: ['hippocampus'],
    lessons: ['ltp-ltd', 'hebbian-stdp'],
  },
  {
    id: 'fmri-bold',
    year: 1990,
    name: t('fMRI shows the working brain', 'fMRI cho thấy bộ não đang làm việc'),
    summary: t(
      'Seiji Ogawa and his colleagues showed in rodents that MRI can pick up how much oxygen the blood carries. Busy brain areas receive more fresh blood, so this became a way to follow brain activity without surgery. The first human studies came in 1992.',
      'Qua thí nghiệm trên động vật gặm nhấm, Seiji Ogawa và đồng nghiệp cho thấy MRI nhận ra được lượng oxy trong máu. Vì vùng não bận rộn được cấp nhiều máu mới hơn, đây trở thành cách theo dõi hoạt động não mà không cần mổ. Những nghiên cứu đầu tiên trên người ra đời năm 1992.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'Blood flow and brain activity really are linked, and the method is safe enough to use again and again with healthy volunteers.',
        'Lưu lượng máu và hoạt động não đúng là có liên hệ, và phương pháp này đủ an toàn để làm nhiều lần với người khoẻ mạnh.',
      ),
      missed: t(
        'The signal is indirect: it follows the blood, not the neurons themselves, and lags behind them. In 2016 a study found that some common statistical methods gave too many false alarms.',
        'Tín hiệu này là gián tiếp: nó phản ánh dòng máu chứ không phải bản thân neuron, và tới chậm hơn neuron. Năm 2016, một nghiên cứu cho thấy vài cách tính thống kê phổ biến báo nhầm quá nhiều.',
      ),
      today: t(
        'fMRI is a key tool when used with care. A bright spot does not mean that the rest of the brain is off, or that a thought “lives” there.',
        'Nếu dùng cẩn thận, fMRI là công cụ quan trọng. Một đốm sáng không có nghĩa là phần não còn lại đang tắt, hay ý nghĩ “nằm” ở đó.',
      ),
    },
    image: commons(
      'fmri-faces',
      [763, 500],
      t('Brain scans with coloured patches marking areas that respond differently to pictures of faces and houses.', 'Ảnh chụp não với các mảng màu đánh dấu vùng phản ứng khác nhau trước ảnh gương mặt và ảnh ngôi nhà.'),
      'Haxby2001.jpg',
      { author: 'U.S. National Institute of Mental Health', date: t('2012 (upload)', '2012 (tải lên)'), license: 'public-domain' },
    ),
    links: [
      link('original', 'Brain magnetic resonance imaging with contrast dependent on blood oxygenation', 'PNAS (Ogawa et al., 1990)', pmc(55275), t(
        'The original paper that named the signal “BOLD”. The abstract is short and readable.',
        'Bài báo gốc đã đặt tên “BOLD” cho tín hiệu này. Phần tóm tắt ngắn và dễ đọc.',
      )),
      link('review', 'What we can do and what we cannot do with fMRI', 'Nature (Logothetis, 2008)', 'https://doi.org/10.1038/nature06976', t(
        'A well-known warning about reading too much into brain scans. The abstract is free.',
        'Lời cảnh báo nổi tiếng về việc suy diễn quá nhiều từ ảnh chụp não. Phần tóm tắt đọc miễn phí.',
      )),
      link('review', 'Cluster failure: Why fMRI inferences for spatial extent have inflated false-positive rates', 'PNAS (Eklund et al., 2016)', pmc(4948312), t(
        'The study that checked the statistics using about 3 million simulated analyses. A correction was published later.',
        'Nghiên cứu kiểm tra cách tính thống kê bằng khoảng 3 triệu lượt phân tích mô phỏng. Về sau bài có bản đính chính.',
      )),
      link('article', 'Functional magnetic resonance imaging', 'Wikipedia', 'https://en.wikipedia.org/wiki/Functional_magnetic_resonance_imaging', t(
        'A long overview. The history section covers the early work with rodents and the first human studies of 1992.',
        'Bài tổng quan dài. Phần lịch sử kể về nghiên cứu ban đầu trên động vật gặm nhấm và những nghiên cứu đầu tiên trên người năm 1992.',
      )),
    ],
    regions: ['occipital-lobe', 'temporal-lobe'],
    lessons: ['network-firing'],
  },
  {
    id: 'optogenetics',
    year: 2005,
    name: t('Light switches neurons on', 'Dùng ánh sáng để bật neuron'),
    summary: t(
      'Some algae have a protein that lets charged particles in when light hits it. Edward Boyden, Feng Zhang, Ernst Bamberg, Georg Nagel and Karl Deisseroth put it into mammalian neurons and could trigger single impulses with flashes of light. Other teams, such as Stefan Herlitze’s, did similar work at the same time. The 2026 Nobel Prize went to Deisseroth, Nagel and Peter Hegemann.',
      'Một số loài tảo có loại protein cho hạt mang điện đi vào khi gặp ánh sáng. Edward Boyden, Feng Zhang, Ernst Bamberg, Georg Nagel và Karl Deisseroth đưa protein này vào neuron của động vật có vú, rồi dùng chớp sáng kích từng xung một. Cùng lúc đó, nhóm khác, như nhóm của Stefan Herlitze, cũng làm việc tương tự. Giải Nobel 2026 trao cho Deisseroth, Nagel và Peter Hegemann.',
    ),
    verdict: 'right',
    review: {
      right: t(
        'Researchers can now switch chosen cells on within thousandths of a second, and with other proteins switch them off. Then they see what changes.',
        'Nay các nhà nghiên cứu có thể bật những tế bào mình chọn chỉ trong vài phần nghìn giây, hoặc tắt chúng nhờ các protein khác, rồi xem điều gì thay đổi.',
      ),
      missed: t(
        'If switching cells on causes a behaviour, that does not prove the brain normally does it that way. The method also requires adding a gene to the cells.',
        'Bật tế bào lên mà gây ra một hành vi thì vẫn chưa chứng minh được bình thường não làm theo cách đó. Phương pháp này còn đòi hỏi phải đưa thêm gen vào tế bào.',
      ),
      today: t(
        'It is an everyday tool in animal research. In early trials, some blind people regained some sensitivity to light; safety and benefit are still being tested.',
        'Đây là công cụ quen thuộc trong nghiên cứu trên động vật. Trong những thử nghiệm đầu tiên, có người mù đã cảm nhận lại được phần nào ánh sáng; độ an toàn và lợi ích vẫn đang được kiểm tra.',
      ),
    },
    image: commons(
      'green-algae',
      [800, 798],
      t('Electron microscope picture of round green algae with thin tails. Algae of this species gave researchers the light-sensitive protein.', 'Ảnh kính hiển vi điện tử: những tế bào tảo lục hình tròn có roi mảnh. Loài tảo này là nơi các nhà nghiên cứu lấy protein nhạy sáng.'),
      'Chlamydomonas6-1.jpg',
      { author: 'Dartmouth Electron Microscope Facility, Dartmouth College', date: t('2007 (upload)', '2007 (tải lên)'), license: 'public-domain' },
      t('Caption bar cropped off, resized and saved as WebP.', 'Cắt bỏ dải chú thích, thu nhỏ và lưu thành WebP.'),
    ),
    links: [
      link('original', 'Millisecond-timescale, genetically targeted optical control of neural activity', 'Nature Neuroscience (Boyden et al., 2005)', 'https://doi.org/10.1038/nn1525', t(
        'The original paper. Its abstract sums up the idea in a few sentences.',
        'Bài báo gốc. Phần tóm tắt giải thích ý tưởng chỉ trong vài câu.',
      )),
      link('review', 'A Nobel glow: optogenetics from discovery to therapy', 'The Journal of Clinical Investigation (Li & Roth, 2026)', pmc(13869429), t(
        'From algae to the Nobel Prize to trials in patients, with fair credit to the many people involved.',
        'Câu chuyện từ loài tảo tới giải Nobel rồi tới thử nghiệm trên người bệnh, ghi nhận công bằng đóng góp của nhiều người.',
      )),
      link('video', 'Method of the Year 2010: Optogenetics', 'nature video', 'https://www.youtube.com/watch?v=I64X7vHSHOE', t(
        'A short film by the journal Nature on how light can control cells and what that can teach us.',
        'Phim ngắn của tạp chí Nature về cách dùng ánh sáng điều khiển tế bào và điều ta học được từ đó.',
      )),
    ],
    regions: [],
    lessons: ['action-potential', 'network-firing'],
  },
  {
    id: 'fly-connectome',
    year: 2024,
    name: t('Every neuron of a fly’s brain is mapped', 'Bản đồ mọi neuron trong não một con ruồi'),
    summary: t(
      'The FlyWire team published a wiring map of the whole brain of an adult fruit fly: 139,255 neurons and about 50 million connections. The first map of this kind, published in 1986, covered the 302 neurons of a tiny worm.',
      'Nhóm FlyWire công bố bản đồ kết nối của toàn bộ não một con ruồi giấm trưởng thành: 139.255 neuron và khoảng 50 triệu kết nối. Bản đồ đầu tiên thuộc loại này, công bố năm 1986, gồm 302 neuron của một loài giun tí hon.',
    ),
    verdict: 'debated',
    review: {
      right: t(
        'Anyone can use the map to trace, cell by cell, possible routes from the senses towards the commands for movement. It is free for all.',
        'Nhờ bản đồ này, ai cũng có thể lần theo từng tế bào để tìm những đường đi có thể có, từ giác quan tới các lệnh cử động. Bản đồ được dùng miễn phí.',
      ),
      missed: t(
        'It is one brain of one fly, frozen at one moment. The 50 million connections counted are chemical synapses only.',
        'Đây chỉ là não của một con ruồi, dừng lại ở một thời điểm. Con số 50 triệu kết nối chỉ tính synapse hoá học.',
      ),
      today: t(
        'Researchers still argue about how much a wiring map alone can explain. For the human brain, no complete map in this much detail exists yet.',
        'Giới nghiên cứu vẫn tranh luận xem chỉ riêng bản đồ kết nối thì giải thích được tới đâu. Não người thì chưa có bản đồ đầy đủ ở mức chi tiết này.',
      ),
    },
    image: {
      kind: 'picture',
      src: 'history/fly-brain.webp',
      width: 800,
      height: 406,
      alt: t('The FlyWire map of a fruit fly’s brain: tens of thousands of neurons in many colours fill a wide shape with a lobe on each side.', 'Bản đồ FlyWire của não ruồi giấm: hàng chục nghìn neuron nhiều màu lấp đầy một khối rộng, hai bên là hai thuỳ.'),
      credit: {
        title: 'Neuronal wiring diagram of an adult brain, Fig. 1a',
        author: 'Dorkenwald et al., Nature',
        date: t('2024', '2024'),
        license: 'cc-by-4.0',
        sourceUrl: pmc(11446842),
        changes: t('Panel a cropped, its letter removed, saved as WebP.', 'Cắt lấy phần a, bỏ chữ cái đánh dấu, lưu thành WebP.'),
      },
    },
    links: [
      link('original', 'Neuronal wiring diagram of an adult brain', 'Nature (Dorkenwald et al., 2024)', pmc(11446842), t(
        'The original paper on the fly brain, with striking pictures. The introduction also mentions the doubts about such maps.',
        'Bài báo gốc về não ruồi, có nhiều hình ấn tượng. Phần mở đầu cũng nhắc tới những hoài nghi về loại bản đồ này.',
      )),
      link('original', 'The structure of the nervous system of the nematode Caenorhabditis elegans', 'Philosophical Transactions of the Royal Society B (White et al., 1986)', 'https://doi.org/10.1098/rstb.1986.0056', t(
        'The worm map from 1986, put together from thin slices seen under an electron microscope.',
        'Bản đồ hệ thần kinh của giun năm 1986, ghép từ các lát mỏng chụp dưới kính hiển vi điện tử.',
      )),
    ],
    regions: [],
    lessons: ['network-firing', 'synapse'],
  },
];

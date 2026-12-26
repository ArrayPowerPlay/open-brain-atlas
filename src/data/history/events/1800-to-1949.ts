/**
 * History timeline, part 2: from 1800 to 1949. docs/link-check.md says how much of each source was read.
 */
import { commons, link, pmc, t } from '../helpers.ts';
import type { HistoryEvent } from '../schema.ts';

export const nineteenthToWar: readonly HistoryEvent[] = [
  {
    id: 'gall-phrenology',
    year: 1810,
    yearLabel: t('About 1810', 'Khoảng 1810'),
    name: t('Phrenology reads character from bumps', 'Não tướng học đoán tính cách qua chỗ lồi trên đầu'),
    summary: t(
      'Franz Joseph Gall taught that the brain is made of many “organs”, one for each trait, such as vanity or memory for words. A strong organ, he said, pushes the bone outwards, so you can read a person’s character with your fingers. The idea became hugely popular.',
      'Franz Joseph Gall dạy rằng não gồm nhiều “cơ quan”, mỗi cơ quan lo một nét riêng, như tính tự phụ hay trí nhớ từ ngữ. Theo ông, cơ quan nào mạnh sẽ đẩy xương lồi ra, nên chỉ cần sờ đầu là biết tính người. Ý tưởng này từng rất thịnh hành.',
    ),
    verdict: 'wrong',
    review: {
      right: t(
        'There was a seed of truth: different parts of the brain do contribute differently to what we can do.',
        'Có một điểm đúng: mỗi phần của não quả thật góp sức khác nhau vào những gì ta làm được.',
      ),
      missed: t(
        'Bumps on the head say nothing about character. Gall collected examples that suited him instead of testing his claims, and people used phrenology to prop up racist and sexist ideas.',
        'Chỗ lồi trên đầu không nói lên điều gì về tính cách. Gall chỉ gom những ví dụ hợp ý mình thay vì kiểm chứng, và não tướng học từng bị dùng để bênh vực tư tưởng phân biệt chủng tộc và giới tính.',
      ),
      today: t(
        'In 2018 researchers tested the old claims with brain scans of thousands of people and found nothing to support them. Our abilities depend on networks of regions, not on one organ per trait.',
        'Năm 2018, các nhà nghiên cứu dùng ảnh chụp não của hàng nghìn người để kiểm tra lại, và không thấy căn cứ nào. Khả năng của con người dựa vào mạng lưới nhiều vùng, chứ không phải mỗi nét tính cách có một cơ quan.',
      ),
    },
    image: commons(
      'phrenology-chart',
      [604, 591],
      t('Old phrenology chart: a head in profile divided into patches, each filled with a small scene standing for a trait.', 'Bảng não tướng học cũ: đầu người nhìn nghiêng chia thành nhiều ô, mỗi ô vẽ một cảnh nhỏ tượng trưng cho một nét tính cách.'),
      'Phrenologychart.png',
      { author: 'Fowlers & Wells (publisher)', date: t('19th century', 'thế kỷ 19'), license: 'public-domain' },
    ),
    links: [
      link('review', 'An empirical, 21st century evaluation of phrenology', 'Cortex (Parker Jones et al., 2018)', pmc(6143440), t(
        'A serious test of a silly idea: brain scans and lifestyle data from thousands of people, compared with the phrenologists’ map.',
        'Một ý tưởng ngớ ngẩn được kiểm tra nghiêm túc: ảnh chụp não và dữ liệu lối sống của hàng nghìn người được đem so với bản đồ của các nhà não tướng học.',
      )),
      link('review', 'The Pseudoscience of Phrenology: A Historical Examination', 'Cureus (Bauerle, 2026)', pmc(13526536), t(
        'How phrenology began, why it spread, who criticised it and what harm it did.',
        'Não tướng học bắt đầu thế nào, vì sao lan rộng, ai phản đối và đã gây hại ra sao.',
      )),
    ],
    regions: ['frontal-lobe', 'cerebellum'],
    lessons: [],
  },
  {
    id: 'phineas-gage',
    year: 1848,
    name: t('Phineas Gage survives an iron bar', 'Phineas Gage sống sót sau tai nạn thanh sắt'),
    summary: t(
      'On 13 September 1848, an explosion drove an iron bar through the front of railway worker Phineas Gage’s brain. He survived. His doctor, John Harlow, later wrote that friends found him “no longer Gage”.',
      'Ngày 13/9/1848, một vụ nổ làm thanh sắt xuyên qua phần trước não của công nhân đường sắt Phineas Gage. Ông vẫn sống. Sau này, bác sĩ John Harlow viết rằng bạn bè thấy ông “không còn là Gage nữa”.',
    ),
    verdict: 'debated',
    review: {
      right: t(
        'The case made people think that the front of the brain has something to do with personality and planning.',
        'Trường hợp này khiến người ta nghĩ rằng phần trước của não có liên quan tới tính cách và khả năng lên kế hoạch.',
      ),
      missed: t(
        'Later stories turned Gage into a drunken wreck, far beyond what Harlow saw. In fact he drove coaches in Chile for a time, which suggests that he recovered many of his abilities. He died in 1860.',
        'Những câu chuyện về sau biến Gage thành kẻ say xỉn hư hỏng, vượt xa điều Harlow ghi lại. Thực ra ông từng đánh xe ngựa ở Chile, cho thấy có lẽ ông đã hồi phục khá nhiều. Ông mất năm 1860.',
      ),
      today: t(
        'Computer reconstructions suggest that the bar damaged the left frontal lobe and many long connections. How much he changed, and for how long, cannot be settled from the few records we have.',
        'Theo hình dựng lại bằng máy tính, có lẽ thuỳ trán trái và nhiều kết nối dài đã bị tổn thương. Còn ông thay đổi tới đâu, trong bao lâu, thì số ghi chép ít ỏi còn lại không đủ để kết luận.',
      ),
    },
    image: commons(
      'phineas-gage',
      [471, 800],
      t('Old portrait photograph of Phineas Gage in a suit, one eye closed, holding the long iron bar.', 'Ảnh chân dung cũ của Phineas Gage mặc vest, một mắt nhắm, tay cầm thanh sắt dài.'),
      'Phineas Gage GageMillerPhoto2010-02-17 Unretouched Color Cropped.jpg',
      { author: 'Unknown photographer; from the Gage family', date: t('before 1861', 'trước 1861'), license: 'public-domain' },
    ),
    links: [
      link('article', 'Phineas Gage: Neuroscience’s Most Famous Patient', 'Smithsonian Magazine', 'https://www.smithsonianmag.com/history/phineas-gage-neurosciences-most-famous-patient-11390067/', t(
        'The accident, the life that followed, and how a photograph of Gage was recognised. The best place to start.',
        'Vụ tai nạn, cuộc đời sau đó và chuyện người ta nhận ra Gage trong một tấm ảnh. Nên đọc bài này trước.',
      )),
      link('review', 'Mapping Connectivity Damage in the Case of Phineas Gage', 'PLoS ONE (Van Horn et al., 2012)', pmc(3353935), t(
        'Models the path of the bar and estimates which connections in the brain it cut.',
        'Dựng lại đường đi của thanh sắt và ước tính những kết nối nào trong não đã bị cắt đứt.',
      )),
      link('review', 'Phineas Gage, in his own time: A medical case reconstructed from newly unearthed nineteenth-century archives', 'Journal of the History of the Neurosciences (Auffret, 2026)', 'https://doi.org/10.1080/0964704X.2025.2592020', t(
        'Goes through 831 old newspaper reports. Most appeared after his death, so treat the later stories with care. The abstract is free.',
        'Lục lại 831 bài báo cũ. Phần lớn ra đời sau khi ông mất, nên cần thận trọng với các câu chuyện về sau. Phần tóm tắt đọc miễn phí.',
      )),
    ],
    regions: ['prefrontal-cortex', 'frontal-lobe'],
    lessons: [],
  },
  {
    id: 'broca-language',
    year: 1861,
    name: t('Broca links speech to the left side', 'Broca gắn lời nói với bán cầu trái'),
    summary: t(
      'Paul Broca studied a patient, Louis Leborgne, known as “Tan”, who could no longer speak. After Leborgne’s death, Broca found damage low in the left frontal lobe. A second patient, Lelong, showed the same. In the 1870s Carl Wernicke described another area, further back, linked to understanding words.',
      'Paul Broca nghiên cứu bệnh nhân Louis Leborgne, biệt danh “Tan”, người đã mất khả năng nói. Sau khi ông này mất, Broca thấy tổn thương ở phần dưới thuỳ trán trái. Bệnh nhân thứ hai, Lelong, cũng vậy. Thập niên 1870, Carl Wernicke mô tả một vùng khác nằm lùi về sau, gắn với việc hiểu lời nói.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'Damage in certain places can harm certain abilities, and in most people language leans on the left half of the brain.',
        'Tổn thương ở một số chỗ nhất định có thể làm mất những khả năng nhất định, và ở đa số mọi người, ngôn ngữ dựa nhiều vào nửa não trái.',
      ),
      missed: t(
        'A single “speech centre” is too simple. In 2007, scans of the two preserved brains suggested that the damage reached beyond the area Broca described. He was not alone, either: Marc Dax had already noticed the role of the left side.',
        'Nói chỉ có một “trung tâm lời nói” là quá đơn giản. Năm 2007, ảnh chụp hai bộ não còn lưu giữ gợi ý rằng tổn thương lan rộng hơn vùng Broca đã tả. Broca cũng không phải người duy nhất: trước đó Marc Dax từng nhận ra vai trò của bên trái.',
      ),
      today: t(
        'Language depends on a network of regions and the pathways between them. Broca’s area is one busy part of it.',
        'Ngôn ngữ dựa vào cả một mạng lưới vùng não cùng các đường dẫn nối chúng với nhau. Vùng Broca là một phần bận rộn trong đó.',
      ),
    },
    image: commons(
      'paul-broca',
      [601, 800],
      t('Black-and-white studio portrait of Paul Broca, a man with side whiskers in a dark coat.', 'Ảnh chân dung đen trắng của Paul Broca, người đàn ông để râu quai nón, mặc áo khoác sẫm.'),
      'Paul Broca.jpg',
      { author: 'Pierre Petit', date: t('c. 1860', 'khoảng 1860'), license: 'public-domain' },
    ),
    links: [
      link('review', 'From Broca and Wernicke to the Neuromodulation Era', 'Behavioural Neurology (Nasios et al., 2019)', pmc(6679886), t(
        'Starts with the classic model of language in the brain and shows how networks replaced it.',
        'Bắt đầu từ mô hình kinh điển về ngôn ngữ trong não, rồi cho thấy vì sao nay người ta nhìn theo mạng lưới.',
      )),
      link('review', 'Paul Broca’s historic cases: high resolution MR imaging of the brains of Leborgne and Lelong', 'Brain (Dronkers et al., 2007)', 'https://doi.org/10.1093/brain/awm042', t(
        'Researchers scanned the two brains that Broca had kept, almost 150 years later.',
        'Gần 150 năm sau, các nhà nghiên cứu chụp lại hai bộ não mà Broca đã lưu giữ.',
      )),
      link('review', 'Cerebral localization of higher functions: The period between Thomas Willis and Paul Broca', 'Dementia & Neuropsychologia (Engelhardt, 2019)', pmc(6601299), t(
        'The people who came before Broca, including Marc Dax, and what each of them had noticed.',
        'Những người đi trước Broca, trong đó có Marc Dax, và mỗi người đã nhận ra điều gì.',
      )),
    ],
    regions: ['frontal-lobe', 'temporal-lobe'],
    lessons: [],
  },
  {
    id: 'cajal-neuron-doctrine',
    year: 1888,
    name: t('Cajal sees separate brain cells', 'Cajal thấy các tế bào não tách rời nhau'),
    summary: t(
      'Camillo Golgi found a stain that turns a few whole nerve cells black. Santiago Ramón y Cajal used it on the brains of birds and in 1888 reported that the branches end freely. To him the brain was made of separate cells; to Golgi it was one continuous net. They shared the Nobel Prize in 1906 and still disagreed.',
      'Camillo Golgi tìm ra cách nhuộm làm vài tế bào thần kinh hiện lên trọn vẹn, đen sẫm. Santiago Ramón y Cajal dùng cách này trên não chim, và năm 1888 cho biết các nhánh đều kết thúc tự do. Với ông, não gồm những tế bào tách rời; với Golgi, não là một tấm lưới liền. Hai người chung giải Nobel năm 1906 mà vẫn bất đồng.',
    ),
    verdict: 'right',
    review: {
      right: t(
        'Nerve cells are separate units. This is the neuron doctrine, and most of brain science is built on it.',
        'Mỗi tế bào thần kinh là một đơn vị riêng. Đó là học thuyết neuron, nền móng của phần lớn khoa học về não.',
      ),
      missed: t(
        'Cajal needed Golgi’s stain, so the two rivals built on each other. And with the microscopes of the time, nobody could see the gap between two cells.',
        'Cajal cần tới cách nhuộm của Golgi, nên hai đối thủ thật ra dựa vào nhau. Và với kính hiển vi thời đó, chưa ai thấy được khe hở giữa hai tế bào.',
      ),
      today: t(
        'Neurons are separate and mostly pass signals across tiny gaps called synapses. Some cells, above all the helper cells called astrocytes, are joined by tiny channels, so a hint of Golgi’s net survives.',
        'Neuron tách rời nhau và chủ yếu truyền tín hiệu qua những khe rất nhỏ gọi là synapse. Một số tế bào, nhất là tế bào hình sao, nối với nhau bằng những kênh li ti, nên “tấm lưới” của Golgi vẫn còn chút bóng dáng.',
      ),
    },
    image: commons(
      'cajal-purkinje',
      [611, 715],
      t('Ink drawing by Cajal of two nerve cells whose branches spread out like trees.', 'Hình vẽ mực của Cajal: hai tế bào thần kinh có nhánh xoè ra như tán cây.'),
      'PurkinjeCell.jpg',
      { author: 'Santiago Ramón y Cajal', date: '1899', license: 'public-domain' },
    ),
    links: [
      link('review', 'Cajal’s legacy in the digital era: from neuroscience foundations to deep learning', 'Frontiers in Neuroanatomy (García-Lorenzo et al., 2025)', pmc(12568619), t(
        'What Cajal saw in 1888, and how the idea of separate units travelled as far as artificial intelligence.',
        'Năm 1888 Cajal đã thấy gì, và ý tưởng về những đơn vị tách rời đã đi xa tới tận trí tuệ nhân tạo ra sao.',
      )),
      link('article', 'How Golgi Shared the 1906 Nobel Prize in Physiology or Medicine with Cajal', 'NobelPrize.org', 'https://www.nobelprize.org/prizes/medicine/1906/article/', t(
        'How the committee came to give one prize to two people with opposite views.',
        'Hội đồng đã bàn luận những gì trước khi trao chung một giải cho hai người có quan điểm trái ngược.',
      )),
      link('review', 'Camillo Golgi (1843–1926): scientist extraordinaire and pioneer figure of modern neurology', 'Anatomy & Cell Biology (Ghosh, 2020)', pmc(7769101), t(
        'Golgi’s side of the story: his stain, and his many other discoveries.',
        'Câu chuyện từ phía Golgi: cách nhuộm của ông và nhiều khám phá khác.',
      )),
      link('review', 'Clemente Estable and the extension of Cajal’s neuron doctrine', 'Frontiers in Neuroanatomy (Torres-Pérez et al., 2026)', pmc(13874221), t(
        'How a team in Uruguay used the new electron microscope in the 1950s to look at the place where two neurons meet.',
        'Trong thập niên 1950, một nhóm ở Uruguay dùng kính hiển vi điện tử, khi đó còn mới, để nhìn vào chỗ hai neuron gặp nhau.',
      )),
      link('review', 'The Concept of Neuroglia – the State of the Art Circa 1900', 'Glia (Kettenmann et al., 2025)', pmc(11920685), t(
        'What scientists around 1900 thought about the brain’s helper cells, and what we know now, including the channels that join astrocytes.',
        'Quanh năm 1900, giới khoa học nghĩ gì về tế bào thần kinh đệm của não, và nay ta biết gì, kể cả những kênh nối các tế bào hình sao.',
      )),
    ],
    regions: ['cerebellum'],
    lessons: ['neuron-anatomy', 'synapse'],
  },
  {
    id: 'brodmann-map',
    year: 1909,
    name: t('Brodmann draws a map of the cortex', 'Brodmann vẽ bản đồ vỏ não'),
    summary: t(
      'Korbinian Brodmann compared thin slices of the cortex under the microscope. Wherever the size and layering of the cells changed, he drew a border and gave the area a number. He worked in the institute of Oskar Vogt, who mapped the brain together with Cécile Vogt.',
      'Korbinian Brodmann so sánh các lát mỏng của vỏ não dưới kính hiển vi. Chỗ nào tế bào đổi kích thước và cách xếp lớp, ông vẽ một ranh giới và đánh số cho vùng đó. Ông làm việc ở viện của Oskar Vogt, người cùng Cécile Vogt lập bản đồ não.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'The cortex is not the same everywhere. Several of his borders match real differences in function. Area 17, for example, receives signals from the eyes, and area 4 helps control movement.',
        'Vỏ não không phải chỗ nào cũng giống nhau. Nhiều ranh giới của ông khớp với khác biệt về chức năng: chẳng hạn vùng 17 nhận tín hiệu từ mắt, còn vùng 4 góp phần điều khiển cử động.',
      ),
      missed: t(
        'A flat drawing cannot show how much brains differ from person to person. Brodmann himself rejected the idea that a complex mental ability could sit in one single area.',
        'Một hình vẽ phẳng không cho thấy được não mỗi người khác nhau tới đâu. Chính Brodmann cũng bác bỏ ý nghĩ rằng một khả năng phức tạp của trí óc nằm gọn trong một vùng duy nhất.',
      ),
      today: t(
        'His numbers are still used all over the world, often together with brain scans. Newer maps also show how much the borders vary from person to person.',
        'Các con số của ông vẫn được dùng khắp thế giới, thường đi cùng ảnh chụp não. Bản đồ mới còn cho thấy ở mỗi người, ranh giới các vùng lại khác nhau ra sao.',
      ),
    },
    image: commons(
      'brodmann-map',
      [521, 800],
      t('Brodmann’s printed map: two outlines of the brain covered in small symbols, with a number on each area.', 'Bản đồ in của Brodmann: hai hình não phủ ký hiệu nhỏ, mỗi vùng mang một con số.'),
      'Human Brodmann areas (K. Brodmann, 1909, p. 131, Fig. 85-86).jpg',
      { author: 'Korbinian Brodmann', date: '1909', license: 'public-domain' },
    ),
    links: [
      link('review', 'Brodmann: a pioneer of human brain mapping — his impact on concepts of cortical organization', 'Brain (Zilles, 2018)', pmc(6202576), t(
        'His life, his method and what is often forgotten about his ideas. With many original figures.',
        'Cuộc đời và phương pháp của ông, cùng những điều hay bị quên trong ý tưởng của ông. Có nhiều hình gốc.',
      )),
      link('review', 'Pioneers of modern brain research — Cécile and Oskar Vogt and the Nobel Prize', 'Frontiers in Neuroanatomy (Hansson et al., 2025)', pmc(12498338), t(
        'About the couple behind the institute. They were nominated for the Nobel Prize but never received it.',
        'Về cặp vợ chồng đứng sau viện nghiên cứu. Họ từng được đề cử giải Nobel nhưng không được trao.',
      )),
    ],
    regions: ['motor-cortex', 'occipital-lobe', 'somatosensory-cortex'],
    lessons: [],
  },
  {
    id: 'loewi-chemical-signal',
    year: 1921,
    name: t('Two frog hearts reveal a chemical signal', 'Hai trái tim ếch hé lộ tín hiệu hoá học'),
    summary: t(
      'Otto Loewi stimulated the nerve of one beating frog heart, then moved the liquid around it to a second heart. The second heart reacted as if its own nerve had been stimulated. Something in the liquid carried the message. Loewi and Henry Dale shared the Nobel Prize in 1936.',
      'Otto Loewi kích thích dây thần kinh của một quả tim ếch đang đập, rồi chuyển chất dịch quanh nó sang quả tim thứ hai. Quả tim này phản ứng như thể chính dây thần kinh của nó được kích thích. Vậy là có thứ gì đó trong dịch đã mang tin đi. Loewi và Henry Dale cùng nhận giải Nobel năm 1936.',
    ),
    verdict: 'right',
    review: {
      right: t(
        'Nerves can pass on a message by releasing a chemical. One of the substances turned out to be acetylcholine.',
        'Dây thần kinh có thể truyền tin bằng cách tiết ra hoá chất. Sau này người ta xác định một trong những chất đó là acetylcholine.',
      ),
      missed: t(
        'Hearts are not brains. For years, scientists split into two camps over what happens in the brain: “soups” (chemicals) and “sparks” (electricity). Loewi said the idea came to him in a dream, but we have only his word for it.',
        'Tim không phải là não. Suốt nhiều năm, khi bàn về chuyện trong não, giới khoa học chia thành phe “súp” (hoá chất) và phe “tia lửa” (điện). Loewi kể rằng ý tưởng đến trong giấc mơ, nhưng ta chỉ có lời kể của ông.',
      ),
      today: t(
        'Around 1952 John Eccles, a leader of the “sparks”, found evidence against his own side. We now know that most signals between neurons in the brain are chemical.',
        'Khoảng năm 1952, John Eccles, người dẫn đầu phe “tia lửa”, lại tìm ra bằng chứng chống lại chính phe mình. Nay ta biết phần lớn tín hiệu giữa các neuron trong não là tín hiệu hoá học.',
      ),
    },
    image: commons(
      'otto-loewi',
      [800, 608],
      t('Old photograph of Otto Loewi in a bow tie, sitting beside laboratory equipment with a drum that traces rows of peaks.', 'Ảnh cũ của Otto Loewi thắt nơ, ngồi cạnh thiết bị thí nghiệm có một trống quay vẽ những hàng đỉnh nhọn.'),
      'Otto Loewi in the Institute of Pharmacology in Graz, Austria, with equipment.jpg',
      { author: 'Institute of Pharmacology, Graz', date: t('1930s, as the source states', 'thập niên 1930, theo trang nguồn'), license: 'cc-by-sa-3.0-de' },
    ),
    links: [
      link('original', 'Otto Loewi – Nobel Lecture', 'NobelPrize.org', 'https://www.nobelprize.org/prizes/medicine/1936/loewi/lecture/', t(
        'Loewi explains the frog-heart experiment and what followed. Technical, but the opening is clear.',
        'Loewi tự giải thích thí nghiệm tim ếch và những bước tiếp theo. Bài khá chuyên sâu, nhưng phần đầu dễ hiểu.',
      )),
      link('article', 'Otto Loewi', 'Linda Hall Library', 'https://www.lindahall.org/about/news/scientist-of-the-day/otto-loewi/', t(
        'A one-page portrait. It tells the dream story with healthy doubt, and covers his escape from Austria in 1938.',
        'Chân dung gọn trong một trang, kể chuyện giấc mơ với chút hoài nghi cần thiết, và chuyện ông rời nước Áo năm 1938.',
      )),
      link('review', 'Minding the gap: discovering the phenomenon of chemical transmission in the nervous system', 'History and Philosophy of the Life Sciences (Bechtel, 2023)', pmc(10600054), t(
        'The long argument between “soups” and “sparks”, and how it was settled.',
        'Cuộc tranh luận kéo dài giữa phe “súp” và phe “tia lửa”, và cuối cùng ngã ngũ ra sao.',
      )),
    ],
    regions: [],
    lessons: ['synapse', 'excitation-inhibition'],
  },
  {
    id: 'berger-eeg',
    year: 1929,
    name: t('Berger records human brain waves', 'Berger ghi được sóng não người'),
    summary: t(
      'Hans Berger recorded faint, rhythmic electrical waves from a person’s head in 1924 and published them in 1929. He had started out looking for an explanation for telepathy. Before him, Richard Caton and Adolf Beck had already seen electrical activity in the brains of animals.',
      'Năm 1924, Hans Berger ghi được những sóng điện yếu, đều nhịp từ đầu người, và công bố năm 1929. Ban đầu ông muốn tìm lời giải thích cho thần giao cách cảm. Trước ông, Richard Caton và Adolf Beck đã thấy hoạt động điện trong não động vật.',
    ),
    verdict: 'right',
    review: {
      right: t(
        'The waves were real. He showed that a calm rhythm, the alpha waves, fades when the eyes open. Edgar Adrian and Brian Matthews confirmed it in 1934.',
        'Những sóng ấy là thật. Ông cho thấy có một nhịp êm, gọi là sóng alpha, yếu đi khi ta mở mắt. Edgar Adrian và Brian Matthews xác nhận điều này năm 1934.',
      ),
      missed: t(
        'Brain waves do not carry thoughts to other people. Berger is often described as a victim of the Nazis, but a 2014 study found that he gave money to the SS and sat on courts that reviewed appeals about forced sterilisation. His reasons are not clear.',
        'Sóng não không mang ý nghĩ sang người khác. Berger hay được kể như nạn nhân của Quốc xã, nhưng một nghiên cứu năm 2014 cho thấy ông từng góp tiền cho SS và ngồi trong toà xét đơn kháng cáo về cưỡng bức triệt sản. Vì sao ông làm vậy thì chưa rõ.',
      ),
      today: t(
        'This kind of recording, called EEG, is used every day, for example in epilepsy care and sleep research. It picks up the combined activity of very many cells, not single thoughts.',
        'Cách ghi này, gọi là điện não đồ (EEG), nay được dùng hằng ngày, chẳng hạn với bệnh động kinh và trong nghiên cứu giấc ngủ. EEG cho thấy hoạt động gộp lại của rất nhiều tế bào, không phải từng ý nghĩ.',
      ),
    },
    image: commons(
      'first-eeg',
      [800, 107],
      t('Two wavy lines from Berger’s first report: brain waves above, an even time signal below.', 'Hai đường lượn sóng trong báo cáo đầu tiên của Berger: sóng não ở trên, vạch thời gian đều đặn ở dưới.'),
      '1st-eeg.png',
      { author: 'Hans Berger', date: '1929', license: 'public-domain' },
    ),
    links: [
      link('review', 'An appraisal to Hans Berger by the time of his 150th birthday: the human EEG and tales of blood flow, heat and brain waves', 'Arquivos de Neuro-Psiquiatria (Caeira et al., 2023)', pmc(10756801), t(
        'How he worked alone for years, and why few people believed him at first. It repeats the older view of his time under the Nazis.',
        'Ông đã lặng lẽ làm việc nhiều năm ra sao, và vì sao lúc đầu ít người tin. Bài vẫn kể theo cách cũ về ông dưới thời Quốc xã.',
      )),
      link('review', 'New revelations about Hans Berger, father of the electroencephalogram (EEG), and his ties to the Third Reich', 'Journal of Child Neurology (Zeidman et al., 2014)', 'https://doi.org/10.1177/0883073813486558', t(
        'Research in the archives that corrects the picture of Berger as an opponent of the regime. The abstract is free.',
        'Nghiên cứu tư liệu lưu trữ, sửa lại hình ảnh Berger như một người chống chế độ. Phần tóm tắt đọc miễn phí.',
      )),
      link('review', 'Adolf Beck: A pioneer in electroencephalography in between Richard Caton and Hans Berger', 'Advances in Cognitive Psychology (Coenen & Zayachkivska, 2013)', pmc(3902832), t(
        'The scientists from Liverpool, Kraków and Kyiv who recorded animal brains before Berger.',
        'Những nhà khoa học ở Liverpool, Kraków và Kyiv đã ghi điện não của động vật trước Berger.',
      )),
      link('review', 'Inferring neural sources from electroencephalography: foundations and frontiers', 'Journal of Neural Engineering (Phillips et al., 2026)', pmc(12903115), t(
        'For the curious: where the EEG signal comes from and what it is used for today. The introduction is enough; the rest is mathematical.',
        'Dành cho người tò mò: tín hiệu EEG đến từ đâu và ngày nay dùng để làm gì. Đọc phần mở đầu là đủ, phần sau nhiều toán.',
      )),
    ],
    regions: ['occipital-lobe'],
    lessons: ['network-firing'],
  },
  {
    id: 'lobotomy',
    year: 1936,
    name: t('Lobotomy is hailed as a cure', 'Phẫu thuật thuỳ trán được ca ngợi là cách chữa bệnh'),
    summary: t(
      'Egas Moniz and the surgeon Almeida Lima cut connections in the front of the brain to treat severe mental illness, and published the first results in 1936. Walter Freeman and James Watts spread the operation in the United States. In 1949 Moniz received a Nobel Prize for it.',
      'Egas Moniz cùng bác sĩ phẫu thuật Almeida Lima cắt các kết nối ở phần trước não để chữa bệnh tâm thần nặng, và công bố kết quả đầu tiên năm 1936. Walter Freeman và James Watts phổ biến phẫu thuật này ở Mỹ. Năm 1949, Moniz nhận giải Nobel nhờ phẫu thuật này.',
    ),
    verdict: 'wrong',
    review: {
      right: t(
        'The suffering was real: hospitals were full, and there were no effective medicines. And the front of the brain does matter for mood and behaviour.',
        'Nỗi khổ của người bệnh là có thật: bệnh viện quá tải, chưa có thuốc hiệu quả. Và phần trước của não đúng là quan trọng với tâm trạng và hành vi.',
      ),
      missed: t(
        'The evidence was thin, and the harm lasted. Many people became dull and dependent on others, some had seizures, and some died. It was often doubtful whether patients had truly agreed.',
        'Bằng chứng thì mỏng, tổn hại thì lâu dài. Nhiều người trở nên thờ ơ, phải sống dựa vào người khác; có người bị co giật, có người tử vong. Người bệnh có thật sự đồng ý hay không cũng thường rất đáng ngờ.',
      ),
      today: t(
        'The operation faded after the first effective medicine arrived in 1952. It is now a warning: a treatment needs careful tests, long follow-up and real consent, even when it wins prizes.',
        'Phẫu thuật này lùi dần sau khi loại thuốc hiệu quả đầu tiên xuất hiện năm 1952. Nay nó là lời nhắc nhở: một cách chữa dù đoạt giải thưởng vẫn phải được thử nghiệm cẩn thận, theo dõi lâu dài và được người bệnh thật sự đồng ý.',
      ),
    },
    image: commons(
      'lobotomy-instruments',
      [623, 800],
      t('Two thin pointed steel instruments with thick handles on a plain background.', 'Hai dụng cụ thép mảnh, đầu nhọn, cán to, đặt trên nền trơn.'),
      'Watts-Freeman lobotomy instruments. Wellcome L0026980.jpg',
      { author: 'Wellcome Collection', date: t('20th century', 'thế kỷ 20'), license: 'cc-by-4.0' },
    ),
    links: [
      link('review', 'The Legacy of Egas Moniz: Triumphs and Controversies in Medical Innovation', 'Cureus (Mehta et al., 2024)', pmc(11578627), t(
        'Two sides of one career: a useful way to X-ray blood vessels, and an operation that hurt many people.',
        'Hai mặt của một sự nghiệp: cách chụp mạch máu hữu ích, và một phẫu thuật làm hại nhiều người.',
      )),
      link('article', 'Controversial Psychosurgery Resulted in a Nobel Prize', 'NobelPrize.org', 'https://www.nobelprize.org/prizes/medicine/1949/moniz/article/', t(
        'Explains how desperate the situation in the hospitals was. The author sees no reason for outrage; many readers will disagree.',
        'Giải thích các bệnh viện khi đó bế tắc ra sao. Tác giả cho rằng không có lý do gì để phẫn nộ; nhiều người đọc sẽ nghĩ khác.',
      )),
    ],
    regions: ['prefrontal-cortex'],
    lessons: [],
  },
  {
    id: 'penfield-homunculus',
    year: 1937,
    name: t('Penfield maps the body on the cortex', 'Penfield vẽ bản đồ cơ thể trên vỏ não'),
    summary: t(
      'From the 1930s on, Wilder Penfield and his colleagues touched the brain with weak currents during operations and noted which body part moved or felt something. They drew the result as a little person, the homunculus, stretched along the cortex. Around 1870, Fritsch and Hitzig had shown that currents on an animal’s cortex cause movement.',
      'Từ thập niên 1930, trong lúc phẫu thuật, Wilder Penfield và đồng nghiệp chạm dòng điện yếu vào não rồi ghi lại phần cơ thể nào cử động hoặc có cảm giác. Kết quả được vẽ thành một người tí hon, gọi là homunculus, trải dọc vỏ não. Từ khoảng năm 1870, Fritsch và Hitzig đã cho thấy dòng điện chạm vào vỏ não động vật gây ra cử động.',
    ),
    verdict: 'partly',
    review: {
      right: t(
        'The foot, hand and mouth really do have their own stretches of the motor cortex, in that order from top to bottom.',
        'Bàn chân, bàn tay và miệng đúng là có đoạn riêng trên vỏ não vận động, theo thứ tự đó từ trên xuống dưới.',
      ),
      missed: t(
        'The neat little person hides a lot. Only about half of the spots they tested caused movement, and the areas for different body parts overlapped.',
        'Hình người gọn gàng ấy che đi nhiều điều. Trong số điểm được thử, chỉ khoảng một nửa gây ra cử động, và vùng của các phần cơ thể còn chồng lên nhau.',
      ),
      today: t(
        'In 2023, detailed scans showed that the map is interrupted by areas that seem to link movement with planning the whole action. The homunculus is a helpful sketch, not a full plan.',
        'Năm 2023, ảnh chụp chi tiết cho thấy bản đồ này bị ngắt quãng bởi những vùng dường như giúp nối cử động với việc lên kế hoạch cho cả hành động. Homunculus là bản phác hữu ích, nhưng chưa phải bản đồ đầy đủ.',
      ),
    },
    image: commons(
      'motor-map',
      [452, 402],
      t('Older drawing of the motor cortex, printed in 1920: a strip of the brain with English labels from toes at the top to lips and tongue at the bottom.', 'Hình vẽ vỏ não vận động có từ trước Penfield, in năm 1920: một dải não ghi chữ tiếng Anh từ ngón chân (toes) ở trên xuống môi (lips) và lưỡi (tongue) ở dưới.'),
      'Human motor cortex topography.png',
      { author: 'Unknown artist, in a book by Stephen Walter Ranson; modified by Looie496', date: t('1920, modified 2008', '1920, chỉnh sửa năm 2008'), license: 'public-domain' },
      t('Cropped to the motor cortex and saved as WebP.', 'Cắt lấy phần vỏ não vận động và lưu thành WebP.'),
    ),
    links: [
      link('review', 'A somato-cognitive action network alternates with effector regions in motor cortex', 'Nature (Gordon et al., 2023)', pmc(10172144), t(
        'The study that redrew the homunculus. The abstract and the first figure give the main idea.',
        'Nghiên cứu đã vẽ lại homunculus. Chỉ cần đọc phần tóm tắt và xem hình đầu tiên là nắm được ý chính.',
      )),
      link('review', 'Brief history of electrical cortical stimulation: A journey in time from Volta to Penfield', 'Epilepsy Research (Isitan et al., 2020)', 'https://doi.org/10.1016/j.eplepsyres.2020.106363', t(
        'Who stimulated the brain before Penfield, including experiments that went badly wrong. The abstract is free.',
        'Ai đã kích thích não trước Penfield, kể cả những thử nghiệm gây hậu quả nặng nề. Phần tóm tắt đọc miễn phí.',
      )),
    ],
    regions: ['motor-cortex', 'somatosensory-cortex'],
    lessons: [],
  },
];

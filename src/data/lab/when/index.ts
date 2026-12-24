/**
 * The experiment "When you…": the visitor picks a situation and watches parts of the brain take their turns, compares two
 * situations, or follows one part through all of them.
 */
import { BRAIN_NOTES } from '../../lessons/brainNotes.ts';
import { WHOLE_BRAIN_ACTIVE } from '../../lessons/sources.ts';
import { defineExperiment } from '../schema.ts';
import { WHEN_SOURCES } from '../sources.ts';
import { compareWith, followPart, LENS_GROUPS } from './lens.ts';
import { partName } from './parts.ts';
import { SITUATIONS } from './situations.ts';

export * from './lens.ts';
export * from './parts.ts';
export * from './situations.ts';

/** Stands in the picture all the time. */
export const WHEN_CAPTION = {
  en: 'The whole brain is always active. Light: what the text is about. Lines: illustrations.',
  vi: 'Cả bộ não luôn hoạt động. Ánh sáng: phần đang nói tới. Đường nối: minh hoạ.',
};
/** The same for narrow pictures. */
export const WHEN_CAPTION_SHORT = {
  en: 'The whole brain is always active; light and lines are illustrations',
  vi: 'Cả bộ não luôn hoạt động; ánh sáng và đường nối là minh hoạ',
};

/** Returns the value of the setting `what` for a situation. */
const what = (id: (typeof SITUATIONS)[number]['id']) => SITUATIONS.findIndex((item) => item.id === id);

export const when = defineExperiment({
  id: 'when',
  title: { en: 'When you…', vi: 'Khi bạn…' },
  intro: {
    en: 'Choose what you are doing and watch parts of the brain take their turns. Then compare two situations.',
    vi: 'Chọn việc bạn đang làm và xem các vùng não lần lượt góp sức. Rồi thử so sánh hai tình huống.',
  },
  description: {
    en: 'A transparent brain. The parts that the text is about light up one after the other, and signals run between them.',
    vi: 'Một bộ não trong suốt. Những phần đang được nói tới lần lượt sáng lên, tín hiệu chạy giữa chúng.',
  },
  params: [
    { kind: 'choice', id: 'what', label: { en: 'When you…', vi: 'Khi bạn…' }, initial: 0, options: SITUATIONS.map(({ word }, value) => ({ value, label: word })) },
    { kind: 'menu', id: 'lens', label: { en: 'Show', vi: 'Xem' }, initial: 0, groups: LENS_GROUPS },
    { kind: 'range', id: 'pace', label: { en: 'Pace', vi: 'Nhịp' }, initial: 100, min: 25, max: 200, step: 25, unit: { en: '%', vi: '%' } },
  ],
  presets: [
    { id: 'read-play', label: { en: 'Reading and piano', vi: 'Đọc và chơi đàn' }, settings: { what: what('read'), lens: compareWith('play') } },
    { id: 'fear-remember', label: { en: 'Fear and memory', vi: 'Sợ và nhớ lại' }, settings: { what: what('fear'), lens: compareWith('remember') } },
    { id: 'hippocampus', label: { en: 'Follow the hippocampus', vi: 'Theo hồi hải mã' }, settings: { lens: followPart('hippocampus') } },
  ],
  challenges: [
    {
      id: 'night',
      text: { en: 'Does the brain rest at night? Choose “sleep” and watch all four steps.', vi: 'Ban đêm não có nghỉ không? Chọn “ngủ” và xem hết bốn bước.' },
      done: { en: 'It does not switch off. It only works in another rhythm, and in dream sleep almost as if awake.', vi: 'Não không tắt. Nó chỉ làm việc theo nhịp khác, và khi ngủ mơ thì gần như lúc thức.' },
    },
    {
      id: 'shared',
      text: { en: 'Under “Show”, compare two situations. Which parts do both have?', vi: 'Ở ô “Xem”, hãy so sánh hai tình huống. Những vùng nào có ở cả hai?' },
      done: { en: 'Very different situations share many parts. No part belongs to one task alone.', vi: 'Những tình huống rất khác nhau vẫn có nhiều vùng chung. Không vùng nào chỉ dành cho một việc.' },
    },
    {
      id: 'everywhere',
      text: { en: 'Under “Show”, follow a part that turns up in all five situations.', vi: 'Ở ô “Xem”, hãy theo một vùng có mặt trong cả năm tình huống.' },
      done: { en: 'Found! It is there every time, but look at the text: its task changes with the situation.', vi: 'Tìm ra rồi! Lần nào nó cũng có mặt, nhưng đọc kỹ mà xem: việc của nó đổi theo tình huống.' },
    },
  ],
  // Every step brings its own words, see situations.ts and lens.ts.
  outcomes: {},
  labels: {
    eye: { en: 'Eye', vi: 'Mắt' },
    frontal: partName('frontal'),
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    premotor: { en: 'Premotor cortex', vi: 'Vỏ tiền vận động' },
    motor: { en: 'Motor cortex', vi: 'Vỏ não vận động' },
    language: { en: 'Language area in the frontal lobe', vi: 'Vùng ngôn ngữ ở thuỳ trán' },
    parietal: partName('parietal'),
    sensory: { en: 'Touch', vi: 'Xúc giác' },
    temporal: partName('temporal'),
    hearing: { en: 'Hearing', vi: 'Thính giác' },
    words: { en: 'Area for written words', vi: 'Vùng nhận mặt chữ' },
    occipital: partName('occipital'),
    thalamus: partName('thalamus'),
    hypothalamus: partName('hypothalamus'),
    hippocampus: partName('hippocampus'),
    amygdala: partName('amygdala'),
    basalGanglia: partName('basalGanglia'),
    cerebellum: partName('cerebellum'),
    brainstem: partName('brainstem'),
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'Each situation shows only a few parts and one possible order. In a real brain much of this happens at the same time, and signals run back and forth.',
      vi: 'Mỗi tình huống chỉ cho thấy vài vùng và một thứ tự có thể xảy ra. Trong não thật, nhiều việc diễn ra cùng lúc và tín hiệu đi qua đi lại.',
    },
    {
      en: 'Signals and slow waves are shown much slower than they are. The slow waves of deep sleep peak about once a second.',
      vi: 'Tín hiệu và sóng chậm được làm chậm đi nhiều. Sóng chậm khi ngủ sâu thật ra lên đỉnh khoảng mỗi giây một lần.',
    },
    {
      en: 'A lit lobe does not mean that all of it is at work. The places of small areas, such as the one for written words, are approximate.',
      vi: 'Cả thuỳ sáng lên không có nghĩa là toàn bộ thuỳ đó làm việc. Vị trí các vùng nhỏ, như vùng nhận mặt chữ, chỉ là gần đúng.',
    },
    {
      en: 'Mostly the left half is lit, because it can be seen best from here. Much of this happens in both halves.',
      vi: 'Phần lớn chỉ nửa trái được làm sáng vì nhìn từ đây thấy rõ nhất. Nhiều việc trong số này diễn ra ở cả hai nửa.',
    },
    {
      en: 'Much of what is known about the two ways to the amygdala and the replay in sleep comes from animals.',
      vi: 'Nhiều hiểu biết về hai đường tới hạch hạnh nhân và về việc “chiếu lại” khi ngủ đến từ nghiên cứu trên động vật.',
    },
  ],
  lesson: 'brain-map',
  // A lesson appears here as soon as it exists.
  moreLessons: ['fear-response', 'sleep', 'memory-formation', 'vision', 'hearing-speech', 'hand-movement', 'cerebellum-learning'],
  sources: [WHOLE_BRAIN_ACTIVE, ...Object.values(WHEN_SOURCES)],
});

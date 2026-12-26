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
  vi: 'Cả bộ não luôn hoạt động. Ánh sáng: phần đang nói tới. Đường nối: hình minh hoạ.',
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
    en: 'Choose what you are doing and watch the parts of the brain take turns. Then compare two situations.',
    vi: 'Chọn việc bạn đang làm và xem các vùng não lần lượt góp sức. Sau đó thử so sánh hai tình huống.',
  },
  description: {
    en: 'A see-through brain. The parts the text is about light up one after the other, and signals run between them.',
    vi: 'Một bộ não trong suốt. Những phần đang được nói tới lần lượt sáng lên, tín hiệu chạy qua lại giữa chúng.',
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
      done: { en: 'It does not switch off. It only works in another rhythm, and in dream sleep it is almost as if you were awake.', vi: 'Não không tắt, chỉ làm việc theo nhịp khác. Khi ngủ mơ thì gần giống lúc thức.' },
    },
    {
      id: 'shared',
      text: { en: 'Under “Show”, compare two situations. Which parts appear in both?', vi: 'Ở ô “Xem”, hãy so sánh hai tình huống. Những vùng nào có ở cả hai?' },
      done: { en: 'Very different situations share many parts. No part is reserved for one task alone.', vi: 'Những tình huống rất khác nhau vẫn có nhiều vùng chung. Không vùng nào chỉ dành cho một việc.' },
    },
    {
      id: 'everywhere',
      text: { en: 'Under “Show”, follow a part that turns up in all five situations.', vi: 'Ở ô “Xem”, hãy theo một vùng có mặt trong cả năm tình huống.' },
      done: { en: 'Found it! It is there every time, but read closely: its job changes with the situation.', vi: 'Tìm ra rồi! Lần nào vùng này cũng có mặt, nhưng đọc kỹ mà xem: mỗi tình huống lại làm một việc khác.' },
    },
  ],
  // Every step brings its own words, see situations.ts and lens.ts.
  outcomes: {},
  labels: {
    eye: { en: 'Eye', vi: 'Mắt' },
    frontal: partName('frontal'),
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    premotor: { en: 'Premotor cortex', vi: 'Vỏ não tiền vận động' },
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
      en: 'Each situation shows only a few parts and one possible order. In a real brain, much of this happens at the same time, and signals run back and forth.',
      vi: 'Mỗi tình huống chỉ cho thấy vài vùng và một thứ tự có thể xảy ra. Trong não thật, nhiều việc diễn ra cùng lúc và tín hiệu đi qua đi lại.',
    },
    {
      en: 'Signals and slow waves are shown much slower than they really are. In deep sleep, the slow waves peak about once a second.',
      vi: 'Tín hiệu và sóng chậm ở đây được làm chậm đi nhiều. Khi ngủ sâu, sóng chậm thật ra lên đỉnh khoảng mỗi giây một lần.',
    },
    {
      en: 'When a lobe lights up, that does not mean all of it is at work. The places of small areas, such as the one for written words, are approximate.',
      vi: 'Một thuỳ sáng lên không có nghĩa là cả thuỳ đều đang làm việc. Vị trí các vùng nhỏ, như vùng nhận mặt chữ, chỉ là gần đúng.',
    },
    {
      en: 'Mostly the left half is lit, because you can see it best from here. Much of this happens in both halves.',
      vi: 'Thường chỉ nửa trái được chiếu sáng, vì nhìn từ góc này thấy rõ nhất. Nhiều việc trong số này diễn ra ở cả hai nửa.',
    },
    {
      en: 'Much of what we know about the two routes to the amygdala and the replay during sleep comes from animals.',
      vi: 'Nhiều hiểu biết về hai đường tới hạch hạnh nhân và về việc “phát lại” khi ngủ đến từ nghiên cứu trên động vật.',
    },
  ],
  lesson: 'brain-map',
  // A lesson appears here as soon as it exists.
  moreLessons: ['fear-response', 'sleep', 'memory-formation', 'vision', 'hearing-speech', 'hand-movement', 'cerebellum-learning'],
  sources: [WHOLE_BRAIN_ACTIVE, ...Object.values(WHEN_SOURCES)],
});

/**
 * Tests for the list of difficult words and for how they are found in the texts of the lessons.
 */
import { describe, expect, it } from 'vitest';
import { facts } from '../../../src/data/facts/index.ts';
import { createMarker, TERMS } from '../../../src/data/glossary/index.ts';
import { historyEvents } from '../../../src/data/history/index.ts';
import { experiments } from '../../../src/data/lab/index.ts';
import { ARTICLE_LESSONS, loadArticle, sectionTexts } from '../../../src/data/lessons/articles/index.ts';
import { lessonScenes } from '../../../src/data/lessons/index.ts';
import { isRegionId, regionContent } from '../../../src/data/regions/index.ts';
import { resolveSource } from '../../../src/data/sources.ts';
import { searchRegions } from '../../../src/features/brain/search/searchRegions.ts';
import { LANGUAGES, type Language } from '../../../src/i18n/index.ts';
import { checkId, checkText, checkUrl, findDuplicates } from './checks.ts';

/** Returns the ids marked in some texts, in order. */
const marked = (language: Language, texts: string[], lesson = 'any-lesson') => {
  const mark = createMarker(language, lesson);
  return texts.flatMap((text) => mark(text)).flatMap(({ term }) => (term ? [term.id] : []));
};

describe('list of difficult words', () => {
  it('has the words the owner of the site asked for', () => {
    const names = TERMS.map(({ name }) => name.vi);
    expect(names).toEqual(expect.arrayContaining(['Thuỳ đảo', 'Vỏ não hồi đai', 'Cầu não', 'Hành não', 'Não giữa', 'Vỏ não thị giác sơ cấp']));
  });

  it('has the words chosen on 26 December, each with two sources', () => {
    const ids = ['ventricles', 'corpus-callosum', 'white-matter', 'grey-matter', 'glia', 'astrocyte', 'ion', 'ltp', 'ltd', 'stdp', 'glutamate', 'gaba', 'eeg', 'fmri', 'stroke'];
    const added = TERMS.filter(({ id }) => ids.includes(id));
    expect(added.map(({ id }) => id).sort()).toEqual([...ids].sort());
    expect(added.filter(({ sources }) => new Set(sources.map((source) => resolveSource(source).url)).size < 2).map(({ id }) => id)).toEqual([]);
  });

  it('has names without brackets, because the Vietnamese name is followed by the English one in brackets', () => {
    expect(TERMS.flatMap(({ name }) => [name.en, name.vi]).filter((name) => name.includes('('))).toEqual([]);
  });

  it('has the words that the articles use again and again without explaining them', () => {
    expect(TERMS.map(({ id }) => id)).toEqual(expect.arrayContaining([
      'frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'spinal-cord', 'axon', 'dendrite', 'myelin', 'action-potential', 'receptor',
      'dopamine', 'calcium', 'hormone', 'electrode', 'epilepsy', 'dementia',
    ]));
  });

  it('is complete: a short meaning in both languages, with sources and a region that exists', () => {
    expect(findDuplicates(TERMS.map(({ id }) => id))).toEqual([]);
    expect(TERMS.flatMap(({ id, meaning, name, sources, region }) => [
      ...checkId(id),
      ...checkText(`${id}.meaning`, meaning, { minLength: 40, maxLength: 210, minSentences: 1, maxSentences: 2 }),
      ...(name.en && name.vi ? [] : [`${id} has no name`]),
      ...(region === undefined || isRegionId(region) ? [] : [`${id} links to an unknown region`]),
      ...sources.flatMap((source) => checkUrl(id, resolveSource(source).url)),
    ])).toEqual([]);
  });

  it.each(['en', 'vi'] as const)('writes no form twice (%s)', (language) => {
    expect(findDuplicates(TERMS.flatMap(({ forms }) => forms[language].map((form) => form.toLowerCase())))).toEqual([]);
  });

  it('lists other names that differ from the main one, and that find the region in the search', () => {
    const other = TERMS.flatMap(({ id, name, forms, region, alsoCalled }) =>
      LANGUAGES.flatMap((language) => (alsoCalled?.[language] ?? []).map((text) => ({ id, language, text, region, name: name[language], inTexts: forms[language].includes(text) }))));
    expect(other.length).toBeGreaterThan(0);
    expect(findDuplicates(other.map(({ language, text }) => `${language}: ${text}`))).toEqual([]);
    expect(other.filter(({ text }) => text !== text.trim().normalize('NFC') || text === '')).toEqual([]);
    expect(other.filter(({ text, name }) => name.toLowerCase() === text.toLowerCase())).toEqual([]);
    // One name for each word in the texts. The exception is the name in textbooks, which the title of a lesson gives as well.
    expect(new Set(other.filter(({ inTexts }) => inTexts).map(({ id }) => id))).toEqual(new Set(['action-potential']));
    expect(other.filter(({ text, region }) => region && searchRegions(text)[0] !== region)).toEqual([]);
    expect(TERMS.filter(({ alsoCalled }) => alsoCalled && !alsoCalled.en?.length && !alsoCalled.vi?.length)).toEqual([]);
  });

  it('gives the common other names of the words that Vietnamese books call differently', () => {
    const names = Object.fromEntries(TERMS.map(({ id, alsoCalled }) => [id, alsoCalled?.vi ?? []]));
    expect(names).toMatchObject({
      'basal-ganglia': ['nhân nền'], hypothalamus: ['vùng hạ đồi'], midbrain: ['trung não'], medulla: ['hành tuỷ'], 'spinal-cord': ['tuỷ gai'],
      dendrite: ['đuôi gai'], synapse: ['synap', 'khớp thần kinh'], neuron: ['nơ-ron'], 'action-potential': ['điện thế hoạt động', 'xung thần kinh'],
    });
  });

  it('gives the other names in their own place only, not in the meaning as well', () => {
    const twice = TERMS.flatMap(({ id, meaning, alsoCalled }) => LANGUAGES.flatMap((language) =>
      (alsoCalled?.[language] ?? []).filter((text) => meaning[language].toLowerCase().includes(text.toLowerCase())).map((text) => `${id}: ${text}`)));
    expect(twice).toEqual([]);
    expect(TERMS.filter(({ meaning }) => /also called|còn gọi/i.test(meaning.en + meaning.vi)).map(({ id }) => id)).toEqual([]);
  });

  it('only names lessons and other places that exist', () => {
    const places = [
      ...lessonScenes.map(({ id }) => id as string),
      ...[['lab', experiments], ['history', historyEvents], ['facts', facts], ['region', regionContent]].flatMap(([tab, all]) =>
        (all as readonly { id: string }[]).map(({ id }) => `${tab as string}/${id}`)),
    ];
    expect(TERMS.flatMap(({ explainedIn }) => explainedIn ?? []).filter((id) => !places.includes(id))).toEqual([]);
  });
});

describe('finding difficult words', () => {
  it('returns the whole text in pieces and keeps the letters as they are written', () => {
    const pieces = createMarker('vi', 'x')('Hành não và cầu não.');
    expect(pieces.map(({ text }) => text)).toEqual(['Hành não', ' và ', 'cầu não', '.']);
    expect(pieces.map(({ term }) => term?.id)).toEqual(['medulla', undefined, 'pons', undefined]);
  });

  it('marks a word once, however many texts follow', () => {
    expect(marked('en', ['The pons. The pons.', 'Pons and medulla.'])).toEqual(['pons', 'medulla']);
  });

  it('skips words that the lesson explains itself', () => {
    expect(marked('en', ['A synapse.'], 'synapse')).toEqual([]);
    expect(marked('en', ['A synapse.'], 'sleep')).toEqual(['synapse']);
  });

  it('prefers the longer name', () => {
    expect(marked('vi', ['Vỏ não hồi đai và vỏ não vận động'])).toEqual(['cingulate-cortex', 'motor-cortex']);
    expect(marked('vi', ['Vỏ não thính giác'])).toEqual(['auditory-cortex']);
    expect(marked('vi', ['vùng dưới đồi thị'])).toEqual(['hypothalamus']);
  });

  it('takes a firing neuron for the electrical impulse, in every form of the word', () => {
    for (const text of ['It fires.', 'They fired.', 'Firing together', 'An action potential', 'Two impulses']) expect(marked('en', [text])).toEqual(['action-potential']);
    for (const text of ['Tế bào phát xung.', 'Một xung điện', 'Điện thế hoạt động']) expect(marked('vi', [text])).toEqual(['action-potential']);
  });

  it.each([
    ['vi', 'Sau một loạt xung điện dồn dập từ máy'],
    ['vi', 'Mảng xung quanh'],
    ['en', 'A burst of electrical pulses from a machine'],
    ['vi', 'Hai bán cầu não'],
    ['vi', 'Nửa não giữa hai khe'],
    ['vi', 'Yêu cầu não làm việc'],
    ['vi', 'Vỏ não thị giác'],
    ['vi', 'Sóng nãox'],
    ['en', 'The visual cortex responds'],
    ['en', 'Neocortex, corpontal'],
    ['en', 'A motor neuron, between two interneurons'],
    ['vi', 'Neuron vận động'],
    ['vi', 'Có một chất trắng, óng ánh'],
    ['vi', 'Chất xám quanh cống não'],
    ['en', 'You stroke a cat'],
  ] as const)('does not take part of another expression for a term (%s: %s)', (language, text) => {
    expect(marked(language, [text])).toEqual([]);
  });
});

/** Which words are marked in the steps of each lesson. Read the sentence before you add a line: is it really that word? */
const IN_STEPS: Readonly<Record<string, readonly string[]>> = {
  'neuron-anatomy': ['glia'],
  'action-potential': ['neuron'],
  myelin: ['action-potential', 'neuron'],
  glia: ['axon', 'neuron'],
  synapse: ['astrocyte', 'neuron'],
  'excitation-inhibition': ['action-potential', 'axon', 'neuron'],
  'ltp-ltd': ['calcium', 'neuron', 'receptor'],
  'hebbian-stdp': ['action-potential', 'neuron'],
  'neuron-types': ['axon', 'cerebellum', 'cortex', 'dendrite', 'spinal-cord'],
  neurotransmitters: ['axon', 'brainstem', 'cortex', 'midbrain', 'pons', 'neuron', 'spinal-cord'],
  'network-firing': ['action-potential', 'cortex', 'neuron'],
  'dopamine-prediction-error': ['action-potential', 'dopamine', 'midbrain', 'neuron'],
  'reflex-arc': ['brainstem', 'cortex'],
  'brain-map': ['axon', 'myelin', 'spinal-cord'],
  'touch-pain': ['brainstem', 'cingulate-cortex', 'insula', 'medulla', 'midbrain', 'myelin', 'somatosensory-cortex', 'spinal-cord'],
  vision: ['parietal-lobe', 'primary-visual-cortex', 'temporal-lobe'],
  'hearing-speech': ['brainstem', 'frontal-lobe', 'midbrain', 'motor-cortex', 'temporal-lobe', 'thalamus'],
  'hand-movement': ['brainstem', 'cerebellum', 'medulla', 'midbrain', 'motor-cortex', 'pons', 'prefrontal-cortex', 'somatosensory-cortex', 'thalamus'],
  'cerebellum-learning': ['basal-ganglia', 'cerebellum', 'medulla', 'motor-cortex', 'pons', 'thalamus', 'neuron'],
  'memory-formation': ['basal-ganglia', 'cerebellum', 'cortex', 'hippocampus', 'prefrontal-cortex', 'neuron', 'temporal-lobe'],
  'fear-response': ['amygdala', 'brainstem', 'cortex', 'hippocampus', 'hypothalamus', 'prefrontal-cortex'],
  'attention-decision': ['motor-cortex', 'parietal-lobe', 'prefrontal-cortex'],
  sleep: ['action-potential', 'brain-waves', 'brainstem', 'cortex', 'hippocampus', 'hypothalamus', 'rem-sleep', 'neuron'],
  'brain-lifespan': ['axon', 'frontal-lobe', 'myelin', 'prefrontal-cortex', 'neuron'],
  'brain-disorders': ['basal-ganglia', 'dopamine', 'synapse', 'neuron'],
};

/**
 * Words that only one language uses: Vietnamese writes "dải vỏ não này" for the strip for touch, "neuron" where English has
 * "interneurons", and "thuỳ trán và thuỳ đỉnh" for "frontal and parietal lobes". English says "the axon's end" for the terminal.
 */
const ONLY_IN: Readonly<Record<Language, Readonly<Record<string, readonly string[]>>>> = {
  en: { synapse: ['axon'] },
  vi: { 'touch-pain': ['cortex'], 'reflex-arc': ['neuron'], 'attention-decision': ['frontal-lobe'] },
};

/** More words than this on one page, steps and article together, would make it look like a dictionary. */
const MOST_WORDS = 9;

describe('difficult words in the lessons', () => {
  /** Returns the ids marked in the steps of a lesson, sorted. */
  const inSteps = (scene: (typeof lessonScenes)[number], language: Language) =>
    marked(language, scene.phases.map(({ text }) => text[language]), scene.id).sort();

  it.each(['en', 'vi'] as const)('are exactly the expected ones in the steps (%s)', (language) => {
    const found = lessonScenes.map((scene) => [scene.id, inSteps(scene, language)] as const).filter(([, ids]) => ids.length > 0);
    const expected = Object.entries(IN_STEPS).map(([id, ids]) => [id, [...ids, ...(ONLY_IN[language][id] ?? [])].sort()]);
    expect(Object.fromEntries(found)).toEqual(Object.fromEntries(expected));
  });

  it('can be opened in the lessons where the owner of the site met them', () => {
    const scenes = Object.fromEntries(lessonScenes.map((scene) => [scene.id, inSteps(scene, 'vi')]));
    expect(scenes['touch-pain']).toEqual(expect.arrayContaining(['insula', 'cingulate-cortex', 'medulla', 'midbrain']));
    expect(scenes['hand-movement']).toEqual(expect.arrayContaining(['midbrain', 'pons', 'medulla']));
    expect(scenes['vision']).toContain('primary-visual-cortex');
  });

  it.each(ARTICLE_LESSONS)('are the same in both languages of the article of %s', async (id) => {
    const texts = (await loadArticle(id))!.sections.flatMap(sectionTexts);
    expect(marked('vi', texts.map(({ vi }) => vi), id).sort()).toEqual(marked('en', texts.map(({ en }) => en), id).sort());
  });

  it.each(lessonScenes.map((scene) => [scene.id, scene] as const))('stay few on the page of %s', async (id, scene) => {
    const article = (await loadArticle(id))?.sections.flatMap(sectionTexts) ?? [];
    for (const language of ['en', 'vi'] as const) {
      const words = new Set([...inSteps(scene, language), ...marked(language, article.map((text) => text[language]), id)]);
      expect(words.size, `${language}: ${[...words].join(', ')}`).toBeLessThanOrEqual(MOST_WORDS);
    }
  });
});

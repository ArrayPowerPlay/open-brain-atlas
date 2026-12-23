/**
 * Rules for the chapters of the lessons: complete in both languages, and every scene in exactly one chapter.
 */
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chapters, lessonScenes, locateScene, openChapters } from '../../../src/data/lessons/index.ts';
import { checkId, checkText, findDuplicates } from './checks.ts';

/** The agreed order of all scenes, from docs/lessons-plan.md. Scenes that do not exist yet are simply absent from the data. */
const PLAN: Record<string, readonly string[]> = {
  'brain-cells': ['neuron-anatomy', 'neuron-types', 'action-potential', 'myelin', 'glia'],
  'connections-learning': [
    'synapse', 'excitation-inhibition', 'neurotransmitters', 'network-firing', 'ltp-ltd', 'hebbian-stdp', 'dopamine-prediction-error',
  ],
  'sensing-moving': ['reflex-arc', 'brain-map', 'touch-pain', 'vision', 'hearing-speech', 'hand-movement', 'cerebellum-learning'],
  'everyday-brain': ['memory-formation', 'fear-response', 'attention-decision', 'sleep', 'brain-lifespan', 'brain-disorders'],
};

const idsOf = (scenes: readonly { id: string }[]) => scenes.map(({ id }) => id);

describe('chapters', () => {
  it('are the four of the plan, in order', () => {
    expect(idsOf(chapters)).toEqual(Object.keys(PLAN));
  });

  it.each(chapters.map((chapter) => [chapter.id, chapter] as const))('%s has a name and a one-sentence description', (id, chapter) => {
    expect([
      ...checkId(id),
      ...checkText('title', chapter.title, { maxLength: 30 }),
      ...checkText('description', chapter.description, { minLength: 40, maxLength: 120, minSentences: 1, maxSentences: 1 }),
    ]).toEqual([]);
  });

  it.each(chapters.map((chapter) => [chapter.id, chapter] as const))('%s keeps its scenes in the order of the plan', (id, chapter) => {
    const ids = idsOf(chapter.scenes);
    expect(ids).toEqual(PLAN[id]!.filter((scene) => ids.includes(scene)));
  });

  it('hold every scene that was written exactly once', () => {
    const files = readdirSync('src/data/lessons/scenes').map((file) => file.replace(/\.ts$/, ''));
    const ids = chapters.flatMap(({ scenes }) => idsOf(scenes));
    expect(findDuplicates(ids)).toEqual([]);
    expect([...ids].sort()).toEqual(files.sort());
    expect(idsOf(lessonScenes)).toEqual(ids);
  });

  it('mark the two hardest scenes as going deeper', () => {
    expect(chapters.flatMap(({ deeper = [] }) => deeper)).toEqual(['ltp-ltd', 'hebbian-stdp']);
  });

  it('are only shown once they have a scene', () => {
    expect(openChapters).toEqual(chapters.filter(({ scenes }) => scenes.length > 0));
  });
});

describe('locateScene', () => {
  it('finds the chapter, the place in it, and the neighbours', () => {
    expect(locateScene('action-potential')).toMatchObject({
      scene: { id: 'action-potential' }, chapter: { id: 'brain-cells' }, chapterNumber: 1, position: 2,
      previous: { id: 'neuron-anatomy' }, next: { id: 'myelin' },
    });
  });

  it('continues in the next chapter after the last scene of one', () => {
    expect(locateScene('myelin')?.next?.id).toBe('synapse');
    expect(locateScene('synapse')).toMatchObject({ chapterNumber: 2, position: 1, previous: { id: 'myelin' } });
  });

  it('has nothing before the first and after the last scene, and does not know other ids', () => {
    expect(locateScene(lessonScenes[0].id)?.previous).toBeUndefined();
    expect(locateScene(lessonScenes.at(-1)!.id)?.next).toBeUndefined();
    expect(locateScene('no-such-scene')).toBeUndefined();
  });
});

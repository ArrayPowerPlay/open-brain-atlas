/**
 * Tests that every region-to-lesson link points to a real region and to an existing lesson that names the region.
 */
import { describe, expect, it } from 'vitest';
import { isRegionId, REGIONS } from '../regions/index.ts';
import { REGION_NAMES } from '../regions/names.ts';
import { lessonScenes } from './chapters.ts';
import { loadArticle, sectionTexts } from './articles/index.ts';
import { REGION_LESSON_LINKS } from './regionLinks.ts';
import { LESSON_TITLES } from './titles.ts';

describe('REGION_LESSON_LINKS', () => {
  const validSceneIds = new Set<string>(lessonScenes.map((scene) => scene.id));

  it('contains only valid region ids and existing lesson scene ids without duplicates', () => {
    for (const [regionId, sceneIds] of Object.entries(REGION_LESSON_LINKS)) {
      expect(isRegionId(regionId), `Unknown region id: ${regionId}`).toBe(true);
      expect(sceneIds).toBeDefined();
      const list = sceneIds ?? [];
      const unique = new Set(list);
      expect(unique.size, `Duplicate scene ids for ${regionId}`).toBe(list.length);
      for (const sceneId of list) {
        expect(validSceneIds.has(sceneId), `Unknown scene id ${sceneId} for ${regionId}`).toBe(true);
      }
    }
  });

  it('links only to lessons whose steps, notes, picture or article name the region in both languages', async () => {
    const wrong: string[] = [];
    for (const [regionId, sceneIds] of Object.entries(REGION_LESSON_LINKS)) {
      if (!isRegionId(regionId)) continue;
      const { name, aliases } = REGION_NAMES[regionId];
      for (const id of sceneIds) {
        const { phases, simplified, labels } = lessonScenes.find((scene) => scene.id === id)!;
        const article = (await loadArticle(id))?.sections.flatMap(sectionTexts) ?? [];
        for (const language of ['en', 'vi'] as const) {
          const texts = [...phases.map(({ text: step }) => step), ...simplified, ...Object.values(labels), ...article];
          const text = texts.map((words) => words[language]).join(' ').toLowerCase();
          const words = [name[language], ...aliases[language]].map((word) => word.toLowerCase());
          if (!words.some((word) => text.includes(word))) wrong.push(`${id} does not say "${name[language]}"`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  it('leaves out only the region that no lesson talks about', () => {
    expect(REGIONS.map(({ id }) => id).filter((id) => !REGION_LESSON_LINKS[id])).toEqual(['ventricles']);
  });

  it('starts with the lesson that says most about the region', () => {
    const first = Object.fromEntries(Object.entries(REGION_LESSON_LINKS).map(([id, scenes]) => [id, scenes?.[0]]));
    expect(first).toMatchObject({
      hippocampus: 'memory-formation',
      'frontal-lobe': 'hearing-speech',
      'parietal-lobe': 'attention-decision',
      'corpus-callosum': 'brain-map',
      cerebellum: 'cerebellum-learning',
      pons: 'neurotransmitters',
    });
  });
});

describe('LESSON_TITLES', () => {
  it('repeats the title of every lesson word for word', () => {
    expect(LESSON_TITLES).toEqual(Object.fromEntries(lessonScenes.map(({ id, title }) => [id, title])));
  });
});

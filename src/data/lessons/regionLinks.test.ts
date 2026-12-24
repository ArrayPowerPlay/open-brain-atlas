/**
 * Tests that every region-to-lesson link points to a real region and an existing lesson scene.
 */
import { describe, expect, it } from 'vitest';
import { isRegionId } from '../regions/index.ts';
import { lessonScenes } from './chapters.ts';
import { REGION_LESSON_LINKS } from './regionLinks.ts';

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
});

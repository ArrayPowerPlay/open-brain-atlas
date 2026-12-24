/**
 * Tests for dealing the browser tests out to the machines of CI.
 */
import { describe, expect, it } from 'vitest';
import { pickShare, readTests } from '../e2e/support/share.ts';

const SCENES = Array.from({ length: 20 }, (_, index) => `scene-${index}`);
const SIZES = Array.from({ length: 14 }, (_, index) => `screen ${index}`);
/** The way Playwright lists a check that runs for every scene at every screen size. */
const TESTS = SIZES.flatMap((size) => SCENES.map((scene) => `[desktop] › lessons.spec.ts:465:9 › ${size} › ${scene} is readable`));

describe('readTests', () => {
  it('keeps the tests and drops the lines around them', () => {
    const output = 'Listing tests:\n  [desktop] › a.spec.ts:1:1 › one\n  [desktop] › b.spec.ts:2:1 › group › two\nTotal: 2 tests in 2 files\n';
    expect(readTests(output)).toEqual(['[desktop] › a.spec.ts:1:1 › one', '[desktop] › b.spec.ts:2:1 › group › two']);
  });
});

describe('pickShare', () => {
  it.each([1, 4, 5, 8, 10, 400])('gives every test to exactly one of %i machines', (shares) => {
    const dealt = Array.from({ length: shares }, (_, index) => pickShare(TESTS, index + 1, shares)).flat();
    expect(dealt.sort()).toEqual([...TESTS].sort());
  });

  // 20 scenes and 10 machines: dealing out the plain list would give a machine the same two scenes at every size.
  it.each([4, 5, 7, 8, 10])('spreads the sizes of every scene evenly over %i machines', (shares) => {
    for (let share = 1; share <= shares; share += 1) {
      const own = pickShare(TESTS, share, shares);
      for (const scene of SCENES) {
        const count = own.filter((test) => test.endsWith(` ${scene} is readable`)).length;
        expect(count).toBeGreaterThanOrEqual(Math.floor(SIZES.length / shares));
        expect(count).toBeLessThanOrEqual(Math.ceil(SIZES.length / shares));
      }
    }
  });
});

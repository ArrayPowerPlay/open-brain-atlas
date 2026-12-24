/** Tests for sculpted bodies and for the joint that bends them: closed, smooth, and the same sum on screen and in tests. */
import { describe, expect, it } from 'vitest';
import { bendSpot } from './bend.ts';
import { blend, limb, sculpt } from './sculpt.ts';
import { flaws } from './support/flaws.ts';

describe('sculpt', () => {
  it('makes one closed, smooth body from melted parts', () => {
    const [first, second] = [limb([[-1, 0, 0, 0.3], [0.2, 0.1, 0, 0.4]]), limb([[0, 0, 0, 0.35], [0.7, 0.7, 0.1, 0.12]])];
    const body = sculpt((x, y, z) => blend(first(x, y, z), second(x, y, z), 0.2), { from: [-1.5, -0.6, -0.6], to: [1.1, 1.1, 0.6], cell: 0.06 });
    const { open, inward, sharpest, volume } = flaws(body);
    expect({ open, inward }).toEqual({ open: 0, inward: 0 });
    expect(sharpest).toBeLessThan(45);
    expect(volume).toBeGreaterThan(0.4);
  });
});

describe('bendSpot', () => {
  const joint = { at: [0, 0, 0], towards: [-1, 0], soft: 0.5 } as const;
  it('turns the far side, keeps the near side, and never tears in between', () => {
    expect(bendSpot(joint, [2, 0.3, 0.1], -0.8)).toEqual([2, 0.3, 0.1]);
    const [x, y] = bendSpot(joint, [-2, 0, 0], -Math.PI / 2);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(2);
    let previous = bendSpot(joint, [-1, 0.4, 0], -0.8);
    for (let step = 1; step <= 200; step += 1) {
      const next = bendSpot(joint, [-1 + step * 0.01, 0.4, 0], -0.8);
      expect(Math.hypot(next[0] - previous[0], next[1] - previous[1])).toBeLessThan(0.025);
      previous = next;
    }
  });
});

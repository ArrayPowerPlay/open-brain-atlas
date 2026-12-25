/**
 * Tests of the left hand of "Touch and pain": one outline, five fingers with human proportions, and nerve, receptors,
 * nails and thorn where they belong.
 */
import { describe, expect, it } from 'vitest';
import { NERVE, OUTLINE, PRICK_AT, RECEPTORS, FINGERS, depthAt } from './touchHandShape.ts';

const length = (points: readonly { x: number; y: number }[]) => points.slice(1).reduce((sum, { x, y }, index) => sum + Math.hypot(x - points[index]!.x, y - points[index]!.y), 0);
const visible = Object.fromEntries(FINGERS.map(({ name, joints }) => [name, length(joints)]));

describe('the left hand, seen from its back', () => {
  it('is one closed line', () => expect(OUTLINE).toHaveLength(1));

  it('has five fingers, with the thumb on the right and the little finger on the left', () => {
    expect(FINGERS.map(({ name }) => name)).toEqual(['little', 'ring', 'middle', 'index', 'thumb']);
    const tips = FINGERS.map(({ joints }) => joints.at(-1)!.x);
    expect(tips).toEqual([...tips].sort((a, b) => a - b));
  });

  it('shows each finger as a peak of its own: between two tips the outline dips by most of a finger', () => {
    for (const [index, { joints }] of FINGERS.slice(0, 3).entries()) {
      const [a, b] = [joints.at(-1)!, FINGERS[index + 1]!.joints.at(-1)!];
      const between = OUTLINE[0]!.filter(({ x, y }) => x > a.x && x < b.x + 4 && y < 125);
      expect(Math.max(...between.map(({ y }) => y)) - Math.max(a.y, b.y)).toBeGreaterThan(25);
    }
  });

  it('has the proportions of a hand', () => {
    expect(visible.middle).toBeGreaterThan(visible.index!);
    expect(visible.middle).toBeGreaterThan(visible.ring!);
    expect(Math.abs(visible.ring! - visible.index!) / visible.middle!).toBeLessThan(0.08);
    expect(visible.little).toBeLessThan(visible.ring! * 0.86);
    const highest = [...FINGERS].sort((a, b) => a.joints.at(-1)!.y - b.joints.at(-1)!.y)[0]!;
    expect(highest.name).toBe('middle');
    for (const { radii } of FINGERS) expect(radii.at(-1)).toBeLessThan(radii[1]!);
  });

  it('keeps the nerve inside the hand, from the tip of the index finger to the arm', () => {
    const tip = FINGERS[3]!.joints.at(-1)!;
    expect(Math.hypot(NERVE[0]!.x - tip.x, NERVE[0]!.y - tip.y)).toBeLessThan(3);
    for (const point of NERVE) expect(depthAt(point), `${point.x} ${point.y}`).toBeGreaterThan(2.5);
    expect(NERVE.at(-1)!.y).toBeGreaterThan(190);
  });

  it('has receptors inside all five fingertips', () => {
    for (const [finger, { joints, radii }] of FINGERS.entries()) {
      const own = RECEPTORS.filter((receptor) => receptor.finger === finger);
      expect(own.length).toBeGreaterThanOrEqual(6);
      const tip = joints.at(-1)!;
      for (const { x, y } of own) {
        expect(depthAt({ x, y })).toBeGreaterThan(0.8);
        expect(Math.hypot(x - tip.x, y - tip.y)).toBeLessThan(radii.at(-1)! * 1.8);
      }
    }
  });

  it('is pricked just inside the skin of the index fingertip', () => {
    const { joints, radii } = FINGERS[3]!;
    const tip = joints.at(-1)!;
    expect(Math.hypot(PRICK_AT.x - tip.x, PRICK_AT.y - tip.y)).toBeLessThan(radii.at(-1)! + 0.5);
    expect(depthAt(PRICK_AT)).toBeGreaterThan(0);
    expect(depthAt(PRICK_AT)).toBeLessThan(4);
  });
});

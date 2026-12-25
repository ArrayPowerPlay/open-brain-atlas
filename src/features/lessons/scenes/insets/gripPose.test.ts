/**
 * Tests of the right hand that closes around a cup: bones keep their length, joints bend the way fingers do, nothing goes
 * through the cup, and the movement has no jumps.
 */
import { describe, expect, it } from 'vitest';
import { BEFORE, CLOSE, cupRadius, gripAt, toScreen, type Vec } from './gripPose.ts';

const RATE = 60;
const TIMES = Array.from({ length: Math.ceil((CLOSE.end - CLOSE.start + 1) * RATE) }, (_, frame) => CLOSE.start - 0.5 + frame / RATE);
const distance = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const chainsAt = (time: number) => { const { fingers, thumb } = gripAt(time); return [...fingers, thumb]; };

describe('the right hand around the cup', () => {
  it('has four fingers and a thumb', () => {
    expect(gripAt(CLOSE.end).fingers.map(({ name }) => name)).toEqual(['index', 'middle', 'ring', 'little']);
    expect(gripAt(CLOSE.end).thumb.name).toBe('thumb');
  });

  it('is a right hand: the arm comes from the right, the palm faces us, and so the thumb is above the fingers and in front', () => {
    const { wrist, fingers, thumb } = gripAt(CLOSE.end);
    const across = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const knuckles = fingers.map(({ joints }) => joints[0]!);
    // For a right hand, (direction of the fingers) × (towards the thumb) points out of the back of the hand.
    const forward = across(knuckles[1]!, wrist);
    const towardsThumb = across(knuckles[0]!, knuckles[3]!);
    const back = forward[2] * towardsThumb[0] - forward[0] * towardsThumb[2];
    expect(wrist[0]).toBeGreaterThan(knuckles[1]![0]);
    expect(back, 'the back of the hand faces away from us').toBeGreaterThan(0);
    const tip = thumb.joints.at(-1)!;
    expect(tip[1]).toBeLessThan(0);
    expect(tip[2]).toBeGreaterThan(knuckles[1]![2]);
  });

  it('never stretches a bone', () => {
    const lengths = (time: number) => chainsAt(time).flatMap(({ joints }) => joints.slice(1).map((joint, index) => distance(joint, joints[index]!)));
    const usual = lengths(BEFORE);
    for (const time of TIMES) lengths(time).forEach((value, bone) => expect(value).toBeCloseTo(usual[bone]!, 6));
  });

  it('bends every joint only inwards, and never more than a finger can', () => {
    for (const time of TIMES) for (const { bends } of gripAt(time).fingers) for (const bend of bends) {
      expect(bend).toBeGreaterThanOrEqual(-1);
      expect(bend).toBeLessThanOrEqual(100);
    }
  });

  it('does not go through the cup at any moment, and touches it with every finger at the end', () => {
    /** Returns how far the surface of a chain stays away from the wall of the cup. */
    const gap = ({ joints, radii }: { joints: readonly Vec[]; radii: readonly number[] }) => {
      let least = Infinity;
      joints.slice(1).forEach((to, bone) => {
        const from = joints[bone]!;
        for (let share = 0; share <= 1; share += 0.05) {
          const at = (axis: 0 | 1 | 2) => from[axis] + (to[axis] - from[axis]) * share;
          least = Math.min(least, Math.hypot(at(0), at(1)) - cupRadius(at(2)) - (radii[bone]! + (radii[bone + 1]! - radii[bone]!) * share));
        }
      });
      return least;
    };
    for (const time of TIMES) for (const part of chainsAt(time)) expect(gap(part), `${part.name} at ${time.toFixed(2)}`).toBeGreaterThan(-0.12);
    for (const part of chainsAt(CLOSE.end)) expect(gap(part), part.name).toBeLessThan(0.15);
    for (const part of chainsAt(BEFORE)) expect(gap(part), part.name).toBeGreaterThan(0.25);
  });

  it('wraps the fingers round the far side, so that their tips come back in front of the cup', () => {
    for (const { name, joints } of gripAt(CLOSE.end).fingers) {
      expect(joints[0]![1], `${name} starts behind`).toBeGreaterThan(2);
      if (name !== 'little') expect(joints.at(-1)![1], `${name} ends in front`).toBeLessThan(-1);
    }
  });

  it('moves without jumps in place or speed', () => {
    const read = (time: number) => chainsAt(time).flatMap(({ joints, front }) => [...joints.flatMap((joint) => { const { x, y } = toScreen(joint); return [x, y]; }), front * 40]);
    let before = read(TIMES[0]!);
    let speed: number[] | undefined;
    for (const time of TIMES.slice(1)) {
      const now = read(time);
      const step = now.map((value, index) => value - before[index]!);
      step.forEach((value, index) => {
        expect(Math.abs(value)).toBeLessThan(3);
        if (speed) expect(Math.abs(value - speed[index]!), `at ${time.toFixed(2)}`).toBeLessThan(0.45);
      });
      [before, speed] = [now, step];
    }
  });
});

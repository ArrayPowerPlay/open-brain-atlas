/**
 * Tests for the shared neuron shape: where its signals run.
 */
import { describe, expect, it } from 'vitest';
import { buildNeuron } from './neuronShape.ts';

/** Reads the first point of an SVG path. */
const firstPoint = (path: string) => /^M(-?[\d.]+) (-?[\d.]+)/.exec(path)!.slice(1).map(Number) as [number, number];

describe('axon line', () => {
  it.each([0, 90])('starts at the axon hillock, outside the round cell body (turned by %i°)', (angle) => {
    const radians = (angle * Math.PI) / 180;
    const end = { x: 300 * Math.cos(radians), y: 300 * Math.sin(radians) };
    const [x, y] = firstPoint(buildNeuron({ body: { x: 0, y: 0 }, scale: 1, angle, axon: [end] }).axonLine);
    // The cell body reaches 44 to this side; the hillock ends at 92.
    expect(Math.hypot(x, y)).toBeGreaterThanOrEqual(46);
    expect(Math.hypot(x, y)).toBeLessThan(80);
  });
});

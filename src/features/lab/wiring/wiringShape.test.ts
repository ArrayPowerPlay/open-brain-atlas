/**
 * Tests for the glass network that the visitor wires: sound geometry, every strand from its sender to its receiver, and
 * few enough triangles whatever is connected.
 */
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { MOST_LINKS, NETWORK_CELLS } from '../../../data/lab/index.ts';
import { allLinks } from '../../../data/lab/links.ts';
import { createCamera, placeCamera, project } from '../../lessons/stage3d/projection.ts';
import { createStill } from '../stillCamera.ts';
import { SHOTS, wiringShape } from './wiringShape.ts';

describe.each(['full', 'light'] as const)('the %s network', (detail) => {
  const shape = wiringShape(detail);

  it('has only real numbers, and few enough triangles to be drawn three times with every kind and the most connections', () => {
    for (const attribute of Object.values(shape.glass.attributes)) expect(attribute.array.every(Number.isFinite)).toBe(true);
    const sizes = (ranges: readonly (readonly [number, number])[]) => ranges.map(([start, end]) => (end - start) / 3);
    const cells = sizes(shape.parts.cells);
    const spines = sizes(shape.parts.spines);
    const largest = Array.from({ length: NETWORK_CELLS }, (_, cell) => Math.max(cells[cell * 2]! * 3 + spines[cell * 2]! * 2, cells[cell * 2 + 1]! * 3)).reduce((a, b) => a + b);
    const strands = Math.max(...sizes(shape.parts.strands)) * 3 * MOST_LINKS;
    // The background needs about 13 thousand on top.
    expect(largest + strands).toBeLessThan(detail === 'full' ? 200_000 : 95_000);
  });

  it('leads every strand from its sender to its receiver, past all other cell bodies, whatever kind both are', () => {
    const links = allLinks(NETWORK_CELLS);
    expect(shape.places).toHaveLength(NETWORK_CELLS);
    const centres = shape.places.map((place) => new Vector3(...place));
    links.forEach(({ from, to }, link) => {
      for (const kind of [0, 1] as const) {
        const line = shape.lines[link]![kind];
        const name = `from ${from + 1} to ${to + 1}`;
        expect(line[0]!.distanceTo(centres[from]!), name).toBeLessThan(shape.radius);
        expect(line.at(-1)!.distanceTo(centres[to]!), name).toBeLessThan(shape.radius * 2.6);
        centres.forEach((centre, cell) => {
          if (cell !== from && cell !== to) expect(Math.min(...line.map((point) => point.distanceTo(centre))), `${name} at ${cell + 1}`).toBeGreaterThan(shape.radius * 1.05);
        });
      }
    });
  });
});

it.each([['full', 888, 516], ['light', 390, 455], ['light', 440, 250]] as const)('stands in the picture as a whole, down to the tips of the dendrites: %s at %i by %i', (detail, width, height) => {
  const position = wiringShape(detail).glass.getAttribute('position');
  const camera = createCamera();
  const still = createStill(SHOTS[detail === 'full' ? 'wide' : 'compact']);
  let room = Infinity;
  for (const time of [0, 8, 22]) {
    placeCamera(camera, still(time, width / height), width / height);
    for (let vertex = 0; vertex < position.count; vertex += 3) {
      const { x, y } = project([position.getX(vertex), position.getY(vertex), position.getZ(vertex)], camera, { width, height });
      room = Math.min(room, x, width - x, y, height - y);
    }
  }
  expect(room).toBeGreaterThan(3);
});

it('lets the light run on without an edge where a body becomes a dendrite', () => {
  const { glass, parts } = wiringShape('full');
  const [position, along] = [glass.getAttribute('position'), glass.getAttribute('along')];
  const placeOf = (vertex: number) => new Vector3().fromBufferAttribute(position, vertex);
  /** The faint light in the heart of a cell, which shows edges best. */
  const glow = (way: number) => Math.exp(-Math.abs(way) * 7);
  let edge = 0;
  for (const [start, end] of parts.cells) {
    const vertices = [...new Set((glass.index!.array as Uint32Array).subarray(start, end))].sort((a, b) => a - b);
    // The body comes first, a ball of 33 by 23 vertices.
    const limbsFrom = vertices[0]! + 33 * 23;
    const limbs = vertices.filter((vertex) => vertex >= limbsFrom).map((vertex) => ({ place: placeOf(vertex), along: along.getX(vertex) }));
    for (const vertex of vertices.filter((each) => each < limbsFrom)) {
      const place = placeOf(vertex);
      for (const limb of limbs) if (limb.place.distanceTo(place) < 0.05) edge = Math.max(edge, Math.abs(glow(limb.along) - glow(along.getX(vertex))));
    }
  }
  expect(edge).toBeLessThan(0.2);
});

it.each([
  ['wide', 888, 516, false, 44], ['phone', 390, 455, true, 28], ['small phone', 320, 260, true, 22], ['phone held sideways', 440, 250, true, 22],
] as const)('has room around every neuron for a finger, and all in sight: %s', (_, width, height, compact, edge) => {
  const shape = wiringShape(compact ? 'light' : 'full');
  const camera = createCamera();
  const pose = createStill(SHOTS[compact ? 'compact' : 'wide']);
  for (let time = 0; time < 40; time += 2) {
    placeCamera(camera, pose(time, width / height), width / height);
    const spots = shape.places.map((place) => project(place, camera, { width, height }));
    for (const [index, { x, y }] of spots.entries()) {
      expect(Math.min(x, y, width - x, height - y)).toBeGreaterThan(edge);
      for (const other of spots.slice(index + 1)) expect(Math.hypot(x - other.x, y - other.y)).toBeGreaterThan(44);
    }
  }
});

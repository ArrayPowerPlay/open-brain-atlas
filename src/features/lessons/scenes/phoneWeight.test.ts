/**
 * Tests that the brain lessons of chapters 3 and 4 stay light on phones: a lobe that lights up inside its layer is drawn twice more,
 * and a few of them at once would cost as much as another brain. `surface: true` in a story avoids that.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  attentionDecision, brainDisorders, brainLifespan, cerebellumLearning, fearResponse, handMovement, hearingSpeech, memoryFormation, sleep, touchPain, vision,
  type LessonScene,
} from '../../../data/lessons/index.ts';
import { getRegionMeshes, isRegionId, getRegion, LAYERS } from '../../../data/regions/index.ts';
import type { BrainShapes } from '../brain3d/brainModel3d.ts';
import { loadShapes } from '../brain3d/loadModel.ts';
import { playStory, type BrainStory } from '../brain3d/story.ts';
import { attentionDecisionStory } from './attentionDecisionStory.ts';
import { brainDisordersStory } from './brainDisordersStory.ts';
import { brainLifespanStory } from './brainLifespanStory.ts';
import { cerebellumLearningStory } from './cerebellumLearningStory.ts';
import { fearResponseStory } from './fearResponseStory.ts';
import { handMovementStory } from './handMovementStory.ts';
import { hearingSpeechStory } from './hearingSpeechStory.ts';
import { memoryFormationStory } from './memoryFormationStory.ts';
import { sleepStory } from './sleepStory.ts';
import { touchPainStory } from './touchPainStory.ts';
import { visionStory } from './visionStory.ts';

/** Most triangles of the brain with its network. Far neurons, lines, halos and dust add about 17,000; a picture on a phone may have 150,000. */
const MOST = 133_000;
/** Triangles of the network of fine lines on phones, whenever it can be seen at all. */
const NETWORK = 6_160;
const LESSONS: readonly (readonly [LessonScene, BrainStory])[] = [
  [touchPain, touchPainStory], [vision, visionStory], [hearingSpeech, hearingSpeechStory], [handMovement, handMovementStory], [cerebellumLearning, cerebellumLearningStory],
  [attentionDecision, attentionDecisionStory], [brainDisorders, brainDisordersStory], [brainLifespan, brainLifespanStory], [fearResponse, fearResponseStory],
  [memoryFormation, memoryFormationStory], [sleep, sleepStory],
];

let shapes: BrainShapes;
beforeAll(async () => {
  shapes = await loadShapes('light');
}, 60_000);

/** Returns the triangles of the brain at a moment, by the rules of BrainStage.tsx: every layer as depth and as glass, what is lit, and the network. */
function weightAt(play: ReturnType<typeof playStory>, time: number): number {
  const { layers, lit, dim, spots, dimSpots, surface, network } = play.stateAt(time);
  const shining = new Set([...lit.keys()].filter((mesh) => Math.max(...lit.get(mesh)!, ...(dim.get(mesh) ?? [0])) > 0.001));
  for (const { ref, region } of play.spots) if (region && Math.max(spots.get(ref)!, dimSpots.get(ref) ?? 0) > 0.001) shining.add(getRegionMeshes(region)[0]!);
  let sum = network > 0.001 ? NETWORK : 0;
  for (const layer of LAYERS) if (layers[layer].opacity > 0.001) sum += (2 * shapes.layers[layer].index!.count) / 3;
  for (const mesh of shining) {
    if (mesh === 'spinal-cord') continue;
    const visible = layers[isRegionId(mesh) ? getRegion(mesh).layer : 'white-matter'].opacity > 0.001;
    // On the surface of a visible layer the light is part of the glass; elsewhere it brings its own depth.
    const passes = surface.get(mesh) ? (visible ? 0 : 1) : 2;
    sum += (passes * shapes.parts.get(mesh)!.drawRange.count) / 3;
  }
  return sum;
}

describe.each(LESSONS.map(([scene, story]) => [scene.id, scene, story] as const))('%s', (_, scene, story) => {
  it('never draws much more than the glass of the brain itself', () => {
    const play = playStory(scene, story);
    let most = { weight: 0, time: 0 };
    for (let time = 0; time <= play.duration; time += 0.1) {
      const weight = weightAt(play, time);
      if (weight > most.weight) most = { weight, time };
    }
    expect(most.weight, `at ${most.time.toFixed(1)} s`).toBeLessThan(MOST);
  });
});

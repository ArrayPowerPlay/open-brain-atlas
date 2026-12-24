/**
 * Tests that nothing in the brain lessons of chapter 4 happens before its cause: a region answers only once a signal has
 * reached it, and the body reacts only once the command has come down the spinal cord.
 */
import { describe, expect, it } from 'vitest';
import { attentionDecision, brainLifespan, fearResponse, phaseRange, sleep, type LessonScene } from '../../../data/lessons/index.ts';
import { playStory, type BrainStory } from '../brain3d/story.ts';
import { attentionDecisionStory } from './attentionDecisionStory.ts';
import { brainLifespanStory } from './brainLifespanStory.ts';
import { fearResponseStory } from './fearResponseStory.ts';
import { HELD, RACE, WALK } from './lifeTiming.ts';
import { sleepStory } from './sleepStory.ts';

const RATE = 60;
/** Seconds by which a light may start to show before the middle of the signal arrives: the glow of a signal is wide. */
const GLOW = 0.15;

/** Returns the moments within a step at which signals set off on a line, and at which they reach its end. */
function trips(scene: LessonScene, story: BrainStory, step: string, path: string) {
  const play = playStory(scene, story);
  const index = play.paths.findIndex(({ id }) => id === path);
  const { length } = play.paths[index]!.course;
  const { start, end } = phaseRange(scene, step);
  const [sent, arrived]: [number[], number[]] = [[], []];
  let before = play.stateAt(start).lines[index]!.heads.map(({ at }) => at);
  for (let frame = 1; frame <= (end - start) * RATE; frame += 1) {
    const time = start + frame / RATE;
    const now = play.stateAt(time).lines[index]!.heads.map(({ at }) => at);
    now.forEach((at, slot) => {
      if (at > 0 && before[slot] === 0) sent.push(time);
      if (at >= length && before[slot]! < length && before[slot]! > 0) arrived.push(time);
    });
    before = now;
  }
  expect(sent.length, `${path} sends`).toBeGreaterThan(0);
  expect(arrived.length, `${path} arrives`).toBeGreaterThan(0);
  return { sent: sent[0]!, arrived: arrived[0]! };
}

type State = ReturnType<ReturnType<typeof playStory>['stateAt']>;

/** Returns the first moment within a step at which a light can be seen. */
function lit(scene: LessonScene, story: BrainStory, step: string, level: (state: State) => number) {
  const play = playStory(scene, story);
  const { start, end } = phaseRange(scene, step);
  for (let time = start; time < end; time += 1 / RATE) if (level(play.stateAt(time)) > 0.1) return time;
  return Infinity;
}

describe('fear-response', () => {
  it('lights the thalamus only when signals from the eyes reach it', () => {
    expect(lit(fearResponse, fearResponseStory, 'shadow', ({ lit: meshes }) => meshes.get('thalamus')![0])).toBeGreaterThan(trips(fearResponse, fearResponseStory, 'shadow', 'eyes-1').arrived - GLOW);
  });

  it('lets heart and lungs speed up only after the signals have come down the spinal cord', () => {
    expect(RACE.start).toBeGreaterThan(trips(fearResponse, fearResponseStory, 'body', 'onward-1').arrived);
  });
});

describe('attention-decision', () => {
  it('lets waiting win only after the prefrontal cortex has held back the urge', () => {
    expect(HELD.start).toBeGreaterThan(trips(attentionDecision, attentionDecisionStory, 'wait', 'hold-1').arrived);
  });

  it('sends the command only after the plan has arrived, and walks only after the command', () => {
    const plan = trips(attentionDecision, attentionDecisionStory, 'go', 'plan-1').arrived;
    const command = trips(attentionDecision, attentionDecisionStory, 'go', 'legs-1');
    expect(lit(attentionDecision, attentionDecisionStory, 'go', ({ lit: meshes }) => meshes.get('motor-cortex')![0])).toBeGreaterThan(plan - GLOW);
    expect(command.sent).toBeGreaterThan(plan);
    expect(WALK.start).toBeGreaterThan(command.arrived);
  });
});

describe('sleep', () => {
  it('lets the lines of the arousal systems fade only after the inhibiting group has reached them', () => {
    const play = playStory(sleep, sleepStory);
    const { start } = phaseRange(sleep, 'falling-asleep');
    const index = play.paths.findIndex(({ id }) => id.startsWith('arousal'));
    const { arrived } = trips(sleep, sleepStory, 'falling-asleep', 'hold-1');
    const strongest = play.stateAt(start - 1).lines[index]!.level;
    for (let time = start; time < arrived; time += 1 / RATE) expect(play.stateAt(time).lines[index]!.level, `${(time - start).toFixed(2)} s`).toBeGreaterThan(strongest * 0.75);
  });
});

describe('brain-lifespan', () => {
  it('lights the prefrontal cortex only when signals reach it', () => {
    expect(lit(brainLifespan, brainLifespanStory, 'myelin', ({ spots }) => spots.get('prefrontal:left')!)).toBeGreaterThan(trips(brainLifespan, brainLifespanStory, 'myelin', 'late-1').arrived - GLOW);
  });
});

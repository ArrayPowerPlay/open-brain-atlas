/**
 * Tests that nothing in the brain lessons of chapter 3 happens before its cause: a part answers only once a signal has
 * reached it, and an error is reported only once the ball has landed.
 */
import { describe, expect, it } from 'vitest';
import { cerebellumLearning, handMovement, hearingSpeech, phaseRange, touchPain, type LessonScene } from '../../../data/lessons/index.ts';
import { playStory, type BrainStory } from '../brain3d/story.ts';
import { cerebellumLearningStory } from './cerebellumLearningStory.ts';
import { handMovementStory } from './handMovementStory.ts';
import { hearingSpeechStory } from './hearingSpeechStory.ts';
import { FLIGHT, RELEASE, THROWS } from './insets/timing.ts';
import { touchPainStory } from './touchPainStory.ts';

const RATE = 60;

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
  return { sent, arrived };
}

/** Returns the first moment within a step at which a light can be seen that was not there just before. */
function lit(scene: LessonScene, story: BrainStory, step: string, level: (state: ReturnType<ReturnType<typeof playStory>['stateAt']>) => number) {
  const play = playStory(scene, story);
  const { start, end } = phaseRange(scene, step);
  for (let time = start; time < end; time += 1 / RATE) if (level(play.stateAt(time)) > 0.1) return time;
  return Infinity;
}

describe('touch-pain', () => {
  it('sends one quick wave of pain and one slow one, in this order', () => {
    const [quick, slow] = ['pain-2', 'pain-1'].map((path) => trips(touchPain, touchPainStory, 'pain', path));
    expect([quick!.sent.length, slow!.sent.length]).toEqual([1, 1]);
    expect(quick!.arrived[0]).toBeLessThan(slow!.arrived[0]! - 1);
  });
});

describe('hearing-speech', () => {
  it('lets Wernicke’s area light up and send only after the auditory cortex has reached it', () => {
    const heard = trips(hearingSpeech, hearingSpeechStory, 'speech-sounds', 'hear-back-1').arrived[0];
    expect(heard).toBeDefined();
    expect(trips(hearingSpeech, hearingSpeechStory, 'speech-sounds', 'arch-1').sent[0]).toBeGreaterThan(heard!);
    expect(lit(hearingSpeech, hearingSpeechStory, 'speech-sounds', ({ spots }) => spots.get('wernicke:left')!)).toBeGreaterThan(heard! - 0.15);
  });

  it('shows the stream of meaning when the answer is formed', () => {
    const meaning = trips(hearingSpeech, hearingSpeechStory, 'answer', 'along-left-1').sent[0];
    expect(meaning).toBeLessThanOrEqual(trips(hearingSpeech, hearingSpeechStory, 'answer', 'to-motor-1').sent[0]!);
  });
});

describe('hand-movement', () => {
  it('releases the messenger only after the command has reached the hand', () => {
    expect(RELEASE).toBeGreaterThan(trips(handMovement, handMovementStory, 'muscle', 'out-1').arrived[0]!);
  });

  it('lights the cerebellum only when signals from the hand reach it', () => {
    const arrived = trips(handMovement, handMovementStory, 'feedback', 'adjust-1').arrived[0]!;
    expect(lit(handMovement, handMovementStory, 'feedback', ({ lit: meshes }) => meshes.get('cerebellum')![1])).toBeGreaterThan(arrived - 0.15);
  });
});

describe('cerebellum-learning', () => {
  const landings = THROWS.map(({ start }) => start + FLIGHT);

  it('throws the ball only after the command has reached the hand', () => {
    expect(THROWS[0]!.start).toBeGreaterThan(trips(cerebellumLearning, cerebellumLearningStory, 'throw', 'command-1').arrived[0]!);
  });

  it('reports each error only after its ball has landed, and corrects only after the first report', () => {
    const reports = trips(cerebellumLearning, cerebellumLearningStory, 'practice', 'error-1');
    expect(reports.sent.length).toBe(2);
    reports.sent.forEach((sent, round) => expect(sent, `throw ${round + 1}`).toBeGreaterThan(landings[round + 1]!));
    expect(trips(cerebellumLearning, cerebellumLearningStory, 'practice', 'correction-1').sent[0]).toBeGreaterThan(reports.arrived[0]!);
  });
});

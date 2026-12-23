/**
 * Many signals on one axon at once. A burst has too many for the few signals that `Lights` can hold, so the heat along
 * the whole axon is worked out here and handed to the shaders as a strip of 256 points. Its cost does not depend on how
 * many signals are under way.
 */
import { DataTexture, LinearFilter, RedFormat } from 'three';
import { ramp } from '../drawing/motion.ts';
import { createLights, type Lights } from './glowMaterials.ts';

/** One signal: when it sets off, and how bright it is. */
export interface Pulse {
  time: number;
  strength: number;
}

/** How signals run: where they start, their speed, and the length of their tail. Distances as in neuronModel.ts. */
export interface Course {
  from: number;
  speed: number;
  tail: number;
}

const POINTS = 256;

/** Returns the index of the first pulse at or after a moment. Pulses are in order of time. */
export function firstFrom(pulses: readonly { time: number }[], time: number): number {
  let [low, high] = [0, pulses.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (pulses[middle]!.time < time) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** Returns the heat at a place on the axon (0–1): of every signal a sharp front and a fading tail. */
export function heatAt(pulses: readonly Pulse[], { from, speed, tail }: Course, along: number, time: number): number {
  let heat = 0;
  // A signal is felt a little before it arrives, and until its tail has passed.
  for (let index = firstFrom(pulses, time - (along - from + tail * 6) / speed); index < pulses.length; index += 1) {
    const { time: start, strength } = pulses[index]!;
    if (start >= time) break;
    const behind = from + (time - start) * speed - along;
    if (behind < -1) break;
    heat += strength * ramp(time, start, start + 0.08) * (behind < 0 ? Math.exp(-behind * behind * 26) : Math.exp(-behind / tail));
  }
  return Math.min(1, heat);
}

/** Lights with a strip of heat, and a function that fills it for a moment. */
export interface TrainLights {
  lights: Lights;
  run: (time: number) => void;
  dispose: () => void;
}

/** Creates the lights of a neuron whose axon, `reach` long, carries the given signals. */
export function createTrainLights(pulses: readonly Pulse[], course: Course, reach: number): TrainLights {
  const strip = new Uint8Array(POINTS);
  const texture = new DataTexture(strip, POINTS, 1, RedFormat);
  texture.minFilter = texture.magFilter = LinearFilter;
  return {
    lights: { ...createLights(), wave: { value: texture }, waveReach: { value: reach } },
    run: (time) => {
      for (let point = 0; point < POINTS; point += 1) strip[point] = heatAt(pulses, course, ((point + 0.5) / POINTS) * reach, time) * 255;
      texture.needsUpdate = true;
    },
    dispose: () => texture.dispose(),
  };
}

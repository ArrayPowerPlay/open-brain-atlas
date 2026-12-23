/**
 * When things happen at the synapse, in seconds of scene time. Each step begins once its text has been on screen for a
 * moment, and lasts most of its phase.
 */
import { phaseRange, synapse } from '../../../data/lessons/index.ts';

const arrival = phaseRange(synapse, 'arrival');
const calcium = phaseRange(synapse, 'calcium');
const release = phaseRange(synapse, 'release');
const binding = phaseRange(synapse, 'binding');
const response = phaseRange(synapse, 'response');
const cleanup = phaseRange(synapse, 'cleanup');

/** Returns evenly spaced moments. */
const series = (start: number, count: number, spacing: number) => Array.from({ length: count }, (_, index) => start + index * spacing);

/** The impulse on its way to the end of the axon. */
export const IMPULSE = { start: arrival.start + 1.5, end: arrival.start + 4.7 };

/** When the calcium channels open. They need 0.6 seconds. */
export const CALCIUM_OPENS = calcium.start + 1.5;
/** When each Ca²⁺ sets off, and how long it takes. */
export const CALCIUM_DEPARTURES = series(calcium.start + 2.2, 6, 0.44);
export const CALCIUM_SECONDS = 1.8;

/** When each of the three docked vesicles opens. */
export const RELEASE_TIMES = [0.5, 0, 0.9].map((delay) => release.start + 1.6 + delay);

/** When the two molecules that find each receptor set off towards it, and how long they take. */
export const DOCKING = [0, 1, 2].map((site) => series(binding.start + 1.5 + site * 0.6, 2, 0.5));
export const DOCKING_SECONDS = 1.7;

/** When the first receptor opens. The others follow 0.15 seconds apart, and each needs 0.7 seconds. */
export const RECEPTORS_OPEN = response.start + 1.5;
/** The receptor that each Na⁺ passes. The one with the label comes last, so that no ion hides what the label points at. */
export const SODIUM_ROUTES = [0, 1, 0, 1, 2, 2];
/** When each Na⁺ sets off, and how long it takes. */
export const SODIUM_DEPARTURES = series(response.start + 2.2, 6, 0.55);
export const SODIUM_SECONDS = 1.7;

/** When the molecules let go of the receptors, which then close. */
export const LETTING_GO = cleanup.start + 1.5;
/** Earliest and latest moment at which a molecule leaves the cleft, and how long its way takes. */
export const CLEARING = { start: cleanup.start + 2.2, end: cleanup.start + 4.8 };
export const CLEARING_SECONDS = 1.9;

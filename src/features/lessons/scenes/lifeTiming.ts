/**
 * Moments of the corner pictures of chapter 4 that must fit the signals on the 3D brain. causesLife.test.ts compares them.
 */
import { attentionDecision, fearResponse, phaseRange } from '../../../data/lessons/index.ts';

const start = phaseRange(fearResponse, 'body').start;
const calm = phaseRange(fearResponse, 'calm').start;
/** When the heart and the lungs speed up, and when they slow down again. */
export const RACE = { start: start + 2.7, end: start + 4.7 };
export const SETTLE = { start: calm + 0.4, end: calm + 4.9 };

const wait = phaseRange(attentionDecision, 'wait').start;
/** When waiting wins over going. */
export const HELD = { start: wait + 2.8, end: wait + 4.4 };
/** When the traffic light turns green, and when the walker crosses. */
export const GREEN = phaseRange(attentionDecision, 'go').start + 0.5;
export const WALK = { start: GREEN + 4.1, end: GREEN + 6.4 };

/**
 * Turns what happens in the experiment "Stimulate a neuron" into light, in the picture of the lesson "Excite or inhibit".
 */
import { clamp01, ease, mix, ramp } from '../../lessons/drawing/motion.ts';
import { isInhibitory, RELEASE_SECONDS, type ExcitationPlay } from '../../lessons/scenes/excitationStage.ts';
import { LANE } from '../../lessons/scenes/inputShape.ts';
import { createTrainLights } from '../../lessons/stage3d/pulseTrain.ts';
import { BEAT, INHIBITORY, TRAVEL, type Stimulation } from './live.ts';

/** How far from its ending a signal comes into view. */
const APPROACH = 6;
/** How an impulse runs along the axon. */
const COURSE = { from: 1.2, speed: 3, tail: 0.4 } as const;

/** Creates the answers to what the picture asks. `reach` is the length of the axon with its terminals. */
export function createStimulationPlay({ neuron, inputs, impulses }: Stimulation, reach: number): ExcitationPlay & { dispose: () => void } {
  const train = createTrainLights(impulses, COURSE, reach);

  /** Returns the seconds since the last signal of an input arrived; negative while it is on its way. */
  const ageOf = (input: number, time: number) => time - inputs[input]!.arrival;
  /** Returns how strong a signal looks. Even a weak one can be seen. */
  const seen = (input: number) => ramp(inputs[input]!.sent, 0, 0.08) * mix(0.35, 1, inputs[input]!.sent);

  return {
    dispose: train.dispose,
    impulses: () => [],
    train,
    levels: (time) => {
      const level = mix(0.35, 0.92, ramp(time, -0.4, 1.6)) + 0.04 * Math.sin(time * 1.7);
      return [level, level, level, level, level, level * 0.9];
    },
    charge: () => (neuron.age < 0.35
      ? { warm: 1 - ramp(neuron.age, 0.04, 0.35), cold: 0 }
      : { warm: ease(clamp01(neuron.level)), cold: ease(clamp01(-neuron.level * 1.6)) }),
    waves: (time) => inputs.map((_, input) => {
      const age = ageOf(input, time);
      return { front: Math.max(0, age) * 2.4, crest: seen(input) * ramp(age, 0, 0.25) * (1 - ramp(age, 0.55, BEAT - TRAVEL)), glow: 0 };
    }),
    spark: () => ramp(neuron.age, 0, 0.09) * (1 - ramp(neuron.age, 0.12, 0.6)),
    endingGlow: (input, time) => {
      const age = ageOf(input, time);
      return seen(input) * ramp(age, -0.25, 0.1) * (1 - ramp(age, 0.2, BEAT - TRAVEL));
    },
    inputLevel: (kind, time) => ramp(time, -0.2, 1.6) * (kind === 'excitatory' ? 1 : mix(0.5, 1.1, inputs[INHIBITORY]!.power)),
    kindSignals: (kind, time, lengths) =>
      inputs.map((_, input) => input).filter((input) => isInhibitory(input) === (kind === 'inhibitory')).map((input, item) => {
        const age = ageOf(input, time);
        const share = ramp(age, -TRAVEL, 0.25);
        return {
          at: lengths[input]! - APPROACH * (1 - share) + item * LANE,
          tail: 0.7,
          strength: seen(input) * ramp(age, -TRAVEL, -TRAVEL + 0.35) * (1 - ramp(age, 0.1, BEAT - TRAVEL)),
        };
      }),
    sign: (input) => mix(0.22, 1, ramp(inputs[input]!.power, 0, 0.3)),
    releaseAge: (input, time) => {
      const age = ageOf(input, time) + 0.1;
      return age > 0 && age < RELEASE_SECONDS ? age : undefined;
    },
    released: (input) => (inputs[input]!.sent < 0.02 ? 0 : mix(0.25, 1, inputs[input]!.sent)),
  };
}

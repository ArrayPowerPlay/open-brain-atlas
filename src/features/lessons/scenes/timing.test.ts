/**
 * Tests for the pace of the scenes. A new text needs a moment to be noticed and read, so what it talks about must not
 * happen right away, and must not be over long before the text goes.
 */
import { describe, expect, it } from 'vitest';
import {
  dopaminePredictionError, excitationInhibition, glia, hebbianStdp, ltpLtd, myelin, networkFiring, neuronAnatomy, neuronTypes, phaseRange, reflexArc, synapse,
} from '../../../data/lessons/index.ts';
import { BRAIN_STORIES } from '../brain3d/stories.ts';
import { playStory } from '../brain3d/story.ts';
import { ARRIVALS, DELIVERY, IGNITION, INCOMING, PASSAGE, TRIP } from './anatomyModel.ts';
import { RELEASE_SECONDS } from './anatomyStage.ts';
import * as dopamine from './dopamineModel.ts';
import * as gliaModel from './gliaModel.ts';
import { RUNS } from './myelinModel.ts';
import * as network from './networkModel.ts';
import * as types from './neuronTypesModel.ts';
import * as plasticity from './plasticityModel.ts';
import * as reflex from './reflexModel.ts';
import * as stdp from './stdpModel.ts';
import * as sum from './summationModel.ts';
import * as synapseModel from './synapseModel.ts';

/** Seconds a new text stands before the event starts, and the longest wait for it. */
const READING = { least: 1.4, most: 2.6 };
/** Longest time at the end of a phase in which nothing happens any more. */
const LONGEST_REST = 2;

/** The main event of a phase: its first and last moment in scene time. */
type Row = [name: string, phase: { start: number; end: number }, first: number, last: number];

/** Returns the signals of the summation scene that set off within a phase. */
const inputs = (phase: { start: number; end: number }) =>
  sum.ARRIVALS.map(({ time }) => time).filter((time) => time - sum.TRAVEL >= phase.start && time - sum.TRAVEL < phase.end);

/** Builds the row of a summation phase whose inputs fire. */
function inputRow(id: 'single' | 'summation' | 'inhibition' | 'balance'): Row {
  const phase = phaseRange(excitationInhibition, id);
  const arrivals = inputs(phase);
  return [`inputs, ${id}`, phase, Math.min(...arrivals) - sum.TRAVEL, Math.max(...arrivals) + sum.EFFECT_SECONDS];
}

/** Builds the row of a phase in which one pair of spikes follows another. */
function pairRow(id: 'hebb' | 'before' | 'after' | 'variety'): Row {
  const phase = phaseRange(hebbianStdp, id);
  const times = stdp.PAIRS.filter(({ sender }) => sender >= phase.start && sender < phase.end);
  return [`STDP, ${id}`, phase, Math.min(...times.map(({ sender, receiver }) => Math.min(sender, receiver))), Math.max(...times.map(({ sender, receiver }) => Math.max(sender, receiver) + 0.8))];
}

const rhythmOf = (id: 'spread' | 'brake') => phaseRange(networkFiring, id);
const wave = network.SPIKES.filter(({ time }) => time >= rhythmOf('spread').start && time < rhythmOf('spread').end);
const answers = network.SPIKES.filter(({ time }) => time >= rhythmOf('brake').start && time < rhythmOf('brake').end);
/** Returns when the response to a test signal starts and when its curve is complete. */
const response = (test: plasticity.Test) => [plasticity.TESTS[test], plasticity.TESTS[test] + plasticity.CROSSING + plasticity.RESPONSE_SECONDS] as const;

const ROWS: Row[] = [
  ['incoming signals', phaseRange(neuronAnatomy, 'dendrites'), INCOMING.start, INCOMING.end],
  ['trip through the neuron', phaseRange(neuronAnatomy, 'signal'), TRIP.dendrites.start, TRIP.terminals.end],
  ['start at the axon hillock', phaseRange(neuronAnatomy, 'hillock'), IGNITION.start, IGNITION.end],
  ['passage along the axon', phaseRange(neuronAnatomy, 'axon'), PASSAGE.start, PASSAGE.end],
  ['release from the terminals', phaseRange(neuronAnatomy, 'terminals'), DELIVERY.start, ARRIVALS[0] + RELEASE_SECONDS],
  ['impulse', phaseRange(synapse, 'arrival'), synapseModel.IMPULSE.start, phaseRange(synapse, 'arrival').end],
  ['Ca²⁺', phaseRange(synapse, 'calcium'), synapseModel.CALCIUM_OPENS, synapseModel.CALCIUM_DEPARTURES.at(-1)! + synapseModel.CALCIUM_SECONDS],
  ['vesicles', phaseRange(synapse, 'release'), Math.min(...synapseModel.RELEASE_TIMES), Math.max(...synapseModel.RELEASE_TIMES) + 2.5],
  ['docking', phaseRange(synapse, 'binding'), synapseModel.DOCKING.flat()[0]!, Math.max(...synapseModel.DOCKING.flat()) + synapseModel.DOCKING_SECONDS],
  ['Na⁺', phaseRange(synapse, 'response'), synapseModel.RECEPTORS_OPEN, synapseModel.SODIUM_DEPARTURES.at(-1)! + synapseModel.SODIUM_SECONDS],
  ['clearing up', phaseRange(synapse, 'cleanup'), synapseModel.LETTING_GO, synapseModel.CLEARING.end + synapseModel.CLEARING_SECONDS],
  ...(['single', 'summation', 'inhibition', 'balance'] as const).map(inputRow),
  ['action potential', phaseRange(excitationInhibition, 'spike'), sum.SPIKE_TIME, sum.SPIKE_TIME + sum.JOURNEY.end],
  ['bare axon', phaseRange(myelin, 'bare'), RUNS.bare[0]!.launch, RUNS.bare[0]!.launch + RUNS.bare[0]!.seconds],
  ['myelinated axon', phaseRange(myelin, 'jumping'), RUNS.wrapped[0]!.launch, RUNS.wrapped[0]!.launch + RUNS.wrapped[0]!.seconds],
  ['race', phaseRange(myelin, 'race'), RUNS.bare[1]!.launch, RUNS.bare[1]!.launch + RUNS.bare[1]!.seconds],
  ['speeds', phaseRange(myelin, 'speeds'), RUNS.bare[2]!.launch, RUNS.bare[2]!.launch + RUNS.bare[2]!.seconds],
  ['one signal', phaseRange(ltpLtd, 'before'), ...response('before')],
  ['burst', phaseRange(ltpLtd, 'strong'), plasticity.BURST[0]!, plasticity.CALCIUM_ENTRIES.filter((time) => time < phaseRange(ltpLtd, 'strong').end).at(-1)! + 1.3],
  ['more receptors', phaseRange(ltpLtd, 'insertion'), plasticity.INSERTION.start, plasticity.INSERTION.end],
  ['after LTP', phaseRange(ltpLtd, 'stronger'), ...response('potentiated')],
  ['slow signals', phaseRange(ltpLtd, 'weak'), plasticity.SLOW[0]!, plasticity.SLOW.at(-1)! + 1],
  ['after LTD', phaseRange(ltpLtd, 'weaker'), ...response('depressed')],
  ...(['hebb', 'before', 'after', 'variety'] as const).map(pairRow),
  ...(['baseline', 'surprise', 'learning', 'predicted', 'omission'] as const).map((id, index): Row => {
    const { start, seconds, oneByOne, trials } = dopamine.BLOCKS[index]!;
    return [`trials, ${id}`, phaseRange(dopaminePredictionError, id), start, start + seconds * (oneByOne ? trials.length : 1)];
  }),
  ['comparison', phaseRange(dopaminePredictionError, 'error'), dopamine.COMPARISON[0]!.start, dopamine.COMPARISON.at(-1)!.end],
  ['wave', rhythmOf('spread'), wave[0]!.time, wave.at(-1)!.time + network.TRAVEL],
  ['inhibition', rhythmOf('brake'), answers[0]!.time, answers.at(-1)!.time],
  ['types appearing', phaseRange(neuronTypes, 'lineup'), types.APPEARING.start, types.APPEARING.end],
  ['sensory signal', phaseRange(neuronTypes, 'sensory'), types.SENSORY_RUNS[0].start, types.SENSORY_RUNS[0].end],
  ['motor signal and twitch', phaseRange(neuronTypes, 'motor'), types.MOTOR_RUNS[0].gather.start, types.TWITCHES[0].end],
  ['interneuron loop', phaseRange(neuronTypes, 'interneuron'), types.INTERNEURON_RUNS[0].start, types.INTERNEURON_RUNS[3].end],
  ['pyramidal signal', phaseRange(neuronTypes, 'pyramidal'), types.FAMOUS_RUNS.pyramidal.gather.start, types.FAMOUS_RUNS.pyramidal.out.end],
  ['purkinje signal and turn', phaseRange(neuronTypes, 'purkinje'), types.FAMOUS_RUNS.purkinje.gather.start, types.TURNING.back.end],
  ['chain signal', phaseRange(neuronTypes, 'chain'), types.SENSORY_RUNS[1].start, types.TWITCHES[1].end],
  ['reflex stimulus', phaseRange(reflexArc, 'stimulus'), reflex.STIMULUS.start, reflex.STIMULUS.end],
  ['reflex sensory entry', phaseRange(reflexArc, 'spinal-entry'), reflex.SENSORY_TRIP.start, reflex.SENSORY_TRIP.end],
  ['reflex relay', phaseRange(reflexArc, 'relay'), reflex.RELAY.start, reflex.RELAY.end],
  ['reflex withdraw', phaseRange(reflexArc, 'withdraw'), reflex.MOTOR_TRIP.start, reflex.WITHDRAW.end],
  ['reflex pain later', phaseRange(reflexArc, 'pain-later'), reflex.PAIN_TRIP.start, reflex.BRAIN_PAIN.end],
  ['reflex modulation', phaseRange(reflexArc, 'modulation'), reflex.MODULATION_TRIP.start, reflex.MODULATION_EFFECT.end],
  // Every step of every lesson on the 3D brain: from the first light or signal to the last.
  ...BRAIN_STORIES.flatMap(({ scene, story }) => {
    const play = playStory(scene, story);
    return scene.phases.map(({ id }): Row => {
      const { first, last } = play.eventsOf(id);
      return [`${scene.id}, ${id}`, phaseRange(scene, id), first, last];
    });
  }),
  ['glia overview', phaseRange(glia, 'overview'), gliaModel.OVERVIEW_REVEAL.start, gliaModel.OVERVIEW_REVEAL.end],
  ['oligodendrocyte wrapping', phaseRange(glia, 'oligodendrocyte'), gliaModel.OLIGO_WRAP.start, gliaModel.OLIGO_WRAP.end],
  ['astrocyte nutrients', phaseRange(glia, 'astrocyte'), gliaModel.NUTRIENT_FLOW.start, gliaModel.NUTRIENT_FLOW.end],
  ['astrocyte synapse wrap', phaseRange(glia, 'synapse-wrap'), gliaModel.SYNAPSE_WRAP.start, gliaModel.SYNAPSE_WRAP.end],
  ['microglia phagocytosis', phaseRange(glia, 'microglia'), gliaModel.MICROGLIA_CLEAR.start, gliaModel.MICROGLIA_CLEAR.end],
  ['glia together', phaseRange(glia, 'together'), gliaModel.TOGETHER_SIGNAL.start, gliaModel.TOGETHER_SIGNAL.end],
];

describe('pace of the scenes', () => {
  it.each(ROWS)('%s: starts after the text could be noticed', (_, phase, first) => {
    expect(first - phase.start).toBeGreaterThanOrEqual(READING.least);
    expect(first - phase.start).toBeLessThanOrEqual(READING.most);
  });

  it.each(ROWS)('%s: goes on for most of its phase', (_, phase, _first, last) => {
    expect(phase.end - last).toBeLessThanOrEqual(LONGEST_REST);
  });

  it('keeps the AMPA receptors open for at least 1.8 seconds after a single signal', () => {
    for (const test of Object.values(plasticity.TESTS)) {
      const open = Array.from({ length: 400 }, (_, step) => test + step / 100).filter((time) => plasticity.receptorOpening(time) > 0.8);
      expect(open.length / 100).toBeGreaterThanOrEqual(1.8);
    }
  });
});

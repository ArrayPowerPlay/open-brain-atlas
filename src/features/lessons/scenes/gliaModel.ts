/**
 * Scientific timing for the "Glia" scene, shared by the 3D stage and the SVG fallback.
 * Every main event starts 1.8 s after the step text appears and ends 1.2–1.5 s before the step closes.
 */
import { glia, phaseRange } from '../../../data/lessons/index.ts';

/** A stretch of scene time in seconds. */
export interface Stretch {
  start: number;
  end: number;
}

const phase = (id: (typeof glia.phases)[number]['id']) => phaseRange(glia, id);

const overview = phase('overview');
const oligo = phase('oligodendrocyte');
const astro = phase('astrocyte');
const wrap = phase('synapse-wrap');
const micro = phase('microglia');
const together = phase('together');

/** Glia brighten around the dimmed neuron during the opening step. */
export const OVERVIEW_REVEAL: Stretch = { start: overview.start + 1.8, end: overview.end - 1.2 };

/** Oligodendrocyte sends wrapping waves along its arms onto three myelin sheaths. */
export const OLIGO_WRAP: Stretch = { start: oligo.start + 1.8, end: oligo.end - 1.4 };

/** Nutrients travel from blood vessel through the astrocyte to the neuron. */
export const NUTRIENT_FLOW: Stretch = { start: astro.start + 1.8, end: astro.end - 1.5 };

/** Excess potassium ions leave the active axon and enter the astrocyte. */
export const POTASSIUM_CLEAR: Stretch = { start: astro.start + 2.2, end: astro.end - 1.5 };

/** Astrocyte arms hug the synapse and pick up escaping neurotransmitter. */
export const SYNAPSE_WRAP: Stretch = { start: wrap.start + 1.8, end: wrap.end - 1.5 };

/** Microglia extends its branches, approaches cell debris, and engulfs it. */
export const MICROGLIA_CLEAR: Stretch = { start: micro.start + 1.8, end: micro.end - 1.5 };

/** Final combined action: neuron sends a warm signal along the wrapped axon to the synapse. */
export const TOGETHER_SIGNAL: Stretch = { start: together.start + 1.8, end: together.end - 1.5 };

/** K⁺ clearance in the final step starts only after the signal passes the bare axon stretch (along ~6.75 / 11). */
export const TOGETHER_K_WINDOW: Stretch = {
  start: TOGETHER_SIGNAL.start + (TOGETHER_SIGNAL.end - TOGETHER_SIGNAL.start) * 0.68,
  end: together.end - 0.1,
};

/** Neurotransmitter spillover in the final step starts only after the signal reaches the synapse (along ~9.18 / 11). */
export const TOGETHER_SPILLOVER_WINDOW: Stretch = {
  start: TOGETHER_SIGNAL.start + (TOGETHER_SIGNAL.end - TOGETHER_SIGNAL.start) * 0.89,
  end: together.end - 0.1,
};

/** Number of nutrient beads flowing through the astrocyte in the astrocyte step. */
export const NUTRIENT_COUNT = 8;

/** Number of K⁺ beads cleared from the axon into the astrocyte. */
export const POTASSIUM_COUNT = 6;

/** Number of neurotransmitter spillover beads cleared at the wrapped synapse. */
export const SPILLOVER_COUNT = 6;

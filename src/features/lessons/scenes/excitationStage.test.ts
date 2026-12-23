/**
 * Tests for the 3D view of excitation and inhibition: labels end on the thing they name and keep clear of the graph,
 * everything moves evenly, the light agrees with the voltage in the graph, and the inputs touch the cell.
 */
import { Raycaster, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { excitationInhibition, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import {
  anchorAt, cameraAt, chargeAt, excitationModel, graphHeight, GRAPH_BREAK, impulseAt, inputSignalAt, LABEL_IDS, labelStrength, PANEL_SHARE, partAt, SIDES, wavesAt,
} from './excitationStage.ts';
import { ARRIVALS, SPIKE_TIME, THRESHOLD, voltage } from './summationModel.ts';

const DURATION = sceneDuration(excitationInhibition);
const MOMENTS = Array.from({ length: 91 }, (_, step) => (DURATION * step) / 90);
/** Every moment at 60 pictures per second. */
const FRAMES = Array.from({ length: Math.floor(DURATION * 60) }, (_, frame) => frame / 60);

/** Returns the largest step of a value between two pictures, and the largest change of that step. */
function unevenness(valueAt: (time: number) => number) {
  const values = FRAMES.map(valueAt);
  const steps = values.slice(1).map((value, index) => value - values[index]!);
  return {
    step: Math.max(...steps.map(Math.abs)),
    jerk: Math.max(...steps.slice(1).map((step, index) => Math.abs(step - steps[index]!))),
  };
}

describe.each([
  ['wide', false, 960, 480],
  ['extra wide', false, 1090, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
  ['sideways', true, 400, 320],
  ['tablet', true, 768, 480],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  it('end on the thing they name, inside the picture and clear of the graph', () => {
    const model = excitationModel(compact ? 'light' : 'full');
    const camera = createCamera();
    const wrong = new Set<string>();
    const free = width * (1 - PANEL_SHARE[compact ? 'compact' : 'wide']);
    let seen = 0;
    for (const time of MOMENTS) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      const shown = LABEL_IDS.filter((id) => labelStrength(id, time) > 0.2);
      const requests = shown.map((id) => {
        seen += 1;
        const target = project(anchorAt(model, id, compact), camera, { width, height });
        if (target.x < 6 || target.y < 6 || target.x > free - 6 || target.y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((target.x / width) * 2 - 1, 1 - (target.y / height) * 2), camera);
        const part = partAt(model, ray, compact);
        const expected = id === 'trigger' ? 'hillock' : id === 'fires' || id === 'silent' ? 'axon' : id;
        if (part !== expected) wrong.add(`${id} ends on ${part} at ${time.toFixed(1)} s`);
        // Widths of the longer language, a little generous.
        const { en, vi } = excitationInhibition.labels[id];
        return { id, side: SIDES[compact ? 'compact' : 'wide'][id], target, width: Math.max(en.length, vi.length) * (compact ? 7.4 : 8.6) + 20, height: 26 };
      });
      for (const label of placeLabels(requests, { width, height, reserved: 48 })) {
        if (label.x + label.width / 2 > free) wrong.add(`${label.id} runs under the graph at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong]).toEqual([]);
    expect(seen).toBeGreaterThan(80);
  }, 30_000);
});

describe('motion', () => {
  it('moves the camera evenly', () => {
    for (const compact of [false, true]) {
      for (const pick of [0, 1, 2, 3, 4, 5]) {
        const { jerk } = unevenness((time) => {
          const { look, azimuth, elevation, distance } = cameraAt(time, 2, compact);
          return [...look, azimuth * 8, elevation * 8, distance / 3][pick]!;
        });
        expect(jerk).toBeLessThan(0.004);
      }
    }
  });

  it('changes every light evenly, without a jump in brightness or speed', () => {
    const { reach } = excitationModel('light');
    const lights: Record<string, (time: number) => number> = {
      warm: (time) => chargeAt(time).warm,
      cold: (time) => chargeAt(time).cold,
      'impulse strength': (time) => impulseAt(time, reach.terminals)?.strength ?? 0,
    };
    for (const input of [0, 1, 2, 3]) {
      lights[`strength of signal ${input}`] = (time) => inputSignalAt(input, time)?.strength ?? 0;
      lights[`wave ${input}`] = (time) => wavesAt(time)[input]!.crest;
      lights[`glow ${input}`] = (time) => wavesAt(time)[input]!.glow;
    }
    for (const [name, valueAt] of Object.entries(lights)) {
      const { step, jerk } = unevenness(valueAt);
      expect(step, name).toBeLessThan(0.12);
      expect(jerk, name).toBeLessThan(0.035);
    }
  });

  it('moves signals only forwards and evenly while they can be seen', () => {
    const { reach } = excitationModel('light');
    for (const signalAt of [...[0, 1, 2, 3].map((input) => (time: number) => inputSignalAt(input, time)), (time: number) => impulseAt(time, reach.terminals)]) {
      let compared = 0;
      for (const time of FRAMES) {
        const [first, second, third] = [0, 1, 2].map((frame) => signalAt(time + frame / 60));
        if (!first || !second || !third) continue;
        compared += 1;
        expect(second.at - first.at).toBeGreaterThanOrEqual(0);
        expect(Math.abs(third.at - 2 * second.at + first.at)).toBeLessThan(0.02);
      }
      expect(compared).toBeGreaterThan(60);
    }
  });
});

describe('light and voltage tell the same story', () => {
  it('is warm above rest and cold only while an inhibitory signal holds the voltage down', () => {
    for (const time of MOMENTS) {
      const { warm, cold } = chargeAt(time);
      if (voltage(time) > -65) expect(warm).toBeGreaterThan(0.2);
      if (voltage(time) < -73 && time > phaseRange(excitationInhibition, 'inhibition').start) expect(cold).toBeGreaterThan(0.2);
      if (time < phaseRange(excitationInhibition, 'inhibition').start) expect(cold).toBe(0);
    }
  });

  it('starts a wave at the contact when a signal arrives, and an impulse only when the neuron fires', () => {
    for (const { input, time } of ARRIVALS) {
      expect(wavesAt(time - 0.05)[input]!.crest).toBe(0);
      expect(wavesAt(time + 0.4)[input]!.crest).toBeGreaterThan(0.5);
    }
    const travelling = FRAMES.filter((time) => impulseAt(time, 10));
    expect(travelling[0]).toBeCloseTo(SPIKE_TIME, 1);
    expect(travelling.at(-1)!).toBeLessThan(phaseRange(excitationInhibition, 'inhibition').start);
  });
});

describe('scale of the graph', () => {
  it('always rises, runs from the bottom to the top, and gives the small steps below the threshold room to be seen', () => {
    for (let value = -92; value < 36; value += 1) expect(graphHeight(value + 1)).toBeGreaterThan(graphHeight(value));
    expect(graphHeight(-92)).toBeCloseTo(0);
    expect(graphHeight(36)).toBeCloseTo(1);
    // One signal must lift the line by a share that the eye notices even in the low graph of a phone.
    expect(graphHeight(-65) - graphHeight(-70)).toBeGreaterThan(0.065);
    expect(GRAPH_BREAK).toBeGreaterThan(THRESHOLD);
  });
});

describe('shape', () => {
  it('leaves a narrow cleft between every ending and the cell', () => {
    const model = excitationModel('full');
    for (const { surface, face } of model.contacts) {
      const gap = new Vector3(...surface).distanceTo(new Vector3(...face));
      expect(gap).toBeGreaterThan(0.03);
      expect(gap).toBeLessThan(0.2);
    }
  });

  it.each([['full', 220_000], ['light', 110_000]] as const)('stays within the budget of triangles (%s)', (detail, most) => {
    const { cell, limbs, myelin, inputs } = excitationModel(detail);
    // The cell is drawn as depth, glass and halo, myelin as glass and halo, inputs as depth, glass and halo.
    const drawn = (cell.index!.count * 2 + limbs + myelin.index!.count * 2 + (inputs.excitatory.index!.count + inputs.inhibitory.index!.count) * 3) / 3;
    // Nucleus, far neurons, dust and lights take about 28,000 more, as counted in the browser.
    expect(drawn).toBeLessThan(most - 28_000);
  });
});

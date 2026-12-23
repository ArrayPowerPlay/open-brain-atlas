/**
 * Tests for the 3D view of the neuron: at every moment, each leader line ends on the part that its label names.
 */
import { Raycaster, Vector2 } from 'three';
import { describe, expect, it } from 'vitest';
import { neuronAnatomy, sceneDuration } from '../../../data/lessons/index.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { anatomyModel, cameraAt, labelStrength, partAt, type LabelId } from './anatomyStage.ts';

const LABELS = Object.keys(neuronAnatomy.labels) as LabelId[];
const MOMENTS = Array.from({ length: 91 }, (_, step) => (sceneDuration(neuronAnatomy) * step) / 90);

describe.each([
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
  ['sideways', true, 400, 320],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  it('end on the thing they name, inside the picture', () => {
    const model = anatomyModel(compact ? 'light' : 'full');
    const camera = createCamera();
    const wrong = new Set<string>();
    let seen = 0;
    for (const time of MOMENTS) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      for (const id of LABELS) {
        if (labelStrength(id, time) < 0.2) continue;
        seen += 1;
        const { x, y } = project(model.anchors[id], camera, { width, height });
        if (x < 6 || y < 6 || x > width - 6 || y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const part = partAt(model, ray, id === 'nucleus');
        if (part !== id) wrong.add(`${id} ends on ${part} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong]).toEqual([]);
    expect(seen).toBeGreaterThan(60);
  }, 30_000); // Hundreds of rays against the full model: seconds of pure computing on a busy machine.
});

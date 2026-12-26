/**
 * Tests for the labels in the picture of "Stimulate a neuron": they end on the input they name, and the words cover neither
 * the myelin nor the graph, on every size of the picture and while the camera sways.
 */
import { Mesh, MeshBasicMaterial, Raycaster, Vector2 } from 'three';
import { describe, expect, it } from 'vitest';
import { excitationModel, PANEL_SHARE, partAt, TURN } from '../../lessons/scenes/excitationStage.ts';
import { placeLabels } from '../../lessons/stage3d/labelLayout.ts';
import { createCamera, placeCamera, project } from '../../lessons/stage3d/projection.ts';
import { anchorsOf, CAMERAS, LABELS, SIDES } from './view.ts';

/** Sizes of the words in pixels, as measured in the page. */
const WORDS = {
  wide: { height: 28, en: { excitatory: 105, inhibitory: 97 }, vi: { excitatory: 103, inhibitory: 79 } },
  compact: { height: 25, en: { excitatory: 90, inhibitory: 82 }, vi: { excitatory: 85, inhibitory: 64 } },
};

describe.each([
  ['wide', false, 888, 516],
  ['phone', true, 390, 456],
  ['low phone', true, 390, 300],
  ['small phone', true, 320, 240],
  ['sideways', true, 452, 260],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  it.each(['en', 'vi'] as const)('stay clear of the myelin and the graph in %s', (language) => {
    const layout = compact ? 'compact' : 'wide';
    const model = excitationModel(compact ? 'light' : 'full');
    const myelin = new Mesh(model.myelin, new MeshBasicMaterial());
    myelin.rotation.z = compact ? TURN : 0;
    myelin.updateMatrixWorld();
    const camera = createCamera();
    const ray = new Raycaster();
    /** Aims at a pixel of the picture. */
    const aim = (x: number, y: number) => ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    const wrong = new Set<string>();
    for (let time = 0; time < 60; time += 6) {
      placeCamera(camera, CAMERAS[layout](time, width / height), width / height);
      const requests = LABELS.map((id) => {
        const target = project(anchorsOf(model, compact)[id], camera, { width, height });
        aim(target.x, target.y);
        const part = partAt(model, ray, compact);
        if (part !== id) wrong.add(`${id} ends on ${part}`);
        return { id, side: SIDES[id], target, ...WORDS[layout], width: WORDS[layout][language][id] };
      });
      const placed = placeLabels(requests, { width, height, reserved: 48 });
      expect(placed).toHaveLength(LABELS.length);
      for (const label of placed) {
        if (label.x + label.width / 2 > width * (1 - PANEL_SHARE[layout])) wrong.add(`${label.id} runs under the graph`);
        for (let x = label.x - label.width / 2; x <= label.x + label.width / 2; x += 3) {
          for (let y = label.y - label.height / 2; y <= label.y + label.height / 2; y += 3) {
            aim(x, y);
            if (ray.intersectObject(myelin).length > 0) wrong.add(`${label.id} covers the myelin`);
          }
        }
      }
    }
    expect([...wrong]).toEqual([]);
  }, 30_000);
});

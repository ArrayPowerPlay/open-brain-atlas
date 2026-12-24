/**
 * Tests that the axon of the picture can really change: the shaders still have the lines that changingFibre.ts extends.
 */
import { Color, type ShaderMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { createDepthMaterial, createLights } from '../../lessons/stage3d/glowMaterials.ts';
import { createFibreMaterials } from '../../lessons/scenes/MyelinStage.tsx';
import type { StagePalette } from '../../lessons/stage3d/palette.ts';
import { addChange, createChange } from './changingFibre.ts';
import { isVerticalFrame } from './ConductionStage.tsx';

const color = new Color('white');
/** Colours do not matter here. */
const palette = new Proxy({}, { get: (_, name) => (name === 'glowing' ? true : color) }) as StagePalette;

describe('an axon that changes', () => {
  it('shares its thickness between the glass, the halo and the depth', () => {
    const change = createChange();
    const { depth, cell, halo } = createFibreMaterials(createLights(), createLights(), palette);
    for (const material of [depth, cell, halo] as ShaderMaterial[]) {
      addChange(material, change);
      expect(material.uniforms.fibreGrowth).toBe(change.growth);
      expect(material.vertexShader).toContain('aura * growthAt(along) + aura * swell');
    }
  });

  it('fades pieces of myelin in and out', () => {
    const change = createChange();
    const { myelin, myelinHalo } = createFibreMaterials(createLights(), createLights(), palette);
    for (const material of [myelin, myelinHalo] as ShaderMaterial[]) {
      addChange(material, change, true);
      expect(material.uniforms.pieces).toBe(change.pieces);
      expect(material.fragmentShader).toContain('gl_FragColor *= presenceAt(vAlong, vLane);');
    }
  });

  it('refuses a shader that it does not know', () => {
    const material = createDepthMaterial();
    material.vertexShader = 'void main() {}';
    expect(() => addChange(material, createChange())).toThrow(/shader has changed/);
  });

  it('uses vertical axons only for portrait compact frames, not landscape phones', () => {
    expect(isVerticalFrame(false, 1440, 900)).toBe(false);
    expect(isVerticalFrame(true, 390, 844)).toBe(true);
    expect(isVerticalFrame(true, 740, 360)).toBe(false);
  });
});

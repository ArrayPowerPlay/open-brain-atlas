/**
 * Tests for what the 3D brain finds out about the graphics of this browser.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Pretends that the browser has WebGL 2, drawn by the given renderer. Null hides its unmasked name. */
function fakeWebGL(renderer: string, unmasked: string | null = renderer) {
  const names: Record<number, string | null> = { 1: renderer, 2: unmasked };
  const context = {
    RENDERER: 1,
    getExtension: (name: string) => (name === 'WEBGL_debug_renderer_info' && unmasked !== null ? { UNMASKED_RENDERER_WEBGL: 2 } : null),
    getParameter: (key: number) => names[key],
  };
  return vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as RenderingContext);
}

/** Loads a fresh copy, because the answers are remembered. */
const load = () => import('./webgl.ts');

beforeEach(() => vi.resetModules());
afterEach(() => vi.restoreAllMocks());

describe('drawsInSoftware', () => {
  it.each([
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
    'ANGLE (Mesa, llvmpipe (LLVM 15.0.7, 256 bits), OpenGL 4.5)',
    'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)',
  ])('recognises %s', async (name) => {
    fakeWebGL('WebKit WebGL', name);
    expect((await load()).drawsInSoftware()).toBe(true);
  });

  it.each(['ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL 4.6)', 'Apple GPU', 'Adreno (TM) 740'])(
    'leaves %s alone',
    async (name) => {
      fakeWebGL('WebKit WebGL', name);
      expect((await load()).drawsInSoftware()).toBe(false);
    },
  );

  it('uses the plain name where the browser keeps the other one to itself', async () => {
    fakeWebGL('llvmpipe, or similar', null);
    expect((await load()).drawsInSoftware()).toBe(true);
  });

  it('says no when nothing is known, and asks only once', async () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { drawsInSoftware, supportsWebGL } = await load();
    expect(supportsWebGL()).toBe(false);
    expect(drawsInSoftware()).toBe(false);
    expect(getContext).toHaveBeenCalledTimes(1);
  });
});

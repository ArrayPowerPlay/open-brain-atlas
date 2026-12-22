/**
 * The two materials of a brain mesh: a matte solid one, and a clear glass one that shows what lies behind.
 */
import { FrontSide, MeshBasicMaterial, MeshStandardMaterial } from 'three';

/** Matte, slightly soft surface. `vertexColors` turns on the baked shading of the grooves. */
const SURFACE = { roughness: 0.62, metalness: 0, vertexColors: true, side: FrontSide } as const;

/** Creates the solid material. */
export function createSolidMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial(SURFACE);
}

/** A glass material and the value that blends it from clear glass (0) to a solid look (1). */
export interface GlassMaterial {
  material: MeshStandardMaterial;
  solidity: { value: number };
}

/**
 * Creates the glass material: almost clear where it faces the viewer, denser towards the outline, so the
 * folds of the brain stay readable. `faceAlpha` is the opacity of parts that face the viewer.
 */
export function createGlassMaterial(faceAlpha: number): GlassMaterial {
  const material = new MeshStandardMaterial({ ...SURFACE, transparent: true, depthWrite: false });
  const solidity = { value: 1 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.solidity = solidity;
    shader.uniforms.faceAlpha = { value: faceAlpha };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float solidity;\nuniform float faceAlpha;')
      .replace(
        '#include <opaque_fragment>',
        `float edge = 1.0 - abs(dot(normalize(vViewPosition), normal));
        float glassAlpha = faceAlpha + (0.6 - faceAlpha) * edge * edge * edge;
        diffuseColor.a *= mix(glassAlpha, 1.0, solidity);
        #include <opaque_fragment>`,
      );
  };
  return { material, solidity };
}

/**
 * Creates the invisible material that is drawn just before a glass mesh. It fills the depth buffer, so only
 * the nearest glass surface shows and the picture does not depend on the drawing order of triangles.
 */
export function createDepthMaterial(): MeshBasicMaterial {
  return new MeshBasicMaterial({
    colorWrite: false,
    transparent: true,
    side: FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
}

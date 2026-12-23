/**
 * Finds out how this browser can draw the 3D brain: whether it can at all, and whether it has a graphics card for it.
 * Kept apart from Three.js, so nothing heavy is downloaded when it cannot.
 */

/** Names of renderers that draw on the processor, as SwiftShader in Chrome, llvmpipe on Linux and WARP on Windows do. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

interface Graphics {
  /** WebGL 2 works here. */
  supported: boolean;
  /** There is no graphics card, or the browser does not use it. */
  software: boolean;
}

let known: Graphics | undefined;

/** Returns the names of the renderer. Some browsers put the real one only into an extension. */
function rendererNames(context: WebGL2RenderingContext): string {
  const info = context.getExtension('WEBGL_debug_renderer_info');
  const keys = [context.RENDERER, ...(info ? [info.UNMASKED_RENDERER_WEBGL] : [])];
  return keys.map((key) => String(context.getParameter(key))).join(' ');
}

/** Tries WebGL out once and remembers the answer. */
function inspect(): Graphics {
  if (known) return known;
  known = { supported: false, software: false };
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    if (context) {
      known.supported = true;
      known.software = SOFTWARE_RENDERER.test(rendererNames(context));
      // Browsers allow only a few live contexts, so give this one back.
      context.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    // What was found out before the error stays.
  }
  return known;
}

/** Returns true when WebGL 2 works here. */
export function supportsWebGL(): boolean {
  return inspect().supported;
}

/** Returns true when WebGL draws on the processor, which is many times slower than a graphics card. */
export function drawsInSoftware(): boolean {
  return inspect().software;
}

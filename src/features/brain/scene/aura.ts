/**
 * The soft light around a chosen region, made of many faint round glows spread over its surface. It looks like the bloom
 * of a camera, but costs one draw call and no extra pass over the whole picture.
 */
import { Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';

/** Most glows drawn at once. */
const GLOWS = 48;

const VERTEX = /* glsl */ `
attribute vec3 place;
uniform float size;
uniform float behind;
varying vec2 vPlace;
void main() {
  vec4 here = modelViewMatrix * vec4(place, 1.0);
  here.xy += position.xy * size * length(modelMatrix[0].xyz);
  gl_Position = projectionMatrix * here;
  // Behind everything else, although it is drawn after the solid parts.
  if (behind > 0.5) gl_Position.z = gl_Position.w * 0.99999;
  vPlace = position.xy;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 color;
uniform float strength;
varying vec2 vPlace;
void main() {
  float away = dot(vPlace, vPlace);
  if (away > 1.0) discard;
  float alpha = strength * (1.0 - away) * (1.0 - away);
  gl_FragColor = vec4(color * alpha, alpha);
}`;

/** Controls the glow. Add `mesh` to a scene. */
export class Aura {
  readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  private readonly places = new InstancedBufferAttribute(new Float32Array(GLOWS * 3), 3);
  private readonly uniforms = { color: { value: new Vector3() }, strength: { value: 0 }, size: { value: 0.2 }, behind: { value: 0 } };

  /** Shines through everything, or with `behind` only around the outline of what is in front of it. */
  constructor(renderOrder: number, behind = false) {
    this.uniforms.behind.value = behind ? 1 : 0;
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
    geometry.setIndex([0, 1, 2, 2, 1, 3]);
    geometry.setAttribute('place', this.places);
    this.mesh = new Mesh(
      geometry,
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: this.uniforms,
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: false,
        depthTest: behind,
      }),
    );
    this.mesh.renderOrder = renderOrder;
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** Moves the glow to points spread over a surface. `size` is the radius of one glow. */
  setPlaces(points: readonly Vector3[], size: number) {
    const step = Math.max(points.length / GLOWS, 1);
    const count = Math.min(points.length, GLOWS);
    for (let index = 0; index < count; index += 1) {
      const point = points[Math.floor(index * step)];
      if (point) this.places.setXYZ(index, point.x, point.y, point.z);
    }
    this.places.needsUpdate = true;
    this.mesh.geometry.instanceCount = count;
    this.uniforms.size.value = size;
  }

  /** Sets colour (as the screen shows it) and total strength; 0 hides the glow. */
  setLight(color: Vector3, strength: number) {
    this.uniforms.color.value.copy(color);
    this.uniforms.strength.value = strength;
    this.mesh.visible = strength > 0;
  }

  /** Frees everything on the graphics card. */
  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

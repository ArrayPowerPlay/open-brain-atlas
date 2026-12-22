/**
 * The brain model on screen: one entry per mesh with its materials, smooth changes between looks, and
 * fast picking. Plain Three.js without React, so that a change of look never re-renders components.
 */
import {
  Box3,
  Color,
  DoubleSide,
  FrontSide,
  Group,
  Mesh,
  Vector3,
  type BufferGeometry,
  type MeshStandardMaterial,
  type Object3D,
  type Raycaster,
} from 'three';
import { acceleratedRaycast, MeshBVH } from 'three-mesh-bvh';
import { getRegion, getRegionMeshes, REGION_NAMES, type RegionId } from '../../../data/regions/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import { createDepthMaterial, createGlassMaterial, createSolidMaterial, type GlassMaterial } from './glassMaterial.ts';
import { getMeshLook, MESH_IDS, regionOfMesh, type MeshLook, type SceneView } from './meshLook.ts';

/** How quickly looks change, per second. Higher is faster; about 0.5 s in total. */
const FADE_SPEED = 9;
/** Differences below this are finished at once. */
const CLOSE_ENOUGH = 0.004;
/** Colour of hovered and highlighted regions in the neutral palette. */
const ACCENT_TOKEN = '--color-accent';
/** Extra light on hovered and selected regions, as a share of their own colour. */
const GLOW = { none: 0, hovered: 0.2, selected: 0.08 } as const;

/** The parts of a look that change gradually, all from 0 to 1. */
interface Levels {
  opacity: number;
  solidity: number;
  mute: number;
  accent: number;
  glow: number;
}

/** One mesh of the model with everything needed to draw it. */
interface Part {
  id: string;
  mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  depthMesh: Mesh;
  solid: MeshStandardMaterial;
  glass: GlassMaterial;
  look: MeshLook;
  current: Levels;
  color: Color;
  accentColor: Color;
  mutedColor: Color;
}

/** Translates a look into the levels that the fade moves towards. */
function levelsOf(look: MeshLook): Levels {
  return {
    opacity: look.visible ? 1 : 0,
    solidity: look.solid ? 1 : look.lit === 'hovered' ? 0.35 : 0,
    // A hovered region gets part of its colour back.
    mute: !look.muted ? 0 : look.lit === 'hovered' ? 0.35 : 1,
    accent: look.accented ? 1 : 0,
    glow: GLOW[look.lit],
  };
}

/** What a ray met first: the region, or null for tissue shown only for context, and the place. */
export interface Hit {
  region: RegionId | null;
  point: Vector3;
}

/** How many points of the surface are enough to know its outline. */
const OUTLINE_POINTS = 1500;

/** Runs a task when the browser has nothing better to do. Returns a function that cancels it. */
function whenIdle(task: () => void): () => void {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback !== 'function') {
    const timer = window.setTimeout(task, 50);
    return () => window.clearTimeout(timer);
  }
  const handle = window.requestIdleCallback(task, { timeout: 1000 });
  return () => window.cancelIdleCallback(handle);
}

/** Controls all meshes of the brain. Add `group` to a scene and call `tick` once per frame. */
export class BrainModel {
  readonly group = new Group();
  private readonly parts: Part[];
  private cancelIdle: () => void = () => undefined;

  /** Builds the meshes from a loaded GLB. The source is not changed, so it can be reused. */
  constructor(source: Object3D, view: SceneView) {
    source.updateMatrixWorld(true);
    this.parts = MESH_IDS.map((id) => {
      const original = source.getObjectByName(id);
      if (!(original instanceof Mesh)) throw new Error(`The brain model has no mesh named "${id}"`);
      return this.createPart(id, original as Mesh<BufferGeometry>, getMeshLook(id, view));
    });
    this.updateColors();
  }

  /** Creates one part at the place of the original mesh, already showing its first look. */
  private createPart(id: string, original: Mesh<BufferGeometry>, look: MeshLook): Part {
    const solid = createSolidMaterial();
    const glass = createGlassMaterial(look.tier === 1 ? 0.2 : 0.07);
    const mesh = new Mesh<BufferGeometry, MeshStandardMaterial>(original.geometry, solid);
    const depthMesh = new Mesh(original.geometry, createDepthMaterial());
    // Glass is drawn from the inside out: first the deep structures, then the shell around them.
    depthMesh.renderOrder = look.tier === 1 ? 1 : 3;
    for (const object of [mesh, depthMesh]) {
      object.matrixAutoUpdate = false;
      object.matrix.copy(original.matrixWorld);
      this.group.add(object);
    }
    mesh.name = id;
    mesh.raycast = acceleratedRaycast;
    return { id, mesh, depthMesh, solid, glass, look, current: levelsOf(look), color: new Color(), accentColor: new Color(), mutedColor: new Color() };
  }

  /** Reads the colours of the current theme again. The parts of a region in `whole` get the colour of that region. */
  updateColors(whole: readonly RegionId[] = []) {
    const muted = readToken('--brain-muted');
    const whiteMatter = readToken('--brain-white-matter');
    const accent = readToken(ACCENT_TOKEN);
    for (const part of this.parts) {
      const region = regionOfMesh(part.id);
      const parent = region && getRegion(region).parent;
      const painted = parent && whole.includes(parent) ? parent : region;
      part.color.set(painted ? readToken(REGION_NAMES[painted].color) : whiteMatter);
      part.accentColor.set(region ? accent : whiteMatter);
      part.mutedColor.set(region ? muted : whiteMatter);
      this.draw(part);
    }
  }

  /** Sets the state to show. The change happens gradually, in `tick`. */
  setView(view: SceneView) {
    for (const part of this.parts) {
      const { doubleSided } = part.look;
      part.look = getMeshLook(part.id, view);
      // Not a gradual change, so `tick` would not notice it.
      if (part.look.doubleSided !== doubleSided) this.draw(part);
    }
  }

  /** Moves every fade forward by `delta` seconds. Returns true while something is still changing. */
  tick(delta: number): boolean {
    const share = 1 - Math.exp(-delta * FADE_SPEED);
    let moving = false;
    for (const part of this.parts) {
      const goal = levelsOf(part.look);
      let changed = false;
      // A muted part shows neither colour, so it can switch at once and never flashes the wrong one.
      if (part.current.mute === 1) part.current.accent = goal.accent;
      for (const key of Object.keys(goal) as (keyof Levels)[]) {
        const gap = goal[key] - part.current[key];
        if (gap === 0) continue;
        changed = true;
        part.current[key] = Math.abs(gap) < CLOSE_ENOUGH ? goal[key] : part.current[key] + gap * share;
      }
      if (changed) this.draw(part);
      moving ||= changed;
    }
    return moving;
  }

  /** Copies the current levels of a part to its meshes and materials. */
  private draw({ mesh, depthMesh, solid, glass, look, current, color, accentColor, mutedColor }: Part) {
    const isSolid = current.opacity === 1 && current.solidity === 1;
    mesh.visible = current.opacity > 0;
    depthMesh.visible = mesh.visible && !isSolid;
    mesh.material = isSolid ? solid : glass.material;
    mesh.renderOrder = isSolid ? 0 : depthMesh.renderOrder + 1;
    mesh.material.color.lerpColors(color, accentColor, current.accent).lerp(mutedColor, current.mute);
    mesh.material.emissive.copy(mesh.material.color);
    mesh.material.emissiveIntensity = current.glow;
    mesh.material.opacity = current.opacity;
    mesh.material.side = look.doubleSided ? DoubleSide : FrontSide;
    glass.solidity.value = current.solidity;
  }

  /**
   * Returns the region under a ray. What the visitor sees as solid wins over glass, and inner glass over
   * the outer shell. White matter blocks the ray, so nothing hidden behind it can be picked.
   */
  pick(raycaster: Raycaster): RegionId | null {
    return this.hit(raycaster)?.region ?? null;
  }

  /** Like `pick`, but also tells where the ray met the surface. Returns null when it met nothing. */
  hit(raycaster: Raycaster): Hit | null {
    raycaster.firstHitOnly = true;
    const visible = this.parts.filter((part) => part.look.visible);
    const groups = [
      visible.filter(({ look }) => look.solid),
      visible.filter(({ look }) => !look.solid && look.tier === 1),
      visible.filter(({ look }) => !look.solid && look.tier === 0),
    ];
    for (const group of groups) {
      const [hit] = raycaster.intersectObjects(group.map((part) => part.mesh), false);
      if (hit) return { region: regionOfMesh(hit.object.name), point: hit.point };
    }
    return null;
  }

  /** Returns points spread over everything visible but glass, to measure how much room it takes up on screen. */
  getOutline(): Vector3[] {
    const visible = this.parts.filter(({ look }) => look.visible && look.solid);
    const total = visible.reduce((sum, { mesh }) => sum + (mesh.geometry.getAttribute('position')?.count ?? 0), 0);
    const step = Math.max(Math.floor(total / OUTLINE_POINTS), 1);
    return visible.flatMap(({ mesh }) => {
      const position = mesh.geometry.getAttribute('position');
      const points: Vector3[] = [];
      for (let index = 0; index < (position?.count ?? 0); index += step) {
        points.push(new Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrix));
      }
      return points;
    });
  }

  /** Returns the box around regions and their children, or around the whole brain. */
  getBox(regions: readonly RegionId[] | null): Box3 {
    const wanted = regions ? regions.flatMap(getRegionMeshes) : MESH_IDS;
    const box = new Box3();
    for (const { id, mesh } of this.parts) {
      if (!wanted.includes(id)) continue;
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (mesh.geometry.boundingBox) box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix));
    }
    return box;
  }

  /** Returns the middle, half the diagonal and the lowest height of the box around regions or the whole brain. */
  getBounds(regions: readonly RegionId[] | null): { center: Vector3; radius: number; bottom: number } {
    const box = this.getBox(regions);
    return { center: box.getCenter(new Vector3()), radius: box.getSize(new Vector3()).length() / 2, bottom: box.min.y };
  }

  /**
   * Prepares fast picking, one mesh at a time while the browser is idle, so the page never freezes.
   * Until a mesh is ready, picking it works but is slower. `onReady` is called once all are ready.
   */
  preparePicking(onReady?: () => void) {
    const next = this.parts.find(({ mesh }) => !mesh.geometry.boundsTree);
    if (!next) {
      onReady?.();
      return;
    }
    this.cancelIdle = whenIdle(() => {
      next.mesh.geometry.boundsTree = new MeshBVH(next.mesh.geometry);
      this.preparePicking(onReady);
    });
  }

  /** Frees the materials. Geometry belongs to the loader's cache and stays for the next visit. */
  dispose() {
    this.cancelIdle();
    for (const { solid, glass, depthMesh } of this.parts) {
      solid.dispose();
      glass.material.dispose();
      (depthMesh.material as MeshStandardMaterial).dispose();
    }
  }
}

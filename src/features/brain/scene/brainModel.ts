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
import { acceleratedRaycast, MeshBVH, type MeshBVHOptions } from 'three-mesh-bvh';
import { getRegion, getRegionMeshes, REGION_NAMES, type Layer, type RegionId } from '../../../data/regions/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import type { Theme } from '../../../theme/theme.ts';
import { Aura } from './aura.ts';
import { createDepthMaterial } from './glassMaterial.ts';
import { getMeshLook, layerOfMesh, MESH_IDS, regionOfMesh, type MeshLook, type SceneView } from './meshLook.ts';
import { Spring, toShare } from './motion.ts';
import { createRandom, createSignalPaths, type Anchors } from './signalPaths.ts';
import { Signals } from './signals.ts';
import { createTissueGlass, createTissueLight, createTissueMaterial, setScreenColor, type TissueGlass } from './tissueMaterial.ts';

/** How quickly looks change (see Spring). Higher is faster; at 12, about 0.5 s in total. */
const FADE_SPEED = 12;
/** Colour of hovered and highlighted regions in the neutral palette. */
const ACCENT_TOKEN = '--color-accent';
/** What makes regions a little darker than the white matter around them, and how much of it. */
const SHADE = { token: '--brain-shadow', share: 0.45 } as const;
/** Tint of a region chosen by mistake, and how strong it is. Of glass or behind it little is seen, so it gets all. */
const MISSED = { token: '--color-wrong', bare: 0.5, behindGlass: 1 } as const;
/**
 * How much of a solid look is left of a region that has to be seen through: a selected or hovered one, or one chosen by
 * mistake inside the brain, which would get lost behind the glass around it.
 */
const VEIL = { none: 0, hovered: 0.35, selected: 0.45, missedInside: 0.5 } as const;
/** Extra light on hovered and selected regions, as a share of their own colour. */
const GLOW = { none: 0, hovered: 0.25, selected: 0.08 } as const;
/** The same for a chosen region that is seen through the glass around it, which swallows some of its light. */
const GLOW_INSIDE = 0.34;
/**
 * How much glass covers of what lies behind it: around a chosen region, in the glowing mode, and where the pointer
 * reaches through it (outer shell and deep structures). The denser it is, the better its folds can be seen.
 */
const DENSITY = { around: 0.85, glowing: 0.16, glowingAround: 0.42, shell: 0.12, inside: 0.08 } as const;
/** How much of its own colour glass has in the glowing mode, and when a region is hovered or marked. */
const TINT = { none: 0, glowing: 0.3, lit: 1 } as const;
/** Light on tissue and glass. Light shines on a dark ground; on a light one it is drawn like coloured ink. */
const LOOK_OF_THEME = {
  dark: { rimHigh: '--glow-primary', rimLow: '--glow-secondary', rim: 0.5, glassRim: 1.1, aura: 0.1, backlight: 0.36, quiet: 0.5, core: '--scene-signal-core' },
  light: { rimHigh: '--glass-rim', rimLow: '--glow-secondary', rim: 0.12, glassRim: 0.8, aura: 0.05, backlight: 0.22, quiet: 0.42, core: '--scene-signal' },
} as const;
/**
 * Drawing order. Solid meshes come first, at 0. Glass is drawn from the inside out, each mesh right after its depth, so
 * every layer has two places. A layer that is peeled off earlier comes later, so it never hides what stays, however faint
 * it is. Deep structures are the exception: they must be seen through everything else when they are chosen.
 */
const ORDER = { backlight: -1, chosen: 0.2, signals: 3, aura: 10 } as const;
const LAYER_ORDER = { deep: 1, 'brainstem-cerebellum': 4, 'white-matter': 6, cortex: 8 } as const satisfies Record<Layer, number>;
/** Radius of the light behind the brain, which is two units long. */
const BACKLIGHT_RADIUS = 1.45;
/** How quickly the light around a chosen region grows and goes out, and the one behind the brain (see Spring). */
const AURA_SPEED = { on: 7, off: 20, backlight: 7 } as const;
/** Seconds after which every fade is certainly over. */
const SETTLED = 60;
/** Places per region and half where signal paths may end, and how far they lie below the surface (share of the way). */
const ANCHORS = { count: 10, depth: 0.1 } as const;

/** The parts of a look that change gradually, all from 0 to 1. */
interface Levels {
  opacity: number;
  solidity: number;
  mute: number;
  accent: number;
  shade: number;
  missed: number;
  glow: number;
  density: number;
  tint: number;
}

const LEVELS: readonly (keyof Levels)[] = ['opacity', 'solidity', 'mute', 'accent', 'shade', 'missed', 'glow', 'density', 'tint'];

/** One mesh of the model with everything needed to draw it. */
interface Part {
  id: string;
  mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  depthMesh: Mesh;
  solid: MeshStandardMaterial;
  glass: TissueGlass;
  look: MeshLook;
  /** The levels on their way to `goal`. */
  current: Record<keyof Levels, Spring>;
  goal: Levels;
  /** Is this a chosen region that is becoming solid, or was it one and has not finished changing? See `isAhead`. */
  ahead: boolean;
  /** Is its inner side drawn as well? It stays until a chosen region has finished changing back. */
  doubleSided: boolean;
  color: Color;
  accentColor: Color;
  missedColor: Color;
  mutedColor: Color;
  shadeColor: Color;
}

/** Returns how much the glass of a mesh covers. */
function densityOf(look: MeshLook, glowing: boolean): number {
  if (look.tier === 1) return DENSITY.inside;
  if (!look.solid) return DENSITY.shell;
  if (!glowing) return DENSITY.around;
  return look.muted ? DENSITY.glowingAround : DENSITY.glowing;
}

/** Translates a look into the levels that the fade moves towards. */
function levelsOf(look: MeshLook, glowing: boolean): Levels {
  const isPlain = look.lit === 'none' && !look.missed;
  return {
    opacity: look.visible ? 1 : 0,
    solidity: look.solid && !look.glassy ? 1 : VEIL[look.missed && look.tier === 1 ? 'missedInside' : look.lit],
    // A hovered region gets part of its colour back.
    mute: !look.muted ? 0 : look.lit === 'hovered' ? 0.35 : 1,
    accent: look.accented ? 1 : 0,
    shade: look.shaded ? SHADE.share : 0,
    missed: !look.missed ? 0 : look.solid && look.tier === 0 ? MISSED.bare : MISSED.behindGlass,
    glow: look.lit === 'selected' && look.inside ? GLOW_INSIDE : GLOW[look.lit],
    density: densityOf(look, glowing),
    tint: !isPlain ? TINT.lit : glowing && !look.muted ? TINT.glowing : TINT.none,
  };
}

/**
 * Tells whether a part is drawn before all glass, like a solid one, although it is not solid at the moment. Solid parts
 * come first, so a chosen region that waited for its turn until it is solid would suddenly shine through the glass
 * around it. It therefore comes first from the start, and stays there afterwards until it has changed completely.
 */
function isAhead({ look, goal, current, ahead }: Pick<Part, 'look' | 'goal' | 'current' | 'ahead'>): boolean {
  const isChosen = look.lit === 'selected' || look.missed;
  if (isChosen && goal.solidity === 1 && goal.opacity === 1) return true;
  return ahead && (current.opacity.value !== goal.opacity || current.solidity.value !== goal.solidity);
}

/** Puts springs at rest on some levels. */
function springsAt(levels: Levels): Record<keyof Levels, Spring> {
  return Object.fromEntries(LEVELS.map((key) => [key, new Spring(levels[key])])) as Record<keyof Levels, Spring>;
}

/** What a ray met first: the region, or null for tissue shown only for context, and the place. */
export interface Hit {
  region: RegionId | null;
  point: Vector3;
}

/**
 * How many points of the surface are enough to know its outline: a few when it is measured in every frame, and many to
 * frame the picture, where a missed bump would stick out of the picture.
 */
const OUTLINE_POINTS = { moving: 1500, framing: 20_000 };

/**
 * Longest wait for an idle moment before each step of preparing shapes, in milliseconds. A lighter model is wanted because
 * the device is busy, so that one does not wait long.
 */
const PATIENCE = { first: 1000, lighter: 100 } as const;

/**
 * Leaves the order of the triangles alone, which is the fastest one for the graphics card. The type package of the
 * library does not know this option yet.
 */
const SEARCH_TREE: MeshBVHOptions & { indirect: boolean } = { indirect: true };

/** Runs a task when the browser has nothing better to do, or after `patience` milliseconds. Returns a function that cancels it. */
function whenIdle(task: () => void, patience: number): () => void {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback !== 'function') {
    const timer = window.setTimeout(task, 50);
    return () => window.clearTimeout(timer);
  }
  const handle = window.requestIdleCallback(task, { timeout: patience });
  return () => window.cancelIdleCallback(handle);
}

/** Returns the meshes of a loaded model by their names, placed in the space of the scene. Throws when one is missing. */
function findMeshes(source: Object3D): ReadonlyMap<string, Mesh<BufferGeometry>> {
  source.updateMatrixWorld(true);
  return new Map(
    MESH_IDS.map((id) => {
      const mesh = source.getObjectByName(id);
      if (!(mesh instanceof Mesh)) throw new Error(`The brain model has no mesh named "${id}"`);
      return [id, mesh as Mesh<BufferGeometry>];
    }),
  );
}

/** Controls all meshes of the brain. Add `group` to a scene and call `tick` once per frame. */
export class BrainModel {
  readonly group = new Group();
  private readonly parts: Part[];
  private readonly light = createTissueLight();
  private readonly aura = new Aura(ORDER.aura);
  /** Soft light behind the whole brain in the glowing mode, and how much of it is there already. */
  private readonly backlight = new Aura(ORDER.backlight, true);
  private readonly backlightLevel = new Spring();
  /** Made when the glowing mode is first used. */
  private signals: Signals | null = null;
  private signalShare = 1;
  private isShown = false;
  private view: SceneView;
  private theme: Theme = 'dark';
  /**
   * The region that the aura surrounds, the one it should surround, and how much of its light is there, from 0 to 1.
   * It goes out at the old place before it lights up at the new one.
   */
  private auraFor: RegionId | null = null;
  private auraWanted: RegionId | null = null;
  private readonly auraLevel = new Spring();
  private readonly auraColor = new Vector3();
  /** The moist reflections, and whether they should be there. */
  private readonly sheen = new Spring(1);
  private sheenGoal = 1;
  /** Used again in every frame. */
  private readonly quiet = new Color();
  private cancelIdle: () => void = () => undefined;

  /** Builds the meshes from a loaded GLB. The source is not changed, so it can be reused. */
  constructor(source: Object3D, view: SceneView) {
    this.view = view;
    this.parts = [...findMeshes(source)].map(([id, original]) => this.createPart(id, original, getMeshLook(id, view)));
    this.backlight.setPlaces([this.getBounds(null).center], BACKLIGHT_RADIUS);
    this.group.add(this.aura.mesh, this.backlight.mesh);
    this.updateColors('dark');
    this.setView(view);
  }

  /** Creates one part at the place of the original mesh, already showing its first look. */
  private createPart(id: string, original: Mesh<BufferGeometry>, look: MeshLook): Part {
    const solid = createTissueMaterial(this.light);
    const glass = createTissueGlass(this.light);
    const mesh = new Mesh<BufferGeometry, MeshStandardMaterial>(original.geometry, solid);
    const depthMesh = new Mesh(original.geometry, createDepthMaterial());
    for (const object of [mesh, depthMesh]) {
      object.matrixAutoUpdate = false;
      object.matrix.copy(original.matrixWorld);
      this.group.add(object);
    }
    mesh.name = id;
    mesh.raycast = acceleratedRaycast;
    const goal = levelsOf(look, this.view.glowing ?? false);
    const colors = { color: new Color(), accentColor: new Color(), missedColor: new Color(), mutedColor: new Color(), shadeColor: new Color() };
    return { id, mesh, depthMesh, solid, glass, look, current: springsAt(goal), goal, ahead: false, doubleSided: look.doubleSided, ...colors };
  }

  /** Reads the colours of a theme, now in use, again. The parts of a region in `whole` get the colour of that region. */
  updateColors(theme: Theme, whole: readonly RegionId[] = []) {
    this.theme = theme;
    const { rimHigh, rimLow, rim, glassRim } = LOOK_OF_THEME[theme];
    setScreenColor(this.light.rimHigh.value, new Color(readToken(rimHigh)));
    setScreenColor(this.light.rimLow.value, new Color(readToken(rimLow)));
    setScreenColor(this.light.body.value, new Color(readToken('--glass-body')));
    this.light.rim.value = rim;
    this.light.glassRim.value = glassRim;
    this.colorSignals();
    const muted = readToken('--brain-muted');
    const whiteMatter = readToken('--brain-white-matter');
    const accent = readToken(ACCENT_TOKEN);
    const missed = readToken(MISSED.token);
    const shade = readToken(SHADE.token);
    for (const part of this.parts) {
      const region = regionOfMesh(part.id);
      const parent = region && getRegion(region).parent;
      const painted = parent && whole.includes(parent) ? parent : region;
      part.color.set(painted ? readToken(REGION_NAMES[painted].color) : whiteMatter);
      part.accentColor.set(region ? accent : whiteMatter);
      part.missedColor.set(missed);
      part.shadeColor.set(shade);
      part.mutedColor.set(region ? muted : whiteMatter);
      this.draw(part);
    }
  }

  /** Sets the state to show. The change happens gradually, in `tick`. */
  setView(view: SceneView) {
    this.view = view;
    // Around a whole group of regions the light would only be fog.
    this.auraWanted = (view.dimOthers && view.highlighted.length === 1 && view.highlighted[0]) || null;
    if (view.glowing) this.signals ??= this.createSignals();
    this.signals?.show(view.glowing ? view.visibleLayers : null, view.highlighted[0] ?? null);
    for (const part of this.parts) {
      const { doubleSided } = part.look;
      part.look = getMeshLook(part.id, view);
      part.goal = levelsOf(part.look, view.glowing ?? false);
      // Not a gradual change, so `tick` would not notice it.
      if (part.look.doubleSided !== doubleSided) this.draw(part);
    }
  }

  /**
   * Moves every fade forward by `delta` seconds. Returns true while something is still changing. The first picture is
   * finished at once: nobody has seen anything that it could change from.
   */
  tick(delta: number): boolean {
    if (!this.isShown) {
      this.isShown = true;
      this.tick(SETTLED);
    }
    const fading = this.signals?.tick(delta) ?? false;
    const shining = this.tickAura(delta);
    const lighting = this.tickBacklight(delta);
    const drying = this.sheen.step(this.sheenGoal, delta, FADE_SPEED);
    this.light.sheen.value = toShare(this.sheen.value);
    let moving = shining || lighting || fading || drying;
    for (const part of this.parts) {
      const { current, goal } = part;
      let changed = false;
      // A muted part shows neither colour, so it can switch at once and never flashes the wrong one.
      if (current.mute.value === 1) current.accent.jump(goal.accent);
      for (const key of LEVELS) changed = current[key].step(goal[key], delta, FADE_SPEED) || changed;
      if (changed) this.draw(part);
      moving ||= changed;
    }
    return moving;
  }

  /** Copies the current levels of a part to its meshes and materials. */
  private draw(part: Part) {
    const { id, mesh, depthMesh, solid, glass, look, current, color, accentColor, missedColor, mutedColor, shadeColor } = part;
    part.ahead = isAhead(part);
    part.doubleSided = look.doubleSided || (part.doubleSided && part.ahead);
    const quiet = this.quiet.copy(mutedColor).lerp(shadeColor, toShare(current.shade.value));
    const opacity = toShare(current.opacity.value);
    const solidity = toShare(current.solidity.value);
    const isSolid = opacity === 1 && solidity === 1;
    mesh.visible = opacity > 0;
    depthMesh.visible = mesh.visible && !isSolid;
    depthMesh.renderOrder = part.ahead ? ORDER.chosen : LAYER_ORDER[look.tier === 1 ? 'deep' : layerOfMesh(id)];
    mesh.material = isSolid ? solid : glass.material;
    mesh.renderOrder = isSolid ? 0 : depthMesh.renderOrder + (part.ahead ? 0.2 : 1);
    mesh.material.color
      .lerpColors(color, accentColor, toShare(current.accent.value))
      .lerp(quiet, toShare(current.mute.value))
      .lerp(missedColor, toShare(current.missed.value));
    mesh.material.emissive.copy(mesh.material.color);
    mesh.material.emissiveIntensity = toShare(current.glow.value);
    mesh.material.opacity = opacity;
    mesh.material.side = part.doubleSided ? DoubleSide : FrontSide;
    glass.levels.solidity.value = solidity;
    glass.levels.density.value = toShare(current.density.value);
    glass.levels.tint.value = toShare(current.tint.value);
    setScreenColor(glass.levels.own.value, mesh.material.color);
  }

  /** Tells whether signals are on screen, so that the picture changes even while nothing else moves. */
  get hasSignals(): boolean {
    return this.signals?.group.visible ?? false;
  }

  /** Adapts the amount of work to the device: moist reflections, and the share of the signal paths. */
  setQuality({ sheen, signals }: { sheen: boolean; signals: number }) {
    this.sheenGoal = sheen ? 1 : 0;
    // Before the first picture there is nothing to fade from.
    if (!this.isShown) this.sheen.jump(this.sheenGoal);
    this.signalShare = signals;
    this.signals?.setShare(signals);
  }

  /** Tells the signals how far away the camera is, so that distant paths can be dimmer. */
  setDistance(distance: number) {
    this.signals?.setDepth(distance - 0.7, distance + 0.8);
  }

  /**
   * Gets everything ready that will be needed later, so that the first change to glass or to the glowing mode does not
   * stop the picture: the paths of the signals, if there is a glowing mode here, and the programs of all materials.
   * `compile` hands the group that it is given to the graphics card without showing it.
   */
  prepareLooks(compile: (group: Group) => void) {
    if (this.view.glowing !== undefined) this.signals ??= this.createSignals();
    const rehearsal = new Group();
    for (const { mesh, solid, glass } of this.parts) {
      rehearsal.add(new Mesh(mesh.geometry, solid), new Mesh(mesh.geometry, glass.material));
    }
    for (const { mesh, depthMesh } of this.parts.slice(0, 1)) rehearsal.add(new Mesh(mesh.geometry, depthMesh.material));
    for (const { geometry, material } of [this.aura.mesh, ...(this.signals?.meshes ?? [])]) rehearsal.add(new Mesh(geometry, material));
    compile(rehearsal);
  }

  /** Builds the network of signals between the regions of this model. */
  private createSignals(): Signals {
    const signals = new Signals(createSignalPaths(this.getAnchors()), ORDER.signals);
    signals.setShare(this.signalShare);
    this.group.add(signals.group);
    this.signals = signals;
    this.colorSignals();
    return signals;
  }

  /** Gives the signals the colours of the theme. */
  private colorSignals() {
    if (!this.signals) return;
    const { colors, quiet } = this.signals;
    setScreenColor(colors.coolA, new Color(readToken('--glow-primary')));
    setScreenColor(colors.coolB, new Color(readToken('--glow-secondary')));
    setScreenColor(colors.signal, new Color(readToken('--scene-signal')));
    setScreenColor(colors.core, new Color(readToken(LOOK_OF_THEME[this.theme].core)));
    quiet.value = LOOK_OF_THEME[this.theme].quiet;
  }

  /** Returns places just below the surface of every region, the same ones every time. */
  private getAnchors(): Anchors {
    const random = createRandom(3);
    return new Map(
      this.parts.flatMap(({ id, mesh }) => {
        const region = regionOfMesh(id);
        if (!region) return [];
        const points = this.getSurface([mesh], 600);
        const sides = [points.filter(({ x }) => x > 0.03), points.filter(({ x }) => x < -0.03)];
        const chosen = sides.flatMap((side) => {
          const middle = side.reduce((sum, point) => sum.add(point), new Vector3()).divideScalar(side.length || 1);
          return Array.from({ length: side.length ? ANCHORS.count : 0 }, () =>
            (side[Math.floor(random() * side.length)] ?? middle).clone().lerp(middle, ANCHORS.depth),
          );
        });
        return [[region, chosen] as const];
      }),
    );
  }

  /** Puts the aura, while it is dark, around a region. */
  private placeAura(region: RegionId | null) {
    this.auraFor = region;
    const ids = region ? getRegionMeshes(region) : [];
    const meshes = this.parts.filter(({ id }) => ids.includes(id)).map(({ mesh }) => mesh);
    if (meshes.length > 0) this.aura.setPlaces(this.getSurface(meshes, 480), 0.17);
  }

  /** Lets the light around the highlighted region grow or go out. Returns true while it does. */
  private tickAura(delta: number): boolean {
    let isInPlace = this.auraFor === this.auraWanted;
    if (!isInPlace && this.auraLevel.value === 0) {
      this.placeAura(this.auraWanted);
      isInPlace = true;
    }
    const goal = isInPlace && this.auraFor !== null ? 1 : 0;
    const moving = this.auraLevel.step(goal, delta, goal === 1 ? AURA_SPEED.on : AURA_SPEED.off);
    const part = goal === 1 && this.parts.find(({ look }) => look.lit === 'selected');
    // On its way out it keeps the colour it had.
    if (part) setScreenColor(this.auraColor, part.mesh.material.color);
    this.aura.setLight(this.auraColor, LOOK_OF_THEME[this.theme].aura * toShare(this.auraLevel.value));
    return moving || !isInPlace;
  }

  /** Fades the light behind the brain in or out. Returns true while it changes. */
  private tickBacklight(delta: number): boolean {
    const moving = this.backlightLevel.step(this.view.glowing ? 1 : 0, delta, AURA_SPEED.backlight);
    this.backlight.setLight(this.light.body.value, LOOK_OF_THEME[this.theme].backlight * toShare(this.backlightLevel.value));
    return moving;
  }

  /** Returns about `count` points spread evenly over the vertices of some meshes, in the space of the scene. */
  private getSurface(meshes: readonly Mesh[], count: number): Vector3[] {
    const total = meshes.reduce((sum, { geometry }) => sum + (geometry.getAttribute('position')?.count ?? 0), 0);
    const step = Math.max(Math.floor(total / count), 1);
    return meshes.flatMap(({ geometry, matrix }) => {
      const position = geometry.getAttribute('position');
      const points: Vector3[] = [];
      for (let index = 0; index < (position?.count ?? 0); index += step) {
        points.push(new Vector3().fromBufferAttribute(position, index).applyMatrix4(matrix));
      }
      return points;
    });
  }

  /**
   * Returns the region under a ray and where the ray met its surface, or null when it met nothing. What the visitor
   * sees as solid wins over glass, a region marked as a mistake over other glass, and inner glass over the outer shell.
   * White matter blocks the ray, so nothing hidden behind it can be picked.
   */
  hit(raycaster: Raycaster): Hit | null {
    raycaster.firstHitOnly = true;
    const visible = this.parts.filter((part) => part.look.visible);
    const groups = [
      visible.filter(({ look }) => look.solid),
      visible.filter(({ look }) => !look.solid && look.missed),
      visible.filter(({ look }) => !look.solid && look.tier === 1),
      visible.filter(({ look }) => !look.solid && look.tier === 0),
    ];
    for (const group of groups) {
      const [hit] = raycaster.intersectObjects(group.map((part) => part.mesh), false);
      if (hit) return { region: regionOfMesh(hit.object.name), point: hit.point };
    }
    return null;
  }

  /**
   * Returns points spread over the surface, to measure how much room it takes up on screen: of everything visible but
   * glass (`solid`), of everything visible (`visible`), or of the `whole` brain however it is shown.
   */
  getOutline(part: 'solid' | 'visible' | 'whole'): Vector3[] {
    const visible = this.parts.filter(({ look }) => part === 'whole' || (look.visible && (look.solid || part === 'visible')));
    const count = part === 'solid' ? OUTLINE_POINTS.moving : OUTLINE_POINTS.framing;
    return this.getSurface(visible.map(({ mesh }) => mesh), count);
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
    this.prepareShapes(this.parts.map(({ mesh }) => mesh.geometry), PATIENCE.first, onReady);
  }

  /** Makes the search trees that some shapes still lack, see `preparePicking`. */
  private prepareShapes(shapes: readonly BufferGeometry[], patience: number, onReady?: () => void) {
    const next = shapes.find(({ boundsTree }) => !boundsTree);
    if (!next) {
      onReady?.();
      return;
    }
    this.cancelIdle = whenIdle(() => {
      next.boundsTree = new MeshBVH(next, SEARCH_TREE);
      this.prepareShapes(shapes, patience, onReady);
    }, patience);
  }

  /**
   * Draws the same brain with the shapes of another file from now on, and frees the memory that the old ones took on the
   * graphics card. Everything else goes on: looks, fades, light and signals, which run between the same places. The change
   * waits until the new shapes are ready for picking, and happens between two frames; then `onReady` is called. It takes
   * the place of a `preparePicking` that has not finished. Throws when the file lacks a mesh, and changes nothing then.
   */
  replaceShapes(source: Object3D, onReady: () => void) {
    const meshes = findMeshes(source);
    this.cancelIdle();
    this.prepareShapes([...meshes.values()].map(({ geometry }) => geometry), PATIENCE.lighter, () => {
      for (const { id, mesh, depthMesh } of this.parts) {
        const fresh = meshes.get(id);
        if (!fresh || fresh.geometry === mesh.geometry) continue;
        mesh.geometry.dispose();
        for (const object of [mesh, depthMesh]) {
          object.geometry = fresh.geometry;
          object.matrix.copy(fresh.matrixWorld);
        }
      }
      onReady();
    });
  }

  /** Frees the materials. Geometry belongs to the loader's cache and stays for the next visit. */
  dispose() {
    this.cancelIdle();
    this.aura.dispose();
    this.backlight.dispose();
    this.signals?.dispose();
    for (const { solid, glass, depthMesh } of this.parts) {
      solid.dispose();
      glass.material.dispose();
      (depthMesh.material as MeshStandardMaterial).dispose();
    }
  }
}

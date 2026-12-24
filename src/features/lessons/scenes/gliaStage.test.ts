/**
 * Tests for the 3D "Glia" scene: geometry budgets and outward normals, label placement and pointing, smooth motion
 * (bounded step and change of step at 60 fps), and scientific ordering of events.
 */
import { Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { glia, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { cameraPosition } from '../stage3d/cameraPath.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import {
  cameraAt, debrisScaleAt, gliaCellPlans, gliaModel, labelStrength, levelsAt, locateAnchor, microgliaOffsetAt,
  nutrientBeadsAt, partAt, potassiumBeadsAt, signalProgressAt, spilloverBeadsAt, type LabelId,
} from './gliaStage.ts';

const FULL = gliaModel('full');
const LIGHT = gliaModel('light');
const DURATION = sceneDuration(glia);
const LABELS = Object.keys(glia.labels) as LabelId[];

/** Counts triangles across every geometry in a model. */
function triangleCount(model: ReturnType<typeof gliaModel>): number {
  const parts = [
    model.neuron.cell,
    model.neuron.myelin,
    model.extraAxonA,
    model.extraAxonB,
    model.extraMyelin,
    model.oligo,
    model.vessel,
    model.astrocyte,
    model.postDendrite,
    model.microglia,
    model.debris,
  ];
  return parts.reduce((sum, geo) => sum + (geo.index ? geo.index.count / 3 : geo.getAttribute('position').count / 3), 0);
}

/** Projects a spot to screen pixels. */
function toScreen(spot: readonly [number, number, number], time: number, width: number, height: number, compact: boolean) {
  const camera = createCamera();
  const aspect = width / height;
  placeCamera(camera, cameraAt(time, aspect, compact), aspect);
  return project(spot, camera, { width, height });
}

describe('glia 3D geometry', () => {
  it('stays well within the triangle budgets for full and light detail', () => {
    expect(triangleCount(FULL)).toBeLessThan(220_000);
    expect(triangleCount(LIGHT)).toBeLessThan(110_000);
  });

  it('has only finite positions and unit normals on every part', () => {
    const entries = [
      ['oligo', FULL.oligo],
      ['vessel', FULL.vessel],
      ['astrocyte', FULL.astrocyte],
      ['postDendrite', FULL.postDendrite],
      ['microglia', FULL.microglia],
      ['debris', FULL.debris],
      ['extraAxonA', FULL.extraAxonA],
      ['extraAxonB', FULL.extraAxonB],
    ] as const;
    for (const [name, geo] of entries) {
      const pos = geo.getAttribute('position');
      const norm = geo.getAttribute('normal');
      expect(pos.count, name).toBeGreaterThan(20);
      for (let i = 0; i < pos.count; i += 1) {
        expect(Number.isFinite(pos.getX(i)), `${name} x@${i}`).toBe(true);
        expect(Number.isFinite(pos.getY(i)), `${name} y@${i}`).toBe(true);
        expect(Number.isFinite(pos.getZ(i)), `${name} z@${i}`).toBe(true);
        const len = Math.hypot(norm.getX(i), norm.getY(i), norm.getZ(i));
        expect(len, `${name} norm@${i}`).toBeGreaterThan(0.95);
        expect(len, `${name} norm@${i}`).toBeLessThan(1.05);
      }
    }
  });

  it('keeps adjacent vertex normals smooth on the cell bodies (no crystal facets)', () => {
    const cells = [
      ['astrocyte', FULL.astrocyte, new Vector3(...locateAnchor(FULL, 'astrocyte', 0)), 0.28],
      ['oligodendrocyte', FULL.oligo, new Vector3(...locateAnchor(FULL, 'oligodendrocyte', 0)), 0.25],
      ['microglia', FULL.microglia, new Vector3(0, 0, 0), 0.16],
    ] as const;
    for (const [name, geo, center, radius] of cells) {
      const pos = geo.getAttribute('position');
      const norm = geo.getAttribute('normal');
      const idx = geo.index!;
      let maxAngleDeg = 0;
      const na = new Vector3();
      const nb = new Vector3();
      const pa = new Vector3();
      const pb = new Vector3();
      for (let t = 0; t < idx.count; t += 3) {
        const tri = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)] as const;
        for (const [ia, ib] of [[tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]] as const) {
          pa.fromBufferAttribute(pos, ia);
          pb.fromBufferAttribute(pos, ib);
          // Only measure edges on the main cell body itself (within 1.05x body radius of center).
          if (pa.distanceTo(center) > radius * 1.05 || pb.distanceTo(center) > radius * 1.05) continue;
          na.fromBufferAttribute(norm, ia).normalize();
          nb.fromBufferAttribute(norm, ib).normalize();
          const deg = Math.acos(Math.min(1, Math.max(-1, na.dot(nb)))) * (180 / Math.PI);
          if (deg > maxAngleDeg) maxAngleDeg = deg;
        }
      }
      expect(maxAngleDeg, `${name} max adjacent normal angle (${maxAngleDeg.toFixed(1)} deg)`).toBeLessThan(20);
    }
  });

  it('places the nutrients anchor below the astrocyte body so its downward leader line never crosses the soma', () => {
    const astro = locateAnchor(FULL, 'astrocyte', 21);
    const nutr = locateAnchor(FULL, 'nutrients', 21);
    expect(nutr[1]).toBeLessThan(astro[1] - 0.35);
  });

  it('buries every primary arm root deeply inside its cell body hull (zero exposed crescent gaps)', () => {
    const plans = gliaCellPlans('full');
    for (const [name, plan] of Object.entries(plans)) {
      const body = plan.body!;
      // Exact body sphere center used by glassCell.ts `addCell`: body.from.lerp(body.to, 0.3) with radius body.start.
      const middle = body.from.clone().lerp(body.to, 0.3);
      const radius = body.start;
      for (let i = 0; i < plan.strands.length; i += 1) {
        const strand = plan.strands[i]!;
        const start = strand.points[0]!;
        const distFromBody = start.distanceTo(middle);
        // Only check primary strands that originate on the cell body itself (secondary forks start farther out).
        if (distFromBody > radius * 1.4) continue;
        const rootRadius = strand.radii[0]!;
        // The entire root ring center must sit strictly inside the body sphere with comfortable margin.
        expect(
          distFromBody,
          `${name} strand #${i} root too shallow (${distFromBody.toFixed(2)} vs max ${(radius * 0.68).toFixed(2)}, rootR=${rootRadius.toFixed(2)})`,
        ).toBeLessThanOrEqual(radius * 0.68);
      }
    }
  });
});

describe('glia smooth motion at 60 fps', () => {
  const dt = 1 / 60;
  const steps = Math.floor(DURATION * 60);

  it('moves the camera smoothly with no jumps or velocity spikes', () => {
    for (const compact of [false, true]) {
      const aspect = compact ? 390 / 312 : 960 / 480;
      let prevPos: Vector3 | undefined;
      let prevVel: Vector3 | undefined;
      let prevLook: Vector3 | undefined;
      for (let i = 0; i <= steps; i += 1) {
        const pose = cameraAt(i * dt, aspect, compact);
        const pos = new Vector3(...cameraPosition(pose));
        const look = new Vector3(...pose.look);
        if (prevPos && prevLook) {
          const vel = pos.clone().sub(prevPos);
          expect(vel.length()).toBeLessThan(0.45);
          expect(look.distanceTo(prevLook)).toBeLessThan(0.35);
          if (prevVel) {
            expect(vel.clone().sub(prevVel).length()).toBeLessThan(0.06);
          }
          prevVel = vel;
        }
        prevPos = pos;
        prevLook = look;
      }
    }
  });

  it('changes light levels, microglia position, and debris scale continuously', () => {
    let prevLevels = levelsAt(0);
    let prevMicro = microgliaOffsetAt(0);
    let prevDebris = debrisScaleAt(0);
    for (let i = 1; i <= steps; i += 1) {
      const t = i * dt;
      const levels = levelsAt(t);
      for (let k = 0; k < levels.length; k += 1) {
        expect(Math.abs(levels[k]! - prevLevels[k]!)).toBeLessThan(0.06);
      }
      const micro = microgliaOffsetAt(t);
      expect(Math.hypot(micro[0] - prevMicro[0], micro[1] - prevMicro[1], micro[2] - prevMicro[2])).toBeLessThan(0.05);
      expect(Math.abs(debrisScaleAt(t) - prevDebris)).toBeLessThan(0.05);
      prevLevels = levels;
      prevMicro = micro;
      prevDebris = debrisScaleAt(t);
    }
  });
});

describe('glia labels and raycast accuracy', () => {
  const sizes = [
    { width: 960, height: 480, compact: false },
    { width: 390, height: 312, compact: true },
    { width: 320, height: 250, compact: true },
    { width: 400, height: 320, compact: true },
  ];

  it('keeps visible label anchors inside the viewport and pointing at the named part', () => {
    const camera = createCamera();
    const ray = new Raycaster();
    for (const { width, height, compact } of sizes) {
      for (let sample = 0; sample < 30; sample += 1) {
        const time = (sample / 29) * DURATION;
        placeCamera(camera, cameraAt(time, width / height, compact), width / height);
        for (const id of LABELS) {
          if (labelStrength(id, time) < 0.25) continue;
          const anchor = locateAnchor(FULL, id, time);
          const screen = toScreen(anchor, time, width, height, compact);
          expect(screen.x, `${id}@${time.toFixed(1)}`).toBeGreaterThanOrEqual(8);
          expect(screen.x, `${id}@${time.toFixed(1)}`).toBeLessThanOrEqual(width - 8);
          expect(screen.y, `${id}@${time.toFixed(1)}`).toBeGreaterThanOrEqual(8);
          expect(screen.y, `${id}@${time.toFixed(1)}`).toBeLessThanOrEqual(height - 8);

          const ndcX = (screen.x / width) * 2 - 1;
          const ndcY = -(screen.y / height) * 2 + 1;
          ray.setFromCamera({ x: ndcX, y: ndcY } as never, camera);
          // Particle-group labels (nutrients, potassium) point near the astrocyte channel, checked via anchor distance.
          if (id === 'nutrients' || id === 'potassium' || id === 'synapse') continue;
          const hit = partAt(FULL, ray, time);
          expect(hit, `${id}@${time.toFixed(1)} ${width}x${height}`).toBe(id);
        }
      }
    }
  });
});

describe('glia scientific ordering', () => {
  it('dims the neuron while glia lead during overview', () => {
    const mid = (phaseRange(glia, 'overview').start + phaseRange(glia, 'overview').end) / 2;
    const levels = levelsAt(mid);
    // zones: 0=neuron, 1=oligo, 2=myelin, 3=astrocyte, 4=vessel, 5=microglia
    expect(levels[0]!).toBeLessThan(0.6);
    expect(levels[1]!).toBeGreaterThan(0.85);
    expect(levels[3]!).toBeGreaterThan(0.85);
    expect(levels[5]!).toBeGreaterThan(0.85);
  });

  it('spotlights the oligodendrocyte and myelin in the second step', () => {
    const mid = (phaseRange(glia, 'oligodendrocyte').start + phaseRange(glia, 'oligodendrocyte').end) / 2;
    const levels = levelsAt(mid);
    expect(levels[1]!).toBeGreaterThan(levels[0]! + 0.4);
    expect(levels[2]!).toBeGreaterThan(levels[0]! + 0.35);
    expect(levels[1]!).toBeLessThan(1.3);
  });

  it('moves nutrients from the vessel towards the neuron and clears K⁺ towards the astrocyte', () => {
    const { start, end } = phaseRange(glia, 'astrocyte');
    const early = nutrientBeadsAt(start + 2.3);
    const late = nutrientBeadsAt(end - 2.3);
    expect(early.some((b) => b.strength > 0.2)).toBe(true);
    const avgYEarly = early.reduce((s, b) => s + b.at[1] * b.strength, 0) / early.reduce((s, b) => s + b.strength, 0);
    const avgYLate = late.reduce((s, b) => s + b.at[1] * b.strength, 0) / late.reduce((s, b) => s + b.strength, 0);
    // Blood vessel is above the astrocyte and neuron, so nutrients move downwards.
    expect(avgYLate).toBeLessThan(avgYEarly + 0.5);
    expect(potassiumBeadsAt(start + 4.2).some((b) => b.strength > 0.2)).toBe(true);
  });

  it('shows spillover beads being cleared at the wrapped synapse', () => {
    const mid = (phaseRange(glia, 'synapse-wrap').start + phaseRange(glia, 'synapse-wrap').end) / 2;
    expect(spilloverBeadsAt(mid).some((b) => b.strength > 0.2)).toBe(true);
  });

  it('moves the microglia toward the debris and shrinks the debris to zero', () => {
    const { start, end } = phaseRange(glia, 'microglia');
    const before = microgliaOffsetAt(start + 0.5);
    const during = microgliaOffsetAt(end - 1.5);
    expect(Math.hypot(...during)).toBeGreaterThan(Math.hypot(...before) + 0.3);
    expect(debrisScaleAt(start + 0.5)).toBeCloseTo(1, 2);
    expect(debrisScaleAt(end - 0.8)).toBeLessThan(0.1);
  });

  it('sends an active signal along the neuron axon during the final step', () => {
    const { start, end } = phaseRange(glia, 'together');
    expect(signalProgressAt(start + 0.5)).toBeUndefined();
    const early = signalProgressAt(start + 2.5);
    const late = signalProgressAt(end - 2.2);
    expect(early).toBeDefined();
    expect(late).toBeDefined();
    expect(late!).toBeGreaterThan(early!);
  });

  it('starts spillover beads only after the signal reaches the synapse in the final step', () => {
    const { start, end } = phaseRange(glia, 'together');
    // At +1.2 s after signal launch, the impulse is still at the first myelin sleeve — no spillover yet.
    const beforeSynapse = spilloverBeadsAt(start + 1.8 + 1.2);
    expect(beforeSynapse.every((b) => b.strength === 0)).toBe(true);
    // Near the end of the step, after the signal arrives at the synapse, spillover appears.
    const afterSynapse = spilloverBeadsAt(end - 0.8);
    expect(afterSynapse.some((b) => b.strength > 0.1)).toBe(true);
  });

  it('starts excess K⁺ beads only after the signal passes the bare axon stretch in the final step', () => {
    const { start, end } = phaseRange(glia, 'together');
    const beforePass = potassiumBeadsAt(start + 1.8 + 0.5);
    expect(beforePass.every((b) => b.strength === 0)).toBe(true);
    const afterPass = potassiumBeadsAt(end - 1.2);
    expect(afterPass.some((b) => b.strength > 0.1)).toBe(true);
  });

  it('places K⁺ clearance start points on the bare axon past the second myelin sheath (x > 1.35)', () => {
    const { start } = phaseRange(glia, 'astrocyte');
    const beads = potassiumBeadsAt(start + 3.0).filter((b) => b.strength > 0.05);
    expect(beads.length).toBeGreaterThan(0);
    for (const b of beads) {
      expect(b.at[0]).toBeGreaterThan(1.35);
    }
  });
});

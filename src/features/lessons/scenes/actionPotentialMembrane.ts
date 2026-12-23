/**
 * Shapes of the action potential scene in 3D: a piece of axon whose front is cut away. Its membrane has two layers of
 * lipids, whose round heads and thin tails show at the cut. Channels stand in the upper edge of the cut; like the
 * axon, they are open towards the viewer, so that ions can be seen inside the pore.
 */
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { clamp01 } from '../drawing/motion.ts';
import { createRandom } from '../stage3d/random.ts';

/** Half the thickness of the membrane. Its middle passes through y = 0 at the upper edge of the cut. */
export const HALF = 0.55;
/** Distance from the axis of the axon to the middle of its membrane. The axis lies at y = -RADIUS. */
export const RADIUS = 2.9;
/** Half the height of a channel, and its widest reach from the middle of the pore. */
export const CHANNEL = { half: 1, reach: 1.12 };
/** Size of a lipid head, and the distance between two of them. */
const HEAD = { radius: 0.135, gap: 0.262 };

export interface MembraneShape {
  /** Lipid heads: x, y, z and size of each, those at the back first. */
  heads: Float32Array;
  /** How solid each head is (0–1). Away from the cut they melt into the wall. */
  headFade: Float32Array;
  /** Two thin tails of one lipid, hanging down from the origin. */
  tail: BufferGeometry;
  /** Where the tails are. */
  tails: Matrix4[];
  /** Smooth walls, the faces of the cut, and the closed axon on both sides of it. */
  walls: BufferGeometry;
}

/** Collects triangles with normals and a density. */
class Builder {
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly density: number[] = [];
  private readonly index: number[] = [];

  /** Adds a surface from a grid of `across` by `down` cells. `at` writes the place and the direction of a corner. */
  sheet(across: number, down: number, density: number, at: (u: number, v: number, place: Vector3, facing: Vector3) => void) {
    const first = this.position.length / 3;
    const [place, facing] = [new Vector3(), new Vector3()];
    for (let row = 0; row <= down; row += 1) {
      for (let column = 0; column <= across; column += 1) {
        at(column / across, row / down, place, facing);
        this.position.push(place.x, place.y, place.z);
        this.normal.push(facing.x, facing.y, facing.z);
        this.density.push(density);
      }
    }
    // Look at one triangle to find out which way round the corners go.
    const corner = (number: number) => new Vector3().fromArray(this.position, (first + number) * 3);
    const middle = Math.floor(down / 2) * (across + 1) + Math.floor(across / 2);
    const [a, b, c] = [corner(middle), corner(middle + 1), corner(middle + across + 1)];
    const outward = b.sub(a).cross(c.sub(a)).dot(new Vector3().fromArray(this.normal, (first + middle) * 3)) > 0;
    for (let row = 0; row < down; row += 1) {
      for (let column = 0; column < across; column += 1) {
        const near = first + row * (across + 1) + column;
        const far = near + across + 1;
        if (outward) this.index.push(near, near + 1, far, near + 1, far + 1, far);
        else this.index.push(near, far, near + 1, near + 1, far, far + 1);
      }
    }
  }

  /** Returns everything as one shape. */
  build(): BufferGeometry {
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(new Float32Array(this.position), 3));
    shape.setAttribute('normal', new BufferAttribute(new Float32Array(this.normal), 3));
    shape.setAttribute('density', new BufferAttribute(new Float32Array(this.density), 1));
    shape.setIndex(this.index);
    return shape;
  }
}

/** Writes a place on a ring around the axis. The angle runs from the top (0) over the back to the bottom (π). */
const onRing = (place: Vector3, x: number, angle: number, radius: number) =>
  place.set(x, -RADIUS + Math.cos(angle) * radius, -Math.sin(angle) * radius);

/** How far the closed axon reaches beyond the window, and how it bends away there. */
const ARM = 22;
const bend = (beyond: number) => (beyond / ARM) ** 2;

/** Builds the walls: inside and outside of the open half, the faces of the cut, and the closed arms. */
function buildWalls(window: number, light: boolean): BufferGeometry {
  const walls = new Builder();
  const [inner, outer] = [RADIUS - HALF, RADIUS + HALF];
  const along = light ? 36 : 60;
  const round = light ? 24 : 40;
  for (const [radius, side] of [[inner, -1], [outer, 1]] as const) {
    walls.sheet(along, round, side < 0 ? 0.16 : 0.3, (u, v, place, facing) => {
      onRing(place, (u * 2 - 1) * window, v * Math.PI, radius);
      onRing(facing, 0, v * Math.PI, side).setY(Math.cos(v * Math.PI) * side);
    });
  }
  // The two long faces of the cut, and the ones at its ends, which look towards the middle.
  for (const angle of [0, Math.PI]) {
    walls.sheet(along, 1, 0.42, (u, v, place, facing) => {
      onRing(place, (u * 2 - 1) * window, angle, inner + v * HALF * 2);
      facing.set(0, 0, 1);
    });
  }
  for (const end of [-1, 1]) {
    walls.sheet(round, 1, 0.42, (u, v, place, facing) => {
      onRing(place, end * window, -u * Math.PI, inner + v * HALF * 2);
      facing.set(-end, 0, 0);
    });
    // Each arm has an inside, which shows through its opening, and an outside.
    for (const [radius, side] of [[inner, -1], [outer, 1]] as const) {
      walls.sheet(light ? 14 : 24, round * 2, side < 0 ? 0.24 : 0.34, (u, v, place, facing) => {
        const angle = v * Math.PI * 2;
        const beyond = u * ARM;
        onRing(place, end * (window + beyond), angle, radius * (1 - 0.12 * bend(beyond)));
        place.y -= 3.4 * bend(beyond);
        place.z -= 5 * bend(beyond);
        facing.set(0, Math.cos(angle) * side, -Math.sin(angle) * side);
      });
    }
  }
  return walls.build();
}

/** Builds the two wavy tails of a lipid. They hang down one unit; the instances set their real length. */
function buildTail(light: boolean): BufferGeometry {
  const tail = new Builder();
  for (const side of [-1, 1]) {
    tail.sheet(light ? 4 : 5, light ? 5 : 7, 0.9, (u, v, place, facing) => {
      const angle = u * Math.PI * 2;
      facing.set(Math.cos(angle), 0, Math.sin(angle));
      const sway = side * (0.052 + 0.02 * Math.sin(v * 7 + side));
      place.set(sway, -v, 0.02 * Math.sin(v * 5 + side * 2)).addScaledVector(facing, 0.021 * (1 - 0.45 * v));
    });
  }
  return tail.build();
}

/** Builds the membrane around a window that reaches from `-window` to `window`, with gaps for the channels. */
export function buildMembrane(window: number, channels: readonly number[], light: boolean): MembraneShape {
  const random = createRandom(3);
  const heads: { at: Vector3; size: number; fade: number }[] = [];
  const tails: Matrix4[] = [];
  const down = new Vector3(0, -1, 0);
  const count = Math.round((window * 2) / HEAD.gap);
  /** Tells whether a channel stands here. */
  const taken = ({ x, y, z }: Vector3) => y > -1.2 && channels.some((channel) => Math.hypot(x - channel, z) < CHANNEL.reach + 0.02);

  for (const [radius, side, rows] of [[RADIUS + HALF, 1, 12], [RADIUS - HALF, -1, 9]] as const) {
    const step = (HEAD.gap * 0.9) / radius;
    for (const edge of [0, Math.PI]) {
      for (let row = 0; row < rows; row += 1) {
        const angle = Math.abs(edge - row * step);
        for (let column = 0; column <= count; column += 1) {
          const x = -window + (column + (row % 2) / 2) * HEAD.gap;
          if (x > window) continue;
          const at = onRing(new Vector3(), x, angle, radius);
          if (taken(at)) continue;
          at.y += random.between(-0.02, 0.02);
          heads.push({ at, size: HEAD.radius, fade: clamp01(1 - (row / rows) ** 1.3) });
          if (row >= (light ? 1 : 2)) continue;
          const inward = new Vector3(0, -Math.cos(angle) * side, Math.sin(angle) * side);
          const turn = new Quaternion().setFromUnitVectors(down, inward);
          const twist = new Quaternion().setFromAxisAngle(down, random.between(-0.5, 0.5));
          tails.push(new Matrix4().compose(at.clone(), turn.multiply(twist), new Vector3(1, HALF * random.between(0.86, 0.98), 1)));
        }
      }
    }
    // The curved edges at both ends of the window.
    for (const end of [-1, 1]) {
      for (let angle = step; angle < Math.PI - step / 2; angle += step) {
        heads.push({ at: onRing(new Vector3(), end * window, -angle, radius), size: HEAD.radius, fade: 1 });
      }
    }
  }
  heads.sort((a, b) => a.at.z - b.at.z);
  return {
    heads: new Float32Array(heads.flatMap(({ at, size }) => [at.x, at.y, at.z, size])),
    headFade: new Float32Array(heads.map(({ fade }) => fade)),
    tail: buildTail(light),
    tails,
    walls: buildWalls(window, light),
  };
}

/** How far the wall of a shut pore bulges into it, at which height, and over which height. */
export const GATE = { reach: 0.46, at: -0.3, spread: 0.36 };

/**
 * Builds a channel around the origin, wide open: three lobes left, right and behind the pore. The attribute `inward`
 * tells which way, and how far, a point moves when the gate shuts.
 */
export function buildChannel(light: boolean): BufferGeometry {
  const lobes = new Builder();
  const inward: number[] = [];
  const [around, up] = light ? [18, 18] : [30, 32];
  for (const angle of [Math.PI, Math.PI / 2, 0]) {
    const [cos, sin] = [Math.cos(angle), -Math.sin(angle)];
    /** Writes a place on the lobe: `u` runs around it, `v` from the bottom to the top. */
    const place = (u: number, v: number, target: Vector3) => {
      const height = -Math.cos(v * Math.PI);
      const cap = Math.sqrt(Math.max(0, 1 - height ** 6));
      // Wide where the protein reaches out of the membrane, slim within.
      const bulge = Math.exp(-(((Math.abs(height) - 0.72) / 0.3) ** 2));
      const turn = u * Math.PI * 2;
      const lump = 1 + 0.045 * Math.sin(height * 6 + angle * 2 + turn * 2);
      const outward = 0.8 + Math.cos(turn) * (0.255 + 0.065 * bulge) * cap * lump;
      const aside = Math.sin(turn) * (0.4 + 0.13 * bulge) * cap * lump;
      return target.set(cos * outward - sin * aside, height * CHANNEL.half, sin * outward + cos * aside);
    };
    const [nextU, nextV] = [new Vector3(), new Vector3()];
    const [beforeU, beforeV] = [new Vector3(), new Vector3()];
    lobes.sheet(around, up, 1, (u, v, target, facing) => {
      place(u, v, target);
      const steady = Math.min(0.995, Math.max(0.005, v));
      place(u + 0.004, steady, nextU).sub(place(u - 0.004, steady, beforeU));
      place(u, steady + 0.004, nextV).sub(place(u, steady - 0.004, beforeV));
      facing.crossVectors(nextV, nextU).normalize();
      // From the middle of the lobe, the normal has to point away.
      if (facing.x * (target.x - cos * 0.8) + facing.z * (target.z - sin * 0.8) + facing.y * target.y * 0.3 < 0) facing.negate();
      const share = clamp01(0.5 - Math.cos(u * Math.PI * 2) * 0.75);
      inward.push(-cos * share, -sin * share);
    });
  }
  const shape = lobes.build();
  shape.setAttribute('inward', new BufferAttribute(new Float32Array(inward), 2));
  return shape;
}

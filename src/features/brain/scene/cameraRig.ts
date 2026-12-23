/**
 * Moves the camera: orbit controls for the visitor, smooth flights to regions, zoom steps, and keeping the
 * brain centred in the part of the screen that no panel covers. Plain Three.js without React.
 */
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clampTarget, fitDistance, fitPoints, interpolatePose, MIN_DISTANCE, type CameraPose, type Inset, type Size } from './cameraMath.ts';
import type { Direction } from './regionViews.ts';

const FLIGHT_SECONDS = 1.1;
const ZOOM_SECONDS = 0.3;
const ZOOM_STEP = 0.75;
/** Share of the speed that the glide after a drag loses in one sixtieth of a second. */
const DAMPING = 0.09;

/** Shows a sphere, seen from a direction or from where the camera already is. It stays in view however it is turned. */
export interface SphereShot {
  center: Vector3;
  radius: number;
  direction: Direction | null;
}

/** Shows all points as large as possible, with `lean` as near to the middle as they allow. */
export interface PointsShot {
  points: readonly Vector3[];
  lean: Vector3;
  direction: Direction;
}

/** What the camera should show. */
export type Shot = SphereShot | PointsShot;

/** A movement in progress. */
interface Flight {
  from: CameraPose;
  to: CameraPose;
  fromInset: Inset;
  seconds: number;
  elapsed: number;
}

const NO_INSET: Inset = { top: 0, right: 0, bottom: 0, left: 0 };

/** Drives one camera. Call `tick` once per frame. */
export class CameraRig {
  private readonly controls: OrbitControls;
  private flight: Flight | null = null;
  private size: Size = { width: 1, height: 1 };
  /** Inset wanted by the page, and the one on screen now. They differ during a flight. */
  private inset: Inset = NO_INSET;
  private shownInset: Inset = NO_INSET;
  private shot: Shot | null = null;
  private started = false;

  /**
   * Attaches the controls to an element. `wake` must request a new frame; `onInteract` is called when the
   * visitor starts to rotate, zoom or pan.
   */
  constructor(
    private readonly camera: PerspectiveCamera,
    element: HTMLElement,
    wake: () => void,
    onInteract: () => void,
  ) {
    this.controls = new OrbitControls(camera, element);
    this.controls.enableDamping = true;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.8;
    this.controls.minDistance = MIN_DISTANCE;
    this.controls.addEventListener('change', wake);
    this.controls.addEventListener('start', () => {
      this.flight = null;
      this.shownInset = this.inset;
      // From now on the view belongs to the visitor: a resize must not take it away.
      this.shot = null;
      onInteract();
      wake();
    });
  }

  /** Tells the rig how large the canvas is and which edges are covered. */
  setFrame(size: Size, inset: Inset) {
    const changed =
      size.width !== this.size.width ||
      size.height !== this.size.height ||
      (['top', 'right', 'bottom', 'left'] as const).some((edge) => inset[edge] !== this.inset[edge]);
    this.size = size;
    this.inset = inset;
    if (!changed) return;
    if (this.shot && this.started) this.show(this.shot);
    else if (this.started) this.fly(this.pose(), ZOOM_SECONDS);
  }

  /** Flies to a shot. The very first one appears at once. */
  show(shot: Shot) {
    this.shot = shot;
    const to = 'points' in shot
      ? fitPoints(shot.points, shot.lean, shot.direction, this.camera.fov, this.size, this.inset)
      : this.poseFor(shot);
    const distance = to.position.distanceTo(to.target);
    this.controls.maxDistance = Math.max(this.controls.maxDistance === Infinity ? 0 : this.controls.maxDistance, distance * 1.5);
    this.fly(to, this.started ? FLIGHT_SECONDS : 0);
    this.started = true;
  }

  /** Returns the pose that fits a sphere into the free part of the screen. */
  private poseFor({ center, radius, direction }: SphereShot): CameraPose {
    const target = clampTarget(center.clone());
    const back = direction ? new Vector3(...direction) : new Vector3().subVectors(this.camera.position, this.controls.target);
    const distance = fitDistance(radius, this.camera.fov, this.size, this.inset);
    return { target, position: back.setLength(distance).add(target) };
  }

  /** Moves one step closer (`in`) or further away (`out`). */
  zoom(way: 'in' | 'out') {
    const { position, target } = this.flight?.to ?? this.pose();
    const offset = new Vector3().subVectors(position, target);
    const wanted = offset.length() * (way === 'in' ? ZOOM_STEP : 1 / ZOOM_STEP);
    offset.setLength(MathUtils.clamp(wanted, this.controls.minDistance, this.controls.maxDistance));
    this.shot = null;
    this.fly({ target: target.clone(), position: offset.add(target) }, ZOOM_SECONDS);
  }

  /** Returns the current pose as a copy. */
  private pose(): CameraPose {
    return { position: this.camera.position.clone(), target: this.controls.target.clone() };
  }

  /** Starts a movement from the current pose. */
  private fly(to: CameraPose, seconds: number) {
    this.flight = { from: this.pose(), to, fromInset: this.shownInset, seconds, elapsed: 0 };
  }

  /** Moves the camera forward by `delta` seconds. Returns true while it flies, or turns and glides by hand. */
  tick(delta: number): boolean {
    const { flight, controls, camera } = this;
    if (flight) {
      flight.elapsed += delta;
      const time = flight.seconds > 0 ? Math.min(flight.elapsed / flight.seconds, 1) : 1;
      const share = MathUtils.smootherstep(time, 0, 1);
      const pose = interpolatePose(flight.from, flight.to, share);
      camera.position.copy(pose.position);
      controls.target.copy(pose.target);
      this.shownInset = {
        top: MathUtils.lerp(flight.fromInset.top, this.inset.top, share),
        right: MathUtils.lerp(flight.fromInset.right, this.inset.right, share),
        bottom: MathUtils.lerp(flight.fromInset.bottom, this.inset.bottom, share),
        left: MathUtils.lerp(flight.fromInset.left, this.inset.left, share),
      };
      if (time === 1) this.flight = null;
    }
    clampTarget(controls.target);
    // Without damping during a flight, or the last drag would push the camera off its path.
    controls.enableDamping = !flight;
    // The controls slow down once per call. Counted in time instead, a glide of one second does not become a minute
    // on a device that draws only one frame per second.
    controls.dampingFactor = 1 - (1 - DAMPING) ** (delta * 60);
    const moved = controls.update();
    this.applyInset();
    return this.flight !== null || moved;
  }

  /** Shifts the picture so that its centre lies in the middle of the free part of the canvas. */
  private applyInset() {
    const { width, height } = this.size;
    const { top, right, bottom, left } = this.shownInset;
    this.camera.setViewOffset(width, height, (right - left) / 2, (bottom - top) / 2, width, height);
  }

  /** Removes the event listeners. */
  dispose() {
    this.controls.dispose();
    this.camera.clearViewOffset();
  }
}

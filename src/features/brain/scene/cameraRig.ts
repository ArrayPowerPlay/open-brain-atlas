/**
 * Moves the camera: orbit controls for the visitor, smooth flights to regions, zoom steps, and keeping the
 * brain centred in the part of the screen that no panel covers. Plain Three.js without React.
 */
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clampTarget, fitDistance, fitPoints, interpolatePose, MIN_DISTANCE, type CameraPose, type Inset, type Size } from './cameraMath.ts';
import { coast } from './motion.ts';
import type { Direction } from './regionViews.ts';

const FLIGHT_SECONDS = 1.1;
const ZOOM_SECONDS = 0.3;
const ZOOM_STEP = 0.75;
/** Share of the speed that the glide after a drag loses in one sixtieth of a second. */
const DAMPING = 0.09;
/** Highest speed that a flight takes over from the movement before it, in units per second. */
const TOP_SPEED = 12;
const EDGES = ['top', 'right', 'bottom', 'left'] as const;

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
  /** How fast the camera and its target moved when this flight began, so that it goes on without a jerk. */
  drift: CameraPose;
  fromInset: Inset;
  insetDrift: Inset;
  seconds: number;
  elapsed: number;
}

const NO_INSET: Inset = { top: 0, right: 0, bottom: 0, left: 0 };
/** Creates a pose with all values 0. */
const emptyPose = (): CameraPose => ({ position: new Vector3(), target: new Vector3() });

/** Drives one camera. Call `tick` once per frame. */
export class CameraRig {
  private readonly controls: OrbitControls;
  private flight: Flight | null = null;
  private size: Size = { width: 1, height: 1 };
  /** Inset wanted by the page, and the one on screen now. They differ during a flight. */
  private inset: Inset = NO_INSET;
  private readonly shownInset: Inset = { ...NO_INSET };
  /** Where everything was in the last frame, and its speed per second then. */
  private readonly last = { pose: emptyPose(), inset: { ...NO_INSET } };
  private readonly speed = { pose: emptyPose(), inset: { ...NO_INSET } };
  /** Used again in every frame. */
  private readonly coasting = emptyPose();
  private readonly flown = emptyPose();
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
      Object.assign(this.shownInset, this.inset);
      this.stop();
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
      EDGES.some((edge) => inset[edge] !== this.inset[edge]);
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
    const { pose, inset } = this.speed;
    const drift = { position: pose.position.clone(), target: pose.target.clone() };
    this.flight = { from: this.pose(), to, drift, fromInset: { ...this.shownInset }, insetDrift: { ...inset }, seconds, elapsed: 0 };
  }

  /** Forgets how fast the camera was. */
  private stop() {
    this.speed.pose.position.set(0, 0, 0);
    this.speed.pose.target.set(0, 0, 0);
    Object.assign(this.speed.inset, NO_INSET);
  }

  /** Remembers where everything is now, and how fast it got there. */
  private measureSpeed(delta: number) {
    const { last, speed, camera, controls } = this;
    speed.pose.position.subVectors(camera.position, last.pose.position).divideScalar(delta).clampLength(0, TOP_SPEED);
    speed.pose.target.subVectors(controls.target, last.pose.target).divideScalar(delta).clampLength(0, TOP_SPEED);
    for (const edge of EDGES) speed.inset[edge] = (this.shownInset[edge] - last.inset[edge]) / delta;
    this.remember();
  }

  /** Remembers where everything is now. */
  private remember() {
    this.last.pose.position.copy(this.camera.position);
    this.last.pose.target.copy(this.controls.target);
    Object.assign(this.last.inset, this.shownInset);
  }

  /** Moves the camera forward by `delta` seconds. Returns true while it flies, or turns and glides by hand. */
  tick(delta: number): boolean {
    const { flight, controls, camera } = this;
    if (flight) {
      flight.elapsed += delta;
      const time = flight.seconds > 0 ? Math.min(flight.elapsed / flight.seconds, 1) : 1;
      const share = MathUtils.smootherstep(time, 0, 1);
      // The old movement runs out while the new one takes over.
      const further = coast(flight.elapsed);
      this.coasting.position.copy(flight.from.position).addScaledVector(flight.drift.position, further);
      this.coasting.target.copy(flight.from.target).addScaledVector(flight.drift.target, further);
      const pose = interpolatePose(this.coasting, flight.to, share, this.flown);
      camera.position.copy(pose.position);
      controls.target.copy(pose.target);
      for (const edge of EDGES) {
        const start = flight.fromInset[edge] + flight.insetDrift[edge] * further;
        this.shownInset[edge] = MathUtils.lerp(start, this.inset[edge], share);
      }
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
    if (flight?.seconds === 0) this.remember();
    else this.measureSpeed(delta);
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

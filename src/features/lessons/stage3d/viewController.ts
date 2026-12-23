/**
 * Lets the visitor turn and zoom a 3D stage. The first drag takes the camera out of the scene's hands; it stays where
 * the visitor leaves it until they ask to go back.
 *
 * On touch screens a swipe up or down still scrolls the page (`touch-action: pan-y`), a swipe to the side turns the
 * scene, and two fingers zoom. The mouse wheel scrolls the page as well, until the visitor has started to turn or zoom.
 */
import { easeBack, turn, zoom, ZOOM_LIMITS, type CameraPose } from './cameraPath.ts';

/** How far, in pixels, a pointer may move and still count as a click. */
const CLICK_TOLERANCE = 6;
/** Turn in radians for a drag across the whole height of the picture. */
const DRAG_TURN = 2.6;
const KEY_TURN = 0.16;
const BUTTON_ZOOM = 0.78;
/** Seconds that the way back to the scene takes. */
const RETURN_SECONDS = 0.7;

const KEYS: Readonly<Record<string, readonly [azimuth: number, elevation: number]>> = {
  ArrowLeft: [-KEY_TURN, 0],
  ArrowRight: [KEY_TURN, 0],
  ArrowUp: [0, KEY_TURN],
  ArrowDown: [0, -KEY_TURN],
};

/** Keeps the visitor's own view, and turns what the pointer, keys and wheel do into changes of it. */
export class ViewController {
  /** The pose on screen, the visitor's own pose, and the way back to the scene. */
  private shown: CameraPose | undefined;
  private own: CameraPose | undefined;
  private back: { from: CameraPose; start: number } | undefined;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private start = { x: 0, y: 0 };
  private travelled = 0;
  private dragged = false;
  private readonly refresh: () => void;
  private readonly onFreeChange: (free: boolean) => void;

  /** `refresh` asks for a new picture, `onFreeChange` hears whether the visitor has taken over the camera. */
  constructor(refresh: () => void, onFreeChange: (free: boolean) => void) {
    this.refresh = refresh;
    this.onFreeChange = onFreeChange;
  }

  /** Whether the press that just ended was a drag, which must not count as a click. */
  get wasDragged() {
    return this.dragged;
  }

  /** Returns the pose to draw, given the scene's own one, and whether the camera is still on its way back. */
  resolve(scripted: CameraPose): { pose: CameraPose; moving: boolean } {
    let pose = this.own ?? scripted;
    if (this.back) {
      const share = (performance.now() - this.back.start) / 1000 / RETURN_SECONDS;
      pose = easeBack(this.back.from, scripted, share);
      if (share >= 1) this.back = undefined;
    }
    this.shown = pose;
    return { pose, moving: this.back !== undefined };
  }

  /** Changes the visitor's own pose, starting from what is on screen. */
  private change(alter: (pose: CameraPose) => CameraPose) {
    const current = this.own ?? this.shown;
    if (!current) return;
    this.own = this.shown = alter(current);
    this.back = undefined;
    this.onFreeChange(true);
    this.refresh();
  }

  /** Moves one step closer or farther away. */
  step(direction: 'in' | 'out') {
    this.change((pose) => zoom(pose, direction === 'in' ? BUTTON_ZOOM : 1 / BUTTON_ZOOM));
  }

  /** Flies back to the view of the scene. */
  release() {
    if (this.own) this.back = { from: this.own, start: performance.now() };
    this.own = undefined;
    this.onFreeChange(false);
    this.refresh();
  }

  /** Remembers where a finger or the mouse button went down. */
  press(id: number, x: number, y: number) {
    if (this.pointers.size === 0) {
      this.start = { x, y };
      this.travelled = 0;
      this.dragged = false;
    }
    this.pointers.set(id, { x, y });
  }

  /**
   * Turns with one pointer and zooms with two. Returns whether this is a drag by now. A finger that sets out up or down
   * is about to scroll the page; the browser reports its first steps before it takes over.
   */
  move(id: number, x: number, y: number, height: number, touch = false): boolean {
    const last = this.pointers.get(id);
    if (!last) return false;
    const before = this.spread();
    this.travelled += Math.hypot(x - last.x, y - last.y);
    this.pointers.set(id, { x, y });
    if (this.travelled < CLICK_TOLERANCE) return false;
    const scrolls = touch && this.pointers.size === 1 && Math.abs(y - this.start.y) >= Math.abs(x - this.start.x);
    if (scrolls && !this.dragged) return false;
    this.dragged = true;
    if (this.pointers.size > 1) this.change((pose) => zoom(pose, before / Math.max(this.spread(), 1)));
    else {
      const scale = DRAG_TURN / height;
      this.change((pose) => turn(pose, (last.x - x) * scale, (y - last.y) * scale));
    }
    return true;
  }

  /** Forgets a pointer that was lifted or taken over by the browser for scrolling. */
  lift(id: number) {
    this.pointers.delete(id);
  }

  /** Returns the distance between two fingers. */
  private spread(): number {
    const [first, second] = [...this.pointers.values()];
    return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0;
  }

  /** Turns with an arrow key. Returns whether the key was one. */
  key(name: string): boolean {
    // A key press is never the end of a drag.
    this.dragged = false;
    const step = KEYS[name];
    if (step) this.change((pose) => turn(pose, ...step));
    return step !== undefined;
  }

  /**
   * Zooms with the wheel once the visitor has taken over, or with Ctrl held (a pinch on a touchpad). Returns whether it
   * did; if not, also at the nearest and farthest distance, the wheel should scroll the page.
   */
  wheel(delta: number, pinch: boolean): boolean {
    const current = this.own ?? this.shown;
    if (!current || (!this.own && !pinch)) return false;
    if (delta > 0 ? current.distance >= ZOOM_LIMITS.far : current.distance <= ZOOM_LIMITS.near) return false;
    this.change((pose) => zoom(pose, Math.exp(delta * (pinch ? 0.01 : 0.0012))));
    return true;
  }
}

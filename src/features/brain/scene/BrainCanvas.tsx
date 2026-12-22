/**
 * Draws the 3D brain and reports what the visitor points at. This file pulls in Three.js, so pages should
 * use BrainView.tsx, which loads it on demand.
 */
import { useGLTF } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type Ref,
} from 'react';
import { CanvasTexture, Raycaster, Vector2, type Group, type PerspectiveCamera } from 'three';
import { Loading } from '../../../components/Loading.tsx';
import type { Layer, RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import { useTheme } from '../../../theme/theme.ts';
import styles from './BrainCanvas.module.css';
import { BrainModel } from './brainModel.ts';
import type { Inset } from './cameraMath.ts';
import { CameraRig } from './cameraRig.ts';
import type { Palette, SceneView } from './meshLook.ts';
import { HOME_DIRECTION, REGION_VIEWS } from './regionViews.ts';

const MODEL_URL = `${import.meta.env.BASE_URL}models/brain.glb`;
const FIELD_OF_VIEW = 28;
/** Radius of the sphere to fit when the whole brain is shown. Slightly tight: the brain is not a sphere. */
const HOME_RADIUS = 1.06;
/** Smallest and largest sphere to fit around one region, so small regions keep some surroundings. */
const REGION_RADIUS = { min: 0.84, max: 1, margin: 1.4 };
/** How far the camera aims from the centre of the brain towards the region: 1 centres the region itself. */
const REGION_AIM = 0.6;
/** How far, in pixels, a pointer may move between press and release and still count as a click. */
const CLICK_TOLERANCE = { mouse: 5, touch: 12 };
/** Longest time step for animations, in seconds. Slow devices then play them slower instead of jumping. */
const MAX_STEP = 0.1;

/** Commands for buttons outside the canvas. */
export interface BrainCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  /** Flies back to the opening view of the whole brain. */
  resetView: () => void;
}

export interface BrainCanvasProps {
  /** Spoken description of the picture. */
  label: string;
  /** Layers to draw. Highlighted regions are drawn even when their layer is not listed. */
  visibleLayers: readonly Layer[];
  /** Regions that stay although their layer is not listed, without being emphasised. Pass a stable list. */
  keptRegions?: readonly RegionId[];
  /** Regions to emphasise, together with their child regions. */
  highlighted?: readonly RegionId[];
  /** Mute the other regions and turn whatever covers a highlighted region to glass. Default true. */
  dimOthers?: boolean;
  /** `neutral` hides the region colours, so that they cannot hint at an answer. Default `regions`. */
  palette?: Palette;
  /** The camera flies to this region. With null it moves back to show the whole brain. */
  focus?: RegionId | null;
  /** Edges of the canvas covered by panels, in pixels; the brain stays centred in the rest. */
  inset?: Partial<Inset>;
  /** Text next to the mouse pointer for the region under it. Return null to give nothing away. */
  getHoverLabel?: (region: RegionId) => string | null;
  /** Called on a click or tap on a region. Dragging does not count. Without it, regions do not react. */
  onRegionClick?: (region: RegionId) => void;
  /** Called every time the visitor starts to rotate, zoom, pan or click. */
  onInteract?: () => void;
  ref?: Ref<BrainCanvasHandle>;
}

/** What the pointer handlers need from the scene inside the canvas. */
interface SceneHandle extends BrainCanvasHandle {
  /** Returns the region at a point given in pixels from the top left of the canvas. */
  pick: (x: number, y: number) => RegionId | null;
}

/** Soft light that follows the camera, so the side facing the visitor is always well lit. */
function Lights() {
  const group = useRef<Group>(null);
  useFrame(({ camera }) => {
    group.current?.quaternion.copy(camera.quaternion);
  });
  return (
    <>
      <hemisphereLight args={['#ffffff', '#b9aaa0', 1.5]} />
      <group ref={group}>
        <directionalLight color="#fff6ea" intensity={2.2} position={[-2, 3, 7.7]} />
        <directionalLight color="#dfe9ff" intensity={0.8} position={[3, 0.5, 4.2]} />
      </group>
    </>
  );
}

/** Draws a round, fading shadow into a texture. */
function createShadowTexture(color: string): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.35, `${color}aa`);
    gradient.addColorStop(0.7, `${color}33`);
    gradient.addColorStop(1, `${color}00`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(canvas);
}

/** A soft shadow on an invisible floor. It is only seen from above. */
function FloorShadow({ y, theme }: { y: number; theme: string }) {
  // The colour token depends on the theme.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const texture = useMemo(() => createShadowTexture(readToken('--brain-shadow')), [theme]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, y, -0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 2.2, 1]} renderOrder={-1}>
      <planeGeometry />
      <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0.28} toneMapped={false} />
    </mesh>
  );
}

interface SceneProps {
  view: SceneView;
  focus: RegionId | null;
  inset: Inset;
  /** Told before every frame whether the picture is still changing. Must be stable. */
  onMotion: (moving: boolean) => void;
  onInteract: () => void;
  onReady: () => void;
  ref: Ref<SceneHandle>;
}

/** Everything inside the canvas. Suspends while the model is downloading. */
function Scene({ view, focus, inset, onMotion, onInteract, onReady, ref }: SceneProps) {
  const { scene } = useGLTF(MODEL_URL, false, true);
  const { theme } = useTheme();
  const { gl, size, invalidate, camera } = useThree();
  // The first view is only the starting point; later ones arrive through setView.
  const [model] = useState(() => new BrainModel(scene, view));
  const [bounds] = useState(() => model.getBounds(null));
  const rig = useRef<CameraRig | null>(null);
  const wasMoving = useRef(false);

  /** Asks for a new frame, and marks the picture as changing until the scene comes to rest. */
  const wake = useCallback(() => {
    onMotion(true);
    invalidate();
  }, [onMotion, invalidate]);

  useEffect(() => {
    model.preparePicking();
    return () => model.dispose();
  }, [model]);

  useLayoutEffect(() => {
    const created = new CameraRig(camera as PerspectiveCamera, gl.domElement, wake, onInteract);
    rig.current = created;
    gl.domElement.addEventListener('webglcontextrestored', wake);
    return () => {
      gl.domElement.removeEventListener('webglcontextrestored', wake);
      created.dispose();
    };
  }, [camera, gl, wake, onInteract]);

  useLayoutEffect(() => {
    model.setView(view);
    wake();
  }, [model, view, wake]);

  useEffect(() => {
    model.updateColors();
    wake();
  }, [model, theme, wake]);

  useLayoutEffect(() => {
    rig.current?.setFrame(size, inset);
    wake();
  }, [size, inset, wake]);

  // After setFrame, so that the flight already knows how much room there is.
  useLayoutEffect(() => {
    if (focus) {
      const { center, radius } = model.getBounds(focus);
      const { min, max, margin } = REGION_RADIUS;
      rig.current?.show({
        center: center.lerp(bounds.center, 1 - REGION_AIM),
        radius: Math.min(Math.max(radius * margin, min), max),
        direction: REGION_VIEWS[focus].direction,
      });
    } else {
      // Closing a region keeps the side the visitor is looking at.
      rig.current?.show({ center: bounds.center, radius: HOME_RADIUS, direction: null });
    }
    wake();
  }, [focus, model, bounds, wake]);

  useImperativeHandle(ref, () => {
    const raycaster = new Raycaster();
    return {
      zoomIn: () => {
        rig.current?.zoom('in');
        wake();
      },
      zoomOut: () => {
        rig.current?.zoom('out');
        wake();
      },
      resetView: () => {
        rig.current?.show({ center: bounds.center, radius: HOME_RADIUS, direction: HOME_DIRECTION });
        wake();
      },
      pick: (x, y) => {
        const { clientWidth, clientHeight } = gl.domElement;
        raycaster.setFromCamera(new Vector2((x / clientWidth) * 2 - 1, 1 - (y / clientHeight) * 2), camera);
        return model.pick(raycaster);
      },
    };
  }, [bounds, camera, gl, model, wake]);

  useFrame((_, delta) => {
    // After a pause, `delta` covers the whole pause; start again with one normal frame.
    const step = wasMoving.current ? Math.min(delta, MAX_STEP) : 1 / 60;
    const cameraMoving = rig.current?.tick(step) ?? false;
    const lookMoving = model.tick(step);
    const moving = cameraMoving || lookMoving;
    if (moving) invalidate();
    // R3F draws right after this callback, so "still" is true as soon as the browser shows the frame.
    onMotion(moving);
    onReady();
    wasMoving.current = moving;
  });

  return (
    <>
      <Lights />
      <FloorShadow y={bounds.bottom - 0.03} theme={theme} />
      <primitive object={model.group} />
    </>
  );
}

const NO_REGIONS: readonly RegionId[] = [];

/**
 * Renders the interactive brain and fills its parent, which must have a size and a position. The root element has
 * `data-scene="loading" | "moving" | "still"`, so tests and scripts can wait for a finished picture.
 */
export default function BrainCanvas({
  label,
  visibleLayers,
  keptRegions = NO_REGIONS,
  highlighted = NO_REGIONS,
  dimOthers = true,
  palette = 'regions',
  focus = null,
  inset,
  getHoverLabel,
  onRegionClick,
  onInteract,
  ref,
}: BrainCanvasProps) {
  const { t } = useI18n();
  const frame = useRef<HTMLDivElement>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle>(null);
  const press = useRef<{ x: number; y: number; id: number } | null>(null);
  const pendingHover = useRef(0);
  const [hovered, setHovered] = useState<RegionId | null>(null);
  const [ready, setReady] = useState(false);
  const { top = 0, right = 0, bottom = 0, left = 0 } = inset ?? {};
  const fullInset = useMemo(() => ({ top, right, bottom, left }), [top, right, bottom, left]);
  const view = useMemo(
    () => ({ visibleLayers, kept: keptRegions, highlighted, hovered, dimOthers, palette }),
    [visibleLayers, keptRegions, highlighted, hovered, dimOthers, palette],
  );

  // Keeps the camera controls alive when the page passes a new function.
  const latestOnInteract = useRef(onInteract);
  useEffect(() => {
    latestOnInteract.current = onInteract;
  }, [onInteract]);
  const [reportInteract] = useState(() => () => latestOnInteract.current?.());
  // Written straight to the page: rendering again on every frame would be wasteful.
  const reportMotion = useCallback((moving: boolean) => {
    if (frame.current) frame.current.dataset.scene = moving ? 'moving' : 'still';
  }, []);
  const [markReady] = useState(() => () => setReady(true));

  useImperativeHandle(ref, () => ({
    zoomIn: () => scene.current?.zoomIn(),
    zoomOut: () => scene.current?.zoomOut(),
    resetView: () => scene.current?.resetView(),
  }), []);

  useEffect(() => () => cancelAnimationFrame(pendingHover.current), []);

  /** Returns the pointer position in pixels from the top left of the canvas. */
  const locate = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top, width: box.width };
  };

  /** Forgets the hovered region. */
  const stopHover = () => {
    cancelAnimationFrame(pendingHover.current);
    pendingHover.current = 0;
    setHovered(null);
  };

  /** Remembers where a press began, and ignores it as a click when a second finger comes down. */
  const handlePointerDown = (event: PointerEvent) => {
    stopHover();
    press.current = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null;
  };

  /** Looks for the region under the mouse, at most once per frame, and moves the name along. */
  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || event.buttons !== 0 || !onRegionClick) return;
    const { x, y, width } = locate(event);
    if (tooltip.current) {
      tooltip.current.style.translate = `${x}px ${y}px`;
      tooltip.current.dataset.side = x > width - 260 ? 'left' : 'right';
    }
    if (pendingHover.current) cancelAnimationFrame(pendingHover.current);
    pendingHover.current = requestAnimationFrame(() => {
      pendingHover.current = 0;
      setHovered(scene.current?.pick(x, y) ?? null);
    });
  };

  /** Selects the region under the pointer, unless the pointer was dragged. */
  const handlePointerUp = (event: PointerEvent) => {
    const start = press.current;
    press.current = null;
    if (!start || start.id !== event.pointerId || !onRegionClick) return;
    const tolerance = event.pointerType === 'touch' ? CLICK_TOLERANCE.touch : CLICK_TOLERANCE.mouse;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > tolerance) return;
    const { x, y } = locate(event);
    const region = scene.current?.pick(x, y);
    if (region) onRegionClick(region);
  };

  const hoverLabel = hovered && getHoverLabel?.(hovered);
  return (
    <div
      ref={frame}
      className={styles.frame}
      data-scene="loading"
      data-pointing={hovered !== null}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => (press.current = null)}
      onPointerLeave={stopHover}
    >
      <div role="img" aria-label={label} className={styles.canvas} data-ready={ready}>
        <Canvas frameloop="demand" dpr={[1, 2]} camera={{ fov: FIELD_OF_VIEW, near: 0.1, far: 60, position: [...HOME_DIRECTION] }}>
          <Suspense fallback={null}>
            <Scene
              ref={scene}
              view={view}
              focus={focus}
              inset={fullInset}
              onMotion={reportMotion}
              onInteract={reportInteract}
              onReady={markReady}
            />
          </Suspense>
        </Canvas>
      </div>
      {!ready && (
        <div className={styles.loading}>
          <Loading message={t('brain.loading')} />
        </div>
      )}
      <div ref={tooltip} className={styles.tooltip} aria-hidden="true" data-testid="hover-label">
        {hoverLabel && <span>{hoverLabel}</span>}
      </div>
    </div>
  );
}

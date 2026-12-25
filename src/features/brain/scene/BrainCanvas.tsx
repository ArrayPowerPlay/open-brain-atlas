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
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { CanvasTexture, Matrix4, Raycaster, Vector2, Vector3, type Group, type Object3D, type PerspectiveCamera } from 'three';
import { ErrorBoundary } from '../../../components/ErrorBoundary.tsx';
import { Loading } from '../../../components/Loading.tsx';
import type { Layer, RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import { useTheme, type Theme } from '../../../theme/theme.ts';
import styles from './BrainCanvas.module.css';
import { BrainModel, type Hit } from './brainModel.ts';
import type { Inset } from './cameraMath.ts';
import { CameraRig } from './cameraRig.ts';
import { MarkerLayer, type BrainMarker, type MarkerLayerHandle } from './MarkerLayer.tsx';
import { reserveForLabels } from './markerLayout.ts';
import { MarkerTracker } from './markerTracker.ts';
import type { Palette, SceneView } from './meshLook.ts';
import { StepClock } from './motion.ts';
import { FrameMeter, lowerQuality, pauseAfter, SETTINGS, startQuality, type QualitySettings } from './quality.ts';
import { HOME_DIRECTION, REGION_VIEWS, type Direction } from './regionViews.ts';

export type { BrainMarker } from './MarkerLayer.tsx';

/** Loads a model from the public folder, once for all pages. Suspends until it is there. */
const useModel = (file: string) => useGLTF(`${import.meta.env.BASE_URL}${file}`, false, true).scene;
const FIELD_OF_VIEW = 28;
/** Radius of the sphere to fit when the whole brain is shown. Slightly tight: the brain is not a sphere. */
const HOME_RADIUS = 1.06;
/** Nearer than this to the right edge, in pixels, the name of the hovered region hangs to the left of the pointer. */
const TOOLTIP_ROOM = 380;
/** How far, in pixels, a pointer may move between press and release and still count as a click. */
const CLICK_TOLERANCE = { mouse: 5, touch: 12 };
/**
 * Smallest change of the camera, far below a pixel, that counts as turning. After a drag the camera slows down for
 * hundreds of frames that nobody can tell apart; the markers must not keep the page drawing them all.
 */
const TURNING = 1e-4;
/** Lamps: light from everywhere (sky and ground), a warm main lamp and a cool one from the other side. */
const LAMPS = {
  dark: { sky: '#eaf0ff', ground: '#5a5480', ambient: 1.25, main: 2.5, side: 0.9 },
  light: { sky: '#ffffff', ground: '#b3a8b0', ambient: 1.6, main: 2.3, side: 0.8 },
} as const;

/** Least and most pixels drawn per CSS pixel, in each direction. The quality settings may lower the upper limit. */
const PIXEL_RATIO: [number, number] = [1, 2];

/** Commands for buttons outside the canvas. */
export interface BrainCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  /** Flies back to the opening view: `home`, or the whole brain. */
  resetView: () => void;
}

/** An opening view chosen by the page. */
export interface HomeView {
  /** Regions to bring near the middle of a picture that shows everything visible, or null for the whole brain. */
  regions: readonly RegionId[] | null;
  direction: Direction;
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
  /**
   * Draw the whole brain as glowing glass with signals running inside. This keeps the picture moving.
   * Leave it out where the brain never glows, so that nothing is prepared for it.
   */
  glowing?: boolean;
  /** Regions to paint in one colour, together with their child regions. Pass a stable list. */
  wholeRegions?: readonly RegionId[];
  /** Labels tied to regions by a line. They follow the brain, keep apart, and fade when their region is hidden. */
  markers?: readonly BrainMarker[];
  /** A region chosen by mistake. It gets a light mark, and the camera turns so that it is in view beside `focus`. */
  missed?: RegionId | null;
  /** The camera flies to the best side for this region. With null it moves back to the opening distance. */
  focus?: RegionId | null;
  /** Replaces the opening view. The camera flies there whenever another one is passed. Pass a stable object. */
  home?: HomeView | null;
  /** Edges of the canvas covered by panels, in pixels; the brain stays centred in the rest. */
  inset?: Partial<Inset>;
  /** Text next to the mouse pointer for the region under it. Without it, nothing is given away. */
  getHoverLabel?: (region: RegionId) => ReactNode;
  /** Called on a click or tap on a region. Dragging does not count. Without it, regions do not react. */
  onRegionClick?: (region: RegionId) => void;
  /** Called on a click or tap on white matter, which is no region. Only together with `onRegionClick`. */
  onTissueClick?: () => void;
  /** Called every time the visitor starts to rotate, zoom, pan or click. */
  onInteract?: () => void;
  ref?: Ref<BrainCanvasHandle>;
}

/** What the pointer handlers need from the scene inside the canvas. */
interface SceneHandle extends BrainCanvasHandle {
  /** Returns what is at a point given in pixels from the top left of the canvas, or null beside the brain. */
  pick: (x: number, y: number) => Hit | null;
  /** Asks for a new frame, for example after a label changed its size. */
  refresh: () => void;
}

/** Soft light that follows the camera, so the side facing the visitor is always well lit. */
function Lights({ theme }: { theme: Theme }) {
  const group = useRef<Group>(null);
  const { sky, ground, ambient, main, side } = LAMPS[theme];
  useFrame(({ camera }) => {
    group.current?.quaternion.copy(camera.quaternion);
  });
  return (
    <>
      <hemisphereLight color={sky} groundColor={ground} intensity={ambient} />
      <group ref={group}>
        <directionalLight color="#fff3e6" intensity={main} position={[-2, 3, 7.7]} />
        <directionalLight color="#cfdcff" intensity={side} position={[3, 0.5, 4.2]} />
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

/** Loads another model in the background and hands it over. Draws nothing. */
function ModelLoader({ file, onLoad }: { file: string; onLoad: (source: Object3D) => void }) {
  const source = useModel(file);
  useEffect(() => onLoad(source), [source, onLoad]);
  return null;
}

interface SceneProps {
  view: SceneView;
  quality: QualitySettings;
  /** The model on screen. Until the one that `quality` asks for has arrived, it is another. */
  modelFile: string;
  wholeRegions: readonly RegionId[];
  focus: RegionId | null;
  missed: RegionId | null;
  home: HomeView | null;
  inset: Inset;
  /** The marked regions, and the layer that draws their labels. */
  marked: readonly RegionId[];
  /** Keep room beside the brain for the labels. */
  reserveLabels: boolean;
  markerLayer: RefObject<MarkerLayerHandle | null>;
  /** Told before every frame whether the picture is still changing. Must be stable. */
  onMotion: (moving: boolean) => void;
  onInteract: () => void;
  onReady: () => void;
  /** Called when the device draws too slowly for the present quality. Must be stable. */
  onSlow: () => void;
  /** Called with the file of the model that is drawn from now on, whenever that is another one. Must be stable. */
  onModel: (file: string) => void;
  ref: Ref<SceneHandle>;
}

/** Everything inside the canvas. Suspends while the model is downloading. */
function Scene({
  view,
  quality,
  modelFile,
  wholeRegions,
  focus,
  missed,
  home,
  inset,
  marked,
  reserveLabels,
  markerLayer,
  onMotion,
  onInteract,
  onReady,
  onSlow,
  onModel,
  ref,
}: SceneProps) {
  // A slow device changes to a lighter file, which must not take away the picture while it loads. So only the first one
  // is loaded here, where the whole scene waits for it.
  const [firstFile] = useState(modelFile);
  const [loadFailed, setLoadFailed] = useState(false);
  const isChangingModel = quality.model !== modelFile && !loadFailed;
  const scene = useModel(firstFile);
  const { theme } = useTheme();
  const { gl, size, viewport, invalidate, camera, scene: stage } = useThree();
  // The first view is only the starting point; later ones arrive through setView.
  const [model] = useState(() => new BrainModel(scene, view));
  const [bounds] = useState(() => model.getBounds(null));
  const [outline] = useState(() => model.getOutline('whole'));
  const rig = useRef<CameraRig | null>(null);
  const wasMoving = useRef(false);
  const [tracker] = useState(() => new MarkerTracker(model));
  /** What the markers were last looked for with. `canPick` is false until looking for them is fast. */
  const search = useRef({ canPick: false, done: false, projection: new Matrix4(), last: new Matrix4() });
  const hasMarkers = marked.length > 0;
  const [meter] = useState(() => new FrameMeter());
  const [clock] = useState(() => new StepClock());
  const pause = useRef(0);
  const pixelRatio = Math.min(viewport.dpr, quality.pixelRatio);

  /** Asks for a new frame, and marks the picture as changing until the scene comes to rest. */
  const wake = useCallback(() => {
    onMotion(true);
    invalidate();
  }, [onMotion, invalidate]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      // Compiles in the background where the browser can.
      model.prepareLooks((group) => void gl.compileAsync(group, camera, stage));
      model.preparePicking(() => {
        search.current.canPick = true;
        wake();
      });
    });
    return () => {
      window.clearTimeout(timer);
      model.dispose();
    };
  }, [model, gl, camera, stage, wake]);

  /** Goes on with the shapes of another model. The markers look for their places again, which lie a hair's breadth elsewhere. */
  const changeModel = useCallback(
    (source: Object3D) => {
      model.replaceShapes(source, () => {
        search.current.canPick = true;
        search.current.done = false;
        meter.reset();
        onModel(quality.model);
        wake();
      });
    },
    [model, meter, quality.model, onModel, wake],
  );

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
    model.setQuality(quality);
    meter.reset();
    wake();
  }, [model, meter, quality, wake]);

  useEffect(() => {
    /** Signals rest while the browser tab is hidden; this sets them going again. */
    const resume = () => {
      wasMoving.current = false;
      if (!document.hidden) invalidate();
    };
    document.addEventListener('visibilitychange', resume);
    return () => {
      document.removeEventListener('visibilitychange', resume);
      window.clearTimeout(pause.current);
    };
  }, [invalidate]);

  useLayoutEffect(() => {
    model.setView(view);
    wake();
  }, [model, view, wake]);

  useEffect(() => {
    model.updateColors(theme, wholeRegions);
    wake();
  }, [model, theme, wholeRegions, wake]);

  // After setView, so that the markers look for what is visible now.
  useLayoutEffect(() => {
    tracker.reset(marked);
    search.current.done = false;
    wake();
  }, [tracker, marked, view.visibleLayers, wake]);

  useLayoutEffect(() => {
    rig.current?.setFrame(size, reserveLabels ? reserveForLabels(size, inset) : inset);
    wake();
  }, [size, inset, reserveLabels, wake]);

  /** Flies to the opening view that the page asked for. */
  const showHome = useCallback(
    ({ regions, direction }: HomeView) => {
      rig.current?.show(
        regions
          ? { points: model.getOutline('visible'), lean: model.getBounds(regions).center, direction }
          : { center: bounds.center, radius: HOME_RADIUS, direction },
      );
    },
    [model, bounds],
  );

  // After setFrame, so that the flight already knows how much room there is.
  useLayoutEffect(() => {
    if (focus) {
      const shown = missed ? [focus, missed] : [focus];
      // Every region is seen from the brain's left, so the way between two such sides shows both.
      const direction = shown.reduce(
        (sum, id) => sum.add(new Vector3(...REGION_VIEWS[id].direction).normalize()),
        new Vector3(),
      );
      rig.current?.show({
        points: outline,
        lean: model.getBounds(shown).center,
        direction: [direction.x, direction.y, direction.z],
      });
    } else if (home) {
      showHome(home);
    } else {
      // Closing a region keeps the side the visitor is looking at.
      rig.current?.show({ center: bounds.center, radius: HOME_RADIUS, direction: null });
    }
    wake();
  }, [focus, missed, home, showHome, model, bounds, outline, wake]);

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
        showHome(home ?? { regions: null, direction: HOME_DIRECTION });
        wake();
      },
      refresh: wake,
      pick: (x, y) => {
        const { clientWidth, clientHeight } = gl.domElement;
        raycaster.setFromCamera(new Vector2((x / clientWidth) * 2 - 1, 1 - (y / clientHeight) * 2), camera);
        return model.hit(raycaster);
      },
    };
  }, [camera, gl, home, showHome, model, wake]);

  /**
   * Moves the labels to where their regions are in this frame. New places on the brain are looked for only when the
   * picture is at rest. Returns true when another frame is needed.
   */
  const updateMarkers = (step: number, moving: boolean) => {
    if (!hasMarkers || !search.current.canPick) return false;
    const eye = camera as PerspectiveCamera;
    eye.updateMatrixWorld();
    const { projection, last: { elements: last } } = search.current;
    search.current.last.copy(projection);
    projection.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    const turning = moving || projection.elements.some((value, index) => Math.abs(value - (last[index] ?? 0)) > TURNING);
    if (turning) search.current.done = false;
    else if (!search.current.done) {
      tracker.search(eye, size);
      search.current.done = true;
    }
    const settling = markerLayer.current?.place(tracker.track(eye, size), step) ?? false;
    return settling || turning;
  };

  useFrame((_, delta) => {
    // Changed here, right before drawing: anywhere else the canvas would be empty for a moment.
    if (gl.getPixelRatio() !== pixelRatio) gl.setPixelRatio(pixelRatio);
    // After a pause, `delta` covers the whole pause; the clock starts again with one normal frame.
    const step = clock.next(delta, !wasMoving.current);
    // While a lighter model is on its way, frames tell nothing about how fast that one will be.
    if (!wasMoving.current || isChangingModel) meter.reset();
    else if (meter.add(delta)) onSlow();
    model.setDistance(camera.position.distanceTo(bounds.center));
    const cameraMoving = rig.current?.tick(step) ?? false;
    const lookMoving = model.tick(step);
    const markersMoving = updateMarkers(step, cameraMoving || lookMoving);
    const moving = cameraMoving || lookMoving || markersMoving;
    if (moving) invalidate();
    // R3F draws right after this callback, so "still" is true as soon as the browser shows the frame. While markers
    // wait for fast picking, nothing moves but the picture is not finished either.
    onMotion(moving || (hasMarkers && !search.current.canPick));
    onReady();
    // Signals run on their own: the page counts as still, so that nothing waits for them.
    const isRunning = model.hasSignals && !document.hidden;
    if (isRunning && !moving) {
      window.clearTimeout(pause.current);
      const rest = pauseAfter(wasMoving.current ? delta : step, quality);
      if (rest > 0) pause.current = window.setTimeout(invalidate, rest);
      else invalidate();
    }
    wasMoving.current = moving || isRunning;
  });

  return (
    <>
      <Lights theme={theme} />
      <FloorShadow y={bounds.bottom - 0.03} theme={theme} />
      <primitive object={model.group} />
      {isChangingModel && (
        // Without the lighter model, the one on screen stays.
        <ErrorBoundary fallback={null} onFail={() => setLoadFailed(true)}>
          <Suspense fallback={null}>
            <ModelLoader file={quality.model} onLoad={changeModel} />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
}

const NO_REGIONS: readonly RegionId[] = [];
const NO_MARKERS: readonly BrainMarker[] = [];

/**
 * Renders the interactive brain and fills its parent, which must have a size and a position. The root element has
 * `data-scene="loading" | "moving" | "still"`, so tests and scripts can wait for a finished picture, and `data-model` with
 * the file of the model on screen.
 */
export default function BrainCanvas({
  label,
  visibleLayers,
  keptRegions = NO_REGIONS,
  highlighted = NO_REGIONS,
  dimOthers = true,
  palette = 'regions',
  glowing,
  wholeRegions = NO_REGIONS,
  markers = NO_MARKERS,
  missed = null,
  focus = null,
  home = null,
  inset,
  getHoverLabel,
  onRegionClick,
  onTissueClick,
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
  const [{ quality, antialias }, setQuality] = useState(startQuality);
  const [reportSlow] = useState(
    () => () => setQuality((now) => (now.adapts && now.quality !== lowerQuality(now.quality) ? { ...now, quality: lowerQuality(now.quality) } : now)),
  );
  const settings = SETTINGS[quality];
  const [modelFile, setModelFile] = useState(settings.model);
  const { top = 0, right = 0, bottom = 0, left = 0 } = inset ?? {};
  const fullInset = useMemo(() => ({ top, right, bottom, left }), [top, right, bottom, left]);
  const view = useMemo(
    () => ({ visibleLayers, kept: keptRegions, highlighted, hovered, missed, dimOthers, palette, glowing }),
    [visibleLayers, keptRegions, highlighted, hovered, missed, dimOthers, palette, glowing],
  );

  // The labels change far more often than the regions they mark; only the latter concern the scene.
  const markedKey = markers.map(({ regionId }) => regionId).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const marked = useMemo(() => markers.map(({ regionId }) => regionId), [markedKey]);
  const markerLayer = useRef<MarkerLayerHandle>(null);
  const [refresh] = useState(() => () => scene.current?.refresh());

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
      tooltip.current.dataset.side = x > width - TOOLTIP_ROOM ? 'left' : 'right';
    }
    if (pendingHover.current) cancelAnimationFrame(pendingHover.current);
    pendingHover.current = requestAnimationFrame(() => {
      pendingHover.current = 0;
      setHovered(scene.current?.pick(x, y)?.region ?? null);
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
    const hit = scene.current?.pick(x, y);
    if (hit?.region) onRegionClick(hit.region);
    else if (hit) onTissueClick?.();
  };

  const hoverLabel = hovered && getHoverLabel?.(hovered);
  return (
    <div
      ref={frame}
      className={styles.frame}
      data-scene="loading"
      data-pointing={hovered !== null}
      data-quality={quality}
      data-model={modelFile}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => (press.current = null)}
      onPointerLeave={stopHover}
    >
      <div role="img" aria-label={label} className={styles.canvas} data-ready={ready}>
        <Canvas frameloop="demand" gl={{ antialias }} dpr={PIXEL_RATIO} camera={{ fov: FIELD_OF_VIEW, near: 0.1, far: 60, position: [...HOME_DIRECTION] }}>
          <Suspense fallback={null}>
            <Scene
              ref={scene}
              view={view}
              quality={settings}
              modelFile={modelFile}
              wholeRegions={wholeRegions}
              focus={focus}
              missed={missed}
              home={home}
              marked={marked}
              reserveLabels={markers.some(({ pinned }) => !pinned)}
              markerLayer={markerLayer}
              inset={fullInset}
              onMotion={reportMotion}
              onInteract={reportInteract}
              onReady={markReady}
              onSlow={reportSlow}
              onModel={setModelFile}
            />
          </Suspense>
        </Canvas>
      </div>
      {!ready && (
        <div className={styles.loading}>
          <Loading message={t('brain.loading')} />
        </div>
      )}
      {markers.length > 0 && <MarkerLayer ref={markerLayer} markers={markers} onChange={refresh} />}
      <div ref={tooltip} className={styles.tooltip} aria-hidden="true" data-testid="hover-label">
        {hoverLabel && <span>{hoverLabel}</span>}
      </div>
    </div>
  );
}

/**
 * Where the visitor connects neurons: one real button on each neuron of the picture. Tap the sender, then the receiver, or
 * pull from one to the other; the same again takes the connection away. The keyboard does it with Tab and Enter. The
 * same buttons lie on the picture in 3D and on the flat drawing.
 */
import { useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from 'react';
import { MOST_LINKS, NETWORK_CELLS, type LabSettings } from '../../../data/lab/index.ts';
import { countLinks, hasLink, toggleLink } from '../../../data/lab/links.ts';
import { useI18n } from '../../../i18n/index.ts';
import styles from './WiringPad.module.css';

/** Pixels that a press may move and still be a tap, and from how far a pulled thread reaches a neuron. */
const TAP = 8;
const REACH = 48;

const CELLS = Array.from({ length: NETWORK_CELLS }, (_, cell) => cell);

export interface WiringPadHandle {
  /** Moves the button of a neuron, in pixels from the top left of the picture. */
  place: (cell: number, x: number, y: number) => void;
}

interface WiringPadProps {
  settings: LabSettings;
  onChange: (settings: LabSettings) => void;
  /** Called when a neuron is chosen, or none any more. */
  onChoose?: (cell: number | undefined) => void;
  compact: boolean;
  ref: Ref<WiringPadHandle>;
}

/** Renders the buttons. Their places are written straight to the page, since they change with every picture. */
export function WiringPad({ settings, onChange, onChoose, compact, ref }: WiringPadProps) {
  const { t } = useI18n();
  const pad = useRef<HTMLDivElement>(null);
  const spots = useRef(CELLS.map(() => ({ x: -100, y: -100 })));
  const press = useRef<{ cell: number; x: number; y: number; pulls: boolean } | undefined>(undefined);
  /** Whether the click that follows belongs to a pull that has just ended. */
  const pulled = useRef(false);
  const [chosen, setChosen] = useState<number>();
  const [pulling, setPulling] = useState(false);
  const [full, setFull] = useState(false);
  const { wires = 0, brakes = 0 } = settings;

  const button = (cell: number) => pad.current?.querySelector<HTMLElement>(`[data-cell="${cell + 1}"]`);
  useImperativeHandle(ref, () => ({
    place: (cell, x, y) => {
      spots.current[cell] = { x, y };
      const element = button(cell);
      if (element) element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    },
  }), []);

  /** Chooses the neuron that sends, or none. */
  const choose = (cell: number | undefined) => {
    setChosen(cell);
    onChoose?.(cell);
  };

  /** Connects two neurons, or takes their connection away. */
  const connect = (from: number, to: number) => {
    choose(undefined);
    const isNew = !hasLink(wires, from, to, NETWORK_CELLS);
    if (isNew && countLinks(wires) >= MOST_LINKS) {
      setFull(true);
      return;
    }
    setFull(false);
    onChange({ ...settings, wires: toggleLink(wires, from, to, NETWORK_CELLS) });
  };

  /** Handles a tap or the Enter key on a neuron. */
  const tap = (cell: number) => {
    if (pulled.current) {
      pulled.current = false;
      return;
    }
    setFull(false);
    if (chosen === undefined) choose(cell);
    else if (chosen === cell) choose(undefined);
    else connect(chosen, cell);
  };

  /** Returns the pointer's place in the picture, and the neuron there other than the one it came from. */
  const locate = (event: PointerEvent, from: number) => {
    const { left, top } = pad.current!.getBoundingClientRect();
    const [x, y] = [event.clientX - left, event.clientY - top];
    const away = (cell: number) => Math.hypot(spots.current[cell]!.x - x, spots.current[cell]!.y - y);
    const nearest = CELLS.filter((cell) => cell !== from).sort((a, b) => away(a) - away(b))[0]!;
    return { x, y, target: away(nearest) < REACH && away(nearest) < away(from) ? nearest : undefined };
  };

  /** Shows which neuron a pulled thread would reach. */
  const mark = (target: number | undefined) => CELLS.forEach((cell) => button(cell)?.toggleAttribute('data-under', cell === target));

  const pull = (event: PointerEvent<HTMLElement>) => {
    const start = press.current;
    if (!start) return;
    if (!start.pulls && Math.hypot(event.clientX - start.x, event.clientY - start.y) > TAP) {
      start.pulls = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setFull(false);
      choose(start.cell);
      setPulling(true);
    }
    if (!start.pulls) return;
    const { x, y, target } = locate(event, start.cell);
    const from = spots.current[start.cell]!;
    const end = target === undefined ? { x, y } : spots.current[target]!;
    const thread = pad.current?.querySelector('line');
    for (const [name, value] of Object.entries({ x1: from.x, y1: from.y, x2: end.x, y2: end.y })) thread?.setAttribute(name, value.toFixed(1));
    mark(target);
  };

  /** Ends a press. A pull that ends on a neuron connects both. */
  const release = (event: PointerEvent, counts: boolean) => {
    const start = press.current;
    press.current = undefined;
    if (!start?.pulls) return;
    pulled.current = counts;
    setPulling(false);
    mark(undefined);
    const { target } = locate(event, start.cell);
    if (counts && target !== undefined) connect(start.cell, target);
    else choose(undefined);
  };

  /** Returns what a neuron is called for people who cannot see the picture. */
  const nameOf = (cell: number) => {
    const list = CELLS.filter((to) => to !== cell && hasLink(wires, cell, to, NETWORK_CELLS)).map((to) => to + 1).join(', ');
    return t('lab.wire.name', {
      n: cell + 1,
      kind: t(brakes & (1 << cell) ? 'lab.wire.inhibits' : 'lab.wire.excites'),
      to: list ? t('lab.wire.to', { list }) : t('lab.wire.toNone'),
    });
  };
  const hint = full ? t('lab.wire.full', { most: MOST_LINKS }) : chosen === undefined ? t('lab.wire.first') : t('lab.wire.second', { n: chosen + 1 });
  const words = { 0: t('lab.wire.start'), [NETWORK_CELLS - 1]: t('lab.wire.goal') } as Record<number, string | undefined>;

  return (
    <div
      ref={pad}
      role="group"
      aria-label={t('lab.wire.group')}
      className={`${styles.pad} ${compact ? styles.compact : ''} ${chosen === undefined ? '' : styles.choosing}`}
    >
      {chosen !== undefined && !pulling && <div className={styles.beside} data-beside aria-hidden="true" onClick={() => choose(undefined)} />}
      {/* The thread is only shown while it is pulled. */}
      <svg className={styles.thread} aria-hidden="true" style={{ opacity: pulling ? 1 : 0 }}>
        <line />
      </svg>
      {CELLS.map((cell) => (
        <button
          key={cell}
          type="button"
          className={styles.cell}
          data-cell={cell + 1}
          aria-pressed={chosen === cell}
          aria-label={nameOf(cell)}
          onPointerDown={(event) => {
            pulled.current = false;
            if (event.button === 0) press.current = { cell, x: event.clientX, y: event.clientY, pulls: false };
          }}
          onPointerMove={pull}
          onPointerUp={(event) => release(event, true)}
          onPointerCancel={(event) => release(event, false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') choose(undefined);
          }}
          onClick={() => tap(cell)}
        >
          <span className={styles.name}>{words[cell] ? `${cell + 1} · ${words[cell]}` : cell + 1}</span>
        </button>
      ))}
      <p className={styles.hint} aria-live="polite">{hint}</p>
    </div>
  );
}

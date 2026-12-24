/**
 * The chart of the scene about LTP and LTD on frosted glass: the response to the same signal before, after LTP and
 * after LTD, side by side, and below each the AMPA receptors in the membrane at that time. The seats of the receptors
 * fill and empty together with the 3D picture.
 */
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ltpLtd, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../clock/clock.ts';
import { smoothPath } from '../drawing/geometry.ts';
import { clamp01, ramp } from '../drawing/motion.ts';
import { wrapText } from '../drawing/TextLines.tsx';
import { AMPA_COUNT, carrierAt, createPocket, NEXT } from './ltpLtdStage.ts';
import { CROSSING, RESPONSE_SECONDS, responseSize, singleEffect, TESTS, type Test } from './plasticityModel.ts';
import styles from './ResponsePanel.module.css';

const COLUMNS = Object.keys(TESTS) as Test[];
/** Largest response the chart has room for. */
const HIGHEST = 1.62;
/** Seats of receptors in one row. */
const SEATS_IN_ROW = 3;
/** How the response has changed, compared with the first one. */
const SIGNS: Record<Test, string> = { before: '', potentiated: '↑', depressed: '↓' };
/** From when on the receptors of each column can be seen. */
const APPEARS: Record<Test, number> = { before: phaseRange(ltpLtd, 'receptors').start + 2.4, potentiated: phaseRange(ltpLtd, 'insertion').start + 0.3, depressed: NEXT + 0.3 };

const pocket = createPocket();

/** Returns the moment whose receptors a column shows: it follows the picture until its test signal, and then keeps the number. */
const momentOf = (column: Test, time: number) => (column === 'before' ? TESTS.before : Math.min(TESTS[column], Math.max(APPEARS[column], time)));
/** Returns how far a seat of a column is taken (0–1). */
const seatTaken = (column: Test, seat: number, time: number) => ramp(carrierAt(seat, momentOf(column, time), pocket).open, 0.5, 1);

/** Renders the panel. Whatever changes with time is written straight to the page. */
export function ResponsePanel({ clock, compact }: { clock: Clock; compact: boolean }) {
  const { pick } = useI18n();
  const { labels } = ltpLtd;
  const id = useId();
  const chart = useRef<SVGSVGElement>(null);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = chart.current!;
    /** Reads the size, so that letters keep theirs whatever the panel measures. */
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const line = compact ? 14 : 16;
  const column = width / COLUMNS.length;
  const title = wrapText(pick(labels.response), width);
  const count = wrapText(pick(labels.count), width);
  const names = COLUMNS.map((name) => wrapText(pick(labels[name]), column - 2));
  const nameLines = Math.max(...names.map((lines) => lines.length));
  const titleLines = title.length;
  const countLines = count.length;
  const plan = useMemo(() => {
    const seat = compact ? { width: 8.5, height: 3.4, gap: 1.4, across: 10.8, down: 12 } : { width: 18, height: 5, gap: 2, across: 23, down: 18 };
    const number = compact ? 20 : 28;
    // From bottom to top: the numbers, the seats, their title, the names of the columns, and what is left for the curves.
    const numbers = height - 3;
    const seats = numbers - number - seat.down * 2 + (compact ? 6 : 8);
    const countTitle = seats - (compact ? 9 : 12) - (countLines - 1) * line;
    const nameTop = countTitle - line - (compact ? 6 : 14) - (nameLines - 1) * line;
    const floor = nameTop - line - 1;
    const top = titleLines * line + (compact ? 2 : 8);
    const unit = (floor - top) / HIGHEST;
    const inset = compact ? 3 : 8;
    const curves = COLUMNS.map((name, index) =>
      smoothPath(
        Array.from({ length: 73 }, (_, step) => ({
          x: index * column + inset + (step / 72) * (column - inset * 2),
          y: floor - singleEffect((step / 72) * RESPONSE_SECONDS) * responseSize(name) * unit,
        })),
      ),
    );
    return { seat, numbers, seats, countTitle, nameTop, floor, top, unit, inset, curves };
  }, [height, compact, line, titleLines, countLines, nameLines, column]);

  useLayoutEffect(() => {
    const root = chart.current!;
    const { floor, unit, inset } = plan;
    const parts = COLUMNS.map((name) => {
      const group = root.querySelector(`[data-column="${name}"]`);
      /** Finds a part that moves. */
      const find = (part: string) => group?.querySelector<SVGElement>(`[data-moves="${part}"]`);
      return { name, clip: find('clip'), dot: find('dot'), halo: find('halo'), sign: find('sign'), receptors: find('receptors'), number: find('number'), seats: [...(group?.querySelectorAll<SVGElement>('[data-seat]') ?? [])] };
    });
    const level = root.querySelector<SVGElement>('[data-moves="level"]');
    /** Shows the clock's moment. */
    const show = () => {
      const time = clock.getTime();
      level?.style.setProperty('opacity', String(ramp(time, TESTS.before + CROSSING + 0.5, TESTS.before + CROSSING + 1)));
      parts.forEach(({ name, clip, dot, halo, sign, receptors, number, seats }, index) => {
        const age = time - TESTS[name] - CROSSING;
        const share = clamp01(age / RESPONSE_SECONDS);
        const across = share * (column - inset * 2);
        clip?.setAttribute('width', across.toFixed(2));
        const running = String(ramp(age, 0, 0.2) * (1 - ramp(age, RESPONSE_SECONDS - 0.3, RESPONSE_SECONDS)));
        for (const circle of [dot, halo]) {
          circle?.setAttribute('cx', (index * column + inset + across).toFixed(2));
          circle?.setAttribute('cy', (floor - singleEffect(share * RESPONSE_SECONDS) * responseSize(name) * unit).toFixed(2));
          circle?.style.setProperty('--running', running);
        }
        sign?.style.setProperty('opacity', String(ramp(age, 1.3, 1.8)));
        receptors?.style.setProperty('opacity', String(ramp(time, APPEARS[name], APPEARS[name] + 0.6)));
        let taken = 0;
        seats.forEach((seat, item) => {
          const full = seatTaken(name, item, time);
          taken += full;
          seat.style.opacity = String(full);
        });
        const text = String(Math.round(taken));
        if (number && number.textContent !== text) number.textContent = text;
      });
    };
    show();
    return clock.subscribe(show);
  }, [clock, plan, column]);

  const { seat, numbers, seats, countTitle, nameTop, floor, top, unit, inset, curves } = plan;
  return (
    <div className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="response" aria-hidden="true">
      <svg ref={chart} className={styles.chart}>
        <text className={styles.title}>
          {title.map((words, index) => (
            <tspan key={words} x={0} y={12 + index * line}>
              {words}
            </tspan>
          ))}
        </text>
        {width > 0 && floor > top && (
          <>
            <linearGradient id={`${id}-area`} x1={0} x2={0} y1={0} y2={1}>
              <stop offset={0} className={styles.areaTop} />
              <stop offset={1} className={styles.areaFloor} />
            </linearGradient>
            <line className={styles.axis} x1={0} x2={width} y1={floor} y2={floor} />
            <line className={styles.level} x1={0} x2={width} y1={floor - unit} y2={floor - unit} data-moves="level" />
            <text className={styles.title}>
              {count.map((words, index) => (
                <tspan key={words} x={0} y={countTitle + index * line}>
                  {words}
                </tspan>
              ))}
            </text>
            {COLUMNS.map((name, index) => {
              const left = index * column;
              const middle = left + column / 2;
              return (
                <g key={name} data-column={name}>
                  <clipPath id={`${id}-${name}`}>
                    <rect x={left + inset} y={0} width={0} height={floor + 2} data-moves="clip" />
                  </clipPath>
                  <g clipPath={`url(#${id}-${name})`}>
                    <path fill={`url(#${id}-area)`} d={`${curves[index]!}V${floor}H${left + inset}Z`} />
                    <path className={styles.glow} d={curves[index]} />
                    <path className={styles.trace} d={curves[index]} />
                  </g>
                  <circle className={styles.halo} r={compact ? 7 : 10} data-moves="halo" />
                  <circle className={styles.dot} r={compact ? 3.2 : 4.5} data-moves="dot" />
                  {/* Beside the peak, across the level of the first response. */}
                  <text className={styles.sign} x={left + column * 0.74} y={floor - unit * (name === 'depressed' ? 0.55 : 1.16)} textAnchor="middle" data-moves="sign">
                    {SIGNS[name]}
                  </text>
                  <text className={styles.name} textAnchor="middle">
                    {names[index]!.map((words, item) => (
                      <tspan key={words} x={middle} y={nameTop + item * line}>
                        {words}
                      </tspan>
                    ))}
                  </text>
                  <g data-moves="receptors">
                    {Array.from({ length: AMPA_COUNT }, (_, item) => {
                      const x = middle + ((item % SEATS_IN_ROW) - (SEATS_IN_ROW - 1) / 2) * seat.across - seat.width / 2;
                      const y = seats + Math.floor(item / SEATS_IN_ROW) * seat.down;
                      /** Draws the two halves of a receptor, as they lie in the membrane of the picture. */
                      const halves = [0, seat.height + seat.gap].map((down) => <rect key={down} x={x} y={y + down} width={seat.width} height={seat.height} rx={seat.height / 2} />);
                      return (
                        <g key={item}>
                          <g className={styles.empty}>{halves}</g>
                          <g className={styles.taken} data-seat={item}>
                            {halves}
                          </g>
                        </g>
                      );
                    })}
                    <text className={styles.number} x={middle} y={numbers} textAnchor="middle" data-moves="number" />
                  </g>
                </g>
              );
            })}
          </>
        )}
      </svg>
    </div>
  );
}

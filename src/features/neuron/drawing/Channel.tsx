/**
 * A channel protein in a membrane: two halves around a pore that opens and closes.
 */
import styles from './drawing.module.css';

interface ChannelProps {
  x: number;
  y: number;
  /** Height of the protein; it should reach a little past the membrane on both sides. */
  height: number;
  /** Distance from the middle to the outer edge. It stays the same while the pore opens. */
  width?: number;
  /** 0 is shut, 1 is open. */
  open: number;
  /** Position of the second gate, a ball on a chain (0 away, 1 in the pore). Left out for channels without one. */
  plug?: number;
  tone: 'sodium' | 'potassium' | 'calcium' | 'receptor' | 'transporter';
  /** What this protein is, as `Label` calls it. */
  part: string;
}

/** Outline of the right half, with its waist in the middle of the membrane; the left half is its mirror image. */
function halfOutline(width: number, height: number): string {
  const half = height / 2;
  return [
    `M0 ${-half * 0.62}`,
    `C0 ${-half} ${width * 0.3} ${-half} ${width * 0.6} ${-half}`,
    `C${width * 1.1} ${-half} ${width * 1.08} ${-half * 0.45} ${width * 0.86} ${-half * 0.3}`,
    `C${width * 0.78} ${-half * 0.1} ${width * 0.78} ${half * 0.1} ${width * 0.86} ${half * 0.3}`,
    `C${width * 1.08} ${half * 0.45} ${width * 1.1} ${half} ${width * 0.6} ${half}`,
    `C${width * 0.3} ${half} 0 ${half} 0 ${half * 0.62}`,
    'Z',
  ].join('');
}

/** Renders the channel. An open pore is wide enough for an ion. */
export function Channel({ x, y, height, width = 28, open, plug, tone, part }: ChannelProps) {
  const gap = 1 + open * width * 0.44;
  const outline = halfOutline(width - gap, height);
  const bottom = height / 2;
  const plugX = plug === undefined ? 0 : (1 - plug) * (width + 12);
  const plugY = plug === undefined ? 0 : bottom + 20 - plug * 18;
  return (
    <g className={styles[tone]} data-part={part} transform={`translate(${x} ${y})`}>
      <path className={styles.protein} d={outline} transform={`translate(${gap} 0)`} />
      <path className={styles.protein} d={outline} transform={`translate(${-gap} 0) scale(-1 1)`} />
      {plug !== undefined && (
        <>
          <path
            className={styles.plugChain}
            d={`M${width * 0.8} ${bottom - 4}Q${width + 8} ${bottom + 22} ${plugX} ${plugY}`}
          />
          <circle className={styles.plug} cx={plugX} cy={plugY} r={10} />
        </>
      )}
    </g>
  );
}

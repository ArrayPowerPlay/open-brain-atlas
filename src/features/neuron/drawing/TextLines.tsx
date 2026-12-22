/**
 * Text of a drawing that is broken into lines, because SVG does not wrap text by itself.
 */

/** Distance between two baselines. */
export const LINE = 17;

/** Average width of a letter of the chart texts, compared with their size of about 13px. */
const LETTER = 7.2;

/** Breaks a text between words, so that each line fits a width. A single long word stays whole. */
export function wrapText(text: string, width: number): string[] {
  const limit = Math.floor(width / LETTER);
  return text.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1);
    if (last === undefined || last.length + 1 + word.length > limit) return [...lines, word];
    return [...lines.slice(0, -1), `${last} ${word}`];
  }, []);
}

interface TextLinesProps {
  lines: readonly string[];
  x: number;
  /** Baseline of the first line. */
  y: number;
  className?: string;
  anchor?: 'start' | 'middle' | 'end';
  opacity?: number;
}

/** Renders the lines below each other. */
export function TextLines({ lines, x, y, className, anchor = 'start', opacity }: TextLinesProps) {
  return (
    <text className={className} x={x} y={y} textAnchor={anchor} opacity={opacity}>
      {lines.map((line, index) => (
        <tspan key={index} x={x} y={y + index * LINE}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/**
 * Places the labels of a 3D picture. All labels above share one row, and so do all below; every row stays clear of every
 * spot that is pointed at. Within a row the labels stand in the order of their spots. That way no label covers another
 * and no line crosses a word, however the camera turns. Pure numbers, no drawing.
 */

/** Distance between a row and the nearest spot as a share of the picture's height. */
const ROW_DISTANCE = 0.14;
/** Distance in pixels between two labels, and to the edge of the picture. */
const CLEARANCE = { label: 12, edge: 8 };

export interface LabelRequest {
  id: string;
  side: 'above' | 'below';
  /** The spot that the label names, in pixels from the top left of the picture. */
  target: { x: number; y: number };
  /** Size of the text in pixels. */
  width: number;
  height: number;
}

export interface PlacedLabel extends LabelRequest {
  /** Centre of the text. */
  x: number;
  y: number;
}

/** Moves labels in a row apart as little as possible. Returns their centres, in the order given (from left to right). */
function spread(row: readonly LabelRequest[], width: number): number[] {
  const centres = row.map(({ target }) => target.x);
  const gap = (index: number) => (row[index]!.width + row[index + 1]!.width) / 2 + CLEARANCE.label;
  const limit = (index: number) => row[index]!.width / 2 + CLEARANCE.edge;
  // Neighbours that overlap share the shift; a few rounds settle whole groups.
  for (let round = 0; round < 24; round += 1) {
    for (let index = 0; index < row.length - 1; index += 1) {
      const missing = gap(index) - (centres[index + 1]! - centres[index]!);
      if (missing <= 0) continue;
      centres[index]! -= missing / 2;
      centres[index + 1]! += missing / 2;
    }
  }
  // The edges have the last word: push everything in from the left, then from the right.
  for (let index = 0; index < row.length; index += 1) {
    const least = index === 0 ? limit(0) : centres[index - 1]! + gap(index - 1);
    centres[index] = Math.max(centres[index]!, least);
  }
  for (let index = row.length - 1; index >= 0; index -= 1) {
    const most = index === row.length - 1 ? width - limit(index) : centres[index + 1]! - gap(index);
    centres[index] = Math.min(centres[index]!, most);
  }
  return centres;
}

/** Size of the picture in pixels, and the height of a strip at its lower edge that has to stay free. */
interface Frame {
  width: number;
  height: number;
  reserved?: number;
  /** `near` (default) keeps a row close to its spots, `edge` puts it along the edge of the picture. */
  rows?: 'near' | 'edge' | undefined;
}

/** Returns the labels whose spot is inside the picture, with a place for each. */
export function placeLabels(labels: readonly LabelRequest[], frame: Frame): PlacedLabel[] {
  const shown = labels.filter(({ target: { x, y } }) => x >= 0 && y >= 0 && x <= frame.width && y <= frame.height);
  const away = frame.rows === 'edge' ? frame.height : frame.height * ROW_DISTANCE;
  const heights = shown.map(({ target }) => target.y);
  return (['above', 'below'] as const).flatMap((side) => {
    const row = shown.filter((label) => label.side === side).sort((a, b) => a.target.x - b.target.x || a.id.localeCompare(b.id));
    const centres = spread(row, frame.width);
    const half = Math.max(0, ...row.map(({ height }) => height)) / 2;
    const y =
      side === 'above'
        ? Math.max(half + CLEARANCE.edge, Math.min(...heights) - away - half)
        : Math.min(frame.height - (frame.reserved ?? 0) - half - CLEARANCE.edge, Math.max(...heights) + away + half);
    return row.map((label, index) => ({ ...label, x: centres[index]!, y }));
  });
}

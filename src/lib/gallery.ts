import { ARTWORKS, Artwork } from "@/lib/data";

/** Pieces without a real title yet are all shown as "Untitled" in the gallery. */
export function displayTitle(art: Artwork): string {
  return art.title.startsWith("Untitled") ? "Untitled" : art.title;
}

const CAPTION_HEIGHT = { 2: 0.44, 3: 0.4, 4: 0.33 }; // Caption and gap, relative to the column width
const BALANCED_TAIL = 16;

/**
 * Splits the artworks into columns, as indexes into ARTWORKS. The first pieces keep their
 * order across the columns. The last ones are arranged so that all columns end level.
 */
export function arrangeColumns(count: 2 | 3 | 4): number[][] {
  const pieceHeights = ARTWORKS.map((art) => art.height / art.width + CAPTION_HEIGHT[count]);
  const columnHeights = Array<number>(count).fill(0);
  const columnOf: number[] = [];

  const placeInShortest = (piece: number) => {
    const column = columnHeights.indexOf(Math.min(...columnHeights));
    columnOf[piece] = column;
    columnHeights[column] += pieceHeights[piece];
  };

  const pieces = ARTWORKS.map((_, index) => index);
  const tailStart = Math.max(0, pieces.length - BALANCED_TAIL);
  const tail = pieces.slice(tailStart);
  pieces.slice(0, tailStart).forEach(placeInShortest);
  [...tail].sort((a, b) => pieceHeights[b] - pieceHeights[a]).forEach(placeInShortest);

  // Swap pairs of pieces for as long as that brings two columns closer in height
  let improved = true;
  for (let round = 0; improved && round < 100; round++) {
    improved = false;
    for (const a of tail) {
      for (const b of tail) {
        const from = columnOf[a];
        const to = columnOf[b];
        const change = pieceHeights[a] - pieceHeights[b];
        const gap = columnHeights[from] - columnHeights[to];
        if (from === to || Math.abs(gap - 2 * change) > Math.abs(gap) - 1e-6) continue;
        columnOf[a] = to;
        columnOf[b] = from;
        columnHeights[from] -= change;
        columnHeights[to] += change;
        improved = true;
      }
    }
  }

  return columnHeights.map((_, column) => pieces.filter((piece) => columnOf[piece] === column));
}

/** Tiny pixel-art icons drawn from bitmaps ('#' = filled pixel). */
function Pixel({ rows }: { rows: string[] }) {
  const w = rows[0].length, h = rows.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={26} height={26} shapeRendering="crispEdges" fill="currentColor" aria-hidden>
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
    </svg>
  );
}

export const EyesIcon = () => (
  <Pixel rows={[
    '.............',
    '..###...###..',
    '.#...#.#...#.',
    '.#...#.#...#.',
    '.#.###.#.###.',
    '.#.###.#.###.',
    '.#...#.#...#.',
    '..###...###..',
    '.............',
  ]} />
);

/** Bullseye with an arrow stuck in it. */
export const GoalIcon = () => (
  <Pixel rows={[
    '..........##',
    '...#####.###',
    '..#.....##..',
    '.#..###.#...',
    '#..#...#....',
    '#..#.##.#...',
    '#..#...#.#..',
    '.#..###..#..',
    '..#.....#...',
    '...#####....',
  ]} />
);

/** Today's checklist: two done (filled) boxes and one still open. */
export const TodayIcon = () => (
  <Pixel rows={[
    '###........',
    '###.######.',
    '###........',
    '...........',
    '###........',
    '###.######.',
    '###........',
    '...........',
    '###........',
    '#.#.######.',
    '###........',
  ]} />
);

/** Bar chart: tracking progress. */
export const ChartIcon = () => (
  <Pixel rows={[
    '........##.',
    '........##.',
    '....##..##.',
    '....##..##.',
    '....##..##.',
    '##..##..##.',
    '##..##..##.',
    '##..##..##.',
    '##########.',
  ]} />
);

export const GearIcon = () => (
  <Pixel rows={[
    '....###....',
    '.#.#...#.#.',
    '..#.....#..',
    '.#..###..#.',
    '#..#...#..#',
    '#..#...#..#',
    '.#..###..#.',
    '..#.....#..',
    '.#.#...#.#.',
    '....###....',
  ]} />
);

import { useEffect, useState } from 'react';

// Pixel mouth frames: a flat line that curls up into a big smile.
const FRAMES = [
  ['.............', '.............', '.............', '.###########.'],
  ['.............', '.............', '#...........#', '.###########.'],
  ['.............', '#...........#', '.#.........#.', '..#########..'],
  ['#...........#', '.#.........#.', '..#.......#..', '...#######...'],
];

/** Animated pixel smile shown under the eyes when the day's tasks are all done. */
export default function Smile({ size = 130 }: { size?: number }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timers = FRAMES.slice(1).map((_, i) => setTimeout(() => setFrame(i + 1), 280 * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, []);

  const rows = FRAMES[frame];
  const w = rows[0].length, h = rows.length;
  return (
    <svg
      className="smile"
      width={size}
      height={(size * h) / w}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="All done today!"
    >
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} className="eye-ink" /> : null)))}
    </svg>
  );
}

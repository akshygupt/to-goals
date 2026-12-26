import { useEffect, useState } from 'react';

// Pixel mouth frames, 25 wide: '#' = mouth, 'T' = tongue, 'C' = blushing cheek.
// It grows from a small closed smile into a big open, happy smile with rosy cheeks.
const FRAMES = [
  [
    '.........................',
    '.........................',
    '.........#.....#.........',
    '..........#####..........',
    '.........................',
    '.........................',
    '.........................',
  ],
  [
    '.........................',
    '......##.........##......',
    '.......##.......##.......',
    '........#########........',
    '.........#######.........',
    '.........................',
    '.........................',
  ],
  [
    'CC..#################..CC',
    'CC..#################..CC',
    '.....###############.....',
    '......#############......',
    '........#########........',
    '.........................',
    '.........................',
  ],
  [
    'CC..#################..CC',
    'CC..#################..CC',
    '.....###############.....',
    '.....######TTT######.....',
    '......####TTTTT####......',
    '........##TTTTT##........',
    '..........#####..........',
  ],
];

/** Friendly animated pixel smile shown under the (happy) eyes when the day's tasks are all done. */
export default function Smile({ size = 170 }: { size?: number }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timers = FRAMES.slice(1).map((_, i) => setTimeout(() => setFrame(i + 1), 220 * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, []);

  const rows = FRAMES[frame];
  const w = rows[0].length, h = rows.length;
  const cls = (c: string) => (c === '#' ? 'eye-ink' : c === 'T' ? 'smile-tongue' : c === 'C' ? 'smile-cheek' : null);
  return (
    <div className="smile-wrap">
      <svg
        className={`smile ${frame === FRAMES.length - 1 ? 'done' : ''}`}
        width={size}
        height={(size * h) / w}
        viewBox={`0 0 ${w} ${h}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label="All done today!"
      >
        {rows.flatMap((r, y) =>
          [...r].map((c, x) => {
            const k = cls(c);
            return k ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} className={k} /> : null;
          })
        )}
      </svg>
      <p className="smile-text">All done today!</p>
    </div>
  );
}

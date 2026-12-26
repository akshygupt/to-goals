import { useEffect, useMemo, useState } from 'react';
import { readableOn, useStore } from '../store';

/* Little pixel scenes for the all-done celebration (no face). Each is drawn on a
   small grid and scaled up with crisp edges, so it matches the pixel look. */

type Px = { x: number; y: number; fill?: string; cls?: string };

/** Turn a text pattern into pixels; `paint` maps each character to a colour or class. */
const sprite = (rows: string[], ox: number, oy: number, paint: (c: string) => Omit<Px, 'x' | 'y'> | null): Px[] =>
  rows.flatMap((r, y) => [...r].flatMap((c, x) => { const p = c === '.' ? null : paint(c); return p ? [{ x: ox + x, y: oy + y, ...p }] : []; }));

const Pixels = ({ px, className, style }: { px: Px[]; className?: string; style?: React.CSSProperties }) => (
  <g className={className} style={style}>
    {px.map((p, i) => <rect key={i} x={p.x} y={p.y} width={1} height={1} fill={p.fill} className={p.cls} />)}
  </g>
);

/* ---------- Rainbow, with a cloud at each end ---------- */
const BANDS = ['#ff4d4d', '#ff9f2e', '#ffe14d', '#4dd96b', '#4da6ff', '#a66bff'];
const CLOUD = [
  '...OOO.....',
  '..OWWWOOO..',
  '.OWWWWWWWO.',
  'OWWWWWWWWWO',
  'OWWWWWWWWWO',
  '.OOOOOOOOO.',
];
const cloudPaint = (c: string) => (c === 'O' ? { cls: 'eye-ink' } : { cls: 'eye-white' });

export function RainbowScene({ width }: { width: number }) {
  const R = 18, cx = 22, base = 22; // arch centre and the row its feet stand on
  const bands = useMemo(
    () =>
      BANDS.map((_, b) => {
        const px: Px[] = [];
        for (let y = 0; y < base; y++)
          for (let x = 0; x < 45; x++) {
            const d = Math.hypot(x - cx, base - y - 0.5);
            if (Math.floor(R + 0.5 - d) === b) px.push({ x, y });
          }
        return px;
      }),
    []
  );
  return (
    <svg className="scene" width={width} height={(width * 28) / 45} viewBox="0 0 45 28" shapeRendering="crispEdges" role="img" aria-label="A rainbow">
      {bands.map((px, b) => (
        <Pixels key={b} px={px.map((p) => ({ ...p, fill: BANDS[b] }))} className="pop-in" style={{ animationDelay: `${b * 0.18}s` }} />
      ))}
      <Pixels px={sprite(CLOUD, -1, 20, cloudPaint)} className="pop-in cloud" style={{ animationDelay: '1.2s' }} />
      <Pixels px={sprite(CLOUD, 35, 20, cloudPaint)} className="pop-in cloud" style={{ animationDelay: '1.3s' }} />
    </svg>
  );
}

/* ---------- Twinkling stars ---------- */
const BIG_STAR = [
  '....#....',
  '....#....',
  '...###...',
  '#########',
  '.#######.',
  '..#####..',
  '.###.###.',
  '.##...##.',
  '#.......#',
];
const SMALL_STAR = ['..#..', '.###.', '#####', '.#.#.'];
const SPARKLE = ['.#.', '###', '.#.'];

export function StarsScene({ width }: { width: number }) {
  // A new sky every time: one big star and a scatter of small stars and sparkles.
  const sky = useMemo(() => {
    const items: { rows: string[]; x: number; y: number }[] = [{ rows: BIG_STAR, x: 18, y: 10 }];
    const spots = [[3, 3], [36, 2], [8, 22], [35, 21], [2, 13], [40, 12], [24, 1], [14, 28], [29, 29]];
    spots.sort(() => Math.random() - 0.5).slice(0, 7).forEach(([x, y], i) => {
      items.push({ rows: i % 2 ? SPARKLE : SMALL_STAR, x: x + Math.round(Math.random() * 2), y: y + Math.round(Math.random() * 2) });
    });
    return items;
  }, []);
  return (
    <svg className="scene" width={width} height={(width * 34) / 45} viewBox="0 0 45 34" shapeRendering="crispEdges" role="img" aria-label="Twinkling stars">
      {sky.map((s, i) => (
        <Pixels
          key={i}
          px={sprite(s.rows, s.x, s.y, () => ({ cls: 'eye-ink' }))}
          className={i === 0 ? 'star big-star' : 'star'}
          style={{ animationDelay: `${i === 0 ? 0 : 0.2 + Math.random() * 1.2}s`, transformOrigin: `${s.x + s.rows[0].length / 2}px ${s.y + s.rows.length / 2}px` }}
        />
      ))}
    </svg>
  );
}

/* ---------- A plant that grows and blooms into a different flower each time ---------- */
// P = petal, C = centre. Every flower is 7 or 9 wide so it sits centred on the stem.
const FLOWERS: { name: string; rows: string[] }[] = [
  { name: 'daisy', rows: ['..P.P..', '.PPPPP.', 'PPPCPPP', '.PCCCP.', 'PPPCPPP', '.PPPPP.', '..P.P..'] },
  { name: 'tulip', rows: ['.P.P.P.', '.PPPPP.', '.PPPPP.', '.PPPPP.', '..PPP..'] },
  { name: 'sunflower', rows: ['...PPP...', '.PPPPPPP.', '.PPCCCPP.', 'PPCCCCCPP', 'PPCCCCCPP', 'PPCCCCCPP', '.PPCCCPP.', '.PPPPPPP.', '...PPP...'] },
  { name: 'bluebell', rows: ['...P...', '..PPP..', '.PPPPP.', '.PPPPP.', 'PPPPPPP', 'P.P.P.P'] },
  { name: 'rose', rows: ['..PPP..', '.PPCPP.', 'PPCPCPP', 'PPCCPPP', '.PPPPP.', '..PPP..'] },
  { name: 'clover', rows: ['.PP.PP.', 'PPPPPPP', '.PPCPP.', 'PPPPPPP', '.PP.PP.'] },
];
const POT = ['OOOOOOOOOOO', '.OWWWWWWWO.', '.OWWWWWWWO.', '..OWWWWWO..', '..OOOOOOO..'];
const LEAF_L = ['##..', '.###'], LEAF_R = ['..##', '###.'];
let lastFlower = -1; // so the next bloom is a different flower

export function PlantScene({ width }: { width: number }) {
  const palette = useStore((s) => s.palette);
  const ink = useStore((s) => s.theme.ink);
  const plant = useMemo(() => {
    let f = Math.floor(Math.random() * FLOWERS.length);
    if (f === lastFlower) f = (f + 1) % FLOWERS.length;
    lastFlower = f;
    // Petals in one of the user's goal colours (greys in Black & white), centre in a contrasting colour.
    // Not the same colour as the stem, so the flower stands out.
    const choices = palette.slice(0, 6).filter((c) => c.toLowerCase() !== ink.toLowerCase());
    const petal = choices[Math.floor(Math.random() * choices.length)] ?? palette[0];
    const centre = petal.toLowerCase() === ink.toLowerCase() ? readableOn(petal) : ink;
    return { flower: FLOWERS[f], petal, centre, height: 11 + Math.floor(Math.random() * 4) };
  }, [palette, ink]);

  const W = 25, H = 34, mid = 12, potTop = H - POT.length;
  const [stage, setStage] = useState(0); // 0..height: stem grows; then leaves; then the bloom opens
  const total = plant.height + 4;
  useEffect(() => {
    if (stage >= total) return;
    const t = setTimeout(() => setStage((s) => s + 1), stage < plant.height ? 110 : 260);
    return () => clearTimeout(t);
  }, [stage, total, plant.height]);

  const stemLen = Math.min(stage, plant.height);
  const stemTop = potTop - stemLen;
  const px: Px[] = sprite(POT, mid - 5, potTop, (c) => (c === 'O' ? { cls: 'eye-ink' } : { cls: 'eye-white' }));
  for (let i = 0; i < stemLen; i++) px.push({ x: mid, y: potTop - 1 - i, cls: 'eye-ink' });
  const grown = stage >= plant.height;
  if (stage > plant.height) {
    px.push(...sprite(LEAF_L, mid - 4, potTop - 5, () => ({ cls: 'eye-ink' })));
    px.push(...sprite(LEAF_R, mid + 1, potTop - 8, () => ({ cls: 'eye-ink' })));
  }
  const bloom = stage - plant.height - 1; // 0 = bud, 1 = opening, 2+ = full flower
  if (grown && bloom >= 0) {
    const rows = plant.flower.rows;
    if (bloom === 0) px.push(...sprite(['.P.', 'PPP'], mid - 1, stemTop - 2, () => ({ fill: plant.petal })));
    else if (bloom === 1) px.push(...sprite(['P.P.P', '.PPP.', '..P..'], mid - 2, stemTop - 3, () => ({ fill: plant.petal })));
    else {
      const w = rows[0].length;
      px.push(...sprite(rows, mid - (w - 1) / 2, stemTop - rows.length, (c) => ({ fill: c === 'C' ? plant.centre : plant.petal })));
    }
  }

  return (
    <svg
      className={`scene plant ${bloom >= 2 ? 'bloomed' : ''}`}
      width={(width * W) / H}
      height={width}
      viewBox={`0 0 ${W} ${H}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`A plant that blooms into a ${plant.flower.name}`}
    >
      <Pixels px={px} />
    </svg>
  );
}

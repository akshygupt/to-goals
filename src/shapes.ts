// Day-cell shapes for each goal symbol, as CSS clip-paths, so a goal's calendar
// is made of its own symbol (stars for ★, hearts for ♥ ...).

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

/** Polygon from a radius function r(angle) in 0..0.5, centred in the box. */
function radial(points: number, r: (a: number) => number) {
  const pts: string[] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 - Math.PI / 2;
    const rr = r(a);
    pts.push(`${pct(0.5 + Math.cos(a) * rr)} ${pct(0.5 + Math.sin(a) * rr)}`);
  }
  return `polygon(${pts.join(', ')})`;
}

const PIXEL_HEX =
  'polygon(37.5% 0, 62.5% 0, 62.5% 11%, 87.5% 11%, 87.5% 22%, 100% 22%, 100% 78%, 87.5% 78%, 87.5% 89%, 62.5% 89%, ' +
  '62.5% 100%, 37.5% 100%, 37.5% 89%, 12.5% 89%, 12.5% 78%, 0 78%, 0 22%, 12.5% 22%, 12.5% 11%, 37.5% 11%)';

const STAR = radial(10, (a) => {
  const i = Math.round(((a + Math.PI / 2) / (Math.PI * 2)) * 10);
  return i % 2 === 0 ? 0.5 : 0.24;
});

const FLOWER = radial(60, (a) => 0.36 + 0.14 * Math.cos(5 * (a + Math.PI / 2)));

const HEART =
  'polygon(50% 96%, 12% 60%, 3% 42%, 3% 24%, 11% 11%, 24% 5%, 37% 7%, 50% 22%, 63% 7%, 76% 5%, 89% 11%, 97% 24%, 97% 42%, 88% 60%)';

export const SYMBOL_SHAPES: Record<string, { clip: string; textOffset?: string }> = {
  '⬢': { clip: PIXEL_HEX },
  '●': { clip: 'circle(50% at 50% 50%)' },
  '★': { clip: STAR, textOffset: '8%' },
  '♥': { clip: HEART, textOffset: '-2%' },
  '◆': { clip: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' },
  '✚': { clip: 'polygon(30% 0, 70% 0, 70% 30%, 100% 30%, 100% 70%, 70% 70%, 70% 100%, 30% 100%, 30% 70%, 0 70%, 0 30%, 30% 30%)' },
  '▲': { clip: 'polygon(50% 0, 100% 100%, 0 100%)', textOffset: '22%' },
  '✿': { clip: FLOWER },
};

/** Inline style that gives a day cell the goal's symbol shape (nudging the number down for pointy-top shapes). */
export const shapeStyle = (symbol: string, nudgeText = true): React.CSSProperties => {
  const s = SYMBOL_SHAPES[symbol] ?? SYMBOL_SHAPES['⬢'];
  return nudgeText && s.textOffset ? { clipPath: s.clip, paddingTop: s.textOffset } : { clipPath: s.clip };
};

// A pixel rainbow: six half-circle bands, drawn at low resolution so it stays blocky.
const BANDS = ['#ff4d4d', '#ff9f2e', '#ffe14d', '#4dd96b', '#4da6ff', '#a66bff'];
export const W = 41, H = 21;
const R = 20, BAND = 1;

const cells = (() => {
  const out: { x: number; y: number; band: number }[] = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - R, H - y - 0.5);
      const band = Math.floor((R + 0.5 - d) / BAND);
      if (band >= 0 && band < BANDS.length) out.push({ x, y, band });
    }
  }
  return out;
})();

/** Pixel rainbow whose bands appear one after another, outside in. */
export default function Rainbow({ width = 280, top = 0 }: { width?: number; top?: number }) {
  return (
    <svg className="rainbow" style={{ top }} width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden>
      {BANDS.map((color, b) => (
        <g key={b} fill={color} className="rainbow-band" style={{ animationDelay: `${b * 0.15}s` }}>
          {cells.filter((c) => c.band === b).map((c) => <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={1} height={1} />)}
        </g>
      ))}
    </svg>
  );
}

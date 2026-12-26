import { type Goal } from '../store';

/** Bars per goal: number of completed days in the chosen period. */
export default function BarChart({ goals, year, period }: { goals: Goal[]; year: number; period: number | 'year' }) {
  const prefix = period === 'year' ? `${year}-` : `${year}-${String(period + 1).padStart(2, '0')}-`;
  const data = goals.map((g) => ({ g, v: g.completions.filter((d) => d.startsWith(prefix)).length }));
  const max = Math.max(4, ...data.map((d) => d.v));
  const step = Math.max(1, Math.ceil(max / 4));
  const top = step * 4;

  const W = 340, H = 220, L = 30, B = 52, T = 12;
  const plotH = H - B - T;
  const slot = (W - L - 8) / Math.max(1, data.length);
  const bw = Math.min(42, slot * 0.6);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bar-chart" role="img" aria-label="Completed days per goal">
      {[0, 1, 2, 3, 4].map((i) => {
        const y = T + plotH - (plotH * i) / 4;
        return (
          <g key={i}>
            <line x1={L} x2={W - 4} y1={y} y2={y} className="grid" />
            <text x={L - 6} y={y + 4} textAnchor="end" className="tick">{step * i}</text>
          </g>
        );
      })}
      {data.map(({ g, v }, i) => {
        const h = (plotH * v) / top;
        const x = L + 4 + slot * i + (slot - bw) / 2;
        return (
          <g key={g.id}>
            <rect x={x} y={T + plotH - h} width={bw} height={Math.max(h, 0)} fill={g.color} className="bar">
              <title>{`${g.title}: ${v} days`}</title>
            </rect>
            {v > 0 && <text x={x + bw / 2} y={T + plotH - h - 4} textAnchor="middle" className="val">{v}</text>}
            <text x={x + bw / 2} y={H - B + 18} textAnchor="middle" className="label sym-label">{g.symbol}</text>
            <text x={x + bw / 2} y={H - B + 34} textAnchor="middle" className="label">
              {g.title.length > 9 ? g.title.slice(0, 8) + '…' : g.title}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

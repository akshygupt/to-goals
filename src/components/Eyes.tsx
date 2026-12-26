import { useEffect, useRef, useState } from 'react';

// One eye as a pixel bitmap, 9 wide x 13 tall.
const EYE = [
  '...###...',
  '..#...#..',
  '.#.....#.',
  '#.......#',
  '#.......#',
  '#.......#',
  '#.......#',
  '#.......#',
  '#.......#',
  '#.......#',
  '.#.....#.',
  '..#...#..',
  '...###...',
];
const W = 9, H = 13;

/** Pixel-art mascot whose pupils follow the pointer, one pixel at a time. */
export default function Eyes({ size = 120 }: { size?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 180);
      setLook({ x: Math.round((dx / d) * k * 2), y: Math.round((dy / d) * k * 4) });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', move);
    const t = setInterval(() => { setBlink(true); setTimeout(() => setBlink(false), 150); }, 4200);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', move); clearInterval(t); };
  }, []);

  const eye = (ox: number) => {
    const px: React.ReactNode[] = [];
    if (blink) {
      for (let x = 0; x < W; x++) px.push(<rect key={`b${x}`} x={ox + x} y={6} width={1} height={1} className="eye-ink" />);
      return px;
    }
    EYE.forEach((row, y) =>
      [...row].forEach((c, x) => {
        const inside = c === '.' && x > 0 && x < W - 1 && y > 0 && y < H - 1 && !(row.indexOf('#') > x || row.lastIndexOf('#') < x);
        if (c === '#') px.push(<rect key={`${x}-${y}`} x={ox + x} y={y} width={1} height={1} className="eye-ink" />);
        else if (inside) px.push(<rect key={`${x}-${y}`} x={ox + x} y={y} width={1} height={1} className="eye-white" />);
      })
    );
    // 3x3 pupil, shifted by whole pixels
    const cx = ox + 3 + look.x, cy = 6 + look.y;
    px.push(<rect key="p" x={cx} y={cy - 1} width={3} height={3} className="eye-ink" />);
    px.push(<rect key="s" x={cx} y={cy - 1} width={1} height={1} className="eye-white" />);
    return px;
  };

  return (
    <svg ref={ref} width={size} height={(size * H) / 21} viewBox={`0 0 21 ${H}`} shapeRendering="crispEdges" aria-hidden>
      {eye(0)}
      {eye(12)}
    </svg>
  );
}

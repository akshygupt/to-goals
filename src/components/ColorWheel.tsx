import { useEffect, useRef } from 'react';

/* ---------- colour maths (HSV <-> hex) ---------- */
export function hexToHsv(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}

export function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5) * 255, f(3) * 255, f(1) * 255].map(Math.round) as [number, number, number];
}

export const hsvToHex = (h: number, s: number, v: number) =>
  '#' + hsvToRgb(h, s, v).map((x) => x.toString(16).padStart(2, '0')).join('');

/* ---------- the wheel ---------- */
const RES = 41; // drawn at low resolution and scaled up, so the wheel itself looks pixelated

/**
 * Hue around the circle, saturation from the centre out; a slider below sets brightness.
 * The wheel is always drawn in full colour (even when the current colour is black), so it
 * is easy to pick any colour from any theme.
 */
export default function ColorWheel({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [h, s, v] = hexToHsv(value);
  const dragging = useRef(false);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(RES, RES);
    const c = (RES - 1) / 2;
    for (let y = 0; y < RES; y++) {
      for (let x = 0; x < RES; x++) {
        const dx = x - c, dy = y - c, dist = Math.hypot(dx, dy) / c;
        const i = (y * RES + x) * 4;
        if (dist > 1) { img.data[i + 3] = 0; continue; }
        const hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
        const [r, g, b] = hsvToRgb(hue, Math.min(1, dist), 1);
        img.data.set([r, g, b, 255], i);
      }
    }
    ctx.putImageData(img, 0, 0);
  }, []);

  const pick = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    const sat = Math.min(1, Math.hypot(dx, dy) / (r.width / 2));
    // Picking on the wheel from a very dark colour (e.g. black) jumps to full brightness,
    // so you get the colour you tapped; otherwise the brightness setting is kept.
    onChange(hsvToHex(hue, sat, v < 0.2 ? 1 : v));
  };

  // Marker position on the wheel
  const mx = 50 + Math.cos((h * Math.PI) / 180) * s * 50;
  const my = 50 + Math.sin((h * Math.PI) / 180) * s * 50;

  return (
    <div className="wheel">
      <div className="wheel-disc">
        <canvas
          ref={canvas}
          width={RES}
          height={RES}
          onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
          onPointerMove={(e) => dragging.current && pick(e)}
          onPointerUp={() => (dragging.current = false)}
          aria-label="Colour wheel"
        />
        <span className="wheel-marker" style={{ left: `${mx}%`, top: `${my}%`, background: value }} />
      </div>
      <label className="wheel-slider">
        <span>Brightness</span>
        <input
          type="range"
          min={5}
          max={100}
          value={Math.round(v * 100)}
          onChange={(e) => onChange(hsvToHex(h, s, Number(e.target.value) / 100))}
          style={{ background: `linear-gradient(to right, #000, ${hsvToHex(h, s, 1)})` }}
        />
      </label>
      <label className="wheel-hex">
        <span>Hex</span>
        <input
          key={value}
          defaultValue={value}
          maxLength={7}
          onBlur={(e) => /^#[0-9a-f]{6}$/i.test(e.target.value) && onChange(e.target.value.toLowerCase())}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
      </label>
    </div>
  );
}

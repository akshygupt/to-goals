import { useEffect, useRef, useState } from 'react';
import ColorWheel from '../components/ColorWheel';
import { useStore } from '../store';
import { useUi } from '../ui';

const SIZES = [16, 32, 64]; // canvas is size x size pixels
const MAX_UNDO = 40;

type Tool = 'pen' | 'eraser' | 'line' | 'rect' | 'ellipse' | 'fill';
const TOOLS: { key: Tool; label: string; glyph: string }[] = [
  { key: 'pen', label: 'Pen', glyph: '✎' },
  { key: 'eraser', label: 'Erase', glyph: '◌' },
  { key: 'line', label: 'Line', glyph: '╱' },
  { key: 'rect', label: 'Box', glyph: '▭' },
  { key: 'ellipse', label: 'Circle', glyph: '◯' },
  { key: 'fill', label: 'Fill', glyph: '▩' },
];

type RGBA = [number, number, number, number];
const hexToRgba = (hex: string): RGBA => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
};
const CLEAR: RGBA = [0, 0, 0, 0];

/* ---------- pixel operations on ImageData ---------- */
function setPx(img: ImageData, x: number, y: number, c: RGBA, mirror: boolean) {
  const N = img.width;
  const put = (px: number) => {
    if (px < 0 || y < 0 || px >= N || y >= N) return;
    img.data.set(c, (y * N + px) * 4);
  };
  put(x);
  if (mirror) put(N - 1 - x);
}

function line(img: ImageData, x0: number, y0: number, x1: number, y1: number, c: RGBA, mirror: boolean) {
  // Bresenham
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    setPx(img, x0, y0, c, mirror);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function rect(img: ImageData, x0: number, y0: number, x1: number, y1: number, c: RGBA, solid: boolean, mirror: boolean) {
  const [ax, bx] = [Math.min(x0, x1), Math.max(x0, x1)], [ay, by] = [Math.min(y0, y1), Math.max(y0, y1)];
  for (let y = ay; y <= by; y++)
    for (let x = ax; x <= bx; x++)
      if (solid || x === ax || x === bx || y === ay || y === by) setPx(img, x, y, c, mirror);
}

function ellipse(img: ImageData, x0: number, y0: number, x1: number, y1: number, c: RGBA, solid: boolean, mirror: boolean) {
  const [ax, bx] = [Math.min(x0, x1), Math.max(x0, x1)], [ay, by] = [Math.min(y0, y1), Math.max(y0, y1)];
  const cx = (ax + bx) / 2, cy = (ay + by) / 2, rx = (bx - ax) / 2 + 0.5, ry = (by - ay) / 2 + 0.5;
  const inside = (x: number, y: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  for (let y = ay; y <= by; y++)
    for (let x = ax; x <= bx; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      if (solid || edge) setPx(img, x, y, c, mirror);
    }
}

function flood(img: ImageData, x: number, y: number, c: RGBA, tolerance = 0) {
  const N = img.width;
  const at = (px: number, py: number) => (py * N + px) * 4;
  const target = Array.from(img.data.slice(at(x, y), at(x, y) + 4));
  if (target.every((v, i) => v === c[i]) || (tolerance && target[3] === 0)) return;
  const same = (i: number) =>
    tolerance === 0
      ? target.every((v, k) => img.data[i + k] === v)
      : img.data[i + 3] > 0 && Math.abs(img.data[i] - target[0]) + Math.abs(img.data[i + 1] - target[1]) + Math.abs(img.data[i + 2] - target[2]) <= tolerance;
  const stack = [[x, y]];
  while (stack.length) {
    const [px, py] = stack.pop()!;
    if (px < 0 || py < 0 || px >= N || py >= N) continue;
    const i = at(px, py);
    if (!same(i)) continue;
    img.data.set(c, i);
    stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
  }
}

/** Full-screen pixel paint editor. Saves to the user's designs. */
export default function PaintScreen() {
  const designId = useUi((s) => s.paint?.designId ?? null);
  const closePaint = useUi((s) => s.closePaint);
  const design = useStore((s) => s.designs.find((d) => d.id === designId));
  const palette = useStore((s) => s.palette);
  const ink = useStore((s) => s.theme.ink);
  const saveDesign = useStore((s) => s.saveDesign);

  const canvas = useRef<HTMLCanvasElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [N, setN] = useState(32);
  const img = useRef<ImageData>(new ImageData(32, 32));
  const undo = useRef<ImageData[]>([]);
  const drag = useRef<{ x: number; y: number; base: ImageData } | null>(null);
  const savedId = useRef<string | null>(designId);

  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState(ink);
  const [solid, setSolid] = useState(false);
  const [mirror, setMirror] = useState(false);
  const [wheel, setWheel] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [, force] = useState(0);

  const swatches = Array.from(new Set([ink, '#ffffff', '#000000', ...palette]));

  const paint = () => canvas.current?.getContext('2d')?.putImageData(img.current, 0, 0);

  // Load an existing design at its own size.
  useEffect(() => {
    if (!design) return;
    const im = new Image();
    im.onload = () => {
      setN(im.naturalWidth);
      const c = document.createElement('canvas');
      c.width = c.height = im.naturalWidth;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(im, 0, 0);
      img.current = ctx.getImageData(0, 0, c.width, c.height);
      undo.current = [];
      requestAnimationFrame(paint);
    };
    im.src = design.data;
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw whenever the canvas element is resized (changing N resets the canvas).
  useEffect(() => { paint(); });

  /** Change canvas size, scaling the current drawing (nearest-neighbour, so it stays crisp). */
  const resize = (size: number) => {
    if (size === N) return;
    pushUndo();
    const from = document.createElement('canvas');
    from.width = from.height = N;
    from.getContext('2d')!.putImageData(img.current, 0, 0);
    const to = document.createElement('canvas');
    to.width = to.height = size;
    const ctx = to.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(from, 0, 0, size, size);
    img.current = ctx.getImageData(0, 0, size, size);
    undo.current = []; // sizes differ; keep undo simple
    setN(size);
    setDirty(true);
  };

  /** Import a photo: crop to a centred square, shrink to the canvas size (pixel-art look). */
  const importPhoto = (file: File) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const size = N < 64 ? 64 : N; // photos need more pixels to be recognisable
      const side = Math.min(im.naturalWidth, im.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      pushUndo();
      img.current = ctx.getImageData(0, 0, size, size);
      if (size !== N) { undo.current = []; setN(size); }
      paint();
      setDirty(true);
      URL.revokeObjectURL(url);
    };
    im.src = url;
  };

  /** Erase the background: clear colours similar to the corners, spreading in from the edges. */
  const cutOut = () => {
    pushUndo();
    const corners = [[0, 0], [N - 1, 0], [0, N - 1], [N - 1, N - 1]];
    for (const [x, y] of corners) flood(img.current, x, y, CLEAR, 60);
    paint();
    setDirty(true);
  };

  const cell = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return {
      x: Math.min(N - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * N))),
      y: Math.min(N - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * N))),
    };
  };

  const pushUndo = () => {
    undo.current.push(new ImageData(new Uint8ClampedArray(img.current.data), img.current.width, img.current.height));
    if (undo.current.length > MAX_UNDO) undo.current.shift();
    force((n) => n + 1);
  };

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = cell(e);
    pushUndo();
    setDirty(true);
    const c = tool === 'eraser' ? CLEAR : hexToRgba(color);
    if (tool === 'fill') {
      flood(img.current, x, y, c);
      if (mirror) flood(img.current, N - 1 - x, y, c);
      paint();
      return;
    }
    drag.current = { x, y, base: new ImageData(new Uint8ClampedArray(img.current.data), N, N) };
    if (tool === 'pen' || tool === 'eraser') setPx(img.current, x, y, c, mirror);
    else applyShape(x, y);
    paint();
  };

  const applyShape = (x: number, y: number) => {
    const d = drag.current!;
    img.current = new ImageData(new Uint8ClampedArray(d.base.data), N, N);
    const c = hexToRgba(color);
    if (tool === 'line') line(img.current, d.x, d.y, x, y, c, mirror);
    if (tool === 'rect') rect(img.current, d.x, d.y, x, y, c, solid, mirror);
    if (tool === 'ellipse') ellipse(img.current, d.x, d.y, x, y, c, solid, mirror);
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const { x, y } = cell(e);
    if (tool === 'pen' || tool === 'eraser') {
      line(img.current, d.x, d.y, x, y, tool === 'eraser' ? CLEAR : hexToRgba(color), mirror);
      d.x = x; d.y = y;
    } else applyShape(x, y);
    paint();
  };

  const onUp = () => (drag.current = null);

  const doUndo = () => {
    const prev = undo.current.pop();
    if (!prev || prev.width !== N) return;
    img.current = prev;
    paint();
    setDirty(true);
    force((n) => n + 1);
  };

  const clear = () => {
    pushUndo();
    img.current = new ImageData(N, N);
    paint();
    setDirty(true);
  };

  const save = () => {
    const data = canvas.current!.toDataURL('image/png');
    savedId.current = saveDesign(savedId.current, data);
    setDirty(false);
  };

  const close = () => {
    if (dirty && !window.confirm('Leave without saving?')) return;
    closePaint();
  };

  return (
    <div className="page paint">
      <header className="page-head row">
        <button className="link-btn" onClick={close}>‹ Settings</button>
        <h1>Paint</h1>
        <button className="pill-btn" onClick={save} disabled={!dirty}>{dirty ? 'Save' : 'Saved'}</button>
      </header>

      <div className="paint-canvas">
        <canvas
          ref={canvas}
          width={N}
          height={N}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label="Drawing canvas"
        />
        <div className="paint-grid" style={{ ['--n' as string]: N }} aria-hidden />
        {mirror && <div className="paint-mirror" aria-hidden />}
      </div>

      <div className="paint-tools" role="radiogroup" aria-label="Tool">
        {TOOLS.map((t) => (
          <button key={t.key} role="radio" aria-checked={tool === t.key} className={`paint-tool ${tool === t.key ? 'on' : ''}`} onClick={() => setTool(t.key)}>
            <span className="glyph">{t.glyph}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="paint-options">
        <button className={`toggle ${solid ? 'on' : ''}`} aria-pressed={solid} onClick={() => setSolid((v) => !v)}>■ Solid shapes</button>
        <button className={`toggle ${mirror ? 'on' : ''}`} aria-pressed={mirror} onClick={() => setMirror((v) => !v)}>⇋ Mirror</button>
        <button className="toggle" onClick={doUndo} disabled={!undo.current.length}>↶ Undo</button>
        <button className="toggle" onClick={clear}>✕ Clear</button>
      </div>

      <div className="paint-options">
        <button className="toggle" onClick={() => fileInput.current?.click()}>🖼 Photo</button>
        <button className="toggle" onClick={cutOut}>✂ Cut out background</button>
        <span className="size-pick" role="radiogroup" aria-label="Canvas size">
          {SIZES.map((sz) => (
            <button key={sz} role="radio" aria-checked={N === sz} className={`toggle ${N === sz ? 'on' : ''}`} onClick={() => resize(sz)}>
              {sz}
            </button>
          ))}
        </span>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => { const f = e.target.files?.[0]; if (f) importPhoto(f); e.target.value = ''; }}
        />
      </div>

      <div className="paint-colors">
        {swatches.map((c) => (
          <button key={c} className={`swatch ${c === color ? 'sel' : ''}`} style={{ background: c }} onClick={() => { setColor(c); if (tool === 'eraser') setTool('pen'); }} aria-label={`Colour ${c}`} />
        ))}
        <button className={`swatch custom ${wheel ? 'sel' : ''}`} style={{ background: color }} onClick={() => setWheel((w) => !w)} aria-label="Custom colour">
          +
        </button>
      </div>

      {wheel && (
        <section className="card">
          <ColorWheel value={color} onChange={(c) => { setColor(c); if (tool === 'eraser') setTool('pen'); }} />
        </section>
      )}
    </div>
  );
}

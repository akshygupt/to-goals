import { useEffect, useRef, useState } from 'react';
import ColorWheel from '../components/ColorWheel';
import { useStore } from '../store';
import { useUi } from '../ui';

const SIZES = [16, 32, 64]; // canvas is size x size pixels
const PHOTO = 512; // photos keep full detail at this size, under the pixel layer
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
  const openPaint = useUi((s) => s.openPaint);
  const setArranging = useUi((s) => s.setArranging);
  const designs = useStore((s) => s.designs);
  const stickers = useStore((s) => s.stickers);
  const { addSticker, deleteDesign } = useStore.getState();
  const [asking, setAsking] = useState(false);
  const design = useStore((s) => s.designs.find((d) => d.id === designId));
  const palette = useStore((s) => s.palette);
  const ink = useStore((s) => s.theme.ink);
  const saveDesign = useStore((s) => s.saveDesign);

  const canvas = useRef<HTMLCanvasElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [N, setN] = useState(32);
  const img = useRef<ImageData>(new ImageData(32, 32));
  /** Undo history: the pixel layer plus the photo layer (null when there is no photo). */
  const undo = useRef<{ px: ImageData; photo: ImageData | null }[]>([]);
  const redo = useRef<{ px: ImageData; photo: ImageData | null }[]>([]);
  const photoCanvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<ImageData | null>(null);
  const [hasPhoto, setHasPhoto] = useState(false);
  const drag = useRef<{ x: number; y: number; base: ImageData } | null>(null);
  const savedId = useRef<string | null>(designId);

  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState(ink);
  const [solid, setSolid] = useState(false);
  const [mirror, setMirror] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [, force] = useState(0);

  const swatches = Array.from(new Set([ink, '#ffffff', '#000000', ...palette]));

  const paint = () => {
    canvas.current?.getContext('2d')?.putImageData(img.current, 0, 0);
    const pc = photoCanvas.current?.getContext('2d');
    if (pc) {
      pc.clearRect(0, 0, PHOTO, PHOTO);
      if (photo.current) pc.putImageData(photo.current, 0, 0);
    }
  };

  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.src = src;
    });

  const toImageData = (im: HTMLImageElement, size: number) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(im, 0, 0, size, size);
    return ctx.getImageData(0, 0, size, size);
  };

  // Load an existing design: its photo layer (if any) and its pixel layer at its own size.
  useEffect(() => {
    if (!design) return;
    (async () => {
      const px = await loadImage(design.photo ? design.pixels ?? '' : design.data).catch(() => null);
      if (design.photo) {
        photo.current = toImageData(await loadImage(design.photo), PHOTO);
        setHasPhoto(true);
      }
      if (px && px.naturalWidth) {
        setN(px.naturalWidth);
        img.current = toImageData(px, px.naturalWidth);
      }
      undo.current = [];
    redo.current = [];
      requestAnimationFrame(paint);
    })();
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
    undo.current = []; // sizes differ; keep history simple
    redo.current = [];
    setN(size);
    setDirty(true);
  };

  /**
   * Import a photo as a smooth background layer (not pixelated): cropped to a centred square
   * at full detail. The pixel layer stays on top, so you can still draw on it.
   */
  const importPhoto = (file: File) => {
    const url = URL.createObjectURL(file);
    loadImage(url).then((im) => {
      const side = Math.min(im.naturalWidth, im.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = PHOTO;
      const ctx = c.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, PHOTO, PHOTO);
      pushUndo();
      photo.current = ctx.getImageData(0, 0, PHOTO, PHOTO);
      setHasPhoto(true);
      paint();
      setDirty(true);
      URL.revokeObjectURL(url);
    });
  };

  const removePhoto = () => {
    pushUndo();
    photo.current = null;
    setHasPhoto(false);
    paint();
    setDirty(true);
  };

  /** Erase the background: clear colours similar to the corners, spreading in from the edges. */
  const cutOut = () => {
    pushUndo();
    const layer = photo.current ?? img.current;
    const n = layer.width;
    for (const [x, y] of [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1]]) flood(layer, x, y, CLEAR, 60);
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

  const copy = (d: ImageData) => new ImageData(new Uint8ClampedArray(d.data), d.width, d.height);
  const snapshot = () => ({ px: copy(img.current), photo: photo.current ? copy(photo.current) : null });
  /** Before every change: remember the current picture, and forget anything "Forward" could redo. */
  const pushUndo = () => {
    undo.current.push(snapshot());
    if (undo.current.length > MAX_UNDO) undo.current.shift();
    redo.current = [];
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

  const restore = (step: { px: ImageData; photo: ImageData | null }) => {
    img.current = step.px;
    photo.current = step.photo;
    setHasPhoto(!!step.photo);
    paint();
    setDirty(true);
    force((n) => n + 1);
  };

  /** Back: undo the last step (it can be brought back with Forward). */
  const goBack = () => {
    const prev = undo.current.pop();
    if (!prev || prev.px.width !== N) return;
    redo.current.push(snapshot());
    restore(prev);
  };

  /** Forward: redo a step that Back undid. */
  const goForward = () => {
    const next = redo.current.pop();
    if (!next || next.px.width !== N) return;
    undo.current.push(snapshot());
    restore(next);
  };

  // Keyboard: Cmd/Ctrl+Z = Back, Cmd/Ctrl+Shift+Z or Ctrl+Y = Forward.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || (e.target as HTMLElement).tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); goBack(); }
      else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); goForward(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const clear = () => {
    pushUndo();
    img.current = new ImageData(N, N);
    photo.current = null;
    setHasPhoto(false);
    paint();
    setDirty(true);
  };

  const save = () => {
    const pixels = canvas.current!.toDataURL('image/png');
    if (!photo.current) {
      savedId.current = saveDesign(savedId.current, { data: pixels });
    } else {
      // Finished image: the smooth photo with the pixel drawing scaled up crisply on top.
      const c = document.createElement('canvas');
      c.width = c.height = PHOTO;
      const ctx = c.getContext('2d')!;
      ctx.putImageData(photo.current, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(canvas.current!, 0, 0, PHOTO, PHOTO);
      const data = c.toDataURL('image/webp', 0.85); // WebP keeps transparency and stays small
      const photoUrl = photoCanvas.current!.toDataURL('image/webp', 0.85);
      savedId.current = saveDesign(savedId.current, { data, photo: photoUrl, pixels });
    }
    setDirty(false);
  };

  const close = () => {
    if (dirty && !window.confirm('Leave without saving?')) return;
    closePaint();
  };

  const isEmpty = () => !photo.current && !img.current.data.some((v, i) => i % 4 === 3 && v > 0);

  /** Done: save, then ask whether to put the design on the home screen. */
  const done = () => {
    if (dirty && !isEmpty()) save();
    if (!savedId.current) return closePaint(); // nothing drawn
    setAsking(true);
  };

  const addToHome = () => {
    addSticker(savedId.current!);
    setArranging(true);
    closePaint();
  };

  const switchTo = (id: string | null) => {
    if (dirty && !window.confirm('Leave this drawing without saving?')) return;
    openPaint(id);
  };

  const alreadyOnHome = !!savedId.current && stickers.some((k) => k.designId === savedId.current);

  return (
    <div className="page paint">
      <header className="page-head row">
        <button className="link-btn" onClick={close}>‹ Settings</button>
        <h1>Paint</h1>
        <button className="pill-btn" onClick={done}>✓ Done</button>
      </header>

      <div className="paint-history">
        <button className="toggle big" onClick={goBack} disabled={!undo.current.length} aria-label="Back: undo last step">↶ Back</button>
        <button className="toggle big" onClick={goForward} disabled={!redo.current.length} aria-label="Forward: redo">Forward ↷</button>
      </div>

      <div className="paint-canvas">
        <canvas ref={photoCanvas} width={PHOTO} height={PHOTO} className="photo-layer" aria-hidden />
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
        <div className={`paint-grid ${hasPhoto ? 'faint' : ''}`} style={{ ['--n' as string]: N }} aria-hidden />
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
        <button className="toggle" onClick={clear}>✕ Clear</button>
      </div>

      <div className="paint-options">
        <button className="toggle" onClick={() => fileInput.current?.click()}>🖼 Photo</button>
        <button className="toggle" onClick={cutOut}>✂ Cut out background</button>
        {hasPhoto && <button className="toggle danger" onClick={removePhoto}>✕ Photo</button>}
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
      </div>

      <section className="card">
        <p className="font-group">Pick any colour</p>
        <ColorWheel value={color} onChange={(c) => { setColor(c); if (tool === 'eraser') setTool('pen'); }} />
      </section>

      <section className="card">
        <p className="font-group">My designs</p>
        <div className="design-grid">
          <button className="design-new" onClick={() => switchTo(null)}>✎<small>New</small></button>
          {designs.map((d) => (
            <div key={d.id} className={`design-item ${d.id === savedId.current ? 'current' : ''}`}>
              <button className="design-thumb" onClick={() => d.id !== savedId.current && switchTo(d.id)} aria-label="Edit design">
                <img src={d.data} alt="" className={d.photo ? 'smooth' : ''} />
              </button>
              <button
                className="design-del"
                onClick={() => {
                  if (!window.confirm('Delete this design? It is also removed from the home screen.')) return;
                  deleteDesign(d.id);
                  if (d.id === savedId.current) closePaint();
                }}
                aria-label="Delete design"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <button className="link-btn" onClick={() => { if (dirty && !window.confirm('Leave without saving?')) return; setArranging(true); closePaint(); }}>
          ✎ Arrange home screen
        </button>
      </section>

      {asking && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-home-title">
          <div className="modal">
            <img src={designs.find((d) => d.id === savedId.current)?.data} alt="" className={`modal-preview ${hasPhoto ? "smooth" : ""}`} />
            <p id="add-home-title" className="modal-title">
              {alreadyOnHome ? 'It’s already on your home screen. Add another?' : 'Add it to your home screen?'}
            </p>
            <div className="modal-actions">
              <button className="ghost-btn" onClick={() => closePaint()}>Not now</button>
              <button className="pill-btn" onClick={addToHome}>Yes, add it</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

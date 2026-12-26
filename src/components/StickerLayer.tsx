import { useRef, useState } from 'react';
import { useStore, type Sticker } from '../store';
import { useUi } from '../ui';

const MIN_SIZE = 32;
const MAX_SIZE = 600;
const clampSize = (n: number) => Math.round(Math.min(MAX_SIZE, Math.max(MIN_SIZE, n)));

type Gesture =
  | { kind: 'move'; id: string; dx: number; dy: number }
  | { kind: 'pinch'; id: string; startDist: number; startAngle: number; startSize: number; startRot: number }
  | { kind: 'resize'; id: string };

/**
 * Designs placed on the home screen. Covers the whole page; when not editing it ignores
 * touches so everything underneath still works. In edit mode a sticker can be dragged to
 * move it, resized with its corner handle, a two-finger pinch (which also rotates) or the
 * Size slider, spun with the Spin slider, brought to the front and removed.
 */
export default function StickerLayer({ editing, onDone }: { editing: boolean; onDone: () => void }) {
  const stickers = useStore((s) => s.stickers);
  const designs = useStore((s) => s.designs);
  const { updateSticker, removeSticker, bringToFront, addSticker } = useStore.getState();
  const openPaint = useUi((s) => s.openPaint);
  const layer = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<Gesture | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const findDesign = (designId: string) => designs.find((d) => d.id === designId);
  const sel = stickers.find((k) => k.id === selected);
  const rect = () => layer.current!.getBoundingClientRect();
  /** Sticker centre in screen coordinates. */
  const centre = (k: Sticker) => {
    const r = rect();
    return { x: r.left + k.x * r.width, y: r.top + k.y };
  };

  const startMove = (k: Sticker, p: { x: number; y: number }) => {
    const c = centre(k);
    gesture.current = { kind: 'move', id: k.id, dx: p.x - c.x, dy: p.y - c.y };
  };

  const startPinch = (k: Sticker) => {
    const [a, b] = [...pointers.current.values()];
    gesture.current = {
      kind: 'pinch',
      id: k.id,
      startDist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
      startAngle: Math.atan2(b.y - a.y, b.x - a.x),
      startSize: k.size,
      startRot: k.rot,
    };
  };

  const onLayerDown = (e: React.PointerEvent) => {
    if (!editing) return;
    const p = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, p);
    const target = e.target as HTMLElement;
    const hitId = target.dataset.sticker;
    const handle = target.dataset.handle;

    // A second finger while a sticker is selected: pinch to resize and rotate it.
    if (pointers.current.size === 2 && sel) {
      e.currentTarget.setPointerCapture(e.pointerId);
      startPinch(sel);
      return;
    }
    if (handle && sel) {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = { kind: 'resize', id: sel.id };
      return;
    }
    if (hitId) {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      const k = stickers.find((s) => s.id === hitId)!;
      setSelected(hitId);
      bringToFront(hitId);
      startMove(k, p);
      return;
    }
    if (pointers.current.size === 1) setSelected(null); // tapped empty space
  };

  const onLayerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (!g) return;
    const k = stickers.find((s) => s.id === g.id);
    if (!k) return;
    const r = rect();

    if (g.kind === 'move') {
      const x = Math.min(1, Math.max(0, (p.x - g.dx - r.left) / r.width));
      const y = Math.max(0, p.y - g.dy - r.top);
      updateSticker(g.id, { x, y });
    } else if (g.kind === 'resize') {
      // Size follows the handle's distance from the centre (corner of a square = half-diagonal).
      const c = centre(k);
      updateSticker(g.id, { size: clampSize((Math.hypot(p.x - c.x, p.y - c.y) * 2) / Math.SQRT2) });
    } else if (g.kind === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      updateSticker(g.id, {
        size: clampSize(g.startSize * (dist / g.startDist)),
        rot: Math.round(g.startRot + ((angle - g.startAngle) * 180) / Math.PI),
      });
    }
  };

  const onLayerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    // Lifting one finger of a pinch: carry on moving with the other.
    if (g?.kind === 'pinch' && pointers.current.size === 1) {
      const k = stickers.find((s) => s.id === g.id);
      if (k) startMove(k, [...pointers.current.values()][0]);
      return;
    }
    if (pointers.current.size === 0) gesture.current = null;
  };

  /** Position of the resize handle: the sticker's bottom-right corner, rotated with it. */
  const handlePos = (k: Sticker) => {
    const a = (k.rot * Math.PI) / 180;
    const h = k.size / 2;
    return { dx: h * Math.cos(a) - h * Math.sin(a), dy: h * Math.sin(a) + h * Math.cos(a) };
  };

  return (
    <>
      <div
        ref={layer}
        className={`sticker-layer ${editing ? 'editing' : ''}`}
        onPointerDown={onLayerDown}
        onPointerMove={onLayerMove}
        onPointerUp={onLayerUp}
        onPointerCancel={onLayerUp}
      >
        {stickers.map((k) => {
          const d = findDesign(k.designId);
          if (!d) return null;
          return (
            <img
              key={k.id}
              src={d.data}
              alt=""
              draggable={false}
              data-sticker={k.id}
              className={`sticker ${d.photo ? 'smooth' : ''} ${k.id === selected && editing ? 'sel' : ''}`}
              style={{
                left: `calc(${k.x * 100}% - ${k.size / 2}px)`,
                top: k.y - k.size / 2,
                width: k.size,
                height: k.size,
                transform: `rotate(${k.rot}deg)`,
              }}
            />
          );
        })}
        {editing && sel && (() => {
          const { dx, dy } = handlePos(sel);
          return (
            <span
              className="resize-handle"
              data-handle="1"
              style={{ left: `calc(${sel.x * 100}% + ${dx}px)`, top: sel.y + dy }}
              aria-label="Drag to resize"
              title="Drag to resize"
            />
          );
        })()}
      </div>

      {editing && (
        <div className="sticker-tray">
          {sel ? (
            <>
              <label className="tray-slider">
                <span>Size</span>
                <button className="toggle" onClick={() => updateSticker(sel.id, { size: clampSize(sel.size - 16) })} aria-label="Smaller">−</button>
                <input
                  type="range"
                  min={MIN_SIZE}
                  max={MAX_SIZE}
                  value={sel.size}
                  onChange={(e) => updateSticker(sel.id, { size: Number(e.target.value) })}
                  aria-label="Size"
                />
                <button className="toggle" onClick={() => updateSticker(sel.id, { size: clampSize(sel.size + 16) })} aria-label="Bigger">+</button>
              </label>
              <label className="tray-slider">
                <span>Spin</span>
                <button className="toggle" onClick={() => updateSticker(sel.id, { rot: sel.rot - 15 })} aria-label="Rotate left">⟲</button>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={((((sel.rot + 180) % 360) + 360) % 360) - 180}
                  onChange={(e) => updateSticker(sel.id, { rot: Number(e.target.value) })}
                  aria-label="Spin"
                />
                <button className="toggle" onClick={() => updateSticker(sel.id, { rot: sel.rot + 15 })} aria-label="Rotate right">⟳</button>
              </label>
              <div className="tray-row">
                <button className="toggle danger" onClick={() => { removeSticker(sel.id); setSelected(null); }}>✕ Remove</button>
                <span className="tray-tip">Tip: drag the corner square, or pinch with two fingers</span>
                <button className="pill-btn" onClick={() => setSelected(null)}>OK</button>
              </div>
            </>
          ) : (
            <>
              <p className="tray-hint">
                {designs.length
                  ? 'Tap a design to place it · tap a sticker to move, resize or spin it'
                  : 'No designs yet: tap ✎ Draw to make one'}
              </p>
              <div className="tray-row scroll">
                <button className="tray-new" onClick={() => openPaint(null)}>✎<small>Draw</small></button>
                {designs.map((d) => (
                  <button key={d.id} className="tray-item" onClick={() => addSticker(d.id)} aria-label="Place design">
                    <img src={d.data} alt="" className={d.photo ? 'smooth' : ''} />
                  </button>
                ))}
                <button className="pill-btn tray-done" onClick={onDone}>Done</button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

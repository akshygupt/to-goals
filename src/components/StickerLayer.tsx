import { useRef, useState } from 'react';
import { useStore } from '../store';
import { useUi } from '../ui';

/**
 * Designs placed on the home screen. Covers the whole page; when not editing it ignores
 * touches so everything underneath still works. In edit mode stickers can be dragged,
 * resized, rotated, brought to the front and removed, and a tray adds new ones.
 */
export default function StickerLayer({ editing, onDone }: { editing: boolean; onDone: () => void }) {
  const stickers = useStore((s) => s.stickers);
  const designs = useStore((s) => s.designs);
  const { updateSticker, removeSticker, bringToFront, addSticker } = useStore.getState();
  const openPaint = useUi((s) => s.openPaint);
  const layer = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const findDesign = (designId: string) => designs.find((d) => d.id === designId);

  const onDown = (e: React.PointerEvent, id: string, x: number, y: number) => {
    if (!editing) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = layer.current!.getBoundingClientRect();
    drag.current = { id, dx: e.clientX - (r.left + x * r.width), dy: e.clientY - (r.top + y) };
    setSelected(id);
    bringToFront(id);
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const r = layer.current!.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - d.dx - r.left) / r.width));
    const y = Math.max(0, e.clientY - d.dy - r.top);
    updateSticker(d.id, { x, y });
  };

  const sel = stickers.find((k) => k.id === selected);

  return (
    <>
      <div ref={layer} className={`sticker-layer ${editing ? 'editing' : ''}`} onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}>
        {stickers.map((k) => {
          const d = findDesign(k.designId);
          if (!d) return null;
          return (
            <img
              key={k.id}
              src={d.data}
              alt=""
              draggable={false}
              className={`sticker ${d.photo ? 'smooth' : ''} ${k.id === selected && editing ? 'sel' : ''}`}
              style={{
                left: `calc(${k.x * 100}% - ${k.size / 2}px)`,
                top: k.y - k.size / 2,
                width: k.size,
                height: k.size,
                transform: `rotate(${k.rot}deg)`,
              }}
              onPointerDown={(e) => onDown(e, k.id, k.x, k.y)}
              onPointerMove={onMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            />
          );
        })}
      </div>

      {editing && (
        <div className="sticker-tray">
          {sel ? (
            <div className="tray-row">
              <button className="toggle" onClick={() => updateSticker(sel.id, { size: Math.max(32, sel.size - 16) })} aria-label="Smaller">－</button>
              <button className="toggle" onClick={() => updateSticker(sel.id, { size: Math.min(320, sel.size + 16) })} aria-label="Bigger">＋</button>
              <button className="toggle" onClick={() => updateSticker(sel.id, { rot: sel.rot - 15 })} aria-label="Rotate left">⟲</button>
              <button className="toggle" onClick={() => updateSticker(sel.id, { rot: sel.rot + 15 })} aria-label="Rotate right">⟳</button>
              <button className="toggle danger" onClick={() => { removeSticker(sel.id); setSelected(null); }} aria-label="Remove">✕</button>
              <button className="pill-btn" onClick={() => setSelected(null)}>OK</button>
            </div>
          ) : (
            <>
              <p className="tray-hint">
                {designs.length
                  ? 'Tap a design to place it · drag stickers to move them'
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

import { useState } from 'react';
import ColorWheel from '../components/ColorWheel';
import PaintScreen from './PaintScreen';
import TrackScreen from './TrackScreen';
import { THEME_PRESETS, useStore, type ThemeKey } from '../store';
import { FONTS, fontByKey } from '../fonts';
import { FACT_TOPICS, MY_FACTS_KEY } from '../funFacts';
import { useUi } from '../ui';

const THEME_SLOTS: { key: ThemeKey; label: string }[] = [
  { key: 'bg', label: 'Background' },
  { key: 'card', label: 'Cards' },
  { key: 'ink', label: 'Text' },
  { key: 'accent', label: 'Accent' },
  { key: 'board', label: 'Year board' },
];

type Slot = { kind: 'theme'; key: ThemeKey } | { kind: 'palette'; index: number };

export default function SettingsScreen() {
  const theme = useStore((s) => s.theme);
  const palette = useStore((s) => s.palette);
  const font = useStore((s) => s.font);
  const designs = useStore((s) => s.designs);
  const { setThemeColor, setPaletteColor, setTheme, resetLook, setFont, deleteDesign } = useStore.getState();
  const openPaint = useUi((s) => s.openPaint);
  const painting = useUi((s) => s.paint !== null);
  const arranging = useUi((s) => s.arranging);
  const setArranging = useUi((s) => s.setArranging);
  const stickerCount = useStore((s) => s.stickers.length);
  const [slot, setSlot] = useState<Slot>({ kind: 'theme', key: 'accent' });
  const [fontsOpen, setFontsOpen] = useState(false);
  const funFactsOn = useStore((s) => s.funFactsOn);
  const customFacts = useStore((s) => s.customFacts);
  const factTopics = useStore((s) => s.factTopics);
  const { setFunFactsOn, addCustomFact, deleteCustomFact, toggleFactTopic } = useStore.getState();
  const [factText, setFactText] = useState('');
  const [factEmoji, setFactEmoji] = useState('');
  const currentFont = fontByKey(font);

  const current = slot.kind === 'theme' ? theme[slot.key] : palette[slot.index];
  const label = slot.kind === 'theme' ? THEME_SLOTS.find((t) => t.key === slot.key)!.label : `Colour ${slot.index + 1}`;
  const change = (hex: string) =>
    slot.kind === 'theme' ? setThemeColor(slot.key, hex) : setPaletteColor(slot.index, hex);

  const isSel = (s: Slot) =>
    s.kind === slot.kind && (s.kind === 'theme' ? s.key === (slot as typeof s).key : s.index === (slot as typeof s).index);

  // Paint lives inside Settings: it takes over this tab while open.
  if (painting) return <PaintScreen />;
  if (arranging) return <TrackScreen arrange onDoneArranging={() => setArranging(false)} />;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Settings</h1>
        <p className="muted">Make it yours. Pick a colour below, then spin the wheel.</p>
      </header>

      <section className="card">
        <h2 className="section-title">Themes</h2>
        <div className="presets">
          {THEME_PRESETS.map((p) => (
            <button key={p.name} className="preset" onClick={() => setTheme(p.theme)} style={{ background: p.theme.bg, color: p.theme.ink }}>
              <span className="preset-dots">
                {[p.theme.card, p.theme.accent, p.theme.board].map((c, i) => <i key={i} style={{ background: c }} />)}
              </span>
              {p.name}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Font</h2>
        <button className={`font-current ${fontsOpen ? 'open' : ''}`} onClick={() => setFontsOpen((o) => !o)} aria-expanded={fontsOpen}>
          <span>
            <span className="font-sample-head" style={{ fontFamily: `${currentFont.display}, monospace`, fontSize: `${12 * currentFont.displayScale}px` }}>
              {currentFont.name}
            </span>
            <span className="font-sample muted">{fontsOpen ? 'Pick a font' : 'Tap to change'}</span>
          </span>
          <span className={`chev ${fontsOpen ? 'open' : ''}`}>›</span>
        </button>
        {fontsOpen && [
          { label: 'Pixel', fonts: FONTS.filter((f) => f.pixel) },
          { label: 'Other styles', fonts: FONTS.filter((f) => !f.pixel) },
        ].map((group) => (
          <div key={group.label}>
            <p className="font-group">{group.label}</p>
            <div className="font-list" role="radiogroup" aria-label={`${group.label} fonts`}>
              {group.fonts.map((f) => (
                <button
                  key={f.key}
                  role="radio"
                  aria-checked={font === f.key}
                  className={`font-opt ${font === f.key ? 'sel' : ''}`}
                  onClick={() => { setFont(f.key); setFontsOpen(false); }}
                >
                  <span className="font-sample-head" style={{ fontFamily: `${f.display}, monospace`, fontSize: `${12 * f.displayScale}px` }}>To Goals</span>
                  <span className="font-sample" style={{ fontFamily: `${f.body}, monospace` }}>{f.name} · Read 30 pages</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="row-between">
          <h2 className="section-title">Fun facts</h2>
          <button
            className={`switch ${funFactsOn ? 'on' : ''}`}
            role="switch"
            aria-checked={funFactsOn}
            aria-label="Show fun facts"
            onClick={() => setFunFactsOn(!funFactsOn)}
          >
            <i />
          </button>
        </div>
        <p className="muted small-gap">
          {funFactsOn ? 'A fun fact pops up each time you finish a task. Pick the topics you like:' : 'Fun facts are off.'}
        </p>
        {funFactsOn && (
          <>
            <div className="topic-chips" role="group" aria-label="Fun fact topics">
              {[...FACT_TOPICS, { key: MY_FACTS_KEY, label: `My facts (${customFacts.length})`, emoji: '✎' }].map((t) => {
                const on = factTopics.includes(t.key);
                return (
                  <button key={t.key} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggleFactTopic(t.key)}>
                    <span aria-hidden>{t.emoji}</span> {t.label}
                  </button>
                );
              })}
            </div>
            {factTopics.length === 0 && <p className="hint muted">Pick at least one topic to see fun facts.</p>}
            <h3 className="font-group">My facts</h3>
            <form
              className="fact-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!factText.trim()) return;
                addCustomFact(factText.trim(), factEmoji.trim());
                setFactText('');
                setFactEmoji('');
              }}
            >
              <input className="fact-emoji" placeholder="🐾" value={factEmoji} maxLength={4} onChange={(e) => setFactEmoji(e.target.value)} aria-label="Emoji" />
              <input placeholder="Add your own fun fact…" value={factText} onChange={(e) => setFactText(e.target.value)} />
              <button className="add-btn small" type="submit" aria-label="Add fun fact">+</button>
            </form>
            {customFacts.length > 0 && (
              <ul className="fact-list">
                {customFacts.map((f) => (
                  <li key={f.id}>
                    <span className="fact-li-emoji">{f.emoji}</span>
                    <span className="fact-li-text">{f.text}</span>
                    <button className="del" onClick={() => deleteCustomFact(f.id)} aria-label="Delete fun fact">×</button>
                  </li>
                ))}
              </ul>
            )}
            <button className="link-btn" onClick={() => useUi.getState().celebrate()}>Show me one now</button>
          </>
        )}
      </section>

      <section className="card">
        <h2 className="section-title">Home screen</h2>
        <p className="muted small-gap">Draw designs in Paint, then place them on your home screen.</p>
        <button className="pill-btn arrange-btn" onClick={() => setArranging(true)}>
          ✎ Personalize{stickerCount ? ` (${stickerCount} sticker${stickerCount > 1 ? 's' : ''})` : ''}
        </button>
        <h3 className="font-group">My designs</h3>
        <div className="design-grid">
          <button className="design-new" onClick={() => openPaint(null)}>✎<small>New</small></button>
          {designs.map((d) => (
            <div key={d.id} className="design-item">
              <button className="design-thumb" onClick={() => openPaint(d.id)} aria-label="Edit design">
                <img src={d.data} alt="" />
              </button>
              <button className="design-del" onClick={() => window.confirm('Delete this design? It is also removed from the home screen.') && deleteDesign(d.id)} aria-label="Delete design">×</button>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">App colours</h2>
        <div className="slots">
          {THEME_SLOTS.map((t) => (
            <button
              key={t.key}
              className={`slot ${isSel({ kind: 'theme', key: t.key }) ? 'sel' : ''}`}
              onClick={() => setSlot({ kind: 'theme', key: t.key })}
            >
              <i style={{ background: theme[t.key] }} />
              {t.label}
            </button>
          ))}
        </div>

        <h2 className="section-title">Goal &amp; task colours</h2>
        <div className="swatches big">
          {palette.map((c, i) => (
            <button
              key={i}
              className={`swatch ${isSel({ kind: 'palette', index: i }) ? 'sel' : ''}`}
              style={{ background: c }}
              onClick={() => setSlot({ kind: 'palette', index: i })}
              aria-label={`Edit colour ${i + 1}`}
            />
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Editing: {label}</h2>
        <ColorWheel value={current} onChange={change} />
      </section>

      <button className="ghost-btn" onClick={resetLook}>Reset to default look</button>
    </div>
  );
}

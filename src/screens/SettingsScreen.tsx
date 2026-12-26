import { useState } from 'react';
import ColorWheel from '../components/ColorWheel';
import PaintScreen from './PaintScreen';
import HomeScreen from './HomeScreen';
import { PALETTE_PRESETS, THEME_PRESETS, useStore, type ThemeKey } from '../store';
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
type SectionKey = 'themes' | 'font' | 'facts' | 'home' | 'colours';

/** A collapsed settings section: only its header shows until it is tapped. */
function Section({
  id,
  title,
  summary,
  open,
  onToggle,
  children,
}: {
  id: SectionKey;
  title: string;
  summary?: React.ReactNode;
  open: boolean;
  onToggle: (id: SectionKey) => void;
  children: React.ReactNode;
}) {
  return (
    <section className={`card section ${open ? 'open' : ''}`}>
      <button className="section-head" onClick={() => onToggle(id)} aria-expanded={open} aria-controls={`sec-${id}`}>
        <span className="section-title">{title}</span>
        {summary && !open && <span className="section-summary">{summary}</span>}
        <span className={`chev ${open ? 'open' : ''}`}>›</span>
      </button>
      {open && <div className="section-body" id={`sec-${id}`}>{children}</div>}
    </section>
  );
}

export default function SettingsScreen() {
  const theme = useStore((s) => s.theme);
  const palette = useStore((s) => s.palette);
  const font = useStore((s) => s.font);
  const designs = useStore((s) => s.designs);
  const stickerCount = useStore((s) => s.stickers.length);
  const funFactsOn = useStore((s) => s.funFactsOn);
  const customFacts = useStore((s) => s.customFacts);
  const factTopics = useStore((s) => s.factTopics);
  const {
    setThemeColor, setPaletteColor, setPalette, setTheme, resetLook, setFont, deleteDesign,
    setFunFactsOn, addCustomFact, deleteCustomFact, toggleFactTopic,
  } = useStore.getState();
  const openPaint = useUi((s) => s.openPaint);
  const painting = useUi((s) => s.paint !== null);
  const arranging = useUi((s) => s.arranging);
  const setArranging = useUi((s) => s.setArranging);

  const [openSection, setOpenSection] = useState<SectionKey | null>(null);
  const [slot, setSlot] = useState<Slot>({ kind: 'theme', key: 'accent' });
  const [factText, setFactText] = useState('');
  const [factEmoji, setFactEmoji] = useState('');

  const toggle = (id: SectionKey) => setOpenSection((o) => (o === id ? null : id));
  const currentFont = fontByKey(font);
  const current = slot.kind === 'theme' ? theme[slot.key] : palette[slot.index];
  const label = slot.kind === 'theme' ? THEME_SLOTS.find((t) => t.key === slot.key)!.label : `Colour ${slot.index + 1}`;
  const change = (hex: string) => (slot.kind === 'theme' ? setThemeColor(slot.key, hex) : setPaletteColor(slot.index, hex));
  const isSel = (s: Slot) =>
    s.kind === slot.kind && (s.kind === 'theme' ? s.key === (slot as typeof s).key : s.index === (slot as typeof s).index);

  // Paint and the home-screen template take over this tab while open.
  if (painting) return <PaintScreen />;
  if (arranging) return <HomeScreen arrange onDoneArranging={() => setArranging(false)} />;

  const themeName = THEME_PRESETS.find((p) => Object.entries(p.theme).every(([k, v]) => theme[k as ThemeKey] === v))?.name ?? 'Custom';

  return (
    <div className="page">
      <header className="page-head">
        <h1>Settings</h1>
        <p className="muted">Tap a section to open it.</p>
      </header>

      <Section id="themes" title="Themes" summary={themeName} open={openSection === 'themes'} onToggle={toggle}>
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
      </Section>

      <Section id="font" title="Font" summary={currentFont.name} open={openSection === 'font'} onToggle={toggle}>
        {[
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
                  onClick={() => setFont(f.key)}
                >
                  <span className="font-sample-head" style={{ fontFamily: `${f.display}, monospace`, fontSize: `${12 * f.displayScale}px` }}>To Goals</span>
                  <span className="font-sample" style={{ fontFamily: `${f.body}, monospace` }}>{f.name} · Read 30 pages</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section id="facts" title="Fun facts" summary={funFactsOn ? 'On' : 'Off'} open={openSection === 'facts'} onToggle={toggle}>
        <div className="row-between">
          <span>Show a fun fact when I finish a task</span>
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
        {funFactsOn && (
          <>
            <p className="font-group">Topics</p>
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
            <p className="font-group">My facts</p>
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
      </Section>

      <Section
        id="home"
        title="Home screen"
        summary={stickerCount ? `${stickerCount} sticker${stickerCount > 1 ? 's' : ''}` : undefined}
        open={openSection === 'home'}
        onToggle={toggle}
      >
        <p className="muted small-gap">Draw designs in Paint, then place them on your home screen.</p>
        <button className="pill-btn arrange-btn" onClick={() => setArranging(true)}>✎ Personalize</button>
        <p className="font-group">My designs</p>
        <div className="design-grid">
          <button className="design-new" onClick={() => openPaint(null)}>✎<small>New</small></button>
          {designs.map((d) => (
            <div key={d.id} className="design-item">
              <button className="design-thumb" onClick={() => openPaint(d.id)} aria-label="Edit design">
                <img src={d.data} alt="" className={d.photo ? 'smooth' : ''} />
              </button>
              <button className="design-del" onClick={() => window.confirm('Delete this design? It is also removed from the home screen.') && deleteDesign(d.id)} aria-label="Delete design">×</button>
            </div>
          ))}
        </div>
      </Section>

      <Section id="colours" title="Colours" open={openSection === 'colours'} onToggle={toggle}>
        <p className="font-group">App colours</p>
        <div className="slots">
          {THEME_SLOTS.map((t) => (
            <button key={t.key} className={`slot ${isSel({ kind: 'theme', key: t.key }) ? 'sel' : ''}`} onClick={() => setSlot({ kind: 'theme', key: t.key })}>
              <i style={{ background: theme[t.key] }} />
              {t.label}
            </button>
          ))}
        </div>

        <p className="font-group">Goal &amp; task colours</p>
        <div className="presets small">
          {PALETTE_PRESETS.map((p) => (
            <button key={p.name} className="preset" onClick={() => setPalette(p.colors)}>
              <span className="preset-dots">{p.colors.slice(0, 5).map((c) => <i key={c} style={{ background: c }} />)}</span>
              {p.name}
            </button>
          ))}
        </div>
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

        <p className="font-group">Editing: {label}</p>
        <ColorWheel value={current} onChange={change} />
        <button className="ghost-btn reset-btn" onClick={resetLook}>Reset to default look</button>
      </Section>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { MONTHS, SYMBOLS, WEEKDAYS, WEEK_ORDER, describePart, useStore, type Goal, type Repeat } from '../store';

export default function YearGoalsScreen() {
  const [year, setYear] = useState<number | null>(null);
  return year === null ? <YearList onOpen={setYear} /> : <YearDetail year={year} onBack={() => setYear(null)} />;
}

function YearList({ onOpen }: { onOpen: (y: number) => void }) {
  const years = useStore((s) => s.years);
  const goals = useStore((s) => s.goals);
  const { addYear, removeYear } = useStore.getState();
  const current = new Date().getFullYear();
  const next = years.length ? Math.max(...years) + 1 : current;
  const [adding, setAdding] = useState(false);
  const [yearText, setYearText] = useState(String(next));
  const [editing, setEditing] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const y = Number(yearText);
    if (!Number.isInteger(y) || y < 1900 || y > 2200) return;
    addYear(y);
    setAdding(false);
  };

  return (
    <div className="page">
      <header className="page-head row">
        <h1>Year goals</h1>
        <button className="link-btn" onClick={() => setEditing((e) => !e)}>{editing ? 'Done' : 'Edit'}</button>
      </header>
      <ul className="year-list">
        {years.map((y) => {
          const n = goals.filter((g) => g.year === y).length;
          return (
            <li key={y} className="year-row">
              <button className={`year-btn ${y === current ? 'current' : ''}`} onClick={() => onOpen(y)}>
                <span className="year-num">{y}</span>
                <span className="muted">{n === 0 ? 'No goals yet' : `${n} goal${n > 1 ? 's' : ''}`}</span>
                <span className="chev">›</span>
              </button>
              {editing && (
                <button
                  className="del year-del"
                  disabled={n > 0}
                  title={n > 0 ? 'Delete its goals first' : `Remove ${y}`}
                  onClick={() => removeYear(y)}
                  aria-label={`Remove ${y}`}
                >
                  ×
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {adding ? (
        <form className="add-row" onSubmit={submit}>
          <input type="number" inputMode="numeric" value={yearText} onChange={(e) => setYearText(e.target.value)} autoFocus aria-label="Year" />
          <button className="add-btn" type="submit" aria-label="Add year">+</button>
        </form>
      ) : (
        <div className="year-add">
          <button className="ghost-btn" onClick={() => addYear(next)}>+ Add {next}</button>
          <button className="ghost-btn" onClick={() => { setYearText(String(next)); setAdding(true); }}>+ Other year…</button>
        </div>
      )}
    </div>
  );
}

function YearDetail({ year, onBack }: { year: number; onBack: () => void }) {
  const goals = useStore((s) => s.goals).filter((g) => g.year === year);
  const addGoal = useStore((s) => s.addGoal);
  const [text, setText] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null); // just added: ask how to break it down

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const id = addGoal(year, text.trim());
    setText('');
    setOpenId(id);
    setFreshId(id);
  };

  return (
    <div className="page">
      <header className="page-head">
        <button className="link-btn back" onClick={onBack}>‹ Years</button>
        <h1>{year}</h1>
        <p className="muted">Break your goals into smaller steps. Repeating steps show up on your To-Day list.</p>
      </header>

      <form className="add-row" onSubmit={submit}>
        <input placeholder="New goal for the year…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="add-btn" type="submit" aria-label="Add goal">+</button>
      </form>

      {goals.length === 0 && <p className="empty">No goals for {year} yet.</p>}

      <ul className="goal-list">
        {goals.map((g) => (
          <GoalCard
            key={g.id}
            goal={g}
            open={openId === g.id}
            fresh={freshId === g.id}
            onToggle={() => { setOpenId(openId === g.id ? null : g.id); setFreshId(null); }}
          />
        ))}
      </ul>
    </div>
  );
}

type RepeatKind = Repeat['kind'];

function GoalCard({ goal, open, fresh, onToggle }: { goal: Goal; open: boolean; fresh: boolean; onToggle: () => void }) {
  const card = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (fresh) card.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [fresh]);
  const { updateGoal, deleteGoal, togglePart, deletePart } = useStore.getState();
  const palette = useStore((s) => s.palette);
  const once = goal.parts.filter((p) => p.repeat.kind === 'once');
  const done = once.filter((p) => p.done).length;
  const repeating = goal.parts.filter((p) => p.repeat.kind !== 'once');

  const byMonth = MONTHS.map((m, i) => ({ m, i, parts: once.filter((p) => p.month === i) })).filter((x) => x.parts.length);

  return (
    <li ref={card} className={`goal-card ${fresh ? 'fresh' : ''}`} style={{ ['--c' as string]: goal.color }}>
      <button className="goal-head" onClick={onToggle} aria-expanded={open}>
        <span className="goal-sym" style={{ color: goal.color }}>{goal.symbol}</span>
        <span className="goal-title">{goal.title}</span>
        <span className="muted">
          {once.length ? `${done}/${once.length}` : ''}
          {repeating.length ? ` ↻${repeating.length}` : ''}
        </span>
        <span className={`chev ${open ? 'open' : ''}`}>›</span>
      </button>
      {once.length > 0 && (
        <div className="progress"><div style={{ width: `${(done / once.length) * 100}%`, background: goal.color }} /></div>
      )}

      {open && (
        <div className="goal-body">
          {fresh && (
            <div className="breakdown-ask">
              <p className="breakdown-q">How can we break down <b>“{goal.title}”</b>?</p>
              <p className="muted">Add the small steps that get you there. Repeating steps show up on your To-Day list.</p>
            </div>
          )}
          {fresh && <StepForm goal={goal} autoFocus />}
          <div className="custom-row">
            <span className="label">Colour</span>
            <div className="swatches">
              {palette.map((c) => (
                <button
                  key={c}
                  className={`swatch ${goal.color === c ? 'sel' : ''}`}
                  style={{ background: c }}
                  onClick={() => updateGoal(goal.id, { color: c })}
                  aria-label={`Colour ${c}`}
                />
              ))}
            </div>
          </div>
          <div className="custom-row">
            <span className="label">Symbol</span>
            <div className="swatches">
              {SYMBOLS.map((sym) => (
                <button
                  key={sym}
                  className={`sym ${goal.symbol === sym ? 'sel' : ''}`}
                  style={{ color: goal.color }}
                  onClick={() => updateGoal(goal.id, { symbol: sym })}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {!fresh && <StepForm goal={goal} />}

          {repeating.length > 0 && (
            <div className="month-group">
              <h3>Repeating</h3>
              <ul>
                {repeating.map((p) => (
                  <li key={p.id}>
                    <span className="repeat-badge">↻</span>
                    <span className="part-title">
                      {p.title}
                      <small className="muted">{describePart(p)}</small>
                    </span>
                    <button className="del" onClick={() => deletePart(goal.id, p.id)} aria-label="Delete step">×</button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {byMonth.map(({ m, i, parts }) => (
            <div key={i} className="month-group">
              <h3>{m}</h3>
              <ul>
                {parts.map((p) => (
                  <li key={p.id} className={p.done ? 'is-done' : ''}>
                    <label>
                      <input type="checkbox" checked={p.done} onChange={() => togglePart(goal.id, p.id)} />
                      <span className="part-title">
                        {p.title}
                        {p.endMonth !== p.month && <small className="muted">{describePart(p)}</small>}
                      </span>
                    </label>
                    <button className="del" onClick={() => deletePart(goal.id, p.id)} aria-label="Delete step">×</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <button className="danger-btn" onClick={() => window.confirm(`Delete "${goal.title}"?`) && deleteGoal(goal.id)}>
            Delete goal
          </button>
        </div>
      )}
    </li>
  );
}

/** Add a step: what, how often (once / every day / chosen weekdays), and for which months. */
function StepForm({ goal, autoFocus }: { goal: Goal; autoFocus?: boolean }) {
  const addPart = useStore((s) => s.addPart);
  const startMonth = goal.year === new Date().getFullYear() ? new Date().getMonth() : 0;
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<RepeatKind>('once');
  const [days, setDays] = useState<number[]>([new Date().getDay()]);
  const [from, setFrom] = useState(startMonth);
  const [to, setTo] = useState(startMonth);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || (kind === 'weekly' && days.length === 0)) return;
    const repeat: Repeat = kind === 'weekly' ? { kind, days } : { kind };
    addPart(goal.id, { title: title.trim(), month: from, endMonth: Math.max(from, to), repeat });
    setTitle('');
  };

  const toggleDay = (d: number) => setDays((ds) => (ds.includes(d) ? ds.filter((x) => x !== d) : [...ds, d]));

  return (
    <form className="step-form" onSubmit={submit}>
      <h3 className="section-title">{autoFocus ? (goal.parts.length ? 'Add another step' : 'First step') : 'Add a step'}</h3>
      <input className="step-title" autoFocus={autoFocus} placeholder="e.g. Go for a run" value={title} onChange={(e) => setTitle(e.target.value)} />

      <div className="segmented small" role="radiogroup" aria-label="How often">
        {(['once', 'daily', 'weekly'] as const).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>
            {k === 'once' ? 'Once' : k === 'daily' ? 'Every day' : 'On days'}
          </button>
        ))}
      </div>

      {kind === 'weekly' && (
        <div className="weekday-row" role="group" aria-label="Which days">
          {WEEK_ORDER.map((d) => (
            <button key={d} type="button" className={`weekday ${days.includes(d) ? 'on' : ''}`} aria-pressed={days.includes(d)} onClick={() => toggleDay(d)}>
              {WEEKDAYS[d].slice(0, 2)}
            </button>
          ))}
        </div>
      )}

      <div className="month-range">
        <label>
          <span className="muted">{kind === 'once' ? 'In' : 'From'}</span>
          <select value={from} onChange={(e) => { const v = Number(e.target.value); setFrom(v); if (to < v) setTo(v); }}>
            {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
        </label>
        <label>
          <span className="muted">{kind === 'once' ? 'until' : 'to'}</span>
          <select value={Math.max(from, to)} onChange={(e) => setTo(Number(e.target.value))}>
            {MONTHS.map((m, i) => <option key={m} value={i} disabled={i < from}>{m}</option>)}
          </select>
        </label>
        <button className="add-btn small" type="submit" aria-label="Add step">+</button>
      </div>
      {kind !== 'once' && <p className="hint muted">Shows up on your To-Day list {kind === 'daily' ? 'every day' : 'on those days'}.</p>}
    </form>
  );
}

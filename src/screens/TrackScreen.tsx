import { useState } from 'react';
import Eyes from '../components/Eyes';
import StickerLayer from '../components/StickerLayer';
import HexBoard from '../components/HexBoard';
import BarChart from '../components/BarChart';
import { shapeStyle } from '../shapes';
import { MONTHS, describePart, isoDate, readableOn, useStore, type Goal } from '../store';

type View = 'goals' | 'diagram';

/** The home screen. With `arrange`, it is shown as an editable template for placing stickers. */
export default function TrackScreen({ arrange = false, onDoneArranging }: { arrange?: boolean; onDoneArranging?: () => void }) {
  const years = useStore((s) => s.years);
  const allGoals = useStore((s) => s.goals);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [view, setView] = useState<View>('goals');
  const [period, setPeriod] = useState<number | 'year'>('year');
  const [openId, setOpenId] = useState<string | null>(null);

  const open = arrange ? undefined : allGoals.find((g) => g.id === openId);
  if (open) return <GoalDetail goal={open} onBack={() => setOpenId(null)} />;

  const goals = allGoals.filter((g) => g.year === year);
  const today = isoDate(new Date());
  const doneToday = goals.filter((g) => g.completions.includes(today)).length;

  const mood =
    goals.length === 0
      ? 'Add a goal in Goals and I\u2019ll keep an eye on it.'
      : year !== new Date().getFullYear()
        ? `${goals.length} goal${goals.length > 1 ? 's' : ''} planned for ${year}.`
        : doneToday === goals.length
          ? 'Everything done today. Nice!'
          : `${doneToday} of ${goals.length} goals done today.`;

  return (
    <div className={`page home ${arrange ? 'decorating' : ''}`}>
      <StickerLayer editing={arrange} onDone={() => onDoneArranging?.()} />
      <header className="track-hero">
        <p className="wordmark">TO GOALS</p>
        <Eyes size={110} />
        <p className="mood">{mood}</p>
      </header>

      <div className="toolbar">
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Year">
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <div className="segmented" role="tablist">
          <button role="tab" aria-selected={view === 'goals'} className={view === 'goals' ? 'on' : ''} onClick={() => setView('goals')}>
            My goals
          </button>
          <button role="tab" aria-selected={view === 'diagram'} className={view === 'diagram' ? 'on' : ''} onClick={() => setView('diagram')}>
            Diagram
          </button>
        </div>
      </div>

      {goals.length === 0 && <p className="empty">No goals for {year}. Add some in the Goals tab.</p>}

      {view === 'goals' && (
        <ul className="track-list">
          {goals.map((g) => <TrackCard key={g.id} goal={g} onOpen={() => setOpenId(g.id)} />)}
        </ul>
      )}

      {view === 'diagram' && goals.length > 0 && (
        <section className="card">
          <div className="chart-head">
            <h2>Days completed</h2>
            <label className="choose-time">
              <span className="muted">Choose the time</span>
              <select value={period} onChange={(e) => setPeriod(e.target.value === 'year' ? 'year' : Number(e.target.value))}>
                <option value="year">Whole {year}</option>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </label>
          </div>
          <BarChart goals={goals} year={year} period={period} />
        </section>
      )}
    </div>
  );
}

/** Last 7 days ending today, oldest first. */
const lastWeek = () =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d;
  });

function streak(goal: Goal) {
  const done = new Set(goal.completions);
  const d = new Date();
  if (!done.has(isoDate(d))) d.setDate(d.getDate() - 1); // today not done yet doesn't break it
  let n = 0;
  while (done.has(isoDate(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

function TrackCard({ goal, onOpen }: { goal: Goal; onOpen: () => void }) {
  const done = new Set(goal.completions);
  const total = goal.completions.filter((d) => d.startsWith(String(goal.year))).length;
  const s = streak(goal);
  return (
    <li>
      <button className="track-card" onClick={onOpen} style={{ ['--c' as string]: goal.color }}>
        <span className="track-card-top">
          <span className="goal-sym" style={{ color: goal.color }}>{goal.symbol}</span>
          <span className="goal-title">{goal.title}</span>
          <span className="chev">›</span>
        </span>
        <span className="track-card-bottom">
          <span className="mini-week" aria-label="Last 7 days">
            {lastWeek().map((d) => (
              <span key={d.toISOString()} className={`mini-hex ${done.has(isoDate(d)) ? 'on' : ''}`} style={shapeStyle(goal.symbol, false)}>
                <small>{'SMTWTFS'[d.getDay()]}</small>
              </span>
            ))}
          </span>
          <span className="track-stats">
            <b>{total}</b> days{s > 1 && <> · <b>{s}</b> streak</>}
          </span>
        </span>
      </button>
    </li>
  );
}

function GoalDetail({ goal, onBack }: { goal: Goal; onBack: () => void }) {
  const toggleCompletion = useStore((s) => s.toggleCompletion);
  const today = isoDate(new Date());
  const isThisYear = goal.year === new Date().getFullYear();
  // Open on the current month, with last month just before it; other years open on January.
  const focusMonth = isThisYear ? Math.max(0, new Date().getMonth() - 1) : 0;
  const [pickOpen, setPickOpen] = useState(false);
  const [pickDate, setPickDate] = useState(isThisYear ? today : `${goal.year}-01-01`);
  const total = goal.completions.filter((d) => d.startsWith(String(goal.year))).length;
  const repeating = goal.parts.filter((p) => p.repeat.kind !== 'once');

  const markPicked = () => {
    if (!goal.completions.includes(pickDate)) toggleCompletion(goal.id, pickDate);
    setPickOpen(false);
  };

  return (
    <div className="page" style={{ ['--c' as string]: goal.color, ['--on-c' as string]: readableOn(goal.color) }}>
      <header className="page-head">
        <button className="link-btn back" onClick={onBack}>‹ All goals</button>
        <div className="detail-title">
          <span className="goal-sym big" style={{ color: goal.color }}>{goal.symbol}</span>
          <h1>{goal.title}</h1>
        </div>
        <p className="muted">{total} days in {goal.year} · {streak(goal)} day streak</p>
      </header>

      <div className="detail-actions">
        <span className="muted">Tap a day to mark it done.</span>
        <button className="pill-btn" onClick={() => setPickOpen((o) => !o)} aria-expanded={pickOpen}>✓ Done…</button>
      </div>

      {pickOpen && (
        <div className="date-drop">
          <span>When was it completed?</span>
          <input
            type="date"
            value={pickDate}
            min={`${goal.year}-01-01`}
            max={`${goal.year}-12-31` < today ? `${goal.year}-12-31` : today}
            onChange={(e) => setPickDate(e.target.value)}
          />
          <button className="pill-btn" onClick={markPicked}>Mark</button>
        </div>
      )}

      <p className="swipe-hint muted">◀ swipe for other months ▶</p>
      <HexBoard goal={goal} focusMonth={focusMonth} />

      {repeating.length > 0 && (
        <section className="detail-steps">
          <h2 className="section-title">Repeating steps</h2>
          <ul>
            {repeating.map((p) => (
              <li key={p.id}>
                <span className="repeat-badge">↻</span>
                <span className="part-title">{p.title}<small className="muted">{describePart(p)}</small></span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

import { useLayoutEffect, useRef } from 'react';
import { MONTHS, daysInMonth, isoDate, useStore, type Goal } from '../store';
import { shapeStyle } from '../shapes';

export const dayIso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/**
 * A goal's year as a framed, sideways-scrolling strip of months; each month is a honeycomb
 * of pixel hexagons, one per day, tapped to mark the day done. Opens on `focusMonth`.
 * The full-screen version has 3 hexagons per row (so months run tall) with day numbers.
 */
export default function HexBoard({ goal, focusMonth }: { goal: Goal; focusMonth: number }) {
  const toggleCompletion = useStore((s) => s.toggleCompletion);
  const today = isoDate(new Date());
  const strip = useRef<HTMLDivElement>(null);
  const done = new Set(goal.completions);
  const cellShape = shapeStyle(goal.symbol);
  const thisMonth = goal.year === new Date().getFullYear() ? new Date().getMonth() : -1;

  useLayoutEffect(() => {
    const el = strip.current;
    const col = el?.children[focusMonth] as HTMLElement | undefined;
    if (el && col) el.scrollLeft = col.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft);
  }, [focusMonth]);

  const page = (dir: number) => {
    const el = strip.current;
    const col = el?.children[0] as HTMLElement | undefined;
    if (el && col) el.scrollBy({ left: dir * (col.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0)), behavior: 'smooth' });
  };

  return (
    <div className="board-frame big">
      <button className="strip-arrow left" onClick={() => page(-1)} aria-label="Earlier months">◀</button>
      <div className="month-strip" ref={strip}>
        {MONTHS.map((m, mi) => {
          const n = daysInMonth(goal.year, mi);
          let count = 0;
          for (let d = 1; d <= n; d++) if (done.has(dayIso(goal.year, mi, d))) count++;
          return (
            <div key={m} className={`month-block ${mi === thisMonth ? 'now' : ''}`}>
              <div className="month-label">
                <span>{m.toUpperCase()}</span>
                <span className="month-count">{count}/{n}</span>
              </div>
              <div className="honeycomb">
                {Array.from({ length: n }, (_, di) => {
                  const day = di + 1;
                  const date = dayIso(goal.year, mi, day);
                  const on = done.has(date);
                  return (
                    <button
                      key={day}
                      className={`hex ${on ? 'on' : ''} ${date === today ? 'today' : ''}`}
                      disabled={date > today}
                      onClick={() => toggleCompletion(goal.id, date)}
                      title={`${m} ${day}`}
                      aria-label={`${m} ${day}${on ? ', completed' : ''}`}
                      aria-pressed={on}
                      style={cellShape}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <button className="strip-arrow right" onClick={() => page(1)} aria-label="Later months">▶</button>
    </div>
  );
}

import { useEffect } from 'react';
import Eyes from '../components/Eyes';
import Celebration from '../components/Celebration';
import StickerLayer from '../components/StickerLayer';
import { ChartIcon, GearIcon, GoalIcon, TodayIcon } from '../components/Icons';
import { isoDate, tasksForDay, useStore } from '../store';

export type Destination = 'track' | 'goals' | 'today' | 'settings';

const MENU: { key: Destination; label: string; icon: React.ReactNode }[] = [
  { key: 'goals', label: 'Set goals', icon: <GoalIcon /> },
  { key: 'today', label: 'To-Day', icon: <TodayIcon /> },
  { key: 'track', label: 'Track', icon: <ChartIcon /> },
  { key: 'settings', label: 'Settings', icon: <GearIcon /> },
];

/**
 * The start screen: just the eyes and where to go next. It is also the "home screen"
 * that the user personalizes with stickers (`arrange` mode, opened from Settings).
 */
export default function HomeScreen({
  onGo,
  arrange = false,
  onDoneArranging,
}: {
  onGo?: (d: Destination) => void;
  arrange?: boolean;
  onDoneArranging?: () => void;
}) {
  const today = isoDate(new Date());
  const goals = useStore((s) => s.goals);
  const todays = tasksForDay(useStore((s) => s.tasks), today);
  const syncDay = useStore((s) => s.syncDay);
  // Make sure today's repeating goal steps are counted.
  useEffect(() => syncDay(today), [today, goals, syncDay]);

  const done = todays.filter((t) => t.done).length;
  const allDone = todays.length > 0 && done === todays.length;
  const mood = todays.length === 0 ? 'Hi! Where shall we go?' : `${done} of ${todays.length} tasks done today.`;

  return (
    <div className={`page home start ${arrange ? 'decorating' : ''}`}>
      <StickerLayer editing={arrange} onDone={() => onDoneArranging?.()} />
      <div className="start-center">
        <p className="wordmark">TO GOALS</p>
        {allDone ? (
          <Celebration size={200} />
        ) : (
          <>
            <Eyes size={200} />
            <p className="mood">{mood}</p>
          </>
        )}
      </div>
      <nav className="start-menu" aria-label="Go to">
        {MENU.map((m) => (
          <button key={m.key} className="start-btn" onClick={() => onGo?.(m.key)} tabIndex={arrange ? -1 : 0}>
            {m.icon}
            <span>{m.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

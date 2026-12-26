import Eyes from '../components/Eyes';
import StickerLayer from '../components/StickerLayer';
import { ChartIcon, GearIcon, GoalIcon, TodayIcon } from '../components/Icons';
import { isoDate, useStore } from '../store';

export type Destination = 'track' | 'goals' | 'today' | 'settings';

const MENU: { key: Destination; label: string; icon: React.ReactNode }[] = [
  { key: 'track', label: 'Track', icon: <ChartIcon /> },
  { key: 'goals', label: 'Goals', icon: <GoalIcon /> },
  { key: 'today', label: 'To-Day', icon: <TodayIcon /> },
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
  const goals = useStore((s) => s.goals);
  const year = new Date().getFullYear();
  const today = isoDate(new Date());
  const mine = goals.filter((g) => g.year === year);
  const doneToday = mine.filter((g) => g.completions.includes(today)).length;
  const mood =
    mine.length === 0
      ? 'Hi! Where shall we go?'
      : doneToday === mine.length
        ? 'Everything done today. Nice!'
        : `${doneToday} of ${mine.length} goals done today.`;

  return (
    <div className={`page home start ${arrange ? 'decorating' : ''}`}>
      <StickerLayer editing={arrange} onDone={() => onDoneArranging?.()} />
      <div className="start-center">
        <p className="wordmark">TO GOALS</p>
        <Eyes size={200} />
        <p className="mood">{mood}</p>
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

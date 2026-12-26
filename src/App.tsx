import { useEffect, useState } from 'react';
import TrackScreen from './screens/TrackScreen';
import YearGoalsScreen from './screens/YearGoalsScreen';
import TodayScreen from './screens/TodayScreen';
import SettingsScreen from './screens/SettingsScreen';

import { EyesIcon, ChartIcon, GoalIcon, TodayIcon, GearIcon } from './components/Icons';
import HomeScreen from './screens/HomeScreen';
import { readableOn, useStore } from './store';
import FunFactPopup from './components/FunFactPopup';
import { fontByKey } from './fonts';

type Tab = 'home' | 'track' | 'goals' | 'today' | 'settings';

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const theme = useStore((s) => s.theme);
  const fontKey = useStore((s) => s.font);

  // Push the user's theme into CSS variables.
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--bg', theme.bg);
    root.setProperty('--card', theme.card);
    root.setProperty('--ink', theme.ink);
    root.setProperty('--accent', theme.accent);
    root.setProperty('--board', theme.board);
    root.setProperty('--on-accent', readableOn(theme.accent));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg);
  }, [theme]);

  useEffect(() => {
    const f = fontByKey(fontKey);
    document.documentElement.style.setProperty('--font', `${f.body}, ui-monospace, monospace`);
    document.documentElement.style.setProperty('--font-display', `${f.display}, ${f.body}, monospace`);
    document.documentElement.style.setProperty('--ds', String(f.displayScale));
    document.documentElement.dataset.fontKind = f.pixel ? 'pixel' : 'smooth';
  }, [fontKey]);

  return (
    <div className="app">
      <main className="screen" key={tab}>
        {tab === 'home' && <HomeScreen onGo={setTab} />}
        {tab === 'track' && <TrackScreen />}
        {tab === 'goals' && <YearGoalsScreen />}
        {tab === 'today' && <TodayScreen />}
        {tab === 'settings' && <SettingsScreen />}
      </main>
      <FunFactPopup />
      <nav className="tabbar" hidden={tab === 'home'}>
        <TabButton active={false} onClick={() => setTab('home')} label="Home" icon={<EyesIcon />} />
        <TabButton active={tab === 'track'} onClick={() => setTab('track')} label="Track" icon={<ChartIcon />} />
        <TabButton active={tab === 'goals'} onClick={() => setTab('goals')} label="Goals" icon={<GoalIcon />} />
        <TabButton active={tab === 'today'} onClick={() => setTab('today')} label="To-Day" icon={<TodayIcon />} />
        <TabButton active={tab === 'settings'} onClick={() => setTab('settings')} label="Settings" icon={<GearIcon />} />
      </nav>
    </div>
  );
}

function TabButton(props: { active: boolean; onClick: () => void; label: string; icon: React.ReactNode }) {
  return (
    <button className={`tab ${props.active ? 'active' : ''}`} onClick={props.onClick} aria-current={props.active}>
      {props.icon}
      <span>{props.label}</span>
    </button>
  );
}

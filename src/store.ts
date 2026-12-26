import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Goal & task colour sets. Black & white is the default. */
export const PALETTE_PRESETS: { name: string; colors: string[] }[] = [
  { name: 'Black & white', colors: ['#000000', '#2b2b2b', '#4d4d4d', '#6e6e6e', '#8f8f8f', '#adadad', '#c9c9c9', '#e0e0e0'] },
  { name: 'Pastel', colors: ['#ffb5c2', '#ffd59e', '#fff09e', '#b5ead7', '#a8d8ff', '#c7b8ff', '#ffc6a8', '#d4f0a0'] },
];
export const DEFAULT_PALETTE = PALETTE_PRESETS[0].colors;

export type Theme = { bg: string; card: string; ink: string; accent: string; board: string };
export type ThemeKey = keyof Theme;

/** Themes set the app colours and the goal & task colours together. */
const BW = PALETTE_PRESETS[0].colors, PASTEL = PALETTE_PRESETS[1].colors;
export const THEME_PRESETS: { name: string; theme: Theme; palette: string[] }[] = [
  { name: 'Black & white', theme: { bg: '#ffffff', card: '#ffffff', ink: '#000000', accent: '#000000', board: '#f2f2f2' }, palette: BW },
  { name: 'Lavender', theme: { bg: '#f4eeff', card: '#fffdf8', ink: '#3d3553', accent: '#c7b8ff', board: '#fff1d6' }, palette: PASTEL },
  { name: 'Peach', theme: { bg: '#fff1e8', card: '#fffaf6', ink: '#4a3a35', accent: '#ffb59a', board: '#fde3d3' }, palette: PASTEL },
  { name: 'Mint', theme: { bg: '#e9f8f0', card: '#fbfffd', ink: '#2f4a40', accent: '#9adcc0', board: '#dff3ea' }, palette: PASTEL },
  { name: 'Night', theme: { bg: '#25213a', card: '#312b4a', ink: '#f3efff', accent: '#c7b8ff', board: '#1b182b' }, palette: PASTEL },
];
export const DEFAULT_THEME = THEME_PRESETS[0].theme;
export const SYMBOLS = ['⬢', '●', '★', '♥', '◆', '✚', '▲', '✿'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** Display order: Monday first. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export type Repeat = { kind: 'once' } | { kind: 'daily' } | { kind: 'weekly'; days: number[] };

export type GoalPart = {
  id: string;
  title: string;
  /** First month (0–11) the step runs in */
  month: number;
  /** Last month (0–11), inclusive */
  endMonth: number;
  repeat: Repeat;
  /** Only used by one-off steps; repeating steps are ticked off in the To-Day list. */
  done: boolean;
};

export type Goal = {
  id: string;
  year: number;
  title: string;
  color: string;
  symbol: string;
  parts: GoalPart[];
  /** ISO dates (YYYY-MM-DD) on which the goal was marked completed */
  completions: string[];
};

export type Task = {
  id: string;
  date: string;
  title: string;
  color: string;
  done: boolean;
  /** Set when the task was put on the day by a repeating goal step. */
  goalId?: string;
  partId?: string;
  /** A step task the user removed from this day (kept so it is not re-added). */
  skipped?: boolean;
};

/** A picture drawn in Paint: a small pixel image stored as a PNG data URL. */
/**
 * A design from Paint. `data` is the finished image used for stickers and thumbnails.
 * Designs with a photo also keep their layers for re-editing: `photo` (smooth, full detail)
 * and `pixels` (the pixel drawing on top).
 */
export type Design = { id: string; data: string; updatedAt: number; photo?: string; pixels?: string };
export type DesignLayers = Pick<Design, 'data' | 'photo' | 'pixels'>;

/** A design placed on the home screen. x is a fraction of the page width, y is px from the top. */
export type Sticker = { id: string; designId: string; x: number; y: number; size: number; rot: number };

export type CustomFact = { id: string; emoji: string; text: string };

type State = {
  funFactsOn: boolean;
  customFacts: CustomFact[];
  /** Fun fact topics the user wants (keys from FACT_TOPICS, plus 'mine' for their own). */
  factTopics: string[];
  toggleFactTopic: (key: string) => void;
  setFunFactsOn: (on: boolean) => void;
  addCustomFact: (text: string, emoji: string) => void;
  deleteCustomFact: (id: string) => void;
  theme: Theme;
  font: string;
  setFont: (key: string) => void;
  designs: Design[];
  saveDesign: (id: string | null, layers: DesignLayers) => string;
  setPalette: (colors: string[]) => void;
  deleteDesign: (id: string) => void;
  stickers: Sticker[];
  addSticker: (designId: string) => void;
  updateSticker: (id: string, patch: Partial<Omit<Sticker, 'id' | 'designId'>>) => void;
  removeSticker: (id: string) => void;
  bringToFront: (id: string) => void;
  palette: string[];
  setThemeColor: (key: ThemeKey, color: string) => void;
  setTheme: (theme: Theme) => void;
  setPaletteColor: (index: number, color: string) => void;
  resetLook: () => void;
  years: number[];
  goals: Goal[];
  tasks: Task[];
  addYear: (year: number) => void;
  removeYear: (year: number) => void;
  addGoal: (year: number, title: string) => string;
  updateGoal: (id: string, patch: Partial<Pick<Goal, 'title' | 'color' | 'symbol'>>) => void;
  deleteGoal: (id: string) => void;
  addPart: (goalId: string, part: Omit<GoalPart, 'id' | 'done'>) => void;
  togglePart: (goalId: string, partId: string) => void;
  deletePart: (goalId: string, partId: string) => void;
  toggleCompletion: (goalId: string, date: string) => void;
  addTask: (date: string, title: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  /** Reorder the open (unchecked) tasks of one day. */
  reorderTasks: (date: string, orderedIds: string[]) => void;
  /** Put the repeating goal steps due on this day into its task list. */
  syncDay: (date: string) => void;
};

export const uid = () => Math.random().toString(36).slice(2, 10);

export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

const thisYear = new Date().getFullYear();

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      funFactsOn: true,
      customFacts: [],
      factTopics: ['animals', 'mine'],
      toggleFactTopic: (key) =>
        set((s) => ({ factTopics: s.factTopics.includes(key) ? s.factTopics.filter((k) => k !== key) : [...s.factTopics, key] })),
      setFunFactsOn: (funFactsOn) => set({ funFactsOn }),
      addCustomFact: (text, emoji) => set((s) => ({ customFacts: [...s.customFacts, { id: uid(), text, emoji: emoji || '🐾' }] })),
      deleteCustomFact: (id) => set((s) => ({ customFacts: s.customFacts.filter((f) => f.id !== id) })),
      theme: DEFAULT_THEME,
      font: 'arcade-jersey',
      setFont: (font) => set({ font }),

      designs: [],
      saveDesign: (id, layers) => {
        const now = Date.now();
        const clean = { data: layers.data, photo: layers.photo, pixels: layers.photo ? layers.pixels : undefined };
        if (id && get().designs.some((d) => d.id === id)) {
          set((s) => ({ designs: s.designs.map((d) => (d.id === id ? { ...d, ...clean, updatedAt: now } : d)) }));
          return id;
        }
        const nid = uid();
        set((s) => ({ designs: [...s.designs, { id: nid, ...clean, updatedAt: now }] }));
        return nid;
      },
      deleteDesign: (id) =>
        set((s) => ({ designs: s.designs.filter((d) => d.id !== id), stickers: s.stickers.filter((k) => k.designId !== id) })),

      stickers: [],
      addSticker: (designId) =>
        set((s) => ({
          stickers: [
            ...s.stickers,
            { id: uid(), designId, x: 0.35 + Math.random() * 0.3, y: 60 + Math.random() * 120, size: 72, rot: 0 },
          ],
        })),
      updateSticker: (id, patch) => set((s) => ({ stickers: s.stickers.map((k) => (k.id === id ? { ...k, ...patch } : k)) })),
      removeSticker: (id) => set((s) => ({ stickers: s.stickers.filter((k) => k.id !== id) })),
      bringToFront: (id) =>
        set((s) => {
          const k = s.stickers.find((x) => x.id === id);
          return k ? { stickers: [...s.stickers.filter((x) => x.id !== id), k] } : s;
        }),

      palette: DEFAULT_PALETTE,
      setPalette: (colors) =>
        set((s) => {
          // Goals and tasks move to the colour in the same position of the new set.
          const map = new Map(s.palette.map((c, i) => [c, colors[i % colors.length]]));
          return {
            palette: colors,
            goals: s.goals.map((g) => ({ ...g, color: map.get(g.color) ?? g.color })),
            tasks: s.tasks.map((t) => ({ ...t, color: map.get(t.color) ?? t.color })),
          };
        }),
      setThemeColor: (key, color) => set((s) => ({ theme: { ...s.theme, [key]: color } })),
      setTheme: (theme) => set({ theme }),
      setPaletteColor: (index, color) =>
        set((s) => {
          const old = s.palette[index];
          const palette = s.palette.map((c, i) => (i === index ? color : c));
          // Items still using the old swatch follow the change.
          const goals = s.goals.map((g) => (g.color === old ? { ...g, color } : g));
          const tasks = s.tasks.map((t) => (t.color === old ? { ...t, color } : t));
          return { palette, goals, tasks };
        }),
      resetLook: () => {
        get().setPalette(DEFAULT_PALETTE);
        set({ theme: DEFAULT_THEME, font: 'arcade-jersey' });
      },
      years: [thisYear, thisYear + 1, thisYear + 2],
      goals: [],
      tasks: [],

      addYear: (year) => set((s) => (s.years.includes(year) ? s : { years: [...s.years, year].sort((a, b) => a - b) })),
      removeYear: (year) =>
        set((s) => (s.goals.some((g) => g.year === year) ? s : { years: s.years.filter((y) => y !== year) })),

      addGoal: (year, title) => {
        const id = uid();
        set((s) => {
          const used = s.goals.filter((g) => g.year === year).length;
          const goal: Goal = {
            id,
            year,
            title,
            color: s.palette[used % s.palette.length],
            symbol: SYMBOLS[0],
            parts: [],
            completions: [],
          };
          return { goals: [...s.goals, goal] };
        });
        return id;
      },

      updateGoal: (id, patch) => set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),

      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      addPart: (goalId, part) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === goalId ? { ...g, parts: [...g.parts, { ...part, id: uid(), done: false }] } : g)),
        })),

      togglePart: (goalId, partId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId ? { ...g, parts: g.parts.map((p) => (p.id === partId ? { ...p, done: !p.done } : p)) } : g
          ),
        })),

      deletePart: (goalId, partId) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === goalId ? { ...g, parts: g.parts.filter((p) => p.id !== partId) } : g)),
          // Drop its not-yet-done tasks; done ones stay as history.
          tasks: s.tasks.filter((t) => t.partId !== partId || t.done),
        })),

      toggleCompletion: (goalId, date) =>
        set((s) => ({
          goals: s.goals.map((g) => {
            if (g.id !== goalId) return g;
            const has = g.completions.includes(date);
            return { ...g, completions: has ? g.completions.filter((d) => d !== date) : [...g.completions, date] };
          }),
        })),

      addTask: (date, title) =>
        set((s) => {
          const sameDay = s.tasks.filter((t) => t.date === date).length;
          const task: Task = { id: uid(), date, title, color: s.palette[sameDay % s.palette.length], done: false };
          // New tasks go to the end of the open tasks (before checked ones; order is applied in the view).
          return { tasks: [...s.tasks, task] };
        }),

      toggleTask: (id) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === id);
          if (!task) return s;
          const rest = s.tasks.filter((t) => t.id !== id);
          // Move the toggled task to the end of the array so a newly checked task
          // lands at the bottom of the checked group, and a reopened one at the bottom of the open group.
          const tasks = [...rest, { ...task, done: !task.done }];
          if (!task.goalId) return { tasks };
          // A goal counts as done for the day once all of that day's steps for it are ticked.
          const steps = tasks.filter((t) => t.goalId === task.goalId && t.date === task.date && !t.skipped);
          const allDone = steps.every((t) => t.done);
          const goals = s.goals.map((g) => {
            if (g.id !== task.goalId) return g;
            const others = g.completions.filter((d) => d !== task.date);
            return { ...g, completions: allDone ? [...others, task.date] : others };
          });
          return { tasks, goals };
        }),

      deleteTask: (id) =>
        set((s) => ({
          tasks: s.tasks.flatMap((t) => (t.id !== id ? [t] : t.partId ? [{ ...t, skipped: true }] : [])),
        })),

      reorderTasks: (date, orderedIds) => {
        const tasks = get().tasks;
        const byId = new Map(tasks.map((t) => [t.id, t]));
        const reordered = orderedIds.map((id) => byId.get(id)!).filter(Boolean);
        const others = tasks.filter((t) => !(t.date === date && orderedIds.includes(t.id)));
        set({ tasks: [...reordered, ...others] });
      },

      syncDay: (date) =>
        set((s) => {
          const due = s.goals.flatMap((g) => g.parts.filter((p) => isDue(g, p, date)).map((p) => ({ g, p })));
          let tasks = s.tasks;
          let changed = false;
          // Remove open step tasks that are no longer due (step edited or deleted).
          const dueIds = new Set(due.map((d) => d.p.id));
          const kept = tasks.filter((t) => !(t.date === date && t.partId && !t.done && !dueIds.has(t.partId)));
          if (kept.length !== tasks.length) { tasks = kept; changed = true; }
          for (const { g, p } of due) {
            const existing = tasks.find((t) => t.date === date && t.partId === p.id);
            if (existing) {
              if (existing.title !== p.title || existing.color !== g.color) {
                tasks = tasks.map((t) => (t === existing ? { ...t, title: p.title, color: g.color } : t));
                changed = true;
              }
              continue;
            }
            tasks = [...tasks, { id: uid(), date, title: p.title, color: g.color, done: false, goalId: g.id, partId: p.id }];
            changed = true;
          }
          return changed ? { tasks } : s;
        }),
    }),
    {
      name: 'habit-tracker-v1',
      version: 3,
      migrate: (persisted, version) => {
        const st = persisted as { goals?: Goal[]; tasks?: Task[]; theme?: Theme; palette?: string[]; font?: string };
        if (version < 1 && st.goals) {
          st.goals = st.goals.map((g) => ({
            ...g,
            parts: g.parts.map((p) => ({ ...p, endMonth: p.endMonth ?? p.month, repeat: p.repeat ?? { kind: 'once' } })),
          }));
        }
        if (version < 2) {
          // Black & white became the default look: move saved data over to it,
          // mapping each goal/task colour to the swatch in the same position.
          const old = st.palette ?? [];
          const map = new Map(old.map((c, i) => [c, DEFAULT_PALETTE[i % DEFAULT_PALETTE.length]]));
          st.theme = DEFAULT_THEME;
          st.palette = DEFAULT_PALETTE;
          st.goals = st.goals?.map((g) => ({ ...g, color: map.get(g.color) ?? DEFAULT_PALETTE[0] }));
          st.tasks = st.tasks?.map((t) => ({ ...t, color: map.get(t.color) ?? DEFAULT_PALETTE[0] }));
        }
        if (version < 3 && (!st.font || st.font === 'pixelify')) st.font = 'arcade-jersey'; // new default font
        return st as State;
      },
    }
  )
);

/** Is a repeating step due on this date? (One-off steps never go on the day list.) */
export const isDue = (g: Goal, p: GoalPart, date: string) => {
  if (p.repeat.kind === 'once') return false;
  const d = new Date(date + 'T00:00');
  if (d.getFullYear() !== g.year || d.getMonth() < p.month || d.getMonth() > p.endMonth) return false;
  return p.repeat.kind === 'daily' || p.repeat.days.includes(d.getDay());
};

/** Short human description of when a step happens, e.g. "Every Wed · Mar–Jun". */
export const describePart = (p: GoalPart) => {
  const span = p.endMonth === p.month ? MONTHS[p.month] : `${MONTHS[p.month]}–${MONTHS[p.endMonth]}`;
  if (p.repeat.kind === 'once') return `Once · ${span}`;
  if (p.repeat.kind === 'daily') return `Every day · ${span}`;
  const days = WEEK_ORDER.filter((d) => (p.repeat as { days: number[] }).days.includes(d));
  const label = days.length === 5 && !days.includes(0) && !days.includes(6) ? 'Weekdays' : days.map((d) => WEEKDAYS[d]).join(', ');
  return `Every ${label} · ${span}`;
};

/** Tasks for a day: open ones first (in stored order), then checked ones. */
export const tasksForDay = (tasks: Task[], date: string) => {
  const day = tasks.filter((t) => t.date === date && !t.skipped);
  return [...day.filter((t) => !t.done), ...day.filter((t) => t.done)];
};

/** Dark or light text, whichever reads better on the given background colour. */
export const readableOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.35 ? '#000000' : '#ffffff';
};

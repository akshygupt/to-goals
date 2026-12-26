import { create } from 'zustand';
import { useStore } from './store';
import { FACT_TOPICS, MY_FACTS_KEY, type FunFact } from './funFacts';

/** Screen-level UI state that is not saved: which design (if any) is open in Paint. */
type Ui = {
  paint: { designId: string | null } | null;
  openPaint: (designId: string | null) => void;
  closePaint: () => void;
  /** Arranging stickers on the home-screen template (opened from Settings). */
  arranging: boolean;
  setArranging: (on: boolean) => void;
  /** The fun fact currently celebrating a finished task (null when hidden). */
  fact: (FunFact & { key: number }) | null;
  celebrate: () => void;
  dismissFact: () => void;
};

let lastFact = '';

export const useUi = create<Ui>()((set) => ({
  paint: null,
  openPaint: (designId) => set({ paint: { designId } }),
  closePaint: () => set({ paint: null }),
  arranging: false,
  setArranging: (arranging) => set({ arranging }),
  fact: null,
  celebrate: () => {
    const { funFactsOn, customFacts, factTopics } = useStore.getState();
    if (!funFactsOn) return;
    const pool: FunFact[] = [
      ...FACT_TOPICS.filter((t) => factTopics.includes(t.key)).flatMap((t) => t.facts.map((f) => ({ ...f, topic: t.label }))),
      ...(factTopics.includes(MY_FACTS_KEY) ? customFacts.map((f) => ({ ...f, topic: 'My facts' })) : []),
    ];
    if (pool.length === 0) return;
    const choices = pool.length > 1 ? pool.filter((f) => f.text !== lastFact) : pool;
    const pick = choices[Math.floor(Math.random() * choices.length)];
    lastFact = pick.text;
    set({ fact: { ...pick, key: Date.now() } });
  },
  dismissFact: () => set({ fact: null }),
}));

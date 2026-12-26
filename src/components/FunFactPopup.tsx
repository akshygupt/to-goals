import { useEffect } from 'react';
import { useStore } from '../store';
import { useUi } from '../ui';

const SHOW_MS = 6000;
const CONFETTI = 18;

/** Brief celebration after a task is ticked: pixel confetti and an animal fun fact. */
export default function FunFactPopup() {
  const fact = useUi((s) => s.fact);
  const dismiss = useUi((s) => s.dismissFact);
  const palette = useStore((s) => s.palette);

  useEffect(() => {
    if (!fact) return;
    const t = setTimeout(dismiss, SHOW_MS);
    return () => clearTimeout(t);
  }, [fact, dismiss]);

  if (!fact) return null;

  return (
    <div className="funfact" key={fact.key} role="status" aria-live="polite" onClick={dismiss}>
      <div className="confetti" aria-hidden>
        {Array.from({ length: CONFETTI }, (_, i) => {
          const angle = (i / CONFETTI) * Math.PI * 2 + Math.random() * 0.4;
          const dist = 70 + Math.random() * 70;
          return (
            <i
              key={i}
              style={{
                background: palette[i % palette.length],
                ['--dx' as string]: `${Math.cos(angle) * dist}px`,
                ['--dy' as string]: `${Math.sin(angle) * dist - 40}px`,
                animationDelay: `${Math.random() * 80}ms`,
              }}
            />
          );
        })}
      </div>
      <div className="funfact-card">
        <span className="funfact-animal" aria-hidden>{fact.emoji}</span>
        <div>
          <p className="funfact-title">Nice! Fun fact{fact.topic ? ` · ${fact.topic}` : ''}</p>
          <p className="funfact-text">{fact.text}</p>
        </div>
        <span className="funfact-timer" style={{ animationDuration: `${SHOW_MS}ms` }} aria-hidden />
      </div>
    </div>
  );
}

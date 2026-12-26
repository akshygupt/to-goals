import { useState } from 'react';
import Eyes, { type EyeMood } from './Eyes';
import Smile from './Smile';
import { PlantScene, RainbowScene, StarsScene } from './Scenes';

/** What can happen when every task of the day is done: the face does a move, or a little scene plays. */
const MOVES: ({ key: string; text: string } & ({ eyes: EyeMood } | { scene: 'rainbow' | 'stars' | 'plant' }))[] = [
  { key: 'smile', eyes: 'happy', text: 'All done today!' },
  { key: 'dance', eyes: 'happy', text: 'Happy dance!' },
  { key: 'jump', eyes: 'happy', text: 'Woo-hoo!' },
  { key: 'closed', eyes: 'closed', text: 'Ahh… all done.' },
  { key: 'wink', eyes: 'wink', text: 'Nice work ;)' },
  { key: 'rainbow', scene: 'rainbow', text: 'What a day!' },
  { key: 'stars', scene: 'stars', text: 'You’re a star!' },
  { key: 'plant', scene: 'plant', text: 'Look how you’ve grown!' },
];

const pick = (not?: number) => {
  let i = Math.floor(Math.random() * MOVES.length);
  if (i === not) i = (i + 1) % MOVES.length;
  return i;
};

/**
 * The start screen when the day's tasks are all done: a random face move (smile, dance,
 * jump, closed eyes, wink) or scene (rainbow, stars, a plant that blooms). Tap for another.
 */
export default function Celebration({ size = 200 }: { size?: number }) {
  const [i, setI] = useState(() => pick());
  const [run, setRun] = useState(0); // restarts the animation on every tap
  const move = MOVES[i];

  return (
    <button
      className="celebration"
      onClick={() => { setI((cur) => pick(cur)); setRun((r) => r + 1); }}
      aria-label={`${move.text} Tap for another celebration`}
    >
      <span key={`${move.key}-${run}`} className={`face move-${move.key}`}>
        {'eyes' in move ? (
          <>
            <Eyes size={size} mood={move.eyes} />
            <Smile />
          </>
        ) : move.scene === 'rainbow' ? (
          <RainbowScene width={size * 1.6} />
        ) : move.scene === 'stars' ? (
          <StarsScene width={size * 1.5} />
        ) : (
          <PlantScene width={size * 1.25} />
        )}
      </span>
      <span className="smile-text">{move.text}</span>
    </button>
  );
}

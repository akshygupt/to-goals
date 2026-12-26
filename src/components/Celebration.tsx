import { useState } from 'react';
import Eyes, { type EyeMood } from './Eyes';
import Smile from './Smile';
import Rainbow, { H as RB_H, W as RB_W } from './Rainbow';

/** The little routines the face can do when every task of the day is done. */
const MOVES: { key: string; eyes: EyeMood; text: string }[] = [
  { key: 'smile', eyes: 'happy', text: 'All done today!' },
  { key: 'dance', eyes: 'happy', text: 'Happy dance!' },
  { key: 'jump', eyes: 'happy', text: 'Woo-hoo!' },
  { key: 'closed', eyes: 'closed', text: 'Ahh… all done.' },
  { key: 'wink', eyes: 'wink', text: 'Nice work ;)' },
  { key: 'rainbow', eyes: 'happy', text: 'What a day!' },
];

const pick = (not?: number) => {
  let i = Math.floor(Math.random() * MOVES.length);
  if (i === not) i = (i + 1) % MOVES.length;
  return i;
};

/**
 * The start-screen face when the day's tasks are all done. It picks a random routine
 * (smile, dance, jump, closed eyes, a wink or a rainbow); tap the face to see another.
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
        {/* The rainbow's feet rest at the bottom of the eyes, so the eyes sit under the arch. */}
        {move.key === 'rainbow' && <Rainbow width={size * 1.5} top={(size * 13) / 21 - (size * 1.5 * RB_H) / RB_W} />}
        <Eyes size={size} mood={move.eyes} />
        <Smile key={run} />
      </span>
      <span className="smile-text">{move.text}</span>
    </button>
  );
}

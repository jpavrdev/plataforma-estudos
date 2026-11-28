import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mascot, type MascotState } from '../../components/Mascot';

// M8 · the speech types itself out: 28ms per letter, longer halts after
// punctuation (when the mouth closes via is-pausing). A new line cancels
// whichever typing was in flight.
const CHAR_MS = 28;
const PAUSE_STRONG = 240;
const PAUSE_SOFT = 130;
// Q11 · entrance choreography: the block rises at 160ms, Bit pops at 300ms
// (M1) and only starts talking at 900ms.
const SPEAK_DELAY = 900;
// Q11 · picking a task: the cheer (M9) lasts two hops of 500ms before the
// next line is typed.
export const CHEER_MS = 1000;

// The mascot and its speech bubble as one unit: Bit types the line letter by
// letter while talking, shows it whole while cheering, and stands by when
// done. The bubble is born at its final size: the full line stays invisible
// inside while the typed text renders over it, so nothing shifts mid-speech.
// The board renders him full size with his own entrance; the task screen
// tucks a small, quiet version at the top of the specification.
export function BitGuide({
  line,
  cheer,
  mascotLabel,
  mascotSize = 104,
  enter = true,
  enterDelay = '.16s',
  speakDelay = SPEAK_DELAY,
}: {
  line: string;
  cheer: boolean;
  mascotLabel: string;
  mascotSize?: number;
  enter?: boolean;
  enterDelay?: string;
  speakDelay?: number;
}) {
  const { t } = useTranslation();
  const [typed, setTyped] = useState('');
  const [typing, setTyping] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [started, setStarted] = useState(false);
  const run = useRef(0);
  const timer = useRef<number | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  // The first line waits for the entrance choreography before typing.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => setStarted(true), reduced ? 0 : speakDelay);
    return () => window.clearTimeout(id);
  }, [speakDelay]);

  // A cheer freezes the line in flight and shows it whole (Q11) even if the
  // line changes mid-cheer (the board refresh rewords the intro); when it
  // ends the next line arrives by prop and types itself out.
  useEffect(() => {
    if (!started) return;
    run.current += 1;
    const myRun = run.current;
    clearTimer();
    setPausing(false);
    if (cheer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyping(false);
      setTyped('');
      return;
    }
    let i = 0;
    setTyping(true);
    setTyped('');
    const step = () => {
      if (myRun !== run.current) return;
      i += 1;
      setTyped(line.slice(0, i));
      if (i >= line.length) {
        setTyping(false);
        setPausing(false);
        return;
      }
      const ch = line[i - 1];
      const pause = '.!?'.includes(ch) ? PAUSE_STRONG : ',:'.includes(ch) ? PAUSE_SOFT : 0;
      setPausing(pause > 0);
      timer.current = window.setTimeout(step, CHAR_MS + pause);
    };
    step();
  }, [line, started, cheer]);

  // Before the entrance choreography ends the bubble waits empty.
  const bubbleTyping = !started || typing;
  const state: MascotState = cheer ? 'cheer' : typing ? 'talking' : 'idle';

  return (
    <div className={enter ? 'g-bit g-enter' : 'g-bit'} style={{ ['--d' as string]: enterDelay }}>
      <span className="g-bit__mascot">
        <Mascot state={state} pausing={pausing && typing} size={mascotSize} label={mascotLabel} />
      </span>
      <div className="g-bit__body">
        <span className="g-who">BIT · {t('projects.roleGuide')}</span>
        <p className={`g-speech${bubbleTyping ? ' is-typing' : ''}`} aria-hidden="true">
          <span className="g-speech__full">{line}</span>
          <span className="g-speech__typed">{typed}</span>
        </p>
        <span className="g-sr-only" aria-live="polite">{line}</span>
      </div>
    </div>
  );
}

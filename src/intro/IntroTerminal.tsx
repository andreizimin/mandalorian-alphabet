import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import type { FontState } from '../alphabet/alphabet';
import { Substituted } from '../reader/Substituted';
import {
  FINISHED,
  GLYPH_WORDS,
  GREETING,
  LINES,
  POWER_UP_MS,
  START,
  currentLine,
  delayAfter,
  isFinished,
  isWaiting,
  step,
  tap,
  type Frame,
} from './typing';

const EVERY_LETTER: ReadonlySet<string> = new Set('abcdefghijklmnopqrstuvwxyz');
const NO_LETTERS: ReadonlySet<string> = new Set();

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

const Cursor = () => <span className="cursor" aria-hidden="true" />;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const longestFirst = (a: string, b: string) => b.length - a.length;
// A whole glyph word anywhere, or the beginning of one at the end of the text: the word being typed.
const PREFIXES = GLYPH_WORDS.flatMap((w) => Array.from({ length: w.length - 1 }, (_, i) => w.slice(0, i + 1)));
const GLYPH_WORD = new RegExp(
  `(${[...GLYPH_WORDS].sort(longestFirst).map(escape).join('|')}|(?:${[...PREFIXES].sort(longestFirst).map(escape).join('|')})$)`,
);

/** An English line with its Mandalorian words drawn in glyphs, including the one being typed. */
function Sprinkled({ text, glyphs }: { text: string; glyphs: boolean }): ReactNode {
  return text.split(GLYPH_WORD).map((part, i) =>
    i % 2 === 1 ? <Substituted key={i} text={part} letters={glyphs ? EVERY_LETTER : NO_LETTERS} /> : part,
  );
}

/** The terminal's text as far as it has been typed, with the cursor at the typing position. */
function TerminalText({ frame, fontState }: { frame: Frame; fontState: FontState }) {
  const ready = fontState !== 'loading';
  const glyphs = fontState === 'loaded';
  const line = currentLine(frame);
  // The cursor stays on the glyph greeting until its English starts, then follows the line being typed.
  const cursorOnGreeting = !ready || frame.greeting < GREETING.length || (line === 0 && frame.lines[0] === 0);

  return (
    <>
      <p className="intro-greeting">
        <Substituted text={GREETING.slice(0, frame.greeting)} letters={glyphs ? EVERY_LETTER : NO_LETTERS} />
        {cursorOnGreeting && <Cursor />}
      </p>
      {LINES.map((text, i) =>
        frame.lines[i] > 0 ? (
          <p key={i} className={i === 0 ? 'intro-greeting-english' : 'intro-line'}>
            {i === 0 ? text.slice(0, frame.lines[i]) : <Sprinkled text={text.slice(0, frame.lines[i])} glyphs={glyphs} />}
            {i === line && <Cursor />}
          </p>
        ) : null,
      )}
      {isFinished(frame) && (
        <p>
          <Cursor />
        </p>
      )}
      {isWaiting(frame) && ready && <p className="intro-continue">tap to continue</p>}
    </>
  );
}

/** How far from its end the text may stand and still count as standing there, in pixels. */
const AT_END = 4;
const fromEnd = (el: HTMLElement) => el.scrollHeight - el.clientHeight - el.scrollTop;

/**
 * Keeps the end of a scrolling element's text in view as the text grows or the
 * element changes size, until the reader scrolls up; `follow` takes it up again.
 */
// @spec INTRO-013
function useFollowEnd(ref: RefObject<HTMLElement | null>, active: boolean, grown: unknown): { follow: () => void; onScroll: () => void } {
  const following = useRef(active);
  // The size and position the element had when it was last looked at.
  const seen = useRef({ size: '', top: 0 });
  /**
   * Growing text never makes the position smaller, and shrinking text leaves it
   * at the end, so a smaller position short of the end, in an element of the
   * same size, is the reader's doing. It is looked for before every move, since
   * the browser reports a scroll later than it happens.
   */
  const look = useCallback((el: HTMLElement) => {
    const size = `${el.clientWidth}x${el.clientHeight}`;
    if (size === seen.current.size && el.scrollTop < seen.current.top && fromEnd(el) > AT_END) following.current = false;
    seen.current = { size, top: el.scrollTop };
  }, []);
  const toEnd = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    look(el);
    if (!following.current || fromEnd(el) <= AT_END) return;
    el.scrollTop = el.scrollHeight;
    seen.current.top = el.scrollTop;
  }, [ref, look]);

  useLayoutEffect(toEnd, [toEnd, grown]);
  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(toEnd);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, toEnd]);

  return {
    follow: () => {
      if (ref.current) look(ref.current);
      following.current = true;
      toEnd();
    },
    onScroll: () => {
      const el = ref.current;
      if (!el) return;
      look(el);
      if (fromEnd(el) <= AT_END) following.current = true;
    },
  };
}

/**
 * The first-launch terminal: its empty screen flickers as it powers up, then it
 * types the greeting in glyphs, then one paragraph per tap (its English, then
 * the message), then offers Let's go. A tap while a paragraph is typing
 * finishes it; a tap during the flicker only ends the flicker.
 */
// @spec INTRO-001, INTRO-002, INTRO-003, INTRO-004, INTRO-005, INTRO-006, INTRO-007, INTRO-009, INTRO-010, INTRO-011, INTRO-012
export function IntroTerminal({
  fontState,
  onDone,
  focusOnStart = false,
}: {
  fontState: FontState;
  onDone: () => void;
  /** Take keyboard focus when shown, as a replay from Help does. */
  focusOnStart?: boolean;
}) {
  const terminalRef = useRef<HTMLDivElement>(null);
  // @spec HELP-012
  useEffect(() => {
    if (focusOnStart) terminalRef.current?.focus();
  }, [focusOnStart]);
  const [animated] = useState(() => !prefersReducedMotion());
  const [poweringUp, setPoweringUp] = useState(animated);
  const [frame, setFrame] = useState<Frame>(animated ? START : FINISHED);
  const finished = isFinished(frame);
  // The greeting must not flash in a fallback font: typing waits until the font has loaded or failed.
  const ready = fontState !== 'loading';
  // Text that is there from the start is read from its beginning; typed text is followed.
  const { follow, onScroll } = useFollowEnd(terminalRef, animated, frame);

  useEffect(() => {
    if (!poweringUp) return;
    const timer = setTimeout(() => setPoweringUp(false), POWER_UP_MS);
    return () => clearTimeout(timer);
  }, [poweringUp]);

  useEffect(() => {
    const delay = delayAfter(frame);
    if (poweringUp || !ready || delay === null) return;
    const timer = setTimeout(() => setFrame(step), delay);
    return () => clearTimeout(timer);
  }, [poweringUp, ready, frame]);

  const onTap = () => {
    if (poweringUp) return setPoweringUp(false);
    if (finished) return;
    follow();
    setFrame(tap);
  };

  return (
    <section className="intro" aria-label="Intro">
      <div className="terminal-place">
        <div
          ref={terminalRef}
          className={poweringUp ? 'terminal powering-up' : 'terminal'}
          style={{ '--power-up': `${POWER_UP_MS}ms` } as CSSProperties}
          tabIndex={focusOnStart ? -1 : undefined}
          onClick={onTap}
          onScroll={onScroll}
        >
          {!poweringUp && <TerminalText frame={frame} fontState={fontState} />}
        </div>
        {/* The whole text, never seen: it gives the terminal the height it will need. */}
        <div className="terminal-size" aria-hidden="true">
          <TerminalText frame={FINISHED} fontState={fontState === 'failed' ? 'failed' : 'loaded'} />
        </div>
      </div>
      <div className="intro-go-place">
        {finished && (
          <button type="button" className="primary intro-go" onClick={onDone}>
            Let's go
          </button>
        )}
      </div>
    </section>
  );
}

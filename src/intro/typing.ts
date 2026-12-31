/**
 * The intro terminal's script and typing schedule, as data and pure functions,
 * so the text and the order of events can be checked without timers.
 */

/** Typed first, every letter drawn as a glyph; it stays at the top while the rest is typed beneath it. */
export const GREETING = 'Hello, adventurer!';

/** Words in the English lines that are drawn in glyphs: a taste of the script inside the message. */
export const GLYPH_WORDS: readonly string[] = ["Mando'a", 'Mandalorian'];

/**
 * The lines typed under the glyph greeting, in order. The first is the greeting
 * in English; the rest explain the app. Each is a paragraph the learner brings
 * with a tap.
 */
export const LINES: readonly string[] = [
  GREETING,
  "You don't read Mando'a yet. Nobody does on their first day.",
  "Here's how you'll learn it: you read real stories in plain English, and one letter at a time turns into Mandalorian.",
  "Tap Next letter when you're ready for a new one. Stuck on a glyph? Tap it to peek at the word underneath. Take the quiz whenever you want to test yourself.",
  "By the end, you'll read a whole page in Mandalorian.",
];

export const CHAR_MS = 28;

/** How long the terminal's empty screen flickers before the typing; the stylesheet's animation takes its length from here. */
export const POWER_UP_MS = 700;

export interface Frame {
  /** How many characters of the glyph greeting are shown. */
  greeting: number;
  /** How many characters of each line are shown. */
  lines: readonly number[];
}

export const START: Frame = { greeting: 0, lines: LINES.map(() => 0) };
export const FINISHED: Frame = { greeting: GREETING.length, lines: LINES.map((line) => line.length) };

/** The index of the line being typed, or -1 when every line is complete. */
export function currentLine(frame: Frame): number {
  return frame.lines.findIndex((shown, i) => shown < LINES[i].length);
}

// @spec INTRO-001
export function isFinished(frame: Frame): boolean {
  return frame.greeting === GREETING.length && currentLine(frame) === -1;
}

/** A paragraph is complete and the next has not been started: the terminal waits for a tap. */
// @spec INTRO-009
export function isWaiting(frame: Frame): boolean {
  if (frame.greeting < GREETING.length) return false;
  const line = currentLine(frame);
  return line !== -1 && frame.lines[line] === 0;
}

function typeOne(frame: Frame, line: number): Frame {
  return { ...frame, lines: frame.lines.map((shown, i) => (i === line ? shown + 1 : shown)) };
}

/** One step of the timer: the next character of the paragraph being typed; nothing while waiting or finished. */
// @spec INTRO-001, INTRO-002, INTRO-003
export function step(frame: Frame): Frame {
  if (frame.greeting < GREETING.length) return { ...frame, greeting: frame.greeting + 1 };
  const line = currentLine(frame);
  if (line === -1 || frame.lines[line] === 0) return frame;
  return typeOne(frame, line);
}

/** A tap: finishes the paragraph being typed, or starts the next one while waiting. */
// @spec INTRO-005, INTRO-009
export function tap(frame: Frame): Frame {
  if (frame.greeting < GREETING.length) return { ...frame, greeting: GREETING.length };
  const line = currentLine(frame);
  if (line === -1) return frame;
  if (frame.lines[line] === 0) return typeOne(frame, line);
  return { ...frame, lines: frame.lines.map((shown, i) => (i === line ? LINES[i].length : shown)) };
}

/** How long to wait after showing `frame` before the next step, or null when there is nothing to type. */
// @spec INTRO-001, INTRO-009
export function delayAfter(frame: Frame): number | null {
  if (isFinished(frame) || isWaiting(frame)) return null;
  return CHAR_MS;
}

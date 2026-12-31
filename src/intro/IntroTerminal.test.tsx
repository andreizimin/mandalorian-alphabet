import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntroTerminal } from './IntroTerminal';
import { CHAR_MS, GREETING, LINES, POWER_UP_MS } from './typing';

const GREETING_LETTERS = GREETING.replace(/[^a-z]/gi, '').length;
const terminal = () => document.querySelector('.terminal')!;
const greeting = () => terminal().querySelector('.intro-greeting')!;
const english = () => terminal().querySelector('.intro-greeting-english');
const prompt = () => terminal().querySelector('.intro-continue');
const cursor = () => terminal().querySelector('.cursor');
const goButton = () => screen.queryByRole('button', { name: /let's go/i });

/**
 * Each step arms the next timer only after React has committed the step, so the
 * clock is advanced one character at a time, as it would tick in a browser.
 */
function advance(ms: number) {
  for (let i = 0; i < Math.ceil(ms / CHAR_MS); i++) act(() => vi.advanceTimersByTime(CHAR_MS));
}

/** Lets the flicker run its course, so the typing begins. */
const powerUp = () => act(() => vi.advanceTimersByTime(POWER_UP_MS));

function mockReducedMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: matches && /reduced-motion/.test(query), media: query }));
}

describe('IntroTerminal', () => {
  let user: ReturnType<typeof userEvent.setup>;
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mockReducedMotion(false);
    user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Taps through every paragraph: finish the current one, start the next, until Let's go shows. */
  async function tapThrough() {
    for (let i = 0; i < 20 && !goButton(); i++) await user.click(terminal());
  }

  // @spec INTRO-001, INTRO-002, INTRO-009
  it('types the greeting in glyphs, then waits for a tap; its English types beneath while the glyphs stay', async () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    powerUp();
    expect(greeting().textContent).toBe('');
    expect(prompt()).toBeNull();

    advance(CHAR_MS * GREETING.length);
    expect(greeting().textContent).toBe(GREETING);
    expect(greeting().querySelectorAll('.g')).toHaveLength(GREETING_LETTERS);
    expect(english()).toBeNull();
    expect(prompt()).not.toBeNull();

    advance(CHAR_MS * 200); // time alone brings nothing more
    expect(english()).toBeNull();

    await user.click(terminal());
    expect(prompt()).toBeNull();
    advance(CHAR_MS * GREETING.length);
    expect(english()!.textContent).toBe(GREETING);
    expect(english()!.querySelectorAll('.g')).toHaveLength(0);
    expect(greeting().querySelectorAll('.g')).toHaveLength(GREETING_LETTERS);
    expect(prompt()).not.toBeNull();
    expect(goButton()).toBeNull();
  });

  // @spec INTRO-005
  it('a tap while a paragraph is typing finishes that paragraph only', async () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    powerUp();
    advance(CHAR_MS * 3);
    expect(greeting().textContent).toBe(GREETING.slice(0, 3));

    await user.click(terminal());
    expect(greeting().textContent).toBe(GREETING);
    expect(english()).toBeNull();

    await user.click(terminal()); // starts the English greeting
    advance(CHAR_MS * 4);
    await user.click(terminal()); // finishes it
    expect(english()!.textContent).toBe(GREETING);
    expect(document.querySelectorAll('.terminal p.intro-line')).toHaveLength(0);
    expect(goButton()).toBeNull();
  });

  // @spec INTRO-001, INTRO-003, INTRO-004, INTRO-009
  it("shows the Let's go button only once every paragraph has been brought by a tap, and reports the tap", async () => {
    const onDone = vi.fn();
    render(<IntroTerminal fontState="loaded" onDone={onDone} />);
    powerUp();
    advance(CHAR_MS * 2000);
    expect(goButton()).toBeNull(); // the greeting waits forever on its own

    await tapThrough();

    for (const line of LINES) expect(terminal().textContent).toContain(line);
    expect(prompt()).toBeNull();
    expect(goButton()).not.toBeNull();

    await user.click(goButton()!);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  // @spec INTRO-003
  it("draws Mando'a and Mandalorian in glyphs inside the English lines, and nothing else", async () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    powerUp();
    await tapThrough();

    const lines = Array.from(document.querySelectorAll('.terminal p.intro-line'));
    const glyphWords = lines.flatMap((p) => Array.from(p.querySelectorAll('[role="img"]')).map((w) => w.getAttribute('aria-label')));
    expect(new Set(glyphWords)).toEqual(new Set(["Mando'a", 'Mandalorian']));
    expect(glyphWords.length).toBeGreaterThanOrEqual(3);
    for (const p of lines) {
      for (const g of p.querySelectorAll('.g')) expect(g.closest('[role="img"]')).not.toBeNull();
    }
  });

  // @spec INTRO-006
  it('shows only the cursor until the glyph font has loaded, then types', () => {
    const { rerender } = render(<IntroTerminal fontState="loading" onDone={() => {}} />);
    powerUp();
    advance(CHAR_MS * 20);
    expect(cursor()).not.toBeNull();
    expect(greeting().textContent).toBe('');

    rerender(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    advance(CHAR_MS * 3);
    expect(greeting().textContent).toBe(GREETING.slice(0, 3));
  });

  // @spec INTRO-006
  it('types the greeting in the reading font when the glyph font failed', () => {
    render(<IntroTerminal fontState="failed" onDone={() => {}} />);
    powerUp();
    advance(CHAR_MS * GREETING.length);
    expect(greeting().textContent).toBe(GREETING);
    expect(greeting().querySelectorAll('.g')).toHaveLength(0);
  });

  // @spec INTRO-010
  it('powers up first: no text, cursor or prompt until the flicker is over', () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    act(() => vi.advanceTimersByTime(POWER_UP_MS - 1));
    expect(terminal()).toHaveClass('powering-up');
    expect(terminal().textContent).toBe('');
    expect(cursor()).toBeNull();
    expect(prompt()).toBeNull();

    act(() => vi.advanceTimersByTime(1));
    expect(terminal()).not.toHaveClass('powering-up');
    expect(cursor()).not.toBeNull();
    advance(CHAR_MS * 3);
    expect(greeting().textContent).toBe(GREETING.slice(0, 3));
  });

  // @spec INTRO-011
  it('a tap during the flicker ends it and leaves the greeting to be typed', async () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    await user.click(terminal());
    expect(terminal()).not.toHaveClass('powering-up');
    expect(greeting().textContent!.length).toBeLessThan(3);

    advance(CHAR_MS * 5);
    expect(greeting().textContent!.length).toBeGreaterThanOrEqual(5);
    expect(greeting().textContent).not.toBe(GREETING);

    await user.click(terminal());
    expect(greeting().textContent).toBe(GREETING);
  });

  // @spec INTRO-006, INTRO-010
  it('flickers while the font loads, then shows the cursor until the font is there', () => {
    render(<IntroTerminal fontState="loading" onDone={() => {}} />);
    expect(terminal()).toHaveClass('powering-up');
    expect(cursor()).toBeNull();
    powerUp();
    expect(terminal()).not.toHaveClass('powering-up');
    expect(cursor()).not.toBeNull();
    expect(greeting().textContent).toBe('');
  });

  // @spec INTRO-013
  it('leaves a learner who has scrolled up alone, even before the browser has reported the scroll', async () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    powerUp();
    // jsdom lays nothing out: a terminal 100 px high whose text is 300 px, scrolling like a browser's.
    let top = 0;
    Object.defineProperties(terminal(), {
      clientHeight: { value: 100 },
      scrollHeight: { value: 300 },
      scrollTop: { get: () => top, set: (value: number) => (top = Math.min(value, 200)) },
    });
    advance(CHAR_MS * 2);
    expect(top).toBe(200);

    top = 50; // scrolled up, and a character comes before the scroll event does
    advance(CHAR_MS * 3);
    expect(top).toBe(50);

    await user.click(terminal());
    expect(top).toBe(200);
  });

  // @spec INTRO-007
  it('shows the whole text at once when the browser asks for reduced motion', () => {
    mockReducedMotion(true);
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    expect(terminal()).not.toHaveClass('powering-up');
    expect(greeting().textContent).toBe(GREETING);
    expect(greeting().querySelectorAll('.g')).toHaveLength(GREETING_LETTERS);
    expect(english()!.textContent).toBe(GREETING);
    expect(goButton()).not.toBeNull();
  });
});

describe('IntroTerminal opened from Help', () => {
  // @spec HELP-012
  it('takes keyboard focus when asked to', () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} focusOnStart />);
    expect(document.querySelector('.terminal')).toHaveFocus();
  });

  it('leaves focus alone on a first launch', () => {
    render(<IntroTerminal fontState="loaded" onDone={() => {}} />);
    expect(document.querySelector('.terminal')).not.toHaveFocus();
  });
});

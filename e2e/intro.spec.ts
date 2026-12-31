import { expect, test, type Page } from './test';
import { firstWord, glyphFontLoaded, isPhone, passIntro, reach } from './helpers';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });

const terminal = (page: Page) => page.locator('.terminal');
const letsGo = (page: Page) => page.getByRole('button', { name: "Let's go" });

interface Flicker {
  duration: number;
  iterations: number;
  opacities: number[];
}

/** Every flicker the page has run so far, read from the browser's own account of the animation. */
const flickers = (page: Page) => page.evaluate(() => (window as unknown as { flickers: Flicker[] }).flickers);

async function openFresh(page: Page) {
  await page.addInitScript(() => {
    const seen: Flicker[] = [];
    (window as unknown as { flickers: Flicker[] }).flickers = seen;
    document.addEventListener('animationstart', (event) => {
      if (event.animationName !== 'power-up') return;
      const animation = document.getAnimations().find((a) => (a as CSSAnimation).animationName === 'power-up');
      const effect = animation!.effect as KeyframeEffect;
      const { duration, iterations } = effect.getTiming();
      const opacities = effect.getKeyframes().map((k) => Number(k.opacity));
      seen.push({ duration: Number(duration), iterations: iterations!, opacities });
    });
  });
  await page.route('https://feedback.andreizimin.com/**', (route) => route.abort());
  await page.goto('/');
}

// @spec PROG-014, INTRO-001, INTRO-002
test('the first open lands on the terminal, which greets in glyphs and then in English', async ({ page }) => {
  await openFresh(page);
  await expect(terminal(page)).toBeVisible();
  await expect(page.locator('.page-area')).toHaveCount(0);

  const greeting = page.locator('.terminal .intro-greeting');
  const glyph = greeting.locator('.g').first();
  await expect(glyph).toBeVisible();
  expect(await glyph.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/Mando/);
  await expect(letsGo(page)).toHaveCount(0);

  // The glyph greeting completes, then the terminal waits for a tap; nothing more comes on its own.
  await expect(greeting).toHaveText('Hello, adventurer!');
  expect(await greeting.locator('.g').count()).toBeGreaterThan(10);
  await expect(page.locator('.terminal .intro-continue')).toBeVisible();
  const english = page.locator('.terminal .intro-greeting-english');
  await page.waitForTimeout(1_500);
  await expect(english).toHaveCount(0);

  // A tap brings its English beneath it; the glyph line stays.
  await terminal(page).click({ position: { x: 12, y: 12 } });
  await expect(english).toHaveText('Hello, adventurer!');
  await expect(english.locator('.g')).toHaveCount(0);
  expect(await greeting.locator('.g').count()).toBeGreaterThan(10);
  await expect(letsGo(page)).toHaveCount(0);
});

// @spec INTRO-003, INTRO-005, INTRO-009
test("draws Mando'a and Mandalorian in glyphs inside the English lines, each paragraph on a tap", async ({ page }) => {
  await openFresh(page);
  await expect(page.locator('.terminal .intro-continue')).toBeVisible();
  const lines = page.locator('.terminal .intro-line');
  await terminal(page).click({ position: { x: 12, y: 12 } }); // the English greeting
  await expect(page.locator('.terminal .intro-greeting-english')).toHaveText('Hello, adventurer!');
  await expect(lines).toHaveCount(0);
  await expect(page.locator('.terminal .intro-continue')).toBeVisible();
  await terminal(page).click({ position: { x: 12, y: 12 } }); // the first line of the message
  await expect(lines).toHaveCount(1);
  for (let i = 0; i < 12 && !(await letsGo(page).isVisible()); i++) {
    await terminal(page).click({ position: { x: 12, y: 12 } });
  }
  await expect(letsGo(page)).toBeVisible();

  const words = page.locator('.terminal .intro-line [role="img"]');
  expect(new Set(await words.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label'))))).toEqual(
    new Set(["Mando'a", 'Mandalorian']),
  );
  expect(await words.first().locator('.g').first().evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/Mando/);
});

// @spec INTRO-003, INTRO-004, INTRO-005
test("taps bring the paragraphs; Let's go opens the first passage, and a reload opens the reader", async ({ page }) => {
  await openFresh(page);
  await expect(terminal(page)).toBeVisible();
  await expect(letsGo(page)).toHaveCount(0);
  for (let i = 0; i < 20 && !(await letsGo(page).isVisible()); i++) {
    await terminal(page).click({ position: { x: 12, y: 12 } });
  }

  await expect(letsGo(page)).toBeVisible();
  await expect(terminal(page)).toContainText("don't read Mando'a yet");
  await expect(terminal(page)).toContainText('Next letter');

  await letsGo(page).click();
  await expect(page.locator('.page-area p').first()).toBeVisible();
  await expect(page.locator('.passage-title')).toContainText(/Call of the Wild/);

  await page.reload();
  await expect(page.locator('.page-area p').first()).toBeVisible();
  await expect(terminal(page)).toHaveCount(0);
});

// @spec INTRO-007
test('shows the whole text at once under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFresh(page);
  await expect(letsGo(page)).toBeVisible();
  expect(await flickers(page)).toEqual([]);
  expect(await terminal(page).evaluate((el) => el.scrollTop)).toBe(0); // from its beginning, also where it does not fit
  await expect(page.locator('.terminal .intro-greeting')).toHaveText('Hello, adventurer!');
  await expect(page.locator('.terminal .intro-greeting-english')).toHaveText('Hello, adventurer!');
});

// @spec INTRO-008, INTRO-010
test('replays from the library, flicker and all, and comes back to the same page', async ({ page }, info) => {
  await openFresh(page);
  await passIntro(page);
  await expect.poll(async () => (await flickers(page)).length).toBe(1);
  await page.getByRole('button', { name: 'Next page' }).click();
  await page.getByRole('button', { name: 'Next page' }).click();
  const word = await firstWord(page);

  await reach(page, info);
  await page.getByRole('button', { name: 'Library' }).click();
  await page.getByRole('button', { name: 'Replay intro' }).click();
  await expect(terminal(page)).toBeVisible();
  await expect.poll(async () => (await flickers(page)).length).toBe(2);

  await passIntro(page);
  await expect.poll(() => firstWord(page)).toBe(word);
});

// @spec INTRO-010
test('powers up with one short, dim flicker before any text', async ({ page }) => {
  await openFresh(page);
  await expect(page.locator('.terminal .intro-greeting .g').first()).toBeVisible();

  const seen = await flickers(page);
  expect(seen).toHaveLength(1);
  const [{ duration, iterations, opacities }] = seen;
  expect(duration).toBe(700);
  expect(iterations).toBe(1);
  expect(Math.max(...opacities)).toBeLessThanOrEqual(1 / 3);
  expect(opacities[0]).toBe(0);
  expect(opacities.at(-1)).toBe(0);
  // How often the light comes up: the keyframes brighter than both their neighbors.
  const peaks = opacities.filter((o, i) => o > (opacities[i - 1] ?? 0) && o > (opacities[i + 1] ?? 0));
  expect(peaks.length).toBeGreaterThanOrEqual(2);
  expect(peaks.length).toBeLessThanOrEqual(3);
});

const box = async (page: Page) => (await terminal(page).boundingBox())!;
const tapTerminal = (page: Page) => terminal(page).click({ position: { x: 12, y: 12 } });

/** Whether the last thing on the terminal, the newest line or the prompt, is wholly inside its frame. */
const newestInView = (page: Page) =>
  terminal(page).evaluate((el) => {
    const last = el.querySelector('p:last-of-type')!.getBoundingClientRect();
    const frame = el.getBoundingClientRect();
    return last.top >= frame.top && last.bottom <= frame.bottom + 0.5;
  });

/** Goes through the intro tap by tap, with `each` run whenever the terminal waits and once more at the end. */
async function readThrough(page: Page, each: () => Promise<void>) {
  const prompt = page.locator('.terminal .intro-continue');
  await expect(prompt).toBeVisible();
  for (let i = 0; i < 12 && !(await letsGo(page).isVisible()); i++) {
    if (await prompt.isVisible()) await each();
    await tapTerminal(page);
  }
  await expect(letsGo(page)).toBeVisible();
  await each();
}

const SMALL_PHONE = { width: 320, height: 568 };
const SIDEWAYS = { width: 750, height: 342 };

for (const [name, size] of [['its own size', null], ['a small phone', SMALL_PHONE], ['a phone held sideways', SIDEWAYS]] as const) {
  // @spec INTRO-012, INTRO-013
  test(`keeps the terminal's height and place, and the newest line in view, at ${name}`, async ({ page }, info) => {
    test.skip(size !== null && !isPhone(info), 'phone sizes');
    if (size) await page.setViewportSize(size);
    await openFresh(page);
    await glyphFontLoaded(page); // the room the text needs is settled only with its font
    const atStart = await box(page);
    expect(atStart.height).toBeGreaterThan(150);

    await readThrough(page, async () => {
      expect(await box(page)).toEqual(atStart);
      expect(await newestInView(page)).toBe(true);
    });
    await expect(letsGo(page)).toBeInViewport({ ratio: 1 });
    // Where there is room, the terminal is as tall as its text and no taller: nothing to scroll.
    if (!isPhone(info)) expect(await terminal(page).evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
  });
}

// @spec INTRO-012, INTRO-013
test('follows when the phone is turned, and leaves a learner who has scrolled up alone', async ({ page }, info) => {
  test.skip(!isPhone(info), 'only a phone is too small for the whole text');
  await openFresh(page);
  const upright = page.viewportSize()!;
  const prompt = page.locator('.terminal .intro-continue');
  await expect(prompt).toBeVisible();
  while ((await page.locator('.terminal .intro-line').count()) < 2 || !(await prompt.isVisible())) await tapTerminal(page);
  const { height } = await box(page);

  await page.setViewportSize(SIDEWAYS);
  await expect.poll(async () => (await box(page)).height).toBeLessThan(height);
  await expect.poll(() => newestInView(page)).toBe(true);

  // Scrolled up, the text stays there when more is typed and when the phone is turned back ...
  const top = () => terminal(page).evaluate((el) => el.scrollTop);
  await tapTerminal(page); // the longest paragraph starts: some four seconds of typing
  await terminal(page).evaluate((el) => el.scrollTo(0, 0));
  await page.waitForTimeout(700);
  expect(await top()).toBe(0);
  await page.setViewportSize(upright);
  await expect.poll(async () => (await box(page)).height).toBe(height);
  expect(await top()).toBe(0);
  // ... until the next tap.
  await tapTerminal(page);
  await expect(prompt).toBeVisible();
  await expect.poll(() => newestInView(page)).toBe(true);
});

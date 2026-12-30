import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { FREQUENCY_ORDER } from '../src/alphabet/alphabet';
import { BUNDLED_PASSAGES } from '../src/content/passages';
import type { ContentState } from '../src/content/reading';
import { APPEARANCES, APPEARANCE_LABEL, MAX_TEXT_SIZE, MIN_TEXT_SIZE, type Settings } from '../src/layout/settings';
import { CONTENT_KEY } from '../src/persistence/contentSlice';
import { PROGRESS_KEY } from '../src/persistence/progressSlice';
import { SETTINGS_KEY } from '../src/persistence/settingsSlice';
import { SAVED_KEYS } from '../src/persistence/storage';
import { SIGNALS, type ProgressState } from '../src/progression/progression';
import { isPhone, openMenu, pageText } from './helpers';
import { expect, test } from './test';

// The standing test of saved data (persistence LLD § Saving and Restoring). Each file in saved-data/
// holds made-up data exactly as an earlier version of the app saved it, and what that version showed.
// Never change or remove a file; when the app saves something new, add one.

interface SavedData {
  /** The commit whose build wrote the data. */
  writtenBy: string;
  saved: Record<string, string>;
  shows: {
    /** The learned letters, oldest first. */
    letters: string;
    title: string;
    /** The six words from the saved position on. */
    words: string;
    pasted: { title: string; text: string }[];
    textSize: number;
    appearance: string;
  };
}

const dir = join(dirname(fileURLToPath(import.meta.url)), 'saved-data');
const files = readdirSync(dir).map((name) => ({ name, ...(JSON.parse(readFileSync(join(dir, name), 'utf8')) as SavedData) }));
const progressIn = (saved: Record<string, string>) => JSON.parse(saved[PROGRESS_KEY]) as ProgressState;
const contentIn = (saved: Record<string, string>) => JSON.parse(saved[CONTENT_KEY]) as ContentState;
const settingsIn = (saved: Record<string, string>) => JSON.parse(saved[SETTINGS_KEY]) as Settings;

const stored = (page: Page) => page.evaluate(() => ({ ...localStorage }) as Record<string, string>);
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
const readerText = async (page: Page) => oneLine(await pageText(page));

/** Pages are cut to the screen and its fonts, so the saved words can begin near a page's end: then only some of them are on it. */
function beginsOn(text: string, words: string): boolean {
  const list = words.split(' ');
  return text.includes(words) || list.some((_, i) => text.endsWith(` ${list.slice(0, i + 1).join(' ')}`));
}

async function openFromLibrary(page: Page, title: string) {
  await openMenu(page);
  await page.getByRole('button', { name: 'Library', exact: true }).click();
  await page.getByRole('button', { name: `Open ${title}`, exact: true }).click();
  await expect(page.locator('.passage-title')).toContainText(title);
}

/** Everything the passage on screen says, from its first page to its end card. */
async function readThrough(page: Page): Promise<string> {
  const back = page.getByRole('button', { name: 'Previous page' });
  while (await back.isEnabled()) await turn(page, 'Previous page');
  const pages = [await readerText(page)];
  const ended = page.getByRole('dialog', { name: 'End of passage' });
  for (let i = 0; i < 30; i++) {
    await turn(page, 'Next page');
    if (await ended.isVisible()) return pages.join(' ');
    pages.push(await readerText(page));
  }
  throw new Error('the passage did not end');
}

/** Turns one page and waits until it, or the end card, shows. */
async function turn(page: Page, name: 'Previous page' | 'Next page') {
  const before = await readerText(page);
  await page.getByRole('button', { name }).click();
  await expect
    .poll(async () => (await readerText(page)) !== before || (await page.getByRole('dialog', { name: 'End of passage' }).isVisible()))
    .toBe(true);
}

test.beforeEach(async ({ page }, info) => {
  test.skip(!isPhone(info), 'saving does not depend on the screen');
  // As in helpers.ts: no test reaches the real feedback form.
  await page.route('https://feedback.andreizimin.com/**', (route) => route.abort());
});

for (const file of files) {
  // @spec PERS-009
  test(`data saved by ${file.writtenBy} is all still there: ${file.name}`, async ({ page }) => {
    const { saved, shows } = file;
    await page.addInitScript((entries) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', 'yes');
      for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
    }, saved);
    await page.goto('/');

    // The passage last read, where it was left, in the size it was read in; no intro, and nothing reported as unreadable.
    await expect(page.locator('.passage-title')).toContainText(shows.title);
    await expect(page.locator('.font-status')).toHaveCount(0);
    await expect.poll(async () => beginsOn(await readerText(page), shows.words)).toBe(true);
    await expect(page.locator('.page-area p').first()).toHaveCSS('font-size', `${shows.textSize}px`);
    await expect(page.getByText("couldn't be read")).toHaveCount(0);

    // Opening it changed nothing.
    expect(await stored(page)).toEqual(saved);

    // A peek at a letter never peeked at saves that peek and nothing else.
    const progress = progressIn(saved);
    const onPage = (await page.locator('.page-area .g').allTextContents()).map((g) => g.toLowerCase());
    const letter = progress.learned.slice(0, -1).find((l) => !(l in progress.peeksByLetter) && onPage.includes(l))!;
    await page.locator('.page-area .g').filter({ hasText: new RegExp(`^${letter}$`, 'i') }).first().click();
    await expect(page.getByRole('tooltip')).toBeVisible();
    const afterPeek = await stored(page);
    expect(progressIn(afterPeek)).toEqual({ ...progress, peeksByLetter: { ...progress.peeksByLetter, [letter]: 1 } });

    // The learned letters in their order.
    await openMenu(page);
    await page.getByRole('button', { name: /^Legend/ }).click();
    await expect(page.locator('.legend .legend-latin')).toHaveText(shows.letters.split(''));

    // Another appearance keeps the text size.
    await openMenu(page);
    const appearance = page.getByRole('button', { name: /^Appearance/ });
    await expect(appearance).toHaveText(shows.appearance);
    await appearance.click();
    await expect(appearance).not.toHaveText(shows.appearance);
    await page.locator('.menu-backdrop').click({ position: { x: 10, y: 10 } });
    const { appearance: chosen, ...others } = settingsIn(await stored(page));
    expect(others).toEqual({ textSize: shows.textSize });
    expect(chosen).not.toBe(settingsIn(saved).appearance ?? 'system');

    // Opening another passage keeps every place reached and every pasted text.
    const content = contentIn(saved);
    const other = BUNDLED_PASSAGES.find((p) => p.id !== content.currentId)!;
    await openFromLibrary(page, other.title);
    const after = await stored(page);
    expect(contentIn(after)).toEqual({ ...content, currentId: other.id });

    // Each change left the other entries alone, the backup copies among them.
    expect(after[PROGRESS_KEY]).toBe(afterPeek[PROGRESS_KEY]);
    expect(Object.keys(after).sort()).toEqual(Object.keys(saved).sort());
    for (const key of Object.keys(saved).filter((k) => k.endsWith(':unreadable'))) expect(after[key], key).toBe(saved[key]);

    // Every pasted passage, word for word.
    for (const { title, text } of shows.pasted) {
      await openFromLibrary(page, title);
      expect(await readThrough(page)).toBe(text);
      await page.getByRole('dialog', { name: 'End of passage' }).getByRole('button', { name: 'Next passage' }).click();
    }
  });
}

// @spec PERS-009
test('the files hold every entry, letter, book, appearance and hint the app can save, and both ends of the text size', () => {
  const missing = (all: readonly unknown[], held: readonly unknown[]) => all.filter((v) => !held.includes(v));
  const sizes = files.map((f) => settingsIn(f.saved).textSize);
  expect(missing(SAVED_KEYS, files.flatMap((f) => Object.keys(f.saved))), 'entries').toEqual([]);
  expect(missing(FREQUENCY_ORDER, files.flatMap((f) => progressIn(f.saved).learned)), 'letters').toEqual([]);
  expect(missing(BUNDLED_PASSAGES.map((p) => p.id), files.map((f) => contentIn(f.saved).currentId)), 'books').toEqual([]);
  expect(missing(APPEARANCES, files.map((f) => settingsIn(f.saved).appearance)), 'appearances').toEqual([]);
  expect(missing(SIGNALS, files.flatMap((f) => progressIn(f.saved).hintDismissedFor)), 'hints').toEqual([]);
  expect(missing([MIN_TEXT_SIZE, MAX_TEXT_SIZE], sizes), 'text sizes').toEqual([]);
});

// @spec PERS-009
test('what a file says is shown leaves out nothing it saved', () => {
  for (const { name, saved, shows } of files) {
    const content = contentIn(saved);
    const settings = settingsIn(saved);
    expect(shows.letters.toLowerCase().split(''), name).toEqual(progressIn(saved).learned);
    expect(shows.pasted, name).toEqual(content.pasted.map((p) => ({ title: p.title, text: p.paragraphs.join(' ') })));
    expect(shows.textSize, name).toBe(settings.textSize);
    expect(shows.appearance, name).toBe(APPEARANCE_LABEL[settings.appearance ?? 'system']);
    const passage = [...BUNDLED_PASSAGES, ...content.pasted].find((p) => p.id === content.currentId)!;
    const at = content.positions[passage.id];
    expect(shows.title, name).toBe(passage.title);
    expect(passage.paragraphs[at.paragraph].split(' ').slice(at.word, at.word + 6).join(' '), name).toBe(shows.words);
  }
});

import type { Page, TestInfo } from '@playwright/test';
import { expect, test } from './test';
import { firstWord, learn, pageText, reach, start } from './helpers';

test.beforeEach(async ({ page }) => start(page));

// @spec READ-004, READ-010
test('a peek shows the whole word in English right under the word, within the screen', async ({ page }) => {
  await learn(page, 1); // e
  const opening = await firstWord(page);

  // A glyph in the last word with glyphs on the first line of text, near the right edge.
  const target = page.locator('.page-area [role="img"]').first();
  const word = (await target.getAttribute('aria-label'))!;
  const glyph = target.locator('.g').first();
  await glyph.click();

  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toHaveText(word);
  await expect(tooltip.locator('.peek-letter').first()).toHaveText(/e/i);

  const wordBox = (await target.boundingBox())!;
  const box = (await tooltip.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.y).toBeGreaterThanOrEqual(wordBox.y + wordBox.height - 1);
  expect(box.y).toBeLessThanOrEqual(wordBox.y + wordBox.height + 12);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);

  // The reading font, not glyphs, and the page itself did not move.
  const font = await tooltip.evaluate((el) => getComputedStyle(el).fontFamily);
  expect(font).not.toMatch(/Mando/);
  expect(await firstWord(page)).toBe(opening);
});

// @spec READ-011
test('highlighting text shows its English above the selection, and letting go removes it', async ({ page }) => {
  await learn(page, 2); // e, t
  const opening = await firstWord(page);
  const paragraph = page.locator('.page-area p').first();

  // Select the first line or so of the first paragraph, the way a drag would.
  const selected = await paragraph.evaluate((p) => {
    const range = document.createRange();
    range.setStart(p, 0);
    range.setEnd(p, Math.min(p.childNodes.length, 12));
    const selection = document.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
    return selection.toString();
  });
  expect(selected.length).toBeGreaterThan(3);

  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toHaveClass(/peek-selection/);
  await expect(tooltip).toHaveText(selected.trim());
  expect(await tooltip.evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/Mando/);

  const box = (await tooltip.boundingBox())!;
  const selectionTop = await paragraph.evaluate(() => document.getSelection()!.getRangeAt(0).getClientRects()[0].top);
  const areaBox = (await page.locator('.page-area').boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  if (selectionTop - areaBox.y >= box.height + 6) expect(box.y + box.height).toBeLessThanOrEqual(selectionTop + 1);
  expect(await firstWord(page)).toBe(opening);

  await page.evaluate(() => document.getSelection()!.removeAllRanges());
  await expect(tooltip).toHaveCount(0);
});

// @spec READ-010
test('a peek on the last line stays within the page area: below the word when it fits, above when it does not', async ({ page }) => {
  await learn(page, 1); // e
  const last = page.locator('.page-area [role="img"]').last();
  const wordBox = (await last.boundingBox())!;
  const areaBox = (await page.locator('.page-area').boundingBox())!;

  await last.locator('.g').first().click();
  const box = (await page.getByRole('tooltip').boundingBox())!;

  const wordBottom = wordBox.y + wordBox.height;
  const fitsBelow = wordBottom + 6 + box.height <= areaBox.y + areaBox.height;
  if (fitsBelow) {
    expect(box.y).toBeGreaterThanOrEqual(wordBottom - 1);
    expect(box.y + box.height).toBeLessThanOrEqual(areaBox.y + areaBox.height + 1);
  } else {
    expect(box.y + box.height).toBeLessThanOrEqual(wordBox.y + 1);
  }
});

/** Pastes a text in the library and opens it. */
async function paste(page: Page, info: TestInfo, text: string) {
  await reach(page, info);
  await page.getByRole('button', { name: 'Library' }).click();
  await page.getByRole('textbox').fill(text);
  await page.getByRole('button', { name: 'Save and read' }).click();
  await expect(page.locator('.page-area p').first()).toBeVisible();
}

// @spec ALPHA-007
test('the font draws every accented letter, in both stored forms, exactly as its plain letter', async ({ page }) => {
  await learn(page, 1);
  const wrong = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 80;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    const draw = (text: string) => {
      context.clearRect(0, 0, 80, 80);
      context.font = "32px 'Mando AF', serif";
      context.fillText(text, 20, 50);
      return `${context.measureText(text).width} ${context.getImageData(0, 0, 80, 80).data.join()}`;
    };
    const plain = new Map([...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => [l, draw(l)]));
    const failures: string[] = [];
    let checked = 0;
    const check = (text: string, letter: string) => {
      checked++;
      if (draw(text) !== plain.get(letter)) failures.push([...text].map((c) => c.codePointAt(0)!.toString(16)).join('+'));
    };
    for (let code = 0x80; code < 0x10000; code++) {
      const ch = String.fromCharCode(code);
      const parts = ch.normalize('NFD');
      if (!/^[a-z][\u0300-\u036f]*$/i.test(parts)) continue;
      check(ch, parts[0]);
      check(parts, parts[0]);
    }
    for (let mark = 0x300; mark <= 0x36f; mark++) check('e' + String.fromCharCode(mark), 'e');
    return { failures, checked, blank: plain.get('e') === draw(' ') };
  });
  expect(wrong.blank).toBe(false);
  expect(wrong.checked).toBeGreaterThan(1000);
  expect(wrong.failures).toEqual([]);
});

// @spec READ-002, READ-006
test('pasted text shows accented letters as glyphs, and copying it returns the accents', async ({ page }, info) => {
  await learn(page, 1); // e
  for (const form of ['NFC', 'NFD'] as const) {
    const text = 'Été café, straße'.normalize(form);
    await paste(page, info, text);

    const glyphs = page.locator('.page-area .g');
    await expect(glyphs).toHaveText(['É', 'é', 'é', 'e'].map((g) => g.normalize(form)));
    expect((await pageText(page)).trim()).toBe(text);
    const widths = await glyphs.evaluateAll((all) => all.map((g) => g.getBoundingClientRect().width));
    for (const width of widths) expect(width).toBeCloseTo(widths[3], 1);
    const selected = await page.locator('.page-area p').first().evaluate((p) => {
      document.getSelection()!.selectAllChildren(p);
      const copied = document.getSelection()!.toString();
      document.getSelection()!.removeAllRanges();
      return copied;
    });
    expect(selected.trim()).toBe(text);
  }
});

// @spec TEXT-003, READ-006
test('a page of accented text fits its area', async ({ page }, info) => {
  await learn(page, 3);
  for (const form of ['NFC', 'NFD'] as const) {
    await paste(page, info, Array.from({ length: 400 }, () => 'été thé tôt').join(' ').normalize(form));
    const fit = await page.locator('.page-area').evaluate((area) => ({
      text: area.querySelector('.passage-page')!.getBoundingClientRect().height,
      room: area.clientHeight,
    }));
    expect(fit.text).toBeLessThanOrEqual(fit.room + 1);
    expect(fit.text).toBeGreaterThan(fit.room * 0.8);
  }
});

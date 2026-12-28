# CO-020: Accented letters become glyphs

| | |
|---|---|
| Type | Minor fix |
| Status | Done |
| Requested | 2026-12-27 |
| Approved | 2026-12-28 |
| Completed | 2026-12-28 |
| Ticket | [ZZF-101](https://linear.app/zizify-workshop/issue/ZZF-101) |

## Request

"When I paste text with accented letters, such as é or ü, those letters stay Latin while the plain e and u around them turn into Mandalorian. They should turn into Mandalorian too."

## Intent

Once a letter is learned, it should be a glyph wherever it stands on the page, with or without an accent. Today an accented letter stays Latin in the middle of a word of glyphs. The app does what `READ-005` asks for, and the `content` design accepts it for v1, so no spec is violated: the intent itself changes. An accented letter gets the glyph of its plain letter, because the Mandalorian script has no accents; the peek shows the real spelling.

## Predicted Impact

### HLD

- **Key Decisions, "One case":** becomes "One case, no accents": an accented letter draws the glyph of its plain letter, as a capital does, and the underlying text keeps its accent as it keeps its case.

Tenets and goals are unaffected.

### LLDs

| Component | Section | Change |
|---|---|---|
| `reader` | Rendering | A letter a–z with accent marks counts as that letter: one glyph, highlighted, peeked and counted as that letter. The accent stays in the text underneath and shows in the popover. Letters that are not a–z plus accents stay in the reading font |
| `reader` | Decisions & Alternatives | A row for accents: the plain letter's glyph, against drawing a mark of our own above the glyph and against leaving accented letters Latin |
| `alphabet` | Context and Design Philosophy | The mapping sends an accented letter to its plain letter, and this node owns the rule for which letter a character stands for |
| `alphabet` | Font | The bundled file also maps accented letters to the plain glyphs and accent marks to a blank of no width, added by a script; the 26 glyphs are unchanged |
| `alphabet` | Decisions & Alternatives | A row for doing this in the font, against swapping the character on the page, which would break copy and find-in-page, and against overlaying it with CSS |
| `content` | Open Questions & Future Decisions | The deferred item that accepts accented letters staying Latin is removed |

### Specs

| ID | Action | Text (new or revised) |
|---|---|---|
| `READ-005` | Revise | The system SHALL leave digits, punctuation, whitespace and every letter that is not one of a–z, with or without accent marks, unchanged (so ß, æ, ø, ł and the letters of other alphabets stay in the reading font). |
| `READ-006` | Revise | The system SHALL treat the upper and lower case of a letter, and that letter with one or more accent marks (U+0300 to U+036F), whether stored as one character or as a letter followed by combining marks, as the same letter: one glyph each, with the same highlight, peek marking and peek count. |
| `ALPHA-007` | Add | The bundled font SHALL draw every letter a–z that carries accent marks, in both cases and in both stored forms, with the glyph and the width of the plain letter and no mark. |

Unchanged, and checked against the change: `READ-001`, `READ-004`, `READ-008` and `READ-009` speak of a letter, which `READ-006` now defines with its accents; `READ-002` and `READ-003` (the text and the label keep the accent); `TEXT-003` (pages are measured with the same rule); `TEXT-008`; `ALPHA-001` and `ALPHA-006` (same file name, same origin).

### Tests

| File | Action | Specs covered |
|---|---|---|
| `src/alphabet/letters.test.ts` | Add | `READ-005`, `READ-006`: which letter each character stands for, in both stored forms, with several marks, and for ß, æ, ø, ł, ı and other alphabets |
| `src/reader/Substituted.test.tsx` | Change | `READ-002`, `READ-003`, `READ-005`, `READ-006`, `READ-009`, with accented letters |
| `src/reader/PassagePage.test.tsx` | Change | `READ-004`, `READ-006`: a tap on an accented glyph counts its plain letter and marks both é and e in the popover |
| `e2e/reader.spec.ts` | Change | `ALPHA-007`, `READ-002`, `READ-006`, `TEXT-003`: in pasted text, é and e have the same width and the same picture in both stored forms, the selected text keeps its accents, and a page of accented text fits its area |

### Code

| File | Action | What changes |
|---|---|---|
| `src/alphabet/letters.ts` | Add | Splits text into letters, each with its accents, and says which of a–z each one stands for |
| `src/reader/Substituted.tsx` | Change | Uses that rule in place of its own a–z test |
| `src/reader/PassagePage.tsx` | Change | Uses it for the tapped letter and for the marks in the popover |
| `src/content/usePagination.ts` | Change | Uses it when measuring a page, so that pages are cut for the glyphs actually shown |

### Other

- `scripts/build_font.py` (add): adds the accented letters and the blank accent marks to the font file, repeatably.
- `public/fonts/mando-af-regular.woff2` (change): the script's result. About the same size (18 KB).
- `public/fonts/README.md` (change): what was added to the font and how. The font is public domain (CC0), so changing it is allowed.
- `AGENTS.md` (change): a row for the script in the Commands table.

## Cross-Segment Effects

- **alphabet:** owns the rule and the font change.
- **content:** measures pages with the shared rule. How a paste is split, titled and refused does not change.
- **progression:** peeks on é count towards e. Nothing changes in what is saved.
- **quiz, intro, help:** none. Their words have no accents.
- **offline:** none. The service worker already replaces the font when its content changes.

## Decisions Needed

Answered on 2026-12-28, both with the recommended option.

1. **`READ-005` leaves "non-ASCII letters unchanged", and the design accepts that for v1. Should it change, and how should é look?** *Answer (recommended):* the same glyph as plain e, with the accent visible on a tap. *Alternatives:* the glyph with an accent of our own drawn above it; rejecting the ticket.
2. **Which letters?** *Answer (recommended):* only a–z with an accent, such as é, ü, ñ, ç. *Alternative:* special letters too, such as ø as o or ß as ss.

## Must-Stop Areas

None

## Risks and Edge Cases

- **Not only pasted text changes.** *The Call of the Wild*, the first bundled passage, has one accented word: François, six times. Its ç becomes a glyph once c is learned.
- **Accents stored as a separate character**, as in text copied from some Mac files and PDFs. Safari draws these in the wrong font unless the font knows the marks, so the font gets a blank one. A trial of the changed font in WebKit and Chromium gave equal widths for é and e in both forms.
- **Two words that differ only by an accent look the same**, such as resume and résumé. The peek shows which one it is, as it does for capitals.
- **A paste made up only of accented letters**, with no plain letter a–z, is still refused (`TEXT-008`). Real text always has a plain letter.
- **The new-letter card** cuts its example words at accents and apostrophes ("fran" for François). It does so today, and this change leaves it alone.
- **An older copy of the font in the browser's cache** (kept up to a day) would show the accented letter in a fallback font until it expires. Installed and returning devices get the app and font together from the service worker, so this is only possible before the service worker is in place.

## Verification

- The new unit and browser tests fail before the change and pass after it. Unit tests, typecheck, the spec check and the browser tests pass in the pipeline, and the live-site check passes on dev.
- The requester's check on dev, on an iPhone or iPad: paste "Café, déjà vu, über, señor, François, straße", learn the first letters, and see é become the same glyph as e, and so on for each learned letter, while ß stays. Tap an accented glyph: the popover shows the word with its accent.
- A production deploy follows the merge.

---

## Outcome

Written before the requester's dev check.

### Predicted vs Actual

| Level | Predicted | Actual | Notes |
|---|---|---|---|
| HLD | 1 change | 1 change | |
| LLDs | 6 sections in 3 components | 6 sections in 3 components | |
| Specs | +1 ~2 | +1 ~2 | |
| Tests | 4 files | 4 files | |
| Code | 4 files | 4 files | |
| Other | 4 files | 4 files | |

### Surprises

1. **A paste made up only of accented letters** is refused only when each accent is part of its letter. When accents are stored as separate characters, the plain letter is there on its own, so `TEXT-008` lets the paste through. Risks and Edge Cases says it is always refused; the tester's review found this. Nothing in `content` changed.
2. **The font test covers every letter, not only é.** The rule in `letters.ts` and the entries in the font are two lists of the same thing. The browser test draws every accented letter the rule accepts, in both stored forms, and each of the 112 marks, and compares the picture with the plain letter's.
3. **The Kelvin sign** (U+212A) is, by Unicode's canonical decomposition, the letter K, so it draws as one.

### Commits

| Hash | Message |
|---|---|
| `9c96263` | CO-020: Accented letters become glyphs (the change order) |
| (this commit) | CO-020: Accented letters become glyphs |

### Measurements

| | |
|---|---|
| Tests before → after | unit 353 → 363, browser 167 → 176 (164 passed, 12 skipped by design) |
| Font | 490 accented letters and 112 accent marks added; the outlines and widths of the existing glyphs are identical; 17,804 → 18,172 bytes |
| Deployed | Pending the dev check |

# Reader Specs

**LLD**: docs/intent/reader/reader-design.md

Status markers: `[x]` implemented · `[ ]` active gap · `[D]` deferred

---

## Substitution

- [x] **READ-001**: When rendering a passage page, the system SHALL render every letter in the learned set using the target font and all other characters using the reading font.
- [x] **READ-007**: The substitution renderer SHALL take the set of letters to substitute as an explicit parameter from its caller (the reader passes the learned set; the quiz passes the letters of the item it shows), rendering those letters in the target font and all other characters in the reading font.
- [x] **READ-002**: The system SHALL keep the underlying DOM text in Latin characters, so copy, find-in-page and selection return English.
- [x] **READ-003**: The system SHALL expose each word containing glyphs to assistive technology with its Latin spelling.
- [x] **READ-005**: The system SHALL leave digits, punctuation, whitespace and every letter that is not one of a–z, with or without accent marks, unchanged (so ß, æ, ø, ł and the letters of other alphabets stay in the reading font).
- [x] **READ-006**: The system SHALL treat the upper and lower case of a letter, and that letter with one or more accent marks (U+0300 to U+036F), whether stored as one character or as a letter followed by combining marks, as the same letter: one glyph each, with the same highlight, peek marking and peek count.
- [x] **READ-008**: While a passage page is shown, the system SHALL draw every occurrence of the newest learned letter (the most recently added letter in the learned set) in a highlight color distinct from other glyphs, until the learned set changes.
- [x] **READ-009**: The substitution renderer SHALL accept an optional highlight letter and mark only that letter's glyphs, in upper and lower case, without changing glyph size, weight or spacing.

## Peek

- [x] **READ-004**: When the learner taps a glyph in a passage page (not in the quiz), wherever on the page the glyph sits, the system SHALL show the whole word the glyph belongs to in the reading font, with every occurrence of the tapped letter in it marked, for 1.5 s, SHALL increment that letter's peek count, and SHALL NOT turn the page.
- [x] **READ-010**: The peek popover SHALL sit directly under the tapped word, kept within the viewport's width, and above the word when there is no room below it within the page area.
- [x] **READ-011**: While the learner has text selected within a passage page, the system SHALL show the selected text in the reading font in a popover above the selection's first line (below its last line when there is no room above within the page area), kept within the viewport, and SHALL remove it when the selection is cleared; selecting SHALL NOT count a peek or turn the page.

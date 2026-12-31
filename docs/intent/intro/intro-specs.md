# Intro Specs

**LLD**: docs/intent/intro/intro-design.md

Status markers: `[x]` implemented · `[ ]` active gap · `[D]` deferred

---

## Terminal

- [x] **INTRO-001**: While the intro is shown, the system SHALL present it as a full-screen terminal in place of the reader, typing its text out character by character.
- [x] **INTRO-002**: When the intro starts typing, the system SHALL first type "Hello, adventurer!" with every letter drawn as a Mandalorian glyph and leave it in its place at the top of the terminal's text, from where it scrolls out of view only when the text needs more room than the terminal has (INTRO-013); the same line in the reading font SHALL be typed beneath it as the first paragraph after the glyph greeting.
- [x] **INTRO-003**: After the greeting's English line, the system SHALL type, in English, that the learner does not read Mando'a yet and how they will learn it: reading real stories in which one letter at a time becomes Mandalorian, Next letter to take the next one, a tap on a glyph to peek, and the quiz to check; the words "Mando'a" and "Mandalorian" in those lines SHALL be drawn in glyphs and every other word in the reading font.
- [x] **INTRO-004**: When the typing is complete, the system SHALL show a Let's go button; when the learner taps it, the system SHALL mark the intro completed and open the reader on the opening passage.
- [x] **INTRO-005**: When the learner taps the terminal while a paragraph is typing, the system SHALL show the rest of that paragraph at once; when the learner taps while the terminal is waiting, the system SHALL start typing the next paragraph.
- [x] **INTRO-009**: When a paragraph (the glyph greeting or any line) is complete and more remain, the system SHALL wait for a tap before typing the next, showing a tap-to-continue prompt meanwhile.
- [x] **INTRO-006**: When the flicker (INTRO-010) is over before the glyph font has loaded or failed, the system SHALL show the terminal with its cursor and begin typing once the font has loaded or failed.
- [x] **INTRO-007**: While the browser asks for reduced motion, the system SHALL show the intro's text at once, without the flicker (INTRO-010) and without typing it.
- [x] **INTRO-010**: When the intro is shown, on the first launch or as a replay, and the browser does not ask for reduced motion, the system SHALL play one flicker of 0.7 seconds on the terminal's dark screen, like an old screen powering up, in which a light of the text's amber, laid over the screen at no more than one third opacity, rises and falls two or three times and nothing outside the terminal changes, and SHALL show no text, cursor or prompt on the terminal until the flicker is over.
- [x] **INTRO-011**: When the learner taps the terminal during the flicker (INTRO-010), the system SHALL end the flicker at once and go on as if it had run its course; that tap SHALL NOT finish the greeting.
- [x] **INTRO-012**: While the intro is shown, the system SHALL give the terminal the height that its whole text needs, or the height of the room above the place of the Let's go button if that is less, from the start and whatever part of the text is typed; neither typing nor the arrival of the button SHALL change the terminal's height or place. When the room or the text's needs change, as when the device is turned, the height SHALL follow.
- [x] **INTRO-013**: While the intro's text is typed, the system SHALL keep the newest line, or the tap-to-continue prompt under it, in the visible part of the terminal, scrolling the text up as needed, also when the device is turned. If the learner has scrolled up to read earlier text, the system SHALL leave the text where the learner put it until the learner's next tap on the terminal. While the browser asks for reduced motion, the whole text SHALL be shown from its beginning.

## Replay

- [x] **INTRO-008**: The system SHALL offer Replay intro in the library; it SHALL show the intro again without changing progress, and Let's go SHALL return to the passage the learner was reading.

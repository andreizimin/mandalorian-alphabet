# CO-022: The intro terminal flickers as it powers up

| | |
|---|---|
| Type | Minor fix |
| Status | Done |
| Requested | 2026-12-30 |
| Approved | 2026-12-30 |
| Completed | 2026-12-30 |
| Ticket | ZZF-102 |

## Request

"When the intro terminal opens, it should flicker for a moment, like an old screen powering up, before the text appears."

## Intent

The first thing a learner sees should feel like an old Mandalorian terminal waking up. The terminal is there at its full size from the start, dark and empty. Its light catches two or three times over a bit more than half a second, and then the greeting is typed as today. Until now the terminal opened as a strip two lines high and grew with its text, which would not have looked like a screen.

A terminal of a fixed size has less room on a phone than its text needs, so it scrolls to the newest line as it types. That also mends something that is wrong today: on an iPhone 13 the last "tap to continue" is cut off, and on an iPhone SE it is out of sight.

## Predicted Impact

### HLD

None.

### LLDs

| Component | Section | Change |
|---|---|---|
| `intro` | Script | The glyph greeting stays at the top of the text, and on a phone scrolls out of view with it |
| `intro` | Typing | The flicker comes before the typing: how long it lasts, what a tap during it does, and that it runs while the font loads; reduced motion leaves it out |
| `intro` | Appearance | The terminal has its full height from the start, with the button's place kept free beneath it, and scrolls to the newest line where the text does not fit. What flickers: the dark screen's amber light, with a limit on how often it comes up |
| `intro` | When It Shows | A replay flickers too |
| `intro` | Decisions & Alternatives | Three rows: the flicker, a short glow in CSS ended by a timer; the terminal's height, its full size at once and not growing with the text; the newest line kept in view |
| `intro` | Verification | The checks of the flicker, of the height and place, and of the scrolling |
| `intro` | Open Questions & Future Decisions | Only the sound stays deferred |
| `layout` | Console Look | The rule "No scanlines or flicker" gets one exception: the intro terminal's flicker as it powers up, over before any text shows. The rule is there because flicker softens the glyphs a learner is trying to recognize, and there are none on the screen yet |
| `layout` | Decisions & Alternatives | The row on effects names the same exception |

### Specs

| ID | Action | Text (new or revised) |
|---|---|---|
| `INTRO-002` | Revise | When the intro starts typing, the system SHALL first type "Hello, adventurer!" with every letter drawn as a Mandalorian glyph and leave it in its place at the top of the terminal's text, from where it scrolls out of view only when the text needs more room than the terminal has (INTRO-013); the same line in the reading font SHALL be typed beneath it as the first paragraph after the glyph greeting. |
| `INTRO-006` | Revise | When the flicker (INTRO-010) is over before the glyph font has loaded or failed, the system SHALL show the terminal with its cursor and begin typing once the font has loaded or failed. |
| `INTRO-007` | Revise | While the browser asks for reduced motion, the system SHALL show the intro's text at once, without the flicker (INTRO-010) and without typing it. |
| `INTRO-010` | Add | When the intro is shown, on the first launch or as a replay, and the browser does not ask for reduced motion, the system SHALL play one flicker of 0.7 seconds on the terminal's dark screen, like an old screen powering up, in which a light of the text's amber, laid over the screen at no more than one third opacity, rises and falls two or three times and nothing outside the terminal changes, and SHALL show no text, cursor or prompt on the terminal until the flicker is over. |
| `INTRO-011` | Add | When the learner taps the terminal during the flicker (INTRO-010), the system SHALL end the flicker at once and go on as if it had run its course; that tap SHALL NOT finish the greeting. |
| `INTRO-012` | Add | While the intro is shown, the system SHALL give the terminal the height that its whole text needs, or the height of the room above the place of the Let's go button if that is less, from the start and whatever part of the text is typed; neither typing nor the arrival of the button SHALL change the terminal's height or place. When the room or the text's needs change, as when the device is turned, the height SHALL follow. |
| `INTRO-013` | Add | While the intro's text is typed, the system SHALL keep the newest line, or the tap-to-continue prompt under it, in the visible part of the terminal, scrolling the text up as needed, also when the device is turned. If the learner has scrolled up to read earlier text, the system SHALL leave the text where the learner put it until the learner's next tap on the terminal. While the browser asks for reduced motion, the whole text SHALL be shown from its beginning. |

### Tests

| File | Action | Specs covered |
|---|---|---|
| `src/intro/IntroTerminal.test.tsx` | Change | `INTRO-006`, `INTRO-007`, `INTRO-010`, `INTRO-011`: nothing is shown or typed during the flicker, a tap ends it without finishing the greeting, the font is waited for after it, and reduced motion has none. The existing tests of typing let the flicker pass first |
| `e2e/intro.spec.ts` | Change | `INTRO-007`, `INTRO-010`, `INTRO-012`, `INTRO-013`: in a real browser the flicker runs once on the first open and once on a replay; read from the animation itself, it lasts 0.7 seconds and its light rises two or three times and never passes one third opacity; under reduced motion it does not run. `INTRO-012`: the terminal's height and place are the same before the first letter and once Let's go is there, on iPhone SE, iPhone 13, iPad and laptop and on a phone held sideways, and the height follows when the phone is turned. `INTRO-013`: on both iPhones and sideways, every "tap to continue" and the last line are in view, also after the phone is turned; a learner who scrolls up stays there until the next tap; under reduced motion the text starts at its beginning |

### Code

| File | Action | What changes |
|---|---|---|
| `src/intro/typing.ts` | Change | How long the flicker lasts, beside the typing speed |
| `src/intro/IntroTerminal.tsx` | Change | A first phase before the typing, ended by a timer or a tap; the whole text laid out unseen beside the terminal, which gives it its height; the button's place kept free until it comes; scrolling to the newest line |
| `src/app.css` | Change | The flicker's animation, the cursor hidden while it runs, and the terminal's height and the button's place |

### Other

- `docs/user-flow.md`: the first step mentions the flicker.
- `docs/change-orders/README.md`: this row.

## Cross-Segment Effects

- `layout` owns the console's look and rules out flicker. Its design names the exception; none of its specs changes, and nothing in the reader, the library or the quiz flickers.
- `help` stays as it is: Replay intro shows the same terminal (HELP-004, HELP-012), so it flickers too.

## Decisions Needed

- How big should the terminal be while it flickers: full size from the start (recommended), or the thin strip that grows with its text, as today? **Answer: full size from the start.**

## Must-Stop Areas

None

## Risks and Edge Cases

- **Flashing light can harm people with photosensitive epilepsy, and the app's learners are young.** The accessibility guideline (WCAG 2.3.1) allows at most three flashes in any second. The light comes up two or three times in all, it is a dim amber glow on a dark panel and never white, and only the terminal changes, not the page around it. INTRO-010 says so and a test reads it from the animation.
- **Someone who asked their device for less motion** sees no flicker, just as they see no typing today.
- **Waiting is annoying the second time.** The flicker is short, and a tap ends it.
- **A quick tap must not swallow the greeting.** A tap during the flicker only ends it. The greeting then types, and the next tap finishes it as today.
- **The font.** It loads while the screen flickers, so on a slow connection the wait after the flicker gets shorter, not longer.
- **A tap while the font is still loading** shows the greeting in the reading font, as it does today. A learner who taps twice on a slow first visit can meet it more easily now, since the first tap ends the flicker. It fixes itself: the glyphs appear when the font arrives.
- **The terminal's height comes from its own text,** laid out unseen, and not from a number in the stylesheet, so it stays right when the words, the screen or the font change. The copy is hidden from screen readers.
- **The whole text does not fit on a phone.** It needs 669 px on an iPhone 13, and there are 500 above the button. The terminal takes the room there is and scrolls to the newest line; the learner can scroll back up and stays there until the next tap. So in the later paragraphs the glyph greeting is no longer in view on a phone; on an iPad or a laptop everything fits.
- **Screen readers** hear nothing about the flicker; there is nothing to read until the text appears, as with typing today.
- **Going back:** reverting the change restores today's intro. Nothing is saved differently.

## Verification

- The new and changed tests fail before the change and pass after it. Unit tests, typecheck, the spec check and the browser tests pass in the pipeline.
- On the ticket's own site, on a phone: the first open flickers and then types the greeting. Replay intro, from the library and from Help, flickers too. A tap during the flicker goes straight to the typing.
- With Reduce Motion switched on in the phone's settings, the whole text shows at once without a flicker.
- The terminal neither grows nor moves while the paragraphs come and when Let's go appears, and on a phone the newest line is always in view.
- What only the requester can judge: whether it looks like an old screen powering up, and whether it is the right length and strength.

---

## Outcome

Written before the requester's check on the ticket's site.

### Predicted vs Actual

| Level | Predicted | Actual | Notes |
|---|---|---|---|
| HLD | None | None | |
| LLDs | 9 sections | 9 sections | 7 in `intro`, 2 in `layout` |
| Specs | +4 ~3 −0 | +4 ~3 −0 | Worded as in the table above |
| Tests | 2 files | 2 files | Four new and two changed unit tests, and twelve runs of the browser tests, failed before the change |
| Code | 3 files | 3 files | The cursor is left out during the flicker rather than hidden by the stylesheet |

### Checks

- Six deliberate faults, made in copies outside the repository, each fail a test: a light half as strong as the text, no place kept for the button, a terminal sized by the text typed so far, no scrolling to the newest line, scrolling that pulls a rereading learner back down, and a tap that ends the flicker and finishes the greeting as well.
- The flicker was looked at in still pictures at its dark, second and strongest moments, on a phone and a laptop. How it feels in motion is for the requester.

### Surprises

- The design had ruled out flicker for the whole console. The review of the first draft found it, and the exception is written down in `layout`.
- The whole text does not fit on any phone, and before this change the last "tap to continue" was already cut off or out of sight there. That is why the terminal follows its newest line.
- Two things the specs leave open are settled in the design. A learner who scrolls back to the end is followed again without a tap. One who has scrolled up stays there when the device is turned.
- The first build failed on GitHub, whose slower machine showed a real flaw: a character typed right after the learner scrolled up pulled them back down, because the browser reports a scroll a little later than it happens. The terminal now looks at its own position before it scrolls, and a unit test holds that. In a browser made to report scrolls late, the first build pulled the learner down in 3 of 16 tries, the corrected one in none.
- The flicker's length is one constant. The component hands it to the stylesheet.

### Commits

Two commits on this branch after the change order's: the change, and the correction after its first run on GitHub.

### Measurements

| | |
|---|---|
| Tests before → after | unit 374 → 378, browser 197 → 212, of which 30 skip themselves on a screen they are not for |
| Lines changed | +219 −43 (code), +212 −17 (tests), +28 −13 (design, specs and guides, without the change orders) |
| Deployed | the ticket's own site on push; production on merge |

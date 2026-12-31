---
parent: high-level-design
prefix: INTRO
---

# Intro

## Context and Design Philosophy

The first thing a new learner sees sets the tone. The HLD wants the app to feel like part of the Star Wars universe rather than like schoolwork, so the first launch opens on an old Mandalorian terminal that types to the learner, not on a page of English with an instruction card over it. The terminal greets them in glyphs they cannot yet read, turns the greeting into English, admits they do not read Mando'a yet, and explains in a few lines how this app will teach them. One button, **Let's go**, starts the reading.

The intro is its own component: a one-time screen with its own text and animation. `progression` owns whether it has been completed (its first-launch flag) and still leaves the first letter to a tap on Next letter.

## Script

The terminal types, in order:

1. **The greeting**, `Hello, adventurer!`, with every letter drawn as a Mandalorian glyph. It uses the reader's renderer (`Substituted`) with the whole alphabet as the substitution set, so the glyphs are exactly the ones the learner will meet in the passages. It stands alone until the learner taps: as long as they like, since it is the first Mandalorian they ever see.
2. **Its English**, typed beneath it while the glyph line stays in its place at the top, so the learner sees the two side by side and understands that the glyphs *were* English all along. This is the app's promise in one moment. On a phone the text outgrows the terminal in the later paragraphs, and the greeting then scrolls out of view with the top of the text.
3. **The English lines**, typed one after another: that they do not read Mando'a yet and nobody does on their first day; that they will read real stories in which one letter at a time turns into Mandalorian; that Next letter takes the next letter, a tap on a glyph peeks at the word underneath, and the quiz checks what reading has taught; and that by the end they will read a whole page in Mandalorian. The words *Mando'a* and *Mandalorian* in these lines are drawn in glyphs, a sprinkle of the script through the message; they are guessable from their sentences, and they are the only words the learner needs no help with.

The text is data (`src/intro/typing.ts`), so tests check its content without timers, and the words can change without touching the component.

## Typing

Before any text the terminal powers up: its dark, empty screen flickers for 0.7 seconds, with no text, cursor or prompt on it, and then the typing begins. The flicker is a phase of its own in the component, in front of the typing schedule, ended by a timer or by a tap. A tap during it only ends it early; it does not also finish the greeting, so an impatient tap costs the learner nothing they wanted to see. The length is one constant beside the typing speed; the component hands it to the stylesheet, so the timer and the animation cannot drift apart.

The learner sets the pace, paragraph by paragraph. Within a paragraph (the glyph greeting, or one line), characters appear one at a time, about 28 ms apart, with a block cursor blinking at the typing position. When the paragraph is complete the terminal waits, showing a small "tap to continue" prompt, and nothing more happens until the learner taps. A tap while a paragraph is typing finishes that paragraph at once; a tap while waiting starts the next one. The schedule is a pure step function over a frame (how many characters of the greeting and of each line are shown) plus a tap function; the component drives the typing with a timer that is only armed while a paragraph is typing. This keeps the animation testable with fake timers and lets the whole script be shown at once by jumping to the final frame. A glyph word that is partly typed is drawn in glyphs as it grows, so it never flips from Latin to glyphs mid-word.

Where the text outgrows the terminal, the terminal scrolls by itself so that the newest line, and the prompt when it is shown, stay in view, also when the device is turned. A learner who scrolls up to reread is left alone: the text stays where they put it until their next tap on the terminal, or until they scroll back to the end themselves. Turning the device does not pull them back down either.

Two things change the pacing:

- **Reduced motion**: when the browser asks for it, the full text is shown at once, from its beginning, with no flicker, no animation and no taps.
- **The glyph font**: the greeting must not flash in a fallback font, so typing begins once the font has loaded or failed. The font loads while the screen flickers; if it is not there when the flicker is over, the terminal shows only its cursor until it is. If it failed, the greeting is typed in the reading font (there is no glyph to show) and the English still explains the app.

When the last paragraph is complete, the Let's go button appears under the text.

## Appearance

The terminal is always dark, whatever appearance the learner has chosen for the reader (see `layout`): the console's night palette, a dark panel with the text in the warm accent color, a thin border and a blinking block cursor. An ancient terminal does not have a light mode. The rest of the app is drawn as the same console (`layout`, Console Look), so leaving the intro for the reader is a change of screen, not of world. The Let's go button sits outside the panel, on the page, so it is readable in both appearances.

The intro replaces the reader on screen, like the quiz does, and shows none of the reader chrome. On wider screens it is a centered column.

The terminal is a screen, not a card around its text: it has its full height from the start and neither grows nor moves while the text is typed. The height is the one its whole text needs, or the room above the Let's go button if that is less, as on a phone. It is measured by the browser, not written down: a second copy of the whole text, unseen and hidden from screen readers, stands behind the terminal and gives it its size, so the height is right for any words, font and screen, and follows when the device is turned. The button's place is kept free until the button comes.

The flicker is a light in the text's amber over the dark screen, brightest in the middle, that comes up three times, unevenly, and dies away: an old tube catching. Flashing light can harm people with photosensitive epilepsy, so the light never comes up more than three times in all (WCAG 2.3.1 allows three flashes in any second), never passes a third of full strength, and touches nothing outside the terminal. This is the one flicker in the app; `layout`'s Console Look rules it out everywhere a glyph is on screen.

## When It Shows

- **First launch:** `progression` reports that the learned set is empty and the intro has not been completed (PROG-014). The intro is shown instead of the reader. Let's go marks the intro completed and opens the reader on the opening passage.
- **Replay:** the library offers **Replay intro**, and so does the Help panel (see `help`). It shows the same terminal, flicker included; Let's go returns to the passage the learner was reading, and nothing in progress changes.

Completion is stored by `progression` in its progress state under the field `welcomeSeen`, the name it had when the first-launch screen was a welcome card. The name is kept so saved progress and exports stay readable; its meaning is "the intro has been completed".

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Where the intro lives | Its own component under the HLD | Part of `progression`, which owned the welcome card | A screen with its own text and animation is a distinct intent; progression is about letter order and advancing, and only keeps the completion flag |
| Typing | A pure step function driven by a timer | CSS `steps()` animation over a clipped line; a typing library | Mixed glyph and Latin runs, pauses and the switch do not fit one CSS animation; a pure function is testable with fake timers and needs no dependency |
| Pacing | Paragraph by paragraph, each next one on a tap | Timed pauses between paragraphs; the whole text in one run; a Next button | A timer is either too fast to enjoy the glyphs or too slow for a learner who reads quickly; a tap lets each learner set the pace, and it is the same gesture that finishes a paragraph, so there is nothing new to learn and no button competing with Let's go |
| Powering up | A short amber glow animated in CSS, ended by a timer or a tap | No flicker; a flicker of the text itself; ending it on the browser's animation event | It makes the terminal feel like an old machine waking. Text that flickers is glyphs the learner cannot make out. A timer runs under fake timers in unit tests, and ends the phase even where the animation does not run |
| The terminal's height | Its whole text's height at once, given by an unseen copy of the text | Growing with the text; a height written in the stylesheet; always the full screen | A strip two lines high does not look like a screen powering up; a written height is wrong as soon as the words, the font or the device change; on a laptop a full-screen terminal would be mostly empty |
| Text that outgrows the terminal | The terminal keeps the newest line in view until the learner scrolls up | Leaving the scrolling to the learner; smaller text on phones; shorter paragraphs | On a phone the tap-to-continue prompt would be out of sight, and the learner would not know to tap; following a learner who is rereading would tear the text away from them |
| Tapping while typing | Finishes the current paragraph only | Finishes the whole text | Finishing everything on one tap would skip the paragraphs the learner wanted to read one at a time |
| The greeting's English | Typed on a line beneath, the glyph line staying, once the learner taps | Redrawing the glyph line in the reading font in place after under a second | Redrawing in place was over before the learner had looked at the glyphs, and took the first Mandalorian they saw away from them; side by side keeps both and still shows that glyphs are English |
| Glyphs in the message | *Mando'a* and *Mandalorian* drawn in glyphs | All English; random letters in glyphs; a decorative glyph line | Two guessable proper nouns keep the script on screen without costing the explanation; random glyphs would make the instructions unreadable, and a decorative line is noise, not language |
| Appearance | Always dark, accent text | Follow the reader's appearance | A terminal is dark by nature; a light terminal loses the "ancient Mandalorian" feel the request asked for |
| Replay | From the library | None; from the menu sheet | The library is where everything else that is not page-to-page lives, and a replay lets the intro be checked without clearing the device's data |
| Completion flag | `progression`'s existing `welcomeSeen` | A new field or an `intro` slice in persistence | A rename would make every saved progress unreadable (the validator requires the field) for no gain; a new slice is more machinery than one boolean needs |

## Verification

Unit tests with fake timers cover the flicker's phase and the tap that ends it, the schedule, the glyph-then-Latin greeting, the taps that finish a paragraph and bring the next, the wait for the font, reduced motion and the button. Browser tests in WebKit at three viewports cover the first open landing on the terminal, the greeting's glyphs being in the glyph font and then not, Let's go landing on the opening passage, a reload after that opening the reader, and the replay returning to the same passage. They also read the flicker from the running animation (its length, how often its light comes up and how strong it gets), and check that the terminal keeps its height and place from the first letter to Let's go and keeps the newest line in view, there and on a small phone and a phone held sideways. Every browser test's shared start helper goes through the intro, as does the live-site check. The intro's own tests and the live-site check do so with motion; every other browser test asks for reduced motion, meets the whole text at once and waits for the glyphs' font before it goes on. The shared start helper also leaves out the soft glow of panels and keys, which no test looks at and which takes long to paint on a machine without a graphics card; the intro's own tests, the test of saved data and the live-site check draw everything.

## Open Questions & Future Decisions

### Deferred
1. A sound when the terminal "boots" would add to the feel; left out until the flicker has been seen on a device.

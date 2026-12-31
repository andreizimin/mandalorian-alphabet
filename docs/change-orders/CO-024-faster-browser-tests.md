# CO-024: Browser tests well under the 7-minute limit

| | |
|---|---|
| Type | Minor fix |
| Status | Done |
| Requested | 2026-12-31 |
| Approved | 2026-12-31 |
| Completed | 2026-12-31 |
| Ticket | ZZF-219 |

## Request

"Every change to the app waits for its browser tests on GitHub, and again when it goes live. The factory's limit for them is 7 minutes, and a run over it shows a warning. This app is close to the limit and sometimes over it, so the warning would become routine." Wanted: "The browser tests stay clearly under 7 minutes on GitHub, also when GitHub is slow, over several runs. The app follows the rules under 'Fast browser tests' in `AGENTS.md`. Start from the slowest tests, which each run on GitHub now names. No check is dropped and no time limit is raised to get there."

## Intent

The browser tests take about 4 to 5 minutes on GitHub instead of 5:28 to 8:36, so a change waits less and the warning means something again. Two things cost the time. GitHub runs only two tests at once on a machine with four processors. And nearly every test first taps its way through the intro while it is being typed, although only the intro's own tests look at that. No single test dominates: the slowest took 20 of 979 seconds of work. So the change speeds up nearly all of them rather than the few at the top of the list. The app itself does not change.

## Predicted Impact

### HLD

None.

### LLDs

| Component | Section | Change |
|---|---|---|
| `offline` | Deploy pipeline | Add: the tests' job runs three browser tests at a time, one fewer than the machine has processors |
| `intro` | Verification | Add: the intro's own browser tests run with motion, as does the live-site check; every other browser test asks for reduced motion and so meets the intro with its whole text already there |

### Specs

None.

### Tests

| File | Action | Specs covered |
|---|---|---|
| `e2e/helpers.ts` | Change | None. On its way through the intro, every test waits until the glyphs' font has loaded. With reduced motion Let's go is there at once, possibly before the font |
| `playwright.config.ts` | Change | None. Three tests at a time on GitHub (`workers`); reduced motion for every test by default; motion as usual for the live-site check |
| `e2e/intro.spec.ts` | Change | `PROG-014`, `INTRO-001`, `INTRO-002`, `INTRO-003`, `INTRO-004`, `INTRO-005`, `INTRO-007`, `INTRO-008`, `INTRO-009`, `INTRO-010`, `INTRO-012`, `INTRO-013`: the file asks for motion as usual, and its one test of reduced motion keeps asking for that itself. The test of the taps first checks that Let's go is not there yet, so that it cannot pass without a tap. Nothing it checks today goes |

### Code

None.

### Other

- `docs/change-orders/README.md`: this change order's row in the index.

## Cross-Segment Effects

The browser tests of every component start through the intro, so all of them now meet it with reduced motion. No component changes.

## Decisions Needed

None.

## Must-Stop Areas

None.

## Risks and Edge Cases

- **A test that needs movement could pass without it.** Reduced motion turns off the intro's typing with its flicker, and the blinking of the cursor. Only `e2e/intro.spec.ts` checks the typing and the flicker, and it keeps motion. Its tests of them fail if motion is off. No browser test checks the blinking, today or after this change.
- **Tapping through the typed intro is checked less often.** Today every test does it on the way to the reader. After this change the intro's own tests do it, on the iPhone, the iPad and the laptop size, up to Let's go and the reader behind it. The live-site check does it too, on the address itself.
- **A test could reach the reader before the glyphs' font has loaded** and measure letters in another font. The typing used to give the font time. The shared way through the intro now waits for it.
- **Rule 3, drawing only where the picture is checked, does not apply.** The app has no picture to turn off: it consists of ordinary page elements, and these are what the tests read.
- **More tests at once can make a single test slower,** and a slow test can run into its time limit. Three at a time leave one of the machine's four processors for the server and the system. No limit is raised.
- **The time cannot be proven on a Mac.** GitHub's machines differ from it and from each other, so runs there are what counts. In the slowest recent run, of 8:36, the tests added up to 979 seconds of work, two at a time. Side by side on one Mac, the iPad's tests took about a quarter less time with reduced motion. That leaves about 740 seconds, three at a time, or a little over 4 minutes, plus the start and what the tests cost each other.
- **What the app saves** is not touched, and neither is `e2e/saved-data.spec.ts`.

## Verification

- The number of browser tests, and of skipped ones, is the same before and after.
- `e2e/intro.spec.ts` passes, and when its request for motion is taken out (a deliberate fault, not committed), its tests of the typing, the taps and the flicker each fail.
- Typecheck, unit tests, the spec check, the build and the browser tests pass in the pipeline, and so does the live-site check on the ticket's site.
- **Three runs of the same commit on GitHub**, the second and third started again by hand on GitHub, each pass. In the slowest of the three, the line `factory-browser-tests` in the log shows no more than 5:30 minutes, and no test takes more than 25 seconds, or 60 for a test of saved data, whose limit is 90 instead of 30. If one of them does not, the change goes back to the build before it is handed over; a further run does not replace it. All three times go to the requester.
- The run after the merge is read the same way. If it is over 7 minutes, the requester is told and a ticket is proposed.
- On the ticket's site the app looks and works as on the live site, apart from the ticket's name.

---

## Outcome

Written before the requester's check on the ticket's site.

### Predicted vs Actual

| Level | Predicted | Actual | Notes |
|---|---|---|---|
| HLD | none | none | |
| LLDs | 2 sections | 2 sections | |
| Specs | none | none | |
| Tests | 3 files | 3 files | |
| Code | none | none | |

### Checks

- With the intro tests' request for motion taken out (not committed), 6 of the file's 7 tests that run on the iPad fail: those of the typing, the taps and the flicker. The seventh is the test of reduced motion itself.
- With the font held back for 2.5 seconds, the way through the intro reaches the reader only once the font is there. Without the new wait it gets there before the font.
- The full run on a Mac with GitHub's three tests at a time passes: 182 passed and 30 skipped of 212, as before.
- The first build did not pass on GitHub: of its two runs one took 6:17 and the other, of 4:45, failed on the test of the terminal's height. In a Linux container with four processors and the font held back, that test failed the same way, and with its new wait for the font it passed 9 times out of 9.
- In the same container, the tests of the first build passed twice in 4.2 and 4.3 minutes, three at a time: roughly 750 seconds of work. Without the glow the 182 tests add up to about 416 seconds and pass, 30 skipped, run in two halves.
- The times of the three runs on GitHub cannot stand here, since writing them down would make another commit. They are in the logs of this commit's run and go to the requester with the change.

### Surprises

- One test of the intro's taps passed without a single tap once the text was there from the start. It now checks that Let's go is not there yet.
- **Rule 3 does apply, unlike Risks and Edge Cases says.** The app has no picture, but painting the soft glow of its panels and keys took some 40% of a test's time on a machine without a graphics card. The shared start helper now leaves the glow out. No test looked at it. The intro's own tests, the test of saved data and the live-site check still draw it.
- The test of the terminal's height measured it without waiting for the glyphs' font. Where the substitute font's lines have another height, as on GitHub's machine, the still empty terminal changes by half a pixel to a few pixels when the font arrives. INTRO-012 lets the height follow what the text needs, so the app stays as it is.
- Four tests at a time were tried in the container and failed in both runs, once on tests that ran out of time. Three it stays.

### Commits

Two commits on this branch after the change order's: the first build, and the wait for the font with the glow left out.

### Measurements

| | |
|---|---|
| Tests before → after | unit unchanged, browser 212 → 212 |
| Deployed | the ticket's own site on push; production on merge |

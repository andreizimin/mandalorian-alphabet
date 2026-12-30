# CO-021: A site per ticket, and a test of saved data

| | |
|---|---|
| Type | Minor fix |
| Status | Done |
| Requested | 2026-12-29 |
| Approved | 2026-12-29 |
| Completed | 2026-12-29 |
| Ticket | ZZF-203 |

## Request

"The software factory's contract has changed, and learn-mandalorian no longer follows it, so no other ticket can start. What the conformance check found: e2e/saved-data.spec.ts is missing; e2e/saved-data/ holds no saved data for e2e/saved-data.spec.ts to open; .github/workflows/ci.yml differs from the contract's workflow." The ticket quotes two of the contract's requirements in full: CON-047, the test of saved data, and CON-048, an address and a name for every stage.

## Intent

Several tickets of this app can be open at once, each tried on a temporary site of its own that is removed when the ticket ends, and each recognizable by its name on a phone. A site of its own always starts empty, so a standing test takes over what nobody can see there: that a new version still opens what earlier versions saved. The live app looks and works as before.

The marker that tells a test site from the live app also becomes visible on phones. Today it follows the passage title, and on an iPhone the title line cuts it off for all three bundled books.

## Predicted Impact

### HLD

System Design: the paragraph on hosting and the paragraph Change flow say that a ticket is tried on its own temporary site, which is removed when its branch is deleted, instead of on dev. No tenet, goal or key decision changes.

### LLDs

| Component | Section | Change |
|---|---|---|
| `offline` | Mechanism | Every stage but production puts its name first in the page's title and in the installed names: "ZZF-203 Learn Mandalorian" and "ZZF-203 Mando", "DEV Learn Mandalorian" and "DEV Mando" |
| `offline` | Hosting | The table of stages gains the ticket's temporary site; `dev` is for branches that belong to no ticket; what is removed with a stage |
| `offline` | Deploy pipeline | A ticket's branch deploys to its own stage; deleting the branch removes it; the check of the stage's names |
| `offline` | Verification | What is tried on a device is tried on the ticket's site |
| `offline` | Decisions & Alternatives | A row on where the stage's name goes in the names; the row on the production trigger speaks of the ticket's site |
| `layout` | Reader Controls | The marker names the stage, "DEV" or "ZZF-203", and stands before the passage title, where a long title cannot push it off a phone's screen |
| `layout` | Console Look | The status line starts with the stage's tag, off production |
| `persistence` | Storage | All saving goes through one function and one list of keys, the backup copies included |
| `persistence` | Saving and Restoring | The standing test of saved data, and when a file is added to it |
| `persistence` | Decisions & Alternatives | A row on how old saved data is kept safe |
| `analytics` | The Tag | Visits to a ticket's site are counted under that site's own hostname |

### Specs

| ID | Action | Text (new or revised) |
|---|---|---|
| `OFF-002` | Revise | The system SHALL provide a web app manifest named "Learn Mandalorian" with short name "Mando", each preceded by the stage's name on any stage other than `production` (OFF-008), standalone display and start URL `/`, so it installs to the iOS Home Screen and launches full screen. |
| `OFF-008` | Revise | While the app is built for any stage other than `production`, the system SHALL put the stage's name in capitals, such as "DEV" or "ZZF-203", followed by a space, before "Learn Mandalorian" in the page's title and in the installable app's name and before "Mando" in its short name and its iOS Home Screen name, and SHALL show the stage's name in capitals as a marker before the passage title on the reading screen, visible in full on viewports 375 px and wider. |
| `OFF-011` | Revise | When a branch other than `main` is pushed and its typecheck, unit tests, spec check and browser tests pass, the pipeline SHALL deploy it, to a temporary stage named after the ticket if the branch's name begins with a ticket's identifier (lowercase letters, a hyphen and a number, such as `zzf-203`, alone or followed by a hyphen) and to the `dev` stage otherwise, and then run the live-site check against the address of that stage. |
| `OFF-014` | Add | The hosting SHALL give the address of each stage's site to the pipeline as `url`, and SHALL mark every resource of a stage other than `production` to be deleted when that stage is removed, and those of `production` to be kept. |
| `OFF-015` | Add | When a branch whose name begins with a ticket's identifier (OFF-011) is deleted, the pipeline SHALL remove that ticket's stage and no other, once no push of that ticket is still being tested or deployed, unless another branch of the same ticket exists by then. |
| `PERS-008` | Add | The system SHALL write everything it keeps for the learner on the device under a key from one list and through one function, and no other code of the app SHALL write to on-device storage, except the check that storage works (PERS-004), which removes what it writes, and the update module's reload guard (OFF-009), which lives in session storage and holds nothing of the learner's. |
| `PERS-009` | Add | When the app opens on a device that holds data saved by an earlier version, the system SHALL show the learned letters in their order, the passage last read at its saved position, every pasted passage with its full text, the text size and the appearance as that version saved them; when the learner then makes a change, the system SHALL save every value that this change does not concern as it was; and the system SHALL leave a backup copy of unreadable data (PERS-006) as it was. |

### Tests

| File | Action | Specs covered |
|---|---|---|
| `e2e/saved-data.spec.ts` | Add | `PERS-009`: what each file must show is written in the file, not worked out by the app. What no screen shows (peek counts, quiz results, dismissed hints, the furthest point read, positions in other passages, that the intro was completed) is compared in what the app saves after a peek at a letter that had no peeks, opening another passage and changing the appearance. Also fails when a key, letter, bundled passage, appearance or hint the app can save, or the smallest or largest text size, is in none of the files. Runs at iPhone size only, since saving does not depend on the screen |
| `src/persistence/storage.test.ts` | Change | `PERS-008`, with a check of the source: storage is written at one place in `src/persistence/storage.ts` besides the check that storage works, at the reload guard in `src/offline/updates.ts`, and nowhere else under `src/`. Its stand-in slice uses a key from the list |
| `src/stage.test.ts` | Change | `OFF-008`: title and names for production, dev, a ticket and a local build |
| `src/offline/pwaOptions.test.ts` | Change | `OFF-008` |
| `src/layout/ReaderChrome.test.tsx` | Change | `OFF-008`: the marker names the stage and comes before the title |
| `e2e/layout.spec.ts` | Change | `OFF-008`: the marker is inside the title line and not cut off, with each bundled passage, at iPhone, iPad and laptop size and on a phone 375 px wide |
| `e2e/offline.spec.ts` | Change | `OFF-002`: the manifest served by a build without a stage carries the names of that build |
| `deploy/hosting.test.ts` | Change | `OFF-014`, by reading what `sst.config.ts` returns for production, dev and a ticket's stage; `OFF-011` and `OFF-015`, by running the workflow's rule for a stage's name on the names of branches: the job that removes gets the same stage as the job that deploys, and never `production` or `dev`. The removal itself is seen after the release |
| `e2e/live.spec.ts` | Change | `OFF-008`, `OFF-011`, `OFF-013`: the stage's name in the title, both installed names and the marker |

### Code

| File | Action | What changes |
|---|---|---|
| `src/persistence/storage.ts` | Change | The keys in one list, the backup copies' keys included, and one function that writes. What is written, and under which key, stays the same |
| `src/persistence/progressSlice.ts` | Change | Takes its key from the list |
| `src/persistence/contentSlice.ts` | Change | Takes its key from the list |
| `src/persistence/settingsSlice.ts` | Change | Takes its key from the list |
| `src/progression/progression.ts` | Change | The two hints in one list, which the check of saved data and the test both read. What counts as valid stays the same |
| `src/content/passages.ts` | Change | Its three imports of the bundled books say that they are JSON, so that the browser test can read the list of passages |
| `src/stage.ts` | Change | The title, the names and the marker begin with the stage's name |
| `src/offline/pwaOptions.ts` | Change | The manifest's names come from `src/stage.ts` |
| `src/layout/ReaderChrome.tsx` | Change | The title line shows the stage's marker before the title |
| `src/App.tsx` | Change | Hands the title line the stage's marker |
| `src/app.css` | Change | The marker's class and margins |
| `sst.config.ts` | Change | A comment only: what the temporary stages are |
| `.github/workflows/ci.yml` | Change | The contract's workflow, unchanged, with this app's two addresses |

### Other

- `e2e/saved-data/before-appearance.json`, `e2e/saved-data/all-letters.json`, `e2e/saved-data/light-with-hints.json`, `e2e/saved-data/unreadable.json`: made-up data, each written by the build of an earlier version run in a browser, with the commit that wrote it. The first is from October, before the appearance setting; the others are from the version live today: all 26 letters with a pasted passage, both hints dismissed, and a fresh start after unreadable data.
- `AGENTS.md`: the Deploy row of the commands table, and a row on adding a file of saved data.
- `README.md`: where a branch can be tried.
- `docs/change-orders/README.md`: this row.

## Cross-Segment Effects

- `offline` decides the stage's name; `layout` shows it as the marker.
- `persistence` gains a test that reads lists owned by `alphabet` (letters), `content` (bundled passages), `layout` (appearances, text sizes) and `progression` (hints). A new member of one of them fails the test until a file holds it. What these nodes specify does not change.
- `analytics` counts visits to a ticket's site under a generated hostname. Nothing is sent that is not sent today.

## Decisions Needed

None.

## Must-Stop Areas

- deploy-settings
- aws-cost
- data-deletion

## Risks and Edge Cases

- **Saving is rearranged while learners have progress.** A mistake here could lose it. The keys and the text written stay the same, the existing tests of saving keep their expectations, and the new test opens data that earlier versions wrote themselves.
- **A backup copy of unreadable data is written and never read again,** by today's app and by this one. CON-047 asks that a value no screen shows stays under a key the app reads. For the backups the test checks instead that they stay exactly as they were, which is all the app promises about them (PERS-006).
- **A temporary site that is not removed keeps costing.** The amounts are tiny for static files with few visitors. If the removal fails, its job on GitHub Actions fails; nothing else reports it. This ticket's own site is the first real test here: it has to be gone after the release.
- **If this ticket is given up before it is merged, its site stays.** GitHub runs the workflow of `main` when a branch is deleted, and the one there today has no removal. The command that removes the site by hand is `npx sst remove --stage zzf-203`.
- **The removal deletes AWS resources.** It takes the stage's name from the branch, which always holds a number, so it can never be `production` or `dev`.
- **Any branch named like a ticket gets a site,** `co-021-something` too. It is removed with the branch in the same way.
- **The first deploy of a ticket is slower,** by several minutes, because AWS sets up a new address. Later pushes of the same ticket are not.
- **`learn-mandalorian-dev.andreizimin.com` stops following tickets.** It stays at the last version deployed there. It is kept because branches without a ticket still go there.
- **A copy of the dev site on a Home Screen** may keep the name it was installed with, "Mando Dev", until it is installed again.
- **Off the live app the marker takes room from the title on a phone,** so a long title is cut off earlier there. The live app's title line does not change.
- **The browser tests run on a build without a stage,** which is now titled "LOCAL Learn Mandalorian" and shows a LOCAL marker. The marker is close to a ticket's in length, so the layout tests also cover the title line with a marker in it.
- **The marker is on the reading screen only,** as today. A ticket's site starts empty and so opens on the intro, where the page's title and the installed name tell it from the live app.
- **The text sizes are a range, not a list,** so the files hold the smallest and the largest and not all nine. A change to the steps in between needs a file with a size that the new steps leave out.
- **Two conditions of the removal have no test here:** waiting for pushes still being tested or deployed, and keeping the site while another branch of the ticket exists. They are the contract's workflow, copied unchanged, and run only on GitHub.
- **Feedback from a ticket's site opens a real ticket,** as it does from dev.
- **Going back.** Reverting this change brings the old workflow back, which no longer follows the factory's contract, and no other ticket could start until the factory went back too. The app's saved data is the same either way.

## Verification

- The new and changed tests fail before the change and pass after it. Unit tests, typecheck, the spec check and the browser tests pass in the pipeline.
- To show that the test of saved data does its work, it is run against three deliberate faults, none of them committed: a renamed key, an appearance taken out of the list, and a new appearance that no file holds. Each fails it.
- The factory's conformance check, run on this branch's files, finds nothing.
- On the ticket's own site, on a phone: the address opens, the marker before the passage title shows ZZF-203 in full, and added to the Home Screen the app is named "ZZF-203 Mando". Reading, a new letter and the quiz work, and progress is still there after closing and reopening.
- On the live app after the release: the name is still "Mando", without a marker, and the progress saved there before the release is still there.
- After the release the ticket's site no longer opens.

---

## Outcome

Written before the requester's check on the ticket's site.

### Predicted vs Actual

| Level | Predicted | Actual | Notes |
|---|---|---|---|
| HLD | 1 section | 1 section | System Design: the paragraph on hosting and Change flow |
| LLDs | 11 sections | 11 sections, and 2 places more in `analytics` | *Tests and the Tracker* and a row of its decisions also spoke of dev as the only test site |
| Specs | +4 ~3 −0 | +4 ~3 −0 | Worded as in the table above |
| Tests | 9 files | 9 files | Ten new or changed unit tests failed before the change. The test that reads `sst.config.ts` passed already, since only a comment changes there. The browser tests were first run after the change |
| Code | 13 files | 13 files | As predicted |

### Checks

- The test of saved data fails on each of the three deliberate faults, made in copies outside the repository. With a renamed key, all four files fail, and so do the two checks of the files themselves. With Dark taken out of the list, the file saved in Dark fails. With a new appearance that no file holds, only the check of what the files hold fails, and it names the appearances.
- With the marker put back after the title, the layout test fails at iPhone size on the first book.
- The four files were recorded by running the builds of `f45336c` and `6a154f0` in a browser and reading in them. Two things in them did not come from those builds: the pasted texts are made up, and the unreadable data was put in by hand for `6a154f0` to back up.

### Surprises

- The file with unreadable data also holds letters learned, a text pasted and a size chosen after the fresh start. The app writes an entry again only when something in it changes, so without them the file would still hold the unreadable data itself under the app's own keys.
- Opening the legend cuts the page again, so the test looks for a letter to peek at before it opens the legend.
- Pages are cut to the screen and its fonts, so the saved position can fall near the end of a page on another machine. The test then accepts that only the first of the saved words are on it.
- The first build failed on GitHub in the test of saved data. It read a pasted text page by page, a hint appeared on the way and the app cut the pages again, as it should, so with the fonts there some words were read twice. The test now reads each pasted text on a screen tall enough to hold it on one page.
- `PERS-008` is tested by searching the source for `setItem`, for direct assignments to a storage, and for other kinds of storage in the browser.
- With all 26 letters learned and the largest text, the app takes seconds to cut a book into pages, as it did before this change. The test of saved data therefore has a longer time limit.
- On a phone 375 px wide the marker ZZF-203 leaves room for the first few letters of a title.

### Commits

Two commits on this branch after the change order's: the change, and the correction of the test after its first run on GitHub.

### Measurements

| | |
|---|---|
| Tests before → after | unit 363 → 374, browser 176 → 197, of which 24 skip themselves on a screen they are not for |
| Lines changed | +81 −53 (code), +134 −13 (workflow), +354 −31 (tests), +86 −0 (saved data), +37 −22 (design, specs and guides, without the change orders) |
| Deployed | the ticket's own site on push; production on merge |

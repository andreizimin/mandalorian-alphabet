# Script Ramp (mandalorian-alphabet)

## LID
- Mode: Full
- Version: 1.4.2

## Linked-Intent Development (MANDATORY)

**Consult the `linked-intent-dev` skill for ALL code changes.** It is vendored with `update-lid` at `.claude/skills/`, at the version in the `## LID` block above, so every session has them; see each skill's `SOURCE.md` for updating. All changes flow through the arrow of intent in one direction:

```
HLD → LLDs → EARS → Tests → Code
```

- **All changes**: consult the `linked-intent-dev` skill if your harness provides it; otherwise read `docs/lid/workflow.md` before making changes, and if it is missing and `## LID` records no decline, offer the user once to add it from https://raw.githubusercontent.com/jszmajda/lid/v1.4.2/plugins/linked-intent-dev/skills/update-lid/references/workflow-doc.md (on decline, add `- Workflow doc: declined` to `## LID`). The workflow in one line: HLD check → LLD → EARS specs → edge audit → failing tests first → code — inspected at each phase.
- **Bug fixes**: walk the arrow like any other change — find where behavior diverged from intent and cascade from there. No short-circuit.

Each phase's output is inspected — by the user or an inspector they name — before the next begins; ambiguous spec readings go back to the user. In this project the requester's standing override (Change Orders step 3) consolidates those inspections into the change order review, the Decisions Needed round and the dev check; the LLD edge probe, the edge audit and the coherence report still run, and any spec that admits two readings still goes back to the requester before tests. When specs and code disagree, specs win: fix the code, or fix the spec and cascade. **Docs carry current intent, written to be read cold** — write each doc as if authored fresh today, from current intent alone: no narration of how it changed, no meaning that needs the conversation that produced it, no rebuttals to questions only a past discussion raised. Rationale, considered alternatives, and constraints a fresh author would independently write stay; record rejected alternatives and why in the LLD's Decisions & Alternatives table, not as asides in body prose.

**Memory vs. intent.** Before saving durable project knowledge to agent or tool memory, test whether it is project *intent* — would a fresh agent, in any tool, next session, need it to build this system correctly? If yes, record it in the arrow (HLD / LLD / EARS / decision doc), which travels and cascades — not in private, per-tool memory, where intent escapes the arrow. Knowledge about the user or how they like to work stays in memory.

## Change Orders (MANDATORY)

**Every change, whether feature, bug or minor fix, starts with a change order, before any design doc, spec, test or code is touched.** Changes are carried by the software factory, which owns the branch, the pushes, the pull request, the two approvals and the merge. Work inside this repository follows these rules:

1. The change order is a copy of `docs/change-orders/TEMPLATE.md` at `docs/change-orders/CO-NNN-short-slug.md`, numbered with the next unused number, with a row in `docs/change-orders/README.md`. Fill in every level of the Predicted Impact, and write "None" where a level is unaffected. Name every spec by ID, every design node by its folder name and every file by its path: scripts read them.
2. Nothing else is touched until the requester has approved the change order's commit.
3. Then walk the LID arrow as declared, tests before code, without stopping between phases. Commit the work; do not push.
4. The Predicted Impact, Cross-Segment Effects and Must-Stop Areas are never edited after approval. If the work needs a spec, a design doc or a file the change order does not declare, stop and say so: the change order is amended and approved again.
5. Fill in the Outcome before the work is handed back: predicted vs actual per level, surprises, commits, measurements.
6. Never push, merge, deploy or approve from here.

### Navigation

| What you need | Where to look |
|---|---|
| High-level design | `docs/high-level-design.md` |
| User flow (narrative over the specs) | `docs/user-flow.md` |
| How the app was built (timeline, usage, decisions) | `docs/development-log.md` |
| Change orders (one per change, predicted vs actual) | `docs/change-orders/` |
| Low-level designs | `docs/intent/<node>/<node>-design.md` |
| EARS specs | `docs/intent/<node>/<node>-specs.md` |
| Decision docs (created when the first is written) | `docs/decisions/` (project-level) and `docs/intent/<node>/decisions/` |

Nodes: `reader` (READ), `progression` (PROG), `quiz` (QUIZ), `alphabet` (ALPHA), `content` (TEXT), `persistence` (PERS), `layout` (LAYOUT), `offline` (OFF), `feedback` (FEED), `intro` (INTRO), `help` (HELP), `analytics` (ANA).

### Terminology

- **HLD**: High-Level Design.
- **LLD**: Low-Level Design. One per intent component; frontmatter `parent:` and `prefix:`.
- **EARS**: structured one-line requirements with globally unique IDs. Markers: `[x]` implemented, `[ ]` active gap, `[D]` deferred.

### Code annotations

Code and tests carry `@spec` comments citing EARS IDs:

```typescript
// @spec READ-001, READ-006
export function renderPassage(...) { /* ... */ }
```

Place the annotation at the entry point of the behavior's implementation graph, not every helper.

## Fast browser tests

Every change waits for the browser tests on GitHub, and again when it goes live. The limit for how long they may take is `LIMIT_SECONDS` in `.github/workflows/ci.yml`; a change that goes over it is reported. These rules keep them short:

1. Run at least two tests at a time on GitHub. Set `workers` in `playwright.config.ts` for this, because Playwright by itself takes only one on a small machine.
2. Run the tests of one file side by side too (`fullyParallel`), and let no test rely on another.
3. Draw the picture only in tests about the picture itself, and in all of those on at least one device. Turn the drawing off in every other test.
4. Ask for reduced motion in tests that look only at where something ends up, and do not wait for the movement.
5. Drop no check, and raise no time limit, to be faster.

## LID Tooling

- **Coherence check**: `scripts/check-specs.mjs` (`npm run check:specs`) — every `@spec` annotation cites an existing spec ID, and every spec marked `[x]` is cited by at least one test. Runs in CI.

## Commands

| Task | Command |
|---|---|
| Run locally | `npm run dev` |
| Unit tests (Vitest, jsdom) | `npm test` |
| Browser tests (Playwright: WebKit at iPhone, iPad, laptop; Chromium for offline) | `npm run test:e2e` |
| Typecheck | `npm run typecheck` |
| Coherence check (specs ↔ tests ↔ code) | `npm run check:specs` |
| Deploy | Automatic: a ticket's branch (`zzf-203-…`) → a temporary site of its own, removed with the branch; any other branch → dev (`learn-mandalorian-dev.andreizimin.com`); a merge into `main` → production (`learn-mandalorian.andreizimin.com`) |
| Live-site check against a deployed address | `LIVE_URL=https://… LIVE_STAGE=dev npm run test:live` (needs the matching build in `dist/`) |
| Fallback deploy from a laptop, only if GitHub Actions is unavailable | `npm run deploy:dev`; `npm run deploy:prod` (from `main` only) |
| Add a file of saved data, whenever what the app saves changes | Run the changed build in a browser, read with made-up progress, and save what it wrote to local storage as a new file in `e2e/saved-data/`, with the commit and what the screen showed. Never edit or remove a file already there |
| Regenerate bundled passages | `python3 -I scripts/build_passages.py <gutenberg-dir> src/content/bundled` |
| Add the accented letters to the font | `python3 -I scripts/build_font.py public/fonts/mando-af-regular.woff2 public/fonts/mando-af-regular.woff2` |
| Regenerate icons | `python3 -I scripts/build_icons.py public/fonts/mando-af-regular.woff2 public/icons` |

Layout and pagination specs are verified by the browser tests; jsdom has no layout engine.

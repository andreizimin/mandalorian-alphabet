# CO-018: Follow the software factory's contract

| | |
|---|---|
| Type | Minor fix |
| Status | Done |
| Requested | 2026-12-26 |
| Approved | 2026-12-26 (as written; no decisions needed) |
| Completed | 2026-12-26 |
| Ticket | none (asked in conversation) |

## Request

"Yes, merge it and open the PRs in both projects", in answer to an offer to open a pull request in each project with the files the software factory's contract requires.

## Intent

The software factory can carry changes for this project only if the project looks like every other project it knows: the same change order template, instructions, code owner, CI workflow, commands and spec format. This change brings those in line. The app does not change.

## Predicted Impact

### HLD

Change flow: the software factory carries a change, with two approvals on the pull request, instead of one check on dev.

### LLDs

| Component | Section | Change |
|---|---|---|
| `offline` | Deploy pipeline | The workflow comes from the factory's contract; the table names the spec check and the build |

### Specs

| ID | Action | Text (new or revised) |
|---|---|---|
| `OFF-011` | Revise | When a branch other than `main` is pushed and its typecheck, unit tests, spec check and browser tests pass, the pipeline SHALL deploy it to the `dev` stage and then run the live-site check against the dev address. |
| `OFF-012` | Revise | When `main` changes and its typecheck, unit tests, spec check and browser tests pass, the pipeline SHALL deploy it to the `production` stage and then run the live-site check against the production address. |

Every spec line in the project also changes form, from `` - `[x]` **ID** `` to `- [x] **ID**`, with its text and status unchanged.

### Tests

| File | Action | Specs covered |
|---|---|---|
| `e2e/analytics.spec.ts` | Change | `ANA-010`: a new test that a browser test cannot reach the tracker |
| `e2e/live.spec.ts` | Change | `OFF-011`, `OFF-012`: cited on the check that proves the deploy; the test itself is unchanged |

### Code

| File | Action | What changes |
|---|---|---|
| `.github/workflows/ci.yml` | Change | Produced from the contract's template: adds the spec check and an explicit build, and allows the test job 25 minutes instead of 20 |
| `scripts/check-specs.mjs` | Add | The spec check, the same script folding-app uses |
| `package.json` | Change | The `check:specs` command; no dependency changes |

### Other

- `AGENTS.md`: takes over from `CLAUDE.md`, which becomes a link to it. The Change Orders section is the contract's, "process ZZF-NN" goes, since the factory takes tickets, and the spec check is declared.
- `docs/development-log.md`: the commands are in `AGENTS.md`.
- `.github/CODEOWNERS`: new; the requester owns every path.
- `docs/change-orders/TEMPLATE.md`: gains the Must-Stop Areas section.
- `docs/change-orders/README.md`: the approval, work and outcome steps, and this row.

## Cross-Segment Effects

Every node's spec file changes form, and none changes meaning. `analytics` gains a test for a spec it already had.

## Decisions Needed

None.

## Must-Stop Areas

- deploy-settings
- aws-cost

## Risks and Edge Cases

- **The workflow now has one source.** `.github/workflows/ci.yml` must match the factory's rendered template, so it is changed in the factory from now on.
- **The new process needs the factory to be working.** Once this merges, `AGENTS.md` sends every change through the factory, which cannot start a run until its GitHub App exists. Until then a change has to be made by hand on the requester's word.
- **`CODEOWNERS` enforces nothing yet.** It takes effect when `main` is protected. Protecting `main` before the factory opens its pull requests under its own identity would leave the requester unable to merge, because GitHub does not let an author approve their own pull request.
- **The dev-check question goes.** It is replaced by the factory's own question, which names the commit and accepts only an explicit approve.

## Verification

- Typecheck, unit tests, the spec check and the browser tests pass in the pipeline, and the live-site check passes on dev.
- The factory's conformance check, run against this branch, reports only that `main` is not protected.
- On dev, the app looks and behaves as before.

---

## Outcome

Written before the requester's check on dev.

### Predicted vs Actual

| Level | Predicted | Actual | Notes |
|---|---|---|---|
| HLD | 1 change | 1 change | |
| LLDs | 1 section | 1 section | |
| Specs | +0 ~2 −0 | +0 ~2 −0 | 153 lines also change form |
| Tests | 2 files | 2 files | |
| Code | 3 files | 3 files | |

### Surprises

- **The spec check found nothing at first,** because this project wrote its spec lines in a form no script read. The factory's gate reads them the same way, so it would have missed every spec change here. The lines now have the standard form, and the factory's conformance check reports any that do not.
- **Three implemented specs had no test citing them:** `ANA-010`, `OFF-011` and `OFF-012`. This was found while preparing the change, so the prediction already includes it.

### Commits

One commit on this branch.

### Measurements

| | |
|---|---|
| Tests before → after | unit 358 → 358, browser +1 |
| Deployed | dev on push; production on merge |

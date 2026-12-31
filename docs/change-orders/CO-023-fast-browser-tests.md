# CO-023: The time of the browser tests, and the rules that keep them fast

| | |
|---|---|
| Type | Minor fix |
| Status | Done |
| Requested | 2026-12-30 |
| Approved | 2026-12-30 |
| Completed | 2026-12-30 |
| Ticket | ZZF-215 |

## Request

"The software factory's contract has changed, and learn-mandalorian no longer follows it, so no other ticket can start. What the conformance check found: AGENTS.md does not carry the contract's rules for fast browser tests; .github/workflows/ci.yml differs from the contract's workflow." The ticket also quotes two of the contract's requirements that a script cannot judge: CON-047, the test of saved data, and CON-048, an address and a name for every stage.

## Intent

This project follows the factory's contract again, so that other tickets can start. Each run on GitHub now says how long the browser tests took and warns, with the slowest tests, when they took more than 7 minutes. Whoever builds a change here finds the rules for fast tests in `AGENTS.md`. The rule that names a ticket's site stands once in the workflow, for the deploy and the removal alike. The app itself does not change.

## Predicted Impact

### HLD

None.

### LLDs

| Component | Section | Change |
|---|---|---|
| `offline` | Deploy pipeline | One sentence: the tests' job also writes down how long the browser tests took and warns when that is over the limit set in the workflow, and this never stops a deploy |

### Specs

None. The limit, the warning and the one rule for a site's name are the contract's (CON-049, CON-042 and CON-046 in the factory's repository). `OFF-011` and `OFF-015` stay true as they are written.

### Tests

| File | Action | Specs covered |
|---|---|---|
| `deploy/hosting.test.ts` | Change | `OFF-011`, `OFF-015`: the test runs the workflow's own rule for a site's name on the names of branches. The pattern now stands once at the top of the workflow, so the test reads it there and hands it to both rules, as GitHub does. What it expects of each branch name stays the same |

### Code

| File | Action | What changes |
|---|---|---|
| `.github/workflows/ci.yml` | Change | The contract's workflow, unchanged, with this app's two addresses |

### Other

- `AGENTS.md`: the contract's section "Fast browser tests", unchanged, before "LID Tooling".
- `docs/change-orders/README.md`: this change order's row in the index.

## Cross-Segment Effects

None.

## Decisions Needed

None.

## Must-Stop Areas

- deploy-settings
- aws-cost

## Risks and Edge Cases

- **The rules are written down before the app follows all of them.** The browser tests already run side by side within a file. The number of tests at a time is not set in `playwright.config.ts`, so Playwright chooses it. Making them faster is left to a ticket of its own, so that this app is free for other tickets soon. The rules hold for every change from now on.
- **A run can show a warning although nothing is broken.** GitHub's speed varies. This app's tests have been over the limit in some runs, so the warning can be expected from the first day. The warning never fails the job or stops a deploy.
- **The unit test of the site's name stops working with the new workflow.** It runs the rule without the pattern that now stands apart from it. It is changed with it, and has to fail if the pattern is wrong or if the removal gets a rule of its own again.
- **A mistake in the rule for a site's name could leave a ticket's site up, or remove the wrong one.** The pattern is the same as before, only moved. A name it accepts always holds a number, so it can never be `production` or `dev`. The first removal by the new workflow is that of this ticket's own site.
- **CON-047 and CON-048** were met by an earlier change order and nothing here touches them: what the app saves, its addresses and its names stay as they are.
- **AWS cost.** Nothing is added. This ticket gets a temporary site, as every ticket does.
- **Going back.** Undoing this change brings the old workflow back, and then no other ticket can start here until this change is made again or the factory's contract goes back too.

## Verification

- The factory's conformance check, run on this branch's files, finds nothing.
- `deploy/hosting.test.ts` fails with the new workflow before it is changed and passes after. Two deliberate faults, not committed, each make it fail: a pattern without its ending, and a different pattern in the removal alone.
- Typecheck, unit tests, the spec check, the build and the browser tests pass in the pipeline, and so does the live-site check on the ticket's site.
- The log of this ticket's run on GitHub holds the line that begins with `factory-browser-tests`, with a number of tests and a time. If the time is over 7 minutes, the page of the run shows the warning with the slowest tests.
- On the ticket's site the app looks and works as on the live site, apart from the ticket's name.
- After the merge the live site works as before, and the ticket's site no longer opens once its branch is deleted.

---

## Outcome

Written before the requester's check on the ticket's site.

### Predicted vs Actual

| Level | Predicted | Actual | Notes |
|---|---|---|---|
| HLD | none | none | |
| LLDs | 1 section | 1 section | |
| Specs | +0 ~0 −0 | +0 ~0 −0 | |
| Tests | 1 file | 1 file | |
| Code | 1 file | 1 file | |

### Checks

- The unit test of the site's name failed with the old workflow after it was changed, and passes with the new one.
- Three deliberate faults, not committed, each make it fail: the pattern without its ending, a different pattern in the removal, and the same pattern written out in the removal again.
- The new step that reports the time was run on this Mac on the report of a real browser test of this app, once within a limit and once over it.
- The factory's conformance check, run on this branch's files, finds nothing.

### Surprises

- An identical pattern written out in the removal again would have passed a test that only compares results. The test therefore also asks that both rules use the shared pattern.
- The workflow warns as well when the tests were cut off, left no report or did not run. The sentence in the design says so.
- A device that has opened the ticket's site keeps its own copy, so whether the site is gone is looked at in a browser that never opened it.

### Commits

One commit on this branch after the change order's.

### Measurements

| | |
|---|---|
| Tests before → after | unit 378 → 378, browser unchanged |
| Lines changed | +59 −3 (workflow), +7 −2 (tests), +12 −0 (design and instructions) |
| Deployed | the ticket's own site on push; production on merge |

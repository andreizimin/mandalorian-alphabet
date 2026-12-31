# Change Orders

Every change to the app, whether feature, bug or minor fix, starts as a change order: a document that predicts, before any work begins, everything the change will touch along the arrow of intent (HLD → LLDs → specs → tests → code). Once the change is done, its Outcome section records what was actually touched, so each change shows how well intent predicted code.

## How a Change Flows

1. **Request.** The change is described in conversation or as a Linear ticket.
2. **Change order.** A new `CO-NNN-short-slug.md` is written from [TEMPLATE.md](TEMPLATE.md) with status *Proposed*: the predicted impact at every level, cross-segment effects, decisions needed, risks and the verification plan. No design doc, spec, test or code changes before this.
3. **Approval.** The requester reviews the change order, answers its open decisions and approves its commit on the pull request. Status becomes *Approved* (or *Rejected*, and the file stays as a record).
4. **Work.** The change walks the LID arrow as declared, on its own branch. If it needs a spec, a design doc or a file the change order does not declare, the change order is amended and approved again.
5. **Outcome.** The Outcome section is filled in: predicted vs actual at each level, surprises, commits and measurements. Status becomes *Done* when the pull request merges, and the row below is updated.

## Numbering

`CO-001`, `CO-002`, and so on, never reused. The slug is a few lowercase words, for example `CO-004-streak-counter.md`.

## Index

| ID | Title | Type | Status | Specs predicted | Specs actual |
|---|---|---|---|---|---|
| [CO-001](CO-001-highlight-newest-letter.md) | Highlight the newest letter | Feature | Done | +5 | +5 (1 reworded) |
| [CO-002](CO-002-feedback-button.md) | Feedback button in the top bar ([ZZF-56](https://linear.app/zizify-workshop/issue/ZZF-56)) | Feature | Done | +5 ~1–2 | +5 ~1 |
| [CO-003](CO-003-stale-feedback-widget.md) | Stale cached feedback widget breaks the Feedback button ([ZZF-61](https://linear.app/zizify-workshop/issue/ZZF-61)) | Bug | Done | +1 ~1 | +1 ~1 |
| [CO-004](CO-004-dev-environment.md) | Dev environment and branch flow ([ZZF-62](https://linear.app/zizify-workshop/issue/ZZF-62)) | Feature | Done | +2–3 ~1 | +2 ~2 |
| [CO-005](CO-005-faster-updates.md) | Keep offline, with faster updates ([ZZF-65](https://linear.app/zizify-workshop/issue/ZZF-65)) | Feature | Done | +2 ~1 | +2 ~1 |
| [CO-006](CO-006-ci-cd.md) | CI/CD with one manual step ([ZZF-66](https://linear.app/zizify-workshop/issue/ZZF-66)) | Feature | Done | +3 | +3 |
| [CO-007](CO-007-dark-light-mode.md) | Dark and light mode ([ZZF-67](https://linear.app/zizify-workshop/issue/ZZF-67)) | Feature | Done | +2 ~4 | +2 ~4 |
| [CO-008](CO-008-x-ray.md) | X-ray: the English under the glyphs ([ZZF-68](https://linear.app/zizify-workshop/issue/ZZF-68)) | Feature | Done | +1 ~1 (first proposal +5 ~1) | +2 ~1 (selection X-ray added after the dev check) |
| [CO-009](CO-009-intro-terminal.md) | Intro terminal ([ZZF-69](https://linear.app/zizify-workshop/issue/ZZF-69)) | Feature | Done | +8 ~1 | +8 ~1 (2 revised after the dev check) |
| [CO-010](CO-010-intro-tap-to-continue.md) | Intro paragraphs appear on tap ([ZZF-70](https://linear.app/zizify-workshop/issue/ZZF-70)) | Minor fix | Done | +1 ~2 | +1 ~2 |
| [CO-011](CO-011-console-look.md) | The console look ([ZZF-71](https://linear.app/zizify-workshop/issue/ZZF-71)) | Feature | Done | +2 ~2 | +2 ~2 |
| [CO-012](CO-012-umami-analytics.md) | Umami analytics and a Suggest-a-feature link | Feature | Done | +10 ~2 | +11 ~3 (FEED-006 revised after the dev check) |
| [CO-013](CO-013-help-button.md) | Help button ([ZZF-74](https://linear.app/zizify-workshop/issue/ZZF-74)) | Feature | Done | +5 ~2 | +5 ~2 |
| [CO-014](CO-014-dev-check-question.md) | Explicit dev-check question before merging | Minor fix | Done | 0 | 0 |
| [CO-015](CO-015-vendor-lid-skill.md) | Vendor the linked-intent-dev skill into the repository (LID v1.4.2, with the 1.3 → 1.4 migration) | Minor fix | Done | 0 | 0 |
| [CO-016](CO-016-help-audit-fixes.md) | Help panel audit fixes (follows ZZF-74) | Minor fix | Done | +6 ~5 | +8 ~6 |
| [CO-017](CO-017-top-bar-six-keys.md) | Top bar of six keys ([ZZF-78](https://linear.app/zizify-workshop/issue/ZZF-78)) | Feature | Done | +2 ~5 | +7 ~5 (5 added at the edge audit) |
| [CO-018](CO-018-factory-contract.md) | Follow the software factory's contract | Minor fix | Done | ~2 | ~2 |
| [CO-019](CO-019-one-feedback-button.md) | One Feedback button ([ZZF-79](https://linear.app/zizify-workshop/issue/ZZF-79)) | Bug | Done | ~3 −2 | ~3 −2 |
| [CO-020](CO-020-accented-letters.md) | Accented letters become glyphs ([ZZF-101](https://linear.app/zizify-workshop/issue/ZZF-101)) | Minor fix | Done | +1 ~2 | +1 ~2 |
| [CO-021](CO-021-contract-ticket-sites.md) | A site per ticket, and a test of saved data ([ZZF-203](https://linear.app/zizify-workshop/issue/ZZF-203)) | Minor fix | Done | +4 ~3 | +4 ~3 |
| [CO-022](CO-022-intro-flicker.md) | The intro terminal flickers as it powers up ([ZZF-102](https://linear.app/zizify-workshop/issue/ZZF-102)) | Minor fix | Done | +4 ~3 | +4 ~3 |
| [CO-023](CO-023-fast-browser-tests.md) | The time of the browser tests, and the rules that keep them fast ([ZZF-215](https://linear.app/zizify-workshop/issue/ZZF-215)) | Minor fix | Done | none | none |
| [CO-024](CO-024-faster-browser-tests.md) | Browser tests well under the 7-minute limit ([ZZF-219](https://linear.app/zizify-workshop/issue/ZZF-219)) | Minor fix | Done | none | none |

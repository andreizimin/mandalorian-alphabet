# CO-019: One Feedback button

| | |
|---|---|
| Type | Bug |
| Status | Done |
| Requested | 2026-11-11 |
| Approved | 2026-12-27 |
| Completed | 2026-12-27 |
| Ticket | [ZZF-79](https://linear.app/zizify-workshop/issue/ZZF-79) |

## Request

"Feedback and Suggest a feature are the same thing - need only one" (filed through the feedback widget on dev, at 819 × 771 px, on the reader page `/`).

## Intent

The reader controls offer two buttons, Feedback and Suggest a feature, that open the same form with the same choice preselected, so a learner has to wonder what the difference is. Only Feedback should remain, where it is today, serving both bug reports and ideas. The app does what `FEED-006` asks for, so no spec is violated: the intent itself changes, and `FEED-006` is removed.

## Predicted Impact

The prediction follows the answers recorded under Decisions Needed.

### HLD

Key Decisions, Analytics entry only: "suggestion link tapped" leaves the list of reported events. The Feedback entry already describes a single Feedback button and stays as it is. Tenets and goals are unaffected.

### LLDs

| Component | Section | Change |
|---|---|---|
| `feedback` | Suggesting a Feature | Section removed |
| `feedback` | Decisions & Alternatives | The "Suggestion channel" row now records one Feedback button for bugs and ideas as the choice, and a second Suggest a feature key as a rejected alternative, because two names for one form make the learner look for a difference that is not there |
| `layout` | Breakpoints | Suggest a feature leaves both rows |
| `layout` | Reader Controls | Suggest a feature leaves the list of controls, the contents of the menu at both widths and the keys that close it; its own bullet is removed |
| `help` | Content | The entry "Feedback and Suggest a feature" becomes "Feedback", with the same explanation |
| `analytics` | Context and Design Philosophy | The suggestion link leaves the list of what the events cover |
| `analytics` | Events | The `mando_suggest_feature_click` row is removed |
| `analytics` | Decisions & Alternatives | The event set is four core-loop events |

### Specs

| ID | Action | Text (new or revised) |
|---|---|---|
| `FEED-006` | Delete | Was: The system SHALL show a Suggest a feature key among the reader controls that opens the shared feedback form, and SHALL disable it whenever the Feedback button is disabled. |
| `ANA-007` | Delete | Was: When the learner taps Suggest a feature, the system SHALL report `mando_suggest_feature_click`. |
| `LAYOUT-002` | Revise | While the viewport is under 600 px wide, the system SHALL show a bottom bar with the back page-turn button, Next letter, Quiz, a menu button and the forward page-turn button, and SHALL place Step back, Reset, Legend, Library, text size and appearance in a menu sheet opened from that bar. |
| `LAYOUT-003` | Revise | While the viewport is 600 px or wider, the system SHALL show a top bar of exactly six keys, in this order: Next letter, Quiz, Legend, Library, Help and a menu key; SHALL place Step back, Reset, text size, appearance and Feedback in a menu opened from that key; and SHALL place only the page-turn buttons in the bottom bar. |
| `LAYOUT-014` | Revise | When the learner chooses Step back, Legend, Library or Feedback in the menu, confirms Reset in it, or taps outside it, the system SHALL close the menu, at every width; the text-size and appearance buttons SHALL leave it open so the result can be seen and stepped repeatedly. |

Net: 3 revised, 2 deleted. The deleted IDs are not reused.

Unchanged, and checked against the change: `FEED-001` to `FEED-005`, `LAYOUT-016` (where Feedback sits), `HELP-001` (Help explains each reader control), `ANA-002` to `ANA-006` and `ANA-008`.

### Tests

| File | Action | Specs covered |
|---|---|---|
| `src/layout/ReaderChrome.test.tsx` | Change | `LAYOUT-002`, `LAYOUT-003` (the exact contents of the menu at each width, without Suggest a feature), `LAYOUT-014`, `LAYOUT-016`, `FEED-003` |
| `src/analytics/analytics.test.tsx` | Change | The Suggest a feature tests are removed with `FEED-006` and `ANA-007` |
| `src/help/HelpPanel.test.tsx` | Change | `HELP-001` (Help names every remaining control, and no longer names Suggest a feature) |
| `e2e/layout.spec.ts` | Change | `LAYOUT-002`, `LAYOUT-003`, `LAYOUT-016` (every control in exactly one place, and no Suggest a feature key at any width) |
| `e2e/feedback.spec.ts` | Change | `LAYOUT-016` (Feedback's look in the menu is compared with another key beside it) |
| `e2e/analytics.spec.ts` | Change | The Suggest a feature test is removed with `FEED-006` and `ANA-007` |

### Code

| File | Action | What changes |
|---|---|---|
| `src/feedback/SuggestButton.tsx` | Delete | The button and its event |
| `src/layout/ReaderChrome.tsx` | Change | The menu no longer shows Suggest a feature at either width |
| `src/analytics/analytics.ts` | Change | `suggest_feature_click` leaves the list of events |
| `src/help/helpText.ts` | Change | The last entry is named "Feedback" |

### Other

- `docs/user-flow.md`: section 9 (what the menu holds on an iPad) and section 10b (sending feedback, and the milestones reported) no longer mention Suggest a feature.
- No change to dependencies, assets, hosting or deploy.

## Cross-Segment Effects

- **layout:** the menu loses one key at every width. On phones the menu then has no way into the feedback form; Feedback stays in view on the title line there.
- **help:** the Help panel has one name fewer to explain.
- **analytics:** one event stops. Past counts stay in the dashboard, and no other event changes.

## Decisions Needed

Both answered on 2026-12-27, each with the recommended option.

1. **`FEED-006` requires the second button. Go ahead against it, and which button stays?** *Answer (recommended):* go ahead and keep Feedback, where it is today. *Alternatives:* keep Suggest a feature; reject the ticket.
2. **Taps on Suggest a feature are counted in analytics and taps on Feedback are not. What happens to the count?** *Answer (recommended):* stop counting; each message sent already arrives as a Linear ticket. *Alternative:* count taps on the remaining button.

## Must-Stop Areas

None

## Risks and Edge Cases

- **Fewer ideas offered.** "Feedback" invites ideas less plainly than "Suggest a feature". The form still opens with Feature preselected, and Help still says the button is for "what is wrong or what you would like".
- **A leftover mention.** The name appears in the menu, Help, design docs and tests. A search for "Suggest a feature" and `suggest_feature` outside the change orders must find only the rejected alternative in the `feedback` design, the tests that assert its absence, and the saved copy of the old widget in `e2e/fixtures/feedback-widget-1.0.0.js`, which is not ours to edit.
- **Offline.** The reason "Feedback needs a connection" already belongs to the Feedback button, so nothing is lost with the other one.

## Verification

- Unit tests: the menu's exact contents at both widths, Help's list of controls.
- Browser tests at iPhone, iPad and laptop sizes: each control in exactly one place, no Suggest a feature key, and Feedback still opens the form.
- Typecheck and the coherence check (`npm run check:specs`), which fails if anything still cites a deleted spec.
- On dev: on a phone, Feedback at the top right opens the form and the ⋯ menu has no Suggest a feature; on an iPad or laptop, the ⋯ menu has Feedback only.
- Production deploy follows the merge.

---

## Outcome

Written before the requester's dev check.

### Predicted vs Actual

| Level | Predicted | Actual | Notes |
|---|---|---|---|
| HLD | 1 change | 1 change | |
| LLDs | 8 sections in 4 components | 9 sections in 4 components | `layout`'s Decisions & Alternatives also changed: its rationale counted "a bar of twelve keys", now eleven |
| Specs | ~3 −2 | ~3 −2 | |
| Tests | 6 files | 6 files | |
| Code | 4 files | 4 files | |
| Other | `docs/user-flow.md` | `docs/user-flow.md` | |

### Surprises

1. **A count that no search for the name finds.** The "twelve keys" in the `layout` rationale included Suggest a feature without naming it. The architect's review found it before the approval, and it was corrected during the build.

### Commits

| Hash | Message |
|---|---|
| `09d43e5` | CO-019: One Feedback button (the change order) |
| (this commit) | CO-019: One Feedback button |

### Measurements

| | |
|---|---|
| Tests before → after | unit 358 → 353, browser 170 → 167 (155 passed, 12 skipped by design) |
| Lines changed | +5 −33 (code), +12 −60 (tests), +17 −28 (docs, without this change order) |
| Agent time | about 5 minutes from the ticket to the finished build, reviews included |
| Deployed | Pending the dev check |

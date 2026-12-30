---
parent: high-level-design
prefix: PERS
---

# Persistence

## Context and Design Philosophy

All learner state lives on the device. Storage can be unavailable, cleared or corrupted, so the app must degrade gracefully rather than fail, and it must never silently throw away progress it could have kept.

## Storage

- **localStorage** for every slice, under versioned keys: progress (`script-ramp:v1:progress`: learned letters, peek counts, quiz rings, hint and welcome flags), content (`script-ramp:v1:content`: current passage, positions, pasted passages) and settings (`script-ramp:v1:settings`). The `content` segment caps each paste at 100,000 characters, which keeps pasted text well inside the roughly 5 MB localStorage budget.
- **One way to save.** The three slices, and the backup copy each can leave behind (see **Unreadable data**), are everything the app keeps for the learner. Their keys are in one list and one function writes them; the list is what lets a test know everything that can be lost. Two writes stay outside it because they hold nothing of the learner's: the probe that checks whether storage works, removed at once, and the update module's reload guard (see `offline`), which lives in session storage.
- Every storage access is wrapped so a thrown error becomes a handled state, never a crash.

Each segment owns the shape of its own state; persistence stores and restores it as an opaque **slice** under its own key and validates it with the owning segment's validator. Progress is the first slice; settings and pasted passages join when `layout` and `content` are built.

## Saving and Restoring

- **When:** a slice is written immediately after every change to it. Changes are small and rare (a tap, a page turn), so there is nothing to batch.
- **Startup:** the app checks once whether storage works by writing and removing a probe key. If it fails, the app runs on in-memory state and shows a banner that progress will not be saved.
- **Unreadable data:** if a stored slice fails to parse or validate (corruption, or a version this build does not know), the app starts that slice fresh, copies the raw value to a backup key (`script-ramp:v1:progress:unreadable`) so it is not lost, and shows a one-time notice. The app never reads or changes a backup copy; it is there to be recovered by hand.
- **Data from earlier versions:** learners have progress saved by every version so far, and a change that breaks it shows nowhere else, because a ticket's own site starts empty. A standing browser test (`e2e/saved-data.spec.ts`) therefore opens the app on files that earlier versions wrote (`e2e/saved-data/`). It checks that the letters, the passage and position, the pasted passages, the text size and the appearance are what that version showed, that the next change to each slice saves everything else in it again, and that backup copies stay as they were. The test also fails while a key, letter, bundled passage, appearance or hint the app can save, or the smallest or largest text size, is in none of the files. So a change to what the app saves adds a file, written by the changed version from made-up reading. A file already there is never edited or removed, since progress like it is still on learners' devices; if a value is dropped or converted on purpose, the test names it and the change order that decided it.

## Export and Import

An export is one JSON file named `script-ramp-YYYY-MM-DD.json`:

```json
{ "app": "script-ramp", "version": 1, "exportedAt": "2026-10-10T18:00:00Z", "progress": { ... } }
```

Settings and pasted passages are added as fields when their segments exist. The font ships with the app and is never part of an export.

A file is a **valid export** when it parses as JSON, `app` is `"script-ramp"`, `version` is one this build knows, and every slice present passes its owning segment's validator. For progress that means: `learned` is a list of distinct letters a–z; peek counts are non-negative integers keyed by learned letters; each quiz ring holds at most 5 booleans; flags are booleans.

Importing a valid export asks for confirmation, then replaces the current state and saves it. Importing anything else changes nothing and shows an error that says the file is not a Script Ramp export.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Sync | Manual JSON export/import | Cloud sync | No backend in v1 (HLD option B) |
| Slice ownership | Each segment owns its state shape and validator | One central schema in persistence | Keeps the state shape next to the logic that uses it; persistence stays a thin, reusable layer |
| Unreadable data | Start fresh, keep a backup copy, tell the learner | Refuse to start; silently start fresh | Refusing strands the learner; silent reset loses progress with no explanation and no way back |
| Storage engine | localStorage for every slice | IndexedDB for pasted passages | One synchronous save path for all slices; with the paste cap, pasted text never approaches the localStorage budget, so IndexedDB's extra room would cost asynchronous startup for nothing |
| Keeping old progress safe | A test that opens files written by earlier versions, on every push | Trying each change on one lasting site with old progress on it; converting each older format to the newest on opening | A lasting site takes one change at a time and shows only what its last visitor saved; the formats have only ever grown, so a conversion would have nothing to do yet |
| Write timing | Write on every change | Debounced or on page hide | Changes are small and infrequent; a write on every change cannot lose the last tap when iOS kills a backgrounded tab |
| Import confirmation | In-app confirm step | Browser `confirm()` dialog | Matches the reset confirmation and works in installed Home Screen apps |

## Open Questions & Future Decisions

### Deferred
1. Prompt Home Screen install on first visit to reduce iOS storage eviction.
2. Migrating a `version: 1` slice when a later build changes a state shape. Until then an unknown version is treated as unreadable.

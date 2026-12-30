# Persistence Specs

**LLD**: docs/intent/persistence/persistence-design.md

Status markers: `[x]` implemented · `[ ]` active gap · `[D]` deferred

---

## State

- [x] **PERS-001**: The system SHALL persist progress (learned set, peek counts, per-letter quiz rings, hint dismissals and whether the welcome card was seen), settings, current passage and position across reloads.
- [x] **PERS-005**: When a persisted slice of learner state changes, the system SHALL write it to on-device storage immediately.
- [x] **PERS-004**: If storage is unavailable, then the system SHALL run with in-memory state and show a banner that progress will not be saved.
- [x] **PERS-006**: If a stored slice cannot be parsed or fails validation, then the system SHALL start that slice fresh, keep the raw stored value under a backup key, and show a one-time notice that saved progress could not be read.
- [x] **PERS-008**: The system SHALL write everything it keeps for the learner on the device under a key from one list and through one function, and no other code of the app SHALL write to on-device storage, except the check that storage works (PERS-004), which removes what it writes, and the update module's reload guard (OFF-009), which lives in session storage and holds nothing of the learner's.
- [x] **PERS-009**: When the app opens on a device that holds data saved by an earlier version, the system SHALL show the learned letters in their order, the passage last read at its saved position, every pasted passage with its full text, the text size and the appearance as that version saved them; when the learner then makes a change, the system SHALL save every value that this change does not concern as it was; and the system SHALL leave a backup copy of unreadable data (PERS-006) as it was.

## Export and Import

- [x] **PERS-002**: When the learner exports, the system SHALL download one JSON file named `script-ramp-YYYY-MM-DD.json` containing the app id, a format version, the export time and all learner state (progress, settings, current passage and position, pasted passages).
- [x] **PERS-003**: When the learner imports a valid export (app id `script-ramp`, a known format version, every slice passing its owning segment's validation), the system SHALL ask for confirmation and then replace and save the current state.
- [x] **PERS-007**: If the learner imports a file that is not a valid export, then the system SHALL leave current state unchanged and show an error that the file is not a Script Ramp export.

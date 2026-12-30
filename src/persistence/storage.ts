const KEY_PREFIX = 'script-ramp:v1:';
const PROBE_KEY = `${KEY_PREFIX}probe`;

/** The key of each slice of learner state. */
export const SLICE_KEYS = {
  progress: `${KEY_PREFIX}progress`,
  content: `${KEY_PREFIX}content`,
  settings: `${KEY_PREFIX}settings`,
} as const;
export type SliceKey = (typeof SLICE_KEYS)[keyof typeof SLICE_KEYS];

/** Where a slice's raw value is kept when it could not be read (PERS-006). */
const backupKey = (key: SliceKey) => `${key}:unreadable` as const;
export type SavedKey = SliceKey | ReturnType<typeof backupKey>;

/** Every key the app keeps learner data under. */
export const SAVED_KEYS: readonly SavedKey[] = Object.values(SLICE_KEYS).flatMap((key) => [key, backupKey(key)]);

/** The subset of the Web Storage API persistence uses. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** A piece of learner state owned by one segment, stored under its own key. */
export interface Slice<T> {
  key: SliceKey;
  initial: T;
  validate(value: unknown): value is T;
}

export interface Loaded<T> {
  value: T;
  /** True when something was stored but could not be read; it was backed up. */
  unreadable: boolean;
}

/** Local storage, looked up lazily so a browser that throws on access is handled like any failed call. */
export const localStore: KeyValueStore = {
  getItem: (k) => window.localStorage.getItem(k),
  setItem: (k, v) => window.localStorage.setItem(k, v),
  removeItem: (k) => window.localStorage.removeItem(k),
};

// @spec PERS-004
export function probeStorage(store: KeyValueStore): boolean {
  try {
    store.setItem(PROBE_KEY, '1');
    store.removeItem(PROBE_KEY);
    return true;
  } catch {
    return false;
  }
}

/** The one place learner data is written. Returns false when the browser refuses the write. */
// @spec PERS-008
function write(store: KeyValueStore, key: SavedKey, raw: string): boolean {
  try {
    store.setItem(key, raw);
    return true;
  } catch {
    return false;
  }
}

// @spec PERS-005
export function saveSlice<T>(store: KeyValueStore, slice: Slice<T>, value: T): boolean {
  return write(store, slice.key, JSON.stringify(value));
}

// @spec PERS-001, PERS-006, PERS-009
export function loadSlice<T>(store: KeyValueStore, slice: Slice<T>): Loaded<T> {
  let raw: string | null;
  try {
    raw = store.getItem(slice.key);
  } catch {
    return { value: slice.initial, unreadable: false };
  }
  if (raw === null) return { value: slice.initial, unreadable: false };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (slice.validate(parsed)) return { value: parsed, unreadable: false };
  } catch {
    // fall through to backup
  }
  write(store, backupKey(slice.key), raw); // best effort: a refused backup does not stop the app
  return { value: slice.initial, unreadable: true };
}

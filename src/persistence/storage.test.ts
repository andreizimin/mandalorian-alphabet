import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CONTENT_KEY, contentSlice } from './contentSlice';
import { PROGRESS_KEY, progressSlice } from './progressSlice';
import { SETTINGS_KEY, settingsSlice } from './settingsSlice';
import { SAVED_KEYS, loadSlice, probeStorage, saveSlice, type Slice } from './storage';
import { brokenStore, memoryStore } from './testStores';

interface Counter {
  n: number;
}

const counter: Slice<Counter> = {
  key: PROGRESS_KEY,
  initial: { n: 0 },
  validate: (v: unknown): v is Counter =>
    typeof v === 'object' && v !== null && typeof (v as Counter).n === 'number',
};

describe('probeStorage', () => {
  // @spec PERS-004
  it('reports working storage and leaves no probe key behind', () => {
    const store = memoryStore();
    expect(probeStorage(store)).toBe(true);
    expect(store.data.size).toBe(0);
  });

  // @spec PERS-004
  it('reports unavailable storage without throwing', () => {
    expect(probeStorage(brokenStore())).toBe(false);
  });
});

describe('saveSlice and loadSlice', () => {
  // @spec PERS-001, PERS-005
  it('writes a slice as JSON under its key and reads it back', () => {
    const store = memoryStore();

    expect(saveSlice(store, counter, { n: 3 })).toBe(true);

    expect(JSON.parse(store.getItem(counter.key)!)).toEqual({ n: 3 });
    expect(loadSlice(store, counter)).toEqual({ value: { n: 3 }, unreadable: false });
  });

  // @spec PERS-001
  it('returns the initial value when nothing is stored', () => {
    expect(loadSlice(memoryStore(), counter)).toEqual({ value: { n: 0 }, unreadable: false });
  });

  // @spec PERS-004
  it('reports a failed write instead of throwing', () => {
    expect(saveSlice(brokenStore(), counter, { n: 1 })).toBe(false);
  });

  // @spec PERS-006
  it('starts fresh and backs up the raw value when stored data is not JSON', () => {
    const store = memoryStore({ [counter.key]: '{not json' });

    expect(loadSlice(store, counter)).toEqual({ value: { n: 0 }, unreadable: true });
    expect(store.getItem(`${counter.key}:unreadable`)).toBe('{not json');
  });

  // @spec PERS-006
  it('starts fresh and backs up the raw value when stored data fails validation', () => {
    const store = memoryStore({ [counter.key]: '{"n":"three"}' });

    expect(loadSlice(store, counter)).toEqual({ value: { n: 0 }, unreadable: true });
    expect(store.getItem(`${counter.key}:unreadable`)).toBe('{"n":"three"}');
  });
});

describe('one way to save', () => {
  // @spec PERS-008
  it('writes every slice, and the copy of one that cannot be read, under a key from the one list', () => {
    const store = memoryStore({ [PROGRESS_KEY]: '{', [CONTENT_KEY]: '{', [SETTINGS_KEY]: '{' });
    loadSlice(store, progressSlice);
    loadSlice(store, contentSlice);
    loadSlice(store, settingsSlice);
    saveSlice(store, progressSlice, progressSlice.initial);
    saveSlice(store, contentSlice, contentSlice.initial);
    saveSlice(store, settingsSlice, settingsSlice.initial);
    expect([...store.data.keys()].sort()).toEqual([...SAVED_KEYS].sort());
  });

  // @spec PERS-008
  it('keeps the keys that learners already have data under', () => {
    expect([...SAVED_KEYS].sort()).toEqual([
      'script-ramp:v1:content',
      'script-ramp:v1:content:unreadable',
      'script-ramp:v1:progress',
      'script-ramp:v1:progress:unreadable',
      'script-ramp:v1:settings',
      'script-ramp:v1:settings:unreadable',
    ]);
  });

  // @spec PERS-008
  it('no other code of the app writes to storage', () => {
    const code = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$|^test\/|testStores\.ts$/.test(f))
      .map((f) => ({ file: f, text: readFileSync(join('src', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '') }));
    const where = (pattern: RegExp) => code.flatMap(({ file, text }) => [...text.matchAll(pattern)].map(() => file)).sort();
    // In storage.ts: the browser's storage itself, the check that storage works, and the one function that saves.
    const storage = 'persistence/storage.ts';
    expect(where(/\bsetItem\s*(\?\.)?\s*\((?!key: string)|\[\s*['"`]setItem/g)).toEqual(['offline/updates.ts', storage, storage, storage]);
    expect(where(/\blocalStorage\b/g)).toEqual([storage, storage, storage]);
    expect(where(/\bsessionStorage\b/g)).toEqual(['offline/updates.ts']);
    // Nothing is assigned to a storage, and the app never clears one.
    expect(where(/\b(local|session)Storage\s*(\[|\.\w+\s*=(?!=)|\.clear\b)/g)).toEqual([]);
    expect(where(/\bindexedDB\b|\bdocument\.cookie\b/g)).toEqual([]);
  });
});

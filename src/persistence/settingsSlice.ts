import { initialSettings, validateSettings, type Settings } from '../layout/settings';
import { SLICE_KEYS, type Slice } from './storage';

export const SETTINGS_KEY = SLICE_KEYS.settings;

export const settingsSlice: Slice<Settings> = {
  key: SETTINGS_KEY,
  initial: initialSettings,
  validate: validateSettings,
};

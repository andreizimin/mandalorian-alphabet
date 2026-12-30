import { initialProgress, validateProgress, type ProgressState } from '../progression/progression';
import { SLICE_KEYS, type Slice } from './storage';

export const PROGRESS_KEY = SLICE_KEYS.progress;

export const progressSlice: Slice<ProgressState> = {
  key: PROGRESS_KEY,
  initial: initialProgress,
  validate: validateProgress,
};

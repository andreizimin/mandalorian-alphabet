import { initialContent, validateContent, type ContentState } from '../content/reading';
import { SLICE_KEYS, type Slice } from './storage';

export const CONTENT_KEY = SLICE_KEYS.content;

export const contentSlice: Slice<ContentState> = {
  key: CONTENT_KEY,
  initial: initialContent,
  validate: validateContent,
};

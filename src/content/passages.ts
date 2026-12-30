import callOfTheWild from './bundled/call-of-the-wild.json' with { type: 'json' };
import treasureIsland from './bundled/treasure-island.json' with { type: 'json' };
import warOfTheWorlds from './bundled/war-of-the-worlds.json' with { type: 'json' };
import type { Passage } from './types';

// @spec TEXT-001
export const BUNDLED_PASSAGES: readonly Passage[] = [callOfTheWild, treasureIsland, warOfTheWorlds].map((p) => ({
  ...p,
  source: 'bundled' as const,
}));

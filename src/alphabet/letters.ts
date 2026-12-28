/** A character with the accent marks that follow it, or a mark on its own at the start of a text. */
const CLUSTER = /[^][\u0300-\u036f]*/gu;
const ACCENTED = /^([a-z])[\u0300-\u036f]*$/i;

/** Splits text into characters, each together with its accent marks. Joined again, the parts are the text. */
export function splitLetters(text: string): string[] {
  return text.match(CLUSTER) ?? [];
}

/**
 * Which letter a–z a character stands for, in lower case: its own, or the one
 * under its accents, whether they are part of the character or follow it. Null
 * for everything else.
 */
// @spec READ-005, READ-006
export function letterOf(character: string): string | null {
  return ACCENTED.exec(character.normalize('NFD'))?.[1].toLowerCase() ?? null;
}

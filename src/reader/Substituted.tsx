import type { ReactNode } from 'react';
import { letterOf, splitLetters } from '../alphabet/letters';

function renderWord(word: string, letters: ReadonlySet<string>, highlight: string | undefined, key: number): ReactNode {
  const parts = splitLetters(word).map((ch) => {
    const letter = letterOf(ch);
    return { ch, letter: letter !== null && letters.has(letter) ? letter : null };
  });
  if (parts.every(({ letter }) => letter === null)) return word;

  return (
    <span key={key} role="img" aria-label={word}>
      {parts.map(({ ch, letter }, i) =>
        letter ? (
          <span key={i} className={letter === highlight ? 'g g-new' : 'g'} aria-hidden="true">
            {ch}
          </span>
        ) : (
          ch
        ),
      )}
    </span>
  );
}

/**
 * Renders text with the given letters drawn in the Mandalorian font. The DOM
 * text stays Latin with its original case and accents; both cases of a letter get
 * a glyph, with or without accents.
 * The optional highlight letter's glyphs get the `g-new` class, which changes
 * color only, so text width (and pagination) is unaffected.
 */
// @spec READ-002, READ-003, READ-005, READ-006, READ-007, READ-009
export function Substituted({
  text,
  letters,
  highlight,
}: {
  text: string;
  letters: ReadonlySet<string>;
  highlight?: string;
}) {
  const parts = text.split(/(\s+)/);
  return <>{parts.map((part, i) => (/^\s*$/.test(part) ? part : renderWord(part, letters, highlight, i)))}</>;
}

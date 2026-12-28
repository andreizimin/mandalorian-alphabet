import { letterOf, splitLetters } from './letters';

describe('letterOf', () => {
  // @spec READ-006
  it('gives the plain lower-case letter for both cases, with or without accents, in both stored forms', () => {
    const forms: [string, string][] = [['e', 'e'], ['E', 'e'], ['é', 'e'], ['É', 'e'], ['ü', 'u'], ['ñ', 'n'], ['Ç', 'c'], ['ệ', 'e'], ['İ', 'i']];
    for (const [ch, letter] of forms) {
      expect(letterOf(ch.normalize('NFC')), ch).toBe(letter);
      expect(letterOf(ch.normalize('NFD')), `${ch} decomposed`).toBe(letter);
    }
    expect(letterOf('q\u0303\u0323')).toBe('q'); // no single-character form exists
  });

  // @spec READ-005
  it('gives nothing for any other character, with or without marks', () => {
    for (const ch of ['ß', 'æ', 'ǽ', 'ø', 'ǿ', 'ł', 'ı', 'д', 'й', 'ε', 'έ', '4', ',', ' ', '\u0301', '😀', '']) {
      expect(letterOf(ch), ch).toBeNull();
    }
  });
});

describe('splitLetters', () => {
  // @spec READ-006
  it('keeps each letter together with its accent marks', () => {
    expect(splitLetters('déjà')).toEqual(['d', 'é', 'j', 'à']);
    expect(splitLetters('déjà'.normalize('NFD'))).toEqual(['d', 'e\u0301', 'j', 'a\u0300']);
    expect(splitLetters('ệ!'.normalize('NFD'))).toEqual(['e\u0323\u0302', '!']);
  });

  // @spec READ-002, READ-005
  it('loses nothing, whatever the text holds', () => {
    const text = '\u0301a 😀\u0308\n\tßé\r x';
    expect(splitLetters(text).join('')).toBe(text);
    expect(splitLetters('')).toEqual([]);
  });
});

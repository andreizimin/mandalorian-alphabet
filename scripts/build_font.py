"""Adds the accented letters to the bundled Mandalorian font (public/fonts/mando-af-regular.woff2).

Usage (needs fonttools and brotli):
    python3 -I scripts/build_font.py public/fonts/mando-af-regular.woff2 public/fonts/mando-af-regular.woff2

The Mandalorian script has no accents. Every character that decomposes to a letter a-z or A-Z and
accent marks (U+0300 to U+036F) is mapped to that letter's glyph, and each mark to a blank glyph of
no width, for text that stores the accent as a character of its own. No existing glyph changes.
The rule is the one in src/alphabet/letters.ts. Running the script on its own result changes nothing.
"""

import re
import sys
import unicodedata

from fontTools.misc.psCharStrings import T2CharString
from fontTools.ttLib import TTFont

MARKS = range(0x0300, 0x0370)
MARK_GLYPH = "blankmark"
MARK_CLASS = 3  # GDEF glyph class for combining marks
ACCENTED = re.compile("([A-Za-z])[\u0300-\u036f]*")


def accented_letters():
    """Maps each accented character to its plain letter."""
    found = {}
    for code in range(0x80, sys.maxunicode + 1):
        match = ACCENTED.fullmatch(unicodedata.normalize("NFD", chr(code)))
        if match:
            found[code] = match[1]
    return found


def add_blank_mark(font):
    if MARK_GLYPH in font.getGlyphOrder():
        return
    top = font["CFF "].cff.topDictIndex[0]
    strings = top.CharStrings
    # A width given in a charstring is relative to nominalWidthX.
    blank = T2CharString(program=[-top.Private.nominalWidthX, "endchar"], private=top.Private, globalSubrs=top.GlobalSubrs)
    strings.charStringsIndex.append(blank)
    strings.charStrings[MARK_GLYPH] = len(strings.charStringsIndex) - 1
    if MARK_GLYPH not in top.charset:
        top.charset.append(MARK_GLYPH)
    font.setGlyphOrder(top.charset)
    font["hmtx"][MARK_GLYPH] = (0, 0)
    font["GDEF"].table.GlyphClassDef.classDefs[MARK_GLYPH] = MARK_CLASS


def main(source, target):
    font = TTFont(source, recalcTimestamp=False)
    letters = font.getBestCmap()
    add_blank_mark(font)
    added = {code: letters[ord(letter)] for code, letter in accented_letters().items()}
    added.update({code: MARK_GLYPH for code in MARKS})
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap.update({code: glyph for code, glyph in added.items() if code <= 0xFFFF})
    font.save(target)
    print(f"{target}: {len(added) - len(MARKS)} accented letters, {len(MARKS)} accent marks")


if __name__ == "__main__":
    main(*sys.argv[1:3])

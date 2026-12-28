# Fonts

## mando-af-regular.woff2

- **Font:** Mando AF Regular, version 002, by AurekFonts. Draws the Mandalorian alphabet as it appears in *The Clone Wars* and *The Mandalorian*.
- **License:** CC0 1.0 (public domain), as stated in the font's own name table. No attribution required; credited here anyway.
- **Source:** `MandoAF/MandoAF-Regular.otf` in https://github.com/AurekFonts/AurekFonts.github.io (SHA-256 of the OTF: `0dc7251354f0141dfbd7a66613d65864ec34f0bd10f07c87577b8a27c797a635`).
- **Conversion:** OTF to WOFF2 with fontTools, no glyph changes.
- **Added:** every accented form of a–z and A–Z is mapped to the plain letter's glyph, and the accent marks U+0300 to U+036F to a blank glyph of no width, by `scripts/build_font.py`. The script changes no existing glyph and gives the same file when run on its own result.
- **SHA-256 of the WOFF2:** `6e63bbfaa92e2dca1db5655c138650b42c66206018605ad1d7034ac189a35827`.

All 26 letters have distinct glyphs, and each capital draws the same shape as its lowercase letter.

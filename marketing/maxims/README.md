# Maxims poster: Kung Fu Legacy

The 15 maxims of Thornton Williams (Moy Don), in Kung Fu Legacy branding.
Text uses Sifu Rafael's revised wording (Dec 2026). Per Sifu Thornton Williams' wish, the title "Grandmaster" is not used.

| File | Use |
|---|---|
| `kung-fu-legacy-maxims-poster-PRINT.pdf` | **Send this to the print shop.** US Letter with 0.125" bleed on all sides (8.75 × 11.25 in), trimmed to 8.5 × 11 in. All text is converted to vector outlines, so nothing reflows or substitutes fonts. |
| `kung-fu-legacy-maxims-poster.pdf` | Screen / email / download version, 8.5 × 11 in, no bleed. |

## Printing instructions
- Print at **100% / actual size**, never "fit to page" or "scale to fit".
- Full bleed, trim to 8.5 × 11 in.
- Matte or satin card stock (100 lb cover or heavier).
- Ask for one printed proof first. The file is RGB, so dark brown and gold can shift slightly when the printer converts to CMYK.

## Editing
`poster-source/` holds the design (HTML + fonts + logos). To change the text, edit the maxims list in `poster.html` / `poster-bleed.html`.
Regenerate with `node pdf.js` / `node pdf-bleed.js` (needs Playwright). To outline the fonts, run:
`gs -dSAFER -dBATCH -dNOPAUSE -sDEVICE=pdfwrite -dNoOutputFonts -dPDFSETTINGS=/prepress -dDownsampleColorImages=false -sOutputFile=out.pdf poster-bleed.pdf`

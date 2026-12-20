#!/usr/bin/env python3
"""Builds vendor/fonts/dos-vga.woff2 for the «MS-DOS 1988» look (css/dos.css, docs/estil-dos.md).

  python3 tools/font-dos/construeix.py "<folder of the pack>/ttf - Px (pixel outline)/PxPlus_IBM_VGA_8x16.ttf"

Source: PxPlus IBM VGA 8x16 from «The Ultimate Oldschool PC Font Pack» by VileR (CC BY-SA 4.0, int10h.org).
What it does: keeps only the characters the app can show (Basic Latin, Latin-1, a few extras) and adds two private-use
glyphs, U+E000 and U+E001, the two halves of the kanji 力 drawn on a 16x16 bitmap (the font has no CJK).
It also writes vendor/fonts/dos-cmap.json: the code points the font has, so that tests/dos.js needs no font library.
Needs: pip install fonttools brotli
"""
import json
import sys
from pathlib import Path

from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

PIXEL = 100  # font units per pixel (unitsPerEm 1600 = 16 pixels)
ASCENT = 1200  # the top of row 0 above the baseline
# 力, 16x16: X = pixel (left half = columns 0-7, right half = columns 8-15)
KANJI = [
    "................",
    "........XX......",
    "........XX......",
    "........XX......",
    "..XXXXXXXXXXXX..",
    "..XXXXXXXXXXXX..",
    "......XX....XX..",
    "......XX....XX..",
    ".....XX.....XX..",
    ".....XX.....XX..",
    "....XX......XX..",
    "....XX......XX..",
    "...XX.......XX..",
    "...XX....XXXXX..",
    "..XX.....XXXX...",
    "................",
]
EXTRA = [0xA7, 0xBD, 0x2190, 0x2192, 0xF7, 0x2113, 0x2022, 0x2026, 0x2212, 0xD7, 0xB7, 0xAB, 0xBB, 0xB2, 0xB3, 0x2075, 0x2077]
UNICODES = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + EXTRA


def mitja(files, offset):
    """One half of the kanji as a TrueType glyph: one rectangle per horizontal run of pixels."""
    pen = TTGlyphPen(None)
    for r, fila in enumerate(files):
        c = offset
        while c < offset + 8:
            if fila[c] != "X":
                c += 1
                continue
            c0 = c
            while c < offset + 8 and fila[c] == "X":
                c += 1
            x0, x1 = (c0 - offset) * PIXEL, (c - offset) * PIXEL
            y1, y0 = ASCENT - r * PIXEL, ASCENT - (r + 1) * PIXEL
            pen.moveTo((x0, y0))
            pen.lineTo((x0, y1))
            pen.lineTo((x1, y1))
            pen.lineTo((x1, y0))
            pen.closePath()
    return pen.glyph()


def main(origen):
    font = TTFont(origen)
    opcions = Options()
    opcions.layout_features = []
    opcions.name_IDs = ["*"]
    opcions.notdef_outline = True
    opcions.glyph_names = False
    sub = Subsetter(opcions)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)
    for nom, off, cp in (("uniE000", 0, 0xE000), ("uniE001", 8, 0xE001)):
        font["glyf"][nom] = mitja(KANJI, off)
        font["hmtx"][nom] = (800, 0)
        for t in font["cmap"].tables:
            if t.isUnicode() and (cp < 0x10000 or t.format == 12):
                t.cmap[cp] = nom
    font.setGlyphOrder(list(font["glyf"].glyphOrder))
    font.flavor = "woff2"
    sortida = Path(__file__).resolve().parents[2] / "vendor" / "fonts"
    font.save(sortida / "dos-vga.woff2")
    cmap = sorted(set(cp for t in font["cmap"].tables if t.isUnicode() for cp in t.cmap))
    (sortida / "dos-cmap.json").write_text(json.dumps(cmap) + "\n")
    print(f"dos-vga.woff2: {len(cmap)} caràcters; dos-cmap.json escrit")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])

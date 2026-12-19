"""Subset the homepage's two Chinese faces to the characters it sets.

Noto Serif TC is the printed voice (the sutra); LXGW WenKai TC is the hand
(beside 道, and the margin navigation). Both carry the same characters, so
one manifest and one test cover them. Re-run after changing any Chinese
text in components/personal/:

    pip install fonttools brotli
    python scripts/subset-cjk.py --noto path/to/NotoSerifTC[wght].ttf \
                                 --wenkai path/to/LXGWWenKaiTC-Regular.ttf

Either flag may be given alone. Sources (SIL Open Font License):
github.com/google/fonts ofl/notoseriftc; github.com/lxgw/LxgwWenkaiTC.
"""

import argparse
import pathlib
import re

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = ROOT / "components" / "personal"
FONTS = SOURCES / "fonts"
# The characters covered, so a test can catch text added without re-subsetting.
MANIFEST = FONTS / "NotoSerifTC-subset.txt"

cjk = re.compile(r"[　-〿㐀-鿿＀-￯]")
text = set()
# Every page source and the passages on Study. The chapter characters are
# simplified and set in their own face (--noto-sc-marks, below).
for path in [*SOURCES.glob("*.tsx"), SOURCES / "texts.ts"]:
    text.update(cjk.findall(path.read_text(encoding="utf-8")))
chars = "".join(sorted(text))


def write(source: str, out: pathlib.Path):
    font = TTFont(source)
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=chars)
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(out)
    print(f"{len(text)} characters -> {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


parser = argparse.ArgumentParser()
parser.add_argument("--noto")
parser.add_argument("--wenkai")
# The notes' Chinese editions are simplified and set in print: Noto Serif
# SC (github.com/google/fonts ofl/notoserifsc), only their characters.
parser.add_argument("--noto-sc")
# The eight chapter characters in print, beside their cursive marks: Noto
# Serif SC (or the same design in Noto Serif CJK, SC face — pass the .ttc
# with --font-number 2), only those characters.
parser.add_argument("--noto-sc-marks")
parser.add_argument("--font-number", type=int, default=0)
args = parser.parse_args()
if args.noto:
    write(args.noto, FONTS / "NotoSerifTC-subset.woff2")
if args.wenkai:
    write(args.wenkai, FONTS / "LXGWWenKaiTC-subset.woff2")
MANIFEST.write_text(chars + "\n", encoding="utf-8")

if args.noto_sc:
    text = set()
    for path in [*(ROOT / "_posts" / "zh").glob("*.md"), SOURCES / "notes.ts"]:
        text.update(cjk.findall(path.read_text(encoding="utf-8")))
    chars = "".join(sorted(text))
    write(args.noto_sc, FONTS / "NotoSerifSC-notes.woff2")
    (FONTS / "NotoSerifSC-notes.txt").write_text(chars + "\n", encoding="utf-8")

if args.noto_sc_marks:
    marks = "".join(re.findall(r'mark: "(.)"', (SOURCES / "chapters.ts").read_text(encoding="utf-8")))
    font = TTFont(args.noto_sc_marks, fontNumber=args.font_number)
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=marks)
    subsetter.subset(font)
    font.flavor = "woff2"
    out = FONTS / "NotoSerifSC-marks.woff2"
    font.save(out)
    (FONTS / "NotoSerifSC-marks.txt").write_text(marks + "\n", encoding="utf-8")
    print(f"{len(marks)} chapter characters -> {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")

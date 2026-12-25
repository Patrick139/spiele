#!/usr/bin/env python3
"""schrift_ko.py — erzeugt die koreanischen Schriftdateien für Mampfis Bücher: gowundodum-buecher.woff2 (Text) und jua-buecher.woff2 (Titel, Lautwörter).

Beide Schriften sind frei (SIL Open Font License, siehe LIZENZ.md). Vollständig wären sie mehrere Megabyte groß; ausgeliefert werden nur die Zeichen, die in den
Büchern vorkommen (Liste: werkzeug/zeichen_ko.txt; tests/pruefe.mjs meldet, wenn eines fehlt). Einrichten: pip install fonttools brotli. Die Originale laden:
  https://github.com/google/fonts/raw/main/ofl/gowundodum/GowunDodum-Regular.ttf
  https://github.com/google/fonts/raw/main/ofl/jua/Jua-Regular.ttf
Geht das nicht, liegen dieselben Schriften in den npm-Paketen @fontsource/gowun-dodum@5 und @fontsource/jua@5 (files/…-korean-400-normal.woff2); das Werkzeug nimmt auch woff2.
Nicht die Fassung 6 nehmen: Dort fehlen in dieser Datei Satzzeichen, Ziffern und Anführungszeichen. Das Werkzeug bricht dann ab.
Aufruf im Ordner spiele/lernen/buecher:  python3 werkzeug/schrift_ko.py GowunDodum-Regular.ttf Jua-Regular.ttf
"""
import json, os, subprocess, sys
from fontTools import subset

HIER = os.path.dirname(os.path.abspath(__file__))
ZEICHEN = json.loads(subprocess.check_output(["node", os.path.join(HIER, "koreanisch.js")]))["zeichen"]
SONST = "".join(chr(c) for c in range(32, 127)) + "“”‘’…"

for quelle, ziel in zip(sys.argv[1:3], ("gowundodum-buecher.woff2", "jua-buecher.woff2")):
    o = subset.Options()
    o.flavor, o.layout_features, o.hinting, o.desubroutinize, o.notdef_outline = "woff2", ["kern"], False, True, True
    o.name_IDs, o.name_languages = ["*"], ["*"]                      # Urheber- und Lizenzangaben bleiben in der Datei
    font = subset.load_font(quelle, o)
    fehlt = [z for z in ZEICHEN if ord(z) not in font.getBestCmap()]
    if any(ord(z) not in font.getBestCmap() for z in "0123456789.,!?"):
        sys.exit(quelle + ": Satzzeichen oder Ziffern fehlen, siehe oben (Einrichten)")
    s = subset.Subsetter(o)
    s.populate(text=ZEICHEN + SONST)
    s.subset(font)
    subset.save_font(font, os.path.join(HIER, "..", ziel), o)
    print(ziel, os.path.getsize(os.path.join(HIER, "..", ziel)) // 1024, "KB,", len(ZEICHEN), "koreanische Zeichen" + (", nicht in der Schrift: " + "".join(fehlt) if fehlt else ""))
open(os.path.join(HIER, "zeichen_ko.txt"), "w", encoding="utf8").write(ZEICHEN + "\n")

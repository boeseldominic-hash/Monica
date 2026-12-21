"""Bildwortschatz bauen: liest scripts/pool-src/extra/bilder.txt, kopiert die OpenMoji-Bilder
nach public/bilder/<hexcode>.svg und schreibt src/content/pool/bilder.json.

Aufruf: python3 scripts/build-pictures.py <Pfad zum entpackten openmoji-Paket>
(z. B. npm pack openmoji@17.0.0 && tar xzf openmoji-17.0.0.tgz → ./package)
Bilder: OpenMoji, https://openmoji.org, Lizenz CC BY-SA 4.0.
"""
import json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).parent.parent
SRC = ROOT / "scripts/pool-src/extra/bilder.txt"
OUT = ROOT / "src/content/pool/bilder.json"
IMG = ROOT / "public/bilder"

pkg = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "package")
data = json.loads((pkg / "data/openmoji.json").read_text())
by_emoji = {d["emoji"]: d for d in data}
IMG.mkdir(parents=True, exist_ok=True)

words, seen = {}, set()
for n, line in enumerate(SRC.read_text().splitlines(), 1):
    if not line.strip() or line.startswith("#"):
        continue
    emoji, level, de, es, en = [s.strip() for s in line.split("|")]
    if not re.fullmatch(r"(der|die|das) \S.*", de):
        sys.exit(f"Zeile {n}: Artikel fehlt: {de}")
    if de in seen:
        sys.exit(f"Zeile {n}: doppelt: {de}")
    seen.add(de)
    d = by_emoji.get(emoji) or by_emoji.get(emoji.replace("\ufe0f", "")) or by_emoji.get(emoji + "\ufe0f")
    if not d:
        sys.exit(f"Zeile {n}: kein OpenMoji für {emoji}")
    hexcode = d["hexcode"]
    shutil.copyfile(pkg / f"color/svg/{hexcode}.svg", IMG / f"{hexcode}.svg")
    words.setdefault(level, []).append([de, es, en, hexcode])

OUT.write_text(json.dumps(words, ensure_ascii=False, indent=0) + "\n")
print({k: len(v) for k, v in words.items()}, "Wörter")

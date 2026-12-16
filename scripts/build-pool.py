"""Wandelt die handgeschriebenen Übungslisten (scripts/pool-src/*.txt) in src/content/pool/*.json um.

Eine Zeile = eine Übung, Felder durch " | " getrennt:
  art | thema | satz mit ___ | hinweis | optionen;… | lösung | alternativen;… | erklärung es | erklärung de | erklärung en | übersetzung es | übersetzung en
art: c (Auswahl), g (Lücke), o (Reihenfolge; satz leer, optionen = Wortgruppen in gemischter Reihenfolge).
Zeilen mit # sind Kommentare. Das Skript prüft jede Übung und bricht bei Fehlern ab.
"""
import hashlib, json, pathlib, re, sys, unicodedata

ROOT = pathlib.Path(__file__).parent.parent
KINDS = {"c": "choice", "g": "gap", "o": "order"}

def norm(s):
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r'[.,!?;:¿¡"„“”\']', "", s)
    return re.sub(r"\s+", " ", s).strip().lower()

errors, total = [], 0
seen = set()
for level in ["a1", "a2", "b1", "b2", "c1", "c2"]:
    items = []
    for src in sorted((ROOT / "scripts" / "pool-src").glob(f"{level}*.txt"), key=lambda p: (p.stem != level, p.name)):
        for no, line in enumerate(src.read_text().splitlines(), 1):
            if not line.strip() or line.startswith("#"):
                continue
            f = [x.strip() for x in line.split(" | ")]
            where = f"{src.name}:{no}"
            if len(f) != 12:
                errors.append(f"{where}: {len(f)} Felder statt 12"); continue
            k, topic, sent, hint, opts, ans, alts, ees, ede, een, tes, ten = f
            kind = KINDS.get(k)
            opts = [o.strip() for o in opts.split(";") if o.strip()]
            alts = [a.strip() for a in alts.split(";") if a.strip()]
            if not kind: errors.append(f"{where}: Art {k}"); continue
            if kind in ("choice", "gap") and sent.count("___") != 1: errors.append(f"{where}: Lücke fehlt"); continue
            if kind == "choice" and (ans not in opts or len(opts) < 2 or len(set(opts)) != len(opts)): errors.append(f"{where}: Lösung nicht in Optionen"); continue
            if kind == "gap" and (opts or not ans): errors.append(f"{where}: Lücke mit Optionen"); continue
            if kind == "order":
                if sent: errors.append(f"{where}: order mit Satz"); continue
                if sorted(norm(" ".join(opts)).split()) != sorted(norm(ans).split()): errors.append(f"{where}: Wörter passen nicht zur Lösung"); continue
                if norm(" ".join(opts)) == norm(ans): errors.append(f"{where}: schon sortiert"); continue
            if not all([topic, ans, ees, ede, een]): errors.append(f"{where}: leeres Pflichtfeld"); continue
            fp = hashlib.sha256(f"{level.upper()}|{kind}|{norm(sent)}|{norm(ans)}".encode()).hexdigest()
            if fp in seen: errors.append(f"{where}: doppelt"); continue
            seen.add(fp)
            item = {"id": f"{level}-{fp[:12]}", "level": level.upper(), "kind": kind, "topic": topic, "sentence": sent,
                    "answer": ans, "explanation": {"es": ees, "de": ede, "en": een}, "translation": {"es": tes, "en": ten}}
            if hint: item["hint"] = hint
            if opts: item["options"] = opts
            if alts: item["alternatives"] = alts
            items.append(item)
    (ROOT / "src" / "content" / "pool" / f"{level}.json").write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n")
    total += len(items)
    print(level.upper(), len(items))
if errors:
    print("\n".join(errors)); sys.exit(1)
print("gesamt", total)

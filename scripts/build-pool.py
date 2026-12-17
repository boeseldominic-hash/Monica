"""Wandelt die handgeschriebenen Übungslisten (scripts/pool-src/*.txt) in src/content/pool/*.json um.

Eine Zeile = eine Übung, Felder durch " | " getrennt:
  art | thema | satz mit ___ | hinweis | optionen;… | lösung | alternativen;… | erklärung es | erklärung de | erklärung en | übersetzung es | übersetzung en
art: c (Auswahl), g (Lücke), o (Reihenfolge; satz leer, optionen = Wortgruppen in gemischter Reihenfolge),
     d (Diktat; satz leer, lösung = vorgelesener Satz), f (Fehler finden; satz mit genau einem Wort in [eckigen Klammern],
     lösung = richtige Form; im JSON wird answer = falsches Wort, hint = richtige Form).
Zeilen mit # sind Kommentare. Das Skript prüft jede Übung und bricht bei Fehlern ab.

Außerdem:
- scripts/pool-src/vokabeln/<level>*.txt → src/content/pool/vokabeln.json (Zuordnen-Übungen)
  Zeile: deutsch | spanisch | englisch. NUR HINTEN ANFÜGEN: die IDs der Übungen verweisen auf Positionen.
- scripts/pool-src/texte/<level>*.txt → src/content/pool/texte.json + Leseverstehen-Fragen im Level-JSON
  "## Titel", danach Textzeilen, danach Fragen:
  ? frage | a | b | c | d | lösung | erklärung es | erklärung de | erklärung en
"""
import hashlib, json, random, pathlib, re, sys, unicodedata

ROOT = pathlib.Path(__file__).parent.parent
KINDS = {"c": "choice", "g": "gap", "o": "order", "d": "dictation", "f": "error"}
LEVELS = ["a1", "a2", "b1", "b2", "c1", "c2"]
# Zusatzmodule: Medizin, Technik, Recht und Goethe-Training pro Niveau (Dateien med*.txt, g-b1*.txt …)
MODULES = ["med", "tech", "jur"] + [f"g-{l}" for l in LEVELS]
TRACKS = LEVELS + MODULES

def idp(track):
    """ID-Präfix: Goethe-Bereiche nicht mit g- (Generator) beginnen lassen."""
    return "goe" + track[1:] if track.startswith("g-") else track

def files(folder, track):
    """Dateien eines Bereichs: <track>.txt, <track>-N.txt (nicht a1 für g-a1 o. ä.)."""
    return sorted([p for p in folder.glob(f"{track}*.txt") if p.stem == track or re.fullmatch(re.escape(track) + r"-\d+", p.stem)],
                  key=lambda p: (p.stem != track, p.name))

def norm(s):
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r'[.,!?;:¿¡"„“”\']', "", s)
    return re.sub(r"\s+", " ", s).strip().lower()

errors, total = [], 0
seen = set()
for level in TRACKS:
    items = []
    for src in files(ROOT / "scripts" / "pool-src", level):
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
            if kind == "dictation" and (sent or opts or len(ans.split()) < 3): errors.append(f"{where}: Diktat braucht leeren Satz und ganze Lösung"); continue
            if kind == "error":
                m = re.findall(r"\[([^\]]+)\]", sent)
                if len(m) != 1 or opts: errors.append(f"{where}: Fehler-Satz braucht genau ein [Wort]"); continue
                wrong = m[0]
                sent = sent.replace(f"[{wrong}]", wrong)
                words = [re.sub(r'[.,!?;:„“"]', "", w) for w in sent.split(" ")]
                if words.count(wrong) != 1 or " " in wrong: errors.append(f"{where}: falsches Wort nicht eindeutig"); continue
                if wrong == ans: errors.append(f"{where}: Fehler = Lösung"); continue
                hint, ans = ans, wrong
            if not all([topic, ans, ees, ede, een]): errors.append(f"{where}: leeres Pflichtfeld"); continue
            fp = hashlib.sha256(f"{level.upper()}|{kind}|{norm(sent)}|{norm(ans)}".encode()).hexdigest()
            if fp in seen: errors.append(f"{where}: doppelt"); continue
            seen.add(fp)
            item = {"id": f"{idp(level)}-{fp[:12]}", "level": level.upper(), "kind": kind, "topic": topic, "sentence": sent,
                    "answer": ans, "explanation": {"es": ees, "de": ede, "en": een}, "translation": {"es": tes, "en": ten}}
            if hint: item["hint"] = hint
            if opts: item["options"] = opts
            if alts: item["alternatives"] = alts
            items.append(item)
    (ROOT / "src" / "content" / "pool" / f"{level}.json").write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n")
    total += len(items)
    print(level.upper(), len(items))
# Vokabeln für Zuordnen-Übungen
vocab = {}
for level in TRACKS:
    rows, seen_cols = [], [set(), set(), set()]
    for src in files(ROOT / "scripts" / "pool-src" / "vokabeln", level):
        for no, line in enumerate(src.read_text().splitlines(), 1):
            if not line.strip() or line.startswith("#"):
                continue
            f = [x.strip() for x in line.split(" | ")]
            where = f"vokabeln/{src.name}:{no}"
            if len(f) != 3 or not all(f): errors.append(f"{where}: 3 Felder nötig"); continue
            dup = [i for i in range(3) if norm(f[i]) in seen_cols[i]]
            if dup: errors.append(f"{where}: doppelt ({f[dup[0]]})"); continue
            for i in range(3): seen_cols[i].add(norm(f[i]))
            rows.append(f)
    vocab[level.upper()] = rows
    print("Vokabeln", level.upper(), len(rows))
(ROOT / "src" / "content" / "pool" / "vokabeln.json").write_text(json.dumps(vocab, ensure_ascii=False) + "\n")

# Lesetexte mit Fragen
MIN_WORDS = {"a1": 35, "a2": 60, "b1": 75, "b2": 120, "c1": 130, "c2": 140, "med": 90, "tech": 90, "jur": 90}
for l in LEVELS: MIN_WORDS[f"g-{l}"] = min(MIN_WORDS[l], 90)
texts, qcount = {}, {}
for level in TRACKS:
    items = json.loads((ROOT / "src" / "content" / "pool" / f"{level}.json").read_text())
    sources = [(f, False) for f in files(ROOT / "scripts" / "pool-src" / "texte", level)]
    sources += [(f, True) for f in files(ROOT / "scripts" / "pool-src" / "hoeren", level)]  # Hörtexte: werden vorgelesen
    for src, listen in sources:
        folder = "hoeren" if listen else "texte"
        cur = None
        for no, line in enumerate(src.read_text().splitlines() + ["## "], 1):
            where = f"{folder}/{src.name}:{no}"
            if line.startswith("#") and not line.startswith("## "):
                continue
            if line.startswith("## "):
                if cur:
                    if len(cur["qs"]) < 2: errors.append(f"{cur['where']}: weniger als 2 Fragen")
                    if len(cur["text"].split()) < (min(MIN_WORDS[level], 90) if listen else MIN_WORDS[level]): errors.append(f"{cur['where']}: Text zu kurz")
                if line[3:].strip():
                    title = line[3:].strip()
                    tid = ("h-" if listen else "t-") + f"{level}-" + hashlib.sha256(f"{level}|{title}".encode()).hexdigest()[:10]
                    if tid in texts: errors.append(f"{where}: Titel doppelt")
                    cur = {"id": tid, "title": title, "lines": [], "qs": [], "where": where, "text": ""}
                    texts[tid] = {"level": level.upper(), "title": title, "text": ""}
                    if listen: texts[tid]["listen"] = True
                continue
            if cur is None:
                continue
            if line.startswith("? "):
                f = [x.strip() for x in line[2:].split(" | ")]
                if len(f) != 9: errors.append(f"{where}: Frage braucht 9 Felder"); continue
                q, o1, o2, o3, o4, ans, ees, ede, een = f
                opts = [o1, o2, o3, o4]
                if len(opts) != 4 or ans not in opts or len(set(opts)) != 4: errors.append(f"{where}: 4 Optionen, Lösung darunter"); continue
                fp = hashlib.sha256(f"{cur['id']}|{norm(q)}".encode()).hexdigest()
                random.Random(fp).shuffle(opts)  # Position der richtigen Antwort zufällig, aber fest
                items.append({"id": f"{idp(level)}-{'h' if listen else 'r'}{fp[:11]}", "level": level.upper(), "kind": "reading", "topic": "Hörverstehen" if listen else "Leseverstehen",
                              "sentence": q, "options": opts, "answer": ans, "passage": cur["id"],
                              "explanation": {"es": ees, "de": ede, "en": een}, "translation": {"es": "", "en": ""}})
                cur["qs"].append(q)
            elif not cur["qs"]:
                cur["lines"].append(line)
                texts[cur["id"]]["text"] = cur["text"] = "\n".join(cur["lines"]).strip()
    (ROOT / "src" / "content" / "pool" / f"{level}.json").write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n")
    qcount[level.upper()] = sum(1 for i in items if i["kind"] == "reading")
    print("Lesetexte", level.upper(), sum(1 for t in texts.values() if t["level"] == level.upper()), "Fragen", qcount[level.upper()])
(ROOT / "src" / "content" / "pool" / "texte.json").write_text(json.dumps(texts, ensure_ascii=False, indent=1) + "\n")

if errors:
    print("\n".join(errors)); sys.exit(1)
print("gesamt", total)

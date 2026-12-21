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

# ── Neue Übungsarten: Dialog ergänzen, Satz umformen, Wortbildung (scripts/pool-src/extra/<art>/<level>*.txt) ──
# dialog:      thema | Zeile // Zeile // … (genau eine mit ___) | opt1 ; opt2 ; opt3 | lösung | erkl. es | de | en
# umformen:    thema | ziel-schlüssel | ausgangssatz | opt1 ; opt2 ; opt3 | lösung | erkl. es | de | en
# wortbildung: thema | un- + lesen + -bar | ablenker ; … | wort | bedeutung es | de | en | erkl. es | de | en
TRANSFORM = json.loads((ROOT / "scripts" / "pool-src" / "extra" / "ziele.json").read_text())

def fixed_shuffle(lst, seed, avoid=None):
    out = list(lst)
    for k in range(20):
        random.Random(f"{seed}|{k}").shuffle(out)
        if avoid is None or out != avoid:
            break
    return out

def extra_items(level):
    out = []
    base = ROOT / "scripts" / "pool-src" / "extra"
    for art, n in (("dialog", 7), ("umformen", 8), ("wortbildung", 10)):
        for src in files(base / art, level):
            for no, line in enumerate(src.read_text().splitlines(), 1):
                if not line.strip() or line.startswith("#"):
                    continue
                f = [x.strip() for x in line.split(" | ")]
                where = f"extra/{art}/{src.name}:{no}"
                if len(f) != n: errors.append(f"{where}: {len(f)} Felder statt {n}"); continue
                if not all(f[:2]) or not all(f[-3:]): errors.append(f"{where}: leeres Pflichtfeld"); continue
                if art == "dialog":
                    topic, dia, opts, ans, ees, ede, een = f
                    turns = [x.strip() for x in dia.split("//") if x.strip()]
                    opts = [o.strip() for o in opts.split(";") if o.strip()]
                    if sum(t.count("___") for t in turns) != 1 or len(turns) < 2: errors.append(f"{where}: Dialog braucht genau eine Lücke"); continue
                    if len(opts) != 3 or ans not in opts or len(set(opts)) != 3: errors.append(f"{where}: 3 Optionen, Lösung darunter"); continue
                    sent = "\n".join(turns)
                    fp = hashlib.sha256(f"{level}|dialog|{norm(sent)}".encode()).hexdigest()
                    item = {"kind": "dialog", "topic": topic, "sentence": sent, "options": fixed_shuffle(opts, fp), "answer": ans}
                elif art == "umformen":
                    topic, key, sent, opts, ans, ees, ede, een = f
                    opts = [o.strip() for o in opts.split(";") if o.strip()]
                    if key not in TRANSFORM: errors.append(f"{where}: unbekanntes Ziel {key}"); continue
                    if len(opts) != 3 or ans not in opts or len(set(opts)) != 3: errors.append(f"{where}: 3 Optionen, Lösung darunter"); continue
                    fp = hashlib.sha256(f"{level}|transform|{norm(sent)}|{key}".encode()).hexdigest()
                    item = {"kind": "transform", "topic": topic, "sentence": sent, "hint": TRANSFORM[key], "options": fixed_shuffle(opts, fp), "answer": ans}
                else:
                    topic, parts, dist, word, mes, mde, men, ees, ede, een = f
                    pieces = [x.strip() for x in parts.split("+") if x.strip()]
                    extra = [x.strip() for x in dist.split(";") if x.strip()]
                    if len(pieces) < 2 or not word or not all([mes, mde, men]): errors.append(f"{where}: Bausteine/Wort/Bedeutung fehlen"); continue
                    if len(set(pieces + extra)) != len(pieces) + len(extra): errors.append(f"{where}: Baustein doppelt"); continue
                    fp = hashlib.sha256(f"{level}|build|{norm(word)}".encode()).hexdigest()
                    item = {"kind": "build", "topic": topic, "sentence": {"es": mes, "de": mde, "en": men}, "hint": word,
                            "options": fixed_shuffle(pieces + extra, fp, avoid=pieces + extra), "answer": " + ".join(pieces)}
                if fp in seen: errors.append(f"{where}: doppelt"); continue
                seen.add(fp)
                code = {"dialog": "d", "transform": "u", "build": "b"}[item["kind"]]
                item = {"id": f"{idp(level)}-{code}{fp[:11]}", "level": level.upper(), **item,
                        "explanation": {"es": ees, "de": ede, "en": een}, "translation": {"es": "", "en": ""}}
                out.append(item)
    return out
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
            if opts: item["options"] = fixed_shuffle(opts, fp) if kind == "choice" else opts
            if alts: item["alternatives"] = alts
            items.append(item)
    items += extra_items(level)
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

# Kategorien sortieren: scripts/pool-src/extra/sortieren/*.txt
#   ## set-id | A1,A2 | thema
#   = Kategorie de ; es ; en :: wort, wort, wort, …   (2 oder 3 Kategorien, je mind. 4 Wörter)
sets, cur = {}, None
for src in sorted((ROOT / "scripts" / "pool-src" / "extra" / "sortieren").glob("*.txt")):
    for no, line in enumerate(src.read_text().splitlines(), 1):
        where = f"extra/sortieren/{src.name}:{no}"
        if not line.strip() or (line.startswith("#") and not line.startswith("## ")):
            continue
        if line.startswith("## "):
            f = [x.strip() for x in line[3:].split(" | ")]
            if len(f) != 3 or not re.fullmatch(r"[a-z0-9]+", f[0]) or f[0] in sets: errors.append(f"{where}: Kopf ## id | Niveaus | Thema"); cur = None; continue
            lv = [x.strip() for x in f[1].split(",")]
            if any(x.lower() not in LEVELS for x in lv): errors.append(f"{where}: Niveau"); cur = None; continue
            cur = sets[f[0]] = {"levels": lv, "topic": f[2], "cats": []}
            continue
        if line.startswith("= ") and cur is not None:
            head, _, words = line[2:].partition("::")
            lab = [x.strip() for x in head.split(";")]
            ws = [w.strip() for w in words.split(",") if w.strip()]
            if len(lab) != 3 or len(ws) < 4: errors.append(f"{where}: Kategorie braucht 3 Namen und mind. 4 Wörter"); continue
            cur["cats"].append({"label": {"de": lab[0], "es": lab[1], "en": lab[2]}, "words": ws})
for sid, st in sets.items():
    allw = [w for c in st["cats"] for w in c["words"]]
    if len(st["cats"]) not in (2, 3): errors.append(f"sortieren {sid}: 2 oder 3 Kategorien")
    if len(set(allw)) != len(allw): errors.append(f"sortieren {sid}: Wort doppelt")
(ROOT / "src" / "content" / "pool" / "sortieren.json").write_text(json.dumps(sets, ensure_ascii=False, indent=1) + "\n")
print("Sortier-Sets", len(sets), {l.upper(): sum(1 for s in sets.values() if l.upper() in s["levels"]) for l in LEVELS})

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

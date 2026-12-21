#!/usr/bin/env python3
"""Erzeugt Übungen + Vokabeln aus Begriffstabellen.

Quelle: scripts/pool-src/extra/terms/<track>.txt
  # Thema                       (setzt das Thema für die folgenden Zeilen)
  wort | plural | es | en | bedeutung (de) | satz mit {Form} | satz es | satz en
  - Nomen mit Artikel (der/die/das …), Plural mit Artikel oder "-".
Ausgabe: scripts/pool-src/<track>-90.txt (wird überschrieben, nicht von Hand ändern)
         neue Wörter werden hinten an scripts/pool-src/vokabeln/<track>.txt angefügt.
Danach: python3 scripts/build-pool.py
"""
import hashlib, random, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "scripts" / "pool-src"
ARTS = ("der", "die", "das")


def norm(s):
    return re.sub(r"\s+", " ", s.strip().lower())


def load(track):
    rows, topic = [], "Fachwortschatz"
    for no, line in enumerate((SRC / "extra" / "terms" / f"{track}.txt").read_text().splitlines(), 1):
        if not line.strip():
            continue
        if line.startswith("#"):
            topic = line.lstrip("#").strip() or topic
            continue
        f = [x.strip() for x in line.split(" | ")]
        if len(f) != 8 or not all(f):
            sys.exit(f"{track}.txt:{no}: 8 Felder nötig ({len(f)})")
        wort, plural, es, en, bed, satz, ses, sen = f
        m = re.findall(r"\{([^}]+)\}", satz)
        if len(m) != 1:
            sys.exit(f"{track}.txt:{no}: Satz braucht genau eine {{Form}}")
        if any(c in "".join(f) for c in ";|"):
            sys.exit(f"{track}.txt:{no}: ; oder | im Text")
        art = wort.split(" ", 1)[0]
        noun = art in ARTS
        cat = "n" if noun else ("v" if wort.startswith("sich ") or re.search(r"(en|ern|eln)$", wort.split()[-1]) else "a")
        rows.append(dict(cat=cat, no=no, topic=topic, wort=wort, plural=plural, es=es, en=en, bed=bed, satz=satz,
                         form=m[0], ses=ses, sen=sen, noun=noun, art=art if noun else "",
                         bare=wort.split(" ", 1)[1] if noun else wort,
                         pbare=plural.split(" ", 1)[1] if noun and plural != "-" and " " in plural else ""))
    return rows


def pick(rng, pool, n, exclude):
    cand = [p for p in dict.fromkeys(pool) if norm(p) not in {norm(e) for e in exclude}]
    rng.shuffle(cand)
    return cand[:n]


def line(*f):
    return " | ".join(f)


def gen(track):
    rows = load(track)
    out = [f"# GENERIERT aus extra/terms/{track}.txt mit scripts/gen-terms.py – nicht von Hand ändern"]
    for i, r in enumerate(rows):
        rng = random.Random(hashlib.sha256(f"{track}|{r['wort']}".encode()).hexdigest())
        others = [o for o in rows if o is not r]
        # A: Begriff im Kontext
        if r["noun"]:
            same = [o for o in others if o["noun"] and o["art"] == r["art"]] or [o for o in others if o["noun"]]
            if r["form"] == r["bare"]:
                pool = [o["bare"] for o in same]
            elif r["pbare"] and r["form"] == r["pbare"]:
                pool = [o["pbare"] for o in same if o["pbare"]]
            else:
                suf = r["form"][len(r["bare"]):] if r["form"].startswith(r["bare"]) else ""
                pool = [o["bare"] + suf for o in same]
        else:
            same = [o for o in others if o["cat"] == r["cat"]] or [o for o in others if not o["noun"]]
            end = r["form"][-2:]
            stem = lambda w: w[:-2] if w.endswith("en") else w[:-1]
            if r["cat"] == "v" and " " not in r["wort"] and r["form"].startswith(stem(r["wort"])) and r["form"] != r["wort"]:
                suf = r["form"][len(stem(r["wort"])):]
                pool = [stem(o["wort"]) + suf for o in same if " " not in o["wort"]]
            elif r["cat"] == "v" and r["form"] == r["wort"]:
                pool = [o["wort"] for o in same]
            else:
                pool = []
            pool += [] if len(pool) >= 2 else [o["form"] for o in same if o["form"][-2:] == end and len(o["form"].split()) == len(r["form"].split())]
            if len(pool) < 4:
                pool += [o["form"] for o in same if len(o["form"].split()) == len(r["form"].split())]
            if len(pool) < 2:
                pool += [o["form"] for o in same]
        dis = pick(rng, pool, 2, [r["form"]])
        full = r["satz"].replace("{" + r["form"] + "}", r["form"])
        ex = (f"{r['wort']} = {r['es']}.", f"{r['wort']}: {r['bed']}.", f"{r['wort']} = {r['en']}.")
        if len(dis) == 2:
            out.append(line("c", r["topic"], r["satz"].replace("{" + r["form"] + "}", "___"), "", ";".join([r["form"]] + dis),
                            r["form"], "", *ex, r["ses"], r["sen"]))
        # B: Bedeutung
        dis = pick(rng, [o["bed"] for o in others if o["cat"] == r["cat"]], 2, [r["bed"]])
        if len(dis) < 2:
            dis = pick(rng, [o["bed"] for o in others], 2, [r["bed"]])
        out.append(line("c", r["topic"], f"„{r['wort']}“ bedeutet: ___", "", ";".join([r["bed"]] + dis), r["bed"], "", *ex,
                        f"„{r['wort']}“ significa: {r['es']}.", f"„{r['wort']}“ means: {r['en']}."))
        if r["noun"]:
            # C: Artikel
            bare_art = r["art"]
            out.append(line("c", r["topic"], f"___ {r['bare']}", "Artikel", "der;die;das", bare_art, "",
                            f"{r['wort']} ({r['es']}): el artículo es «{bare_art}».", f"{r['wort']}.",
                            f"{r['wort']} ({r['en']}): the article is “{bare_art}”.", r["es"], r["en"]))
            # D: Plural
            if r["pbare"]:
                out.append(line("g", r["topic"], f"{r['wort']}, Plural: die ___", "Plural", "", r["pbare"], "",
                                f"Plural de {r['wort']}: {r['plural']}.", f"{r['wort']} → {r['plural']}.",
                                f"Plural of {r['wort']}: {r['plural']}.", f"{r['es']} (plural)", f"{r['en']} (plural)"))
        else:
            # F: Übersetzung es → de
            dis = pick(rng, [o["wort"] for o in others if o["cat"] == r["cat"]], 2, [r["wort"]])
            if len(dis) < 2:
                dis = pick(rng, [o["wort"] for o in others if not o["noun"]], 2, [r["wort"]])
            if len(dis) == 2:
                out.append(line("c", r["topic"], f"„{r['es']}“ heißt auf Deutsch: ___", "", ";".join([r["wort"]] + dis),
                                r["wort"], "", *ex, f"«{r['es']}» en alemán: {r['wort']}.", f"“{r['en']}” in German: {r['wort']}."))
        # E: Diktat
        out.append(line("d", r["topic"], "", "", "", full, "", r["ses"], f"Fachbegriff: {r['wort']}.", r["sen"], r["ses"], r["sen"]))
    (SRC / f"{track}-90.txt").write_text("\n".join(out) + "\n")

    # Vokabeln anfügen
    vp = SRC / "vokabeln" / f"{track}.txt"
    text = vp.read_text()
    seen = [set(), set(), set()]
    for l in text.splitlines():
        if l.strip() and not l.startswith("#"):
            f = [x.strip() for x in l.split(" | ")]
            if len(f) == 3:
                for k in range(3): seen[k].add(norm(f[k]))
    add = []
    for r in rows:
        f = [r["wort"], r["es"], r["en"]]
        if any(norm(f[k]) in seen[k] for k in range(3)):
            continue
        for k in range(3): seen[k].add(norm(f[k]))
        add.append(" | ".join(f))
    if add:
        vp.write_text(text.rstrip("\n") + "\n" + "\n".join(add) + "\n")
    print(track, len(rows), "Begriffe,", len(out) - 1, "Übungen,", len(add), "neue Vokabeln")


for t in sys.argv[1:]:
    gen(t)

"""Erzeugt eine statische Vorschau (ohne Server) aus der laufenden App.

Aufruf: python3 scripts/export-preview.py http://localhost:3123 .preview
Ergebnis: eine HTML-Datei pro Sprache und Seite mit eingebettetem CSS, Startseite ES = index.html.
"""
import base64, json, re, sys, urllib.request, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
base, out = sys.argv[1].rstrip("/"), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
LOCALES = ["es", "de", "en"]
content = pathlib.Path(__file__).parent.parent / "src/content"
SLUGS = [s for f in ("grammar.ts", "grammar-extra.ts", "grammar-more.ts") for s in re.findall(r'^    slug: "([^"]+)"', (content / f).read_text(), flags=re.M)]
LEVELS = ["a1", "a2", "b1", "b2", "c1", "c2"]
MODULE_PAGES = {"lernen/module/medizin": "med", "lernen/module/technik": "tech", "lernen/module/recht": "jur"}
MODULE_PAGES.update({f"lernen/module/goethe/{l}": f"g-{l}" for l in LEVELS})
LEARN = ["lernen", "lernen/archiv", "lernen/vokabeln", "lernen/spiele", "lernen/module", "lernen/module/goethe"] + list(MODULE_PAGES) + [f"lernen/ueben/{l}" for l in LEVELS]
BOOK = ["buchen", "schueler", "admin", "admin/kalender", "admin/preise", "abo"]
CHAT = ["nachrichten", "admin/nachrichten"]
PAGES = ["", "grammatik", "datenschutz", "agb"] + [f"grammatik/{s}" for s in SLUGS] + LEARN + BOOK + CHAT + ["admin/insights", "admin/empfehlungen", "admin/zugang", "lernen/statistik", "einstufung"]
ALL_MESSAGES = {l: json.loads((pathlib.Path(__file__).parent.parent / f"src/messages/{l}.json").read_text()) for l in LOCALES}
MESSAGES = {l: m["learn"] for l, m in ALL_MESSAGES.items()}
LEARN_JS = (pathlib.Path(__file__).parent / "preview-learn.js").read_text()
GRAMMAR_JS = (pathlib.Path(__file__).parent / "preview-grammar.js").read_text()
BOOK_JS = (pathlib.Path(__file__).parent / "preview-booking.js").read_text()
CHAT_JS = (pathlib.Path(__file__).parent / "preview-chat.js").read_text()
PRICING_JS = (pathlib.Path(__file__).parent / "preview-pricing.js").read_text()
VOCAB_SRC = json.loads((pathlib.Path(__file__).parent.parent / "src/content/pool/vokabeln.json").read_text())


SYN_SRC = json.loads((pathlib.Path(__file__).parent.parent / "src/content/synonyme.json").read_text())


def vocab_dict(loc):
    """Deutsches Wort (klein) -> Übersetzung in der Seitensprache (Deutsch zeigt Englisch), wie translateVocab."""
    d = {}
    for lst in VOCAB_SRC.values():
        for de, es, en in lst:
            d.setdefault(de.strip().lower(), es if loc == "es" else en)
    return d


CHAT_DEMO = json.loads((pathlib.Path(__file__).parent.parent / "src/content/chat-demo.json").read_text())
STATS_JS = (pathlib.Path(__file__).parent / "preview-stats.js").read_text()
PLACEMENT_JS = (pathlib.Path(__file__).parent / "preview-placement.js").read_text()
PLACEMENT_Q = json.loads((pathlib.Path(__file__).parent.parent / "src/content/placement.json").read_text())
SRS_JS = (pathlib.Path(__file__).parent / "preview-srs.js").read_text()
REF_JS = (pathlib.Path(__file__).parent / "preview-referral.js").read_text()
ACCESS_JS = (pathlib.Path(__file__).parent / "preview-access.js").read_text()
GAMES_JS = (pathlib.Path(__file__).parent.parent / "public/games.js").read_text()
# Startwerte der Wochenzeiten (wie DEMO_AVAILABILITY in src/lib/booking/slots.ts)
AVAIL = {"monica": {"timezone": "America/Mexico_City", "leadHours": 12, "horizonDays": 92, "blocked": [],
                    "rules": [{"weekday": d, "start": a, "end": b} for d in (1, 2, 3, 4) for a, b in (("09:00", "13:00"), ("16:00", "19:00"))] + [{"weekday": 5, "start": "09:00", "end": "13:00"}]},
         "dominic": {"timezone": "America/Mexico_City", "leadHours": 12, "horizonDays": 92, "blocked": [], "rules": [{"weekday": 6, "start": "10:00", "end": "13:00"}]}}

def fname(loc, page):
    if loc == "es" and page == "":
        return "index.html"
    return loc + ("-" + page.replace("/", "-") if page else "") + ".html"

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700'
         '&family=Figtree:wght@400..800&family=Pixelify+Sans:wght@400..700&family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Dancing+Script:wght@700&display=swap">')
SEARCH = ('<meta name="claude:search" content="Preview of a playful three-language website for a German teacher '
          'who teaches Spanish speakers. Visitors read about her, the A1 to C2 course structure, grammar pages with '
          'colour-coded examples and prices, with an animated pixel-art schnauzer mascot. Language school site.">')

# Mini-Übung auf der Startseite ohne React nachbauen
DEMO = """<script>{const d=document.querySelector('[data-demo]');if(d){
const demos=JSON.parse(d.dataset.demos),q=s=>d.querySelector(s),blank=q('[data-blank]'),fb=q('[data-feedback]'),
lv=q('[data-level]'),bf=q('[data-before]'),af=q('[data-after]'),body=q('[data-body]'),bs=[...d.querySelectorAll('[data-opt]')],
dots=[...d.querySelectorAll('[data-dot]')],dog=d.querySelector('svg');let idx=0,picked=null,hover=false,timer;
const reset=()=>{blank.textContent=' ';blank.className=blank.className.replace(/border-(mint|coral) bg-(mint|coral)-soft/,'border-ink/30');
bs.forEach(x=>{x.classList.remove('bg-mint','bg-coral','text-white','text-ink');x.classList.add('btn-light')});fb.hidden=true};
const show=i=>{idx=i;picked=null;if(dog)dog.classList.remove('dog-happy','dog-sad');const x=demos[i],[b,a]=x.question.split('___');reset();lv.textContent=x.level;bf.textContent=b;af.textContent=a;
bs.forEach((btn,k)=>btn.textContent=x.options[k]);dots.forEach((dt0,k)=>{const dt=dt0.firstElementChild||dt0;dt.classList.toggle('w-6',k===i);dt.classList.toggle('bg-ink',k===i);dt.classList.toggle('w-2.5',k!==i);dt.classList.toggle('bg-ink/20',k!==i)});
body.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:250});schedule()};
const schedule=()=>{clearTimeout(timer);if(hover&&picked===null)return;timer=setTimeout(()=>show((idx+1)%demos.length),picked===null?6000:4500)};
d.addEventListener('mouseenter',()=>{hover=true;schedule()});d.addEventListener('mouseleave',()=>{hover=false;schedule()});
dots.forEach(dt=>dt.addEventListener('click',()=>show(+dt.dataset.dot)));
bs.forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.opt,x=demos[idx],r=i===x.correct;picked=i;reset();
b.classList.remove('btn-light');b.classList.add(...(r?['bg-mint','text-ink']:['bg-coral','text-white']));
blank.textContent=b.textContent;blank.className=blank.className.replace('border-ink/30',r?'border-mint bg-mint-soft':'border-coral bg-coral-soft');
fb.hidden=false;fb.textContent=r?x.ok:x.ko;fb.classList.remove('bg-mint-soft','bg-coral-soft');fb.classList.add(r?'bg-mint-soft':'bg-coral-soft');
if(dog){dog.classList.remove('dog-happy','dog-sad');void dog.offsetWidth;dog.classList.add(r?'dog-happy':'dog-sad')}schedule()}));schedule()}}</script>"""

def get(path):
    return urllib.request.urlopen(base + path).read().decode()

def round_items(level, loc, count=10):
    """Mehrere echte Runden (wie in der App: Zuordnen, Lesetext, …), ohne Wiederholungen."""
    rounds, seen = [], []
    for _ in range(count):
        req = urllib.request.Request(base + "/api/lernen/runde", data=json.dumps({"level": level.upper(), "locale": loc, "seen": seen}).encode(),
                                     headers={"content-type": "application/json"})
        ex = json.loads(urllib.request.urlopen(req).read())["exercises"]
        if not ex:
            break
        rounds.append(ex)
        seen += [e["id"] for e in ex]
    return rounds

css_cache = {}
for loc in LOCALES:
    for page in PAGES:
        url = f"/{loc}" + (f"/{page}" if page else "")
        html = get(url)
        css = ""
        for href in sorted(set(re.findall(r'href="(/_next/static/[^"]+\.css)"', html))):
            if href not in css_cache:
                css_cache[href] = re.sub(r"@font-face\{[^}]*/_next/static/media[^}]*\}", "", get(href))
            css += css_cache[href]
        html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S)
        html = re.sub(r"<link[^>]+(?:stylesheet|preload|modulepreload)[^>]*>", "", html)
        html = re.sub(r'srcSet="[^"]*"|srcset="[^"]*"', "", html)
        html = re.sub(r'src="/_next/image\?url=%2F([^&"]+)[^"]*"', lambda m: f'src="{m.group(1)}"', html)
        html = re.sub(r'src="/([\w.-]+\.(?:webp|png|jpg|svg))"', r'src="\1"', html)
        html = html.replace('style="opacity:0.001;transform:translateY(28px)"', "")

        def link(m):
            l2, p2, hash_ = m.group(1), (m.group(2) or "").lstrip("/"), m.group(3) or ""
            p2, _, query = p2.partition("?")
            hash_ = (f"?{query}" if query else "") + hash_
            if p2 not in PAGES:
                return 'href="#"'
            if l2 == loc and p2 == page and hash_:
                return f'href="{hash_}"'
            return f'href="{fname(l2, p2)}{hash_}"'

        html = re.sub(r'href="/(es|de|en)(/[^"#]*)?(#[^"]*)?"', link, html)
        switch = {l: fname(l, page) for l in LOCALES}
        script = ("<script>{const m=%s;document.querySelectorAll('button[lang]').forEach(b=>"
                  "b.addEventListener('click',()=>location.href=m[b.lang]));"
          "const mt=document.querySelector('[data-menu-toggle]'),mm=document.querySelector('[data-mobile-menu]');"
          "const so=o=>{mm.dataset.open=String(o);mm.setAttribute('aria-hidden',String(!o));mt.setAttribute('aria-expanded',String(o));};"
          "if(mt&&mm){mt.addEventListener('click',()=>so(mm.dataset.open!=='true'));"
          "mm.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>so(false)));}"
          "const lr=document.querySelector('[data-learn-tabs]'),la=lr&&lr.querySelector('[aria-current=page]');"
          "if(la&&lr.scrollWidth>lr.clientWidth)lr.scrollLeft=la.offsetLeft-lr.clientWidth/2+la.offsetWidth/2;}</script>") % json.dumps(switch) + DEMO
        html = html.replace("</title>", "</title>" + SEARCH, 1)
        html = html.replace("</head>", FONTS + f"<style>{css}</style></head>", 1)
        if page in LEARN:
            data = {"t": MESSAGES[loc], "links": {"dash": fname(loc, "lernen"), "archive": fname(loc, "lernen/archiv")}}
            if page.startswith("lernen/ueben/"):
                data["rounds"] = round_items(page.rsplit("/", 1)[1], loc)
                # Bildübungen: Bilder direkt einbetten (die Vorschau darf nicht beliebig viele Dateien haben)
                codes = {c for r in data["rounds"] for e in r for c in [e.get("image"), *(e.get("pictures") or [])] if c}
                if codes:
                    bdir = pathlib.Path(__file__).parent.parent / "public/bilder"
                    data["img"] = {c: "data:image/svg+xml;base64," + base64.b64encode((bdir / f"{c}.svg").read_bytes()).decode() for c in codes}
            elif page in MODULE_PAGES:
                data["rounds"] = round_items(MODULE_PAGES[page], loc)
            elif page == "lernen/vokabeln":
                data["dict"] = vocab_dict(loc)
            script += "<script>window.LEARN=%s;</script><script>%s</script>" % (json.dumps(data, ensure_ascii=False).replace("</", "<\\/"), LEARN_JS)
        # Vokabeltrainer, Lernserie, Abzeichen
        if page in ("lernen", "lernen/vokabeln", "lernen/statistik"):
            m = ALL_MESSAGES[loc]
            data = {"t": {"trainer": m["trainer"], "streak": m["streak"], "badges": m["badges"]}, "locale": loc,
                    "vocab": {l.upper(): VOCAB_SRC.get(l.upper(), []) for l in LEVELS} if page == "lernen/vokabeln" else {},
                    "dict": vocab_dict(loc) if page == "lernen/vokabeln" else {},
                    "syn": SYN_SRC if page == "lernen/vokabeln" else []}
            script += "<script>window.SRS=%s;</script><script>%s</script>" % (json.dumps(data, ensure_ascii=False).replace("</", "<\\/"), SRS_JS)
        # Preise/Rabatte (Startseite, Buchung, Monicas Preis-Seite) vor dem Buchungs-Script
        pdata = {"t": ALL_MESSAGES[loc]["pricingAdmin"], "locale": loc, "students": [{"id": c["id"], "name": c["name"]} for c in CHAT_DEMO]}
        pdata["sub"] = ALL_MESSAGES[loc]["subscription"] if page == "abo" else None
        script += "<script>window.PRICING=%s;window.SUBT=window.PRICING.sub;</script><script>%s</script>" % (json.dumps(pdata, ensure_ascii=False).replace("</", "<\\/"), PRICING_JS)
        if page in BOOK:
            data = {"t": ALL_MESSAGES[loc]["booking"], "locale": loc, "page": page, "avail": AVAIL,
                    "links": {"mine": fname(loc, "schueler"), "book": fname(loc, "buchen"), "chat": fname(loc, "nachrichten")},
                    "writeDominic": ALL_MESSAGES[loc]["chat"]["writeDominic"]}
            script += "<script>window.BOOK=%s;</script><script>%s</script>" % (json.dumps(data, ensure_ascii=False).replace("</", "<\\/"), BOOK_JS)
        if page in ("schueler", "admin/empfehlungen"):
            script += "<script>%s</script>" % REF_JS
        if page == "admin/zugang":
            script += "<script>%s</script>" % ACCESS_JS
        if page == "lernen/spiele":
            script += "<script>%s</script>" % GAMES_JS.replace("</", "<\\/")
        if page == "lernen/statistik":
            data = {"t": ALL_MESSAGES[loc]["stats"], "locale": loc, "links": {"learn": fname(loc, "lernen"), "grammar": fname(loc, "grammatik")}}
            script += "<script>window.STATS=%s;</script><script>%s</script>" % (json.dumps(data, ensure_ascii=False).replace("</", "<\\/"), STATS_JS)
        if page == "einstufung":
            data = {"t": ALL_MESSAGES[loc]["placement"], "levels": ALL_MESSAGES[loc]["levels"]["items"], "questions": PLACEMENT_Q,
                    "links": {"trial": fname(loc, "buchen") + "?art=trial", "native": fname(loc, "buchen") + "?art=native",
                              "practice": {l.upper(): fname(loc, f"lernen/ueben/{l}") for l in LEVELS}}}
            script += "<script>window.PLACEMENT=%s;</script><script>%s</script>" % (json.dumps(data, ensure_ascii=False).replace("</", "<\\/"), PLACEMENT_JS)
        # Chat auf allen Seiten (Abzeichen in der Navigation), Gespräche auf den Nachrichtenseiten
        data = {"t": ALL_MESSAGES[loc]["chat"], "locale": loc, "page": page, "me": ALL_MESSAGES[loc]["booking"]["previewStudent"], "demo": CHAT_DEMO,
                "links": {"admin": fname(loc, "admin/nachrichten"), "student": fname(loc, "nachrichten")}}
        script += "<script>window.CHAT=%s;</script><script>%s</script>" % (json.dumps(data, ensure_ascii=False).replace("</", "<\\/"), CHAT_JS)
        if page.startswith("grammatik"):
            script += "<script>%s</script>" % GRAMMAR_JS
        html = html.replace("</body>", script + "</body>", 1)
        (out / fname(loc, page)).write_text(html)
print(len(LOCALES) * len(PAGES), "Seiten")

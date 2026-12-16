"""Erzeugt eine statische Vorschau (ohne Server) aus der laufenden App.

Aufruf: python3 scripts/export-preview.py http://localhost:3123 .preview
Ergebnis: eine HTML-Datei pro Sprache und Seite mit eingebettetem CSS, Startseite ES = index.html.
"""
import json, re, sys, urllib.request, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
base, out = sys.argv[1].rstrip("/"), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
LOCALES = ["es", "de", "en"]
src = pathlib.Path(__file__).parent.parent / "src/content/grammar.ts"
SLUGS = re.findall(r'^    slug: "([^"]+)"', src.read_text(), flags=re.M)
PAGES = ["", "grammatik", "datenschutz", "agb"] + [f"grammatik/{s}" for s in SLUGS]

def fname(loc, page):
    if loc == "es" and page == "":
        return "index.html"
    return loc + ("-" + page.replace("/", "-") if page else "") + ".html"

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700'
         '&family=Figtree:wght@400..800&family=Pixelify+Sans:wght@400..700&display=swap">')
SEARCH = ('<meta name="claude:search" content="Preview of a playful three-language website for a German teacher '
          'who teaches Spanish speakers. Visitors read about her, the A1 to C2 course structure, grammar pages with '
          'colour-coded examples and prices, with an animated pixel-art schnauzer mascot. Language school site.">')

def get(path):
    return urllib.request.urlopen(base + path).read().decode()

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
        html = html.replace('style="opacity:0.001;transform:translateY(28px)"', "")

        def link(m):
            l2, p2, hash_ = m.group(1), (m.group(2) or "").lstrip("/"), m.group(3) or ""
            if p2 not in PAGES:
                return 'href="#"'
            if l2 == loc and p2 == page and hash_:
                return f'href="{hash_}"'
            return f'href="{fname(l2, p2)}{hash_}"'

        html = re.sub(r'href="/(es|de|en)(/[^"#]*)?(#[^"]*)?"', link, html)
        switch = {l: fname(l, page) for l in LOCALES}
        script = ("<script>{const m=%s;document.querySelectorAll('button[lang]').forEach(b=>"
                  "b.addEventListener('click',()=>location.href=m[b.lang]));}</script>") % json.dumps(switch)
        html = html.replace("</title>", "</title>" + SEARCH, 1)
        html = html.replace("</head>", FONTS + f"<style>{css}</style></head>", 1)
        html = html.replace("</body>", script + "</body>", 1)
        (out / fname(loc, page)).write_text(html)
print(len(LOCALES) * len(PAGES), "Seiten")

"""Erzeugt eine statische Vorschau (ohne Server) aus der laufenden App.

Aufruf: python3 scripts/export-preview.py http://localhost:3123 .preview
Ergebnis: index.html (ES), de.html, en.html mit eingebettetem CSS.
"""
import re, sys, urllib.request, pathlib

base, out = sys.argv[1].rstrip("/"), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
FILES = {"es": "index.html", "de": "de.html", "en": "en.html"}
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700'
         '&family=Figtree:wght@400..800&family=Pixelify+Sans:wght@400..700&display=swap">')
SEARCH = ('<meta name="claude:search" content="Preview of a playful three-language website for a German teacher '
          'who teaches Spanish speakers. Visitors read about her, the A1 to C2 course structure, the practice '
          'platform and prices, with an animated pixel-art schnauzer mascot. Landing page, language school site.">')
SWITCH = """<script>{const m=%s;document.querySelectorAll('button[lang]').forEach(b=>b.addEventListener('click',()=>location.href=m[b.lang]));
document.querySelectorAll('button[aria-expanded]').forEach(b=>b.addEventListener('click',()=>{const n=document.getElementById('mnav');if(n)n.hidden=!n.hidden}));}</script>""" % str(FILES).replace("'", '"')

def get(path):
    return urllib.request.urlopen(base + path).read().decode()

css_cache = {}
for loc, fname in FILES.items():
    html = get(f"/{loc}")
    css = ""
    for href in sorted(set(re.findall(r'href="(/_next/static/[^"]+\.css)"', html))):
        if href not in css_cache:
            c = get(href)
            c = re.sub(r"@font-face\{[^}]*/_next/static/media[^}]*\}", "", c)
            css_cache[href] = c
        css += css_cache[href]
    html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S)
    html = re.sub(r"<link[^>]+(?:stylesheet|preload|modulepreload)[^>]*>", "", html)
    html = re.sub(r'srcSet="[^"]*"|srcset="[^"]*"', "", html)
    html = re.sub(r'src="/_next/image\?url=%2F([^&"]+)[^"]*"', lambda m: f'src="{m.group(1)}"', html)
    html = html.replace('style="opacity:0.001;transform:translateY(28px)"', "")
    for l2, f2 in FILES.items():
        html = html.replace(f'href="/{loc}#', 'href="#') if l2 == loc else html
        html = re.sub(rf'href="/{l2}(#[^"]*)?"', lambda m, f2=f2: f'href="{f2}{m.group(1) or ""}"', html)
    html = re.sub(r'href="/(es|de|en)/[^"]*"', 'href="#"', html)
    html = html.replace("</title>", "</title>" + SEARCH, 1)
    html = html.replace("</head>", FONTS + f"<style>{css}</style></head>", 1)
    html = html.replace("</body>", SWITCH + "</body>", 1)
    (out / fname).write_text(html)
    print(fname, len(html))

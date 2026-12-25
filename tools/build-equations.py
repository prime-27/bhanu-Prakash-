#!/usr/bin/env python3
"""Rebuild equations/ from a checkout of prime-27/universe-of-equations-web.

    python3 tools/build-equations.py ../universe-of-equations-web

Copies the atlas and gives its pages this site's header, footer, type and night
palette (brand/tokens.json). Colors inside the figures stay as they are, because
the captions name them ("the green vector", "the gold marker").
"""
import colorsys, pathlib, re, shutil, sys

SRC = pathlib.Path(sys.argv[1]).resolve()
OUT = pathlib.Path(__file__).resolve().parent.parent / "equations"
URL = "https://bhanuastro.in/equations/"
FIXED = {"#071016": "#05070f", "#10211d": "#05070f", "#09212a": "#05070f", "#0b0e15": "#05070f"}


def once(text, old, new):
    if text.count(old) != 1:
        sys.exit(f"Expected exactly one match, found {text.count(old)}: {old[:80]}")
    return text.replace(old, new)


def color(match):
    raw = match.group(0).lower()
    if raw in FIXED:
        return FIXED[raw]
    digits = raw[1:]
    r, g, b = (int(digits[i:i + 2], 16) for i in (0, 2, 4))
    hue, light, sat = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    hue *= 360
    top = max(r, g, b)
    accent = (140 < hue < 192 and sat > .13) or (25 < hue < 55 and sat > .2)
    if accent and top > 0xc0:
        return "#ffc27a"
    if accent:
        return "rgba(255,194,122,.1)" if top < 0x48 else "rgba(255,194,122,.4)"
    if top <= 0x1c:
        return "#0a0e1d"
    if top <= 0x2f:
        return "#0f1427"
    if top <= 0x58:
        return "rgba(190,200,235,.16)"
    if top <= 0xb4:
        return "#9aa1bb"
    return "#c9c9d6" if top <= 0xdc else "#f1eee6"


def restyle(css):
    css = re.sub(r"@import url\([^)]*\);\n?", "", css)
    css = re.sub(r"#[0-9a-fA-F]{6}\b", color, css)
    size = lambda n: "12px" if n < 12 else "13px" if n == 12 else f"{n}px"
    css = re.sub(r"(font(?:-size)?:(?:\d{3} )?)(\d+)px", lambda m: m.group(1) + size(int(m.group(2))), css)
    css = re.sub(r"border-radius:1[15]px", "border-radius:8px", css)
    css = css.replace("'DM Mono',monospace", "'IBM Plex Mono',ui-monospace,Menlo,monospace")
    css = css.replace("'DM Sans',sans-serif", "'Instrument Sans',system-ui,sans-serif")
    return css


BRAND = """/* Shared by the atlas and the lab: this site's header, footer and type. */
:root{--void:#05070f;--night:#0a0e1d;--hair:rgba(190,200,235,.16);--star:#f1eee6;--star-2:#c9c9d6;--dim:#9aa1bb;--amber:#ffc27a;--ice:#8fd3ff;
--gut:max(16px,env(safe-area-inset-left,0px));color-scheme:dark}
body{background:var(--void) radial-gradient(1200px 600px at 80% -10%,rgba(143,211,255,.07),transparent 60%);color:var(--star);font-family:"Instrument Sans",system-ui,sans-serif}
h1,h2,h3,.formula,.hero h1{font-family:"Space Grotesk","Segoe UI",system-ui,sans-serif;font-weight:500}
:focus-visible{outline:1.5px solid var(--amber);outline-offset:3px}
header.bar{position:sticky;top:0;z-index:20;width:auto;margin:0;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px var(--gut);border-bottom:1px solid var(--hair);background:rgba(5,7,15,.86);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-size:15px}
.bar a{color:var(--star);text-decoration:none}
.bar .home{display:flex;align-items:center;gap:10px;font-family:"Space Grotesk",system-ui,sans-serif;font-weight:500;min-width:0;white-space:nowrap}
.bar .links{display:flex;gap:18px;font:12px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase}
.bar .links a{color:var(--star-2)}
.bar .links a:hover,.bar .links a[aria-current]{color:var(--amber)}
@media(max-width:480px){.bar .links{gap:12px;letter-spacing:.04em}}
footer.site{max-width:1440px;margin:0 auto;padding:26px 38px 40px;border-top:1px solid var(--hair);font:13px/1.7 "IBM Plex Mono",ui-monospace,monospace;color:var(--dim)}
footer.site a{color:var(--star-2)}
@media(max-width:850px){footer.site{padding:22px 16px 34px}}
.lab-nav{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.lab-nav a{border:1px solid var(--hair);border-radius:999px;background:none;color:var(--star);font-weight:500;padding:11px 18px}
.lab-nav a:hover{background:none;border-color:var(--amber);color:var(--amber)}
.eq-symbol{color:var(--ice)}
.sidebar,.stage,.lower-card,.studio-card,.field-card{background:rgba(15,20,39,.6)}
.stage{box-shadow:none}
.hero h1 span{color:inherit}
.search input{font-size:16px;height:42px}
.icon-btn,.small-btn,.chip,.studio-tab,.library-tab{min-height:34px}
.eyebrow{font-size:12px}
main>section{scroll-margin-top:60px}
@media(max-width:560px){.stage-label,.stage-head small,.param label,.param output{font-size:13px}.desc,.studio-pane,.break-text,.context-box p,.overview-head p{font-size:15px}.eq-name{font-size:14px}.field-map{grid-template-columns:repeat(6,190px)}.eq-list{grid-template-columns:minmax(0,1fr)}.studio-tabs{flex-wrap:wrap}.timecode{width:auto}}
"""

FONTS = """<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500&family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&display=swap">
"""
ICONS = """<link rel="icon" href="../assets/app-icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">
"""


def meta(title, text, url):
    return f"""<title>{title} | Bhanu Prakash</title>
<meta name="description" content="{text}">
<link rel="canonical" href="{url}">
<meta name="author" content="Bhanu Prakash">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bhanu Prakash">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{text}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://bhanuastro.in/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
{ICONS}{FONTS}"""


def bar(links):
    return ('<header class="bar"><a href="../" class="home"><img src="../assets/app-icon.svg" alt="" width="28" height="28"> '
            f'<span>Bhanu Prakash</span></a><nav class="links" aria-label="Site">{links}</nav></header>')


FOOTER = ('<footer class="site"><a href="../">← Back to the universe</a> · © 2026 Bhanu Prakash · '
          '<a href="../legal/">Legal &amp; privacy</a></footer>')

if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
for f in SRC.glob("*.js"):
    shutil.copy(f, OUT)
shutil.copytree(SRC / "vendor", OUT / "vendor")
(OUT / "brand.css").write_text(BRAND, encoding="utf8")

# The atlas
page = (SRC / "index.html").read_text(encoding="utf8")
count = re.search(r"atlas of (\d+) equations", page).group(1)
page = re.sub(r'<meta name="description"[^>]*>', "", page, count=1)
page = re.sub(r'<link rel="icon"[^>]*>\n?', "", page, count=1)
page = once(page, '<meta name="theme-color" content="#0b0e15">', '<meta name="theme-color" content="#05070f">')
page = re.sub(r"<title>.*?</title>\n?", lambda m: meta(
    f"Universe of Equations: {count} equations with live models",
    f"An interactive atlas of {count} equations in mathematics, physics and astronomy, with adjustable models, a step-by-step solver and a 3D studio.",
    URL), page, count=1)
start, end = page.index("<style>"), page.rindex("</style>")
page = page[:start] + restyle(page[start:end]) + '</style>\n<link rel="stylesheet" href="brand.css">' + page[end + len("</style>"):]
nav = re.search(r'<nav class="lab-nav">.*?</nav>', page).group(0)
page = re.sub(r'<body><div class="shell"><header class="topbar">.*?</header>', lambda m: "<body>" + bar(
    '<a href="../labs/">Labs</a><a href="../astrarium/">Astrarium</a><a href="../quiz/">Quiz</a>') + '<div class="shell">', page, count=1, flags=re.S)
page = once(page, "experiment with adjustable models.</p></div>", "experiment with adjustable models.</p>" + nav.replace(" ↗", " →") + "</div>")
page = re.sub(r'<footer class="footer">.*?</footer></div>', lambda m: "</div>" + FOOTER, page, count=1, flags=re.S)
page = page.replace("color:#738198", "color:#9aa1bb")
(OUT / "index.html").write_text(page, encoding="utf8")

# The solver and 3D studio
lab = (SRC / "lab.html").read_text(encoding="utf8")
lab = re.sub(r"<title>.*?</title>\n?", lambda m: '<meta name="theme-color" content="#05070f">\n' + meta(
    "Equation solver and 3D studio",
    "Solve, graph, differentiate and integrate equations step by step, convert units, and explore eight physics models in 3D.",
    URL + "lab.html"), lab, count=1)
lab = once(lab, '<link rel="stylesheet" href="lab.css">', '<link rel="stylesheet" href="lab.css">\n<link rel="stylesheet" href="brand.css">')
lab = re.sub(r"<header>.*?</header>", lambda m: bar(
    '<a href="./">Atlas</a><a href="#solver">Solver</a><a href="#studio">3D studio</a>'), lab, count=1, flags=re.S)
lab = once(lab, "</main>", "</main>\n" + FOOTER)
(OUT / "lab.html").write_text(lab, encoding="utf8")
css = restyle((SRC / "lab.css").read_text(encoding="utf8"))
css = css.replace('"Segoe UI",sans-serif', '"Instrument Sans",system-ui,sans-serif').replace("Cambria Math,serif", '"Space Grotesk",sans-serif')
css = re.sub(r"(?<![-\w,])monospace", '"IBM Plex Mono",ui-monospace,monospace', css)
(OUT / "lab.css").write_text(css + "\n.bar .links a.active{color:var(--amber)}\n#examples button,#reset,button{border-radius:999px}\n", encoding="utf8")
print("Built", OUT)

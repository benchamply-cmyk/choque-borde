"""Génère apercu/index.html : copie de app/index.html cadrée en téléphone (390 px)
pour la revue visuelle commentable (artifact claude.ai). Usage : python3 tools/apercu-mobile.py"""
import pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
src, out = ROOT / "app", ROOT / "apercu"
out.mkdir(exist_ok=True)
s = (src / "index.html").read_text(encoding="utf-8")
# Mise en page mobile forcée quelle que soit la largeur de l'écran
s = s.replace("@media(max-width:600px)", "@media all").replace("@media(max-width:820px)", "@media all")
# Les unités vw sont rapportées à un écran de 390 px
s = s.replace("90vw", "350px")
s = re.sub(r"(\d+(?:\.\d+)?)vw", lambda m: f"{float(m.group(1)) * 3.9:g}px", s)
css = """<style id="apercu-mobile">
/* Aperçu mobile (revue visuelle) : mise en page téléphone forcée, cadrée à 390 px */
html{background:#5b6670}
body{max-width:390px;margin:16px auto!important;min-height:calc(100vh - 32px);box-shadow:0 0 0 10px #1d2329,0 12px 40px rgba(0,0,0,.45);border-radius:22px;overflow-x:clip;position:relative}
#toast{position:fixed;max-width:350px}
</style>
</head>"""
s = s.replace("</head>", css, 1)
(out / "index.html").write_text(s, encoding="utf-8")
for f in ("icon-192.png", "icon-512.png", "icon.svg", "manifest.webmanifest"):
    shutil.copy(src / f, out / f)
print("apercu/index.html généré")

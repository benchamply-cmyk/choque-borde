"""Génère apercu/index.html : version autonome (un seul fichier) de app/index.html
cadrée en téléphone (390 px) pour la revue visuelle commentable (artifact claude.ai).

Générique : couvre automatiquement les nouvelles sections et les nouveaux modules
(scripts et feuilles de style locaux inlinés, toutes les media queries « max-width »
forcées). Usage : python3 tools/apercu-mobile.py  (code retour 1 si l'aperçu est incomplet)"""
import pathlib, re, shutil, sys, base64

ROOT = pathlib.Path(__file__).resolve().parent.parent
src, out = ROOT / "app", ROOT / "apercu"
LARGEUR = 390
out.mkdir(exist_ok=True)
s = (src / "index.html").read_text(encoding="utf-8")
s = s.replace("<head>", "<head><script>window.__CB_LEGACY=true;</script>", 1)
inlines = []


def local(nom):
    return not re.match(r"^(https?:)?//", nom) and (src / nom).is_file()


def script(m):
    nom = m.group(1)
    if not local(nom):
        return m.group(0)
    inlines.append(nom)
    code = (src / nom).read_text(encoding="utf-8").replace("</script", "<\\/script")
    return f"<script>/* {nom} */\n{code}\n</script>"


def feuille(m):
    nom = m.group(1)
    if not local(nom):
        return m.group(0)
    inlines.append(nom)
    css = (src / nom).read_text(encoding='utf-8')
    def data_url(match):
        f = (src / nom).parent / match.group(1).strip("'\"")
        if f.is_file() and f.suffix == '.ttf':
            return 'url(data:font/ttf;base64,' + base64.b64encode(f.read_bytes()).decode('ascii') + ')'
        return match.group(0)
    css = re.sub(r'url\(([^)]+)\)', data_url, css)
    return f"<style>/* {nom} */\n{css}\n</style>"


# 1. Scripts et CSS locaux inlinés : l'artifact est un fichier unique
s = re.sub(r'<script\s+src="([^"]+)"\s*>\s*</script>', script, s)
s = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', feuille, s)
# 2. Mise en page mobile forcée : toute media query max-width >= 390 px s'applique
s = re.sub(r"@media\s*\(max-width:\s*(\d+)px\)",
           lambda m: "@media all" if int(m.group(1)) >= LARGEUR else m.group(0), s)
# 3. Les unités vw sont rapportées à un écran de 390 px (90vw = largeur utile du toast)
s = s.replace("90vw", "350px")
s = re.sub(r"(\d+(?:\.\d+)?)vw", lambda m: f"{float(m.group(1)) * LARGEUR / 100:g}px", s)
css = f"""<style id="apercu-mobile">
/* Aperçu mobile (revue visuelle) : mise en page téléphone forcée, cadrée à {LARGEUR} px */
html{{background:#5b6670}}
body{{max-width:{LARGEUR}px;margin:16px auto!important;min-height:calc(100vh - 32px);box-shadow:0 0 0 10px #1d2329,0 12px 40px rgba(0,0,0,.45);border-radius:22px;overflow-x:clip;position:relative}}
#toast{{position:fixed;max-width:350px}}
</style>
</head>"""
s = s.replace("</head>", css, 1)
(out / "index.html").write_text(s, encoding="utf-8")
for f in src.iterdir():
    if f.is_file() and f.name not in inlines and f.suffix != ".html" and f.name != "sw.js":
        shutil.copy(f, out / f.name)

# Contrôles : aucune ressource locale non inlinée, toutes les sections présentes
restes = [n for n in re.findall(r'<script\s+src="([^"]+)"', s) if not re.match(r"^(https?:)?//", n)]
sections = re.findall(r'<section[^>]*\sid="([^"]+)"', s)
(out / "sections.txt").write_text("\n".join(sections) + "\n", encoding="utf-8")
print(f"apercu/index.html généré ({len(s) // 1024} Ko) : {len(sections)} sections, inlinés : {', '.join(inlines) or 'aucun'}")
print("Sections : " + " ".join(sections))
if restes:
    sys.exit("Scripts locaux non inlinés : " + ", ".join(restes))

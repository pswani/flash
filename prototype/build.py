"""Build the single-file demo using only the checked-in sources."""
from pathlib import Path
from base64 import b64encode

root = Path(__file__).resolve().parent
html = (root / "index.html").read_text()
fonts = root / "fonts"
faces = (fonts / "font.css").read_text()
for font in fonts.glob("*.woff2"):
    faces = faces.replace(font.name, "data:font/woff2;base64," + b64encode(font.read_bytes()).decode())
license = (fonts / "LICENSE.txt").read_text()
html = html.replace('<link rel="stylesheet" href="fonts/font.css">', f"<style>/*{license}*/\n{faces}</style>")
css = (root / "style.css").read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>")
for name in ["art.js", "study.js", "help.js", "app.js"]:
    script = (root / name).read_text()
    assert "</script" not in script.lower()
    html = html.replace(f'<script src="{name}"></script>', f"<script>{script}</script>")
(root / "Recall.html").write_text(html)


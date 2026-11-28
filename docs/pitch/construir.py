"""Arma el deck del pitch (HTML) y el script que lo exporta a docs/pitch.pdf.

Uso:
    python docs/pitch/construir.py --plantilla "<ruta a la plantilla oficial .pptx>"
    playwright-cli -s=pitch open about:blank
    playwright-cli -s=pitch run-code --filename=<carpeta de salida>/exportar.js

Los logos del evento se extraen de la plantilla oficial en cada build: la plantilla
no se sube al repo. Los logos de tecnologías salen de scripts/iconos (Simple Icons, CC0).
"""
import argparse
import json
import re
import shutil
import tempfile
import zipfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REPO = AQUI.parents[1]
LOGOS = {"ppt/media/image3.png": "image3.png",  # Build with IA: EduTech Hackathon
         "ppt/media/image2.png": "image2.png"}  # Una iniciativa de Eight Academy y n8n


def iconos():
    return {f.stem: "".join(re.findall(r"<path[^>]*/>", f.read_text(encoding="utf-8")))
            for f in sorted((REPO / "scripts" / "iconos").glob("*.svg"))}


def exportador(salida: Path) -> str:
    html = (salida / "pitch.html").as_posix()
    pdf = (REPO / "docs" / "pitch.pdf").as_posix()
    return f"""async page => {{
  await page.setViewportSize({{ width: 1920, height: 1080 }});
  await page.goto('file:///{html}');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.pdf({{ path: '{pdf}', width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true }});
  return 'PDF en {pdf}';
}}
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--plantilla", required=True, type=Path, help="Plantilla oficial del evento (.pptx)")
    ap.add_argument("--salida", type=Path, default=Path(tempfile.gettempdir()) / "portika-pitch")
    a = ap.parse_args()

    a.salida.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(a.plantilla) as z:
        for origen, destino in LOGOS.items():
            (a.salida / destino).write_bytes(z.read(origen))
    for svg in ("qr.svg", "qr-carne.svg"):
        shutil.copy(AQUI / svg, a.salida / svg)

    fuente = (AQUI / "pitch.src.html").read_text(encoding="utf-8")
    (a.salida / "pitch.html").write_text(fuente.replace("%%ICONS%%", json.dumps(iconos())), encoding="utf-8", newline="\n")
    (a.salida / "exportar.js").write_text(exportador(a.salida), encoding="utf-8", newline="\n")
    print(f"Deck listo en {a.salida / 'pitch.html'}")
    print(f"Exportar: playwright-cli -s=pitch run-code --filename={(a.salida / 'exportar.js').as_posix()}")


if __name__ == "__main__":
    main()

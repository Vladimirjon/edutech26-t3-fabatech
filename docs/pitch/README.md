# Fuente del deck del pitch

`docs/pitch.pdf` se genera desde estos archivos. Para cambiar el deck, edita `pitch.src.html` y vuelve a exportar.

| Archivo | Qué es |
| --- | --- |
| `pitch.src.html` | Las 6 diapositivas y el anexo, en HTML de 1920×1080. `%%ICONS%%` se reemplaza al construir |
| `qr.svg` | QR a `https://portika.vercel.app` |
| `qr-carne.svg` | QR del carné de EST-001 (token del seed, dato sintético) |
| `construir.py` | Extrae los logos del evento de la plantilla oficial, inserta los iconos de `scripts/iconos` y escribe el script de exportación |

## Exportar

```powershell
python docs/pitch/construir.py --plantilla "<ruta a la plantilla oficial .pptx>"
playwright-cli -s=pitch open about:blank
playwright-cli -s=pitch run-code --filename="<carpeta que imprime construir.py>/exportar.js"
```

- Las fuentes (Barlow Condensed, DM Sans y DM Mono) se cargan de Google Fonts al exportar, así que hace falta conexión. Quedan embebidas en el PDF.
- La plantilla oficial no se sube al repo: los logos del evento se leen de ella en cada build.
- Para regenerar un QR: `python -c "import segno; segno.make('<texto>', error='m').save('qr.svg', scale=10, border=0, dark='#14172B', light=None)"`.

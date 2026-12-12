#!/usr/bin/env python3
"""
Prepara imagens para o site.

Para cada foto da pasta de origem, gera:
  nome-800.webp   (usada nas grades)
  nome-1600.webp  (telas grandes / retina)
  nome-2560.webp  (tela cheia, alta qualidade)
e devolve um JSON com { src, w, h, lqip } — "lqip" é uma prévia minúscula,
borrada, que aparece na hora enquanto a imagem de verdade carrega.

Uso:
  python3 tools/preparar_imagens.py PASTA_ORIGEM media/nome-do-projeto

Precisa de: pip install pillow   (e pillow-heif para fotos .HEIC do iPhone)
"""
import base64, io, json, sys
from pathlib import Path
from PIL import Image, ImageOps

try:
    import pillow_heif  # opcional, para .heic
    pillow_heif.register_heif_opener()
except ImportError:
    pass

LARGURAS = [800, 1600, 2560]
QUALIDADE = {800: 78, 1600: 80, 2560: 84}
EXT = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic", ".heif"}


def preparar(origem: Path, destino: Path, prefixo_web: str):
    destino.mkdir(parents=True, exist_ok=True)
    saida = []
    for arq in sorted(p for p in origem.iterdir() if p.suffix.lower() in EXT):
        im = ImageOps.exif_transpose(Image.open(arq)).convert("RGB")
        w, h = im.size
        nome = arq.stem.lower().replace(" ", "-")
        for L in LARGURAS:
            alvo = im if w <= L else im.resize((L, round(h * L / w)), Image.LANCZOS)
            alvo.save(destino / f"{nome}-{L}.webp", "WEBP", quality=QUALIDADE[L], method=5)
        mini = im.resize((24, max(1, round(24 * h / w))), Image.LANCZOS)
        buf = io.BytesIO(); mini.save(buf, "WEBP", quality=40)
        r = w / h
        formato = "vertical" if r < 0.7 else "retrato" if r < 0.9 else "quadrado" if r < 1.15 else "horizontal"
        saida.append({
            "src": f"{prefixo_web}/{nome}",
            "w": w, "h": h, "formato": formato,
            "lqip": "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode(),
        })
        print(f"ok  {arq.name}  {w}x{h}", file=sys.stderr)
    return saida


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    origem, destino = Path(sys.argv[1]), Path(sys.argv[2])
    print(json.dumps(preparar(origem, destino, destino.as_posix()), ensure_ascii=False, indent=2))

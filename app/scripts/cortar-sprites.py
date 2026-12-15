"""Corta una hoja de 3x3 alimentos (foto en JPG + canal alfa en PNG) en una foto por alimento.

Uso: python3 scripts/cortar-sprites.py hoja_rgb.jpg hoja_a.png id1,id2,...,id9
Guarda public/comida/i/<id>.webp (máx. 320 px, fondo transparente, recortado al borde del alimento).
Un id "-" se salta esa casilla.
"""
import sys
from pathlib import Path

from PIL import Image

rgb_path, alpha_path, ids = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
rgb = Image.open(rgb_path).convert('RGB')
alpha = Image.open(alpha_path).convert('L').resize(rgb.size)
sheet = rgb.copy()
sheet.putalpha(alpha)
cols = rows = 3
w, h = sheet.size
out = Path(__file__).resolve().parent.parent / 'public' / 'comida' / 'i'
out.mkdir(parents=True, exist_ok=True)
for n, ident in enumerate(ids):
    if ident == '-':
        continue
    r, c = divmod(n, cols)
    cell = sheet.crop((c * w // cols, r * h // rows, (c + 1) * w // cols, (r + 1) * h // rows))
    # Recorte al alimento: lo casi transparente no cuenta (restos de antialias).
    box = cell.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not box:
        print('vacía:', ident)
        continue
    item = cell.crop(box)
    item.thumbnail((320, 320), Image.LANCZOS)
    item.save(out / f'{ident}.webp', quality=84, method=6)
    print(ident, item.size)

# La app lee la lista de fotos que hay desde src/data/itemImages.json.
listado = sorted(p.stem for p in out.glob('*.webp'))
(Path(__file__).resolve().parent.parent / 'src' / 'data' / 'itemImages.json').write_text(
    '[\n' + ',\n'.join(f'  "{i}"' for i in listado) + '\n]\n', encoding='utf-8')
print(len(listado), 'fotos en total')

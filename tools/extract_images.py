"""Langkah 1: pisahkan gambar base64 dari file Markdown bank soal.

Output:
  build/<prefix>.txt          -> teks Markdown tanpa data gambar
  img/<prefix>_<n>.webp  -> gambar (WebP, lebar maks 1400px)
"""
import base64, io, re, sys, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.dirname(ROOT)
SOURCES = [("Kumpulan Soal CBT.md", "k"), ("Setoran soal CBT.md", "s")]
IMG_DIR = os.path.join(ROOT, "img")
BUILD = os.path.join(ROOT, "build")
os.makedirs(IMG_DIR, exist_ok=True)
os.makedirs(BUILD, exist_ok=True)

DEF = re.compile(r"^\[(image\d+)\]:\s*<data:image/([a-z+]+);base64,([^>]+)>\s*$")
MAXW = 1400

for fname, prefix in SOURCES:
    text_lines = []
    n_img = 0
    with open(os.path.join(SRC, fname), encoding="utf-8") as fh:
        for line in fh:
            m = DEF.match(line)
            if not m:
                text_lines.append(line)
                continue
            name, kind, data = m.groups()
            out = os.path.join(IMG_DIR, f"{prefix}_{name[5:]}.webp")
            n_img += 1
            if os.path.exists(out):
                continue
            try:
                im = Image.open(io.BytesIO(base64.b64decode(data)))
                if im.mode not in ("RGB", "RGBA"):
                    im = im.convert("RGBA")
                if im.width > MAXW:
                    im = im.resize((MAXW, round(im.height * MAXW / im.width)), Image.LANCZOS)
                im.save(out, "WEBP", quality=80, method=5)
            except Exception as e:  # noqa
                print("gagal", fname, name, e, file=sys.stderr)
    with open(os.path.join(BUILD, prefix + ".txt"), "w", encoding="utf-8") as fh:
        fh.writelines(text_lines)
    print(fname, "gambar:", n_img, "baris teks:", len(text_lines))

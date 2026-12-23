"""Bantu-periksa: ubah sources/*.docx dan *.pdf ke teks (build/<nama>.txt).
docx: run yang disorot ditandai [[HL:warna]]...[[/HL]], tebal **...**; gambar jadi ![](img/<prefix>_<n>.webp)
pdf : teks per halaman + gambar diekstrak.
"""
import os, re, sys, zipfile, io
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "sources")
BUILD = os.path.join(ROOT, "build")
IMG = os.path.join(ROOT, "img")
os.makedirs(BUILD, exist_ok=True)
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"

def save_img(data, out):
    if os.path.exists(out):
        return True
    try:
        im = Image.open(io.BytesIO(data))
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGBA")
        if im.width > 1400:
            im = im.resize((1400, round(im.height * 1400 / im.width)))
        im.save(out, "WEBP", quality=80, method=5)
        return True
    except Exception as e:
        print("img gagal", out, e, file=sys.stderr)
        return False

def docx(path, prefix):
    z = zipfile.ZipFile(path)
    rels = {}
    rx = ET.fromstring(z.read("word/_rels/document.xml.rels"))
    for r in rx:
        rels[r.get("Id")] = r.get("Target")
    doc = ET.fromstring(z.read("word/document.xml"))
    body = doc.find(W + "body")
    out, n = [], 0
    def para_text(p):
        nonlocal n
        s = []
        num = p.find(f"{W}pPr/{W}numPr")
        for r in p.iter(W + "r"):
            rpr = r.find(W + "rPr")
            hl = None; bold = False
            if rpr is not None:
                h = rpr.find(W + "highlight")
                if h is not None and h.get(W + "val") not in (None, "none"):
                    hl = h.get(W + "val")
                sh = rpr.find(W + "shd")
                if hl is None and sh is not None and sh.get(W + "fill") not in (None, "auto", "FFFFFF", "ffffff"):
                    hl = "shd" + sh.get(W + "fill")
                b = rpr.find(W + "b")
                bold = b is not None and b.get(W + "val") not in ("0", "false")
            t = "".join((x.text or "") if x.tag == W + "t" else ("\t" if x.tag == W + "tab" else "") for x in r)
            for bl in r.iter(A + "blip"):
                rid = bl.get(R + "embed")
                tgt = rels.get(rid)
                if tgt:
                    n += 1
                    name = f"{prefix}_{n}.webp"
                    if save_img(z.read("word/" + tgt.lstrip("/").replace("word/", "")), os.path.join(IMG, name)):
                        t += f" ![](img/{name}) "
            if not t:
                continue
            if bold and t.strip():
                t = f"**{t}**"
            if hl and t.strip():
                t = f"[[HL]]{t}[[/HL]]"
            s.append(t)
        txt = "".join(s).replace("****", "")
        if num is not None and txt.strip():
            lvl = num.find(W + "ilvl")
            txt = "@LI" + (lvl.get(W + "val") if lvl is not None else "0") + "@ " + txt
        return txt
    for el in body:
        if el.tag == W + "p":
            out.append(para_text(el))
        elif el.tag == W + "tbl":
            for row in el.iter(W + "tr"):
                cells = [" ".join(para_text(p) for p in c.iter(W + "p")) for c in row.iter(W + "tc")]
                out.append("| " + " | ".join(cells) + " |")
    open(os.path.join(BUILD, prefix + ".txt"), "w", encoding="utf-8").write("\n".join(out))
    print(path, "paragraf", len(out), "gambar", n)

def pdf(path, prefix):
    import fitz
    d = fitz.open(path)
    out, n = [], 0
    for pno, page in enumerate(d):
        out.append(f"=== HALAMAN {pno+1} ===")
        blocks = page.get_text("dict")["blocks"]
        for b in blocks:
            if b["type"] == 1:
                n += 1
                name = f"{prefix}_{n}.webp"
                if b.get("width", 0) * b.get("height", 0) > 2500 and save_img(b["image"], os.path.join(IMG, name)):
                    out.append(f"![](img/{name})")
                continue
            for l in b["lines"]:
                line = ""
                for sp in l["spans"]:
                    t = sp["text"]
                    if not t.strip():
                        line += t; continue
                    bold = "Bold" in sp["font"] or (sp["flags"] & 16)
                    line += f"**{t}**" if bold else t
                out.append(line.replace("****", ""))
    open(os.path.join(BUILD, prefix + ".txt"), "w", encoding="utf-8").write("\n".join(out))
    print(path, "halaman", len(d), "gambar", n)

SOURCES = [
    ("Durian cumasi.docx", "d"),
    ("Warung Pak Pul rapi.pdf", "w"),
    ("CBT SOLO AGUSTUS 2026.docx", "so"),
    ("CBT Medan 2026.docx", "me"),
]
only = sys.argv[1:]
for fname, prefix in SOURCES:
    if only and prefix not in only:
        continue
    (pdf if fname.lower().endswith(".pdf") else docx)(os.path.join(SRC, fname), prefix)

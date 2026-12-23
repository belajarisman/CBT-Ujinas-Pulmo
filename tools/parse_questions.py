"""Langkah 2: ubah teks bank soal (build/k.txt, build/s.txt) menjadi JSON terstruktur.

Heuristik:
- Awal soal = baris bernomor (atau paragraf panjang tak bernomor) yang dalam beberapa
  baris berikutnya diikuti >=3 baris opsi (a-e / A-E / 1-5 / bullet).
- Opsi berakhir saat 5 opsi terkumpul atau muncul baris lain.
- Sisa teks sampai soal berikutnya = pembahasan.
- Kunci jawaban dideteksi dari: opsi diawali '#' (sorotan Google Docs), opsi yang
  seluruh isinya ditebalkan, tanda centang, atau baris 'Jawaban: X'.
  Bila lebih dari satu opsi bertanda, kunci dianggap tidak pasti (dikosongkan).
- Catatan setelah panah (->, →, ⇒) di opsi dipindah ke 'notes' supaya tidak
  membocorkan jawaban saat latihan.
"""
import json, os, re, hashlib, unicodedata
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, "build")
OUT = os.path.join(ROOT, "data")
os.makedirs(OUT, exist_ok=True)

LETTERS = "ABCDEF"

def unescape(s):
    s = re.sub(r"\\([\.\+\-\>\<\*\=\_\[\]\(\)\#\!~`|&:])", r"\1", s)
    s = s.replace("\u200b", "").replace("\u2060", "").replace("\xa0", " ")
    return s

IMG_RE = re.compile(r"!\[[^\]]*\]\[image(\d+)\]")

def fix_images(s, prefix):
    return IMG_RE.sub(lambda m: f"![](img/{prefix}_{m.group(1)}.webp)", s)

def strip_md(s):
    s = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", s)
    s = s.replace("**", "").replace("__", "")
    s = re.sub(r"(?<!\w)[*_](?=\S)|(?<=\S)[*_](?!\w)", "", s)
    s = re.sub(r"^#+\s*", "", s)
    return re.sub(r"\s+", " ", s).strip()

# ---------- klasifikasi baris ----------
LEAD = r"^[\s#>\*•·o\?]*"   # sisa format di depan label
OPT_LETTER = re.compile(LEAD + r"(?:\*\*)?\(?([A-Fa-f])(?:\*\*)?\s*[\.\)](?:\*\*)?\s+(.*\S.*)$")
OPT_LETTER_TIGHT = re.compile(LEAD + r"(?:\*\*)?([A-Fa-f])[\.\)](?:\*\*)?(\S.*)$")
NUM = re.compile(r"^[\s#>\*•·]*(?:\*\*)?(\d{1,3})\s*\\?[\.\)](?:\*\*)?\s*(.*)$")
BULLET = re.compile(r"^\s*(?:[\*•·o▪◦-])\s+(.*\S.*)$")
IMG_ONLY = re.compile(r"^[\s\*]*(!\[[^\]]*\]\[image\d+\][\s\*]*)+$")

def is_blank(l):
    return not l.strip() or l.strip() in ("*", "**", "\\*", "* ", "---") or re.fullmatch(r"[\s\\=_\-]*", l) is not None

def letter_opt(l):
    m = OPT_LETTER.match(l)
    if m:
        return m.group(1).upper(), m.group(2)
    m = OPT_LETTER_TIGHT.match(l)
    if m and len(m.group(2)) > 1 and not m.group(2)[0].isdigit():
        return m.group(1).upper(), m.group(2)
    return None

def num_line(l):
    m = NUM.match(l)
    if m:
        return int(m.group(1)), m.group(2)
    return None

def bullet(l):
    m = BULLET.match(l)
    return m.group(1) if m else None

def option_run(lines, i, kind=None, limit=14):
    """Hitung opsi berurutan mulai dari i. Return (kind, [(idx, raw_text, label)])"""
    opts = []
    j = i
    seen_nonopt = 0
    while j < len(lines) and len(opts) < 6:
        l = lines[j]
        if is_blank(l) or IMG_ONLY.match(l):
            j += 1
            continue
        lo = letter_opt(l)
        n = num_line(l)
        b = bullet(l)
        k = None
        if lo and (kind in (None, "L")):
            exp = LETTERS[len(opts)] if len(opts) < 6 else None
            if lo[0] == exp or (opts and lo[0] in LETTERS[:len(opts)+1]) or (not opts and lo[0] == "A"):
                k, t = "L", lo[1]
            elif opts:
                k, t = "L", lo[1]  # label salah urut tetap dianggap opsi
        if k is None and n and kind in (None, "N") and n[0] == len(opts) + 1 and n[1].strip():
            if len(strip_md(n[1])) < 260:
                k, t = "N", n[1]
        if k is None and n and kind in (None, "N") and n[0] == len(opts) + 1 and not n[1].strip() and opts:
            k, t = "N", ""  # opsi kosong (lupa)
        if k is None and b is not None and kind in (None, "B") and len(strip_md(b)) < 260:
            k, t = "B", b
        if k is None and opts and kind == "L" and len(opts) < 5 and not lo:
            # baris lanjutan opsi yang terbungkus (PDF): gabungkan bila baris berikutnya opsi huruf berikutnya
            jj = j + 1
            while jj < len(lines) and (is_blank(lines[jj]) or IMG_ONLY.match(lines[jj])):
                jj += 1
            nxt = letter_opt(lines[jj]) if jj < len(lines) else None
            if nxt and nxt[0] == LETTERS[len(opts)] and len(strip_md(l)) < 200:
                idx0, t0, r0 = opts[-1]
                opts[-1] = (idx0, (t0.rstrip() + " " + l.strip()), r0)
                j += 1
                continue
        if k is None:
            if opts:
                break
            seen_nonopt += 1
            if seen_nonopt > 3 or j - i > limit:
                break
            j += 1
            continue
        if kind is None:
            kind = k
        opts.append((j, t, l))
        j += 1
    return kind, opts, j

def looks_stem(text):
    t = strip_md(text)
    return len(t) >= 25

# ---------- deteksi kunci ----------
def option_marked(raw, text):
    s = raw.strip()
    if s.startswith("#"):
        return True
    body = text.strip()
    # seluruh opsi ditebalkan, termasuk label
    if re.match(r"^[\s#]*\*\*\s*\(?[A-Fa-f1-6][\.\)]", s) and s.rstrip().endswith("**") and s.count("**") >= 2:
        inner = s.strip("* ")
        if "**" not in inner:
            return True
    core = re.split(r"\s*(?:→|->|⇒|=>|-\\?>)\s*", body)[0].strip()
    if core.startswith("**") and core.endswith("**") and len(core) > 4 and core.count("**") == 2:
        return True
    if re.search(r"(✓|✅|✔|\(benar\)|\(jawaban\)|←\s*jawaban|\(v\)\s*$|\bjawab(an)?nya\b)", body, re.I):
        return True
    return False

ANS_LINE = re.compile(r"(?i)\b(jawaban|kunci(?: jawaban)?|jwb|answer|ans)\b\s*(?:yang benar|yg benar|benar)?\s*[:：=\-]*\s*\**\s*\(?([A-Ea-e])\b[\.\)\*]?")

def split_note(text):
    parts = re.split(r"\s*(?:→|⇒|=>|->|-\\?>|\u2192|\s--\s?)\s*", text, maxsplit=1)
    if len(parts) == 2 and parts[0].strip():
        return parts[0].strip(), parts[1].strip()
    return text.strip(), ""

def clean_opt(text):
    t = text.strip().rstrip("\\").strip()
    t = re.sub(r"\s*(✓|✅|✔|\(benar\)|\(jawaban\)|←\s*jawaban)\s*", " ", t, flags=re.I)
    t = t.strip()
    if t.startswith("**") and t.endswith("**") and t.count("**") == 2:
        t = t[2:-2].strip()
    t = t.strip("* ").strip() if t.count("**") % 2 == 1 else t
    return t

# ---------- topik ----------
TOPICS = [
    ("tb", "Tuberkulosis & TB RO", r"tuberkulo|\btb\b|oat\b|rifampi|isoniazid|bedaquil|bpal|mdr|xdr|tcm\b|mycobacter|ltbi|iltb|\btpt\b|\b3hp\b|lpa\b|katg|rpob|pncA|genexpert|xpert|delaman|pretomanid|clofazim|linezolid|levoflox|moxiflox|ntm\b|bta\b|ethambutol|etambutol|pirazinamid|streptomi"),
    ("onko", "Onkologi Toraks", r"kanker|karsinoma|carcinoma|adenokar|adenocar|tumor|tumour|egfr|alk\b|pd-?l1|nsclc|sclc|osimertinib|alectinib|afatinib|pembrolizumab|kemoterapi|chemotherap|radioterapi|radiotherap|metasta|mesotelioma|mesothelioma|timoma|thymoma|limfoma|lymphoma|staging|t\dn\dm\d|nodul|nodule|recist|onko|seminoma|teratoma|mediastin|keganasan|malignan|ldct|biopsi|biopsy|immunotherap|imunoterapi"),
    ("asma", "Asma", r"asma|asthma|gina\b|feno|omalizumab|mepolizumab|benralizumab|dupilumab|eosinofil|eosinophil"),
    ("ppok", "PPOK", r"ppok|copd|gold\b|emfisema|emphysema|bronkitis kronik|chronic bronchitis|cat score|mmrc|roflumilast|indacaterol|tiotropium|glycopyr"),
    ("infeksi", "Pneumonia & Infeksi Paru", r"pneumonia|cap\b|hap\b|vap\b|abses|abscess|bronkiektasis|bronchiectas|aspergil|pneumocystis|pcp\b|histoplasm|jamur|fungal|antibiotik|antibiotic|legionella|mycoplasma|covid|sars-cov|influenza|sepsis|meropenem|psi\b|curb|hiv\b|candida|cryptococ"),
    ("pleura", "Pleura & Pneumotoraks", r"pleura|efusi|effusion|pneumotora|pneumothora|wsd|chest tube|torakosentesis|thoracentesis|empiema|empyema|light'?s|pleurodes|ipc\b|hemotora|hemothora|chylo"),
    ("faal", "Faal Paru & Fisiologi", r"spirometri|spirometr|vep1|fev1|kvp|fvc|dlco|kapasitas|volume residu|residual volume|compliance|komplians|resistan(si|ce) (jalan|saluran|airway)|fisiologi|physiolog|v/?q|ventilasi-perfusi|ruang rugi|dead space|cpet|6mwt|uji jalan|bodyplet|plethysmo|metakolin|methacholine|provokasi"),
    ("intensif", "Gawat Darurat & Intensif", r"ventilator|ventilasi mekanik|mechanical ventilation|ards|gagal napas|respiratory failure|agd|analisis gas darah|asidosis|alkalosis|hfnc|niv\b|cpap\b|bipap|peep|weaning|intubas|icu\b|syok|shock|rox\b|p/?f ratio|pao2|paco2"),
    ("okupasi", "Paru Kerja & Lingkungan", r"okupasi|occupational|pneumokoniosis|pneumoconiosis|silikosis|silicosis|asbestos|asbes|batu bara|coal|pajanan|exposure|debu|dust|byssinosis|pekerja|worker|polusi|pollution|penyelam|dekompresi|ketinggian|altitude|karbon ?monoksida|carbon monoxide|hiperbarik|biomass"),
    ("ild", "PPI/ILD & Imunologi", r"interstisial|interstitial|ild\b|ipf\b|fibrosis|sarkoid|sarcoid|pneumonitis|hipersensitiv|hypersensitiv|vaskulitis|vasculitis|autoimun|autoimmun|limfosit|lymphocyt|sel t\b|t cell|th2|th1|interleukin|il-\d|imunologi|immunolog|makrofag|macrophage|antibod|vaksin|vaccine|sitokin|cytokin|komplemen"),
    ("vaskular", "Vaskular Paru & Kardiopulmoner", r"emboli|embolism|hipertensi pulmo|pulmonary hypertension|cor pulmonale|dvt|d-dimer|wells|antikoagul|anticoagul|trombo|thrombo|edema paru|pulmonary oedema|pulmonary edema"),
    ("intervensi", "Bronkoskopi & Intervensi", r"bronkoskop|bronchoscop|ebus|tbna|kriobiopsi|cryobiops|cryotherap|stent|pleuroskopi|thoracoscop|torakoskopi|apc\b|argon|laser|forceps|bal\b|lavage|mediastinoskopi|ttna|transtora"),
    ("tidur", "Gangguan Tidur", r"osa\b|apnea|apnoea|polisomnograf|polysomnog|ahi\b|mendengkur|snor|epworth|stop-?bang|hipoventilasi obes"),
    ("etik", "Etik, Medikolegal & Sistem Kesehatan", r"etik|ethic|bioetik|autonomy|otonomi|beneficence|maleficence|justice|informed consent|persetujuan|bpjs|jkn|rujuk|malpraktik|kode etik|undang|permenkes|kompeten|rahasia medis|kerahasiaan"),
    ("rokok", "Rokok & Rehabilitasi", r"berhenti merokok|smoking cessation|nikotin|nicotine|vareniklin|varenicline|rehabilitasi|rehabilitation|prochaska|transtheoretical|5a\b|vape|rokok elektrik|e-cig"),
]
TOPIC_RE = [(k, n, re.compile(p, re.I)) for k, n, p in TOPICS]

def classify(text):
    scores = Counter()
    for k, n, rx in TOPIC_RE:
        c = len(rx.findall(text))
        if c:
            scores[k] = c
    if not scores:
        return "lain"
    return scores.most_common(1)[0][0]

# ---------- parser utama ----------
def parse(prefix, source_label):
    raw = open(os.path.join(BUILD, prefix + ".txt"), encoding="utf-8").read().split("\n")
    # buang baris definisi gambar yang tersisa & baris kosong ekor
    lines0 = [l.rstrip().replace("\u2060", "").replace("\u00a0", " ") for l in raw if not re.match(r"^=== HALAMAN \d+ ===$", l.strip())]
    lines = []
    for l in lines0:
        # daftar bernomor Word -> bullet
        l = re.sub(r"^\s*@LI\d@\s*", "- ", l)
        # opsi yang tergabung dalam satu baris: "A. ...B. ...C. ..."
        if len(re.findall(r"(?:^|[^A-Za-z])[A-E]\.\s", l)) >= 3 and re.search(r"(?:^|\]\]|\s)A\.\s", l):
            parts = re.split(r"(?<=[^A-Za-z\s\[])\s*(?=(?:\[\[HL\]\])?[B-E]\.\s)", l)
            if len(parts) >= 3:
                lines.extend(p.strip() for p in parts)
                continue
        lines.append(l)
    # sorotan Word ([[HL]]) di awal opsi = kunci jawaban; di tempat lain hanya penekanan -> dibuang
    hl_lines = set()
    HLOPT = re.compile(r"^\s*(?:\[\[HL\]\]\s*(?:\*\*)?\s*\(?[A-Fa-f][\.\):]|(?:\*\*)?\(?[A-Fa-f][\.\):]\s*(?:\*\*)?\s*\[\[HL\]\]|-\s+\[\[HL\]\])")
    for i, l in enumerate(lines):
        if HLOPT.match(l):
            hl_lines.add(i)
        lines[i] = l.replace("[[HL]]", "").replace("[[/HL]]", "")
    n = len(lines)
    starts = []  # (line idx of stem start, idx of first option, kind, opts, end idx)
    i = 0
    last_q = 0
    while i < n:
        l = lines[i]
        if is_blank(l) or IMG_ONLY.match(l):
            i += 1
            continue
        nl = num_line(l)
        cand = False
        if nl and not letter_opt(l):
            num, txt = nl
            if txt.strip() and looks_stem(txt):
                cand = True
            elif not txt.strip():
                cand = True  # "**27.**" lalu stem di baris berikut
        elif not letter_opt(l) and not bullet(l) and not l.lstrip().startswith("|") and (len(strip_md(l)) >= 60 or (len(strip_md(l)) >= 15 and re.search(r"(\?|…|\.\.\.)\s*$", strip_md(l)))):
            cand = "free"
        if cand:
            # stem bisa beberapa paragraf: cari opsi dalam 14 baris ke depan
            j = i + 1
            found = None
            steps = 0
            while j < n and steps < 16:
                lj = lines[j]
                if is_blank(lj) or IMG_ONLY.match(lj):
                    j += 1
                    continue
                kind, opts, end = option_run(lines, j, limit=0)
                if kind and len(opts) >= 3 and opts[0][0] == j:
                    if cand == "free" and kind == "B" and prefix not in ("so", "me"):
                        break
                    found = (j, kind, opts, end)
                    break
                # stem lanjut; tapi kalau ketemu kandidat soal bernomor lain, berhenti
                nj = num_line(lj)
                if nj and nj[1].strip() and looks_stem(nj[1]) and not letter_opt(lj) and steps > 0:
                    break
                steps += 1
                j += 1
            if found:
                starts.append((i, *found))
                i = found[3]
                continue
        i += 1

    # bila stem memuat baris soal bernomor di tengahnya, mulai stem dari baris itu
    fixed = []
    for (s0, oi, kind, opts, oend) in starts:
        for k in range(oi - 1, s0, -1):
            nk = num_line(lines[k])
            if nk and nk[1].strip() and looks_stem(nk[1]) and not letter_opt(lines[k]):
                s0 = k
                break
        fixed.append((s0, oi, kind, opts, oend))
    starts = fixed
    questions = []
    for qi, (s, oi, kind, opts, oend) in enumerate(starts):
        nxt = starts[qi + 1][0] if qi + 1 < len(starts) else n
        stem_lines = lines[s:oi]
        # buang nomor di depan stem
        first = stem_lines[0]
        nl = num_line(first)
        if nl:
            first = nl[1]
        first = re.sub(r"^[#\s]+", "", first)
        first = re.sub(r"^(?:\**\s*\d{1,3}\s*\\?[\.\)]\**\s*)+", "", first)
        stem_lines = [first] + stem_lines[1:]
        # gambar & catatan yang diselipkan di antara opsi
        between = []
        opt_idx = {o[0] for o in opts}
        for k in range(oi, oend):
            if k in opt_idx:
                continue
            if lines[k].strip() and not is_blank(lines[k]):
                between.append(lines[k])
        expl_lines = between + lines[oend:nxt]
        options, notes, marked = [], [], []
        for idx, (li, text, rawl) in enumerate(opts):
            m = option_marked(rawl, text) or li in hl_lines
            txt = clean_opt(text)
            core, note = split_note(txt)
            core = clean_opt(core)
            options.append(unescape(core))
            notes.append(unescape(note))
            marked.append(m)
        answer = None
        how = None
        if sum(marked) == 1:
            answer = marked.index(True)
            how = "tanda"
        if answer is None:
            letters = set()
            for l in expl_lines[:20]:
                ul = unescape(l)
                for m in re.finditer(r"\*\*\s*([a-eA-E])[\.\)]\s", ul):
                    letters.add(m.group(1).upper())
                m2 = re.search(r"(?i)\(pilihan\s*([a-e])\)", ul)
                if m2:
                    letters.add(m2.group(1).upper())
            if len(letters) == 1:
                a = LETTERS.index(letters.pop())
                if a < len(options):
                    answer, how = a, "teks"
        if answer is None:
            for l in expl_lines[:12]:
                m = re.search(r"(?i)jawaban[^:\n]{0,20}:\s*(.+)", strip_md(unescape(l)))
                if m:
                    t = re.sub(r"[^a-z0-9]", "", m.group(1).lower())[:40]
                    hits = [k for k, o in enumerate(options) if t and len(t) > 4 and (re.sub(r"[^a-z0-9]", "", o.lower())[:len(t)] == t or t.startswith(re.sub(r"[^a-z0-9]", "", o.lower())[:20]) and len(o) > 4)]
                    if len(hits) == 1:
                        answer, how = hits[0], "teks"
                        break
        if answer is None:
            for l in expl_lines[:25]:
                m = ANS_LINE.search(strip_md(unescape(l)))
                if m:
                    a = LETTERS.index(m.group(2).upper())
                    if a < len(options):
                        answer, how = a, "teks"
                        break
        stem = unescape(fix_images("\n".join(stem_lines).strip(), prefix))
        expl = unescape(fix_images("\n".join(expl_lines).strip(), prefix))
        expl = re.sub(r"\n{3,}", "\n\n", expl)
        expl = re.sub(r"(?m)^\s*\\?={3,}\s*$", "", expl).strip()
        if not strip_md(stem) and not re.search(r"img/", stem):
            continue
        questions.append({
            "stem": stem,
            "options": options,
            "notes": notes if any(notes) else None,
            "answer": answer,
            "answerFrom": how,
            "explanation": expl or None,
            "source": source_label,
            "line": s + 1,
        })
    return questions

def norm_key(q):
    t = strip_md(q["stem"]).lower()
    t = unicodedata.normalize("NFKD", t)
    t = re.sub(r"[^a-z0-9]", "", t)
    o = re.sub(r"[^a-z0-9]", "", strip_md(" ".join(sorted(q["options"]))).lower())
    if len(t) >= 80:
        return t[:140]
    return t[:160] + "|" + o[:120]

def quality(q):
    return (q["answer"] is not None) * 1000 + len(q["explanation"] or "") + 50 * bool(q["notes"])

def main():
    allq = (parse("k", "Kumpulan Soal CBT") + parse("s", "Setoran soal CBT")
            + parse("d", "Durian cumasi") + parse("w", "Warung Pak Pul")
            + parse("so", "CBT Solo Agustus 2026") + parse("me", "CBT Medan 2026"))
    recall_cards()
    total = len(allq)
    groups = {}
    order = []
    for q in allq:
        k = norm_key(q)
        if k not in groups:
            groups[k] = []
            order.append(k)
        groups[k].append(q)
    out = []
    for k in order:
        g = groups[k]
        best = max(g, key=quality)
        # gabungkan pembahasan lain yang berbeda
        extra = []
        for q in g:
            if q is best:
                continue
            if best["answer"] is None and q["answer"] is not None:
                best["answer"], best["answerFrom"] = q["answer"], q["answerFrom"]
            if q["explanation"] and q["explanation"] not in (best["explanation"] or "") and len(q["explanation"]) > 40:
                extra.append(q["explanation"])
        if extra:
            best["explanation"] = ((best["explanation"] or "") + "\n\n---\n\n**Catatan dari versi lain soal ini:**\n\n" + "\n\n---\n\n".join(extra)).strip()
        best["dupes"] = len(g)
        out.append(best)
    # topik & id
    for q in out:
        blob = strip_md(q["stem"]) + " " + " ".join(q["options"])
        q["topic"] = classify(blob + " " + strip_md((q["explanation"] or "")[:400]))
        h = hashlib.sha1(norm_key(q).encode()).hexdigest()[:8]
        q["id"] = h
    # tulis
    topics = [{"id": k, "name": n} for k, n, _ in TOPICS] + [{"id": "lain", "name": "Lain-lain"}]
    stats = {
        "parsed": total,
        "unique": len(out),
        "duplicatesRemoved": total - len(out),
        "withAnswer": sum(q["answer"] is not None for q in out),
        "withExplanation": sum(bool(q["explanation"]) for q in out),
        "byTopic": Counter(q["topic"] for q in out),
    }
    with open(os.path.join(OUT, "questions.json"), "w", encoding="utf-8") as fh:
        json.dump({"topics": topics, "stats": stats, "questions": out}, fh, ensure_ascii=False, separators=(",", ":"))
    print(json.dumps(stats, indent=1, ensure_ascii=False))

def recall_cards():
    """Soal recall tanpa opsi yang ditulis 'soal ... : jawaban' -> kartu flashcard."""
    cards = []
    for prefix, label in (("d", "Durian cumasi"), ("w", "Warung Pak Pul"), ("s", "Setoran soal CBT"), ("so", "CBT Solo Agustus 2026"), ("me", "CBT Medan 2026")):
        path = os.path.join(BUILD, prefix + ".txt")
        if not os.path.exists(path):
            continue
        lines = [l.strip() for l in open(path, encoding="utf-8").read().split("\n")]
        for i, l in enumerate(lines):
            m = re.match(r"^\d{1,3}\s*[\.\)]\s*(.+)$", unescape(l))
            if not m:
                continue
            body = m.group(1).replace("\u2060", "").strip()
            # opsi di bawahnya? lewati
            nxt = next((x for x in lines[i + 1:i + 4] if x), "")
            if letter_opt(nxt):
                continue
            mm = re.match(r"^(.*[?:])\s*(?:jawaban\s*:?\s*)?([^?:]{2,160})$", body, re.I)
            if not mm or len(strip_md(mm.group(1))) < 15:
                continue
            ans = mm.group(2).strip()
            if len(ans) > 70 or re.match(r"^[\d\W]", ans) or len(re.findall(r"[A-Za-z]", ans)) < 3:
                continue
            q, a = mm.group(1).strip(), mm.group(2).strip()
            a = re.sub(r"(?i)^jawaban\s*", "", a)
            blob = q + " " + a
            cards.append({"id": "r" + hashlib.sha1(q.encode()).hexdigest()[:8], "topic": classify(blob),
                          "f": q, "b": a, "src": label})
    seen, out = set(), []
    for c in cards:
        if c["id"] not in seen:
            seen.add(c["id"]); out.append(c)
    with open(os.path.join(OUT, "recall.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False)
    print("kartu recall:", len(out))

if __name__ == "__main__":
    main()

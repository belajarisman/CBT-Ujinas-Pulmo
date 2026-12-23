# PulmoPrep: latihan CBT & OSCE Pulmonologi

Situs statis (tanpa build step) untuk belajar ujian Pulmonologi dan Kedokteran Respirasi:

- **Bank soal**: ±1.360 soal unik dari bank soal angkatan, per topik, dengan pencarian dan pembahasan.
- **Simulasi CBT**: ujian berwaktu, palet nomor, tandai ragu, coret opsi, rekap per topik.
- **Flashcard**: kartu high-yield dan kartu dari soal, dengan pengulangan berjarak (SM-2 sederhana).
- **OSCE**: 14 stasiun dengan skenario, walkthrough, kalimat yang diucapkan, poin kritis, timer, dan skor.
- Mode terang/gelap, progres tersimpan di peramban (localStorage), bisa diekspor/impor sebagai JSON.

## Password & enkripsi

Situs dikunci dengan password. Soal, OSCE, flashcard, dan semua gambar disimpan **terenkripsi**
(AES-GCM 256, kunci diturunkan dari password dengan PBKDF2-SHA256, 250.000 iterasi).
Password tidak tersimpan di situs maupun di repo. Tanpa password, `pack.bin` dan `img/paket-*.bin` tidak bisa dibaca.

Yang tidak dilindungi: tampilan halaman (HTML/CSS/JS) dan nama berkas. Siapa pun yang tahu
password bisa membagikannya, dan password yang lemah bisa ditebak dengan dicoba berulang kali.

## Struktur

```
site/                  -> yang dipublikasikan (hanya berkas terenkripsi)
  index.html
  assets/app.css, app.js
  data/meta.json       -> salt & jumlah iterasi (tidak rahasia)
  data/pack.bin        -> soal + recall + OSCE + flashcard, terenkripsi
  img/paket-NN.bin     -> semua gambar soal (terenkripsi per gambar), digabung per ~5 MB
data/                  -> data asli, TIDAK diunggah (.gitignore)
  questions.json, recall.json, osce.js, flashcards.js
img/                   -> gambar asli WebP, TIDAK diunggah
sources/               -> dokumen sumber (docx/pdf), TIDAK diunggah
tools/
  extract_images.py    -> memisahkan gambar base64 dari file .md
  dump_sources.py      -> mengubah docx/pdf menjadi teks (perlu PyMuPDF untuk PDF)
  parse_questions.py   -> mengubah teks soal menjadi data/questions.json
  encrypt.mjs          -> mengenkripsi data/ dan img/ ke site/
.github/workflows/pages.yml -> deploy otomatis ke GitHub Pages
```

## Memperbarui soal

```
python tools/extract_images.py      # untuk file .md
python tools/dump_sources.py        # untuk docx/pdf di sources/
python tools/parse_questions.py
node tools/encrypt.mjs              # password dibaca dari berkas .pp-password (tidak diunggah)
```

Ganti password: tulis password baru di `.pp-password`, hapus `site/data/meta.json`, lalu jalankan
`node tools/encrypt.mjs` lagi. Semua berkas di `site/data` dan `site/img` berubah dan perlu diunggah ulang.

## Menjalankan lokal

```
python -m http.server 8765 --directory site
```

Lalu buka http://localhost:8765.

## Deploy

Push ke branch `main`, lalu di GitHub buka **Settings → Pages → Source: GitHub Actions**.

## Catatan

Soal recall dan gambar dari buku/pedoman dapat memiliki hak cipta; gunakan untuk belajar terbatas.

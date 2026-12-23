// Langkah 3: enkripsi data & gambar untuk situs (AES-GCM 256, kunci dari password lewat PBKDF2-SHA256).
// Pakai:  node tools/encrypt.mjs            (password dibaca dari .pp-password, atau env PP_PASSWORD)
// Hasil:  site/data/meta.json  (salt + iterasi, tidak rahasia)
//         site/data/pack.bin   (soal, recall, OSCE, flashcard — terenkripsi)
//         site/img/<nama>.bin  (gambar terenkripsi; hanya dibuat ulang bila sumber berubah)
// Password TIDAK disimpan di situs. Ganti password => hapus site/data/meta.json lalu jalankan lagi (semua file berubah).
import { webcrypto as crypto } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data"), IMG = path.join(ROOT, "img");
const OUT_DATA = path.join(ROOT, "site", "data"), OUT_IMG = path.join(ROOT, "site", "img");
const ITER = 250000;

let pw = process.env.PP_PASSWORD;
const pwFile = path.join(ROOT, ".pp-password");
if (!pw && fs.existsSync(pwFile)) pw = fs.readFileSync(pwFile, "utf8").trim();
if (!pw) { console.error("Password belum diisi: buat berkas .pp-password atau set PP_PASSWORD"); process.exit(1); }

fs.mkdirSync(OUT_DATA, { recursive: true });
fs.mkdirSync(OUT_IMG, { recursive: true });
const metaPath = path.join(OUT_DATA, "meta.json");
let meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : null;
const fresh = !meta;
if (fresh) meta = { v: 1, kdf: "PBKDF2-SHA256", iter: ITER, salt: Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64") };

const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt: Buffer.from(meta.salt, "base64"), iterations: meta.iter },
  base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);

async function enc(bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv); out.set(ct, 12);
  return out;
}
function loadGlobal(file, name) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(DATA, file), "utf8"), ctx);
  return ctx.window[name];
}

const pack = {
  db: JSON.parse(fs.readFileSync(path.join(DATA, "questions.json"), "utf8")),
  recall: fs.existsSync(path.join(DATA, "recall.json")) ? JSON.parse(fs.readFileSync(path.join(DATA, "recall.json"), "utf8")) : [],
  osce: loadGlobal("osce.js", "OSCE_STATIONS"),
  hy: loadGlobal("flashcards.js", "HY_CARDS"),
};
// gambar: tiap gambar dienkripsi sendiri, lalu digabung ke beberapa berkas paket (~5 MB) agar mudah diunggah.
// Indeks (nama -> [paket, offset, panjang]) ikut terenkripsi di pack.bin.
const CHUNK = 5 * 1024 * 1024;
const idx = {};
const chunks = [];
let cur = [], curLen = 0;
const files = fs.readdirSync(IMG).filter((f) => /\.(webp|png|jpe?g|gif)$/i.test(f)).sort();
for (const f of files) {
  const blob = await enc(fs.readFileSync(path.join(IMG, f)));
  if (curLen && curLen + blob.length > CHUNK) { chunks.push(cur); cur = []; curLen = 0; }
  idx[f.replace(/\.[^.]+$/, "")] = [chunks.length, curLen, blob.length];
  cur.push(blob); curLen += blob.length;
}
if (cur.length) chunks.push(cur);
for (const f of fs.readdirSync(OUT_IMG)) fs.unlinkSync(path.join(OUT_IMG, f));
chunks.forEach((parts, i) => fs.writeFileSync(path.join(OUT_IMG, `paket-${String(i).padStart(2, "0")}.bin`), Buffer.concat(parts)));
pack.img = idx;

fs.writeFileSync(path.join(OUT_DATA, "pack.bin"), await enc(new TextEncoder().encode(JSON.stringify(pack))));
fs.writeFileSync(metaPath, JSON.stringify(meta));
console.log(`pack.bin ok (${pack.db.questions.length} soal, ${pack.osce.length} OSCE, ${pack.hy.length} kartu) · ${files.length} gambar dalam ${chunks.length} paket${fresh ? " · salt baru" : ""}`);

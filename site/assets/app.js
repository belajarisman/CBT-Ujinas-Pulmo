/* PulmoPrep — SPA tanpa build step. Data terenkripsi: data/pack.bin + img/*.bin (lihat tools/encrypt.mjs) */
(function () {
  "use strict";

  // ---------------- ikon (gaya Lucide, stroke 2) ----------------
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    exam: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3"/><path d="m9 13 2 2 4-4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    steth: '<path d="M5 3v6a5 5 0 0 0 10 0V3"/><path d="M10 14v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v-4M12 15V7M17 15v-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    flag: '<path d="M4 22V4a1 1 0 0 1 1-1h11l-2 4 2 4H5"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    pause: '<path d="M8 4v16M16 4v16"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
    strike: '<path d="M4 12h16M7 5h7a3 3 0 0 1 0 6M8 19h7a3 3 0 0 0 2-5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    lungs: '<path d="M12 4v8"/><path d="M12 10c-1.5 1-3 1.5-3 1.5"/><path d="M12 10c1.5 1 3 1.5 3 1.5"/><path d="M9 7.5C6 8 3.5 12 3.5 17.5c0 1.7 1 2.5 2.5 2.5 2.4 0 4-1.6 4-4V8.5c0-.6-.4-1-1-1z"/><path d="M15 7.5c3 .5 5.5 4.5 5.5 10 0 1.7-1 2.5-2.5 2.5-2.4 0-4-1.6-4-4V8.5c0-.6.4-1 1-1z"/>',
  };
  const icon = (n, cls) => `<svg class="icon ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  function hydrateIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = icon(el.dataset.icon);
      el.removeAttribute("data-icon");
    });
  }

  // ---------------- util ----------------
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LET = "ABCDEF";
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const fmtTime = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
  const today = () => Math.floor(Date.now() / 86400000);
  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3000);
  }

  // ---------------- markdown mini ----------------
  function inline(s) {
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, src) => `<img data-enc="${src}" alt="${alt || "Gambar soal"}" decoding="async">`);
    s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
    s = s.replace(/\*\*/g, "");
    s = s.replace(/(^|\s)(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    return s;
  }
  function md(src) {
    if (!src) return "";
    const lines = String(src).replace(/\r/g, "").split("\n");
    let out = [], list = null, para = [];
    const flushP = () => { if (para.length) { out.push("<p>" + para.map(inline).join("<br>") + "</p>"); para = []; } };
    const flushL = () => { if (list) { out.push(`<${list.t}>` + list.items.map((i) => "<li>" + inline(i) + "</li>").join("") + `</${list.t}>`); list = null; } };
    for (let i = 0; i < lines.length; i++) {
      let l = lines[i];
      const t = l.trim();
      if (!t) { flushP(); flushL(); continue; }
      if (/^(-{3,}|_{3,}|={3,})$/.test(t)) { flushP(); flushL(); out.push("<hr>"); continue; }
      let m;
      if ((m = t.match(/^(#{1,6})\s+(.*)$/))) { flushP(); flushL(); const lv = Math.min(6, m[1].length + 2); out.push(`<h${lv}>${inline(m[2])}</h${lv}>`); continue; }
      if (t.startsWith("|") && t.endsWith("|")) {
        flushP(); flushL();
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) { rows.push(lines[i].trim()); i++; }
        i--;
        const cells = rows.filter((r) => !/^\|[\s:|-]+\|$/.test(r)).map((r) => r.slice(1, -1).split("|").map((c) => "<td>" + inline(c.trim()) + "</td>").join(""));
        out.push("<table>" + cells.map((c) => "<tr>" + c + "</tr>").join("") + "</table>");
        continue;
      }
      if ((m = t.match(/^>\s?(.*)$/))) { flushP(); flushL(); out.push("<blockquote>" + inline(m[1]) + "</blockquote>"); continue; }
      if ((m = t.match(/^(?:[*•·▪◦-]|o)\s+(.*)$/))) { flushP(); if (!list || list.t !== "ul") { flushL(); list = { t: "ul", items: [] }; } list.items.push(m[1]); continue; }
      if ((m = t.match(/^\d{1,2}[.)]\s+(.*)$/))) { flushP(); if (!list || list.t !== "ol") { flushL(); list = { t: "ol", items: [] }; } list.items.push(m[1]); continue; }
      flushL(); para.push(t);
    }
    flushP(); flushL();
    return out.join("");
  }
  const plain = (s) => String(s || "").replace(/!\[[^\]]*\]\([^)]*\)/g, " [gambar] ").replace(/[*#>_`]/g, "").replace(/\s+/g, " ").trim();

  // ---------------- penyimpanan ----------------
  const KEY = "pp-v1";
  const S = Object.assign({ att: {}, flags: {}, keys: {}, srs: {}, exams: [], osce: {}, last: null }, JSON.parse(localStorage.getItem(KEY) || "{}"));
  let saveT;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(S)), 150); };

  // ---------------- data ----------------
  let DB = null, Q = [], QMAP = {}, TOPICS = [], TMAP = {};
  let OSCE = [], HY = [];
  // ---------------- kunci & dekripsi ----------------
  const KSTORE = "pp-k";
  let CKEY = null;
  const b64 = (u8) => btoa(String.fromCharCode(...u8));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decryptBytes(buf, key) {
    const u = new Uint8Array(buf);
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, key || CKEY, u.slice(12));
  }
  async function deriveKey(pw) {
    const meta = await (await fetch("data/meta.json", { cache: "no-cache" })).json();
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: unb64(meta.salt), iterations: meta.iter },
      base, { name: "AES-GCM", length: 256 }, true, ["decrypt"]);
  }
  async function openPack(key) {
    const r = await fetch("data/pack.bin", { cache: "no-cache" });
    if (!r.ok) throw new Error("data/pack.bin tidak ditemukan");
    const plainBuf = await decryptBytes(await r.arrayBuffer(), key); // gagal => password salah
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }
  async function storedKey() {
    const raw = sessionStorage.getItem(KSTORE) || localStorage.getItem(KSTORE);
    if (!raw) return null;
    try { return await crypto.subtle.importKey("raw", unb64(raw), "AES-GCM", true, ["decrypt"]); } catch (e) { return null; }
  }
  async function rememberKey(key, persist) {
    const raw = b64(new Uint8Array(await crypto.subtle.exportKey("raw", key)));
    sessionStorage.setItem(KSTORE, raw);
    if (persist) localStorage.setItem(KSTORE, raw); else localStorage.removeItem(KSTORE);
  }
  function lockSite() { sessionStorage.removeItem(KSTORE); localStorage.removeItem(KSTORE); location.reload(); }
  const IMGCACHE = new Map(), CHUNKS = new Map();
  let IMGIDX = {};
  const chunkName = (i) => `img/paket-${String(i).padStart(2, "0")}.bin`;
  function wholeChunk(i) {
    if (!CHUNKS.has(i)) CHUNKS.set(i, fetch(chunkName(i)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }));
    return CHUNKS.get(i);
  }
  async function imgBytes(name) {
    const e = IMGIDX[name];
    if (!e) throw new Error("tidak ada");
    const [c, off, len] = e;
    if (!CHUNKS.has(c)) {
      try {
        const r = await fetch(chunkName(c), { headers: { Range: `bytes=${off}-${off + len - 1}` } });
        if (r.status === 206) return r.arrayBuffer();
        if (r.ok) CHUNKS.set(c, r.arrayBuffer()); // server tanpa dukungan Range: simpan seluruh paket
      } catch (x) { /* coba unduh utuh */ }
    }
    return (await wholeChunk(c)).slice(off, off + len);
  }
  function imgURL(src) {
    if (!IMGCACHE.has(src)) {
      const name = src.split("/").pop().replace(/\.[^.]+$/, "");
      IMGCACHE.set(src, imgBytes(name).then((b) => decryptBytes(b)).then((d) => URL.createObjectURL(new Blob([d], { type: "image/webp" }))));
    }
    return IMGCACHE.get(src);
  }
  const imgIO = "IntersectionObserver" in window ? new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { imgIO.unobserve(e.target); showImg(e.target); }
  }), { rootMargin: "400px" }) : null;
  function showImg(el) {
    const src = el.dataset.enc; el.removeAttribute("data-enc"); el.classList.add("loading");
    imgURL(src).then((u) => { el.src = u; el.classList.remove("loading"); })
      .catch(() => { el.classList.remove("loading"); el.classList.add("broken"); el.alt = "Gambar gagal dimuat"; });
  }
  function decryptImages(root) {
    $$("img[data-enc]", root).forEach((el) => (imgIO ? imgIO.observe(el) : showImg(el)));
  }
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType === 1) { if (n.matches("img[data-enc]")) decryptImages(n.parentNode); else if (n.querySelector("img[data-enc]")) decryptImages(n); }
  }))).observe(document.body, { childList: true, subtree: true });

  async function load(pack) {
    DB = pack.db;
    OSCE = pack.osce || [];
    HY = pack.hy || [];
    IMGIDX = pack.img || {};
    Q = DB.questions;
    Q.forEach((q, i) => { q.n = i + 1; QMAP[q.id] = q; q._txt = (plain(q.stem) + " " + q.options.join(" ")).toLowerCase(); });
    TOPICS = DB.topics.filter((t) => Q.some((q) => q.topic === t.id));
    TOPICS.forEach((t) => (TMAP[t.id] = t));
    (pack.recall || []).forEach((c) => HY.push(Object.assign({ recall: true }, c)));
  }
  const keyOf = (q) => (q.answer != null ? q.answer : S.keys[q.id] != null ? S.keys[q.id] : null);
  const keySrc = (q) => (q.answer != null ? "bank" : S.keys[q.id] != null ? "saya" : null);
  function topicStats(tid) {
    const qs = tid ? Q.filter((q) => q.topic === tid) : Q;
    let done = 0, ok = 0, graded = 0;
    qs.forEach((q) => { const a = S.att[q.id]; if (a) { done++; if (a.ok != null) { graded++; if (a.ok) ok++; } } });
    return { total: qs.length, done, ok, graded, keyed: qs.filter((q) => keyOf(q) != null).length };
  }
  function record(q, sel) {
    const k = keyOf(q);
    const ok = k == null ? null : sel === k;
    const prev = S.att[q.id] || { n: 0, c: 0 };
    S.att[q.id] = { sel, ok, n: prev.n + 1, c: prev.c + (ok ? 1 : 0), t: Date.now() };
    S.last = q.id;
    save();
    return ok;
  }

  // ---------------- navigasi ----------------
  const NAV = [
    ["#/", "home", "Beranda"],
    ["#/bank", "book", "Bank Soal"],
    ["#/ujian", "exam", "Simulasi CBT"],
    ["#/flashcard", "layers", "Flashcard"],
    ["#/osce", "steth", "OSCE"],
    ["#/statistik", "chart", "Progres"],
    ["#/tentang", "info", "Tentang"],
  ];
  const BOTTOM = ["#/", "#/bank", "#/ujian", "#/flashcard", "#/osce"];
  function renderNav(path) {
    const sec = "#/" + (path.split("/")[1] || "");
    const isCur = (h) => (h === "#/" ? sec === "#/" : sec === h || (h === "#/bank" && sec === "#/soal"));
    $("#nav").innerHTML = NAV.map(([h, ic, l]) => `<a href="${h}" ${isCur(h) ? 'aria-current="page"' : ""}>${icon(ic)}<span>${l}</span></a>`).join("");
    $("#bottomnav").innerHTML = NAV.filter((n) => BOTTOM.includes(n[0])).map(([h, ic, l]) => `<a href="${h}" ${isCur(h) ? 'aria-current="page"' : ""}>${icon(ic)}<span>${l.replace("Simulasi ", "")}</span></a>`).join("");
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem("pp-theme", t);
    const dark = t === "dark";
    $$("[data-theme-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === t)));
    $$(".theme-toggle").forEach((b) => { b.setAttribute("aria-pressed", String(dark)); b.setAttribute("aria-label", dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"); b.title = dark ? "Mode terang" : "Mode gelap"; });
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = dark ? "#0a1419" : "#0b6e86";
  }

  function parseHash() {
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = h.split("?");
    return { path, params: new URLSearchParams(qs || "") };
  }
  let cleanup = null;
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const { path, params } = parseHash();
    renderNav("#" + path);
    const parts = path.split("/").filter(Boolean);
    const main = $("#main");
    let html = "";
    try {
      switch (parts[0]) {
        case undefined: html = viewHome(); break;
        case "bank": html = viewBank(params); break;
        case "topik": html = viewTopic(parts[1]); break;
        case "soal": html = viewQuestion(parts[1], params); break;
        case "ujian": html = parts[1] === "jalan" ? viewExamRun() : parts[1] === "hasil" ? viewExamResult(parts[2]) : viewExamSetup(); break;
        case "flashcard": html = parts[1] ? viewFlashSession(parts[1]) : viewFlashHome(); break;
        case "osce": html = parts[1] ? viewOsceStation(parts[1], params) : viewOsceList(); break;
        case "statistik": html = viewStats(); break;
        case "tentang": html = viewAbout(); break;
        default: html = `<div class="empty">${icon("alert")}<p>Halaman tidak ditemukan.</p><a class="btn" href="#/">Kembali ke beranda</a></div>`;
      }
    } catch (e) { console.error(e); html = `<div class="callout red">Terjadi kesalahan: ${esc(e.message)}</div>`; }
    main.innerHTML = `<div class="view-enter">${html}</div>`;
    hydrateIcons(main);
    bindImages(main);
    const after = AFTER[parts[0] || "home"];
    if (after) cleanup = after(parts, params) || null;
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  const AFTER = {};
  function bindImages(root) {
    root.addEventListener("click", (e) => {
      const img = e.target.closest(".md img, .qstem img");
      if (!img) return;
      const lb = document.createElement("div");
      lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Gambar diperbesar (klik untuk menutup)");
      lb.innerHTML = `<img src="${img.getAttribute("src")}" alt="${esc(img.alt)}">`;
      const close = () => { lb.remove(); document.removeEventListener("keydown", onk); };
      const onk = (ev) => { if (ev.key === "Escape") close(); };
      lb.addEventListener("click", close); document.addEventListener("keydown", onk);
      document.body.appendChild(lb);
    });
  }

  // ---------------- BERANDA ----------------
  function viewHome() {
    const st = topicStats();
    const due = hyDueCount() + qDueCount();
    const acc = pct(st.ok, st.graded);
    const last = S.last && QMAP[S.last];
    return `<div class="container">
      <section class="hero">
        <div class="hero-lungs">${icon("lungs")}</div>
        <span class="chip" style="background:rgba(255,255,255,.16);color:#fff;border-color:transparent">Pulmonologi &amp; Kedokteran Respirasi</span>
        <h1 style="margin-top:12px">Belajar terarah untuk CBT dan OSCE paru</h1>
        <p>${Q.length.toLocaleString("id")} soal dari bank soal angkatan, ${OSCE.length} stasiun OSCE dengan walkthrough langkah demi langkah, dan flashcard dengan pengulangan berjarak.</p>
        <div class="row" style="margin-top:18px">
          <a class="btn primary" href="#/ujian">${icon("play")}Mulai simulasi CBT</a>
          <a class="btn" href="#/flashcard">${icon("layers")}Flashcard hari ini${due ? ` · ${due}` : ""}</a>
          ${last ? `<a class="btn" href="#/soal/${last.id}">${icon("right")}Lanjutkan soal terakhir</a>` : ""}
        </div>
      </section>
      <div class="grid cols-4" style="margin-bottom:24px">
        <div class="card stat"><b>${st.done}</b><span>soal sudah dikerjakan dari ${st.total}</span></div>
        <div class="card stat"><b>${st.graded ? acc + "%" : "–"}</b><span>akurasi (soal berkunci)</span></div>
        <div class="card stat"><b>${Object.keys(S.flags).length}</b><span>soal ditandai</span></div>
        <div class="card stat"><b>${due}</b><span>kartu jatuh tempo hari ini</span></div>
      </div>
      <h2>Mode belajar</h2>
      <div class="grid cols-3" style="margin-bottom:28px">
        ${feature("#/bank", "book", "Bank soal & pembahasan", "Telusuri per topik, cari kata kunci, kerjakan satu per satu dengan pembahasan langsung.")}
        ${feature("#/ujian", "exam", "Simulasi CBT", "Ujian berwaktu dengan palet nomor, tandai ragu, coret opsi, dan rekap per topik.")}
        ${feature("#/flashcard", "layers", "Flashcard", "Kartu high-yield (GOLD, GINA, TB RO, TNM, ventilator) dan kartu dari soal, dengan jadwal ulang otomatis.")}
        ${feature("#/osce", "steth", "OSCE walkthrough", "Skenario, langkah, kalimat yang diucapkan, poin kritis, rubrik, dan pertanyaan penguji.")}
        ${feature("#/statistik", "chart", "Progres", "Lihat topik terlemah, riwayat ujian, dan cadangkan progres Anda.")}
        ${feature("#/tentang", "info", "Tentang data", "Asal soal, cara kunci jawaban dibaca, dan cara menambah kunci sendiri.")}
      </div>
      <div class="spread"><h2>Topik</h2><a href="#/bank" class="small">Lihat semua soal</a></div>
      <div class="grid cols-3">${TOPICS.map(topicCard).join("")}</div>
    </div>`;
  }
  const feature = (h, ic, t, d) => `<a class="card feature" href="${h}"><span class="ico">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></a>`;
  function topicCard(t) {
    const s = topicStats(t.id);
    return `<a class="card topic-card" href="#/topik/${t.id}">
      <div class="spread"><b>${esc(t.name)}</b><span class="chip">${s.total} soal</span></div>
      <div class="bar" role="img" aria-label="${pct(s.done, s.total)}% dikerjakan"><i style="width:${pct(s.done, s.total)}%"></i></div>
      <div class="spread small muted"><span>${s.done} dikerjakan</span><span>${s.graded ? "Akurasi " + pct(s.ok, s.graded) + "%" : s.keyed + " berkunci"}</span></div>
    </a>`;
  }

  // ---------------- TOPIK ----------------
  function viewTopic(tid) {
    const t = TMAP[tid];
    if (!t) return `<div class="empty">Topik tidak ditemukan.</div>`;
    const s = topicStats(tid);
    const cards = HY.filter((c) => c.topic === tid).length;
    return `<div class="container">
      <a href="#/" class="small">${icon("left")} Beranda</a>
      <h1 style="margin-top:10px">${esc(t.name)}</h1>
      <div class="grid cols-4" style="margin:18px 0 24px">
        <div class="card stat"><b>${s.total}</b><span>soal</span></div>
        <div class="card stat"><b>${s.done}</b><span>dikerjakan</span></div>
        <div class="card stat"><b>${s.graded ? pct(s.ok, s.graded) + "%" : "–"}</b><span>akurasi</span></div>
        <div class="card stat"><b>${cards}</b><span>kartu high-yield</span></div>
      </div>
      <div class="grid cols-3">
        ${feature(`#/bank?topic=${tid}`, "book", "Kerjakan per soal", "Mode tutor: pembahasan muncul setelah menjawab.")}
        ${feature(`#/ujian?topic=${tid}`, "exam", "Simulasi topik ini", "Atur jumlah soal dan waktu.")}
        ${feature(`#/flashcard/t-${tid}`, "layers", "Flashcard topik ini", "Kartu high-yield dan kartu dari soal.")}
      </div>
    </div>`;
  }

  // ---------------- BANK SOAL ----------------
  let lastList = [];
  function filterQs(p) {
    const topic = p.get("topic") || "", f = p.get("f") || "all", term = (p.get("q") || "").toLowerCase().trim();
    let qs = Q;
    if (topic) qs = qs.filter((q) => q.topic === topic);
    if (term) { const ws = term.split(/\s+/); qs = qs.filter((q) => ws.every((w) => q._txt.includes(w))); }
    if (f === "new") qs = qs.filter((q) => !S.att[q.id]);
    if (f === "wrong") qs = qs.filter((q) => S.att[q.id] && S.att[q.id].ok === false);
    if (f === "flag") qs = qs.filter((q) => S.flags[q.id]);
    if (f === "key") qs = qs.filter((q) => keyOf(q) != null);
    if (f === "expl") qs = qs.filter((q) => q.explanation);
    if (f === "img") qs = qs.filter((q) => /img\//.test(q.stem));
    return qs;
  }
  function viewBank(p) {
    const qs = filterQs(p);
    lastList = qs.map((q) => q.id);
    const page = Math.max(1, +p.get("page") || 1), per = 30, pages = Math.max(1, Math.ceil(qs.length / per));
    const cur = qs.slice((page - 1) * per, page * per);
    const F = [["all", "Semua"], ["new", "Belum dikerjakan"], ["wrong", "Salah"], ["flag", "Ditandai"], ["key", "Ada kunci"], ["expl", "Ada pembahasan"], ["img", "Bergambar"]];
    const mk = (o) => { const n = new URLSearchParams(p); Object.entries(o).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); if (!("page" in o)) n.delete("page"); return "#/bank?" + n.toString(); };
    return `<div class="container">
      <div class="spread"><h1>Bank Soal</h1><span class="muted">${qs.length} soal</span></div>
      <div class="card" style="margin:12px 0 18px">
        <form id="bankForm" class="grid cols-2" role="search">
          <div class="search"><label class="sr-only" for="bq">Cari soal</label>${icon("search")}<input id="bq" class="input" type="search" name="q" placeholder="Cari: BPaLM, EBUS, PSI, efusi…" value="${esc(p.get("q") || "")}"></div>
          <label class="sr-only" for="bt">Topik</label>
          <select id="bt" class="input" name="topic"><option value="">Semua topik</option>${TOPICS.map((t) => `<option value="${t.id}" ${p.get("topic") === t.id ? "selected" : ""}>${esc(t.name)} (${topicStats(t.id).total})</option>`).join("")}</select>
        </form>
        <div class="row" style="margin-top:12px" role="group" aria-label="Saring soal">
          ${F.map(([k, l]) => `<a class="chip ${(p.get("f") || "all") === k ? "teal" : ""}" href="${mk({ f: k === "all" ? "" : k })}">${l}</a>`).join("")}
        </div>
      </div>
      ${cur.length ? `<ol class="qlist">${cur.map((q) => qRow(q)).join("")}</ol>` : `<div class="empty">${icon("search")}<p>Tidak ada soal yang cocok. Coba kata kunci atau saringan lain.</p></div>`}
      ${pages > 1 ? `<nav class="row" style="justify-content:center;margin-top:20px" aria-label="Halaman">
        ${page > 1 ? `<a class="btn sm" href="${mk({ page: page - 1 })}">${icon("left")}Sebelumnya</a>` : ""}
        <span class="muted small">Halaman ${page} dari ${pages}</span>
        ${page < pages ? `<a class="btn sm" href="${mk({ page: page + 1 })}">Berikutnya${icon("right")}</a>` : ""}
      </nav>` : ""}
    </div>`;
  }
  function qRow(q) {
    const a = S.att[q.id];
    const st = !a ? "" : a.ok === true ? `<span class="chip green">${icon("check")}Benar</span>` : a.ok === false ? `<span class="chip red">${icon("x")}Salah</span>` : `<span class="chip">Dikerjakan</span>`;
    return `<li><a href="#/soal/${q.id}">
      <div class="row small"><b>#${q.n}</b><span class="chip teal">${esc(TMAP[q.topic]?.name || "")}</span>${keyOf(q) != null ? `<span class="chip">${icon("key")}Berkunci</span>` : ""}${q.explanation ? `<span class="chip">${icon("bulb")}Pembahasan</span>` : ""}${S.flags[q.id] ? `<span class="chip amber">${icon("flag")}Ditandai</span>` : ""}${st}</div>
      <p class="stem">${esc(plain(q.stem))}</p></a></li>`;
  }
  AFTER.bank = () => {
    const f = $("#bankForm");
    const go = () => { const p = parseHash().params; p.set("q", $("#bq").value.trim()); p.set("topic", $("#bt").value); ["q", "topic"].forEach((k) => !p.get(k) && p.delete(k)); p.delete("page"); location.hash = "#/bank?" + p.toString(); };
    f.addEventListener("submit", (e) => { e.preventDefault(); go(); });
    $("#bt").addEventListener("change", go);
    let t; $("#bq").addEventListener("input", () => { clearTimeout(t); t = setTimeout(go, 500); });
    const q = parseHash().params.get("q"); if (q) { const el = $("#bq"); el.focus(); el.setSelectionRange(q.length, q.length); }
  };

  // ---------------- SOAL (mode tutor) ----------------
  function optionsHTML(q, state) {
    // state: {sel, reveal, struck:Set}
    const k = keyOf(q);
    return `<ol class="opts" role="list">${q.options.map((o, i) => {
      let cls = "opt";
      if (state.reveal && k != null) { if (i === k) cls += " correct"; else if (i === state.sel) cls += " wrong"; }
      else if (i === state.sel) cls += " selected";
      if (state.struck && state.struck.has(i)) cls += " struck";
      const note = state.reveal && q.notes && q.notes[i] ? `<span class="note">${inline(q.notes[i])}</span>` : "";
      const stat = state.reveal && k != null ? (i === k ? `<span class="status" aria-label="Jawaban benar">${icon("check")}</span>` : i === state.sel ? `<span class="status" aria-label="Jawaban Anda salah">${icon("x")}</span>` : "") : "";
      return `<li><button type="button" class="${cls}" data-opt="${i}" ${state.reveal ? "disabled" : ""} aria-pressed="${i === state.sel}">
        <span class="lbl">${LET[i]}</span><span class="txt">${inline(o) || '<em class="muted">(opsi tidak tercatat)</em>'}${note}</span>${stat}</button></li>`;
    }).join("")}</ol>`;
  }
  function viewQuestion(id, p) {
    const q = QMAP[id];
    if (!q) return `<div class="empty">Soal tidak ditemukan.</div>`;
    const list = lastList.length && lastList.includes(id) ? lastList : Q.map((x) => x.id);
    const idx = list.indexOf(id);
    const prev = list[idx - 1], next = list[idx + 1];
    const a = S.att[q.id];
    const reveal = !!a && p.get("ulang") !== "1";
    return `<div class="narrow">
      <div class="qhead">
        <div class="row"><a class="btn sm ghost" href="#/bank">${icon("left")}Bank soal</a><span class="chip teal">${esc(TMAP[q.topic]?.name || "")}</span><span class="muted small">Soal #${q.n} · ${idx + 1}/${list.length}</span></div>
        <button class="btn sm ${S.flags[q.id] ? "" : "ghost"}" id="flagBtn" type="button" aria-pressed="${!!S.flags[q.id]}">${icon("flag")}${S.flags[q.id] ? "Ditandai" : "Tandai"}</button>
      </div>
      <article class="card">
        <div class="qstem md">${md(q.stem)}</div>
        <div id="opts">${optionsHTML(q, { sel: reveal ? a.sel : null, reveal })}</div>
        <div id="after">${reveal ? afterHTML(q, a.sel) : `<p class="muted small" style="margin-top:14px">Pilih jawaban (tombol <span class="kbd">A</span>–<span class="kbd">E</span>) untuk melihat kunci dan pembahasan.</p>`}</div>
      </article>
      <div class="spread" style="margin-top:16px">
        ${prev ? `<a class="btn" href="#/soal/${prev}">${icon("left")}Sebelumnya</a>` : "<span></span>"}
        ${reveal ? `<a class="btn ghost" href="#/soal/${q.id}?ulang=1">${icon("rotate")}Ulangi</a>` : ""}
        ${next ? `<a class="btn primary" href="#/soal/${next}">Berikutnya${icon("right")}</a>` : "<span></span>"}
      </div>
    </div>`;
  }
  function afterHTML(q, sel) {
    const k = keyOf(q), src = keySrc(q);
    let head;
    if (k == null) {
      head = `<div class="callout amber"><b>Kunci belum tersedia di bank soal.</b> Baca catatan opsi dan pembahasan, lalu tetapkan kunci versi Anda bila sudah yakin.
        <div class="row" style="margin-top:10px">${q.options.map((o, i) => `<button class="btn sm" type="button" data-setkey="${i}">${icon("key")}Kunci = ${LET[i]}</button>`).join("")}</div></div>`;
    } else if (sel === k) {
      head = `<div class="callout green"><b>${icon("check")} Benar.</b> Kunci: ${LET[k]}${src === "saya" ? ' <span class="chip">kunci Anda</span>' : ""}</div>`;
    } else {
      head = `<div class="callout red"><b>${icon("x")} Belum tepat.</b> Anda memilih ${LET[sel]}, kunci: <b>${LET[k]}</b>${src === "saya" ? ' <span class="chip">kunci Anda</span>' : ""}</div>`;
    }
    if (src === "saya") head += `<p class="small" style="margin-top:8px"><button class="btn sm ghost" type="button" data-setkey="-1">${icon("trash")}Hapus kunci saya</button></p>`;
    const ex = q.explanation ? `<details class="expl" open><summary>${icon("bulb")}Pembahasan dan sumber</summary><div class="md">${md(q.explanation)}</div></details>` : `<p class="muted small" style="margin-top:12px">Belum ada pembahasan untuk soal ini.</p>`;
    return `<div style="margin-top:16px">${head}${ex}${q.dupes > 1 ? `<p class="muted small" style="margin-top:10px">Soal ini muncul ${q.dupes}× di bank soal dan sudah digabung.</p>` : ""}</div>`;
  }
  AFTER.soal = (parts) => {
    const q = QMAP[parts[1]]; if (!q) return;
    const choose = (i) => {
      if ($("#opts .opt[disabled]")) return;
      record(q, i);
      $("#opts").innerHTML = optionsHTML(q, { sel: i, reveal: true });
      $("#after").innerHTML = afterHTML(q, i);
      hydrateIcons($("#after"));
    };
    $("#main").addEventListener("click", (e) => {
      const b = e.target.closest("[data-opt]"); if (b) choose(+b.dataset.opt);
      const k = e.target.closest("[data-setkey]");
      if (k) {
        const v = +k.dataset.setkey;
        if (v < 0) delete S.keys[q.id]; else S.keys[q.id] = v;
        const a = S.att[q.id]; if (a) { a.ok = keyOf(q) == null ? null : a.sel === keyOf(q); }
        save(); toast(v < 0 ? "Kunci Anda dihapus" : `Kunci ${LET[v]} disimpan di perangkat ini`);
        $("#opts").innerHTML = optionsHTML(q, { sel: a ? a.sel : null, reveal: true });
        $("#after").innerHTML = afterHTML(q, a ? a.sel : null);
      }
    });
    $("#flagBtn").addEventListener("click", (e) => {
      if (S.flags[q.id]) delete S.flags[q.id]; else S.flags[q.id] = 1; save();
      const on = !!S.flags[q.id]; e.currentTarget.className = "btn sm " + (on ? "" : "ghost"); e.currentTarget.setAttribute("aria-pressed", on);
      e.currentTarget.innerHTML = icon("flag") + (on ? "Ditandai" : "Tandai");
    });
    const onKey = (e) => {
      if (e.target.matches("input,textarea,select")) return;
      const i = "abcdef".indexOf(e.key.toLowerCase());
      if (i >= 0 && i < q.options.length) choose(i);
      if (e.key === "ArrowRight") { const n = $('a.btn.primary[href^="#/soal/"]'); if (n) location.hash = n.getAttribute("href"); }
      if (e.key === "ArrowLeft") { const n = $$('a.btn[href^="#/soal/"]').find((x) => x.textContent.includes("Sebelumnya")); if (n) location.hash = n.getAttribute("href"); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  };

  // ---------------- SIMULASI CBT ----------------
  let EXAM = null;
  function viewExamSetup() {
    const p = parseHash().params;
    const pre = p.get("topic");
    const keyed = Q.filter((q) => keyOf(q) != null).length;
    return `<div class="narrow">
      <h1>Simulasi CBT</h1>
      <p class="muted">Atur paket soal. Format ujian nasional umumnya sekitar 100–150 soal dalam ±2–3 jam; default di sini ±72 detik per soal.</p>
      <form id="examForm" class="card stack">
        <fieldset style="border:0;padding:0;margin:0"><legend class="field" style="font-weight:600;margin-bottom:8px">Topik</legend>
          <div class="row" style="margin-bottom:8px"><button class="btn sm" type="button" id="allT">Pilih semua</button><button class="btn sm ghost" type="button" id="noneT">Kosongkan</button></div>
          <div class="check-list">${TOPICS.map((t) => `<label><input type="checkbox" name="t" value="${t.id}" ${!pre || pre === t.id ? "checked" : ""}>${esc(t.name)} <span class="muted small">${topicStats(t.id).total}</span></label>`).join("")}</div>
        </fieldset>
        <div class="grid cols-2">
          <label class="field">Jumlah soal<select class="input" name="n"><option>10</option><option selected>20</option><option>50</option><option>100</option><option>150</option></select></label>
          <label class="field">Waktu per soal<select class="input" name="sec"><option value="60">60 detik</option><option value="72" selected>72 detik</option><option value="90">90 detik</option><option value="0">Tanpa batas waktu</option></select></label>
          <label class="field">Sumber soal<select class="input" name="src"><option value="all">Semua soal</option><option value="key">Hanya yang berkunci (${keyed})</option><option value="new">Belum pernah dikerjakan</option><option value="wrong">Yang pernah salah</option><option value="flag">Yang ditandai</option></select></label>
          <label class="field">Mode<select class="input" name="mode"><option value="exam">Ujian: pembahasan di akhir</option><option value="tutor">Tutor: pembahasan tiap soal</option></select></label>
        </div>
        <p class="small muted" id="examInfo"></p>
        <button class="btn primary" type="submit">${icon("play")}Mulai</button>
      </form>
      ${S.exams.length ? `<h2 style="margin-top:28px">Riwayat terakhir</h2><div class="card">${examHistory(5)}</div>` : ""}
    </div>`;
  }
  function examHistory(n) {
    return `<ol class="qlist">${S.exams.slice(-n).reverse().map((x) => `<li><a href="#/ujian/hasil/${x.id}"><div class="spread"><b>${new Date(x.date).toLocaleString("id", { dateStyle: "medium", timeStyle: "short" })}</b><span class="chip ${x.graded ? (x.ok / x.graded >= 0.7 ? "green" : "amber") : ""}">${x.graded ? pct(x.ok, x.graded) + "%" : "tanpa kunci"}</span></div><p class="stem muted small">${x.n} soal · ${x.ok}/${x.graded} benar dari soal berkunci · ${fmtTime(x.used)}</p></a></li>`).join("")}</ol>`;
  }
  AFTER.ujian = (parts) => {
    if (parts[1] === "jalan") return bindExamRun();
    if (parts[1] === "hasil") return bindExamResult();
    const f = $("#examForm");
    const pool = () => {
      const fd = new FormData(f), ts = fd.getAll("t"), src = fd.get("src");
      let qs = Q.filter((q) => ts.includes(q.topic));
      if (src === "key") qs = qs.filter((q) => keyOf(q) != null);
      if (src === "new") qs = qs.filter((q) => !S.att[q.id]);
      if (src === "wrong") qs = qs.filter((q) => S.att[q.id] && S.att[q.id].ok === false);
      if (src === "flag") qs = qs.filter((q) => S.flags[q.id]);
      return qs;
    };
    const info = () => {
      const qs = pool(), n = Math.min(+f.n.value, qs.length), k = qs.filter((q) => keyOf(q) != null).length;
      $("#examInfo").textContent = `${qs.length} soal tersedia, ${k} di antaranya berkunci. Paket berisi ${n} soal${+f.sec.value ? ", waktu " + fmtTime(n * f.sec.value) : ""}. Nilai dihitung dari soal berkunci saja.`;
    };
    f.addEventListener("change", info); info();
    $("#allT").onclick = () => { $$('input[name=t]', f).forEach((c) => (c.checked = true)); info(); };
    $("#noneT").onclick = () => { $$('input[name=t]', f).forEach((c) => (c.checked = false)); info(); };
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const qs = pool();
      if (!qs.length) { toast("Tidak ada soal untuk pilihan ini"); return; }
      const n = Math.min(+f.n.value, qs.length);
      const pick = shuffle(qs).slice(0, n).map((q) => q.id);
      EXAM = { id: "e" + Date.now(), ids: pick, ans: {}, flags: {}, struck: {}, cur: 0, mode: f.mode.value, limit: +f.sec.value * n, start: Date.now(), revealed: {} };
      sessionStorage.setItem("pp-exam", JSON.stringify(EXAM));
      location.hash = "#/ujian/jalan";
    });
  };
  function viewExamRun() {
    if (!EXAM) EXAM = JSON.parse(sessionStorage.getItem("pp-exam") || "null");
    if (!EXAM) return `<div class="empty">${icon("exam")}<p>Belum ada ujian berjalan.</p><a class="btn primary" href="#/ujian">Atur simulasi</a></div>`;
    return `<div class="exam">
      <section><div id="examQ"></div></section>
      <aside class="card palette" aria-label="Navigasi nomor soal">
        <div class="spread"><span class="muted small">${EXAM.limit ? "Sisa waktu" : "Waktu berjalan"}</span><span class="timer" id="timer" aria-live="off">--:--</span></div>
        <div class="bar" style="margin:10px 0 14px"><i id="progBar" style="width:0"></i></div>
        <div class="nums" id="nums"></div>
        <div class="small muted" style="margin:12px 0" id="examCount"></div>
        <button class="btn primary" style="width:100%" id="finishBtn" type="button">${icon("check")}Selesai &amp; nilai</button>
        <p class="small muted" style="margin:10px 0 0">Pintasan: <span class="kbd">A</span>–<span class="kbd">E</span> pilih, <span class="kbd">←</span> <span class="kbd">→</span> pindah, <span class="kbd">F</span> tandai.</p>
      </aside>
    </div>`;
  }
  function bindExamRun() {
    if (!EXAM) return;
    const E = EXAM;
    const persist = () => sessionStorage.setItem("pp-exam", JSON.stringify(E));
    const struck = (i) => new Set(E.struck[i] || []);
    function renderQ() {
      const q = QMAP[E.ids[E.cur]];
      const sel = E.ans[E.cur];
      const rev = E.mode === "tutor" && E.revealed[E.cur];
      $("#examQ").innerHTML = `<article class="card">
        <div class="qhead"><div class="row"><b>Soal ${E.cur + 1} dari ${E.ids.length}</b><span class="chip teal">${esc(TMAP[q.topic]?.name || "")}</span>${keyOf(q) == null ? '<span class="chip">tanpa kunci</span>' : ""}</div>
        <div class="row"><button class="btn sm ${E.flags[E.cur] ? "" : "ghost"}" id="eflag" type="button" aria-pressed="${!!E.flags[E.cur]}">${icon("flag")}${E.flags[E.cur] ? "Ragu-ragu" : "Tandai ragu"}</button>
        <button class="btn sm ghost" id="estrike" type="button" aria-pressed="false" title="Mode coret opsi">${icon("strike")}Coret</button></div></div>
        <div class="qstem md">${md(q.stem)}</div>
        <div id="eopts">${optionsHTML(q, { sel: sel == null ? null : sel, reveal: !!rev, struck: struck(E.cur) })}</div>
        <div id="eafter">${rev ? afterHTML(q, sel) : ""}</div>
      </article>
      <div class="spread" style="margin-top:14px">
        <button class="btn" id="eprev" type="button" ${E.cur === 0 ? "disabled" : ""}>${icon("left")}Sebelumnya</button>
        ${E.mode === "tutor" && sel != null && !rev ? `<button class="btn" id="ecek" type="button">${icon("eye")}Cek jawaban</button>` : ""}
        <button class="btn primary" id="enext" type="button" ${E.cur === E.ids.length - 1 ? "disabled" : ""}>Berikutnya${icon("right")}</button>
      </div>`;
      renderNums();
    }
    let strikeMode = false;
    function renderNums() {
      $("#nums").innerHTML = E.ids.map((id, i) => {
        let c = "";
        if (E.ans[i] != null) c += " ans";
        if (E.flags[i]) c += " flag";
        if (i === E.cur) c += " cur";
        return `<button type="button" class="${c}" data-go="${i}" aria-label="Soal ${i + 1}${E.ans[i] != null ? ", sudah dijawab" : ""}${E.flags[i] ? ", ditandai ragu" : ""}">${i + 1}</button>`;
      }).join("");
      const done = Object.keys(E.ans).length;
      $("#examCount").textContent = `${done} dijawab · ${E.ids.length - done} kosong · ${Object.values(E.flags).filter(Boolean).length} ragu`;
      $("#progBar").style.width = pct(done, E.ids.length) + "%";
    }
    const go = (i) => { E.cur = Math.max(0, Math.min(E.ids.length - 1, i)); persist(); renderQ(); window.scrollTo({ top: 0 }); };
    const choose = (i) => {
      if (E.mode === "tutor" && E.revealed[E.cur]) return;
      if (strikeMode) { const s = struck(E.cur); s.has(i) ? s.delete(i) : s.add(i); E.struck[E.cur] = [...s]; persist(); renderQ(); return; }
      E.ans[E.cur] = i; persist(); renderQ();
    };
    const root = $("#main");
    const onClick = (e) => {
      const o = e.target.closest("[data-opt]"); if (o) return choose(+o.dataset.opt);
      const g = e.target.closest("[data-go]"); if (g) return go(+g.dataset.go);
      if (e.target.closest("#eprev")) return go(E.cur - 1);
      if (e.target.closest("#enext")) return go(E.cur + 1);
      if (e.target.closest("#eflag")) { E.flags[E.cur] = !E.flags[E.cur]; persist(); return renderQ(); }
      if (e.target.closest("#estrike")) { strikeMode = !strikeMode; const b = $("#estrike"); b.setAttribute("aria-pressed", strikeMode); b.classList.toggle("ghost", !strikeMode); toast(strikeMode ? "Mode coret aktif: klik opsi untuk mencoret" : "Mode coret mati"); return; }
      if (e.target.closest("#ecek")) { E.revealed[E.cur] = true; persist(); return renderQ(); }
      if (e.target.closest("#finishBtn")) return finish(false);
    };
    root.addEventListener("click", onClick);
    const onKey = (e) => {
      if (e.target.matches("input,textarea,select")) return;
      const q = QMAP[E.ids[E.cur]];
      const i = "abcdef".indexOf(e.key.toLowerCase());
      if (i >= 0 && i < q.options.length) choose(i);
      else if (e.key === "ArrowRight") go(E.cur + 1);
      else if (e.key === "ArrowLeft") go(E.cur - 1);
      else if (e.key.toLowerCase() === "f") { E.flags[E.cur] = !E.flags[E.cur]; persist(); renderQ(); }
    };
    document.addEventListener("keydown", onKey);
    function finish(auto) {
      const empty = E.ids.length - Object.keys(E.ans).length;
      if (!auto && !confirm(empty ? `Masih ada ${empty} soal kosong. Selesaikan ujian sekarang?` : "Selesaikan ujian dan lihat nilai?")) return;
      const used = (Date.now() - E.start) / 1000;
      let ok = 0, graded = 0;
      const items = E.ids.map((id, i) => {
        const q = QMAP[id], sel = E.ans[i] == null ? null : E.ans[i];
        if (sel != null) record(q, sel);
        const k = keyOf(q);
        if (k != null) { graded++; if (sel === k) ok++; }
        return { id, sel, flag: !!E.flags[i] };
      });
      const res = { id: E.id, date: Date.now(), n: E.ids.length, ok, graded, used, items };
      S.exams.push(res); if (S.exams.length > 40) S.exams = S.exams.slice(-40); save();
      localStorage.setItem(KEY, JSON.stringify(S));
      sessionStorage.removeItem("pp-exam"); EXAM = null;
      location.hash = "#/ujian/hasil/" + res.id;
    }
    const tick = () => {
      const el = $("#timer"); if (!el) return;
      const used = (Date.now() - E.start) / 1000;
      if (E.limit) {
        const left = E.limit - used;
        el.textContent = fmtTime(left); el.classList.toggle("low", left < 300);
        if (left <= 0) { clearInterval(iv); toast("Waktu habis"); finish(true); }
      } else el.textContent = fmtTime(used);
    };
    const iv = setInterval(tick, 1000); tick();
    renderQ();
    hydrateIcons($("#main"));
    const beforeUnload = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", beforeUnload);
    return () => { clearInterval(iv); document.removeEventListener("keydown", onKey); root.removeEventListener("click", onClick); window.removeEventListener("beforeunload", beforeUnload); };
  }
  function viewExamResult(id) {
    const r = S.exams.find((x) => x.id === id);
    if (!r) return `<div class="empty">Hasil tidak ditemukan.</div>`;
    const by = {};
    r.items.forEach((it) => {
      const q = QMAP[it.id]; if (!q) return;
      const k = keyOf(q);
      const b = (by[q.topic] = by[q.topic] || { ok: 0, g: 0, n: 0 });
      b.n++; if (k != null) { b.g++; if (it.sel === k) b.ok++; }
    });
    const p = pct(r.ok, r.graded);
    const ring = `<svg class="score-ring" viewBox="0 0 120 120" role="img" aria-label="Skor ${p} persen"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle cx="60" cy="60" r="50" fill="none" stroke="${p >= 70 ? "var(--accent)" : p >= 50 ? "var(--warn)" : "var(--danger)"}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(p / 100) * 314} 314" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" font-size="26" font-weight="700" fill="var(--text)" font-family="Figtree,sans-serif">${r.graded ? p + "%" : "–"}</text></svg>`;
    const f = parseHash().params.get("f") || "all";
    const list = r.items.map((it, i) => ({ ...it, i })).filter((it) => {
      const q = QMAP[it.id], k = q && keyOf(q);
      if (f === "wrong") return k != null && it.sel !== k;
      if (f === "flag") return it.flag;
      if (f === "empty") return it.sel == null;
      return true;
    });
    return `<div class="container">
      <a class="small" href="#/ujian">${icon("left")} Simulasi CBT</a>
      <h1 style="margin-top:10px">Hasil simulasi</h1>
      <div class="grid cols-2" style="margin:16px 0 24px">
        <div class="card row" style="gap:20px">${ring}<div class="stack"><div><b style="font-size:1.2rem">${r.ok} benar</b> dari ${r.graded} soal berkunci</div><div class="muted small">${r.n} soal total · ${r.items.filter((x) => x.sel == null).length} kosong · waktu ${fmtTime(r.used)}</div>${r.graded < r.n ? `<div class="small callout amber">${r.n - r.graded} soal belum punya kunci, jadi tidak dinilai. Buka soalnya untuk membaca pembahasan atau menetapkan kunci Anda.</div>` : ""}</div></div>
        <div class="card"><h3>Per topik</h3>${Object.entries(by).sort((a, b) => b[1].n - a[1].n).map(([t, b]) => `<div style="margin:10px 0"><div class="spread small"><span>${esc(TMAP[t]?.name || t)}</span><span class="muted">${b.g ? b.ok + "/" + b.g + " · " + pct(b.ok, b.g) + "%" : b.n + " soal tanpa kunci"}</span></div><div class="bar"><i style="width:${b.g ? pct(b.ok, b.g) : 0}%"></i></div></div>`).join("")}</div>
      </div>
      <div class="spread"><h2>Tinjau jawaban</h2><div class="row">${[["all", "Semua"], ["wrong", "Salah"], ["flag", "Ragu"], ["empty", "Kosong"]].map(([k, l]) => `<a class="chip ${f === k ? "teal" : ""}" href="#/ujian/hasil/${r.id}?f=${k}">${l}</a>`).join("")}</div></div>
      <ol class="qlist" style="margin-top:12px">${list.map((it) => {
        const q = QMAP[it.id]; if (!q) return "";
        const k = keyOf(q);
        const st = k == null ? `<span class="chip">tanpa kunci${it.sel != null ? " · jawab " + LET[it.sel] : ""}</span>` : it.sel === k ? `<span class="chip green">${icon("check")}${LET[k]}</span>` : `<span class="chip red">${icon("x")}${it.sel == null ? "kosong" : LET[it.sel]} → ${LET[k]}</span>`;
        return `<li><a href="#/soal/${q.id}"><div class="row small"><b>No. ${it.i + 1}</b>${st}${it.flag ? `<span class="chip amber">${icon("flag")}ragu</span>` : ""}<span class="chip teal">${esc(TMAP[q.topic]?.name || "")}</span></div><p class="stem">${esc(plain(q.stem))}</p></a></li>`;
      }).join("")}</ol>
      <div class="row" style="margin-top:20px"><a class="btn primary" href="#/ujian">${icon("rotate")}Simulasi baru</a></div>
    </div>`;
  }
  function bindExamResult() {
    const r = S.exams.find((x) => x.id === parseHash().path.split("/")[3]);
    if (r) lastList = r.items.map((x) => x.id);
  }

  // ---------------- FLASHCARD (SM-2 sederhana) ----------------
  function qCards(topic) {
    return Q.filter((q) => (!topic || q.topic === topic) && (keyOf(q) != null || q.notes || (q.explanation && q.explanation.length > 60))).map((q) => ({ id: "q:" + q.id, q }));
  }
  function hyCards(topic) { return HY.filter((c) => !topic || c.topic === topic).map((c) => ({ id: "h:" + c.id, c })); }
  const isDue = (id) => { const s = S.srs[id]; return s && s.due <= today(); };
  const hyDueCount = () => HY.filter((c) => isDue("h:" + c.id)).length;
  const qDueCount = () => Object.keys(S.srs).filter((k) => k.startsWith("q:") && isDue(k)).length;
  function deckDef(deck) {
    if (deck === "hy") return { name: "High-yield: semua", cards: hyCards().filter((c) => !c.c.recall) };
    if (deck === "rc") return { name: "Recall soal angkatan", cards: hyCards().filter((c) => c.c.recall) };
    if (deck === "due") return { name: "Jatuh tempo hari ini", cards: [...hyCards(), ...qCards()].filter((c) => isDue(c.id)) };
    if (deck.startsWith("hy-")) { const t = deck.slice(3); return { name: "High-yield: " + (TMAP[t]?.name || t), cards: hyCards(t) }; }
    if (deck.startsWith("q-")) { const t = deck.slice(2); return { name: "Soal → kartu: " + (TMAP[t]?.name || t), cards: qCards(t) }; }
    if (deck.startsWith("t-")) { const t = deck.slice(2); return { name: TMAP[t]?.name || t, cards: [...hyCards(t), ...qCards(t)] }; }
    return null;
  }
  function deckCounts(cards) {
    let due = 0, fresh = 0;
    cards.forEach((c) => { const s = S.srs[c.id]; if (!s) fresh++; else if (s.due <= today()) due++; });
    return { due, fresh, total: cards.length };
  }
  function viewFlashHome() {
    const hyTopics = TOPICS.filter((t) => HY.some((c) => c.topic === t.id));
    const due = deckCounts(deckDef("due").cards).total;
    const deckCard = (id, name, desc) => {
      const d = deckCounts(deckDef(id).cards);
      return `<a class="card topic-card" href="#/flashcard/${id}"><div class="spread"><b>${esc(name)}</b><span class="chip">${d.total} kartu</span></div><p class="small muted" style="margin:0">${desc || ""}</p><div class="row small"><span class="chip ${d.due ? "amber" : ""}">${d.due} jatuh tempo</span><span class="chip teal">${d.fresh} baru</span></div></a>`;
    };
    return `<div class="container">
      <h1>Flashcard</h1>
      <p class="muted">Balik kartu dengan <span class="kbd">Spasi</span>, nilai ingatan dengan <span class="kbd">1</span>–<span class="kbd">4</span>. Kartu yang sulit akan muncul lagi lebih cepat (pengulangan berjarak).</p>
      <div class="grid cols-3" style="margin:18px 0 26px">
        <a class="card feature" href="#/flashcard/due"><span class="ico">${icon("clock")}</span><h3>Ulangan hari ini</h3><p>${due} kartu menunggu untuk diulang.</p></a>
        <a class="card feature" href="#/flashcard/hy"><span class="ico">${icon("bulb")}</span><h3>Semua kartu high-yield</h3><p>${HY.filter((c) => !c.recall).length} fakta kunci: klasifikasi, dosis, regimen, kriteria, dan angka penting.</p></a>
        ${HY.some((c) => c.recall) ? `<a class="card feature" href="#/flashcard/rc"><span class="ico">${icon("list")}</span><h3>Recall soal angkatan</h3><p>${HY.filter((c) => c.recall).length} soal ingatan singkat beserta jawabannya.</p></a>` : ""}
      </div>
      <h2>High-yield per topik</h2>
      <div class="grid cols-3" style="margin-bottom:26px">${hyTopics.map((t) => deckCard("hy-" + t.id, t.name, "Kartu konsep yang disusun ringkas.")).join("")}</div>
      <h2>Soal → kartu</h2>
      <p class="muted small">Depan kartu berisi soal, belakang berisi kunci, catatan opsi, dan pembahasan. Hanya soal yang punya kunci atau pembahasan.</p>
      <div class="grid cols-3">${TOPICS.filter((t) => qCards(t.id).length).map((t) => deckCard("q-" + t.id, t.name, "")).join("")}</div>
    </div>`;
  }
  let FS = null;
  function viewFlashSession(deck) {
    const d = deckDef(deck);
    if (!d) return `<div class="empty">Dek tidak ditemukan.</div>`;
    const due = d.cards.filter((c) => isDue(c.id));
    const fresh = shuffle(d.cards.filter((c) => !S.srs[c.id])).slice(0, 30);
    let queue = [...shuffle(due), ...fresh];
    let mode = "srs";
    if (!queue.length) { queue = shuffle(d.cards).slice(0, 30); mode = "free"; }
    FS = { deck, name: d.name, queue, i: 0, flipped: false, done: 0, mode, total: queue.length };
    return `<div class="narrow">
      <div class="spread"><a class="btn sm ghost" href="#/flashcard">${icon("left")}Semua dek</a><span class="muted small" id="fcCount"></span></div>
      <h1 style="margin:10px 0 4px">${esc(d.name)}</h1>
      ${mode === "free" ? `<p class="small callout teal">Semua kartu di dek ini sudah terjadwal. Ini sesi latihan bebas; penilaian tetap memperbarui jadwal.</p>` : ""}
      <div class="bar" style="margin:12px 0 18px"><i id="fcBar" style="width:0"></i></div>
      <div id="fcArea"></div>
    </div>`;
  }
  function cardFaces(c) {
    if (c.c) {
      return {
        tag: `<span class="chip teal">${esc(TMAP[c.c.topic]?.name || "")}</span>${c.c.src ? ` <span class="chip">${esc(c.c.src)}</span>` : ""}`,
        front: `<div class="fc-main big">${inline(c.c.f)}</div>`,
        back: `<div class="fc-main md">${md(c.c.b)}</div>`,
      };
    }
    const q = c.q, k = keyOf(q);
    return {
      tag: `<span class="chip teal">${esc(TMAP[q.topic]?.name || "")}</span> <span class="chip">Soal #${q.n}</span>`,
      front: `<div class="md">${md(q.stem)}</div><ol type="A" class="small" style="margin-top:8px">${q.options.map((o) => `<li>${inline(o)}</li>`).join("")}</ol>`,
      back: `<div class="md">${k != null ? `<p class="callout green"><b>Kunci: ${LET[k]}.</b> ${inline(q.options[k])}</p>` : `<p class="callout amber">Kunci belum tersedia.</p>`}
        ${q.notes ? `<ul class="small">${q.options.map((o, i) => (q.notes[i] ? `<li><b>${LET[i]}.</b> ${inline(q.notes[i])}</li>` : "")).join("")}</ul>` : ""}
        ${q.explanation ? md(q.explanation) : ""}</div>`,
    };
  }
  function schedule(id, r) {
    const s = S.srs[id] || { ease: 2.5, ivl: 0, reps: 0 };
    if (r === 1) { s.reps = 0; s.ivl = 0; s.ease = Math.max(1.3, s.ease - 0.2); }
    else {
      s.reps++;
      if (s.reps === 1) s.ivl = r === 2 ? 1 : r === 3 ? 1 : 3;
      else if (s.reps === 2) s.ivl = r === 2 ? 2 : r === 3 ? 4 : 7;
      else s.ivl = Math.round(s.ivl * (r === 2 ? 1.2 : r === 3 ? s.ease : s.ease * 1.3));
      s.ease = Math.max(1.3, s.ease + (r === 2 ? -0.15 : r === 4 ? 0.15 : 0));
    }
    s.due = today() + s.ivl;
    S.srs[id] = s; save();
    return s.ivl;
  }
  const ivlLabel = (id, r) => {
    const s = Object.assign({ ease: 2.5, ivl: 0, reps: 0 }, S.srs[id] || {});
    if (r === 1) return "< 1 hari";
    const reps = s.reps + 1;
    const ivl = reps === 1 ? (r === 4 ? 3 : 1) : reps === 2 ? (r === 2 ? 2 : r === 3 ? 4 : 7) : Math.round(s.ivl * (r === 2 ? 1.2 : r === 3 ? s.ease : s.ease * 1.3));
    return ivl + " hari";
  };
  AFTER.flashcard = (parts) => {
    if (!parts[1] || !FS) return;
    function render() {
      const area = $("#fcArea");
      $("#fcCount").textContent = `${Math.min(FS.done + 1, FS.total)} / ${FS.total}`;
      $("#fcBar").style.width = pct(FS.done, FS.total) + "%";
      if (FS.i >= FS.queue.length) {
        area.innerHTML = `<div class="card empty">${icon("award")}<h2>Sesi selesai</h2><p>${FS.done} kartu diulang. Kartu berikutnya akan muncul sesuai jadwal.</p><div class="row" style="justify-content:center"><a class="btn primary" href="#/flashcard">Kembali ke dek</a><a class="btn" href="#/flashcard/${FS.deck}" id="againBtn">Latihan lagi</a></div></div>`;
        hydrateIcons(area);
        $("#againBtn").onclick = (e) => { e.preventDefault(); route(); };
        return;
      }
      const c = FS.queue[FS.i], f = cardFaces(c);
      area.innerHTML = `<div class="fc-wrap"><div class="fc ${FS.flipped ? "flipped" : ""}" id="fc" role="button" tabindex="0" aria-label="${FS.flipped ? "Sisi belakang. Tekan untuk membalik" : "Sisi depan. Tekan untuk melihat jawaban"}">
          <div class="fc-face front"><div class="tag">${f.tag}</div>${f.front}<div class="fc-hint">Klik kartu atau tekan Spasi untuk membalik</div></div>
          <div class="fc-face back"><div class="tag">${f.tag}</div>${f.back}</div>
        </div></div>
        <div class="rate" ${FS.flipped ? "" : "hidden"}>
          <button class="btn r1" data-r="1" type="button">Lagi<small>${ivlLabel(c.id, 1)}</small></button>
          <button class="btn r2" data-r="2" type="button">Sulit<small>${ivlLabel(c.id, 2)}</small></button>
          <button class="btn r3" data-r="3" type="button">Baik<small>${ivlLabel(c.id, 3)}</small></button>
          <button class="btn r4" data-r="4" type="button">Mudah<small>${ivlLabel(c.id, 4)}</small></button>
        </div>
        ${FS.flipped ? "" : `<div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary" id="flipBtn" type="button">${icon("eye")}Lihat jawaban</button></div>`}`;
      fitCard();
    }
    function fitCard() {
      const fc = $("#fc"); if (!fc) return;
      const h = Math.max(...$$(".fc-face", fc).map((x) => x.scrollHeight), 340);
      fc.style.minHeight = Math.min(h, window.innerHeight * 0.72) + "px";
    }
    const flip = () => { FS.flipped = !FS.flipped; render(); };
    const rate = (r) => {
      if (!FS.flipped) return;
      const c = FS.queue[FS.i];
      schedule(c.id, r);
      if (r === 1) FS.queue.push(c);
      else FS.done++;
      FS.i++; FS.flipped = false; render();
    };
    const root = $("#main");
    const onClick = (e) => {
      if (e.target.closest("#fc") && !e.target.closest("a,img")) return flip();
      if (e.target.closest("#flipBtn")) return flip();
      const r = e.target.closest("[data-r]"); if (r) rate(+r.dataset.r);
    };
    root.addEventListener("click", onClick);
    const onKey = (e) => {
      if (e.target.matches("input,textarea,select")) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
      if (["1", "2", "3", "4"].includes(e.key)) rate(+e.key);
    };
    document.addEventListener("keydown", onKey);
    render();
    return () => { root.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  };

  // ---------------- OSCE ----------------
  function viewOsceList() {
    const cats = [...new Set(OSCE.map((s) => s.cat))];
    return `<div class="container">
      <h1>OSCE Pulmonologi</h1>
      <p class="muted">Setiap stasiun berisi skenario, tugas, walkthrough langkah demi langkah dengan kalimat yang diucapkan, poin kritis, rubrik penilaian, dan pertanyaan penguji. Pakai <b>Mode Belajar</b> untuk mempelajari, lalu <b>Mode Simulasi</b> dengan timer untuk latihan bersama teman sebagai penguji.</p>
      ${cats.map((cat) => `<h2 style="margin-top:24px">${esc(cat)}</h2><div class="grid cols-3">${OSCE.filter((s) => s.cat === cat).map((s) => {
        const r = S.osce[s.id];
        return `<a class="card topic-card" href="#/osce/${s.id}"><div class="spread"><b>${esc(s.title)}</b><span class="chip">${icon("clock")}${s.minutes} mnt</span></div><p class="small muted" style="margin:0">${esc(s.summary)}</p><div class="row small">${r ? `<span class="chip ${r.best >= 75 ? "green" : "amber"}">Terbaik ${r.best}%</span>` : `<span class="chip teal">Belum dicoba</span>`}<span class="chip">${countSteps(s)} langkah</span></div></a>`;
      }).join("")}</div>`).join("")}
    </div>`;
  }
  const countSteps = (s) => s.phases.reduce((a, p) => a + p.steps.length, 0);
  function viewOsceStation(id, p) {
    const s = OSCE.find((x) => x.id === id);
    if (!s) return `<div class="empty">Stasiun tidak ditemukan.</div>`;
    const sim = p.get("mode") === "sim";
    let n = 0;
    return `<div class="narrow">
      <a class="small" href="#/osce">${icon("left")} Semua stasiun</a>
      <div class="spread" style="margin-top:10px"><h1 style="margin:0">${esc(s.title)}</h1><span class="chip">${esc(s.cat)}</span></div>
      <div class="osce-bar no-print"><div class="spread">
        <div class="seg" role="group" aria-label="Mode"><button type="button" data-mode="learn" aria-pressed="${!sim}">Mode Belajar</button><button type="button" data-mode="sim" aria-pressed="${sim}">Mode Simulasi</button></div>
        <div class="row"><span class="timer" id="otimer" aria-live="off">${fmtTime(s.minutes * 60)}</span><button class="btn sm" id="ostart" type="button">${icon("play")}Mulai</button><button class="btn sm ghost" id="oreset" type="button" aria-label="Atur ulang">${icon("rotate")}</button></div>
      </div></div>
      <section class="card">
        <h2>Skenario</h2><div class="md">${md(s.scenario)}</div>
        <h3 style="margin-top:14px">Tugas kandidat</h3><ol>${s.tasks.map((t) => `<li>${inline(t)}</li>`).join("")}</ol>
        ${s.equipment ? `<p class="small muted"><b>Alat/bahan:</b> ${esc(s.equipment)}</p>` : ""}
      </section>
      ${!sim && s.pearls ? `<div class="callout teal" style="margin-top:16px"><b>${icon("bulb")} Kunci sukses stasiun ini</b><ul style="margin:6px 0 0">${s.pearls.map((x) => `<li>${inline(x)}</li>`).join("")}</ul></div>` : ""}
      <form id="osceForm">
      ${s.phases.map((ph, pi) => `<div class="phase"><span class="n">${pi + 1}</span><h2 style="margin:0">${esc(ph.name)}</h2></div>
        <ol class="osce-steps">${ph.steps.map((st) => { const i = n++; return `<li class="osce-step" data-i="${i}"><label><input type="checkbox" name="s" value="${i}" ${st.crit ? 'data-crit="1"' : ""}><span><b>${inline(st.t)}</b>${st.crit ? `<span class="crit chip red">Kritis</span>` : ""}</span></label>
          ${!sim && st.say ? `<div class="say">${inline(st.say)}</div>` : ""}
          ${!sim && st.d ? `<ul>${st.d.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>` : ""}</li>`; }).join("")}</ol>`).join("")}
      </form>
      <section class="card" style="margin-top:22px" id="oscore">
        <div class="spread"><h2 style="margin:0">Skor</h2><b class="timer" id="opct">0%</b></div>
        <div class="bar" style="margin:10px 0"><i id="obar" style="width:0"></i></div>
        <p class="small muted" id="otext"></p>
        <div class="row"><button class="btn primary" id="osave" type="button">${icon("check")}Simpan skor</button><button class="btn ghost" id="oclear" type="button">${icon("trash")}Kosongkan centang</button></div>
      </section>
      ${s.rubric ? `<section class="card" style="margin-top:16px"><h2>Rubrik global penguji</h2><div class="md">${md(s.rubric)}</div></section>` : ""}
      ${s.questions ? `<section class="card" style="margin-top:16px"><h2>Pertanyaan penguji</h2>${s.questions.map((q) => `<details class="expl"><summary>${icon("info")}${inline(q.q)}</summary><div class="md">${md(q.a)}</div></details>`).join("")}</section>` : ""}
      ${s.refs ? `<p class="small muted" style="margin-top:16px"><b>Rujukan:</b> ${s.refs.map(esc).join("; ")}</p>` : ""}
    </div>`;
  }
  AFTER.osce = (parts) => {
    if (!parts[1]) return;
    const s = OSCE.find((x) => x.id === parts[1]); if (!s) return;
    const f = $("#osceForm"), total = countSteps(s);
    const upd = () => {
      const boxes = $$("input[name=s]", f);
      boxes.forEach((b) => b.closest(".osce-step").classList.toggle("done", b.checked));
      const done = boxes.filter((b) => b.checked).length;
      const critMiss = boxes.filter((b) => b.dataset.crit && !b.checked).length;
      const p = pct(done, total);
      $("#opct").textContent = p + "%"; $("#obar").style.width = p + "%";
      $("#otext").textContent = `${done} dari ${total} langkah dilakukan. ${critMiss ? critMiss + " langkah kritis terlewat; di ujian sesungguhnya ini bisa membuat stasiun tidak lulus." : "Semua langkah kritis terpenuhi."}`;
      return { p, critMiss };
    };
    f.addEventListener("change", upd); upd();
    let left = s.minutes * 60, iv = null;
    const tEl = $("#otimer"), sb = $("#ostart");
    const draw = () => { tEl.textContent = fmtTime(left); tEl.classList.toggle("low", left <= 60); };
    sb.onclick = () => {
      if (iv) { clearInterval(iv); iv = null; sb.innerHTML = icon("play") + "Lanjut"; return; }
      sb.innerHTML = icon("pause") + "Jeda";
      iv = setInterval(() => { left--; draw(); if (left === 60) toast("Sisa 1 menit"); if (left <= 0) { clearInterval(iv); iv = null; toast("Waktu stasiun habis"); sb.innerHTML = icon("play") + "Mulai"; } }, 1000);
    };
    $("#oreset").onclick = () => { clearInterval(iv); iv = null; left = s.minutes * 60; draw(); sb.innerHTML = icon("play") + "Mulai"; };
    $("#oclear").onclick = () => { $$("input[name=s]", f).forEach((b) => (b.checked = false)); upd(); };
    $("#osave").onclick = () => {
      const { p } = upd();
      const r = S.osce[s.id] || { best: 0, tries: 0 };
      r.last = p; r.best = Math.max(r.best, p); r.tries++; r.date = Date.now();
      S.osce[s.id] = r; save(); toast(`Skor ${p}% disimpan`);
    };
    $$("[data-mode]").forEach((b) => (b.onclick = () => { location.hash = `#/osce/${s.id}${b.dataset.mode === "sim" ? "?mode=sim" : ""}`; }));
    return () => clearInterval(iv);
  };

  // ---------------- PROGRES ----------------
  function viewStats() {
    const rows = TOPICS.map((t) => ({ t, s: topicStats(t.id) })).sort((a, b) => (a.s.graded ? a.s.ok / a.s.graded : 2) - (b.s.graded ? b.s.ok / b.s.graded : 2));
    const st = topicStats();
    const keys = Object.keys(S.keys).length;
    return `<div class="container">
      <h1>Progres</h1>
      <div class="grid cols-4" style="margin:16px 0 24px">
        <div class="card stat"><b>${st.done}</b><span>soal dikerjakan</span></div>
        <div class="card stat"><b>${st.graded ? pct(st.ok, st.graded) + "%" : "–"}</b><span>akurasi keseluruhan</span></div>
        <div class="card stat"><b>${S.exams.length}</b><span>simulasi selesai</span></div>
        <div class="card stat"><b>${Object.keys(S.srs).length}</b><span>kartu dalam jadwal ulang</span></div>
      </div>
      <div class="grid cols-2">
        <section class="card"><h2>Akurasi per topik</h2><p class="small muted">Diurutkan dari yang paling lemah. Hanya soal berkunci yang dihitung.</p>
          ${rows.map(({ t, s }) => `<div style="margin:12px 0"><div class="spread small"><a href="#/topik/${t.id}">${esc(t.name)}</a><span class="muted">${s.graded ? `${s.ok}/${s.graded} · ${pct(s.ok, s.graded)}%` : `${s.done}/${s.total} dikerjakan`}</span></div><div class="bar"><i style="width:${s.graded ? pct(s.ok, s.graded) : 0}%"></i></div></div>`).join("")}
        </section>
        <div>
          <section class="card"><h2>Riwayat simulasi</h2>${S.exams.length ? examHistory(10) : `<p class="muted">Belum ada simulasi.</p>`}</section>
          <section class="card"><h2>OSCE</h2>${Object.keys(S.osce).length ? `<ul>${Object.entries(S.osce).map(([id, r]) => { const s = OSCE.find((x) => x.id === id); return s ? `<li><a href="#/osce/${id}">${esc(s.title)}</a>: terakhir ${r.last}%, terbaik ${r.best}% (${r.tries}×)</li>` : ""; }).join("")}</ul>` : `<p class="muted">Belum ada skor OSCE tersimpan.</p>`}</section>
          <section class="card"><h2>Cadangan data</h2>
            <p class="small muted">Progres tersimpan di peramban ini saja. Unduh cadangan untuk pindah perangkat. ${keys ? `Anda punya ${keys} kunci jawaban buatan sendiri; berkas kunci bisa dibagikan ke teman.` : ""}</p>
            <div class="row"><button class="btn" id="expBtn" type="button">${icon("download")}Unduh progres</button>
            <label class="btn">${icon("upload")}Impor progres/kunci<input type="file" id="impFile" accept="application/json" class="sr-only"></label>
            ${keys ? `<button class="btn" id="expKeys" type="button">${icon("key")}Unduh kunci saya</button>` : ""}
            <button class="btn bad" id="resetBtn" type="button">${icon("trash")}Hapus semua progres</button></div>
          </section>
        </div>
      </div>
    </div>`;
  }
  function download(name, obj) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: "application/json" }));
    a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  AFTER.statistik = () => {
    $("#expBtn").onclick = () => download(`pulmoprep-progres-${new Date().toISOString().slice(0, 10)}.json`, S);
    const ek = $("#expKeys"); if (ek) ek.onclick = () => download("pulmoprep-kunci.json", { keys: S.keys });
    $("#impFile").onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      try {
        const d = JSON.parse(await file.text());
        if (d.keys && !d.att) { Object.assign(S.keys, d.keys); toast(`${Object.keys(d.keys).length} kunci digabungkan`); }
        else { ["att", "flags", "keys", "srs", "osce"].forEach((k) => d[k] && Object.assign(S[k], d[k])); if (d.exams) S.exams = [...S.exams, ...d.exams.filter((x) => !S.exams.some((y) => y.id === x.id))]; toast("Progres digabungkan"); }
        localStorage.setItem(KEY, JSON.stringify(S)); route();
      } catch (err) { toast("Berkas tidak valid"); }
    };
    $("#resetBtn").onclick = () => {
      if (!confirm("Hapus semua progres, kunci buatan sendiri, dan jadwal flashcard di perangkat ini? Tindakan ini tidak bisa dibatalkan.")) return;
      localStorage.removeItem(KEY); location.hash = "#/"; location.reload();
    };
  };

  // ---------------- TENTANG ----------------
  function viewAbout() {
    const s = DB.stats;
    return `<div class="narrow">
      <h1>Tentang data</h1>
      <section class="card stack md">
        <p>Soal disusun dari bank soal angkatan (<b>Kumpulan Soal CBT</b>, <b>Setoran soal CBT</b>, <b>Durian cumasi</b>, <b>Warung Pak Pul</b>, <b>CBT Solo Agustus 2026</b>, dan <b>CBT Medan 2026</b>) yang diubah otomatis menjadi format terstruktur.</p>
        <ul>
          <li>${s.parsed} soal terbaca, ${s.duplicatesRemoved} soal ganda digabung, sehingga tersisa <b>${s.unique} soal unik</b>.</li>
          <li><b>${s.withExplanation}</b> soal memiliki pembahasan atau sumber.</li>
          <li><b>${s.withAnswer}</b> soal memiliki kunci yang terbaca dari bank soal. Kunci dibaca dari opsi yang disorot atau ditebalkan, atau dari tulisan "Jawaban …". Sebagian besar kunci di dokumen asli berupa warna sorotan yang tidak ikut terekspor, sehingga banyak soal belum berkunci.</li>
          <li>Untuk soal tanpa kunci, Anda bisa menetapkan kunci sendiri. Kunci itu tersimpan di perangkat ini dan bisa diunduh lalu dibagikan lewat halaman <a href="#/statistik">Progres</a>.</li>
          <li>Topik ditentukan otomatis berdasarkan kata kunci, jadi sesekali bisa kurang tepat.</li>
        </ul>
        <p>Kartu high-yield dan walkthrough OSCE disusun ringkas berdasarkan pedoman yang umum dipakai (PDPI, GOLD, GINA, Juknis TB Kemenkes, BTS, ATS/ERS). Selalu cocokkan dengan pedoman edisi terbaru dan arahan pembimbing Anda.</p>
        <div class="callout amber"><b>Catatan:</b> soal ingatan (recall) dan gambar dari buku/pedoman dapat memiliki hak cipta. Situs ini dimaksudkan untuk belajar kelompok secara terbatas.</div>
      </section>
      <section class="card" style="margin-top:16px"><h2>Pintasan papan ketik</h2>
        <ul><li><span class="kbd">A</span>–<span class="kbd">E</span> memilih jawaban, <span class="kbd">←</span> <span class="kbd">→</span> berpindah soal, <span class="kbd">F</span> menandai ragu (simulasi).</li>
        <li><span class="kbd">Spasi</span> membalik flashcard, <span class="kbd">1</span>–<span class="kbd">4</span> menilai kartu.</li></ul>
      </section>
    </div>`;
  }

  // ---------------- mulai ----------------
  const toggleTheme = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  document.addEventListener("click", (e) => {
    const set = e.target.closest("[data-theme-set]");
    if (set) setTheme(set.dataset.themeSet);
    else if (e.target.closest(".theme-toggle")) toggleTheme();
    if (e.target.closest("[data-lock]")) lockSite();
  });
  setTheme(document.documentElement.dataset.theme || "light");
  hydrateIcons();

  function start(pack) {
    load(pack);
    document.body.classList.remove("locked");
    $("#gate")?.remove();
    window.addEventListener("hashchange", route); route();
  }
  function showGate() {
    document.body.classList.add("locked");
    const g = document.createElement("div");
    g.id = "gate"; g.className = "gate";
    g.innerHTML = `
      <div class="theme-switch gate-theme" role="group" aria-label="Tema tampilan"><button type="button" data-theme-set="light">${icon("sun")}<span>Terang</span></button><button type="button" data-theme-set="dark">${icon("moon")}<span>Gelap</span></button></div>
      <form class="gate-card" novalidate>
        <span class="brand-mark big">${icon("lungs")}</span>
        <h1>PulmoPrep</h1>
        <p class="muted">Latihan CBT, flashcard, dan OSCE Pulmonologi &amp; Kedokteran Respirasi. Masukkan password kelompok belajar untuk membuka.</p>
        <label class="field" for="gpw">Password</label>
        <div class="pw-wrap">
          <input class="input" id="gpw" type="password" autocomplete="current-password" required autofocus aria-describedby="gerr">
          <button class="btn ghost icon-only" type="button" id="gshow" aria-label="Tampilkan password" aria-pressed="false">${icon("eye")}</button>
        </div>
        <label class="remember"><input type="checkbox" id="grem" checked> Ingat di perangkat ini</label>
        <p class="gate-err" id="gerr" role="alert"></p>
        <button class="btn primary block" type="submit" id="gbtn">${icon("key")}<span>Buka</span></button>
      </form>`;
    document.body.appendChild(g);
    setTheme(document.documentElement.dataset.theme);
    const pw = $("#gpw", g), err = $("#gerr", g), btn = $("#gbtn", g);
    $("#gshow", g).onclick = (e) => { const on = pw.type === "password"; pw.type = on ? "text" : "password"; e.currentTarget.setAttribute("aria-pressed", String(on)); e.currentTarget.setAttribute("aria-label", on ? "Sembunyikan password" : "Tampilkan password"); pw.focus(); };
    $("form", g).onsubmit = async (e) => {
      e.preventDefault();
      if (!pw.value) { err.textContent = "Password belum diisi."; pw.focus(); return; }
      btn.disabled = true; btn.querySelector("span").textContent = "Membuka…"; err.textContent = "";
      try {
        const key = await deriveKey(pw.value);
        let pack;
        try { pack = await openPack(key); } catch (x) { if (/pack\.bin/.test(x.message)) throw x; throw new Error("WRONG"); }
        CKEY = key; await rememberKey(key, $("#grem", g).checked);
        start(pack);
      } catch (x) {
        err.textContent = x.message === "WRONG" ? "Password salah. Coba lagi." : "Gagal memuat data (" + x.message + "). Buka lewat server lokal atau GitHub Pages.";
        btn.disabled = false; btn.querySelector("span").textContent = "Buka";
        pw.select(); g.querySelector(".gate-card").classList.remove("shake"); void g.offsetWidth; g.querySelector(".gate-card").classList.add("shake");
      }
    };
  }
  (async () => {
    if (!window.crypto?.subtle) { $("#main").innerHTML = `<div class="callout red">Peramban ini tidak mendukung dekripsi. Buka lewat https (GitHub Pages) atau localhost.</div>`; return; }
    const k = await storedKey();
    if (k) { try { CKEY = k; start(await openPack(k)); return; } catch (e) { CKEY = null; sessionStorage.removeItem(KSTORE); localStorage.removeItem(KSTORE); } }
    showGate();
  })();
})();

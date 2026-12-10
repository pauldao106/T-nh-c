'use strict';
/* Tủ Nhạc: trình phát nhạc offline chạy trong trình duyệt.
   Nhạc được chép vào IndexedDB của chính iPhone, không gửi lên đâu cả. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const audio = $('#audio');
const main = $('#main');

/* ================= ICONS ================= */
const P_ = (d, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  play: P_('<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/>', 1),
  pause: P_('<rect x="6" y="4" width="4.2" height="16" rx="1.2"/><rect x="13.8" y="4" width="4.2" height="16" rx="1.2"/>', 1),
  next: P_('<path d="M5 5.2v13.6a.8.8 0 0 0 1.25.66L16 12.66a.8.8 0 0 0 0-1.32L6.25 4.54A.8.8 0 0 0 5 5.2z"/><rect x="17" y="4.5" width="2.6" height="15" rx="1"/>', 1),
  prev: P_('<path d="M19 5.2v13.6a.8.8 0 0 1-1.25.66L8 12.66a.8.8 0 0 1 0-1.32l9.75-6.8A.8.8 0 0 1 19 5.2z"/><rect x="4.4" y="4.5" width="2.6" height="15" rx="1"/>', 1),
  shuffle: P_('<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>'),
  repeat: P_('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
  repeat1: P_('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/>'),
  heart: P_('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/>'),
  heartF: `<svg viewBox="0 0 24 24" fill="#2dd4bf" stroke="#2dd4bf" stroke-width="2" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/></svg>`,
  more: P_('<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>', 1),
  plus: P_('<path d="M12 5v14M5 12h14"/>'),
  back: P_('<path d="m15 18-6-6 6-6"/>'),
  down: P_('<path d="m6 9 6 6 6-6"/>'),
  queue: P_('<path d="M3 6h13M3 12h13M3 18h8"/><path d="M17 15v6l4-3z" fill="currentColor"/>'),
  moon: P_('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'),
  search: P_('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  music: P_('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  trash: P_('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  edit: P_('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  library: P_('<path d="M4 3v18M9 3v18"/><path d="m14 3.5 5.5 17"/>'),
  playlist: P_('<path d="M3 6h12M3 12h12M3 18h7"/><circle cx="17" cy="17" r="3"/><path d="M20 17V5l2-1"/>'),
  settings: P_('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68 1.65 1.65 0 0 0 10 3.17V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  x: P_('<path d="M18 6 6 18M6 6l12 12"/>'),
  up: P_('<path d="m18 15-6-6-6 6"/>'),
  check: P_('<path d="M20 6 9 17l-5-5"/>'),
  next1: P_('<path d="M4 6h10M4 12h10M4 18h6"/><path d="m16 15 3 3-3 3"/><path d="M19 18h-6"/>'),
  addq: P_('<path d="M3 6h13M3 12h13M3 18h8"/><path d="M18 15v6M15 18h6"/>'),
  album: P_('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>'),
  user: P_('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  sort: P_('<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>'),
};
function paintIcons(root = document) {
  $$('[data-icon]', root).forEach(el => { if (!el.dataset.painted) { el.insertAdjacentHTML('afterbegin', I[el.dataset.icon] || ''); el.dataset.painted = 1; } });
}

/* ================= HELPERS ================= */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = sec => {
  if (!isFinite(sec) || sec <= 0) return '';
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};
const fmtLong = sec => {
  sec = Math.round(sec || 0);
  const h = Math.floor(sec / 3600), m = Math.round(sec % 3600 / 60);
  return h ? `${h} giờ ${m} phút` : `${m} phút`;
};
const fmtBytes = b => b > 1e9 ? (b / 1e9).toFixed(2) + ' GB' : (b / 1e6).toFixed(1) + ' MB';
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const cmp = (a, b) => String(a || '').localeCompare(String(b || ''), 'vi', { sensitivity: 'base' });
function shuffleArr(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ================= DATABASE ================= */
let db;
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('tunhac', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('tracks', { keyPath: 'id' });
      d.createObjectStore('files');
      d.createObjectStore('covers');
      d.createObjectStore('playlists', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
const rq = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const store = (s, mode = 'readonly') => db.transaction(s, mode).objectStore(s);
const idb = {
  get: (s, k) => rq(store(s).get(k)),
  getAll: s => rq(store(s).getAll()),
  keys: s => rq(store(s).getAllKeys()),
  put: (s, v, k) => rq(k === undefined ? store(s, 'readwrite').put(v) : store(s, 'readwrite').put(v, k)),
  del: (s, k) => rq(store(s, 'readwrite').delete(k)),
  clear: s => rq(store(s, 'readwrite').clear()),
};

/* ================= TAG READERS (MP3 / M4A / FLAC) ================= */
const latin1 = b => { let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return s; };
function utf8(b) { try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return null; } }
function utf16(b, le) {
  let s = '';
  for (let i = 0; i + 1 < b.length; i += 2) s += String.fromCharCode(le ? b[i] | b[i + 1] << 8 : b[i] << 8 | b[i + 1]);
  return s;
}
function decodeText(b, enc) {
  let s;
  if (enc === 1) {
    if (b[0] === 0xFF && b[1] === 0xFE) s = utf16(b.subarray(2), true);
    else if (b[0] === 0xFE && b[1] === 0xFF) s = utf16(b.subarray(2), false);
    else s = utf16(b, true);
  } else if (enc === 2) s = utf16(b, false);
  else if (enc === 3) s = utf8(b) ?? latin1(b);
  else {
    // Nhiều file nhạc Việt ghi UTF-8 nhưng khai là Latin-1, thử UTF-8 trước.
    const u = /[\x80-\xff]/.test(latin1(b)) ? utf8(b) : null;
    s = u ?? latin1(b);
  }
  return s.replace(/^﻿/, '').split('\0').map(x => x.trim()).filter(Boolean).join(', ');
}
function unsync(b) {
  const out = []; for (let i = 0; i < b.length; i++) { out.push(b[i]); if (b[i] === 0xFF && b[i + 1] === 0x00) i++; }
  return new Uint8Array(out);
}
const syncsafe = (b, p) => (b[p] & 0x7f) << 21 | (b[p + 1] & 0x7f) << 14 | (b[p + 2] & 0x7f) << 7 | (b[p + 3] & 0x7f);
const u32 = (b, p) => (b[p] << 24 >>> 0) + (b[p + 1] << 16 | b[p + 2] << 8 | b[p + 3]);

function readID3(u8) {
  if (u8.length < 10 || u8[0] !== 0x49 || u8[1] !== 0x44 || u8[2] !== 0x33) return null;
  const ver = u8[3], flags = u8[5];
  const size = syncsafe(u8, 6);
  let d = u8.subarray(10, Math.min(10 + size, u8.length));
  if (flags & 0x80 && ver < 4) d = unsync(d);
  let p = 0;
  if (flags & 0x40) p = ver === 4 ? syncsafe(d, 0) : u32(d, 0) + 4;
  const out = {};
  const idLen = ver === 2 ? 3 : 4, hdr = ver === 2 ? 6 : 10;
  while (p + hdr <= d.length) {
    const id = latin1(d.subarray(p, p + idLen));
    if (!/^[A-Z0-9]+$/.test(id)) break;
    let fsize = ver === 2 ? (d[p + 3] << 16 | d[p + 4] << 8 | d[p + 5]) : ver === 4 ? syncsafe(d, p + 4) : u32(d, p + 4);
    if (fsize <= 0) break;
    let f = d.subarray(p + hdr, p + hdr + fsize);
    if (ver === 4) { const ff = d[p + 9]; if (ff & 0x02) f = unsync(f); if (ff & 0x01) f = f.subarray(4); }
    p += hdr + fsize;
    try {
      switch (id) {
        case 'TIT2': case 'TT2': out.title = decodeText(f.subarray(1), f[0]); break;
        case 'TPE1': case 'TP1': out.artist = decodeText(f.subarray(1), f[0]); break;
        case 'TPE2': case 'TP2': out.albumArtist = decodeText(f.subarray(1), f[0]); break;
        case 'TALB': case 'TAL': out.album = decodeText(f.subarray(1), f[0]); break;
        case 'TRCK': case 'TRK': out.trackNo = parseInt(decodeText(f.subarray(1), f[0])) || 0; break;
        case 'TYER': case 'TDRC': case 'TYE': out.year = parseInt(decodeText(f.subarray(1), f[0])) || 0; break;
        case 'APIC': case 'PIC': if (!out.picture) out.picture = readAPIC(f, id === 'PIC'); break;
      }
    } catch (e) { /* bỏ qua frame lỗi */ }
  }
  return out;
}
function readAPIC(f, v22) {
  const enc = f[0]; let p = 1, mime;
  if (v22) { const fmt3 = latin1(f.subarray(1, 4)).toLowerCase(); mime = fmt3 === 'png' ? 'image/png' : 'image/jpeg'; p = 4; }
  else { let e = p; while (e < f.length && f[e] !== 0) e++; mime = latin1(f.subarray(p, e)) || 'image/jpeg'; p = e + 1; }
  p++; // loại ảnh
  if (enc === 1 || enc === 2) { while (p + 1 < f.length && !(f[p] === 0 && f[p + 1] === 0)) p += 2; p += 2; }
  else { while (p < f.length && f[p] !== 0) p++; p++; }
  if (!mime.includes('/')) mime = 'image/' + mime.toLowerCase();
  return { mime, data: f.subarray(p) };
}

function readMP4(buf) {
  const dv = new DataView(buf), n = buf.byteLength;
  const str = (p, l) => latin1(new Uint8Array(buf, p, l));
  if (n < 12 || str(4, 4) !== 'ftyp') return null;
  function find(start, end, type) {
    let p = start;
    while (p + 8 <= end) {
      let size = dv.getUint32(p), hdr = 8;
      const t = str(p + 4, 4);
      if (size === 1) { size = Number(dv.getBigUint64(p + 8)); hdr = 16; } else if (size === 0) size = end - p;
      if (size < hdr) return null;
      if (t === type) return { s: p + hdr, e: Math.min(p + size, end) };
      p += size;
    }
    return null;
  }
  const out = {};
  const moov = find(0, n, 'moov'); if (!moov) return out;
  const mvhd = find(moov.s, moov.e, 'mvhd');
  if (mvhd) {
    const v = dv.getUint8(mvhd.s);
    const ts = dv.getUint32(mvhd.s + (v === 1 ? 20 : 12));
    const du = v === 1 ? Number(dv.getBigUint64(mvhd.s + 24)) : dv.getUint32(mvhd.s + 16);
    if (ts) out.duration = du / ts;
  }
  const udta = find(moov.s, moov.e, 'udta'); if (!udta) return out;
  const meta = find(udta.s, udta.e, 'meta'); if (!meta) return out;
  const off = dv.getUint32(meta.s) === 0 ? 4 : 0;
  const ilst = find(meta.s + off, meta.e, 'ilst'); if (!ilst) return out;
  let p = ilst.s;
  while (p + 8 <= ilst.e) {
    const size = dv.getUint32(p); if (size < 8) break;
    const name = str(p + 4, 4);
    const data = find(p + 8, p + size, 'data');
    if (data) {
      const type = dv.getUint32(data.s) & 0xffffff;
      const payload = new Uint8Array(buf, data.s + 8, data.e - data.s - 8);
      const txt = () => utf8(payload) ?? latin1(payload);
      switch (name) {
        case '\xa9nam': out.title = txt(); break;
        case '\xa9ART': out.artist = txt(); break;
        case 'aART': out.albumArtist = txt(); break;
        case '\xa9alb': out.album = txt(); break;
        case '\xa9day': out.year = parseInt(txt()) || 0; break;
        case 'trkn': if (payload.length >= 4) out.trackNo = payload[2] << 8 | payload[3]; break;
        case 'covr': if (!out.picture) out.picture = { mime: type === 14 ? 'image/png' : 'image/jpeg', data: payload }; break;
      }
    }
    p += size;
  }
  return out;
}

function readFLAC(u8) {
  if (latin1(u8.subarray(0, 4)) !== 'fLaC') return null;
  const out = {}; let p = 4;
  while (p + 4 <= u8.length) {
    const h = u8[p], type = h & 0x7f, len = u8[p + 1] << 16 | u8[p + 2] << 8 | u8[p + 3], b = p + 4;
    if (type === 0) {
      const sr = u8[b + 10] << 12 | u8[b + 11] << 4 | u8[b + 12] >> 4;
      const total = (u8[b + 13] & 0x0f) * 2 ** 32 + u32(u8, b + 14);
      if (sr) out.duration = total / sr;
    } else if (type === 4) {
      const le = q => (u8[q] | u8[q + 1] << 8 | u8[q + 2] << 16 | u8[q + 3] << 24) >>> 0;
      let q = b; q += 4 + le(q);
      const count = le(q); q += 4;
      for (let i = 0; i < count && q < b + len; i++) {
        const l = le(q); const s = utf8(u8.subarray(q + 4, q + 4 + l)) || ''; q += 4 + l;
        const k = s.slice(0, s.indexOf('=')).toUpperCase(), v = s.slice(s.indexOf('=') + 1);
        if (k === 'TITLE') out.title = v; else if (k === 'ARTIST') out.artist = out.artist ? out.artist + ', ' + v : v;
        else if (k === 'ALBUM') out.album = v; else if (k === 'ALBUMARTIST') out.albumArtist = v;
        else if (k === 'TRACKNUMBER') out.trackNo = parseInt(v) || 0; else if (k === 'DATE') out.year = parseInt(v) || 0;
      }
    } else if (type === 6 && !out.picture) {
      let q = b + 4; const ml = u32(u8, q); const mime = latin1(u8.subarray(q + 4, q + 4 + ml)); q += 4 + ml;
      const dl = u32(u8, q); q += 4 + dl + 16; const len2 = u32(u8, q); q += 4;
      out.picture = { mime, data: u8.subarray(q, q + len2) };
    }
    p = b + len;
    if (h & 0x80) break;
  }
  return out;
}

// Ước tính thời lượng MP3 từ khung đầu tiên (đọc Xing/Info/VBRI nếu có, không thì coi là CBR).
function mp3Duration(u8) {
  let p = 0;
  if (u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33) p = 10 + syncsafe(u8, 6) + (u8[5] & 0x10 ? 10 : 0);
  const end = Math.min(u8.length - 4, p + 65536);
  for (; p < end; p++) {
    if (u8[p] !== 0xFF || (u8[p + 1] & 0xE0) !== 0xE0) continue;
    const verBits = u8[p + 1] >> 3 & 3, layer = u8[p + 1] >> 1 & 3, brI = u8[p + 2] >> 4, srI = u8[p + 2] >> 2 & 3, chan = u8[p + 3] >> 6;
    if (verBits === 1 || layer !== 1 || brI === 0 || brI === 15 || srI === 3) continue; // chỉ Layer III
    const v1 = verBits === 3;
    const br = (v1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[brI] * 1000;
    const sr = [44100, 48000, 32000][srI] / (verBits === 3 ? 1 : verBits === 2 ? 2 : 4);
    const spf = v1 ? 1152 : 576;
    const side = v1 ? (chan === 3 ? 17 : 32) : (chan === 3 ? 9 : 17);
    const x = p + 4 + side, tag = latin1(u8.subarray(x, x + 4));
    if ((tag === 'Xing' || tag === 'Info') && (u8[x + 7] & 1)) return u32(u8, x + 8) * spf / sr;
    if (latin1(u8.subarray(p + 36, p + 40)) === 'VBRI') return u32(u8, p + 50) * spf / sr;
    return (u8.length - p) * 8 / br;
  }
  return 0;
}

function parseTags(buf, fileName) {
  const u8 = new Uint8Array(buf);
  let t = null;
  try { t = readID3(u8) || readMP4(buf) || readFLAC(u8); } catch (e) { console.warn('tag', e); }
  t = t || {};
  if (!t.duration && /\.mp3$/i.test(fileName)) { try { t.duration = mp3Duration(u8); } catch { } }
  const base = fileName.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  if (!t.title) {
    const m = base.match(/^(?:\d+[\s.-]+)?(.+?)\s+-\s+(.+)$/);
    if (m && !t.artist) { t.artist = m[1]; t.title = m[2]; } else t.title = base;
  }
  return t;
}

const EXT_TYPE = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg', aif: 'audio/aiff', aiff: 'audio/aiff', caf: 'audio/x-caf', alac: 'audio/mp4' };
const extOf = n => (n.split('.').pop() || '').toLowerCase();
const isAudio = f => (f.type || '').startsWith('audio/') || EXT_TYPE[extOf(f.name)];

/* ================= COVERS ================= */
const coverURL = new Map();
function makeThumb(bytes, mime) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    const img = new Image();
    img.onload = () => {
      try {
        const k = Math.min(1, 512 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => { URL.revokeObjectURL(url); resolve(b); }, 'image/jpeg', 0.85);
      } catch { URL.revokeObjectURL(url); resolve(null); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}
const albumKey = t => t.album ? norm((t.albumArtist || t.artist || '') + '|' + t.album) : null;
function coverKeyOf(t) {
  if (!t) return null;
  if (t.coverId && S.coverKeys.has(t.coverId)) return t.coverId;
  const k = albumKey(t);
  return k && S.coverKeys.has(k) ? k : null;
}
async function getCoverURL(key) {
  if (!key) return null;
  if (coverURL.has(key)) return coverURL.get(key);
  const p = idb.get('covers', key).then(buf => buf ? URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })) : null);
  coverURL.set(key, p);
  return p;
}
const cvObs = 'IntersectionObserver' in window ? new IntersectionObserver(ents => {
  for (const e of ents) if (e.isIntersecting) { cvObs.unobserve(e.target); fillCover(e.target); }
}, { rootMargin: '300px' }) : null;
async function fillCover(el) {
  const url = await getCoverURL(el.dataset.cover);
  if (url) { el.style.backgroundImage = `url("${url}")`; el.classList.add('img'); }
}
function coverHTML(t, cls = '', seed) {
  const k = coverKeyOf(t);
  return `<div class="cv ${cls}" style="--h:${hue(seed ?? (t ? (t.album || t.title) : 'x'))}" ${k ? `data-cover="${esc(k)}"` : ''}>${I.music}</div>`;
}
function hydrateCovers(root = document) {
  $$('.cv[data-cover]:not(.img)', root).forEach(el => cvObs ? cvObs.observe(el) : fillCover(el));
}
function setCoverEl(el, t) {
  el.style.backgroundImage = ''; el.classList.remove('img');
  el.style.setProperty('--h', hue(t ? (t.album || t.title) : 'x'));
  if (!el.innerHTML) el.innerHTML = I.music;
  const k = coverKeyOf(t);
  if (k) { el.dataset.cover = k; fillCover(el); } else delete el.dataset.cover;
}

/* ================= STATE ================= */
const S = {
  tracks: new Map(),
  playlists: [],
  coverKeys: new Set(),
  links: new Map(), // bài đọc trực tiếp từ Tệp: "tên|dung lượng" -> File (chỉ giữ trong phiên này)
  stack: [{ v: 'library' }],
  tab: 'library',
  libTab: 'songs',
  sort: localStorage.getItem('tn-sort') || 'added',
  q: '',
  editPl: false,
};
const PL = { // trạng thái phát
  ctx: [], ctxOrig: [], ctxIndex: -1, upNext: [], currentId: null, fromUpNext: false,
  shuffle: false, repeat: 'off', label: '', restorePos: 0,
};
let loaded = false; // đã nạp bài vào audio hay chưa
let sleepAt = 0, sleepEOT = false;

function saveState() {
  Promise.resolve().then(prepareNext);
  const o = { ctx: PL.ctx, ctxOrig: PL.ctxOrig, ctxIndex: PL.ctxIndex, upNext: PL.upNext, currentId: PL.currentId, fromUpNext: PL.fromUpNext, shuffle: PL.shuffle, repeat: PL.repeat, label: PL.label, pos: loaded ? audio.currentTime : PL.restorePos };
  try { localStorage.setItem('tn-state', JSON.stringify(o)); } catch { }
}
function loadState() {
  try {
    const o = JSON.parse(localStorage.getItem('tn-state') || 'null'); if (!o) return;
    const ok = id => S.tracks.has(id);
    PL.ctx = (o.ctx || []).filter(ok); PL.ctxOrig = (o.ctxOrig || []).filter(ok); PL.upNext = (o.upNext || []).filter(ok);
    PL.shuffle = !!o.shuffle; PL.repeat = o.repeat || 'off'; PL.label = o.label || '';
    PL.currentId = ok(o.currentId) ? o.currentId : null; PL.fromUpNext = !!o.fromUpNext;
    PL.ctxIndex = Math.max(0, PL.ctx.indexOf(PL.currentId));
    if (o.fromUpNext) PL.ctxIndex = Math.min(o.ctxIndex ?? 0, PL.ctx.length - 1);
    PL.restorePos = o.pos || 0;
  } catch { }
}

/* ================= AUDIO ENGINE ================= */
// iOS chỉ cho phát âm thanh khi người dùng chạm. Mỗi lần chạm, "mồi" thẻ audio
// để sau đó app tự chuyển bài được (kể cả khi khóa màn hình).
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
let unlocked = false;
function primeAudio() {
  if (typeof kaStart === 'function' && !(actx && actx.state === 'running')) kaStart();
  if (unlocked || loaded) return;
  unlocked = true;
  audio.src = SILENT;
  const p = audio.play(); if (p) p.catch(() => { });
}
document.addEventListener('touchend', primeAudio, { capture: true });
document.addEventListener('click', primeAudio, { capture: true });

let curURL = null, loadToken = 0, pendingSeek = 0;

// Lấy URL phát được cho một bài (đọc từ bộ nhớ app). Việc này mất thời gian.
async function getTrackURL(id) {
  const t = S.tracks.get(id); if (!t) return null;
  if (t.linked) { const f = S.links.get(linkKey(t)); return f ? URL.createObjectURL(f) : null; }
  let f;
  try { f = await idb.get('files', id); } catch (e) { console.error(e); }
  if (!f) return null;
  return URL.createObjectURL(new Blob([f.buf], { type: f.type || EXT_TYPE[extOf(t.fileName)] || 'audio/mpeg' }));
}

/* Đọc sẵn bài tiếp theo trong lúc bài hiện tại đang phát.
   Khi app chạy nền hoặc khóa màn hình, iPhone tạm dừng trang ngay khi nhạc ngừng.
   Nếu lúc hết bài mới đi đọc file thì việc đọc bị treo, nhạc đứng im.
   Có sẵn bài thì lúc hết bài chỉ cần đổi nguồn và phát ngay, không phải chờ. */
let prep = null, prepToken = 0;
function peekNext() {
  if (PL.upNext.length) return PL.upNext[0];
  if (!PL.ctx.length) return null;
  if (PL.ctxIndex < PL.ctx.length - 1) return PL.ctx[PL.ctxIndex + 1];
  return PL.repeat === 'all' ? PL.ctx[0] : null;
}
async function prepareNext() {
  const id = peekNext();
  if (!id || (prep && prep.id === id)) return;
  const my = ++prepToken;
  const url = await getTrackURL(id);
  if (my !== prepToken || peekNext() !== id) { if (url) URL.revokeObjectURL(url); return; }
  if (prep) URL.revokeObjectURL(prep.url);
  prep = url ? { id, url } : null;
}
function dropPrep() { prepToken++; if (prep) { URL.revokeObjectURL(prep.url); prep = null; } }

async function loadTrack(id, { autoplay = true, startAt = 0 } = {}) {
  const t = S.tracks.get(id); if (!t) return;
  const token = ++loadToken;
  let url;
  if (prep && prep.id === id) {
    // Đường nhanh: không có "await" nào trước khi phát.
    url = prep.url; prep = null; prepToken++;
  } else {
    if (t.linked && !S.links.has(linkKey(t))) { askRelink(); return; }
    PL.currentId = id; updateNowPlaying();
    url = await getTrackURL(id);
    if (token !== loadToken) { if (url) URL.revokeObjectURL(url); return; }
    if (!url) { toast('Không đọc được file của bài này'); return; }
  }
  startTrack(id, url, autoplay, startAt);
}

function startTrack(id, url, autoplay, startAt) {
  const t = S.tracks.get(id);
  const old = curURL;
  curURL = url;
  pendingSeek = startAt;
  audio.src = url;
  loaded = true;
  if (autoplay) {
    const p = audio.play();
    const title = S.tracks.get(id)?.title || '';
    if (p) p.then(() => logEvt('đang phát: ' + title)).catch(e => { if (e.name !== 'AbortError') logEvt(`iPhone chặn phát "${title}": ${e.name}`); });
  }
  // Phần còn lại (giao diện, màn hình khóa, lưu trạng thái) làm sau khi nhạc đã chạy.
  if (old && old !== url) setTimeout(() => URL.revokeObjectURL(old), 3000);
  PL.currentId = id;
  updateNowPlaying();
  if (autoplay) { t.plays = (t.plays || 0) + 1; t.lastPlayed = Date.now(); idb.put('tracks', t); }
  updateMediaSession(t);
  saveState();
}

function playList(ids, start = 0, label = '') {
  if (!ids.length) return;
  PL.ctxOrig = ids.slice();
  PL.label = label;
  PL.fromUpNext = false;
  if (start < 0) start = PL.shuffle ? Math.floor(Math.random() * ids.length) : 0;
  if (PL.shuffle) {
    const rest = ids.slice(); const [first] = rest.splice(start, 1);
    PL.ctx = [first, ...shuffleArr(rest)]; PL.ctxIndex = 0;
  } else { PL.ctx = ids.slice(); PL.ctxIndex = start; }
  loadTrack(PL.ctx[PL.ctxIndex]);
}
function shufflePlay(ids, label) {
  if (!PL.shuffle) { PL.shuffle = true; updateModes(); }
  playList(ids, -1, label);
}
function togglePlay() {
  if (!PL.currentId) {
    const all = sortedSongs();
    if (all.length) playList(all.map(t => t.id), 0, 'Tất cả bài hát');
    return;
  }
  if (!loaded) { loadTrack(PL.currentId, { startAt: PL.restorePos }); return; }
  if (audio.paused) audio.play().catch(e => console.warn(e)); else audio.pause();
}
function next(auto = false) {
  if (PL.upNext.length) { const id = PL.upNext.shift(); PL.fromUpNext = true; loadTrack(id); return; }
  PL.fromUpNext = false;
  if (!PL.ctx.length) { audio.pause(); return; }
  if (PL.ctxIndex < PL.ctx.length - 1) { PL.ctxIndex++; loadTrack(PL.ctx[PL.ctxIndex]); return; }
  // hết danh sách
  PL.ctxIndex = 0;
  loadTrack(PL.ctx[0], { autoplay: PL.repeat === 'all' || (!auto && !audio.paused) });
}
function prev() {
  if (loaded && audio.currentTime > 3) { audio.currentTime = 0; return; }
  if (PL.fromUpNext && PL.ctx.length) { PL.fromUpNext = false; loadTrack(PL.ctx[PL.ctxIndex]); return; }
  if (PL.ctxIndex > 0) { PL.ctxIndex--; loadTrack(PL.ctx[PL.ctxIndex]); return; }
  if (PL.repeat === 'all' && PL.ctx.length) { PL.ctxIndex = PL.ctx.length - 1; loadTrack(PL.ctx[PL.ctxIndex]); return; }
  if (loaded) audio.currentTime = 0;
}
function toggleShuffle() {
  PL.shuffle = !PL.shuffle;
  if (PL.ctx.length) {
    const cur = PL.fromUpNext ? PL.ctx[PL.ctxIndex] : PL.currentId;
    if (PL.shuffle) {
      const rest = PL.ctxOrig.slice(); const i = rest.indexOf(cur); if (i >= 0) rest.splice(i, 1);
      PL.ctx = [cur, ...shuffleArr(rest)]; PL.ctxIndex = 0;
    } else {
      PL.ctx = PL.ctxOrig.slice(); PL.ctxIndex = Math.max(0, PL.ctx.indexOf(cur));
    }
  }
  toast(PL.shuffle ? 'Đã bật trộn bài' : 'Đã tắt trộn bài');
  updateModes(); saveState(); refreshQueueIfOpen();
}
function cycleRepeat() {
  PL.repeat = { off: 'all', all: 'one', one: 'off' }[PL.repeat];
  toast({ off: 'Tắt lặp lại', all: 'Lặp lại danh sách', one: 'Lặp lại 1 bài' }[PL.repeat]);
  updateModes(); saveState();
}
function playNext(id) { PL.upNext.unshift(id); toast('Sẽ phát tiếp theo'); afterQueueChange(); }
function addToQueue(id) { PL.upNext.push(id); toast('Đã thêm vào hàng chờ'); afterQueueChange(); }
function afterQueueChange() {
  if (!PL.currentId) { const id = PL.upNext.shift(); PL.fromUpNext = true; PL.currentId = id; loadTrack(id); }
  saveState(); refreshQueueIfOpen();
}

audio.addEventListener('loadedmetadata', () => {
  if (audio.src === SILENT) return;
  if (pendingSeek) { try { audio.currentTime = pendingSeek; } catch { } pendingSeek = 0; }
  const t = S.tracks.get(PL.currentId);
  if (t && isFinite(audio.duration) && (!t.duration || Math.abs(t.duration - audio.duration) > 2)) {
    t.duration = audio.duration; idb.put('tracks', t);
    $$(`.row[data-id="${t.id}"] .dur`).forEach(e => e.textContent = fmt(t.duration));
  }
  updateProgress(true);
});
audio.addEventListener('ended', () => {
  if (!loaded) return;
  if (sleepEOT) { sleepEOT = false; updateSleepLabel(); updateModes(); audio.currentTime = 0; audio.pause(); return; }
  if (PL.repeat === 'one') { audio.currentTime = 0; audio.play(); return; }
  next(true); // bài kế đã được đọc sẵn nên phát ngay được, kể cả khi app đang chạy nền
});
audio.addEventListener('play', () => updatePlayIcons());
audio.addEventListener('pause', () => { updatePlayIcons(); saveState(); });
// Bài lỗi thì tự bỏ qua để danh sách không bị đứng (tối đa 3 bài lỗi liên tiếp).
let errCount = 0;
audio.addEventListener('playing', () => { errCount = 0; });
audio.addEventListener('error', () => {
  if (!loaded || !audio.src || audio.src === SILENT) return;
  const t = S.tracks.get(PL.currentId);
  toast(`Không phát được: ${t ? t.title : ''}. Có thể định dạng không được hỗ trợ.`);
  if (++errCount <= 3 && peekNext()) next(true);
});
let lastSave = 0;
audio.addEventListener('timeupdate', () => {
  if (!loaded) return;
  updateProgress();
  if (sleepAt && Date.now() >= sleepAt) { sleepAt = 0; audio.pause(); updateSleepLabel(); }
  const now = Date.now();
  if (now - lastSave > 5000) { lastSave = now; saveState(); }
});


/* ================= CHẠY NỀN (v1.3) =================
   Trên iPhone, web app ở màn hình chính bị cho "ngủ" ngay khi âm thanh dừng.
   Nếu đợi hết bài rồi mới đổi bài thì app đã ngủ, phải mở app lên mới phát tiếp.
   Ba lớp bảo vệ:
   1. Đổi sang bài kế khi bài hiện tại còn khoảng 0,25 giây, lúc âm thanh vẫn đang chạy.
   2. Một luồng âm thanh im lặng chạy song song khi đang nghe, để phiên âm thanh không bị tắt giữa hai bài.
   3. Xin iPhone dùng chế độ âm thanh "playback" (loại dành cho app nghe nhạc). */
const LOG_KEY = 'tn-log';
let logBuf = []; try { logBuf = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); } catch { }
function logEvt(msg) {
  const d = new Date();
  const line = `${d.toLocaleTimeString('vi-VN', { hour12: false })} ${document.hidden ? '[nền]' : '[mở]'} ${msg}`;
  logBuf.push(line); if (logBuf.length > 60) logBuf = logBuf.slice(-60);
  try { localStorage.setItem(LOG_KEY, JSON.stringify(logBuf)); } catch { }
}

try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }

let keepAlive = localStorage.getItem('tn-keepalive') !== 'off';
let actx = null;
function kaStart() {
  if (!keepAlive) return;
  try {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      actx = new C();
      const buf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); // 1 giây im lặng, lặp mãi
      const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
      src.connect(actx.destination); src.start(0);
      actx.onstatechange = () => logEvt('luồng giữ nền: ' + actx.state);
    }
    if (actx.state !== 'running') actx.resume().catch(() => { });
  } catch (e) { logEvt('không tạo được luồng giữ nền: ' + e.name); }
}
function kaStop() { try { if (actx && actx.state === 'running') actx.suspend(); } catch { } }

// Đổi bài sớm
let switchedFor = null, earlyTimer = 0;
function canEarlySwitch() {
  return loaded && !audio.paused && !audio.loop && !sleepEOT && curURL && switchedFor !== curURL && peekNext();
}
function earlySwitch(why) {
  if (!canEarlySwitch()) return;
  switchedFor = curURL;
  logEvt(`đổi bài sớm (${why}), còn ${(audio.duration - audio.currentTime).toFixed(2)}s`);
  next(true);
}
function scheduleEarly() {
  clearTimeout(earlyTimer);
  if (!canEarlySwitch() || !isFinite(audio.duration)) return;
  const left = (audio.duration - audio.currentTime) / (audio.playbackRate || 1);
  if (left > 40) return; // đặt hẹn giờ khi gần hết bài cho chính xác
  earlyTimer = setTimeout(() => earlySwitch('hẹn giờ'), Math.max(0, (left - 0.25) * 1000));
}
audio.addEventListener('timeupdate', () => {
  if (!loaded || !isFinite(audio.duration)) return;
  if (audio.duration - audio.currentTime < 0.3) earlySwitch('timeupdate'); else scheduleEarly();
});
audio.addEventListener('seeked', scheduleEarly);
audio.addEventListener('play', () => { kaStart(); scheduleEarly(); });
let pauseTimer = 0;
audio.addEventListener('pause', () => {
  clearTimeout(earlyTimer);
  // Chỉ tắt luồng giữ nền khi người dùng thật sự dừng nhạc, không tắt lúc đang đổi bài.
  clearTimeout(pauseTimer);
  pauseTimer = setTimeout(() => { if (audio.paused) kaStop(); }, 3000);
});
audio.addEventListener('ended', () => { if (loaded && audio.src !== SILENT) logEvt('hết bài (ended)'); });
document.addEventListener('visibilitychange', () => logEvt(document.hidden ? 'app chuyển xuống nền' : 'app được mở lên'));

/* ---- màn hình khóa / Control Center ---- */
const artCache = new Map();
async function artDataURL(key) {
  if (!key) return null;
  if (artCache.has(key)) return artCache.get(key);
  const buf = await idb.get('covers', key); if (!buf) return null;
  const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(new Blob([buf], { type: 'image/jpeg' })); });
  artCache.set(key, url); return url;
}
async function updateMediaSession(t) {
  if (!('mediaSession' in navigator) || !t) return;
  const base = { title: t.title, artist: t.artist || '', album: t.album || '' };
  try { navigator.mediaSession.metadata = new MediaMetadata(base); } catch { }
  const art = await artDataURL(coverKeyOf(t));
  if (art && PL.currentId === t.id) {
    try { navigator.mediaSession.metadata = new MediaMetadata({ ...base, artwork: [{ src: art, sizes: '512x512', type: 'image/jpeg' }] }); } catch { }
  }
}
if ('mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  const h = (a, f) => { try { ms.setActionHandler(a, f); } catch { } };
  h('play', () => togglePlayForce(true));
  h('pause', () => audio.pause());
  h('previoustrack', () => prev());
  h('nexttrack', () => next());
  h('seekto', d => { if (loaded && isFinite(d.seekTime)) audio.currentTime = d.seekTime; });
  // Không đặt seekbackward/seekforward: trên iOS nó sẽ thay nút chuyển bài bằng nút tua 10 giây.
}
function togglePlayForce(play) {
  if (play) { if (!loaded && PL.currentId) loadTrack(PL.currentId, { startAt: PL.restorePos }); else audio.play().catch(() => { }); }
}

/* ================= NOW PLAYING UI ================= */
const seek = $('#seek');
let seeking = false;
function updateNowPlaying() {
  const t = S.tracks.get(PL.currentId);
  $('#mini').classList.toggle('hidden', !t);
  if (!t) return;
  $('#miniTitle').textContent = t.title; $('#miniArtist').textContent = t.artist || 'Không rõ nghệ sĩ';
  $('#pTitle').textContent = t.title; $('#pArtist').textContent = t.artist || 'Không rõ nghệ sĩ';
  $('#pCtx').textContent = PL.fromUpNext ? 'Hàng chờ' : (PL.label || 'Thư viện');
  setCoverEl($('#miniCv'), t); setCoverEl($('#pArt'), t);
  $('#player').style.setProperty('--h', hue(t.album || t.title));
  updateLike(); updatePlayIcons();
  $$('.row.playing').forEach(r => r.classList.remove('playing'));
  $$(`.row[data-id="${t.id}"]`).forEach(r => r.classList.add('playing'));
  if (!loaded) { $('#tDur').textContent = fmt(t.duration); }
  refreshQueueIfOpen();
}
function updateLike() {
  const t = S.tracks.get(PL.currentId); const on = t && t.liked;
  $('#pLike').innerHTML = on ? I.heartF : I.heart; $('#miniLike').innerHTML = on ? I.heartF : I.heart;
}
function updatePlayIcons() {
  const playing = loaded && !audio.paused;
  $('#bPlay').innerHTML = playing ? I.pause : I.play;
  $('#miniPlay').innerHTML = playing ? I.pause : I.play;
}
function updateModes() {
  const bs = $('#bShuffle'); bs.innerHTML = I.shuffle; bs.classList.toggle('on', PL.shuffle); bs.classList.toggle('dot', PL.shuffle);
  const br = $('#bRepeat'); br.innerHTML = PL.repeat === 'one' ? I.repeat1 : I.repeat; br.classList.toggle('on', PL.repeat !== 'off'); br.classList.toggle('dot', PL.repeat !== 'off');
  audio.loop = PL.repeat === 'one' && !sleepEOT;
}
let lastPos = 0;
function updateProgress(force) {
  const d = audio.duration, c = audio.currentTime;
  if (!isFinite(d) || !d) return;
  const pct = c / d * 100;
  $('#miniBar').style.width = pct + '%';
  if (!seeking) {
    seek.value = Math.round(c / d * 1000); seek.style.setProperty('--p', pct + '%');
    $('#tCur').textContent = fmt(c); $('#tDur').textContent = fmt(d);
  }
  if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && (force || Math.abs(c - lastPos) > 4)) {
    lastPos = c;
    try { navigator.mediaSession.setPositionState({ duration: d, position: Math.min(c, d), playbackRate: audio.playbackRate || 1 }); } catch { }
  }
}
seek.addEventListener('input', () => {
  seeking = true;
  const d = loaded ? audio.duration : (S.tracks.get(PL.currentId)?.duration || 0);
  seek.style.setProperty('--p', seek.value / 10 + '%');
  $('#tCur').textContent = fmt(seek.value / 1000 * d);
});
seek.addEventListener('change', () => {
  seeking = false;
  if (!loaded) { const t = S.tracks.get(PL.currentId); if (t) PL.restorePos = seek.value / 1000 * (t.duration || 0); return; }
  if (isFinite(audio.duration)) { audio.currentTime = seek.value / 1000 * audio.duration; lastPos = -10; updateProgress(true); }
});

function openPlayer() { $('#player').classList.add('open'); $('#player').setAttribute('aria-hidden', 'false'); }
function closePlayer() { $('#player').classList.remove('open'); $('#player').setAttribute('aria-hidden', 'true'); }
// vuốt xuống để đóng
(() => {
  const pl = $('#player'); let y0 = null, dy = 0;
  pl.addEventListener('touchstart', e => { if (e.target.closest('input,.p-ctrl,.p-foot')) return; y0 = e.touches[0].clientY; dy = 0; pl.style.transition = 'none'; }, { passive: true });
  pl.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); pl.style.transform = `translateY(${dy}px)`; }, { passive: true });
  pl.addEventListener('touchend', () => { if (y0 == null) return; pl.style.transition = ''; pl.style.transform = ''; if (dy > 120) closePlayer(); y0 = null; });
})();

/* ---- hẹn giờ tắt ---- */
function updateSleepLabel() {
  const b = $('#bSleep'); b.innerHTML = I.moon;
  const on = sleepAt || sleepEOT; b.classList.toggle('on', !!on);
  $('#sleepLabel').textContent = sleepEOT ? 'Dừng khi hết bài' : sleepAt ? 'Dừng lúc ' + new Date(sleepAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
}
function sleepMenu() {
  const set = (m) => () => { sleepEOT = false; sleepAt = m ? Date.now() + m * 60000 : 0; updateSleepLabel(); updateModes(); toast(m ? `Sẽ dừng sau ${m} phút` : 'Đã tắt hẹn giờ'); };
  actionSheet({ title: 'Hẹn giờ tắt nhạc' }, [
    ...[5, 15, 30, 45, 60, 90].map(m => ({ label: `${m} phút`, icon: 'moon', fn: set(m) })),
    { label: 'Khi hết bài này', icon: 'music', fn: () => { sleepAt = 0; sleepEOT = true; updateSleepLabel(); updateModes(); toast('Sẽ dừng khi hết bài'); } },
    ...(sleepAt || sleepEOT ? [{ label: 'Tắt hẹn giờ', icon: 'x', danger: true, fn: () => { sleepAt = 0; sleepEOT = false; updateSleepLabel(); updateModes(); toast('Đã tắt hẹn giờ'); } }] : []),
  ]);
}

/* ================= QUEUE SHEET ================= */
let sheetMode = null;
function openSheet(title, mode) {
  sheetMode = mode; $('#sheetTitle').textContent = title;
  $('#sheet').classList.add('open'); $('#sheet').setAttribute('aria-hidden', 'false');
}
function closeSheet() {
  $('#sheet').classList.remove('open'); $('#sheet').setAttribute('aria-hidden', 'true');
  if (sheetMode && sheetMode.onClose) sheetMode.onClose();
  sheetMode = null;
}
function refreshQueueIfOpen() { if (sheetMode && sheetMode.type === 'queue') renderQueue(); }
function openQueue() { openSheet('Hàng chờ', { type: 'queue' }); renderQueue(); }
function qRow(t, act, i, removable) {
  return `<div class="row" data-act="${act}" data-i="${i}" data-id="${t.id}">${coverHTML(t)}
    <div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist || '')}</div></div>
    ${removable ? `<button class="ib" data-act="qRemove" data-i="${i}" aria-label="Bỏ">${I.x}</button>` : ''}</div>`;
}
function renderQueue() {
  const cur = S.tracks.get(PL.currentId);
  let h = '';
  if (cur) h += `<div class="section-title">Đang phát</div><div class="row playing" data-id="${cur.id}">${coverHTML(cur)}<div class="meta"><div class="t">${esc(cur.title)}</div><div class="s">${esc(cur.artist || '')}</div></div></div>`;
  if (PL.upNext.length) {
    h += `<div class="actions"><div class="section-title grow">Tiếp theo trong hàng chờ</div><button class="txt" data-act="qClear">Xóa hết</button></div>`;
    h += PL.upNext.map((id, i) => S.tracks.get(id) ? qRow(S.tracks.get(id), 'qJumpUp', i, true) : '').join('');
  }
  const rest = PL.ctx.slice(PL.ctxIndex + 1, PL.ctxIndex + 201);
  if (rest.length) {
    h += `<div class="section-title">Tiếp theo từ: ${esc(PL.label || 'Thư viện')}</div>`;
    h += rest.map((id, k) => S.tracks.get(id) ? qRow(S.tracks.get(id), 'qJumpCtx', PL.ctxIndex + 1 + k, true) : '').join('');
  }
  if (!PL.upNext.length && !rest.length) h += `<div class="empty">Không còn bài nào tiếp theo.${PL.repeat === 'all' ? '<br>Danh sách sẽ phát lại từ đầu.' : ''}</div>`;
  $('#sheetBody').innerHTML = h; hydrateCovers($('#sheetBody'));
}

/* ================= MODAL HELPERS ================= */
function closeModal() { const m = $('#modal'); m.classList.add('hidden'); m.classList.remove('center'); m.innerHTML = ''; }
function actionSheet(head, items) {
  const m = $('#modal'); m.classList.remove('hidden', 'center');
  const t = head.track;
  m.innerHTML = `<div class="as">
    ${t ? `<div class="as-head">${coverHTML(t)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist || '')}</div></div></div>`
      : head.title ? `<div class="as-head"><div class="meta"><div class="t">${esc(head.title)}</div></div></div>` : ''}
    ${items.map((it, i) => `<button class="as-item ${it.danger ? 'danger' : ''}" data-k="${i}">${I[it.icon] || ''}<span>${esc(it.label)}</span></button>`).join('')}
  </div>`;
  hydrateCovers(m);
  m.onclick = e => {
    const b = e.target.closest('.as-item');
    if (b) { closeModal(); items[+b.dataset.k].fn(); return; }
    if (e.target === m) closeModal();
  };
}
function dialog({ title, text, fields = [], ok = 'OK', danger = false }) {
  return new Promise(resolve => {
    const m = $('#modal'); m.classList.remove('hidden'); m.classList.add('center');
    m.innerHTML = `<form class="dlg"><h4>${esc(title)}</h4>${text ? `<p>${esc(text)}</p>` : ''}
      ${fields.map((f, i) => `${f.label ? `<label>${esc(f.label)}</label>` : ''}<input name="f${i}" value="${esc(f.value || '')}" placeholder="${esc(f.placeholder || '')}" autocomplete="off">`).join('')}
      <div class="btns"><button type="button" class="btn" data-x>Hủy</button><button class="btn ${danger ? 'danger' : 'pri'}">${esc(ok)}</button></div></form>`;
    const form = $('form', m);
    const done = v => { closeModal(); resolve(v); };
    form.onsubmit = e => { e.preventDefault(); done(fields.length ? fields.map((_, i) => form.elements['f' + i].value.trim()) : true); };
    $('[data-x]', m).onclick = () => done(null);
    m.onclick = e => { if (e.target === m) done(null); };
    const first = form.elements.f0; if (first) setTimeout(() => first.focus(), 50);
  });
}

/* ================= LIBRARY DATA ================= */
function sortedSongs() {
  const arr = Array.from(S.tracks.values());
  if (S.sort === 'title') arr.sort((a, b) => cmp(a.title, b.title));
  else if (S.sort === 'artist') arr.sort((a, b) => cmp(a.artist, b.artist) || cmp(a.album, b.album) || (a.trackNo || 0) - (b.trackNo || 0) || cmp(a.title, b.title));
  else if (S.sort === 'plays') arr.sort((a, b) => (b.plays || 0) - (a.plays || 0) || cmp(a.title, b.title));
  else arr.sort((a, b) => (b.added || 0) - (a.added || 0) || cmp(a.title, b.title));
  return arr;
}
function filterQ(arr) {
  if (!S.q) return arr;
  const q = norm(S.q);
  return arr.filter(t => norm(`${t.title} ${t.artist} ${t.album}`).includes(q));
}
function albums() {
  const m = new Map();
  for (const t of S.tracks.values()) {
    const k = albumKey(t); if (!k) continue;
    if (!m.has(k)) m.set(k, { key: k, name: t.album, artist: t.albumArtist || t.artist || '', tracks: [], year: t.year });
    m.get(k).tracks.push(t);
  }
  return Array.from(m.values()).sort((a, b) => cmp(a.name, b.name));
}
function splitArtists(s) { return String(s || '').split(/\s*(?:,|;|&| feat\.? | ft\.? | x )\s*/i).map(x => x.trim()).filter(Boolean); }
function artists() {
  const m = new Map();
  for (const t of S.tracks.values()) {
    for (const a of splitArtists(t.artist)) {
      const k = norm(a);
      if (!m.has(k)) m.set(k, { key: k, name: a, tracks: [] });
      m.get(k).tracks.push(t);
    }
  }
  return Array.from(m.values()).sort((a, b) => cmp(a.name, b.name));
}
const byAlbumOrder = (a, b) => (a.trackNo || 0) - (b.trackNo || 0) || cmp(a.title, b.title);

/* ================= RENDER ================= */
function songRow(t, i, opts = {}) {
  const playing = t.id === PL.currentId ? ' playing' : '';
  const sub = opts.noArtist ? (t.album || '') : [t.artist, opts.noAlbum ? '' : t.album].filter(Boolean).join(' • ');
  const lead = opts.num ? `<span class="num">${t.trackNo || i + 1}</span>` : coverHTML(t);
  const tail = opts.edit
    ? `<button class="ib" data-act="plUp" data-i="${i}">${I.up}</button><button class="ib" data-act="plDown" data-i="${i}">${I.down}</button><button class="ib" data-act="plRemove" data-i="${i}">${I.x}</button>`
    : `<span class="dur">${fmt(t.duration)}</span><button class="ib" data-act="more" data-id="${t.id}" data-i="${i}" aria-label="Tùy chọn">${I.more}</button>`;
  const off = t.linked && !S.links.has(linkKey(t)) ? ' off' : '';
  return `<div class="row${playing}${off}" data-act="${opts.edit ? '' : 'playRow'}" data-id="${t.id}" data-i="${i}">${lead}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(sub || 'Không rõ nghệ sĩ')}</div></div>${tail}</div>`;
}
let currentList = []; // id của danh sách đang hiển thị, dùng khi bấm vào 1 bài
let currentLabel = '';

function render() {
  const v = S.stack[S.stack.length - 1];
  const fn = { library: renderLibrary, album: renderAlbum, artist: renderArtist, playlists: renderPlaylists, playlist: renderPlaylist, settings: renderSettings }[v.v];
  fn(v);
  paintIcons(main);
  hydrateCovers(main);
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
}
function go(view) { S.stack[S.stack.length - 1].scroll = window.scrollY; S.stack.push(view); S.editPl = false; render(); window.scrollTo(0, 0); }
function back() { if (S.stack.length > 1) { S.stack.pop(); S.editPl = false; render(); window.scrollTo(0, S.stack[S.stack.length - 1].scroll || 0); } }
function subBar(title, right = '') { return `<div class="topbar sub"><button class="ib" data-act="back">${I.back}</button><h2>${esc(title)}</h2>${right || '<span class="ib"></span>'}</div>`; }

function renderLibrary() {
  const n = S.tracks.size;
  let h = `<div class="topbar"><h1>Thư viện</h1><button class="ib" data-act="import" aria-label="Thêm nhạc">${I.plus}</button></div>`;
  if (!n) {
    main.innerHTML = h + `<div class="empty"><b>Chưa có bài nào</b>Bấm nút bên dưới, rồi chọn các file nhạc trong ứng dụng Tệp (Files).<br>Bạn có thể chọn nhiều bài một lúc.<br><button class="btn pri" data-act="import">${I.plus} Thêm nhạc</button></div>`;
    return;
  }
  if (needRelink()) h += `<button class="banner" data-act="relink">${I.library}<span><b>Bấm để mở lại nhạc từ Tệp</b><br>iPhone yêu cầu chọn lại file nhạc mỗi lần mở app. Chọn đúng thư mục, bấm Chọn, chọn các bài rồi bấm Mở.</span></button>`;
  h += `<label class="search">${I.search}<input id="q" type="search" placeholder="Tìm bài hát, nghệ sĩ, album" value="${esc(S.q)}" autocomplete="off"></label>`;
  const tabs = [['songs', 'Bài hát'], ['albums', 'Album'], ['artists', 'Nghệ sĩ'], ['liked', 'Đã thích'], ['recent', 'Nghe gần đây']];
  h += `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${S.libTab === k ? 'on' : ''}" data-act="libTab" data-k="${k}">${l}</button>`).join('')}</div>`;
  main.innerHTML = h + `<div id="libBody"></div>`;
  fillLibBody();
  const qi = $('#q');
  let tmr;
  // Chỉ vẽ lại danh sách, không đụng vào ô tìm kiếm để bàn phím không bị đóng.
  qi.addEventListener('input', () => { S.q = qi.value; clearTimeout(tmr); tmr = setTimeout(() => { fillLibBody(); hydrateCovers(main); }, 150); });
}
function fillLibBody() {
  let body = '';
  if (S.libTab === 'songs' || S.libTab === 'liked' || S.libTab === 'recent') {
    let list = sortedSongs();
    if (S.libTab === 'liked') list = list.filter(t => t.liked);
    if (S.libTab === 'recent') list = list.filter(t => t.lastPlayed).sort((a, b) => b.lastPlayed - a.lastPlayed).slice(0, 100);
    list = filterQ(list);
    currentList = list.map(t => t.id);
    currentLabel = S.libTab === 'liked' ? 'Bài hát đã thích' : S.libTab === 'recent' ? 'Nghe gần đây' : (S.q ? `Tìm: ${S.q}` : 'Tất cả bài hát');
    body += `<div class="actions"><button class="btn pri" data-act="playAll">${I.play} Phát</button><button class="btn" data-act="shuffleAll">${I.shuffle} Trộn bài</button><span class="grow"></span>
      ${S.libTab === 'songs' ? `<select class="sel" id="sortSel">${[['added', 'Mới thêm'], ['title', 'Tên A-Z'], ['artist', 'Nghệ sĩ'], ['plays', 'Nghe nhiều']].map(([k, l]) => `<option value="${k}" ${S.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>` : ''}</div>`;
    body += `<div class="small" style="margin-bottom:4px">${list.length} bài</div>`;
    body += list.length ? list.map((t, i) => songRow(t, i)).join('') : `<div class="empty">${S.libTab === 'liked' ? 'Chưa thích bài nào. Bấm hình trái tim khi đang nghe.' : S.libTab === 'recent' ? 'Chưa nghe bài nào.' : 'Không tìm thấy bài phù hợp.'}</div>`;
  } else if (S.libTab === 'albums') {
    const q = norm(S.q);
    const list = albums().filter(a => !q || norm(a.name + ' ' + a.artist).includes(q));
    body += list.length ? `<div class="grid">${list.map(a => `<div class="card" data-act="openAlbum" data-k="${esc(a.key)}">${coverHTML(a.tracks[0], '', a.name)}<div class="t">${esc(a.name)}</div><div class="s">${esc(a.artist)}</div></div>`).join('')}</div>`
      : `<div class="empty">Không có album nào. Album lấy từ thông tin (tag) trong file nhạc.</div>`;
  } else if (S.libTab === 'artists') {
    const q = norm(S.q);
    const list = artists().filter(a => !q || a.key.includes(q));
    body += list.length ? list.map(a => `<div class="row" data-act="openArtist" data-k="${esc(a.key)}">${coverHTML(a.tracks[0], 'round', a.name)}<div class="meta"><div class="t">${esc(a.name)}</div><div class="s">${a.tracks.length} bài</div></div></div>`).join('')
      : `<div class="empty">Không có nghệ sĩ nào.</div>`;
  }
  $('#libBody').innerHTML = body;
  const ss = $('#sortSel'); if (ss) ss.onchange = () => { S.sort = ss.value; localStorage.setItem('tn-sort', S.sort); render(); };
}

function renderAlbum(v) {
  const a = albums().find(x => x.key === v.k);
  if (!a) { back(); return; }
  const list = a.tracks.slice().sort(byAlbumOrder);
  currentList = list.map(t => t.id); currentLabel = a.name;
  const total = list.reduce((s, t) => s + (t.duration || 0), 0);
  main.innerHTML = subBar('') + `<div class="hero">${coverHTML(list[0], '', a.name)}<h3>${esc(a.name)}</h3><div class="s">${esc(a.artist)}${a.year ? ' • ' + a.year : ''} • ${list.length} bài${total ? ' • ' + fmtLong(total) : ''}</div></div>
    <div class="actions"><button class="btn pri" data-act="playAll">${I.play} Phát</button><button class="btn" data-act="shuffleAll">${I.shuffle} Trộn bài</button></div>
    ${list.map((t, i) => songRow(t, i, { num: true, noAlbum: true })).join('')}`;
}
function renderArtist(v) {
  const a = artists().find(x => x.key === v.k);
  if (!a) { back(); return; }
  const list = a.tracks.slice().sort((x, y) => cmp(x.album, y.album) || byAlbumOrder(x, y));
  currentList = list.map(t => t.id); currentLabel = a.name;
  main.innerHTML = subBar('') + `<div class="hero">${coverHTML(list[0], 'round', a.name)}<h3>${esc(a.name)}</h3><div class="s">${list.length} bài</div></div>
    <div class="actions"><button class="btn pri" data-act="playAll">${I.play} Phát</button><button class="btn" data-act="shuffleAll">${I.shuffle} Trộn bài</button></div>
    ${list.map((t, i) => songRow(t, i)).join('')}`;
}
function plTracks(p) { return p.trackIds.map(id => S.tracks.get(id)).filter(Boolean); }
function renderPlaylists() {
  const liked = Array.from(S.tracks.values()).filter(t => t.liked);
  let h = `<div class="topbar"><h1>Playlist</h1><button class="ib" data-act="newPl" aria-label="Tạo playlist">${I.plus}</button></div>`;
  h += `<div class="row" data-act="openLiked"><div class="cv" style="background:linear-gradient(135deg,#2dd4bf,#3b5bdb)">${I.heart}</div><div class="meta"><div class="t">Bài hát đã thích</div><div class="s">${liked.length} bài</div></div></div>`;
  h += S.playlists.map(p => { const tr = plTracks(p); return `<div class="row" data-act="openPl" data-k="${p.id}">${coverHTML(tr[0], '', p.name)}<div class="meta"><div class="t">${esc(p.name)}</div><div class="s">${tr.length} bài</div></div></div>`; }).join('');
  if (!S.playlists.length) h += `<div class="empty">Chưa có playlist nào.<br><button class="btn pri" data-act="newPl">${I.plus} Tạo playlist</button></div>`;
  main.innerHTML = h;
}
function renderPlaylist(v) {
  const p = S.playlists.find(x => x.id === v.k);
  if (!p) { back(); return; }
  const list = plTracks(p);
  currentList = list.map(t => t.id); currentLabel = p.name;
  const total = list.reduce((s, t) => s + (t.duration || 0), 0);
  const right = S.editPl ? `<button class="txt" data-act="plEditDone">Xong</button>` : `<button class="ib" data-act="plMenu">${I.more}</button>`;
  main.innerHTML = subBar('', right) + `<div class="hero">${coverHTML(list[0], '', p.name)}<h3>${esc(p.name)}</h3><div class="s">${list.length} bài${total ? ' • ' + fmtLong(total) : ''}</div></div>
    <div class="actions">${list.length ? `<button class="btn pri" data-act="playAll">${I.play} Phát</button><button class="btn" data-act="shuffleAll">${I.shuffle} Trộn bài</button>` : ''}<span class="grow"></span><button class="btn" data-act="plAdd">${I.plus} Thêm bài</button></div>
    ${list.length ? list.map((t, i) => songRow(t, i, { edit: S.editPl })).join('') : '<div class="empty">Playlist trống. Bấm "Thêm bài" để chọn nhạc.</div>'}`;
}
async function renderSettings() {
  let used = '', quota = '', persisted = null;
  try { const e = await navigator.storage.estimate(); used = fmtBytes(e.usage || 0); quota = fmtBytes(e.quota || 0); } catch { }
  try { persisted = await navigator.storage.persisted(); } catch { }
  const n = S.tracks.size;
  const standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  main.innerHTML = `<div class="topbar"><h1>Cài đặt</h1></div>
  <div class="card-box">
    <div class="line"><span>Số bài hát</span><b>${n}</b></div>
    <div class="line"><span>Dung lượng đã dùng</span><b>${used || '?'}</b></div>
    <div class="line"><span>Giới hạn ước tính</span><b>${quota || '?'}</b></div>
    <div class="line"><span>Lưu trữ lâu dài</span><b>${persisted === null ? '?' : persisted ? 'Đã bật' : 'Chưa bật'}</b></div>
    <div class="line"><span>Mở từ màn hình chính</span><b>${standalone ? 'Có' : 'Chưa'}</b></div>
  </div>
  <div class="actions"><button class="btn pri" data-act="import">${I.plus} Thêm nhạc</button>${persisted === false ? '<button class="btn" data-act="persist">Bật lưu lâu dài</button>' : ''}</div>
  <div class="section-title">Cách cài lên màn hình chính</div>
  <div class="card-box"><ol>
    <li>Mở trang này bằng Safari.</li>
    <li>Bấm nút Chia sẻ (ô vuông có mũi tên lên).</li>
    <li>Chọn "Thêm vào MH chính" (Add to Home Screen).</li>
    <li>Mở app từ biểu tượng Tủ Nhạc, rồi mới thêm nhạc. Nhạc thêm trong Safari và trong app ở màn hình chính là hai kho riêng.</li>
  </ol></div>
  <div class="section-title">Phát nhạc khi thoát app</div>
  <div class="card-box">
    <div class="line"><span>Giữ nhạc chạy nền</span><button class="btn ${keepAlive ? 'pri' : ''}" data-act="toggleKA">${keepAlive ? 'Đang bật' : 'Đang tắt'}</button></div>
    <p>Giúp app tự chuyển bài khi khóa màn hình hoặc mở app khác. Nếu thấy lạ (ví dụ màn hình khóa không hiện bài), thử tắt mục này.</p>
  </div>
  <div class="section-title">Nhật ký phát nhạc</div>
  <div class="card-box"><p>Nếu vẫn bị dừng khi chuyển bài, hãy chụp màn hình phần này gửi người sửa lỗi.</p>
    <pre class="log">${esc(logBuf.slice(-25).join('\n')) || 'Chưa có gì.'}</pre>
    <div class="actions"><button class="btn" data-act="clearLog">Xóa nhật ký</button></div>
  </div>
  <div class="section-title">Lưu ý</div>
  <div class="card-box"><p>Nhạc được chép vào bộ nhớ riêng của app trên iPhone, không tải lên mạng. Thêm một lần, lần sau mở app là nghe được ngay, kể cả khi không có mạng.</p>
  <p>Sau khi thêm xong, bạn có thể xóa file gốc trong Tệp để đỡ tốn bộ nhớ. Nhưng nên giữ một bản sao ở đâu đó (máy tính, iCloud, Google Drive) để phòng trường hợp phải thêm lại.</p>
  <p>Nếu xóa app khỏi màn hình chính hoặc xóa dữ liệu trang web trong Cài đặt Safari, nhạc và playlist trong app sẽ mất.</p></div>
  <div class="actions"><button class="btn danger" data-act="wipe">${I.trash} Xóa toàn bộ thư viện</button></div>
  <div class="small" style="margin-top:20px">Tủ Nhạc v1.3</div>`;
  paintIcons(main);
}

/* ================= IMPORT ================= */
// Hai cách thêm nhạc:
//  'link': đọc thẳng từ ứng dụng Tệp, không tốn thêm dung lượng. Mỗi lần mở lại app phải chọn lại nhạc một lần.
//  'copy': chép vào app, lần sau mở là nghe luôn, nhưng tốn gấp đôi dung lượng.
const fileInput = $('#fileInput');
let importMode = 'copy';
const linkKey = t => t.fileName + '|' + t.size;
fileInput.addEventListener('change', () => { const files = Array.from(fileInput.files || []); fileInput.value = ''; if (files.length) importFiles(files, importMode); });
function pickFiles(mode) { importMode = mode; fileInput.click(); }
function importMenu() {
  actionSheet({ title: 'Thêm nhạc' }, [
    { label: 'Đọc trực tiếp từ Tệp (không tốn thêm bộ nhớ)', icon: 'library', fn: () => pickFiles('link') },
    { label: 'Chép vào app (mở là nghe ngay, tốn gấp đôi bộ nhớ)', icon: 'plus', fn: () => pickFiles('copy') },
  ]);
}
const linkedTracks = () => Array.from(S.tracks.values()).filter(t => t.linked);
const needRelink = () => linkedTracks().some(t => !S.links.has(linkKey(t)));
function askRelink() {
  const m = $('#modal'); m.classList.remove('hidden'); m.classList.add('center');
  m.innerHTML = `<div class="dlg"><h4>Chọn lại nhạc trong Tệp</h4><p>Bài này nằm trong ứng dụng Tệp. Mỗi lần mở lại app, iPhone yêu cầu bạn chọn lại các file nhạc một lần. Hãy vào đúng thư mục nhạc, bấm Chọn, chọn các bài rồi bấm Mở.</p>
    <div class="btns"><button class="btn" data-act="closeModal">Để sau</button><button class="btn pri" data-act="relink">Chọn nhạc</button></div></div>`;
  m.onclick = e => { if (e.target === m) closeModal(); };
}
async function importFiles(files, mode) {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch { }
  const byKey = new Map(Array.from(S.tracks.values()).map(t => [linkKey(t), t]));
  const m = $('#modal'); m.classList.remove('hidden'); m.classList.add('center'); m.onclick = null;
  m.innerHTML = `<div class="dlg progress-box"><h4>Đang đọc nhạc</h4><div class="bar"><i id="impBar"></i></div><div id="impTxt" class="small"></div></div>`;
  let added = 0, relinked = 0, skipped = 0, failed = 0;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    $('#impBar').style.width = (i / files.length * 100) + '%';
    $('#impTxt').textContent = `${i + 1}/${files.length}: ${f.name}`;
    if (!isAudio(f)) { skipped++; continue; }
    const key = f.name + '|' + f.size;
    const old = byKey.get(key);
    if (old) {
      // Bài đã có trong thư viện: chỉ cần nối lại với file trong phiên này.
      if (old.linked) { S.links.set(key, f); relinked++; } else skipped++;
      continue;
    }
    try {
      const buf = await f.arrayBuffer();
      const tags = parseTags(buf, f.name);
      const id = uid();
      const t = {
        id, title: tags.title, artist: tags.artist || '', album: tags.album || '', albumArtist: tags.albumArtist || '',
        trackNo: tags.trackNo || 0, year: tags.year || 0, duration: tags.duration || 0,
        fileName: f.name, size: f.size, type: f.type || EXT_TYPE[extOf(f.name)] || '', added: Date.now() + i / 1000, liked: false, plays: 0,
        linked: mode === 'link',
      };
      if (tags.picture && tags.picture.data && tags.picture.data.length > 100) {
        const ck = albumKey(t) || id;
        if (!S.coverKeys.has(ck)) {
          const thumb = await makeThumb(tags.picture.data, tags.picture.mime);
          if (thumb) { await idb.put('covers', await thumb.arrayBuffer(), ck); S.coverKeys.add(ck); }
        }
        if (S.coverKeys.has(ck)) t.coverId = ck;
      }
      if (t.linked) S.links.set(key, f);
      // Lưu ArrayBuffer (không lưu File) vì Safari đôi khi mất tham chiếu tới File đã lưu.
      else await idb.put('files', { buf, type: t.type }, id);
      await idb.put('tracks', t);
      S.tracks.set(id, t); byKey.set(key, t);
      added++;
    } catch (e) {
      console.error(e); failed++;
      if (e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message))) { toast('Hết dung lượng lưu trữ'); break; }
    }
  }
  closeModal();
  render();
  const parts = [];
  if (added) parts.push(`thêm ${added} bài mới`);
  if (relinked) parts.push(`sẵn sàng ${relinked} bài`);
  if (skipped) parts.push(`bỏ qua ${skipped}`);
  if (failed) parts.push(`lỗi ${failed}`);
  toast(parts.length ? 'Đã ' + parts.join(', ') : 'Không có bài nào');
}

/* ================= TRACK ACTIONS ================= */
async function toggleLike(id) {
  const t = S.tracks.get(id); if (!t) return;
  t.liked = !t.liked; await idb.put('tracks', t);
  toast(t.liked ? 'Đã thêm vào Bài hát đã thích' : 'Đã bỏ thích');
  if (id === PL.currentId) updateLike();
  const v = S.stack[S.stack.length - 1];
  if (v.v === 'playlists' || (v.v === 'library' && S.libTab === 'liked') || v.v === 'liked') render();
}
function addToPlaylistMenu(ids) {
  actionSheet({ title: 'Thêm vào playlist' }, [
    { label: 'Playlist mới', icon: 'plus', fn: async () => { const p = await newPlaylist(); if (p) addIdsToPl(p, ids); } },
    ...S.playlists.map(p => ({ label: p.name, icon: 'playlist', fn: () => addIdsToPl(p, ids) })),
  ]);
}
async function addIdsToPl(p, ids) {
  const fresh = ids.filter(id => !p.trackIds.includes(id));
  p.trackIds.push(...fresh); await idb.put('playlists', p);
  toast(fresh.length ? `Đã thêm vào ${p.name}` : 'Bài này đã có trong playlist');
  const v = S.stack[S.stack.length - 1]; if (v.v === 'playlist' || v.v === 'playlists') render();
}
async function newPlaylist() {
  const r = await dialog({ title: 'Playlist mới', fields: [{ placeholder: 'Tên playlist', value: `Playlist ${S.playlists.length + 1}` }], ok: 'Tạo' });
  if (!r || !r[0]) return null;
  const p = { id: uid(), name: r[0], trackIds: [], created: Date.now() };
  S.playlists.push(p); await idb.put('playlists', p);
  const v = S.stack[S.stack.length - 1]; if (v.v === 'playlists') render();
  return p;
}
async function editTrack(id) {
  const t = S.tracks.get(id); if (!t) return;
  const r = await dialog({ title: 'Sửa thông tin', fields: [{ label: 'Tên bài', value: t.title }, { label: 'Nghệ sĩ', value: t.artist }, { label: 'Album', value: t.album }], ok: 'Lưu' });
  if (!r) return;
  t.title = r[0] || t.title; t.artist = r[1]; t.album = r[2];
  await idb.put('tracks', t); render();
  if (id === PL.currentId) { updateNowPlaying(); updateMediaSession(t); }
  toast('Đã lưu');
}
async function deleteTracks(ids) {
  for (const id of ids) {
    await idb.del('files', id); await idb.del('tracks', id); S.tracks.delete(id);
  }
  const keep = id => !ids.includes(id);
  for (const p of S.playlists) { const before = p.trackIds.length; p.trackIds = p.trackIds.filter(keep); if (p.trackIds.length !== before) await idb.put('playlists', p); }
  PL.upNext = PL.upNext.filter(keep); PL.ctxOrig = PL.ctxOrig.filter(keep);
  const curCtx = PL.ctx[PL.ctxIndex];
  PL.ctx = PL.ctx.filter(keep); PL.ctxIndex = Math.max(0, Math.min(PL.ctx.indexOf(curCtx) >= 0 ? PL.ctx.indexOf(curCtx) : PL.ctxIndex, PL.ctx.length - 1));
  if (ids.includes(PL.currentId)) {
    audio.pause(); loaded = false; audio.removeAttribute('src'); audio.load();
    PL.currentId = PL.ctx[PL.ctxIndex] || null; PL.restorePos = 0;
    updateNowPlaying(); updatePlayIcons();
  }
  saveState(); render();
}
function trackMenu(id, extra = []) {
  const t = S.tracks.get(id); if (!t) return;
  const ak = albumKey(t), arts = splitArtists(t.artist);
  actionSheet({ track: t }, [
    ...extra,
    { label: 'Phát tiếp theo', icon: 'next1', fn: () => playNext(id) },
    { label: 'Thêm vào hàng chờ', icon: 'addq', fn: () => addToQueue(id) },
    { label: 'Thêm vào playlist', icon: 'playlist', fn: () => addToPlaylistMenu([id]) },
    { label: t.liked ? 'Bỏ thích' : 'Thích', icon: 'heart', fn: () => toggleLike(id) },
    ...(ak ? [{ label: 'Đi tới album', icon: 'album', fn: () => { closePlayer(); go({ v: 'album', k: ak }); } }] : []),
    ...(arts.length ? [{ label: 'Đi tới nghệ sĩ', icon: 'user', fn: () => { closePlayer(); go({ v: 'artist', k: norm(arts[0]) }); } }] : []),
    { label: 'Sửa thông tin', icon: 'edit', fn: () => editTrack(id) },
    { label: 'Xóa khỏi thư viện', icon: 'trash', danger: true, fn: async () => { if (await dialog({ title: 'Xóa bài này?', text: `"${t.title}" sẽ bị xóa khỏi app. File gốc trong Tệp không bị ảnh hưởng.`, ok: 'Xóa', danger: true })) deleteTracks([id]); } },
  ]);
}

/* ---- chọn bài để thêm vào playlist ---- */
function openPicker(p) {
  const sel = new Set();
  let q = '';
  const draw = () => {
    const list = sortedSongs().filter(t => !q || norm(`${t.title} ${t.artist} ${t.album}`).includes(norm(q)));
    $('#pkList').innerHTML = list.map(t => `<div class="row ${sel.has(t.id) ? 'sel' : ''}" data-act="pkToggle" data-id="${t.id}">${coverHTML(t)}<div class="meta"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.artist || '')}${p.trackIds.includes(t.id) ? ' • đã có' : ''}</div></div><span class="check">${I.check}</span></div>`).join('');
    hydrateCovers($('#pkList'));
    $('#sheetTitle').textContent = sel.size ? `Đã chọn ${sel.size} bài` : 'Chọn bài hát';
  };
  openSheet('Chọn bài hát', {
    type: 'picker', sel, draw,
    onClose: () => { if (sel.size) addIdsToPl(p, Array.from(sel)); },
  });
  $('#sheetBody').innerHTML = `<label class="search" style="margin:10px 0">${I.search}<input id="pkQ" type="search" placeholder="Tìm bài" autocomplete="off"></label><div id="pkList"></div>`;
  $('#pkQ').addEventListener('input', e => { q = e.target.value; draw(); });
  draw();
}

/* ================= EVENTS ================= */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el || !el.dataset.act) return;
  const act = el.dataset.act, id = el.dataset.id, k = el.dataset.k, i = +el.dataset.i;
  const v = S.stack[S.stack.length - 1];
  switch (act) {
    case 'import': pickFiles('copy'); break;
    case 'relink': closeModal(); pickFiles('link'); break;
    case 'closeModal': closeModal(); break;
    case 'toggleKA': keepAlive = !keepAlive; localStorage.setItem('tn-keepalive', keepAlive ? 'on' : 'off'); if (keepAlive) { if (!audio.paused) kaStart(); } else kaStop(); render(); break;
    case 'clearLog': logBuf = []; localStorage.removeItem(LOG_KEY); render(); break;
    case 'back': back(); break;
    case 'libTab': S.libTab = k; render(); break;
    case 'playRow': playList(currentList, i, currentLabel); break;
    case 'playAll': if (PL.shuffle) { PL.shuffle = false; updateModes(); } playList(currentList, 0, currentLabel); break;
    case 'shuffleAll': shufflePlay(currentList, currentLabel); break;
    case 'more': e.stopPropagation(); {
      const extra = v.v === 'playlist' ? [{ label: 'Xóa khỏi playlist này', icon: 'x', fn: () => plRemoveAt(v.k, i) }] : [];
      trackMenu(id, extra);
    } break;
    case 'openAlbum': go({ v: 'album', k }); break;
    case 'openArtist': go({ v: 'artist', k }); break;
    case 'openLiked': S.tab = 'library'; S.libTab = 'liked'; S.stack = [{ v: 'library' }]; render(); window.scrollTo(0, 0); break;
    case 'openPl': go({ v: 'playlist', k }); break;
    case 'newPl': newPlaylist(); break;
    case 'plAdd': openPicker(S.playlists.find(x => x.id === v.k)); break;
    case 'plMenu': plMenu(v.k); break;
    case 'plEditDone': S.editPl = false; render(); break;
    case 'plUp': case 'plDown': {
      const p = S.playlists.find(x => x.id === v.k); const j = act === 'plUp' ? i - 1 : i + 1;
      const real = plTracks(p).map(t => t.id); if (j < 0 || j >= real.length) break;
      [real[i], real[j]] = [real[j], real[i]]; p.trackIds = real; await idb.put('playlists', p); render();
    } break;
    case 'plRemove': plRemoveAt(v.k, i); break;
    case 'pkToggle': { const s = sheetMode.sel; s.has(id) ? s.delete(id) : s.add(id); el.classList.toggle('sel'); $('#sheetTitle').textContent = s.size ? `Đã chọn ${s.size} bài` : 'Chọn bài hát'; } break;
    case 'persist': try { const ok = await navigator.storage.persist(); toast(ok ? 'Đã bật lưu lâu dài' : 'Trình duyệt chưa cho phép. Hãy cài app lên màn hình chính.'); } catch { } render(); break;
    case 'wipe':
      if (await dialog({ title: 'Xóa toàn bộ thư viện?', text: 'Tất cả bài hát và playlist trong app sẽ bị xóa. File gốc trong Tệp không bị ảnh hưởng.', ok: 'Xóa hết', danger: true })) {
        audio.pause(); loaded = false; audio.removeAttribute('src'); dropPrep();
        for (const s of ['files', 'tracks', 'covers', 'playlists']) await idb.clear(s);
        S.tracks.clear(); S.playlists = []; S.coverKeys.clear(); coverURL.clear();
        Object.assign(PL, { ctx: [], ctxOrig: [], ctxIndex: -1, upNext: [], currentId: null, fromUpNext: false, label: '' });
        saveState(); updateNowPlaying(); render(); toast('Đã xóa thư viện');
      } break;
    // player
    case 'openPlayer': if (!e.target.closest('button')) openPlayer(); break;
    case 'closePlayer': closePlayer(); break;
    case 'toggle': e.stopPropagation(); togglePlay(); break;
    case 'next': next(); break;
    case 'prev': prev(); break;
    case 'shuffle': toggleShuffle(); break;
    case 'repeat': cycleRepeat(); break;
    case 'likeCurrent': e.stopPropagation(); if (PL.currentId) toggleLike(PL.currentId); break;
    case 'moreCurrent': if (PL.currentId) trackMenu(PL.currentId); break;
    case 'sleep': sleepMenu(); break;
    case 'queue': openQueue(); break;
    case 'closeSheet': closeSheet(); break;
    case 'qRemove': e.stopPropagation(); {
      const row = el.closest('.row');
      if (row.dataset.act === 'qJumpUp') PL.upNext.splice(i, 1);
      else { const rm = PL.ctx.splice(i, 1)[0]; const oi = PL.ctxOrig.indexOf(rm); if (oi >= 0) PL.ctxOrig.splice(oi, 1); }
      saveState(); renderQueue();
    } break;
    case 'qClear': PL.upNext = []; saveState(); renderQueue(); break;
    case 'qJumpUp': { const idd = PL.upNext[i]; PL.upNext.splice(0, i + 1); PL.fromUpNext = true; loadTrack(idd); } break;
    case 'qJumpCtx': PL.ctxIndex = i; PL.fromUpNext = false; loadTrack(PL.ctx[i]); break;
  }
});
$$('#tabbar button').forEach(b => b.addEventListener('click', () => {
  const tab = b.dataset.tab;
  if (S.tab === tab && S.stack.length > 1) { S.stack = [{ v: tab }]; }
  else if (S.tab !== tab) { S.tab = tab; S.stack = [{ v: tab }]; }
  S.editPl = false; closePlayer(); render(); window.scrollTo(0, 0);
}));

async function plRemoveAt(plId, i) {
  const p = S.playlists.find(x => x.id === plId); if (!p) return;
  const real = plTracks(p).map(t => t.id); real.splice(i, 1); p.trackIds = real;
  await idb.put('playlists', p); render(); toast('Đã xóa khỏi playlist');
}
function plMenu(plId) {
  const p = S.playlists.find(x => x.id === plId); if (!p) return;
  actionSheet({ title: p.name }, [
    { label: 'Thêm bài', icon: 'plus', fn: () => openPicker(p) },
    { label: 'Sắp xếp / bỏ bài', icon: 'sort', fn: () => { S.editPl = true; render(); } },
    { label: 'Thêm cả playlist vào hàng chờ', icon: 'addq', fn: () => { PL.upNext.push(...plTracks(p).map(t => t.id)); toast('Đã thêm vào hàng chờ'); afterQueueChange(); } },
    { label: 'Đổi tên', icon: 'edit', fn: async () => { const r = await dialog({ title: 'Đổi tên playlist', fields: [{ value: p.name }], ok: 'Lưu' }); if (r && r[0]) { p.name = r[0]; await idb.put('playlists', p); render(); } } },
    { label: 'Xóa playlist', icon: 'trash', danger: true, fn: async () => { if (await dialog({ title: 'Xóa playlist?', text: `Playlist "${p.name}" sẽ bị xóa. Bài hát vẫn còn trong thư viện.`, ok: 'Xóa', danger: true })) { await idb.del('playlists', p.id); S.playlists = S.playlists.filter(x => x !== p); back(); } } },
  ]);
}

/* ================= START ================= */
(async function start() {
  paintIcons();
  updateModes(); updateSleepLabel(); updatePlayIcons();
  try { db = await openDB(); }
  catch (e) { main.innerHTML = `<div class="empty"><b>Không mở được bộ nhớ</b>Trình duyệt đang chặn lưu dữ liệu (có thể do chế độ Duyệt web riêng tư).</div>`; return; }
  const [tracks, pls, keys] = await Promise.all([idb.getAll('tracks'), idb.getAll('playlists'), idb.keys('covers')]);
  tracks.forEach(t => S.tracks.set(t.id, t));
  S.playlists = pls.sort((a, b) => a.created - b.created);
  keys.forEach(k => S.coverKeys.add(k));
  loadState(); updateModes();
  render();
  if (PL.currentId) {
    updateNowPlaying();
    const t = S.tracks.get(PL.currentId);
    if (t && t.duration && PL.restorePos) { seek.value = Math.round(PL.restorePos / t.duration * 1000); seek.style.setProperty('--p', seek.value / 10 + '%'); $('#tCur').textContent = fmt(PL.restorePos); }
    updateMediaSession(t);
  }
  window.addEventListener('pagehide', saveState);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveState(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();

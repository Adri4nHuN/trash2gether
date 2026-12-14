// ==UserScript==
// @name         Trash2Gether
// @namespace    t2g
// @version      1.72
// @description  Üdvözlendő hír hete
// @match        https://trashcity.net/*
// @match        https://www.trashcity.net/*
// @exclude      https://trashcity.net/embed/*
// @exclude      https://www.trashcity.net/embed/*
// @require      https://cdn.jsdelivr.net/npm/mqtt@5.16.1/dist/mqtt.min.js#sha256=75873d04a6400bbbac093b3602caf06f44ed92ee032925e1f4f21c03eba05a4e
// @noframes
// @grant        none
// @run-at       document-start
// @homepageURL  https://github.com/Adri4nHuN/trash2gether
// @updateURL    https://raw.githubusercontent.com/Adri4nHuN/trash2gether/main/trash2gether.meta.js
// @downloadURL  https://raw.githubusercontent.com/Adri4nHuN/trash2gether/main/trash2gether.user.js
// ==/UserScript==

(function () {
  try {
    const u = new URL(location.href), t = u.searchParams.get('t') || '';
    if (window.self !== window.top || !/^[twm]$/.test(t) || !/^\/(videos(\/[^/]+)?|search\/videos\/[^/]+)\/?$/.test(u.pathname)) return;
    const go = () => {
      const de = document.documentElement;
      if (de.classList.contains('vx-tfhide')) return;
      de.classList.add('vx-tfhide');
      const st = document.createElement('style');
      st.textContent = 'html.vx-tfhide .content-left .row.content-row:not(.vx-own),html.vx-tfhide .content-left .video-row:not(.vx-own),html.vx-tfhide .well-info,html.vx-tfhide .content-left ul.pagination,html.vx-tfhide .content-left .well{display:none!important}';
      (document.head || de).appendChild(st);
      setTimeout(() => de.classList.remove('vx-tfhide'), 25000);
    };
    if (document.documentElement) go();
    else { const mo = new MutationObserver(() => { if (document.documentElement) { mo.disconnect(); go(); } }); mo.observe(document, { childList: true }); }
  } catch (e) {}
})();

(function main() {
  'use strict';
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', () => setTimeout(main, 0), { once: true }); return; }
  const de = document.documentElement;
  if (window.self !== window.top || /^\/embed\//.test(location.pathname)) return;
  if (de.hasAttribute('data-trash2gether')) return;
  {
    const probe = new Event('ui-probe-7f3', { cancelable: true });
    document.dispatchEvent(probe);
    if (probe.defaultPrevented) return;
    document.addEventListener('ui-probe-7f3', e => e.preventDefault(), true);
  }

  const SCRIPT_VERSION = '1.72';
  const UPDATE_URL = 'https://raw.githubusercontent.com/Adri4nHuN/trash2gether/main/trash2gether.user.js';
  const RAW_BASE = 'https://raw.githubusercontent.com/Adri4nHuN/trash2gether/';
  const HEAD_API = 'https://api.github.com/repos/Adri4nHuN/trash2gether/commits/main';
  const META_URL = RAW_BASE + 'main/trash2gether.meta.js';
  const updLink = v => {
    let p = null;
    try { p = JSON.parse(store.get('tcwt_updpin') || 'null'); } catch (e) {}
    return p && p.v === v && /^[0-9a-f]{40}$/.test(p.sha) ? RAW_BASE + p.sha + '/trash2gether.user.js' : UPDATE_URL;
  };
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const PREFIX = 'tcwt10/', OLD_PREFIX = 'tcwt9/';
  const KDF_SALT = 'trash2gether-room-v9';
  const KDF_ITER = 200000;
  const BEAT_MS = 4000;
  const HARD_DRIFT = 1.0;
  const SOFT_DRIFT = 0.15;
  const PRECISE_DRIFT = 0.35;
  const NAME_SAFETY = 100;
  const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&display=swap';

  const SMILEY_BASE = 'https://trashcity.net/smiley/';
  const SMILEYS = [
    'kacsacs%C5%91r-balra-z%C3%A1r%203.png', '(y).png', 'kacsacs%C5%91r-balra-nyit%20kettospont%20(.png',
    'kettospont%20@.png', 'kettospont%20).png', 'kettospont%20D.png', 'XD.png', "kettospont%20'D.png", ';).png',
    '%5E.png', 'kettospont%20csillag.png', 'B).png', 'kettospont%20I.png', 'kettospont%20perjel.png',
    'kettospont%20(.png', "kettospont%20'(.png", 'kettospont%20P.png', 'kettospont%20O.png', 'Oo.png',
    'kett%C5%91s%20boh%C3%B3c.png', 'mutogass.png', 'izomlaca.png', 'filmkill.png', 'hete.png', 'tiborsz3.png',
    'tibik%C3%A9s.png', 'jutka.png', 'b%C3%A9ka.png', 'sodr%C3%A1k2.png', 'sodi.png', 'pedo.png', 'meleg.png',
    'v%C3%ADv%C3%ADv%C3%AD.png', 'izom.png', 'polos.png', 'ananasz.png', 'gyulus2.png', 'toj%C3%A1s.png',
    'vk%C3%A1.png', 't%C3%B6kf%C5%91zi2.png', 'trutyi2.png', 'cica.png', 'martin.png', 'gun.png', 'p%C3%A9nz.png',
    'rend%C5%91r.png', 'ufo.png', 'illumi.png', 'hsp.png', 'hiba.png', 'skizo.png', 'f%C3%BCl%C5%B1.png', 'ali.png',
    'kamera.png', 'kett%C5%91spont%20x.png', 'bleh.png', 'erno.png', 'kifli.png', 'kiki.png', 'depi.png',
    'bariadd.png', 'diki.png', 'xpontx.png', 'kaki.png'
  ];
  const SMILEY_SET = new Set(SMILEYS);
  const TOKEN = /\[s:([^\]\s]{1,80})\]/g;

  const SMILEY_SYMBOLS = {
    '<3': 'kacsacs%C5%91r-balra-z%C3%A1r%203.png', '(y)': '(y).png', '>:(': 'kacsacs%C5%91r-balra-nyit%20kettospont%20(.png',
    ':@': 'kettospont%20@.png', ':)': 'kettospont%20).png', ':D': 'kettospont%20D.png', 'XD': 'XD.png',
    ":'D": "kettospont%20'D.png", ';)': ';).png', '^^': '%5E.png', ':*': 'kettospont%20csillag.png', 'B)': 'B).png',
    ':I': 'kettospont%20I.png', ':(': 'kettospont%20(.png', ":'(": "kettospont%20'(.png", ':P': 'kettospont%20P.png',
    ':O': 'kettospont%20O.png', ':x': 'kett%C5%91spont%20x.png', 'x.x': 'xpontx.png'
  };
  const smileyName = f => { try { return decodeURIComponent(f).replace(/\.png$/i, ''); } catch (e) { return f; } };
  const fold = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const SMILEY_WORDS = new Map();
  SMILEYS.forEach(f => {
    const n = smileyName(f);
    if (/kettospont|kettőspont|kacsacs|^[^a-zá-ű]|^(XD|Oo|B\)|\(y\))$/i.test(n)) return;
    const base = n.toLowerCase().replace(/\s+/g, '');
    [base, base.replace(/\d+$/, ''), fold(base), fold(base).replace(/\d+$/, '')].forEach(a => { if (a && !SMILEY_WORDS.has(':' + a)) SMILEY_WORDS.set(':' + a, f); });
  });
  SMILEY_WORDS.set(':bohóc', 'kett%C5%91s%20boh%C3%B3c.png');
  SMILEY_WORDS.set(':bohoc', 'kett%C5%91s%20boh%C3%B3c.png');
  const SYMBOL_MAP = new Map(Object.entries(SMILEY_SYMBOLS));
  function codesToSmileys(text) {
    let count = (text.match(TOKEN) || []).length;
    return text.split(/(\s+)/).map(tok => {
      if (!tok || /^\s+$/.test(tok) || count >= 30) return tok;
      const fm = /^((?:\[f:(?:[0-9]|1[0-5])\])*)([\s\S]*?)((?:\[f:(?:[0-9]|1[0-5])\])*)$/.exec(tok);
      const sym = SYMBOL_MAP.get(fm[2]);
      if (sym) { count++; return fm[1] + '[s:' + sym + ']' + fm[3]; }
      const mm = /^(:[^\s.,!?[\]]+)([.,!?]*)$/.exec(fm[2]);
      const f = mm && SMILEY_WORDS.get(mm[1].toLowerCase());
      if (f) { count++; return fm[1] + '[s:' + f + ']' + mm[2] + fm[3]; }
      return tok;
    }).join('');
  }
  const smileyUrl = f => SMILEY_BASE + f;
  const NOTE_TEXT_MAX = 80, NOTE_SMILEY_MAX = 6;
  const NOTE_CHAR = /[A-Za-z0-9\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F .,!?:;()'"%+/&#=_~@-]/;
  const NOTE_PART = /(\[(?:s|f):[^\]\s]{1,80}\])/;
  const TEXT_MAX = 300, SMILEY_MAX = 30, MSG_MAX = 1500;
  const CHAT_CTRL = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b\u200c\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/;
  const chatClean = (s, n) => Array.from(String(s ?? '').slice(0, n * 2)).filter(ch => !CHAT_CTRL.test(ch)).slice(0, n).join('');
  const CHAT_OPT = { allow: ch => !CHAT_CTRL.test(ch), textMax: TEXT_MAX, smMax: SMILEY_MAX, keepBad: true };
  const SHOW_OPT = { ...CHAT_OPT, textMax: MSG_MAX, smMax: 60 }, SHOW_PLAIN = { ...SHOW_OPT, noFmt: true };
  const NOTE_OPT = { allow: ch => NOTE_CHAR.test(ch), textMax: NOTE_TEXT_MAX, smMax: NOTE_SMILEY_MAX, collapse: true };
  function richUnits(raw, o) {
    const out = [];
    if (typeof raw !== 'string') return out;
    let f = 0, txt = 0, sm = 0;
    const push = (ch, ff) => {
      if (!o.allow(ch) || txt >= o.textMax) return;
      if (ch === ' ' && (!out.length || (o.collapse && out[out.length - 1].c === ' '))) return;
      out.push({ c: ch, f: ff }); txt++;
    };
    raw.slice(0, o.textMax * 8 + 400).split(NOTE_PART).forEach((p, i) => {
      if (i % 2) {
        const m = /^\[(s|f):(.+)\]$/.exec(p);
        if (m[1] === 's' && SMILEY_SET.has(m[2])) { if (sm < o.smMax) { sm++; out.push({ s: m[2] }); } return; }
        if (m[1] === 'f' && /^(?:[0-9]|1[0-5])$/.test(m[2]) && !o.noFmt) { f = +m[2]; return; }
        if (!o.keepBad) return;
      }
      for (const ch of p.replace(/ /g, ' ')) push(ch, f);
    });
    while (out.length && out[out.length - 1].c === ' ') out.pop();
    return out;
  }
  const noteUnits = raw => richUnits(raw, NOTE_OPT);
  function noteString(units, plain) {
    let out = '', f = 0;
    units.forEach((u, i) => {
      if (u.s) { out += '[s:' + u.s + ']'; return; }
      if (!plain && u.f !== f) { out += '[f:' + u.f + ']'; f = u.f; }
      out += u.c;
      const n1 = units[i + 1], n2 = units[i + 2];
      if (!plain && u.c === '[' && n1 && n2 && /^[sf]$/.test(n1.c || '') && n2.c === ':') out += '[f:' + f + ']';
    });
    return out;
  }
  const cleanNote = raw => noteString(noteUnits(raw));
  const fmtUpTo = (units, mask) => noteString(units.map(u => (u.s ? u : { c: u.c, f: u.f & mask })));

  const mk = get => ({
    get: k => { try { return get().getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { get().setItem(k, v); } catch (e) {} },
    del: k => { try { get().removeItem(k); } catch (e) {} }
  });
  const store = mk(() => localStorage);
  const sess = mk(() => sessionStorage);
  const VI_KEY = 'tcwt_vi4', VI_MAX = 120, VI_TTL = 12 * 3600000;
  let vinfo = null;
  try { vinfo = JSON.parse(store.get(VI_KEY) || 'null'); } catch (e) {}
  if (!vinfo || typeof vinfo !== 'object' || Array.isArray(vinfo)) vinfo = {};
  for (const k of Object.keys(vinfo)) if (!/^\d{1,10}$/.test(k) || !vinfo[k] || typeof vinfo[k] !== 'object' || !(Date.now() - (vinfo[k].at || 0) < VI_TTL)) delete vinfo[k];
  const viPending = new Set(), viWait = [], cardRec = new WeakMap();
  let thumbPick = {};
  try { thumbPick = JSON.parse(store.get('tcwt_th') || '{}') || {}; } catch (e) {}
  if (typeof thumbPick !== 'object' || Array.isArray(thumbPick)) thumbPick = {};
  let thumbSaveT = null;
  function noteThumb(id, f) {
    if (!/^\d{1,10}$/.test(id) || !/^\d{1,3}\.jpg$/.test(f) || thumbPick[id] === f) return;
    delete thumbPick[id]; thumbPick[id] = f;
    const ks = Object.keys(thumbPick);
    if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(k => delete thumbPick[k]);
    clearTimeout(thumbSaveT);
    thumbSaveT = setTimeout(() => store.set('tcwt_th', JSON.stringify(thumbPick)), 800);
  }
  function scanThumbs(root) {
    try {
      root.querySelectorAll('a[href*="/video/"] img[src*="/media/videos/tmb"]').forEach(im => {
        const m = /\/media\/videos\/tmb\d{0,3}\/(\d{1,10})\/(\d{1,3}\.jpg)/.exec(im.getAttribute('src') || '');
        const a = im.closest('a');
        if (m && a && vidId(new URL(a.getAttribute('href'), location.origin).pathname) === m[1]) noteThumb(m[1], m[2]);
      });
    } catch (e) {}
  }
  setTimeout(() => scanThumbs(document), 1200);
  const AUTO_KEY = 'tcwt_autonext', APC_KEY = 'tcwt_apcat';
  const APC_ORDERS = { rnd: 'Véletlenszerű', bw: 'Éppen nézett', mr: 'Legújabb', mv: 'Legnézettebb', tr: 'Legkedveltebb', tf: 'Legtöbb kedvencnek jelölés', lg: 'Leghosszabb', oldest: 'Legrégebbi' };
  const APC_TIMES = { a: 'Összes', t: 'Hozzáadva ma', w: 'Hozzáadva ezen a héten', m: 'Hozzáadva ebben a hónapban' };
  const APC_OLD = { old: 'oldest', new: 'mr' };
  const slugOk = x => typeof x === 'string' && /^[a-z0-9-]{1,80}$/.test(x) && /[a-z0-9]/.test(x);
  function apCats() {
    let c = null;
    try { c = JSON.parse(store.get(APC_KEY) || 'null'); } catch (e) {}
    const list = c && Array.isArray(c.c) ? c.c.filter(x => x && slugOk(x.s) && typeof x.n === 'string' && x.n.trim()).slice(0, 12).map(x => ({ s: x.s, n: x.n.trim().slice(0, 40) })) : [];
    const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
    const o = c ? (has(APC_OLD, c.o) ? APC_OLD[c.o] : c.o) : 'rnd';
    return { c: list, o: has(APC_ORDERS, o) ? o : 'rnd', t: c && has(APC_TIMES, c.t) ? c.t : 'a' };
  }
  const apCatLabel = () => { const c = apCats(); return c.c.length ? c.c.map(x => x.n).join(', ') + (c.t === 't' ? ' (mai)' : c.t === 'w' ? ' (heti)' : c.t === 'm' ? ' (havi)' : '') : ''; };
  const tmbDir = id => { const i = Math.floor((+id - 1) / 32000); return location.origin + '/media/videos/tmb' + (i > 0 ? i : '') + '/' + id + '/'; };
  const tmbUrl = id => tmbDir(id) + (thumbPick[id] || 'default.jpg');
  function hoverClip(wrap, id, isA18) {
    let t = null, v = null;
    const off = () => { clearTimeout(t); t = null; if (v) { v.pause(); v.remove(); v = null; } };
    wrap.addEventListener('mouseenter', () => {
      if (v || t || !/^\d{1,10}$/.test(id) || (isA18 && isA18()) || matchMedia('(hover: none)').matches) return;
      t = setTimeout(() => {
        t = null;
        if (!wrap.isConnected) return;
        v = document.createElement('video');
        v.className = 'hclip';
        v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
        v.setAttribute('aria-hidden', 'true');
        ['webm', 'mp4'].forEach(x => { const so = document.createElement('source'); so.type = 'video/' + x; so.src = tmbDir(id) + 'video.' + x; v.appendChild(so); });
        const last = v.lastChild;
        last.addEventListener('error', off);
        wrap.appendChild(v);
        const pr = v.play();
        if (pr && pr.catch) pr.catch(() => {});
      }, 350);
    });
    wrap.addEventListener('mouseleave', off);
  }
  function isFlat(im) {
    try {
      const c = document.createElement('canvas'); c.width = 16; c.height = 9;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, 16, 9);
      const d = g.getImageData(0, 0, 16, 9).data, lo = [255, 255, 255], hi = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], d[i + k]); hi[k] = Math.max(hi[k], d[i + k]); }
      return hi[0] - lo[0] < 14 && hi[1] - lo[1] < 14 && hi[2] - lo[2] < 14;
    } catch (e) { return false; }
  }
  const thumbTry = new Map();
  function fixThumb(img) {
    const check = () => {
      const id = img.dataset.vid;
      if (!id || !/\/default\.jpg$/.test(img.src) || !isFlat(img)) return;
      const cand = ['1.jpg', '5.jpg', '10.jpg'];
      let job = thumbTry.get(id);
      if (!job) {
        job = new Promise(res => {
          let k = 0;
          const next = () => {
            if (k >= cand.length) { res(''); return; }
            const f = cand[k++], t = new Image();
            t.onload = () => { if (isFlat(t)) next(); else res(f); };
            t.onerror = next;
            t.src = tmbDir(id) + f;
          };
          next();
        });
        thumbTry.set(id, job);
      }
      job.then(f => { if (f && img.dataset.vid === id) { noteThumb(id, f); img.src = tmbUrl(id); } });
    };
    img.addEventListener('load', check);
    if (img.complete && img.naturalWidth) check();
    return img;
  }
  let viLeft = 12, viActive = 0;
  const siteCred = () => (/(?:^|;\s*)p18=/.test(document.cookie) ? 'omit' : 'same-origin');
  let siteLast = 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const MB_KEY = 'tcwt_apmb', CSEEN_KEY = 'tcwt_apseen';
  const monthStart = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); };
  const ymNow = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };
  const mbState = () => { let m = {}; try { m = JSON.parse(store.get(MB_KEY) || '{}') || {}; } catch (e) {} if (typeof m !== 'object') m = {}; return m.ym === ymNow() ? m : { ym: ymNow(), lo: 0, hi: 0 }; };
  let headLast = 0, headChain = Promise.resolve();
  const UPT_KEY = 'tcwt_upt';
  let uptMem = null;
  const uptGet = id => { if (!uptMem) { try { uptMem = JSON.parse(store.get(UPT_KEY) || '{}') || {}; } catch (e) { uptMem = {}; } if (typeof uptMem !== 'object' || Array.isArray(uptMem)) uptMem = {}; } return uptMem[id]; };
  let uptSaveT = null;
  const uptSet = (id, t) => {
    uptGet(id);
    uptMem[id] = t;
    clearTimeout(uptSaveT);
    uptSaveT = setTimeout(() => {
      const ks = Object.keys(uptMem);
      if (ks.length > 600) ks.sort((a, b) => +a - +b).slice(0, ks.length - 600).forEach(k => delete uptMem[k]);
      store.set(UPT_KEY, JSON.stringify(uptMem));
    }, 800);
  };
  async function whenVisible() {
    while (document.hidden) await new Promise(r => document.addEventListener('visibilitychange', r, { once: true }));
  }
  function upTime(id) {
    const known = uptGet(id);
    if (typeof known === 'number' && isFinite(known)) return Promise.resolve(known);
    const run = async () => {
      await whenVisible();
      const wait = headLast + 120 + Math.random() * 180 - Date.now();
      if (wait > 0) await sleep(wait);
      headLast = Date.now();
      try {
        const r = await fetch(tmbDir(id) + '1.jpg', { method: 'HEAD', credentials: 'same-origin' });
        if (!r.ok) return null;
        const t = Date.parse(r.headers.get('last-modified') || '');
        if (!isFinite(t)) return null;
        uptSet(id, t);
        return t;
      } catch (e) { return null; }
    };
    const p = headChain.then(run, run);
    headChain = p.catch(() => {});
    return p;
  }
  async function inMonth(id) {
    const n = +id, st = mbState();
    if (st.hi && n >= st.hi) return true;
    if (n <= st.lo) return false;
    const t = await upTime(id);
    if (t == null) return null;
    const in1 = t >= monthStart(), s2 = mbState();
    if (in1) { if (!s2.hi || n < s2.hi) s2.hi = n; } else if (n > s2.lo) s2.lo = n;
    store.set(MB_KEY, JSON.stringify(s2));
    return in1;
  }
  async function monthPrefix(items, test) {
    let bad = 0;
    const inW = async id => { if (bad >= 3) return false; const r = await (test || inMonth)(id); if (r == null) bad++; return r; };
    if (!items.length) return 0;
    if ((await inW(items[0].id)) === false) return 0;
    if (await inW(items[items.length - 1].id)) return items.length;
    let a = 0, b = items.length;
    while (a < b) {
      const mid = (a + b) >> 1;
      let r = null;
      for (let k = mid; k < b && r == null; k++) r = await inW(items[k].id);
      if (r) a = mid + 1; else b = mid;
    }
    return a;
  }
  const siteQ = { fg: [], bg: [] };
  let sitePumping = false, fgLog = [], apFg = false;
  function siteFetch(url, cred, urgent) {
    const go = () => { siteLast = Date.now(); return fetch(url, { credentials: cred || siteCred() }); };
    if (urgent === true) return go();
    return new Promise((res, rej) => { siteQ[urgent === 'fg' ? 'fg' : 'bg'].push({ go, res, rej }); sitePump(); });
  }
  async function sitePump() {
    if (sitePumping) return;
    sitePumping = true;
    try {
      let fgGap = 350 + Math.random() * 400, bgGap = 1400 + Math.random() * 1800;
      while (siteQ.fg.length || siteQ.bg.length) {
        await whenVisible();
        const now = Date.now();
        fgLog = fgLog.filter(t => now - t < 20000);
        const quick = siteQ.fg.length > 0 && fgLog.length < 8;
        const wait = siteLast + (quick ? fgGap : bgGap) - now;
        if (wait > 0) { await sleep(Math.min(wait, 150)); continue; }
        const job = (siteQ.fg.length ? siteQ.fg : siteQ.bg).shift();
        if (quick) fgLog.push(now);
        fgGap = 350 + Math.random() * 400; bgGap = 1400 + Math.random() * 1800;
        try { job.res(await job.go()); } catch (e) { job.rej(e); }
      }
    } finally { sitePumping = false; }
  }

  const rand = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => (b % 36).toString(36)).join('');
  const vidId = p => String(p || '').match(/^\/video\/(\d+)/)?.[1] || null;
  const sameVideo = (a, b) => !!vidId(a) && vidId(a) === vidId(b);
  const noDots = p => !/\/\.|%2e/i.test(p);
  const videoPath = p => typeof p === 'string' && p.length < 400 && /^\/video\/\d+(?:\/[^\s?#\\/]*)?$/.test(p) && noDots(p) ? p : null;
  const VPATH = vidId(location.pathname) ? (videoPath(location.pathname) || '/video/' + vidId(location.pathname)) : null;
  const URL_T = /[?&]t=/.test(location.search);
  const RESUME_KEY = VPATH ? 'videoPlaybackPosition_' + vidId(VPATH) : '';
  const resumeAt = (() => { try { return RESUME_KEY ? parseFloat(localStorage.getItem(RESUME_KEY)) : NaN; } catch (e) { return NaN; } })();
  if (VPATH && sess.get('tcwt_tq') === vidId(VPATH) && /[?&]t=/.test(location.search)) {
    const q = new URLSearchParams(location.search);
    q.delete('t');
    const qs = q.toString();
    history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  }
  sess.del('tcwt_tq');
  const TITLE_MAX = 150;
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
  const pageTitle = () => cut(document.title.replace(/\s*-\s*Trash City\s*$/i, '').trim(), TITLE_MAX);
  const SITE_PAGES = [
    [/^\/upload\/photo$/, 'Kép feltöltés', 'pg-camera'], [/^\/upload\/video$/, 'Videó feltöltés', 'pg-upload'], [/^\/upload$/, 'Feltöltés', 'pg-upload'],
    [/^\/static\/terms$/, 'Felhasználási feltételek', 'pg-file'], [/^\/static\/support$/, 'Támogatás', 'pg-heart'], [/^\/static\/awards$/, 'Díjak', 'pg-trophy'],
    [/^\/feedback$/, 'Kapcsolat', 'pg-envelope'], [/^\/notices$/, 'Közlemény', 'pg-info'], [/^\/users$/, 'Közösség', 'pg-user'],
    [/^\/community$/, 'Közösség', 'pg-user'], [/^\/feeds$/, 'Feliratkozások videói', 'pg-film'], [/^\/notifications$/, 'Értesítések', 'pg-info'],
    [/^\/messages(\/|$)/, 'Üzenetek', 'pg-envelope'], [/^\/user\/edit$/, 'Beállítások', 'pg-user'], [/^\/user\/prefs$/, 'Értesítések', 'pg-info'], [/^\/user\/delete$/, 'Beállítások', 'pg-user'], [/^\/user\/avatar$/, 'Profilkép', 'pg-user'], [/^\/shorts$/, 'Shorts', 'pg-film'],
    [/^\/search\/videos(\/|$)/, 'Keresés - Videók', 'pg-film'], [/^\/search\/(albums|photos)(\/|$)/, 'Keresés - Képek', 'pg-picture'], [/^\/search\/users(\/|$)/, 'Keresés - Felhasználók', 'pg-user'],
    [/^\/forum\/20(\/|$)/, null, 'pg-forum20'], [/^\/forum\/19(\/|$)/, null, 'pg-forum19'], [/^\/forum\/6(\/|$)/, null, 'pg-forum6'],
    [/^\/forums?(\/|$)/, null, 'pg-forum'], [/^\/categories$/, 'Kategóriák', 'pg-list'], [/^\/albums(\/|$)/, null, 'pg-picture'], [/^\/videos(\/|$)/, null, 'pg-film'], [/^$/, null, 'pg-home']
  ];
  const PAGE_ICONS = new Set(SITE_PAGES.map(x => x[2]));
  const pageIcon = () => { const p = location.pathname.replace(/\/+$/, ''); const sp = SITE_PAGES.find(x => x[0].test(p)); return sp ? sp[2] : ''; };
  function pageLabel() {
    const p = location.pathname.replace(/\/+$/, '');
    if (!p) return 'Kezdőlap';
    const u = p.match(/^\/user(?:\/([^/]+))?(\/.*)?$/);
    if (u) {
      let n = '';
      try { n = u[1] ? decodeURIComponent(u[1]) : ''; } catch (e) {}
      if (!u[1]) n = (acct && acct.name) || ((/^(.+?) profilja\b/.exec(document.title) || [])[1] || '').trim();
      const sub = u[1] ? (u[2] || '') : '';
      const tab = !sub ? ' profilja' : /^\/videos(\/|$)/.test(sub) ? ' - Videók' : /^\/albums(\/|$)/.test(sub) ? ' - Képek'
        : /^\/favorite\/videos(\/|$)/.test(sub) ? ' - Kedvenc videók' : /^\/favorite\/photos(\/|$)/.test(sub) ? ' - Kedvenc képek'
        : /^\/wall(\/|$)/.test(sub) ? ' - Üzenőfal' : /^\/subscribers(\/|$)/.test(sub) ? ' - Feliratkozók' : /^\/subscriptions(\/|$)/.test(sub) ? ' - Feliratkozások'
        : /^\/friends(\/|$)/.test(sub) ? ' - Barátok' : '';
      if (n && tab && !RESERVED.test(n)) return cut(n.trim(), 60) + tab;
    }
    const c = p.match(/^\/(videos|albums)\/([^/]+)/);
    if (c) {
      const kind = c[1] === 'videos' ? 'videók' : 'albumok';
      if (/kategoria-nelkul/i.test(c[2])) return 'Kategória nélküli ' + kind;
      const cands = [];
      for (const a of document.querySelectorAll('a[href]')) {
        let ap = ''; try { ap = new URL(a.getAttribute('href'), location.origin).pathname.replace(/\/+$/, ''); } catch (e) { continue; }
        if (ap !== '/' + c[1] + '/' + c[2]) continue;
        const tx = a.textContent.replace(/\s+/g, ' ').trim().replace(/\s+\d+$/, '');
        if (tx && !cands.includes(tx)) cands.push(tx);
      }
      const named = cands.filter(x => !/^(\d+|Összes|Mindent mutat|Videók|Képek|Albumok|Kategóriák|Kiemelt|Véletlenszerű|Éppen nézett|Hozzáadva\b.*|Leg\S+(\s.*)?)$/i.test(x));
      let nm = named.find(x => document.title.includes(x)) || named[0] || '';
      if (!nm) nm = ((/^(?:Legújabb|Legnézettebb|Legjobb|Legnépszerűbb|Leghosszabb|Kiemelt|Véletlenszerű)?\s*(.+?)\s+(?:Videók|Albumok)\s+-\s+Trash City$/i.exec(document.title) || [])[1] || '');
      if (nm) return cut(nm.replace(/^[.…\s]+/, ''), 80) + ' ' + kind;
    }
    const sp = SITE_PAGES.find(x => x[0].test(p) && x[1]);
    if (sp) return sp[1];
    if (/^\/forum\/\d+/.test(p)) {
      const fh = document.querySelector('.well-filters h2, .well-filters h1');
      const ft = fh && fh.textContent.replace(/\s+/g, ' ').trim();
      if (ft) return cut(ft, TITLE_MAX);
    }
    const h1 = document.querySelector('.well-filters h1');
    const t = h1 && h1.textContent.replace(/\s+/g, ' ').trim();
    return cut(t || pageTitle(), TITLE_MAX);
  }
  const clean = (s, n) => String(s ?? '?').replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/g, '').slice(0, n || NAME_SAFETY);
  const nameChars = s => String(s || '').replace(/[^\p{L}\p{N} ._'!?()-]/gu, '').slice(0, 40);
  const cleanName = s => clean(s).replace(/\u{1F451}/gu, '').replace(/\(te\)\s*$/i, '').trim() || '?';
  const norm = s => String(s || '').trim().toLowerCase();
  const getVideo = () => VPATH ? (document.querySelector('video#video, .video-container video, .video-js video, video.vjs-tech') || document.querySelector('video')) : null;
  {
    const o = VPATH ? readSessJSON('tcwt_qs') : null;
    sess.del('tcwt_qs');
    const at = o && o.id === vidId(VPATH) && typeof o.s === 'number' && o.s >= 1 && o.s < 86400 ? o.s : 0;
    const fix = () => {
      const v = getVideo();
      if (!v) return false;
      const go = () => { if (v.duration > at + 1 && (v.currentTime < at - 1.5 || v.currentTime > at + 15)) v.currentTime = at; };
      if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
      return true;
    };
    if (at && !fix()) setTimeout(fix, 600);
  }

  let cid = '';
  const sid = rand(10);
  let tabId = sess.get('tcwt_tab');
  if (!tabId) { tabId = rand(10); sess.set('tcwt_tab', tabId); }
  const bc = (() => { try { return typeof BroadcastChannel === 'function' ? new BroadcastChannel('tcwt') : null; } catch (e) { return null; } })();
  const tabReady = new Promise(res => {
    if (!bc) { res(); return; }
    const nonce = rand(8);
    const onDup = e => { const d = e.data || {}; if (d.t === 'dup' && d.n === nonce) { tabId = rand(10); sess.set('tcwt_tab', tabId); } };
    bc.addEventListener('message', onDup);
    bc.postMessage({ t: 'who', tab: tabId, n: nonce });
    setTimeout(() => { bc.removeEventListener('message', onDup); res(); }, 250);
  });
  const ACTIVE_MS = 10 * 60 * 1000;

  let name = (store.get('tcwt_name') || '').trim();
  let acct = null, myUi = null;
  let client = null, room = '', isHost = false, connectedAt = 0;
  let locked = false, lockV = 0, lastState = null, fileMode = 0;
  let hostRec = null, hostGoneSince = 0, hostByeAt = 0, hostConfirmed = false, justMigrated = false;
  const HOST_GRACE = 20000;
  let roomV = videoPath(sess.get('tcwt_hv')), roomVT = roomV ? clean(sess.get('tcwt_hvt') || '', TITLE_MAX) : '', stateSeen = false;
  let sendTimer = null, hooked = null, pending = null, metaWait = false;
  let goneMsg = '', byeMsg = '', byeAt = 0, navIntent = 0;
  const expect = { play: 0, pause: 0, seek: 0 };
  let expectTimer = null;
  const nextFrame = f => {
    if (document.hidden) { setTimeout(f, 30); return; }
    let done = false;
    const run = () => { if (!done) { done = true; f(); } };
    requestAnimationFrame(run);
    setTimeout(run, 150);
  };
  function expectEv(k) {
    expect[k] = 1;
    clearTimeout(expectTimer);
    expectTimer = setTimeout(function clear() {
      if (document.hidden) { expectTimer = setTimeout(clear, 1000); return; }
      expect.play = expect.pause = expect.seek = 0;
    }, 3000);
  }
  function consume(k) { if (expect[k] > 0) { expect[k] = 0; return true; } return false; }
  let unread = 0, panelOpen = false, navigating = false;
  let editing = null, editDraft = '';
  const members = new Map();
  const ownTabs = new Set();

  let roomKey = null, roomTopic = '';
  const T = s => PREFIX + roomTopic + '/' + s;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const toB64 = typeof Uint8Array.prototype.toBase64 === 'function' ? u8 => u8.toBase64()
    : u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
  const fromB64 = typeof Uint8Array.fromBase64 === 'function' ? s => Uint8Array.fromBase64(s)
    : s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const keyJobs = new Map();
  function deriveRoom(code) {
    if (!keyJobs.has(code)) {
      const job = deriveRoomNow(code);
      keyJobs.set(code, job);
      job.catch(() => keyJobs.delete(code));
    }
    return keyJobs.get(code);
  }
  async function deriveRoomNow(code) {
    let bits = null;
    try { const c = store.get('tcwt_k_' + code) || sess.get('tcwt_k_' + code); if (c) bits = fromB64(c); } catch (e) {}
    if (!bits || bits.length !== 48) {
      const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
      bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(KDF_SALT), iterations: KDF_ITER }, base, 384));
    }
    store.set('tcwt_k_' + code, toB64(bits));
    const topic = Array.from(bits.subarray(0, 16), b => b.toString(16).padStart(2, '0')).join('');
    const key = await crypto.subtle.importKey('raw', bits.subarray(16), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return { topic, key };
  }
  async function seal(str, sub, key) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(sub) }, key, enc.encode(str)));
    return toB64(iv) + '.' + toB64(ct);
  }
  async function unseal(str, sub, key) {
    const i = str.indexOf('.');
    if (i < 1) return null;
    try {
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(str.slice(0, i)), additionalData: enc.encode(sub) }, key, fromB64(str.slice(i + 1)));
      return dec.decode(pt);
    } catch (e) { return null; }
  }

  const SIG_KEY = { name: 'ECDSA', namedCurve: 'P-256' }, SIG_ALG = { name: 'ECDSA', hash: 'SHA-256' };
  const fpOf = async pk => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', fromB64(pk))).subarray(0, 16), b => (b % 36).toString(36)).join('');
  let signKey = null, myPk = '';
  const idReady = (async () => {
    const load = async raw => {
      const o = JSON.parse(raw || 'null');
      if (!o || typeof o.p !== 'string' || !o.d) throw new Error('no id');
      return { k: await crypto.subtle.importKey('jwk', o.d, SIG_KEY, false, ['sign']), p: o.p, c: await fpOf(o.p) };
    };
    let id = null;
    try { id = await load(store.get('tcwt_id')); } catch (e) {}
    if (!id) {
      const kp = await crypto.subtle.generateKey(SIG_KEY, true, ['sign', 'verify']);
      const p = toB64(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)));
      const d = await crypto.subtle.exportKey('jwk', kp.privateKey);
      try { id = await load(store.get('tcwt_id')); } catch (e) {}
      if (!id) { store.set('tcwt_id', JSON.stringify({ p, d })); id = { k: kp.privateKey, p, c: await fpOf(p) }; }
    }
    signKey = id.k; myPk = id.p; cid = id.c;
    store.set('tcwt_cid', cid);
  })();
  const roomTag = topic => String(topic || roomTopic).slice(0, 8);
  function signedBody(sub, obj, topic) {
    return JSON.stringify(Object.assign({}, obj, { _t: sub, _r: roomTag(topic), pk: myPk }));
  }
  async function signText(body) {
    return body + '\n' + toB64(new Uint8Array(await crypto.subtle.sign(SIG_ALG, signKey, enc.encode(body))));
  }
  const verKeys = new Map();
  async function unwire(txt, sub, topic) {
    const i = typeof txt === 'string' ? txt.lastIndexOf('\n') : -1;
    if (i < 2) return null;
    const body = txt.slice(0, i);
    let m;
    try { m = JSON.parse(body); } catch (e) { return null; }
    if (!m || typeof m !== 'object' || Array.isArray(m) || m._t !== sub || m._r !== roomTag(topic) || typeof m.pk !== 'string' || m.pk.length > 120) return null;
    let k = verKeys.get(m.pk);
    if (!k) {
      try { k = { key: await crypto.subtle.importKey('raw', fromB64(m.pk), SIG_KEY, false, ['verify']), c: await fpOf(m.pk) }; } catch (e) { return null; }
      if (verKeys.size > 300) verKeys.clear();
      verKeys.set(m.pk, k);
    }
    let ok = false;
    try { ok = await crypto.subtle.verify(SIG_ALG, k.key, fromB64(txt.slice(i + 1)), enc.encode(body)); } catch (e) {}
    if (!ok) return null;
    m._s = k.c;
    return m;
  }

  const validUi = x => /^\d{1,10}$/.test(String(x ?? '')) ? String(x) : null;
  const avatarUrl = ui => location.origin + '/media/users/' + ui + '.jpg';
  const RESERVED = /^(avatar|edit|prefs|password|email|delete|settings|logout|login|signup|videos|photos|albums|favorites|friends|messages|subscriptions|subscribers|playlists|blocked|privacy|notifications|upload)$/i;

  function nameFromHref(href) {
    try {
      const u = new URL(href, location.origin);
      if (u.hostname.replace(/^www\./, '') !== location.hostname.replace(/^www\./, '')) return null;
      const m = u.pathname.match(/^\/user\/([^/]+)\/?$/);
      const n = m && decodeURIComponent(m[1]).trim();
      return n && !RESERVED.test(n) ? n : null;
    } catch (e) { return null; }
  }

  function findName(d, finalUrl) {
    const byUrl = nameFromHref(finalUrl || '');
    if (byUrl) return byUrl;
    const count = new Map();
    d.querySelectorAll('a[href]').forEach(a => {
      try {
        const m = new URL(a.getAttribute('href'), location.origin).pathname
          .match(/^\/user\/([^/]+)\/(videos|favorites|albums|photos|friends|subscribers|subscriptions|playlists|blog|wall)\b/i);
        if (m) { const n = decodeURIComponent(m[1]); if (!RESERVED.test(n)) count.set(n, (count.get(n) || 0) + 1); }
      } catch (e) {}
    });
    if (count.size) return [...count].sort((a, b) => b[1] - a[1])[0][0];
    const lo = d.querySelector('a[href*="logout" i]');
    for (let box = lo && lo.parentElement, i = 0; box && i < 4; box = box.parentElement, i++) {
      for (const a of box.querySelectorAll('a[href]')) { const n = nameFromHref(a.getAttribute('href')); if (n) return n; }
    }
    return null;
  }

  function findAvatar(d) {
    const scan = list => {
      for (const img of list) {
        const m = (img.getAttribute('src') || img.getAttribute('data-src') || '').match(/\/media\/users\/(\d+)\.jpe?g/i);
        if (m) return m[1];
      }
      return null;
    };
    return scan(d.querySelectorAll('form img, main img, .avatar img, img.avatar')) || scan(d.querySelectorAll('img'));
  }

  async function fetchDoc(path) {
    const r = await siteFetch(path, 'same-origin');
    return { url: r.url, doc: new DOMParser().parseFromString(await r.text(), 'text/html') };
  }
  function accountFromPage() {
    const lo = document.querySelector('a[href="/logout"], a[href$="trashcity.net/logout"]');
    if (!lo) return document.querySelector('form[action$="/login"] input[name="password"]') ? null : undefined;
    const menu = lo.closest('.dropdown-menu') || lo.parentElement;
    let n = null;
    for (const a of menu.querySelectorAll('a[href]')) {
      let p = '';
      try { p = new URL(a.getAttribute('href'), location.origin).pathname; } catch (e) { continue; }
      const m = p.match(/^\/user\/([^/]+)\/(?:videos|albums)\/?$/);
      if (m) { try { n = decodeURIComponent(m[1]).trim(); } catch (e) {} if (n && !RESERVED.test(n)) break; n = null; }
    }
    if (!n) return undefined;
    const grp = menu.closest('.btn-group') || menu.parentElement || menu;
    const img = grp.querySelector('img[src*="/media/users/"]');
    const um = img && /\/media\/users\/(\d+)\.jpe?g/i.exec(img.getAttribute('src') || '');
    return { name: n, ui: validUi(um ? um[1] : null) };
  }

  async function getAccount() {
    const fromPage = accountFromPage();
    if (fromPage !== undefined) { store.set('tcwt_acct', JSON.stringify({ a: fromPage, ts: Date.now() })); return fromPage; }
    try {
      const c = JSON.parse(store.get('tcwt_acct') || 'null');
      if (c && Date.now() - c.ts < 30 * 60 * 1000) return c.a;
    } catch (e) {}
    let a = null;
    try {
      const u = await fetchDoc('/user');
      if (!/^\s*bejelentkez/i.test(u.doc.title || '')) {
        const n = findName(u.doc, u.url);
        if (n) {
          let ui = null;
          try { ui = findAvatar((await fetchDoc('/user/avatar')).doc); } catch (e) {}
          a = { name: n, ui: validUi(ui || findAvatar(u.doc)) };
        }
      }
    } catch (e) { return null; }
    store.set('tcwt_acct', JSON.stringify({ a, ts: Date.now() }));
    return a;
  }

  const RECONNECT_MS = 3000;
  function brokerSet(optsOf, autoReconnect) {
    const on = {}, subs = [], seen = new Map(), queue = [];
    const emit = (ev, ...a) => (on[ev] || []).forEach(f => { try { f(...a); } catch (e) {} });
    let up = false, ended = false;
    const set = {
      cs: [],
      get connected() { return set.cs.some(c => c.connected); },
      get mask() { return set.cs.reduce((m, c) => m | (c.connected ? 1 << c._i : 0), 0); },
      get failed() { return set.cs.every(c => c._closed && !c.connected); },
      on(ev, f) { (on[ev] = on[ev] || []).push(f); return set; },
      subscribe(list, cb) {
        subs.push(...list);
        let done = false;
        const once = err => { if (!done) { done = true; if (cb) cb(err); } };
        set.cs.forEach(c => { if (c.connected) c.subscribe(list, once); });
      },
      unsubscribe(list) {
        list.forEach(t => { const k = subs.indexOf(t); if (k >= 0) subs.splice(k, 1); });
        set.cs.forEach(c => { if (c.connected) { try { c.unsubscribe(list); } catch (e) {} } });
      },
      publish(topic, payload, opts) {
        const live = set.cs.filter(c => c.connected);
        if (live.length) live.forEach(c => { try { c.publish(topic, payload, opts); } catch (e) {} });
        else { queue.push([topic, payload, opts, Date.now()]); if (queue.length > 40) queue.shift(); }
      },
      reconnect() { set.cs.forEach(c => { if (!c.connected && !c.reconnecting && !ended) { c._wait = 0; clearTimeout(c._t); try { c.reconnect(); } catch (e) {} } }); },
      end(force) { ended = true; set.cs.forEach(c => { clearTimeout(c._t); try { c.end(force); } catch (e) {} }); }
    };
    BROKERS.forEach((url, i) => {
      let c;
      try { c = mqtt.connect(url, Object.assign({}, optsOf(i), { reconnectPeriod: 0, queueQoSZero: false })); } catch (e) { return; }
      c._wait = 0; c._i = i; c._url = url;
      set.cs.push(c);
      c.on('connect', () => {
        c._wait = 0; c._closed = false;
        if (subs.length) c.subscribe(subs);
        if (!up) {
          up = true;
          seen.clear();
          const old = queue.splice(0).filter(q => Date.now() - q[3] < 120000);
          old.forEach(q => { try { c.publish(q[0], q[1], q[2]); } catch (e) {} });
          emit('connect');
        } else emit('extra', i);
      });
      c.on('message', (topic, buf, pkt) => {
        const key = topic + '\n' + (buf ? (buf.length > 512 ? buf.length + ':' + buf.toString('latin1', 0, 160) + buf.toString('latin1', buf.length - 64) : buf.toString()) : '');
        const now = Date.now();
        if (seen.has(key) && now - seen.get(key) < 60000) return;
        if (seen.size > 3000) { for (const [k, t] of seen) if (now - t > 60000) seen.delete(k); if (seen.size > 3000) seen.clear(); }
        seen.set(key, now);
        emit('message', topic, buf, pkt);
      });
      c.on('close', () => {
        c._closed = true;
        if (up && !set.connected) { up = false; emit('close'); }
        emit('change');
        if (ended || !autoReconnect || c._t) return;
        c._wait = Math.min(60000, c._wait ? c._wait * 2 : RECONNECT_MS);
        c._t = setTimeout(() => { c._t = null; if (!ended && !c.connected) { try { c.reconnect(); } catch (e) {} } }, c._wait);
      });
      c.on('connect', () => emit('change'));
      c.on('offline', () => emit('offline'));
      c.on('error', err => emit('error', err));
    });
    return set;
  }

  function resetRoomState() {
    [refreshTimer, sendTimer, saveTimer, histPubTimer].forEach(t => clearTimeout(t));
    saveTimer = null; saveRoom = '';
    leaveTimers.forEach(t => clearTimeout(t)); leaveTimers.clear();
    ghostTimers.forEach(t => clearTimeout(t)); ghostTimers.clear();
    histTimers.forEach(t => clearTimeout(t)); histTimers.clear();
    if (modArmed) { clearTimeout(modArmed.t); modArmed = null; }
    members.clear(); ownTabs.clear(); kickedAt.clear(); lastAt.clear(); presAt.clear(); chatRate.clear(); devSeen.clear(); joinedAt = 0; oldNoted = false;
    hostCands.clear(); authWait.ban.clear(); authWait.cfg.clear(); authWait.q.clear(); stateWait = null;
    queue = []; qV = 0; qId = ''; qPend = [];
    resetRate();
    if (baseRate !== 1) { const v = getVideo(); if (v) setRate(v, 1); baseRate = 1; }
    clearTimeout(stallTimer); stalled = false; holdShown = false;
    pendingAct = null; pending = null; seekFrom = null; posWait = null;
    hostRec = null; hostConfirmed = false; hostGoneSince = 0; hostByeAt = 0; isHost = false; adoptHost = false; justMigrated = false;
    bans = []; bansV = 0; locked = false; lockV = 0; fileMode = 0;
    lastState = null; roomName = ''; stateSeen = false; roomClock = null; roomVidC = ''; roomVidAt = 0;
    if (editing) stopEdit(true);
    roomKey = null; roomTopic = ''; leaving = false; settleUntil = 0; hostSince = 0; connects = 0; lostAt = 0; outage = 0; hostInherited = false;
  }

  async function connect(code) {
    if (typeof mqtt === 'undefined') { note.textContent = 'Betöltési hiba – frissítsd az oldalt.'; return; }
    try { await idReady; } catch (e) { note.textContent = 'Ez a böngésző nem támogatott.'; return; }
    if (client) { const old = client; client = null; try { old.end(true); } catch (e) {} }
    resetRoomState();
    room = code;
    pruneStorage(code);
    hostRec = readSessJSON('tcwt_hrec_' + code);
    hostInherited = !!hostRec;
    const sb = readSessJSON('tcwt_bans_' + code);
    bans = sb && Array.isArray(sb.list) ? sb.list : [];
    bansV = sb && okVer(sb.v) ? sb.v : 0;
    lockV = +sess.get('tcwt_lockv_' + code) || 0;
    locked = sess.get('tcwt_lock_' + code) === '1';
    fileMode = Math.min(2, Math.max(0, +sess.get('tcwt_fmode_' + code) || 0));
    loadQueue(code);
    loadPend();
    myJoin();
    isHost = ownsHost();
    initLead(code);
    sess.set('tcwt_room', code);
    markActive();
    restoreChat();
    setLive(true);
    setConn('wait');

    let keys;
    try { keys = await deriveRoom(code); }
    catch (e) { setConn('err'); setActivity('Ez a böngésző nem támogatott.'); return; }
    if (room !== code || client) return;
    roomKey = keys.key; roomTopic = keys.topic;
    let wills;
    try {
      const at = Date.now();
      wills = await Promise.all(BROKERS.map(async (u, i) => seal(await signText(signedBody('p/' + sid, { gone: 1, c: cid, at, b: i })), 'p/' + sid, roomKey)));
      goneMsg = await seal(await signText(signedBody('p/' + sid, { gone: 1, c: cid, at })), 'p/' + sid, roomKey);
    }
    catch (e) { setConn('err'); setActivity('Ez a böngésző nem támogatott.'); return; }
    if (room !== code || client) return;

    client = brokerSet(i => ({
      clientId: 'tcwt_' + sid,
      keepalive: 60,
      connectTimeout: 10000,
      clean: true,
      will: { topic: T('p/' + sid), payload: wills[i], retain: true, qos: 0 }
    }), true);
    client.on('extra', () => {
      if (room !== code) return;
      setConn('ok');
      announce();
      if (isHost) refreshRetained();
    });
    let lastMask = 0, maskTimer = null;
    client.on('change', () => {
      if (room !== code || !client || !client.connected) return;
      setConn('ok');
      const mask = client.mask, lost = lastMask & ~mask;
      lastMask = mask;
      if (lost && !maskTimer) maskTimer = setTimeout(() => { maskTimer = null; if (room === code && client && client.connected && !leaving) announce(); }, 400);
    });
    client.on('connect', () => {
      connectedAt = Date.now();
      settleUntil = connectedAt + SETTLE_MS;
      leaving = false;
      connects++;
      if (connects === 1) joinedAt = connectedAt;
      outage = lostAt ? connectedAt - lostAt : 0;
      lostAt = 0;
      const before = new Map();
      members.forEach(m => { if (!before.has(m.c)) before.set(m.c, m); });
      members.clear();
      before.forEach((m, c) => addGhost(c, m, 30000));
      leaveTimers.forEach(t => clearTimeout(t));
      leaveTimers.clear();
      setConn('ok');
      restoreKnown(code);
      renderMembers();
      client.subscribe([T('state'), T('m'), T('h'), T('f'), T('host'), T('cfg'), T('q'), T('ban'), T('p/+'), OLD_PREFIX + roomTopic + '/p/+']);
      announce();
      if (isHost) sendState();
      const prevSid = sess.get('tcwt_prevsid_' + code);
      if (prevSid && prevSid !== sid && /^[a-z0-9]{1,20}$/.test(prevSid)) clearRetained('p/' + prevSid);
      sess.set('tcwt_prevsid_' + code, sid);
      const nth = connects;
      setTimeout(() => {
        if (room !== code || nth !== connects) return;
        settleUntil = 0;
        if (!hostConfirmed) {
          if (hostRec && devPresent(hostRec.c)) setHostRec(hostRec, true);
          else {
            hostConfirmed = true;
            hostRec = null;
            sess.del('tcwt_hrec_' + code);
            flushStateWait();
            if (store.get('tcwt_host_' + code) === '1' && !members.size) setHost(cid, shown(), tabId, true);
          }
        }
        settled();
      }, SETTLE_MS);
      requestFollowPos();
      setTimeout(sendPing, 1000);
      setTimeout(() => { if (room) publish('m', { id: sid, c: cid, k: 'histreq' }); }, 800);
      histOk = false;
      setTimeout(() => { if (room === code && nth === connects && !histOk && members.size) publish('m', { id: sid, c: cid, k: 'histreq' }); }, 6000);
    });
    client.on('message', onMessage);
    const lost = () => {
      if (!client || client.connected) return;
      if (!lostAt) lostAt = Date.now();
      setConn(navigator.onLine === false ? 'off' : 'wait');
    };
    client.on('close', lost);
    client.on('offline', lost);
    client.on('error', lost);
  }

  function pruneStorage(keep) {
    try {
      const act = readJSON('tcwt_active');
      const keepSet = new Set([keep, act && act.code].filter(Boolean));
      const drop = [];
      for (let i = 0; i < localStorage.length; i++) {
        const mm = /^tcwt_(?:chatlast|j|host|lead|k|qp)_(.+)$/.exec(localStorage.key(i) || '');
        if (mm && !keepSet.has(mm[1])) drop.push(mm[0]);
      }
      drop.forEach(k => store.del(k));
    } catch (e) {}
  }
  function markActive() {
    if (room) store.set('tcwt_active', JSON.stringify({ code: room, ts: Date.now() }));
  }
  function readJSON(k) { try { return JSON.parse(store.get(k) || 'null'); } catch (e) { return null; } }

  function readSessJSON(k) { try { return JSON.parse(sess.get(k) || 'null'); } catch (e) { return null; } }
  function myJoin() {
    let j = +store.get('tcwt_j_' + room) || 0;
    if (!j) { j = Date.now(); store.set('tcwt_j_' + room, String(j)); }
    return j;
  }

  const ownsHost = () => !!(hostConfirmed && hostRec && hostRec.c === cid && (!hostRec.tab || hostRec.tab === tabId));

  function roleCheck() {
    if (!room) return;
    if (adoptHost && hostConfirmed && hostRec) {
      adoptHost = false;
      if (hostRec.c === cid && hostRec.tab && hostRec.tab !== tabId && ownLead()) { setHost(cid, shown(), tabId, true); return; }
    }
    const want = ownsHost();
    if (want !== isHost) { isHost = want; afterRoleChange(); }
  }

  function hostPresent() {
    if (!hostRec) return false;
    if (hostRec.c === cid && (!hostRec.tab || hostRec.tab === tabId)) return true;
    return [...members.values()].some(m => m.c === hostRec.c && (!hostRec.tab || m.tb === hostRec.tab));
  }

  function candidates(exclude) {
    const list = [{ c: cid, j: myJoin(), n: shown(), tb: tabId }];
    members.forEach(m => { if (!m.ghost && !list.some(x => x.c === m.c)) list.push({ c: m.c, j: m.j || Infinity, n: m.n, tb: m.tb }); });
    list.sort((a, b) => (a.j - b.j) || (a.c < b.c ? -1 : 1));
    return list.filter(x => x.c !== exclude);
  }
  const successor = exclude => candidates(exclude)[0] || null;

  function electionCheck() {
    if (!client || !client.connected || !hostConfirmed || Date.now() - connectedAt < 8000) return;
    if (hostPresent()) { hostGoneSince = 0; hostByeAt = 0; return; }
    if (!hostGoneSince) { hostGoneSince = Date.now(); return; }
    const gone = Date.now() - hostGoneSince;
    const grace = hostRec && deviceOnline(hostRec.c) ? 60000 : (Date.now() - hostByeAt < 60000 ? 10000 : HOST_GRACE);
    if (gone < grace) return;
    let list = candidates(hostRec && hostRec.c);
    if (!list.length) list = candidates(null);
    const next = list[Math.min(Math.floor((gone - grace) / HOST_GRACE), list.length - 1)];
    if (next && next.c === cid) setHost(cid, shown(), tabId);
  }

  const nextVer = cur => Math.max(Date.now(), (+cur || 0) + 1);
  function setHost(c, n, tab, quiet) {
    const rec = { id: sid, c, n: clean(n), tab: tab || null, ts: nextVer(hostRec && hostRec.ts) };
    publish('host', rec, true);
    onHostRec(Object.assign({ _s: cid }, rec), !!quiet);
  }

  let modArmed = null;
  function armedFor(c, act) { return !!(modArmed && modArmed.c === c && modArmed.act === act); }
  function hostAction(m, act) {
    if (!isHost || !m || !m.c || m.c === cid) return;
    if (!armedFor(m.c, act)) {
      if (modArmed) clearTimeout(modArmed.t);
      modArmed = { c: m.c, act, t: setTimeout(() => { modArmed = null; renderMembers(); }, 3500) };
      renderMembers();
      return;
    }
    clearTimeout(modArmed.t);
    modArmed = null;
    if (act === 'host') setHost(m.c, m.n, m.tb);
    else if (act === 'kick') kickUser(m);
    else if (act === 'ban') banUser(m);
  }

  let bans = [], bansV = 0;
  const okVer = v => typeof v === 'number' && isFinite(v) && v > 0 && v < Date.now() + 3600000;
  function saveBans() { sess.set('tcwt_bans_' + room, JSON.stringify({ v: bansV, list: bans })); }
  const banHit = (b, c, nm, isAcc) => b.c === c || !!(isAcc && b.acc && norm(b.acc) === norm(nm));
  const isBanned = (c, nm, isAcc) => bans.some(b => banHit(b, c, nm, isAcc));
  const amBanned = () => isBanned(cid, acct ? acct.name : '', !!acct);

  function publishBans(bump) {
    if (bump !== false) bansV = nextVer(bansV);
    saveBans();
    publish('ban', { id: sid, c: cid, v: bansV, list: bans }, true);
  }
  function purgeBanned() {
    for (const [k, x] of members) if (isBanned(x.c, x.n, x.a)) members.delete(k);
  }
  const kickedAt = new Map();
  const seenNonce = new Set();
  function fresh(m) {
    if (typeof m.q !== 'string' || !okVer(m.ts) || Math.abs(Date.now() - m.ts) > 10 * 60 * 1000) return false;
    if (seenNonce.has(m.q)) return false;
    if (seenNonce.size > 500) seenNonce.clear();
    seenNonce.add(m.q);
    return true;
  }
  function kickUser(m) {
    kickedAt.set(m.c, Date.now());
    publish('m', { id: sid, c: cid, k: 'kick', to: m.c, n: m.n, ts: Date.now(), q: rand(8) });
    for (const [k, x] of members) if (x.c === m.c) members.delete(k);
    sysMsg('Kirúgtad: ' + m.n);
    renderMembers();
  }
  function banUser(m) {
    bans = bans.filter(b => b.c !== m.c).concat({ c: m.c, n: cleanName(m.n), acc: m.a ? cleanName(m.n) : null, ui: m.a ? validUi(m.ui) : null });
    publishBans();
    purgeBanned();
    sysMsg('Kitiltottad: ' + m.n, 'ban:' + m.c);
    renderMembers();
  }
  function unbanUser(c) {
    const b = bans.find(x => x.c === c);
    if (!isHost || !b) return;
    bans = bans.filter(x => x.c !== c);
    publishBans();
    sysMsg('Tiltás feloldva: ' + b.n, 'ban:' + c);
    renderMembers();
  }
  function waitAuth(kind, m) {
    const w = authWait[kind], old = w.get(m._s);
    if (old && old.v >= m.v) return;
    w.delete(m._s); w.set(m._s, m);
    if (w.size > 8) w.delete(w.keys().next().value);
  }
  function applyAuthWait() {
    if (!hostRec) return;
    const b = authWait.ban.get(hostRec.c), f = authWait.cfg.get(hostRec.c), q = authWait.q.get(hostRec.c);
    authWait.ban.delete(hostRec.c); authWait.cfg.delete(hostRec.c); authWait.q.delete(hostRec.c);
    if (b) onBans(b, true);
    if (f) onCfg(f, true);
    if (q) onQueue(q);
  }
  function onBans(m, retained) {
    if (!Array.isArray(m.list) || !okVer(m.v)) return;
    if (!hostRec || m._s !== hostRec.c || !hostTrusted()) { waitAuth('ban', m); return; }
    if (m.v < bansV) return;
    const prev = bans;
    bansV = m.v;
    bans = m.list.filter(b => b && typeof b.c === 'string').slice(0, 200)
      .map(b => ({ c: b.c.slice(0, 20), n: cleanName(b.n), acc: typeof b.acc === 'string' ? cleanName(b.acc) : null, ui: validUi(b.ui) }));
    saveBans();
    if (amBanned()) { kickedOut('Ki vagy tiltva ebből a szobából.'); return; }
    if (!retained) {
      bans.filter(b => !prev.some(x => x.c === b.c)).forEach(b => sysMsg('Kitiltva: ' + b.n, 'ban:' + b.c));
      prev.filter(b => !bans.some(x => x.c === b.c)).forEach(b => sysMsg('Tiltás feloldva: ' + b.n, 'ban:' + b.c));
    }
    purgeBanned();
    renderMembers();
  }
  function onKick(m) {
    if (!hostConfirmed || !hostRec || m._s !== hostRec.c || !hostTrusted() || typeof m.to !== 'string' || !fresh(m)) return;
    if (m.to === cid) {
      let used = [];
      try { used = JSON.parse(store.get('tcwt_kq') || '[]'); } catch (e) {}
      if (!Array.isArray(used)) used = [];
      if (used.includes(m.q)) return;
      store.set('tcwt_kq', JSON.stringify(used.concat(m.q).slice(-20)));
      kickedOut('Kirúgtak. A kóddal visszajöhetsz.');
      return;
    }
    kickedAt.set(m.to, Date.now());
    for (const [k, x] of members) if (x.c === m.to) members.delete(k);
    sysMsg('Kirúgva: ' + cleanName(m.n));
    renderMembers();
  }
  function kickedOut(msg) {
    leaveRoom();
    note.textContent = msg;
    togglePanel(true);
  }

  const SETTLE_MS = 4000;
  let settleUntil = 0, leaving = false, hostSince = 0, connects = 0, lostAt = 0, outage = 0, hostInherited = false;
  const settling = () => Date.now() < settleUntil;
  const hostCands = new Map();
  const authWait = { ban: new Map(), cfg: new Map(), q: new Map() };
  let stateWait = null;
  const cameByNav = Date.now() - (+sess.get('tcwt_navat') || 0) < 30000;
  sess.del('tcwt_navat');
  const devPresent = c => c === cid || deviceOnline(c);
  function votes(c) {
    const who = new Set();
    members.forEach(x => { if (x.hc === c) who.add(x.c); });
    return who.size + (c === cid && hostRec && hostRec.c === cid ? 1 : 0);
  }
  function hostTrusted() {
    if (!hostRec || !settling() || hostRec.c === cid) return !!hostRec;
    const voters = new Set();
    members.forEach(x => { if (x.hc) voters.add(x.c); });
    return votes(hostRec.c) * 2 > voters.size;
  }
  const yieldOk = () => Date.now() - connectedAt < SETTLE_MS + 3000 && (outage >= 8000 || (connects === 1 && !cameByNav && hostInherited));
  function beats(a, b, initial) {
    const pa = devPresent(a.c);
    if (!b) return pa;
    if (!devPresent(b.c)) return !!initial && pa;
    if (!pa) return false;
    const va = votes(a.c), vb = votes(b.c);
    if (va !== vb) return va > vb;
    return b.c === cid && a.c !== cid && yieldOk() && a.ts > b.ts;
  }
  function reconsiderHost(force) {
    if (!room || !hostConfirmed || settling() || (!force && Date.now() - hostSince < 6000)) return;
    let best = hostRec;
    hostCands.forEach(r => { if (r.c !== (best && best.c) && beats(r, best, force)) best = r; });
    if (best && best !== hostRec) setHostRec(best, true);
  }
  function settled() {
    reconsiderHost(true);
    applyAuthWait();
  }
  function onHostRec(m, retained) {
    if (!m || typeof m.c !== 'string' || !m.c || !okVer(m.ts)) return;
    const rec = { c: m.c.slice(0, 20), n: cleanName(m.n), tab: typeof m.tab === 'string' ? m.tab.slice(0, 20) : null, ts: m.ts };
    const s = m._s, cur = hostRec;
    if (s === rec.c || (cur && s === cur.c)) {
      const old = hostCands.get(rec.c);
      if (!old || old.ts <= rec.ts) { hostCands.delete(rec.c); hostCands.set(rec.c, rec); if (hostCands.size > 12) hostCands.delete(hostCands.keys().next().value); }
    }
    if (!cur || (rec.ts >= cur.ts && (s === cur.c || (s === rec.c && !settling() && !hostPresent())))) { setHostRec(rec, retained); return; }
    if (rec.c === cur.c) return;
    if (!settling() && Date.now() - hostSince >= 6000 && hostCands.get(rec.c) === rec && beats(rec, cur, false)) { setHostRec(rec, retained); return; }
    if (isHost) reassertRetained();
  }
  function setHostRec(rec, retained) {
    const prev = hostRec;
    const changed = !prev || prev.c !== rec.c;
    if (rec !== prev) hostInherited = false;
    hostRec = { c: rec.c, n: rec.n, tab: rec.tab, ts: rec.ts };
    if (changed) hostSince = Date.now();
    hostConfirmed = true;
    sess.set('tcwt_hrec_' + room, JSON.stringify(hostRec));
    if (hostRec.c !== cid) store.del('tcwt_host_' + room);
    hostGoneSince = 0;
    justMigrated = !retained && hostRec.c === cid && (!prev || prev.c !== cid);
    if (!retained && changed) sysMsg(hostRec.c === cid ? 'Te lettél a host 👑' : hostRec.n + ' lett a host 👑', 'host');
    flushStateWait();
    roleCheck();
    justMigrated = false;
    applyAuthWait();
    if (changed) announce();
    renderMembers();
  }

  let lastMark = 0, lastLeadCheck = 0;
  setInterval(() => {
    if (!room) return;
    if (Date.now() - lastMark > 30000) { lastMark = Date.now(); markActive(); }
    if (client && client.connected && Date.now() - lastAnnounce > 5 * 60000) announce();
    if (!isLead() && Date.now() - lastLeadCheck > 8000) {
      lastLeadCheck = Date.now();
      const code = room;
      leadAlive().then(alive => { if (!alive && room === code && !isLead()) claimLead(false, true); });
    }
    reconsiderHost();
    roleCheck();
    electionCheck();
  }, 5000);

  let refreshTimer = null, lastReassert = 0;
  function refreshNow() {
    if (!isHost || !hostRec || !client || !client.connected) return;
    publish('host', { id: sid, c: hostRec.c, n: hostRec.n, tab: hostRec.tab, ts: hostRec.ts }, true);
    if (bansV) publishBans(false);
    if (lockV) publish('cfg', cfgMsg(), true);
    if (qV) publish('q', queueMsg(), true);
    sendState();
  }
  function refreshRetained() {
    if (refreshTimer) return;
    refreshTimer = setTimeout(() => { refreshTimer = null; refreshNow(); }, 1200);
  }
  function reassertRetained() {
    if (!isHost || Date.now() - lastReassert < 1000) return;
    lastReassert = Date.now();
    clearTimeout(refreshTimer); refreshTimer = null;
    refreshNow();
  }

  function afterRoleChange() {
    if (isHost) refreshRetained();
    announce();
    if (isHost && (!justMigrated || !roomV || (VPATH && sameVideo(VPATH, roomV)))) sendState();
    justMigrated = false;
    renderMembers();
  }

  let outChain = Promise.resolve();
  let lastPrio = 0;
  function publish(sub, obj, retain, onWire) {
    const c = client, key = roomKey;
    if (!c || !key) return outChain;
    if (sub[0] !== 'f') lastPrio = Date.now();
    const topic = T(sub), body = signedBody(sub, obj);
    outChain = outChain
      .then(async () => {
        const w = await signText(body);
        if (onWire) onWire(w);
        c.publish(topic, await seal(w, sub, key), { retain: !!retain });
      })
      .catch(() => {});
    return outChain;
  }

  function clearRetained(sub) {
    const c = client;
    if (!c || !roomKey) return outChain;
    const topic = T(sub);
    outChain = outChain.then(() => { c.publish(topic, '', { retain: true }); }).catch(() => {});
    return outChain;
  }

  let lastAnnounce = 0;
  const PRESENCE_TTL = 30 * 60000;
  const presenceOf = mv => {
    const lp = location.pathname.replace(/\/+$/, '');
    const u = lp === '/user' ? (acct ? safePath('/user/' + encodeURIComponent(acct.name)) : null) : safePath(location.pathname + location.search);
    const known = SITE_PAGES.some(x => x[0].test(lp)) || /^\/user(\/|$)/.test(lp);
    return { c: cid, n: shown(), a: acct ? 1 : 0, hc: hostRec ? hostRec.c : undefined, br: client ? client.mask : undefined, v: VPATH, ui: myUi, t: u || known ? pageLabel() : 'Böngészik', u, j: myJoin(), tb: tabId, mv: mv || undefined, ld: ownLead() || isHost ? 1 : undefined, sv: SCRIPT_VERSION, no: myNote ? noteString(noteUnits(myNote), true) : undefined, nf: myNote ? fmtUpTo(noteUnits(myNote), 7) : undefined, nf2: myNote || undefined, ic: VPATH ? undefined : pageIcon() || undefined, ac: isHost && store.get(AUTO_KEY) === '1' ? apCatLabel().slice(0, 160) || undefined : undefined, at: Date.now() };
  };
  function announce(mv) {
    lastAnnounce = Date.now();
    publish('p/' + sid, presenceOf(mv), true);
    if (!mv) prepLeave();
  }
  let moveMsg = '';
  async function prepLeave() {
    const key = roomKey;
    if (!room || !key) return;
    try {
      const b = await seal(await signText(signedBody('m', { id: sid, k: 'bye', c: cid, n: shown(), ts: Date.now(), q: rand(8) })), 'm', key);
      const mvp = await seal(await signText(signedBody('p/' + sid, presenceOf(isHost ? 60000 : 20000))), 'p/' + sid, key);
      if (key === roomKey) { byeMsg = b; moveMsg = mvp; byeAt = Date.now(); }
    } catch (e) {}
  }
  function movingNow() {
    const c = client;
    if (moveMsg && c && c.connected && Date.now() - byeAt < 8 * 60000) { try { c.publish(T('p/' + sid), moveMsg, { retain: true }); return; } catch (e) {} }
    announce(isHost ? 60000 : 20000);
  }
  function goneNow() {
    const c = client;
    if (!c || !c.connected) return;
    try {
      if (goneMsg) { c.publish(T('p/' + sid), goneMsg, { retain: false }); c.publish(T('p/' + sid), '', { retain: true }); }
      if (byeMsg && Date.now() - byeAt < 8 * 60000) c.publish(T('m'), byeMsg, { retain: false });
      else publish('m', { id: sid, k: 'bye', c: cid, n: shown(), ts: Date.now(), q: rand(8) });
    } catch (e) {}
  }
  const markNav = () => { navIntent = Date.now(); };
  try {
    const navApi = window.navigation;
    if (navApi && typeof navApi.addEventListener === 'function') {
      navApi.addEventListener('navigate', e => {
        if (e.hashChange || e.downloadRequest != null || (e.destination && e.destination.sameDocument)) return;
        try { if (new URL(e.destination.url).origin === location.origin) markNav(); } catch (err) {}
      });
    } else {
      document.addEventListener('click', e => {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const a = e.composedPath().find(n => n.tagName === 'A' && n.href);
        if (a && (!a.target || a.target === '_self') && a.origin === location.origin) markNav();
      }, true);
      document.addEventListener('submit', markNav, true);
      addEventListener('mouseup', e => { if (e.button === 3 || e.button === 4) markNav(); }, true);
    }
  } catch (e) {}
  addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    if (k === 'f5' || ((e.ctrlKey || e.metaKey) && k === 'r') || (e.altKey && (k === 'arrowleft' || k === 'arrowright'))) markNav();
  }, true);

  let leadMovingAt = 0;
  const leadWaiters = new Set();
  const leadKey = () => 'tcwt_lead_' + room;
  const ownLead = () => !!room && store.get(leadKey()) === tabId;
  const isLead = () => !room || ownLead() || (isHost && !store.get(leadKey()));
  if (bc) bc.addEventListener('message', e => {
    const d = e.data || {};
    if (d.t === 'who') { if (d.tab === tabId) bc.postMessage({ t: 'dup', n: d.n }); return; }
    if (!room || d.room !== room) return;
    if (d.t === 'lead?') { if (ownLead() || isHost) bc.postMessage({ t: 'lead!', room }); }
    else if (d.t === 'lead!') leadWaiters.forEach(f => f(true));
    else if (d.t === 'moving') leadMovingAt = Date.now();
    else if (d.t === 'leave') leaveRoom(true);
  });
  function leadAlive() {
    if (!bc) return Promise.resolve(false);
    if (Date.now() - leadMovingAt < 12000) return Promise.resolve(true);
    return new Promise(res => {
      const f = v => { if (!leadWaiters.delete(f)) return; res(v); };
      leadWaiters.add(f);
      bc.postMessage({ t: 'lead?', room });
      setTimeout(() => f(false), 400);
    });
  }
  let adoptHost = false;
  function claimLead(explicit, orphaned) {
    if (!room) return;
    const was = ownLead();
    store.set(leadKey(), tabId);
    if (orphaned) adoptHost = true;
    if ((explicit || orphaned) && hostConfirmed && hostRec && hostRec.c === cid && hostRec.tab && hostRec.tab !== tabId) { adoptHost = false; setHost(cid, shown(), tabId, true); }
    if (!was) { announce(); renderMembers(); }
  }
  async function initLead(code) {
    const cur = store.get('tcwt_lead_' + code);
    if (!cur || cur === tabId) { claimLead(false); return; }
    renderMembers();
    if (await leadAlive() || room !== code) return;
    claimLead(false, true);
    const known = videoPath(sess.get('tcwt_hv'));
    if (roomV && !sameVideo(roomV, VPATH) && !sameVideo(roomV, known)) goTo(roomV);
    else requestSync();
  }
  function leadLost() {
    resetRate();
    clearTimeout(sendTimer); pendingAct = null;
    const v = getVideo();
    if (v && !v.paused && VPATH && roomV && sameVideo(VPATH, roomV)) { expectEv('pause'); v.pause(); }
    announce();
    renderMembers();
  }
  addEventListener('storage', e => {
    if (room && e.key === leadKey() && e.oldValue === tabId && e.newValue !== tabId) leadLost();
  });
  function takeOver(byPlay) {
    precise = true;
    setTimeout(requestSync, 200);
    if (lastState && VPATH && roomV && sameVideo(VPATH, roomV)) {
      const wantPlay = lastState.p || !!(byPlay && !locked);
      apply({ t: expectedPos(), p: wantPlay, r: lastState.r, b: 1, local: 1 }, false);
      claimLead(true);
      if (wantPlay && !lastState.p) { pendingAct = { a: 'play' }; sendState(false); }
    } else {
      claimLead(true);
      requestSync();
    }
  }

  const ghostTimers = new Map();
  function addGhost(c, info, ms) {
    if ([...members.values()].some(x => x.c === c && !x.ghost)) return;
    members.set('g:' + c, Object.assign({}, info, { c, ghost: true, t: 'Átvált…', u: null, v: null, mv: 0 }));
    clearTimeout(ghostTimers.get(c));
    ghostTimers.set(c, setTimeout(() => {
      ghostTimers.delete(c);
      if (!members.delete('g:' + c)) return;
      if (!deviceOnline(c)) sysMsg(info.n + ' kilépett', 'pres:' + c);
      recomputeName();
      renderMembers();
    }, ms));
  }
  function dropGhost(c) {
    clearTimeout(ghostTimers.get(c));
    ghostTimers.delete(c);
    members.delete('g:' + c);
  }
  function saveKnown() {
    if (!room) return;
    const seen = new Map();
    members.forEach(m => { if (!seen.has(m.c)) seen.set(m.c, { c: m.c, n: m.n, ui: m.ui, j: m.j, a: m.a, tb: m.tb }); });
    sess.set('tcwt_known_' + room, JSON.stringify({ ts: Date.now(), list: [...seen.values()].slice(0, MAX_MEMBERS) }));
  }
  function restoreKnown(code) {
    const k = readSessJSON('tcwt_known_' + code);
    sess.del('tcwt_known_' + code);
    if (!k || !Array.isArray(k.list) || !(Date.now() - k.ts < 60000)) return;
    k.list.forEach(x => {
      if (!x || typeof x.c !== 'string' || !x.c || x.c === cid || isBanned(x.c, x.n, !!x.a)) return;
      const c = x.c.slice(0, 20);
      addGhost(c, { n: cleanName(x.n), ui: validUi(x.ui), j: +x.j || 0, a: !!x.a, tb: typeof x.tb === 'string' ? x.tb.slice(0, 20) : null }, 30000);
    });
  }

  function sendState(beat) {
    if (!room || navigating || !client || !client.connected || !isLead()) return;
    if (isHost && !VPATH) return;
    if (pending && !beat) return;
    if (!isHost && locked) return;
    if (!isHost && !(VPATH && sameVideo(VPATH, roomV))) return;
    const v = getVideo();
    const act = pendingAct; pendingAct = null;
    const s = { id: sid, c: cid, n: shown(), ui: myUi, at: Date.now(), v: isHost ? VPATH : roomV, vt: isHost ? (VPATH ? pageLabel() : '') : roomVT };
    if (act && !beat) { s.a = act.a; if (act.a === 'seek' && okTime(act.f)) s.f = act.f; }
    if (v) {
      s.p = !v.paused; s.t = v.currentTime;
      const rate = baseRate;
      if (okRate(rate) && Math.abs(rate - 1) > 0.001) s.r = rate;
      if (isHost && stalled && !v.paused) s.w = 1;
    }
    if (beat) s.b = 1;
    s.q = trackPing();
    if (isHost) { roomV = VPATH; roomVT = s.vt; sess.set('tcwt_hv', VPATH); sess.set('tcwt_hvt', s.vt); noteRoomVideoFrom(s, VPATH); }
    if (v && okTime(s.t)) lastState = { p: s.p && !s.w, t: s.t, rx: Date.now(), lag: 0, r: s.r || 1 };
    publish('state', s, true);
  }

  let inChain = Promise.resolve();
  let oldNoted = false;
  async function onOldPresence(topic, buf, key) {
    if (oldNoted || !buf || !buf.length || buf.length > 16000) return;
    const sub = topic.slice((OLD_PREFIX + roomTopic + '/').length);
    const txt = await unseal(buf.toString(), sub, key);
    let m = null;
    try { m = JSON.parse(txt); } catch (e) { return; }
    if (oldNoted || key !== roomKey || !m || m.gone || typeof m.at !== 'number' || Math.abs(Date.now() - m.at) > PRESENCE_TTL) return;
    oldNoted = true;
    sysMsg(cleanName(m.n) + ' még a Trash2Gether régi változatát használja – amíg nem frissít, nem látjátok egymást.');
  }
  function onMessage(topic, buf, packet) {
    const key = roomKey, base = T('');
    if (key && roomTopic && topic.startsWith(OLD_PREFIX + roomTopic + '/p/')) { onOldPresence(topic, buf, key).catch(() => {}); return; }
    if (!key || !topic.startsWith(base)) return;
    const sub = topic.slice(base.length);
    if (buf && buf.length > (sub === 'h' || sub === 'm' ? 400000 : sub === 'f' || sub.startsWith('f/') ? 160000 : 16000)) return;
    const raw = buf && buf.length ? buf.toString() : '';
    const retained = !!(packet && packet.retain);
    inChain = inChain.then(async () => {
      if (key !== roomKey) return;
      if (!raw) { onCleared(sub); return; }
      const txt = await unseal(raw, sub, key);
      if (txt == null || key !== roomKey) return;
      const m = await unwire(txt, sub);
      if (!m || key !== roomKey) return;
      handleMessage(sub, m, retained, txt);
    }).catch(() => {});
  }

  let lastSelfFix = 0;
  function fixOwnPresence() {
    if (leaving || !client || !client.connected || Date.now() - lastSelfFix < 2000) return;
    lastSelfFix = Date.now();
    announce();
  }
  function onCleared(sub) {
    if (!room || leaving) return;
    if (sub === 'p/' + sid) fixOwnPresence();
    else if (sub === 'host' || sub === 'ban' || sub === 'cfg' || sub === 'q' || sub === 'state') reassertRetained();
  }

  const chatRate = new Map();
  function handleMessage(sub, m, retained, txt) {
    const s = m._s;
    if (sub !== 'host' && 'c' in m && m.c !== s) return;
    if (sub.startsWith('p/')) {
      const current = m.gone || Date.now() - m.at <= PRESENCE_TTL;
      if (!m.gone && !okVer(m.at)) return;
      if (current || retained) onPresence(sub.slice(2), m.gone || !current ? null : m, s, m.gone && Number.isInteger(m.b) ? m.b : null);
      return;
    }
    if (m.id === sid) { if (s === cid && typeof m.q === 'string') gotPing(m.q); return; }
    if (s !== cid && isBanned(s, m.n, false)) return;
    if (sub === 'state') onState(m, retained);
    else if (sub === 'host') onHostRec(m, retained);
    else if (sub === 'cfg') onCfg(m);
    else if (sub === 'q') onQueue(m);
    else if (sub === 'm' && m.k === 'qadd') onSuggest(m, s);
    else if (sub === 'm' && (m.k === 'qacc' || m.k === 'qrej')) onQDecision(m, s);
    else if (sub === 'ban') onBans(m, retained);
    else if (sub === 'm' && m.k === 'kick') onKick(m);
    else if (sub === 'm' && m.k === 'chat') {
      if (s === cid && !ownTabs.has(m.id)) return;
      const now = Date.now(), times = (chatRate.get(s) || []).filter(t => now - t < 4000);
      if (times.length >= 8) return;
      times.push(now); chatRate.set(s, times);
      if (chatRate.size > 200) chatRate.clear();
      addChat(m, s === cid, txt, s);
    }
    else if (sub === 'h') onHistory(m.list).catch(() => {});
    else if (sub === 'f' || (sub.startsWith('f/') && m.f === sub.slice(2))) onChunk(m, s);
    else if (sub === 'm' && m.k === 'freq') onFileReq(m, s);
    else if (sub === 'm' && m.k === 'bye') onBye(m);
    else if (sub === 'm' && m.k === 'histreq' && typeof m.id === 'string') onHistReq(m.id);
    else if (sub === 'm' && m.k === 'hist') onHist(m);
    else if (sub === 'm' && m.k === 'posreq' && m.to === cid && typeof m.id === 'string') answerPos(m.id);
    else if (sub === 'm' && m.k === 'pos' && m.to === sid && posWait && m.c === posWait.c && Date.now() < posWait.until) { posWait = null; onFollowPos(m); }
    else if (sub === 'm' && m.k === 'syncreq') onSyncReq();
  }

  const BROWSE = /^\/(?:$|(?:videos?|search|user|users|forums?|albums?|photos?|categories|channels?|playlists?|static|notices)(?:[/?]|$))/i;
  const ACTIONS = /prefs|logout|kilep|delete|torol|remove|edit|settings|password|email|avatar|messages?|upload|subscribe|follow|favou?rite|like|vote|rate|report|block|ajax|api|admin|confirm|token|action=/i;
  const slugless = u => u.replace(/^(\/(?:video|album|photo)\/\d+)\/[^/?]*/i, '$1').replace(/^(\/search\/[a-z]+)\/[^/?]*/i, '$1')
    .replace(/^\/user\/([^/?]+)(\/(?:subscribers|subscriptions|friends|wall|favorite\/(?:videos|photos)|videos|albums)\/?)?(?=[?]|$)/i, (all, n) => { let d = n; try { d = decodeURIComponent(n); } catch (e) {} return RESERVED.test(d) ? all : '/user/x'; });
  const safePath = u => typeof u === 'string' && u.length <= 300 && /^\/[^\s\\#]*$/.test(u) && !u.startsWith('//') && BROWSE.test(u) && !ACTIONS.test(slugless(u)) && noDots(u) ? u : null;

  function followMember(m) {
    const u = safePath(m.u);
    if (!u) return;
    if (m.v && !(roomV && sameVideo(m.v, roomV))) sess.set('tcwt_follow', JSON.stringify({ c: m.c, v: m.v, n: m.n, ts: Date.now() }));
    else sess.del('tcwt_follow');
    markNav();
    location.href = location.origin + u;
  }

  let posWait = null;
  function requestFollowPos() {
    let f = null;
    try { f = JSON.parse(sess.get('tcwt_follow') || 'null'); } catch (e) {}
    sess.del('tcwt_follow');
    if (!f || !VPATH || !sameVideo(f.v, VPATH) || Date.now() - f.ts > 60000) return;
    const waitTxt = 'Igazodás hozzá: ' + clean(f.n) + '…';
    setActivity(waitTxt);
    setTimeout(() => { if (activityEl.textContent === waitTxt) setActivity(''); }, 15000);
    posWait = { c: f.c, until: Date.now() + 15000 };
    publish('m', { id: sid, c: cid, k: 'posreq', to: f.c });
  }

  let posAnswered = 0;
  function answerPos(to) {
    const v = getVideo();
    if (!v || !VPATH || Date.now() - posAnswered < 1000) return;
    posAnswered = Date.now();
    publish('m', { id: sid, c: cid, k: 'pos', to, n: shown(), v: VPATH, t: v.currentTime, p: !v.paused, at: Date.now() });
  }

  function onFollowPos(m) {
    if (!VPATH || !sameVideo(videoPath(m.v), VPATH) || !okTime(m.t)) return;
    apply({ t: m.t, p: !!m.p, n: m.n, b: 1 }, false);
    if (activityEl.textContent.startsWith('Igazodás hozzá')) setActivity('');
    showToast([icon('check-lg'), h('span', { text: ' Szinkronban vagy vele: ' + clean(m.n) })], 2600, '');
  }

  const devSeen = new Map();
  let joinedAt = 0;
  const presAt = new Map();
  const verParts = x => typeof x === 'string' && /^\d{1,4}(\.\d{1,4}){0,3}$/.test(x) ? x.split('.').map(Number) : null;
  const newerVer = (a, b) => { const p = verParts(a), q = verParts(b); if (!p || !q) return false;
    for (let i = 0; i < Math.max(p.length, q.length); i++) { const d = (p[i] || 0) - (q[i] || 0); if (d) return d > 0; } return false; };
  let updateOffered = false, availVer = '';
  function setAvail(v) {
    if (!newerVer(v, availVer || SCRIPT_VERSION)) return;
    availVer = v;
    try { paintVer(); } catch (e) {}
  }
  function noteVersion(sv) {
    if (newerVer(sv, SCRIPT_VERSION)) setAvail(sv);
    if (updateOffered || !newerVer(sv, SCRIPT_VERSION)) return;
    if (sess.get('tcwt_updoff') === sv) return;
    updateOffered = true; sess.set('tcwt_updoff', sv);
    setTimeout(() => showToast([icon('arrow-right-circle'), h('span', { text: ' Új verzió: ' + sv + ' (' + SCRIPT_VERSION + ' van telepítve) – ' }),
      h('a', { href: updLink(sv), target: '_blank', rel: 'noopener', text: 'Frissítés', style: 'color:inherit;font-weight:700;text-decoration:underline' })], 9000, 'upd'), 1500);
  }
  let peerCheckAt = 0;
  function peerVersion(sv) {
    if (!newerVer(sv, availVer || SCRIPT_VERSION) || Date.now() - peerCheckAt < 10 * 60000) return;
    peerCheckAt = Date.now();
    checkUpdate(true);
  }
  function checkUpdate(force, done) {
    const known = store.get('tcwt_updnew');
    if (known && newerVer(known, SCRIPT_VERSION)) noteVersion(known);
    const last = +store.get('tcwt_updchk') || 0;
    if (!force && Math.abs(Date.now() - last) < 30 * 60000) return;
    store.set('tcwt_updchk', String(Date.now()));
    const opt = { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' };
    const verOf = t => (/^\/\/\s*@version\s+(\S+)/m.exec(String(t).slice(0, 4000)) || [])[1];
    const pinned = () => fetch(HEAD_API, { ...opt, headers: { Accept: 'application/vnd.github.sha' } })
      .then(r => (r.ok ? r.text() : Promise.reject(new Error('api'))))
      .then(sha => {
        sha = sha.trim();
        if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('sha');
        return fetch(RAW_BASE + sha + '/trash2gether.meta.js', opt).then(r => (r.ok ? r.text() : Promise.reject(new Error('meta'))))
          .then(t => ({ v: verOf(t), sha }));
      });
    const plain = () => fetch(META_URL + '?t=' + Math.floor(Date.now() / 60000), opt).then(r => (r.ok ? r.text() : '')).then(t => ({ v: verOf(t) }));
    pinned().catch(plain)
      .then(({ v, sha }) => {
        if (!verParts(v)) { if (done) done(null); return; }
        if (sha) store.set('tcwt_updpin', JSON.stringify({ v, sha }));
        if (newerVer(v, SCRIPT_VERSION)) { store.set('tcwt_updnew', v); noteVersion(v); } else store.del('tcwt_updnew');
        if (done) done(v);
      })
      .catch(() => { if (done) done(null); });
  }
  setTimeout(checkUpdate, 4000);
  setInterval(checkUpdate, 31 * 60000);
  const STALE_MS = 16 * 60000;
  let staleTick = Date.now();
  setInterval(() => {
    const now = Date.now(), slept = now - staleTick > 3 * 60000;
    staleTick = now;
    if (!room) return;
    if (slept) { members.forEach(mm => { if (mm.rx) mm.rx = now; }); return; }
    [...members].forEach(([psid, mm]) => { if (mm.rx && now - mm.rx > STALE_MS) onPresence(psid, null, mm.c, null); });
  }, 60000);
  function onPresence(psid, m, signer, goneVia) {
    if (psid === sid) { if (m && signer !== cid) fixOwnPresence(); return; }
    if (!/^[a-z0-9]{1,20}$/.test(psid)) return;
    if (signer === cid) { if (m) ownTabs.add(psid); else ownTabs.delete(psid); return; }
    const old = members.get(psid);
    if (old && old.c !== signer) return;
    if (!m) {
      if (!old) return;
      if (goneVia != null && old.br) {
        old.br &= ~(1 << goneVia);
        if (old.br & (client ? client.mask : 0)) return;
      }
      presAt.set(psid, (old.at || 0) + 1);
    } else {
      if (typeof m.c !== 'string' || !m.c || m.at < (presAt.get(psid) || 0)) return;
      if (presAt.size > 500) presAt.clear();
      presAt.set(psid, m.at);
      if (!old && (members.size >= MAX_MEMBERS || [...members.values()].filter(x => x.c === m.c).length >= 6)) return;
      if (isBanned(m.c, m.n, !!m.a)) { members.delete(psid); if (isHost) refreshRetained(); renderMembers(); return; }
    }
    const c = (m && m.c) || old.c;
    if (m && !devSeen.has(c)) { if (devSeen.size > 500) devSeen.clear(); devSeen.set(c, Date.now()); }
    const was = deviceOnline(c);
    if (m) {
      const mvMs = typeof m.mv === 'number' && isFinite(m.mv) ? Math.min(Math.max(m.mv, 0), 60000) : 0;
      members.set(psid, { ic: typeof m.ic === 'string' && PAGE_ICONS.has(m.ic) ? m.ic : '', no: cleanNote(typeof m.nf2 === 'string' ? m.nf2 : typeof m.nf === 'string' ? m.nf : m.no), c: c.slice(0, 20), n: cleanName(m.n), hc: typeof m.hc === 'string' ? m.hc.slice(0, 20) : null, v: videoPath(m.v), ui: validUi(m.ui), t: clean(m.t || '', TITLE_MAX), u: safePath(m.u), j: +m.j || 0, a: !!m.a, tb: typeof m.tb === 'string' ? m.tb.slice(0, 20) : null, mv: mvMs ? Date.now() + mvMs : 0, ld: !!m.ld, at: m.at, rx: Date.now(), sv: typeof m.sv === 'string' ? m.sv.slice(0, 20) : '', ac: typeof m.ac === 'string' ? cut(clean(m.ac, 200).replace(/\s+/g, ' ').trim(), 160) : '', br: Number.isInteger(m.br) ? m.br & ((1 << BROKERS.length) - 1) : 0 });
      dropGhost(c);
      peerVersion(m.sv);
    } else {
      members.delete(psid);
      if (old.mv > Date.now()) addGhost(c, old, old.mv - Date.now());
    }
    const is = deviceOnline(c);
    const quiet = Date.now() - connectedAt < 3000;
    if (!was && is) {
      if (isHost) refreshRetained();
      if (leaveTimers.has(c)) { clearTimeout(leaveTimers.get(c)); leaveTimers.delete(c); }
      else if (!quiet) sysMsg(cleanName(m.n) + ' csatlakozott', 'pres:' + c);
    }
    if (was && !is && !leaveTimers.has(c) && !quiet) {
      const nm = old.n;
      leaveTimers.set(c, setTimeout(() => {
        leaveTimers.delete(c);
        if (!deviceOnline(c)) sysMsg(nm + ' kilépett', 'pres:' + c);
      }, LEAVE_GRACE));
    }
    recomputeName();
    renderMembers();
  }

  let roomName = '';
  const shown = () => roomName || name;
  function recomputeName() {
    if (!room) { roomName = ''; return; }
    let nn = name;
    if (!acct) {
      const myJ = myJoin();
      const taken = new Set();
      const late = c => (devSeen.get(c) || 0) > joinedAt + SETTLE_MS;
      members.forEach(m => {
        if (m.c === cid || late(m.c)) return;
        if (m.a || !m.j || m.j < myJ || (m.j === myJ && m.c < cid)) taken.add(norm(m.n));
      });
      if (taken.has(norm(nn))) {
        let k = 2;
        while (taken.has(norm(name + ' (' + k + ')'))) k++;
        nn = name + ' (' + k + ')';
      }
    }
    if (nn === shown() && roomName) return;
    const changed = nn !== shown();
    roomName = nn;
    if (changed) {
      if (nn !== name) sysMsg('A neved foglalt, itt „' + nn + '” leszel.');
      announce();
      renderMembers();
    }
  }

  const deviceOnline = c => [...members.values()].some(x => x.c === c);
  const leaveTimers = new Map();
  const LEAVE_GRACE = 20000;
  const MAX_MEMBERS = 60;

  function onBye(m) {
    if (typeof m.c !== 'string' || typeof m.id !== 'string' || m.c === cid || !fresh(m)) return;
    const c = m.c, known = members.get(m.id)?.c === c ? members.get(m.id) : null;
    if (hostRec && hostRec.c === c) { hostByeAt = Date.now(); if (!hostGoneSince) hostGoneSince = Date.now(); }
    const nm = known ? known.n : cleanName(m.n);
    const t = leaveTimers.get(c);
    if (t) { clearTimeout(t); leaveTimers.delete(c); }
    if (known) members.delete(m.id);
    dropGhost(c);
    if (!deviceOnline(c) && Date.now() - (kickedAt.get(c) || 0) >= 15000) {
      if (m.x) sysMsg(nm + ' kilépett', 'pres:' + c);
      else leaveTimers.set(c, setTimeout(() => { leaveTimers.delete(c); if (!deviceOnline(c)) sysMsg(nm + ' kilépett', 'pres:' + c); }, 5000));
    }
    renderMembers();
  }

  let roomVidC = '', roomVidAt = 0;
  function noteRoomVideoFrom(m, v) {
    if (m.c === roomVidC && m.at < roomVidAt) return;
    roomVidC = m.c; roomVidAt = m.at;
    noteRoomVideo(v, clean(m.vt || '', TITLE_MAX));
  }
  function noteRoomVideo(v, title) {
    const id = vidId(v);
    if (!room || !id || !videoPath(v)) return;
    const key = 'tcwt_rv_' + room, prev = sess.get(key);
    if (prev === id) return;
    sess.set(key, id);
    if (prev) sysMsg(VIDEO_MSG + (title || 'videó'), 'video', id, v);
  }
  const lastAt = new Map();
  function flushStateWait() {
    const w = stateWait;
    stateWait = null;
    if (w) onState(w.m, w.retained);
  }
  function onState(m, retained) {
    if (!okVer(m.at)) return;
    if (!hostRec && !hostConfirmed) { if (!stateWait || m.at >= stateWait.m.at) stateWait = { m, retained }; return; }
    if (typeof m.id === 'string') {
      const k = m._s + '/' + m.id;
      if (m.at <= (lastAt.get(k) || 0)) return;
      if (lastAt.size > 300) lastAt.clear();
      lastAt.set(k, m.at);
    }
    const v = videoPath(m.v);
    const fromHost = !hostRec || m.c === hostRec.c;
    if (!fromHost && roomV && !sameVideo(v, roomV)) return;
    if (!fromHost && locked && !retained) return;
    stateSeen = true;
    noteRoomClock(m, v, retained);
    const lead = isLead();
    if (fromHost) noteRoomVideoFrom(m, v);
    if (isHost && v && (!roomV || (sameVideo(v, roomV) && !roomVT))) { roomV = v; roomVT = clean(m.vt || '', TITLE_MAX); }
    if (!isHost) {
      const known = videoPath(sess.get('tcwt_hv'));
      const prevV = roomV;
      roomV = v;
      roomVT = clean(m.vt || '', TITLE_MAX);
      if (lead) {
        if (v) { sess.set('tcwt_hv', v); sess.set('tcwt_hvt', roomVT); } else sess.del('tcwt_hv');
        if (v && !sameVideo(v, known) && !sameVideo(v, VPATH)) { goTo(v); return; }
      } else if (document.hidden && v && prevV && !sameVideo(v, prevV) && VPATH && sameVideo(VPATH, prevV) && !retained) { goTo(v); return; }
      renderMembers();
    }
    if (VPATH && sameVideo(v, VPATH) && sess.get('tcwt_went') === vidId(VPATH)) sess.del('tcwt_went');
    if (VPATH && sameVideo(v, VPATH) && okTime(m.t)) {
      const run = !!m.p && !m.w;
      lastState = { p: run, t: m.t, rx: Date.now(), r: okRate(m.r) ? m.r : 1,
        lag: retained && run ? Math.min(Math.max((Date.now() - m.at) / 1000, 0), 6 * 3600) * (okRate(m.r) ? m.r : 1) : 0 };
      if (!lead) return;
      m._rx = Date.now();
      apply(m, retained);
      if (retained && !isHost) setTimeout(requestSync, 100);
    }
  }

  let lockAt = 0;
  function setLock(on) {
    if (!isHost || Date.now() - lockAt < 1500) return;
    lockAt = Date.now();
    lockBtn.disabled = true;
    setTimeout(() => { lockBtn.disabled = false; }, 1500);
    locked = !!on;
    lockV = nextVer(lockV);
    sess.set('tcwt_lock_' + room, locked ? '1' : '0');
    sess.set('tcwt_lockv_' + room, String(lockV));
    publish('cfg', cfgMsg(), true);
    sysMsg(locked ? 'Beállítottad: csak a host kontrollál 🔒' : 'Beállítottad: mindenki kontrollálhat 🔓', 'lock');
    renderMembers();
  }
  const cfgMsg = () => ({ id: sid, c: cid, lock: locked, fs: fileMode || undefined, v: lockV });
  const FILE_MODES = ['mindenki küldhet fájlokat 📎', 'csak a host küldhet fájlokat 📎', 'a fájlküldés ki van kapcsolva 🚫'];
  let fmodeAt = 0;
  function setFileMode(mode) {
    if (!isHost || Date.now() - fmodeAt < 1000) return;
    fmodeAt = Date.now();
    fileMode = mode;
    lockV = nextVer(lockV);
    sess.set('tcwt_fmode_' + room, String(fileMode));
    sess.set('tcwt_lockv_' + room, String(lockV));
    publish('cfg', cfgMsg(), true);
    sysMsg('Beállítottad: ' + FILE_MODES[fileMode], 'lock');
    renderMembers(); paintAttAllowed();
  }
  function onCfg(m) {
    if (!m || typeof m.lock !== 'boolean' || !okVer(m.v)) return;
    if (!hostRec || m._s !== hostRec.c) { waitAuth('cfg', m); return; }
    if (m.v < lockV) return;
    lockV = m.v;
    sess.set('tcwt_lockv_' + room, String(lockV));
    const fs = m.fs === 1 || m.fs === 2 ? m.fs : 0;
    const who = hostRec && hostRec.n ? '👑 ' + cleanName(hostRec.n) + ' beállította: ' : '';
    if (fs !== fileMode) {
      fileMode = fs;
      sess.set('tcwt_fmode_' + room, String(fileMode));
      if (stateSeen) sysMsg((who || 'A host beállította: ') + FILE_MODES[fileMode], 'lock');
      paintAttAllowed();
    }
    if (m.lock === locked) { renderMembers(); return; }
    locked = m.lock;
    sess.set('tcwt_lock_' + room, locked ? '1' : '0');
    if (stateSeen) sysMsg(who + (locked ? (who ? 'csak' : 'Csak') + ' a host kontrollál 🔒' : (who ? 'mindenki' : 'Mindenki') + ' kontrollálhat 🔓'), 'lock');
    renderMembers();
  }
  const Q_MAX = 30, QUEUE_SINCE = '1.4';
  let queue = [], qV = 0, qId = '';
  function qItem(x) {
    if (!x || typeof x !== 'object') return null;
    const id = typeof x.id === 'string' && /^\d{1,10}$/.test(x.id) ? x.id : null;
    if (!id) return null;
    const p = videoPath(x.p);
    const it = { id, p: p && vidId(p) === id ? p : '/video/' + id, t: clean(x.t || 'Videó', TITLE_MAX), d: okTime(x.d) ? Math.round(x.d) : 0, by: x.by ? cleanName(x.by) : '' };
    if (okTime(x.s) && x.s >= 1 && x.s < 86400) it.s = Math.floor(x.s);
    if (x.a18 === true || x.a18 === 1) it.a18 = 1;
    return it;
  }
  function openQueued(it) {
    if (it.s) { sess.set('tcwt_tq', it.id); sess.set('tcwt_qs', JSON.stringify({ id: it.id, s: it.s })); }
    location.href = location.origin + it.p + (it.s ? '?t=' + it.s : '');
  }
  const inQueue = id => queue.some(x => x.id === id);
  function saveQueue() { if (room) sess.set('tcwt_q_' + room, JSON.stringify({ v: qV, o: qId, list: queue })); }
  function loadQueue(code) {
    const o = readSessJSON('tcwt_q_' + code);
    queue = o && Array.isArray(o.list) ? o.list.map(qItem).filter(Boolean).slice(0, Q_MAX) : [];
    qV = o && okVer(o.v) ? o.v : 0;
    qId = o && typeof o.o === 'string' ? o.o.slice(0, 20) : '';
  }
  const queueMsg = () => ({ id: sid, c: cid, list: queue, v: qV, o: qId || sid });
  let qFixTimer = null;
  const QP_MAX = 10;
  let qPend = [];
  const pendKey = () => 'tcwt_qp_' + room;
  function loadPend() {
    let a = null;
    try { a = JSON.parse(store.get(pendKey()) || 'null'); } catch (e) {}
    qPend = Array.isArray(a) ? a.map(p => p && { it: qItem(p.it), n: cleanName(p.n), c: typeof p.c === 'string' ? p.c.slice(0, 20) : '', at: +p.at || 0 }).filter(p => p && p.it).slice(0, QP_MAX) : [];
  }
  function savePend() { if (room) { if (qPend.length) store.set(pendKey(), JSON.stringify(qPend)); else store.del(pendKey()); } renderMembers(); }
  addEventListener('storage', e => { if (room && e.key === pendKey()) { loadPend(); renderMembers(); } });
  function qDecide(id, yes) {
    if (!canEditQ()) return;
    loadPend();
    const p = qPend.find(x => x.it.id === id);
    if (!p) return;
    qPend = qPend.filter(x => x !== p);
    savePend();
    const added = yes && qAddLocal(p.it);
    if (added) sysMsg('➕ ' + p.n + ' hozzáadta: ' + p.it.t);
    publish('m', { id: sid, c: cid, k: yes && added ? 'qacc' : 'qrej', n: p.n, to: p.c, t: p.it.t, ts: Date.now(), q: rand(8) });
  }
  function onQDecision(m, s) {
    if (!fresh(m) || !hostRec || s !== hostRec.c) return;
    const t = clean(m.t || '', TITLE_MAX);
    if (m.k === 'qacc') sysMsg('➕ ' + cleanName(m.n) + ' hozzáadta: ' + t);
    if (m.to === cid) showToast([icon(m.k === 'qacc' ? 'check-lg' : 'x-lg'), h('span', { text: m.k === 'qacc' ? ' A host jóváhagyta: ' + cut(t, 40) : ' A host nem fogadta el: ' + cut(t, 40) })], 3000, '');
  }
  const canEditQ = () => !!room && (isHost || !!(hostConfirmed && hostRec && hostRec.c === cid));
  function publishQueue() {
    if (!canEditQ()) return;
    qV = nextVer(qV); qId = sid;
    saveQueue();
    publish('q', queueMsg(), true);
    renderMembers();
  }
  function onQueue(m) {
    if (!m || !Array.isArray(m.list) || m.list.length > Q_MAX || !okVer(m.v)) return;
    if (!hostRec || m._s !== hostRec.c) { waitAuth('q', m); return; }
    const oid = typeof m.o === 'string' ? m.o.slice(0, 20) : String(m.id || '').slice(0, 20);
    const list = m.list.map(qItem).filter(Boolean);
    if (m.v < qV || (m.v === qV && oid < qId)) {
      if (JSON.stringify(list) === JSON.stringify(queue)) return;
      if (canEditQ() && !qFixTimer) qFixTimer = setTimeout(() => { qFixTimer = null; if (canEditQ() && qV) publish('q', queueMsg(), true); }, 700);
      return;
    }
    qV = m.v; qId = oid;
    queue = list;
    saveQueue();
    renderMembers();
  }
  function qAddLocal(it) {
    if (!it || inQueue(it.id) || queue.length >= Q_MAX) return false;
    queue.push(it);
    publishQueue();
    return true;
  }
  function qRemove(id) { if (!canEditQ()) return; queue = queue.filter(x => x.id !== id); publishQueue(); }
  function qMove(id, to) {
    const i = queue.findIndex(x => x.id === id);
    if (!canEditQ() || i < 0) return;
    to = Math.max(0, Math.min(queue.length - 1, to));
    if (to === i) return;
    const [it] = queue.splice(i, 1);
    queue.splice(to, 0, it);
    publishQueue();
  }
  const qUp = id => qMove(id, queue.findIndex(x => x.id === id) - 1);
  const qDown = id => qMove(id, queue.findIndex(x => x.id === id) + 1);
  function qPlay(id) {
    const it = queue.find(x => x.id === id);
    if (!canEditQ() || !it) return;
    if (!isHost) claimLead(true);
    markNav();
    openQueued(it);
  }
  function suggest(it) {
    if (!room || !it) return false;
    if (canEditQ()) {
      const ok = qAddLocal(Object.assign({}, it, { by: shown() }));
      showToast([icon(ok ? 'check-lg' : 'exclamation-circle'), h('span', { text: ok ? ' Listára téve' : (queue.length >= Q_MAX ? ' Megtelt a lista' : ' Már a listán van') })], 1600, '');
      return ok;
    }
    const why = inQueue(it.id) ? 'Már a listán van' : queue.length >= Q_MAX ? 'Megtelt a lista' : '';
    if (why) { showToast([icon('exclamation-circle'), h('span', { text: ' ' + why })], 1600, ''); return false; }
    const hm = hostRec && [...members.values()].find(x => x.c === hostRec.c && !x.ghost);
    if (hm && newerVer(QUEUE_SINCE, hm.sv || '0')) {
      showToast([icon('exclamation-circle'), h('span', { text: ' A hostnál régebbi Trash2Gether fut, még nem kezeli a listát' })], 3000, '');
      return false;
    }
    publish('m', { id: sid, c: cid, k: 'qadd', n: shown(), ts: Date.now(), q: rand(8), it: { id: it.id, p: it.p, t: it.t, d: it.d, s: it.s, a18: it.a18 } });
    showToast([icon('check-lg'), h('span', { text: locked ? ' Elküldve a hostnak jóváhagyásra' : ' Listára téve' })], locked ? 2400 : 1600, '');
    return true;
  }
  const sugRate = new Map();
  function onSuggest(m, s) {
    if (!fresh(m)) return;
    const now = Date.now(), times = (sugRate.get(s) || []).filter(t => now - t < 30000);
    if (times.length >= 5) return;
    times.push(now); sugRate.set(s, times);
    if (sugRate.size > 200) sugRate.clear();
    const it = qItem(Object.assign({}, m.it, { by: m.n }));
    if (!it) return;
    if (inQueue(it.id) || queue.length >= Q_MAX) return;
    if (locked) {
      if (isHost) {
        loadPend();
        if (qPend.some(x => x.it.id === it.id) || qPend.length >= QP_MAX) return;
        qPend.push({ it, n: cleanName(m.n), c: s, at: Date.now() });
        savePend();
        showToast([icon('plus-lg'), h('span', { text: ' ' + cut(cleanName(m.n), 20) + ' hozzá szeretné adni: ' + cut(it.t, 40) })], 4000, '');
      }
      return;
    }
    sysMsg('➕ ' + cleanName(m.n) + ' hozzáadta: ' + it.t);
    if (isHost) qAddLocal(it);
  }
  function qNext() {
    const cur = vidId(roomV || VPATH), i = cur ? queue.findIndex(x => x.id === cur) : -1;
    return i >= 0 ? queue[i + 1] || null : queue.find(x => x.id !== cur) || null;
  }

  function revertToHost() {
    if (!lastState || !VPATH || !sameVideo(VPATH, roomV)) return;
    apply({ t: expectedPos(), p: lastState.p, r: lastState.r, b: 1, local: 1 }, false);
    lockToast();
  }

  function okTime(t) { return typeof t === 'number' && isFinite(t) && t >= 0 && t < 1e7; }
  let rtt = 0;
  const pingSent = new Map();
  function trackPing() {
    const q = rand(6);
    if (pingSent.size > 30) pingSent.clear();
    pingSent.set(q, performance.now());
    return q;
  }
  function gotPing(q) {
    const t0 = pingSent.get(q);
    if (t0 == null) return;
    pingSent.delete(q);
    const d = Math.min(Math.max(performance.now() - t0, 0), 3000);
    rtt = rtt ? rtt * 0.7 + d * 0.3 : d;
  }
  function sendPing() { if (room && client && client.connected) publish('m', { id: sid, k: 'ping', q: trackPing() }); }
  setInterval(sendPing, 20000);

  let rateTimer = null, nudging = false, baseRate = 1, ownRateAt = 0, ownRate = 0;
  const setRate = (v, x) => {
    ownRateAt = performance.now();
    ownRate = x;
    v.playbackRate = x;
    const sb = !nudging && document.querySelector('.speed-btn');
    const tn = sb && [...sb.childNodes].find(n => n.nodeType === 3 && /\d\s*x/i.test(n.nodeValue));
    if (tn) tn.nodeValue = tn.nodeValue.replace(/[\d.]+\s*x/i, (Math.round(x * 100) / 100) + 'x');
  };
  const okRate = r => typeof r === 'number' && isFinite(r) && r >= 0.25 && r <= 4;
  function resetRate() {
    clearTimeout(rateTimer);
    if (!nudging) return;
    nudging = false;
    const v = getVideo();
    if (v) setRate(v, baseRate);
  }
  function nudge(v, drift, strong) {
    if (!nudging && Math.abs(v.playbackRate - baseRate) > 0.001) return;
    nudging = true;
    const k = strong ? 0.25 : Math.abs(drift) < 0.6 ? 0.07 : 0.12;
    setRate(v, baseRate * (drift > 0 ? 1 + k : 1 - k));
    clearTimeout(rateTimer);
    rateTimer = setTimeout(resetRate, Math.min(Math.abs(drift) / (k * baseRate) * 1000, strong ? 25000 : 10000));
  }
  function aheadOf(v) {
    try { const b = v.buffered, t = v.currentTime; if (!b || typeof b.length !== 'number' || (!b.length && v.readyState >= 3)) return Infinity; for (let i = 0; i < b.length; i++) if (b.start(i) <= t + 0.05 && b.end(i) >= t) return b.end(i) - t; } catch (e) {}
    return 0;
  }
  function buffered(v, t, ahead) {
    try {
      const b = v.buffered;
      if (!b || typeof b.length !== 'number' || (!b.length && v.readyState >= 3)) return true;
      for (let i = 0; i < b.length; i++) if (b.start(i) <= t + 0.05 && (b.end(i) >= t + ahead || (v.duration && b.end(i) >= v.duration - 0.3))) return true;
    } catch (e) {}
    return false;
  }
  function setBaseRate(v, rate) {
    if (Math.abs(rate - baseRate) < 0.001) return;
    baseRate = rate;
    if (!nudging) setRate(v, rate);
  }
  let seekT0 = 0, seekLat = 0, precise = true;
  const CATCHUP_MAX = 6;
  let blindT0 = 0, bufLat = 0;
  setTimeout(() => { precise = false; }, 20000);
  function seekTo(v, t) {
    expectEv('seek');
    seekT0 = performance.now();
    v.currentTime = t;
  }
  function expectedPos() {
    const age = Date.now() - lastState.rx;
    if (!lastState.p) return lastState.t;
    return lastState.t + lastState.lag + (age + (lastState.lag ? 0 : Math.min(rtt, 1500))) / 1000 * (lastState.r || 1);
  }

  let stalled = false, stallTimer = null, holdShown = false, lastLocal = 0, progT = -1, progAt = 0;
  function frozenInBackground(v) {
    if (v.currentTime !== progT) { progT = v.currentTime; progAt = Date.now(); return false; }
    return document.hidden && Date.now() - progAt > 1500;
  }
  function localSync() {
    if (isHost || !room || !isLead() || !lastState || !lastState.p || !VPATH || !sameVideo(VPATH, roomV)) return;
    const v = getVideo();
    if (!v || v !== hooked || v.paused || v.seeking || v.readyState < 3 || expect.seek || pending || frozenInBackground(v)) return;
    if (Date.now() - lastLocal < 2500 || Date.now() - lastState.rx > 5 * 60000) return;
    apply({ t: expectedPos(), p: true, r: lastState.r, b: 1, local: 1 }, false);
  }

  function apply(m, retained) {
    if (!okTime(m.t)) return;
    if (m._rx == null) m._rx = Date.now();
    const v = getVideo();
    if (!v) { pending = { m, retained }; return; }
    if (v !== hooked) { pending = { m, retained }; hook(); return; }
    if (v.readyState < 1) {
      pending = { m, retained };
      if (!metaWait) {
        metaWait = true;
        v.addEventListener('loadedmetadata', () => { metaWait = false; const p = pending; pending = null; if (p) apply(p.m, p.retained); }, { once: true });
      }
      return;
    }
    const rate = okRate(m.r) ? m.r : 1;
    setBaseRate(v, rate);
    const run = !!m.p && !m.w;
    if (m.w && !m.local) { setActivity('⏳ ' + clean(m.n) + ' videója tölt, várunk…'); holdShown = true; }
    else if (holdShown && run) { holdShown = false; setActivity(''); }
    let t = m.t;
    if (run && retained && typeof m.at === 'number' && isFinite(m.at)) t += Math.min(Math.max((Date.now() - m.at) / 1000, 0), 6 * 3600) * rate;
    else if (run && !m.local) t += (Math.min(rtt, 1500) + Math.min(Date.now() - m._rx, 60000)) / 1000 * rate;
    if (v.duration && t > v.duration - 0.25) t = Math.max(0, v.duration - 0.25);
    if (!run) {
      resetRate();
      if (!v.paused) { expectEv('pause'); v.pause(); }
      if (Math.abs(t - v.currentTime) > 0.05) seekTo(v, t);
    } else {
      const drift = t - v.currentTime;
      const waiting = (!v.paused && !v.seeking && v.readyState < 3) || (v.seeking && !(seekT0 && performance.now() - seekT0 > 20000));
      if (!waiting) {
        if (Math.abs(drift) > (precise ? PRECISE_DRIFT : HARD_DRIFT)) {
          const dur = v.duration ? Math.max(0, v.duration - 0.25) : Infinity;
          const target = Math.min(t + (seekLat || 0.3) * rate, dur);
          if (blindT0 && v.seeking) bufLat = Math.max(bufLat, (performance.now() - blindT0) / 1000);
          if (buffered(v, target, 1.5)) { resetRate(); seekTo(v, target); }
          else if (Math.abs(drift) <= CATCHUP_MAX && !precise) nudge(v, drift, drift < 0 || aheadOf(v) >= 4);
          else {
            resetRate(); blindT0 = performance.now();
            seekTo(v, Math.min(t + ((seekLat || 0.3) + Math.min(Math.max(bufLat, 1), 10)) * rate, dur));
          }
        }
        else if (precise && !retained && !m.local) precise = false;
        else if (!v.paused && Math.abs(drift) > SOFT_DRIFT) { if (isHost) { if (!m.b && Math.abs(drift) > 0.3) seekTo(v, t); } else nudge(v, drift); }
      }
      if (v.paused) playSafe(v);
    }
    if (!retained && !m.b && typeof m.a === 'string') showAction(m);
  }

  function setMuted(v, on) {
    v.muted = on;
    const mb = document.querySelector('.video-container .mute-btn');
    if (!mb) return;
    mb.classList.toggle('muted', on);
    const tip = mb.querySelector('.tooltip');
    if (tip) tip.textContent = on ? 'Némítás feloldása (m)' : 'Némítás (m)';
  }
  let tapMode = 'play';
  function playSafe(v) {
    expectEv('play');
    const p = v.play();
    if (!p || !p.catch) return;
    p.catch(err => {
      expect.play = 0;
      if (!err || err.name !== 'NotAllowedError') return;
      if (!v.muted) {
        setMuted(v, true);
        expectEv('play');
        v.play().then(() => needTap('unmute'), () => { expect.play = 0; needTap('play'); });
      } else needTap('play');
    });
  }
  function requestSync() {
    if (!isHost && room && VPATH && roomV && sameVideo(VPATH, roomV)) publish('m', { id: sid, c: cid, k: 'syncreq' });
  }
  let syncAnswered = 0;
  function onSyncReq() {
    if (!isHost || Date.now() - syncAnswered < 1000) return;
    syncAnswered = Date.now();
    sendState(true);
  }

  let pendingAct = null, lastTime = 0, seekFrom = null, autoTimer = null, scrubPaused = false;
  const PAGE_T0 = Date.now();
  const userClick = () => { const ua = navigator.userActivation; return !ua || typeof ua.isActive !== 'boolean' || ua.isActive; };
  function holdFollower() {
    const v = hooked;
    if (!room || !v || v.paused || navigating || isLead()) return;
    if (!(VPATH && roomV && sameVideo(VPATH, roomV))) return;
    expectEv('pause'); v.pause();
  }
  setInterval(holdFollower, 1000);
  function autoEvent() {
    const ua = navigator.userActivation;
    const noClick = ua && typeof ua.isActive === 'boolean' ? !ua.isActive : null;
    if (Date.now() - PAGE_T0 < 15000) return noClick === null ? !stateSeen : noClick;
    return noClick === true && Date.now() - shownAt < 1500;
  }
  const scrubbing = () => { const vc = hooked && hooked.closest('.video-container'); return !!(vc && vc.classList.contains('scrubbing')); };
  let endResumeChecked = false;
  function fixEndResume(v) {
    if (endResumeChecked || URL_T || !(resumeAt > 0)) return;
    const check = () => {
      if (endResumeChecked || !(v.duration >= 240)) return;
      endResumeChecked = true;
      if (resumeAt < v.duration - 2) return;
      try { localStorage.setItem(RESUME_KEY, '0'); } catch (e) {}
      if (v.currentTime < v.duration - 2.5) return;
      const wasEnded = v.ended;
      seekTo(v, 0);
      if (wasEnded && (!room || isHost)) playSafe(v);
    };
    if (v.readyState >= 1) check(); else v.addEventListener('loadedmetadata', () => setTimeout(check, 0), { once: true });
  }
  function hook() {
    const v = getVideo();
    if (!v || v === hooked) return;
    hooked = v;
    setTimeout(holdFollower, 0);
    addMenuItem();
    fixEndResume(v);
    v.addEventListener('timeupdate', () => { if (!v.seeking) lastTime = v.currentTime; });
    let metaAt = -1e9, siteSeek = false;
    v.addEventListener('loadedmetadata', () => { metaAt = performance.now(); });
    v.addEventListener('seeking', () => {
      if (!expect.seek && performance.now() - metaAt < 500) siteSeek = true;
      if (!expect.seek && seekFrom == null) seekFrom = lastTime;
    });
    ['play', 'pause', 'seeked'].forEach(ev => v.addEventListener(ev, () => {
      if (ev === 'seeked' && consume('seek')) {
        seekFrom = null; lastTime = v.currentTime;
        if (seekT0) { const d = Math.min((performance.now() - seekT0) / 1000, 3); seekLat = seekLat ? seekLat * 0.7 + d * 0.3 : d; seekT0 = 0; }
        return;
      }
      if ((ev === 'play' && consume('play')) || (ev === 'pause' && consume('pause'))) return;
      if (!room) { if (ev === 'seeked') { seekFrom = null; lastTime = v.currentTime; } return; }
      const onRoomVideo = !!(VPATH && roomV && sameVideo(VPATH, roomV));
      if (ev === 'pause' && v.ended && !isHost) { seekFrom = null; lastTime = v.currentTime; return; }
      if (ev === 'seeked' && !isHost && v.loop && seekFrom != null && v.duration && seekFrom > v.duration - 1.5 && v.currentTime < 1) {
        seekFrom = null; lastTime = v.currentTime;
        if (lastState && onRoomVideo && isLead()) apply({ t: expectedPos(), p: lastState.p, r: lastState.r, b: 1, local: 1 }, false);
        return;
      }
      const bySite = ev === 'seeked' && siteSeek;
      if (ev === 'seeked') siteSeek = false;
      if (bySite || autoEvent()) {
        seekFrom = null; lastTime = v.currentTime;
        if (!isLead()) {
          if (ev === 'play' && onRoomVideo) { expectEv('pause'); v.pause(); }
          else if (ev === 'play' && VPATH && hostDevice() && !askDismissed && askEl.hidden) {
            askEl.hidden = false; updateStatus();
            if (!panelOpen) showToast([icon('broadcast'), h('span', { text: ' Megmutathatod a szobának – nyisd meg a panelt' })], 4000, '');
          }
          return;
        }
        clearTimeout(autoTimer);
        autoTimer = setTimeout(() => {
          if (!room || !isLead()) return;
          if (isHost) sendState(true);
          else if (lastState && onRoomVideo) apply({ t: expectedPos(), p: lastState.p, r: lastState.r, b: 1, local: 1 }, false);
        }, 400);
        return;
      }
      lastLocal = Date.now();
      if (!isLead()) {
        seekFrom = null; lastTime = v.currentTime;
        if (ev === 'play' && onRoomVideo) { if (userClick()) takeOver(true); else { expectEv('pause'); v.pause(); } }
        else if (ev === 'play' && VPATH && hostDevice() && !askDismissed) { askEl.hidden = false; updateStatus(); togglePanel(true); }
        return;
      }
      if (scrubbing()) { if (ev === 'pause') scrubPaused = true; return; }
      if (!client || !client.connected) { seekFrom = null; lastTime = v.currentTime; pendingAct = null; return; }
      if (locked && !isHost) { seekFrom = null; clearTimeout(sendTimer); sendTimer = setTimeout(revertToHost, 100); return; }
      if (ev === 'seeked') {
        const from = seekFrom; seekFrom = null; lastTime = v.currentTime;
        const start = pendingAct && pendingAct.a === 'seek' ? pendingAct.f : from;
        if (start != null && Math.abs(v.currentTime - start) >= 1) pendingAct = { a: 'seek', f: start };
      } else if (ev === 'play' && scrubPaused) {
        scrubPaused = false;
        clearTimeout(sendTimer);
        sendTimer = setTimeout(() => sendState(false), 160);
        return;
      } else if (!(pendingAct && pendingAct.a === 'seek')) {
        pendingAct = ev === 'pause' && v.ended ? null : { a: ev };
      }
      if (ev === 'seeked') scrubPaused = false;
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => sendState(false), ev === 'seeked' ? 150 : ev === 'pause' ? 0 : 40);
    }));
    v.addEventListener('waiting', () => {
      if (!room || !isHost) return;
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        if (room && isHost && !v.paused && v.readyState < 3 && !stalled) { stalled = true; sendState(false); }
      }, 700);
    });
    v.addEventListener('playing', () => {
      if (blindT0) { const d = Math.min((performance.now() - blindT0) / 1000, 15); bufLat = bufLat ? bufLat * 0.5 + d * 0.5 : d; blindT0 = 0; }
      clearTimeout(stallTimer);
      if (stalled) { stalled = false; if (isHost && room) sendState(false); }
      else if (!isHost && room) setTimeout(localSync, 300);
    });
    v.addEventListener('pause', () => { clearTimeout(stallTimer); if (stalled) { stalled = false; } });
    v.addEventListener('volumechange', () => {
      if (!v.muted && tapMode === 'unmute' && tapBtn.style.display !== 'none') { tapBtn.style.display = 'none'; setActivity(''); }
    });
    v.addEventListener('ratechange', () => {
      if ((performance.now() - ownRateAt < 500 && Math.abs(v.playbackRate - ownRate) < 0.0005) || !okRate(v.playbackRate)) return;
      const wasNudging = nudging;
      clearTimeout(rateTimer); nudging = false;
      if (room && !isHost && locked) { if (lastState) setRate(v, baseRate); return; }
      if (wasNudging) { baseRate = baseRate + 0.25 > 2 ? 0.25 : baseRate + 0.25; setRate(v, baseRate); }
      else baseRate = v.playbackRate;
      if (!room) return;
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => sendState(false), 120);
    });
    if (pending) { const p = pending; pending = null; apply(p.m, p.retained); }
  }
  setInterval(() => {
    hook();
    if (room && hooked && hooked.preload !== 'auto') { try { hooked.preload = 'auto'; } catch (e) {} }
    localSync();
  }, 1000);
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    navigating = false; leaving = false;
    const cur = validCode(sess.get('tcwt_room') || '') ? sess.get('tcwt_room') : '';
    if (cur) { connect(cur); renderMembers(); return; }
    if (room) dropRoomLocal();
  });
  function dropRoomLocal() {
    if (room) dropRoomFiles(room);
    if (client) { const c = client; client = null; try { c.end(true); } catch (e) {} }
    resetRoomState();
    room = ''; roomV = null; roomVT = '';
    chatLog = []; seenIds.clear();
    msgsEl.replaceChildren(emptyEl);
    unread = 0; updateBadge();
    setLive(false);
  }
  setTimeout(() => { if (room) { announce(); renderMembers(); } }, 2500);
  setInterval(() => {
    const v = getVideo();
    if (isHost && room && v && !v.paused) sendState(true);
  }, BEAT_MS);

  let roomClock = null;
  function noteRoomClock(m, v, retained) {
    if (!v || !okTime(m.t)) return;
    const run = !!m.p && !m.w;
    const age = retained ? Date.now() - m.at : 0;
    if (run && !(age >= 0 && age < 60000)) { roomClock = null; return; }
    roomClock = { v, t: m.t, run, r: okRate(m.r) ? m.r : 1, rx: Date.now() - age };
  }
  function roomTime(v) {
    const c = roomClock;
    if (!c || !sameVideo(c.v, v)) return null;
    if (!c.run) return c.t;
    const age = (Date.now() - c.rx) / 1000;
    return age < 60 ? c.t + (age + 1) * c.r : null;
  }
  function openVideo(p) {
    const t = roomTime(p);
    if (okTime(t)) sess.set('tcwt_tq', vidId(p));
    location.href = location.origin + p + (okTime(t) ? '?t=' + Math.round(t * 10) / 10 : '');
  }
  function goTo(path) {
    const p = videoPath(path);
    if (navigating || !p || sameVideo(p, location.pathname)) return;
    navigating = true;
    setActivity('Váltás a host videójára…');
    announce(45000);
    sess.set('tcwt_went', vidId(p));
    setTimeout(() => openVideo(p), 200);
  }

  function unlock() {
    hook();
    const v = getVideo();
    if (!v || !v.paused || v.ended || v !== hooked) return;
    expectEv('play');
    const t0 = performance.now();
    const p = v.play();
    if (p?.then) p.then(() => {
      if (performance.now() - t0 > 1500 || (room && lastState && lastState.p) || v.paused) return;
      expectEv('pause'); v.pause();
    }, () => { expect.play = 0; });
  }

  function createRoom() {
    if (!name) { askName(); return; }
    unlock();
    const code = newCode();
    store.set('tcwt_host_' + code, '1');
    connect(code).then(() => { if (room === code && client) setHost(cid, shown(), tabId, true); });
  }
  const CODE_ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => CODE_ABC[b % CODE_ABC.length]).join('');
  const CODE_LEN = 8;
  const codeChars = s => String(s || '').toLowerCase().split('').filter(ch => CODE_ABC.includes(ch)).join('');
  const validCode = c => typeof c === 'string' && c.length === CODE_LEN && codeChars(c) === c;
  function roomExists(code) {
    return new Promise(resolve => {
      let done = false, c = null, keys = null, online = false, grace = null, settle = null, found = false, foundOld = false;
      const finish = v => {
        if (done) return;
        done = true; clearTimeout(to); clearTimeout(grace); clearTimeout(settle);
        try { c.end(true); } catch (e) {}
        if (v === false || v === 'old') { store.del('tcwt_k_' + code); keyJobs.delete(code); }
        resolve(v);
      };
      let hostC = null, banMsg = null;
      const votesP = new Map();
      const verdict = () => {
        if (!hostC || !banMsg || banMsg._s !== hostC || !Array.isArray(banMsg.list)) return true;
        const all = [...votesP.values()], forHost = all.filter(x => x === hostC).length;
        if (forHost * 2 < all.length) return true;
        return banMsg.list.some(b => b && typeof b.c === 'string' &&
          banHit({ c: b.c.slice(0, 20), acc: typeof b.acc === 'string' ? cleanName(b.acc) : null }, cid, acct ? acct.name : '', !!acct)) ? 'banned' : true;
      };
      const to = setTimeout(() => finish(found ? verdict() : null), 8000);
      const probe = () => {
        if (done || !keys || !online) return;
        const base = PREFIX + keys.topic + '/', oldBase = OLD_PREFIX + keys.topic + '/';
        c.on('message', async (topic, buf) => {
          if (done || !buf || !buf.length || buf.length > 400000) return;
          if (topic.startsWith(oldBase)) { if (await unseal(buf.toString(), topic.slice(oldBase.length), keys.key) != null) foundOld = true; return; }
          if (!topic.startsWith(base)) return;
          const sub = topic.slice(base.length);
          const txt = await unseal(buf.toString(), sub, keys.key);
          if (txt == null || done) return;
          found = true;
          clearTimeout(grace);
          clearTimeout(settle);
          if (sub === 'host' || sub === 'ban' || sub.startsWith('p/')) {
            const m = await unwire(txt, sub, keys.topic);
            if (done) return;
            if (m && sub === 'host' && typeof m.c === 'string') hostC = m.c.slice(0, 20);
            else if (m && sub === 'ban' && okVer(m.v) && (!banMsg || m.v >= banMsg.v)) banMsg = m;
            else if (m && !m.gone && m.c === m._s) votesP.set(m.c, typeof m.hc === 'string' ? m.hc.slice(0, 20) : null);
          }
          clearTimeout(settle);
          settle = setTimeout(() => finish(verdict()), 250);
        });
        const t0 = performance.now();
        c.subscribe(['ban', 'host', 'state', 'cfg', 'h', 'p/+'].map(x => base + x).concat(['host', 'state', 'p/+'].map(x => oldBase + x)), err => {
          if (err) { finish(null); return; }
          if (!found) grace = setTimeout(() => finish(foundOld ? 'old' : false), Math.min(1500, Math.max(450, (performance.now() - t0) * 1.5 + 300)));
        });
      };
      try {
        c = brokerSet(() => ({ clientId: 'tcwt_q' + rand(10), keepalive: 30, connectTimeout: 7000, clean: true }), false);
      } catch (e) { finish(null); return; }
      c.on('connect', () => { online = true; probe(); });
      c.on('close', () => { if (!online && c.failed) finish(null); });
      deriveRoom(code).then(k => { keys = k; probe(); }, () => finish(null));
    });
  }
  let joining = false;
  async function joinRoom(input) {
    const code = codeChars(input);
    if (joining) return;
    if (!validCode(code)) { note.textContent = 'A kód ' + CODE_LEN + ' karakteres.'; codeField.focus(); return; }
    if (!name) { askName(); return; }
    if (typeof mqtt === 'undefined') { note.textContent = 'Betöltési hiba – frissítsd az oldalt.'; return; }
    unlock();
    joining = true;
    note.textContent = 'Szoba keresése…';
    try { await idReady; } catch (e) { joining = false; note.textContent = 'Ez a böngésző nem támogatott.'; return; }
    let ok = null;
    try { ok = await roomExists(code); } finally { joining = false; }
    if (room) return;
    if (ok === null) { note.textContent = 'Nincs kapcsolat – próbáld újra.'; return; }
    if (ok === 'banned') { note.textContent = 'Ki vagy tiltva ebből a szobából.'; return; }
    if (ok === 'old') { note.textContent = 'Ez a szoba a script régebbi változatával készült – mindenki frissítse a Trash2Gethert.'; return; }
    if (!ok) { note.textContent = 'Nincs ilyen szoba.'; return; }
    note.textContent = '';
    connect(code);
  }
  function leaveRoom(fromOtherTab) {
    if (room && !fromOtherTab && bc) bc.postMessage({ t: 'leave', room });
    if (room && ownLead()) store.del(leadKey());
    leaving = true;
    if (client) {
      const next = isHost ? successor(cid) : null;
      const alone = !members.size;
      publish('p/' + sid, { gone: 1, c: cid }, false);
      if (alone) ['host', 'state', 'cfg', 'q', 'ban', 'h'].forEach(t => clearRetained(t));
      clearRetained('p/' + sid);
      publish('m', { id: sid, k: 'bye', x: 1, c: cid, n: shown(), ts: Date.now(), q: rand(8) });
      const last = next ? publish('host', { id: sid, c: next.c, n: next.n, tab: next.tb || null, ts: nextVer(hostRec && hostRec.ts) }, true) : outChain;
      const c = client; client = null;
      last.then(() => { try { c.end(false); } catch (e) {} });
    }
    const act = readJSON('tcwt_active');
    if (act && act.code === room) store.del('tcwt_active');
    store.del('tcwt_chatlast_' + room);
    ['tcwt_room', 'tcwt_hv', 'tcwt_hvt', 'tcwt_went', 'tcwt_follow'].forEach(k => sess.del(k));
    ['chat', 'prevsid', 'hrec', 'lock', 'lockv', 'fmode', 'q', 'bans', 'k', 'known', 'rv'].forEach(k => sess.del('tcwt_' + k + '_' + room));
    ['k', 'j', 'host', 'qp'].forEach(k => store.del('tcwt_' + k + '_' + room));
    keyJobs.delete(room);
    resetRoomState();
    room = ''; roomV = null; roomVT = ''; navigating = false;
    if (/tcwt=/.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search);
    chatLog = []; seenIds.clear();
    msgsEl.replaceChildren(emptyEl);
    unread = 0; updateBadge();
    setLive(false);
  }

  let shownAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    shownAt = Date.now();
    if (!room) return;
    renderMembers();
    if (client && !client.connected) { client.reconnect(); return; }
    if (!isHost && isLead()) { precise = true; requestSync(); setTimeout(localSync, 400); }
  });

  if (!document.querySelector('link[href*="family=Noto+Sans"]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = FONT_CSS;
    document.head.appendChild(l);
  }

  const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.root{
  --bg:#000000;--s1:#141414;--s2:#282727;--field:#1b0038;--fieldbd:#370072;--bd:#262626;--tx:#efefef;--mu:#8c8c8c;
  --nav:#5d36bc;--nav2:#370072;--navln:#300f3c;--navtx:#ffffff;--navmu:#bbbbbb;--mine:#370072;--hi:#a58bff;--sub:#bebebe;--btn:#2c90ff;--btnh:#5d36bc;--btnsoft:rgba(44,144,255,.14);--sb:rgba(255,255,255,.22);--sbh:rgba(255,255,255,.38);
  --ring:rgba(44,144,255,.55);--sys:#202124;--overlay:rgba(0,0,0,.72);--shadow:0 14px 44px rgba(0,0,0,.65);--r:4px;
  --body:"Noto Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --head:"Noto Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  font:15px/1.4 var(--body);color:var(--tx);letter-spacing:normal;word-spacing:normal;text-transform:none;text-shadow:none;
  text-align:start;text-indent:0;white-space:normal;font-feature-settings:normal;font-kerning:auto;visibility:visible;cursor:auto;
  word-break:normal;overflow-wrap:normal;hyphens:manual;-webkit-text-stroke:0;text-rendering:auto;direction:ltr}
.root.light{
  --bg:#ffffff;--s1:#f6f6f6;--s2:#ececec;--field:#ffffff;--fieldbd:#cfcfcf;--bd:#e0e0e0;--tx:#000000;--mu:#777777;
  --hi:#5d36bc;--sub:#444444;--sys:#f1f1f1;--sb:rgba(0,0,0,.22);--sbh:rgba(0,0,0,.4);--overlay:rgba(20,0,40,.45);--shadow:0 14px 44px rgba(0,0,0,.22)}
.root .panel,.root .epanel,.root .box,.root .bubble,.root .field,.root .input,.root .composer,.root .roomcard{
  transition:background-color .3s,color .3s,border-color .3s}
button{font:inherit;color:inherit;cursor:pointer;border:0}
.bi{display:inline-block;width:1em;height:1em;flex:none;fill:currentColor;vertical-align:-.125em;overflow:visible}
.fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:56px;height:56px;border-radius:6px;
  background:var(--nav);border:1px solid var(--navln);color:#fff;font-size:26px;display:flex;align-items:center;justify-content:center;
  box-shadow:0 6px 18px rgba(0,0,0,.45);z-index:2147483647;transition:background-color .2s,transform .2s}
.fab:hover{transform:translateY(-1px)}
.fab.upd::before{content:"";position:absolute;left:3px;top:3px;width:11px;height:11px;border-radius:50%;background:#a58bff;border:2px solid var(--bg);animation:t2gglow 2s ease-in-out infinite}
.vmsg{display:inline-flex;align-items:center;gap:5px;min-width:0;margin-right:8px;font:500 11.5px/1.2 var(--body);color:var(--sub);
  opacity:0;transform:translateX(6px);transition:opacity .25s,transform .25s;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vmsg.on{opacity:1;transform:none}
.vmsg .bi{font-size:12px;flex:none}
.vmsg span{overflow:hidden;text-overflow:ellipsis}
.vmsg.spin .bi{animation:t2gspin .9s linear infinite}
.vmsg.ok .bi{color:#57a557}.vmsg.err .bi{color:#e34449}.vmsg.new{color:var(--hi)}
@keyframes t2gspin{to{transform:rotate(360deg)}}
.ver.busy{opacity:.75;cursor:progress}
.pfoot{display:flex;justify-content:flex-end;align-items:center;padding:4px 8px 5px;border-top:1px solid var(--bd);background:var(--bg);flex-shrink:0}
.ver{display:inline-flex;align-items:center;gap:4px;font:700 10.5px/1 var(--body);letter-spacing:.3px;color:#fff;cursor:pointer;
  background:var(--nav2);border:1px solid var(--navln);border-radius:3px;padding:3px 8px}
.ver:hover{background:var(--nav)}
.ver .bi{font-size:11px}
.ver.new{background:var(--nav);animation:t2gglow 2s ease-in-out infinite}
@keyframes t2gglow{0%,100%{box-shadow:0 0 0 0 rgba(165,139,255,.65)}50%{box-shadow:0 0 0 5px rgba(165,139,255,0)}}
.fab.live::after{content:"";position:absolute;left:2px;bottom:2px;width:13px;height:13px;border-radius:50%;background:#57a557;border:2px solid var(--bg)}
.badge{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:4px;background:#e34449;
  color:#fff;font-size:12px;font-weight:700;line-height:20px;display:none}
.root.infs .fab{bottom:calc(72px + env(safe-area-inset-bottom))}
@media (min-width:601px){
  .root.infs .dock{bottom:calc(140px + env(safe-area-inset-bottom))}
  .root.infs .panel{max-height:calc(100vh - 166px)}
}
.dock{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:8px;z-index:2147483647}
.dock[hidden]{display:none}
.panel{position:relative;width:var(--pw,380px);min-width:var(--pmin,0px);height:var(--ph,620px);max-width:calc(100vw - 32px);max-height:calc(100vh - 110px);
  display:flex;flex-direction:column;background:var(--bg);border:1px solid var(--navln);border-radius:2px;
  box-shadow:var(--shadow);overflow:hidden}
.rz{position:absolute;z-index:5;touch-action:none}
.rz-l{left:0;top:0;bottom:0;width:7px;cursor:ew-resize}
.rz-r{right:0;top:0;bottom:0;width:7px;cursor:ew-resize}
.rz-t{left:0;right:0;top:0;height:7px;cursor:ns-resize}
.rz-b{left:0;right:0;bottom:0;height:7px;cursor:ns-resize}
.rz-tl,.rz-tr,.rz-bl,.rz-br{width:16px;height:16px;z-index:6}
.rz-tl{left:0;top:0;cursor:nwse-resize}
.rz-br{right:0;bottom:0;cursor:nwse-resize}
.rz-tr{right:0;top:0;cursor:nesw-resize}
.rz-bl{left:0;bottom:0;cursor:nesw-resize}
.rz:hover{background:var(--btnsoft)}
.code-in{text-transform:uppercase;letter-spacing:2px;font-family:ui-monospace,Consolas,monospace}
.dragging,.dragging *{user-select:none!important}
.panel>header{cursor:grab;touch-action:none}
.panel>header button{cursor:pointer}
.panel.moving,.panel.moving *{cursor:grabbing!important}
header{display:flex;align-items:center;gap:8px;flex-shrink:0;padding:9px 8px 9px 12px;background:var(--nav);color:var(--navtx);box-shadow:inset 0 -1px 0 var(--navln)}
.logo{flex:none;--logo-blue:#2c90ff;--logo-pink:#faaafa;--logo-background:#000000}
.conn{display:inline-flex;align-items:center;gap:6px;flex:none;padding:4px 10px;border-radius:4px;
  background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.22);color:#fff;font:600 13px/1.25 var(--body);letter-spacing:.1px;white-space:nowrap}
.conn .ctext{display:grid}
.conn .ctext>span{grid-area:1/1;visibility:hidden}
.conn .ctext>span.on{visibility:visible}
header .x{flex:none;padding:6px 7px}
header .hsp{flex:1 1 0;min-width:0}
.conn .dot{flex:none;width:9px;height:9px}
.conn .dot.ok{box-shadow:0 0 0 2px rgba(87,165,87,.35)}
.conn .dot.warn{box-shadow:0 0 0 2px rgba(251,140,0,.35)}
.logo svg{display:block;height:24px;width:auto}
.x{background:none;font-size:18px;line-height:1;color:var(--btn);padding:6px 8px;border-radius:var(--r)}
header .x,.ehead .x{color:#fff}
header .x:hover,.ehead .x:hover{background:rgba(255,255,255,.15);color:#fff}
header .x.has::after{background:#2c90ff;box-shadow:0 0 0 1.5px var(--nav)}
header .x.on{background:rgba(0,0,0,.22)}
header .x.off{opacity:.5}
.floats{position:fixed;top:0;left:0;right:0;bottom:0;width:auto;height:auto;margin:0;padding:0;border:0;background:transparent;
  color:inherit;overflow:hidden;pointer-events:none;z-index:2147483647}
.float{position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;pointer-events:none;backface-visibility:hidden}
.float img{display:block;width:100%;height:100%;filter:drop-shadow(0 3px 6px rgba(0,0,0,.6))}
.float.css{animation:tcwt-fade 3s ease-out forwards}
@keyframes tcwt-fade{0%{opacity:0;transform:scale(.4)}15%{opacity:1;transform:scale(1.15)}25%{transform:scale(1)}70%{opacity:1}100%{opacity:0;transform:translateY(-60px)}}
.top{padding:12px;display:flex;flex-direction:column;gap:10px;border-bottom:1px solid var(--bd);min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable}
.top:not(.live){flex:1 1 auto}
.top.live{flex:1 1 auto;max-height:none;border-bottom:0;transition:box-shadow .2s}
.top.live.more{box-shadow:inset 0 -14px 12px -12px rgba(0,0,0,.55)}
.top,.msgs,.egrid,.input{scrollbar-width:thin;scrollbar-color:var(--sb) transparent}
.top::-webkit-scrollbar,.msgs::-webkit-scrollbar,.egrid::-webkit-scrollbar,.input::-webkit-scrollbar{width:10px}
.top::-webkit-scrollbar-track,.msgs::-webkit-scrollbar-track,.egrid::-webkit-scrollbar-track,.input::-webkit-scrollbar-track{background:transparent}
.top::-webkit-scrollbar-thumb,.msgs::-webkit-scrollbar-thumb,.egrid::-webkit-scrollbar-thumb,.input::-webkit-scrollbar-thumb{background:var(--sb);border-radius:6px;border:3px solid transparent;background-clip:padding-box}
.top::-webkit-scrollbar-thumb:hover,.msgs::-webkit-scrollbar-thumb:hover,.egrid::-webkit-scrollbar-thumb:hover{background-color:var(--sbh)}
.top>*{flex-shrink:0}
.tabs{display:flex;flex-shrink:0;background:var(--nav2)}
.tab{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;padding:10px 8px;background:none;
  color:var(--navmu);font:600 14.5px/1.2 var(--head);transition:color .15s,box-shadow .15s,background-color .15s}
.tab .bi{font-size:16px}
.tab:hover{color:#fff;background:rgba(255,255,255,.06)}
.tab.on{color:#fff;box-shadow:inset 0 -2px 0 var(--btn)}
.tab:focus-visible{outline:2px solid var(--ring);outline-offset:-2px}
.tab .cnt{min-width:20px;height:20px;padding:0 6px;border-radius:4px;background:#e34449;color:#fff;font:700 12px/20px var(--body);display:none}
.tab .cnt.on{display:inline-block}
.tab .num{font-weight:400;color:inherit;opacity:.75}
.status{display:flex;flex-direction:column;gap:8px;padding:10px 12px 0;flex-shrink:0}
.status[hidden]{display:none}
.box.ask[hidden]{display:none}
.asktxt{font-weight:700;margin-bottom:8px}
.sect{display:flex;flex-direction:column}
.sechead{display:flex;align-items:center;gap:8px;width:100%;background:none;padding:4px 2px 6px;color:var(--sub);
  font:700 14px/1.25 var(--body);letter-spacing:.2px;text-align:left;border-bottom:1px solid var(--bd)}
.sechead:hover{color:var(--btn)}
.sechead .bi{font-size:13px;color:var(--btn);transition:transform .2s}
.sect.collapsed .sechead .bi{transform:rotate(-90deg)}
.secbody{display:flex;flex-direction:column;gap:10px;margin-top:8px}
.secbody>*{flex-shrink:0}
.sect.collapsed .secbody{display:none}
.muted{color:var(--mu);font-size:13px}
.note{color:#e34449;font-size:13px}.note:empty{display:none}
.btn{width:100%;min-height:42px;border-radius:var(--r);background:var(--btn);border:1px solid var(--btn);color:#fff;
  display:flex;align-items:center;justify-content:center;gap:8px;font:600 14.5px/1.2 var(--head);padding:8px 12px;
  transition:background-color .2s,border-color .2s,color .2s}
.btn:hover,.send:hover{background:var(--btnh);border-color:var(--btnh)}
.fab:hover{background:var(--nav2)}
.btn .bi{font-size:17px}
.btn.sec{background:var(--nav2);border-color:var(--nav2);color:#fff}
.btn.sec:hover{background:var(--nav);border-color:var(--nav);color:#fff}
.btn:disabled{opacity:.55;cursor:default}
.row{display:flex;gap:8px}
.row .btn{flex:1}
.field{width:100%;min-height:42px;border-radius:var(--r);border:1px solid var(--fieldbd);background:var(--field);color:var(--tx);padding:8px 12px;font:inherit;font-size:16px}
.field::placeholder{color:#6a6a6a}
.field:focus,.input:focus{outline:2px solid var(--ring);outline-offset:0}
.link{background:none;color:var(--btn);font-size:13px;text-decoration:underline;padding:0;align-self:flex-start}
.link:hover{color:var(--btnh)}
.greet{display:flex;align-items:center;gap:10px;font:700 16px/1.2 var(--head)}
.greet>div{overflow-wrap:anywhere}
.member.ghost{opacity:.6}
.input.slow{animation:tcwt-shake .3s}
@keyframes tcwt-shake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.qsearch{display:flex;gap:6px;margin-bottom:6px}
.qsearch .field{min-height:38px;font-size:14px;padding:6px 10px}
.btn.qbtn{width:auto;min-height:38px;padding:0 12px;flex:none}
.btn.qhere{min-height:36px;font-size:13.5px;margin:0}
.qres{max-height:260px;overflow:auto;border:1px solid var(--bd);border-radius:var(--r);margin-bottom:8px;padding:0 8px}
.qnote{padding:8px 0}
.qrow{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--bd)}
.qrow:last-child{border-bottom:0}
.a18{filter:blur(6px);clip-path:inset(0 round 5px)}
.qthumb{width:64px;height:36px;object-fit:cover;border-radius:0;flex:none;background:var(--s2)}
.qtw{position:relative;flex:none;display:block;width:64px;height:36px;line-height:0}
.wbar{position:absolute;left:0;bottom:0;height:3px;max-width:100%;background:#2c90ff;pointer-events:none;z-index:2}
.qtw .hclip{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;pointer-events:none;background:#000}
.qinfo{min-width:0;flex:1;text-decoration:none;color:inherit}
.qlist .qrow.now{border:2px solid var(--hi);border-radius:4px;padding:6px;margin:4px 0;background:color-mix(in srgb,var(--hi) 10%,transparent)}
.qpend{margin:6px 0 2px;padding:6px 8px 2px;border:1px dashed var(--hi);border-radius:6px;background:color-mix(in srgb,var(--hi) 6%,transparent)}
.qpcap{font:600 12px/1.3 var(--body);color:var(--hi)}
.qpend .qrow{border-bottom:0;padding:4px 0}
.qb.ok{color:#2ecc71}.qb.ok:hover{background:rgba(46,204,113,.16)}
.qb.no{color:#ff5c5c}.qb.no:hover{background:rgba(255,92,92,.16)}
.qrow.drag{cursor:grab;user-select:none;-webkit-user-select:none}
.qrow.dragging{opacity:.5;cursor:grabbing}
.qrow.dropb{box-shadow:inset 0 2px 0 var(--btn)}
.qrow.dropa{box-shadow:inset 0 -2px 0 var(--btn)}
.qrow.drag img{-webkit-user-drag:none;pointer-events:none}
.qrow.pick{cursor:pointer;margin:0 -8px;padding:6px 8px;border-radius:4px}
.qrow.pick:hover,.qrow.pick:focus-visible{background:var(--s2);outline:0}
.qrow.pick.added{cursor:default;background:transparent}
.qrow.pick.added .qthumb,.qrow.pick.added .qinfo{opacity:.55}
.qok{width:30px;height:30px;display:flex;align-items:center;justify-content:center;color:var(--hi)}
a.qb{text-decoration:none}
.qtitle{font:600 12.5px/1.3 var(--body);color:var(--tx);overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.qmeta{font:500 11.5px/1.3 var(--body);color:var(--mu)}
.uname{font-weight:700;color:var(--tx)}
a.uname{text-decoration:none;cursor:pointer}
a.uname:hover,a.uname:focus-visible{text-decoration:underline;outline:0}
.mq{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
.mq .mqi{display:inline-block;white-space:nowrap}
.mq.run{text-overflow:clip;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 6px,#000 calc(100% - 10px),transparent);mask-image:linear-gradient(90deg,transparent 0,#000 6px,#000 calc(100% - 10px),transparent)}
.mq.run .mqi{animation:t2gmq var(--mqt,6s) ease-in-out infinite alternate;will-change:transform}
.hovmq{display:block!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;white-space:nowrap}
@keyframes t2gmq{0%,18%{transform:translateX(0)}82%,100%{transform:translateX(var(--mq,0))}}
.qacts{display:flex;gap:2px;flex:none}
.qb{width:30px;height:30px;border-radius:4px;display:flex;align-items:center;justify-content:center;background:transparent;color:var(--tx);border:0;padding:0;cursor:pointer}
.qb:hover{background:var(--s2)}
.qb:disabled{opacity:.45;cursor:default;background:transparent}
.member{display:flex;align-items:center;gap:10px;padding:6px 0;min-height:46px;border-bottom:1px solid var(--bd)}
.member:last-child{border-bottom:0}
.minfo{flex:1;min-width:0}
.mname{font:600 14.5px/1.3 var(--body);color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mnote{font:400 12.5px/1.35 var(--body);color:var(--sub);margin-top:1px}
.bubble.fbub{padding:4px;max-width:100%}
.fbox{display:flex;flex-direction:column;gap:4px;min-width:0}
.fimgb{display:block;padding:0;border:0;background:none;cursor:zoom-in;border-radius:4px;overflow:hidden;line-height:0}
.bubble .fimg{display:block;max-width:240px;max-height:240px;width:auto;height:auto;margin:0;object-fit:contain}
.bubble .attimg,.ctools .attimg{width:28px;height:28px;margin:0}
.fwait{display:flex;align-items:center;justify-content:center;gap:6px;width:200px;max-width:100%;min-height:90px;max-height:200px;padding:8px;border-radius:4px;background:rgba(0,0,0,.25);font:500 12.5px/1.3 var(--body);color:var(--sub);text-align:center}
.fwait .bi{font-size:18px;flex:none}
.fcard{display:flex;align-items:center;gap:10px;padding:6px 8px;min-width:200px;max-width:260px}
.fcard>.bi{font-size:26px;flex:none;opacity:.9}
.fmeta{flex:1;min-width:0}
.fname{font:600 13.5px/1.3 var(--body);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fsize{font:400 12px/1.3 var(--body);opacity:.8}
.frisk{font:600 11.5px/1.3 var(--body);color:#ffb86b;margin-top:2px}
.fdl{flex:none;display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:4px;color:inherit;background:rgba(255,255,255,.12);font-size:16px}
.fdl:hover{background:rgba(255,255,255,.22)}
.fvid{display:block;width:260px;max-width:100%;max-height:320px;border-radius:4px;background:#000}
.faud{display:block;width:250px;max-width:100%;height:40px}
.fmrow{display:flex;align-items:center;gap:8px;padding:0 4px;min-width:0;max-width:260px}
.fmrow .fname{flex:1;min-width:0}
.fdl.sm{width:26px;height:26px;font-size:13px}
.fget{border:0;cursor:pointer;color:var(--sub)}
.fget:hover{background:rgba(0,0,0,.4);color:var(--tx)}
button.fdl{border:0;cursor:pointer}
.attb:disabled{opacity:.35;cursor:not-allowed}
.embeds{display:flex;flex-direction:column;gap:6px;margin-top:6px;max-width:100%}
.lcard{width:270px;max-width:100%;border:1px solid var(--bd);border-left:3px solid var(--nav);border-radius:6px;background:var(--s1);overflow:hidden}
.lcard.fo,.lcard.us{display:flex;align-items:center}
.lcard.fo .embinfo,.lcard.us .embinfo{flex:1}
.lcmedia{display:block;width:100%;padding:0;border:0;background:#000;cursor:pointer;overflow:hidden}
.lcard.ph .lcmedia{max-height:220px}
.lcard.ph .lcimg{display:block;width:100%;max-height:220px;object-fit:contain;background:#000}
.lcimg.a18{filter:blur(10px)}
.lcgrid{display:grid;aspect-ratio:16/9;gap:1px}
.lcgrid.n2{grid-template-columns:1fr 1fr}
.lcgrid.n3,.lcgrid.n4{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.lcgrid.n3 .lcimg:first-child{grid-row:span 2}
.lcgrid .lcimg{display:block;width:100%;height:100%;object-fit:cover;min-height:0}
.lcico{display:flex;align-items:center;justify-content:center;color:var(--mu);font-size:28px}
.lcside{flex:none;display:flex;align-items:center;justify-content:center;width:52px;align-self:stretch;margin:0;color:var(--hi);font-size:22px;text-decoration:none;background:var(--s2)}
.lcside.av{background:none;padding-left:8px;width:auto}
.emb{width:270px;max-width:100%;border:1px solid var(--bd);border-left:3px solid var(--nav);border-radius:6px;background:var(--s1);overflow:hidden}
.emb.yt{border-left-color:#e33}
.embthumb{position:relative;display:block;width:100%;aspect-ratio:16/9;padding:0;border:0;background:#000;cursor:pointer;overflow:hidden}
.embimg{display:block;width:100%;height:100%;object-fit:cover}
.embimg.a18{filter:blur(10px)}
.embplay{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:6px;background:rgba(0,0,0,.65);color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;transition:background-color .15s}
.emb.yt .embplay{background:rgba(220,30,30,.9)}
.embthumb:hover .embplay{background:var(--nav)}
.emb.yt .embthumb:hover .embplay{background:#f00}
.embframe{display:block;width:100%;aspect-ratio:16/9;border:0;background:#000}
.embvwrap{position:relative}
.embfail{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(0,0,0,.8);color:#fff;font:500 12.5px/1.3 var(--body);text-align:center;padding:8px}
.embfail a{color:#9fd0ff;font-weight:700}
.embthumb.busy .embplay{animation:t2gspin 1s linear infinite}
.embinfo{padding:6px 8px 7px;display:flex;flex-direction:column;gap:2px;min-width:0}
.embt{font:600 13.5px/1.3 var(--body);color:var(--tx);text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.embt:hover{text-decoration:underline}
.embm{font:400 12px/1.3 var(--body);color:var(--mu);overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.embbtns{display:flex;gap:6px;margin-top:4px}
.embb{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:4px;background:var(--nav2);color:#fff;font:600 12px/1.2 var(--body)}
.embb:hover{background:var(--nav)}
.msg.me .embeds{align-items:flex-end}
.fprog{font:500 11.5px/1.2 var(--body);opacity:.85;padding:0 4px 2px;text-align:right}
.att{display:flex;align-items:center;gap:6px;min-width:0;flex:1 1 auto;margin-left:8px;padding:2px 4px 2px 2px;border:1px solid var(--bd);border-radius:4px;background:var(--bg);font:500 12px/1.2 var(--body);color:var(--sub)}
.att[hidden]{display:none}
.att>.bi{font-size:16px;flex:none;margin-left:4px}
.attimg{width:28px;height:28px;object-fit:cover;border-radius:3px;flex:none}
.attname{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tx)}
.attsize{flex:none;opacity:.8}
.attx{margin-left:auto;padding:3px 5px;font-size:12px}
.ctools .attb{margin-left:auto;padding:3px 6px;font-size:16px;color:var(--sub)}
.ctools .attb:hover{color:var(--tx);background:var(--s2)}
.ctools .att:not([hidden])+.attb{margin-left:6px}
[role=tabpanel].dropping .msgs{outline:2px dashed var(--btn);outline-offset:-6px;background:var(--btnsoft)}
.lbox{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:48px 16px 16px;background:rgba(0,0,0,.86);outline:0;cursor:zoom-out}
.lbimg{max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 10px 40px rgba(0,0,0,.6);cursor:zoom-out}
.lbbar{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:8px;padding:8px 10px;background:rgba(0,0,0,.55);color:#fff;cursor:default}
.lbname{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 14px/1.3 var(--body)}
.lbbtn{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:4px;background:rgba(255,255,255,.12);color:#fff;font-size:17px;border:0;padding:0}
.lbbtn:hover{background:rgba(255,255,255,.25)}
.lnk{color:var(--btn);text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere;cursor:pointer}
.lnk:hover{color:var(--hi)}
.me .lnk{color:#cfe6ff}
.f1{font-weight:700}.f2{font-style:italic}.f4{text-decoration-line:underline;text-underline-offset:2px}.f8{text-decoration-line:line-through}.f4.f8{text-decoration-line:underline line-through}
.ntools{display:flex;gap:4px;margin-top:-2px}
.nfmt{width:30px;height:28px;padding:0;border:1px solid var(--bd);border-radius:4px;background:var(--s1);color:var(--sub);cursor:pointer;font:400 14px/1 var(--body)}
.nfmt:hover{background:var(--s2);color:var(--tx)}
.nfmt[aria-pressed=true]{background:var(--nav);border-color:var(--nav);color:#fff}
.nfmt.b{font-weight:800}.nfmt.i{font-style:italic;font-family:Georgia,serif}.nfmt.u{text-decoration:underline;text-underline-offset:2px}.nfmt.s{text-decoration:line-through}
.ctools{display:flex;padding:6px 8px 0;background:var(--s1);border-top:1px solid var(--bd)}
.ctools .ntools{margin:0}
.ctools .nfmt{width:28px;height:24px;font-size:13px}
.ctools+.composer{border-top:0;padding-top:6px}
.mnote img,.nfield img{height:1.35em;width:auto;vertical-align:-.3em;margin:0 1px}
.x.has{position:relative}
.x.has::after{content:'';position:absolute;top:5px;right:5px;width:6px;height:6px;border-radius:50%;background:var(--hi)}
.x.on{background:var(--s2)}
.notepop{position:absolute;top:56px;right:10px;width:min(330px,calc(100% - 20px));z-index:20;display:flex;flex-direction:column;gap:8px;padding:10px 12px 12px;
  background:var(--bg);border:1px solid var(--bd);border-radius:6px;box-shadow:var(--shadow);animation:t2gpop .14s ease-out}
@keyframes t2gpop{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.nhead{display:flex;align-items:center;gap:8px}
.ntitle{font:700 14px/1.2 var(--body);color:var(--tx)}
.ncount{margin-left:auto;font:500 11.5px/1 var(--body);color:var(--mu)}
.nclose{padding:4px 6px;font-size:14px}
.nfield{min-height:36px;max-height:72px;overflow:auto;padding:7px 10px;border:1px solid var(--bd);border-radius:var(--r);background:var(--s1);color:var(--tx);
  font:400 14px/1.45 var(--body);outline:0;overflow-wrap:anywhere;white-space:pre-wrap}
.nfield:focus{border-color:var(--btn)}
.nfield:empty::before{content:attr(data-ph);color:var(--mu);pointer-events:none}
.nerr{font:600 12px/1.3 var(--body);color:#ff5c5c;margin-top:-2px}
.nerr[hidden]{display:none}
.nkeys{display:grid;grid-template-columns:repeat(auto-fill,minmax(32px,1fr));gap:2px;max-height:112px;overflow:auto;padding:4px;border:1px solid var(--bd);border-radius:var(--r);background:var(--s1)}
.nkey{height:32px;padding:3px;border:0;border-radius:4px;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center}
.nkey:hover,.nkey:focus-visible{background:var(--s2);outline:0}
.nkey img{max-width:24px;max-height:24px}
.nrow{display:flex;gap:8px}
.nrow .btn{flex:1}
.mact{display:flex;align-items:center;gap:5px;min-width:0;max-width:100%;margin-top:2px;font:400 13px/1.35 var(--body);color:var(--sub)}
.mact .mtxt{flex:0 1 auto}
.mact .bi{font-size:12px;color:var(--mu)}
.mact.here,.mact.here .bi{color:var(--hi)}
.mact.go{background:none;padding:0;text-align:left;cursor:pointer;text-decoration:none}
.mact.go .bi{color:var(--btn)}
.mact.go .bi:last-child{font-size:10px;opacity:.75}
.mact.go:hover{color:var(--btn)}
.mact.go:hover .mqi{text-decoration:underline}
.xfer{flex:none;display:flex;align-items:center;gap:5px;background:none;border:1px solid var(--btn);color:var(--btn);border-radius:var(--r);padding:5px 8px;font:700 12px/1 var(--head)}
.xfer .bi{font-size:15px}
.xfer:hover{background:var(--btnsoft)}
.xfer.armed{background:var(--btn);color:#fff}
.mods{display:flex;gap:4px;flex:none}
.xfer.danger{border-color:#e34449;color:#e34449}
.xfer.danger:hover{background:rgba(227,68,73,.12)}
.xfer.danger.armed{background:#e34449;color:#fff}
.roomcard{display:flex;flex-direction:column;gap:8px;background:var(--s1);border:1px solid var(--bd);border-radius:var(--r);padding:10px}
.coderow{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.coderow .code{flex:1;min-width:120px}
.btn.danger{background:transparent;border-color:#e34449;color:#e34449;min-height:38px;font-size:14px}
.btn.danger:hover{background:rgba(227,68,73,.12);border-color:#e34449;color:#e34449}
.btn.danger.armed,.btn.danger.armed:hover{background:#e34449;color:#fff}
.code{font:700 22px/1.2 ui-monospace,"SFMono-Regular",Consolas,monospace;letter-spacing:3px;color:var(--tx);user-select:all}
.code.masked{user-select:none;color:var(--mu)}
.eye{background:none;color:var(--btn);font-size:20px;line-height:1;padding:8px;border-radius:var(--r);flex:none}
.eye:hover{background:var(--btnsoft)}
.dot{width:8px;height:8px;border-radius:50%;background:#888}.dot.ok{background:#57a557}.dot.warn{background:#fb8c00}
.box{background:var(--s1);border:1px solid var(--bd);border-radius:var(--r);padding:10px}
.hbox{display:flex;flex-direction:column;gap:8px}
.hinfo{display:flex;flex-direction:column;gap:4px;font-size:13px}
.hinfo .locknote{margin-top:0}
.vcard{display:flex;align-items:center;gap:10px;padding:6px 8px 6px 6px;border:1px solid var(--bd);border-radius:var(--r);background:var(--bg);cursor:pointer;min-width:0;transition:border-color .15s}
.vcard:hover,.vcard:focus-visible{border-color:var(--btn);outline:0}
.vcard>.bi{flex:none;color:var(--btn);font-size:18px}
.notice{display:flex;flex-direction:column;gap:8px}
.nbtns{display:flex;flex-wrap:wrap;gap:6px}
.nbtns .btn{flex:1 1 0;min-width:110px;width:auto}
.vthumb{flex:none;width:80px;aspect-ratio:16/9;object-fit:cover;border-radius:0;background:var(--s2)}
.vinfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.vcap{font:600 12px/1.2 var(--body);color:var(--mu)}
.vtitle{font:600 13px/1.3 var(--body);color:var(--tx);overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.activity{font-size:13px;color:var(--hi);min-height:17px}
.activity:empty{display:none}
.toast{position:fixed;left:50%;top:80px;transform:translate(-50%,-6px);max-width:calc(100vw - 32px);white-space:nowrap;display:flex;align-items:center;gap:4px;
  background:rgba(55,0,114,.88);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;padding:10px 16px;border-radius:6px;font:700 14px/1.2 var(--head);
  box-shadow:0 6px 20px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:2147483647}
.toast.on{opacity:1;transform:translate(-50%,0)}
.toast.upd.on{pointer-events:auto}
.toast.act{gap:7px;padding:7px 14px 7px 7px}
.toast.act b{font-weight:700}
.toast .skthumb{display:block;flex:none;margin-left:6px;border-radius:0;background-repeat:no-repeat;box-shadow:0 0 0 1px rgba(255,255,255,.25)}
.toast.act .bi{font-size:16px;line-height:1;color:#7fbcff}
.toast.act span{font-weight:400}
.locknote{margin-top:6px;font-size:13px;font-weight:700;color:var(--hi)}
.locknote.open{color:var(--sub);font-weight:400}
.avatar{width:34px;height:34px;border-radius:3px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;
  color:#fff;flex:none;overflow:hidden;position:relative;font-size:14px}
.avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.avatar.xs{width:22px;height:22px;font-size:11px}
.avatar.lg{width:44px;height:44px;font-size:18px}
.msgs{flex:1;min-height:90px;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;padding:12px 12px 14px;display:flex;flex-direction:column;gap:10px}
.msgs>*{flex-shrink:0}
.empty{margin:auto;color:var(--mu);font-size:14px;text-align:center}
.msg{max-width:82%;align-self:flex-start;display:flex;flex-direction:column;align-items:flex-start}
.msg.me{align-self:flex-end;align-items:flex-end}
.who{font:400 12px/1.2 var(--body);color:var(--mu);margin:0 4px 4px;display:flex;align-items:center;gap:6px}
.who b{font:600 12.5px/1.2 var(--body);color:var(--sub);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bubble{padding:8px 12px;border-radius:6px;border-bottom-left-radius:2px;background:var(--s2);color:var(--tx);
  font:400 14.5px/1.45 var(--body);word-break:break-word;white-space:pre-wrap}
.msg.cont{margin-top:-7px}
.msg{position:relative}
.msg .edb{position:absolute;bottom:2px;left:-28px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:4px;background:var(--s2);color:var(--mu);cursor:pointer;opacity:0;transition:opacity .12s}
.msg .edb .bi{width:12px;height:12px}
.msg:hover .edb,.msg .edb:focus-visible{opacity:1}
.msg .edb:hover{color:var(--tx);background:var(--nav)}
@media (hover:none){.msg .edb{opacity:.55}}
.msg.editing .bubble{outline:2px solid var(--nav);outline-offset:1px}
.edtag{margin-left:6px;font-size:10px;opacity:.6;font-style:italic;white-space:nowrap}
.bubble.smiley .edtag{display:block;margin:2px 0 0}
.edline{font-size:10px;margin:2px 4px 0}
.edbar>.bi{font-size:13px;color:var(--nav)}
.msg.cont:not(.me) .bubble{border-top-left-radius:2px}
.msg.me.cont .bubble{border-top-right-radius:2px}
.me .bubble{background:var(--mine);color:#fff;border-bottom-left-radius:6px;border-bottom-right-radius:2px}
.bubble.smiley{background:none;border:0;padding:2px 4px}
.ts{color:var(--btn);font-weight:700;cursor:pointer;text-decoration:none;border-radius:3px}
.ts:hover{text-decoration:underline}
.me .ts{color:#9fd0ff}
.bubble img{width:30px;height:30px;object-fit:contain;vertical-align:middle;margin:-4px 1px}
.sys.upd{animation:tcwt-upd .6s ease-out}
@keyframes tcwt-upd{0%{background:var(--btnsoft)}100%{background:var(--sys)}}
.sys{align-self:center;max-width:92%;font:400 12.5px/1.35 var(--body);color:var(--sub);background:var(--sys);padding:4px 12px;border-radius:6px;text-align:center}
.sys.svid{display:flex;align-items:center;gap:10px;width:min(92%,330px);max-width:none;padding:5px 12px 5px 5px;border-radius:6px;text-align:left}
a.sys.svid{text-decoration:none;color:var(--sub);cursor:pointer;transition:background-color .15s}
a.sys.svid:hover{background:var(--s2)}
a.sys.svid:focus-visible{outline:2px solid var(--ring);outline-offset:1px}
.sthumb{flex:none;width:64px;height:36px;object-fit:cover;border-radius:0;background:var(--s2)}
.sinfo{min-width:0;display:flex;flex-direction:column;gap:1px}
.scap{font:600 11.5px/1.2 var(--body);color:var(--mu)}
.stitle{font:600 12.5px/1.3 var(--body);color:var(--tx);overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.smeta{font:500 11.5px/1.3 var(--body);color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.scats{font:600 11px/1.3 var(--body);color:var(--mu);opacity:.9}
.mq svg.si{width:1.1em;height:1.1em;vertical-align:-.2em;margin-right:3px;fill:currentColor;flex:none}
.epanel{display:none;flex-direction:column;width:236px;height:min(380px,calc(100vh - 110px));background:rgba(55,0,114,.86);
  -webkit-backdrop-filter:saturate(180%) blur(10px);backdrop-filter:saturate(180%) blur(10px);
  border:1px solid var(--navln);border-radius:6px;box-shadow:var(--shadow);overflow:hidden}
.dock.emoji-on .epanel{display:flex}
.ehead{display:flex;align-items:center;padding:8px 8px 8px 14px;background:var(--nav);color:var(--navtx);font:600 14.5px/1.2 var(--head);box-shadow:inset 0 -1px 0 var(--navln)}
.ehead span{flex:1}
.egrid{flex:1;overflow:auto;padding:6px;display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:2px;align-content:start}
.emo{height:40px;background:none;border-radius:var(--r);display:flex;align-items:center;justify-content:center}
.emo:hover,.emo:active{background:rgba(255,255,255,.14)}
.emo img{width:30px;height:30px;object-fit:contain}
.composer{display:flex;gap:6px;padding:8px;background:var(--s1);border-top:1px solid var(--bd);align-items:center;flex-shrink:0}
.input{flex:1;min-width:0;min-height:42px;max-height:110px;overflow-y:auto;border-radius:var(--r);border:1px solid var(--fieldbd);
  background:var(--field);color:var(--tx);padding:8px 12px;font:inherit;font-size:16px;line-height:24px;
  white-space:pre-wrap;word-break:break-word;cursor:text}
.input:empty::before{content:attr(data-ph);color:#6a6a6a;pointer-events:none}
.input img{width:24px;height:24px;object-fit:contain;vertical-align:middle;margin:0 1px}
.etoggle{width:42px;height:42px;border-radius:var(--r);background:none;display:flex;align-items:center;justify-content:center;flex:none}
.etoggle img{width:26px;height:26px;object-fit:contain}
.etoggle.on,.etoggle:hover{background:var(--s2)}
.send{width:42px;height:42px;border-radius:4px;background:var(--btn);border:0;color:#fff;font-size:18px;flex:none;display:flex;align-items:center;justify-content:center;transition:background-color .2s}
.overlay{position:fixed;inset:0;background:var(--overlay);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);
  display:flex;align-items:center;justify-content:center;padding:16px;z-index:2147483647}
.overlay .box{width:min(100%,360px);display:flex;flex-direction:column;padding:0;gap:0;background:var(--bg);
  border:1px solid var(--nav);border-radius:10px;box-shadow:var(--shadow);overflow:hidden}
.dlg-logo{display:flex;align-items:center;background:var(--nav);padding:12px 18px;box-shadow:inset 0 -1px 0 #300f3c}
.dlg-body{display:flex;flex-direction:column;gap:12px;padding:16px 18px 18px}
.dlg-logo svg{display:block;height:30px;width:auto;max-width:100%}
.dlg-title{font:700 19px/1.2 var(--head);color:var(--tx)}
.overlay .muted{line-height:1.45}
.overlay .row{margin-top:4px}
@media (max-width:600px){
  .dock{left:0;right:0;bottom:0;flex-direction:column-reverse;align-items:stretch;gap:0}
  .panel{width:auto;min-width:0;max-width:none;height:min(85vh,700px);max-height:none;border-radius:0;padding-bottom:env(safe-area-inset-bottom)}
  .dock.emoji-on .panel{height:calc(min(85vh,700px) - 200px);border-radius:0}
  @supports (height:100dvh){
    .panel{height:min(85dvh,700px)}
    .dock.emoji-on .panel{height:calc(min(85dvh,700px) - 200px)}
  }
  .top{padding:10px}
  .btn{min-height:44px}
  .xfer{padding:7px 9px}
  .mname{font-size:15px}
  .toast{white-space:normal;text-align:center;justify-content:center;flex-wrap:wrap;max-width:calc(100vw - 24px)}
  .epanel{width:auto;height:200px;border-radius:0;border-bottom:0;box-shadow:none}
  .rz{display:none}
  .dock:not([hidden]) ~ .fab{display:none}
}
@media (max-width:400px){
  header{gap:6px;padding:8px 6px 8px 10px}
  .logo svg{height:22px}
  .conn{padding:3px 8px;font-size:12px}
}
@media (max-width:340px){
  .conn .ctext{display:none}
  .conn{padding:6px}
}`;

  function h(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const k in props || {}) {
      const v = props[k];
      if (v == null) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    }
    kids.flat().forEach(c => { if (c != null) n.append(c); });
    return n;
  }

  const colorOf = n => { let x = 0; for (const ch of String(n)) x = (x * 31 + ch.charCodeAt(0)) % 360; return 'hsl(' + x + ',50%,42%)'; };
  function avatarEl(nm, ui, size) {
    const el = h('span', { class: 'avatar' + (size ? ' ' + size : ''), style: 'background:' + colorOf(nm || '?'),
      text: (String(nm || '?')[0] || '?').toUpperCase() });
    const id = validUi(ui);
    if (id) {
      const img = h('img', { alt: '', loading: 'lazy', referrerpolicy: 'same-origin', src: avatarUrl(id) });
      img.addEventListener('error', () => img.remove());
      el.append(img);
    }
    return el;
  }
  function smileyImg(f) {
    return h('img', { src: smileyUrl(f), alt: smileyName(f), title: smileyName(f), referrerpolicy: 'same-origin', draggable: 'false' });
  }

  const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3793 661" role="img" aria-label="Trash2gether">
<title>Trash2gether</title>
<style>
  .logo-background { fill: var(--logo-background, #000000); }
  .logo-blue { fill: var(--logo-blue, #2c90ff); }
  .logo-pink { fill: var(--logo-pink, #faaafa); }
</style>
<path class="logo-background" fill-rule="evenodd" d="M1,116 L1,292 L30,294 L29,449 L34,487 L43,507 L58,524 L81,537 L109,544 L268,547 L310,542 L330,536 L331,545 L685,545 L686,540 L716,545 L981,545 L981,539 L984,538 L1017,545 L1166,547 L1209,542 L1225,537 L1229,538 L1229,545 L1583,545 L1583,536 L1586,535 L1621,543 L1808,547 L1917,537 L1918,659 L2183,659 L2204,656 L2233,645 L2259,620 L2269,595 L2274,539 L2301,545 L2472,546 L2524,535 L2541,526 L2554,514 L2577,532 L2605,542 L2704,547 L2789,546 L2836,536 L2838,545 L3192,545 L3192,541 L3195,540 L3218,545 L3373,547 L3405,544 L3433,537 L3436,538 L3436,545 L3790,545 L3790,362 L3788,327 L3785,320 L3792,268 L3790,195 L3781,141 L3768,121 L3755,110 L3729,98 L3700,93 L3436,93 L3436,101 L3433,102 L3387,92 L3296,91 L3207,95 L3185,101 L3162,114 L3143,102 L3115,94 L3044,91 L3043,1 L2838,1 L2836,116 L2744,116 L2742,93 L2537,93 L2536,108 L2513,98 L2484,93 L2334,91 L2298,95 L2273,102 L2271,93 L2008,93 L1979,98 L1954,109 L1934,127 L1923,144 L1906,124 L1884,108 L1850,94 L1825,89 L1789,88 L1771,98 L1691,115 L1657,129 L1643,139 L1628,157 L1620,180 L1620,199 L1631,235 L1652,238 L1699,235 L1734,224 L1784,203 L1811,197 L1821,198 L1825,202 L1825,215 L1786,264 L1746,302 L1644,375 L1584,412 L1584,181 L1576,144 L1567,128 L1554,114 L1529,100 L1492,92 L1434,90 L1434,1 L1229,1 L1228,100 L1192,93 L1044,91 L989,99 L954,116 L930,101 L902,94 L744,91 L691,98 L676,103 L656,115 L634,101 L599,93 L331,93 L329,116 L237,116 L235,93 L30,93 L28,116Z M1918,277 L1916,422 L1893,421 L1855,428 L1749,429 L1803,392 L1852,353 L1885,320Z M3479,135 L3700,135 L3721,140 L3740,155 L3747,174 L3747,295 L3743,306 L3735,314 L3720,319 L3737,325 L3743,331 L3748,346 L3747,503 L3627,502 L3626,356 L3599,356 L3598,503 L3478,502Z M3599,228 L3599,282 L3626,282 L3627,229Z M3192,146 L3208,138 L3224,135 L3399,135 L3420,140 L3439,155 L3446,173 L3446,365 L3297,366 L3297,410 L3325,410 L3327,387 L3445,387 L3446,466 L3440,482 L3428,494 L3399,503 L3224,503 L3202,498 L3183,483 L3176,461 L3176,178 L3180,161Z M3298,228 L3297,279 L3325,279 L3325,228Z M2580,135 L2699,135 L2700,158 L2848,159 L2847,251 L2700,251 L2700,410 L2728,410 L2729,273 L2848,274 L2848,466 L2842,482 L2830,494 L2801,503 L2626,503 L2605,498 L2587,485 L2579,466 L2579,251 L2550,250 L2550,159 L2579,158Z M2281,143 L2308,135 L2483,135 L2512,144 L2524,156 L2531,182 L2531,364 L2382,366 L2382,410 L2409,410 L2411,387 L2531,389 L2530,468 L2523,484 L2509,496 L2483,503 L2308,503 L2279,494 L2266,481 L2261,467 L2261,172 L2267,156Z M2382,228 L2382,279 L2410,279 L2410,229Z M1986,140 L2007,135 L2230,136 L2230,571 L2224,595 L2206,611 L2182,617 L1960,616 L1961,524 L2109,524 L2109,504 L1997,502 L1973,491 L1961,472 L1960,172 L1969,152Z M2081,228 L2081,411 L2109,411 L2109,229Z M990,143 L1017,135 L1192,135 L1221,144 L1235,159 L1240,178 L1238,251 L1120,251 L1118,228 L1091,228 L1091,273 L1199,274 L1223,283 L1237,301 L1240,315 L1240,461 L1233,483 L1220,495 L1192,503 L1017,503 L988,494 L976,482 L970,466 L971,387 L1089,387 L1091,410 L1119,410 L1118,366 L1010,365 L987,356 L973,339 L970,328 L970,173 L975,158Z M685,146 L698,139 L717,135 L892,135 L913,140 L932,155 L939,173 L938,503 L717,503 L695,498 L676,483 L669,461 L669,315 L675,294 L690,280 L713,273 L818,272 L818,228 L791,228 L789,251 L671,251 L669,178 L673,161Z M791,354 L790,410 L818,410 L818,354Z M374,135 L595,135 L616,140 L635,155 L642,174 L642,295 L639,304 L631,313 L617,319 L631,324 L638,331 L643,346 L642,503 L522,502 L521,356 L494,356 L493,503 L373,502Z M494,228 L494,282 L521,282 L522,229Z M73,135 L192,135 L193,158 L341,159 L340,251 L193,251 L193,410 L221,410 L222,273 L341,274 L341,466 L335,482 L323,494 L294,503 L119,503 L98,498 L80,485 L72,466 L72,251 L43,250 L43,159 L72,158Z M1879,145 L1891,157 L1900,172 L1905,191 L1905,211 L1897,240 L1876,276 L1860,296 L1807,345 L1642,460 L1639,465 L1838,463 L1913,454 L1923,459 L1926,466 L1925,484 L1920,494 L1911,502 L1891,507 L1816,511 L1625,509 L1605,506 L1587,498 L1577,481 L1578,470 L1585,457 L1606,438 L1709,371 L1780,317 L1817,281 L1850,238 L1858,218 L1859,200 L1854,183 L1844,171 L1827,164 L1804,164 L1780,169 L1673,205 L1660,205 L1655,202 L1654,188 L1661,172 L1670,163 L1694,150 L1801,122 L1843,127Z M2881,43 L3000,43 L3001,135 L3109,136 L3131,144 L3145,159 L3150,178 L3149,503 L3029,502 L3028,228 L3001,228 L3001,502 L2880,502Z M1272,43 L1391,43 L1392,135 L1500,136 L1522,144 L1536,159 L1541,178 L1540,503 L1420,502 L1419,228 L1392,228 L1392,502 L1271,502Z"></path>
<path class="logo-blue" fill-rule="evenodd" d="M3479,136 L3479,502 L3598,502 L3599,355 L3626,355 L3628,357 L3628,502 L3747,502 L3747,346 L3745,337 L3737,326 L3719,319 L3735,313 L3742,306 L3746,295 L3746,174 L3743,162 L3734,149 L3721,141 L3700,136Z M3599,227 L3626,227 L3628,229 L3628,281 L3626,283 L3598,282Z M3192,147 L3181,161 L3177,178 L3177,461 L3179,472 L3184,483 L3193,492 L3202,497 L3224,502 L3399,502 L3411,500 L3428,493 L3439,482 L3445,466 L3445,388 L3327,388 L3325,411 L3297,411 L3296,366 L3445,365 L3445,173 L3438,155 L3429,146 L3420,141 L3399,136 L3224,136 L3208,139Z M3298,227 L3326,228 L3325,280 L3296,279 L3296,229Z M2580,136 L2579,159 L2551,159 L2551,250 L2580,251 L2580,466 L2588,485 L2597,493 L2605,497 L2626,502 L2801,502 L2813,500 L2830,493 L2841,482 L2847,466 L2847,274 L2729,274 L2729,410 L2700,411 L2699,251 L2847,250 L2847,159 L2700,159 L2699,136Z M2281,144 L2268,156 L2262,172 L2262,467 L2267,481 L2279,493 L2292,499 L2308,502 L2483,502 L2509,495 L2522,484 L2529,468 L2530,389 L2411,388 L2411,409 L2409,411 L2382,411 L2381,366 L2530,364 L2530,182 L2528,167 L2523,156 L2512,145 L2495,138 L2483,136 L2308,136 L2293,139Z M2382,227 L2409,227 L2411,229 L2410,280 L2381,279Z M1986,141 L1970,152 L1963,164 L1961,172 L1962,472 L1967,483 L1973,490 L1982,496 L1997,501 L2013,503 L2109,503 L2110,524 L1961,525 L1961,616 L2182,616 L2206,610 L2214,605 L2223,595 L2227,586 L2229,571 L2229,136 L2007,136Z M2081,227 L2108,227 L2110,229 L2109,412 L2080,411Z M990,144 L976,158 L971,173 L971,328 L974,339 L978,346 L987,355 L996,360 L1010,364 L1118,365 L1120,367 L1120,410 L1091,411 L1089,388 L971,388 L971,466 L977,482 L988,493 L1005,500 L1017,502 L1192,502 L1208,499 L1220,494 L1232,483 L1237,472 L1239,461 L1239,315 L1236,301 L1232,293 L1223,284 L1214,279 L1199,275 L1091,274 L1090,228 L1118,227 L1120,229 L1120,250 L1238,250 L1239,178 L1234,159 L1221,145 L1208,139 L1192,136 L1017,136 L1002,139Z M685,147 L674,161 L670,178 L671,250 L789,250 L789,229 L791,227 L818,227 L819,272 L713,274 L690,281 L676,294 L672,303 L670,315 L670,461 L672,472 L677,483 L686,492 L695,497 L717,502 L938,502 L938,173 L931,155 L922,146 L913,141 L892,136 L717,136 L698,140Z M791,353 L819,354 L818,411 L789,410 L789,355Z M374,136 L374,502 L493,502 L494,355 L521,355 L523,357 L523,502 L642,502 L642,346 L637,331 L631,325 L616,319 L617,317 L631,312 L638,304 L641,295 L641,174 L638,162 L629,149 L616,141 L595,136Z M494,227 L521,227 L523,229 L523,281 L521,283 L493,282Z M73,136 L72,159 L44,159 L44,250 L73,251 L73,466 L81,485 L90,493 L98,497 L119,502 L294,502 L306,500 L323,493 L334,482 L340,466 L340,274 L222,274 L222,410 L193,411 L192,251 L340,250 L340,159 L193,159 L192,136Z M2881,44 L2881,502 L3000,502 L3001,227 L3028,227 L3030,229 L3030,502 L3149,502 L3149,178 L3144,159 L3131,145 L3109,137 L3001,136 L3000,44Z M1272,44 L1272,502 L1391,502 L1392,227 L1419,227 L1421,229 L1421,502 L1540,502 L1540,178 L1535,159 L1522,145 L1500,137 L1392,136 L1391,44Z"></path>
<path class="logo-pink" fill-rule="evenodd" d="M1879,146 L1869,139 L1843,128 L1801,123 L1694,151 L1679,158 L1662,172 L1655,188 L1656,202 L1660,204 L1673,204 L1708,194 L1780,168 L1804,163 L1827,163 L1844,170 L1855,183 L1860,200 L1859,218 L1851,238 L1818,281 L1780,318 L1709,372 L1640,419 L1606,439 L1586,457 L1580,467 L1578,481 L1587,497 L1605,505 L1625,508 L1816,510 L1891,506 L1911,501 L1919,494 L1924,484 L1925,466 L1923,460 L1913,455 L1902,455 L1860,463 L1638,465 L1642,459 L1807,344 L1831,324 L1869,284 L1885,261 L1896,240 L1904,211 L1904,191 L1899,172 L1890,157Z"></path>
</svg>`;

  // Bootstrap Icons 1.13.2 (MIT) – beépítve, így nem kell külön ikonbetűtípust letölteni.
  const ICONS = {
    'site-eye': ['0 0 576 512', '<path d="M572.52 241.4C518.29 135.59 410.93 64 288 64S57.68 135.64 3.48 241.41a32.35 32.35 0 0 0 0 29.19C57.71 376.41 165.07 448 288 448s230.32-71.64 284.52-177.41a32.35 32.35 0 0 0 0-29.19zM288 400a144 144 0 1 1 144-144 143.93 143.93 0 0 1-144 144zm0-240a95.31 95.31 0 0 0-25.31 3.79 47.85 47.85 0 0 1-66.9 66.9A95.78 95.78 0 1 0 288 160z"/>'],
    'site-up': ['0 0 24 24', '<path d="M2 20h2c.55 0 1-.45 1-1v-9c0-.55-.45-1-1-1H2v11zm19.83-7.12c.11-.25.17-.52.17-.8V11c0-1.1-.9-2-2-2h-5.5l.92-4.65c.05-.22.02-.46-.08-.66-.23-.45-.52-.86-.88-1.22L14 2 7.59 8.41C7.21 8.79 7 9.3 7 9.83v7.84C7 18.95 8.05 20 9.34 20h8.11c.7 0 1.36-.37 1.72-.97l2.66-6.15z"/>'],
    'site-down': ['0 0 24 24', '<path d="M22 4h-2c-.55 0-1 .45-1 1v9c0 .55.45 1 1 1h2V4zM2.17 11.12c-.11.25-.17.52-.17.8V13c0 1.1.9 2 2 2h5.5l-.92 4.65c-.05.22-.02.46.08.66.23.45.52.86.88 1.22L10 22l6.41-6.41c.38-.38.59-.89.59-1.42V6.34C17 5.05 15.95 4 14.66 4h-8.1c-.71 0-1.36.37-1.72.97l-2.67 6.15z"/>'],
    'broadcast': '<path d="M3.05 3.05a7 7 0 0 0 0 9.9.5.5 0 0 1-.707.707 8 8 0 0 1 0-11.314.5.5 0 0 1 .707.707m2.122 2.122a4 4 0 0 0 0 5.656.5.5 0 1 1-.708.708 5 5 0 0 1 0-7.072.5.5 0 0 1 .708.708m5.656-.708a.5.5 0 0 1 .708 0 5 5 0 0 1 0 7.072.5.5 0 1 1-.708-.708 4 4 0 0 0 0-5.656.5.5 0 0 1 0-.708m2.122-2.12a.5.5 0 0 1 .707 0 8 8 0 0 1 0 11.313.5.5 0 0 1-.707-.707 7 7 0 0 0 0-9.9.5.5 0 0 1 0-.707zM10 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0"/>',
    'play-fill': '<path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393"/>',
    'plus-lg': '<path fill-rule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2"/>',
    'box-arrow-in-right': '<path fill-rule="evenodd" d="M6 3.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 0-1 0v2A1.5 1.5 0 0 0 6.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-8A1.5 1.5 0 0 0 5 3.5v2a.5.5 0 0 0 1 0z"/><path fill-rule="evenodd" d="M11.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 1 0-.708.708L10.293 7.5H1.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>',
    'arrow-right-circle': '<path fill-rule="evenodd" d="M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8m15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0M4.5 7.5a.5.5 0 0 0 0 1h5.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3a.5.5 0 0 0 0-.708l-3-3a.5.5 0 1 0-.708.708L10.293 7.5z"/>',
    'lock': '<path fill-rule="evenodd" d="M8 0a4 4 0 0 1 4 4v2.05a2.5 2.5 0 0 1 2 2.45v5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 13.5v-5a2.5 2.5 0 0 1 2-2.45V4a4 4 0 0 1 4-4M4.5 7A1.5 1.5 0 0 0 3 8.5v5A1.5 1.5 0 0 0 4.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 11.5 7zM8 1a3 3 0 0 0-3 3v2h6V4a3 3 0 0 0-3-3"/>',
    'unlock': '<path fill-rule="evenodd" d="M12 0a4 4 0 0 1 4 4v2.5h-1V4a3 3 0 1 0-6 0v2h.5A2.5 2.5 0 0 1 12 8.5v5A2.5 2.5 0 0 1 9.5 16h-7A2.5 2.5 0 0 1 0 13.5v-5A2.5 2.5 0 0 1 2.5 6H8V4a4 4 0 0 1 4-4M2.5 7A1.5 1.5 0 0 0 1 8.5v5A1.5 1.5 0 0 0 2.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 9.5 7z"/>',
    'eye': '<path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/><path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>',
    'eye-slash': '<path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z"/><path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829"/><path d="M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z"/>',
    'clipboard': '<path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z"/><path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0z"/>',
    'check-lg': '<path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z"/>',
    'box-arrow-right': '<path fill-rule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z"/><path fill-rule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>',
    'exclamation-circle': '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/><path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/>',
    'chevron-down': '<path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"/>',
    'person': '<path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"/>',
    'search': '<path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>',
    'note': '<path d="M3.5 1A1.5 1.5 0 0 0 2 2.5v7.8A1.5 1.5 0 0 0 3 11.7v2a.5.5 0 0 0 .82.38L6.68 11.5h5.82A1.5 1.5 0 0 0 14 10V2.5A1.5 1.5 0 0 0 12.5 1zM3 2.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 .5.5V10a.5.5 0 0 1-.5.5H6.5a.5.5 0 0 0-.32.12L4 12.6V11.2a.5.5 0 0 0-.4-.5.5.5 0 0 1-.6-.4z"/><path d="M5 4.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3A.5.5 0 0 1 5 7"/>',
    'trash': '<path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/><path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>',
    // az oldal menüjének ikonjai (Font Awesome 4.7 – SIL OFL 1.1 / MIT, Font Awesome Free 5.7.2 – CC BY 4.0, Bootstrap Icons 1.7.2 – MIT)
    'pg-home': ['0 -1536 1664 1792', '<path transform="scale(1,-1)" d="M1408 544v-480q0 -26 -19 -45t-45 -19h-384v384h-256v-384h-384q-26 0 -45 19t-19 45v480q0 1 0.5 3t0.5 3l575 474l575 -474q1 -2 1 -6zM1631 613l-62 -74q-8 -9 -21 -11h-3q-13 0 -21 7l-692 577l-692 -577q-12 -8 -24 -7q-13 2 -21 11l-62 74q-8 10 -7 23.5t11 21.5 l719 599q32 26 76 26t76 -26l244 -204v195q0 14 9 23t23 9h192q14 0 23 -9t9 -23v-408l219 -182q10 -8 11 -21.5t-7 -23.5z"/>'],
    'pg-film': ['0 -1536 1920 1792', '<path transform="scale(1,-1)" d="M384 -64v128q0 26 -19 45t-45 19h-128q-26 0 -45 -19t-19 -45v-128q0 -26 19 -45t45 -19h128q26 0 45 19t19 45zM384 320v128q0 26 -19 45t-45 19h-128q-26 0 -45 -19t-19 -45v-128q0 -26 19 -45t45 -19h128q26 0 45 19t19 45zM384 704v128q0 26 -19 45t-45 19h-128 q-26 0 -45 -19t-19 -45v-128q0 -26 19 -45t45 -19h128q26 0 45 19t19 45zM1408 -64v512q0 26 -19 45t-45 19h-768q-26 0 -45 -19t-19 -45v-512q0 -26 19 -45t45 -19h768q26 0 45 19t19 45zM384 1088v128q0 26 -19 45t-45 19h-128q-26 0 -45 -19t-19 -45v-128q0 -26 19 -45 t45 -19h128q26 0 45 19t19 45zM1792 -64v128q0 26 -19 45t-45 19h-128q-26 0 -45 -19t-19 -45v-128q0 -26 19 -45t45 -19h128q26 0 45 19t19 45zM1408 704v512q0 26 -19 45t-45 19h-768q-26 0 -45 -19t-19 -45v-512q0 -26 19 -45t45 -19h768q26 0 45 19t19 45zM1792 320v128 q0 26 -19 45t-45 19h-128q-26 0 -45 -19t-19 -45v-128q0 -26 19 -45t45 -19h128q26 0 45 19t19 45zM1792 704v128q0 26 -19 45t-45 19h-128q-26 0 -45 -19t-19 -45v-128q0 -26 19 -45t45 -19h128q26 0 45 19t19 45zM1792 1088v128q0 26 -19 45t-45 19h-128q-26 0 -45 -19 t-19 -45v-128q0 -26 19 -45t45 -19h128q26 0 45 19t19 45zM1920 1248v-1344q0 -66 -47 -113t-113 -47h-1600q-66 0 -113 47t-47 113v1344q0 66 47 113t113 47h1600q66 0 113 -47t47 -113z"/>'],
    'pg-picture': ['0 -1536 1920 1792', '<path transform="scale(1,-1)" d="M640 960q0 -80 -56 -136t-136 -56t-136 56t-56 136t56 136t136 56t136 -56t56 -136zM1664 576v-448h-1408v192l320 320l160 -160l512 512zM1760 1280h-1600q-13 0 -22.5 -9.5t-9.5 -22.5v-1216q0 -13 9.5 -22.5t22.5 -9.5h1600q13 0 22.5 9.5t9.5 22.5v1216 q0 13 -9.5 22.5t-22.5 9.5zM1920 1248v-1216q0 -66 -47 -113t-113 -47h-1600q-66 0 -113 47t-47 113v1216q0 66 47 113t113 47h1600q66 0 113 -47t47 -113z"/>'],
    'pg-list': ['0 -1536 1792 1792', '<path transform="scale(1,-1)" d="M256 224v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-192q-13 0 -22.5 9.5t-9.5 22.5v192q0 13 9.5 22.5t22.5 9.5h192q13 0 22.5 -9.5t9.5 -22.5zM256 608v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-192q-13 0 -22.5 9.5t-9.5 22.5v192q0 13 9.5 22.5t22.5 9.5h192q13 0 22.5 -9.5 t9.5 -22.5zM256 992v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-192q-13 0 -22.5 9.5t-9.5 22.5v192q0 13 9.5 22.5t22.5 9.5h192q13 0 22.5 -9.5t9.5 -22.5zM1792 224v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-1344q-13 0 -22.5 9.5t-9.5 22.5v192q0 13 9.5 22.5t22.5 9.5h1344 q13 0 22.5 -9.5t9.5 -22.5zM256 1376v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-192q-13 0 -22.5 9.5t-9.5 22.5v192q0 13 9.5 22.5t22.5 9.5h192q13 0 22.5 -9.5t9.5 -22.5zM1792 608v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-1344q-13 0 -22.5 9.5t-9.5 22.5v192q0 13 9.5 22.5 t22.5 9.5h1344q13 0 22.5 -9.5t9.5 -22.5zM1792 992v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-1344q-13 0 -22.5 9.5t-9.5 22.5v192q0 13 9.5 22.5t22.5 9.5h1344q13 0 22.5 -9.5t9.5 -22.5zM1792 1376v-192q0 -13 -9.5 -22.5t-22.5 -9.5h-1344q-13 0 -22.5 9.5t-9.5 22.5v192 q0 13 9.5 22.5t22.5 9.5h1344q13 0 22.5 -9.5t9.5 -22.5z"/>'],
    'pg-user': ['0 -1536 1280 1792', '<path transform="scale(1,-1)" d="M1280 137q0 -109 -62.5 -187t-150.5 -78h-854q-88 0 -150.5 78t-62.5 187q0 85 8.5 160.5t31.5 152t58.5 131t94 89t134.5 34.5q131 -128 313 -128t313 128q76 0 134.5 -34.5t94 -89t58.5 -131t31.5 -152t8.5 -160.5zM1024 1024q0 -159 -112.5 -271.5t-271.5 -112.5 t-271.5 112.5t-112.5 271.5t112.5 271.5t271.5 112.5t271.5 -112.5t112.5 -271.5z"/>'],
    'pg-trophy': ['0 -1536 1664 1792', '<path transform="scale(1,-1)" d="M458 653q-74 162 -74 371h-256v-96q0 -78 94.5 -162t235.5 -113zM1536 928v96h-256q0 -209 -74 -371q141 29 235.5 113t94.5 162zM1664 1056v-128q0 -71 -41.5 -143t-112 -130t-173 -97.5t-215.5 -44.5q-42 -54 -95 -95q-38 -34 -52.5 -72.5t-14.5 -89.5q0 -54 30.5 -91 t97.5 -37q75 0 133.5 -45.5t58.5 -114.5v-64q0 -14 -9 -23t-23 -9h-832q-14 0 -23 9t-9 23v64q0 69 58.5 114.5t133.5 45.5q67 0 97.5 37t30.5 91q0 51 -14.5 89.5t-52.5 72.5q-53 41 -95 95q-113 5 -215.5 44.5t-173 97.5t-112 130t-41.5 143v128q0 40 28 68t68 28h288v96 q0 66 47 113t113 47h576q66 0 113 -47t47 -113v-96h288q40 0 68 -28t28 -68z"/>'],
    'pg-heart': ['0 -1536 1792 1792', '<path transform="scale(1,-1)" d="M896 -128q-26 0 -44 18l-624 602q-10 8 -27.5 26t-55.5 65.5t-68 97.5t-53.5 121t-23.5 138q0 220 127 344t351 124q62 0 126.5 -21.5t120 -58t95.5 -68.5t76 -68q36 36 76 68t95.5 68.5t120 58t126.5 21.5q224 0 351 -124t127 -344q0 -221 -229 -450l-623 -600 q-18 -18 -44 -18z"/>'],
    'pg-file': ['0 -1536 1536 1792', '<path transform="scale(1,-1)" d="M1468 1060q14 -14 28 -36h-472v472q22 -14 36 -28zM992 896h544v-1056q0 -40 -28 -68t-68 -28h-1344q-40 0 -68 28t-28 68v1600q0 40 28 68t68 28h800v-544q0 -40 28 -68t68 -28zM1152 160v64q0 14 -9 23t-23 9h-704q-14 0 -23 -9t-9 -23v-64q0 -14 9 -23t23 -9h704 q14 0 23 9t9 23zM1152 416v64q0 14 -9 23t-23 9h-704q-14 0 -23 -9t-9 -23v-64q0 -14 9 -23t23 -9h704q14 0 23 9t9 23zM1152 672v64q0 14 -9 23t-23 9h-704q-14 0 -23 -9t-9 -23v-64q0 -14 9 -23t23 -9h704q14 0 23 9t9 23z"/>'],
    'pg-envelope': ['0 -1536 1792 1792', '<path transform="scale(1,-1)" d="M1792 826v-794q0 -66 -47 -113t-113 -47h-1472q-66 0 -113 47t-47 113v794q44 -49 101 -87q362 -246 497 -345q57 -42 92.5 -65.5t94.5 -48t110 -24.5h1h1q51 0 110 24.5t94.5 48t92.5 65.5q170 123 498 345q57 39 100 87zM1792 1120q0 -79 -49 -151t-122 -123 q-376 -261 -468 -325q-10 -7 -42.5 -30.5t-54 -38t-52 -32.5t-57.5 -27t-50 -9h-1h-1q-23 0 -50 9t-57.5 27t-52 32.5t-54 38t-42.5 30.5q-91 64 -262 182.5t-205 142.5q-62 42 -117 115.5t-55 136.5q0 78 41.5 130t118.5 52h1472q65 0 112.5 -47t47.5 -113z"/>'],
    'pg-upload': ['0 0 512 512', '<path d="M296 384h-80c-13.3 0-24-10.7-24-24V192h-87.7c-17.8 0-26.7-21.5-14.1-34.1L242.3 5.7c7.5-7.5 19.8-7.5 27.3 0l152.2 152.2c12.6 12.6 3.7 34.1-14.1 34.1H320v168c0 13.3-10.7 24-24 24zm216-8v112c0 13.3-10.7 24-24 24H24c-13.3 0-24-10.7-24-24V376c0-13.3 10.7-24 24-24h136v8c0 30.9 25.1 56 56 56h80c30.9 0 56-25.1 56-56v-8h136c13.3 0 24 10.7 24 24zm-124 88c0-11-9-20-20-20s-20 9-20 20 9 20 20 20 20-9 20-20zm64 0c0-11-9-20-20-20s-20 9-20 20 9 20 20 20 20-9 20-20z"/>'],
    'pg-camera': ['0 0 512 512', '<path d="M512 144v288c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V144c0-26.5 21.5-48 48-48h88l12.3-32.9c7-18.7 24.9-31.1 44.9-31.1h125.5c20 0 37.9 12.4 44.9 31.1L376 96h88c26.5 0 48 21.5 48 48zM376 288c0-66.2-53.8-120-120-120s-120 53.8-120 120 53.8 120 120 120 120-53.8 120-120zm-32 0c0 48.5-39.5 88-88 88s-88-39.5-88-88 39.5-88 88-88 88 39.5 88 88z"/>'],
    'pg-forum': ['0 0 16 16', '<path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/><path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z"/>'],
    'pg-info': ['0 0 16 16', '<path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/>'],
    'pg-forum20': ['0 0 16 16', '<path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4.414a1 1 0 0 0-.707.293L.854 15.146A.5.5 0 0 1 0 14.793V2zm5 4a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm4 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm3 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/>'],
    'pg-forum19': ['0 0 16 16', '<path d="M9.293 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.707A1 1 0 0 0 13.707 4L10 .293A1 1 0 0 0 9.293 0zM9.5 3.5v-2l3 3h-2a1 1 0 0 1-1-1zM6 6.883a.5.5 0 0 1 .757-.429l3.528 2.117a.5.5 0 0 1 0 .858l-3.528 2.117a.5.5 0 0 1-.757-.43V6.884z"/>'],
    'pg-forum6': ['0 0 16 16', '<path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7.029 7.029 0 0 0 2.79-.588zM5.21 3.088A7.028 7.028 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474L5.21 3.089z"/><path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829l-2.83-2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12-.708.708z"/>'],
    'arrow-down': '<path fill-rule="evenodd" d="M8 1a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L7.5 13.293V1.5A.5.5 0 0 1 8 1"/>',
    'arrow-up': '<path fill-rule="evenodd" d="M8 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 1 0 .708.708L7.5 2.707V14.5a.5.5 0 0 0 .5.5"/>',
    'pencil': '<path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.5.5 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11z"/>',
    'x-lg': '<path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>',
    'send-fill': '<path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z"/>',
    'emoji-smile': '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/><path d="M4.285 9.567a.5.5 0 0 1 .683.183A3.5 3.5 0 0 0 8 11.5a3.5 3.5 0 0 0 3.032-1.75.5.5 0 1 1 .866.5A4.5 4.5 0 0 1 8 12.5a4.5 4.5 0 0 1-3.898-2.25.5.5 0 0 1 .183-.683M7 6.5C7 7.328 6.552 8 6 8s-1-.672-1-1.5S5.448 5 6 5s1 .672 1 1.5m4 0c0 .828-.448 1.5-1 1.5s-1-.672-1-1.5S9.448 5 10 5s1 .672 1 1.5"/>',
    'emoji-expressionless': '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/><path d="M4 10.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5m5 0a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>',
    'people-fill': '<path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>',
    'chat-dots-fill': '<path d="M16 8c0 3.866-3.582 7-8 7a9 9 0 0 1-2.347-.306c-.584.296-1.925.864-4.181 1.234-.2.032-.352-.176-.273-.362.354-.836.674-1.95.77-2.966C.744 11.37 0 9.76 0 8c0-3.866 3.582-7 8-7s8 3.134 8 7M5 8a1 1 0 1 0-2 0 1 1 0 0 0 2 0m4 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0m3 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2"/>',
    'lock-fill': '<path fill-rule="evenodd" d="M8 0a4 4 0 0 1 4 4v2.05a2.5 2.5 0 0 1 2 2.45v5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 13.5v-5a2.5 2.5 0 0 1 2-2.45V4a4 4 0 0 1 4-4m0 1a3 3 0 0 0-3 3v2h6V4a3 3 0 0 0-3-3"/>',
    'pause-fill': '<path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5m5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5"/>',
    'rewind-fill': '<path d="M8.404 7.304a.802.802 0 0 0 0 1.392l6.363 3.692c.52.302 1.233-.043 1.233-.696V4.308c0-.653-.713-.998-1.233-.696z"/><path d="M.404 7.304a.802.802 0 0 0 0 1.392l6.363 3.692c.52.302 1.233-.043 1.233-.696V4.308c0-.653-.713-.998-1.233-.696z"/>',
    'fast-forward-fill': '<path d="M7.596 7.304a.802.802 0 0 1 0 1.392l-6.363 3.692C.713 12.69 0 12.345 0 11.692V4.308c0-.653.713-.998 1.233-.696z"/><path d="M15.596 7.304a.802.802 0 0 1 0 1.392l-6.363 3.692C8.713 12.69 8 12.345 8 11.692V4.308c0-.653.713-.998 1.233-.696z"/>',
    'volume-up-fill': '<path d="M11.536 14.01A8.47 8.47 0 0 0 14.026 8a8.47 8.47 0 0 0-2.49-6.01l-.708.707A7.48 7.48 0 0 1 13.025 8c0 2.071-.84 3.946-2.197 5.303z"/><path d="M10.121 12.596A6.48 6.48 0 0 0 12.025 8a6.48 6.48 0 0 0-1.904-4.596l-.707.707A5.48 5.48 0 0 1 11.025 8a5.48 5.48 0 0 1-1.61 3.89z"/><path d="M8.707 11.182A4.5 4.5 0 0 0 10.025 8a4.5 4.5 0 0 0-1.318-3.182L8 5.525A3.5 3.5 0 0 1 9.025 8 3.5 3.5 0 0 1 8 10.475zM6.717 3.55A.5.5 0 0 1 7 4v8a.5.5 0 0 1-.812.39L3.825 10.5H1.5A.5.5 0 0 1 1 10V6a.5.5 0 0 1 .5-.5h2.325l2.363-1.89a.5.5 0 0 1 .529-.06"/>',
    'box-arrow-up-right': '<path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5"/><path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0z"/>',
    'award': '<path d="M9.669.864 8 0 6.331.864l-1.858.282-.842 1.68-1.337 1.32L2.6 6l-.306 1.854 1.337 1.32.842 1.68 1.858.282L8 12l1.669-.864 1.858-.282.842-1.68 1.337-1.32L13.4 6l.306-1.854-1.337-1.32-.842-1.68zm1.196 1.193.684 1.365 1.086 1.072L12.387 6l.248 1.506-1.086 1.072-.684 1.365-1.51.229L8 10.874l-1.355-.702-1.51-.229-.684-1.365-1.086-1.072L3.614 6l-.25-1.506 1.087-1.072.684-1.365 1.51-.229L8 1.126l1.356.702z"/><path d="M4 11.794V16l4-1 4 1v-4.206l-2.018.306L8 13.126 6.018 12.1z"/>',
    'slash-circle': '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/><path d="M11.354 4.646a.5.5 0 0 0-.708 0l-6 6a.5.5 0 0 0 .708.708l6-6a.5.5 0 0 0 0-.708"/>',
    'play-circle': '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/><path d="M6.271 5.055a.5.5 0 0 1 .52.038l3.5 2.5a.5.5 0 0 1 0 .814l-3.5 2.5A.5.5 0 0 1 6 10.5v-5a.5.5 0 0 1 .271-.445"/>',
    'arrow-repeat': '<path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41m-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9"/><path fill-rule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5 5 0 0 0 8 3M3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9z"/>',
    'image': '<path d="M6.002 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/><path d="M2.002 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2h-12zm12 1a1 1 0 0 1 1 1v6.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062L1.002 12V3a1 1 0 0 1 1-1h12z"/>',
    'paperclip': '<path d="M4.5 3a2.5 2.5 0 0 1 5 0v9a1.5 1.5 0 0 1-3 0V5a.5.5 0 0 1 1 0v7a.5.5 0 0 0 1 0V3a1.5 1.5 0 1 0-3 0v9a2.5 2.5 0 0 0 5 0V5a.5.5 0 0 1 1 0v7a3.5 3.5 0 1 1-7 0V3z"/>',
    'download': '<path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/><path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>',
    'file-down': '<path d="M8.5 6.5a.5.5 0 0 0-1 0v3.793L6.354 9.146a.5.5 0 1 0-.708.708l2 2a.5.5 0 0 0 .708 0l2-2a.5.5 0 0 0-.708-.708L8.5 10.293V6.5z"/><path d="M14 14V4.5L9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2zM9.5 3A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5v2z"/>',
    'file-earmark-text': '<path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/><path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>'
  };
  const iconTpl = new Map();
  function icon(n) {
    let t = iconTpl.get(n);
    if (!t) {
      t = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      t.setAttribute('class', 'bi');
      const d = ICONS[n] || '';
      t.setAttribute('viewBox', Array.isArray(d) ? d[0] : '0 0 16 16');
      t.setAttribute('aria-hidden', 'true');
      t.innerHTML = Array.isArray(d) ? d[1] : d;
      iconTpl.set(n, t);
    }
    return t.cloneNode(true);
  }
  const btn = (cls, ic, label, props) => h('button', { class: cls, ...props }, icon(ic), label ? h('span', { text: label }) : null);

  const host = document.createElement('div');
  host.style.cssText = 'all:initial';
  const shadow = host.attachShadow({ mode: 'closed' });

  const greetText = h('div');
  let greetAv = avatarEl('?', null, 'lg');
  const greet = h('div', { class: 'greet' }, greetAv, greetText);
  const acctEl = h('div', { class: 'muted' });
  const renameBtn1 = h('button', { class: 'link', text: 'Átnevezés', onclick: () => askName() });
  const renameBtn2 = h('button', { class: 'link', text: 'Átnevezés', onclick: () => askName() });
  const note = h('div', { class: 'note' });
  const codeField = h('input', { class: 'field code-in', placeholder: 'Szoba kódja', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: '8', inputmode: 'text' });
  const tidyCode = () => {
    const v = codeField.value.split('').filter(ch => CODE_ABC.includes(ch.toLowerCase())).join('').slice(0, CODE_LEN);
    if (codeField.value !== v) codeField.value = v;
  };
  codeField.addEventListener('input', e => { if (!e.isComposing) tidyCode(); });
  codeField.addEventListener('compositionend', tidyCode);
  codeField.addEventListener('keydown', e => { if (e.key === 'Enter') joinRoom(codeField.value); });
  const inviteBtn = btn('btn', 'play-fill', 'Belépés', { onclick: () => joinRoom(inviteCode) });
  const setupEl = h('div', { class: 'top' },
    greet,
    acctEl,
    renameBtn1,
    note,
    inviteBtn,
    btn('btn', 'plus-lg', 'Új szoba', { onclick: createRoom }),
    h('div', { class: 'row' }, codeField, btn('btn sec', 'box-arrow-in-right', 'Belépés', { style: 'flex:0 0 auto;width:auto', onclick: () => joinRoom(codeField.value) })));

  const dot = h('span', { class: 'dot' });
  const CONN_TXT = { wait: 'Csatlakozás…', ok: 'Csatlakozva', off: 'Nincs net', err: 'Hiba' };
  const connTexts = {};
  for (const k in CONN_TXT) connTexts[k] = h('span', { text: CONN_TXT[k] });
  const connText = h('span', { class: 'ctext' }, ...Object.values(connTexts));
  const activityEl = h('div', { class: 'activity' });
  const tapBtn = btn('btn', 'play-fill', 'Indítás', { style: 'display:none', onclick: () => {
    const v = getVideo();
    tapBtn.style.display = 'none';
    updateStatus();
    if (!v) return;
    if (tapMode === 'unmute') { setMuted(v, false); setActivity(''); return; }
    expectEv('play');
    v.play().then(() => { setActivity(''); requestSync(); }, () => {});
  } });
  const hostTxt = h('div');
  const thumbEl = fixThumb(h('img', { class: 'vthumb', alt: '', decoding: 'async', referrerpolicy: 'same-origin' }));
  let thumbBad = '';
  thumbEl.addEventListener('error', () => { thumbBad = thumbEl.getAttribute('src'); thumbEl.style.display = 'none'; });
  const vcapEl = h('div', { class: 'vcap' }), vtitleEl = h('div', { class: 'vtitle' });
  function jumpBack() {
    const p = videoPath(roomV);
    if (!p) return;
    if (VPATH && sameVideo(VPATH, p)) { takeOver(false); return; }
    navigating = true;
    claimLead(true);
    openVideo(p);
  }
  const vcard = h('div', { class: 'vcard', role: 'button', tabindex: '0', onclick: jumpBack,
    onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jumpBack(); } } },
    thumbEl, h('div', { class: 'vinfo' }, vcapEl, vtitleEl), icon('arrow-right-circle'));
  const jumpBtn = btn('btn', 'play-circle', 'Nézés itt', { onclick: jumpBack });
  const lockBtn = btn('btn sec', 'lock', 'Korlátozás', { onclick: () => setLock(!locked) });
  const fmodeBtn = btn('btn sec', 'paperclip', 'Fájlok: mindenki', { onclick: () => setFileMode((fileMode + 1) % 3) });
  const fmodeNote = h('div', { class: 'locknote fnote' });
  const lockNote = h('div', { class: 'locknote' });
  const apNote = h('div', { class: 'locknote fnote open' });
  const hostInfo = h('div', { class: 'hinfo' }, hostTxt, lockNote, fmodeNote, apNote);
  const showBtn = btn('btn', 'broadcast', 'Ezt nézzük', { title: 'A szoba is ezt a videót nézze', onclick: showToRoom });
  const noticeAdd = btn('btn sec', 'plus-lg', 'Listához adás', { title: 'Ez a videó a lista végére', onclick: () => {
    const id = vidId(VPATH);
    if (id && suggest({ id, p: VPATH, t: pageLabel(), d: Math.round(videoLen()) })) drawHost();
  } });
  const noticeClose = btn('btn sec', 'x-lg', 'Bezárás', { title: 'Itt nézed tovább; a másik lapon megáll a videó', onclick: closeNotice });
  const noticeEl = h('div', { class: 'box notice', style: 'display:none' }, vcard, h('div', { class: 'nbtns' }, showBtn, noticeAdd, noticeClose));
  let noticeOff = sess.get('tcwt_noticeoff') || '';
  const noticeKey = () => (vidId(roomV) || '-') + '|' + (vidId(VPATH) || location.pathname);
  function closeNotice() {
    noticeOff = noticeKey();
    sess.set('tcwt_noticeoff', noticeOff);
    askEl.hidden = true; askDismissed = true;
    if (room) claimLead(false);
    const v = getVideo();
    if (v && v.paused && !v.ended) { expectEv('play'); v.play().catch(() => {}); }
    drawHost(); updateStatus();
  }
  const hostBox = h('div', { class: 'box hbox' }, hostInfo, jumpBtn, lockBtn, fmodeBtn);
  const countEl = h('span');
  const banTitle = h('div', { class: 'muted' });
  const banList = h('div');
  const banBox = h('div', { class: 'box', style: 'display:none' }, banTitle, banList);
  const membersEl = h('div');
  const codeEl = h('div', { class: 'code' });
  let codePinned = false, codeHover = false;
  const eyeBtn = btn('eye', 'eye', '', { 'aria-label': 'Kód mutatása', title: 'Kód mutatása',
    onclick: () => { codePinned = !codePinned; renderCode(); },
    onmouseenter: () => { codeHover = true; renderCode(); },
    onmouseleave: () => { codeHover = false; renderCode(); } });
  function renderCode() {
    const vis = codePinned || codeHover;
    codeEl.textContent = vis ? room.toUpperCase() : '•'.repeat(room.length || 8);
    codeEl.classList.toggle('masked', !vis);
    eyeBtn.replaceChildren(icon(vis ? 'eye-slash' : 'eye'));
    eyeBtn.setAttribute('aria-pressed', String(codePinned));
  }
  const codeBtn = btn('btn sec', 'clipboard', 'Másolás', { style: 'flex:0 0 auto;width:auto', onclick: copyCode });
  let leaveArmed = null;
  const leaveBtn = btn('btn danger', 'box-arrow-right', 'Kilépés', { onclick: () => {
    if (leaveArmed) { clearTimeout(leaveArmed); leaveArmed = null; resetLeave(); leaveRoom(); return; }
    leaveBtn.classList.add('armed');
    leaveBtn.replaceChildren(icon('exclamation-circle'), h('span', { text: 'Biztos?' }));
    leaveArmed = setTimeout(() => { leaveArmed = null; resetLeave(); }, 3500);
  } });
  function resetLeave() {
    leaveBtn.classList.remove('armed');
    leaveBtn.replaceChildren(icon('box-arrow-right'), h('span', { text: 'Kilépés' }));
  }
  function section(key, title, ...content) {
    const head = h('button', { class: 'sechead', type: 'button' }, icon('chevron-down'), title);
    const sec = h('div', { class: 'sect' }, head, h('div', { class: 'secbody' }, ...content));
    const set = v => {
      sec.classList.toggle('collapsed', v);
      head.setAttribute('aria-expanded', String(!v));
      head.title = v ? 'Kinyitás' : 'Összecsukás';
    };
    set(store.get('tcwt_col_' + key) === '1');
    sec._toggle = v => { set(v); store.set('tcwt_col_' + key, v ? '1' : '0'); nextFrame(updateMore); };
    head.addEventListener('click', () => sec._toggle(!sec.classList.contains('collapsed')));
    return sec;
  }
  let askDismissed = false;
  const hostDevice = () => !!(room && hostConfirmed && hostRec && hostRec.c === cid);
  function showToRoom() {
    askEl.hidden = true; askDismissed = true; updateStatus();
    if (!VPATH || !hostDevice()) return;
    claimLead(true);
    if (!isHost) setHost(cid, shown(), tabId, true);
    else sendState();
  }
  const askEl = h('div', { class: 'box ask', hidden: 'hidden' },
    h('div', { class: 'asktxt', text: 'Ezt a videót mutasd a szobának is?' }),
    h('div', { class: 'row' },
      btn('btn', 'broadcast', 'Igen', { onclick: showToRoom }),
      btn('btn sec', 'person', 'Csak én nézem', { onclick: () => { askEl.hidden = true; askDismissed = true; updateStatus(); } })));
  const statusEl = h('div', { class: 'status', hidden: 'hidden' }, askEl, tapBtn, activityEl);
  const qCount = h('span', { text: 'Lista' });
  const qSearchIn = h('input', { class: 'field qin', type: 'search', placeholder: 'Keress, vagy illessz be linket', autocomplete: 'off', maxlength: '1500', enterkeyhint: 'search', 'aria-label': 'Keresés vagy videólink' });
  const qSearchBtn = btn('btn sec qbtn', 'search', '', { type: 'button', 'aria-label': 'Keresés', title: 'Keresés', onclick: () => runSearch() });
  qSearchIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
  qSearchIn.addEventListener('input', () => { if (!qSearchIn.value.trim()) { searchSeq++; qResults.hidden = true; qResults.replaceChildren(); } });
  qSearchIn.addEventListener('paste', () => setTimeout(() => { if (parseLink(qSearchIn.value.trim())) runSearch(); }, 0));
  const qResults = h('div', { class: 'qres', hidden: 'hidden' });
  const qHereBtn = btn('btn sec qhere', 'plus-lg', 'Videó hozzáadása a listához', { type: 'button', onclick: () => {
    const id = vidId(VPATH);
    if (id) suggest({ id, p: VPATH, t: pageLabel(), d: Math.round(videoLen()) });
    renderQueue();
  } });
  const qList = h('div', { class: 'qlist' });
  const parseDur = s => { const m = /(?:(\d+):)?(\d{1,2}):(\d{2})/.exec(s || ''); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : 0; };
  function parseSearch(html, max) {
    const d = typeof html === 'string' ? new DOMParser().parseFromString(html, 'text/html') : html;
    const out = [], got = new Set();
    for (const box of d.querySelectorAll('.thumb-overlay')) {
      const a = box.closest('a[href]');
      let u; try { u = new URL(a ? a.getAttribute('href') : '', location.origin); } catch (e) { continue; }
      const id = u.origin === location.origin ? vidId(u.pathname) : null;
      if (!id || got.has(id)) continue;
      got.add(id);
      const img = box.querySelector('img'), tm = box.querySelector('.time');
      const tp = img && /\/media\/videos\/tmb\d{0,3}\/(\d{1,10})\/(\d{1,3}\.jpg)/.exec(img.getAttribute('src') || '');
      if (tp && tp[1] === id) noteThumb(id, tp[2]);
      const vl = box.closest('.videolist') || (a && a.parentElement), vw = vl && vl.querySelector('.content-views');
      const vn = vw ? parseInt((/\d+/.exec(vw.textContent) || [''])[0], 10) : NaN;
      out.push({ id, p: videoPath(u.pathname) || '/video/' + id, t: clean((img && (img.getAttribute('title') || img.getAttribute('alt'))) || 'Videó', TITLE_MAX), d: parseDur(tm ? tm.textContent : ''), a18: !!(img && img.classList.contains('BLURTHIS')), v: isFinite(vn) ? vn : 0 });
      if (out.length >= (max || 24)) break;
    }
    return out;
  }
  let searchSeq = 0;
  function parseLink(q) {
    const m = /^(?:https?:\/\/)?(?:www\.)?trashcity\.net(\/video\/\d+[^\s#?]*)([^\s]*)$/i.exec(q) || /^(\/video\/\d+[^\s#?]*)([^\s]*)$/.exec(q);
    if (!m) return null;
    let path = m[1].replace(/\/+$/, '');
    try { path = new URL(path, location.origin).pathname; } catch (e) { return null; }
    const id = vidId(path);
    if (!id) return null;
    const tm = /[?&#]t=([\d.:hms]+)/i.exec(m[2] || '');
    let s = 0;
    if (tm) {
      const v = tm[1];
      if (/^\d+(\.\d+)?$/.test(v)) s = +v;
      else if (/^\d+(:\d{1,2}){1,2}$/.test(v)) s = v.split(':').reduce((a, x) => a * 60 + +x, 0);
      else { const hms = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/i.exec(v); if (hms) s = (+hms[1] || 0) * 3600 + (+hms[2] || 0) * 60 + (+hms[3] || 0); }
    }
    return { id, p: videoPath(path) || '/video/' + id, s: s >= 1 && s < 86400 ? Math.floor(s) : 0 };
  }
  async function linkResult(l) {
    try {
      let d = null, t = '';
      const first = siteCred();
      for (const cred of first === 'omit' ? ['omit', 'same-origin'] : ['same-origin']) {
        const r = await siteFetch(location.origin + '/video/' + l.id, cred, true);
        if (!r.ok || /notfound|video_missing/i.test(r.url)) continue;
        d = new DOMParser().parseFromString(await r.text(), 'text/html');
        const og = d.querySelector('meta[property="og:title"]'), h1 = d.querySelector('h1');
        t = clean(((og && og.content) || (h1 && h1.textContent) || '').replace(/\s+/g, ' ').trim(), TITLE_MAX);
        if (t) break;
      }
      if (!t) return [];
      let a18 = false;
      try { const r = parseVideoPage(d); a18 = r.a18; if (!viDone(l.id)) viSet(l.id, r); } catch (e) {}
      const it = qItem({ id: l.id, p: l.p, t, d: vinfo[l.id] && vinfo[l.id].d, s: l.s, a18 });
      return it ? [it] : [];
    } catch (e) { return null; }
  }
  async function runSearch() {
    const raw = qSearchIn.value.replace(/\s+/g, ' ').trim();
    const link = parseLink(raw.slice(0, 1500));
    const q = raw.slice(0, 80);
    const my = ++searchSeq;
    if (!q) { qResults.hidden = true; qResults.replaceChildren(); return; }
    qResults.hidden = false;
    qResults.replaceChildren(h('div', { class: 'muted qnote', text: link ? 'Videó betöltése…' : 'Keresés…' }));
    let items = null;
    if (link) {
      items = await linkResult(link);
      if (my !== searchSeq) return;
      if (!items) { qResults.replaceChildren(h('div', { class: 'muted qnote', text: 'A videót nem sikerült betölteni.' })); return; }
      qResults.replaceChildren(...(items.length ? items.map(it => qRow(it, 'res')) : [h('div', { class: 'muted qnote', text: 'Ez a videó nem található.' })]));
      return;
    }
    try {
      const r = await siteFetch(location.origin + '/search/videos/' + encodeURIComponent(q), 'same-origin', true);
      if (r.ok) items = parseSearch(await r.text());
    } catch (e) {}
    if (my !== searchSeq) return;
    if (!items) { qResults.replaceChildren(h('div', { class: 'muted qnote', text: 'A keresés nem sikerült.' })); return; }
    qResults.replaceChildren(...(items.length ? items.map(it => qRow(it, 'res')) : [h('div', { class: 'muted qnote', text: 'Nincs találat.' })]));
  }
  const isA18 = (id, it) => !!((it && it.a18) || (vinfo[id] && vinfo[id].a18));
  function watchedFrac(id, d) {
    let p = NaN;
    try { p = parseFloat(localStorage.getItem('videoPlaybackPosition_' + id)); } catch (e) {}
    const len = d > 0 ? d : (vinfo[id] && vinfo[id].d) || 0;
    return isFinite(p) && p >= 3 && len > 0 ? Math.min(1, p / len) : 0;
  }
  function paintBar(bar) {
    const f = watchedFrac(bar.dataset.vid, +bar.dataset.d || 0);
    const w = f ? (f * 100).toFixed(1) + '%' : '0';
    if (bar.style.width !== w) bar.style.width = w;
    bar.style.display = f ? '' : 'none';
  }
  function wbar(id, d) {
    const bar = h('span', { class: 'wbar', 'data-vid': id, 'data-d': d > 0 ? String(Math.round(d)) : '' });
    paintBar(bar);
    return bar;
  }
  setInterval(() => { if (!document.hidden && host.isConnected) shadow.querySelectorAll('.wbar').forEach(paintBar); }, 4000);
  function thumbWrap(img, id, d) { const w = h('span', { class: 'qtw' }, img, wbar(id, d)); hoverClip(w, id, () => img.classList.contains('a18')); return w; }
  function qRow(it, mode, idx) {
    const img = fixThumb(h('img', { class: 'qthumb' + (isA18(it.id, it) ? ' a18' : ''), alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'same-origin', 'data-vid': it.id, src: tmbUrl(it.id) }));
    img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
    if (mode === 'q' && !viDone(it.id)) wantVideoInfo(it.id, true);
    const vi = vinfo[it.id] || {};
    const d = it.d || vi.d;
    const meta = [d ? fmtTime(d) : '', it.s ? 'innen: ' + fmtTime(it.s) : '', views(vi), vi.u ? userLink(vi.u, vi.un) : '', mode === 'q' && it.by ? h('span', { class: 'byline' }, 'hozzáadta: ', userLink(it.by, it.by, !acctNames().has(it.by))) : ''].filter(Boolean);
    const info = h('div', { class: 'qinfo' },
      hoverMarq(h('div', { class: 'qtitle', text: (mode === 'q' ? (idx + 1) + '. ' : '') + it.t })), meta.length ? marq('qmeta', metaLine(meta)) : null);
    const acts = h('div', { class: 'qacts' });
    const open = h('a', { class: 'qb', href: location.origin + it.p + (it.s ? '?t=' + it.s : ''), target: '_blank', rel: 'noopener',
      title: 'Megnyitás új lapon', 'aria-label': 'Megnyitás új lapon: ' + it.t, onclick: e => e.stopPropagation() }, icon('box-arrow-up-right'));
    if (mode === 'pend') {
      acts.append(btn('qb ok', 'check-lg', '', { type: 'button', title: 'Jóváhagyás', 'aria-label': 'Jóváhagyás', onclick: () => qDecide(it.id, true) }),
        btn('qb no', 'x-lg', '', { type: 'button', title: 'Elutasítás', 'aria-label': 'Elutasítás', onclick: () => qDecide(it.id, false) }), open);
      return h('div', { class: 'qrow', 'data-id': it.id }, thumbWrap(img, it.id, d), info, acts);
    }
    if (mode === 'res') {
      const row = h('div', { class: 'qrow pick', role: 'button', tabindex: '0' }, thumbWrap(img, it.id, d), info, acts);
      const mark = () => { row.classList.add('added'); row.setAttribute('aria-disabled', 'true'); row.title = locked && !canEditQ() && !inQueue(it.id) ? 'Elküldve jóváhagyásra' : 'Már a listán van'; acts.prepend(h('span', { class: 'qok' }, icon('check-lg'))); };
      const add = () => { if (!row.classList.contains('added') && suggest(it)) mark(); };
      row.title = 'Listára';
      row.addEventListener('click', add);
      row.addEventListener('keydown', e => { if (e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add(); } });
      acts.append(open);
      if (inQueue(it.id)) mark();
      return row;
    }
    const now = !!roomV && vidId(roomV) === it.id, edit = canEditQ();
    if (edit) {
      const play = btn('qb', 'play-fill', '', { type: 'button', title: 'Lejátszás most', 'aria-label': 'Lejátszás most', onclick: () => qPlay(it.id) });
      if (now) play.style.visibility = 'hidden';
      acts.append(play);
      const up = btn('qb', 'arrow-up', '', { type: 'button', title: 'Feljebb', 'aria-label': 'Feljebb', onclick: () => qUp(it.id) });
      const down = btn('qb', 'arrow-down', '', { type: 'button', title: 'Lejjebb', 'aria-label': 'Lejjebb', onclick: () => qDown(it.id) });
      if (idx === 0) up.style.visibility = 'hidden';
      if (idx === queue.length - 1) down.style.visibility = 'hidden';
      acts.append(up, down);
      acts.append(btn('qb', 'x-lg', '', { type: 'button', title: 'Törlés a listáról', 'aria-label': 'Törlés a listáról', onclick: () => qRemove(it.id) }));
    }
    acts.append(open);
    const row = h('div', { class: 'qrow' + (edit ? ' drag' : '') + (now ? ' now' : ''), 'data-id': it.id, title: now ? 'Ez megy most' : '' }, thumbWrap(img, it.id, d), info, acts);
    if (edit) row.addEventListener('pointerdown', e => qDragStart(e, row, it.id));
    return row;
  }
  let qDrag = null, qDragAt = 0;
  function qDragStart(e, row, id) {
    if (e.button !== 0 || e.pointerType === 'touch' || e.target.closest('.qb, a')) return;
    qDrag = null;
    const y0 = e.clientY;
    let on = false, to = -1, mark = null;
    const rows = () => [...qList.querySelectorAll('.qrow')];
    const clear = () => { if (mark) mark.classList.remove('dropb', 'dropa'); mark = null; };
    const move = ev => {
      if (!on) {
        if (Math.abs(ev.clientY - y0) < 6) return;
        on = true; qDrag = id; qDragAt = Date.now(); row.classList.add('dragging');
      }
      ev.preventDefault();
      const rs = rows(), from = rs.indexOf(row);
      clear();
      let t = rs.length - 1;
      for (let i = 0; i < rs.length; i++) { const b = rs[i].getBoundingClientRect(); if (ev.clientY < b.top + b.height / 2) { t = i; break; } }
      const below = ev.clientY >= rs[rs.length - 1].getBoundingClientRect().top + rs[rs.length - 1].getBoundingClientRect().height / 2;
      to = below ? rs.length - 1 : (t > from ? t - 1 : t);
      if (to !== from) { mark = below ? rs[rs.length - 1] : rs[t]; mark.classList.add(below ? 'dropa' : 'dropb'); }
      const sc = liveEl, b = sc.getBoundingClientRect();
      if (ev.clientY < b.top + 30) sc.scrollTop -= 12; else if (ev.clientY > b.bottom - 30) sc.scrollTop += 12;
    };
    const end = () => {
      window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', end, true);
      window.removeEventListener('pointercancel', end, true); window.removeEventListener('blur', end);
      if (!on) return;
      row.classList.remove('dragging'); clear(); qDrag = null;
      if (to >= 0) qMove(id, to);
      renderQueue();
    };
    window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true); window.addEventListener('blur', end);
  }
  let qSig = '';
  function renderQueue() {
    const pend = canEditQ() ? qPend : [];
    const cnt = (queue.length ? 'Lista (' + queue.length + ')' : 'Lista') + (pend.length ? ' · ' + pend.length + ' kérés' : '');
    if (qCount.textContent !== cnt) qCount.textContent = cnt;
    const curId = vidId(roomV || '');
    if (qDrag && Date.now() - qDragAt > 60000) qDrag = null;
    const sig = JSON.stringify([canEditQ(), curId, queue, queue.map(x => vinfo[x.id] ? [vinfo[x.id].at, vinfo[x.id].a18] : 0), pend.map(p => [p.it.id, p.n])]);
    if ((sig !== qSig || !qList.firstChild) && !qDrag) {
      qSig = sig;
      qList.replaceChildren(...(queue.length ? queue.map((it, i) => qRow(it, 'q', i)) : [h('div', { class: 'muted qnote', text: 'A lista üres' })]),
        ...pend.map(p => h('div', { class: 'qpend' }, h('div', { class: 'qpcap', text: p.n + ' hozzá szeretné adni:' }), qRow(p.it, 'pend'))));
    }
    const here = vidId(VPATH);
    qHereBtn.style.display = room && here && !inQueue(here) ? '' : 'none';
    qHereBtn.querySelector('span').textContent = 'Videó hozzáadása a listához';
  }
  const queueSec = section('queue', qCount, qList);
  const searchSec = section('search', h('span', { text: 'Keresés' }), h('div', { class: 'qsearch' }, qSearchIn, qSearchBtn), qResults, qHereBtn);

  const liveEl = h('div', { class: 'top live', role: 'tabpanel' },
    noticeEl,
    section('members', countEl,
      membersEl,
      banBox,
      renameBtn2),
    section('room', h('span', { text: 'Vezérlés' }),
      hostBox,
      h('div', { class: 'roomcard' },
        h('div', { class: 'muted', text: 'Szobakód' }),
        h('div', { class: 'coderow' }, codeEl, eyeBtn, codeBtn),
        leaveBtn)),
    searchSec,
    queueSec);


  const emptyEl = h('div', { class: 'empty', text: 'Még nincs üzenet.' });
  const msgsEl = h('div', { class: 'msgs' }, emptyEl);
  const inputEl = h('div', { class: 'input', contenteditable: 'true', role: 'textbox', 'aria-label': 'Üzenet',
    'data-ph': 'Írj üzenetet…', enterkeyhint: 'send', spellcheck: 'true' });
  const shake = () => { inputEl.classList.remove('slow'); void inputEl.offsetWidth; inputEl.classList.add('slow'); };
  const readableUrls = t => t.replace(URL_RE, u => { try { const d = decodeURI(u); return d.length < u.length && !/[\s<>"'`]/.test(d) && !CHAT_CTRL.test(d) ? d : u; } catch (e) { return u; } });
  const chatEd = richEditor(inputEl, { ...CHAT_OPT, onEnter: () => sendChat(), onErr: shake, onFiles: fl => stageFiles(fl), mapPaste: readableUrls,
    onEscape: () => { if (editing) stopEdit(true); },
    onKey: e => {
      if (e.key !== 'ArrowUp' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || editing || pendingFile || chatEd.value().trim()) return false;
      const r = [...chatLog].reverse().find(canEdit);
      if (!r) return false;
      startEdit(r);
      return true;
    } });
  const epanel = h('div', { class: 'epanel' },
    h('div', { class: 'ehead' }, h('span', { text: 'Smiley-k' }),
      btn('x', 'x-lg', '', { 'aria-label': 'Smiley-k bezárása', onclick: () => toggleEmoji(false) })),
    h('div', { class: 'egrid' }, SMILEYS.map(f => {
      const img = smileyImg(f); img.loading = 'lazy';
      return h('button', { class: 'emo', title: smileyName(f), 'aria-label': smileyName(f), onmousedown: e => e.preventDefault(), onclick: () => insertSmiley(f) }, img);
    })));
  const etoggle = h('button', { class: 'etoggle', 'aria-label': 'Smiley-k', onclick: () => toggleEmoji() }, smileyImg('kettospont%20).png'));
  const attInput = h('input', { type: 'file', hidden: 'hidden', tabindex: '-1' });
  attInput.addEventListener('change', () => { if (attInput.files && attInput.files.length) stageFiles(attInput.files); attInput.value = ''; });
  const attBox = h('div', { class: 'att', hidden: 'hidden' });
  const editBar = h('div', { class: 'att edbar', hidden: 'hidden' }, icon('pencil'), h('span', { class: 'attname', text: 'Üzenet szerkesztése · Esc: mégse' }),
    btn('x attx', 'x-lg', '', { 'aria-label': 'Szerkesztés megszakítása', onclick: () => stopEdit(true) }));
  const attBtn = btn('x attb', 'paperclip', '', { title: 'Kép vagy fájl küldése', 'aria-label': 'Kép vagy fájl küldése', onclick: () => attInput.click() });
  const chatEl = h('div', { role: 'tabpanel', style: 'display:flex;flex-direction:column;flex:1 1 0;min-height:0' },
    msgsEl,
    h('div', { class: 'ctools' }, chatEd.tools, attBox, editBar, attBtn, attInput),
    h('div', { class: 'composer' }, etoggle, inputEl, btn('send', 'send-fill', '', { 'aria-label': 'Küldés', onclick: sendChat })));

  const hasFiles = e => !!(e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files'));
  chatEl.addEventListener('dragover', e => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; chatEl.classList.add('dropping'); });
  chatEl.addEventListener('dragleave', e => { if (!chatEl.contains(e.relatedTarget)) chatEl.classList.remove('dropping'); });
  chatEl.addEventListener('drop', e => { chatEl.classList.remove('dropping'); if (!hasFiles(e)) return; e.preventDefault(); stageFiles(e.dataTransfer.files); });
  const connChip = h('span', { class: 'conn', role: 'status', style: 'display:none' }, dot, connText);
  const logoEl = h('div', { class: 'logo', title: 'Trash2gether – közös nézés' });
  logoEl.innerHTML = LOGO_SVG;

  let floatOn = store.get('tcwt_float') !== '0';
  const floatBtn = btn('x', 'emoji-smile', '', { onclick: () => setFloat(!floatOn) });
  function setFloat(on) {
    floatOn = on;
    store.set('tcwt_float', on ? '1' : '0');
    floatBtn.classList.toggle('off', !on);
    floatBtn.replaceChildren(icon(on ? 'emoji-smile' : 'emoji-expressionless'));
    floatBtn.title = on ? 'Lebegő smiley-k: be' : 'Lebegő smiley-k: ki';
    floatBtn.setAttribute('aria-label', floatBtn.title);
    if (!on) floatLayer.querySelectorAll('.float').forEach(e => e.remove());
  }
  let myNote = cleanNote(store.get('tcwt_note') || '');
  function getSel() { return shadow.getSelection ? shadow.getSelection() : document.getSelection(); }
  function fmtClass(f) { return [1, 2, 4, 8].filter(b => f & b).map(b => 'f' + b).join(' '); }
  const URL_RE = /(?:https?:\/\/|www\.)[^\s<>"'`]{2,400}/gi;
  function safeLink(raw) {
    let t = raw.replace(/[.,!?:;'"]+$/, '');
    while (t.endsWith(')') && (t.match(/\(/g) || []).length < (t.match(/\)/g) || []).length) t = t.slice(0, -1).replace(/[.,!?:;'"]+$/, '');
    if (t.length > 300) return null;
    let u = null;
    try { u = new URL(/^www\./i.test(t) ? 'https://' + t : t); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol) || u.username || u.password || !/^[a-z0-9.-]+$/i.test(u.hostname) || !/[a-z0-9-]\.[a-z]{2,}$/i.test(u.hostname)) return null;
    return { len: t.length, href: u.href };
  }
  function findLinks(units) {
    let str = '';
    const at = [];
    units.forEach((u, i) => { at.push(str.length); str += u.s ? ' ' : u.c; });
    at.push(str.length);
    const idx = new Map(at.map((p, i) => [p, i]));
    const out = [];
    for (const m of str.matchAll(URL_RE)) {
      if (m.index > 0 && /[\w@/.-]/.test(str[m.index - 1])) continue;
      const l = safeLink(m[0]);
      if (!l) continue;
      const a = idx.get(m.index), b = idx.get(m.index + l.len);
      if (a != null && b != null && b > a) out.push({ a, b, href: l.href });
    }
    return out;
  }
  function noteRuns(units, edit) {
    if (!edit) {
      const links = findLinks(units);
      if (links.length) {
        const out = [];
        let i = 0;
        for (const l of links) {
          if (l.a > i) out.push(...plainRuns(units.slice(i, l.a)));
          const seg = units.slice(l.a, l.b), f0 = seg[0] && seg[0].f;
          let kids = plainRuns(seg);
          if (seg.every(u => !u.s && u.f === f0)) {
            let txt = seg.map(u => u.c).join('');
            try { txt = decodeURI(txt); } catch (e) {}
            txt = chatClean(txt, 400);
            kids = [f0 ? h('span', { class: fmtClass(f0), text: txt }) : document.createTextNode(txt)];
          }
          out.push(h('a', { class: 'lnk', href: l.href, target: '_blank', rel: 'noopener noreferrer nofollow', referrerpolicy: 'no-referrer', title: l.href }, ...kids));
          i = l.b;
        }
        if (i < units.length) out.push(...plainRuns(units.slice(i)));
        return out;
      }
    }
    return plainRuns(units, edit);
  }
  function plainRuns(units, edit) {
    const out = [];
    let run = null;
    for (const u of units) {
      if (u.s) { const im = smileyImg(u.s); if (edit) im.dataset.s = u.s; out.push(im); run = null; continue; }
      if (run && run.f === u.f) { run.t += u.c; continue; }
      run = { f: u.f, t: u.c }; out.push(run);
    }
    return out.map(r => {
      if (r.nodeType) return r;
      if (!r.f) return document.createTextNode(r.t);
      const sp = h('span', { class: fmtClass(r.f), text: r.t });
      if (edit) sp.dataset.f = r.f;
      return sp;
    });
  }
  const noteParts = t => noteRuns(noteUnits(t));
  const noteBtn = btn('x', 'note', '', { onclick: e => { e.stopPropagation(); toggleNote(); } });
  const paintNoteBtn = () => {
    noteBtn.classList.toggle('has', !!myNote);
    noteBtn.title = myNote ? 'Állapotod: ' + noteString(noteUnits(myNote), true).replace(TOKEN, '☺') : 'Állapot beállítása';
    noteBtn.setAttribute('aria-label', 'Állapot');
  };
  paintNoteBtn();
  let notePop = null;
  function toggleNote(on) {
    on = typeof on === 'boolean' ? on : !(notePop && notePop.isConnected);
    if (!on) { if (notePop) notePop.remove(); noteBtn.classList.remove('on'); return; }
    notePop = buildNotePop();
    panel.append(notePop);
    noteBtn.classList.add('on');
    setTimeout(() => { const f = notePop.querySelector('.nfield'); f.focus(); const r = document.createRange(); r.selectNodeContents(f); r.collapse(false); const sel = getSel(); if (sel) { sel.removeAllRanges(); sel.addRange(r); } }, 30);
  }
  function richEditor(field, o) {
    let units = richUnits(o.initial || '', o), sel = [units.length, units.length], pend = null, snapped = false;
    const undo = [], redo = [];
    const snap = () => { undo.push({ u: units.map(x => ({ ...x })), s: sel.slice() }); if (undo.length > 60) undo.shift(); redo.length = 0; };
    const textCount = us => us.filter(u => !u.s).length, smCount = us => us.filter(u => u.s).length;
    const TAGF = { B: 1, STRONG: 1, I: 2, EM: 2, U: 4, S: 8, STRIKE: 8, DEL: 8 };
    function readDom() {
      const out = [];
      let bad = false;
      const walk = (node, f) => node.childNodes.forEach(n => {
        if (n.nodeType === 3) { for (const ch of n.nodeValue.replace(/[ \t]/g, ' ')) { if (o.allow(ch)) out.push({ c: ch, f }); else if (ch !== '\n' && ch !== '\r') bad = true; } return; }
        if (n.nodeType !== 1) return;
        if (n.nodeName === 'IMG') { if (SMILEY_SET.has(n.dataset.s)) out.push({ s: n.dataset.s }); else bad = true; return; }
        if (n.nodeName === 'BR') return;
        walk(n, f | (/^(?:[0-9]|1[0-5])$/.test(n.dataset.f || '') ? +n.dataset.f : 0) | (TAGF[n.nodeName] || 0));
      });
      walk(field, 0);
      return { out, bad };
    }
    function fix(us) {
      const out = [];
      let txt = 0, sm = 0, err = '';
      for (const u of us) {
        if (u.s) { if (sm < o.smMax) { sm++; out.push(u); } else err = err || 'sm'; continue; }
        if (u.c === ' ' && (!out.length || (o.collapse && out[out.length - 1].c === ' '))) continue;
        if (txt < o.textMax) { txt++; out.push(u); } else err = err || 'len';
      }
      return { out, err };
    }
    function toIndex(node, off) {
      if (!field.contains(node)) return units.length;
      const r = document.createRange();
      r.setStart(field, 0);
      try { r.setEnd(node, off); } catch (e) { return units.length; }
      let n = 0;
      const walk = x => x.childNodes.forEach(c => { if (c.nodeType === 3) n += Array.from(c.nodeValue).length; else if (c.nodeName === 'IMG') n++; else if (c.nodeType === 1) walk(c); });
      walk(r.cloneContents());
      return n;
    }
    function toPos(i) {
      let n = 0;
      const ls = [];
      const walk = node => node.childNodes.forEach(c => { if (c.nodeType === 3 || c.nodeName === 'IMG') ls.push(c); else if (c.nodeType === 1) walk(c); });
      walk(field);
      for (const l of ls) {
        if (l.nodeType === 3) {
          const cps = Array.from(l.nodeValue);
          if (i - n <= cps.length) return [l, cps.slice(0, i - n).join('').length];
          n += cps.length;
        } else {
          if (i <= n) return [l.parentNode, [...l.parentNode.childNodes].indexOf(l)];
          n++;
        }
      }
      return [field, field.childNodes.length];
    }
    const rangeIdx = r => { const a = toIndex(r.startContainer, r.startOffset), b = toIndex(r.endContainer, r.endOffset); return [Math.min(a, b), Math.max(a, b)]; };
    function getIdx() {
      const s2 = getSel();
      if (!s2 || !s2.rangeCount) return null;
      let r = s2.getRangeAt(0);
      if (!field.contains(r.startContainer) && typeof s2.getComposedRanges === 'function') {
        let cr = null;
        try { cr = s2.getComposedRanges({ shadowRoots: [shadow] })[0]; } catch (e) { try { cr = s2.getComposedRanges(shadow)[0]; } catch (e2) {} }
        if (cr && field.contains(cr.startContainer)) { r = document.createRange(); r.setStart(cr.startContainer, cr.startOffset); r.setEnd(cr.endContainer, cr.endOffset); }
      }
      if (!field.contains(r.startContainer)) return null;
      return rangeIdx(r);
    }
    const focused = () => shadow.activeElement === field;
    function setIdx(a, b) {
      sel = [a, b];
      if (!focused()) return;
      const r = document.createRange(), p1 = toPos(a), p2 = toPos(b);
      r.setStart(p1[0], p1[1]); r.setEnd(p2[0], p2[1]);
      const s2 = getSel(); if (s2) { s2.removeAllRanges(); s2.addRange(r); }
    }
    const caretFmt = i => {
      for (let k = i - 1; k >= 0; k--) if (!units[k].s) return units[k].f;
      for (let k = i; k < units.length; k++) if (!units[k].s) return units[k].f;
      return 0;
    };
    function curFmt() {
      const [a, b] = sel;
      if (a === b) return pend && pend.at === a ? pend.f : caretFmt(a);
      const t = units.slice(a, b).filter(u => !u.s);
      return t.length ? t.reduce((m, u) => m & u.f, 15) : caretFmt(a);
    }
    const fmtBtns = [[1, 'b', 'F', 'Félkövér (Ctrl+B)'], [2, 'i', 'D', 'Dőlt (Ctrl+I)'], [4, 'u', 'A', 'Aláhúzott (Ctrl+U)'], [8, 's', 'ab', 'Áthúzott (Ctrl+Shift+X)']].map(([bit, cls, txt, title]) => {
      const b = h('button', { type: 'button', class: 'nfmt ' + cls, text: txt, title, 'aria-label': title, 'aria-pressed': 'false' });
      b.addEventListener('mousedown', e => e.preventDefault());
      b.addEventListener('click', () => toggle(bit));
      return [bit, b];
    });
    const tools = h('div', { class: 'ntools', role: 'toolbar', 'aria-label': 'Formázás' }, ...fmtBtns.map(x => x[1]));
    function paint() {
      const f = curFmt();
      fmtBtns.forEach(([bit, b]) => b.setAttribute('aria-pressed', f & bit ? 'true' : 'false'));
      if (o.onPaint) o.onPaint(textCount(units), smCount(units));
    }
    function render(a, b) {
      field.replaceChildren(...noteRuns(units, true));
      setIdx(a, b === undefined ? a : b);
      paint();
    }
    function syncSel() {
      const i = getIdx();
      if (!i) return;
      sel = i;
      if (pend && (i[0] !== i[1] || i[0] !== pend.at)) pend = null;
      paint();
    }
    const err = k => { if (k && o.onErr) o.onErr(k); };
    function insert(newUnits, at) {
      const [a, b] = at || getIdx() || sel;
      snap();
      const before = units.slice(0, a), after = units.slice(b);
      let e = '';
      const room = o.textMax - textCount(before) - textCount(after), sroom = o.smMax - smCount(before) - smCount(after);
      let t = 0, sm = 0;
      const add = newUnits.filter(u => {
        if (u.s) { if (sm < sroom) { sm++; return true; } e = e || 'sm'; return false; }
        if (t < room) { t++; return true; } e = e || 'len'; return false;
      });
      const res = fix(before.concat(add, after));
      units = res.out;
      const keep = pend && pend.at === a && !add.length ? pend : null;
      render(Math.max(0, units.length - after.length));
      pend = keep;
      err(e || res.err);
    }
    function insertText(txt, at) {
      const [a, b] = at || getIdx() || sel;
      const fm = pend && pend.at === a ? pend.f : caretFmt(a);
      let bad = false;
      const add = [];
      for (const ch of String(txt).replace(/[\r\n\t ]/g, ' ')) { if (o.allow(ch)) add.push({ c: ch, f: fm }); else bad = true; }
      if (add.length || bad) insert(add, [a, b]);
      if (bad) err('char');
    }
    const focusField = () => { if (!focused()) { field.focus({ preventScroll: true }); setIdx(sel[0], sel[1]); } };
    function toggle(bit) {
      focusField();
      const [a, b] = getIdx() || sel;
      if (a === b) { pend = { at: a, f: curFmt() ^ bit }; sel = [a, a]; paint(); return; }
      const t = units.slice(a, b).filter(u => !u.s);
      if (!t.length) return;
      snap();
      const on = !t.every(u => u.f & bit);
      units = units.map((u, i) => i < a || i >= b || u.s ? u : { c: u.c, f: on ? u.f | bit : u.f & ~bit });
      pend = null;
      render(a, b);
    }
    function history(back) {
      const from = back ? undo : redo, to = back ? redo : undo;
      if (!from.length) return;
      to.push({ u: units, s: sel.slice() });
      const st = from.pop();
      units = st.u; pend = null;
      render(st.s[0], st.s[1]);
    }
    function afterNative() {
      const { out, bad } = readDom();
      const res = fix(out);
      const i = getIdx() || sel;
      if (!snapped && noteString(res.out) !== noteString(units)) snap();
      snapped = false;
      units = res.out;
      render(Math.min(i[0], units.length));
      err(bad ? 'char' : res.err);
    }
    field.addEventListener('beforeinput', e => {
      const t = e.inputType || '';
      if (e.isComposing || t === 'insertCompositionText') return;
      if (/^format(Bold|Italic|Underline|StrikeThrough)$/.test(t)) { e.preventDefault(); toggle({ formatBold: 1, formatItalic: 2, formatUnderline: 4, formatStrikeThrough: 8 }[t]); return; }
      if (t === 'historyUndo' || t === 'historyRedo') { e.preventDefault(); history(t === 'historyUndo'); return; }
      if (t === 'insertParagraph' || t === 'insertLineBreak') { e.preventDefault(); if (o.onEnter) o.onEnter(); return; }
      if (/^format/.test(t) || t === 'insertFromDrop' || t === 'deleteByDrag') { e.preventDefault(); return; }
      if (o.onFiles && (t === 'insertFromPaste' || t === 'insertFromDrop') && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length && !e.dataTransfer.getData('text/plain').trim()) { e.preventDefault(); o.onFiles(e.dataTransfer.files); return; }
      if (t === 'insertText' || t === 'insertReplacementText' || t === 'insertFromPaste') {
        let txt = e.data;
        if (txt == null && e.dataTransfer) txt = e.dataTransfer.getData('text/plain');
        if (txt == null) return;
        e.preventDefault();
        let at = null;
        const tr = e.getTargetRanges ? e.getTargetRanges() : [];
        if (tr.length && field.contains(tr[0].startContainer)) { const r = document.createRange(); r.setStart(tr[0].startContainer, tr[0].startOffset); r.setEnd(tr[0].endContainer, tr[0].endOffset); at = rangeIdx(r); }
        insertText(txt, at);
        return;
      }
      if (/^delete/.test(t)) { const i = getIdx(); if (i) sel = i; snap(); snapped = true; pend = null; }
    });
    field.addEventListener('input', e => { if (!e.isComposing) afterNative(); });
    field.addEventListener('compositionend', () => setTimeout(afterNative, 0));
    ['keyup', 'mouseup', 'focus'].forEach(ev => field.addEventListener(ev, () => setTimeout(syncSel, 0)));
    const onSelChange = () => { if (!field.isConnected && o.once) { document.removeEventListener('selectionchange', onSelChange); return; } if (focused()) syncSel(); };
    document.addEventListener('selectionchange', onSelChange);
    field.addEventListener('keydown', e => {
      const k = (e.key || '').toLowerCase(), mod = (e.ctrlKey || e.metaKey) && !e.altKey;
      if (!e.isComposing && o.onKey && o.onKey(e)) { e.preventDefault(); if (o.stopKeys) e.stopPropagation(); return; }
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (o.onEnter) o.onEnter(); }
      else if (e.key === 'Escape' && o.onEscape) { e.preventDefault(); o.onEscape(); }
      else if (mod && e.shiftKey && k === 'x') { e.preventDefault(); toggle(8); }
      else if (mod && !e.shiftKey && (k === 'b' || k === 'i' || k === 'u')) { e.preventDefault(); toggle({ b: 1, i: 2, u: 4 }[k]); }
      else if (mod && (k === 'z' || k === 'y')) { e.preventDefault(); history(k === 'z' && !e.shiftKey); }
      if (o.stopKeys) e.stopPropagation();
    });
    if (o.stopKeys) { field.addEventListener('keyup', e => e.stopPropagation()); field.addEventListener('keypress', e => e.stopPropagation()); }
    field.addEventListener('paste', e => {
      e.preventDefault();
      const fl = e.clipboardData && e.clipboardData.files;
      const txt0 = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
      if (o.onFiles && fl && fl.length && !txt0.trim()) { o.onFiles(fl); return; }
      let raw = (e.clipboardData && e.clipboardData.getData('text/plain') || '').replace(/\s+/g, ' ');
      if (raw && o.mapPaste) raw = o.mapPaste(raw);
      if (raw) insertText(raw);
    });
    field.addEventListener('drop', e => e.preventDefault());
    field.addEventListener('dragstart', e => e.preventDefault());
    function pull() {
      const res = fix(readDom().out);
      if (noteString(res.out) !== noteString(units)) { units = res.out; pend = null; }
    }
    field.replaceChildren(...noteRuns(units, true));
    paint();
    return {
      tools,
      units: () => units,
      value: () => { pull(); return noteString(units); },
      text: () => { pull(); return noteString(units, true).replace(TOKEN, ''); },
      textCount: () => textCount(units),
      smCount: () => smCount(units),
      set(v) { units = richUnits(v || '', o); pend = null; undo.length = redo.length = 0; render(units.length); },
      insertSmiley(f, focus) { if (focus !== false) focusField(); insert([{ s: f }]); },
      insertText(t) { focusField(); insertText(t); },
      toggle, focus: focusField
    };
  }
  function buildNotePop() {
    const field = h('div', { class: 'nfield', contenteditable: 'true', role: 'textbox', 'aria-label': 'Állapot', 'data-ph': 'Adj meg egy státuszt', spellcheck: 'false' });
    const count = h('span', { class: 'ncount' });
    const hint = h('div', { class: 'nerr', role: 'alert', hidden: 'hidden' });
    let hintT = null;
    const showErr = msg => { hint.textContent = msg; hint.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => { hint.hidden = true; }, 3500); };
    const ERRS = { char: 'A szöveg érvénytelen karaktert tartalmaz!', len: 'Legfeljebb ' + NOTE_TEXT_MAX + ' karakter lehet.', sm: 'Legfeljebb ' + NOTE_SMILEY_MAX + ' smiley lehet.' };
    const ed = richEditor(field, { ...NOTE_OPT, initial: myNote, once: true, stopKeys: true,
      onErr: k => showErr(ERRS[k]), onEnter: () => commit(), onEscape: () => toggleNote(false),
      onPaint: (t, sm) => { count.textContent = t + '/' + NOTE_TEXT_MAX + ' · ' + sm + '/' + NOTE_SMILEY_MAX + ' smiley'; } });
    const tools = ed.tools;
    const kb = h('div', { class: 'nkeys', role: 'group', 'aria-label': 'Smiley-k' }, ...SMILEYS.map(f => {
      const b = h('button', { type: 'button', class: 'nkey', title: smileyName(f) }, smileyImg(f));
      b.addEventListener('mousedown', e => e.preventDefault());
      b.addEventListener('click', () => { if (ed.smCount() >= NOTE_SMILEY_MAX) { showErr(ERRS.sm); return; } ed.insertSmiley(f); });
      return b;
    }));
    function commit() {
      const v = cleanNote(codesToSmileys(ed.value()));
      if (v !== myNote) {
        myNote = v;
        if (v) store.set('tcwt_note', v); else store.del('tcwt_note');
        paintNoteBtn();
        if (room) { announce(); renderMembers(); }
      }
      toggleNote(false);
    }
    const pop = h('div', { class: 'notepop', role: 'dialog', 'aria-label': 'Állapot' },
      h('div', { class: 'nhead' }, h('span', { class: 'ntitle', text: 'Állapot' }), count,
        btn('x nclose', 'x-lg', '', { title: 'Bezárás', 'aria-label': 'Bezárás', onclick: () => toggleNote(false) })),
      tools, field, hint, kb,
      h('div', { class: 'nrow' },
        btn('btn sec', 'trash', 'Törlés', { title: 'Állapot törlése', onclick: () => { ed.set(''); commit(); } }),
        btn('btn', 'check-lg', 'Mentés', { onclick: commit })));
    pop.addEventListener('pointerdown', e => e.stopPropagation());
    return pop;
  }
  shadow.addEventListener('pointerdown', e => { if (notePop && notePop.isConnected && !e.composedPath().includes(notePop) && !e.composedPath().includes(noteBtn)) toggleNote(false); });
  const headEl = h('header', { title: 'Húzd a mozgatáshoz · dupla katt: alaphelyzet' },
    logoEl, connChip, h('div', { class: 'hsp' }), noteBtn, floatBtn, btn('x', 'x-lg', '', { 'aria-label': 'Bezár', onclick: () => togglePanel(false) }));
  const RZ = [['l', -1, 0], ['r', 1, 0], ['t', 0, -1], ['b', 0, 1], ['tl', -1, -1], ['tr', 1, -1], ['bl', -1, 1], ['br', 1, 1]];
  const rzEls = RZ.map(([k, dx, dy]) => { const el = h('div', { class: 'rz rz-' + k }); el.addEventListener('pointerdown', e => startResize(e, dx, dy)); return el; });
  const chatCnt = h('span', { class: 'cnt' }), roomNum = h('span', { class: 'num' });
  const tabRoom = h('button', { class: 'tab', role: 'tab', type: 'button', onclick: () => setView('room') }, icon('people-fill'), h('span', { text: 'Szoba' }), roomNum);
  const tabChat = h('button', { class: 'tab', role: 'tab', type: 'button', onclick: () => setView('chat') }, icon('chat-dots-fill'), h('span', { text: 'Chat' }), chatCnt);
  const tabsEl = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Nézet' }, tabRoom, tabChat);
  tabsEl.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    setView(view === 'chat' ? 'room' : 'chat');
    (view === 'chat' ? tabChat : tabRoom).focus();
  });
  let view = store.get('tcwt_view') === 'room' ? 'room' : 'chat';
  const verMsg = h('span', { class: 'vmsg', role: 'status', 'aria-live': 'polite' });
  let verMsgT = null, verBusy = false;
  const showVerMsg = (ic, txt, cls, ms) => {
    clearTimeout(verMsgT);
    verMsg.className = 'vmsg on' + (cls ? ' ' + cls : '');
    verMsg.replaceChildren(icon(ic), h('span', { text: txt }));
    if (ms) verMsgT = setTimeout(() => { verMsg.classList.remove('on'); }, ms);
  };
  const verEl = h('button', { class: 'ver', type: 'button', onclick: () => {
    if (availVer) { window.open(updLink(availVer), '_blank', 'noopener'); return; }
    if (verBusy) return;
    verBusy = true;
    verEl.classList.add('busy');
    showVerMsg('arrow-repeat', 'Frissítés keresése…', 'spin');
    checkUpdate(true, v => {
      verBusy = false;
      verEl.classList.remove('busy');
      paintVer();
      if (availVer) showVerMsg('arrow-up', 'Új verzió: v' + availVer, 'new', 6000);
      else if (v) showVerMsg('check-lg', 'Ez a legfrissebb verzió', 'ok', 3500);
      else showVerMsg('exclamation-circle', 'Most nem sikerült ellenőrizni', 'err', 4000);
    });
  } });
  function paintVer() {
    verEl.classList.toggle('new', !!availVer);
    verEl.replaceChildren(...(availVer ? [icon('arrow-up'), h('span', { text: 'v' + availVer + ' · Frissítés' })] : [h('span', { text: 'v' + SCRIPT_VERSION })]));
    verEl.title = availVer ? 'Új verzió: v' + availVer + ' (v' + SCRIPT_VERSION + ' van telepítve). Kattints, majd a Tampermonkey ablakában a Frissítés gombra; utána töltsd újra az oldalt.'
      : 'Trash2Gether v' + SCRIPT_VERSION + ' – kattints a frissítés kereséséhez';
    fab.classList.toggle('upd', !!availVer);
  }
  const panel = h('section', { class: 'panel' },
    ...rzEls,
    headEl,
    setupEl, tabsEl, statusEl, liveEl, chatEl, h('div', { class: 'pfoot' }, verMsg, verEl));
  const dock = h('div', { class: 'dock', hidden: 'hidden' }, epanel, panel);
  const badge = h('span', { class: 'badge' });
  const fab = h('button', { class: 'fab', 'aria-label': 'Közös nézés', onclick: () => togglePanel(!panelOpen) }, icon('people-fill'), badge);
  paintVer();

  const floatLayer = h('div', { class: 'floats' });
  const canTop = typeof HTMLElement === 'function' && 'popover' in HTMLElement.prototype;
  if (canTop) floatLayer.setAttribute('popover', 'manual');
  function floatsOnTop() {
    if (!canTop || !floatLayer.isConnected) return;
    try { if (floatLayer.matches(':popover-open')) floatLayer.hidePopover(); floatLayer.showPopover(); } catch (e) {}
  }
  const rootEl = h('div', { class: 'root' }, dock, fab, floatLayer);
  setFloat(floatOn);

  function siteTheme() {
    let mode = null;
    document.querySelectorAll('link[rel~="stylesheet"]').forEach(l => {
      if (l.disabled) return;
      let on = true;
      try { on = !l.media || matchMedia(l.media).matches; } catch (e) {}
      if (!on) return;
      if (/\/dark\.css(\?|$)/.test(l.href)) mode = 'dark';
      else if (/\/bright\.css(\?|$)/.test(l.href)) mode = 'light';
    });
    if (mode) return mode;
    const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    return m && (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) > 140 ? 'light' : 'dark';
  }
  const toastEl = h('div', { class: 'toast', role: 'status' });
  floatLayer.append(toastEl);
  let toastTimer = null;
  const fmtTime = sec => {
    sec = Math.max(0, Math.floor(sec));
    const hh = Math.floor(sec / 3600), mm = Math.floor(sec % 3600 / 60), ss = String(sec % 60).padStart(2, '0');
    return hh ? hh + ':' + String(mm).padStart(2, '0') + ':' + ss : mm + ':' + ss;
  };
  function seekThumb(t, w) {
    try {
      const md = window.metadata, sp = window.preloadedSprites;
      if (!window.spriteMode || !md || typeof md !== 'object' || !Array.isArray(sp) || !okTime(t)) return null;
      let idx = Math.floor(t / 3) + 1, f = md['o' + idx + '.jpg'];
      while (!f && idx > 1) f = md['o' + (--idx) + '.jpg'];
      const img = f && sp[(f.sprite || 1) - 1];
      if (!img || !img.naturalWidth || !(f.width > 0) || !(f.height > 0) || !/^https:\/\/(www\.)?trashcity\.net\//.test(img.src)) return null;
      const k = w / f.width;
      return h('span', { class: 'skthumb', 'aria-hidden': 'true', style: `width:${w}px;height:${Math.round(f.height * k)}px;` +
        `background-image:url("${img.src}");background-position:-${Math.round(f.x * k)}px -${Math.round(f.y * k)}px;` +
        `background-size:${Math.round(img.naturalWidth * k)}px auto` });
    } catch (e) { return null; }
  }
  function showAction(m) {
    const who = clean(m.n);
    let ic, txt;
    if (m.a === 'play') { ic = 'play-fill'; txt = 'elindította'; }
    else if (m.a === 'pause') { ic = 'pause-fill'; txt = 'megállította'; }
    else if (m.a === 'seek' && okTime(m.t)) {
      const back = okTime(m.f) && m.f > m.t;
      ic = back ? 'rewind-fill' : 'fast-forward-fill';
      txt = (back ? 'visszatekert' : 'előretekert') + (okTime(m.f) ? ': ' + fmtTime(m.f) + ' → ' + fmtTime(m.t) : ' ide: ' + fmtTime(m.t));
    } else return;
    const th = m.a === 'seek' ? seekThumb(m.t, 96) : null;
    showToast([avatarEl(who, m.ui, 'xs'), h('b', { text: who }), icon(ic), h('span', { text: txt }), ...(th ? [th] : [])], th ? 3200 : 2600, 'act');
  }
  function lockToast() {
    showToast([icon('lock-fill'), h('span', { text: ' Csak a host kontrollál' })], 1800, '');
  }
  function showToast(kids, ms, kind) {
    if (canTop && !floatLayer.matches(':popover-open')) floatsOnTop();
    toastEl.className = 'toast' + (kind ? ' ' + kind : '');
    toastEl.replaceChildren(...kids);
    const box = document.querySelector('.video-container') || getVideo();
    const rc = box ? box.getBoundingClientRect() : null;
    if (rc && rc.width && rc.bottom > 0 && rc.top < innerHeight) {
      toastEl.style.left = Math.round(rc.left + rc.width / 2) + 'px';
      toastEl.style.top = Math.round(Math.min(Math.max(rc.top + rc.height * 0.18, 12), innerHeight - 60)) + 'px';
    } else {
      toastEl.style.left = '50%';
      toastEl.style.top = '80px';
    }
    void toastEl.offsetWidth;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), ms);
  }

  const lockActive = () => !!(locked && !isHost && room && isLead() && VPATH && roomV && sameVideo(VPATH, roomV));
  const LOCK_PRESS = '.timeline-container, .play-pause-btn, .ytp-play-button, .speed-btn';
  const LOCK_CLICK = LOCK_PRESS + ', .playfade, .pausefade, video';
  const OUR_LIGHT = '.vx-cpop, .vx-next, .vx-ap, .vx-cat, .vx-nx';
  const fromUs = e => {
    if (typeof e.composedPath === 'function' && e.composedPath().includes(host)) return true;
    const t = e.target && e.target.closest ? e.target : null, a = document.activeElement;
    return !!((t && t.closest(OUR_LIGHT)) || (e.type === 'keydown' && a && a.closest && a.closest(OUR_LIGHT)));
  };
  function blockPointer(e) {
    if (!lockActive() || fromUs(e) || !e.target || !e.target.closest) return;
    const sel = (e.type === 'click' || e.type === 'dblclick') ? LOCK_CLICK : LOCK_PRESS;
    if (!e.target.closest(sel)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type !== 'dblclick') lockToast();
  }
  ['pointerdown', 'mousedown', 'touchstart', 'click', 'dblclick'].forEach(t => window.addEventListener(t, blockPointer, { capture: true, passive: false }));
  window.addEventListener('keydown', e => {
    if (!lockActive() || fromUs(e)) return;
    const a = document.activeElement;
    const tag = (a?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || a?.isContentEditable) return;
    const k = (e.key || '').toLowerCase();
    if ([' ', 'k', 'j', 'l', 'arrowleft', 'arrowright', 'home', 'end', '.', ',', '<', '>', 'mediaplaypause', 'mediaplay', 'mediapause', 'mediatracknext', 'mediatrackprevious'].includes(k) || /^[0-9]$/.test(k)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      lockToast();
    }
  }, true);
  const pageStyle = document.createElement('style');
  pageStyle.textContent = 'html.vx-lock .timeline-container,html.vx-lock .play-pause-btn,html.vx-lock .ytp-play-button,html.vx-lock .speed-btn{cursor:not-allowed!important;opacity:.4}';
  document.head.appendChild(pageStyle);
  function updateLockUi() { document.documentElement.classList.toggle('vx-lock', lockActive()); document.documentElement.classList.toggle('vx-room', !!room); }
  (function headAvatar() {
    const KEY = 'tcwt_myav';
    const im = document.querySelector('.navbar img.small-avatar, a.dropdown-toggle img.small-avatar');
    if (!im) return;
    const src = im.getAttribute('src') || '';
    const blank = /\/media\/users\/nopic-\.jpg$/.test(src) && /^\s*profilképe$/.test(im.getAttribute('alt') || '');
    if (!blank) {
      const m = /^\/media\/users\/(\d{1,10})\.jpg$/.exec(src), nm = (/^(.+) profilképe$/.exec(im.getAttribute('alt') || '') || [])[1];
      if (m && nm) { const v = JSON.stringify({ u: m[1], n: nm }); if (store.get(KEY) !== v) store.set(KEY, v); }
      return;
    }
    if (!document.querySelector('a[href="/logout"], a[href$="trashcity.net/logout"]')) return;
    let me = null;
    try { me = JSON.parse(store.get(KEY) || 'null'); } catch (e) {}
    if (!me || !/^\d{1,10}$/.test(String(me.u)) || typeof me.n !== 'string') return;
    im.setAttribute('src', '/media/users/' + me.u + '.jpg');
    im.setAttribute('alt', me.n + ' profilképe');
    im.setAttribute('title', me.n + ' profilképe');
  })();
  (function siteFixes() {
    const st = document.createElement('style');
    st.textContent = '.vx-seen{position:absolute;top:4px;left:4px;z-index:2;padding:1px 6px;border-radius:3px;background:rgba(0,0,0,.75);color:#fff;font:600 11px/1.5 "Noto Sans",system-ui,sans-serif;pointer-events:none}'
      + '.vx-qadd{position:absolute;top:4px;right:4px;z-index:4;display:none;align-items:center;justify-content:center;gap:4px;height:26px;min-width:26px;padding:0 7px;border:0;border-radius:4px;background:rgba(0,0,0,.78);color:#fff;font:700 12px/1 "Noto Sans",system-ui,sans-serif;cursor:pointer}'
      + '.vx-qadd:hover{background:#5d36bc}.vx-qadd.done{background:#2c90ff}html.vx-room .thumb-overlay:hover .vx-qadd,html.vx-room .vx-qadd.done,html.vx-room .vx-qadd:focus-visible{display:flex}'
      + '@media (hover:none){html.vx-room .vx-qadd{display:flex;opacity:.85}}'
      + '.vx-more{grid-column:1/-1;width:100%;margin:10px 0;text-align:center;color:#aaa;font:14px/1.4 "Noto Sans",system-ui,sans-serif}'
      + '.vx-osd{position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:8;padding:4px 10px;border-radius:4px;background:rgba(0,0,0,.75);color:#fff;font:700 14px/1.4 "Noto Sans",system-ui,sans-serif;pointer-events:none;transition:opacity .25s}';
    document.head.appendChild(st);
    const done = new WeakSet();
    const readSeen = () => { try { const m = JSON.parse(store.get(CSEEN_KEY) || '{}'); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; } catch (e) { return {}; } };
    const startedAt = id => { try { const v = parseFloat(localStorage.getItem('videoPlaybackPosition_' + id)); return isFinite(v) ? v : 0; } catch (e) { return 0; } };
    const linkId = el => {
      const a = el.closest('a[href]');
      if (!a) return '';
      try { const u = new URL(a.getAttribute('href'), location.origin); return u.origin === location.origin ? vidId(u.pathname) || '' : ''; } catch (e) { return ''; }
    };
    function itemOf(ov, img, id) {
      const a = ov.closest('a[href]'), box = ov.closest('.videolist, .related-video') || ov.parentElement;
      let p = null;
      try { p = videoPath(new URL(a.getAttribute('href'), location.origin).pathname); } catch (e) {}
      const tEl = box && box.querySelector('.content-title, .content-info a');
      const tm = ov.querySelector('.time');
      const t = clean(((img.getAttribute('title') || img.getAttribute('alt') || (tEl && tEl.textContent) || 'Videó')).replace(/\s+/g, ' ').trim(), TITLE_MAX) || 'Videó';
      return p ? qItem({ id, p, t, d: parseDur(tm ? tm.textContent : ''), a18: img.classList.contains('BLURTHIS') ? 1 : undefined }) : null;
    }
    function addBtn(ov, img, id) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'vx-qadd'; b.textContent = '+'; b.title = 'A szoba listájához'; b.setAttribute('aria-label', 'A szoba listájához');
      const stop = e => { e.preventDefault(); e.stopPropagation(); };
      ['pointerdown', 'mousedown', 'mouseup', 'touchstart'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation(), { passive: ev === 'touchstart' }));
      b.addEventListener('click', e => {
        stop(e);
        if (!room) return;
        const it = itemOf(ov, img, id);
        if (!it) return;
        if (suggest(it) || inQueue(id)) { b.classList.add('done'); b.textContent = '✓'; setTimeout(() => { b.classList.remove('done'); b.textContent = '+'; }, 1800); }
      });
      return b;
    }
    function pass() {
      const cur = VPATH ? vidId(VPATH) : '', seen = readSeen();
      document.querySelectorAll('img[src*="/media/videos/tmb"]').forEach(img => {
        const m = /\/media\/videos\/tmb\d{0,3}\/(\d{1,10})\/([\w.-]+)$/.exec(img.getAttribute('src') || '');
        if (!m || img.closest('.vx-cpop, .vx-next')) return;
        const id = m[1];
        if (!done.has(img)) {
          done.add(img);
          if (m[2] === 'default.jpg') {
            if (thumbPick[id]) img.src = tmbUrl(id);
            else { img.dataset.vid = id; fixThumb(img); }
          }
        }
        const ov = img.closest('.thumb-overlay');
        if (!ov || linkId(ov) !== id) return;
        if (!ov.id && ov.closest('.related-video') && !img.classList.contains('img-private')) ov.id = 'playvthumb_' + id;
        if (!ov.querySelector('.vx-qadd')) ov.appendChild(addBtn(ov, img, id));
        if (id === cur || ov.querySelector('.vx-seen')) return;
        if (seen[id] || startedAt(id) >= 3) ov.appendChild(Object.assign(document.createElement('span'), { className: 'vx-seen', textContent: 'Megnézve', title: 'Ezt a videót már megnézted' }));
      });
      const v = document.querySelector('video[poster*="/media/videos/tmb"]');
      const pm = v && /\/media\/videos\/tmb\d{0,3}\/(\d{1,10})\/default\.jpg$/.exec(v.getAttribute('poster') || '');
      if (pm && !done.has(v)) {
        done.add(v);
        const id = pm[1];
        if (thumbPick[id]) v.poster = tmbUrl(id);
        else {
          const probe = new Image();
          probe.dataset.vid = id;
          fixThumb(probe);
          probe.addEventListener('load', () => { if (!/\/default\.jpg$/.test(probe.src) && /\/default\.jpg$/.test(v.getAttribute('poster') || '')) v.poster = probe.src; });
          probe.src = v.getAttribute('poster');
        }
      }
    }
    const TF = (() => {
      try {
        const u = new URL(location.href), t = u.searchParams.get('t') || '';
        return /^[twm]$/.test(t) && /^\/(videos(\/[^/]+)?|search\/videos\/[^/]+)\/?$/.test(u.pathname) ? t : '';
      } catch (e) { return ''; }
    })();
    const ORD = (() => { try { return new URL(location.href).searchParams.get('o') || ''; } catch (e) { return ''; } })();
    function fixFilterLinks() {
      const here = new URL(location.href), t = here.searchParams.get('t'), o = here.searchParams.get('o');
      if (!t && !o) return;
      document.querySelectorAll('.dropdown-menu a[href]').forEach(a => {
        let u;
        try { u = new URL(a.getAttribute('href'), location.origin); } catch (e) { return; }
        if (u.origin !== location.origin || u.pathname !== here.pathname) return;
        const ht = u.searchParams.has('t'), ho = u.searchParams.has('o');
        if (ht === ho) return;
        if (ht && o) u.searchParams.set('o', o);
        else if (ho && t && t !== 'a') u.searchParams.set('t', t);
        else return;
        a.setAttribute('href', u.pathname + u.search);
      });
    }
    function cutoff(t) {
      const d = new Date();
      if (t === 't') return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      if (t === 'w') return Date.now() - 7 * 864e5;
      return monthStart();
    }
    async function timeList() {
      const de = document.documentElement;
      try { await buildTimeList(); } finally { de.classList.remove('vx-tfhide'); }
    }
    async function buildTimeList() {
      const from = cutoff(TF), bound = { lo: 0, hi: 0 };
      let failed = 0;
      const inBase = TF === 'm' ? inMonth : async id => {
        const n = +id;
        if (bound.hi && n >= bound.hi) return true;
        if (n <= bound.lo) return false;
        const t = await upTime(id);
        if (t == null) return null;
        if (t >= from) { if (!bound.hi || n < bound.hi) bound.hi = n; } else if (n > bound.lo) bound.lo = n;
        return t >= from;
      };
      const inWin = async id => { if (failed >= 3) return false; const r = await inBase(id); if (r == null) failed++; return r; };
      const content = document.querySelector('.content-left') || document.querySelector('.user-right');
      if (!content) return;
      const search = /^\/search\//.test(location.pathname);
      const L = listOf(document);
      let row = L && L.row;
      const reuse = !search && TF === 'm' && ORD === 'mr' && L ? document : null;
      const empty = [...content.querySelectorAll('.well, div, p')].find(x => /^\s*Nem található videó\.?\s*$/.test(x.textContent));
      const anchor = document.createElement('span');
      anchor.hidden = true;
      if (row) row.before(anchor); else if (empty) empty.before(anchor); else content.appendChild(anchor);
      if (empty) empty.style.display = 'none';
      const info = document.querySelector('.container .well-info, .well-info');
      if (info) info.style.display = 'none';
      const cards0 = reuse ? L.cards : [];
      if (row) { row.replaceChildren(); row.classList.add('vx-own'); }
      document.querySelectorAll('ul.pagination').forEach(ul => { (ul.closest('nav') || ul).style.display = 'none'; });
      const u = new URL(location.href);
      if (!reuse) { u.searchParams.delete('t'); u.searchParams.set('o', 'mr'); }
      u.searchParams.delete('page');
      const load = url => siteFetch(url, undefined, 'fg').then(r => (r && r.ok ? r.text() : null)).then(t => (t ? new DOMParser().parseFromString(t, 'text/html') : null)).catch(() => null);
      let pending = reuse ? Promise.resolve(reuse) : load(u.href), pages = 0, total = 0, more = true;
      const got = [], seen = new Set();
      while (more && pages < 10) {
        const d = await pending;
        pending = null;
        if (!d) { failed++; break; }
        pages++;
        const L2 = d === document ? { row, cards: cards0 } : listOf(d);
        if (!L2) break;
        const items = L2.cards.map(c => { const ov = c.querySelector('a[href*="/video/"] .thumb-overlay'); return { id: ov ? linkId(ov) : '', c }; }).filter(x => x.id && !seen.has(x.id));
        items.forEach(x => seen.add(x.id));
        items.sort((a, b) => +b.id - +a.id);
        const nx = nextUrl(d);
        if (nx && pages < 10 && items.length && (await inWin(items[items.length - 1].id))) pending = load(nx);
        const n = await monthPrefix(items, inWin);
        const keep = items.slice(0, n).map(x => { const c = d === document ? x.c : document.importNode(x.c, true); c.querySelectorAll('script').forEach(z => z.remove()); return { id: x.id, c }; });
        if (keep.length && !row) {
          row = document.importNode(L2.row, false);
          row.classList.add('vx-own');
          anchor.after(row);
        }
        keep.forEach(x => { got.push(x); row.appendChild(x.c); });
        total += keep.length;
        if (keep.length) pass();
        if (n < items.length || !nx) { more = false; break; }
        if (!pending) pending = load(nx);
      }
      const views = c => { const e = c.querySelector('.content-views'); const m = e && /\d+/.exec(e.textContent); return m ? +m[0] : 0; };
      const sorter = { mr: null, mv: x => -views(x.c), lg: x => -parseDur((x.c.querySelector('.time') || {}).textContent || '') };
      if (sorter[ORD] && row) {
        const k = sorter[ORD];
        got.sort((a, b) => k(a) - k(b) || +b.id - +a.id);
        row.append(...got.map(x => x.c));
      }
      if (info) {
        const hl = t => h('span', { class: 'text-highlighted', text: String(t) });
        [...info.childNodes].forEach(x => { if (!(x.nodeType === 1 && x.tagName === 'DIV')) x.remove(); });
        if (total) info.append(' Megjelenítve ', hl(1), ' - ', hl(total), ' -ig, ', hl(total), ' videóból. ');
        info.style.display = '';
      }
      if (!total) {
        const msg = failed ? 'Nem sikerült betölteni a videókat, frissítsd az oldalt.' : 'Nem található videó.';
        let box = empty;
        if (!box) { box = h('div', { class: 'well well-sm' }, ' ', h('span', { class: 'text-danger' }), ' '); anchor.after(box); }
        const sp = box.querySelector('.text-danger') || box;
        sp.textContent = msg;
        box.style.display = '';
      }
    }
    function nextUrl(root) {
      const act = root.querySelector('ul.pagination li.active');
      for (let li = act && act.nextElementSibling; li; li = li.nextElementSibling) {
        const a = li.querySelector('a.page-link[href]');
        if (!a) continue;
        try {
          const u = new URL(a.getAttribute('href'), location.origin);
          if (u.origin === location.origin && u.pathname === location.pathname && /^\d+$/.test(u.searchParams.get('page') || '')) return u.href;
        } catch (e) {}
      }
      return '';
    }
    function listOf(root) {
      const ov = root.querySelector('.content-left a[href*="/video/"] .thumb-overlay, .user-right a[href*="/video/"] .thumb-overlay');
      const a = ov && ov.closest('a[href]');
      const item = ov && (ov.closest('.videolist') || (a && a.parentElement));
      const row = item && item.parentElement;
      if (!row || !row.closest('.content-left, .user-right')) return null;
      return { row, cards: [...row.children].filter(c => c.querySelector('a[href*="/video/"] .thumb-overlay')) };
    }
    function infinite() {
      const L = listOf(document);
      if (!L) return;
      const row = L.row;
      let next = nextUrl(document), busy = false, pagesAdded = 0;
      if (!next) return;
      const have = new Set([...row.querySelectorAll('.thumb-overlay')].map(linkId).filter(Boolean));
      const more = document.createElement('div');
      more.className = 'vx-more';
      row.after(more);
      let raf = 0;
      const near = () => more.isConnected && more.getBoundingClientRect().top < innerHeight + 900;
      const onScroll = () => { if (raf) return; raf = setTimeout(() => { raf = 0; if (near()) load(); }, 120); };
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll, { passive: true });
      onScroll();
      const stopInf = () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
      async function load() {
        if (busy || !next || pagesAdded >= 40) return;
        busy = true;
        more.textContent = 'Következő oldal betöltése…';
        let ok = false;
        try {
          const r = await siteFetch(next, undefined, 'fg');
          if (r && r.ok) {
            const d = new DOMParser().parseFromString(await r.text(), 'text/html');
            const L2 = listOf(d);
            const cards = (L2 ? L2.cards : []).filter(c => {
              const ov = c.querySelector('a[href*="/video/"] .thumb-overlay'), id = ov && linkId(ov);
              if (!id || have.has(id)) return false;
              have.add(id); return true;
            });
            const added = cards.map(c => document.importNode(c, true));
            added.forEach(c => { c.querySelectorAll('script').forEach(x => x.remove()); row.appendChild(c); });
            const np = d.querySelectorAll('ul.pagination'), op = document.querySelectorAll('ul.pagination');
            op.forEach((ul, i) => { if (np[i]) ul.innerHTML = np[i].innerHTML; });
            next = nextUrl(d);
            pagesAdded++;
            ok = true;
            pass();
          }
        } catch (e) {}
        busy = false;
        if (!ok) { more.textContent = 'Nem sikerült betölteni. Görgess újra a próbához.'; return; }
        if (!next) { more.textContent = 'Nincs több videó.'; stopInf(); return; }
        more.textContent = '';
        setTimeout(() => { if (near()) load(); }, 250);
      }
    }
    pass();
    setTimeout(pass, 1500);
    let passT = null;
    new MutationObserver(ms => {
      if (!ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.tagName === 'IMG' || (n.querySelector && n.querySelector('img'))) && !(n.closest && n.closest('.vx-cpop, .vx-next'))))) return;
      clearTimeout(passT); passT = setTimeout(pass, 120);
    }).observe(document.body, { childList: true, subtree: true });
    addEventListener('storage', e => { if (e.key === CSEEN_KEY) pass(); });
    fixFilterLinks();
    if (TF) timeList().catch(() => {}); else infinite();
  })();
  if (VPATH) (function previewFix() {
    const tl = document.querySelector('.timeline-container'), pv = document.querySelector('.preview-img');
    const ov = document.querySelector('.thumbnail-overlay'), vc = document.querySelector('.video-container');
    if (!tl || !pv || !ov || !vc) return;
    const W = window;
    const pathOk = () => typeof W.ThPath === 'string' && /^\/media\/videos\/tmb\d{0,3}\/\d{1,10}\/$/.test(W.ThPath);
    const flatMem = new Map(), cvs = new Map();
    const flat = (img, x, y, w, hh) => {
      const key = img.src + '|' + x + '|' + y;
      if (flatMem.has(key)) return flatMem.get(key);
      let r = false;
      try {
        const sc = 0.1;
        let cv = cvs.get(img.src);
        if (!cv) {
          cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.naturalWidth * sc)); cv.height = Math.max(1, Math.round(img.naturalHeight * sc));
          cv.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, cv.width, cv.height);
          cvs.set(img.src, cv);
        }
        const g = cv.getContext('2d', { willReadFrequently: true });
        const d = g.getImageData(Math.floor(x * sc) + 1, Math.floor(y * sc) + 1, Math.max(1, Math.floor(w * sc) - 2), Math.max(1, Math.floor(hh * sc) - 2)).data;
        let a = 0, q = 0, k = 0;
        for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; a += v; q += v * v; k++; }
        const m = a / k;
        r = k > 4 && Math.sqrt(Math.max(0, q / k - m * m)) < 2;
      } catch (e) { r = false; }
      flatMem.set(key, r);
      return r;
    };
    const spriteOk = pc => {
      if (W.spriteMode !== true) return false;
      const v = getVideo(), dur = v && v.duration;
      if (!isFinite(dur) || !dur) return false;
      const n = Math.floor(pc * dur / 3) + 1, sp = W.preloadedSprites;
      if (!Array.isArray(sp)) return false;
      const md = W.metadata;
      if (md && typeof md === 'object') {
        const f = md['o' + n + '.jpg'], im = f && sp[f.sprite - 1];
        return !!(im && im.complete && im.naturalWidth) && !flat(im, f.x, f.y, f.width || 320, f.height || 180);
      }
      const cols = W.spriteColCount || 10, rows = W.spriteRowCount || 14, per = cols * rows, i = Math.floor((n - 1) / per);
      const im = sp[i];
      if (!(i < (W.spriteCount || 1) && im && im.complete && im.naturalWidth)) return false;
      const cw = im.naturalWidth / cols, ch = im.naturalHeight / rows, j = (n - 1) % per;
      return !flat(im, (j % cols) * cw, Math.floor(j / cols) * ch, cw, ch);
    };
    const count = () => (W.spriteMode === false && (W.ThCount === 20 || W.ThCount === 40) ? W.ThCount : 20);
    const ready = new Set(), bad = new Set();
    let lx = 0, wantPv = '', wantOv = '', warm = false;
    const load = (url, cb) => {
      if (ready.has(url)) return cb(true);
      if (bad.has(url)) return cb(false);
      const im = new Image();
      im.onload = () => { ready.add(url); cb(true); };
      im.onerror = () => { bad.add(url); cb(false); };
      im.src = url;
    };
    const warmUp = () => {
      if (warm || !pathOk()) return;
      warm = true;
      const n = count();
      let i = 1;
      const next = () => { if (i > n) return; load(location.origin + W.ThPath + (i++) + '.jpg', () => setTimeout(next, 30)); };
      next();
    };
    const fit = () => {
      const v = getVideo();
      if (!v) return null;
      const r = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 16 / 9;
      let w = v.offsetWidth, hh = v.offsetHeight;
      if (!w || !hh) return null;
      if (w / hh > r) w = hh * r; else hh = w / r;
      return { w, h: hh, r };
    };
    const thumbFor = (pc, n) => location.origin + W.ThPath + (pc < 1 ? Math.floor(pc * n) + 1 : n) + '.jpg';
    const near = (url, n) => {
      const m = /(\d+)\.jpg$/.exec(url), k = m ? +m[1] : 1;
      for (let d = 1; d < n; d++) for (const j of [k - d, k + d]) { if (j < 1 || j > n) continue; const u = url.replace(/\d+\.jpg$/, j + '.jpg'); if (ready.has(u)) return u; }
      return '';
    };
    function paintPv(url, f) {
      const bg = 'url("' + url + '")';
      if (pv.style.backgroundImage !== bg) pv.style.backgroundImage = bg;
      pv.style.backgroundSize = 'cover'; pv.style.backgroundPosition = 'center';
      if (f && (!pv.style.width || W.spriteMode === true)) { pv.style.width = Math.round((pv.offsetHeight || 80) * f.r) + 'px'; }
    }
    function paintOv(url, f) {
      Object.assign(ov.style, { backgroundImage: 'url("' + url + '")', top: '0px', left: '0px', right: '0px', bottom: '0px', margin: 'auto', width: f.w + 'px', height: f.h + 'px', backgroundSize: 'cover', backgroundPosition: 'center' });
    }
    function upd(e) {
      if (!pathOk()) return;
      if (W.spriteMode === false) warmUp();
      const t = e && e.touches && e.touches[0];
      const x = t ? t.clientX : e && isFinite(e.clientX) ? e.clientX : lx;
      lx = x;
      const rc = tl.getBoundingClientRect();
      if (!rc.width) return;
      const pc = Math.min(Math.max(0, x - rc.left), rc.width) / rc.width;
      if (W.spriteMode === true && spriteOk(pc)) { wantPv = wantOv = ''; return; }
      warmUp();
      const n = count(), url = thumbFor(pc, n), f = fit();
      const scr = vc.classList.contains('scrubbing') && f;
      wantPv = url; if (scr) wantOv = url;
      const show = u => { if (u && wantPv === url) paintPv(u, f); if (u && scr && wantOv === url) paintOv(u, f); };
      if (ready.has(url)) return show(url);
      const fb = near(url, n);
      if (fb) show(fb);
      load(url, okd => { if (okd) show(url); });
    }
    tl.addEventListener('mousemove', upd);
    tl.addEventListener('mousedown', upd);
    tl.addEventListener('touchstart', upd, { passive: true });
    document.addEventListener('mousemove', e => { if (vc.classList.contains('scrubbing')) upd(e); });
    document.addEventListener('touchmove', e => { if (vc.classList.contains('scrubbing')) upd(e); }, { passive: true });
  })();
  if (VPATH) {
    let osd = null, osdT = null;
    const showOsd = txt => {
      const vc = document.querySelector('.video-container');
      if (!vc) return;
      if (!osd || !osd.isConnected) { osd = document.createElement('div'); osd.className = 'vx-osd'; vc.appendChild(osd); }
      osd.textContent = txt; osd.style.opacity = '1';
      clearTimeout(osdT); osdT = setTimeout(() => { if (osd) osd.style.opacity = '0'; }, 900);
    };
    const fmtRate = r => (Math.round(r * 100) / 100).toLocaleString('hu-HU') + '×';
    document.addEventListener('keydown', e => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const k = e.key;
      if (k !== ',' && k !== '.' && k !== '<' && k !== '>') return;
      const a = document.activeElement, tag = (a && a.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (a && a.isContentEditable) || a === host) return;
      const v = getVideo();
      if (!v || !isFinite(v.duration)) return;
      e.preventDefault();
      if (k === ',' || k === '.') {
        if (!v.paused) v.pause();
        const step = 1 / 30;
        v.currentTime = Math.max(0, Math.min(v.duration - 0.05, v.currentTime + (k === '.' ? step : -step)));
        showOsd(k === '.' ? 'Képkocka ▶' : '◀ Képkocka');
        return;
      }
      const cur = okRate(baseRate) ? baseRate : (v.playbackRate || 1);
      const nx = Math.round(Math.max(0.25, Math.min(3, cur + (k === '>' ? 0.1 : -0.1))) * 100) / 100;
      if (nx === cur) { showOsd('Sebesség: ' + fmtRate(cur)); return; }
      clearTimeout(rateTimer); nudging = false;
      baseRate = nx;
      v.playbackRate = nx;
      const sb = document.querySelector('.speed-btn');
      const tn = sb && [...sb.childNodes].find(n => n.nodeType === 3 && /\d\s*x/i.test(n.nodeValue));
      if (tn) tn.nodeValue = tn.nodeValue.replace(/[\d.]+\s*x/i, nx + 'x');
      showOsd('Sebesség: ' + fmtRate(nx));
    });
  }
  setInterval(updateLockUi, 2000);

  function applyTheme() { rootEl.classList.toggle('light', siteTheme() === 'light'); }
  applyTheme();
  let themeTimer = null;
  new MutationObserver(() => { clearTimeout(themeTimer); themeTimer = setTimeout(applyTheme, 120); }).observe(document.head, { subtree: true, childList: true, attributes: true, attributeFilter: ['media', 'disabled', 'href'] });
  document.addEventListener('change', e => { if (e.target && e.target.id === 'theme-toggle') setTimeout(applyTheme, 0); }, true);
  try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme); } catch (e) {}
  shadow.append(h('style', { text: CSS }), rootEl);

  function toggleEmoji(on) {
    on = typeof on === 'boolean' ? on : !dock.classList.contains('emoji-on');
    dock.classList.toggle('emoji-on', on);
    etoggle.classList.toggle('on', on);
    clampSize();
  }

  const isMobile = () => matchMedia('(max-width:600px)').matches;
  let size = null, pos = null;
  try { pos = JSON.parse(store.get('tcwt_pos') || 'null'); if (!pos || !isFinite(pos.r) || !isFinite(pos.b)) pos = null; } catch (e) { pos = null; }
  function clampPos() {
    if (isMobile() || !pos) { dock.style.right = ''; dock.style.bottom = ''; return; }
    dock.style.right = pos.r + 'px'; dock.style.bottom = pos.b + 'px';
    const rc = dock.getBoundingClientRect();
    if (!rc.width) return;
    const r = Math.max(8, Math.min(pos.r, innerWidth - rc.width - 8));
    const b = Math.max(8, Math.min(pos.b, innerHeight - rc.height - 8));
    pos = { r: Math.round(r), b: Math.round(b) };
    dock.style.right = pos.r + 'px'; dock.style.bottom = pos.b + 'px';
  }
  try { size = JSON.parse(store.get('tcwt_size') || 'null'); } catch (e) {}
  let chipW = 0, headMin = 0;
  function measureHead() {
    if (isMobile()) { headMin = 0; panel.style.removeProperty('--pmin'); return; }
    if (dock.hidden) return;
    const cs = getComputedStyle(headEl), gap = parseFloat(cs.columnGap) || 0;
    let w = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2, n = 0;
    for (const k of headEl.children) {
      if (k.classList.contains('hsp')) continue;
      let kw = k.getBoundingClientRect().width;
      if (k === connChip) kw = connChip.style.display === 'none' ? chipW : (chipW = kw);
      if (kw) { w += kw + gap; n++; }
    }
    if (!n) return;
    headMin = Math.ceil(w);
    panel.style.setProperty('--pmin', headMin + 'px');
  }
  function setSize(w, hgt) {
    const emojiW = dock.classList.contains('emoji-on') ? 244 : 0;
    w = Math.round(Math.max(300, headMin, Math.min(w, innerWidth - 32 - emojiW)));
    hgt = Math.round(Math.max(360, Math.min(hgt, innerHeight - 110)));
    panel.style.setProperty('--pw', w + 'px');
    panel.style.setProperty('--ph', hgt + 'px');
    size = { w, h: hgt };
    clampPos();
  }
  function clampSize() { measureHead(); if (size && !isMobile()) setSize(size.w, size.h); else clampPos(); }
  if (size && isFinite(size.w) && isFinite(size.h)) setSize(+size.w, +size.h); else size = null;
  addEventListener('resize', clampSize);
  try { document.fonts.addEventListener('loadingdone', () => clampSize()); } catch (e) {}

  function startResize(e, dx, dy) {
    if (isMobile() || e.button > 0) return;
    e.preventDefault();
    const r = panel.getBoundingClientRect(), rc = dock.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    const r0 = innerWidth - rc.right, b0 = innerHeight - rc.bottom;
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    panel.classList.add('dragging');
    const move = ev => {
      let w = r.width + dx * (ev.clientX - sx), hh = r.height + dy * (ev.clientY - sy);
      if (dx > 0) w = Math.min(w, r.width + r0 - 8);
      if (dy > 0) hh = Math.min(hh, r.height + b0 - 8);
      if (dx > 0 || dy > 0) pos = { r: r0, b: b0 };
      setSize(dx ? w : r.width, dy ? hh : r.height);
      if (dx > 0 || dy > 0) {
        pos = { r: dx > 0 ? r0 - (size.w - r.width) : r0, b: dy > 0 ? b0 - (size.h - r.height) : b0 };
        clampPos();
      }
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      panel.classList.remove('dragging');
      if (size) store.set('tcwt_size', JSON.stringify(size));
      if (pos) store.set('tcwt_pos', JSON.stringify(pos));
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }
  function updateMore() {
    liveEl.classList.toggle('more', liveEl.scrollHeight - liveEl.scrollTop - liveEl.clientHeight > 4);
  }
  liveEl.addEventListener('scroll', updateMore, { passive: true });
  let stick = true;
  msgsEl.addEventListener('scroll', () => { stick = msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 40; }, { passive: true });
  const toBottom = () => { if (stick) msgsEl.scrollTop = msgsEl.scrollHeight; };
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(updateMore).observe(liveEl);
    new ResizeObserver(toBottom).observe(msgsEl);
  } else addEventListener('resize', () => { updateMore(); toBottom(); });

  headEl.addEventListener('pointerdown', e => {
    if (isMobile() || e.button > 0 || e.target.closest('button')) return;
    e.preventDefault();
    const rc = dock.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    const r0 = innerWidth - rc.right, b0 = innerHeight - rc.bottom;
    headEl.setPointerCapture(e.pointerId);
    panel.classList.add('dragging', 'moving');
    const move = ev => { pos = { r: r0 - (ev.clientX - sx), b: b0 - (ev.clientY - sy) }; clampPos(); };
    const up = () => {
      headEl.removeEventListener('pointermove', move);
      headEl.removeEventListener('pointerup', up);
      headEl.removeEventListener('pointercancel', up);
      panel.classList.remove('dragging', 'moving');
      if (pos) store.set('tcwt_pos', JSON.stringify(pos));
    };
    headEl.addEventListener('pointermove', move);
    headEl.addEventListener('pointerup', up);
    headEl.addEventListener('pointercancel', up);
  });
  headEl.addEventListener('dblclick', e => {
    if (e.target.closest('button')) return;
    pos = null; store.del('tcwt_pos'); clampPos();
  });

  rzEls.forEach(el => el.addEventListener('dblclick', () => {
    size = null; store.del('tcwt_size');
    panel.style.removeProperty('--pw'); panel.style.removeProperty('--ph');
  }));
  document.body.appendChild(host);
  floatsOnTop();
  setTimeout(() => {
    const other = [...document.querySelectorAll('body > div')].some(d => d !== host && d.shadowRoot && d.shadowRoot.querySelector('.fab'));
    if (!other) return;
    const warn = document.createElement('div');
    warn.textContent = 'Trash2Gether: a régi „Trash City Watch Together” script is fut – kapcsold ki a Tampermonkey-ban! (kattints a bezáráshoz)';
    warn.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#e34449;color:#fff;font:600 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:4px;box-shadow:0 6px 20px rgba(0,0,0,.4);cursor:pointer;max-width:90vw;text-align:center';
    warn.addEventListener('click', () => warn.remove());
    document.body.appendChild(warn);
  }, 4000);

  ['keydown', 'keyup', 'keypress'].forEach(ev => host.addEventListener(ev, e => e.stopPropagation()));
  const onFs = () => {
    const el = document.fullscreenElement || document.webkitFullscreenElement;
    (el && el.tagName !== 'VIDEO' ? el : document.body).appendChild(host);
    rootEl.classList.toggle('infs', !!el);
    setTimeout(clampPos, 0);
    setTimeout(floatsOnTop, 60);
  };
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);

  function togglePanel(open) {
    panelOpen = open;
    dock.hidden = !open;
    if (open) { measureHead(); clampPos(); }
    if (open && view === 'chat') { unread = 0; updateBadge(); stick = true; msgsEl.scrollTop = msgsEl.scrollHeight; }
  }
  function updateBadge() {
    const t = unread > 99 ? '99+' : String(unread);
    badge.textContent = t;
    badge.style.display = unread ? 'block' : 'none';
    chatCnt.textContent = t;
    chatCnt.classList.toggle('on', !!unread);
    tabChat.setAttribute('aria-label', unread ? 'Chat, ' + t + ' olvasatlan üzenet' : 'Chat');
  }
  function setView(v) {
    view = v === 'room' ? 'room' : 'chat';
    store.set('tcwt_view', view);
    const live = !!room && setupEl.style.display === 'none';
    tabRoom.classList.toggle('on', view === 'room'); tabRoom.setAttribute('aria-selected', String(view === 'room')); tabRoom.tabIndex = view === 'room' ? 0 : -1;
    tabChat.classList.toggle('on', view === 'chat'); tabChat.setAttribute('aria-selected', String(view === 'chat')); tabChat.tabIndex = view === 'chat' ? 0 : -1;
    liveEl.style.display = live && view === 'room' ? '' : 'none';
    chatEl.style.display = live && view === 'chat' ? 'flex' : 'none';
    if (view === 'room') { toggleEmoji(false); nextFrame(updateMore); }
    else {
      if (panelOpen) { unread = 0; updateBadge(); }
      stick = true;
      nextFrame(() => { msgsEl.scrollTop = msgsEl.scrollHeight; });
    }
  }
  function updateStatus() {
    statusEl.hidden = !(activityEl.textContent || tapBtn.style.display !== 'none' || !askEl.hidden);
  }
  function setLive(on) {
    setupEl.style.display = on ? 'none' : '';
    tabsEl.style.display = on ? '' : 'none';
    connChip.style.display = on ? '' : 'none';
    if (on) measureHead();
    codePinned = false; codeHover = false; renderCode();
    setView(view);
    fab.classList.toggle('live', on);
    inviteBtn.style.display = !on && inviteCode ? '' : 'none';
    if (on) { note.textContent = ''; renderMembers(); }
    else { activityEl.textContent = ''; tapBtn.style.display = 'none'; }
    updateStatus();
  }
  function setConn(key) {
    dot.className = 'dot ' + (key === 'ok' ? 'ok' : 'warn');
    for (const k in connTexts) connTexts[k].classList.toggle('on', k === key);
    const n = key === 'ok' && client ? client.cs.filter(c => c.connected).length : 0;
    connChip.title = (CONN_TXT[key] || '') + (n ? ' (' + n + '/' + BROKERS.length + ' szerver)' : '');
  }
  addEventListener('offline', () => { if (client && room) setConn('off'); });
  addEventListener('online', () => { if (client && room && !client.connected) { setConn('wait'); try { client.reconnect(); } catch (e) {} } });
  function setActivity(t) { activityEl.textContent = t; updateStatus(); }
  function needTap(mode) {
    tapMode = mode === 'unmute' ? 'unmute' : 'play';
    tapBtn.replaceChildren(icon(tapMode === 'unmute' ? 'volume-up-fill' : 'play-fill'),
      h('span', { text: tapMode === 'unmute' ? 'Hang be' : 'Lejátszás' }));
    tapBtn.style.display = '';
    setActivity(tapMode === 'unmute'
      ? 'Némítva indult – kapcsold be a hangot.'
      : 'A böngésző nem indította el – koppints.');
    togglePanel(true);
  }

  function copyCode() {
    const code = room.toUpperCase();
    const done = () => { codeBtn.replaceChildren(icon('check-lg'), h('span', { text: 'Másolva' }));
      setTimeout(() => codeBtn.replaceChildren(icon('clipboard'), h('span', { text: 'Másolás' })), 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, () => prompt('A szoba kódja:', code));
    else prompt('A szoba kódja:', code);
  }
  let renderQueued = false;
  function renderMembers() {
    if (renderQueued) return;
    renderQueued = true;
    nextFrame(() => { renderQueued = false; drawMembers(); });
  }
  function drawMembers() {
    if (!room) return;
    renderQueue();
    const byDevice = new Map();
    const isHostEntry = m => !!(hostRec && hostConfirmed && m.c === hostRec.c && (!hostRec.tab || m.tb === hostRec.tab));
    members.forEach(m => { const o = byDevice.get(m.c); if (!o || (!isHostEntry(o) && (isHostEntry(m) || (m.ld && !o.ld)))) byDevice.set(m.c, m); });
    const others = [...byDevice.values()].map(m => Object.assign({}, m, { h: isHostEntry(m) }));
    const list = [{ ic: VPATH ? '' : pageIcon(), n: shown(), self: true, h: isHost, ui: myUi, v: VPATH, t: pageLabel(), u: location.pathname + location.search, no: myNote }, ...others];
    setText(countEl, 'Nézők (' + list.length + ')');
    setText(roomNum, String(list.length));
    const here0 = location.pathname + location.search;
    const sig = JSON.stringify([isHost, roomV, here0, modArmed && [modArmed.c, modArmed.act],
      list.map(m => [m.n, m.self ? 1 : 0, m.h ? 1 : 0, m.ui, m.v, m.t, m.u, m.ghost ? 1 : 0, m.c, m.tb, m.a ? 1 : 0, m.no || '', m.ic || ''])]);
    if (sig !== membersSig || membersEl.childElementCount !== list.length) {
      membersSig = sig;
      membersEl.replaceChildren(...list.map(m => {
        const ic = m.ghost ? 'arrow-repeat' : m.v ? 'play-fill' : m.ic || (m.t === 'Kezdőlap' ? 'pg-home' : 'file-earmark-text');
        const here = m.v && roomV && sameVideo(m.v, roomV);
        return h('div', { class: 'member' + (m.ghost ? ' ghost' : '') },
          avatarEl(m.n, m.ui),
          h('div', { class: 'minfo' },
            h('div', { class: 'mname', title: m.n, text: (m.h ? '👑 ' : '') + m.n + (m.self ? ' (te)' : '') }),
            m.no ? marq('mnote', noteParts(m.no)) : null,
            !m.t ? null
              : (!m.self && m.u && m.u !== location.pathname + location.search)
                ? h('button', { class: 'mact go' + (here ? ' here' : ''), title: 'Ugrás ide: ' + m.t, onclick: () => followMember(m) },
                    icon(ic), marq('mtxt', m.t), icon('box-arrow-up-right'))
                : m.u ? h('a', { class: 'mact go' + (here ? ' here' : ''), href: location.origin + m.u, target: '_blank', rel: 'noopener', title: 'Megnyitás új lapon: ' + m.t },
                    icon(ic), marq('mtxt', m.t), icon('box-arrow-up-right'))
                  : h('div', { class: 'mact' + (here ? ' here' : ''), title: m.t }, icon(ic), marq('mtxt', m.t))),
          isHost && !m.self ? h('div', { class: 'mods' },
            modBtn(m, 'host', 'award', 'Host átadása neki: ' + m.n, m.n + ' lesz a host', ''),
            modBtn(m, 'kick', 'box-arrow-right', 'Kirúgás: ' + m.n, m.n + ' kirúgása', ''),
            modBtn(m, 'ban', 'slash-circle', 'Kitiltás: ' + m.n, m.n + ' kitiltása', 'danger')) : null);
      }));
    }
    drawHost();
    updateMore();
  }
  let membersSig = '', bansSig = '', lockShown = null;
  const setText = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const setShow = (el, on) => { const d = on ? '' : 'none'; if (el.style.display !== d) el.style.display = d; };
  const setTitle = (el, t) => { if (el.title !== t) el.title = t; };
  function modBtn(m, act, ic, title, confirmTitle, extra) {
    const armed = armedFor(m.c, act);
    return armed
      ? btn('xfer armed ' + extra, 'check-lg', 'Biztos?', { title: 'Kattints újra: ' + confirmTitle, onclick: () => hostAction(m, act) })
      : btn('xfer ' + extra, ic, '', { title, 'aria-label': title, onclick: () => hostAction(m, act) });
  }
  function renderBans() {
    const show = isHost && bans.length > 0;
    setShow(banBox, show);
    const sig = show ? JSON.stringify(bans) : '';
    if (sig === bansSig) return;
    bansSig = sig;
    if (!show) { banList.replaceChildren(); return; }
    setText(banTitle, 'Kitiltottak (' + bans.length + ')');
    banList.replaceChildren(...bans.map(b => h('div', { class: 'member' },
      avatarEl(b.n, b.ui),
      h('div', { class: 'minfo' }, h('div', { class: 'mname', title: b.n, text: b.n }),
        h('div', { class: 'mact' }, h('span', { text: b.acc ? 'Fiók + eszköz tiltva' : 'Eszköz tiltva' }))),
      btn('xfer', 'unlock', 'Feloldás', { title: 'Tiltás feloldása: ' + b.n, onclick: () => unbanUser(b.c) }))));
  }
  function drawHost() {
    renderBans();
    let txt = '', cap = '', mode = '';
    if (isHost && roomV && !sameVideo(roomV, VPATH)) { txt = '👑 Te vagy a host.'; cap = 'A szoba videója:'; mode = 'go'; }
    else if (isHost) txt = '👑 Te vagy a host.';
    else if (roomV && !isLead() && sameVideo(roomV, VPATH)) { txt = 'Másik lapon nézed.'; mode = 'here'; }
    else if (roomV && !sameVideo(roomV, VPATH)) { cap = isLead() ? 'A host ezt nézi:' : 'Másik lapon ezt nézed:'; mode = 'go'; }
    setText(hostTxt, txt);
    setShow(hostTxt, txt);
    setText(vcapEl, cap);
    setText(vtitleEl, roomVT || (isHost ? 'Előző videó' : 'Másik videó'));
    setTitle(vcard, (roomVT || '') + (roomVT ? ' – ' : '') + 'kattints a visszaugráshoz');
    const noticeOn = mode === 'go' && noticeOff !== noticeKey();
    setShow(noticeEl, noticeOn);
    if (noticeOn) {
      const id = vidId(VPATH), had = !!id && inQueue(id);
      setShow(noticeAdd, !!id);
      noticeAdd.disabled = had;
      setText(noticeAdd.querySelector('span'), had ? 'Listán van' : 'Listához adás');
    }
    const tid = mode === 'go' && vidId(roomV);
    const src = tid ? tmbUrl(tid) : '';
    if (tid) thumbEl.dataset.vid = tid;
    if (src && thumbEl.src !== src) thumbEl.src = src;
    if (tid) { if (!viDone(tid)) wantVideoInfo(tid, true); thumbEl.classList.toggle('a18', isA18(tid)); }
    setShow(thumbEl, src && src !== thumbBad);
    const lockTxt = locked ? '🔒 Csak a host kontrollál' : (isHost ? '🔓 Mindenki kontrollálhat' : '');
    setText(lockNote, lockTxt);
    if (lockNote.classList.contains('open') === locked) lockNote.classList.toggle('open', !locked);
    setShow(lockNote, lockTxt);
    const fTxt = fileMode === 1 ? '📎 Csak a host küldhet fájlokat' : fileMode === 2 ? '🚫 A fájlküldés ki van kapcsolva' : (isHost ? '📎 Mindenki küldhet fájlokat' : '');
    setText(fmodeNote, fTxt);
    fmodeNote.classList.toggle('open', fileMode === 0);
    setShow(fmodeNote, fTxt);
    const hm = !isHost && hostRec ? [...members.values()].find(x => x.c === hostRec.c && x.ac) : null;
    const acTxt = isHost ? (store.get(AUTO_KEY) === '1' && apCatLabel() ? '▶ Automatikus: ' + apCatLabel() : '') : hm ? '▶ Automatikus: ' + hm.ac : '';
    setText(apNote, acTxt);
    setShow(apNote, acTxt);
    setShow(hostInfo, txt || lockTxt || fTxt || acTxt);
    updateLockUi();
    setShow(lockBtn, isHost);
    setShow(fmodeBtn, isHost);
    paintAttAllowed();
    if (fmodeBtn._m !== fileMode) {
      fmodeBtn._m = fileMode;
      setText(fmodeBtn.querySelector('span'), ['Fájlok: mindenki', 'Fájlok: csak host', 'Fájlok: kikapcsolva'][fileMode]);
      fmodeBtn.title = 'Ki küldhet képet és fájlt a chatbe (kattints a váltáshoz)';
    }
    if (lockShown !== locked) {
      lockShown = locked;
      lockBtn.replaceChildren(icon(locked ? 'unlock' : 'lock'), h('span', { text: locked ? 'Feloldás' : 'Korlátozás' }));
      lockBtn.title = locked ? 'Mindenki kontrollálhassa a lejátszást és bővíthesse a listát' : 'Csak a host kontrollálja a lejátszást; a listához csak jóváhagyással lehet hozzáadni';
    }
    setShow(hostBox, txt || locked || fileMode || isHost);
    setShow(jumpBtn, mode === 'here');
    setShow(showBtn, hostDevice() && VPATH && !sameVideo(VPATH, roomV));
  }

  function pushNode(node) {
    const near = stick || msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 80;
    emptyEl.remove();
    msgsEl.append(node);
    while (msgsEl.childNodes.length > 150) msgsEl.firstChild.remove();
    if (near) {
      stick = true;
      msgsEl.scrollTop = msgsEl.scrollHeight;
      if (node.querySelectorAll) node.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', toBottom, { once: true }); });
    }
  }
  const STAMP = /(?:(\d{1,2}):)?(\d{1,2}):(\d{2})/g;
  const videoLen = () => { const v = getVideo(); return v && isFinite(v.duration) && v.duration > 0 ? v.duration : 0; };
  function stampParts(text, vid) {
    const len = vid && VPATH && vid === vidId(VPATH) ? videoLen() : 0;
    if (!len || text.indexOf(':') < 0) return [text];
    const out = []; let last = 0, m;
    STAMP.lastIndex = 0;
    while ((m = STAMP.exec(text))) {
      const before = text[m.index - 1], after = text[m.index + m[0].length];
      if ((before && /[\d:]/.test(before)) || (after && /[\d:]/.test(after))) continue;
      const hh = m[1] == null ? 0 : +m[1], mm = +m[2], ss = +m[3];
      if (ss > 59 || (m[1] != null && mm > 59)) continue;
      const t = hh * 3600 + mm * 60 + ss;
      if (t > len) continue;
      if (m.index > last) out.push(text.slice(last, m.index));
      out.push(h('a', { class: 'ts', role: 'button', tabindex: '0', title: 'Ugrás ide: ' + fmtTime(t),
        text: m[0], onclick: e => { e.preventDefault(); jumpToStamp(t); },
        onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jumpToStamp(t); } } }));
      last = m.index + m[0].length;
    }
    if (!out.length) return [text];
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function jumpToStamp(t) {
    const v = getVideo();
    if (!v || !videoLen()) return;
    if (room && locked && !isHost && VPATH && sameVideo(VPATH, roomV)) { lockToast(); return; }
    v.currentTime = Math.min(t, Math.max(0, v.duration - 0.25));
  }
  function stampSecs(txt, len) {
    const m = /^\D{0,2}(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\D{0,2}$/.exec(String(txt || '').trim());
    if (!m) return null;
    const hh = m[1] == null ? 0 : +m[1], mm = +m[2], ss = +m[3];
    if (ss > 59 || (m[1] != null && mm > 59)) return null;
    const t = hh * 3600 + mm * 60 + ss;
    return len && t > len ? null : t;
  }
  const stampSeen = new WeakSet();
  function linkPageStamps() {
    const id = vidId(VPATH);
    const len = videoLen() || (id && vinfo[id] && vinfo[id].d) || 0;
    if (!id || !len) return;
    const base = location.origin + location.pathname;
    document.querySelectorAll('.video-description a.timestamp').forEach(a => {
      if (stampSeen.has(a)) return;
      stampSeen.add(a);
      const t = stampSecs(a.textContent, len);
      if (t != null) a.href = base + '?t=' + t;
    });
    document.querySelectorAll('.comment-text').forEach(el => {
      if (stampSeen.has(el)) return;
      stampSeen.add(el);
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
      let n;
      while ((n = w.nextNode())) if (n.nodeValue.indexOf(':') >= 0 && !(n.parentElement && n.parentElement.closest('a'))) nodes.push(n);
      for (const tn of nodes) {
        const txt = tn.nodeValue, parts = [];
        let last = 0, m;
        STAMP.lastIndex = 0;
        while ((m = STAMP.exec(txt))) {
          const before = txt[m.index - 1], after = txt[m.index + m[0].length];
          if ((before && /[\d:]/.test(before)) || (after && /[\d:]/.test(after))) continue;
          const t = stampSecs(m[0], len);
          if (t == null) continue;
          if (m.index > last) parts.push(txt.slice(last, m.index));
          const a = document.createElement('a');
          a.className = 'timestamp';
          a.href = base + '?t=' + t;
          a.textContent = m[0];
          parts.push(a);
          last = m.index + m[0].length;
        }
        if (!parts.length) continue;
        if (last < txt.length) parts.push(txt.slice(last));
        tn.replaceWith(...parts);
      }
    });
  }
  if (VPATH) {
    document.addEventListener('click', e => {
      const a = e.target && e.target.closest ? e.target.closest('a.timestamp') : null;
      if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !a.closest('.video-description, .comment-text')) return;
      const v = getVideo(), t = stampSecs(a.textContent, videoLen());
      if (!v || t == null || !videoLen()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      jumpToStamp(t);
      const r = v.getBoundingClientRect();
      if (r.bottom < 80 || r.top > innerHeight - 80) v.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, true);
    let stampT = null;
    const stampSoon = () => { clearTimeout(stampT); stampT = setTimeout(linkPageStamps, 300); };
    document.addEventListener('loadedmetadata', stampSoon, true);
    [1500, 6000].forEach(ms => setTimeout(stampSoon, ms));
    const watchComments = () => {
      const cs = document.querySelector('.comments-section');
      if (cs) new MutationObserver(stampSoon).observe(cs, { childList: true, subtree: true });
      return !!cs;
    };
    if (!watchComments()) setTimeout(watchComments, 3000);
  }
  function richParts(text, vid, plain) {
    return noteRuns(richUnits(String(text || ''), plain ? SHOW_PLAIN : SHOW_OPT)).map(n => {
      if (n.nodeName === 'IMG' || n.nodeName === 'A') return n;
      const parts = stampParts(n.textContent, vid);
      if (n.nodeType === 3) return parts;
      n.replaceChildren(...parts);
      return n;
    }).flat().filter(p => p !== '');
  }
  let stampLen = 0;
  setInterval(() => {
    const len = Math.round(videoLen());
    if (len === stampLen) return;
    stampLen = len;
    const myId = vidId(VPATH);
    if (len > 0 && myId && (!vinfo[myId] || vinfo[myId].d !== len)) viSet(myId, { d: len });
    if (room && chatLog.some(x => !x.s && x.v && /\d:\d\d/.test(x.m))) { const keep = stick, top = msgsEl.scrollTop; renderChat(); if (!keep) { stick = false; msgsEl.scrollTop = top; } }
  }, 1000);
  const onlySmileys = text => { const us = richUnits(String(text || ''), SHOW_PLAIN); return us.some(u => u.s) && us.every(u => u.s || u.c === ' '); };

  const sameSender = (a, b) => a.c && b.c ? a.c === b.c : a.n === b.n;
  const isCont = (prev, r) => !!(prev && !prev.s && !r.s && sameSender(prev, r) && r.ts && prev.ts && r.ts - prev.ts < 120000);
  function chatNode(r, cont) {
    const text = r.e && SMILEY_SET.has(r.e) ? '[s:' + r.e + ']' : (r.mf || r.m);
    const me = r.me || (r.c && r.c === cid);
    const tm = r.ts ? new Date(r.ts).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' }) : (r.tm || '');
    const editable = canEdit(r);
    return h('div', { class: 'msg' + (me ? ' me' : '') + (cont ? ' cont' : '') + (editing === r ? ' editing' : '') },
      editable && editing !== r ? h('button', { type: 'button', class: 'edb', title: 'Szerkesztés', 'aria-label': 'Üzenet szerkesztése', onclick: () => startEdit(r) }, icon('pencil')) : null,
      cont ? null : h('div', { class: 'who' },
        me ? null : avatarEl(r.n, r.ui, 'xs'),
        me ? null : h('b', { title: clean(r.n), text: clean(r.n) }),
        h('span', { text: tm })),
      r.fi ? h('div', { class: 'bubble fbub', title: tm }, fileBox(r)) : null,
      r.fi ? null : textAndEmbeds(r, text, tm));
  }
  function textAndEmbeds(r, text, tm) {
    const ei = r.e ? null : embedsOf(r);
    let body = text, plain = !r.mf;
    if (ei) {
      const cut = new Set();
      ei.cut.forEach(c => { for (let i = c.a; i < c.b; i++) cut.add(i); });
      const left = ei.units.filter((u, i) => !cut.has(i));
      let a = 0, b = left.length;
      while (a < b && !left[a].s && /\s/.test(left[a].c)) a++;
      while (b > a && !left[b - 1].s && /\s/.test(left[b - 1].c)) b--;
      const rest = left.slice(a, b).filter((u, i, arr) => !(i && !u.s && !arr[i - 1].s && / /.test(u.c) && / /.test(arr[i - 1].c)));
      body = rest.length ? noteString(rest) : '';
      plain = false;
    }
    const out = [];
    const edTag = () => h('span', { class: 'edtag', title: 'Szerkesztve: ' + new Date(r.ed).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), text: 'szerkesztve' });
    if (body) out.push(h('div', { class: 'bubble' + (onlySmileys(body) ? ' smiley' : ''), title: tm }, richParts(body, r.v, plain), r.ed ? edTag() : null));
    if (ei) { if (!body) ei.node.title = tm; out.push(ei.node); }
    if (r.ed && !body) out.push(h('div', { class: 'edline' }, edTag()));
    return out;
  }

  const LOG_MAX = 150, HIST_MAX = 100;
  let chatLog = [];
  const seenIds = new Set();
  const seenKey = r => (r.c || '') + '/' + r.id;

  let saveTimer = null, saveRoom = '';
  function writeLog() {
    clearTimeout(saveTimer); saveTimer = null;
    if (!saveRoom || saveRoom !== room) return;
    const out = JSON.stringify(chatLog);
    sess.set('tcwt_chat_' + room, out);
    store.set('tcwt_chatlast_' + room, out);
  }
  function saveLog() {
    if (chatLog.length > LOG_MAX) chatLog = chatLog.slice(-LOG_MAX);
    saveRoom = room;
    if (!saveTimer) saveTimer = setTimeout(writeLog, 400);
  }
  addEventListener('pagehide', () => {
    if (saveTimer) writeLog();
    saveKnown();
    const pv = getVideo();
    if (RESUME_KEY && pv && pv.duration >= 240 && (pv.ended || pv.duration - pv.currentTime < 2)) { try { localStorage.setItem(RESUME_KEY, '0'); } catch (e) {} }
    const moving = navigating || Date.now() - navIntent < 30000;
    if (moving) sess.set('tcwt_navat', String(Date.now()));
    if (moving && bc && ownLead()) bc.postMessage({ t: 'moving', room });
    if (room && client?.connected) { leaving = true; if (moving) movingNow(); else goneNow(); }
  });
  function renderChat() {
    const from = Math.max(0, chatLog.length - 150);
    const nodes = chatLog.slice(from).map((r, i) => r.s ? sysNode(r) : chatNode(r, isCont(chatLog[from + i - 1], r)));
    msgsEl.replaceChildren(...(nodes.length ? nodes : [emptyEl]));
    stick = true;
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  function restoreChat() {
    let log = [];
    try { log = JSON.parse(sess.get('tcwt_chat_' + room) || store.get('tcwt_chatlast_' + room) || '[]'); } catch (e) {}
    chatLog = Array.isArray(log) ? log : [];
    seenIds.clear();
    chatLog.forEach(r => { if (r.id) seenIds.add(seenKey(r)); });
    saveLog();
    renderChat();
  }
  const VIDEO_MSG = 'Új videó: ';
  function viSet(id, patch) {
    if (!/^\d{1,10}$/.test(id)) return;
    vinfo[id] = Object.assign({}, vinfo[id], patch, { at: Date.now() });
    const ids = Object.keys(vinfo);
    if (ids.length > VI_MAX) ids.sort((a, b) => (vinfo[a].at || 0) - (vinfo[b].at || 0)).slice(0, ids.length - VI_MAX).forEach(k => delete vinfo[k]);
    store.set(VI_KEY, JSON.stringify(vinfo));
    refreshCards(id);
    if (inQueue(id)) renderQueue();
  }
  const mqObs = typeof ResizeObserver === 'function' ? new ResizeObserver(es => es.forEach(e => fitMarq(e.target))) : null;
  function fitMarq(el) {
    if (!el.isConnected) { mqObs.unobserve(el); mqEls.delete(el); return; }
    const w = el.clientWidth, inner = el.firstElementChild;
    if (!w || !inner) return;
    const over = Math.ceil(Math.max(inner.scrollWidth, inner.getBoundingClientRect().width) - w);
    if (over > 3) {
      el.style.setProperty('--mq', -over + 'px');
      el.style.setProperty('--mqt', (4 + over / 22).toFixed(1) + 's');
      el.classList.add('run');
    } else el.classList.remove('run');
  }
  const mqEls = new Set();
  setInterval(() => { if (mqObs) mqEls.forEach(el => { if (!el.isConnected) { mqObs.unobserve(el); mqEls.delete(el); } }); }, 60000);
  function hoverMarq(el) {
    let txt = null, wait = null;
    el.addEventListener('mouseenter', e => {
      clearTimeout(wait);
      if (e.buttons) return;
      wait = setTimeout(start, 450);
    });
    el.addEventListener('pointerdown', () => clearTimeout(wait));
    const start = () => {
      if (qDrag || txt !== null || (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)) return;
      txt = el.textContent;
      el.style.minHeight = el.offsetHeight + 'px';
      el.classList.add('mq', 'hovmq');
      el.replaceChildren(h('span', { class: 'mqi', text: txt }));
      fitMarq(el);
    };
    el.addEventListener('mouseleave', () => {
      clearTimeout(wait);
      if (txt === null) return;
      el.classList.remove('mq', 'hovmq', 'run');
      el.style.minHeight = '';
      el.textContent = txt; txt = null;
    });
    return el;
  }
  function marq(cls, content) {
    const inner = h('span', { class: 'mqi' }, ...(Array.isArray(content) ? content : [content]));
    const el = h('div', { class: cls + ' mq', title: inner.textContent.replace(/\u2002/g, ' ') }, inner);
    if (mqObs) { mqObs.observe(el); mqEls.add(el); }
    return el;
  }
  function parseVideoPage(html) {
    const d = typeof html === 'string' ? new DOMParser().parseFromString(html, 'text/html') : html;
    if (d !== document) scanThumbs(d);
    const sub = d.querySelector('.content-left .card-sub') || d.querySelector('.card-sub');
    const up = sub && sub.querySelector('a[href^="/user/"] .bold');
    const eye = sub && sub.querySelector('i.fa-eye, i.bi-eye-fill');
    const vm = eye && eye.parentElement ? /(\d[\d\s.]{0,12})/.exec(eye.parentElement.textContent) : null;
    const am = sub ? /(\d{1,4}\s+(?:másodperc|perc|órá|óra|nap|hét|het|hónap|év)\S*\s+ezelőtt)/.exec(sub.textContent) : null;
    const num = sel => { const e = d.querySelector(sel); const n = e ? parseInt(e.textContent.replace(/\D/g, ''), 10) : NaN; return isFinite(n) ? n : null; };
    const cats = [];
    for (const a of d.querySelectorAll('.content-left a[href^="/videos/"], .card-sub ~ * a[href^="/videos/"]')) {
      const box = a.closest('div');
      if (!box || !/^\s*Kategóri/.test(box.textContent) || /kategoria-nelkul/.test(a.getAttribute('href'))) continue;
      const n = clean(a.textContent.replace(/^[\s.…]+/, '').trim(), 40);
      if (n && !cats.includes(n)) cats.push(n);
      if (cats.length >= 4) break;
    }
    const a18 = !!(d.querySelector('.video-container.BLURTHIS') || [...d.querySelectorAll('script:not([src])')].some(x => /elmúlt 18 éves/.test(x.textContent)));
    const og = d.querySelector('meta[property="og:title"]');
    const dm = [...d.querySelectorAll('script:not([src])')].map(x => /video_duration\s*=\s*"([\d.]+)"/.exec(x.textContent)).find(Boolean);
    const out = { ok: 1, a18, cats, u: up ? clean(up.textContent.trim(), 40) : '', views: vm ? +vm[1].replace(/\D/g, '') : null, age: am ? am[1].replace(/\s+/g, ' ') : '',
      lk: num('[id^="likes_video_"]'), dl: num('[id^="dislikes_video_"]') };
    const ch = d.querySelector('.comments-section h1, .comments-section h2');
    const cm = ch && /(\d[\d\s.]{0,8})\s*hozzászólás/.exec(ch.textContent);
    if (cm) out.cc = +cm[1].replace(/\D/g, '');
    const un = up && up.closest('a') ? nameFromHref(up.closest('a').getAttribute('href')) : null;
    if (un && un !== out.u) out.un = clean(un, 60);
    const t = og && og.content ? clean(og.content.replace(/\s+/g, ' ').trim(), TITLE_MAX) : '';
    if (t) out.t = t;
    if (dm && okTime(+dm[1]) && +dm[1] > 0) out.d = Math.round(+dm[1]);
    const so = d.querySelector('video source[src], video[src]');
    let sp = '';
    try { sp = so ? new URL(so.getAttribute('src'), location.origin) : ''; } catch (e) {}
    if (sp && sp.origin === location.origin && /^\/media\/videos\/[a-z0-9]{1,10}\/\d{1,10}(?:_[A-Za-z0-9]{1,8})?\.mp4$/.test(sp.pathname)) out.src = sp.pathname;
    return out;
  }
  const viFail = new Map();
  const viDone = id => !!(vinfo[id] && vinfo[id].ok && vinfo[id].a18 !== undefined && (vinfo[id].t || vinfo[id].tq));
  function wantVideoInfo(id, low) {
    if (!/^\d{1,10}$/.test(id || '') || viDone(id) || viPending.has(id)) return;
    if (id === vidId(VPATH) && document.body && !(vinfo[id] && vinfo[id].ok)) {
      let r = null; try { r = parseVideoPage(document); } catch (e) {}
      if (r && (r.u || r.cats.length || r.views != null)) { delete r.a18; viSet(id, r); }
    }
    const f = viFail.get(id);
    if (f && (f.n >= 2 || Date.now() - f.at < 30000)) return;
    viPending.add(id);
    if (low) viWait.push(id); else viWait.unshift(id);
    viPump();
  }
  function viPump() {
    while (viActive < 1 && viWait.length && viLeft > 0) {
      const id = viWait.shift();
      viLeft--; viActive++;
      const cred = siteCred();
      const get = c => siteFetch(location.origin + '/video/' + id, c, 'fg').then(r => (r.ok ? r.text() : null));
      get(cred)
        .then(async html => {
          if (!html) throw 0;
          let r = parseVideoPage(html);
          if (cred === 'omit' && !r.u && r.views == null && !r.cats.length) {
            const h2 = await get('same-origin').catch(() => null);
            if (h2) r = Object.assign(parseVideoPage(h2), { a18: r.a18 });
          }
          r.tq = 1;
          viFail.delete(id); viSet(id, r);
        })
        .catch(() => { const f = viFail.get(id) || { n: 0 }; viFail.set(id, { n: f.n + 1, at: Date.now() }); })
        .finally(() => { viPending.delete(id); viActive--; viPump(); });
    }
    if (viLeft <= 0) { viWait.forEach(id => viPending.delete(id)); viWait.length = 0; }
  }
  function refreshCards(id) {
    paintEmbeds(id);
    const keep = stick;
    msgsEl.querySelectorAll('.svid[data-vid="' + id + '"]').forEach(n => { const r = cardRec.get(n); if (r) n.replaceWith(sysNode(r)); });
    if (keep) msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  function metaLine(parts) {
    const out = [];
    parts.filter(Boolean).forEach((p, i) => {
      if (i) out.push(' · ');
      if (p instanceof Node) out.push(p);
      else if (Array.isArray(p)) p.forEach((q, j) => { if (j % 2) out.push(String(q)); else if (q) { if (j) out.push('\u2002'); out.push(siteIcon(q)); } });
      else out.push(p);
    });
    return out;
  }
  const acctNames = () => { const o = new Set(); if (acct) o.add(acct.name); members.forEach(x => { if (x.a && x.n) o.add(x.n); }); return o; };
  function userLink(text, name, plain) {
    const t = String(text || ''), n = String(name || t);
    if (!t) return '';
    if (plain || RESERVED.test(n) || /[\u0000-\u001f<>"/\\]/.test(n)) return h('b', { class: 'uname', text: t });
    const stop = e => e.stopPropagation();
    return h('a', { class: 'uname', href: location.origin + '/user/' + encodeURIComponent(n), target: '_blank', rel: 'noopener', draggable: 'false', title: n + ' csatornája', text: t, onclick: stop, onkeydown: stop });
  }
  const siteIcon = n => { const e = icon(n); e.setAttribute('class', 'bi si'); return e; };
  const views = i => i.views != null && isFinite(i.views) ? ['site-eye', i.views.toLocaleString('hu-HU')] : null;
  const AGE_UNITS = [[/^másodperc/, 'másodperce'], [/^perc/, 'perce'], [/^ór/, 'órája'], [/^nap/, 'napja'], [/^h[ée]t/, 'hete'], [/^hónap/, 'hónapja'], [/^év/, 'éve']];
  function shortAge(a) {
    const m = /^(\d+)\s+(\S+)\s+ezelőtt$/.exec(String(a || '').trim());
    const u = m && AGE_UNITS.find(x => x[0].test(m[2]));
    return u ? m[1] + ' ' + u[1] : String(a || '');
  }
  function cardMeta(vid) {
    const i = vinfo[vid];
    if (!i) return null;
    const parts = [i.d > 0 ? fmtTime(i.d) : '', views(i), i.u ? userLink(i.u, i.un) : '', shortAge(i.age),
      i.lk != null || i.dl != null ? ['site-up', i.lk || 0, 'site-down', i.dl || 0] : null].filter(Boolean);
    const kids = [];
    if (parts.length) kids.push(marq('smeta', metaLine(parts)));
    if (Array.isArray(i.cats) && i.cats.length) kids.push(marq('scats', i.cats.join(' · ')));
    return kids;
  }
  function sysNode(r) {
    const vid = typeof r.vid === 'string' && /^\d{1,10}$/.test(r.vid) ? r.vid : '';
    if (!vid || !r.s.startsWith(VIDEO_MSG)) return h('div', { class: 'sys', text: r.s });
    const title = r.s.slice(VIDEO_MSG.length);
    const path = videoPath(r.vp);
    const tm = r.ts ? new Date(r.ts).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' }) : '';
    if (!viDone(vid)) wantVideoInfo(vid);
    const img = fixThumb(h('img', { class: 'sthumb' + (vinfo[vid] && vinfo[vid].a18 ? ' a18' : ''), alt: '', decoding: 'async', referrerpolicy: 'same-origin', 'data-vid': vid, src: tmbUrl(vid) }));
    img.addEventListener('error', () => img.remove());
    const meta = cardMeta(vid);
    const kids = [img, h('div', { class: 'sinfo' }, h('div', { class: 'scap', text: 'Új videó' + (tm ? ' · ' + tm : '') }), hoverMarq(h('div', { class: 'stitle', text: title })), meta || [])];
    const node = path
      ? h('a', { class: 'sys svid', 'data-vid': vid, href: location.origin + path, target: '_blank', rel: 'noopener', title: title + ' – megnyitás új lapon' }, ...kids)
      : h('div', { class: 'sys svid', 'data-vid': vid, title }, ...kids);
    cardRec.set(node, r);
    return node;
  }
  function sysMsg(text, kind, vid, vp) {
    const last = chatLog[chatLog.length - 1], node = msgsEl.lastElementChild;
    const win = kind === 'video' ? 5000 : 60000;
    if (kind && last && last.s && last.k === kind && Date.now() - last.ts < win && node && node.classList.contains('sys')) {
      last.s = text; last.ts = Date.now();
      if (vid) last.vid = vid; else delete last.vid;
      if (vp) last.vp = vp; else delete last.vp;
      saveLog();
      const n = sysNode(last);
      n.classList.add('upd');
      node.replaceWith(n);
      return;
    }
    const rec = { s: text, ts: Date.now(), k: kind || undefined };
    if (vid) rec.vid = vid;
    if (vp) rec.vp = vp;
    chatLog.push(rec);
    saveLog();
    pushNode(sysNode(rec));
  }

  function chatFmt(raw) {
    if (typeof raw !== 'string') return undefined;
    const us = richUnits(chatClean(raw, 6000), SHOW_OPT);
    return us.some(u => u.f) ? noteString(us) : undefined;
  }
  function chatRec(msg) {
    const m = msg.e && SMILEY_SET.has(msg.e) ? '[s:' + msg.e + ']' : chatClean(msg.m, MSG_MAX);
    if (!m.trim()) return null;
    return {
      id: typeof msg.mid === 'string' ? msg.mid.slice(0, 40) : 'x' + rand(12),
      ts: typeof msg.ts === 'number' && isFinite(msg.ts) && msg.ts > 0 ? Math.min(msg.ts, Date.now()) : Date.now(),
      c: typeof msg.c === 'string' ? msg.c.slice(0, 20) : null,
      n: cleanName(msg.n), m, ui: validUi(msg.ui), mf: chatFmt(typeof msg.mf2 === 'string' ? msg.mf2 : msg.mf),
      v: typeof msg.v === 'string' && /^\d{1,10}$/.test(msg.v) ? msg.v : undefined,
      fi: cleanFi(msg.fi),
      ed: okVer(msg.ed) && !msg.fi ? Math.min(msg.ed, Date.now()) : undefined
    };
  }

  function applyEdit(old, nr, w) {
    if (!old || old.s || old.fi || nr.fi || !nr.ed || nr.ed <= (old.ed || 0)) return false;
    old.m = nr.m; old.mf = nr.mf; old.ed = nr.ed; delete old.e;
    if (w) old.w = w;
    saveLog();
    redrawChat();
    return true;
  }
  function redrawChat() {
    const keep = stick, top = msgsEl.scrollTop;
    renderChat();
    if (!keep) { stick = false; msgsEl.scrollTop = top; }
  }
  function addChat(msg, mine, w, signer) {
    const r = chatRec(msg);
    if (!r) return null;
    if (r.fi && !mine && !fileAllowedFrom(typeof msg.c === 'string' ? msg.c : '')) delete r.fi;
    if (mine) r.c = cid;
    const k = seenKey(r);
    if (seenIds.has(k)) {
      if (r.ed && signer && r.c === signer) applyEdit(chatLog.find(x => !x.s && x.c === signer && x.id === r.id), r, w);
      return null;
    }
    if (r.ed && !mine) {
      const last = chatLog[chatLog.length - 1];
      if (last && r.ts < last.ts) return null;
    }
    seenIds.add(k);
    if (seenIds.size > 3000) { seenIds.clear(); chatLog.forEach(x => { if (x.id) seenIds.add(seenKey(x)); }); seenIds.add(k); }
    if (w) r.w = w;
    const prev = chatLog[chatLog.length - 1];
    chatLog.push(r);
    saveLog();
    pushNode(chatNode(r, isCont(prev, r)));
    floatReact(r.m, r.c || r.n, r.ts);
    if (mine) msgsEl.scrollTop = msgsEl.scrollHeight;
    else if (!panelOpen || view !== 'chat') { unread++; updateBadge(); }
    return r;
  }

  const FLOAT_MAX = 40, FLOAT_PER_MSG = 8, FLOAT_USER = 16, FLOAT_ALL = 40, FLOAT_WIN = 5000;
  const floatUser = new Map();
  let floatAll = [];
  const floatSpots = [];
  function reactionsOf(text) {
    const out = [];
    String(text || '').replace(TOKEN, (all, f) => { if (out.length < FLOAT_PER_MSG && SMILEY_SET.has(f)) out.push(f); return all; });
    return out;
  }
  function floatReact(text, who, ts) {
    if (!floatOn || !room || document.hidden || (ts && Math.abs(Date.now() - ts) > 10000)) return;
    const items = reactionsOf(text);
    if (!items.length) return;
    const now = Date.now();
    const mine = (floatUser.get(who) || []).filter(t => now - t < FLOAT_WIN);
    floatAll = floatAll.filter(t => now - t < FLOAT_WIN);
    const n = Math.min(items.length, FLOAT_USER - mine.length, FLOAT_ALL - floatAll.length);
    for (let i = 0; i < n; i++) {
      mine.push(now); floatAll.push(now);
      setTimeout(() => spawnFloat(items[i]), i * 150 + Math.random() * 120);
    }
    if (floatUser.size > 200) floatUser.clear();
    floatUser.set(who, mine);
  }
  function floatBox() {
    const v = getVideo();
    const el = (v && (v.closest('.video-js') || v.closest('.video-container'))) || v || document.querySelector('.video-container');
    const rc = el && el.getBoundingClientRect();
    if (rc && rc.width > 160 && rc.height > 100 && rc.bottom > 60 && rc.top < innerHeight - 60) {
      const top = Math.max(rc.top, 0), bottom = Math.min(rc.bottom, innerHeight);
      return { left: rc.left, top, width: rc.width, height: bottom - top };
    }
    const w = Math.min(innerWidth, 900), hh = Math.min(innerHeight, 560);
    return { left: (innerWidth - w) / 2, top: (innerHeight - hh) / 2, width: w, height: hh };
  }
  const reduceMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const smooth = x => x * x * (3 - 2 * x);
  const backOut = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
  function floatSpot(b) {
    const now = performance.now();
    while (floatSpots.length && now - floatSpots[0].t > 2600) floatSpots.shift();
    let best = null, bestD = -1;
    for (let k = 0; k < 10; k++) {
      const x = b.left + b.width * (0.08 + Math.random() * 0.84);
      const y = b.top + b.height * (0.42 + Math.random() * 0.46);
      let d = Infinity;
      floatSpots.forEach(p => { d = Math.min(d, Math.hypot(p.x - x, (p.y - y) * 1.4)); });
      if (d > bestD) { bestD = d; best = { x, y }; }
    }
    floatSpots.push({ x: best.x, y: best.y, t: now });
    return best;
  }
  function floatFrames(b) {
    if (reduceMotion()) return [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }];
    const rise = b.height * (0.28 + Math.random() * 0.24) + 40;
    const drift = (Math.random() * 2 - 1) * 36;
    const aA = 10 + Math.random() * 20, fA = 0.6 + Math.random() * 0.6, pA = Math.random() * Math.PI * 2;
    const aB = 3 + Math.random() * 6, fB = 1.6 + Math.random() * 1.4, pB = Math.random() * Math.PI * 2;
    const rot = 5 + Math.random() * 7;
    const out = [];
    for (let i = 0, N = 72; i <= N; i++) {
      const t = i / N;
      const up = 0.25 * t + 0.75 * (1 - Math.cos(Math.PI * t)) / 2;
      const x = drift * t + aA * (Math.sin(2 * Math.PI * fA * t + pA) - Math.sin(pA)) + aB * (Math.sin(2 * Math.PI * fB * t + pB) - Math.sin(pB));
      const r = rot * Math.sin(2 * Math.PI * fA * t + pA + 0.8);
      const sc = t < 0.14 ? 0.45 + 0.55 * backOut(t / 0.14) : t > 0.78 ? 1 - 0.18 * smooth((t - 0.78) / 0.22) : 1;
      const op = t < 0.1 ? smooth(t / 0.1) : t > 0.62 ? 1 - smooth((t - 0.62) / 0.38) : 1;
      out.push({ offset: t, opacity: +op.toFixed(3),
        transform: 'translate3d(' + x.toFixed(2) + 'px,' + (-rise * up).toFixed(2) + 'px,0) rotate(' + r.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')' });
    }
    return out;
  }
  function spawnFloat(f) {
    const live = floatLayer.querySelectorAll('.float').length;
    if (!floatOn || live >= FLOAT_MAX) return;
    if (canTop && (!live || !floatLayer.matches(':popover-open'))) floatsOnTop();
    const b = floatBox();
    const px = Math.round(44 * Math.min(1.25, Math.max(0.8, b.width / 900)) * (0.9 + Math.random() * 0.2));
    const spot = floatSpot(b);
    const el = h('div', { class: 'float', 'aria-hidden': 'true' }, smileyImg(f));
    el.style.width = el.style.height = px + 'px';
    el.style.left = Math.round(spot.x - px / 2) + 'px';
    el.style.top = Math.round(spot.y - px / 2) + 'px';
    floatLayer.append(el);
    const kill = () => el.remove();
    setTimeout(kill, 8000);
    if (typeof el.animate !== 'function') { el.classList.add('css'); el.addEventListener('animationend', kill, { once: true }); return; }
    const a = el.animate(floatFrames(b), { duration: 4600 + Math.random() * 1800, easing: 'linear', fill: 'forwards' });
    a.onfinish = kill;
  }

  async function onHistory(list) {
    if (!Array.isArray(list)) return;
    const key = roomKey;
    let added = false;
    for (const w of list.slice(-HIST_MAX)) {
      if (typeof w !== 'string' || w.length > 8000) continue;
      let pre;
      try { pre = JSON.parse(w.slice(0, w.lastIndexOf('\n'))); } catch (e) { continue; }
      if (!pre || typeof pre.mid !== 'string') continue;
      const pk = String(pre.c).slice(0, 20) + '/' + pre.mid.slice(0, 40);
      if (seenIds.has(pk)) {
        histOk = true;
        const old = chatLog.find(x => !x.s && seenKey(x) === pk);
        if (!old || !okVer(pre.ed) || pre.ed <= (old.ed || 0)) continue;
        const me = await unwire(w, 'm');
        if (key !== roomKey) return;
        if (!me || me.k !== 'chat' || me.c !== me._s || me.c !== old.c || isBanned(me._s, me.n, false)) continue;
        const nr = chatRec(me);
        if (nr && nr.id === old.id) { old.m = nr.m; old.mf = nr.mf; old.ed = nr.ed; delete old.e; old.w = w; added = true; }
        continue;
      }
      const m = await unwire(w, 'm');
      if (key !== roomKey) return;
      if (!m || m.k !== 'chat' || m.c !== m._s || isBanned(m._s, m.n, false)) continue;
      const r = chatRec(m);
      if (!r || seenIds.has(seenKey(r))) continue;
      seenIds.add(seenKey(r));
      r.w = w;
      chatLog.push(r);
      added = histOk = true;
    }
    if (!added) return;
    chatLog.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    saveLog();
    renderChat();
  }

  const histList = () => chatLog.filter(r => !r.s && r.w).slice(-HIST_MAX).map(r => r.w);
  function publishHistory() {
    publish('h', { id: sid, list: histList() }, true);
  }

  const histTimers = new Map();
  let histAnswered = 0, histOk = false;
  function onHistReq(from) {
    if (!chatLog.some(r => !r.s && r.w) || histTimers.has(from) || histTimers.size >= 3 || Date.now() - histAnswered < 2000) return;
    histAnswered = Date.now();
    histTimers.set(from, setTimeout(() => {
      histTimers.delete(from);
      publish('m', { id: sid, k: 'hist', to: from, list: histList() });
      publishHistory();
    }, 150 + Math.random() * 1200));
  }
  function onHist(m) {
    const t = histTimers.get(m.to);
    if (t) { clearTimeout(t); histTimers.delete(m.to); }
    if (m.to === sid) onHistory(m.list).catch(() => {});
  }

  const canEdit = r => {
    if (!r || r.s || r.fi || r.c !== cid || !room) return false;
    const recent = chatLog.filter(x => !x.s).slice(-HIST_MAX);
    return recent.includes(r);
  };
  function startEdit(r) {
    if (!canEdit(r)) return;
    if (pendingFile) { showToast([icon('exclamation-circle'), h('span', { text: ' Előbb küldd el vagy vedd ki a csatolmányt' })], 2200, ''); return; }
    if (!editing) editDraft = chatEd.value();
    editing = r;
    chatEd.set(r.mf || r.m);
    editBar.hidden = false; attBtn.hidden = true;
    inputEl.dataset.ph = 'Üzenet szerkesztése…';
    redrawChat();
    chatEd.focus();
  }
  function stopEdit(restore) {
    if (!editing) return;
    editing = null;
    chatEd.set(restore ? editDraft : '');
    editDraft = '';
    editBar.hidden = true; attBtn.hidden = false;
    inputEl.dataset.ph = 'Írj üzenetet…';
    redrawChat();
  }
  function sendEdit(r, val) {
    const us = richUnits(codesToSmileys(val), CHAT_OPT);
    const text = noteString(us, true).slice(0, MSG_MAX), fmt = us.some(u => u.f & 7) ? fmtUpTo(us, 7) : undefined, fmt2 = us.some(u => u.f & 8) ? noteString(us) : undefined;
    if (!text.trim()) return 'empty';
    if (noteString(us) === (r.mf || r.m)) return true;
    if (!room || !canEdit(r)) return false;
    const now = Date.now();
    sendTimes = sendTimes.filter(t => now - t < 4000);
    if (sendTimes.length >= 5) { shake(); return false; }
    sendTimes.push(now);
    const msg = { id: sid, c: cid, k: 'chat', mid: r.id, ts: r.ts, ed: Math.max(now, (r.ed || 0) + 1), n: shown(), ui: myUi, m: text, mf: fmt, mf2: fmt2, v: r.v };
    const nr = chatRec(msg);
    if (!nr) return false;
    r.m = nr.m; r.mf = nr.mf; r.ed = nr.ed; delete r.e;
    saveLog();
    publish('m', msg, false, w => { r.w = w; saveLog(); });
    clearTimeout(histPubTimer);
    histPubTimer = setTimeout(publishHistory, 2500);
    return true;
  }
  function sendChat() {
    if (editing) {
      const r = editing, res = sendEdit(r, chatEd.value());
      if (res === 'empty') { shake(); showToast([icon('exclamation-circle'), h('span', { text: ' Üres üzenetre nem lehet szerkeszteni – Esc: mégse' })], 2200, ''); return; }
      if (res) stopEdit(true);
      return;
    }
    if (pendingFile && room && !canSendFiles()) { pendingFile = null; paintAtt(); showToast([icon('exclamation-circle'), h('span', { text: noFilesMsg() })], 2400, ''); return; }
    if (pendingFile && room && !sendBudget(pendingFile.blob.size)) { shake(); showToast([icon('exclamation-circle'), h('span', { text: ' Most túl sok fájlt küldtél – várj egy percet' })], 2600, ''); return; }
    if (pendingFile && room) {
      sentLog.push({ t: Date.now(), sz: pendingFile.blob.size });
      const pf = pendingFile, after = chatEd.value();
      pendingFile = null; paintAtt();
      if (after.trim()) chatEd.set('');
      sendFile(pf, () => { if (after.trim() && !sendChatText(after) && !chatEd.value().trim()) chatEd.set(after); })
        .catch(() => showToast([icon('exclamation-circle'), h('span', { text: ' A fájlt nem sikerült elküldeni' })], 2500, ''));
      return;
    }
    if (sendChatText(chatEd.value())) chatEd.set('');
  }
  function sendChatText(val) {
    const us = richUnits(codesToSmileys(val), CHAT_OPT);
    const text = noteString(us, true).slice(0, MSG_MAX), fmt = us.some(u => u.f & 7) ? fmtUpTo(us, 7) : undefined, fmt2 = us.some(u => u.f & 8) ? noteString(us) : undefined;
    if (!text || !room) return false;
    const now = Date.now();
    sendTimes = sendTimes.filter(t => now - t < 4000);
    if (sendTimes.length >= 5) { shake(); return false; }
    sendTimes.push(now);
    postChat({ m: text, mf: fmt, mf2: fmt2 });
    return true;
  }
  function postChat(extra) {
    const msg = Object.assign({ id: sid, c: cid, k: 'chat', mid: 'm' + rand(10) + Date.now().toString(36), ts: Date.now(), n: shown(), ui: myUi }, extra, { v: vidId(roomV) || undefined });
    const rec = addChat(msg, true);
    publish('m', msg, false, w => { if (rec) { rec.w = w; saveLog(); } });
    clearTimeout(histPubTimer);
    histPubTimer = setTimeout(publishHistory, 2500);
  }

  let sendTimes = [], histPubTimer = null;

  const FILE_MAX = 8 * 1048576, GIF_MAX = 4 * 1048576, CHUNK = 48 * 1024, IMG_DIM = 2048;
  const lanePace = c => (/emqx/i.test(c._url || '') ? 300 : 70);
  const IMG_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
  const AV_TYPES = new Set(['video/mp4', 'video/webm', 'video/ogg', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/webm']);
  function sniffMedia(b) {
    const str = (o, n) => String.fromCharCode(...b.subarray(o, o + n));
    const head = str(0, Math.min(b.length, 160));
    if (str(4, 4) === 'ftyp') return /^(M4A |M4B |M4P )$/.test(str(8, 4)) ? 'audio/mp4' : (str(8, 2) === 'qt' ? '' : 'video/mp4');
    if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return /webm/.test(head) ? (/V_VP|V_AV1/.test(head) || !/A_OPUS|A_VORBIS/.test(head) ? 'video/webm' : 'audio/webm') : '';
    if (str(0, 4) === 'OggS') return /theora/i.test(head) ? 'video/ogg' : 'audio/ogg';
    if (str(0, 4) === 'fLaC') return 'audio/flac';
    if (str(0, 4) === 'RIFF' && str(8, 4) === 'WAVE') return 'audio/wav';
    if (str(0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 0x06) !== 0)) return 'audio/mpeg';
    if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return 'audio/aac';
    return '';
  }
  const canPlay = mt => { try { return !!document.createElement(mt.startsWith('audio/') ? 'audio' : 'video').canPlayType(mt); } catch (e) { return false; } };
  const mediaEls = new Map();
  const RISKY_EXT = /\.(exe|msi|bat|cmd|com|scr|pif|vbs|vbe|js|jse|wsf|wsh|hta|ps1|psm1|jar|apk|lnk|reg|dll|cpl|msc|appx|dmg|pkg|sh|run|bin|iso|html?|svg)$/i;
  const fileMem = new Map(), fileRx = new Map(), fileTx = new Map(), fileState = new Map(), fileEarly = new Map(), fileServe = new Map();
  let pendingFile = null, fileDbP = null;
  const AUTO_MAX = 2 * 1048576, SEND_N = 5, SEND_BYTES = 24 * 1048576;
  const sentLog = [];
  const canSendFiles = () => !!room && (fileMode === 0 || (fileMode === 1 && isHost));
  function sendBudget(sz) {
    const now = Date.now();
    while (sentLog.length && now - sentLog[0].t > 60000) sentLog.shift();
    return sentLog.length < SEND_N && sentLog.reduce((a, x) => a + x.sz, 0) + sz <= SEND_BYTES;
  }
  function paintAttAllowed() {
    try { void attBtn; } catch (e) { return; }
    const ok = !room || canSendFiles();
    attBtn.disabled = !ok;
    attBtn.title = ok ? 'Kép vagy fájl küldése' : fileMode === 2 ? 'A host kikapcsolta a fájlküldést' : 'Csak a host küldhet fájlokat';
    if (!ok && pendingFile) { pendingFile = null; paintAtt(); }
  }
  const noFilesMsg = () => (fileMode === 2 ? ' A host kikapcsolta a fájlküldést' : ' Ebben a szobában csak a host küldhet fájlokat');
  const fmtSize = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
  function sniff(b) {
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
    if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return 'image/gif';
    if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
    return '';
  }
  const cleanFileName = (nm, img) => chatClean(String(nm || ''), 200).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/^[.\s]+/, '').trim().slice(-80) || (img ? 'kep' : 'fajl');
  function cleanFi(fi) {
    if (!fi || typeof fi !== 'object' || Array.isArray(fi)) return undefined;
    const sz = Number.isInteger(fi.sz) && fi.sz > 0 && fi.sz <= FILE_MAX ? fi.sz : 0;
    const cs = fi.cs === undefined ? CHUNK : fi.cs;
    if (!Number.isInteger(cs) || cs < 16384 || cs > 65536) return undefined;
    if (typeof fi.id !== 'string' || !/^[a-z0-9]{12}$/.test(fi.id) || !sz || fi.n !== Math.ceil(sz / cs) || fi.n > 512 || typeof fi.hs !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(fi.hs)) return undefined;
    const img = fi.ty === 'img' && IMG_TYPES.has(fi.mt) && (fi.mt !== 'image/gif' || sz <= GIF_MAX);
    const av = (fi.ty === 'video' || fi.ty === 'audio') && AV_TYPES.has(fi.mt) && fi.mt.startsWith(fi.ty + '/') ? fi.ty : '';
    const dim = x => (Number.isInteger(x) && x > 0 && x <= 20000 ? x : undefined);
    const out = { id: fi.id, sz, n: fi.n, cs, ty: img ? 'img' : av || 'file', nm: cleanFileName(fi.nm, img), hs: fi.hs };
    if (img) { out.mt = fi.mt; out.w = dim(fi.w); out.h = dim(fi.h); }
    if (av) out.mt = fi.mt;
    if (typeof fi.sd === 'string' && /^[a-z0-9]{1,20}$/.test(fi.sd)) out.sd = fi.sd;
    if (fi.od === 1 && !img) out.od = 1;
    return out;
  }
  function fileDb() {
    if (!fileDbP) {
      fileDbP = new Promise(res => {
        let r = null;
        try { r = indexedDB.open('vx-cache', 1); } catch (e) { res(null); return; }
        r.onupgradeneeded = () => { try { r.result.createObjectStore('f', { keyPath: 'id' }); } catch (e) {} };
        r.onsuccess = () => res(r.result);
        r.onerror = r.onblocked = () => res(null);
      });
    }
    return fileDbP;
  }
  async function dbOp(mode, fn) {
    const db = await fileDb();
    if (!db) return null;
    return new Promise(res => {
      try {
        const tx = db.transaction('f', mode), req = fn(tx.objectStore('f'));
        tx.oncomplete = () => res(req && 'result' in req ? req.result : true);
        tx.onerror = tx.onabort = () => res(null);
      } catch (e) { res(null); }
    });
  }
  let pruneT = null;
  function dbPrune(dropRoom) {
    clearTimeout(pruneT);
    pruneT = setTimeout(async () => {
      const all = await dbOp('readonly', st => st.getAll());
      if (!Array.isArray(all)) return;
      const now = Date.now(), del = [];
      let tot = 0, cnt = 0;
      all.sort((a, b) => (b.ts || 0) - (a.ts || 0)).forEach(x => {
        tot += x.sz || 0; cnt++;
        if (x.room === dropRoom || now - (x.ts || 0) > 7 * 86400000 || cnt > 80 || tot > 80 * 1048576) del.push(x.id);
      });
      if (del.length) await dbOp('readwrite', st => { del.forEach(id => st.delete(id)); return null; });
    }, dropRoom ? 0 : 1500);
  }
  function dropRoomFiles(code) {
    fileMem.forEach(f => { URL.revokeObjectURL(f.url); if (f.avUrl && f.avUrl !== f.url) URL.revokeObjectURL(f.avUrl); });
    mediaEls.forEach(el => { try { el.pause(); } catch (e) {} }); mediaEls.clear();
    fileRx.forEach(t => { clearInterval(t.timer); if (t.topic && client && client.unsubscribe) client.unsubscribe([t.topic]); });
    fileMem.clear(); fileRx.clear(); fileEarly.clear(); fileState.clear(); rxWait.length = 0;
    pendingFile = null; paintAtt();
    dbPrune(code);
  }
  function memFile(id, blob) {
    const old = fileMem.get(id);
    if (old) return old;
    const f = { blob, url: URL.createObjectURL(blob) };
    fileMem.set(id, f);
    let total = 0;
    fileMem.forEach(x => { total += x.blob.size; });
    for (const [k, v] of fileMem) {
      if ((fileMem.size <= 80 && total <= 150 * 1048576) || k === id) break;
      const el = mediaEls.get(k);
      if (el && !el.paused) continue;
      URL.revokeObjectURL(v.url); if (v.avUrl && v.avUrl !== v.url) URL.revokeObjectURL(v.avUrl);
      fileMem.delete(k); mediaEls.delete(k); total -= v.blob.size;
    }
    blob.slice(0, 160).arrayBuffer().then(ab => {
      const mt = sniffMedia(new Uint8Array(ab));
      if (!mt || !canPlay(mt) || fileMem.get(id) !== f) return;
      f.av = mt;
      f.avUrl = blob.type === mt ? f.url : URL.createObjectURL(blob.slice(0, blob.size, mt));
      refreshFile(id);
    }).catch(() => {});
    return f;
  }
  const recOfFile = id => chatLog.find(x => x.fi && x.fi.id === id);
  function refreshFile(id) {
    const r = recOfFile(id);
    if (!r) return;
    msgsEl.querySelectorAll('.fbox[data-fid="' + id + '"]').forEach(el => el.replaceWith(fileBox(r)));
  }
  function fileStatus(fi) {
    const tx = fileTx.get(fi.id), tr = fileRx.get(fi.id), st = fileState.get(fi.id);
    if (tx) return 'Küldés… ' + Math.floor(tx.done / tx.n * 100) + '%';
    if (tr) return ({ img: 'Kép', video: 'Videó', audio: 'Hang' }[fi.ty] || 'Fájl') + ' érkezik… ' + Math.floor(tr.got / tr.n * 100) + '%';
    if (st === 'bad') return 'Sérült fájl';
    if (st === 'wait') return 'Sorban áll…';
    if (st === 'ask') return 'Kattints a letöltéshez';
    if (st === 'miss') return (fi.ty === 'img' ? 'A kép nem érhető el' : 'A fájl nem érhető el') + ' – újrapróbálás';
    return 'Betöltés…';
  }
  function fileBox(r) {
    const fi = r.fi, mem = fileMem.get(fi.id);
    if (!mem && !fileState.has(fi.id)) { fileState.set(fi.id, 'load'); Promise.resolve().then(() => ensureFile(r)); }
    const box = h('div', { class: 'fbox ' + fi.ty, 'data-fid': fi.id });
    if (fi.ty === 'img' && !mem && (fileState.get(fi.id) === 'ask' || fileState.get(fi.id) === 'miss')) {
      box.append(h('button', { type: 'button', class: 'fwait fget', onclick: () => fetchFile(fi.id) }, icon('image'), h('span', { class: 'fst', text: fileStatus(fi) })));
    } else if (fi.ty === 'img') {
      const ar = fi.w && fi.h ? 'aspect-ratio:' + fi.w + '/' + fi.h : '';
      if (mem) {
        const img = h('img', { class: 'fimg', alt: fi.nm, src: mem.url, decoding: 'async', draggable: 'false', style: ar });
        box.append(h('button', { type: 'button', class: 'fimgb', title: fi.nm + ' – megnyitás nagyban', 'aria-label': 'Kép megnyitása: ' + fi.nm, onclick: () => openLightbox(fi) }, img));
      } else box.append(h('div', { class: 'fwait', style: ar }, icon('image'), h('span', { class: 'fst', text: fileStatus(fi) })));
    } else if (mem && mem.av && !fileState.has('x' + fi.id)) {
      const tag = mem.av.startsWith('audio/') ? 'audio' : 'video', src = mem.avUrl || mem.url;
      let el = mediaEls.get(fi.id);
      if (!el || el._src !== src) {
        el = h(tag, { class: tag === 'video' ? 'fvid' : 'faud', controls: '', preload: 'metadata', playsinline: '', src });
        el._src = src;
        el.addEventListener('error', () => { fileState.set('x' + fi.id, 1); mediaEls.delete(fi.id); refreshFile(fi.id); });
        mediaEls.set(fi.id, el);
        if (mediaEls.size > 40) { const k = mediaEls.keys().next().value; mediaEls.delete(k); }
      }
      box.append(el, h('div', { class: 'fmrow' }, h('span', { class: 'fname', title: fi.nm, text: fi.nm }), h('span', { class: 'fsize', text: fmtSize(fi.sz) }),
        h('a', { class: 'fdl sm', href: mem.url, download: fi.nm, title: 'Letöltés', 'aria-label': 'Letöltés: ' + fi.nm }, icon('download'))));
    } else {
      const risky = RISKY_EXT.test(fi.nm);
      box.append(h('div', { class: 'fcard' }, icon(fi.ty === 'video' || fi.ty === 'audio' ? 'play-circle' : 'file-down'),
        h('div', { class: 'fmeta' }, h('div', { class: 'fname', title: fi.nm, text: fi.nm }),
          h('div', { class: 'fsize' }, fmtSize(fi.sz), mem ? null : ' · ', mem ? null : h('span', { class: 'fst', text: fileStatus(fi) })),
          risky ? h('div', { class: 'frisk', text: 'Futtatható fájl – csak akkor nyisd meg, ha megbízol a küldőben.' }) : null),
        mem ? h('a', { class: 'fdl', href: mem.url, download: fi.nm, title: 'Letöltés', 'aria-label': 'Letöltés: ' + fi.nm }, icon('download'))
          : fileState.get(fi.id) === 'ask' || fileState.get(fi.id) === 'miss' ? btn('fdl get', 'download', '', { title: 'Letöltés (' + fmtSize(fi.sz) + ')', 'aria-label': 'Letöltés: ' + fi.nm, onclick: () => fetchFile(fi.id) }) : null));
    }
    const tx = fileTx.get(fi.id);
    if (tx && mem) box.append(h('div', { class: 'fprog', text: fileStatus(fi) }));
    return box;
  }
  function paintProgress(id) {
    const r = recOfFile(id);
    if (!r) return;
    msgsEl.querySelectorAll('.fbox[data-fid="' + id + '"] .fst, .fbox[data-fid="' + id + '"] .fprog').forEach(el => { el.textContent = fileStatus(r.fi); });
  }
  async function ensureFile(r, manual) {
    const fi = r.fi;
    if (fileMem.has(fi.id) || fileRx.has(fi.id)) return;
    const got = await dbOp('readonly', st => st.get(fi.id));
    if (got && got.blob) { memFile(fi.id, got.blob); fileState.delete(fi.id); refreshFile(fi.id); return; }
    if (!manual && r.c !== cid && r.c && (fi.od || !autoOk(r.c, fi))) { fileState.set(fi.id, 'ask'); refreshFile(fi.id); return; }
    if (r.c === cid || !r.c) {
      await sleep(1500);
      const again = await dbOp('readonly', st => st.get(fi.id));
      if (again && again.blob) { memFile(fi.id, again.blob); fileState.delete(fi.id); }
      else fileState.set(fi.id, 'miss');
      refreshFile(fi.id); return;
    }
    startRx(fi, r.c, !manual && !fi.od && Date.now() - r.ts < 20000);
  }
  function fileAllowedFrom(c) {
    if (fileMode === 2) return false;
    if (fileMode === 1) return !!(hostRec && c === hostRec.c);
    return true;
  }
  const autoLog = new Map();
  function autoOk(owner, fi) {
    const now = Date.now(), list = (autoLog.get(owner) || []).filter(x => now - x.t < 60000);
    if (list.some(x => x.id === fi.id)) return true;
    const bytes = list.reduce((a, x) => a + x.sz, 0);
    if ((fi.ty !== 'img' && list.filter(x => !x.img).length >= 6) || bytes + fi.sz > 24 * 1048576) return false;
    list.push({ t: now, id: fi.id, sz: fi.sz, img: fi.ty === 'img' });
    autoLog.set(owner, list);
    if (autoLog.size > 50) autoLog.delete(autoLog.keys().next().value);
    return true;
  }
  function fetchFile(id) {
    const r = recOfFile(id);
    if (!r || fileMem.has(id) || fileRx.has(id)) return;
    fileState.delete(id);
    ensureFile(r, true);
  }
  const rxWait = [];
  function nextRx() {
    for (let k = 0; k < rxWait.length; k++) {
      const w = rxWait[k];
      if (fileMem.has(w.fi.id) || fileRx.has(w.fi.id) || !room) { rxWait.splice(k--, 1); continue; }
      if (fileRx.size >= 4 || [...fileRx.values()].filter(t => t.owner === w.owner).length >= 2) continue;
      rxWait.splice(k--, 1);
      startRx(w.fi, w.owner, w.live && Date.now() - w.at < 20000);
    }
  }
  function startRx(fi, owner, live) {
    if (fileMem.has(fi.id) || fileRx.has(fi.id)) return;
    const mine = [...fileRx.values()].filter(t => t.owner === owner).length;
    if (fileRx.size >= 4 || mine >= 2) {
      if (!rxWait.some(w => w.fi.id === fi.id) && rxWait.length < 60) rxWait.push({ fi, owner, live, at: Date.now() });
      fileState.set(fi.id, 'wait'); refreshFile(fi.id); return;
    }
    const tr = { id: fi.id, owner, n: fi.n, cs: fi.cs || CHUNK, sz: fi.sz, hs: fi.hs, ty: fi.ty, mt: fi.mt, parts: new Array(fi.n), got: 0, at: Date.now(), tries: 0 };
    if (fi.od && client && client.unsubscribe) { tr.topic = T('f/' + fi.id); client.subscribe([tr.topic]); }
    fileRx.set(fi.id, tr);
    fileState.delete(fi.id);
    (fileEarly.get(fi.id) || []).forEach(c => addChunk(tr, c.s, c.i, c.d));
    fileEarly.delete(fi.id);
    refreshFile(fi.id);
    if (!live) askFile(tr);
    tr.timer = setInterval(() => {
      if (!fileRx.has(tr.id)) { clearInterval(tr.timer); return; }
      if (Date.now() - tr.at < 5000) return;
      if (tr.tries >= 4 || !room) { clearInterval(tr.timer); rxDone(tr); fileState.set(tr.id, 'miss'); refreshFile(tr.id); nextRx(); return; }
      askFile(tr);
    }, 2500);
  }
  function askFile(tr) {
    tr.tries++; tr.at = Date.now();
    const miss = [];
    for (let i = 0; i < tr.n && miss.length < 200; i++) if (!tr.parts[i]) miss.push(i);
    publish('m', { id: sid, c: cid, k: 'freq', to: tr.owner, f: tr.id, miss: miss.length === tr.n ? undefined : miss });
  }
  function onChunk(m, s) {
    if (m.k !== 'fc' || typeof m.f !== 'string' || !/^[a-z0-9]{12}$/.test(m.f) || !Number.isInteger(m.i) || typeof m.d !== 'string' || m.d.length > 65536 * 4 / 3 + 8) return;
    const tr = fileRx.get(m.f);
    if (tr) { addChunk(tr, s, m.i, m.d); return; }
    if (fileMem.has(m.f)) return;
    const early = fileEarly.get(m.f) || [];
    if (!fileEarly.has(m.f)) { if (fileEarly.size >= 4) return; fileEarly.set(m.f, early); setTimeout(() => fileEarly.delete(m.f), 15000); }
    if (early.length < 40) early.push({ s, i: m.i, d: m.d });
  }
  function addChunk(tr, s, i, d) {
    if (s !== tr.owner || i < 0 || i >= tr.n || tr.parts[i]) return;
    let b = null;
    try { b = fromB64(d); } catch (e) { return; }
    if (b.length !== (i < tr.n - 1 ? tr.cs : tr.sz - tr.cs * (tr.n - 1))) return;
    tr.parts[i] = b; tr.got++; tr.at = Date.now();
    if (tr.got === tr.n) finishRx(tr).catch(() => {});
    else if (tr.got % 2 === 0) paintProgress(tr.id);
  }
  function rxDone(tr) {
    fileRx.delete(tr.id);
    if (tr.topic && client && client.unsubscribe) client.unsubscribe([tr.topic]);
  }
  async function finishRx(tr) {
    rxDone(tr); clearInterval(tr.timer);
    setTimeout(nextRx, 0);
    const all = new Uint8Array(tr.sz);
    tr.parts.forEach((p, i) => all.set(p, i * tr.cs));
    tr.parts = null;
    const hs = toB64(new Uint8Array(await crypto.subtle.digest('SHA-256', all)));
    let type = 'application/octet-stream';
    if (tr.ty === 'img') type = sniff(all.subarray(0, 16));
    else if (tr.ty === 'video' || tr.ty === 'audio') type = sniffMedia(all.subarray(0, 160));
    if (hs !== tr.hs || (tr.ty !== 'file' && type !== tr.mt)) { fileState.set(tr.id, 'bad'); refreshFile(tr.id); return; }
    const blob = new Blob([all], { type });
    memFile(tr.id, blob);
    dbOp('readwrite', st => st.put({ id: tr.id, room, blob, sz: tr.sz, ts: Date.now() })).then(() => dbPrune());
    refreshFile(tr.id);
  }
  let txChain = Promise.resolve(), txQueued = 0;
  function queueChunks(id, bytes, only, own, sub) {
    if (!own && txQueued >= 4) return Promise.resolve();
    txQueued++;
    const p = txChain.then(() => pushChunks(id, bytes, only, sub)).catch(() => {}).finally(() => { txQueued--; });
    txChain = p;
    return p;
  }
  async function onFileReq(m, s) {
    if (m.to !== cid || typeof m.f !== 'string' || !/^[a-z0-9]{12}$/.test(m.f)) return;
    const r = recOfFile(m.f);
    if (!r || r.c !== cid) return;
    if (r.fi.sd && r.fi.sd !== sid && ownTabs.has(r.fi.sd)) return;
    const last = fileServe.get(m.f) || 0;
    if (Date.now() - last < 8000 || txQueued >= 3) return;
    fileServe.set(m.f, Date.now());
    let f = fileMem.get(m.f);
    if (!f) { const got = await dbOp('readonly', st => st.get(m.f)); if (got && got.blob) f = memFile(m.f, got.blob); }
    if (!f) return;
    const bytes = new Uint8Array(await f.blob.arrayBuffer());
    const n = Math.ceil(bytes.length / CHUNK);
    const only = Array.isArray(m.miss) ? [...new Set(m.miss.filter(i => Number.isInteger(i) && i >= 0 && i < n))].slice(0, 200) : null;
    const asker = [...members.values()].find(x => x.c === s);
    const perFile = r.fi.od && asker && verParts(asker.sv) && !newerVer('1.43', asker.sv);
    queueChunks(m.f, bytes, only && only.length ? only : null, false, perFile ? 'f/' + m.f : 'f');
  }
  async function pushChunks(id, bytes, only, sub) {
    sub = sub || 'f';
    const n = Math.ceil(bytes.length / CHUNK), list = only || [...Array(n).keys()];
    const st = { done: 0, n: list.length }, room0 = room, key0 = roomKey, c0 = client;
    if (!room0 || !key0 || !c0 || !c0.cs) return;
    const topic = T(sub), made = new Array(list.length);
    const make = k => made[k] || (made[k] = (async () => {
      const i = list[k];
      const w = await signText(signedBody(sub, { id: sid, c: cid, k: 'fc', f: id, i, d: toB64(bytes.subarray(i * CHUNK, Math.min(bytes.length, (i + 1) * CHUNK))) }));
      return seal(w, sub, key0);
    })());
    const alive = () => room === room0 && client === c0 && roomKey === key0;
    const lane = async c => {
      const pace = lanePace(c);
      for (let k = 0; k < list.length; k++) {
        if (!alive() || !c.connected) return false;
        const gap = lastPrio + 300 - Date.now();
        if (gap > 0) await sleep(gap);
        const p = await make(k);
        try { c.publish(topic, p, { retain: false }); } catch (e) { return false; }
        if (k + 1 > st.done) { st.done = k + 1; if (st.done % 2 === 0 || st.done === st.n) paintProgress(id); }
        await sleep(pace);
      }
      return true;
    };
    const cs = c0.cs.filter(c => c.connected);
    if (!cs.length) return;
    fileTx.set(id, st);
    paintProgress(id);
    try {
      await new Promise(res => {
        let left = cs.length;
        cs.forEach(c => lane(c).then(ok => { if (ok || --left === 0) res(); }, () => { if (--left === 0) res(); }));
      });
    } finally { fileTx.delete(id); refreshFile(id); }
  }
  async function prepFile(f) {
    if (!f || !f.size) throw new Error('Üres fájl.');
    const mt = sniff(new Uint8Array(await f.slice(0, 16).arrayBuffer()));
    if (mt === 'image/gif') {
      if (f.size > GIF_MAX) throw new Error('A GIF legfeljebb 4 MB lehet.');
      let w, hh;
      try { const bm = await createImageBitmap(f); w = bm.width; hh = bm.height; bm.close(); } catch (e) {}
      return { blob: f, nm: cleanFileName(f.name, true), ty: 'img', mt, w, h: hh };
    }
    if (mt) {
      try {
        const bm = await createImageBitmap(f);
        const sc = Math.min(1, IMG_DIM / Math.max(bm.width, bm.height));
        const w = Math.max(1, Math.round(bm.width * sc)), hh = Math.max(1, Math.round(bm.height * sc));
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = hh;
        cv.getContext('2d').drawImage(bm, 0, 0, w, hh);
        bm.close();
        let out = await new Promise(res => cv.toBlob(res, 'image/webp', 0.85));
        if (!out || out.type !== 'image/webp') out = await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.85));
        let omt = out ? sniff(new Uint8Array(await out.slice(0, 16).arrayBuffer())) : '';
        if (!out || !omt || (sc === 1 && f.size <= out.size && f.size <= FILE_MAX)) { out = f; omt = mt; }
        if (out.size > FILE_MAX) throw new Error('A kép túl nagy.');
        const base = cleanFileName(f.name, true).replace(/\.[a-z0-9]{2,5}$/i, '');
        const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[omt];
        return { blob: out, nm: base + ext, ty: 'img', mt: omt, w, h: hh };
      } catch (e) { if (/túl nagy/.test(e.message)) throw e; }
    }
    if (f.size > FILE_MAX) throw new Error('Legfeljebb 8 MB-os fájlt küldhetsz.');
    const amt = sniffMedia(new Uint8Array(await f.slice(0, 160).arrayBuffer()));
    if (amt && canPlay(amt)) return { blob: f, nm: cleanFileName(f.name, false), ty: amt.split('/')[0], mt: amt };
    return { blob: f, nm: cleanFileName(f.name, false), ty: 'file' };
  }
  async function stageFiles(list) {
    const f = list && list[0];
    if (!f) return;
    if (!room) { showToast([icon('exclamation-circle'), h('span', { text: ' Képet vagy fájlt egy szobában tudsz küldeni' })], 2400, ''); return; }
    if (!canSendFiles()) { showToast([icon('exclamation-circle'), h('span', { text: noFilesMsg() })], 2400, ''); return; }
    try { pendingFile = await prepFile(f); } catch (e) { showToast([icon('exclamation-circle'), h('span', { text: ' ' + (e.message || 'Ezt a fájlt nem lehet elküldeni.') })], 2600, ''); return; }
    paintAtt();
    chatEd.focus();
  }
  function paintAtt() {
    try { void attBox; } catch (e) { return; }
    if (attBox._url) { URL.revokeObjectURL(attBox._url); attBox._url = null; }
    if (!pendingFile) { attBox.hidden = true; attBox.replaceChildren(); return; }
    const pf = pendingFile;
    let thumb = icon(pf.ty === 'video' || pf.ty === 'audio' ? 'play-circle' : 'file-down');
    if (pf.ty === 'img') { attBox._url = URL.createObjectURL(pf.blob); thumb = h('img', { class: 'attimg', alt: '', src: attBox._url }); }
    attBox.replaceChildren(thumb, h('span', { class: 'attname', title: pf.nm, text: pf.nm }), h('span', { class: 'attsize', text: fmtSize(pf.blob.size) }),
      btn('x attx', 'x-lg', '', { title: 'Mégse', 'aria-label': 'Csatolmány elvetése', onclick: () => { pendingFile = null; paintAtt(); } }));
    attBox.hidden = false;
    attBox.title = 'Enterrel vagy a küldés gombbal elküldöd';
  }
  async function sendFile(pf, afterHeader) {
    if (!room) { if (afterHeader) afterHeader(); return; }
    const bytes = new Uint8Array(await pf.blob.arrayBuffer());
    if (!bytes.length || bytes.length > FILE_MAX) return;
    const id = rand(12), n = Math.ceil(bytes.length / CHUNK);
    const hs = toB64(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
    const fi = { id, nm: pf.nm, sz: bytes.length, n, cs: CHUNK, ty: pf.ty, hs, sd: sid };
    const od = pf.ty !== 'img' && bytes.length > AUTO_MAX;
    if (od) fi.od = 1;
    if (pf.ty === 'img') { fi.mt = pf.mt; if (pf.w) fi.w = pf.w; if (pf.h) fi.h = pf.h; }
    if (pf.ty === 'video' || pf.ty === 'audio') fi.mt = pf.mt;
    const blob = new Blob([bytes], { type: pf.ty === 'file' ? 'application/octet-stream' : pf.mt });
    memFile(id, blob);
    await dbOp('readwrite', st => st.put({ id, room, blob, sz: bytes.length, ts: Date.now() }));
    dbPrune();
    postChat({ m: ({ img: '🖼️ Kép: ', video: '🎬 Videó: ', audio: '🎵 Hang: ' }[pf.ty] || '📎 Fájl: ') + pf.nm, fi });
    if (afterHeader) afterHeader();
    if (!od) await queueChunks(id, bytes, null, true);
  }
  const parseStart = v => {
    v = String(v || '');
    let x = 0;
    if (/^\d{1,6}$/.test(v)) x = +v;
    else { const m = /^(?:(\d{1,2})h)?(?:(\d{1,3})m)?(?:(\d{1,5})s?)?$/i.exec(v); if (m && v) x = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); }
    return x > 0 && x < 86400 ? x : 0;
  };
  function embedOf(href) {
    let u = null;
    try { u = new URL(href); } catch (e) { return null; }
    const host = u.hostname.toLowerCase();
    if (/^(www\.)?trashcity\.net$/.test(host)) {
      const m = /^\/video\/(\d{1,10})(?:\/|$)/.exec(u.pathname);
      if (m) {
        let dp = u.pathname;
        try { dp = decodeURIComponent(u.pathname); } catch (err) {}
        return { k: 'tc', id: m[1], p: videoPath(dp) || '/video/' + m[1], s: parseStart(u.searchParams.get('t')) };
      }
      return siteLinkOf(u);
    }
    let id = null;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (/^(www\.|m\.|music\.)?youtube(-nocookie)?\.com$/.test(host)) {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else { const m = /^\/(?:shorts|embed|live|v)\/([^/?#]+)/.exec(u.pathname); if (m) id = m[1]; }
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? { k: 'yt', id, s: parseStart(u.searchParams.get('t') || u.searchParams.get('start')) } : null;
  }
  const embedEls = new Map(), ytInfo = new Map();
  const USER_SUBS = { '/videos': 'Videók', '/albums': 'Képek', '/favorite/videos': 'Kedvenc videók', '/favorite/photos': 'Kedvenc képek', '/subscribers': 'Feliratkozók', '/subscriptions': 'Feliratkozások', '/friends': 'Barátok', '/wall': 'Üzenőfal' };
  function siteLinkOf(u) {
    let m = /^\/photo\/(\d{1,10})(?:\/|$)/.exec(u.pathname);
    if (m) return { k: 'ph', id: m[1], p: '/photo/' + m[1] + '/' };
    m = /^\/album\/(?:slideshow\/)?(\d{1,10})(?:\/|$)/.exec(u.pathname);
    if (m) return { k: 'al', id: m[1], p: '/album/' + m[1] };
    m = /^\/forum\/(\d{1,6})\/?(?:[^/]*)$/.exec(u.pathname);
    if (m) return { k: 'fo', id: m[1], p: '/forum/' + m[1] };
    m = /^\/user\/([^/]{1,60})(\/(?:videos|albums|favorite\/videos|favorite\/photos|subscribers|subscriptions|friends|wall))?\/?$/.exec(u.pathname);
    if (m) {
      let n = '';
      try { n = decodeURIComponent(m[1]).trim(); } catch (e) { return null; }
      if (!n || RESERVED.test(n) || /[\u0000-\u001f<>"]/.test(n)) return null;
      const sub = m[2] || '';
      return { k: 'us', id: n.toLowerCase(), n: clean(n, 60), sub, p: '/user/' + encodeURIComponent(n) + sub };
    }
    return null;
  }
  const LI_KEY = 'tcwt_li', LI_TTL = 12 * 3600000, LI_MAX = 120;
  let linkInfo = {};
  try { linkInfo = JSON.parse(store.get(LI_KEY) || '{}') || {}; } catch (e) {}
  if (typeof linkInfo !== 'object' || Array.isArray(linkInfo)) linkInfo = {};
  for (const k of Object.keys(linkInfo)) if (!linkInfo[k] || !(Date.now() - (linkInfo[k].at || 0) < LI_TTL)) delete linkInfo[k];
  const liPending = new Set();
  let liSaveT = null;
  const liKey = e => e.k + ':' + e.id;
  function liSet(key, rec) {
    delete linkInfo[key];
    linkInfo[key] = Object.assign(rec, { at: Date.now() });
    const ks = Object.keys(linkInfo);
    if (ks.length > LI_MAX) ks.slice(0, ks.length - LI_MAX).forEach(k => delete linkInfo[k]);
    clearTimeout(liSaveT);
    liSaveT = setTimeout(() => store.set(LI_KEY, JSON.stringify(linkInfo)), 600);
  }
  const pageUser = d => {
    for (const a of d.querySelectorAll('a[href^="/user/"]')) {
      if (a.closest('nav, header, .navbar, .dropdown-menu, .modal, .comments-section, .comment-item')) continue;
      const n = nameFromHref(a.getAttribute('href'));
      if (n) return clean(n, 60);
    }
    return '';
  };
  function parseLinkPage(e, d) {
    const txt = d.body ? d.body.textContent.replace(/\s+/g, ' ') : '';
    const num = re => { const m = re.exec(txt); return m ? +m[1].replace(/\D/g, '') : 0; };
    if (e.k === 'ph') {
      const img = d.querySelector('.content-left img[src*="/media/photos/"]');
      return { t: clean(d.title.replace(/\s*Photo\s*-\s*Trash City\s*$/i, '').trim(), TITLE_MAX), u: pageUser(d), a18: img && img.classList.contains('BLURTHIS') ? 1 : 0 };
    }
    if (e.k === 'al') {
      const ids = [];
      d.querySelectorAll('a[href^="/photo/"] img[src*="/media/photos/tmb/"]').forEach(im => {
        if (im.closest('.related-video, .comments-section')) return;
        const m = /\/media\/photos\/tmb\/(\d{1,10})\.jpg/.exec(im.getAttribute('src') || '');
        if (m && !ids.includes(m[1])) ids.push(m[1]);
      });
      const more = !!d.querySelector('ul.pagination a[href*="page="]');
      return { t: clean(d.title.replace(/\s*Album\s*-\s*Trash City\s*$/i, '').trim(), TITLE_MAX), u: pageUser(d), n: ids.length, more: more ? 1 : 0, cv: ids.slice(0, 4) };
    }
    if (e.k === 'fo') {
      const hd = d.querySelector('.well-filters h2, .well-filters h1');
      const hs = [...d.querySelectorAll('h1, h2')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).filter(x => x && !/^(Hozzászólások|Bejelentkezés|Select Language)$/i.test(x));
      return { t: clean((hd && hd.textContent.replace(/\s+/g, ' ').trim()) || hs[1] || hs[0] || 'Fórum', TITLE_MAX), n: num(/(\d[\d\s]{0,9})\s*hozzászólás/i) };
    }
    const av = d.querySelector('img[alt$="\'s avatar"][src*="/media/users/"]');
    const um = av && /\/media\/users\/(\d{1,10})\.jpe?g/i.exec(av.getAttribute('src') || '');
    const jm = /Csatlakozott:\s*([^:]{1,30}?ezelőtt)/i.exec(txt);
    return { ui: um ? um[1] : '', subs: num(/(\d[\d\s]{0,9})\s*Feliratkozó/i), pts: num(/Rang:\s*(\d[\d\s]{0,9})\s*pont/i), j: jm ? clean(jm[1], 30) : '' };
  }
  function wantLinkInfo(e) {
    const key = liKey(e);
    if (linkInfo[key] || liPending.has(key)) return;
    liPending.add(key);
    siteFetch(location.origin + e.p, 'same-origin', 'fg').then(async r => {
      if (!r || !r.ok) return null;
      try { const u = new URL(r.url); if (u.origin !== location.origin) return null; } catch (err) { return null; }
      return parseLinkPage(e, new DOMParser().parseFromString(await r.text(), 'text/html'));
    }).catch(() => null).then(rec => {
      liPending.delete(key);
      if (!rec) return;
      liSet(key, rec);
      msgsEl.querySelectorAll('.lcard').forEach(c => { if (c.dataset.lk === key && c._e) c.replaceWith(linkCard(c._e)); });
    });
  }
  const LK_LABEL = { ph: 'Kép', al: 'Album', fo: 'Fórum', us: 'Profil' };
  function linkCard(e) {
    const key = liKey(e), i = linkInfo[key];
    if (!i) wantLinkInfo(e);
    const href = location.origin + e.p;
    const bits = [];
    let media = null, title = '';
    if (e.k === 'ph') {
      title = (i && i.t) || 'Trash City kép';
      const img = h('img', { class: 'lcimg' + (i && i.a18 ? ' a18' : ''), alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'same-origin', src: location.origin + '/media/photos/tmb/' + e.id + '.jpg' });
      img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
      media = h('button', { type: 'button', class: 'lcmedia', title: 'Megnyitás nagyban', 'aria-label': 'Kép megnyitása nagyban', onclick: () => showImage(location.origin + '/media/photos/' + e.id + '.jpg', title, href) }, img);
      if (i && i.u) bits.push(userLink(i.u));
    } else if (e.k === 'al') {
      title = (i && i.t) || 'Trash City album';
      const cv = i && Array.isArray(i.cv) ? i.cv.filter(x => /^\d{1,10}$/.test(x)).slice(0, 4) : [];
      media = h('a', { class: 'lcmedia lcgrid n' + Math.max(1, cv.length), href, target: '_blank', rel: 'noopener', title: 'Album megnyitása új lapon' },
        cv.length ? cv.map(id => { const im = h('img', { class: 'lcimg', alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'same-origin', src: location.origin + '/media/photos/tmb/' + id + '.jpg' }); im.addEventListener('error', () => { im.style.visibility = 'hidden'; }); return im; }) : h('span', { class: 'lcico' }, icon('image')));
      if (i && i.n) bits.push(i.n + (i.more ? '+' : '') + ' kép');
      if (i && i.u) bits.push(userLink(i.u));
    } else if (e.k === 'fo') {
      title = (i && i.t) || 'Trash City fórum';
      media = h('a', { class: 'lcside', href, target: '_blank', rel: 'noopener', 'aria-hidden': 'true', tabindex: '-1' }, icon(ICONS['pg-forum' + e.id] ? 'pg-forum' + e.id : 'pg-forum'));
      if (i && i.n) bits.push(i.n.toLocaleString('hu-HU') + ' hozzászólás');
    } else {
      title = e.n + (e.sub && USER_SUBS[e.sub] ? ' – ' + USER_SUBS[e.sub] : '');
      const ui = i && validUi(i.ui);
      media = h('a', { class: 'lcside av', href, target: '_blank', rel: 'noopener', 'aria-hidden': 'true', tabindex: '-1' }, avatarEl(e.n, ui, 'lg'));
      if (i && i.subs) bits.push(i.subs.toLocaleString('hu-HU') + ' feliratkozó');
      if (i && i.pts) bits.push(i.pts.toLocaleString('hu-HU') + ' pont');
      if (i && i.j) bits.push('csatlakozott ' + i.j);
    }
    const meta = metaLine([LK_LABEL[e.k], ...bits]);
    const card = h('div', { class: 'lcard ' + e.k, 'data-lk': key },
      media,
      h('div', { class: 'embinfo' }, h('a', { class: 'embt', href, target: '_blank', rel: 'noopener noreferrer', title: 'Megnyitás új lapon', text: title }), h('div', { class: 'embm' }, ...meta)));
    card._e = e;
    return card;
  }
  function embedsOf(r) {
    const units = richUnits(String(r.mf || r.m || ''), r.mf ? SHOW_OPT : SHOW_PLAIN);
    const seen = new Set(), list = [];
    for (const l of findLinks(units)) {
      const e = embedOf(l.href);
      if (!e || seen.has(e.k + e.id)) continue;
      seen.add(e.k + e.id); list.push(e);
      if (list.length >= 2) break;
    }
    if (!list.length) return null;
    const cut = findLinks(units).filter(l => { const e = embedOf(l.href); return e && seen.has(e.k + e.id); });
    return { units, cut, node: h('div', { class: 'embeds' }, list.map(e => embedCard(e, (r.c || '') + '/' + r.id))) };
  }
  function ytTitle(id) {
    const c = ytInfo.get(id);
    if (c) return c;
    const p = fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(x => (x.ok ? x.json() : null)).then(j => (j && typeof j.title === 'string' ? { t: clean(j.title, TITLE_MAX), a: clean(String(j.author_name || ''), 60) } : null)).catch(() => null);
    ytInfo.set(id, p);
    if (ytInfo.size > 100) ytInfo.delete(ytInfo.keys().next().value);
    return p;
  }
  function tcMeta(id) {
    const i = vinfo[id];
    if (!i) return ['Trash City'];
    return metaLine(['Trash City', i.d > 0 ? fmtTime(i.d) : '', i.views != null ? i.views.toLocaleString('hu-HU') + ' megtekintés' : '',
      i.cc > 0 && isFinite(i.cc) ? i.cc.toLocaleString('hu-HU') + ' hozzászólás' : '', i.u ? userLink(i.u, i.un) : ''].filter(Boolean));
  }
  function paintEmbeds(id) {
    msgsEl.querySelectorAll('.emb.tc[data-vid="' + id + '"]').forEach(card => {
      const i = vinfo[id] || {};
      const t = card.querySelector('.embt'), m = card.querySelector('.embm'), im = card.querySelector('.embimg');
      if (t && i.t) t.textContent = i.t;
      if (m) m.replaceChildren(...tcMeta(id));
      if (im) im.classList.toggle('a18', !!i.a18);
    });
  }
  function playEmbed(card, e) {
    const slot = card.querySelector('.embthumb');
    if (!slot) return;
    let fr;
    if (e.k === 'yt') {
      fr = h('iframe', { class: 'embframe', src: 'https://www.youtube-nocookie.com/embed/' + e.id + '?autoplay=1&rel=0' + (e.s ? '&start=' + e.s : ''), title: card.querySelector('.embt').textContent,
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin' });
    } else {
      if (!viDone(e.id) && !card._waited) {
        card._waited = true;
        slot.classList.add('busy');
        wantVideoInfo(e.id);
        let n = 0;
        const iv = setInterval(() => { if (viDone(e.id) || ++n > 12 || !card.isConnected) { clearInterval(iv); slot.classList.remove('busy'); if (card.isConnected) playEmbed(card, e); } }, 250);
        return;
      }
      const i = vinfo[e.id] || {};
      if (i.a18) { window.open(location.origin + e.p + (e.s ? '?t=' + e.s : ''), '_blank', 'noopener'); return; }
      fr = tcPlayer(e, i);
    }
    slot.replaceWith(fr);
    card.classList.add('on');
  }
  function tcPlayer(e, i) {
    const url = location.origin + (i.src || '/media/videos/h264/' + e.id + '_HD.mp4');
    const v = h('video', { class: 'embframe', controls: '', playsinline: '', preload: 'auto', poster: tmbUrl(e.id) });
    const wrap = h('div', { class: 'embvwrap' }, v);
    let want = e.s || 0, tries = 0, lastT = -1, stuck = 0;
    const go = () => {
      if (want && v.duration && want < v.duration - 1) { try { v.currentTime = want; } catch (err) {} }
      want = 0;
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    };
    const load = at => { want = at; v.addEventListener('loadedmetadata', go, { once: true }); v.src = url; v.load(); };
    const fail = () => {
      clearInterval(iv);
      if (wrap.querySelector('.embfail')) return;
      wrap.append(h('div', { class: 'embfail' }, h('span', { text: 'Itt nem sikerült lejátszani.' }),
        h('a', { href: location.origin + e.p + (e.s ? '?t=' + e.s : ''), target: '_blank', rel: 'noopener', text: 'Megnyitás új lapon' })));
    };
    v.addEventListener('error', () => { if (tries < 2) { tries++; load(v.currentTime || e.s || 0); } else fail(); });
    const iv = setInterval(() => {
      if (!wrap.isConnected) { clearInterval(iv); return; }
      if (v.paused || v.ended) { stuck = 0; lastT = v.currentTime; return; }
      if (v.currentTime !== lastT) { lastT = v.currentTime; stuck = 0; return; }
      if (!stuck) { stuck = Date.now(); return; }
      if (Date.now() - stuck > 9000) {
        stuck = 0;
        if (tries < 2) { tries++; load(v.currentTime || e.s || 0); } else fail();
      }
    }, 1000);
    load(e.s || 0);
    return wrap;
  }
  function embedCard(e, key) {
    if (e.k !== 'tc' && e.k !== 'yt') return linkCard(e);
    key += ':' + e.k + e.id;
    const old = embedEls.get(key);
    if (old && old.classList.contains('on')) return old;
    const isTc = e.k === 'tc';
    const href = isTc ? location.origin + e.p + (e.s ? '?t=' + e.s : '') : 'https://www.youtube.com/watch?v=' + e.id + (e.s ? '&t=' + e.s + 's' : '');
    const vi = isTc ? vinfo[e.id] || {} : {};
    if (isTc && !viDone(e.id)) wantVideoInfo(e.id, true);
    const img = h('img', { class: 'embimg' + (vi.a18 ? ' a18' : ''), alt: '', decoding: 'async', loading: 'lazy',
      referrerpolicy: isTc ? 'same-origin' : 'no-referrer', src: isTc ? tmbUrl(e.id) : 'https://i.ytimg.com/vi/' + e.id + '/hqdefault.jpg' });
    if (isTc) { img.dataset.vid = e.id; fixThumb(img); }
    img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
    const title = h('a', { class: 'embt', href, target: '_blank', rel: 'noopener noreferrer', title: 'Megnyitás új lapon', text: isTc ? vi.t || 'Trash City videó' : 'YouTube videó' });
    const meta = h('div', { class: 'embm' }, ...(isTc ? tcMeta(e.id) : ['YouTube' + (e.s ? ' · ' + fmtTime(e.s) + '-től' : '')]));
    const card = h('div', { class: 'emb ' + e.k, 'data-vid': isTc ? e.id : null },
      h('button', { type: 'button', class: 'embthumb', title: 'Lejátszás itt', 'aria-label': 'Lejátszás itt' }, img, h('span', { class: 'embplay' }, icon('play-fill')), isTc ? wbar(e.id, vi.d) : null),
      h('div', { class: 'embinfo' }, title, meta,
        isTc && room ? h('div', { class: 'embbtns' }, btn('embb', 'plus-lg', 'Listához', { title: 'A szoba listájához adás', onclick: () => {
          const i = vinfo[e.id] || {};
          suggest({ id: e.id, p: e.p, t: i.t || 'Videó', d: i.d || 0, s: e.s || undefined, a18: i.a18 ? 1 : undefined });
        } })) : null));
    if (!isTc) card.removeAttribute('data-vid');
    card.querySelector('.embthumb').addEventListener('click', () => playEmbed(card, e));
    if (!isTc) ytTitle(e.id).then(x => { if (x && x.t) { title.textContent = x.t; meta.textContent = 'YouTube' + (x.a ? ' · ' + x.a : '') + (e.s ? ' · ' + fmtTime(e.s) + '-től' : ''); } });
    embedEls.set(key, card);
    if (embedEls.size > 60) embedEls.delete(embedEls.keys().next().value);
    return card;
  }
  let lbox = null;
  function closeLightbox() { if (lbox) { lbox.remove(); lbox = null; } }
  function lightbox(nm, src, extra, imgProps) {
    closeLightbox();
    lbox = h('div', { class: 'lbox', role: 'dialog', 'aria-label': nm, tabindex: '-1' },
      h('div', { class: 'lbbar' }, h('span', { class: 'lbname', title: nm, text: nm }), extra,
        btn('lbbtn', 'x-lg', '', { title: 'Bezárás', 'aria-label': 'Bezárás', onclick: closeLightbox })),
      h('img', Object.assign({ class: 'lbimg', alt: nm, src, draggable: 'false' }, imgProps)));
    lbox.addEventListener('click', e => { if (e.target === lbox || e.target.classList.contains('lbimg')) closeLightbox(); });
    lbox.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); } });
    rootEl.append(lbox);
    lbox.focus();
  }
  function showImage(url, nm, page) {
    lightbox(nm, url, page ? h('a', { class: 'lbbtn', href: page, target: '_blank', rel: 'noopener', title: 'Megnyitás az oldalon', 'aria-label': 'Megnyitás az oldalon' }, icon('box-arrow-up-right')) : null, { referrerpolicy: 'same-origin' });
  }
  function openLightbox(fi) {
    const f = fileMem.get(fi.id);
    if (!f) return;
    lightbox(fi.nm, f.url, h('a', { class: 'lbbtn', href: f.url, download: fi.nm, title: 'Letöltés', 'aria-label': 'Letöltés' }, icon('download')));
  }
  function insertSmiley(f) {
    if (!SMILEY_SET.has(f)) return;
    if (chatEd.smCount() >= SMILEY_MAX) { shake(); return; }
    chatEd.insertSmiley(f, !isMobile());
    inputEl.scrollTop = inputEl.scrollHeight;
  }
  const insertChatText = text => chatEd.insertText(text);
  const onRoomVideoNow = () => !!(room && VPATH && roomV && sameVideo(VPATH, roomV));
  function stampToChat() {
    const v = getVideo();
    if (!v || !onRoomVideoNow()) return;
    togglePanel(true);
    setView('chat');
    const cur = chatEd.text();
    insertChatText((cur && !/\s$/.test(cur) ? ' ' : '') + fmtTime(v.currentTime) + ' ');
  }
  function addMenuItem() {
    const ul = document.querySelector('.custom-menu ul');
    if (!ul || ul.querySelector('.vx-mi')) return;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('height', '24'); svg.setAttribute('width', '24'); svg.setAttribute('viewBox', '0 -960 960 960');
    const path = document.createElementNS(NS, 'path');
    // Material Symbols „chat” (Apache 2.0)
    path.setAttribute('d', 'M240-400h320v-80H240v80Zm0-120h480v-80H240v80Zm0-120h480v-80H240v80ZM80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z');
    path.setAttribute('fill', 'currentColor');
    svg.append(path);
    const li = document.createElement('li');
    li.className = 'vx-mi';
    li.append(svg, document.createTextNode(' Időpont a chatbe'));
    li.style.display = 'none';
    li.addEventListener('click', stampToChat);
    ul.append(li);
    const vc = document.querySelector('.video-container');
    if (vc) vc.addEventListener('contextmenu', () => { li.style.display = onRoomVideoNow() ? '' : 'none'; }, true);
  }

  function askName() {
    if (acct) return;
    const input = h('input', { class: 'field', placeholder: 'Becenév', autocomplete: 'off', maxlength: '40' });
    input.value = name;
    const tidyName = () => { const v = nameChars(input.value); if (v !== input.value) input.value = v; };
    input.addEventListener('input', e => { if (!e.isComposing) tidyName(); });
    input.addEventListener('compositionend', tidyName);
    const overlay = h('div', { class: 'overlay' });
    const ok = () => {
      const v = nameChars(input.value).replace(/\s+/g, ' ').trim();
      if (!v || v === '?') { input.focus(); return; }
      name = v;
      store.set('tcwt_name', v);
      overlay.remove();
      refreshName();
      if (room) { roomName = ''; recomputeName(); announce(); renderMembers(); }
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    overlay.append(h('div', { class: 'box' },
      (() => { const l = h('div', { class: 'dlg-logo' }); l.innerHTML = LOGO_SVG; return l; })(),
      h('div', { class: 'dlg-body' },
        h('div', { class: 'dlg-title', text: 'Hogy hívjanak?' }),
        h('div', { class: 'muted', text: 'Ezen a néven látnak. Ha foglalt, kapsz mellé egy számot. Bejelentkezve a fiókneved lesz.' }),
        input,
        h('div', { class: 'row' },
          name ? btn('btn sec', 'x-lg', 'Mégse', { onclick: () => overlay.remove() }) : null,
          btn('btn', 'check-lg', 'Tovább', { onclick: ok })))));
    rootEl.append(overlay);
    setTimeout(() => input.focus(), 50);
  }
  function refreshName() {
    greetText.textContent = 'Szia' + (name ? ', ' + name : '') + '!';
    const av = avatarEl(name || '?', myUi, 'lg');
    greetAv.replaceWith(av);
    greetAv = av;
    renameBtn1.style.display = renameBtn2.style.display = acct ? 'none' : '';
    acctEl.textContent = acct
      ? 'Trash City-s fiók'
      : 'Vendég fiók';
  }

  const inviteCode = (c => validCode(c) ? c : '')((location.hash.match(/tcwt=([a-z0-9]+)/i)?.[1] || '').toLowerCase());

  (function autoNextInit() {
    if (!VPATH) return;
    const AP_KEY = AUTO_KEY, WAIT_S = 5;
    const isOn = () => store.get(AP_KEY) === '1';
    const canSwitch = () => !room || (isHost && isLead());
    const wantsNext = () => isOn() || !!(room && isHost && qNext());
    const SEEN_KEY = 'tcwt_seen';
    const seenList = () => { try { const a = JSON.parse(sess.get(SEEN_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(-60) : []; } catch (e) { return []; } };
    { const cur = vidId(VPATH), a = seenList().filter(x => x !== cur); a.push(cur); sess.set(SEEN_KEY, JSON.stringify(a.slice(-60))); }
    const CPAGE_KEY = 'tcwt_aplist2', CMETA_KEY = 'tcwt_apmeta', CATS_KEY = 'tcwt_cats', RND_KEY = 'tcwt_aprnd';
    const LIST_TTL = 3600000, CATS_TTL = 24 * 3600000;
    const readObj = k => { try { const v = JSON.parse(store.get(k) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
    const writeObj = (k, v) => { try { store.set(k, JSON.stringify(v)); } catch (e) {} };
    try { store.del('tcwt_aplist'); } catch (e) {}
    const seenMap = readObj(CSEEN_KEY);
    {
      const cur = vidId(VPATH);
      delete seenMap[cur]; seenMap[cur] = Date.now();
      const ks = Object.keys(seenMap);
      if (ks.length > 2000) ks.sort((a, b) => seenMap[a] - seenMap[b]).slice(0, ks.length - 2000).forEach(k => delete seenMap[k]);
      writeObj(CSEEN_KEY, seenMap);
    }
    const posOf = id => { try { const p = parseFloat(localStorage.getItem('videoPlaybackPosition_' + id)); return isFinite(p) ? p : 0; } catch (e) { return 0; } };
    function isSeen(id, since) {
      const t = seenMap[id];
      if (typeof t === 'number' && t > since) return true;
      return !since && posOf(id) >= 3;
    }
    const catMeta = slug => { const m = readObj(CMETA_KEY)[slug]; return m && typeof m === 'object' ? m : {}; };
    function setMeta(slug, patch) {
      const all = readObj(CMETA_KEY);
      all[slug] = Object.assign({}, all[slug], patch);
      const ks = Object.keys(all);
      if (ks.length > 40) ks.slice(0, ks.length - 40).forEach(k => delete all[k]);
      writeObj(CMETA_KEY, all);
    }
    const listTtl = (sort, t) => (sort === 'bw' || t === 't' ? 5 * 60000 : t === 'w' ? 30 * 60000 : LIST_TTL);
    let pageMemO = null;
    const pages = () => pageMemO || (pageMemO = readObj(CPAGE_KEY));
    let pageSaveT = null;
    function savePages() {
      const pageMem = pages();
      clearTimeout(pageSaveT);
      pageSaveT = setTimeout(() => {
        const ks = Object.keys(pageMem).sort((a, b) => (pageMem[b].at || 0) - (pageMem[a].at || 0));
        ks.slice(16).forEach(k => delete pageMem[k]);
        writeObj(CPAGE_KEY, pageMem);
      }, 400);
    }
    async function fetchPage(slug, sort, t, page) {
      const pageMem = pages(), key = slug + '|' + sort + '|' + t + '|' + page, hit = pageMem[key];
      if (hit && Date.now() - hit.at < listTtl(sort, t) && Array.isArray(hit.it)) return hit;
      const q = new URLSearchParams();
      q.set('o', sort);
      if (t !== 'a') q.set('t', t);
      if (page > 1) q.set('page', String(page));
      let r;
      try { r = await siteFetch(location.origin + '/videos/' + slug + '?' + q, undefined, apFg ? 'fg' : false); } catch (e) { return null; }
      if (!r || !r.ok) return null;
      try { if (r.redirected && new URL(r.url).pathname !== '/videos/' + slug) return null; } catch (e) {}
      const d = new DOMParser().parseFromString(await r.text(), 'text/html');
      const it = parseSearch(d, 80).map(x => ({ id: x.id, p: x.p, t: x.t, a18: x.a18 ? 1 : 0, d: x.d || 0, v: x.v || 0 }));
      let lp = 1;
      d.querySelectorAll('a[href*="page="]').forEach(a => {
        try {
          const u = new URL(a.getAttribute('href'), location.origin);
          if (u.origin === location.origin && u.pathname === '/videos/' + slug) lp = Math.max(lp, Math.min(5000, parseInt(u.searchParams.get('page'), 10) || 1));
        } catch (e) {}
      });
      if (it.length) lp = Math.max(lp, page);
      const rec = { at: Date.now(), it, lp };
      pageMem[key] = rec;
      savePages();
      return rec;
    }
    const KEYF = { mr: x => -(+x.id), oldest: x => +x.id, mv: x => -(x.v || 0), lg: x => -(x.d || 0) };
    let plan = null, planJob = null, catNext = null, catFor = '';
    const catSig = () => { const c = apCats(); return c.o + ':' + c.t + ':' + c.c.map(x => x.s).join(','); };
    const planListeners = new Set();
    const planChanged = () => planListeners.forEach(f => { try { f(); } catch (e) {} });
    function newPlan() {
      const cfg = apCats();
      const p = { sig: catSig(), cfg, streams: [], rnd: null, built: false, empty: false };
      const mm = cfg.t === 'm';
      for (const cat of cfg.c) {
        const meta = catMeta(cat.s), pk = cfg.o + '|' + cfg.t;
        const start = mm || cfg.o === 'bw' || cfg.o === 'rnd' ? 1 : Math.max(1, (meta.pg && +meta.pg[pk]) || 1);
        p.streams.push({ cat, start, page: start - 1, lp: Infinity, done: false, items: [], rank: null });
      }
      if (cfg.o === 'rnd') {
        const r = readObj(RND_KEY);
        p.rnd = r.sig === p.sig && Date.now() - (r.at || 0) < 6 * 3600000 && Array.isArray(r.items) ? r : { sig: p.sig, at: Date.now(), items: [], pages: {} };
        if (!p.rnd.pages || typeof p.rnd.pages !== 'object') p.rnd.pages = {};
        shuffle(p.rnd.items);
      }
      return p;
    }
    const sinceOf = slug => catMeta(slug).since || 0;
    function freshFor(cur) {
      const since = {};
      return x => {
        if (!x || !/^\d{1,10}$/.test(x.id) || !videoPath(x.p) || x.id === cur) return false;
        if (!(x.cs in since)) since[x.cs] = sinceOf(x.cs);
        return !isSeen(x.id, since[x.cs]);
      };
    }
    function planList(p) {
      p = p || plan;
      if (!p) return [];
      const fresh = freshFor(vidId(VPATH)), o = p.cfg.o;
      if (o === 'rnd') return p.rnd.items.filter(fresh);
      const got = new Set(), uniq = x => { if (got.has(x.id)) return false; got.add(x.id); return true; };
      if (KEYF[o]) {
        const all = [];
        p.streams.forEach(s => s.items.forEach(x => all.push(x)));
        const k = KEYF[o];
        return all.filter(fresh).sort((a, b) => k(a) - k(b) || (+b.id - +a.id)).filter(uniq);
      }
      const lists = p.streams.map(s => {
        const l = s.items.filter(fresh);
        if (s.rank) l.sort((a, b) => ((s.rank[a.id] ?? 1e9) - (s.rank[b.id] ?? 1e9)) || (+b.id - +a.id));
        return l;
      });
      const out = [];
      for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => { if (i < l.length && uniq(l[i])) out.push(l[i]); });
      return out;
    }
    function shuffle(a, from) {
      for (let i = a.length - 1; i > (from || 0); i--) { const j = (from || 0) + Math.floor(Math.random() * (i - (from || 0) + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    }
    function rndMix(p, add) {
      const items = p.rnd.items, fresh = freshFor(vidId(VPATH));
      let keep = 0;
      if (p.built) { const i = items.findIndex(fresh); keep = i < 0 ? items.length : i + 1; }
      items.push(...add);
      shuffle(items, keep);
    }
    const tag = (s, page) => x => Object.assign({}, x, { cs: s.cat.s, cn: s.cat.n, pg: page });
    async function stepStream(p, s) {
      const o = p.cfg.o, t = p.cfg.t;
      if (t === 'm') {
        if (s.done) return;
        const page = s.page + 1;
        const rec = await fetchPage(s.cat.s, 'mr', 'a', page);
        if (!rec) { s.done = true; return; }
        s.page = page; s.lp = rec.lp;
        const n = await monthPrefix(rec.it);
        const got = rec.it.slice(0, n).map(tag(s, page));
        got.forEach(x => s.items.push(x));
        if (o === 'rnd') {
          const have = new Set(p.rnd.items.map(x => x.id));
          rndMix(p, got.filter(x => !have.has(x.id)));
          p.rnd.at = Date.now();
          writeObj(RND_KEY, p.rnd);
        }
        if (n < rec.it.length || page >= rec.lp || page >= 6) s.done = true;
        if (s.done && !KEYF[o] && o !== 'rnd' && s.items.length && !s.rank) {
          s.rank = {};
          let r = 0;
          for (let pg = 1; pg <= 3; pg++) {
            const rr = await fetchPage(s.cat.s, o, 'a', pg);
            if (!rr) break;
            rr.it.forEach(x => { if (!(x.id in s.rank)) s.rank[x.id] = r++; });
            if (pg >= rr.lp) break;
          }
        }
        return;
      }
      if (o === 'rnd') {
        const done = p.rnd.pages[s.cat.s] || (p.rnd.pages[s.cat.s] = []);
        const lp = s.lp !== Infinity ? s.lp : ((catMeta(s.cat.s).lps || {})['mr|' + t] || 0);
        const left = [];
        for (let i = 1; i <= Math.max(1, lp); i++) if (!done.includes(i)) left.push(i);
        if (!left.length) { s.done = true; return; }
        const page = left[Math.floor(Math.random() * left.length)];
        const rec = await fetchPage(s.cat.s, 'mr', t, page);
        if (!rec) { s.done = true; return; }
        done.push(page);
        s.lp = rec.lp;
        setMeta(s.cat.s, { lps: Object.assign({}, catMeta(s.cat.s).lps, { ['mr|' + t]: rec.lp }) });
        const have = new Set(p.rnd.items.map(x => x.id));
        rndMix(p, rec.it.filter(x => !have.has(x.id)).map(tag(s, page)));
        if (p.rnd.items.length > 200) p.rnd.items = p.rnd.items.filter(freshFor(vidId(VPATH))).slice(0, 200);
        p.rnd.at = Date.now();
        if (done.length >= rec.lp) s.done = true;
        writeObj(RND_KEY, p.rnd);
        return;
      }
      if (s.done) return;
      const page = s.page + 1;
      const rec = await fetchPage(s.cat.s, o, t, page);
      if (!rec) { s.done = true; return; }
      s.page = page; s.lp = rec.lp;
      rec.it.forEach(x => s.items.push(tag(s, page)(x)));
      if (!rec.it.length || page >= rec.lp) s.done = true;
    }
    function saveCursors(p) {
      if (p.cfg.t === 'm' || p.cfg.o === 'bw' || p.cfg.o === 'rnd') return;
      const fresh = freshFor(vidId(VPATH)), pk = p.cfg.o + '|' + p.cfg.t;
      p.streams.forEach(s => {
        const f = s.items.find(fresh);
        const pg = f ? f.pg : s.page;
        if (pg && pg >= 1) setMeta(s.cat.s, { pg: Object.assign({}, catMeta(s.cat.s).pg, { [pk]: pg }) });
      });
    }
    async function ensure(p, min, budget) {
      const o = p.cfg.o;
      while (budget-- > 0 && p === plan) {
        const list = planList(p), open = p.streams.filter(s => !s.done);
        if (!open.length) break;
        let need = null;
        if (p.cfg.t === 'm') {
          need = open[0];
        } else if (o === 'rnd') {
          need = open.find(s => !(p.rnd.pages[s.cat.s] || []).length) || (list.length < min ? open[Math.floor(Math.random() * open.length)] : null);
        } else if (KEYF[o]) {
          if (list.length < min) need = open.slice().sort((a, b) => a.items.length - b.items.length)[0];
          else {
            const k = KEYF[o], edge = k(list[min - 1]);
            need = open.find(s => !s.items.length || k(s.items[s.items.length - 1]) <= edge) || null;
          }
        } else {
          const fresh = freshFor(vidId(VPATH)), per = Math.ceil(min / p.streams.length);
          need = open.find(s => s.items.filter(fresh).length < per) || null;
        }
        if (!need) break;
        await stepStream(p, need);
        if (p === plan) planChanged();
      }
    }
    async function buildPlan(min, budget) {
      const sig = catSig();
      if (!apCats().c.length) { plan = null; catNext = null; catFor = ''; planChanged(); return null; }
      if (!plan || plan.sig !== sig) {
        plan = newPlan();
        catNext = null; catFor = '';
        planChanged();
      }
      const p = plan;
      await ensure(p, min, budget);
      if (p !== plan) return null;
      let list = planList(p);
      if (!list.length && p.cfg.t === 'a' && p.streams.every(s => s.done) && !p.wrapped) {
        p.wrapped = true;
        p.streams.forEach(s => { setMeta(s.cat.s, { since: Date.now() }); s.items = []; s.page = 0; s.start = 1; s.done = false; s.lp = Infinity; });
        if (p.rnd) { p.rnd = { sig: p.sig, at: Date.now(), items: [], pages: {} }; writeObj(RND_KEY, p.rnd); }
        await ensure(p, min, budget);
        if (p !== plan) return null;
        list = planList(p);
      }
      p.built = true;
      p.empty = !list.length;
      saveCursors(p);
      planChanged();
      return list;
    }
    function relatedNext() {
      const cur = vidId(VPATH), seen = seenList(), got = new Set();
      let best = null, bestRank = Infinity;
      for (const a of document.querySelectorAll('.related-video a[href*="/video/"]')) {
        let u; try { u = new URL(a.href, location.href); } catch (e) { continue; }
        const p = u.origin === location.origin ? videoPath(u.pathname) : null;
        const id = p && vidId(p);
        if (!id || id === cur || got.has(id)) continue;
        got.add(id);
        const rank = seen.indexOf(id);
        if (rank >= bestRank) continue;
        const box = a.closest('.related-video');
        const t = box && [...box.querySelectorAll('.content-info a')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).find(Boolean);
        const ti = box && box.querySelector('img');
        best = { p, id, title: cut(t || 'Következő videó', TITLE_MAX), a18: !!(ti && ti.classList.contains('BLURTHIS')) };
        bestRank = rank;
        if (rank < 0) break;
      }
      return best;
    }
    const asNext = x => ({ p: x.p, id: x.id, title: cut(x.t || 'Következő videó', TITLE_MAX), a18: !!x.a18, cat: true, cn: x.cn });
    function prepNext() {
      const want = catSig();
      if (planJob && planJob.sig === want) return planJob;
      const prev = planJob || Promise.resolve();
      const job = prev.catch(() => {}).then(async () => {
        const sig = catSig();
        let list = null;
        try { list = await buildPlan(12, 6 + 2 * apCats().c.length); } catch (e) { list = null; }
        if (sig !== catSig()) return null;
        if (!apCats().c.length) { catNext = null; catFor = ''; return null; }
        const head = list && list[0];
        const r = head ? asNext(head) : (() => { const f = relatedNext(); return f ? Object.assign(f, { fb: true }) : null; })();
        catNext = r; catFor = sig;
        if (nextBtn) nextBtn.style.display = showNx() ? '' : 'none';
        planChanged();
        return r;
      });
      job.sig = want;
      planJob = job;
      job.catch(() => {}).finally(() => { if (planJob === job) { planJob = null; planChanged(); } });
      return job;
    }
    const catBusy = () => !!planJob;
    const showNx = () => !!(nextVideo() || (apCats().c.length && canSwitch()));
    function nextVideo() {
      const fromQ = room && qNext();
      if (fromQ) return { p: fromQ.p, id: fromQ.id, title: fromQ.t, q: true, s: fromQ.s, a18: fromQ.a18 };
      if (apCats().c.length) {
        if (catFor !== catSig()) return null;
        const head = plan && plan.sig === catFor ? planList()[0] : null;
        return head ? asNext(head) : catNext;
      }
      return relatedNext();
    }
    const svg = (vb, d) => {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true');
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('fill', 'currentColor'); p.setAttribute('d', d);
      s.appendChild(p); return s;
    };
    const PLAY = 'M8 5v14l11-7z', PAUSE = 'M6 5h4v14H6zm8 0h4v14h-4z';
    let nextBtn = null, apBtn = null, apKnob = null, apTip = null, card = null, timer = null, fitted = null;
    let catBtn = null, catTip = null, pop = null, catAll = null, popTab = sess.get('tcwt_aptab') === 'cats' ? 'cats' : 'next';
    const GEAR = 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z';
    const LISTI = 'M3 5h18v2H3zm3 6h12v2H6zm3 6h6v2H9z';
    function paintCat() {
      if (!catBtn) return;
      const lbl = apCatLabel();
      catBtn.classList.toggle('on', !!lbl);
      catTip.textContent = lbl ? 'Automatikus: ' + cut(lbl, 60) : 'Automatikus lejátszás beállításai';
    }
    async function loadCats() {
      const c = readObj(CATS_KEY);
      if (Array.isArray(c.c) && c.c.length && Date.now() - (c.at || 0) < CATS_TTL) return c.c;
      let r;
      try { r = await siteFetch(location.origin + '/categories', undefined, true); } catch (e) { return Array.isArray(c.c) ? c.c : []; }
      if (!r || !r.ok) return Array.isArray(c.c) ? c.c : [];
      const d = new DOMParser().parseFromString(await r.text(), 'text/html'), out = [], got = new Set();
      d.querySelectorAll('a[href^="/videos/"]').forEach(a => {
        let slug = '';
        try { slug = decodeURIComponent(new URL(a.getAttribute('href'), location.origin).pathname.slice(8)); } catch (e) { return; }
        if (!slugOk(slug) || got.has(slug)) return;
        const tt = a.querySelector('.title-truncate') || a.querySelector('.category-title');
        const im = a.querySelector('img');
        const n = clean(((tt && tt.textContent) || (im && im.getAttribute('title')) || '').replace(/\s+/g, ' ').replace(/^[\s.…]+/, '').trim(), 40);
        if (!n) return;
        got.add(slug); out.push({ s: slug, n });
      });
      out.sort((a, b) => a.n.localeCompare(b.n, 'hu'));
      if (out.length) writeObj(CATS_KEY, { at: Date.now(), c: out });
      return out.length ? out : Array.isArray(c.c) ? c.c : [];
    }
    function saveCats(list, o, t) {
      const now = apCats();
      store.set(APC_KEY, JSON.stringify({ c: list.slice(0, 12), o: o || now.o, t: t || now.t }));
      catChanged();
    }
    function catChanged() {
      catNext = null; catFor = '';
      paintCat();
      if (nextBtn) nextBtn.style.display = showNx() ? '' : 'none';
      if (room && isHost) announce();
      drawHost();
      if (!apCats().c.length) { plan = null; planChanged(); return; }
      if (plan && plan.sig !== catSig()) { plan = null; }
      prepNext();
    }
    function closePop() {
      if (!pop) return;
      pop.remove(); pop = null; apFg = false;
      planListeners.clear();
      document.removeEventListener('pointerdown', outside, true);
    }
    function outside(e) { if (pop && !pop.contains(e.target) && !(catBtn && catBtn.contains(e.target))) closePop(); }
    function bulkAdd(items) {
      if (!room || !items.length) return;
      if (canEditQ()) {
        let n = 0;
        for (const x of items) {
          if (queue.length >= Q_MAX) break;
          const it = qItem({ id: x.id, p: x.p, t: x.t || 'Videó', d: x.d || 0, a18: x.a18 ? 1 : undefined, by: shown() });
          if (it && !inQueue(it.id)) { queue.push(it); n++; }
        }
        if (n) publishQueue();
        showToast([icon(n ? 'check-lg' : 'exclamation-circle'), h('span', { text: n ? ' ' + n + ' videó a listára téve' : queue.length >= Q_MAX ? ' Megtelt a lista' : ' Már mind a listán van' })], 1800, '');
        return;
      }
      items.slice(0, 5).forEach(x => suggest({ id: x.id, p: x.p, t: x.t || 'Videó', d: x.d || 0, a18: x.a18 ? 1 : undefined }));
    }
    function openPop() {
      const vc = catBtn && catBtn.closest('.video-container');
      if (!vc) return;
      closePop();
      const cfg = apCats(), pinned = new Set(cfg.c.map(x => x.s));
      const sel = h('select', { class: 'vx-csel', 'aria-label': 'Sorrend' },
        Object.keys(APC_ORDERS).map(k => { const o = h('option', { value: k, text: APC_ORDERS[k] }); if (k === cfg.o) o.selected = true; return o; }));
      const tsel = h('select', { class: 'vx-csel', 'aria-label': 'Idősáv' },
        Object.keys(APC_TIMES).map(k => { const o = h('option', { value: k, text: APC_TIMES[k] }); if (k === cfg.t) o.selected = true; return o; }));
      sel.addEventListener('change', () => saveCats(apCats().c, sel.value));
      tsel.addEventListener('change', () => saveCats(apCats().c, null, tsel.value));
      const q = h('input', { class: 'vx-cq', type: 'search', placeholder: 'Kategória keresése', 'aria-label': 'Kategória keresése', autocomplete: 'off' });
      const list = h('div', { class: 'vx-clist', role: 'group', 'aria-label': 'Kategóriák' }, h('div', { class: 'vx-cnote', text: 'Betöltés…' }));
      const note = h('div', { class: 'vx-cnote' });
      const paintNote = () => { const c = apCats().c; note.textContent = c.length ? 'Csak ezekből: ' + c.map(x => x.n).join(', ') : 'Nincs kiválasztva: a kapcsolódó videókból választ.'; };
      const drawCats = () => {
        if (!catAll) return;
        const cur = apCats().c, on = new Set(cur.map(x => x.s));
        const needle = q.value.trim().toLocaleLowerCase('hu');
        const all = cur.filter(x => !catAll.some(y => y.s === x.s)).concat(catAll);
        const rows = all.filter(x => on.has(x.s) || !needle || x.n.toLocaleLowerCase('hu').includes(needle))
          .sort((a, b) => (pinned.has(b.s) - pinned.has(a.s)) || a.n.localeCompare(b.n, 'hu'));
        list.replaceChildren(...(rows.length ? rows.map(x => {
          const cb = h('input', { type: 'checkbox' });
          cb.checked = on.has(x.s);
          cb.addEventListener('change', () => {
            const now = apCats();
            const c = now.c.filter(y => y.s !== x.s);
            if (cb.checked) { if (c.length >= 12) { cb.checked = false; showToast([h('span', { text: 'Legfeljebb 12 kategória választható' })], 2000, ''); return; } c.push({ s: x.s, n: x.n }); }
            saveCats(c); paintNote(); drawCats();
          });
          return h('label', { class: 'vx-copt' + (cb.checked ? ' sel' : '') }, cb, h('span', { text: x.n }));
        }) : [h('div', { class: 'vx-cnote', text: 'Nincs találat.' })]));
      };
      q.addEventListener('input', drawCats);
      const catsPane = h('div', { class: 'vx-cpane' }, q, list, note,
        h('div', { class: 'vx-cfoot' }, h('button', { type: 'button', text: 'Összes kategória', onclick: () => { saveCats([]); paintNote(); drawCats(); } })));
      let limit = 30;
      const nlist = h('div', { class: 'vx-clist vx-nlist', role: 'list', 'aria-label': 'Következő videók' });
      const nfoot = h('div', { class: 'vx-cfoot' });
      const nPane = h('div', { class: 'vx-cpane' }, nlist, nfoot);
      const rowMem = new Map();
      let drawSig = '', drawT = null;
      const rowOf = (x, i) => {
        const rk = x.id + '|' + (room ? 1 : 0) + (canSwitch() ? 1 : 0) + '|' + (x.cn || '') + '|' + (x.d || 0);
        const m = rowMem.get(x.id);
        if (m && m.k === rk) { if (m.n.textContent !== String(i + 1)) m.n.textContent = String(i + 1); return m.r; }
        const r = makeRow(x, i);
        rowMem.set(x.id, { k: rk, r, n: r.querySelector('.vx-lnum') });
        return r;
      };
      const makeRow = (x, i) => {
        const img = fixThumb(h('img', { class: 'vx-lth', alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'same-origin', 'data-vid': x.id, src: tmbUrl(x.id), style: x.a18 || (vinfo[x.id] && vinfo[x.id].a18) ? 'filter:blur(8px)' : '' }));
        img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
        const pos = posOf(x.id), frac = pos >= 3 && x.d > 0 ? Math.min(1, pos / x.d) : 0;
        const meta = [x.cn ? h('b', { text: x.cn }) : null, x.cn && x.d ? ' · ' : null, x.d ? fmtTime(x.d) : null].filter(Boolean);
        const acts = h('div', { class: 'vx-lacts' });
        if (room) acts.append(h('button', { type: 'button', class: 'vx-lb', title: 'A szoba listájához', 'aria-label': 'A szoba listájához: ' + x.t, text: '+', onclick: () => bulkAdd([x]) }));
        if (canSwitch()) acts.append(h('button', { type: 'button', class: 'vx-lb', title: 'Lejátszás most', 'aria-label': 'Lejátszás most: ' + x.t, onclick: () => { closePop(); stop(); markNav(); location.href = location.origin + x.p; } }, svg('0 0 24 24', PLAY)));
        return h('div', { class: 'vx-lrow', role: 'listitem' },
          h('span', { class: 'vx-lnum', text: String(i + 1) }),
          (() => { const w = h('span', { class: 'vx-lthw' }, img, frac ? h('span', { class: 'vx-lbar', style: 'width:' + (frac * 100).toFixed(1) + '%' }) : null); hoverClip(w, x.id, () => !!(x.a18 || (vinfo[x.id] && vinfo[x.id].a18))); return w; })(),
          h('div', { class: 'vx-linfo' }, h('div', { class: 'vx-lt', title: x.t, text: x.t }), meta.length ? h('div', { class: 'vx-lm' }, ...meta) : null),
          acts);
      };
      const drawNext = () => {
        if (!pop || popTab !== 'next') return;
        const c = apCats();
        if (!c.c.length) {
          nlist.replaceChildren(h('div', { class: 'vx-cnote', text: 'Nincs kategória kiválasztva, ilyenkor a kapcsolódó videókból választ. Kategóriát a Kategóriák fülön adhatsz meg.' }));
          nfoot.replaceChildren();
          return;
        }
        if (drawSig !== catSig()) { drawSig = catSig(); limit = 30; rowMem.clear(); nlist.scrollTop = 0; }
        const items = plan && plan.sig === catSig() ? planList() : [];
        const loading = !!planJob || !plan || !plan.built;
        const fromQ = room && qNext();
        const head = [];
        if (fromQ) head.push(h('div', { class: 'vx-cnote', text: 'Előbb a szoba listája megy (' + queue.length + ' videó), utána ezek:' }));
        if (!items.length) {
          nlist.replaceChildren(...head, h('div', { class: 'vx-cnote', text: loading ? 'Videók gyűjtése…' : c.t !== 'a' ? 'Ebben az idősávban nincs több új videó, ilyenkor a kapcsolódó videókból választ.' : 'Nincs több videó.' }));
        } else {
          const keepTop = nlist.scrollTop, shown = items.slice(0, limit);
          const want = [...head, ...shown.map(rowOf), ...(loading ? [h('div', { class: 'vx-cnote', text: 'Videók gyűjtése…' })] : [])];
          const ids = new Set(shown.map(x => x.id));
          rowMem.forEach((v, k) => { if (!ids.has(k)) rowMem.delete(k); });
          const cur = [...nlist.children];
          if (cur.length !== want.length || want.some((n, i) => n !== cur[i] && !(n.classList.contains('vx-cnote') && cur[i].classList.contains('vx-cnote') && n.textContent === cur[i].textContent))) {
            nlist.replaceChildren(...want);
            if (nlist.scrollTop !== keepTop) nlist.scrollTop = keepTop;
          }
        }
        const open = plan && plan.streams.some(s => !s.done);
        const btns = [];
        if (items.length > limit || (open && items.length)) {
          const more = h('button', { type: 'button', text: 'Továbbiak', onclick: () => {
            limit += 30;
            if (items.length < limit && plan && !planJob) {
              const p = plan;
              const job = (async () => { await ensure(p, limit, 2); if (p === plan) { saveCursors(p); planChanged(); } })();
              planJob = job;
              job.catch(() => {}).finally(() => { if (planJob === job) planJob = null; drawNext(); });
            }
            drawNext();
          } });
          more.disabled = loading;
          btns.push(more);
        }
        if (room && items.length) {
          const max = canEditQ() ? Math.min(10, Q_MAX - queue.length) : 5;
          if (max > 0) btns.push(h('button', { type: 'button', text: 'Első ' + Math.min(max, items.length) + ' a szoba listájához', onclick: () => bulkAdd(items.slice(0, max)) }));
        }
        nfoot.replaceChildren(...btns);
      };
      const tabBtn = (k, ic, txt) => h('button', { type: 'button', class: 'vx-tab', role: 'tab', 'aria-selected': String(popTab === k), onclick: () => { popTab = k; sess.set('tcwt_aptab', k); paintTabs(); } }, svg('0 0 24 24', ic), h('span', { text: txt }));
      const tabs = h('div', { class: 'vx-tabs', role: 'tablist' }, tabBtn('next', LISTI, 'Következők'), tabBtn('cats', GEAR, 'Kategóriák'));
      const body = h('div', { class: 'vx-cbody' });
      function paintTabs() {
        [...tabs.children].forEach((b, i) => b.setAttribute('aria-selected', String((i === 0 ? 'next' : 'cats') === popTab)));
        const pane = popTab === 'next' ? nPane : catsPane;
        if (body.firstChild !== pane || body.childNodes.length !== 1) body.replaceChildren(pane);
        if (popTab === 'next') drawNext();
        else { q.focus({ preventScroll: true }); if (catAll) drawCats(); }
      }
      apFg = true;
      pop = h('div', { class: 'vx-cpop', role: 'dialog', 'aria-label': 'Automatikus lejátszás' },
        h('div', { class: 'vx-chead' }, h('span', { text: 'Automatikus lejátszás' }), h('button', { type: 'button', class: 'vx-cx', 'aria-label': 'Bezárás', text: '×', onclick: closePop })),
        h('div', { class: 'vx-crow' }, sel, tsel), tabs, body);
      ['click', 'dblclick', 'pointerdown', 'mousedown', 'touchstart', 'wheel'].forEach(ev => pop.addEventListener(ev, e => e.stopPropagation(), { passive: ev === 'touchstart' || ev === 'wheel' }));
      ['keydown', 'keyup', 'keypress'].forEach(ev => pop.addEventListener(ev, e => { if (ev === 'keydown' && e.key === 'Escape') { closePop(); catBtn.focus(); } e.stopPropagation(); }));
      vc.appendChild(pop);
      document.addEventListener('pointerdown', outside, true);
      planListeners.add(() => { if (!drawT) drawT = setTimeout(() => { drawT = null; drawNext(); }, 80); });
      paintNote();
      paintTabs();
      if (apCats().c.length && (!plan || plan.sig !== catSig() || !plan.built)) prepNext().then(drawNext);
      if (catAll) drawCats();
      else loadCats().then(c => { catAll = c; if (!pop) return; if (c.length) drawCats(); else list.replaceChildren(h('div', { class: 'vx-cnote', text: 'A kategóriák nem töltődtek be.' })); });
    }
    const FAST_KEY = 'tcwt_apfast';
    const fastHops = () => +(sess.get(FAST_KEY) || 0) || 0;
    let played = 0, lastPT = -1;
    function go(auto) {
      const n = nextVideo();
      if (!n) { if (!auto && apCats().c.length && !catBusy()) prepNext().then(x => { if (x) go(); }); return; }
      if (!canSwitch()) { showToast([icon('lock-fill'), h('span', { text: ' Szobában csak a host válthat videót' })], 2200, ''); return; }
      stop();
      markNav();
      sess.set(FAST_KEY, String(auto && played < 2 ? fastHops() + 1 : 0));
      if (n.q) openQueued(n); else location.href = location.origin + n.p;
    }
    function stop() {
      clearInterval(timer); timer = null;
      if (card) { card.remove(); card = null; }
    }
    let catWait = false;
    function countdown() {
      const vc = document.querySelector('.video-container');
      const n = nextVideo();
      if (!n && !catWait && vc && !card && wantsNext() && canSwitch() && apCats().c.length && !(room && qNext())) {
        catWait = true;
        prepNext().catch(() => null).then(() => { catWait = false; const v = getVideo(); if (v && v.ended && nextVideo()) countdown(); });
        return;
      }
      if (!vc || !n || card || !wantsNext() || !canSwitch()) return;
      const braked = fastHops() >= 3 && played < 2;
      const until = Date.now() + WAIT_S * 1000;
      const capBase = n.q ? 'Következő a listáról' : n.cn ? 'Következő innen: ' + n.cn : 'Következő videó';
      const cap = h('div', { class: 'vx-ncap', text: braked ? capBase : capBase + ' ' + WAIT_S + ' mp múlva' });
      const img = fixThumb(h('img', { class: 'vx-nimg', alt: '', style: n.a18 || (vinfo[n.id] && vinfo[n.id].a18) ? 'filter:blur(14px)' : '', 'data-vid': n.id, src: tmbUrl(n.id) }));
      img.addEventListener('error', () => img.remove());
      card = h('div', { class: 'vx-next' },
        cap, img, h('div', { class: 'vx-ntitle', text: n.title }),
        h('div', { class: 'vx-nrow' },
          h('button', { type: 'button', class: 'vx-nbtn', text: 'Mégse', onclick: e => { e.stopPropagation(); stop(); } }),
          h('button', { type: 'button', class: 'vx-nbtn vx-ngo', text: 'Lejátszás most', onclick: e => { e.stopPropagation(); go(); } })));
      card.addEventListener('click', e => e.stopPropagation());
      vc.appendChild(card);
      if (braked) return;
      timer = setInterval(() => {
        const v = getVideo();
        if (!wantsNext() || !canSwitch() || !v || !v.ended) { stop(); return; }
        const left = Math.ceil((until - Date.now()) / 1000);
        if (left <= 0) { go(true); return; }
        cap.textContent = capBase + ' ' + left + ' mp múlva';
      }, 1000);
    }
    const refocus = () => { const pb = document.querySelector('.video-container .play-pause-btn'); if (pb) pb.focus({ preventScroll: true }); };
    function paint() {
      if (!apBtn) return;
      const on = isOn();
      apBtn.classList.toggle('on', on);
      apBtn.setAttribute('aria-checked', String(on));
      apKnob.replaceChildren(svg('0 0 24 24', on ? PLAY : PAUSE));
      apTip.textContent = 'Automatikus lejátszás: ' + (on ? 'be' : 'ki');
    }
    function build() {
      const ctr = document.querySelector('.video-container .controls');
      if (!ctr || ctr.querySelector('.vx-ap')) return !!ctr;
      if (!document.getElementById('vx-ap-css')) {
        const st = document.createElement('style');
        st.id = 'vx-ap-css';
        st.textContent = `
.video-controls-container .controls button.vx-ap{position:relative;width:40px;display:flex;align-items:center;justify-content:center;flex:none}
.video-controls-container .controls button.vx-nx{position:relative;flex:none}
.vx-nx svg{width:26px;height:26px;display:block;margin:auto}
.vx-track{position:relative;display:block;width:36px;height:14px;border-radius:7px;background:rgba(255,255,255,.3);transition:background-color .15s}
.vx-knob{position:absolute;top:-3px;left:0;width:20px;height:20px;border-radius:50%;background:#909090;color:#fff;display:flex;align-items:center;justify-content:center;transition:transform .15s,background-color .15s}
.vx-knob svg{width:14px;height:14px;display:block}
.vx-ap.on .vx-knob{transform:translateX(16px);background:#fff;color:#111}
.vx-tip{position:absolute;bottom:calc(100% + 14px);left:50%;transform:translateX(-50%);background:#000;color:#fff;padding:2px 7px;font:14px/1.4 sans-serif;border-radius:4px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s}
.vx-ap:hover .vx-tip,.vx-nx:hover .vx-tip,.vx-ap:focus-visible .vx-tip{opacity:1}
.vx-next{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:5;width:min(300px,80%);padding:12px;border-radius:6px;background:rgba(15,15,15,.92);color:#fff;font:14px/1.35 "Noto Sans",system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.6);cursor:default}
.vx-ncap{color:#bbb;font-size:13px;margin-bottom:8px}
.vx-nimg{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:0;background:#222}
.vx-ntitle{font-weight:700;margin:8px 0 10px;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.vx-nrow{display:flex;gap:8px}
.vx-nbtn{flex:1;border:0;border-radius:4px;padding:8px 6px;font:700 13px/1.2 inherit;font-family:inherit;color:#fff;background:rgba(255,255,255,.16);cursor:pointer}
.vx-nbtn:hover{background:rgba(255,255,255,.26)}
.vx-ngo{background:#2c90ff}.vx-ngo:hover{background:#4aa0ff}
.video-container.vx-narrow .vx-nx{display:none!important}
.video-container.vx-narrow .video-controls-container .controls{gap:10px}
.video-container.vx-tiny .video-controls-container .controls{gap:5px}
.video-container.vx-narrow .video-controls-container .controls button.vx-ap{width:30px}
.video-container.vx-narrow .vx-track{width:28px}
.video-container.vx-narrow .vx-knob{width:18px;height:18px;top:-2px}
.video-container.vx-narrow .vx-ap.on .vx-knob{transform:translateX(10px)}
.video-controls-container .controls button.vx-cat{position:relative;flex:none;display:flex;align-items:center;justify-content:center;width:32px;color:inherit}
.vx-cat svg{width:20px;height:20px;display:block}
.vx-cat.on{color:#2c90ff}
.vx-cat:hover .vx-tip,.vx-cat:focus-visible .vx-tip{opacity:1}
.vx-cpop{position:absolute;right:8px;bottom:58px;z-index:7;width:min(340px,calc(100% - 16px));max-height:calc(100% - 70px);display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:6px;background:rgba(15,15,15,.95);color:#fff;font:14px/1.35 "Noto Sans",system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.6);cursor:default;text-align:left}
.vx-chead{display:flex;align-items:center;gap:8px;font-weight:700}
.vx-chead span{flex:1}
.vx-cx{border:0;background:none;color:#bbb;font:20px/1 inherit;cursor:pointer;padding:0 2px}
.vx-cx:hover{color:#fff}
.vx-csel,.vx-cq{width:100%;box-sizing:border-box;border:1px solid #444;border-radius:4px;background:#222;color:#fff;padding:5px 7px;font:13px/1.3 inherit;font-family:inherit}
.vx-crow{display:flex;gap:6px}
.vx-crow .vx-csel{flex:1;min-width:0}
.vx-clist{flex:1;min-height:60px;overflow:auto;display:flex;flex-direction:column;gap:1px}
.vx-nlist{transform:translateZ(0);overflow-anchor:none}
.vx-lrow{flex:none}
.vx-copt{display:flex;align-items:center;gap:8px;padding:4px 4px;border-radius:4px;cursor:pointer;font-size:13px}
.vx-copt:hover{background:rgba(255,255,255,.08)}
.vx-copt input{margin:0;accent-color:#2c90ff;flex:none}
.vx-copt.sel{color:#8ec5ff}
.vx-cnote{color:#aaa;font-size:12px}
.vx-cfoot{display:flex;gap:8px}
.vx-cfoot button{flex:1;border:0;border-radius:4px;padding:6px;font:700 12px/1.2 inherit;font-family:inherit;color:#fff;background:rgba(255,255,255,.16);cursor:pointer}
.vx-cfoot button:hover{background:rgba(255,255,255,.26)}
.video-container.vx-tiny .vx-cat{width:26px}
.video-container.vx-narrow .vx-cpop{bottom:52px;max-height:calc(100% - 58px);padding:8px;gap:6px}
.video-container.vx-narrow .vx-crow{flex-wrap:wrap}
.video-container.vx-narrow .vx-crow .vx-csel{min-width:130px}
.vx-tabs{display:flex;gap:4px;border-bottom:1px solid #333}
.vx-tab{display:flex;align-items:center;gap:6px;border:0;background:none;color:#aaa;padding:6px 8px;margin-bottom:-1px;border-bottom:2px solid transparent;font:700 13px/1.2 inherit;font-family:inherit;cursor:pointer}
.vx-tab svg{width:16px;height:16px;display:block}
.vx-tab[aria-selected="true"]{color:#fff;border-bottom-color:#2c90ff}
.vx-tab:hover{color:#fff}
.vx-cbody{flex:1;min-height:0;display:flex;flex-direction:column}
.vx-cpane{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}
.vx-lrow{display:flex;align-items:center;gap:8px;padding:4px;border-radius:4px}
.vx-lrow:hover{background:rgba(255,255,255,.06)}
.vx-lnum{flex:none;width:18px;text-align:right;color:#888;font-size:12px}
.vx-lthw{position:relative;flex:none;width:64px;height:36px;background:#222;overflow:hidden}
.vx-lth{display:block;width:64px;height:36px;object-fit:cover}
.vx-lbar{position:absolute;left:0;bottom:0;height:3px;background:#2c90ff;z-index:2}
.vx-lthw .hclip{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;pointer-events:none;background:#000}
.vx-linfo{flex:1;min-width:0}
.vx-lt{font-size:13px;line-height:1.3;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.vx-lm{color:#999;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vx-lm b{color:#ddd;font-weight:700}
.vx-lacts{flex:none;display:flex;gap:4px}
.vx-lb{width:26px;height:26px;border:0;border-radius:4px;background:rgba(255,255,255,.14);color:#fff;font:700 16px/1 inherit;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.vx-lb:hover{background:#2c90ff}
.vx-lb svg{width:16px;height:16px;display:block}
.vx-cfoot button:disabled{opacity:.5;cursor:default}
@media (max-height:420px){.vx-nimg{display:none}}`;
        document.head.appendChild(st);
      }
      nextBtn = h('button', { type: 'button', class: 'vx-nx', 'aria-label': 'Következő videó', onclick: e => { e.stopPropagation(); refocus(); go(); } },
        svg('0 0 24 24', 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z'), h('span', { class: 'vx-tip', text: 'Következő videó' }));
      apKnob = h('span', { class: 'vx-knob' });
      apTip = h('span', { class: 'vx-tip' });
      apBtn = h('button', { type: 'button', class: 'vx-ap', role: 'switch', 'aria-label': 'Automatikus lejátszás',
        onclick: e => { e.stopPropagation(); refocus(); store.set(AP_KEY, isOn() ? '0' : '1'); paint(); if (room && isHost) announce(); drawHost(); if (isOn() && apCats().c.length && canSwitch()) prepNext(); if (!isOn()) stop(); else { const v = getVideo(); if (v && v.ended) countdown(); } } },
        h('span', { class: 'vx-track' }, apKnob), apTip);
      catTip = h('span', { class: 'vx-tip' });
      catBtn = h('button', { type: 'button', class: 'vx-cat', 'aria-label': 'Automatikus lejátszás beállításai', 'aria-haspopup': 'dialog',
        onclick: e => { e.stopPropagation(); if (pop) closePop(); else openPop(); } },
        svg('0 0 24 24', GEAR), catTip);
      const play = ctr.querySelector('.play-pause-btn');
      if (play) play.after(nextBtn); else ctr.prepend(nextBtn);
      const right = ctr.querySelector('.captions-btn') || ctr.querySelector('.speed-btn') || ctr.querySelector('.full-screen-btn');
      if (right) right.before(apBtn); else ctr.append(apBtn);
      apBtn.after(catBtn);
      paintCat();
      nextBtn.style.display = showNx() ? '' : 'none';
      paint();
      const vc = ctr.closest('.video-container');
      const fit = () => { const w = vc.getBoundingClientRect().width; vc.classList.toggle('vx-narrow', w < 420); vc.classList.toggle('vx-tiny', w < 330); };
      fit();
      if (vc !== fitted) {
        fitted = vc;
        if (typeof ResizeObserver === 'function') new ResizeObserver(fit).observe(vc);
        else addEventListener('resize', fit);
      }
      return true;
    }
    let hookedV = null;
    function watch() {
      const v = getVideo();
      if (!v || v === hookedV) return;
      hookedV = v;
      v.addEventListener('ended', () => setTimeout(countdown, 300));
      v.addEventListener('timeupdate', () => {
        const t = v.currentTime;
        if (!v.paused && !v.seeking && lastPT >= 0 && t > lastPT && t - lastPT < 1.5) played += t - lastPT;
        lastPT = t;
      });
      v.addEventListener('seeking', () => { lastPT = -1; });
      ['play', 'seeking'].forEach(ev => v.addEventListener(ev, stop));
    }
    let tries = 0;
    const iv = setInterval(() => { watch(); if ((build() && hookedV) || ++tries > 40) clearInterval(iv); }, 500);
    build(); watch();
    addEventListener('storage', e => {
      if (e.key === AP_KEY) { paint(); if (!isOn()) stop(); if (room && isHost) announce(); drawHost(); }
      if (e.key === APC_KEY) catChanged();
    });
    setTimeout(() => { if (apCats().c.length && canSwitch() && isOn()) prepNext(); }, 5000);
  })();

  (async function init() {
    setLive(false);
    refreshName();
    let saved = sess.get('tcwt_room');
    if (!saved) {
      const act = readJSON('tcwt_active');
      if (act && act.code && Date.now() - act.ts < ACTIVE_MS) saved = act.code;
    }
    if (saved && /^[a-z0-9]{4,12}$/.test(saved)) deriveRoom(saved).catch(() => {});
    acct = await getAccount();
    await tabReady;
    myUi = acct ? acct.ui : null;
    if (acct) name = acct.name;
    refreshName();
    if (saved && (!inviteCode || inviteCode === saved)) { if (name) connect(saved); return; }
    if (inviteCode) togglePanel(true);
    if (!name) askName();
  })();
})();

'use strict';
/* 多遠 — 引擎：畫布、時間、手勢、字幕、存檔。每一幕是一個物件 {pal, draw, down, move, up, run}。 */
const $ = id => document.getElementById(id);
const cv = $('cv'), c = cv.getContext('2d');
const RED = '#e8402a', TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const hyp = Math.hypot;
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const TEST = /[?&]test/.test(location.search);
const KEY = 'howfar.v1';
const G = { W: 0, H: 0, S: 0, t: 0, dt: 0, rid: 0, speed: 1, sc: null, wipe: 0, wipeCol: '#000', m: {}, you: [], ch: 0, done: false };

/* 存檔 */
function save() { try { localStorage.setItem(KEY, JSON.stringify({ ch: G.ch, m: G.m, you: G.you, done: G.done })); } catch (e) { /* 沒有儲存空間也能玩 */ } }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d) { G.ch = d.ch | 0; G.m = d.m || {}; G.you = Array.isArray(d.you) ? d.you : []; G.done = !!d.done; }
  } catch (e) { /* 壞掉的存檔就當作沒有 */ }
}

/* 版面：上面是天，下面是地。字都寫在地上。 */
const Y = f => 62 + f * (G.H - 62 - 178);
const X = f => G.W / 2 + f * G.S / 2;            // f 在 -1..1
function resize() {
  const d = Math.min(window.devicePixelRatio || 1, 2);
  G.W = innerWidth; G.H = innerHeight;
  cv.width = Math.round(G.W * d); cv.height = Math.round(G.H * d);
  c.setTransform(d, 0, 0, d, 0, 0);
  G.S = Math.min(G.W - 28, (G.H - 240) * .92, 620);
  if (G.sc && G.sc.size) G.sc.size();
}
addEventListener('resize', resize);

/* 時間：全部用遊戲時間，切到別的分頁會停住 */
let timers = [], last = 0;
const wait = ms => new Promise(r => timers.push({ at: G.t + ms / 1000, r, id: G.rid, hurry: false }));
const read = ms => new Promise(r => timers.push({ at: G.t + ms / 1000, r, id: G.rid, hurry: true }));
const until = f => new Promise(r => timers.push({ f, r, id: G.rid }));
function anim(ms, f) { const a = G.t; return new Promise(r => timers.push({ id: G.rid, r, step: () => { const k = clamp((G.t - a) * 1000 / ms, 0, 1); f(ease(k)); return k >= 1; } })); }
function hurry() { let any = false; for (const t of timers) if (t.hurry) { t.at = 0; any = true; } return any; }
function tick(ts) {
  requestAnimationFrame(tick);
  const dt = Math.min(.05, (ts - last) / 1000 || 0) * G.speed; last = ts;
  step(dt);
}
function step(dt) {
  G.t += dt; G.dt = dt;
  const now = timers; timers = [];
  for (const t of now) {
    if (t.id !== G.rid) continue;
    const ok = t.step ? t.step() : t.f ? t.f() : G.t >= t.at;
    if (ok) t.r(); else timers.push(t);
  }
  paint();
}
function paint() {
  const s = G.sc; if (!s) return;
  c.save(); c.globalAlpha = 1; c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = s.pal.bg; c.fillRect(0, 0, G.W, G.H);
  s.draw(G.t, G.dt);
  c.restore();
  if (G.wipe > 0) {
    c.save(); c.globalAlpha = Math.min(1, G.wipe); c.fillStyle = G.wipeCol; c.fillRect(0, 0, G.W, G.H); c.restore();
    const y = Y(1), k = G.wipe; c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y); c.lineTo(G.W * clamp(k * 1.05, 0, 1), y); c.stroke();
  }
}

/* 字 */
let sayT = 0;
function say(t, hold) {
  const el = $('say'); el.classList.remove('on'); clearTimeout(sayT);
  sayT = setTimeout(() => { put(el, t); if (t) el.classList.add('on'); }, 160);
  const zh = LANG === 'zh', n = tr(t).length, need = zh ? 1100 + n * 125 : 1100 + n * 55;
  return read(hold == null ? need : zh || hold < 1500 ? hold : Math.max(hold, need));
}
const hush = () => say('', 0);
function place(when, who) { put($('when'), when || ''); put($('who'), who || ''); $('cap').classList.toggle('on', !!(when || who)); }
let hints = [], hintI = 0, hintAt = 0;
function help(...h) { hints = h; hintI = 0; $('hint').classList.toggle('on', h.length > 0); $('hint').classList.remove('call'); hintAt = G.t; }
setInterval(() => { if (hints.length && G.t - hintAt > 50) $('hint').classList.add('call'); }, 1000);

/* 「就這樣」：做得差不多才會出現 */
function commit(ok, label = '就這樣') {
  const b = $('go'); put(b, label);
  return new Promise(res => {
    let done = false;
    b.onclick = () => { if (done || !b.classList.contains('on')) return; done = true; b.classList.remove('on'); A.tap(); res(); };
    timers.push({ id: G.rid, r: () => { }, step: () => { if (!done) b.classList.toggle('on', !!ok()); return done; } });
  });
}
function choose(list) {
  const box = $('pick'); box.textContent = '';
  return new Promise(res => {
    list.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; put(b, t); b.onclick = () => { box.textContent = ''; A.tap(); res(i); }; box.appendChild(b); });
  });
}

/* 手勢 */
let P = null;
cv.addEventListener('pointerdown', e => {
  if (P) return; A.wake();
  P = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, dx: 0, dy: 0, id: e.pointerId, far: 0 };
  try { cv.setPointerCapture(e.pointerId); } catch (_) { /* 舊瀏覽器 */ }
  if (e.clientY > Y(1) + 8) hurry();
  if (G.sc && G.sc.down) G.sc.down(P);
});
cv.addEventListener('pointermove', e => {
  if (!P || e.pointerId !== P.id) return;
  P.dx = e.clientX - P.px; P.dy = e.clientY - P.py; P.px = P.x = e.clientX; P.py = P.y = e.clientY;
  P.far = Math.max(P.far, hyp(P.x - P.sx, P.y - P.sy));
  if (G.sc && G.sc.move) G.sc.move(P);
});
function lift(e) { if (!P || e.pointerId !== P.id) return; const p = P; P = null; p.tap = p.far < 9; if (G.sc && G.sc.up) G.sc.up(p); }
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);

/* 小工具 */
function line(x1, y1, x2, y2, col, w = 1.5, dash) { c.strokeStyle = col; c.lineWidth = w; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); if (dash) c.setLineDash([]); }
function disc(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); }
function ring(x, y, r, col, w = 1.5) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.stroke(); }
function txt(s, x, y, col, size = 15, al = 'center') { c.fillStyle = col; c.font = `${size}px "LXGW WenKai TC","Noto Serif TC",serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(tr(s), x, y); }
function lens(x, y, r, bg, edge, f) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = bg; c.fill(); c.save(); c.clip(); f(); c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = edge; c.lineWidth = 3; c.stroke(); c.restore(); }
function glow(x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function ground(col, bump = 10) { c.fillStyle = col; c.beginPath(); c.moveTo(0, Y(1) + bump * .4); c.quadraticCurveTo(G.W * .35, Y(1) - bump, G.W, Y(1) + bump * .3); c.lineTo(G.W, G.H); c.lineTo(0, G.H); c.fill(); }
function zh(n) {
  const f = v => Number(v.toPrecision(3)).toLocaleString('en-US');
  return n >= 1e8 ? f(n / 1e8) + ' 億' : n >= 1e4 ? f(n / 1e4) + ' 萬' : f(n);
}
/* 用這個人的手量歪了多少 */
const off = r => { const p = Math.round((r - 1) * 100); return p === 0 ? '幾乎沒有偏' : p > 0 ? `多了 ${p}%` : `少了 ${-p}%`; };

/* 換幕：紅線先走過去，天色再換 */
async function go(i) {
  G.rid++; const me = G.rid; $('go').classList.remove('on'); $('pick').textContent = ''; help();
  const next = SCENES[i]; G.ch = i; save();
  hush(); place();
  G.wipeCol = next.pal.bg;
  if (G.sc) await anim(1300, k => { G.wipe = k; }); else G.wipe = 1;
  if (me !== G.rid) return;
  G.sc = next;
  const st = document.body.style;
  st.setProperty('--ink', next.pal.ink); st.setProperty('--top', next.pal.top || next.pal.ink); st.background = next.pal.bg;
  if (next.size) next.size();
  A.chapter(next.notes || []);
  if (next.init) next.init();
  anim(1100, k => { G.wipe = 1 - k; });
  next.run();
}

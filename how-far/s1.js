'use strict';
/* 第零到第二幕：抬頭、地球、月亮 */
const SCENES = [];

/* 仙女座、仙后座一帶真的亮星（赤經時、赤緯度、星等）；很暗的那些是隨機撒的 */
const SKY = [[.14, 29.09, 2.06], [1.162, 35.62, 2.05], [2.065, 42.33, 2.1], [.946, 38.5, 3.87], [.83, 41.08, 4.53], [.655, 30.86, 3.27], [.675, 56.54, 2.24], [.153, 59.15, 2.28], [.945, 60.72, 2.47], [1.43, 60.24, 2.68], [1.907, 63.67, 3.37], [.818, 57.82, 3.44], [23.063, 28.08, 2.42], [23.079, 15.21, 2.49], [.22, 15.18, 2.83], [2.159, 34.99, 3], [1.885, 29.58, 3.41], [3.405, 49.86, 1.8], [3.136, 40.96, 2.1], [.615, 33.72, 4.36], [1.185, 55.15, 4.33], [1.633, 48.63, 3.57], [23.626, 46.46, 3.82], [23.636, 43.27, 4.29], [23.032, 42.33, 3.62], [2.845, 55.9, 3.76], [3.08, 53.51, 2.93], [22.522, 50.28, 3.77], [22.35, 52.23, 4.43], [2.12, 23.46, 2], [1.911, 20.81, 2.64]];
const M31 = [.712, 41.27];
function skyAt(ra, dec) {
  const r = Math.PI / 180, a = (ra - M31[0]) * 15 * r, d = dec * r, d0 = M31[1] * r;
  const q = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a);
  const s = Math.max(G.S, G.W * .6) / 36 / r;
  return [G.W / 2 + G.S * .1 - Math.cos(d) * Math.sin(a) / q * s, Y(.34) - (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a)) / q * s];
}
let dust = null;
function nightSky(t, a = 1, oy = 0) {
  if (!dust) { const r = rng(31); dust = Array.from({ length: 320 }, () => [r(), r(), .3 + r() * r() * .9, r() * 6, r()]); }
  c.save(); c.globalAlpha = a;
  for (const [x, y, s, p, h] of dust) { c.globalAlpha = a * (.25 + s * .4 + Math.sin(t * .8 + p) * .1); disc(x * G.W, y * Y(1.05) + oy, s, h > .8 ? '#ffe3c4' : '#cfdcf5'); }
  for (const [ra, dec, m] of SKY) { const [x, y] = skyAt(ra, dec), r = Math.max(.9, 3.3 - m * .55); if (y + oy > Y(1)) continue; c.globalAlpha = a; glow(x, y + oy, r * 5, '#a9c0ee', .22); disc(x, y + oy, r, '#f3f5ff'); }
  c.restore();
}
function smudge(x, y, s = 1, a = 1) { c.save(); c.translate(x, y); c.rotate(-.75); c.scale(1, .42); glow(0, 0, 26 * s, '#cdd8f2', .5 * a); glow(0, 0, 10 * s, '#f2f0ea', .8 * a); c.restore(); }

/* 一條真的會垂下來的線 */
function rope(n = 26) { return Array.from({ length: n }, () => ({ x: 0, y: 0, ox: 0, oy: 0 })); }
function ropeStep(p, ax, ay, bx, by, len, floor) {
  const seg = len / (p.length - 1), z = p.length - 1;
  for (const q of p) { const vx = (q.x - q.ox) * .96, vy = (q.y - q.oy) * .96; q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy + .38; }
  for (let k = 0; k < 24; k++) {
    p[0].x = ax; p[0].y = ay; if (bx != null) { p[z].x = bx; p[z].y = by; }
    for (let i = 0; i < z; i++) { const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, f = (d - seg) / d / 2; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; }
    for (const q of p) if (q.y > floor) { q.y = floor; q.ox = lerp(q.ox, q.x, .5); }
  }
}
function ropeDraw(p, col = RED, w = 2) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0].x, p[0].y); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2); c.stroke(); }

/* ───────── 抬頭 ───────── */
SCENES[0] = {
  pal: { bg: '#0c1626', ink: '#dfe6f2' }, notes: [], started: false,
  init() { this.r = rope(); const [x, y] = this.hand(); this.r.forEach((q, i) => { q.x = q.ox = x + i; q.y = q.oy = y + 40; }); this.free = true; this.tip = null; this.falls = 0; this.on = 0; this.look = 0; },
  hand() { return [G.W / 2 - G.S * .22 + 13, Y(1) - 70]; },
  max() { return Y(1) * .43; },
  draw(t) {
    const g = c.createLinearGradient(0, 0, 0, Y(1)); g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1d3450'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
    nightSky(t); const [mx, my] = skyAt(...M31); smudge(mx, my, 1 + this.look * .5, .75 + this.look * .25 + Math.sin(t) * .06);
    ground('#070d17');
    const hx = G.W / 2 - G.S * .22;
    if (this.on) {
      const [ax, ay] = this.hand();
      ropeStep(this.r, ax, ay, this.tip && this.tip[0], this.tip && this.tip[1], this.max(), Y(1) - 2);
      ropeDraw(this.r); if (this.tip) disc(this.tip[0], this.tip[1], 4, RED);
    }
    this.me = clamp((this.me || 0) + ($('title').classList.contains('on') ? -1 : G.dt / 1.2), 0, 1);   // 標題還在的時候，人先不出現
    c.save(); c.globalAlpha = this.me; who('you', hx, Y(1) - 2, 1.25, t, { hand: [10.4, -54] }); c.restore();
  },
  reach(p) { const [ax, ay] = this.hand(), d = hyp(p.x - ax, p.y - ay), m = this.max(), k = d > m ? m / d : 1; this.tip = [ax + (p.x - ax) * k, ay + (p.y - ay) * k]; },
  down(p) { if (this.on) this.reach(p); }, move(p) { if (this.tip) this.reach(p); },
  up() { if (this.tip) { const [mx, my] = skyAt(...M31); if (hyp(this.tip[0] - mx, this.tip[1] - my) < 150 || this.tip[1] < Y(.62)) { this.falls++; A.low(); } this.tip = null; } },
  async run() {
    const T = $('title'); T.classList.add('on'); await until(() => this.started); T.classList.remove('on'); this.started = false;
    await wait(900); anim(2500, k => { this.look = k; });
    await say('那一團，跟旁邊的星星不一樣。'); await say('有多遠？'); this.on = 1;
    help('手指按著天空，往上伸。');
    await until(() => this.falls >= 1); help(); await say('伸手，搆不到。', 1900);
    await until(() => this.falls >= 2 || G.t - (this.t0 || (this.t0 = G.t)) > 5); this.t0 = 0;
    await say('那就從腳下量起。', 2600); go(1);
  }
};

/* ───────── 地球 ───────── */
SCENES[1] = {
  pal: { bg: '#2fa3bf', ink: '#2b2115', top: '#ffffff' }, notes: ['stick'],
  init() { this.peb = null; this.phi = 0; this.q = 0; this.mode = 'peb'; this.z = 1; this.n = 0; this.live = 0; this.ray = 0; this.done = 0; },
  geo() { const d = Math.min(G.W * .62, 520), xw = G.W / 2 + d * .52, yg = Y(.86), h = Math.min(Y(.86) * .42, 270); return { d, xw, yg, h }; },
  TRUE: Math.PI / 25,                                        // 7.2 度
  at(s) { const { d, xw, yg } = this.geo(), k = this.phi / d; if (k < 1e-6) return [xw - s, yg, 0]; const a = s * k, R = 1 / k; return [xw - R * Math.sin(a), yg + R * (1 - Math.cos(a)), a]; },
  draw(t) {
    const { d, xw, yg, h } = this.geo(), s = this.z;
    const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, '#1f8fb4'); g.addColorStop(1, '#8fd6d8'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
    const nz = 1 - this.done;
    // 太陽：在井的正上方；拉近，光就散開
    const sy = lerp(-30, Y(.2), clamp(this.q / .16, 0, 1)); this.sun = [xw, Math.max(sy, 30)];
    c.save(); c.globalAlpha = this.ray * nz;
    const far = d / Math.max(Math.tan(this.q), 1e-5);
    for (let i = -7; i <= 9; i++) { const x = xw - i * d / 5, a = Math.atan((xw - x) / far); line(x + Math.tan(a) * (yg - 0) * 1, 0, x, yg + 20, 'rgba(255,247,205,.55)', 5); }
    glow(xw, this.sun[1], 90, '#fff6cf', .9); disc(xw, this.sun[1], 24, '#fffbe6'); c.restore();
    c.save(); c.translate(xw, yg); c.scale(s, s); c.translate(-xw, -yg);
    // 地
    const k = this.phi / d, R = k > 1e-6 ? 1 / k : 0, wideE = G.W / s * 1.2, ext = R ? (wideE > R * 1.3 ? Math.PI * R : wideE) : G.W * 1.2;
    c.fillStyle = '#f6ecd0'; c.beginPath();
    for (let i = 0; i <= 160; i++) { const p = this.at(-ext + 2 * ext * i / 160); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
    if (!R || ext < Math.PI * R * .99) { c.lineTo(this.at(ext)[0], yg + G.H * 3 / s); c.lineTo(this.at(-ext)[0], yg + G.H * 3 / s); } c.fill();
    if (this.done > 0) {                                      // 一片一片拼成一圈
      const N = TAU / this.phi, m = Math.floor(this.n); c.strokeStyle = RED; c.lineWidth = 2.4 / s; c.beginPath(); c.arc(xw, yg + R, R, -Math.PI / 2 - Math.min(this.n, N) * this.phi, -Math.PI / 2); c.stroke();
      for (let i = 0; i <= m; i++) { const a = -Math.PI / 2 - i * this.phi; line(xw + Math.cos(a) * R, yg + R + Math.sin(a) * R, xw + Math.cos(a) * R * .93, yg + R + Math.sin(a) * R * .93, RED, 1.4 / s); }
    }
    c.restore();
    if (this.done > .6) { c.save(); c.globalAlpha = (this.done - .6) / .4; who('stick', xw, yg + 1, .62, t); c.restore(); }
    if (nz > 0) {
      c.save(); c.globalAlpha = nz;
      // 井
      c.fillStyle = '#7a5a36'; c.fillRect(xw - 13, yg, 26, 64); c.fillStyle = 'rgba(255,246,196,.95)'; c.fillRect(xw - 10, yg, 20, 52); c.fillStyle = '#5cc3d6'; c.fillRect(xw - 11, yg + 48, 22, 14); glow(xw, yg + 52, 30, '#fffbe0', .8);
      line(xw - 17, yg - 1, xw - 12, yg - 1, '#8a6a44', 5); line(xw + 12, yg - 1, xw + 17, yg - 1, '#8a6a44', 5); txt('賽伊尼', xw, yg + 82, '#5a4326', 14);
      // 棍子、影子、石頭
      const b = this.at(d), a = b[2]; c.save(); c.translate(b[0], b[1]); c.rotate(-a);
      const L = h * Math.tan(this.live ? a + this.q : this.TRUE);
      c.fillStyle = 'rgba(38,52,110,.62)'; c.beginPath(); c.moveTo(3, 0); c.lineTo(-L, 1); c.lineTo(-L, 4.5); c.lineTo(3, 6); c.fill();
      line(0, 0, 0, -h, '#6a4726', 5); line(-1.2, 0, -1.2, -h, '#94683a', 1.6);
      if (this.peb != null) { disc(-this.peb, 0, 6, RED); disc(-this.peb - 1.5, -2, 1.8, '#ff9a84'); }
      c.restore();
      txt('亞歷山卓', b[0] - 2, yg + 82, '#5a4326', 14);
      if (this.peb == null) { const q = this.hold || [G.W / 2 + 20, yg + 36]; disc(q[0], q[1], 7, RED); if (!this.hold) ring(q[0], q[1], 12 + Math.sin(t * 3) * 3, RED, 1.2); }
      who('stick', b[0] + Math.min(d * .34, 120), this.at(d * .7)[1], 1, t);
      c.restore();
    }
  },
  down(p) {
    if (this.mode === 'peb') { this.hold = [p.x, p.y]; return; }
    if (this.mode === 'bend') this.grab = hyp(p.x - this.sun[0], p.y - this.sun[1]) < 74 || p.y < Y(.3) ? 'sun' : 'ground';
  },
  move(p) {
    if (this.mode === 'peb' && this.hold) this.hold = [p.x, p.y];
    if (this.mode === 'bend') { const f = p.dy / 900; if (this.grab === 'sun') this.q = clamp(this.q + f, 0, .3); else if (this.grab) this.phi = clamp(this.phi + f, 0, .34); }
  },
  up() {
    if (this.mode === 'peb' && this.hold) { const { d, yg, h } = this.geo(), b = this.at(d), L = b[0] - this.hold[0]; if (Math.abs(this.hold[1] - yg) < 60 && Math.abs(L / (h * Math.tan(this.TRUE)) - 1) < .28) { this.peb = L; A.pin(); } this.hold = null; }
    this.grab = null;
  },
  fit() { const { h } = this.geo(); return Math.abs(Math.tan(this.phi + this.q) * h - this.peb) < 2.2; },
  async run() {
    place('西元前 240 年 · 夏至正午', '埃拉托斯特尼');
    await wait(900); await say('南邊有一口井。這一刻，陽光直直照到井底。'); await say('同一刻，北邊的棍子有影子。');
    say('把石頭放在影子的尖端。'); help('拖那顆紅石頭，放到影子最遠的那一端。');
    await until(() => this.peb != null); help(); this.mode = 'wait'; await wait(500);
    anim(1500, k => { this.ray = k; }); await say('太陽很遠，光是一束一束平行下來的。', 3000);
    this.live = 1; A.low(); this.mode = 'bend';
    await say('這樣的話，棍子就不該有影子。', 3200); say('哪裡錯了？');
    help('畫面裡有兩樣東西可以拉。', '讓影子長回石頭那裡。', '壓一壓地面。');
    for (; ;) {
      await commit(() => !this.grab && this.fit());
      if (this.q < this.phi * .25) break;
      this.mode = 'wait';
      await say('太陽很近，地是平的。也說得通。'); await say('古代中國有人先假設地是平的，算出太陽離地八萬里。');
      await say('可是月蝕的時候，地的影子每次都是圓的。'); const q = this.q, f = this.phi; await anim(1600, k => { this.q = q * (1 - k); this.phi = f * (1 - k); });
      say('平的東西，投不出每次都圓的影子。'); this.mode = 'bend';
    }
    help(); this.mode = 'wait'; const q0 = this.q, f0 = this.phi, { d, h, yg } = this.geo();
    await anim(500, k => { this.q = q0 * (1 - k); this.phi = lerp(f0, Math.atan(this.peb / h), k); });
    A.good(); await say('地是彎的。', 2200);
    const R = d / this.phi, z1 = Math.min(G.S * .4, (yg - 70) * .46) / R, N = TAU / this.phi;
    const y0 = yg;
    this.geo = () => ({ d, h, xw: lerp(G.W / 2 + d * .52, G.W / 2, this.done), yg: lerp(y0, Y(.1), this.done) });
    await anim(2600, k => { this.done = k; this.z = Math.exp(Math.log(z1) * k); });
    say('從井走到棍子，五十天。這樣的一段，要幾段才會接回來？', 100);
    let m = 0; await anim(4200, k => { this.n = N * k; if (Math.floor(this.n / 2) !== m) { m = Math.floor(this.n / 2); A.tick(1 + m / 50); } });
    G.m.earth = N / 50;
    A.good(); await say(`${Math.round(N)} 段。繞地球一圈，要走 ${(N * 50 / 365.25).toFixed(1)} 年。`, 3800);
    await say('他沒有離開過那根棍子。', 3200);
    onward(2);
  }
};
SCENES[1].geo0 = SCENES[1].geo;
{ const s = SCENES[1], i = s.init; s.init = function () { this.geo = this.geo0; i.call(this); }; }

/* ───────── 月亮 ───────── */
SCENES[2] = {
  pal: { bg: '#151a3a', ink: '#e9e6da' }, notes: ['coin'],
  K: 2.65,                                                  // 月球那裡，地影大約是月亮的 2.65 倍寬
  init() { this.mode = 'pins'; this.u = -1.02; this.pins = []; this.a = 1; this.b = 0; this.e = 0; this.E = 1.3; this.D = 34; this.k = 2.65; },
  dims() { const rm = G.S * .115; return { rm, Rs: rm * this.K, cx: G.W / 2, cy: Y(.42) }; },
  moon(u = this.u) { const { rm, Rs, cx, cy } = this.dims(); return [cx + u * (Rs + rm) * 1.02, cy - Rs * .28 - u * Rs * .16]; },
  circle() {
    if (this.pins.length < 3) return null; const [a, b, d] = this.pins;
    const D = 2 * (a[0] * (b[1] - d[1]) + b[0] * (d[1] - a[1]) + d[0] * (a[1] - b[1])); if (Math.abs(D) < 60) return null;
    const A2 = a[0] ** 2 + a[1] ** 2, B2 = b[0] ** 2 + b[1] ** 2, C2 = d[0] ** 2 + d[1] ** 2;
    const x = (A2 * (b[1] - d[1]) + B2 * (d[1] - a[1]) + C2 * (a[1] - b[1])) / D, y = (A2 * (d[0] - b[0]) + B2 * (a[0] - d[0]) + C2 * (b[0] - a[0])) / D;
    return [x, y, hyp(a[0] - x, a[1] - y)];
  },
  face(x, y, r) { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#fffbe9'); g.addColorStop(1, '#d9d3bd'); disc(x, y, r, g); for (const [a, b, s] of [[-.3, -.25, .26], [.15, -.4, .2], [.3, .05, .24], [-.15, .2, .16], [.1, .5, .1]]) disc(x + a * r, y + b * r, s * r, 'rgba(120,118,125,.28)'); },
  draw(t) {
    nightSky(t, .55); const S = G.S, { rm, Rs, cx, cy } = this.dims();
    if (this.a > 0) {
      c.save(); c.globalAlpha = this.a; const [x, y] = this.moon(); this.face(x, y, rm);
      c.save(); c.beginPath(); c.arc(x, y, rm, 0, TAU); c.clip(); disc(cx, cy, Rs, 'rgba(66,20,22,.93)'); c.restore();
      const o = this.circle(); if (o) ring(o[0], o[1], o[2], RED, 2);
      for (const p of this.pins) { disc(p[0], p[1], 5.5, RED); disc(p[0], p[1], 2, '#ffd9cf'); }
      c.restore();
    }
    if (this.b > 0) this.cones(t);
    if (this.e > 0) this.coin(t);
    ground('#0a0d20'); if (this.e <= 0) who('coin', G.W / 2 - S * .36, Y(1) - 1, 1, t);
  },
  cones() {
    const S = G.S, u = S * .066, x0 = X(-.62), x1 = X(.72), y1 = Y(.24), y2 = Y(.68);
    c.save(); c.globalAlpha = this.b;
    const cone = (y, r0, r1, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x0, y - r0); c.lineTo(x1, y - r1); c.lineTo(x1, y + r1); c.lineTo(x0, y + r0); c.fill(); };
    for (const y of [y1, y2]) for (let i = -2; i <= 2; i++) line(X(-1), y + i * S * .055, X(-1) + 24, y + i * S * .055, 'rgba(255,226,150,.5)', 2);
    const r = this.E * u / 2, k = this.k * u / 2;
    cone(y1, r, k, 'rgba(5,6,16,.75)'); line(x0, y1 - r, x1, y1 - k, 'rgba(255,255,255,.35)', 1); line(x0, y1 + r, x1, y1 + k, 'rgba(255,255,255,.35)', 1);
    disc(x0, y1, r, '#3f83b8'); c.save(); c.beginPath(); c.arc(x0, y1, r, 0, TAU); c.clip(); c.fillStyle = 'rgba(8,12,34,.6)'; c.fillRect(x0, y1 - r, r, r * 2); c.restore(); ring(x0, y1, r, RED, 2);
    line(x1, y1 - k, x1, y1 + k, RED, 2); this.face(x1, y1 + k * .35, u / 2);
    cone(y2, u / 2, .6, 'rgba(5,6,16,.75)'); line(x0, y2 - u / 2, x1, y2, 'rgba(255,255,255,.35)', 1); line(x0, y2 + u / 2, x1, y2, 'rgba(255,255,255,.35)', 1); this.face(x0, y2, u / 2);
    c.save(); c.beginPath(); c.rect(x1 - 1, y2 - 60, S * .2, 120); c.clip(); disc(x1 + S * .62, y2, S * .62, '#3f83b8'); c.restore();
    txt('月蝕：地球的影子，走到月亮', G.W / 2, Y(.24) - Math.max(r, k) - 20, '#b9bfdd', 14); txt('日蝕：月亮的影子，走到地球', G.W / 2, y2 - u / 2 - 20, '#b9bfdd', 14);
    c.restore();
  },
  coin(t) {
    c.save(); c.globalAlpha = this.e; const S = G.S, r = S * .3, x = G.W / 2, y = Y(.36), rm = r * .42, rc = rm * 110 / this.D;
    lens(x, y, r, '#151a3a', '#565d8c', () => { this.face(x, y, rm); disc(x, y, rc, '#c99a35'); c.fillStyle = '#8a6420'; c.fillRect(x - rc * .22, y - rc * .22, rc * .44, rc * .44); ring(x, y, rc * .9, '#e9c66e', Math.max(1, rc * .05)); line(x, y + rc, x, y + r * 1.1, '#4b3a2c', Math.max(2, rc * .08)); });
    c.restore(); c.save(); c.globalAlpha = this.e;
    const px = X(.86), k = (this.D - 20) / 160, gx = lerp(px - 40, X(-.86), k); c.restore();
    ground('#0a0d20'); c.save(); c.globalAlpha = this.e; const gy = Y(1) - 2;
    line(px, gy, px, gy - 50, '#8a6d4e', 2.6); disc(px, gy - 52, 3.6, '#e0b64c');
    line(gx + 5, gy - 53, px, gy - 52, RED, 1.4, [5, 5]);
    c.translate(gx, gy); fig({ kind: 'robe', col: '#7fa0b8', dk: '#54748f', hat: 'beard', up: 0, L: [-7, -26], R: [7, -26] }); c.restore();
    txt(`${Math.round(this.D)} 枚錢遠`, x, y + r + 24, '#f1d58c', 16);
  },
  near(p) { return this.pins.find(q => hyp(q[0] - p.x, q[1] - p.y) < 20); },
  down(p) { if (this.mode === 'pins') { this.pin = this.near(p); this.hot = p.y < Y(1); } },
  move(p) {
    if (this.mode === 'pins') { if (this.pin) { this.pin[0] = p.x; this.pin[1] = p.y; } else if (p.far > 8 && this.hot) this.u = clamp(this.u + p.dx / (G.S * .43), -1.05, 1.05); }
    if (this.mode === 'cone') { this.moved = true; this.E = clamp(this.E - p.dy / 60 + p.dx / 90, 1, 6); }
    if (this.mode === 'coin') this.D = clamp(this.D - p.dx * .28, 20, 180);
  },
  up(p) {
    if (this.mode !== 'pins') return;
    if (p.tap && !this.pin && p.y < Y(1)) { const [x, y] = this.moon(); if (hyp(p.x - x, p.y - y) < this.dims().rm + 10) { if (this.pins.length >= 3) this.pins.shift(); this.pins.push([p.x, p.y]); A.pin(); } }
    this.pin = null;
  },
  async run() {
    place('西元前 150 年 · 羅得島', '喜帕恰斯');
    await wait(800); await say('月亮走進地球的影子裡。', 2600); say('影子有多大？');
    help('左右拖，讓月亮走。', '影子只有落在月亮上才看得見。點一下影子的邊，釘住它。', '三個點就能決定一個圓。三個點離得越開，圓越準。');
    const { rm } = this.dims();
    await commit(() => { const o = this.circle(); return o && !this.pin && o[2] / rm > 1.9 && o[2] / rm < 3.6; });
    help(); this.k = this.circle()[2] / rm; G.m.shadow = this.k / this.K; this.mode = 'wait'; A.good();
    await say(`影子的寬，是月亮的 ${this.k.toFixed(1)} 倍。`, 2800);
    anim(900, k => { this.a = 1 - k; }).then(() => anim(900, k => { this.b = k; }));
    await say('可是影子不等於地球。', 2600); this.mode = 'cone'; say('地球該有多大？');
    help('上下拖，改變地球的大小。', '看下面那一格。月亮的影子走了一樣遠，變細了多少？', '兩個影子，要瘦得一樣多。');
    this.moved = false;
    for (; ;) {
      await commit(() => this.moved && !P && this.E > 1.6);
      const d = this.E - this.k;
      if (Math.abs(d - 1) < .2) break;
      this.moved = false; A.low();
      await say(Math.abs(d) < .25 ? '影子沒有變細？可是下面那個，細到只剩一點。' : d < 1 ? '上面的影子，瘦得比下面少。' : '上面的影子，瘦得比下面多。', 2600);
    }
    help(); this.mode = 'wait'; A.good(); await say(`地球，是 ${this.E.toFixed(1)} 個月亮寬。`, 2800);
    await anim(800, k => { this.b = 1 - k; }); await anim(800, k => { this.e = k; }); this.mode = 'coin';
    say('拿一枚錢，退到剛好遮住月亮。'); help('左右拖，讓他往後退。', '錢的邊跟月亮的邊要疊在一起。');
    let d0 = this.D; await commit(() => this.D !== d0 && !P && Math.abs(this.D / 110 - 1) < .09);
    help(); this.mode = 'wait'; A.good();
    const km = this.D / this.E * 40000 * G.m.earth / Math.PI, yr = km / 16 / 365.25; G.m.moon = km / 384400;
    await say(`錢有多寬，就退了 ${Math.round(this.D)} 倍遠。月亮也一樣。`, 3600);
    await say(`走到月亮，要 ${Math.round(yr)} 年。`, 3000);
    await say(yr < 50 ? '大半輩子。' : yr > 90 ? '比一輩子還要久一點。' : '差不多就是一輩子。', 3400);
    onward(3);
  }
};

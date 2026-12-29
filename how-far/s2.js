'use strict';
/* 第三到第六幕：第谷與克卜勒、哈雷、勒讓蒂、同一天的兩個人 */

/* 地球和火星真的在哪裡（J2000 軌道根數，平面化） */
const ORB = { e: { a: 1, e: .0167, w: 102.94, l: 100.46, p: 365.256 }, m: { a: 1.5237, e: .0934, w: 336.04, l: 355.45, p: 686.98 } };
function helio(o, day) {
  const r = Math.PI / 180, M = ((o.l - o.w) + 360 * day / o.p) * r; let E = M; for (let i = 0; i < 6; i++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
  const x = o.a * (Math.cos(E) - o.e), y = o.a * Math.sqrt(1 - o.e * o.e) * Math.sin(E), w = o.w * r; return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
}
const DAY0 = -154000;                                       // 大約 1578 年
function cross(t, g) {                                       // 兩個夜晚的兩條視線交在哪裡
  const a = helio(ORB.e, t), b = helio(ORB.e, t + g), ma = helio(ORB.m, t), mb = helio(ORB.m, t + g);
  const u = [ma[0] - a[0], ma[1] - a[1]], v = [mb[0] - b[0], mb[1] - b[1]], D = u[0] * v[1] - u[1] * v[0];
  if (Math.abs(D) < .03 * hyp(...u) * hyp(...v)) return { a, b, u, v, p: null };
  const s = ((b[0] - a[0]) * v[1] - (b[1] - a[1]) * v[0]) / D; return { a, b, u, v, p: [a[0] + u[0] * s, a[1] + u[1] * s] };
}

/* ───────── 第谷 → 克卜勒 ───────── */
SCENES[3] = {
  pal: { bg: '#0f1b2b', ink: '#e8e2d0' }, notes: ['tycho'],
  init() { this.mode = 'sky'; this.n = 0; this.arm = -1.2; this.dots = []; this.paper = 0; this.g = 612; this.day = 0; this.off = [.32, .22]; this.cir = 0; this.sq = 0; this.lamp = 1; this.scat = 0; this.lens = 0; this.next(); },
  next() { const i = this.n, t = DAY0 + i * 97, e = helio(ORB.e, t), m = helio(ORB.m, t), a = Math.atan2(m[1] - e[1], m[0] - e[0]); this.mars = -Math.PI / 2 + Math.sin(a * 1.0 + i) * .95; },
  quad() { return { x: G.W / 2, y: Y(.9), r: Math.min(G.S * .47, Y(.62)) }; },
  map() { return { x: G.W / 2, y: Y(.44), s: G.S * .285 }; },
  draw(t) { if (this.paper < 1) this.night(t); if (this.paper > 0) { c.save(); c.globalAlpha = this.paper; this.sheet(t); c.restore(); } },
  night(t) {
    nightSky(t, .8); const { x, y, r } = this.quad(), S = G.S;
    ground('#0a111c'); c.save(); c.globalAlpha = .25 + .75 * this.lamp;
    c.strokeStyle = '#b08a4c'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r, -Math.PI / 2 - 1.08, -Math.PI / 2 + 1.08); c.stroke();
    for (let i = -30; i <= 30; i++) { const a = -Math.PI / 2 + i * .036, k = i % 5 ? 5 : 12; line(x + Math.cos(a) * (r - k), y + Math.sin(a) * (r - k), x + Math.cos(a) * r, y + Math.sin(a) * r, '#3d2c14', 1.3); }
    for (const [a, i] of this.dots) disc(x + Math.cos(a) * (r + 12 + (i % 5) * 4), y + Math.sin(a) * (r + 12 + (i % 5) * 4), 1.7, 'rgba(255,196,120,.75)');
    line(x, y, x + Math.cos(this.arm) * (r + 6), y + Math.sin(this.arm) * (r + 6), '#f0d48c', 3); disc(x, y, 7, '#b08a4c');
    if (this.lamp > .5) { const mr = r + 46, mx = x + Math.cos(this.mars) * mr, my = y + Math.sin(this.mars) * mr; line(x + Math.cos(this.arm) * r, y + Math.sin(this.arm) * r, x + Math.cos(this.arm) * (r + 90), y + Math.sin(this.arm) * (r + 90), 'rgba(240,212,140,.35)', 1, [3, 6]); glow(mx, my, 20, '#ff9b63', .8); disc(mx, my, 4, '#ffc79c'); }
    c.restore();
    if (this.lamp > .02) { c.save(); c.globalAlpha = this.lamp; who('tycho', x - S * .37, Y(1) - 1, 1.05, t); c.restore(); }
    if (this.year) txt(this.year, x, y - r * .36, 'rgba(232,226,208,.8)', 26);
  },
  sheet(t) {
    c.fillStyle = '#e6e8e4'; c.fillRect(0, 0, G.W, G.H); const { x, y, s } = this.map(), q = p => [x + p[0] * s, y - p[1] * s], ink = '#1d2a4a';
    c.save(); c.beginPath(); c.rect(0, 0, G.W, Y(1)); c.clip();
    ring(x, y, s, 'rgba(29,42,74,.45)', 1.2); disc(x, y, 7, '#e0a52c');
    if (this.scat > 0) {
      c.fillStyle = ink; c.globalAlpha = this.paper * this.scat * .8;
      for (let i = 0; i < 760; i++) { const k = cross(DAY0 + i * 9.7, this.g); if (!k.p) continue; const [a, b] = q(k.p); c.fillRect(a - 1, b - 1, 2, 2); }
      c.globalAlpha = this.paper;
    }
    if (this.lines) {
      if (this.mode === 'gap') this.day += (G.dt || 0) * 95; const k = cross(DAY0 + this.day % 7300, this.g), a = q(k.a), b = q(k.b), L = 3.4;
      const f = v => { const h = hyp(...v); return [v[0] / h * L, v[1] / h * L]; }, u = f(k.u), v = f(k.v);
      line(...a, ...q([k.a[0] + u[0], k.a[1] + u[1]]), 'rgba(29,42,74,.55)', 1.2); line(...b, ...q([k.b[0] + v[0], k.b[1] + v[1]]), 'rgba(29,42,74,.55)', 1.2);
      disc(...a, 5, '#3f83b8'); disc(...b, 5, '#3f83b8'); if (k.p) { const p = q(k.p); disc(p[0], p[1], 5.5, RED); }
    }
    if (this.cir > 0) {
      const w = 336.04 * Math.PI / 180, R = 1.5237 * s; c.save(); c.globalAlpha = this.paper * this.cir; const o = q(this.off); c.translate(o[0], o[1]); c.rotate(-w); c.strokeStyle = RED; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, 0, R, R * (1 - .0044 * this.sq), 0, 0, TAU); c.stroke(); c.restore();
      if (this.lens > 0) { c.save(); c.globalAlpha = this.paper * this.lens; const r = G.S * .17, lx = x, ly = y; lens(lx, ly, r, '#f4f5f1', ink, () => { const gap = 46 * (1 - this.sq); c.save(); c.translate(lx, ly); c.rotate(-.12); c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.arc(0, 900 - gap / 2 - 4, 900, 0, TAU); c.stroke(); c.fillStyle = ink; for (let i = -9; i < 9; i++) { const X0 = i * 13 + 5; disc(X0, 900 + gap / 2 - 4 - Math.sqrt(810000 - X0 * X0), 3, ink); } c.restore(); }); line(lx + r * .6, ly - r * .8, ...q([this.off[0] + Math.sin(w) * 1.51, this.off[1] - Math.cos(w) * 1.51].map(v => v)), 'rgba(29,42,74,.4)', 1); c.restore(); }
    }
    c.restore(); ground('#1a2338'); who('kepler', G.W / 2 - G.S * .4, Y(1) - 1, 1, t);
    if (this.mode === 'gap') txt(`兩個夜晚，隔 ${Math.round(this.g)} 天`, G.W / 2, Y(1) - 24, ink, 17);
  },
  down(p) { if (this.mode === 'sky') this.aim(p); },
  aim(p) { const { x, y } = this.quad(); if (p.y < Y(1)) this.arm = clamp(Math.atan2(p.y - y, p.x - x), -Math.PI / 2 - 1.05, -Math.PI / 2 + 1.05); },
  move(p) {
    if (this.mode === 'sky') this.aim(p);
    if (this.mode === 'gap') this.g = clamp(this.g + p.dx * (Math.abs(this.g - 687) < 14 ? .16 : .42), 560, 800);
    if (this.mode === 'circle') { const { s } = this.map(); this.off[0] += p.dx / s; this.off[1] -= p.dy / s; }
    if (this.mode === 'squeeze') this.sq = clamp(this.sq + Math.abs(p.dy) * .004 * (p.dy > 0 ? 1 : -1), 0, 1.25);
  },
  mark() { this.dots.push([this.mars, this.n++]); A.pin(); this.next(); },
  async run() {
    place('1576 年 · 汶島', '第谷'); this.year = '';
    await wait(800); await say('月亮後面，還有會走的星星。'); say('那顆紅的是火星。把尺對準它。'); help('按著天空，讓尺指向紅色的星。');
    for (let i = 0; i < 4; i++) { await until(() => Math.abs(this.arm - this.mars) < .022); this.mark(); await wait(280); }
    help(); this.mode = 'auto'; say('一晚，一筆。', 100);
    let m = 4; await anim(6500, k => { const n = 4 + Math.floor(k * 150); while (m < n) { m++; this.dots.push([this.mars, this.n++]); if (m % 4 === 0) A.tick(1.3); this.next(); } this.arm = this.mars; this.year = String(1576 + Math.floor(k * 25)); });
    await say('他沒有望遠鏡。望遠鏡還沒發明。', 3000); await wait(300);
    await anim(2600, k => { this.lamp = 1 - k; }); this.year = '1601';
    await say('臨終那一晚，他反覆說：', 2300); await say('別讓我看起來像是白活了。', 4200);
    place('1605 年 · 布拉格', '克卜勒'); A.chapter(['tycho', 'kepler']); document.body.style.setProperty('--top', '#1d2a4a'); this.lines = false;
    await anim(1600, k => { this.paper = k; });
    await say('留下來的，是每一晚，火星在哪個方向。'); await say('只有方向，沒有遠近。');
    this.lines = true; this.mode = 'gap'; await say('挑兩個夜晚，畫兩條線。交在一起的地方，就是火星。'); anim(1500, k => { this.scat = k; });
    say('該隔幾天？'); help('左右拖，改變兩個夜晚隔了幾天。', '挑對了，所有的點會自己排好。', '火星自己多久會回到同一個地方？');
    await commit(() => Math.abs(this.g - 687) < 1.6 && !P);
    help(); this.mode = 'wait'; this.g = 687; A.good(); G.m.mars = 1;
    await say('六百八十七天。火星剛好繞完一圈，回到原地。'); await say('地球沒有。所以他有了兩個站的地方，去看同一個點。');
    await anim(900, k => { this.cir = k; }); this.lines = false; this.mode = 'circle'; say('兩千年來，大家都相信天上的路是圓的。'); help('把紅色的圓拖過去，蓋住那些點。');
    const w = 336.04 * Math.PI / 180, cx = -1.5237 * .0934 * Math.cos(w), cy = -1.5237 * .0934 * Math.sin(w);
    await until(() => !P && hyp(this.off[0] - cx, this.off[1] - cy) < .05); help(); this.mode = 'wait'; const o = this.off.slice(); await anim(500, k => { this.off = [lerp(o[0], cx, k), lerp(o[1], cy, k)]; });
    A.good(); await say('幾乎完美。', 2200); await anim(900, k => { this.lens = k; }); A.low();
    await say('只差八角分。月亮寬度的四分之一。'); say('是誰錯了？');
    while (await choose(['第谷量錯了', '圓錯了']) === 0) { await say('他量了二十幾年，沒有錯過這麼多。', 3200); say('是誰錯了？'); }
    this.mode = 'squeeze'; say('那就把圓壓扁一點點。'); help('在畫面上往下拖。');
    await until(() => !P && Math.abs(this.sq - 1) < .13); help(); this.mode = 'wait'; const s0 = this.sq; await anim(300, k => { this.sq = lerp(s0, 1, k); }); A.good();
    await say('不是圓，是橢圓。', 2600); await say('他後來寫：光是這八分，就帶出了整個天文學的改革。', 4200);
    await say('形狀有了。可是這張圖上，沒有一把尺。', 3800); onward(4);
  }
};

/* ───────── 哈雷：寫給還沒出生的人 ───────── */
function sunDisc(x, y, r) { glow(x, y, r * 1.5, '#ff9a3c', .35); const g = c.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, '#ffd77a'); g.addColorStop(.8, '#f9a83a'); g.addColorStop(1, '#e27f22'); disc(x, y, r, g); }
SCENES[4] = {
  pal: { bg: '#1c2b27', ink: '#ece6d4' }, notes: ['halley'],
  init() { this.mode = ''; this.o = [.35, -.35]; this.dia = 1; this.room = 0; this.yr = 1716; },
  lay() { return { sx: G.W / 2, sy: Y(.24), sr: Math.min(G.S * .3, Y(1) * .22), vx: G.W / 2, vy: Y(.62), ex: G.W / 2, ey: Y(.87), er: G.S * .075 }; },
  obs(i) { const L = this.lay(), a = this.o[i]; return [L.ex + Math.sin(a) * L.er, L.ey - Math.cos(a) * L.er]; },
  draw(t) {
    if (this.dia > 0) {
      c.save(); c.globalAlpha = this.dia; const L = this.lay(); sunDisc(L.sx, L.sy, L.sr);
      const v = (t * .06) % 1 * 2 - 1, vx = L.vx + (this.mode === 'site' ? 0 : 0);
      disc(L.ex, L.ey, L.er, '#3f83b8'); c.fillStyle = 'rgba(210,225,170,.5)'; c.beginPath(); c.ellipse(L.ex - L.er * .2, L.ey - L.er * .1, L.er * .45, L.er * .6, .4, 0, TAU); c.fill();
      const hit = [];
      for (let i = 0; i < 2; i++) { const p = this.obs(i), k = (L.sy - p[1]) / (L.vy - p[1]), hx = p[0] + (vx - p[0]) * k; hit.push(hx); line(p[0], p[1], hx, L.sy, 'rgba(236,230,212,.8)', 1.3); }
      for (const h of hit) { const dy = Math.sqrt(Math.max(0, L.sr ** 2 - (h - L.sx) ** 2)); line(h, L.sy - dy, h, L.sy + dy, 'rgba(90,40,10,.55)', 1.5); disc(h, L.sy + v * dy, 5, '#2a1408'); }
      if (Math.abs(hit[0] - hit[1]) > 6) { const y = L.sy + L.sr + 14; line(hit[0], y, hit[1], y, RED, 3); line(hit[0], y - 5, hit[0], y + 5, RED, 2); line(hit[1], y - 5, hit[1], y + 5, RED, 2); }
      disc(vx, L.vy, 8, '#f4ecd6'); txt('金星', vx + 18, L.vy, '#ece6d4', 14, 'left');
      for (let i = 0; i < 2; i++) { const p = this.obs(i); disc(p[0], p[1], 9, RED); disc(p[0], p[1], 3, '#ffd9cf'); }
      c.restore();
    }
    ground('#101a17');
    if (this.room > 0) {
      c.save(); c.globalAlpha = this.room; const s = Math.min(G.S / 100, 3.6), x = G.W / 2 - 14 * s, y = Y(1) - 1, gone = clamp((this.yr - 1741.2) / .9, 0, 1);
      c.fillStyle = '#24382f'; const wx = G.W / 2 + 4 * s, wy = y - 82 * s, ww = 42 * s, wh = 46 * s; const day = (this.yr * 1.0) % 1; c.fillStyle = `hsl(212 38% ${14 + 5 * Math.sin(day * TAU)}%)`; c.fillRect(wx, wy, ww, wh);
      const r = rng(Math.floor(this.yr)); for (let i = 0; i < 12; i++) disc(wx + r() * ww, wy + r() * wh, .8 + r(), 'rgba(235,240,255,.8)');
      c.strokeStyle = '#4a5f50'; c.lineWidth = 2 * s; c.strokeRect(wx, wy, ww, wh); line(wx + ww / 2, wy, wx + ww / 2, wy + wh, '#4a5f50', s); line(wx, wy + wh / 2, wx + ww, wy + wh / 2, '#4a5f50', s);
      who('halley', x, y, s, t, { age: clamp((this.yr - 1716) / 26, 0, 1), gone });
      txt(String(Math.floor(this.yr)), G.W / 2, Y(.1), '#ece6d4', 42); c.restore();
    }
  },
  down(p) { if (this.mode === 'site') { const a = this.obs(0), b = this.obs(1); this.h = hyp(p.x - a[0], p.y - a[1]) < hyp(p.x - b[0], p.y - b[1]) ? 0 : 1; } },
  move(p) {
    if (this.mode === 'site') { const L = this.lay(); this.o[this.h] = clamp(Math.atan2(p.x - L.ex, L.ey - p.y), -1.5, 1.5); }
    if (this.mode === 'year') { const y0 = Math.floor(this.yr); this.yr = clamp(this.yr + Math.abs(p.dx) * .045 * Math.sign(-p.dx || 1), this.yr, 1761); if (Math.floor(this.yr) !== y0) A.tick(.8); }
  },
  async run() {
    place('1716 年 · 倫敦', '哈雷');
    await wait(800); await say('金星偶爾會從太陽前面走過去。', 3000); await say('兩個人，站在地上不同的地方，看見的位置不一樣。'); await say('這條縫有多寬，就能算出太陽有多遠。');
    this.mode = 'site'; say('他們該站在哪裡？'); help('拖地球上的兩個紅點。', '縫越寬，越量得準。');
    await commit(() => !P && Math.abs(this.o[0] - this.o[1]) > 2.1); help(); this.mode = 'wait'; A.good();
    await say('離得越遠越好。最好在地球的兩頭。', 3000); await say('辦法有了。下一次金星走過太陽，是什麼時候？');
    await anim(1000, k => { this.dia = 1 - k; }); await anim(1000, k => { this.room = k; });
    this.mode = 'year'; say('往左拖，讓時間過去。', 100);
    await until(() => this.yr > 1719); hush();
    await until(() => this.yr > 1741); A.only({ halley: .5 }, 3); await until(() => this.yr > 1743); A.only({}, 4);
    await until(() => this.yr >= 1761); this.mode = 'wait'; await wait(1800);
    await say('1761 年。', 2200); await say('他寫下這個辦法的時候，快六十歲。他知道自己等不到。', 4600);
    await say('所以他寫給那時候還活著的人：', 3000); await say('等我們死後，請你們一定要去看。', 4600); await say('願你們一切順利。尤其，不要有雲。', 5600);
    onward(5);
  }
};

/* ───────── 勒讓蒂 ───────── */
SCENES[5] = {
  pal: { bg: '#3a4a55', ink: '#eef0ee' }, notes: ['gentil'],
  init() { this.mode = ''; this.sea = 1; this.pins = []; this.v = 0; this.cl = 0; this.yr = 1761; this.dial = 0; this.puffs = null; this.open = 0; },
  sun(t = G.t) { const r = Math.min(G.S * .3, Y(1) * .25), k = this.sea; return [G.W / 2 + Math.sin(t * .9) * r * .5 * k + Math.sin(t * 2.1) * r * .14 * k, Y(.4) + Math.sin(t * 1.3 + 1) * r * .28 * k, r]; },
  mk() { const r = rng(9); this.puffs = Array.from({ length: 46 }, () => ({ x: (r() * 2 - 1) * 1.15, y: (r() * 2 - 1) * .95, r: .17 + r() * .2, ox: 0, oy: 0, s: r() })).sort((a, b) => a.y - b.y); },
  draw(t) {
    if (!this.puffs) this.mk(); const g = c.createLinearGradient(0, 0, 0, Y(1)), k = this.open; g.addColorStop(0, k ? '#5f8ba0' : '#2f4b5e'); g.addColorStop(1, '#8fa6a8'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
    const [x, y, r] = this.sun(t); sunDisc(x, y, r);
    if (this.v < 1.12) { const vx = x - r * 1.12 + this.v * r * 2.24, vy = y + r * .25 - this.v * r * .2; if (hyp(vx - x, vy - y) < r + 6) disc(vx, vy, r * .035 + 2, '#231208'); }
    for (const p of this.pins) { disc(p[0], p[1], 5, RED); disc(p[0], p[1], 1.8, '#ffd9cf'); }
    if (this.cl > 0) { c.save(); const R = Math.max(r * 1.5, 150), far = (1 - this.cl) * (G.W * .5 + R * 1.8) * (this.open > 0 ? 1 : -1); for (const p of this.puffs) { p.ox *= .985; p.oy *= .985; const px = x + far * (.8 + p.s * .4) + (p.x * R + p.ox) + Math.sin(t * .15 + p.s * 9) * 10, py = y + p.y * R + p.oy, l = 74 - (p.y + 1) * 9 - p.s * 4, q = p.r * R * 1.5; disc(px, py, q, `hsl(204 9% ${l}%)`); disc(px - q * .1, py - q * .14, q * .84, `hsl(204 10% ${l + 3}%)`); } c.restore(); }
    if (this.sea > .02) {
      for (let j = 0; j < 4; j++) { c.fillStyle = ['#2b5566', '#234a5b', '#1b3f50', '#143444'][j]; c.beginPath(); c.moveTo(0, G.H); for (let i = 0; i <= 40; i++) { const u = i / 40; c.lineTo(u * G.W, Y(.9) + j * Y(1) * .035 + (1 - this.sea) * 200 + Math.sin(u * 9 + t * (1.1 - j * .15) + j * 2) * 8); } c.lineTo(G.W, G.H); c.fill(); }
      const a = Math.sin(t * 1.1) * .12, bx = G.W / 2 - G.S * .22, by = Y(.95) + Math.sin(t * 1.3) * 5 + (1 - this.sea) * 200; c.save(); c.translate(bx, by); c.rotate(a); c.fillStyle = '#4b3222'; c.beginPath(); c.moveTo(-54, -6); c.quadraticCurveTo(0, 28, 58, -8); c.lineTo(52, -2); c.quadraticCurveTo(0, 6, -50, 0); c.fill(); c.beginPath(); c.moveTo(-54, -6); c.lineTo(58, -8); c.quadraticCurveTo(30, 24, -20, 20); c.fill(); V.gentil(t, { clear: 1 }); c.restore();
      c.fillStyle = '#143444'; c.fillRect(0, Y(1) + 6 + (1 - this.sea) * 300, G.W, G.H);
    }
    if (this.sea < 1) { c.save(); c.globalAlpha = 1 - this.sea; ground('#4d4a3c'); who('gentil', G.W / 2 - G.S * .3, Y(1) - 1, 1.1, t, { clear: 1 }); c.restore(); }
    if (this.dial > 0) { c.save(); c.globalAlpha = this.dial; txt(String(Math.floor(this.yr)), G.W / 2, Y(.08), '#eef0ee', 42); c.restore(); }
  },
  move(p) {
    if (this.mode === 'year') { const y0 = Math.floor(this.yr); if (p.dx < 0) this.yr = Math.min(1769, this.yr - p.dx * .016); if (y0 !== Math.floor(this.yr)) A.tick(.8); }
    if (this.mode === 'cloud') { const [x, y, r] = this.sun(), R = Math.max(r * 1.5, 150); for (const q of this.puffs) { const dx = x + q.x * R + q.ox - p.x, dy = y + q.y * R + q.oy - p.y, d = hyp(dx, dy) || 1; if (d < 95) { const f = (95 - d) * .1; q.ox += dx / d * f + p.dx * .12; q.oy += dy / d * f + p.dy * .12; } } this.wiped = (this.wiped || 0) + hyp(p.dx, p.dy); }
  },
  up(p) { if (this.mode === 'pin' && p.tap && p.y < Y(1)) { this.pins.push([p.x, p.y]); A.pin(); } },
  async run() {
    place('1761 年 6 月 6 日 · 印度洋上', '勒讓蒂'); this.wiped = 0;
    anim(26000, k => { this.v = k * 1.15; });
    await wait(700); await say('他從法國出發，走了一年多。戰爭擋住了港口，船靠不了岸。', 4200); this.mode = 'pin'; say('金星正在走過太陽。點一下，把它的位置釘下來。');
    await until(() => this.pins.length >= 4 || this.v >= 1.14); await wait(700); this.mode = '';
    await say('船一直晃。釘下去的，沒有一點能用。', 3600); await say('下一次，在八年後。再下一次，要等一百多年。', 3800); await say('他決定不回家。', 2800);
    this.pins = []; await anim(900, k => { this.dial = k; }); this.mode = 'year'; say('往左拖，讓時間過去。', 100); await until(() => this.yr >= 1764); hush(); await until(() => this.yr >= 1769); this.mode = '';
    this.v = 0; place('1769 年 6 月 4 日 · 本地治里', '勒讓蒂'); anim(1200, k => { this.dial = 1 - k; }); await anim(1600, k => { this.sea = 1 - k; });
    await say('他蓋好了觀測台。整個五月，早晨都是晴的。', 3800); await say('今天早上，金星會走過太陽。', 2800);
    this.mode = 'cloud'; await anim(1500, k => { this.cl = k; }); this.wiped = 0;
    await until(() => this.wiped > 900 || (this.k0 = (this.k0 || 0) + G.dt) > 14); this.k0 = 0; await wait(6500);
    this.mode = ''; this.v = 2; await wait(1200); await anim(3500, k => { this.cl = 1 - k; this.open = k; }); await wait(1600);
    await say('過去了。', 3200); await wait(700); await say('那天剩下的時間，天空非常晴朗。', 4400); await say('他沒有量到。', 3600); await say('他寫：我走了將近一萬里格，好像只是為了來看一片雲。', 5600); G.m.gentil = 1; onward(6);
  }
};

/* ───────── 同一天，另外兩個地方 ───────── */
SCENES[6] = {
  pal: { bg: '#241a2c', ink: '#f3e9da' }, notes: ['pair'],
  GAP: .0166,
  init() { this.mode = ''; this.v = 0; this.join = 0; this.z = 0; this.cal = .006; },
  r() { return Math.min(G.S * .24, Y(1) * .17); },
  pos(i) { const r = this.r(), k = this.join, w = G.W < 560; const a = w ? [G.W / 2 + (i ? 1 : -1) * G.S * .25, Y(.42)] : [G.W / 2 + (i ? 1 : -1) * r * 1.35, Y(.42)]; return [lerp(a[0], G.W / 2, k), lerp(a[1], Y(.22), k), r]; },
  draw(t) {
    for (let i = 0; i < 2; i++) {
      const [x, y, r] = this.pos(i); if (!(i && this.join >= 1)) sunDisc(x, y, r); const o = (i ? 1 : -1) * this.GAP * r, y0 = y + r * .3 + o, dx = Math.sqrt(r * r - (y0 - y) ** 2), v = clamp(this.v, 0, 1);
      line(x - dx, y0, x - dx + dx * 2 * v, y0, 'rgba(70,24,8,.8)', 1.2); if (v < 1) disc(x - dx + dx * 2 * v, y0, r * .036 + 1, '#231208');
      if (i && this.join < 1) { const k = clamp(Math.min((v - .1) / .12, (.9 - v) / .12), 0, 1) * (1 - this.join); if (k > 0) { for (let q = 0; q < 16; q++) { const h = q / 15 * 2 - 1, X0 = x + Math.sin(q * 2.4 + t * .1) * r * .8 + (1 - k) * r * (q % 2 ? 1.2 : -1.2), Y0 = y + h * r * .8; disc(X0, Y0, r * .44 * k, `hsl(276 6% ${60 - h * 9}%)`); disc(X0 - 3, Y0 - 4, r * .37 * k, `hsl(276 7% ${63 - h * 9}%)`); } } }
      if (this.join < .1) txt(i ? '挪威最北 · 多雲' : '大溪地 · 晴', x, y + r + 26, '#f3e9da', 15);
    }
    if (this.z > 0) {
      c.save(); c.globalAlpha = this.z; const [x, y, r] = this.pos(0), R = G.S * .27, lx = G.W / 2, ly = Y(.7); line(x, y + r * .3, lx - R * .7, ly - R * .7, 'rgba(243,233,218,.35)', 1); line(x, y + r * .3, lx + R * .7, ly - R * .7, 'rgba(243,233,218,.35)', 1);
      const px = this.GAP * R * 34; lens(lx, ly, R, '#f8b04a', '#f3e9da', () => { line(lx - R, ly - px / 2, lx + R, ly - px / 2, '#5b2410', 5); line(lx - R, ly + px / 2, lx + R, ly + px / 2, '#5b2410', 5); const q = this.cal * R * 34; for (const s of [-1, 1]) { line(lx - R * .75, ly + s * q / 2, lx + R * .75, ly + s * q / 2, RED, 1.6); } line(lx, ly - q / 2, lx, ly + q / 2, RED, 2.4); }); c.restore();
    }
    ground('#150f1b'); who('pair', G.W / 2 - G.S * .28, Y(1) - 1, .92, t);
  },
  down() { if (this.mode === 'run') this.hold = true; }, up() { this.hold = false; },
  move(p) { if (this.mode === 'cal') { this.cal = clamp(this.cal + (p.y > Y(.7) ? 1 : -1) * p.dy * .00016, .003, .034); this.used = 1; } },
  async run() {
    place('1769 年 · 同一天', '庫克、格林、赫爾，和很多人'); this.used = 0;
    await wait(800); await say('同一天，大溪地整天沒有一片雲。', 3200); await say('挪威最北多雲。可是開頭和結尾，雲開了。', 3800); say('按著，讓金星走過去。'); this.mode = 'run'; help('手指按住不放。');
    await until(() => { if (this.hold) this.v += G.dt / 6; return this.v >= 1; }); help(); this.mode = ''; A.good();
    await say('兩個人看見的，幾乎是同一條路。', 2600); await anim(1400, k => { this.join = k; }); await say('把兩張疊起來。'); await anim(900, k => { this.z = k; });
    this.mode = 'cal'; say('這條縫有多寬？'); help('在放大鏡裡上下拖，讓紅線貼住那兩條路的正中間。', '縫越窄，太陽就越遠。');
    await commit(() => this.used && !P && Math.abs(this.cal / this.GAP - 1) < .22); help(); this.mode = ''; A.good();
    const f = this.GAP / this.cal; G.m.gap = f; G.m.sun = f * G.m.earth; const km = 149.6e6 * G.m.sun;
    await say('縫的寬，加上地球的大小，就是太陽的距離。'); await say(`走到太陽，要 ${zh(km / 16 / 365.25)}年。`, 3600);
    await say('克卜勒的那張圖，有尺了。', 3000); await say('哈雷過世，已經二十七年。', 3600); onward(7);
  }
};

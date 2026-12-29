'use strict';
/* 第七到第九幕：貝塞爾、勒維特、哈伯 */

/* ───────── 貝塞爾：哪一顆離我們近 ───────── */
SCENES[7] = {
  pal: { bg: '#0d2324', ink: '#dcebe6' }, notes: ['bessel'],
  init() { this.mode = ''; this.a = 0; this.turn = 0; this.z = 0; this.cal = .4; this.pick = null; this.seen = 0; this.out = 0; this.stars = null; this.used = 0; },
  mk() {
    const r = rng(77), L = []; let guard = 0;
    while (L.length < 34 && guard++ < 4000) { const x = r() * 1.9 - .95, y = r(); if (L.every(s => hyp(s.x - x, (s.y - y) * 1.3) > .2)) L.push({ x, y, m: 1.1 + r() * 2.2, k: 'fix', p: r() * 6 }); }
    const near = i => L.filter(s => s.k === 'fix').sort((p, q) => hyp(p.x - i[0], p.y - i[1]) - hyp(q.x - i[0], q.y - i[1]))[0];
    Object.assign(near([.42, .62]), { k: 'near', m: 2.2 }); Object.assign(near([-.6, .3]), { k: 'gone', m: 3.4 }); Object.assign(near([.7, .15]), { k: 'gone', m: 2.6 }); Object.assign(near([-.2, .75]), { k: 'pair', m: 3 }); Object.assign(near([.05, .3]), { k: 'pair', m: 2.4, p: 2 }); this.stars = L;
  },
  AMP: 9,
  shift(s) { const a = this.a, n = Math.sin(a * 3.1 + s.p) * .5; if (s.k === 'near') return [Math.cos(a) * this.AMP, Math.sin(a) * this.AMP * .5]; if (s.k === 'gone') return [a * 1.7 + n, -a * .8]; if (s.k === 'pair') return [Math.cos(a * .37 + s.p) * 9, Math.sin(a * .37 + s.p) * 7]; return [n, Math.cos(a * 2.3 + s.p) * .4]; },
  pos(s) { const d = this.shift(s); return [X(s.x) + d[0], Y(.02 + s.y * .64) + d[1]]; },
  draw(t) {
    if (!this.stars) this.mk(); const f = 1 - this.out; c.save(); c.globalAlpha = f;
    for (const s of this.stars) { const [x, y] = this.pos(s); glow(x, y, s.m * 5, '#bfe0dc', .25); disc(x, y, s.m, '#f0faf6'); if (s.k === 'near') disc(x + 6, y + 4, s.m * .75, '#ffe6c4'); if (s === this.pick) ring(x + 2, y + 2, 20, RED, 2); }
    const wx = G.W / 2, wy = Y(.86), wr = Math.min(G.S * .13, Y(1) * .1);
    if (this.z <= 0) { ring(wx, wy, wr, 'rgba(220,235,230,.4)', 1.2); disc(wx, wy, 5, '#ffd27a'); disc(wx + Math.cos(this.a) * wr, wy + Math.sin(this.a) * wr, 7, '#5aa6d6'); txt('（星的搖晃畫大了很多）', wx, wy - wr - 14, 'rgba(220,235,230,.55)', 13); txt(`第 ${Math.floor(this.a / TAU) + 1} 年`, wx + wr + 34, wy, 'rgba(220,235,230,.75)', 15); }
    if (this.z > 0) { c.save(); c.globalAlpha = f * this.z; const R = G.S * .24, lx = G.W / 2, ly = Y(1) - R - 12; this.a += G.dt * 1.4; lens(lx, ly, R, '#091718', '#dcebe6', () => { const w = R * .6; c.strokeStyle = 'rgba(240,250,246,.5)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(lx, ly, w, w * .5, 0, 0, TAU); c.stroke(); disc(lx + Math.cos(this.a) * w, ly + Math.sin(this.a) * w * .5, 6, '#f0faf6'); const q = this.cal * R; for (const s of [-1, 1]) line(lx + s * q, ly - R * .55, lx + s * q, ly + R * .55, RED, 2); line(lx - q, ly - R * .55, lx + q, ly - R * .55, RED, 2); }); c.restore(); }
    c.restore(); ground('#071516'); who('bessel', G.W / 2 - G.S * .4, Y(1) - 1, 1, t);
    if (this.out > 0) {                                      // 光走在路上
      c.save(); c.globalAlpha = this.out; const y = Y(.5), k = (t * .13) % 1; disc(X(.86), y, 5, '#f0faf6'); glow(X(.86), y, 34, '#bfe0dc', .6); line(X(.86), y, X(-.8), y, 'rgba(232,64,42,.35)', 1.4); const px = lerp(X(.86), X(-.8), k); glow(px, y, 22, '#fff3cf', .9); disc(px, y, 3, '#fff9e6'); c.restore();
    }
  },
  move(p) {
    if (this.mode === 'year' && p.sy < Y(1)) { const d = p.dx * .016; this.a = Math.max(0, this.a + d); this.turn += Math.abs(d); }
    if (this.mode === 'cal') { this.cal = clamp(this.cal + (p.x > G.W / 2 ? 1 : -1) * p.dx / (G.S * .24), .1, .95); this.used = 1; }
  },
  up(p) { if (this.mode !== 'year' || !p.tap || p.y > Y(.72)) return; let b = null, d = 26; for (const s of this.stars) { const q = this.pos(s), h = hyp(q[0] - p.x, q[1] - p.y); if (h < d) { d = h; b = s; } } if (b) { this.pick = b; A.pin(); } },
  async run() {
    place('1838 年 · 柯尼斯堡', '貝塞爾');
    await wait(800); await say('伸出一根手指。閉左眼，再閉右眼，手指會跳。', 3800); await say('地球繞太陽，一月在這頭，七月在那頭。像兩隻眼睛。', 4200);
    this.mode = 'year'; say('哪一顆星離我們近？'); help('左右拖，讓地球繞著太陽走。', '找一顆跟著一年一起搖的星，點它。', '走掉的不是，搖得比一年慢的也不是。');
    for (; ;) {
      await until(() => this.pick); const k = this.pick.k; if (k === 'near' && this.turn > 3) break;
      if (k !== 'near') A.low(); say(k === 'near' ? '再轉一圈看看。' : k === 'gone' ? '它自己在走。走了，就沒有回來。' : k === 'pair' ? '它搖得比一年慢。那不是我們在動，是它在繞別人。' : '它沒有動。太遠了。', 300); await wait(1500); this.pick = null;
    }
    help(); this.mode = ''; A.good(); await say('天鵝座 61。它跟著我們的一年，搖了一點點。', 3400); await anim(800, k => { this.z = k; });
    this.mode = 'cal'; say('它搖了多寬？'); help('左右拖，讓兩條紅線夾住它走過的寬度。'); await commit(() => this.used && !P && Math.abs(this.cal / .6 - 1) < .22); help(); this.mode = ''; A.good();
    G.m.star = .6 / this.cal; const ly = 11.4 * G.m.sun * G.m.star, yr = ly * 9.4607e12 / 16 / 365.25;
    await say(`知道太陽多遠，就知道它多遠。走路要 ${zh(yr)}年。`, 4200); await say('宇宙到現在，也才一百三十八億年。', 3400); await anim(1400, k => { this.out = k; });
    await say('走不到了。', 2400); await say('那就問光。', 2400); await say(`光從那裡出發，走 ${ly.toFixed(1)} 年，剛好走進他的眼睛。`, 4600); await say('再遠一點的星，就搖得太小，看不出來了。', 3600); onward(8);
  }
};

/* 造父變星的亮度起伏：快快亮起來，慢慢暗下去 */
function ceph(ph) { ph -= Math.floor(ph); return ph < .72 ? 1 - ph / .72 : .5 - .5 * Math.cos((ph - .72) / .28 * Math.PI); }
const DAYS = 64;
function curve(x, y, w, h, P0, P1, ink) {                        // 黑點是底片量到的，紅線是玩家的
  const r = rng(Math.round(P0 * 100)); line(x, y + h, x + w, y + h, ink, 1);
  for (let i = 0; i <= 78; i++) { const d = clamp((i + (r() - .5) * .7) * DAYS / 78, 0, DAYS); disc(x + d / DAYS * w, y + h * (.92 - .8 * (ceph(d / P0) + (r() - .5) * .08)), 2.1, ink); }
  if (P1) { c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 420; i++) { const d = i * DAYS / 420, q = y + h * (.92 - .8 * ceph(d / P1)); i ? c.lineTo(x + i / 420 * w, q) : c.moveTo(x, q); } c.stroke(); }
}

/* ───────── 勒維特 ───────── */
/* 她 1912 年那張表：週期（天）、最亮、最暗 */
const HV = [[1.25336, 14.8, 16.1], [1.6637, 14.8, 16.4], [1.762, 14.8, 16.4], [1.87502, 15.1, 16.3], [2.17352, 14.7, 15.6], [2.913, 14.4, 15.7], [3.501, 14.7, 15.9], [4.2897, 14.6, 16.1], [4.547, 14.3, 15.3], [4.9866, 14.3, 15.5], [5.311, 14.4, 15.4], [5.323, 14.3, 15.2], [6.2926, 13.8, 14.8], [6.65, 14.1, 14.8], [7.483, 14, 14.8], [8.397, 13.9, 15.2], [10.336, 13.6, 14.7], [11.645, 13.4, 14.6], [12.417, 13.8, 14.8], [13.08, 13.4, 14.4], [13.47, 13.4, 14.3], [16.75, 13, 14.6], [31.94, 12.2, 14.1], [65.8, 11.4, 12.8], [127, 11.2, 12.1]].map(a => ({ P: a[0], l: Math.log10(a[0]), m: (a[1] + a[2]) / 2 }));
const FIT = (() => { const n = HV.length, sx = HV.reduce((s, a) => s + a.l, 0) / n, sy = HV.reduce((s, a) => s + a.m, 0) / n; const b = HV.reduce((s, a) => s + (a.l - sx) * (a.m - sy), 0) / HV.reduce((s, a) => s + (a.l - sx) ** 2, 0); return { b, a: sy - b * sx }; })();
SCENES[8] = {
  pal: { bg: '#d6ddd8', ink: '#eef2ee', top: '#22302c' }, notes: ['leavitt'],
  init() { this.mode = ''; this.found = 0; this.board = 0; this.pts = []; this.cur = null; this.P1 = 13; this.strip = 0; this.flip = 0; this.fl = false; this.h = [15.9, 13]; this.ln = 0; this.guess = null; this.odd = null; this.sp = null; this.used = 0; },
  mk() {
    const r = rng(1908); this.sp = []; const n = 210;
    for (let i = 0; i < n; i++) { const g = i < 130, a = r() * TAU, d = Math.sqrt(-2 * Math.log(1 - r() * .98)) * .24; const x = g ? Math.cos(a) * d * 1.25 : r() * 2 - 1, y = g ? .45 + Math.sin(a) * d * .8 : r(); this.sp.push({ x: clamp(x, -.98, .98), y: clamp(y, 0, 1), s: .7 + r() * r() * 2.6 }); }
    const w = [[-.45, .3], [.35, .2], [.1, .55], [-.2, .78], [.55, .65]]; for (const [x, y] of w) { this.sp = this.sp.filter(s => hyp(s.x - x, (s.y - y) * 1.4) > .07); this.sp.push({ x, y, s: 1.5, v: w.findIndex(q => q[0] === x) % 2 + 1, got: false }); }
  },
  box() { const w = G.S * .84; return { x: G.W / 2 - w / 2, y: Y(.04), w, h: Y(.6) - Y(.04) }; },
  bx(l) { const b = this.box(); return b.x + (l + .1) / 2.35 * b.w; }, by(m) { const b = this.box(); return b.y + (m - 11.2) / 5.1 * b.h; },
  draw(t) {
    if (!this.sp) this.mk(); const ink = '#1b2522'; const g = c.createRadialGradient(G.W / 2, Y(.4), 20, G.W / 2, Y(.4), Math.max(G.W, G.H) * .7); g.addColorStop(0, '#eaf0eb'); g.addColorStop(1, '#bcc7c1'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
    this.flip += G.dt; if (this.flip > .85) { this.flip = 0; this.fl = !this.fl; if (this.mode === 'blink') A.tick(this.fl ? 1.2 : .9); }
    const pa = 1 - this.board * .93;
    c.save(); c.globalAlpha = pa; if (this.board < 1) { c.strokeStyle = 'rgba(27,37,34,.35)'; c.lineWidth = 1; c.strokeRect(X(-1), Y(-.02), G.S, Y(.88) - Y(-.02)); txt(this.fl ? '底片 甲' : '底片 乙', X(1) - 34, Y(.88) + 14, ink, 13); }
    for (const s of this.sp) { const x = X(s.x * .96), y = Y(s.y * .85); let r = s.s; if (s.v) r = (s.v === 1) === this.fl ? 3.9 : 1.5; disc(x, y, r, ink); if (s.got) ring(x, y, 12, RED, 2); } c.restore();
    if (this.board > 0) {
      c.save(); c.globalAlpha = this.board; const b = this.box(); line(b.x, b.y, b.x, b.y + b.h, ink, 1.4); line(b.x, b.y + b.h, b.x + b.w, b.y + b.h, ink, 1.4); if (LANG === 'zh') { txt('亮', b.x - 13, b.y + 8, ink, 15); txt('暗', b.x - 13, b.y + b.h - 8, ink, 15); } else { txt('亮', b.x + 7, b.y + 8, ink, 15, 'left'); txt('暗', b.x - 5, b.y + b.h - 8, ink, 14, 'right'); } txt('快', b.x + 10, b.y + b.h + 15, ink, 15); txt('慢', b.x + b.w - 8, b.y + b.h + 15, ink, 15);
      for (const p of this.pts) { p.k = Math.min(1, (p.k || 0) + G.dt * 1.6); const e = ease(p.k); c.globalAlpha = this.board * (p.out ? .25 : 1); disc(this.bx(p.l), lerp(b.y - 30, this.by(p.m), e), 4, ink); } c.globalAlpha = this.board;
      if (this.cur) { const y = this.by(this.cur.m), x = this.guess != null ? this.bx(this.guess) : this.bx(Math.log10(this.P1)); line(b.x, y, b.x + b.w, y, 'rgba(27,37,34,.25)', 1, [3, 5]); disc(x, y, 6.5, RED); }
      if (this.odd && !this.odd.out) disc(this.bx(this.odd.l), this.by(this.odd.m), 4, ink);
      if (this.ln > 0) { const x0 = this.bx(0), x1 = this.bx(2.15), y0 = this.by(this.h[0]), y1 = this.by(this.h[1]); c.globalAlpha = this.ln; line(x0, y0, x1, y1, RED, 2.4); if (this.mode === 'line') { disc(x0, y0, 9, RED); disc(x1, y1, 9, RED); } }
      if (this.strip > 0 && this.cur) { c.globalAlpha = this.strip; curve(b.x, Y(.71), b.w, Y(.88) - Y(.71), this.cur.P, this.guess == null ? this.P1 : 0, ink); }
      c.restore();
    }
    ground('#33443e'); who('leavitt', G.W / 2 - G.S * .42, Y(1) - 1, 1, t);
  },
  down(p) { if (this.mode === 'line') this.gr = p.x < G.W / 2 ? 0 : 1; },
  move(p) {
    if (this.mode === 'fit') { const q = this.P1; this.P1 = clamp(this.P1 * Math.exp(p.dx * .0045), 1.2, 80); this.used = 1; if (Math.floor(Math.log(q) * 9) !== Math.floor(Math.log(this.P1) * 9)) A.tick(.7); }
    if (this.mode === 'guess') { const b = this.box(); this.guess = clamp((p.x - b.x) / b.w * 2.35 - .1, -.05, 2.2); this.used = 1; }
    if (this.mode === 'line') { const b = this.box(); this.h[this.gr] = clamp(this.h[this.gr] + p.dy / b.h * 5.1, 10.5, 17); this.used = 1; }
  },
  up(p) {
    if (!p.tap) return;
    if (this.mode === 'blink') { for (const s of this.sp) if (s.v && !s.got && hyp(X(s.x * .96) - p.x, Y(s.y * .85) - p.y) < 22) { s.got = true; this.found++; A.good(); return; } if (p.y < Y(.9)) A.low(); }
    if (this.mode === 'odd' && hyp(this.bx(this.odd.l) - p.x, this.by(this.odd.m) - p.y) < 26) { this.odd.hit = true; A.good(); }
  },
  async fitOne(P0) {
    this.cur = HV.find(a => a.P === P0); this.P1 = 13; this.guess = null; await anim(500, k => { this.strip = k; }); this.used = 0; this.mode = 'fit';
    await until(() => this.used && !P && Math.abs(Math.log(this.P1 / P0)) < .022); this.mode = ''; this.P1 = P0; A.good(); await wait(900); this.pts.push({ ...this.cur, k: 1 }); await anim(350, k => { this.strip = 1 - k; }); this.cur = null;
  },
  async run() {
    place('1908 到 1912 年 · 哈佛天文台', '勒維特');
    await wait(800); await say('望遠鏡不歸她用。她的工作，是看別人拍回來的玻璃底片。', 4200); this.mode = 'blink'; say('同一片天，兩個晚上。有五顆不一樣。'); help('兩張底片會自己輪流換。找會變大變小的黑點，點它。');
    await until(() => this.found >= 5); help(); this.mode = ''; await say('這種星會一明一暗，像在呼吸。她找出了兩千多顆。', 3600);
    await anim(1200, k => { this.board = k; }); say('這是其中一顆，兩個月的明暗。把紅線拉到跟它同一個節奏。'); help('左右拖，把紅線拉長或壓緊。', '讓每一個尖端都疊在一起。');
    await this.fitOne(4.547); say('再一顆，亮一點的。'); await this.fitOne(10.336); say('再一顆。'); await this.fitOne(6.65); help();
    await say('下一顆更亮，還沒有人量過它的節奏。', 3000);
    for (const [i, P0] of [[0, 31.94], [1, 1.25336], [2, 65.8]]) {
      this.cur = HV.find(a => a.P === P0); this.guess = .8; this.used = 0; this.mode = 'guess'; say(i ? '再一顆。它會落在哪裡？' : '先猜。它會落在哪裡？'); help('左右拖紅點。', '看前面三顆排成什麼樣子。');
      await commit(() => this.used && !P); help(); this.mode = ''; const g = this.guess; await anim(900, k => { this.strip = k; }); await wait(700); await anim(900, k => { this.guess = lerp(g, this.cur.l, k); }); this.pts.push({ ...this.cur, k: 1 }); await wait(500); await anim(300, k => { this.strip = 1 - k; }); this.cur = null; this.guess = null;
      if (Math.abs(g - HV.find(a => a.P === P0).l) < .24) { A.good(); await say('還沒看，你就知道了。', 2800); break; } await say('差了一些。越亮的，跳得越慢。', 2800);
    }
    for (const a of HV) if (!this.pts.some(p => p.P === a.P)) { this.pts.push({ ...a, k: 0 }); A.tick(1 + a.l); await wait(120); }
    this.odd = { l: .62, m: 12.0 }; await wait(900); this.mode = 'odd'; say('有一顆不在這片雲裡。是哪一顆？'); help('點那顆不合群的。'); await until(() => this.odd.hit); help(); this.mode = ''; this.odd.out = true;
    await say('它看起來亮，只是因為離我們近。', 3000); await say('其他的都在同一片雲裡，離我們一樣遠。所以誰看起來亮，誰就真的亮。', 5200);
    this.h = [14.9, 13.4]; this.used = 0; await anim(700, k => { this.ln = k; }); this.mode = 'line'; say('把這條線畫出來。'); help('拖線的兩端，讓它穿過所有的點。');
    const e0 = FIT.a, e1 = FIT.a + FIT.b * 2.15; await commit(() => this.used && !P && Math.abs(this.h[0] - e0) < .42 && Math.abs(this.h[1] - e1) < .5); help(); this.mode = ''; A.good();
    const at = l => lerp(this.h[0], this.h[1], l / 2.15), l0 = Math.log10(31.415); G.m.pl = Math.pow(10, (FIT.a + FIT.b * l0 - at(l0)) / 5);
    await say('看它跳得多慢，就知道它其實有多亮。', 3600); await say('從此，天上每一顆這樣的星，都是一把尺。', 3800); await say('可是拿著這把尺去量宇宙的人，不是她。', 4200); onward(9);
  }
};

/* ───────── 哈伯 ───────── */
const GAL = {};
function galaxy(x, y, r, rot, tilt, a = 1, neg = false) {
  const k = neg ? 'n' : 'p'; if (!GAL[k]) {
    const v = document.createElement('canvas'), N = 760; v.width = v.height = N; const q = v.getContext('2d'), R = rng(31415), m = N / 2;
    const col = neg ? (h, l) => `rgba(30,38,36,${l})` : (h, l) => `hsla(${h},70%,82%,${l})`;
    for (let i = 0; i < 16; i++) { const g = q.createRadialGradient(m, m, 0, m, m, m * (.1 + i * .055)); g.addColorStop(0, neg ? 'rgba(28,36,34,.13)' : i < 5 ? 'rgba(255,232,190,.22)' : 'rgba(170,190,240,.07)'); g.addColorStop(1, 'rgba(120,130,180,0)'); q.fillStyle = g; q.fillRect(0, 0, N, N); }
    for (let i = 0; i < 9000; i++) { const u = Math.pow(R(), .62), arm = (i % 2) * Math.PI, th = arm + u * 7.6 + (R() + R() + R() - 1.5) * .62, d = u * m * .95 * (1 + (R() - .5) * .1); q.fillStyle = col(u < .3 ? 38 : R() < .06 ? 345 : 215, (neg ? .12 + R() * .5 : .25 + R() * .75) * (1 - u * .5)); const s = R() < .03 ? 2.1 : .5 + R() * .9; q.fillRect(m + Math.cos(th) * d, m + Math.sin(th) * d, s, s); }
    GAL[k] = v;
  }
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(1, tilt); c.drawImage(GAL[k], -r, -r, r * 2, r * 2); c.restore();
}
SCENES[9] = {
  pal: { bg: '#c3c9c6', ink: '#edeee9', top: '#22302c' }, notes: ['hubble'],
  init() { this.mode = ''; this.f = 0; this.n = 0; this.v = 0; this.strip = 0; this.P1 = 13; this.used = 0; this.fly = 0; this.L = 3; this.big = 0; this.st = null; this.hit = null; this.lz = 1; this.vel = 0; this.bt = 0; },
  M: [[-.36, .3], [.5, .5], [.2, .2]],
  mp(i) { return [X(this.M[i][0]), Y(.02 + this.M[i][1] * .95)]; },
  rad(L) { return clamp((G.S * .2) - (L - 3) * 5 * G.S * .0108, 1, 400); },
  base() { return (G.m.sun || 1) * (G.m.star || 1) * (G.m.pl || 1); },
  draw(t) {
    const ink = '#1b2522'; this.f += G.dt; const w = Math.floor(this.f / 1) % 3;
    if (this.fly < 1) {
      const g = c.createRadialGradient(G.W / 2, Y(.4), 20, G.W / 2, Y(.4), Math.max(G.W, G.H) * .7); g.addColorStop(0, '#d9dfdb'); g.addColorStop(1, '#a9b2ae'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      const r = rng(923); for (let i = 0; i < 260; i++) disc(r() * G.W, r() * Y(1), .5 + r() * r() * 2, 'rgba(27,37,34,.75)');
      galaxy(G.W / 2, Y(.42), G.S * .72, -.62, .3, .95, true);
      for (let i = 0; i < 3; i++) { const [x, y] = this.mp(i), s = i === 1 ? [1.8, 4, 2.8][w] : i === 0 ? [0, 3.4, 0][w] : [0, 0, 3.4][w]; disc(x, y, 9, 'rgba(217,223,219,.6)'); if (s) disc(x, y, s, ink); const dim = this.v > 0 && i !== 1 ? .3 : 1; c.save(); c.globalAlpha = dim; line(x - 15, y - 7, x - 15, y + 7, ink, 1.6); line(x + 15, y - 7, x + 15, y + 7, ink, 1.6); if (i !== 1 || this.v < .3) txt('N', x + 27, y - 12, ink, 17); c.restore(); }
      if (this.v > 0) { const [x, y] = this.mp(1), k = clamp(this.v * 2, 0, 1); txt('N', x + 27, y - 12, ink, 17); line(x + 17, y - 22, x + 17 + 20 * k, y - 22 + 20 * k, RED, 2); line(x + 37, y - 22, x + 37 - 20 * k, y - 22 + 20 * k, RED, 2); c.save(); c.globalAlpha = clamp(this.v * 2 - 1, 0, 1); c.translate(Math.min(x + 4, G.W - 78), y + 32); c.rotate(-.08); txt('VAR!', 0, 0, RED, 27, 'left'); c.restore(); }
      if (this.strip > 0) { c.save(); c.globalAlpha = this.strip; const b = G.S * .92, x = G.W / 2 - b / 2; c.fillStyle = 'rgba(226,231,228,.94)'; c.fillRect(x - 6, Y(.68), b + 12, Y(.93) - Y(.68)); curve(x + 6, Y(.71), b - 12, Y(.9) - Y(.71), 31.415, this.P1, ink); c.restore(); }
      if (this.mode === 'blink') txt(['1923.8 · 甲', '1923.8 · 乙', '1923.8 · 丙'][w].slice(9), X(1) - 14, Y(.96), ink, 15);
    }
    if (this.fly > 0) {
      c.save(); c.globalAlpha = this.fly; c.fillStyle = '#05070f'; c.fillRect(0, 0, G.W, G.H);
      if (!this.st) { const r = rng(5); this.st = Array.from({ length: 340 }, () => ({ a: r() * TAU, z: r(), s: .5 + r() * 1.6, h: r() })); }
      this.vel = lerp(this.vel, 0, .08); const cx = G.W / 2, cy = Y(.62), dens = clamp(1 - (this.L - 4.5) / .6, 0, 1), D = Math.max(G.W, G.H) * .75;
      if (dens > 0) for (const s of this.st) { s.z -= (this.vel * .5 + .0004); if (s.z < 0) s.z += 1; if (s.z > 1) s.z -= 1; const r = Math.pow(s.z, 2.2) * D; c.globalAlpha = this.fly * dens * clamp(s.z * 2, 0, 1); disc(cx + Math.cos(s.a) * r, cy + Math.sin(s.a) * r, s.s * (.4 + s.z), s.h > .7 ? '#ffe0b8' : '#d5e0ff'); }
      c.globalAlpha = this.fly; const mw = G.S * .95 * Math.pow(10, 4.85 - this.L); if (this.L > 4.45) galaxy(cx, lerp(cy, Y(.9), clamp(this.L - 5, 0, 1)), Math.max(3, mw), .25, .42, clamp((this.L - 4.45) * 3, 0, 1));
      if (this.big > 0) { galaxy(G.W / 2, Y(.4), G.S * lerp(.05, .82, this.big), -.62 + (t - this.bt) * .004, .34, 1); glow(G.W / 2, Y(.4), G.S * .2 * this.big, '#ffe9c4', .55); }
      if (this.lz > 0) {
        c.globalAlpha = this.fly * this.lz; const R = G.S * .235, x = G.W / 2, y = Y(.02) + R; lens(x, y, R, '#0b1122', 'rgba(237,238,233,.6)', () => { const r = this.rad(this.L); glow(x, y, r * 1.8 + 6, '#ffe9b8', .5); disc(x, y, r, '#fff4d6'); ring(x, y, this.rad(6.398), RED, 2); });
        txt(`${zh(this.base() * Math.pow(10, this.L))}光年`, x, y + R + 24, '#edeee9', 20);
      } c.restore();
    }
    ground(this.fly > .5 ? '#02040a' : '#39433f'); if (this.fly < .5) who('hubble', G.W / 2 - G.S * .4, Y(1) - 1, 1, t);
  },
  move(p) {
    if (this.mode === 'fit') { const q = this.P1; this.P1 = clamp(this.P1 * Math.exp(p.dx * .0045), 1.2, 80); this.used = 1; if (Math.floor(Math.log(q) * 9) !== Math.floor(Math.log(this.P1) * 9)) A.tick(.7); }
    if (this.mode === 'fly') { const d = -p.dy * (this.L > 6.1 ? .0013 : .0024); const n = clamp(this.L + d, 3, 6.9); this.vel += (n - this.L) * .5; this.L = n; }
  },
  up(p) { if (this.mode === 'blink' && p.tap) for (let i = 0; i < 3; i++) { const q = this.mp(i); if (hyp(q[0] - p.x, q[1] - p.y) < 34) this.hit = i; } },
  async run() {
    place('1923 年 10 月 · 威爾遜山', '哈伯');
    await wait(900); await say('一開始抬頭看見的，就是這一團。', 3400); await say('有人說它是銀河裡的一團氣。有人說，它是另一個銀河。', 4200); await say('他圈了三顆，寫上 N。新星，亮一次就不見了。', 3800);
    this.mode = 'blink'; say('三個晚上。有一顆，不是新星。'); help('底片會自己輪流換。', '新星只出現一次。哪一顆每一晚都在？點它。');
    for (; ;) { await until(() => this.hit != null); if (this.hit === 1) break; A.low(); this.hit = null; say('它只出現了一晚。', 200); }
    help(); this.mode = ''; await anim(1600, k => { this.v = k; }); A.good(); await say('是會呼吸的那一種。', 2800); await anim(700, k => { this.strip = k; }); this.mode = 'fit'; say('找出它的節奏。'); help('左右拖，把紅線拉長或壓緊。');
    await until(() => this.used && !P && Math.abs(Math.log(this.P1 / 31.415)) < .022); help(); this.mode = ''; this.P1 = 31.415; A.good();
    await say('三十一天。非常慢。', 2800); await say('她的線說：跳得這麼慢，它其實比太陽亮幾千倍。', 4200); await say('可是在底片上，它只是勉強看得見的一點。', 3600);
    A.only({ hubble: .7, gentil: 0 }, 3); await anim(1800, k => { this.fly = k; }); document.body.style.setProperty('--top', '#edeee9'); this.mode = 'fly'; say('要把這盞燈推到多遠，才會變得那麼暗？'); help('往上推，把燈推遠。', '讓燈縮到跟紅圈一樣大。', '不用怕太遠。');
    let s = 0; const talk = async () => { await until(() => this.L > 4.55); if (this.mode === 'fly') say('這裡是銀河的邊。'); await until(() => this.L > 5.15); if (this.mode === 'fly') say('出來了。燈還是太亮。'); await until(() => this.L > 5.7); if (this.mode === 'fly') say('還是太亮。'); s = 1; }; talk();
    await commit(() => !P && s && Math.abs(this.rad(this.L) - this.rad(6.398)) < 2.1); help(); this.mode = '';
    G.m.match = Math.pow(10, this.L - 6.398); G.m.gal = this.base() * G.m.match; save(); hush(); await anim(900, k => { this.lz = 1 - k; });
    A.only({ hubble: 1, leavitt: .3 }, 3); this.bt = G.t; await anim(4200, k => { this.big = k; }); await wait(700);
    await say('它不在銀河裡。', 3400); await say('它是另一個銀河。', 5200); await say(`你量到的：${zh(G.m.gal * 2.5e6)}光年。`, 3800); await say('他當年算出九十萬。差了很多，但方向是對的。後來的人接著改。', 4800); await say('現在量到的，是兩百五十萬。', 3400); onward(10);
  }
};

'use strict';
/* 最後一幕：所有人在同一個畫面裡，各自做著自己那一段 */
const CREW = [
  { k: 'stick', n: '埃拉托斯特尼', y: '西元前 240', s: '用一根棍子的影子，量出地球。', e: 'earth', g: '#f2d58a' },
  { k: 'coin', n: '喜帕恰斯', y: '西元前 150', s: '用地球的影子，量出月亮。', e: 'moon', g: '#8d9bea' },
  { k: 'tycho', n: '第谷', y: '1546–1601', s: '沒有望遠鏡，記了二十幾年火星。', g: '#e08a5c' },
  { k: 'kepler', n: '克卜勒', y: '1571–1630', s: '相信第谷沒有量錯，放棄了圓。', g: '#ffc46a' },
  { k: 'halley', n: '哈雷', y: '1656–1742', s: '把辦法寫給他見不到的人。', g: '#8fc6a6' },
  { k: 'gentil', n: '勒讓蒂', y: '1725–1792', s: '等了八年。那天早上，有雲。', g: '#9fb2c0' },
  { k: 'pair', n: '庫克、格林、赫爾', y: '1769', s: '站在地球的兩頭，量出太陽。', e: 'sun', g: '#f2a24a' },
  { k: 'bessel', n: '貝塞爾', y: '1784–1846', s: '看見一顆星，跟著我們的一年搖。', e: 'star', g: '#7fd0c4' },
  { k: 'leavitt', n: '勒維特', y: '1868–1921', s: '在別人的底片上，找到量宇宙的尺。', e: 'pl', g: '#eaf2ec' },
  { k: 'hubble', n: '哈伯', y: '1889–1953', s: '拿她的尺，量到了銀河外面。', e: 'gal', g: '#cdb98e' }
];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
SCENES[10] = {
  pal: { bg: '#0b1423', ink: '#e3e8f1' }, notes: [],
  init() { this.on = 0; this.lit = CREW.map(() => 0); this.th = 0; this.slot = 0; this.sel = null; this.sm = .6; this.ready = 0; this.mine = 0; this.past = G.you.slice(-3); },
  size() { },
  oy() { return Y(.07) - Y(.34); },
  star() { const p = skyAt(...M31); return [p[0], p[1] + this.oy()]; },
  /* 每個人站的地方：由下往上，左右交錯 */
  spot(i) {
    const n = CREW.length + 1.35, h = Y(.985) - Y(.2), wide = G.W > 700 ? .8 : .56, side = i % 2 ? 1 : -1;
    return [G.W / 2 + side * G.S * wide * (.5 + .1 * Math.sin(i * 2.3)) - (G.W > 700 ? 0 : 4), Y(.985) - h * i / n];
  },
  sc() { return clamp((Y(1) - Y(.2)) / 560, .62, 1.05) * (G.W < 380 ? .98 : 1.14); },
  draw(t) {
    const g = c.createLinearGradient(0, 0, 0, Y(1)); g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1b3049'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
    nightSky(t, .8, this.oy()); const m = this.star(); smudge(m[0], m[1], 1.15, this.sm + Math.sin(t) * .06); ground('#070d17');
    // 紅線
    const pts = CREW.map((_, i) => this.spot(i)); const ys = this.past.length + (this.slot ? 1 : 0), last = pts[pts.length - 1];
    const mineAt = j => { const k = ys < 2 ? .55 : (j + .45) / (ys - .1), s = this.sc(); return [lerp(last[0], m[0], .35 + k * .65) + (ys < 2 ? .03 : j % 2 ? .1 : -.17) * G.S, lerp(last[1] - 34 * s, m[1] + 40 * s, k)]; };
    this.mineAt = mineAt; const all = [...pts]; for (let j = 0; j < ys; j++) all.push(mineAt(j)); all.push(m);
    if (this.th > 0) {
      c.strokeStyle = RED; c.lineWidth = 1.6; const N = all.length - 1, u = this.th * N; c.beginPath(); c.moveTo(G.W * -.02, Y(1)); c.lineTo(all[0][0], all[0][1] + 2);
      for (let i = 0; i < Math.min(N, u); i++) { const a = all[i], b = all[i + 1], k = Math.min(1, u - i); for (let q = 1; q <= 14; q++) { const s = q / 14 * k, x = lerp(a[0], b[0], s * s * (3 - 2 * s)), y = lerp(a[1], b[1], s) + Math.sin(s * Math.PI) * 9; c.lineTo(x, y + 2); } } c.stroke();
    }
    const s = this.sc();
    CREW.forEach((p, i) => { const k = this.lit[i]; if (k <= 0) return; const [x, y] = pts[i], hot = this.sel === i; c.save(); c.globalAlpha = k; glow(x + (i % 2 ? -8 : 8) * s, y - 26 * s, (hot ? 78 : 62) * s, p.g, hot ? .5 : .3); c.fillStyle = '#0a1423'; c.beginPath(); c.ellipse(x + (i % 2 ? -8 : 8) * s, y + 1, 44 * s, 5.5 * s, 0, 0, TAU); c.fill(); who(p.k, x, y, s, t + i * 1.7, {}, i % 2 === 1); c.restore(); });
    for (let j = 0; j < ys; j++) { const [x, y] = mineAt(j), now = this.slot && j === ys - 1, age = ys - 1 - j, a = now ? this.mine : Math.max(.3, 1 - age * .17), z = s * lerp(.62, .72, 1 - age / 6); if (a <= 0) continue; c.save(); c.globalAlpha = a; if (this.sel === 'y' + j) glow(x, y - 24 * z, 60, '#dfe5ee', .4); if (age > 0) { c.globalAlpha = a * .75; who('you', x, y, z, t + j, { hand: [10.4, -54] }); c.globalAlpha = a * .22; who('you', x - age * .9, y, z, t + j, { hand: [10.4, -54] }); who('you', x + age * .9, y, z, t + j, { hand: [10.4, -54] }); } else who('you', x, y, z, t + j, { hand: [10.4, -54] }); c.restore(); }
    if (this.slot && this.mine <= 0) { const [x, y] = mineAt(ys - 1); ring(x, y - 20 * s, 15 + Math.sin(t * 2.4) * 3, RED, 1.6); }
  },
  up(p) {
    if (!p.tap || !this.ready) return; let b = null, d = 44; const s = this.sc();
    CREW.forEach((q, i) => { const [x, y] = this.spot(i), h = hyp(x - p.x, y - 28 * s - p.y); if (h < d) { d = h; b = i; } });
    this.past.concat(this.slot && this.mine ? [G.you[G.you.length - 1]] : []).forEach((q, j) => { const [x, y] = this.mineAt(j), h = hyp(x - p.x, y - 20 * s - p.y); if (h < d) { d = h; b = 'y' + j; } });
    this.sel = b; if (b == null) { hush(); place(); return; } A.pin();
    if (typeof b === 'number') { const q = CREW[b], e = q.e && G.m[q.e]; place(q.y, q.n); say(q.s + (e ? `\n你替${b === 6 ? '他們' : b === 8 ? '她' : '他'}量的這一段，${off(q.k === 'pair' ? G.m.gap || e : e)}。` : '')); }
    else { const q = this.past.concat(G.you.slice(-1))[+b.slice(1)] || {}; place(q.d || '', '你'); say(q.text || '沒有留話。只是把線接過來。'); }
  },
  async run() {
    await wait(1200); const back = G.done;
    if (back) { this.lit = CREW.map(() => 1); await anim(2600, k => { this.th = k; }); A.all(4); }
    else {
      const want = {}; for (let i = 0; i < CREW.length; i++) { const k0 = this.th, k1 = (i + 1) / (CREW.length + 1); want[CREW[i].k] = CREW[i].k === 'gentil' ? 1.6 : 1; A.only({ ...want }, 1.5); await anim(i === 5 ? 1700 : 1000, k => { this.lit[i] = k; this.th = lerp(k0, k1, k); }); }
      await anim(2200, k => { this.th = lerp(CREW.length / (CREW.length + 1), 1, k); this.sm = .6 + k * .4; }); A.all(3); await wait(2600);
      await say('他們大多沒有見過面。', 4200); await say('每個人都只量了一段，然後停下來。', 4600); await say('沒有量到的那個人，也在線上。', 5000); await say('把線往前推的，一直是下一個人。', 5200);
    }
    this.ready = 1;
    if (!back || !G.you.length || G.you[G.you.length - 1].d !== today()) {
      this.slot = 1; await say(back ? '今天，也接一段？' : '線還沒有到頭。', 2600); const v = await leave(); this.past = G.you.slice(-3); G.you.push({ d: today(), text: v }); G.done = true; save();
      say(''); A.good(); await anim(1800, k => { this.mine = k; }); await wait(900);
      if (!back) { await say('我也只做到這裡。', 4200); await say('接下來是你。', 5200); $('sig').classList.add('on'); }
    }
    await wait(1200); if (this.sel == null) say('（點一個人，看他留下什麼）', 0); $('again').classList.add('on');
  }
};
function leave() {
  const f = $('leave'), i = $('line'); f.classList.add('on'); i.value = '';
  return new Promise(r => { const done = v => { f.classList.remove('on'); i.blur(); r(v.trim().slice(0, 60)); }; f.onsubmit = e => { e.preventDefault(); done(i.value); }; $('none').onclick = () => done(''); });
}

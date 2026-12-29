'use strict';
/* 人。原點在腳底，站著大約 60 高。每個人都在做自己那件事，一直做。 */
const SKIN = '#c98f6b';
function limb(a, b, col, w, bend = 3) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + bend;
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx, my, b[0], b[1]); c.stroke();
}
/* o: col 衣色, dk 暗面, hair, kind robe|coat|skirt|suit, sit, lean, up 抬頭, R/L 手的位置, hat */
function fig(o) {
  const lean = o.lean || 0, sit = o.sit ? 1 : 0, dy = sit ? 13 : 0;
  const sh = [lean, -43 + dy], hd = [lean + (o.up ? -1.5 : 1.5) + (o.look || 0), -53.5 + dy], col = o.col, dk = o.dk;
  if (o.L) { limb([sh[0] - 1, sh[1] + 2], o.L, dk, 4); disc(o.L[0], o.L[1], 1.9, SKIN); }
  if (sit) {
    c.fillStyle = dk; c.beginPath(); c.moveTo(-6, -20); c.quadraticCurveTo(8, -22, 13, -18); c.lineTo(o.kind === 'skirt' ? 17 : 14, -1); c.lineTo(o.kind === 'skirt' ? 5 : 8, -1); c.lineTo(6, -11); c.lineTo(-6, -11); c.fill();
    disc(13, -1.4, 2, '#2a211c');
  } else if (o.kind === 'suit') {
    line(-2.5, -24, -3.5, -1, dk, 5); line(2.5, -24, 3.5, -1, dk, 5); line(-3.5, -1, -.5, -1, '#241c18', 3); line(3.5, -1, 7, -1, '#241c18', 3);
  } else {
    const hem = o.kind === 'skirt' ? 11 : o.kind === 'robe' ? 8.5 : 6.5, top = o.kind === 'coat' ? -14 : 0;
    if (o.kind === 'coat') { line(-2, -16, -2.6, -1, '#d9d2c2', 3.6); line(2.4, -16, 3, -1, '#d9d2c2', 3.6); line(-3, 0, 0, 0, '#241c18', 3); line(3, 0, 6, 0, '#241c18', 3); }
    c.fillStyle = col; c.beginPath(); c.moveTo(lean - 4, -30); c.quadraticCurveTo(-hem * .8, -16, -hem, top); c.lineTo(hem, top); c.quadraticCurveTo(hem * .7, -16, lean + 4.5, -30); c.fill();
    c.fillStyle = dk; c.beginPath(); c.moveTo(lean + 1, -30); c.quadraticCurveTo(hem * .2, -14, hem * .3, top); c.lineTo(hem, top); c.quadraticCurveTo(hem * .7, -16, lean + 4.5, -30); c.fill();
  }
  // 身體
  c.fillStyle = col; c.beginPath(); c.moveTo(sh[0] - 6, sh[1] + 1); c.quadraticCurveTo(sh[0], sh[1] - 4, sh[0] + 6, sh[1] + 1); c.lineTo(5, -20 + (sit ? 2 : -3)); c.lineTo(-5.5, -20 + (sit ? 2 : -3)); c.fill();
  c.fillStyle = dk; c.beginPath(); c.moveTo(sh[0] + 2, sh[1] - 1); c.lineTo(sh[0] + 6, sh[1] + 1); c.lineTo(5, -20 + (sit ? 2 : -3)); c.lineTo(1.5, -20 + (sit ? 2 : -3)); c.fill();
  // 頭
  line(sh[0], sh[1] - 1, hd[0], hd[1] + 3, SKIN, 3.4);
  disc(hd[0], hd[1], 5.2, SKIN);
  const h = o.hair || '#2b211b'; c.fillStyle = h;
  c.beginPath(); c.arc(hd[0] - .6, hd[1] - .8, 5.7, Math.PI * (o.up ? .55 : .75), Math.PI * (o.up ? 1.6 : 1.95)); c.quadraticCurveTo(hd[0] - 1, hd[1] - 1.5, hd[0] - 4, hd[1] + 2.5); c.fill();
  if (o.hat === 'beard') { c.beginPath(); c.moveTo(hd[0] - 1, hd[1] + 2); c.quadraticCurveTo(hd[0] + 3.5, hd[1] + 9, hd[0] + 5, hd[1] + 1.5); c.fill(); }
  if (o.hat === 'ruff') { c.fillStyle = '#efe9dc'; c.beginPath(); c.ellipse(sh[0] + .5, sh[1] - 2.5, 7.4, 2.7, 0, 0, TAU); c.fill(); c.fillStyle = h; c.fillRect(hd[0] + 1.5, hd[1] + 2, 5.5, 1.6); }
  if (o.hat === 'wig') { disc(hd[0] - 4.6, hd[1] + 2, 3.4, h); disc(hd[0] - 5, hd[1] + 6.5, 3.2, h); disc(hd[0] - 4, hd[1] + 10.5, 2.7, h); }
  if (o.hat === 'bun') { disc(hd[0] - 5, hd[1] - 4.4, 3, h); }
  if (o.hat === 'tail') { limb([hd[0] - 4, hd[1] + 1], [hd[0] - 6, hd[1] + 11], h, 3, 0); }
  if (o.R) { limb([sh[0] + 1, sh[1] + 2.5], o.R, col, 4.4); disc(o.R[0], o.R[1], 2, SKIN); }
}
function chair(col) { line(-8, -13, 7, -13, col, 3); line(-8, -34, -8, 0, col, 2.4); line(6, -13, 6, 0, col, 2.4); }
function desk(x, col) { line(x, -24, x + 32, -24, col, 3); line(x + 4, -24, x + 4, 0, col, 2.4); line(x + 28, -24, x + 28, 0, col, 2.4); }
function candle(x, y, t, lit = 1) { line(x, y, x, y - 8, '#eee4c8', 2.6); if (lit > 0) { const f = Math.sin(t * 9) * .7 + Math.sin(t * 23) * .4; glow(x, y - 12, 34, '#ffc46a', .5 * lit); c.fillStyle = '#ffd98c'; c.beginPath(); c.ellipse(x + f * .4, y - 12, 1.8 * lit, 4 * lit, f * .1, 0, TAU); c.fill(); } }
function scope(x, y, len, a, col, w = 5) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-len * .3, -w / 2, len, w); c.fillRect(len * .62, -w * .72, len * .1, w * 1.44); c.fillRect(-len * .42, -w * .3, len * .14, w * .6); c.restore(); }

const V = {
  /* 立棍子，量影子 */
  stick(t) {
    line(16, 0, 16, -34, '#5a4028', 2.6); c.fillStyle = 'rgba(30,45,90,.45)'; c.fillRect(16, -1, 9 + Math.sin(t * .4) * 3, 2.4);
    const b = Math.sin(t * .8) * .5 + .5;
    fig({ kind: 'robe', col: '#f3ead6', dk: '#c9b897', hair: '#8c8478', hat: 'beard', lean: 1 + b * 3, look: b, R: [16, -26 + b * 6], L: [-6, -24] });
  },
  /* 對著錢幣往後退 */
  coin(t) {
    const s = Math.sin(t * .5) * 4; line(34, 0, 34, -48, '#4b3a2c', 2.4); disc(34, -50, 3.2, '#e0b64c');
    c.save(); c.translate(-8 + s, 0); fig({ kind: 'robe', col: '#7fa0b8', dk: '#54748f', hair: '#2a211c', hat: 'beard', up: 1, lean: -1.5, L: [6, -47], R: [-7, -26] }); c.restore();
  },
  /* 大象限儀 */
  tycho(t) {
    const a = -.5 - (Math.sin(t * .35) * .5 + .5) * .7;
    c.strokeStyle = '#b08a4c'; c.lineWidth = 3; c.beginPath(); c.arc(14, -20, 40, -1.52, -.12); c.stroke(); line(14, -20, 14, -60, '#b08a4c', 2); line(14, -20, 54, -20, '#b08a4c', 2);
    line(14, -20, 14 + Math.cos(a) * 44, -20 + Math.sin(a) * 44, '#f0d48c', 2); line(14, -20, 14, 0, '#6e532c', 4);
    fig({ kind: 'robe', col: '#5a2f33', dk: '#3c1f24', hair: '#b5673a', hat: 'ruff', up: 1, lean: 1, R: [15, -30], L: [-7, -26] });
  },
  /* 桌前，算了又算 */
  kepler(t) {
    chair('#5a4028'); desk(12, '#6b4a2e'); candle(38, -25, t); line(17, -25.5, 32, -25.5, '#f4efe0', 2);
    fig({ kind: 'coat', sit: 1, col: '#3d4a42', dk: '#29332e', hair: '#2b211b', hat: 'ruff', lean: 4, look: 1.5, R: [22 + Math.sin(t * 5) * 2.5, -27 + Math.cos(t * 7)], L: [15, -26] });
  },
  /* 寫給還沒出生的人。o.age 0..1，o.gone 人不在了 */
  halley(t, o = {}) {
    const g = o.gone || 0; chair('#4a3626'); desk(12, '#5d4129'); candle(38, -25, t, 1 - g); line(16, -25.6, 32, -25.6, '#f7f2e4', 2.2);
    if (g < 1) { c.save(); c.globalAlpha *= 1 - g; const a = o.age || 0; fig({ kind: 'coat', sit: 1, col: '#4e5f86', dk: '#364463', hair: a > .5 ? '#e4e0d8' : '#a59a8b', hat: 'wig', lean: 3 + a * 3, look: 1 + a * 1.5, R: [21 + Math.sin(t * (4 - a * 2)) * 2.4, -27], L: [14, -26] }); c.restore(); }
  },
  /* 雲底下的望遠鏡 */
  gentil(t, o = {}) {
    line(20, -30, 12, 0, '#54422f', 2); line(20, -30, 28, 0, '#54422f', 2); scope(20, -32, 30, -.85, '#9c7c46');
    fig({ kind: 'coat', col: '#6d5a78', dk: '#4c3f56', hair: '#d8d2c6', hat: 'wig', up: 1, lean: -.5, look: Math.sin(t * .3), R: [13, -30], L: [-7, -24] });
    if (!o.clear) { const x = Math.sin(t * .22) * 4; for (const [a, b, r] of [[4, -70, 9], [15, -75, 12], [28, -72, 10], [38, -69, 6]]) disc(a + x, b, r, '#8b93a3'); c.fillStyle = '#8b93a3'; c.fillRect(4 + x, -70, 34, 7); }
  },
  /* 同一天，兩個地方 */
  pair(t) {
    c.save(); c.translate(-20, 0); c.scale(-1, 1); line(18, -28, 12, 0, '#54422f', 2); line(18, -28, 24, 0, '#54422f', 2); scope(18, -30, 24, -.8, '#b8924f', 4); fig({ kind: 'coat', col: '#2f5f73', dk: '#204554', hair: '#c9b48e', hat: 'tail', up: 1, R: [12, -29], L: [-6, -25] }); c.restore();
    c.save(); c.translate(20, 0); line(18, -28, 12, 0, '#54422f', 2); line(18, -28, 24, 0, '#54422f', 2); scope(18, -30, 24, -.35, '#b8924f', 4); fig({ kind: 'robe', col: '#7a4a35', dk: '#553123', hair: '#3a2c22', up: 1, R: [12, -29], L: [-6, -25 + Math.sin(t) * 1.5] }); c.restore();
  },
  /* 轉一小格，記一筆 */
  bessel(t) {
    line(22, 0, 22, -34, '#3a3f48', 5); scope(22, -36, 44, -.95, '#a88a52', 7); const a = t * .5; ring(22, -30, 5, '#d9c08a', 1.8); disc(22 + Math.cos(a) * 5, -30 + Math.sin(a) * 5, 1.4, '#fff1c4');
    fig({ kind: 'suit', col: '#2c3340', dk: '#1c212b', hair: '#54463a', up: 1, lean: 1.5, R: [17, -30 + Math.sin(a) * 3], L: [-6, -24] });
  },
  /* 玻璃底片，一顆一顆看 */
  leavitt(t) {
    chair('#6b4c34'); line(14, 0, 14, -16, '#6b4c34', 2.4); line(34, 0, 34, -34, '#6b4c34', 2.4); c.save(); c.translate(14, -18); c.rotate(-.75); c.fillStyle = '#e6ebe6'; c.fillRect(0, -2, 30, 3.4); c.restore();
    glow(27, -30, 22, '#f4fbf2', .35);
    const k = (Math.sin(t * .6) * .5 + .5), hx = 18 + k * 10, hy = -23 - k * 9; ring(hx + 1, hy - 3, 3.2, '#3d3a38', 1.5);
    fig({ kind: 'skirt', sit: 1, col: '#e9e4da', dk: '#3f4650', hair: '#4a3324', hat: 'bun', lean: 3.5, look: 1.5, R: [hx, hy], L: [14, -22] });
  },
  /* 山上的夜 */
  hubble(t) {
    line(30, 0, 30, -24, '#474b52', 5); scope(28, -34, 58, -1, '#6f757e', 12); chair('#4f4538');
    fig({ kind: 'suit', sit: 1, col: '#5f5645', dk: '#423b2f', hair: '#3a2b20', up: 1, lean: 2, R: [17, -32 + Math.sin(t * .7) * 1.5], L: [12, -24] });
  },
  /* 你 */
  you(t, o = {}) {
    fig({ kind: 'suit', col: '#dfe5ee', dk: '#6c7788', hair: '#1c1a1f', up: 1, lean: -.5, R: o.hand || [11, -50 + Math.sin(t * .9) * 1.5], L: [-6, -25] });
  }
};
function who(k, x, y, s, t, o, flip) { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); V[k](t, o); c.restore(); }

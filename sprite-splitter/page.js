// Sprite Splitter's page. The picture at the top is the product at work: one body, and the patches the tool
// itself wrote for it (demo.js), laid on at the places its manifest gives. Nothing here is drawn for show.
import { start, $, $$, el, reach, drawReach } from '../js/shop.js';
import { TEXT } from './text.js';
import { DEMO } from './demo.js';

const W = DEMO.width, H = DEMO.height, pct = (v, of) => (v / of * 100).toFixed(4) + '%';
const whole = $('#whole'), near = $('#near'), pick = $('#pick'), line = $('#line');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EN = { 'x.normal': 'original', 'm.none': 'no patch: the picture itself', 'm.one': '1 patch · {kb} KB', 'm.many': '{n} patches · {kb} KB' };
let shop = null, now = 'normal', timer = 0, hands = false;
const word = key => (shop && shop.say(key)) || EN[key];
const at = (node, p) => { Object.assign(node.style, { left: pct(p.x, W), top: pct(p.y, H), width: pct(p.w, W), height: pct(p.h, H) }); return node; };

// the close view: the same stack again, moved so that the face fills the square
const { x: lx, y: ly, size: ls } = DEMO.lens;
Object.assign(near.style, { width: pct(W, ls), height: pct(H, ls), left: pct(-lx, ls), top: pct(-ly, ls) });
near.append(Object.assign(el('img', 'base'), { src: 'img/body.webp', alt: '' }));

const layers = new Map();          // expression → its patch pictures, in both views
for (const ex of DEMO.expressions) {
  const list = [];
  for (const p of ex.patches) for (const view of [whole, near]) { const im = at(Object.assign(el('img', 'patch'), { src: p.src, alt: '', decoding: 'async' }), p); view.append(im); list.push(im); }
  layers.set(ex.name, list);
}
// an outline for each patch of the expression on show, on the whole picture only: this small is all that changes
const most = Math.max(...DEMO.expressions.map(ex => ex.patches.length));
const marks = Array.from({ length: most }, () => whole.appendChild(el('span', 'mark')));

for (const ex of DEMO.expressions) {
  const b = el('button'); b.type = 'button'; b.dataset.x = ex.name;
  b.addEventListener('click', () => { mine(); select(ex.name); });
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { mine(); select(ex.name); } });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { mine(); select(ex.name); } });
  pick.append(b);
}

function describe() {
  const ex = DEMO.expressions.find(e => e.name === now), n = ex.patches.length;
  const kb = Math.round(ex.patches.reduce((s, p) => s + p.bytes, 0) / 1024);
  $('code', line).textContent = now === 'normal' ? `show ${DEMO.name}` : `show ${DEMO.name} ${now}`;
  $('span', line).textContent = word(n === 0 ? 'm.none' : n === 1 ? 'm.one' : 'm.many').replace('{n}', n).replace('{kb}', kb);
}
function select(name) {
  now = name;
  const ex = DEMO.expressions.find(e => e.name === name);
  for (const [n, list] of layers) for (const im of list) im.classList.toggle('on', n === name);
  marks.forEach((m, i) => { const p = ex.patches[i]; m.classList.toggle('on', !!p); if (p) at(m, p); });
  for (const b of $$('button', pick)) b.setAttribute('aria-pressed', String(b.dataset.x === name));
  describe();
}
function label() {
  for (const b of $$('button', pick)) b.textContent = b.dataset.x === 'normal' ? word('x.normal') : b.dataset.x;
  describe();
}

// until the visitor takes over, it runs through the expressions by itself
function mine() { hands = true; clearInterval(timer); }
function play() {
  if (calm || hands) return;
  const names = DEMO.expressions.map(e => e.name);
  timer = setInterval(() => { if (!document.hidden) select(names[(names.indexOf(now) + 1) % names.length]); }, 1700);
}

shop = start({ text: TEXT, onLang: label });      // the first onLang came before shop was there to ask
label(); select('normal');
const base = $('.base', whole);
if (base.complete) setTimeout(play, 900); else base.addEventListener('load', () => setTimeout(play, 900), { once: true });
reach('../data/links.json').then(list => drawReach($('#links'), list));

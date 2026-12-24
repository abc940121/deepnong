// The page. It is a body: it lives while you move, and it stops when you do.
// What happens after it stops is in film.js.
import { STR, fill, far } from './text.js';
import { createSound } from './sound.js';

const $ = s => document.querySelector(s);
const root = document.documentElement, page = $('#page');
const q = new URLSearchParams(location.search), fresh = q.has('fresh');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (err) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (err) { /* private mode: nothing is kept */ } },
  del(k) { try { localStorage.removeItem(k); } catch (err) { /* same */ } },
  json(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (err) { return null; } }
};
if (fresh) for (const k of ['dn.n', 'dn.found', 'dn.spared']) store.del(k);     // ?fresh: arrive as if for the first time
const touch = matchMedia('(pointer:coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = touch || Math.min(innerWidth, innerHeight) < 600;
const SECRETS = ['still', 'back', 'moon', 'point', 'again'];     // what a visitor can find; the credits count them, and say nothing
const GRACE = 2.6, FADE = 4.8, SPEED = 170;        // seconds of stillness allowed, seconds to fade, pulse px per second
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

let lang = STR[store.get('dn.lang')] ? store.get('dn.lang') : 'en';
let visits = +store.get('dn.n') || 0;
const found = new Set(store.json('dn.found') || []);
let works = [], links = [], film = null;
let life = 1, armed = false, dying = false, dieTimer = 0, spared = store.get('dn.spared') === '1', lastInput = performance.now(), last = 0, vel = 0;
const ptr = { x: null, y: null, t: 0, touch: false };
// the music can be played two ways (A: a plucked string and a clock; B: an organ and a stair that never stops climbing). Both stay; the visitor's choice is kept
let music = store.get('dn.music') === 'pulse' ? 'pulse' : 'rise';
const sound = createSound(music);
if (store.get('dn.sound') === '0') sound.toggle(false);
for (const b of document.querySelectorAll('.music button')) {
  b.setAttribute('aria-pressed', String(b.dataset.music === music));
  b.addEventListener('click', () => {
    music = b.dataset.music; store.set('dn.music', music); sound.style(music);
    for (const o of document.querySelectorAll('.music button')) o.setAttribute('aria-pressed', String(o === b));
  });
}
root.classList.toggle('after', visits > 0);

// ---------- words ----------
const L = () => STR[lang];
const tx = (k, v) => fill(L()[k], v);
const lineOf = w => (lang === 'zh' && w.line_zh) || (lang === 'ja' && w.line_ja) || w.line || '';
const priceOf = w => (w.price > 0 ? (!w.currency || w.currency === 'USD' ? 'US$' : w.currency + ' ') + w.price : w.price === 0 ? L().free : '');
const kindOf = w => ({ tool: L().tool, game: L().game })[(w.tags || [])[0]] || '';
const ARROW = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 8 8 2M3.5 2H8v4.5"/></svg>';        // out to another site
const ARROW_IN = '<svg class="in" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 5h7.5M5.5 2l3 3-3 3"/></svg>';   // to a page of this one

function drawWorks() {
  const ol = $('.works'); ol.textContent = '';
  for (const w of works) {
    const to = w.page || w.link, lit = w.status === 'lit' && to, li = el('li'), row = el(lit ? 'a' : 'div', lit ? 'row' : 'row unlit');
    const pic = el('span', 'w-pic'), price = el('span', 'w-p', lit ? priceOf(w) : '');
    if (lit) {
      row.href = to; if (!w.page) { row.target = '_blank'; row.rel = 'noopener'; }       // a tool with a page of its own here is bought there
      price.insertAdjacentHTML('beforeend', w.page ? ARROW_IN : ARROW);
      if (w.image) { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.src = w.image; pic.append(im); }
    }
    row.append(pic, el('span', 'w-t', lit ? w.title : L().unlit), el('span', 'w-l', lit ? lineOf(w) : ''), el('span', 'w-k', lit ? kindOf(w) : ''), price);
    li.append(row); ol.append(li);
  }
}
function drawLinks() {
  const ul = $('#links'); ul.textContent = '';
  for (const l of links) {
    if (l.group !== 'contact' || !l.url) continue;
    const li = el('li'), a = el('a', '', l.label); a.href = l.url;
    if (/^https?:/.test(l.url)) { a.target = '_blank'; a.rel = 'noopener'; }
    li.append(a); ul.append(li);
  }
}
function drawText() {
  root.lang = L().html;
  for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  $('#letgo').textContent = L().letgo; $('#sound-t').textContent = L().sound; $('#contact').textContent = L().contact;
  $('.by').textContent = L().by; $('#again').textContent = L().go;
  document.querySelectorAll('.found i').forEach((d, i) => d.classList.toggle('on', found.has(SECRETS[i])));
  drawWorks();
}

// ---------- the pulse ----------
const pc = $('#pulse'), px = pc.getContext('2d');
const after = () => root.classList.contains('after');
let pw = 2, ph = 2, ys = new Float32Array(2), col = 0, carry = 0, phase = 0.86, shown = '';
const G = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
const wave = p => 0.11 * G(p, 0.16, 0.028) - 0.14 * G(p, 0.268, 0.009) + G(p, 0.29, 0.011) - 0.24 * G(p, 0.312, 0.011) + 0.26 * G(p, 0.5, 0.05);
function sizePulse() {
  const d = Math.min(2, window.devicePixelRatio || 1);
  pw = Math.max(2, pc.offsetWidth); ph = Math.max(2, pc.offsetHeight);      // its laid-out size: the page may be tilted in space right now
  pc.width = pw * d; pc.height = ph * d; px.setTransform(d, 0, 0, d, 0, 0);
  ys = new Float32Array(pw).fill(NaN); col = 0;
}
// beside the line: how fast it beats. Once you have been through and come back, what time it is, to the second.
function readout(bpm) {
  let v = String(Math.round(bpm));
  if (after()) { const d = new Date(); v = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':'); }
  if (v !== shown) $('#bpm').textContent = shown = v;
}
// it answers the visitor: moving quickens it, stillness slows it
function beat(dt) {
  vel *= Math.exp(-dt * 2.2);
  const bpm = dying ? 0 : 20 + 52 * life + 40 * smooth(150, 2200, vel) * life, amp = dying ? 0 : 0.16 + 0.84 * life;
  carry += SPEED * dt;
  while (carry >= 1) {
    carry -= 1; const before = phase; phase += bpm / 60 / SPEED;
    if (before < 0.29 && phase >= 0.29 && amp > 0) { sound.beat(0.25 + 0.35 * life); if (!after()) readout(bpm); }
    if (phase >= 1) phase -= 1;
    ys[col] = wave(phase) * amp; col = (col + 1) % pw;
  }
  const base = ph * 0.68, A = ph * 0.58, head = (col - 1 + pw) % pw;
  px.clearRect(0, 0, pw, ph); px.beginPath();
  let pen = false, hy = base;
  for (let x = 0; x < pw; x++) {
    const v = ys[x];
    if ((x - col + pw) % pw < 30 || v !== v) { pen = false; continue; }       // the gap ahead of the pen
    const y = base - v * A; if (pen) px.lineTo(x, y); else { px.moveTo(x, y); pen = true; }
    if (x === head) hy = y;
  }
  const ink = after() ? '#ffb866' : '#d5620a';
  px.strokeStyle = ink; px.lineWidth = 1.5; px.lineJoin = 'round'; px.stroke();
  px.fillStyle = ink; px.beginPath(); px.arc(head, hy, 2.4, 0, 7); px.fill();
}

// ---------- life ----------
function setLife() { root.style.setProperty('--life', life.toFixed(3)); }
function revive(sec) {                                  // colour comes back as you do
  const t0 = performance.now();
  (function step(t) { life = clamp((t - t0) / (sec * 1000), 0, 1); setLife(); if (life < 1) requestAnimationFrame(step); })(t0);
}
function spare() { spared = true; store.set('dn.spared', '1'); }       // they said no once: it never starts by itself again
function moved(e) {
  const now = performance.now(); lastInput = now;
  if (!e || e.clientX == null) return;
  if (ptr.x != null && now > ptr.t) vel = Math.max(vel, Math.min(3000, Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) / (now - ptr.t) * 1000));
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now; ptr.touch = e.pointerType === 'touch';
}
function tick(t) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
  if (document.hidden || (film && film.busy())) { lastInput = performance.now(); return; }
  if (after()) readout(0);
  else if (armed && !dying && !spared) {
    const idle = (t - lastInput) / 1000;
    life = clamp(life + (idle > GRACE ? -dt / FADE : dt * 1.7), 0, 1); setLife();
    if (life <= 0) die('still');
  }
  beat(dt);
}

function placeBody() {
  const b = $('#body');
  if (ptr.x == null) { b.hidden = true; return; }
  b.hidden = false; b.classList.toggle('touch', ptr.touch);
  b.style.left = ptr.x + page.scrollLeft - (ptr.touch ? 0 : 3) + 'px'; b.style.top = ptr.y + page.scrollTop - (ptr.touch ? 0 : 2) + 'px';
}
function die(cause) {
  if (dying || !film || film.busy()) return;
  if (after()) { placeBody(); return startFilm(); }
  dying = true; life = 0; setLife(); readout(0);
  sound.flat(1.5); placeBody();
  dieTimer = setTimeout(startFilm, cause === 'asked' ? 1300 : 2000);       // the line runs flat first
}
// roughly where on Earth the visitor is, from their clock alone: enough to rise from above the right part of the world
function whereabouts() {
  const now = new Date(); let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (err) { /* then the clock's offset is all there is */ }
  const south = /Sao_Paulo|Argentina|Santiago|Lima|La_Paz|Montevideo|Asuncion|Johannesburg|Maputo|Harare|Windhoek|Auckland/.test(zone);
  const lat = south ? -27 : ({ Europe: 48, Asia: 27, America: 38, Australia: -30, Africa: 8, Pacific: -12, Atlantic: 40, Indian: -12, Antarctica: -75, Arctic: 75 })[zone.split('/')[0]] ?? 25;
  return { now, lon: clamp(-now.getTimezoneOffset() / 4, -180, 180), lat };
}
function startFilm() {
  film.start({
    rate: +q.get('rate') || 1, first: visits === 0, at: whereabouts(),
    tx, far: km => far(lang, km), names: L().names,
    found(id) { found.add(id); },
    onReturn(early) {                                   // called while the page is out of sight
      dying = false; revive(early ? 1.2 : 3.4);
      store.set('dn.found', JSON.stringify([...found]));
      if (early) return spare();
      visits++; if (visits > 1) found.add('again');
      store.set('dn.n', String(visits)); store.set('dn.found', JSON.stringify([...found]));
      root.classList.add('after'); page.scrollTop = 0;
      $('meta[name="theme-color"]').content = '#040507';
      phase = 0.1; sizePulse(); drawText();              // the line starts again from the left: this moment
    },
    onEnd() { lastInput = performance.now(); }
  });
}

// ---------- start ----------
for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => { lang = b.dataset.lang; store.set('dn.lang', lang); drawText(); });
$('#sound').setAttribute('aria-pressed', String(sound.on));
$('#sound').addEventListener('click', e => {
  const v = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', String(v)); sound.toggle(v); if (v) sound.unlock(); store.set('dn.sound', v ? '1' : '0');
});
$('#letgo').addEventListener('click', () => die('asked'));
$('#again').addEventListener('click', () => die('asked'));
$('.works').addEventListener('click', e => { if (e.target.closest('a.row')) spared = true; });     // someone on their way to a work is left alone
window.addEventListener('pointermove', moved, { passive: true });
window.addEventListener('pointerdown', e => { moved(e); sound.unlock(); }, { passive: true });
window.addEventListener('keydown', e => {
  moved(); sound.unlock();
  if (e.key === 'Escape' && dying && film && !film.busy()) { clearTimeout(dieTimer); dying = false; spare(); revive(0.8); }
});
window.addEventListener('wheel', () => moved(), { passive: true });
window.addEventListener('touchmove', () => moved(), { passive: true });
page.addEventListener('scroll', () => moved(), { passive: true });
window.addEventListener('resize', sizePulse);
window.addEventListener('pageshow', e => { if (e.persisted && film && film.busy()) film.abort(); });   // back from a shop tab kept in memory

drawText(); sizePulse(); setLife(); requestAnimationFrame(tick);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizePulse);

const get = url => fetch(url).then(r => (r.ok ? r.json() : []));
Promise.all([get('data/works.json'), get('data/links.json')]).then(([w, l]) => {
  works = Array.isArray(w) ? w : []; links = Array.isArray(l) ? l : [];
  drawWorks(); drawLinks();
  return import('./film.js');
}).then(m => {
  film = m.createFilm({
    els: { canvas: $('#void'), view: $('#view'), cam: $('#cam'), page, film: $('#film'), sub: $('#sub'), far: $('#far'), names: $('#names'), eye: $('#eye'), esc: $('#esc'), white: $('#white'), black: $('#black') },
    sound, touch, small, calm
  });
  if (!film) return;                                    // no 3D here: the page stays a page
  if (q.has('debug')) window.dn = film;
  $('#letgo').hidden = false; $('#again').hidden = false;
  armed = !calm; lastInput = performance.now();
}).catch(err => { console.warn('Deepnong: the passage is closed here.', err); });

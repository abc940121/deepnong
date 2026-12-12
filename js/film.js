// The film: one take, first person. This file is the order of events and nothing else.
// rise (leave the page) > the passage > out (the view widens until everything is one point)
// > back (the same way, rewound) > land (in the page, at this moment)
import * as T from '../vendor/three.js';
import { createPassage, S_END, LEN_AHEAD, clamp, smooth } from './passage.js';
import { BEAT } from './score.js';
import { createCosmos, L0, L_END, L_GROUND, KM } from './cosmos.js';

const E = {
  io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: t => 1 - Math.pow(1 - t, 4), lin: t => t
};
const lerp = (a, b, k) => a + (b - a) * k;
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
const TOP = 3000;                                    // the most you can add by hurrying
const L_EDGE = 23.643;                               // 46.5 billion light-years: as far as there is anything to be far from
// how fast the view widens, in powers of ten per second: slow where there is something to see
const PACE = [[4, 0.2], [4.9, 0.26], [5.6, 0.42], [6.6, 0.7], [7.6, 0.85], [8.3, 0.5], [9.8, 0.5], [10.4, 0.9], [11.4, 0.8], [13.2, 0.62], [16.2, 0.55],
  [17, 0.42], [18.3, 0.42], [19.2, 0.62], [21, 0.6], [24.3, 0.55], [25.4, 0.6], [26.75, 0.5]];
function pace(L) {
  for (let i = 1; i < PACE.length; i++) if (L < PACE[i][0]) return lerp(PACE[i - 1][1], PACE[i][1], clamp((L - PACE[i - 1][0]) / (PACE[i][0] - PACE[i - 1][0]), 0, 1));
  return PACE[PACE.length - 1][1];
}

// calm: the visitor asked their system for less motion. Same story, told in cuts instead of camera moves.
export function createFilm({ els, sound, touch, small, calm }) {
  const P = createPassage({ canvas: els.canvas, view: els.view, cam: els.cam, page: els.page, small });
  if (!P) return null;
  const C = createCosmos({ renderer: P.renderer, small, tags: els.names });
  const root = document.documentElement, cam = P.camera, BASE = calm ? 700 : 900;
  let run = 0, raf = 0, last = 0, time = 0, rate = 1, mode = 'idle', pageOn = false, landing = false, reached = false, whole = false, hurried = false;
  let tweens = [], cues = [], ctx = null, lookAmt = 0, backFound = false, moonFound = false, moonT = 0, tapSeen = 0, farT = 0;
  const inp = { nx: 0, ny: 0, cx: null, cy: null, key: false, kt: 0, push: 0, px: 0, py: 0, sx: 0, sy: 0, st: 0, down: false, finger: false, still: true };
  // pressing means "hurry": a mouse button, a key, or a finger that rests (a finger that drags is looking around)
  const held = () => inp.key || (inp.down && (!inp.finger || (inp.still && performance.now() - inp.st > 280)));
  const rs = { s: 0, v: 0, yaw: 0, pitch: 0, roll: 0, off: new T.Vector2(), boost: 0, lock: false, back: false };
  const cz = { L: L0, boost: 0, streak: 0 };            // outside: how far, how hurried, how much the light smears
  const lk = { y: 0, p: 0 }, bq = new T.Quaternion(), ql = new T.Quaternion(), qx = new T.Quaternion();
  const pos = new T.Vector3(), quat = new T.Quaternion();
  const tx = (k, v) => ctx.tx(k, v);

  // ---- time ----
  // fn(k, dt) is called every frame with k from 0 to 1; returning true ends it early
  function tween(sec, fn, e = E.io) { const id = run; return new Promise(res => { fn(0, 0); tweens.push({ t: 0, sec, fn, e, res, id }); }); }
  const wait = sec => tween(sec, () => {}, E.lin);

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016) * rate; last = t; time += dt;
    for (const tw of tweens.slice()) {
      const i = tweens.indexOf(tw);
      if (tw.id !== run) { if (i >= 0) tweens.splice(i, 1); continue; }
      tw.t += dt; const k = Math.min(1, tw.t / tw.sec), stop = tw.fn(tw.e(k), dt) === true;
      if (k >= 1 || stop) { const j = tweens.indexOf(tw); if (j >= 0) tweens.splice(j, 1); tw.res(); }
    }
    if (mode === 'rail') rail(dt);
    else if (mode === 'script' || mode === 'out') {
      const amt = mode === 'out' ? (calm ? 0 : 0.2) : lookAmt;
      lk.y += (-inp.nx * amt - lk.y) * Math.min(1, dt * 3); lk.p += (-inp.ny * amt * 0.7 - lk.p) * Math.min(1, dt * 3);
      if (mode === 'out') { C.yaw = lk.y; C.pitch = lk.p; C.set(cz.L); }
      else cam.quaternion.copy(bq).multiply(ql.setFromAxisAngle(Y, lk.y)).multiply(qx.setFromAxisAngle(X, lk.p));
    }
    words(dt);
    if (mode === 'out') C.render(time, cz.streak);
    else if (mode !== 'none') P.render(time);
    if (pageOn) P.syncPage();
  }

  // ---- the only words: how to move, said once ----
  const sub = { q: [], on: 0, t: 0, sec: 0 };            // on: 0 nothing, 1 showing, 2 leaving
  function say(text, sec = 3.2) { sub.q.push([text, sec]); }
  function hush() { sub.q.length = 0; if (sub.on === 1) { els.sub.classList.remove('on'); sub.on = 2; sub.t = 0; } }
  function words(dt) {
    sub.t += dt;
    if (sub.on === 0 && sub.q.length) { const [text, sec] = sub.q.shift(); els.sub.textContent = text; els.sub.classList.add('on'); sub.on = 1; sub.t = 0; sub.sec = sec; }
    else if (sub.on === 1 && sub.t > sub.sec) { els.sub.classList.remove('on'); sub.on = 2; sub.t = 0; }
    else if (sub.on === 2 && sub.t > 0.6) sub.on = 0;
  }
  // where you are looking: a small ring, since the cursor stayed behind on the page
  function eye(on, charge = 0) {
    on = on && !touch && inp.cx != null;
    els.eye.classList.toggle('on', on);
    if (!on) return;
    els.eye.style.transform = `translate(${inp.cx}px,${inp.cy}px) scale(${1 + charge})`; els.eye.style.opacity = 0.3 + charge * 0.7;
  }
  // how far from home, the only thing that is told
  function far(on, L = 0, dt = 1) {
    els.far.classList.toggle('on', on);
    farT += dt; if (!on || farT < 0.08) return;
    farT = 0; els.far.textContent = ctx.far(Math.max(100, Math.pow(10, Math.min(L, L_EDGE)) - KM.earth));
  }

  // ---- the visitor ----
  function onMove(e) {
    if (e.pointerType === 'touch') {
      if (!inp.down) return;
      const dx = e.clientX - inp.px, dy = e.clientY - inp.py; inp.px = e.clientX; inp.py = e.clientY;
      if (Math.hypot(e.clientX - inp.sx, e.clientY - inp.sy) > 10) inp.still = false;
      inp.nx = clamp(inp.nx + dx / window.innerWidth * 2.6, -1, 1);
      if (dy < 0) inp.push += -dy * 9;
    } else { inp.cx = e.clientX; inp.cy = e.clientY; inp.nx = e.clientX / window.innerWidth * 2 - 1; inp.ny = e.clientY / window.innerHeight * 2 - 1; }
  }
  function onDown(e) { inp.down = inp.still = true; inp.finger = e.pointerType === 'touch'; inp.px = inp.sx = e.clientX; inp.py = inp.sy = e.clientY; inp.st = performance.now(); sound.unlock(); }
  function onUp() { inp.down = false; }
  function onWheel(e) { e.preventDefault(); inp.push += (e.deltaMode ? e.deltaY * 32 : e.deltaY) * 2.2; }
  function onKey(e) {
    const down = e.type === 'keydown';
    if (down && e.key === 'Escape') return abort();
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') { inp.key = down; e.preventDefault(); if (down) { inp.kt = performance.now(); sound.unlock(); } }
  }
  function listen(on) {
    const f = on ? 'addEventListener' : 'removeEventListener';
    window[f]('pointermove', onMove); window[f]('pointerdown', onDown); window[f]('pointerup', onUp); window[f]('pointercancel', onUp);
    window[f]('wheel', onWheel, { passive: false }); window[f]('keydown', onKey); window[f]('keyup', onKey);
  }
  els.esc.addEventListener('click', () => abort());

  // ---- the passage: it carries you; you can hurry, resist a little, and look ----
  function rail(dt) {
    rs.boost = clamp(rs.boost + inp.push, -620, TOP); inp.push = 0;
    if (held()) rs.boost = Math.min(TOP, rs.boost + 2600 * dt);
    rs.boost *= Math.exp(-dt * 1.15);
    if (rs.boost > 500) hurried = true;
    if (!backFound && rs.boost < -380) {                       // it only goes one way: the light answers, and that is all
      backFound = true; ctx.found('back'); sound.bell();
      tween(1.6, k => { P.gain = 1 + 1.6 * Math.sin(Math.PI * k); }, E.lin);
    }
    rs.v += (Math.max(80, BASE + rs.boost) - rs.v) * Math.min(1, dt * 2.2);
    rs.s += rs.v * dt;
    if (!calm) P.fov(50 + 12 * smooth(1300, BASE + TOP, rs.v));          // hurrying opens the view
    if (touch && !inp.down) inp.nx *= Math.exp(-dt * 0.5);
    const before = rs.yaw;
    rs.yaw += (-inp.nx * 0.74 - rs.yaw) * Math.min(1, dt * 3.2);
    rs.pitch += (-inp.ny * 0.42 - rs.pitch) * Math.min(1, dt * 3.2);
    rs.roll += ((calm ? 0 : (rs.yaw - before) / Math.max(dt, 0.001) * -0.1) - rs.roll) * Math.min(1, dt * 2.5);
    rs.off.x += rs.yaw * rs.v * 0.45 * dt; rs.off.y += rs.pitch * rs.v * 0.45 * dt;
    rs.off.multiplyScalar(Math.exp(-dt * 0.25)); if (rs.off.length() > 470) rs.off.setLength(470);
    P.s = rs.s; P.railPose(rs, pos, quat);
    cam.position.copy(pos); cam.quaternion.copy(quat);
    eye(true);
    while (cues.length && rs.s >= cues[0][0]) cues.shift()[1]();
    sound.music('pass', clamp(rs.s / S_END, 0, 1), (rs.v - BASE) / TOP);
    if (rs.s > S_END - 1700) { mode = 'glide'; out(); }
  }

  // ---- the take ----
  async function start(c) {
    ctx = c; run++; tweens = []; time = 0; rate = c.rate || 1; landing = reached = whole = hurried = backFound = moonFound = false; lookAmt = 0; moonT = 0;
    Object.assign(rs, { s: 0, v: 0, yaw: 0, pitch: 0, roll: 0, boost: 0, lock: false, back: false }); rs.off.set(0, 0);
    Object.assign(inp, { nx: 0, ny: 0, key: false, push: 0, down: false }); lk.y = lk.p = 0;
    Object.assign(cz, { L: L0, boost: 0, streak: 0 });
    sub.q.length = 0; sub.on = 0; els.sub.classList.remove('on');
    P.reset(); P.size(); C.size(window.innerWidth, window.innerHeight);
    cues = c.first ? [[2600, () => say(tx(touch ? 'howTouch' : 'how'), 3.6)]] : [];
    els.film.classList.remove('scope', 'out'); els.view.classList.remove('gone');
    els.white.style.opacity = els.black.style.opacity = 0;
    far(false); eye(false); els.esc.textContent = tx(touch ? 'escTouch' : 'esc'); els.esc.tabIndex = 0;
    root.classList.add('film'); els.view.inert = true; listen(true);
    try { els.film.focus({ preventScroll: true }); } catch (err) { /* focus is a courtesy */ }
    P.pagePose(); bq.copy(cam.quaternion); pageOn = true; P.syncPage(); mode = 'script';
    last = performance.now(); if (!raf) raf = requestAnimationFrame(frame);
    C.warmUp();

    if (calm) {                                                // a cut to black, then the passage
      await wait(1.2);
      await tween(1, k => { els.black.style.opacity = k; }, E.lin);
      pageOn = false; els.view.classList.add('gone'); els.film.classList.add('scope');
      P.open = 1; P.railPose(rs, cam.position, cam.quaternion);
      await tween(1.4, k => { els.black.style.opacity = 1 - k; sound.music('rise', k); }, E.lin);
      mode = 'rail';
      return;
    }
    // leave the page: it stays where it was, with your cursor on it
    const f = P.f, p0 = new T.Vector3(0, f, 0), p1 = new T.Vector3(70, f * 3.5, 60), q0 = bq.clone();
    await wait(0.5);
    await tween(4, k => { cam.position.lerpVectors(p0, p1, k); bq.copy(q0).multiply(ql.setFromAxisAngle(Z, 0.1 * k)); P.mote = k; lookAmt = 0.16 * k; });
    els.film.classList.add('scope');
    // then lift your eyes
    P.railPose(rs, pos, quat);
    const p2 = pos.clone(), qa = bq.clone(), qb = quat.clone();
    await tween(5.6, k => {
      const up = E.io(clamp(k * 1.15, 0, 1)), turn = E.io(clamp((k - 0.2) / 0.8, 0, 1));
      cam.position.set(lerp(p1.x, p2.x, up), lerp(p1.y, p2.y, up), lerp(p1.z, p2.z, turn));
      bq.slerpQuaternions(qa, qb, turn);
      P.open = smooth(0.3, 1, k); P.mote = 1 - smooth(0.6, 1, k); sound.music('rise', k);
    }, E.lin);
    pageOn = false; els.view.classList.add('gone');
    rs.yaw = lk.y; rs.pitch = lk.p;
    mode = 'rail';
  }

  // the heart you left on the page: it starts again, out here
  async function heart() {
    sound.music('point'); sound.wake(0.2);
    await wait(0.3);
    for (const g of [1, 1.15]) {                               // twice: enough to hear how fast it goes. What comes next keeps that time
      sound.beat(g);
      await tween(BEAT, k => { const s = k * BEAT; C.pulse = Math.max(Math.exp(-Math.pow((s - 0.03) / 0.04, 2)), 0.75 * Math.exp(-Math.pow((s - 0.18) / 0.05, 2))); }, E.lin);
    }
    C.pulse = 0;
  }

  // out of the light, above the place you left; then the view only widens
  async function out() {
    reached = true; hush(); rs.lock = true; eye(false);
    els.film.classList.remove('scope');                       // the frame opens
    await tween(2.4, (k, dt) => {
      rs.v += (1500 - rs.v) * Math.min(1, dt * 2); rs.s += rs.v * dt; P.s = rs.s; P.railPose(rs, cam.position, cam.quaternion);
      P.gain = 1 + 5 * k; els.white.style.opacity = Math.min(1, k * k * 1.2);
      sound.music('white', k, 0.7 * k);                         // the chord is held through the light; what comes next grows out of it
    }, E.lin);
    mode = 'none';
    C.size(window.innerWidth, window.innerHeight); C.say(ctx.names || {}); C.begin(ctx.at.now, ctx.at.lon, ctx.at.lat);
    Object.assign(cz, { L: L0, boost: 0, streak: 0 }); lk.y = lk.p = 0; inp.push = 0; tapSeen = performance.now(); C.set(cz.L);
    await wait(0.7);
    sound.music('out', L0, 0);                                  // home, seen from outside: the ground comes in under the chord with the picture
    els.film.classList.add('out'); mode = 'out';
    if (calm) return stills();

    tween(3.4, k => { els.white.style.opacity = 1 - k; });
    await tween(900, (k, dt) => {
      cz.boost = clamp(cz.boost + inp.push / 1100 + (held() ? dt * 1.5 : 0), -0.5, 1) * Math.exp(-dt * 1.1); inp.push = 0;
      if (cz.boost > 0.3) hurried = true;
      cz.L = Math.max(L0, cz.L + pace(cz.L) * (1 + (cz.boost > 0 ? 2.6 : 0.9) * cz.boost) * dt);
      C.fov(50 + 8 * smooth(5, 12, cz.L));
      if (touch && !inp.down) inp.nx *= Math.exp(-dt * 0.5);
      far(cz.L < 24.7, cz.L, dt);
      // the Moon is there, where it really is tonight; whoever points at it has found something
      const m = moonFound ? null : C.moon(); let near = false;
      // (once it has closed in on the Earth it no longer counts: a pointer left resting in the middle has not pointed at anything)
      if (m && !touch && inp.cx != null) near = m.gap > 110 && Math.hypot(inp.cx - m.x, inp.cy - m.y) < 44;
      else if (m && inp.st > tapSeen) { tapSeen = inp.st; if (m.gap > 30 && Math.hypot(inp.sx - m.x, inp.sy - m.y) < Math.min(60, m.gap * 0.6)) moonT = 1; }
      moonT = near ? moonT + dt / 0.6 : moonT >= 1 ? 1 : Math.max(0, moonT - dt);
      if (m && moonT >= 1) { moonFound = true; moonT = 0; ctx.found('moon'); sound.bell(); tween(2.6, q => { C.ping = Math.sin(Math.PI * q); }, E.lin); }
      eye(true, moonT);
      sound.music('out', cz.L, cz.boost);
      return cz.L >= L_END;
    }, E.lin);

    // everything there is, as one point. It can be pressed.
    cz.L = L_END; far(false); eye(false); sound.music('point');
    const t1 = performance.now(); let pressed = false;
    await tween(2.6, () => { pressed = inp.st > t1 || inp.kt > t1; return pressed; }, E.lin);
    if (pressed) ctx.found('point');
    await heart();

    // and back: the same way, rewound
    sound.rewind(4.55);
    C.nameFew = true;                                          // the names come back too, the ones there is time to read
    const La = cz.L, Lb = 6.9, a = 0.3;
    await tween(3.5, k => {
      cz.L = lerp(La, Lb, k < a ? k * k / (2 * a * (1 - a / 2)) : (k - a / 2) / (1 - a / 2));
      cz.streak = 0.72 * smooth(0, 0.12, k); C.fov(lerp(58, 84, smooth(0, 0.6, k)));
      far(cz.L < 24.7, cz.L); sound.music('back', cz.L, k);     // the same music, the other way: it is told the distance again
    }, E.lin);
    await tween(1.05, k => {                                   // home comes up fast
      cz.L = lerp(Lb, L_GROUND, 1 - Math.pow(1 - k, 2.3)); cz.streak = 0.72 * (1 - smooth(0, 0.4, k));
      far(k < 0.7, cz.L); els.white.style.opacity = smooth(0.6, 0.95, k); sound.music('back', cz.L, 1);
    }, E.lin);

    // through the white, into the passage again, the other way
    far(false); cz.streak = 0; els.film.classList.remove('out'); els.film.classList.add('scope');
    Object.assign(rs, { yaw: 0, pitch: 0, roll: 0, back: true }); rs.off.set(0, 0);
    P.open = 1; P.gain = 2.2; P.mote = 0; P.fov(84); mode = 'glide';
    tween(0.7, k => { els.white.style.opacity = 1 - k; }, E.out);
    await tween(2.3, k => {
      rs.s = lerp(S_END - 1200, 300, k); P.s = rs.s - LEN_AHEAD * 0.9; P.railPose(rs, cam.position, cam.quaternion);
      sound.music('dive', k, 1 - 0.4 * k); els.black.style.opacity = smooth(0.86, 1, k);
    }, E.lin);
    whole = true; land(false);
  }

  // the same way out, for someone who asked for less motion: eight still pictures
  async function stills() {
    const stops = [4.6, 6.1, 9.25, 14.5, 18.15, 21.9, 24.35, L_END];
    for (let i = 0; i < stops.length; i++) {
      const lastOne = i === stops.length - 1, veil = i ? els.black : els.white;
      cz.L = stops[i]; C.fov(50 + 8 * smooth(5, 12, cz.L)); far(!lastOne, cz.L);
      sound.music(lastOne ? 'point' : 'out', cz.L, 0);
      await tween(1.1, k => { veil.style.opacity = 1 - k; }, E.lin);
      if (lastOne) break;
      await wait(2.3);
      await tween(0.8, k => { els.black.style.opacity = k; }, E.lin);
    }
    await wait(1.4);
    await heart();
    await tween(1.2, k => { els.black.style.opacity = k; }, E.lin);
    els.film.classList.remove('out');
    whole = true; land(false);
  }

  // back into the page, and into the cursor you left on it
  async function land(early) {
    landing = true; hush(); eye(false); far(false);
    if (whole && !hurried) ctx.found('still');                   // they let it carry them the whole way
    ctx.onReturn(early);                                         // the page changes while it is out of sight
    P.reset(); P.mote = 0.8; rs.back = false; cz.streak = 0;
    root.classList.add('landing'); els.film.classList.remove('scope', 'out'); els.view.classList.remove('gone');
    const f = P.f, high = calm ? 1 : early ? 3 : 6;
    P.pagePose(1); const qb = cam.quaternion.clone(), qa = qb.clone().multiply(ql.setFromAxisAngle(Z, calm ? 0 : -0.2));
    cam.position.set(0, f * high, 0); bq.copy(qa); cam.quaternion.copy(bq);
    pageOn = true; mode = 'script'; inp.nx = inp.ny = 0; lk.y = lk.p = 0; lookAmt = calm ? 0 : 0.16; P.syncPage();
    tween(1.2, k => { els.black.style.opacity = 1 - k; }, E.lin);
    sound.music('land');
    await tween(early ? 1.8 : BEAT * 6, k => {                  // six beats down, so that the ground arrives on the seventh
      cam.position.set(0, lerp(f * high, f, k), 0); bq.slerpQuaternions(qa, qb, k);
      P.mote = 0.8 * (1 - k); lookAmt = (calm ? 0 : 0.16) * (1 - k);
    });
    sound.land();
    cancelAnimationFrame(raf); raf = 0; mode = 'idle'; pageOn = false; landing = false; run++; tweens = [];
    P.freePage(); listen(false); hush();
    els.view.inert = false; els.esc.tabIndex = -1;
    root.classList.remove('film', 'landing');
    ctx.onEnd(early);
  }

  function abort() {
    if (mode === 'idle' || landing) return;
    run++; tweens = []; cues = []; rs.lock = false; C.pulse = C.ping = 0;
    els.black.style.opacity = 1; els.white.style.opacity = 0;
    sound.wake(0.3); P.fov(50); mode = 'none';
    land(!reached);
  }

  window.addEventListener('resize', () => { P.size(); C.size(window.innerWidth, window.innerHeight); if (pageOn) P.syncPage(); });
  return { start, abort, busy: () => mode !== 'idle', pace(v) { rate = v; },
    // debug only
    where: () => ({ mode, s: Math.round(rs.s), v: Math.round(rs.v), L: +cz.L.toFixed(2), moon: C.moon(), moonT, moonFound, hurried, cx: inp.cx, cy: inp.cy }),
    to(v) { if (mode === 'out') cz.L = v; else if (mode === 'rail') rs.s = v; } };
}

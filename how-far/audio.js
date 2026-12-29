'use strict';
/* 聲音：每個人一個聲部，走過就留著，很輕。最後所有聲部一起響。
   勒讓蒂只有一個音，單獨聽很孤單；它是整首曲子缺的那個音。 */
const A = (() => {
  let ac, out, verb, bus = {}, on = true, step = 0, next = 0, want = {}, timer = 0;
  const f = n => 440 * Math.pow(2, (n - 69) / 12);
  // 四小節，每小節 16 步：Dm9  Bbmaj7  F  C
  const N = {
    stick: [[0, 50], [6, 57], [10, 62], [16, 46], [22, 53], [26, 62], [32, 53], [38, 60], [42, 65], [48, 48], [54, 55], [58, 64]],
    coin: [[4, 81], [20, 77], [36, 81], [52, 79]],
    tycho: [[0, 38, 14], [16, 34, 14], [32, 41, 14], [48, 36, 14]],
    kepler: [[2, 69], [5, 72], [8, 74], [18, 70], [21, 74], [24, 77], [34, 69], [37, 72], [40, 77], [50, 67], [53, 72], [56, 76]],
    halley: [[8, 65, 6], [24, 65, 6], [40, 60, 6]],
    gentil: [[60, 74, 10]],
    pair: [[12, 77, 3], [28, 74, 3], [44, 72, 3]],
    bessel: [[14, 86], [30, 84], [46, 89]],
    leavitt: [[0, 74], [3, 77], [6, 81], [12, 79], [16, 77], [19, 74], [22, 77], [32, 72], [35, 77], [38, 81], [44, 84], [48, 83], [51, 79], [54, 76]],
    hubble: [[0, 57, 15], [0, 65, 15], [16, 58, 15], [16, 65, 15], [32, 57, 15], [32, 60, 15], [48, 55, 15], [48, 64, 15]]
  };
  const VOL = { stick: .5, coin: .22, tycho: .5, kepler: .26, halley: .2, gentil: .3, pair: .17, bessel: .12, leavitt: .24, hubble: .15 };
  function wake() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { ac = new C(); } catch (e) { return; }
    out = ac.createGain(); out.gain.value = on ? .8 : 0;
    const cp = ac.createDynamicsCompressor(); out.connect(cp); cp.connect(ac.destination);
    verb = ac.createConvolver(); const len = ac.sampleRate * 3.2, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let lp = 0; for (let i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = lp * Math.pow(1 - i / len, 2.6); } }
    verb.buffer = b; const vg = ac.createGain(); vg.gain.value = .55; verb.connect(vg); vg.connect(out);
    for (const k in N) { const g = ac.createGain(); g.gain.value = 0; g.connect(out); g.connect(verb); bus[k] = g; }
    next = ac.currentTime + .1; apply(.8);
    timer = setInterval(sched, 60);
  }
  function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + dur); }
  function osc(type, fr, t, dur, dst, det = 0) { const o = ac.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = det; o.connect(dst); o.start(t); o.stop(t + dur + .05); return o; }
  function voice(k, n, t, len, dst) {
    const g = ac.createGain(), fr = f(n), v = VOL[k]; g.connect(dst);
    const d = (len || 0) * .19;
    if (k === 'stick' || k === 'kepler') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(fr * 7, t); lp.frequency.exponentialRampToValueAtTime(fr * 1.3, t + .5); lp.connect(g); osc('sawtooth', fr, t, 1.6, lp); osc('triangle', fr, t, 1.6, lp, 4); env(g, t, .004, v * .6, 1.6); }
    else if (k === 'coin' || k === 'bessel' || k === 'leavitt') { osc('sine', fr, t, 2.4, g); const h = ac.createGain(); h.connect(dst); osc('sine', fr * (k === 'leavitt' ? 4 : 2.756), t, .5, h); env(g, t, .003, v, 2.4); env(h, t, .002, v * .25, .4); }
    else if (k === 'gentil') { osc('sine', fr, t, d + 3, g); osc('triangle', fr, t, d + 3, g, 5); env(g, t, .35, v, d + 3); }
    else { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(1500, fr * 4); lp.connect(g); osc('sawtooth', fr, t, d + 1.2, lp, -6); osc('sawtooth', fr, t, d + 1.2, lp, 7); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .5, t + .9); g.gain.setValueAtTime(v * .5, t + Math.max(.95, d - .3)); g.gain.linearRampToValueAtTime(.0001, t + d + 1.1); }
  }
  function sched() {
    if (!ac || ac.state !== 'running') return;
    if (next < ac.currentTime - .5) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      for (const k in N) if (want[k] > .001) for (const n of N[k]) if (n[0] === step) voice(k, n[1], next, n[2], bus[k]);
      step = (step + 1) % 64; next += .19;
    }
  }
  function apply(t = 2.5) { if (ac) for (const k in bus) bus[k].gain.setTargetAtTime(want[k] || 0, ac.currentTime, t / 3); }
  const order = Object.keys(N);
  function one(fr, dur, v, type = 'sine', slide) { if (!ac || !on) return; const t = ac.currentTime, g = ac.createGain(); g.connect(out); g.connect(verb); const o = osc(type, fr, t, dur, g); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur); env(g, t, .004, v, dur); }
  return {
    wake,
    /* names：這一幕的聲部；比它早的人退到背景 */
    chapter(names) { const i = order.indexOf(names[0]); want = {}; order.forEach((k, j) => { want[k] = names.includes(k) ? 1 : i >= 0 && j < i ? .16 : 0; }); apply(); },
    only(o, t) { want = o; apply(t); },
    all(t) { order.forEach(k => want[k] = 1); want.gentil = 1.5; apply(t || 6); },
    add(k, v = 1) { want[k] = v; apply(); },
    tap() { one(330, .25, .12, 'triangle', 250); },
    pin() { one(900, .09, .12, 'triangle', 500); },
    tick(p = 1) { one(700 * p, .05, .05, 'square', 400 * p); },
    good() { one(587, 1.4, .13); setTimeout(() => one(880, 1.8, .1), 130); },
    low() { one(110, .8, .2, 'triangle', 80); },
    mute() { on = !on; if (out) out.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .1); return on; },
    get names() { return order; }, get dbg() { return { ac, out }; }
  };
})();

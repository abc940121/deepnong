// The score: music made in the browser, in step with where the film is. Nothing is downloaded.
// One skeleton, whichever way it is played: a chord for every stretch of the way out and back, in D,
// at the pace of a resting heart (72 to the minute), so that it and the heartbeat belong to each other.
// The film says where it is (set); everything else follows from that.
// Nothing is faded out and faded in again where two stretches meet: a held chord that belongs to both
// carries one into the next, the moving voice lets go before the join and comes in again after it.
// The only silence is the point.
export const BEAT = 60 / 72;
const STEP = BEAT / 4;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// notes as MIDI numbers (60 = middle C). bass: the ground; pad: the held chord; top: what the moving voice plays
const CHORDS = {
  pass: { bass: 26, pad: [38, 45, 50, 57], top: [62, 69, 74] },                      // D, hollow: the dark
  pass2: { bass: 26, pad: [38, 45, 53, 57, 64], top: [62, 64, 65, 69] },             // D minor, as the light nears
  white: { bass: 0, pad: [57, 62, 65, 69, 76], top: [62, 65, 69, 76] },              // the same chord with the ground gone: inside the light
  earth: { bass: 34, pad: [46, 53, 57, 62, 65, 72], top: [62, 65, 69, 70, 72] },     // B flat, wide open: home, seen from outside
  moon: { bass: 29, pad: [41, 48, 55, 57, 60, 67], top: [60, 65, 67, 69] },          // F
  sol: { bass: 26, pad: [38, 45, 53, 60, 64, 69], top: [62, 64, 65, 69, 72] },       // D minor again: the planets
  dark: { bass: 31, pad: [43, 50, 58, 62, 69], top: [62, 67, 69, 70] },              // G minor: the empty stretch
  stars: { bass: 34, pad: [46, 58, 62, 65, 69, 72], top: [65, 69, 70, 72, 74] },     // B flat, higher
  gal: { bass: 36, pad: [48, 55, 62, 64, 67, 72], top: [64, 67, 72, 74, 76] },       // C: the galaxy, the brightest place
  web: { bass: 38, pad: [38, 50, 57, 64, 65, 72], top: [62, 64, 65, 69, 72, 76] },   // D minor, spread as wide as it goes (the ground steps up from C; the depth is in the chord)
  all: { bass: 33, pad: [45, 52, 57, 62, 64, 69], top: [64, 69, 74, 76] },           // A, unresolved: everything
  last: { bass: 0, pad: [69, 76], top: [69, 76] },                                   // two notes left
  back: { bass: 33, pad: [45, 52, 55, 61, 64, 69], top: [61, 64, 67, 69] },          // A seventh, in the passage on the way back: it wants to go home
  home: { bass: 26, pad: [38, 45, 54, 57, 62, 66], top: [62, 66, 69, 74] }           // D major: this moment
};
// which chord at which distance from home (log10 of km): they change where the names do
const WAY = [[0, 'earth'], [5.5, 'moon'], [7.6, 'sol'], [10.8, 'dark'], [13.5, 'stars'], [17, 'gal'], [20.3, 'web'], [23.9, 'all'], [25.3, 'last']];
const wayAt = L => { let n = WAY[0][1]; for (const [at, name] of WAY) if (L >= at) n = name; return n; };
export const STYLES = ['pulse', 'rise'];
const PAD = { pulse: 0.05, rise: 0.085 };
const TRIM = { pulse: 1.05, rise: 0.7 };                       // measured: so that both are as loud as each other, and quieter than the heart

// manual: nothing runs by itself; whoever made it calls tick() (used to measure the levels without playing them)
export function createScore(ctx, out, style = 'rise', manual = false) {
  const now = () => ctx.currentTime;
  const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const filter = (type, f, q = 0.5) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const sr = ctx.sampleRate;
  const noise = ctx.createBuffer(1, sr * 2, sr); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  // ---- the room all of it sounds in, and an echo three quarters of a beat long
  const bus = G(TRIM[style]), room = ctx.createConvolver(), wet = G(0.5);
  { const n = sr * 3.4 | 0, b = ctx.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * (0.6 - 0.45 * k); d[i] = lp * Math.pow(1 - k, 2.8) * Math.min(1, i / 300); } }
    room.buffer = b; }
  room.connect(wet); wet.connect(bus); bus.connect(out);
  const echo = ctx.createDelay(1.5), echoF = filter('lowpass', 2400), echoB = G(0.36); echo.delayTime.value = BEAT * 0.75;
  echo.connect(echoF); echoF.connect(echoB); echoB.connect(echo); echoF.connect(bus); echoF.connect(room);
  const notes = G(1), toEcho = G(style === 'rise' ? 0.2 : 0.42), toRoom = G(0.5); notes.connect(bus); notes.connect(toEcho); toEcho.connect(echo); notes.connect(toRoom); toRoom.connect(room);

  // ---- the held chord: two sets of voices, so that one chord can melt into the next
  const padF = filter('lowpass', 300, 0.4), padG = G(0), padRoom = G(0.6); padF.connect(padG); padG.connect(bus); padG.connect(padRoom); padRoom.connect(room);
  let wave = null;
  if (style === 'rise') { const im = new Float32Array(9); [[1, 1], [2, 0.55], [3, 0.3], [4, 0.26], [6, 0.13], [8, 0.1]].forEach(([k, a]) => { im[k] = a; }); wave = ctx.createPeriodicWave(new Float32Array(9), im); }   // organ pipes
  function bank() {
    const g = G(0), slots = [];
    for (let i = 0; i < 6; i++) {
      const sg = G(0), a = ctx.createOscillator(), b = ctx.createOscillator();
      if (wave) { a.setPeriodicWave(wave); b.setPeriodicWave(wave); } else a.type = b.type = 'sawtooth';
      a.detune.value = -5; b.detune.value = 6; a.connect(sg); b.connect(sg); sg.connect(g); a.start(); b.start(); slots.push({ a, b, sg });
    }
    g.connect(padF); return { g, slots };
  }
  const banks = [bank(), bank()];
  const bassG = G(0), b1 = ctx.createOscillator(), b2 = ctx.createOscillator(), b2g = G(0.4);
  b1.type = 'sine'; b2.type = 'triangle'; b1.connect(bassG); b2.connect(b2g); b2g.connect(bassG); bassG.connect(bus); b1.start(); b2.start();
  // the air you move through
  const air = ctx.createBufferSource(), airF = filter('bandpass', 500, 0.7), airG = G(0); air.buffer = noise; air.loop = true; air.connect(airF); airF.connect(airG); airG.connect(bus); air.start();

  // lv: the level the single notes follow (it never jumps); come: how far the moving voice has come in since it last began
  // m, dir: the last plucked note and which way the string is going; pc: the last step of the stair; bellN: when the great bell last rang
  const S = { part: 'off', x: 0, hurry: 0, chord: '', want: '', fade: 1.5, cur: 0, level: 0, e: 0, bright: 0, n: 0, next: 0, homeAt: 0, timer: 0,
    lv: 0, come: 0, t: 0, m: 0, dir: 1, pc: -1, bellN: -99, now: false, from: { level: 0, bright: 0.1, e: 0 } };

  function padTo(name, sec, t) {
    S.chord = name;
    const old = banks[S.cur], c = CHORDS[name];
    old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, sec / 2.4);
    if (!c) return;
    S.cur = 1 - S.cur; const nb = banks[S.cur];
    nb.slots.forEach((s, i) => {
      const m = c.pad[i];
      if (m) { s.a.frequency.setTargetAtTime(hz(m), t, 0.02); s.b.frequency.setTargetAtTime(hz(m), t, 0.02); }
      s.sg.gain.setTargetAtTime(m ? 1 / (1 + i * 0.2) : 0, t, 0.04);
    });
    nb.g.gain.cancelScheduledValues(t); nb.g.gain.setTargetAtTime(1, t, sec / 3);
    if (c.bass) {                                              // an octave up from where it is written: small speakers have nothing below that
      const glide = bassG.gain.value < 0.004 ? 0.001 : 0.07;   // it steps to the next note; coming out of silence it is simply there
      b1.frequency.setTargetAtTime(hz(c.bass + 12), t, glide); b2.frequency.setTargetAtTime(hz(c.bass + 24), t, glide);
    }
  }

  // ---- single notes
  // a plucked string
  function pluck(t, m, vel) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = filter('lowpass', 1000, 1.1), g = G(0), fq = hz(m);
    o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = fq; o2.frequency.value = fq * 2.003;
    f.frequency.setValueAtTime(Math.min(9000, fq * (3 + 5 * S.bright)), t); f.frequency.exponentialRampToValueAtTime(fq * 1.1, t + 0.32);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.007); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(notes); o.start(t); o2.start(t); o.stop(t + 0.5); o2.stop(t + 0.5);
  }
  // struck metal: ratio 3.01 is a small bell, 1.41 a large one far away
  function bell(t, m, vel, long = 2.6, ratio = 3.01, depth = 1.5) {
    const c = ctx.createOscillator(), md = ctx.createOscillator(), mg = G(0), g = G(0), fq = hz(m);
    c.frequency.value = fq; md.frequency.value = fq * ratio;
    mg.gain.setValueAtTime(fq * depth, t); mg.gain.exponentialRampToValueAtTime(fq * 0.015, t + long * 0.55);
    md.connect(mg); mg.connect(c.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    c.connect(g); g.connect(notes); c.start(t); md.start(t); c.stop(t + long + 0.05); md.stop(t + long + 0.05);
  }
  // one step of a staircase that never stops climbing: the same note in every octave at once, loudest in the middle
  function stair(t, c, dir, vel) {
    const pcs = [...new Set(c.top.map(m => m % 12))].sort((p, q) => p - q);
    let pc = dir > 0 ? pcs.find(q => q > S.pc) : pcs.slice().reverse().find(q => q < S.pc);   // a new chord does not start the stair again
    if (pc === undefined) pc = dir > 0 ? pcs[0] : pcs[pcs.length - 1];
    S.pc = pc;
    for (let o = 0; o < 6; o++) {
      const m = 24 + pc + 12 * o, a = Math.exp(-Math.pow((m - 66) / 15, 2)) * vel; if (a < 0.002) continue;
      const os = ctx.createOscillator(), g = G(0); os.frequency.value = hz(m);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a, t + 0.035); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      os.connect(g); g.connect(notes); os.start(t); os.stop(t + 0.9);
    }
  }
  // the next note of the string: up the chord and down again, or only down (falling). It goes on from the note it last played,
  // so a new chord bends the line instead of breaking it
  function arp(c, wide, fall) {
    const seq = wide ? [...new Set(c.top.concat(c.top.map(m => m + 12)))].sort((p, q) => p - q) : c.top;
    const up = seq.filter(q => q > S.m), down = seq.filter(q => q < S.m);
    if (fall) return S.m = down.length ? down[down.length - 1] : seq[seq.length - 1];
    if (S.dir > 0 && !up.length) S.dir = -1; else if (S.dir < 0 && !down.length) S.dir = 1;
    return S.m = S.dir > 0 ? (up.length ? up[0] : seq[seq.length - 1]) : (down.length ? down[down.length - 1] : seq[0]);
  }
  function tick(t, vel) {
    const s = ctx.createBufferSource(), f = filter('highpass', 6500), g = G(0); s.buffer = noise;
    g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 1.5, 0.06);
  }

  // ---- where the film is decides everything that is held: which chord, how much of it, how bright
  function apply(t) {
    const p = S.part, x = S.x, F = S.from; let name = '', level = 0, bright = 0.1, e = 0, fade = 1.5, come = 0.6;
    if (p === 'rise') { name = 'pass'; level = 0.55 * x; }
    else if (p === 'pass') { name = x < 0.5 ? 'pass' : 'pass2'; level = 0.55 + 0.25 * x; bright = 0.12 + 0.3 * x; e = 0.12 + 0.4 * x; come = 1; }
    else if (p === 'white') {                                // through the light. The chord stays and loses its ground, the pulse lets go; nothing stops
      name = 'white'; level = lerp(F.level, 0.74, x); bright = lerp(F.bright, 0.9, x); e = F.e * (1 - smooth(0, 0.55, x)); fade = 1.8;
    }
    else if (p === 'out') {
      const thin = 1 - smooth(25.2, 26.6, x); name = wayAt(x); fade = 1.5 - 0.9 * S.hurry; come = 0.9;
      level = (0.62 + 0.38 * smooth(5, 19, x)) * (0.15 + 0.85 * thin); bright = 0.34 + 0.66 * smooth(4, 21, x); e = (0.42 + 0.58 * smooth(6, 18, x)) * thin;
    }
    else if (p === 'back') { name = wayAt(x); level = 0.6 + 0.4 * S.hurry; bright = 0.5 + 0.5 * S.hurry; e = 1; fade = 0.4; come = 0.18; }   // the same chords, the other way: x is the distance again
    else if (p === 'dive') { name = 'back'; level = 0.62 - 0.2 * x; bright = 0.55 - 0.2 * x; e = 0.55 * (1 - x); fade = 0.6; }                // one chord held through the passage, leaning on home
    else if (p === 'land') {                                 // it goes on by itself after the film has stopped telling
      const s = t - S.homeAt; name = 'home'; level = 0.8 * (0.5 + 0.5 * smooth(0, 1.6, s)) * (1 - smooth(6, 15, s)); bright = 0.46; e = 0.4 * (1 - smooth(2.5, 9, s)); fade = 1.2; come = 0.4;
      if (s > 16) S.part = 'off';
    }
    const cut = p === 'point' || p === 'off';                // the point is silence: only the room goes on ringing
    const dt = clamp(t - S.t, 0, 0.2); S.t = t;
    S.lv += (level - S.lv) * (1 - Math.exp(-dt / (cut ? 0.06 : 0.25))); S.come += (1 - S.come) * (1 - Math.exp(-dt / come));
    S.level = level; S.e = e; S.bright = bright; S.want = name; S.fade = fade;
    padG.gain.setTargetAtTime(level * PAD[style], t, cut ? 0.06 : 0.35);
    bassG.gain.setTargetAtTime(name && CHORDS[name].bass ? level * 0.1 : 0, t, cut ? 0.06 : 0.4);
    padF.frequency.setTargetAtTime(240 + 3100 * bright * bright, t, 0.4);
    const moving = p === 'pass' || p === 'white' || p === 'out' || p === 'back' || p === 'dive';
    airG.gain.setTargetAtTime(moving ? 0.008 + 0.05 * S.hurry : 0, t, 0.3); airF.frequency.setTargetAtTime(420 + 1600 * S.hurry, t, 0.3);
  }

  // ---- the moving voice: a grid of sixteenths (twice as fine on the way back)
  function step(n, t) {
    let fresh = false;                                       // chords change on the beat (at once, where the film has just turned a corner)
    if ((n % 4 === 0 || S.now) && S.want !== S.chord) { padTo(S.want, S.fade, t); fresh = true; }
    S.now = false;
    const c = CHORDS[S.chord], p = S.part; if (!c || S.lv < 0.03 || p === 'point' || p === 'off' || p === 'rise') return;
    const e = S.e, beat = n % 4 === 0, half = n % 2 === 0, back = p === 'back', fall = back || p === 'dive', lv = S.lv, v = lv * S.come;
    const root = c.bass ? c.bass + 24 : 0, mark = fresh && root && p !== 'white' && p !== 'dive';
    if (style === 'pulse') {                                 // a string plucked up and down the chord, and a clock
      if (mark) pluck(t, root, 0.13 * lv);                   // a new place: the string sounds the ground it stands on
      if ((back || e > 0.55 || half) && e > 0.1) {
        const m = arp(c, e > 0.5, fall), vel = (0.05 + 0.075 * e) * (beat ? 1.3 : 1) * v;
        if (vel > 0.002) pluck(t, m, vel);
      }
      if (half && e > 0.2 && !fall) tick(t, (beat ? 0.034 : 0.017) * e * S.come);
    } else {                                                 // organ, the endless stair, and a great bell for every new place
      if ((back || half) && e > 0.1) { const vel = (0.06 + 0.07 * e) * v; if (vel > 0.002) stair(t, c, fall ? -1 : 1, vel); }
      const since = n - S.bellN;                             // (and one more if a place lasts ten beats; never two close together)
      if (beat && root && !fall && p !== 'white' && (mark ? since >= 16 : since >= 40)) { S.bellN = n; bell(t, root, (p === 'land' ? 0.15 : 0.2) * lv, 6.5, 1.41, 2.4); }
    }
  }
  function run() {
    const t = now(); apply(t);
    if (S.next < t) S.next = t + 0.03;                       // the tab was asleep: start again from here
    while (S.next < t + 0.14) { step(S.n++, S.next); S.next += STEP * (S.part === 'back' ? 0.5 : 1); }
  }
  if (!manual) S.timer = setInterval(run, 30);

  return {
    style, tick: run,
    // part: 'off' | 'rise' | 'pass' | 'white' | 'out' | 'point' | 'back' | 'dive' | 'land'
    // x: how far along (0..1); for 'out' and 'back' the distance L. hurry: 0..1
    set(part, x = 0, hurry = 0) {
      if (S.part === 'land' && part === 'land') return;
      if (part !== S.part) {
        S.from = { level: S.level, bright: S.bright, e: S.e }; S.now = true;
        // these four begin on a downbeat of their own. No note is moving when they do, so nobody hears the bar line shift
        if (part === 'pass' || part === 'out' || part === 'back' || part === 'land') { S.n = 0; S.next = now() + 0.03; S.come = 0; S.bellN = -99; S.m = part === 'back' ? 999 : 0; S.dir = 1; }
        if (part === 'back') { S.come = 0.5; S.lv = 0.35; }      // the way back takes the third beat from the heart: its first note has to be heard
      }
      S.part = part; S.x = x; S.hurry = clamp(hurry, 0, 1); if (part === 'land') S.homeAt = now();
    },
    // everything, drawn back in: a breath that keeps rising, then stops dead
    swell(sec = 4.5) {
      const t = now() + 0.01;
      {
        const s = ctx.createBufferSource(), f = filter('bandpass', 260, 1.2), g = G(0); s.buffer = noise; s.loop = true;
        f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(5200, t + sec);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + sec * 0.4); g.gain.exponentialRampToValueAtTime(0.3, t + sec); g.gain.setTargetAtTime(0, t + sec, 0.03);
        s.connect(f); f.connect(g); g.connect(bus); g.connect(toRoom); s.start(t); s.stop(t + sec + 0.4);
      }
    },
    stop() { clearInterval(S.timer); try { bus.disconnect(); } catch (err) { /* already gone */ } for (const b of banks) for (const s of b.slots) { s.a.stop(); s.b.stop(); } b1.stop(); b2.stop(); air.stop(); }
  };
}

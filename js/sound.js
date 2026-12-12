// Sound, made in the browser. Nothing is downloaded. It stays silent until the visitor has
// touched the page once (browsers ask for that), and joins in from wherever the film is.
import { createScore } from './score.js';

export function createSound(style = 'rise') {
  let ctx = null, master = null, on = true, score = null, at = ['off', 0, 0];
  const now = () => ctx.currentTime, live = () => ctx && ctx.state === 'running' && on;

  function build() {
    master = ctx.createGain(); master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    score = createScore(ctx, master, style); score.set(...at);
  }

  function thump(t, g, f = 68) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.16);
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    o.connect(a); a.connect(master); o.start(t); o.stop(t + 0.3);
  }

  return {
    get on() { return on; },
    // call from a real click, key or touch
    unlock() {
      if (!on) return;
      try {
        if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); build(); }
        if (ctx.state === 'suspended') ctx.resume();
      } catch (err) { ctx = null; }
    },
    toggle(v) { on = v; if (ctx) master.gain.setTargetAtTime(on ? 0.85 : 0, now(), 0.08); },
    beat(strength = 1) { if (!live()) return; const t = now() + 0.01; thump(t, 0.5 * strength); thump(t + 0.15, 0.32 * strength, 58); },
    // the monitor tone, which then sinks into the dark
    flat(hold = 1.6) {
      if (!live()) return;
      const t = now(), o = ctx.createOscillator(), a = ctx.createGain();
      o.frequency.setValueAtTime(988, t); o.frequency.setValueAtTime(988, t + hold); o.frequency.exponentialRampToValueAtTime(110, t + hold + 4.5);
      a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.06, t + 0.03); a.gain.setValueAtTime(0.06, t + hold); a.gain.exponentialRampToValueAtTime(0.0001, t + hold + 4.5);
      o.connect(a); a.connect(master); o.start(t); o.stop(t + hold + 4.6);
    },
    // the music. Called with where the film is: part (see score.js), how far along, how hurried
    music(part, x = 0, hurry = 0) {
      at = part === 'land' ? ['off', 0, 0] : [part, x, hurry];      // the last chord rings out by itself; it is not owed to anyone who starts listening later
      if (score) score.set(part, x, hurry);
    },
    // which way the music is played: the visitor's choice, at any time
    style(name) { if (name === style) return; style = name; if (score) { score.stop(); score = createScore(ctx, master, style); score.set(...at); } },
    bell() {
      if (!live()) return;
      const t = now();
      [[1318.5, 0.09], [1975.5, 0.05], [2637, 0.03]].forEach(([f, g]) => {
        const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f;
        a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.02); a.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        o.connect(a); a.connect(master); o.start(t); o.stop(t + 2.5);
      });
    },
    hush(sec) { if (ctx && on) master.gain.setTargetAtTime(0, now(), sec / 3); },
    wake(sec) { if (ctx && on) master.gain.setTargetAtTime(0.85, now(), sec / 3); },
    // everything drawn back in, for this many seconds
    rewind(sec) { if (live()) score.swell(sec); },
    land() { if (!live()) return; const t = now() + 0.01; thump(t, 0.8, 52); thump(t + 0.5, 0.5); thump(t + 0.65, 0.32, 58); }
  };
}

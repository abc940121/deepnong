// Outside the passage. One number drives all of it: how far you are from home.
// Every layer is built around home in its own unit and shrunk by that distance, so the view can
// only widen, and home stays in the middle of the picture the whole way out.
// Earth, Moon, Sun and planets stand where they really are at the moment the visitor left.
// The few things everyone knows by name carry it: the name rides with the thing and shrinks with it.
import * as T from '../vendor/three.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => a + (b - a) * k;
// log10 of each layer's unit in km
const U = { km5: 5, au: 8.174927, kau: 11.174927, ly: 12.975921, kly: 15.975921, mly: 18.975921, gly: 21.975921 };
export const L0 = 4.08;            // where you come out: 12,000 km from the centre of the Earth
export const L_GROUND = 3.83;      // almost touching it
export const L_END = 26.75;        // everything there is, as one point
export const KM = { earth: 6371, light: 299792.458 };
const EDGE = 46.5;                 // radius of the observable universe, billions of light-years
// stars people know by name: galactic longitude and latitude in degrees, distance in light-years, colour
const STARS = [['acen', 315.73, -0.68, 4.37, [1, 0.93, 0.8]], ['sirius', 227.23, -8.89, 8.6, [0.8, 0.88, 1]], ['altair', 47.74, -8.91, 16.73, [0.95, 0.96, 1]], ['vega', 67.45, 19.24, 25.04, [0.82, 0.89, 1]]];

function rng(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const gaussOf = R => () => Math.sqrt(-2 * Math.log(1 - R() * 0.999999)) * Math.cos(TAU * R());

// ---------- shaders ----------
const POINT_V = `
attribute vec3 color; attribute vec4 aData;        // size in px, brightness, its own phase, one spare
uniform float uScale, uPx, uAlpha, uTime, uCore, uGrow, uTw, uMin;
varying float vA; varying vec3 vC; varying vec2 vS;
void main(){
  vec3 p = (modelMatrix*vec4(position, 1.0)).xyz*uScale;
  float r = length(p);
  vec4 mv = viewMatrix*vec4(p, 1.0);
  float d = length(mv.xyz);
  mv.xyz *= min(1.0, 300.0/d);                     // what is far away is sky
  gl_Position = projectionMatrix*mv;
  float px = aData.x*uPx*(1.0 + uGrow*(1.0 - smoothstep(0.15, 2.5, d)));
  gl_PointSize = max(px, uMin*uPx);
  float core = uCore > 0.0 ? smoothstep(uCore*0.3, uCore, r) : 1.0;      // shrunk into home: the next layer has it
  float tw = 1.0 - uTw*(0.5 + 0.5*sin(uTime*(0.7 + aData.z) + aData.z*50.0));
  vA = aData.y*uAlpha*smoothstep(0.02, 0.22, d)*core*clamp(px/(uMin*uPx), 0.3, 1.0)*tw;
  vC = color; vS = aData.zw;
}`;
const DOT_F = `
varying float vA; varying vec3 vC;
void main(){ float r = length(gl_PointCoord - 0.5)*2.0; float a = smoothstep(1.0, 0.0, r); gl_FragColor = vec4(vC*a*sqrt(a)*vA, 1.0); }`;
// a galaxy seen from far away: a tilted smear with a bright middle
const GAL_F = `
varying float vA; varying vec3 vC; varying vec2 vS;
void main(){
  vec2 q = (gl_PointCoord - 0.5)*2.0; float c = cos(vS.x), s = sin(vS.x), edge = smoothstep(1.0, 0.72, length(q));
  q = vec2(q.x*c + q.y*s, (q.y*c - q.x*s)/vS.y);
  float r2 = dot(q, q);
  gl_FragColor = vec4(vC*(exp(-r2*3.4)*0.75 + exp(-r2*42.0))*edge*vA, 1.0);
}`;
const GLOW_V = `
uniform float uScale, uPx, uSize;
void main(){
  vec4 mv = viewMatrix*vec4((modelMatrix*vec4(position, 1.0)).xyz*uScale, 1.0);
  mv.xyz *= min(1.0, 300.0/length(mv.xyz));
  gl_Position = projectionMatrix*mv; gl_PointSize = uSize*uPx;
}`;
const GLOW_F = `
uniform vec3 uCol; uniform float uAlpha, uHot;
void main(){
  float r = length(gl_PointCoord - 0.5)*2.0;
  float core = smoothstep(uHot, uHot*0.45, r), halo = pow(max(0.0, 1.0 - r), 3.4);
  gl_FragColor = vec4((uCol*halo*0.85 + mix(uCol, vec3(1.0), 0.75)*core)*uAlpha, 1.0);
}`;
// a ball drawn on a flat card by following each line of sight: the Earth, the Moon, and the edge of everything
const BALL_V = `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const BALL_F = `
uniform vec3 uC, uSun, uFx, uFy, uFz; uniform float uR, uAlpha, uTime, uHave, uKind;
uniform sampler2D tDay, tNight, tCloud;
varying vec3 vW;
void main(){
  vec3 ro = cameraPosition - uC, rd = normalize(vW - cameraPosition);
  float b = dot(ro, rd), h = b*b - dot(ro, ro) + uR*uR;
  float miss = sqrt(max(dot(ro, ro) - b*b, 0.0));
  float hit = clamp((uR - miss)/max(fwidth(miss), 1e-7) + 0.5, 0.0, 1.0)*step(b, 0.0);
  vec3 n = normalize(ro + (-b - sqrt(max(h, 0.0)))*rd);
  float ndl = dot(n, uSun);
  vec3 col = vec3(0.0), halo = vec3(0.0);
  if (uKind < 0.5) {
    vec3 e = vec3(dot(uFx, n), dot(uFy, n), dot(uFz, n));
    float u1 = atan(e.y, e.x)/6.2831853 + 0.5, u2 = fract(u1 + 0.5) - 0.5;
    vec2 uv = vec2(fwidth(u1) < fwidth(u2) + 1e-6 ? u1 : u2, asin(clamp(e.z, -1.0, 1.0))/3.14159265 + 0.5);
    vec3 day = mix(vec3(0.02, 0.07, 0.2), pow(texture2D(tDay, uv).rgb, vec3(2.2)), uHave);
    float cl = smoothstep(0.08, 0.9, texture2D(tCloud, uv + vec2(uTime*0.00035, 0.0)).r)*uHave;
    float nl = texture2D(tNight, uv).r*uHave;
    float sun = clamp(ndl*1.12 + 0.1, 0.0, 1.0);
    vec3 dusk = mix(vec3(1.0, 0.5, 0.24), vec3(1.0), smoothstep(0.0, 0.3, ndl));
    float sea = smoothstep(0.0, 0.03, day.b - max(day.r, day.g)*1.15);
    vec3 c = day*sun*dusk*1.5;
    c += vec3(1.0, 0.93, 0.8)*pow(max(dot(n, normalize(uSun - rd)), 0.0), 70.0)*sea*sun*0.55;
    c = mix(c, vec3(1.0)*sun*dusk*1.15, cl*0.94);
    float night = 1.0 - smoothstep(-0.2, 0.08, ndl);
    c += day*vec3(0.03, 0.045, 0.09)*night + vec3(0.018, 0.022, 0.035)*cl*night;
    c += vec3(1.0, 0.7, 0.36)*nl*nl*3.0*night*(1.0 - cl*0.75);
    c += vec3(0.16, 0.42, 1.0)*pow(1.0 - max(dot(n, -rd), 0.0), 2.4)*(0.06 + sun)*0.85;
    col = pow(c, vec3(0.4545));
    float hgt = max(miss - uR, 0.0)/uR;
    halo = vec3(0.3, 0.56, 1.0)*(exp(-hgt/0.014)*0.7 + exp(-hgt/0.07)*0.13)*smoothstep(-0.3, 0.25, dot(normalize(ro - b*rd), uSun))*step(b, 0.0);
  } else if (uKind < 1.5) {
    col = pow(vec3(0.5, 0.49, 0.47)*clamp(ndl*1.1, 0.0, 1.0) + vec3(0.018, 0.021, 0.027), vec3(0.4545));      // its dark side is never black: the Earth lights it
  } else {
    float x = miss/uR, in1 = step(x, 1.0);
    halo = vec3(1.0, 0.56, 0.3)*((exp(-pow((1.0 - x)/0.03, 2.0))*in1 + exp(-max(x - 1.0, 0.0)/0.025)*(1.0 - in1)*0.6)*0.5 + pow(min(x, 1.0), 5.0)*0.07*in1)*step(b, 0.0);
    hit = 0.0;
  }
  gl_FragColor = vec4(mix(halo, col, hit)*uAlpha, hit*uAlpha);
}`;
const FADE_V = `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FADE_F = `uniform float uA; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, uA); }`;
const soft = { blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true };
const solid = { blending: T.NormalBlending, premultipliedAlpha: true, depthWrite: false, depthTest: false, transparent: true };

// ---------- points ----------
function bag(n) {
  const p = new Float32Array(n * 3), c = new Float32Array(n * 3), d = new Float32Array(n * 4); let i = 0;
  return { p, c, d, get n() { return i; }, add(x, y, z, col, size, bright, a = 0, b = 1) {
    if (i >= n) return; p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; c[i * 3] = col[0]; c[i * 3 + 1] = col[1]; c[i * 3 + 2] = col[2];
    d[i * 4] = size; d[i * 4 + 1] = bright; d[i * 4 + 2] = a; d[i * 4 + 3] = b; i++;
  } };
}
function ball(R, out) { const z = 2 * R() - 1, ph = TAU * R(), s = Math.sqrt(1 - z * z); out[0] = s * Math.cos(ph); out[1] = s * Math.sin(ph); out[2] = z; return out; }

// the stars near home, in light-years: a few close by, more and more further out, the far ones already lying in the disc.
// With them, the galaxy as it looks from inside: a band of far light across the sky, brighter towards its centre.
function makeStars(R, n) {
  const b = bag(n), G = gaussOf(R), v = [0, 0, 0], band = n * 0.42 | 0;
  for (let i = 0; i < n - band; i++) {
    const r = i % 3 ? 4.2 + 4200 * Math.pow(R(), 0.8) : 4.2 * Math.pow(10, R() * 3), m = R(), t = R(); ball(R, v);
    const z = v[2] * r * (r > 260 ? Math.pow(260 / r, 0.85) : 1);
    const col = t < 0.58 ? [1, 0.97, 0.93] : t < 0.8 ? [0.74, 0.84, 1] : t < 0.95 ? [1, 0.84, 0.62] : [1, 0.62, 0.46];
    b.add(v[0] * r, v[1] * r, z, col, 1.5 + 4.6 * Math.pow(m, 7), 0.2 + 0.8 * Math.pow(m, 2.4), R() * 3);
  }
  while (b.n < n) {
    const mid = R() < 0.5, lon = mid ? G() * 0.75 : TAU * R(), near = Math.exp(-lon * lon / 0.2), lat = G() * (0.085 + 0.075 * near);
    if (Math.abs(lat + 0.02 * Math.sin(lon * 3)) < 0.022 && R() < 0.8) continue;                  // the dark lane down its middle
    const r = 9000 + R() * 21000, k = R();
    b.add(r * Math.cos(lat) * Math.cos(lon), r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat), [lerp(0.82, 1, near), lerp(0.88, 0.9, near), lerp(1, 0.74, near)], 1.5 + k * 0.9, 0.1 + 0.22 * k + 0.1 * near, R() * 3);
  }
  return b;
}
// the galaxy, in thousands of light-years, seen from where home is: 26,700 light-years from its centre
function makeGalaxy(R, n) {
  const b = bag(n), G = gaussOf(R), v = [0, 0, 0], SUN = 26.7;
  const put = (x, y, z, col, size, br) => b.add(x + SUN, y, z, col, size, br, R() * 3);
  const bulge = n * 0.1 | 0, disc = n * 0.28 | 0, halo = 160, ca = Math.cos(0.47), sa = Math.sin(0.47);
  for (let i = 0; i < bulge; i++) {
    if (i % 2) { const x = G() * 5.2, y = G() * 1.7; put(x * ca - y * sa, x * sa + y * ca, G() * 1.1, [1, 0.8, 0.55], 1.5 + R() * 1.2, 0.1 + 0.2 * R()); }
    else put(G() * 2.4, G() * 2.4, G() * 1.7, [1, 0.84, 0.6], 1.5 + R() * 1.3, 0.1 + 0.22 * R());
  }
  for (let i = 0; i < disc; i++) {
    const r = Math.min(56, -6.5 * (Math.log(1 - R() * 0.999) + Math.log(1 - R() * 0.999))), th = TAU * R();
    put(r * Math.cos(th), r * Math.sin(th), G() * 0.32, [0.95, 0.88, 0.78], 1.5 + R(), 0.14 + 0.3 * R());
  }
  for (let i = 0, m = n - bulge - disc - halo; i < m; i++) {
    const j = R() < 0.6 ? (R() < 0.5 ? 0 : 2) : (R() < 0.5 ? 1 : 3);
    const r = Math.min(54, 3.5 - 16 * Math.log(1 - 0.97 * R())), w = 0.5 + r * 0.035, dr = G() * w, t = R();
    const th = j * Math.PI / 2 + 0.6 + Math.log(r / 3.5) / 0.231 + G() * 0.05, x = (r + dr) * Math.cos(th), y = (r + dr) * Math.sin(th), z = G() * 0.22;
    if (t < 0.035) put(x, y, z, [1, 0.42, 0.58], 2.6 + 2 * R(), 0.9);                       // where stars are being born
    else if (t < 0.09) put(x, y, z, [0.7, 0.82, 1], 2.4 + 2.6 * R(), 1);
    else if (dr < -0.5 * w) put(x, y, z, [0.8, 0.62, 0.5], 1.5 + R(), 0.14 + 0.2 * R());    // dust on the inside of each arm
    else put(x, y, z, [0.74 + 0.16 * R(), 0.83, 1], 1.5 + 1.3 * R(), 0.3 + 0.5 * R());
  }
  for (let i = 0; i < halo; i++) { const r = 8 + R() * R() * 90; ball(R, v); put(v[0] * r, v[1] * r, v[2] * r, [1, 0.78, 0.55], 2.2, 0.4); }
  return b;
}
// knots joined by threads: the way matter is laid out at the largest scales
function makeWeb(R, knots, n, place, o) {
  const b = bag(n), G = gaussOf(R), N = [], v = [0, 0, 0];
  for (let i = 0; i < knots; i++) N.push(place(v).slice());
  const edges = [], near = new Float32Array(knots);
  for (let i = 0; i < knots; i++) {
    const best = [];
    for (let j = 0; j < knots; j++) {
      if (j === i) continue;
      const dx = N[i][0] - N[j][0], dy = N[i][1] - N[j][1], dz = N[i][2] - N[j][2], d = dx * dx + dy * dy + dz * dz;
      if (best.length < o.links || d < best[best.length - 1][0]) { best.push([d, j]); best.sort((p, q) => p[0] - q[0]); if (best.length > o.links) best.pop(); }
    }
    near[i] = Math.sqrt(best[0][0]);
    for (const [, j] of best) edges.push([i, j]);
  }
  for (let k = 0; k < n; k++) {
    if (R() < o.knot) {
      const i = R() * knots | 0, s = near[i] * 0.13;
      o.add(b, N[i][0] + G() * s, N[i][1] + G() * s, N[i][2] + G() * s, 1, R);
    } else {
      const [i, j] = edges[R() * edges.length | 0], t = R(), A = N[i], B = N[j];
      const len = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), s = len * 0.04;
      o.add(b, lerp(A[0], B[0], t) + G() * s, lerp(A[1], B[1], t) + G() * s, lerp(A[2], B[2], t) + G() * s, Math.pow(Math.abs(2 * t - 1), 3), R);
    }
  }
  return b;
}
const galLB = (l, bb, r) => [r * Math.cos(bb * RAD) * Math.cos(l * RAD), r * Math.cos(bb * RAD) * Math.sin(l * RAD), r * Math.sin(bb * RAD)];
// other galaxies, in millions of light-years. Far: strung along threads, evenly, as far as a billion light-years.
// Near: the neighbours where they really are, and a scatter of the ones around them.
const aGalaxy = (R, b, x, y, z, warm, big = 0, br = 0) => b.add(x, y, z, R() < 0.25 + warm * 0.5 ? [1, 0.86, 0.68] : [0.8, 0.87, 1],
  big || 3.4 + Math.pow(R(), 3) * 6, br || 0.4 + 0.6 * R(), R() * Math.PI, 0.3 + 0.7 * R());
const makeGalaxies = (R, n) => makeWeb(R, 700, n, inBall(R, 1050), { links: 2, knot: 0.3, add: (b, x, y, z, w) => aGalaxy(R, b, x, y, z, w) });
function makeNeighbours(R) {
  const b = bag(520), v = [0, 0, 0];
  for (const [r, l, lat, size, br] of [[0.163, 280.5, -32.9, 5.5, 0.9], [0.2, 302.8, -44.3, 4, 0.7], [2.54, 121.2, -21.6, 10, 1], [2.73, 133.6, -31.3, 7, 0.8]]) {
    const p = galLB(l, lat, r); aGalaxy(R, b, p[0], p[1], p[2], 0, size, br);
  }
  for (let i = 0; i < 56; i++) { const r = 0.08 * Math.pow(10, R() * 1.75); ball(R, v); aGalaxy(R, b, v[0] * r, v[1] * r, v[2] * r, 0.6, 2.4 + R(), 0.25 + 0.3 * R()); }
  while (b.n < 520) { const r = 3 * Math.pow(10, R() * 1.7); ball(R, v); aGalaxy(R, b, v[0] * r, v[1] * r, v[2] * r * 0.6, 0.2, 3.4 + Math.pow(R(), 2) * 7, 0.45 + 0.55 * R()); }
  return b;
}
const inBall = (R, radius) => out => { do { out[0] = 2 * R() - 1; out[1] = 2 * R() - 1; out[2] = 2 * R() - 1; } while (out[0] * out[0] + out[1] * out[1] + out[2] * out[2] > 1); out[0] *= radius; out[1] *= radius; out[2] *= radius; return out; };
const thread = (bg, x, y, z, w, R) => bg.add(x, y, z, [lerp(0.5, 1, w), lerp(0.56, 0.8, w), lerp(1, 0.56, w)], 1.4 + R() * 0.9 + w * 0.9, 0.12 + 0.3 * R() + w * 0.3, R() * 3);

// ---------- where things are, at a given moment ----------
const SE = Math.sin(23.4393 * RAD), CE = Math.cos(23.4393 * RAD);
const fromEcl = (x, y, z, out) => out.set(x, z, -y);           // the plane of the planets lies flat; its north is up
function fromGround(x, y, z, turn, out) {                       // Earth's own frame (x through 0°E on the equator, z north)
  const c = Math.cos(turn), s = Math.sin(turn), xq = x * c - y * s, yq = x * s + y * c;
  return fromEcl(xq, yq * CE + z * SE, -yq * SE + z * CE, out);
}
// a, e, tilt, mean longitude, longitude of the nearest point, of the node, and how fast it goes round (degrees per century)
const PLANETS = [
  [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 149472.67411175, [0.75, 0.72, 0.7], 2.2],
  [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 58517.81538729, [1, 0.93, 0.75], 3.4],
  [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 35999.37244981, null, 0],
  [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499, [1, 0.55, 0.35], 2.6],
  [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775, [1, 0.86, 0.7], 4.2],
  [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201, [0.98, 0.88, 0.65], 3.8],
  [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, 428.48202785, [0.65, 0.9, 0.95], 3],
  [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 218.45945325, [0.5, 0.65, 1], 3]
];
function onOrbit(el, E, out) {                                  // a point on a planet's path, around the Sun
  const [a, e, I, , peri, node] = el, w = (peri - node) * RAD, O = node * RAD, i = I * RAD;
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
  out[0] = (cw * cO - sw * sO * ci) * xp + (-sw * cO - cw * sO * ci) * yp;
  out[1] = (cw * sO + sw * cO * ci) * xp + (-sw * sO + cw * cO * ci) * yp;
  out[2] = sw * si * xp + cw * si * yp;
  return out;
}
function planetAt(el, cy, out) {
  const M = ((el[3] + el[6] * cy - el[4]) % 360) * RAD; let E = M;
  for (let k = 0; k < 8; k++) E = E - (E - el[1] * Math.sin(E) - M) / (1 - el[1] * Math.cos(E));
  return onOrbit(el, E, out);
}
function moonAt(cy, out) {                                       // from the Earth, in km, in the plane of the planets
  const s = d => Math.sin(d * RAD), c = d => Math.cos(d * RAD);
  const lon = 218.32 + 481267.881 * cy + 6.29 * s(135 + 477198.87 * cy) - 1.27 * s(259.3 - 413335.36 * cy) + 0.66 * s(235.7 + 890534.22 * cy)
    + 0.21 * s(269.9 + 954397.74 * cy) - 0.19 * s(357.5 + 35999.05 * cy) - 0.11 * s(186.5 + 966404.03 * cy);
  const lat = 5.13 * s(93.3 + 483202.02 * cy) + 0.28 * s(228.2 + 960400.89 * cy) - 0.28 * s(318.3 + 6003.15 * cy) - 0.17 * s(217.6 - 407332.21 * cy);
  const par = 0.9508 + 0.0518 * c(135 + 477198.87 * cy) + 0.0095 * c(259.3 - 413335.36 * cy) + 0.0078 * c(235.7 + 890534.22 * cy) + 0.0028 * c(269.9 + 954397.74 * cy);
  const r = 6378.14 / s(par);
  out[0] = r * c(lat) * c(lon); out[1] = r * c(lat) * s(lon); out[2] = r * s(lat);
  return out;
}

// tags: the element the names are written into (may be missing: then nothing is named)
export function createCosmos({ renderer, small, tags }) {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.004, 1000);
  const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0);
  const v1 = new T.Vector3(), v2 = new T.Vector3(), fwd = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), ql = new T.Quaternion();
  const q0 = new T.Quaternion(), qS = new T.Quaternion(), qG = new T.Quaternion();
  const shared = { uPx: { value: 1 }, uTime: { value: 0 } };
  const few = small ? 0.4 : 1;

  // which way the galaxy lies, seen from the plane of the planets
  const eclDir = (lon, lat, out) => fromEcl(Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), out);
  const GX = eclDir(266.84, -5.54, new T.Vector3()), GZ = eclDir(180.02, 29.81, new T.Vector3());
  GZ.addScaledVector(GX, -GZ.dot(GX)).normalize();
  const GY = new T.Vector3().crossVectors(GZ, GX);
  const qGal = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(GX, GY, GZ));
  const qEcl = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0)));

  function layer(b, o) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(b.p, 3)); g.setAttribute('color', new T.BufferAttribute(b.c, 3)); g.setAttribute('aData', new T.BufferAttribute(b.d, 4));
    g.setDrawRange(0, b.n);
    const u = { uScale: { value: 1 }, uPx: shared.uPx, uTime: shared.uTime, uAlpha: { value: 0 }, uCore: { value: o.core || 0 }, uGrow: { value: o.grow || 0 }, uTw: { value: o.tw || 0 }, uMin: { value: o.min || 1.6 } };
    const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, vertexShader: POINT_V, fragmentShader: o.frag || DOT_F, ...soft }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = o.order || 0; if (o.basis) m.quaternion.copy(o.basis);
    scene.add(m);
    return { m, u, unit: o.unit, g, n: b.n };
  }
  // size: how large the whole layer is, in its own unit. Shrunk into a small place, its light would pile up and burn out, so it dims.
  function show(Ly, L, a, size = 0, ref = 1, pw = 1.4) {
    if (!Ly) return;
    const sc = Math.pow(10, Ly.unit - L); if (size) a *= Math.min(1, Math.pow(size * sc / ref, pw));
    Ly.u.uScale.value = sc; Ly.u.uAlpha.value = a; Ly.m.visible = a > 0.004;
  }
  function glow(col, hot, order) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(3), 3));
    const u = { uScale: { value: 1 }, uPx: shared.uPx, uSize: { value: 30 }, uAlpha: { value: 0 }, uHot: { value: hot }, uCol: { value: new T.Color(col[0], col[1], col[2]) } };
    const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, vertexShader: GLOW_V, fragmentShader: GLOW_F, ...soft }));
    m.frustumCulled = false; m.renderOrder = order; scene.add(m);
    return { m, u };
  }
  const card = new T.PlaneGeometry(2, 2);
  function sphere(kind, order, tex) {
    const u = { uC: { value: new T.Vector3() }, uSun: { value: new T.Vector3(1, 0, 0) }, uFx: { value: new T.Vector3(1, 0, 0) }, uFy: { value: new T.Vector3(0, 1, 0) }, uFz: { value: new T.Vector3(0, 0, 1) },
      uR: { value: 1 }, uAlpha: { value: 1 }, uTime: shared.uTime, uHave: { value: 0 }, uKind: { value: kind },
      tDay: { value: tex ? tex[0] : null }, tNight: { value: tex ? tex[1] : null }, tCloud: { value: tex ? tex[2] : null } };
    const m = new T.Mesh(card, new T.ShaderMaterial({ uniforms: u, vertexShader: BALL_V, fragmentShader: BALL_F, ...solid }));
    m.frustumCulled = false; m.renderOrder = order; scene.add(m);
    return { m, u };
  }
  // put a ball's card where it is seen from: big enough to hold its outline and the air around it
  function place(S, centre, radius) {
    const D = camera.position.distanceTo(centre);
    S.m.position.copy(centre); S.m.quaternion.copy(camera.quaternion);
    S.m.scale.setScalar(1.6 * radius * D / Math.sqrt(Math.max(D * D - radius * radius, 0.02 * D * D)));
    S.u.uC.value.copy(centre); S.u.uR.value = radius;
    return D;
  }

  // the Earth as it is: NASA's Blue Marble by day, its city lights by night, and its clouds
  let loaded = 0;
  const loader = new T.TextureLoader(), tex = ['images/earth-day' + (small ? '-2k' : '') + '.jpg', 'images/earth-night.jpg', 'images/earth-clouds.jpg'].map(url => {
    const t = loader.load(url, () => { if (++loaded === 3) earth.u.uHave.value = 1; });
    t.wrapS = 1000; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());      // 1000: the map repeats around the globe
    return t;
  });
  const earth = sphere(0, 10, tex), moon = sphere(1, 11), rim = sphere(2, 2);
  const sun = glow([1, 0.84, 0.62], 0.045, 5), home = glow([0.55, 0.72, 1], 0.16, 12);
  const pale = new T.Color(0.55, 0.72, 1), warm = new T.Color(1, 0.72, 0.4);

  // paths of the planets and of the Moon
  const orbits = new T.Group(); orbits.quaternion.copy(qEcl); orbits.visible = false; scene.add(orbits);
  const lineMat = new T.LineBasicMaterial({ color: 0x8fa6d8, opacity: 0, ...soft }), homeMat = new T.LineBasicMaterial({ color: 0xffb866, opacity: 0, ...soft });
  PLANETS.forEach((el, k) => {
    const n = 220, p = new Float32Array((n + 1) * 3), o = [0, 0, 0];
    for (let i = 0; i <= n; i++) { onOrbit(el, i / n * TAU, o); p[i * 3] = o[0]; p[i * 3 + 1] = o[1]; p[i * 3 + 2] = o[2]; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    const ln = new T.Line(g, k === 2 ? homeMat : lineMat); ln.frustumCulled = false; orbits.add(ln);
  });
  const ringGeo = new T.BufferGeometry(); ringGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(181 * 3), 3));
  const moonMat = new T.LineBasicMaterial({ color: 0xb8c4e0, opacity: 0, ...soft }), ring = new T.Line(ringGeo, moonMat);
  ring.frustumCulled = false; ring.visible = false; scene.add(ring);

  // the points: made a little at a time, after the page is up
  const Ls = {}, todo = [
    () => { Ls.stars = layer(makeStars(rng(11), 52000 * few | 0), { unit: U.ly, core: 0.02, grow: 2.2, tw: 0.22, basis: qGal }); },
    () => {
      const R = rng(5), G = gaussOf(R), b = bag(8 + (7000 * few | 0));
      for (const el of PLANETS) b.add(0, 0, 0, el[7] || [0, 0, 0], el[8], el[7] ? 1 : 0);
      for (let i = 8; i < b.p.length / 3; i++) {
        const belt = i % 3 === 0, r = belt ? 2.15 + R() * 1.15 : 30 + R() * R() * 22 + G() * 2, th = TAU * R(), z = G() * r * (belt ? 0.06 : 0.09);
        b.add(r * Math.cos(th), r * Math.sin(th), z, belt ? [0.8, 0.74, 0.66] : [0.66, 0.78, 1], 1.5 + R() * 0.8, 0.1 + 0.25 * R(), R() * 3);
      }
      Ls.solar = layer(b, { unit: U.au, basis: qEcl, order: 4 });
      const mb = bag(1); mb.add(0, 0, 0, [0.88, 0.89, 0.93], 5.4, 1); Ls.moon = layer(mb, { unit: U.km5, order: 9 });
    },
    () => {
      const R = rng(7), b = bag(12000 * few | 0), v = [0, 0, 0];
      for (let i = 0; i < b.p.length / 3; i++) { const r = 2 + 98 * Math.pow(R(), 0.9); ball(R, v); b.add(v[0] * r, v[1] * r, v[2] * r, [0.7, 0.8, 1], 1.5 + R() * 1.1, 0.12 + 0.36 * R(), R() * 3); }
      Ls.oort = layer(b, { unit: U.kau, core: 0.03, grow: 2 });
    },
    () => {                                                       // the ones with a name, where they really are
      const b = bag(STARS.length); for (const s of STARS) { const p = galLB(s[1], s[2], s[3]); b.add(p[0], p[1], p[2], s[4], 5.2, 1, 1.7); }
      Ls.known = layer(b, { unit: U.ly, basis: qGal, tw: 0.15, order: 3 });
    },
    () => { Ls.galaxy = layer(makeGalaxy(rng(3), 90000 * few | 0), { unit: U.kly, grow: 1.6, basis: qGal, order: 1 }); },
    () => {
      Ls.galaxies = layer(makeGalaxies(rng(23), 22000 * few | 0), { unit: U.mly, grow: 1.6, basis: qGal, frag: GAL_F, min: 2.4 });
      Ls.near = layer(makeNeighbours(rng(29)), { unit: U.mly, core: 0.014, grow: 1.6, basis: qGal, frag: GAL_F, min: 2.4 });
    },
    () => { const R = rng(31); Ls.web = layer(makeWeb(R, small ? 700 : 1400, 70000 * few | 0, inBall(R, 9), { links: 3, knot: 0.28, add: thread }), { unit: U.gly, grow: 1.2 }); },
    () => { const R = rng(41); Ls.all = layer(makeWeb(R, small ? 1100 : 2400, 110000 * few | 0, inBall(R, EDGE), { links: 3, knot: 0.3, add: thread }), { unit: U.gly, grow: 0.8 }); }
  ];
  let warming = false;
  function warmUp() {                                             // one piece per idle moment
    if (warming) return; warming = true;
    (function next() { if (!todo.length) return; todo.shift()(); setTimeout(next, 60); })();
  }

  // the streak: instead of wiping the picture, dim it
  const veil = new T.Mesh(card, new T.ShaderMaterial({ uniforms: { uA: { value: 1 } }, vertexShader: FADE_V, fragmentShader: FADE_F, blending: T.NormalBlending, depthTest: false, depthWrite: false, transparent: true }));
  veil.frustumCulled = false; const veilScene = new T.Scene(); veilScene.add(veil);

  const moonKm = new T.Vector3(), sunAu = new T.Vector3(), north = new T.Vector3(), tmp = [0, 0, 0];

  // ---------- names ----------
  // Each has a stretch of the way out on which it can be read: it comes in large, shrinks with what it names, and leaves.
  const HOME = new T.Vector3(), planetAu = PLANETS.map(() => new T.Vector3());
  const inGal = (l, b, r) => { const p = galLB(l, b, r); return new T.Vector3(p[0], p[1], p[2]).applyQuaternion(qGal); };
  const scaled = (p, unit) => (L, v) => v.copy(p).multiplyScalar(Math.pow(10, unit - L));
  const NAMES = [], placed = [];
  // key, where it is, [comes in from, to, leaves from, to], sizes [[L, px], ...]; r: from its middle to its edge, in px; up: written above it;
  // major: also read on the way back, when there is only time for a few
  const addName = (key, at, w, px, o = {}) => NAMES.push({ key, at, w, px, r: o.r, up: !!o.up, major: !!o.major, el: null, wide: 1, free: 0, side: -1, on: false });
  const around = (key, at, Lc, o, stay = 1) => addName(key, at, [Lc + 0.05, Lc + 0.3, Lc + stay, Lc + stay + 0.28], [[Lc + 0.3, 17.5], [Lc + stay + 0.28, 11.5]], o);   // Lc: where its distance from home fills the view
  addName('earth', scaled(HOME, 0), [4.3, 4.6, 9.2, 9.5], [[4.6, 30], [6.6, 16], [9.5, 13]], { r: () => C.ePx, major: true });
  addName('sun', scaled(sunAu, U.au), [5.2, 5.7, 10.3, 10.8], [[5.5, 26], [8, 17], [10.8, 13]], { r: L => lerp(20, 8, smooth(6, 10, L)), major: true });
  addName('solar', scaled(sunAu, U.au), [10.75, 11.05, 12.9, 13.4], [[11, 24], [13.4, 12]], { r: L => 30 * Math.pow(10, U.au - L) * C.f * 0.6, major: true });
  addName('milky', scaled(inGal(0, 0, 26.7), U.kly), [17.15, 17.5, 20.4, 20.8], [[17.4, 30], [19.6, 14], [20.8, 12]], { r: L => Math.min(0.2 * C.H, 54 * Math.pow(10, U.kly - L) * C.f * 0.34), major: true });
  addName('all', scaled(HOME, 0), [24.05, 24.3, 25.3, 25.7], [[24.2, 28], [25.7, 12]], { r: L => Math.min(0.36 * C.H, EDGE * Math.pow(10, U.gly - L) * C.f), major: true });
  addName('moon', (L, v) => v.copy(moonKm).multiplyScalar(Math.pow(10, -L)), [5.75, 6.05, 6.75, 7.1], [[5.9, 19], [7.1, 12]], { up: true, r: () => 4 });
  addName('sun', scaled(HOME, 0), [13.5, 13.8, 15, 15.4], [[13.8, 15], [15.4, 12]], { r: () => 4 });           // among the other stars, home is one of them
  addName('solar', scaled(HOME, 0), [17.3, 17.6, 18.3, 18.7], [[17.6, 15], [18.7, 12]], { r: () => 5 });             // and in the galaxy, a place in one of its arms
  addName('andromeda', scaled(inGal(121.2, -21.6, 2.54), U.mly), [19.4, 19.7, 20.35, 20.7], [[19.7, 18], [20.7, 12]], { r: () => 6 });
  ['mercury', 'venus', null, 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].forEach((key, k) => { if (key) around(key, scaled(planetAu[k], U.au), U.au + Math.log10(PLANETS[k][0]), { r: () => 3 }); });
  for (const s of STARS) around(s[0], scaled(inGal(s[1], s[2], s[3]), U.ly), U.ly + Math.log10(s[3]), { r: () => 4 }, 0.8);       // they crowd together sooner
  function sizeAt(pts, L) {
    let i = 1; while (i < pts.length - 1 && L > pts[i][0]) i++;
    const a = pts[i - 1], b = pts[i];
    return a[1] * Math.pow(b[1] / a[1], clamp((L - a[0]) / (b[0] - a[0]), -0.6, 1));      // before its first size it is larger still
  }
  let nameT = 0;
  function drawNames(L) {
    if (!tags) return;
    const now = performance.now(), dt = Math.min(0.1, (now - nameT) / 1000), W = C.W, H = C.H, k = small ? 0.86 : 1; nameT = now; placed.length = 0;
    for (const n of NAMES) {
      let a = n.el ? smooth(n.w[0], n.w[1], L) * (1 - smooth(n.w[2], n.w[3], L)) * C.nameA : 0, x = 0, y = 0;
      if (C.nameFew && !n.major) a = 0;
      if (a > 0.004) {
        n.at(L, v1);
        if (v2.copy(v1).sub(camera.position).dot(fwd) < 0.02) a = 0;
        else { v1.project(camera); x = (v1.x + 1) / 2 * W; y = (1 - v1.y) / 2 * H; a *= smooth(-20, 40, Math.min(x, W - x)) * smooth(-20, 40, Math.min(y, H - y)); }   // it leaves with what it names
      }
      if (a <= 0.004) { if (n.on) { n.on = false; n.el.style.opacity = 0; } n.free = 0; n.side = -1; continue; }
      const px = Math.max(10, Math.min(sizeAt(n.px, L) * k, (W - 24) / n.wide)), w = n.wide * px, h = px * 1.3, gap = (n.r ? n.r(L) : 0) + 6 + px * 0.25;   // never wider than the screen
      const cx = clamp(x, w / 2 + 12, W - w / 2 - 12), tops = n.up ? [y - gap - h, y + gap] : [y + gap, y - gap - h];
      let side = -1, top = 0;
      for (let s = 0; s < 2 && side < 0; s++) {                   // under it; over it if that place is taken; nowhere if both are
        const t = clamp(tops[s], H * 0.07, H * 0.885 - h), x0 = cx - w / 2 - 6, x1 = cx + w / 2 + 6, y0 = t - 3, y1 = t + h + 3;
        if (!placed.some(r => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1])) { side = s; top = t; placed.push([x0, y0, x1, y1]); }
      }
      if (side < 0) n.free = Math.max(0, n.free - dt * 6);
      else {
        if (n.side >= 0 && side !== n.side && n.free > 0.05) n.free = 0;       // it had to change sides: come in again rather than jump
        n.side = side; n.free = Math.min(1, n.free + dt * 3.5);
        n.el.style.transform = `translate(${(cx - w / 2).toFixed(1)}px,${top.toFixed(1)}px)`; n.el.style.fontSize = px.toFixed(1) + 'px';
      }
      n.el.style.opacity = (a * n.free * 0.92).toFixed(3); n.on = true;
    }
  }
  // the angle of view is given for a wide screen; an upright one opens taller, so that as much fits across it
  function lens() {
    const k = Math.min(1.7, Math.max(1, 0.8 / camera.aspect));
    camera.fov = 2 * Math.atan(Math.tan(C.deg * RAD / 2) * k) / RAD; camera.updateProjectionMatrix();
    C.f = camera.projectionMatrix.elements[5] * C.H / 2;
  }
  const C = {
    camera, L: L0, f: 1, deg: 50, yaw: 0, pitch: 0, pulse: 0, ping: 0, W: 1, H: 1, ePx: 0, moonPx: null, moonGap: 0, nameA: 1, nameFew: false,
    build() { while (todo.length) todo.shift()(); },
    // dict: what each thing is called, in the visitor's language
    say(dict) {
      if (!tags) return;
      for (const n of NAMES) {
        if (!n.el) { n.el = document.createElement('span'); tags.appendChild(n.el); }
        n.el.textContent = dict[n.key] || ''; n.el.style.fontSize = '100px'; n.el.style.opacity = 0; n.on = false; n.free = 0; n.side = -1;
      }
      for (const n of NAMES) n.wide = n.el.offsetWidth / 100;        // measured once; from here on its width follows its size
    },
    warmUp,
    size(W, H) {
      camera.aspect = W / H; C.W = W; C.H = H; lens();
      shared.uPx.value = renderer.getPixelRatio() * H / 900;
    },
    fov(deg) { if (C.deg === deg) return; C.deg = deg; lens(); },
    // when: a Date. lon, lat: roughly where the visitor is, in degrees
    begin(when, lon, lat) {
      const days = when.getTime() / 86400000 - 10957.5, cy = days / 36525, turn = ((280.46061837 + 360.98564736629 * days) % 360) * RAD;
      const e = planetAt(PLANETS[2], cy, tmp); fromEcl(-e[0], -e[1], -e[2], sunAu);
      earth.u.uSun.value.copy(sunAu).normalize(); moon.u.uSun.value.copy(earth.u.uSun.value);
      fromGround(1, 0, 0, turn, earth.u.uFx.value); fromGround(0, 1, 0, turn, earth.u.uFy.value); fromGround(0, 0, 1, turn, earth.u.uFz.value);
      north.copy(earth.u.uFz.value);
      const m = moonAt(cy, tmp); fromEcl(m[0], m[1], m[2], moonKm);
      // the Moon's path: a circle through where it is now
      const a = v1.copy(moonKm).normalize(), b = v2.crossVectors(Y, a).normalize(), r = moonKm.length() / 1e5, rp = ringGeo.attributes.position;
      for (let i = 0; i <= 180; i++) { const t = i / 180 * TAU; rp.setXYZ(i, (a.x * Math.cos(t) + b.x * Math.sin(t)) * r, (a.y * Math.cos(t) + b.y * Math.sin(t)) * r, (a.z * Math.cos(t) + b.z * Math.sin(t)) * r); }
      rp.needsUpdate = true;
      C.build();
      const sp = Ls.solar.g.attributes.position;
      PLANETS.forEach((el, k) => { const p = planetAt(el, cy, tmp); sp.setXYZ(k, p[0], p[1], p[2]); fromEcl(p[0], p[1], p[2], planetAu[k]).add(sunAu); });
      sp.needsUpdate = true;
      Ls.solar.m.position.copy(sunAu); sun.m.position.copy(sunAu); Ls.moon.m.position.copy(moonKm).multiplyScalar(1e-5);
      // three places to look back from: straight above the visitor, above the planets, above the galaxy
      const zen = fromGround(Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), turn, new T.Vector3());
      const look = (from, up, out) => out.setFromRotationMatrix(m4.lookAt(from, v1.set(0, 0, 0), up));
      look(zen, north, q0);
      const side = zen.y < 0 ? -1 : 1, flat = v2.set(zen.x, 0, zen.z);
      if (flat.lengthSq() < 1e-4) flat.set(1, 0, 0);
      const cS = flat.normalize().multiplyScalar(Math.cos(34 * RAD)).addScaledVector(Y, side * Math.sin(34 * RAD)).clone();
      look(cS, v2.copy(Y).multiplyScalar(side), qS);
      const gs = cS.dot(GZ) < 0 ? -1 : 1;
      const cG = new T.Vector3().addScaledVector(GX, -Math.cos(20 * RAD) * Math.cos(38 * RAD)).addScaledVector(GY, -Math.sin(20 * RAD) * Math.cos(38 * RAD)).addScaledVector(GZ, gs * Math.sin(38 * RAD));
      look(cG, v2.copy(GZ).multiplyScalar(gs), qG);
      C.yaw = C.pitch = C.pulse = C.ping = 0; C.nameA = 1; C.nameFew = false; C.fov(50);
    },
    set(L) {
      C.L = L;
      q.slerpQuaternions(q0, qS, smooth(5.4, 8.3, L)); const g = smooth(11.2, 16, L); if (g > 0) q.slerp(qG, g);
      camera.position.set(0, 0, 1).applyQuaternion(q);
      camera.quaternion.copy(q).multiply(ql.setFromAxisAngle(Y, C.yaw)).multiply(ql.setFromAxisAngle(X, C.pitch));
      camera.updateMatrixWorld(); camera.getWorldDirection(fwd);
      const inv = Math.pow(10, -L), f = C.f;
      // home
      const R = Math.min(0.985, KM.earth * inv), ePx = R / Math.sqrt(1 - R * R) * f, eA = smooth(0.5, 1.5, ePx);
      earth.m.visible = eA > 0; earth.u.uAlpha.value = eA; C.ePx = ePx;
      if (eA > 0) place(earth, v1.set(0, 0, 0), R);
      const mc = v2.copy(moonKm).multiplyScalar(inv), mD = place(moon, mc, KM.earth * 0.2727 * inv), mPx = KM.earth * 0.2727 * inv / mD * f;
      const ahead = v1.copy(mc).sub(camera.position).dot(fwd) > 0;
      moon.u.uAlpha.value = smooth(0.4, 1.2, mPx); moon.m.visible = ahead && mPx > 0.4; moon.m.renderOrder = mD > 1 ? 9 : 11;
      show(Ls.moon, L, (1 - smooth(2.4, 5, mPx)) * (1 - smooth(6.9, 7.7, L)));      // too small to be a ball, or showing its dark side: a pale mark, so it can be found
      const ringA = smooth(5.2, 5.7, L) * (1 - smooth(7, 7.9, L)) * (0.3 + 0.7 * C.ping);
      ring.visible = ringA > 0.004; moonMat.opacity = ringA; ring.scale.setScalar(Math.pow(10, U.km5 - L));
      C.moonPx = ahead && L < 7.4 ? mc.project(camera) : null;
      if (C.moonPx) { const e0 = v1.set(0, 0, 0).project(camera); C.moonGap = Math.hypot((mc.x - e0.x) * C.W / 2, (mc.y - e0.y) * C.H / 2); }
      // the Sun and what goes round it
      const au = Math.pow(10, U.au - L), oA = smooth(7.6, 8.4, L) * (1 - smooth(10.9, 11.8, L));
      sun.u.uScale.value = au; sun.u.uSize.value = lerp(250, 46, smooth(7.6, 11, L)); sun.u.uAlpha.value = 1 - smooth(10.8, 11.8, L); sun.m.visible = L < 11.8;
      orbits.visible = oA > 0.004; orbits.scale.setScalar(au); orbits.position.copy(sunAu).multiplyScalar(au); lineMat.opacity = oA * 0.34; homeMat.opacity = oA * 0.5;
      show(Ls.solar, L, 1 - smooth(11, 11.9, L));
      if (Ls.solar) Ls.solar.g.setDrawRange(0, L > 7.8 ? Ls.solar.n : 8);     // from near the ground, only the planets are stars
      show(Ls.oort, L, smooth(10.8, 12, L) * (1 - smooth(13.4, 14.2, L)), 100, 0.8);
      // the stars, the galaxy, the others, the web
      // each layer is gone before its own outer edge comes into the picture; the next one is there by then
      if (Ls.stars) Ls.stars.u.uCore.value = lerp(0.02, 0.1, smooth(14.4, 15.6, L));      // the ones nearest home would pile up into a white blot
      show(Ls.stars, L, 1 - smooth(15.9, 16.7, L));
      show(Ls.known, L, smooth(12.6, 13.4, L) * (1 - smooth(15.9, 16.7, L)));
      show(Ls.galaxy, L, smooth(15.6, 16.8, L) * (1 - smooth(19.6, 20.6, L)), 50, 1.8, 1.3);
      show(Ls.near, L, smooth(16.8, 18.4, L) * (1 - smooth(21.6, 22.3, L)), 150, 2.5, 1.5);
      show(Ls.galaxies, L, lerp(1.7, 1, smooth(20.6, 21.6, L)) * smooth(17.4, 19, L) * (1 - smooth(21.7, 22.3, L)));      // few of them are near: seen from among them they need more light
      show(Ls.web, L, 2.4 * smooth(20.8, 21.8, L) * (1 - smooth(22.5, 23, L)));
      const edge = EDGE * Math.pow(10, U.gly - L), ePix = edge * f;      // how large everything looks from here
      show(Ls.all, L, smooth(21.9, 22.9, L) * (1 - smooth(26.1, 26.6, L)) * Math.min(1, Math.pow(ePix / 380, 2)) * (1 + 5 * (1 - smooth(8, 70, ePix))) * (1 + 1.8 * (1 - smooth(23, 23.7, L))));
      const rA = smooth(23, 24.2, L) * (1 - smooth(25.7, 26.3, L));
      rim.m.visible = rA > 0.004; rim.u.uAlpha.value = rA; if (rim.m.visible) place(rim, v1.set(0, 0, 0), edge);
      // home, once it is too small to see: a pale blue dot, then one warm point
      const far = smooth(9.6, 11.4, L), last = smooth(25.2, 26.6, L);
      home.u.uCol.value.copy(pale).lerp(warm, far);
      home.u.uAlpha.value = (1 - smooth(0.8, 2.6, ePx)) * (0.85 + 0.6 * C.pulse);
      home.u.uSize.value = lerp(lerp(20, 30, far), 46, last) * (1 + 0.9 * C.pulse);
      home.m.visible = home.u.uAlpha.value > 0.004;
      drawNames(L);
    },
    // where the Moon is on screen, in px, while it can be seen
    // gap: how far it stands from the Earth on screen
    moon() { const p = C.moonPx; return p && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 ? { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight, gap: C.moonGap } : null; },
    // streak: 0 for a clean picture, towards 1 to let the last frames linger
    render(time, streak = 0) {
      shared.uTime.value = time;
      if (streak > 0) { renderer.autoClear = false; veil.material.uniforms.uA.value = 1 - streak; renderer.render(veilScene, camera); renderer.render(scene, camera); renderer.autoClear = true; }
      else renderer.render(scene, camera);
    }
  };
  return C;
}

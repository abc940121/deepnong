// The passage: everything that is drawn in the dark. No story here, only the place.
// Units are CSS pixels, so the page can stand in the same space as a real sheet.
import * as T from '../vendor/three.js';

const TAU = Math.PI * 2;
export const S_END = 22000;                  // how far it is to the light
const R = 900, LEN = 15000;                  // radius of the dust, and how far ahead it exists
const K = [TAU / 15000, TAU / 6100, TAU / 12000, TAU / 5200];
const ORIGIN = new T.Vector3(0, 9000, 0);    // the passage hangs above the page
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
export const LEN_AHEAD = LEN;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// The line the passage follows. It wanders, then straightens out before the light.
export function axis(s, out) {
  const e = 1 - smooth(S_END - 12000, S_END - 3000, s);
  return out.set(
    e * (700 * Math.sin(s * K[0] + 0.6) + 180 * Math.sin(s * K[1] + 2.1)),
    e * (420 * Math.sin(s * K[2] + 1.7) + 120 * Math.sin(s * K[3] + 0.4)),
    -s).add(ORIGIN);
}
const AXIS = `
uniform float uEnd; uniform vec3 uO;
vec3 axis(float s){
  float e = 1.0 - smoothstep(uEnd - 12000.0, uEnd - 3000.0, s);
  return uO + vec3(e*(700.0*sin(s*${K[0]}+0.6)+180.0*sin(s*${K[1]}+2.1)), e*(420.0*sin(s*${K[2]}+1.7)+120.0*sin(s*${K[3]}+0.4)), -s);
}`;

const DUST_V = `
attribute vec4 seed;                      // where along, which angle, how deep in the shell, dust or ring
uniform float uS, uLen, uR, uTime, uPx, uOpen;
varying float vA; varying vec3 vC;
${AXIS}
float beat(float p){
  float a = (p - 0.14)/0.03, b = (p - 0.258)/0.013, c = (p - 0.29)/0.019, d = (p - 0.324)/0.014, e = (p - 0.5)/0.055;
  return 0.11*exp(-0.5*a*a) - 0.16*exp(-0.5*b*b) + exp(-0.5*c*c) - 0.26*exp(-0.5*d*d) + 0.26*exp(-0.5*e*e);
}
void main(){
  float ring = step(0.5, seed.w);
  float s = uS - uLen*0.06 + mod(seed.x*uLen - uS, uLen);
  float ri = floor(s/750.0);
  s = mix(s, ri*750.0, ring);
  vec3 c = axis(s);
  vec3 t = normalize(axis(s + 8.0) - c);
  vec3 n = normalize(cross(vec3(0.0,1.0,0.0), t));
  vec3 b = cross(t, n);
  float ang = seed.y*6.28318 + (1.0 - ring)*(0.35*sin(uTime*0.07 + seed.z*31.0) + s*0.00009);
  float rad = uR*mix(0.5 + 1.25*pow(seed.z, 0.7), 1.0 + 0.36*beat(fract(seed.y + ri*0.137)), ring);
  vec4 mv = modelViewMatrix*vec4(c + (n*cos(ang) + b*sin(ang))*rad, 1.0);
  float d = max(-mv.z, 1.0);
  gl_Position = projectionMatrix*mv;
  float big = step(0.975, fract(seed.z*91.7))*(1.0 - ring);      // a few are near and out of focus
  float size = mix(mix(mix(2.2, 5.2, fract(seed.z*17.3)), 34.0, big), 4.4, ring);
  float px = size*uPx*1000.0/d;
  gl_PointSize = clamp(px, 1.6*uPx, 90.0*uPx);
  float thin = clamp(px/(1.6*uPx), 0.3, 1.0);
  float fog = smoothstep(uLen*0.9, uLen*0.2, d)*smoothstep(30.0, 500.0, d);
  float tw = 0.7 + 0.3*sin(uTime*1.1 + seed.y*50.0);
  float gone = 1.0 - smoothstep(uEnd - 200.0, uEnd + 1800.0, s);
  vA = fog*tw*uOpen*gone*thin*mix(1.0, 0.06, big)*2.5;
  vC = mix(vec3(0.42,0.52,0.74), vec3(1.0,0.74,0.42), smoothstep(uEnd - 15000.0, uEnd - 1500.0, s));
  vC = mix(vC, vC*0.55 + 0.4, ring);
}`;
const MOTE_V = `
attribute vec4 seed;
uniform float uTime, uPx, uMote;
varying float vA; varying vec3 vC;
void main(){
  vec3 p = position + vec3(sin(uTime*0.05 + seed.x*40.0), cos(uTime*0.04 + seed.y*40.0), sin(uTime*0.03 + seed.z*40.0))*140.0;
  vec4 mv = modelViewMatrix*vec4(p, 1.0);
  float d = max(-mv.z, 1.0);
  gl_Position = projectionMatrix*mv;
  float px = mix(2.6, 6.2, seed.z*seed.z)*uPx*1000.0/d;
  gl_PointSize = clamp(px, 1.6*uPx, 40.0*uPx);
  vA = uMote*clamp(px/(1.6*uPx), 0.45, 1.0)*smoothstep(15000.0, 2500.0, d)*smoothstep(40.0, 700.0, d)*(0.6 + 0.4*sin(uTime*0.9 + seed.y*60.0))*2.3;
  vC = mix(vec3(0.5,0.58,0.78), vec3(1.0,0.78,0.5), seed.w*seed.w*0.6);
}`;
const DOT_F = `
varying float vA; varying vec3 vC;
void main(){ float r = length(gl_PointCoord - 0.5)*2.0; float a = smoothstep(1.0, 0.0, r); gl_FragColor = vec4(vC*a*sqrt(a)*vA, 1.0); }`;
// strands of light that run the length of the passage and turn slowly around it
const STRAND_V = `
attribute vec3 seed;                      // how far ahead, which angle, its own phase
uniform float uS, uLen, uR, uOpen;
varying float vA; varying vec3 vC;
${AXIS}
void main(){
  float s = uS - uLen*0.04 + seed.x*uLen;
  vec3 c = axis(s);
  vec3 t = normalize(axis(s + 8.0) - c);
  vec3 n = normalize(cross(vec3(0.0,1.0,0.0), t));
  vec3 b = cross(t, n);
  float ang = seed.y*6.28318 + s*0.00013 + 0.25*sin(s*0.0004 + seed.z*6.0);
  float rad = uR*(1.0 + 0.12*sin(s*0.0007 + seed.z*9.0));
  vec4 mv = modelViewMatrix*vec4(c + (n*cos(ang) + b*sin(ang))*rad, 1.0);
  float d = max(-mv.z, 1.0);
  gl_Position = projectionMatrix*mv;
  float dash = smoothstep(0.25, 0.9, sin(s*0.0021 + seed.z*40.0)*0.5 + 0.5);
  float fog = smoothstep(uLen*0.85, uLen*0.12, d)*smoothstep(60.0, 900.0, d);
  float gone = 1.0 - smoothstep(uEnd - 200.0, uEnd + 1800.0, s);
  vA = fog*dash*uOpen*gone*0.46;
  vC = mix(vec3(0.36,0.46,0.72), vec3(1.0,0.72,0.4), smoothstep(uEnd - 15000.0, uEnd - 1500.0, s));
}`;
const STRAND_F = `varying float vA; varying vec3 vC; void main(){ gl_FragColor = vec4(vC*vA, 1.0); }`;
const UV_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }`;
const LIGHT_F = `
uniform float uGain, uTime; varying vec2 vUv;
void main(){
  vec2 p = vUv*2.0 - 1.0; float r = length(p), ang = atan(p.y, p.x);
  float core = smoothstep(0.16, 0.0, r);
  float halo = pow(max(0.0, 1.0 - r), 3.0);
  float rays = 0.5 + 0.5*sin(ang*5.0 + uTime*0.05)*sin(ang*11.0 - uTime*0.04 + 1.3);
  rays = mix(0.6, rays, smoothstep(0.12, 0.5, r));
  float wide = pow(max(0.0, 1.0 - r), 1.6)*0.1;
  vec3 c = mix(vec3(1.0,0.72,0.4), vec3(1.0,0.97,0.9), smoothstep(0.55, 0.0, r));
  gl_FragColor = vec4(c*(core*1.7 + halo*(0.3 + 0.55*rays) + wide)*uGain, 1.0);
}`;

const soft = { blending: T.AdditiveBlending, depthWrite: false, transparent: true };

export function createPassage({ canvas, view, cam, page, small }) {
  let renderer;
  // the drawing is kept between frames so that, on the way back, light can leave a streak
  try { renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); }
  catch (err) { return null; }
  renderer.setClearColor(0x040507, 1);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 5, 500000);
  const v1 = new T.Vector3(), m4 = new T.Matrix4(), q1 = new T.Quaternion(), dir = new T.Vector3();
  let W = 1, H = 1;

  // dust and rings
  const u = { uS: { value: 0 }, uLen: { value: LEN }, uR: { value: R }, uEnd: { value: S_END }, uO: { value: ORIGIN },
    uTime: { value: 0 }, uPx: { value: 1 }, uOpen: { value: 0 } };
  const N = small ? 26000 : 72000, seed = new Float32Array(N * 4);
  for (let i = 0; i < N * 4; i += 4) { seed[i] = Math.random(); seed[i + 1] = Math.random(); seed[i + 2] = Math.random(); seed[i + 3] = i < N * 4 * 0.16 ? 1 : 0; }
  const dg = new T.BufferGeometry();
  dg.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
  dg.setAttribute('seed', new T.BufferAttribute(seed, 4));
  const dust = new T.Points(dg, new T.ShaderMaterial({ uniforms: u, vertexShader: DUST_V, fragmentShader: DOT_F, ...soft }));
  dust.frustumCulled = false; scene.add(dust);
  const strands = new T.Group(), sm = new T.ShaderMaterial({ uniforms: u, vertexShader: STRAND_V, fragmentShader: STRAND_F, ...soft });
  for (let i = 0, n = small ? 14 : 26; i < n; i++) {
    const V = 280, sd = new Float32Array(V * 3), ph = Math.random(), at = (i + 0.6 * Math.random()) / n, g = new T.BufferGeometry();
    for (let j = 0; j < V; j++) { sd[j * 3] = j / (V - 1); sd[j * 3 + 1] = at; sd[j * 3 + 2] = ph; }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(V * 3), 3)); g.setAttribute('seed', new T.BufferAttribute(sd, 3));
    const ln = new T.Line(g, sm); ln.frustumCulled = false; strands.add(ln);
  }
  scene.add(strands);

  // motes: the dark around the page is not empty
  const mu = { uTime: u.uTime, uPx: u.uPx, uMote: { value: 0 } };
  const M = small ? 2600 : 7000, mp = new Float32Array(M * 3), ms = new Float32Array(M * 4);
  for (let i = 0; i < M; i++) {
    mp[i * 3] = (Math.random() - 0.5) * 19000; mp[i * 3 + 1] = Math.random() * 13000 - 1800; mp[i * 3 + 2] = (Math.random() - 0.5) * 19000;
    ms[i * 4] = Math.random(); ms[i * 4 + 1] = Math.random(); ms[i * 4 + 2] = Math.random(); ms[i * 4 + 3] = Math.random();
  }
  const mg = new T.BufferGeometry();
  mg.setAttribute('position', new T.BufferAttribute(mp, 3));
  mg.setAttribute('seed', new T.BufferAttribute(ms, 4));
  const motes = new T.Points(mg, new T.ShaderMaterial({ uniforms: mu, vertexShader: MOTE_V, fragmentShader: DOT_F, ...soft }));
  motes.frustumCulled = false; scene.add(motes);

  // the light
  const light = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: { uGain: { value: 1 }, uTime: u.uTime }, vertexShader: UV_V, fragmentShader: LIGHT_F, ...soft }));
  axis(S_END + 2600, light.position); light.scale.setScalar(6400); light.frustumCulled = false; scene.add(light);

  const newFrame = () => ({ pos: new T.Vector3(), tan: new T.Vector3(), n: new T.Vector3(), b: new T.Vector3() });
  function frameAt(s, F) {
    axis(s, F.pos); axis(s + 8, v1);
    F.tan.subVectors(v1, F.pos).normalize(); F.n.crossVectors(Y, F.tan).normalize(); F.b.crossVectors(F.tan, F.n);
    return F;
  }

  // the page, standing in the same space
  const sheet = new T.Object3D(); sheet.rotation.x = -Math.PI / 2; sheet.updateMatrixWorld();
  const z = v => (Math.abs(v) < 1e-9 ? 0 : +v.toFixed(9));

  const P = {
    camera, renderer, small, f: 1, s: 0, open: 0, mote: 0, gain: 1,
    size() {
      W = window.innerWidth; H = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
      renderer.setSize(W, H, false);
      camera.aspect = W / H; camera.updateProjectionMatrix();
      P.f = camera.projectionMatrix.elements[5] * H / 2;
      u.uPx.value = renderer.getPixelRatio() * H / 900;
    },
    fov(deg) { camera.fov = deg; camera.updateProjectionMatrix(); P.f = camera.projectionMatrix.elements[5] * H / 2; },
    // exactly where you sit when you read the page: the sheet fills the view, pixel for pixel
    pagePose(lift = 1) {
      camera.position.set(0, P.f * lift, 0);
      m4.lookAt(camera.position, v1.set(0, 0, 0), dir.set(0, 0, -1));
      camera.quaternion.setFromRotationMatrix(m4);
    },
    syncPage() {
      camera.updateMatrixWorld();
      const e = camera.matrixWorldInverse.elements, o = sheet.matrixWorld.elements, f = P.f;
      view.style.perspective = f + 'px';
      cam.style.transform = `translateZ(${f}px)matrix3d(${z(e[0])},${z(-e[1])},${z(e[2])},${z(e[3])},${z(e[4])},${z(-e[5])},${z(e[6])},${z(e[7])},${z(e[8])},${z(-e[9])},${z(e[10])},${z(e[11])},${z(e[12])},${z(-e[13])},${z(e[14])},${z(e[15])})translate(${W / 2}px,${H / 2}px)`;
      page.style.transform = `translate(-50%,-50%)matrix3d(${z(o[0])},${z(o[1])},${z(o[2])},${z(o[3])},${z(-o[4])},${z(-o[5])},${z(-o[6])},${z(-o[7])},${z(o[8])},${z(o[9])},${z(o[10])},${z(o[11])},${z(o[12])},${z(o[13])},${z(o[14])},${z(o[15])})`;
    },
    freePage() { view.style.perspective = ''; cam.style.transform = ''; page.style.transform = ''; },
    // where you are on the line, and which way you face
    railPose(rs, pos, quat) {
      const F = frameAt(rs.s, P._F || (P._F = newFrame()));
      pos.copy(F.pos).addScaledVector(F.n, rs.off.x).addScaledVector(F.b, rs.off.y);
      m4.lookAt(pos, axis(rs.s + (rs.back ? -1700 : 1700), v1), Y); quat.setFromRotationMatrix(m4);
      quat.multiply(q1.setFromAxisAngle(Y, rs.yaw)).multiply(q1.setFromAxisAngle(X, rs.pitch)).multiply(q1.setFromAxisAngle(Z, rs.roll));
    },
    // back to how it was before anyone came through
    reset() {
      P.s = 0; P.open = 0; P.mote = 0; P.gain = 1; P.fov(50);
    },
    render(time) {
      u.uS.value = P.s; u.uTime.value = time; u.uOpen.value = P.open; mu.uMote.value = P.mote;
      light.quaternion.copy(camera.quaternion);
      light.material.uniforms.uGain.value = P.gain * (0.3 + 0.7 * smooth(S_END - 16000, S_END - 4000, P.s)) * P.open;
      renderer.autoClear = true; renderer.render(scene, camera);
    }
  };
  P.size();
  return P;
}

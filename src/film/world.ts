import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { DESK, desk } from "./desk";

/** One stone slab, in metres. Its front faces the desk. */
const SLAB = { w: 64, h: 118, d: 14, face: -40, cols: 14, rows: 24, deep: 2 };
/** The sleeping city stands far away from everything else. */
export const CITY = -3000;

/** What a shot can set. Everything rests at 0. */
export const REST = { type: 0, lamp: 1, slit: 0, broken: 0, core: 0, ball: 0, ask: 0, screen: 0, risen: 0, dawn: 0, sun: -0.06, helix: 0, awake: 0, page: 3, wall: 1, more: 0, gust: 0, near: 0 };
export type State = typeof REST;

/** What to draw now. */
export type Now = {
  /** Seconds since the start. */
  t: number;
  /** How far the end credits have rolled over the picture, from 0 to 1. */
  credits: number;
  /** Camera x, y, z, the point it looks at, and how wide the lens is. */
  view?: number[];
  state?: Partial<State>;
  black?: number;
  paused?: boolean;
};

const common = /* glsl */ `
  uniform float time, lamp, slit, broken, core, ball, ask, screen, risen, dawn, sun, scale, helix, awake, wall, more, gust, near, thin, bar; uniform vec3 ballAt;
  varying vec3 at;
  const vec3 LAMP = vec3(-0.74, 1.62, ${DESK}.3), CORE = vec3(0.0, 56.0, ${SLAB.face - SLAB.d / 2}.0), WARM = vec3(1.0, 0.6, 0.27), EMBER = vec3(1.0, 0.24, 0.05);
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float grain(vec2 p) { return noise(p) * 0.5 + noise(p * 2.7) * 0.28 + noise(p * 9.0) * 0.14 + noise(p * 31.0) * 0.08; }
  vec3 sunward() { return normalize(vec3(0.0, sun, -1.0)); }
  vec3 sky(vec3 d) {
    float h = max(d.y, 0.0);
    // Night: the last cold light lies along the ground, so tall things stand black against it.
    vec3 night = vec3(0.052, 0.062, 0.076) * exp(-h * 6.0) + vec3(0.0035, 0.0045, 0.008);
    night *= 0.75 + 0.5 * noise(vec2(atan(d.x, -d.z) * 3.0, h * 9.0 + time * 0.01));
    vec2 s = vec2(atan(d.x, -d.z), d.y) * 110.0; float k = hash(floor(s));
    night += vec3(0.4, 0.42, 0.46) * step(0.988, k) * smoothstep(0.3, 0.0, length(fract(s) - 0.5)) * smoothstep(0.14, 0.45, h) * fract(k * 700.0);
    if (dawn <= 0.0) return night;
    float c = max(0.0, dot(d, sunward()));
    vec3 day = mix(vec3(0.27, 0.105, 0.036), vec3(0.03, 0.018, 0.02), smoothstep(0.0, 0.55, h));
    float veil = grain(vec2(atan(d.x, -d.z) * 2.2 + time * 0.003, h * 14.0));
    day *= 0.72 + 0.56 * veil;
    day += vec3(1.0, 0.44, 0.14) * (pow(c, 9.0) * 0.12 + pow(c, 70.0) * 0.3);
    return mix(night, day, dawn);
  }
  // The sun itself, which only the sky may show: mixed into the fog it would shine through stone.
  vec3 disc(vec3 d) { return vec3(3.4, 1.65, 0.62) * dawn * smoothstep(0.99735, 0.99765, dot(d, sunward())); }
  // Is this point in the shadow of the slab or the ball, seen from the sun?
  float sunlit(vec3 p) {
    vec3 l = sunward(); float s = (p.z - ${SLAB.face}.0) / -l.z; if (s < 0.0) return 1.0;
    vec3 q = p + l * s; float soft = 0.4 + s * 0.035;
    float slab = smoothstep(soft, -soft, abs(q.x) - ${SLAB.w / 2}.0) * smoothstep(soft, -soft, q.y - ${SLAB.h}.0) * (1.0 - smoothstep(0.0, 0.5, broken)) * wall;
    return 1.0 - slab;
  }
  // The light that falls through the open slab.
  float beam(vec3 p) {
    float far = p.z - ${SLAB.face}.0; if (far < 0.0 || slit <= 0.0) return 0.0;
    float soft = 0.25 + far * 0.05;
    return smoothstep(slit * 0.5 + far * 0.055 + soft, slit * 0.5 + far * 0.055 - soft, abs(p.x)) * smoothstep(${SLAB.h}.0 + far * 0.2, ${SLAB.h - 20}.0, p.y) * slit / (slit + 0.6 + far * 0.03);
  }
  vec3 fogged(vec3 c) {
    vec3 v = at - cameraPosition; float far = length(v);
    float y = v.y / 45.0, thick = exp(-max(cameraPosition.y, 0.0) / 45.0) * (abs(y) < 0.001 ? 1.0 : (1.0 - exp(-y)) / y);
    float veil = 0.7 + 0.6 * noise(at.xz * 0.006 + time * 0.006 + at.y * 0.012);
    vec3 d = v / far;
    return mix(c, sky(normalize(vec3(d.x, max(d.y, 0.0) * 0.4 + 0.012, d.z))) * mix(1.0, 0.6, dawn), 1.0 - exp(-far * mix(0.0009, 0.0007, dawn) * thick * veil));
  }
  // Everything that lights stone: a cold moon from the side, the sun, the ember inside, the beam and the desk lamp.
  vec3 lit(vec3 n) {
    vec3 moon = vec3(0.16, 0.19, 0.235) * max(dot(n, normalize(vec3(-0.86, 0.42, 0.3))), 0.0) + vec3(0.010, 0.012, 0.016) * (0.7 + 0.3 * n.y);
    vec3 day = vec3(1.6, 0.74, 0.3) * max(dot(n, sunward()) * 0.9 + 0.08, 0.0) * sunlit(at) + vec3(0.13, 0.07, 0.05);
    vec3 e = CORE - at, l = LAMP - at; float a = dot(e, e) + 30.0, b = dot(l, l) + 0.1;
    return mix(moon, day, dawn) + EMBER * core * 1500.0 * max(dot(n, e) / sqrt(a), 0.0) / a + vec3(1.0, 0.72, 0.42) * beam(at) * 1.3 * (0.25 + 0.75 * max(n.y, 0.0)) + WARM * lamp * 2.4 * max(dot(n, l) / sqrt(b), 0.0) / b;
  }`;
/** The height of the sand. It is level where people stand, and rises into dunes all around. */
const dunes = /* glsl */ `
  // A long climb on the side of the wind, a sharp crest, a steep fall.
  float ridge(float s) { float f = fract(s), g = f < 0.72 ? f / 0.72 : (1.0 - f) / 0.28; g = 1.0 - sqrt((1.0 - g) * (1.0 - g) + 0.006); return g * g * 0.55 + g * 0.45; }
  float dune(vec2 p) {
    float open = smoothstep(70.0, 620.0, length(vec2(p.x, p.y - clamp(p.y, -60.0, 300.0)))) * smoothstep(900.0, 1700.0, distance(p, vec2(0.0, ${CITY}.0)));
    float level = smoothstep(12.0, 90.0, length(vec2(max(abs(p.x) - 34.0, 0.0), p.y - clamp(p.y, -60.0, 90.0))));
    vec2 w = p + (vec2(noise(p * 0.0041), noise(p.yx * 0.0041 + 7.0)) - 0.5) * 130.0;
    float big = ridge(dot(w, vec2(0.0024, 0.0021)) + noise(p * 0.0016 + 3.0) * 1.5), small = ridge(dot(w, vec2(0.0125, 0.0085)) + noise(p * 0.006) * 1.2);
    return big * (16.0 + 70.0 * noise(p * 0.0011 + 11.0)) * open + small * 6.0 * open - 1.7 * level * (1.0 - open) * (1.0 - small);
  }`;
const vertex = "varying vec3 at; void main() { vec4 w = modelMatrix * vec4(position, 1.0); at = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";

export function play(canvas: HTMLCanvasElement, picture: string, read: () => Now, onFrame: (t: number, credits: number) => void) {
  const phone = innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.08, 9000);
  const state = Object.fromEntries(Object.entries(REST).map(([key, value]) => [key, { value }])) as Record<keyof State, { value: number }>;
  const uniforms = { ...state, time: { value: 0 }, scale: { value: 1 }, thin: { value: 1 }, bar: { value: 0 }, ballAt: { value: new THREE.Vector3() }, picture: { value: new THREE.Texture() } };
  const stone = (vertexShader: string, fragmentShader: string, more: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: common + vertexShader, fragmentShader: common + fragmentShader, ...more });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(8000, 48, 24), stone(vertex.replace("varying vec3 at;", ""), "void main() { vec3 d = normalize(at - cameraPosition); gl_FragColor = vec4(sky(d) + disc(d), 1.0); }", { side: THREE.BackSide, depthWrite: false }));
  dome.renderOrder = -1;
  scene.add(dome);

  // The slab is a wall of blocks, so it can open, break and come back.
  const size = new THREE.Vector3(SLAB.w / SLAB.cols, SLAB.h / SLAB.rows, SLAB.d / SLAB.deep);
  const slab = new THREE.InstancedMesh(
    new THREE.BoxGeometry(size.x, size.y, size.z),
    stone(
      /* glsl */ `attribute vec4 seed; varying vec3 rest, n;
      void main() {
        vec3 middle = instanceMatrix[3].xyz, p = position; n = normal;
        // The break spreads from the heart of the slab.
        float late = distance(middle.xy, CORE.xy) * 0.006, b = max(0.0, broken - late * min(1.0, broken * 3.0));
        vec3 axis = normalize(seed.xyz - 0.5); float turn = b * (0.5 + seed.w * 1.6), s = sin(turn), c = cos(turn);
        p = p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
        n = n * c + cross(axis, n) * s + axis * dot(axis, n) * (1.0 - c);
        rest = middle + position;
        vec3 out1 = normalize(middle - CORE + vec3(0.0, 0.0, (seed.y - 0.35) * 40.0)) * (12.0 + 34.0 * seed.w * seed.w);
        vec4 w = vec4(middle + p + out1 * b + vec3(sin(time * 0.2 + seed.x * 40.0), cos(time * 0.17 + seed.y * 40.0), 0.0) * 0.5 * min(b, 1.0), 1.0);
        w.x += sign(middle.x) * slit * 0.5;
        at = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
      }`,
      /* glsl */ `uniform sampler2D picture; varying vec3 rest, n;
      void main() {
        vec2 uv = abs(n.x) > 0.7 ? rest.zy : rest.xy;
        vec2 cell = vec2(${size.x.toFixed(4)}, ${size.y.toFixed(4)}), q = (fract(rest.xy / cell + vec2(0.0, 0.0)) - 0.5) * cell;
        float soft = fwidth(uv.x) + fwidth(uv.y), seam = smoothstep(0.05 + soft, 0.0, min(cell.x * 0.5 - abs(q.x), cell.y * 0.5 - abs(q.y)));
        float streaks = noise(vec2(uv.x * 0.9, uv.y * 0.03)) * 0.4 + noise(vec2(uv.x * 0.31, uv.y * 0.05)) * 0.6;
        float tone = (0.17 + 0.2 * grain(uv * 0.16) + 0.1 * grain(uv * 1.7)) * (0.7 + 0.5 * streaks) * (0.9 + 0.2 * hash(floor(rest.xy / cell)));
        tone *= 1.0 - 0.55 * seam / (1.0 + soft * 6.0);
        vec3 c = tone * lit(n);
        // The faces of the opening glow.
        c += vec3(1.0, 0.74, 0.45) * slit * 0.22 * step(0.9, abs(n.x)) * step(abs(rest.x), 0.2) * tone * 6.0;
        // Their light also catches the front edge, or a far view would be too thin to draw.
        c += vec3(1.0, 0.74, 0.45) * min(slit, 12.0) * 0.16 * step(0.9, n.z) * smoothstep(0.8, 0.0, abs(rest.x));
        // The slab becomes a screen.
        vec2 s = vec2(rest.x / 52.0 + 0.5, (rest.y - 56.0) / 32.32 + 0.5), edge = min(s, 1.0 - s);
        if (screen > 0.0 && rest.z > ${SLAB.face}.0 - 0.1 && min(edge.x, edge.y) > 0.0) {
          float wake = smoothstep(0.0, 0.25, screen * 1.5 - abs(s.x - 0.5) - hash(floor(rest.xy / cell)) * 0.35);
          c = mix(c, texture2D(picture, s).rgb * 0.85 * (1.0 - 0.35 * seam), wake);
        }
        gl_FragColor = vec4(fogged(c), 1.0);
      }`,
    ),
    SLAB.cols * SLAB.rows * SLAB.deep,
  );
  const spot = new THREE.Matrix4();
  for (let i = 0; i < slab.count; i++) {
    const [c, r, k] = [i % SLAB.cols, Math.floor(i / SLAB.cols) % SLAB.rows, Math.floor(i / SLAB.cols / SLAB.rows)];
    slab.setMatrixAt(i, spot.makeTranslation((c + 0.5) * size.x - SLAB.w / 2, (r + 0.5) * size.y, SLAB.face - (k + 0.5) * size.z));
  }
  const seeds = (count: number) => new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, Math.random), 4);
  slab.geometry.setAttribute("seed", seeds(slab.count));
  slab.frustumCulled = false;

  // A city of dark towers, with one window lit.
  const towers = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    stone(
      `attribute vec4 seed; varying vec3 n; varying vec4 own; void main() { own = seed; n = normal; vec4 w = instanceMatrix * vec4(position, 1.0); at = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      /* glsl */ `varying vec3 n; varying vec4 own;
      void main() {
        vec2 uv = abs(n.x) > 0.5 ? at.zy : at.xy, cell = floor(uv / vec2(3.4, 3.8)), q = fract(uv / vec2(3.4, 3.8));
        float soft = fwidth(uv.x) + fwidth(uv.y), pane = step(abs(n.y), 0.5) * step(0.24, q.x) * step(q.x, 0.76) * step(0.22, q.y) * step(q.y, 0.7) / (1.0 + soft * 1.4);
        vec3 c = (0.14 + 0.12 * grain(uv * 0.1)) * lit(n) * (1.0 - 0.55 * pane);
        // Lit windows go out one by one.
        float who = hash(cell + floor(own.xy * 900.0));
        c += mix(WARM, vec3(1.0, 0.82, 0.6), own.z) * pane * smoothstep(who + 0.015, who + 0.03, awake * 0.42) * (0.5 + 1.1 * fract(who * 57.0));
        gl_FragColor = vec4(fogged(c), 1.0);
      }`,
    ),
    phone ? 700 : 1300,
  );
  const side = Math.ceil(Math.sqrt(towers.count));
  for (let i = 0; i < towers.count; i++) {
    const [x, z] = [((i % side) - side / 2 + 0.5) * 46 + (Math.random() - 0.5) * 12, (Math.floor(i / side) - side * 0.3) * -46 + (Math.random() - 0.5) * 12];
    const near = Math.hypot(x, z) < 40;
    // The street that leads to the lit window.
    const street = Math.abs(x) < 42 && z > 0 && z < 240;
    // Lower towards the camera, so nothing stands in its way.
    const tall = near ? 20 : z > 30 ? 14 + Math.random() * 34 : 26 + Math.random() ** 2.4 * 130;
    towers.setMatrixAt(i, spot.makeScale(18 + Math.random() * 16, tall, 18 + Math.random() * 16).setPosition(near || street ? x + Math.sign(x) * 44 : x, 0, CITY + z));
  }
  towers.geometry.setAttribute("seed", seeds(towers.count));
  towers.frustumCulled = false;
  const home = new THREE.Mesh(new THREE.BoxGeometry(24, 58, 24), stone(vertex.replace("varying vec3 at;", ""), /* glsl */ `void main() {
    vec2 q = fract(at.xy / vec2(3.4, 3.8)), cell = floor(at.xy / vec2(3.4, 3.8)); float front = step(${CITY + 12}.0 - 0.1, at.z);
    float pane = step(0.2, q.x) * step(q.x, 0.8) * step(0.2, q.y) * step(q.y, 0.74);
    vec3 c = (0.14 + 0.12 * grain(at.xy * 0.1)) * lit(vec3(0.0, 0.0, 1.0)) * (1.0 - 0.5 * pane);
    c += WARM * 5.0 * front * pane * step(length(cell - vec2(1.0, 11.0)), 0.1);
    gl_FragColor = vec4(fogged(c), 1.0); }`));
  home.position.set(0, 29, CITY);

  // The model: a vast dark sphere, with a thin line of thought around it.
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(38, 96, 64),
    stone(
      "varying vec3 n; void main() { n = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); at = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      /* glsl */ `varying vec3 n; void main() {
        vec3 d = normalize(at - cameraPosition), r = reflect(d, normalize(n)); float edge = pow(1.0 - max(dot(-d, normalize(n)), 0.0), 3.0);
        vec3 c = (r.y > 0.0 ? sky(r) : sky(vec3(r.x, 0.01, r.z)) * 0.3) * (0.10 + 1.1 * edge) + 0.05 * lit(normalize(n)) * (0.5 + grain(n.xy * 9.0));
        float line = abs(n.y + 0.28); float wide = fwidth(n.y);
        c += EMBER * ask * (3.6 * smoothstep(0.004 + wide, 0.0, line) + 0.10 * exp(-line * 22.0)) * (0.55 + 0.45 * noise(vec2(atan(n.x, n.z) * 6.0 + time * 0.8, 1.0)));
        c += WARM * lamp * 0.05 * pow(max(-n.y, 0.0), 5.0);
        gl_FragColor = vec4(fogged(c), 1.0);
      }`,
    ),
  );

  const additive = { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true };
  // One light for each merged pull request, and the desk lamp seen from far away.
  const spark = "void main() { float d = length(gl_PointCoord - 0.5) * 2.0, f = max(0.0, 1.0 - d); gl_FragColor = vec4(tint * (f * f * 0.35 + 0.05 / (d * d * 7.0 + 0.03) * f), 1.0); }";
  const dots = new THREE.BufferGeometry();
  dots.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 1300 }, () => { const a = Math.random() * 6.283, r = 9 + Math.random() ** 0.8 * 170; return [Math.cos(a) * r, 0.8 + Math.random() ** 1.7 * (6 + r * 0.42), DESK - 30 + Math.sin(a) * r]; }).flat(), 3));
  dots.setAttribute("seed", new THREE.Float32BufferAttribute(Array.from({ length: 1300 }, Math.random), 1));
  const people = new THREE.Points(dots, stone(/* glsl */ `attribute float seed; varying vec3 tint; void main() {
      float up = smoothstep(0.0, 1.0, clamp(risen * 1.9 - seed * 0.45 - distance(position.xz, LAMP.xz) / 380.0, 0.0, 1.0));
      vec3 p = position; p.y = mix(-0.5, p.y, up) + sin(time * 0.4 + seed * 60.0) * 0.25; p.x += sin(time * 0.17 + seed * 90.0) * 0.4;
      vec4 c = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * c; gl_PointSize = clamp((0.9 + 0.9 * seed) * scale / -c.z, 3.0, 90.0);
      tint = mix(WARM, EMBER, step(0.82, seed)) * up * (0.8 + 0.2 * sin(time + seed * 80.0)) * 1.5; at = p; }`, `varying vec3 tint; ${spark}`, additive));
  const far = new THREE.BufferGeometry();
  far.setAttribute("position", new THREE.Float32BufferAttribute([-0.74, 1.62, DESK + 0.3, 5.1, 43.7, CITY + 12.6, -58, 2.2, 40, 74, 2.4, 4, -96, 5, -70, 30, 2, 128], 3));
  const beacons = new THREE.Points(far, stone("varying vec3 tint; void main() { vec4 c = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * c; gl_PointSize = clamp(5.0 * scale / -c.z, 0.035 * scale / 1.8, 0.07 * scale); float late = position.z < -1000.0 || distance(position.xz, LAMP.xz) < 1.0 ? 1.0 : smoothstep(0.0, 0.12, more - fract(position.x * 0.137 + 0.5)); tint = WARM * lamp * 2.6 * late * smoothstep(8.0, 40.0, -c.z) * smoothstep(1500.0, 1000.0, -c.z) * (1.0 - 0.75 * dawn); at = position; }", `varying vec3 tint; ${spark}`, additive));
  // Biology: two strands and their rungs, as tall as the slab.
  const strand = new THREE.BufferGeometry();
  const count = phone ? 3200 : 5200;
  strand.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: count }, (_, i) => (i % 5 < 4 ? [Math.random(), i % 2, 1] : [Math.floor(Math.random() * 44) / 44, Math.random(), 0])).flat(), 3));
  strand.setAttribute("seed", new THREE.Float32BufferAttribute(Array.from({ length: count }, Math.random), 1));
  const life = new THREE.Points(strand, stone(/* glsl */ `attribute float seed; varying vec3 tint; void main() {
      float turn = position.x * 15.0 + time * 0.16, side = position.y * 2.0 - 1.0;
      vec3 p = vec3(cos(turn) * side * 17.0, 3.0 + position.x * 118.0, -30.0 + sin(turn) * side * 17.0);
      p += (vec3(hash(vec2(seed, 1.0)), hash(vec2(seed, 2.0)), hash(vec2(seed, 3.0))) - 0.5) * mix(0.9, 2.6, position.z);
      vec4 c = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * c; gl_PointSize = clamp((0.7 + 1.0 * seed * seed) * scale / -c.z, 2.0, 60.0);
      tint = mix(WARM, vec3(0.75, 0.85, 1.0), 0.65 * (1.0 - position.z)) * smoothstep(0.0, 0.12, helix * 1.15 - position.x) * (0.3 + 0.9 * smoothstep(-55.0, -10.0, p.z)) * (0.7 + 0.3 * sin(time * 1.4 + seed * 80.0)); at = p; }`, `varying vec3 tint; ${spark}`, additive));
  people.frustumCulled = beacons.frustumCulled = life.frustumCulled = false;

  // Grains floating close by, wherever the camera is. The nearest are large, soft and out of focus.
  const grains = new THREE.BufferGeometry();
  const loose = phone ? 420 : 900;
  grains.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: loose * 3 }, Math.random), 3));
  const dust = new THREE.Points(grains, stone(/* glsl */ `varying vec3 tint; void main() {
      vec3 box = vec3(26.0, 9.0, 26.0), wind = vec3(0.75, 0.05, 0.3) * time * (0.6 + 0.8 * position.z);
      vec3 p = position * box + wind + vec3(position.x * 14.0 - 7.0, 3.0, 70.0) * gust * (0.6 + 0.8 * position.y); p.y += sin(time * 0.5 + position.x * 60.0) * 0.25;
      p = mod(p - cameraPosition + box * 0.5, box) - box * 0.5 + cameraPosition;
      vec4 c = viewMatrix * vec4(p, 1.0); float far = max(-c.z, 0.01), size = (0.006 + 0.012 * position.y * position.y) * scale / far * (1.0 + 1.6 / far);
      gl_Position = projectionMatrix * c; gl_PointSize = clamp(size, 1.6, 90.0);
      vec3 l = LAMP - p; float facing = pow(max(dot(normalize(p - cameraPosition), sunward()), 0.0), 4.0);
      tint = mix(vec3(0.05, 0.057, 0.068), vec3(1.0, 0.55, 0.24) * (0.12 + 0.9 * facing) * sunlit(p), dawn) + WARM * lamp * 0.5 / (dot(l, l) + 1.0) + vec3(1.0, 0.7, 0.4) * beam(p) * 0.4 + EMBER * core * 60.0 / (dot(CORE - p, CORE - p) + 160.0);
      tint *= (1.0 + 3.0 * smoothstep(0.1, 0.3, gust)) * min(1.0, size * size / 4.0) * min(1.0, 16.0 / size) * smoothstep(0.35, 1.0, far) * smoothstep(13.0, 8.0, far); at = p; }`,
    "varying vec3 tint; void main() { gl_FragColor = vec4(tint * smoothstep(1.0, 0.25, length(gl_PointCoord - 0.5) * 2.0), 1.0); }", additive));
  dust.frustumCulled = false;
  dust.renderOrder = 6;

  // A crest right in front of the lens, too close to be sharp, with sand streaming off it. "near" is how high it stands: above 0 on the right, below 0 on the left.
  const crest = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    stone(
      "varying vec2 spot; void main() { spot = position.xy; at = cameraPosition; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      /* glsl */ `varying vec2 spot; void main() {
        float x = spot.x * sign(near) + cameraPosition.x * 0.004, high = abs(near);
        float edge = -1.0 + bar + high * (smoothstep(-0.75, 0.95, x) * 0.95 + 0.05 * noise(vec2(x * 2.2 + 3.0, 1.0)));
        float over = spot.y - edge, solid = smoothstep(0.045, -0.055, over);
        vec3 light = mix(vec3(0.050, 0.056, 0.066), vec3(0.62, 0.33, 0.16), dawn) + vec3(0.5, 0.36, 0.22) * min(slit * 0.05, 1.0);
        vec3 body = light * (0.16 + 0.75 * exp(-abs(over + 0.02) * 16.0) + 0.1 * noise(vec2(x * 9.0, over * 30.0)));
        // Torn off by the wind and carried over the edge.
        float run = x * sign(near) * 2.6 - time * 0.9 * 1.0, off = noise(vec2(run + over * 3.0, over * 7.0)) * 0.6 + noise(vec2(run * 3.1, over * 19.0)) * 0.4;
        float plume = smoothstep(0.38, 0.85, off) * exp(-max(over, 0.0) * 7.5) * smoothstep(0.08, 0.5, edge + 1.0 - bar) * (1.0 - solid) * 0.75;
        gl_FragColor = vec4(body * solid + light * 1.15 * plume, solid + plume);
      }`,
      { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    ),
  );
  crest.frustumCulled = false;
  crest.renderOrder = 7;

  // Light hanging in the air: the beam, the ember and the sun, marched through the fog and the drifting dust.
  const steps = phone ? 16 : 22;
  const air = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    stone(
      "uniform mat4 back; void main() { vec4 w = back * vec4(position.xy, 1.0, 1.0); at = w.xyz / w.w; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      /* glsl */ `void main() {
        vec3 o = cameraPosition, d = normalize(at - o), sum = vec3(0.0), blown = vec3(0.0); float reach = 420.0, clear = 1.0;
        if (d.y < 0.0) reach = min(reach, -o.y / d.y);
        float s = (${SLAB.face}.0 - o.z) / d.z; vec3 q = o + d * s;
        if (wall > 0.5 && s > 0.0 && broken < 0.02 && abs(q.x) < ${SLAB.w / 2}.0 && abs(q.x) > slit * 0.5 && q.y < ${SLAB.h}.0) reach = min(reach, s);
        vec3 v = o - ballAt; float b = dot(v, d), e = b * b - dot(v, v) + 1444.0;
        if (ball > 0.0 && e > 0.0 && -b - sqrt(e) > 0.0) reach = min(reach, -b - sqrt(e));
        float all = reach / ${steps}.0, turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + time) * 43758.5453);
        float facing = pow(max(dot(d, sunward()), 0.0), 5.0);
        for (int i = 0; i < ${steps}; i++) {
          // Closer steps near the camera, where the dust has more shape.
          float t = (float(i) + turn) / ${steps}.0, each = all * 2.0 * t; vec3 p = o + d * reach * t * t;
          float thick = exp(-p.y / 42.0) * (0.45 + 1.1 * noise(p.xz * 0.035 + vec2(time * 0.05, p.y * 0.05)));
          vec3 a = CORE - p, l = LAMP - p;
          // Banks of dust, low over the sand, moved by the same wind. There are none high up, which saves most of the work.
          if (thin > 0.0 && p.y < 45.0) {
          vec2 w = p.xz - vec2(4.6, 1.8) * time - vec2(0.0, 150.0) * gust;
          float shape = noise(w * vec2(0.013, 0.024)) * 0.62 + noise(w * vec2(0.05, 0.085) + p.y * 0.12) * 0.38;
          // The wave that the light throws out of the open wall: a front that runs over the desert.
          float front = (p.z - ${SLAB.face}.0) - gust * 560.0, wave = gust > 0.0 ? smoothstep(26.0, -10.0, front) * smoothstep(-330.0, -20.0, front) * smoothstep(1.0, 0.72, gust) : 0.0;
          float tall = 4.0 + 11.0 * shape + 7.0 * wave;
          float bank = thin * (smoothstep(0.47, 0.72, shape + wave * 0.05) * (0.85 + 1.1 * wave) + 0.02) * exp(-max(p.y, 0.0) / tall);
          float hidden = 1.0 - exp(-bank * each * 0.017);
          blown += clear * hidden * (mix(vec3(0.056, 0.062, 0.073), vec3(0.50, 0.30, 0.165) * (0.42 + 1.3 * facing) * (0.3 + 0.7 * sunlit(p)), dawn) + WARM * lamp * 3.0 / (dot(l, l) + 14.0) + vec3(1.0, 0.70, 0.40) * beam(p) * 0.2 + EMBER * core * 90.0 / (dot(a, a) + 160.0));
          clear *= 1.0 - hidden;
          }
          sum += each * thick * (vec3(1.0, 0.70, 0.40) * beam(p) * 1.5 / (1.0 + slit * 0.12) + vec3(1.0, 0.46, 0.17) * dawn * sunlit(p) * facing * 0.3 + EMBER * core * 420.0 / (dot(a, a) + 160.0));
        }
        gl_FragColor = vec4(sum * 0.0034 + blown, 1.0 - clear);
      }`,
      // Its light is added, and its dust also hides what is behind it.
      { ...additive, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    ),
  );
  const back = new THREE.Matrix4();
  (air.material as THREE.ShaderMaterial).uniforms = { ...uniforms, back: { value: back } };
  air.frustumCulled = false;
  air.renderOrder = 5;

  // Sand to the horizon: rings around the place where things happen, close together there and wider far away.
  const [rings, spokes] = phone ? [260, 480] : [420, 900];
  const sand = new THREE.BufferGeometry();
  const spots: number[] = [];
  const faces: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const k = r / rings, far = k * 1300 + 6700 * k ** 8;
    for (let a = 0; a < spokes; a++) {
      const turn = ((a + (r % 2) / 2) / spokes) * Math.PI * 2, i = r * spokes + a, next = r * spokes + ((a + 1) % spokes);
      spots.push(Math.cos(turn) * far, 0, Math.sin(turn) * far);
      if (r < rings) faces.push(i, next, i + spokes, next, next + spokes, i + spokes);
    }
  }
  sand.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3));
  sand.setIndex(faces);
  const floor = new THREE.Mesh(
    sand,
    stone(
      `${dunes} void main() { vec4 w = modelMatrix * vec4(position, 1.0); w.y = dune(w.xz); at = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      /* glsl */ `${dunes} void main() {
        vec2 p = at.xz; float far = distance(cameraPosition, at), e = max(0.25, far * 0.004), here = dune(p);
        vec3 n = normalize(vec3(here - dune(p + vec2(e, 0.0)), e, here - dune(p + vec2(0.0, e))));
        // Ripples run across the wind and fade before they can shimmer.
        float across = dot(p, vec2(0.78, 0.62)) * 7.0 + noise(p * 0.35) * 5.0, near = smoothstep(1.6, 0.2, fwidth(across));
        n = normalize(n + vec3(0.78, 0.0, 0.62) * cos(across) * 0.16 * near * smoothstep(0.55, 0.95, n.y));
        float tone = mix(0.52, 0.3, dawn) * (0.78 + 0.44 * grain(p * 0.05)) * mix(1.0, 0.8 + 0.4 * noise(p * 14.0), near);
        vec3 c = vec3(1.0, 0.84, 0.68) * tone * lit(n);
        // Loose sand blowing low over the ground.
        float wind = noise(vec2(dot(p, vec2(0.62, -0.78)) * 0.16, dot(p, vec2(0.78, 0.62)) * 0.012 - time * 0.22));
        c += mix(vec3(0.018, 0.021, 0.026), vec3(0.16, 0.08, 0.035), dawn) * smoothstep(0.55, 0.95, wind) * smoothstep(3.0, 60.0, far) * 1.6 * thin;
        gl_FragColor = vec4(fogged(c), 1.0);
      }`,
      { side: THREE.DoubleSide },
    ),
  );
  floor.frustumCulled = false;

  const start = desk();
  scene.add(slab, towers, home, ball, people, beacons, life, air, dust, crest, floor, start.group, ...start.lights);
  // A little cold sky for the desk's metal to reflect.
  const room = new THREE.Scene();
  room.background = new THREE.Color("#0b0e12");
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room).texture;
  pmrem.dispose();
  scene.environment = env;

  const shown = uniforms.picture.value;
  shown.flipY = false;
  shown.colorSpace = THREE.SRGBColorSpace;
  shown.anisotropy = 8;
  new THREE.ImageBitmapLoader()
    .setOptions({ imageOrientation: "flipY", resizeWidth: phone ? 1280 : 2048, resizeQuality: "high" })
    .loadAsync(picture)
    .then((bitmap) => {
      shown.image = bitmap;
      shown.needsUpdate = true;
      renderer.initTexture(shown);
    })
    .catch(() => {});

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: phone ? 2 : 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.4, 0.85, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const film = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, black: { value: 0 }, day: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time, black, day; varying vec2 vUv; void main() {
      vec2 q = vUv - 0.5; float g = fract(sin(dot(gl_FragCoord.xy + fract(time) * 91.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      // Daylight through dust: paler, and nothing in it is quite black.
      c = mix(c, mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(1.06, 1.0, 0.91), c, 0.58) * 0.93 + vec3(0.045, 0.036, 0.028), day);
      gl_FragColor = vec4((c * (1.0 - 0.7 * dot(q, q)) + g * 0.05) * (1.0 - black), 1.0); }`,
  });
  composer.addPass(film);

  let ratio = Math.min(devicePixelRatio, 1.5);
  let resizedNow = true;
  function fit() {
    resizedNow = true;
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
    camera.aspect = w / h;
    // The black bars of the frame, which cover the bottom of the picture.
    uniforms.bar.value = (2 * (innerWidth < 768 ? 72 : Math.max(60, (h - w / 2.39) / 2))) / h;
  }
  fit();
  const resized = new ResizeObserver(fit);
  resized.observe(canvas);

  function draw(now: Now, seconds: number, dt: number) {
    const wanted: State = { ...REST, ...now.state };
    for (const key of Object.keys(REST) as (keyof State)[]) state[key].value = wanted[key];
    uniforms.time.value = film.uniforms.time.value = seconds;
    film.uniforms.day.value = wanted.dawn;
    film.uniforms.black.value = Math.max(now.black ?? 0, 0.8 * now.credits);
    const [x, y, z, lx, ly, lz, fov] = now.view ?? [0, 3, 300, 0, 40, 0, 30];
    camera.fov = fov;
    camera.updateProjectionMatrix();
    uniforms.scale.value = (canvas.clientHeight * ratio) / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
    // A hand never holds quite still.
    const hand = wanted.page === 2 ? 0 : 1;
    camera.position.set(x + Math.sin(seconds * 0.31) * 0.012 * hand, y + Math.sin(seconds * 0.23) * 0.01 * hand, z);
    camera.lookAt(lx, ly, lz);
    camera.updateMatrixWorld();
    back.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    dome.position.set(x, 0, z);
    const inCity = z < CITY / 2;
    floor.position.set(0, 0, inCity ? CITY + 150 : 150);
    life.visible = wanted.helix > 0;
    slab.visible = !inCity && !life.visible && wanted.wall > 0;
    towers.visible = home.visible = inCity;
    ball.visible = wanted.ball > 0;
    ball.position.set(0, wanted.ball, DESK - 26);
    uniforms.ballAt.value.copy(ball.position);
    people.visible = wanted.risen > 0;
    crest.visible = !inCity && wanted.near !== 0;
    // Lower on a tall screen, where it would hide the sun and the lamp.
    state.near.value = wanted.near * Math.min(1, camera.aspect / 1.35);
    // No clouds between the eye and the monitor.
    uniforms.thin.value = THREE.MathUtils.smoothstep(Math.hypot(x, z - DESK), 5, 40);
    air.visible = !inCity && uniforms.thin.value > 0;
    dust.visible = !inCity && wanted.page !== 2;
    start.group.visible = !inCity && !life.visible && Math.hypot(x, z - DESK) < 260;
    start.update(wanted.type, seconds, wanted.lamp * 9, wanted.page);
    composer.render(dt);
  }

  let last = performance.now();
  let raf = 0;
  let rolled = 0;
  let pace = 1 / 60;
  let check = last + 1500;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const current = read();
    // A paused picture rests, but only once the credits have rolled fully off it.
    if (current.paused && !resizedNow && rolled === 0) return;
    resizedNow = false;
    rolled = current.credits;
    // The first guess can be wrong, as a graphics chip changes speed. If the picture falls behind, make it a little softer.
    // A device that saves power also shows fewer pictures, however fast they are drawn, so it only counts when the drawing itself fills most of that time.
    pace += (dt - pace) * 0.05;
    if (pace > 0.0185 && ratio > 0.6 && now > check) {
      const slow = Math.min(timed(), timed()) > pace * 800;
      if (slow) {
        ratio = Math.max(0.6, ratio * 0.88);
        fit();
      }
      check = now + (slow ? 1500 : 6000);
    }
    draw(current, now / 1000, dt);
    onFrame(current.t, current.credits);
  }
  // Draw everything once while the picture is hidden, then time the heaviest view and pick the sharpness this machine can keep.
  const busy = { t: 0, credits: 0, view: [0, 3, 200, 0, 50, -40, 40] };
  draw({ ...busy, view: [0, 60, CITY + 300, 0, 40, CITY, 40] }, 0, 0);
  draw({ ...busy, state: { helix: 1 } }, 0, 0);
  // Low over the sand, where every ray meets dust.
  const heavy: Now = { ...busy, view: [60, 34, 470, 0, 12, -40, 48], state: { broken: 1, core: 1, ball: 80, ask: 1, risen: 1, dawn: 0.5, slit: 4, screen: 1, near: 0.6 } };
  const pixel = new Uint8Array(4);
  const context = renderer.getContext();
  const timed = () => {
    const from = performance.now();
    draw(heavy, 0, 0);
    context.readPixels(0, 0, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
    return performance.now() - from;
  };
  timed();
  const cost = [timed(), timed(), timed(), timed(), timed()].sort((a, b) => a - b)[2];
  if (cost > 13) {
    ratio = Math.max(0.6, ratio * Math.sqrt(13 / cost));
    fit();
    timed();
  }
  last = performance.now();
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    resized.disconnect();
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    shown.dispose();
    env.dispose();
    bloom.dispose();
    composer.dispose();
    renderer.dispose();
  };
}

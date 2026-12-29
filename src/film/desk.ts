import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import built from "./built.jpg";
import { COMMAND, FIRST } from "./typed";

export const DESK = 86;

/** The parts of the finished site, in the order they are built: x, y, width, height on the sheet. */
const BAR = 115;
const PARTS = [[0, 0, 1536, 75], [0, 75, 1536, 40], [0, 115, 768, 215], [0, 330, 768, 240], [0, 570, 768, 280], [768, 115, 768, 735], [0, 850, 1536, 46]];

/** The first scene: a desk at night. A commit is typed as you scroll, and Enter sends it. */
export function desk() {
  const group = new THREE.Group();
  group.position.z = DESK;
  const solid = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const dark = new THREE.MeshStandardMaterial({ color: "#1a1715", roughness: 0.55 });
  const metal = new THREE.MeshStandardMaterial({ color: "#3a3634", roughness: 0.32, metalness: 0.85 });

  // Grain in the wood, drawn once.
  const plank = document.createElement("canvas");
  plank.width = 1024;
  plank.height = 512;
  const w = plank.getContext("2d")!;
  w.fillStyle = "#4a2e20";
  w.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * 512;
    w.strokeStyle = `rgba(${Math.random() < 0.6 ? "22,11,7" : "128,84,58"},${0.05 + Math.random() * 0.16})`;
    w.lineWidth = 0.5 + Math.random() * 2;
    w.beginPath();
    w.moveTo(0, y);
    w.bezierCurveTo(340, y + (Math.random() - 0.5) * 34, 680, y + (Math.random() - 0.5) * 34, 1024, y + (Math.random() - 0.5) * 20);
    w.stroke();
  }
  const grain = new THREE.CanvasTexture(plank);
  grain.colorSpace = THREE.SRGBColorSpace;
  solid(new RoundedBoxGeometry(2.6, 0.06, 1.25, 3, 0.012), new THREE.MeshStandardMaterial({ map: grain, roughness: 0.62 }), 0, 0.75, 0.45);
  for (const x of [-1.18, 1.18]) for (const z of [-0.08, 0.98]) solid(new THREE.BoxGeometry(0.05, 0.74, 0.05), metal, x, 0.37, z);

  // Monitor
  solid(new RoundedBoxGeometry(1.26, 0.74, 0.035, 4, 0.014), dark, 0, 1.25, -0.02);
  solid(new THREE.BoxGeometry(0.07, 0.36, 0.03), metal, 0, 0.95, -0.06);
  solid(new RoundedBoxGeometry(0.34, 0.014, 0.22, 3, 0.006), metal, 0, 0.787, -0.04);
  const sheet = document.createElement("canvas");
  sheet.width = 1536;
  sheet.height = 896;
  const ink = sheet.getContext("2d")!;
  const page = new THREE.CanvasTexture(sheet);
  page.colorSpace = THREE.SRGBColorSpace;
  page.anisotropy = 8;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), new THREE.MeshBasicMaterial({ map: page }));
  glass.position.set(0, 1.25, 0.001);
  group.add(glass);

  // Keyboard: Enter is the only coloured key.
  solid(new RoundedBoxGeometry(0.66, 0.018, 0.235, 3, 0.008), metal, 0, 0.79, 0.52);
  const caps: THREE.Matrix4[] = [];
  let enter = new THREE.Vector3();
  [14, 14, 13, 12, 8].forEach((n, r) => {
    const pitch = 0.63 / n;
    for (let i = 0; i < n; i++) {
      const spot = new THREE.Vector3(-0.315 + pitch * (i + 0.5), 0.807, 0.433 + r * 0.0435);
      if (r === 2 && i === n - 1) enter = spot;
      else caps.push(new THREE.Matrix4().compose(spot, new THREE.Quaternion(), new THREE.Vector3((pitch - 0.006) / 0.04, 1, 1)));
    }
  });
  const cap = new RoundedBoxGeometry(0.04, 0.016, 0.037, 3, 0.005);
  const keys = new THREE.InstancedMesh(cap, new THREE.MeshStandardMaterial({ color: "#26221f", roughness: 0.6 }), caps.length);
  caps.forEach((m, i) => keys.setMatrixAt(i, m));
  keys.castShadow = keys.receiveShadow = true;
  group.add(keys);
  const send = solid(cap, new THREE.MeshStandardMaterial({ color: "#d6004b", roughness: 0.5, emissive: "#d6004b", emissiveIntensity: 0.25 }), enter.x, enter.y, enter.z);

  // Mug
  const cup = new THREE.MeshStandardMaterial({ color: "#d9cec6", roughness: 0.35, side: THREE.DoubleSide });
  const side = [[0, 0], [0.034, 0], [0.038, 0.004], [0.04, 0.09], [0.0365, 0.09], [0.034, 0.012], [0, 0.012]].map(([x, y]) => new THREE.Vector2(x, y));
  solid(new THREE.LatheGeometry(side, 40), cup, 0.62, 0.78, 0.5);
  solid(new THREE.TorusGeometry(0.024, 0.0055, 12, 28, Math.PI), cup, 0.66, 0.826, 0.5).rotation.z = -Math.PI / 2;
  solid(new THREE.CircleGeometry(0.036, 32), new THREE.MeshStandardMaterial({ color: "#1a0d07", roughness: 0.08 }), 0.62, 0.855, 0.5).rotation.x = -Math.PI / 2;

  // Lamp
  const rod = (a: THREE.Vector3, b: THREE.Vector3) => {
    const m = solid(new THREE.CylinderGeometry(0.008, 0.008, a.distanceTo(b), 12), metal);
    m.position.copy(a).lerp(b, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };
  const [base, elbow, neck] = [new THREE.Vector3(-0.98, 0.79, 0.12), new THREE.Vector3(-1.1, 1.32, 0.08), new THREE.Vector3(-0.78, 1.7, 0.3)];
  solid(new THREE.CylinderGeometry(0.085, 0.09, 0.02, 40), metal, base.x, base.y, base.z);
  rod(base, elbow);
  rod(elbow, neck);
  solid(new THREE.SphereGeometry(0.016, 16, 12), metal, elbow.x, elbow.y, elbow.z);
  const shade = solid(new THREE.CylinderGeometry(0.032, 0.1, 0.13, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#1d1a18", roughness: 0.35, metalness: 0.6, side: THREE.DoubleSide }), neck.x + 0.02, neck.y - 0.04, neck.z + 0.02);
  shade.rotation.set(-0.2, 0, 0.35);
  shade.castShadow = false;
  const bulbLight = new THREE.MeshBasicMaterial({ color: "#000" });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), bulbLight);
  bulb.position.set(neck.x + 0.035, neck.y - 0.07, neck.z + 0.03);
  group.add(bulb);

  // Lights stay in the scene for good: adding or removing one would rebuild every material.
  const lamp = new THREE.SpotLight("#ffc68a", 0, 7, 0.95, 0.7, 1.6);
  lamp.position.set(neck.x + 0.04, neck.y - 0.05, neck.z + 0.03 + DESK);
  lamp.target.position.set(-0.15, 0.75, DESK + 0.55);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.camera.near = 0.08;
  lamp.shadow.camera.far = 5;
  lamp.shadow.bias = -0.0006;
  lamp.shadow.radius = 4;
  const screenLight = new THREE.PointLight("#ffd9c4", 0, 4, 2);
  screenLight.position.set(0, 1.2, DESK + 0.3);

  let shown = "";
  function type(count: number, sent: boolean, blink: boolean, first: boolean) {
    const now = `${count}${sent}${blink}${first}`;
    if (now === shown) return;
    shown = now;
    ink.fillStyle = "#251a1d";
    ink.fillRect(0, 0, 1536, 896);
    ink.font = "500 56px ui-monospace, Menlo, monospace";
    ink.fillStyle = "#8f7f7c";
    ink.fillText(first ? "index.html" : "~/ahsancommits", 90, 150);
    ink.fillStyle = "#ff4a83";
    ink.fillText(first ? "1" : "$", 90, 260);
    ink.fillStyle = "#f6ece8";
    const line = (first ? FIRST : COMMAND).slice(0, count);
    ink.fillText(line, 150, 260);
    if (blink && !sent) ink.fillRect(156 + ink.measureText(line).width, 212, 28, 60);
    if (sent) {
      ink.fillStyle = "#8f7f7c";
      ink.fillText("[main] build the first version", 90, 370);
    }
    page.needsUpdate = true;
  }

  // The site from that December, put together part by part.
  const site = new Image();
  site.src = built.src;
  function build(t: number) {
    const done = site.complete && site.naturalWidth ? Math.ceil(THREE.MathUtils.clamp((t - 0.12) / 0.32, 0, 1) * PARTS.length) : 0;
    const part = THREE.MathUtils.smoothstep(t, 0.52, 0.97);
    const down = done && t < 1.1 ? Math.round(part * (site.naturalHeight - 896)) : 0;
    if (shown === `built${done} ${down}`) return;
    shown = `built${done} ${down}`;
    ink.fillStyle = "#251a1d";
    ink.fillRect(0, 0, 1536, 896);
    for (const [x, y, w, h] of PARTS.slice(0, done)) ink.drawImage(site, x, y, w, h, x, y, w, h);
    // Its bar stays while the page moves under it.
    if (down > 0) ink.drawImage(site, 0, BAR + down, 1536, 896 - BAR, 0, BAR, 1536, 896 - BAR);
    // A white page would blind the camera in a dark room.
    ink.fillStyle = "rgba(16, 11, 12, 0.5)";
    ink.fillRect(0, 0, 1536, 896);
    page.needsUpdate = true;
  }

  // A small game of our own, in fat pixels: a square runs and jumps over blocks.
  function game(time: number) {
    const tick = Math.floor(time * 14);
    if (shown === `game${tick}`) return;
    shown = `game${tick}`;
    const box = (color: string, x: number, y: number, w: number, h: number) => {
      ink.fillStyle = color;
      ink.fillRect(x * 32, y * 32, w * 32, h * 32);
    };
    const way = tick * 0.5;
    box("#1b1430", 0, 0, 48, 28);
    box("#ffb36b", 34, 4, 5, 5);
    for (let i = 0; i < 9; i++) box("#3a2458", Math.round(i * 7 - ((way * 0.3) % 7)), 16 - ((i + Math.floor((way * 0.3) / 7)) % 3) * 2, 5, 12);
    box("#d6004b", 0, 23, 48, 1);
    box("#4a1238", 0, 24, 48, 4);
    // One block every 16 steps; the jump is timed so it always clears.
    const near = 16 - (way % 16);
    for (let i = 0; i < 4; i++) box("#ffd9a0", Math.round(near + i * 16 - 6), 21, 2, 2);
    const up = Math.max(0, 1 - ((near - 16 + (near < 8 ? 16 : 0) - 0) / 5) ** 2);
    box("#f6f1ef", 9, Math.round(21 - up * 6), 2, 2);
    for (let i = 0; i < 4; i++) box("#ff4a83", 3 + i * 3, 2, 2, 2);
    page.needsUpdate = true;
  }

  return {
    group,
    lights: [lamp, lamp.target, screenLight],
    /** "awake" is the seconds since the film started. "scene" 1 types a first web page instead of the commit; 2 plays a game; 3 builds the site. */
    update(t: number, time: number, awake: number, scene = 0) {
      const near = group.visible ? 1 : 0;
      // The lamp stutters once, like a real switch.
      const on = awake < 0.5 ? 0 : awake < 0.58 ? 0.7 : awake < 0.66 ? 0.1 : 1;
      lamp.intensity = 20 * on * near;
      bulbLight.color.setRGB(16 * on, 10.5 * on, 6 * on);
      screenLight.intensity = 0.9 * near;
      if (!near) return;
      if (scene === 2) game(time);
      else if (scene === 3) build(t);
      else type(Math.round(THREE.MathUtils.clamp((t - 0.12) / 0.8, 0, 1) * (scene ? FIRST : COMMAND).length), t > 1.12, time % 1 < 0.55, scene === 1);
      send.position.y = enter.y - 0.008 * Math.exp(-(((t - 1.1) / 0.05) ** 2));
    },
  };
}

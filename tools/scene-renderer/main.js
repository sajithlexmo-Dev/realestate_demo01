import * as THREE from "three";
import { Engine, makeWorld, rng } from "./engine.js";
import { Cloth } from "./cloth.js";
import { Boxes, building, portalPhoto, trees, forest, palms, cars, helicopter, cable, ground, water, plant } from "./parts.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const log = (m) => { document.getElementById("log").textContent = m; window.status_ = m; };
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (t) => Math.min(1, Math.max(0, t));
const canvas = document.getElementById("c");
const eng = new Engine(canvas, 1600, 900);
const cam = new THREE.PerspectiveCamera(35, 16 / 9, 0.05, 4000);
const photo = async (n) => { const t = await new THREE.TextureLoader().loadAsync(`/public/images/${n}.jpg`); t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 16; return t; };

const styles = {
  white: { wall: "#efede8", wall2: "#e4e2dc", accent: "#4d5f6b", slab: "#f6f5f1", frame: "#2d3338", rail: "glass", railColor: "#c9ccce", lines: true, fins: "#dfe2e2", roof: "#d2cdc2", bays: ["BBWABBWB", "WBBW", "BWBABWB", "WBBW"] },
  garden: { wall: "#ece4d6", wall2: "#dccfbb", accent: "#7d6a58", slab: "#f4efe4", frame: "#3a332d", rail: "glass", railColor: "#d9d4ca", lines: true, roof: "#b5755a", parapet: "#e6dccb", bays: ["WBBWAWBB", "BWWB", "BBWABBW", "BWWB"] },
  park: { wall: "#d9dbdc", wall2: "#6e7276", accent: "#30363b", accentGlass: "#4c8b90", slab: "#eceeee", frame: "#1f2428", rail: "glass", railColor: "#b8bdc0", railGlass: "#7fc0c2", hood: "#e8eaea", roof: "#aaa9a5", bays: ["WBABWB", "WBWA", "BWABW", "AWBW"] },
  west: { wall: "#f0e6cf", wall2: "#ead9b4", accent: "#c98a2b", slab: "#fbf7ec", frame: "#4b5a62", rail: "bars", railColor: "#3f474c", lines: true, roof: "#c9bfa8", bays: ["WBXWBWX", "WXBW", "WBWXB", "BWXW"] },
};

// ---------------------------------------------------------------- hero: the unveiling
async function hero() {
  const w = makeWorld({ renderer: eng.renderer, sunDir: [-0.62, 0.72, 0.42], sun: "#ffe3b4", sunI: 5, skyI: 2.1, sky: "#bcd0ee", radius: 130, focus: [8, 0, -8], fog: ["#c9d2a8", 0.00105], exposure: 0.8, glow: [1, 0.86, 0.55, 0.16] });
  const B = new Boxes(), s = styles.white;
  building(B, { x: -40, z: 6, w: 23, d: 27.6, floors: 11, s, seed: 4 });
  building(B, { x: 26, z: 16, w: 73.6, d: 16, floors: 11, s, seed: 5 });
  building(B, { x: 26, z: -28, w: 73.6, d: 16, floors: 11, s, seed: 6 });
  building(B, { x: 53, z: -6, w: 19, d: 28, floors: 11, s, seed: 7 });
  const road = (z) => 88 + z * -0.02;
  ground(w, 460, (p) => {
    p.poly([[-66, -46], [74, -50], [76, 52], [-20, 50], [-66, 34]], "#b7b2a6");
    p.poly([[-62, 26], [-26, 27], [-24, 44], [-62, 32]], "#78904a");
    p.rect(20, -6, 44, 20, "#7f9a4e"); p.rect(20, -6, 30, 6, "#c8c2b4");
    p.court(-13, 38, 10, 10, "#b9a489", "#8b7b67"); p.court(1, 38, 11, 10, "#b3242c", "#7e1f25"); p.court(21, 38, 22, 11, "#1f8f6b", "#2b6f58"); p.rect(43, 38, 12, 11, "#8fa64a"); p.court(60, 38, 10, 10, "#2f49b5", "#7b8fc4");
    p.line([[-66, 47], [76, 60]], 5, "#a7a294");
    p.line([[road(-230), -230], [road(230), 230]], 17, "#6c6b68"); p.line([[road(-230), -230], [road(230), 230]], 0.3, "#e9e4d2", [3, 5]);
    p.line([[road(-230) - 8, -230], [road(230) - 8, 230]], 0.25, "#d8d3c2"); p.line([[road(-230) + 8, -230], [road(230) + 8, 230]], 0.25, "#d8d3c2");
  });
  for (let i = 0; i < 46; i++) B.box(-66 + i * 3.1, 1, 46.6 + i * 0.28, 3.2, 2, 0.35, "#ded9cc", "solid", -0.09);
  B.box(-66, 1, 0, 0.35, 2, 94, "#ded9cc"); B.box(4, 1, -48, 140, 2, 0.35, "#ded9cc");
  B.box(97.5, 0, -440, 17, 0.1, 430, "#6c6b68", "solid", 0.02); // road beyond the painted plan
  const R = rng(8), list = [];
  for (let i = 0; i < 22; i++) list.push([road(0) + (i % 2 ? 4 : -4), -150 + i * 13 + R() * 6, Math.PI / 2 + (i % 2 ? 0 : Math.PI)]);
  for (let i = 0; i < 9; i++) list.push([68 + R(), -40 + i * 7, 0]);
  cars(B, list);
  B.build(w);
  trees(w, [
    ...forest(-210, 80, -210, 150, 5.4, (x, z) => (x < -70 || z < -53 || z > 58 + x * 0.09) && x < 76, 9, [3.6, 6.4]),
    ...forest(98, 230, -210, 150, 6, () => true, 10, [3.6, 6.4]),
    ...forest(-420, 420, -640, -210, 9, (x) => Math.abs(x - 92) > 11, 21, [6, 9]),
    ...forest(-62, -30, 27, 42, 6.5, () => R() < 0.6, 11, [1.8, 3]), ...forest(0, 42, -14, 2, 6, () => R() < 0.55, 12, [1.6, 2.8]), ...forest(-24, -15, -30, 30, 5, () => R() < 0.8, 13, [2, 3.4]),
    ...forest(75, 79, -46, 50, 5, () => true, 14, [1.8, 3]),
  ], { palette: ["#5b8426", "#6f9a2f", "#48741f", "#86a53a", "#3c671f"] });
  palms(w, [[-58, 38, 7], [-50, 40, 8], [-42, 41, 7], [-34, 42, 8], [-6, 46, 9], [9, 46, 9], [36, 48, 8], [50, 47, 9], [68, 50, 8]]);
  const H = 11 * 3.1 + 5.6;
  const box = (x, z, ww, d) => ({ x0: x - ww / 2 - 2.3, x1: x + ww / 2 + 2.3, z0: z - d / 2 - 2.3, z1: z + d / 2 + 2.3, y: H });
  const A1 = new Cloth({ box: { x: -40, z: 6, w: 27.6, d: 32.2, h: H }, colliders: [box(-40, 6, 23, 27.6)], anchors: [[-45, 0], [-35, 0], [-45, 10], [-35, 10]], step: 0.8, seed: 3 });
  const A2 = new Cloth({ box: { x: 26, z: -6, w: 78.2, d: 64.6, h: H }, colliders: [box(26, 16, 73.6, 16), box(26, -28, 73.6, 16), box(53, -6, 19, 28)], anchors: [[54, -30], [58, -22], [50, -26], [58, -8]], step: 1, seed: 7 });
  const cm = new THREE.MeshStandardMaterial({ color: "#efece8", roughness: 0.9, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  const cloths = [A1, A2].map((c) => { const m = new THREE.Mesh(c.geometry, cm); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; w.scene.add(m); return c; });
  const rigs = [{ c: A1, hel: helicopter(w), at: V(-40, 59, 5), yaw: 0.35 }, { c: A2, hel: helicopter(w), at: V(55, 56, -22), yaw: 2.75 }];
  rigs.forEach((r) => (r.cables = r.c.anchors.map(() => cable(w))));
  let time = 0;
  const breathe = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  for (let i = 0; i < 900; i++) { // settle the drape
    for (const c of cloths) c.substep(0.006, { damp: 0.985, friction: 0.55, iters: 2 });
    if (i % 60 === 0) { log(`draping ${i}/900`); await breathe(); }
  }
  cloths.forEach((c) => { c.hold(); c.sync(); });
  const N = 100;
  return {
    world: w, frames: N, samples: 26,
    lift: [0, 0, 0],
    step(f) { // advance simulation to frame f
      const sub = 26, dt = 0.0045;
      if (f > 0) for (let i = 0; i < sub; i++) {
        time += dt;
        const k = Math.max(0, f + i / sub - 7) / (N - 7);
        const y = 150 * Math.pow(k, 1.7);
        A1.move(-3 * k, y * 1.05, -8 * k); A2.move(26 * k * k + 10 * k, y * 1.12, -34 * k);
        this.lift = [y, k];
        cloths.forEach((c) => c.substep(dt, { damp: 0.996, friction: 0.12, iters: 2, wind: 7, time }));
      }
      cloths.forEach((c) => c.sync());
      const [y, k = 0] = this.lift;
      rigs.forEach((r, i) => {
        const bob = Math.sin(f * 0.16 + i * 2) * 0.5, h = r.hel.group;
        h.position.copy(r.at).add(i ? V(26 * k * k + 10 * k, y * 1.12 + bob, -34 * k) : V(-3 * k, y * 1.05 + bob, -8 * k));
        h.rotation.set(Math.sin(f * 0.11 + i) * 0.04, r.yaw, -0.05 + Math.sin(f * 0.13) * 0.03);
        const hook = h.position.clone().add(V(0, -1.6, 0));
        r.c.anchors.forEach((a, j) => r.cables[j](V(r.c.p[a.i * 3], r.c.p[a.i * 3 + 1], r.c.p[a.i * 3 + 2]), hook));
      });
    },
    camera(t) {
      const e = smooth(t);
      cam.position.set(4 - 14 * e, 118 - 10 * e, 172 - 14 * e); cam.fov = 32; cam.near = 1; cam.lookAt(9 - 2 * e, 27 - 5 * e, 2);
    },
    spin(i) { rigs.forEach((r) => r.hel.spin(i * 0.19 + r.yaw)); },
    stills: {
      "projects/aerial": { size: [1600, 900], cam: () => { cam.position.set(-70, 95, 130); cam.fov = 32; cam.lookAt(10, 14, 0); } },
    },
    hideCloth() { w.scene.traverse((o) => { if (o.material === cm) o.visible = false; }); rigs.forEach((r) => { r.hel.group.visible = false; r.cables.forEach((c) => c(V(0, -9, 0), V(0, -8, 0))); }); },
  };
}

// ---------------------------------------------------------------- shared fly-through
function flight({ world, frames = 76, samples = 24, keys, portal, stills }) {
  // keys: [pos, look, fov]; the last stretch is appended so the camera meets the portal head-on
  const fEnd = 80, dEnd = portal.ph / 2 / Math.tan((fEnd * Math.PI) / 360);
  const c = portal.at(0);
  const all = [...keys, [portal.at(17, 0.5, 0.4), c, 40], [portal.at(7, 0.15), c, 52], [portal.at(dEnd * 0.84), portal.at(0), fEnd]];
  const P = new THREE.CatmullRomCurve3(all.map((k) => k[0]), false, "centripetal"), L = all.map((k) => k[1]), F = all.map((k) => k[2]);
  const times = [0, ...keys.slice(1).map((_, i) => (0.36 * (i + 1)) / Math.max(1, keys.length - 1)), 0.66, 0.84, 1].slice(-all.length);
  times[0] = 0;
  const pose = (t) => {
    t = clamp(t); t = t < 0.06 ? (t * t) / 0.12 : t - 0.03; t /= 0.97; // ease in
    let i = 0; while (i < all.length - 2 && t > times[i + 1]) i++;
    const k = clamp((t - times[i]) / (times[i + 1] - times[i])), n = all.length - 1;
    // monotone time warp keeps velocity continuous across keys
    const s = (a) => { const l = a > 0 ? 1 / (times[a] - times[a - 1]) : 0, r = a < n ? 1 / (times[a + 1] - times[a]) : 0; return a === 0 ? r : a === n ? l * 0.35 : (2 * l * r) / (l + r); };
    const dt = times[i + 1] - times[i], m0 = s(i) * dt, m1 = s(i + 1) * dt, k2 = k * k, k3 = k2 * k;
    const u = i + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) + (k3 - k2) * m1;
    cam.position.copy(P.getPoint(clamp(u / n)));
    const j = Math.min(n - 1, Math.floor(u)), e = smooth(clamp(u - j));
    cam.fov = F[j] + (F[j + 1] - F[j]) * e; cam.near = 0.08;
    cam.lookAt(L[j].clone().lerp(L[j + 1], e));
  };
  return { world, frames, samples, step() {}, camera(t) { this.t = t; pose(t); }, sub(o) { if (this.t > 0 && this.t < 0.97) pose(this.t + (o * 0.55) / frames); }, stills };
}

async function ashgrove() {
  const w = makeWorld({ renderer: eng.renderer, sunDir: [-0.62, 0.6, 0.5], sun: "#ffdca6", sunI: 4.8, skyI: 2.5, radius: 105, focus: [0, 0, 0], fog: ["#cfd8b4", 0.0016], exposure: 0.8, glow: [1, 0.85, 0.6, 0.15] });
  const B = new Boxes(), s = styles.garden;
  building(B, { x: -34, z: -4, w: 18.4, d: 78, floors: 12, s, seed: 3 });
  building(B, { x: 4, z: -42, w: 46, d: 16, floors: 12, s, seed: 8 });
  const b = building(B, { x: 36, z: 6, w: 23, d: 41.4, floors: 12, s: { ...s, bays: ["WBWBW", "BWWB", "BBWABBW", "WBBWWB"] }, seed: 9, portal: { side: 3, bay: 5, floor: 6 } });
  building(B, { x: 4, z: -8, w: 13.8, d: 9.2, floors: 2, s: { ...s, roof: "#3d5b78" }, seed: 2, roof: false });
  B.box(4, 6.6, -8, 15, 0.3, 10.5, "#3f6286", "glass");
  ground(w, 460, (p) => {
    p.poly([[-52, -60], [58, -60], [60, 44], [18, 52], [2, 38], [-20, 62], [-52, 44]], "#b9b1a2");
    p.poly([[-20, -30], [20, -30], [22, 24], [-20, 34]], "#86a052"); p.line([[-20, 10], [22, 6]], 3, "#d3cbbb"); p.line([[4, -4], [2, 38]], 3, "#d3cbbb");
    p.rect(4, 12, 19, 11, "#d9d2c4");
    p.line([[70, -230], [74, 230]], 13, "#6b6a67"); p.line([[70, -230], [74, 230]], 0.3, "#ece7d6", [3, 5]);
  });
  water(w, 4, 12, 14, 7);
  for (let i = 0; i < 6; i++) { B.box(-4 + i * 3.2, 0.35, 18.6, 0.8, 0.3, 2, "#f6f3ea"); if (i % 2) B.box(-4 + i * 3.2 + 1.5, 2.3, 18.6, 2.6, 0.12, 2.6, "#e9dfc8"); }
  const R = rng(5);
  cars(B, Array.from({ length: 20 }, (_, i) => [72 + (i % 2 ? 3 : -3), -150 + i * 15, Math.PI / 2]).concat(Array.from({ length: 9 }, (_, i) => [-20, -34 + i * 6.5, 0])));
  B.build(w);
  const inside = (x, z) => x > -54 && x < 80 && z > -62 && z < 54 + (x < -20 ? 8 : 0);
  trees(w, [...forest(-420, 420, -640, -200, 9, () => true, 21, [6, 9]), ...forest(-190, 220, -200, 170, 5.6, (x, z) => !inside(x, z) && Math.abs(x - 72) > 9, 9, [3.6, 6.6]), ...forest(-20, 22, -28, 34, 5.2, (x, z) => !(x > -9 && x < 17 && z > -15 && z < 22) && R() < 0.55, 3, [1.8, 3.4]), ...forest(-50, 58, 40, 50, 5, (x) => x < -22 || x > 18, 6, [2, 3.6])]);
  palms(w, [[-7, 5, 8], [-7, 20, 9], [15, 5, 9], [15, 20, 8], [-14, 36, 9], [-6, 42, 8], [22, 46, 9], [32, 46, 8], [44, 44, 9]]);
  const portal = portalPhoto(w, b.portal, await photo("living-1"));
  return flight({
    world: w, portal,
    keys: [[V(-52, 84, 128), V(2, 10, -4), 34], [V(-34, 52, 78), V(16, 14, 0), 36]],
    stills: {
      "projects/ashgrove-card": { size: [900, 1200], cam: () => { cam.position.set(-60, 92, 132); cam.fov = 40; cam.near = 1; cam.lookAt(0, 6, -10); } },
      "projects/ashgrove-wide": { size: [1600, 1000], cam: () => { cam.position.set(74, 74, 120); cam.fov = 34; cam.near = 1; cam.lookAt(0, 12, -6); } },
      "projects/ashgrove-pool": { size: [1600, 1000], cam: () => { cam.position.set(-19, 19, 38); cam.fov = 40; cam.near = 0.3; cam.lookAt(5, 3, 4); } },
      "projects/ashgrove-facade": { size: [1600, 1000], cam: () => { cam.position.set(8, 30, 48); cam.fov = 40; cam.near = 0.3; cam.lookAt(28, 20, 4); } },
    },
  });
}

async function linden() {
  const w = makeWorld({ renderer: eng.renderer, sunDir: [-0.5, 0.55, 0.7], sun: "#fff0d8", sunI: 4.2, sky: "#b9d2f2", skyI: 2.9, radius: 105, focus: [0, 10, -10], fog: ["#c3d8ea", 0.0011], exposure: 0.78, skyTop: "#1f5fc0", skyLow: "#bfdcf5", clouds: 0.75 });
  const B = new Boxes(), s = styles.park;
  const b = building(B, { x: -22, z: 0, w: 27.6, d: 18.4, floors: 12, s, seed: 3, portal: { side: 0, bay: 3, floor: 6 } });
  building(B, { x: 14, z: -20, w: 27.6, d: 18.4, floors: 12, s, seed: 4 });
  building(B, { x: 50, z: -40, w: 27.6, d: 18.4, floors: 12, s, seed: 5 });
  building(B, { x: -64, z: -34, w: 27.6, d: 18.4, floors: 12, s, seed: 6 });
  // gatehouse
  B.box(12, 4.6, 26, 17, 0.7, 7, "#f1efe9"); B.box(5, 2.2, 26, 2.2, 4.4, 5, "#a57b4e"); B.box(19, 2.2, 26, 1, 4.4, 5, "#d9dbdc"); B.box(8.4, 1.6, 26, 4, 3.2, 4, "#39464f", "glass");
  for (let i = 0; i < 15; i++) { B.box(-60 + i * 4, 0.7, 28, 3.9, 1.4, 0.4, i % 2 ? "#d9d6cf" : "#a57b4e"); B.box(28 + i * 4, 0.7, 28, 3.9, 1.4, 0.4, i % 2 ? "#d9d6cf" : "#a57b4e"); }
  ground(w, 460, (p) => { p.rect(0, -20, 200, 96, "#c4beb2"); p.rect(-10, 18, 70, 8, "#7f9c4e"); p.rect(40, 0, 50, 14, "#7f9c4e"); p.rect(0, 45, 460, 16, "#5d5d5c"); p.line([[-230, 45], [230, 45]], 0.25, "#eee9d8", [3, 4]); p.rect(0, 35, 460, 3.4, "#c9c3b6"); p.rect(0, 56, 460, 5, "#c9c3b6"); p.rect(12, 32, 12, 14, "#8b8a86"); });
  cars(B, [[-34, 42, 0], [-6, 48.5, 3.14], [36, 42, 0], [60, 48.5, 3.14], [30, 6, 0.4], [36, 4, 0.4]]);
  B.build(w);
  const R = rng(5);
  trees(w, [...forest(-460, 460, -560, -200, 10, () => true, 21, [7, 10]), ...forest(-460, -110, -200, 20, 9, () => true, 22, [5, 8]), ...forest(110, 460, -200, 20, 9, () => true, 23, [5, 8]), ...forest(-200, 220, -200, -62, 7, () => true, 9, [4, 7]), ...forest(-100, 110, 20, 27, 5.6, (x) => (x < 0 || x > 24) && R() < 0.75, 3, [1.4, 2.6]), ...forest(-10, 90, -8, 14, 7, (x, z) => R() < 0.4 && z > -6 && !(x < 32 && z < -8), 6, [1.8, 3.2]), ...forest(-200, 220, 90, 170, 8, () => true, 4, [3, 5])]);
  palms(w, [[-40, 23, 9], [-28, 23, 8], [-16, 23, 9], [-4, 23, 8], [28, 23, 9], [40, 23, 10], [52, 23, 8]]);
  const portal = portalPhoto(w, b.portal, await photo("living-2"));
  return flight({
    world: w, portal,
    keys: [[V(30, 5, 62), V(-6, 17, -4), 50], [V(2, 14, 48), V(-14, 20, 0), 44]],
    stills: {
      "projects/linden-card": { size: [900, 1200], cam: () => { cam.position.set(34, 3.5, 66); cam.fov = 52; cam.near = 0.3; cam.lookAt(-6, 21, -10); } },
      "projects/linden-wide": { size: [1600, 1000], cam: () => { cam.position.set(64, 38, 74); cam.fov = 42; cam.near = 1; cam.lookAt(-4, 15, -16); } },
      "projects/linden-garden": { size: [1600, 1000], cam: () => { cam.position.set(66, 20, 34); cam.fov = 44; cam.near = 0.3; cam.lookAt(8, 11, -12); } },
      "projects/linden-facade": { size: [1600, 1000], cam: () => { cam.position.set(4, 24, 34); cam.fov = 40; cam.near = 0.3; cam.lookAt(-20, 24, 6); } },
    },
  });
}

async function westmere() {
  const w = makeWorld({ renderer: eng.renderer, sunDir: [-0.35, 0.6, 0.72], sun: "#ffeccb", sunI: 4.6, sky: "#b5d0f4", skyI: 2.8, radius: 95, focus: [10, 6, 0], fog: ["#c3dcf0", 0.001], exposure: 0.78, skyTop: "#1a62cf", skyLow: "#b8dcf8", clouds: 0.8 });
  const B = new Boxes(), s = styles.west;
  // stilt parking level under six floors
  const b = building(B, { x: 14, z: 0, w: 78.2, d: 18.4, floors: 6, base: 3.2, s, seed: 3, portal: { side: 0, bay: 4, floor: 3 } });
  for (let i = 0; i <= 17; i++) for (const z of [-8.6, 0, 8.6]) B.box(-24.6 + i * 4.6, 1.6, z, 0.6, 3.2, 0.6, "#ded6c6");
  B.box(14, 1.6, -6, 76, 3.1, 1, "#6f6a62");
  building(B, { x: -78, z: -40, w: 27.6, d: 18.4, floors: 5, s: { ...s, wall: "#dcc29a", wall2: "#d2b487", accent: "#a5683a" }, seed: 12 });
  ground(w, 460, (p) => { p.rect(10, 4, 110, 54, "#b8b3a8"); p.rect(20, 18, 72, 8, "#7f9f48"); p.rect(0, 42, 460, 15, "#666563"); p.line([[-230, 42], [230, 42]], 0.25, "#eee9d8", [3, 4]); p.rect(0, 32.5, 460, 4, "#cdc7ba"); p.rect(0, 52, 460, 5, "#cdc7ba"); p.rect(-34, 26, 11, 18, "#8f8d88"); });
  for (let i = 0; i < 22; i++) B.box(-26 + i * 4.2, 0.9, 29, 4.2, 1.8, 0.35, "#f1ede3");
  for (let i = 0; i < 8; i++) B.box(-44 - i * 4.2, 0.9, 29, 4.2, 1.8, 0.35, "#f1ede3");
  B.box(-43, 1.8, 27, 4, 3.6, 4, "#f1ede3"); B.box(-43, 3.7, 27, 5, 0.3, 5, "#c98a2b"); B.box(-41, 1.9, 27, 0.1, 1.4, 1.8, "#46555e", "glass");
  cars(B, [[-60, 39, 0], [0, 45, 3.14], [44, 39, 0], ...Array.from({ length: 9 }, (_, i) => [-18 + i * 7.6, 3.6, Math.PI / 2])]);
  B.build(w);
  const R = rng(5);
  trees(w, [...forest(-460, 460, -560, -200, 10, () => true, 21, [7, 10]), ...forest(-460, -200, -200, 24, 9, () => true, 22, [5, 8]), ...forest(74, 460, -200, 24, 8, () => true, 23, [4, 7]), ...forest(-200, 220, -200, -34, 7, (x, z) => !(x > -98 && x < -58 && z > -56), 9, [3.5, 6]), ...forest(-24, 62, 25.5, 28, 2.2, () => true, 3, [0.7, 1.1]), ...forest(-24, 62, 14, 16, 2.4, () => true, 5, [0.6, 1]), ...forest(-200, -98, -34, 24, 7, () => R() < 0.6, 6, [2.5, 5]), ...forest(-200, 220, 88, 160, 8, () => true, 4, [3, 5])]);
  palms(w, Array.from({ length: 10 }, (_, i) => [-14 + i * 8, 21 + (i % 2), 8 + R() * 2.5]));
  const portal = portalPhoto(w, b.portal, await photo("living-3"));
  return flight({
    world: w, portal,
    keys: [[V(-46, 5, 50), V(2, 11.5, 4), 47], [V(-28, 11, 42), V(2, 13, 6), 46]],
    stills: {
      "projects/westmere-card": { size: [900, 1200], cam: () => { cam.position.set(-52, 3, 50); cam.fov = 54; cam.near = 0.3; cam.lookAt(-10, 14, 4); } },
      "projects/westmere-wide": { size: [1600, 1000], cam: () => { cam.position.set(-50, 34, 72); cam.fov = 44; cam.near = 1; cam.lookAt(10, 8, 0); } },
      "projects/westmere-street": { size: [1600, 1000], cam: () => { cam.position.set(66, 2.6, 46); cam.fov = 52; cam.near = 0.3; cam.lookAt(10, 11, 8); } },
      "projects/westmere-facade": { size: [1600, 1000], cam: () => { cam.position.set(-22, 13, 34); cam.fov = 40; cam.near = 0.3; cam.lookAt(0, 13, 8); } },
    },
  });
}

// ---------------------------------------------------------------- driving
const make = { hero, ashgrove, linden, westmere }, cache = {};
const get = (n) => (cache[n] ??= make[n]().then((S) => {
  const poses = [...[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.75, 1].map((t) => () => S.camera(t)), ...Object.values(S.stills).map((s) => () => { S.cam_ = s; s.cam(); })];
  const cams = poses.map((p, i) => { p(); const s = i < 9 ? [16, 9] : S.cam_.size; cam.aspect = s[0] / s[1]; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return { vp: new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), at: cam.position.clone() }; });
  const v = new THREE.Vector4();
  plant(S.world, (x, z) => {
    let best = Infinity;
    for (const c of cams) { v.set(x, 3, z, 1).applyMatrix4(c.vp); const m = v.w + 14; if (v.w > -10 && Math.abs(v.x) < m * 1.1 && Math.abs(v.y) < m * 1.15) best = Math.min(best, Math.hypot(c.at.x - x, c.at.y, c.at.z - z)); }
    return best;
  });
  return S;
}));
const save = async (path, q) => {
  const blob = await new Promise((r) => canvas.toBlob(r, "image/webp", q));
  const res = await fetch(`/save?path=${encodeURIComponent(path + ".webp")}`, { method: "POST", body: blob });
  if (!res.ok) throw new Error("save failed " + path);
  return blob.size;
};
const draw = (S, t, samples) => { S.camera(t); eng.render(S.world, cam, samples, (o, i) => { S.sub?.(o); S.spin?.(i); cam.updateProjectionMatrix(); }); };

window.preview = async (name, t = 0, samples = 12, still) => {
  const S = await get(name);
  if (still) { const s = S.stills[still]; eng.resize(...s.size); s.cam(); eng.render(S.world, cam, samples, (o, i) => S.spin?.(i)); return still; }
  eng.resize(1600, 900);
  if (name === "hero") { const f = Math.round(t * (S.frames - 1)); for (let i = S.at ?? -1; i < f; ) S.step((S.at = ++i)); }
  const t0 = performance.now(); draw(S, t, samples); { const g = eng.renderer.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); }
  return `${name} t=${t} ${Math.round(performance.now() - t0)}ms`;
};
window.renderSequence = async (name, { samples, quality = 0.72 } = {}) => {
  delete cache[name];
  const S = await get(name); eng.resize(1600, 900);
  let bytes = 0; const t0 = performance.now();
  for (let f = 0; f < S.frames; f++) {
    S.step(f); draw(S, f / (S.frames - 1), samples ?? S.samples);
    bytes += await save(`frames/${name}/${String(f).padStart(3, "0")}`, quality);
    log(`${name} ${f + 1}/${S.frames} ${(bytes / 1e6).toFixed(1)}MB ${Math.round((performance.now() - t0) / 1000)}s`);
  }
  log(`done ${name} ${(bytes / 1e6).toFixed(1)}MB ${Math.round((performance.now() - t0) / 1000)}s`);
};
window.renderStills = async (name, samples = 64, only = "") => {
  const S = await get(name); if (name === "hero") S.step(0), S.hideCloth();
  for (const [path, s] of Object.entries(S.stills)) { if (!path.includes(only)) continue; eng.resize(...s.size); s.cam(); eng.render(S.world, cam, samples, (o, i) => S.spin?.(i)); await save(`images/${path}`, 0.84); log(`still ${path}`); }
  log(`done stills ${name}`);
};
window.ready_ = true;
// contact sheet of several moments / stills for quick review
window.sheet = async (name, ts, samples = 6, cols = 3) => {
  const W = 640, tiles = [];
  for (const t of ts) { await (typeof t === "string" ? preview(name, 0, samples, t) : preview(name, t, samples)); const c = document.createElement("canvas"); c.width = W; c.height = 400; const k = Math.min(W / canvas.width, 400 / canvas.height); c.getContext("2d").drawImage(canvas, 0, 0, canvas.width * k, canvas.height * k); tiles.push(c); await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); }
  let o = document.getElementById("sheet"); if (!o) { o = document.createElement("canvas"); o.id = "sheet"; document.body.prepend(o); }
  o.width = W * cols; o.height = 400 * Math.ceil(ts.length / cols); tiles.forEach((c, i) => o.getContext("2d").drawImage(c, (i % cols) * W, Math.floor(i / cols) * 400));
  return "sheet ok";
};

// Procedural kit: apartment blocks, foliage, palms, helicopters, cars, site plans.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rng } from "./engine.js";

const M4 = THREE.Matrix4, V3 = THREE.Vector3;
const unitBox = new THREE.BoxGeometry(1, 1, 1);

// ---------- instanced boxes ----------
export class Boxes {
  constructor() { this.solid = []; this.glass = []; this.lit = []; this.rail = []; }
  add(m, color, kind = "solid") { this[kind].push([m, color]); }
  // axis-aligned helper
  box(x, y, z, sx, sy, sz, color, kind, ry = 0) {
    this.add(new M4().compose(new V3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry), new V3(sx, sy, sz)), color, kind);
  }
  build(world) {
    const g = new THREE.Group();
    const weather = (m) => {
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nwP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
          varying vec3 wP; float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
          float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
          .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb*=.86+.16*nn(wP*vec3(.7,.25,.7))+.06*nn(wP*vec3(5.,1.2,5.));");
      };
      return m;
    };
    const mats = {
      solid: weather(new THREE.MeshStandardMaterial({ roughness: 0.85 })),
      glass: new THREE.MeshStandardMaterial({ roughness: 0.06, metalness: 0.75, envMap: world.env, envMapIntensity: 1 }),
      lit: new THREE.MeshBasicMaterial({}),
      rail: new THREE.MeshStandardMaterial({ roughness: 0.05, metalness: 0.4, envMap: world.env }),
    };
    // see-through railing glass: random per-sample discard, resolved by accumulation
    mats.rail.onBeforeCompile = (s) => {
      s.uniforms.seed = world.seed;
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float seed;").replace("#include <clipping_planes_fragment>", "if(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453+seed*.61803)>.36) discard;");
    };
    for (const kind of ["solid", "glass", "lit", "rail"]) {
      const list = this[kind]; if (!list.length) continue;
      const im = new THREE.InstancedMesh(unitBox, mats[kind], list.length), c = new THREE.Color();
      list.forEach(([m, col], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.set(col)); });
      im.castShadow = im.receiveShadow = kind !== "lit" && kind !== "rail"; im.frustumCulled = false;
      g.add(im);
    }
    world.scene.add(g);
    return g;
  }
}

// ---------- apartment block ----------
// s: { wall, wall2, accent, slab, frame, rail:"glass"|"bars", railColor, bays:[pattern per side], ground }
// pattern chars: B balcony, W window, w small window, S solid, A accent fin/panel, X projecting coloured box balcony
export function building(B, { x, z, w, d, floors, ry = 0, fh = 3.1, s, portal, seed = 3, base = 0, roof = true }) {
  const R = rng(seed), H = floors * fh, root = new M4().makeRotationY(ry).setPosition(x, base, z);
  const tmp = new M4(), rot = new M4(), out = {};
  const put = (side, u, y, n, su, sy, sn, color, kind) => {
    rot.makeRotationY((side * Math.PI) / 2);
    tmp.makeScale(su, sy, sn).setPosition(u, y, n);
    B.add(new M4().multiplyMatrices(root, rot).multiply(tmp), color, kind);
  };
  const jitter = (hex, k = 0.05) => { const c = new THREE.Color(hex); c.multiplyScalar(1 + (R() - 0.5) * k); return c; };
  put(0, 0, H / 2, 0, w - 1.1, H - 0.1, d - 1.1, "#4b4a48"); // core
  for (let side = 0; side < 4; side++) {
    const len = side % 2 ? d : w, N = (side % 2 ? w : d) / 2, pat = s.bays[side];
    const count = Math.max(1, Math.round(len / 4.6)), bw = len / count;
    for (let b = 0; b < count; b++) {
      const u = -len / 2 + bw * (b + 0.5), t = pat[b % pat.length];
      put(side, u - bw / 2 + 0.2, H / 2, N - 0.3, 0.4, H, 0.6, jitter(s.wall)); // pier
      if (b === count - 1) put(side, u + bw / 2 - 0.2, H / 2, N - 0.3, 0.4, H, 0.6, s.wall);
      if (t === "A") { put(side, u, H / 2 + 0.6, N - 0.1, bw - 0.3, H + 1.2, 0.7, s.accent); }
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh, isPortal = portal && portal.side === side && portal.bay === b && portal.floor === f;
        const gl = () => { const r = R(); return r < 0.12 ? "#d9cba8" : r < 0.3 ? "#8fa3ad" : r < 0.6 ? "#51626c" : "#39464f"; };
        const T = isPortal ? "B" : t;
        if (T === "A") {
          if (s.accentGlass) { put(side, u, y0 + fh / 2, N + 0.28, bw - 0.9, fh - 0.25, 0.08, s.accentGlass, "glass"); }
          continue;
        }
        const opW = bw - 0.4;
        if (T === "S") { put(side, u, y0 + fh / 2, N - 0.25, opW, fh, 0.5, jitter(s.wall2)); continue; }
        if (T === "W" || T === "w") {
          const ww = T === "W" ? Math.min(opW - 0.7, 2.7) : 1.2, wh = T === "W" ? 1.6 : 1.3, sill = T === "W" ? 0.85 : 1.1, sidew = (opW - ww) / 2;
          put(side, u, y0 + sill / 2, N - 0.25, opW, sill, 0.5, s.wall2);
          put(side, u, y0 + (sill + wh + fh) / 2, N - 0.25, opW, fh - sill - wh, 0.5, s.wall2);
          for (const q of [-1, 1]) put(side, u + (q * (ww + sidew)) / 2, y0 + sill + wh / 2, N - 0.25, sidew, wh, 0.5, s.wall2);
          put(side, u, y0 + sill + wh / 2, N - 0.36, ww, wh, 0.06, gl(), "glass");
          put(side, u, y0 + sill - 0.04, N + 0.06, ww + 0.3, 0.09, 0.22, s.slab);
          if (s.hood) { put(side, u, y0 + sill + wh + 0.06, N + 0.16, ww + 0.36, 0.12, 0.42, s.hood); for (const q of [-1, 1]) put(side, u + q * (ww / 2 + 0.12), y0 + sill + wh / 2, N + 0.16, 0.12, wh, 0.42, s.hood); }
          for (const q of T === "W" ? [-0.5, 0, 0.5] : [-0.5, 0.5]) put(side, u + q * (ww - 0.07), y0 + sill + wh / 2, N - 0.3, 0.07, wh, 0.08, s.frame);
          for (const q of [0, 1]) put(side, u, y0 + sill + q * wh, N - 0.3, ww, 0.07, 0.08, s.frame);
          if (R() < 0.16) put(side, u + opW * 0.32, y0 + 0.35, N + 0.2, 0.8, 0.55, 0.34, "#d8d8d4");
          continue;
        }
        // balcony
        const oh = 2.62, dep = T === "X" ? 1.7 : 1.55, bal = f > 0;
        put(side, u, y0 + oh + (fh - oh) / 2, N - 0.25, opW, fh - oh, 0.5, s.wall2);
        if (isPortal) {
          // sized so the photo exactly matches 16:9
          const pw = opW, ph = (pw * 9) / 16;
          out.portal = { m: new M4().multiplyMatrices(root, rot.clone()), u, y: y0 + 0.06 + ph / 2, n: N - 0.42, pw, ph };
          for (const q of [-1, 1]) put(side, u + q * (pw / 2 + 0.02), y0 + ph / 2, N - 0.2, 0.08, ph, 0.4, s.frame);
        } else {
          put(side, u, y0 + oh / 2, N - 0.38, opW, oh, 0.06, gl(), "glass");
          for (let q = 0; q <= 3; q++) put(side, u - opW / 2 + 0.04 + (q / 3) * (opW - 0.08), y0 + oh / 2, N - 0.32, 0.08, oh, 0.1, s.frame);
          put(side, u, y0 + oh - 0.04, N - 0.32, opW, 0.08, 0.1, s.frame);
          if (R() < 0.5) put(side, u + (R() < 0.5 ? -1 : 1) * opW * 0.34, y0 + oh / 2, N - 0.33, opW * 0.24, oh, 0.05, jitter("#c9bda6", 0.25)); // curtain
        }
        if (!bal) continue;
        const edge = T === "X" ? s.accent : s.slab;
        put(side, u, y0 - 0.02, N + dep / 2, bw - 0.1, 0.24, dep, edge);
        if (T === "X") {
          for (const q of [-1, 1]) put(side, u + q * (bw / 2 - 0.14), y0 + fh / 2, N + dep / 2, 0.18, fh, dep, s.accent);
          put(side, u, y0 + fh - 0.1, N + dep / 2, bw - 0.1, 0.2, dep, s.accent);
        } else if (s.fins && b % 2 === 0) put(side, u - bw / 2 + 0.06, y0 + fh / 2, N + dep / 2, 0.14, fh, dep, s.fins);
        const rh = 1.02, rw = bw - 0.3;
        put(side, u, y0 + rh + 0.1, N + dep - 0.08, rw, 0.06, 0.08, s.railColor);
        if (s.rail === "glass") {
          put(side, u, y0 + 0.62, N + dep - 0.08, rw, 0.86, 0.025, s.railGlass ?? "#8fb4bd", "rail");
          for (const q of [-0.5, 0, 0.5]) put(side, u + q * (rw - 0.06), y0 + 0.6, N + dep - 0.06, 0.05, 1, 0.05, s.railColor);
        } else for (let q = 0, m = Math.round(rw / 0.14); q <= m; q++) put(side, u - rw / 2 + (q / m) * rw, y0 + 0.6, N + dep - 0.08, 0.025, 1, 0.025, s.railColor);
        for (const q of [-1, 1]) put(side, u + q * (rw / 2), y0 + rh + 0.1, N + dep / 2, 0.06, 0.06, dep, s.railColor);
        if (R() < 0.35 && !isPortal) { const pu = u + (R() - 0.5) * (rw - 1); put(side, pu, y0 + 0.35, N + dep - 0.5, 0.4, 0.45, 0.4, "#6a4a36"); put(side, pu, y0 + 0.85, N + dep - 0.5, 0.55, 0.6, 0.55, "#3e6a2a"); }
      }
    }
    // floor lines, parapet
    for (let f = 1; f <= floors; f++) if (s.lines) put(side, 0, f * fh - 0.1, N + 0.03, len + 0.1, 0.2, 0.16, s.slab);
    put(side, 0, H + 0.45, N - 0.12, len + 0.12, 1.1, 0.26, s.parapet ?? s.wall);
    put(side, 0, H + 1.02, N - 0.12, len + 0.3, 0.1, 0.42, s.slab);
  }
  if (roof) {
    put(0, 0, H + 0.02, 0, w - 0.3, 0.12, d - 0.3, s.roof ?? "#b9b3a6");
    const k = Math.max(1, Math.round(w / 22));
    for (let i = 0; i < k; i++) {
      const u = -w / 2 + (w * (i + 0.5)) / k;
      put(0, u, H + 1.7, 0, 6, 3.4, Math.min(6, d * 0.4), s.wall); put(0, u, H + 3.5, 0, 6.5, 0.22, Math.min(6.6, d * 0.45), s.slab);
      put(0, u + 1, H + 4.5, 0, 2.4, 1.8, 2.2, "#dcdad4");
      for (let q = 0; q < 4; q++) put(0, u + 5.5 + (q % 2) * 2.2, H + 0.7, (q < 2 ? -1 : 1) * 1.7, 2, 0.08, 1.3, "#26364f", "glass");
      for (let q = 0; q < 3; q++) put(0, u - 6 - R() * 2, H + 0.6, (R() - 0.5) * d * 0.6, 1, 1, 1, "#c9c9c5");
    }
  }
  out.H = H;
  return out;
}

export function portalPhoto(world, p, texture) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: { value: texture }, e: { value: world.exposure } },
    vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    // inverse of the output tone curve, so the photo leaves the pipeline untouched
    fragmentShader: `uniform sampler2D t; uniform float e; varying vec2 v;
      void main(){ vec3 y=min(texture2D(t,v).rgb,vec3(.985)); y=mix(y/12.92,pow((y+.055)/1.055,vec3(2.4)),step(.04045,y));
        vec3 a=2.51-2.43*y,b=.03-.59*y,c=-.14*y; gl_FragColor=vec4((-b+sqrt(max(b*b-4.*a*c,0.)))/(2.*a)/e,1.); }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(p.pw, p.ph), mat);
  m.applyMatrix4(new M4().multiplyMatrices(p.m, new M4().makeTranslation(p.u, p.y, p.n)));
  world.scene.add(m);
  const at = (n, dy = 0, du = 0) => new V3(p.u + du, p.y + dy, p.n + n).applyMatrix4(p.m);
  return { at, ph: p.ph, pw: p.pw };
}

// ---------- foliage ----------
const leafMat = () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;");
  };
  return m;
};
function treeGeometry(seed, leaves, big) {
  const R = rng(seed), pos = [], nor = [], col = [], blobs = [];
  const n = 7 + Math.floor(R() * 4);
  for (let i = 0; i < n; i++) { const a = R() * 6.28, r = i ? 0.3 + R() * 0.45 : 0; blobs.push([Math.cos(a) * r, 0.95 + (R() - 0.25) * 0.6 - r * 0.35, Math.sin(a) * r, 0.34 + R() * 0.2]); }
  const v = new V3(), t1 = new V3(), t2 = new V3();
  for (let i = 0; i < leaves; i++) {
    const b = blobs[i % n], z = R() * 1.5 - 0.5, ph = R() * 6.28, s = Math.sqrt(Math.max(0, 1 - z * z));
    v.set(s * Math.cos(ph), z, s * Math.sin(ph)).normalize();
    const rr = b[3] * (0.82 + R() * 0.3), c = [b[0] + v.x * rr, b[1] + v.y * rr * 0.85, b[2] + v.z * rr];
    t1.set(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); t2.crossVectors(t1, v).normalize(); t1.crossVectors(v, t2).addScaledVector(v, (R() - 0.5) * 0.9).normalize();
    const q = (0.055 + R() * 0.055) * big, shade = 0.55 + 0.5 * R() + 0.25 * v.y;
    const A = [1, 0], P = [[-1, 0], [0, -0.6], [1, 0], [0, 0.6]].map(([a, bb]) => [c[0] + (t1.x * a + t2.x * bb) * q, c[1] + (t1.y * a + t2.y * bb) * q, c[2] + (t1.z * a + t2.z * bb) * q]);
    for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...P[k]); nor.push(v.x * 0.8 + (A[0] * (R() - 0.5)) * 0.5, v.y * 0.8 + 0.25, v.z * 0.8 + (R() - 0.5) * 0.5); col.push(shade, shade, shade * 0.92); }
  }
  for (const b of blobs) { // dark inner mass
    const g = new THREE.IcosahedronGeometry(b[3] * 0.74, big > 1.2 ? 0 : 1), gp = g.attributes.position;
    for (let i = 0; i < gp.count; i++) { pos.push(gp.getX(i) + b[0], gp.getY(i) * 0.85 + b[1], gp.getZ(i) + b[2]); nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); col.push(0.4, 0.42, 0.34); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
export const trees = (world, list, opts = {}) => (world.pending ??= []).push([list, opts]);
// dist(x, z) returns the closest camera distance, or Infinity when never on screen
export function plant(world, dist) {
  for (const [list, opts] of world.pending ?? []) grow(world, list.filter((t) => (t.d = dist(t[0], t[1])) < Infinity), opts);
  world.pending = [];
}
const LOD = [[520, 1], [280, 1.35], [120, 2]];
function grow(world, list, { palette = ["#4f7a26", "#5f8a2c", "#3f6a24", "#74973a", "#355c22"], seed = 5 }) {
  if (!list.length) return;
  const R = rng(seed), mat = leafMat(), sets = Array.from({ length: 9 }, () => []);
  list.forEach((t) => sets[Math.floor(R() * 3) + 3 * (t.d < 60 ? 0 : t.d < 260 ? 1 : 2)].push(t));
  sets.forEach((set, i) => {
    if (!set.length) return;
    const im = new THREE.InstancedMesh(treeGeometry(seed * 10 + (i % 3), ...LOD[Math.floor(i / 3)]), mat, set.length), m = new M4(), q = new THREE.Quaternion(), c = new THREE.Color();
    set.forEach(([x, z, s = 5, y = 0], k) => {
      q.setFromAxisAngle(new V3(0, 1, 0), R() * 6.28);
      im.setMatrixAt(k, m.compose(new V3(x, y - s * 0.12, z), q, new V3(s, s * (0.85 + R() * 0.45), s)));
      im.setColorAt(k, c.set(palette[Math.floor(R() * palette.length)]).multiplyScalar(0.85 + R() * 0.4));
    });
    im.castShadow = i < 6; im.receiveShadow = true; im.frustumCulled = false; world.scene.add(im);
  });
  // trunks
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.05, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#5b4632", roughness: 1 }), list.length), m = new M4();
  list.forEach(([x, z, s = 5, y = 0], k) => tr.setMatrixAt(k, m.makeScale(s, s * 0.9, s).setPosition(x, y, z)));
  tr.castShadow = false; tr.frustumCulled = false; world.scene.add(tr);
}
// jittered grid of trees where keep(x,z) is true
export function forest(x0, x1, z0, z1, gap, keep, seed = 9, size = [4, 7]) {
  const R = rng(seed), out = [];
  for (let x = x0; x < x1; x += gap) for (let z = z0; z < z1; z += gap) {
    const px = x + (R() - 0.5) * gap * 1.1, pz = z + (R() - 0.5) * gap * 1.1;
    if (keep(px, pz)) out.push([px, pz, size[0] + R() * (size[1] - size[0])]);
  }
  return out;
}
export function palms(world, list, seed = 4) {
  const R = rng(seed), pos = [], nor = [], col = [];
  const tri = (a, b, c, n, s) => { for (const p of [a, b, c]) { pos.push(...p); nor.push(...n); col.push(...s); } };
  for (let f = 0; f < 22; f++) {
    const a = (f / 22) * 6.28 * 3 + R() * 0.3, lift = 0.75 - (f / 22) * 1.15, ca = Math.cos(a), sa = Math.sin(a), L = 0.42, N = 16;
    const pt = (t) => [ca * L * t, 1 + lift * L * t - 0.62 * L * t * t * (1.2 - lift * 0.3), sa * L * t];
    for (let i = 1; i < N; i++) {
      const p = pt(i / N), p2 = pt((i + 0.7) / N), w = 0.13 * Math.sin(Math.PI * Math.min(1, i / N + 0.12)) + 0.015, g = 0.7 + R() * 0.5;
      for (const q of [-1, 1]) tri(p, p2, [p2[0] - sa * w * q + ca * 0.03, p2[1] - w * 0.55, p2[2] + ca * w * q + sa * 0.03], [ca * 0.3 - sa * q * 0.3, 0.85, sa * 0.3 + ca * q * 0.3], [0.36 * g, 0.5 * g, 0.17 * g]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const crown = new THREE.InstancedMesh(g, leafMat(), list.length);
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.016, 0.028, 1, 8).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#8d7a63", roughness: 1 }), list.length);
  const m = new M4(), q = new THREE.Quaternion();
  list.forEach(([x, z, h = 8, y = 0], k) => { q.setFromEuler(new THREE.Euler((R() - 0.5) * 0.1, R() * 6, (R() - 0.5) * 0.1)); m.compose(new V3(x, y, z), q, new V3(h, h, h)); crown.setMatrixAt(k, m); trunk.setMatrixAt(k, m); });
  for (const o of [crown, trunk]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; world.scene.add(o); }
}

// ---------- vehicles ----------
export function cars(B, list, seed = 2) {
  const R = rng(seed), colors = ["#e8e8e6", "#22252a", "#7b8086", "#8e1f1f", "#f3f1ec", "#2a3c5c", "#b9bcc0"];
  for (const [x, z, ry = 0, y = 0] of list) {
    const c = colors[Math.floor(R() * colors.length)], co = Math.cos(ry), si = Math.sin(ry);
    B.box(x, y + 0.62, z, 4.4, 0.7, 1.8, c, "solid", ry); B.box(x - 0.2 * co, y + 1.2, z + 0.2 * si, 2.3, 0.6, 1.6, "#2b3238", "glass", ry); B.box(x - 0.2 * co, y + 1.52, z + 0.2 * si, 1.9, 0.08, 1.5, c, "solid", ry);
    for (const q of [-1.4, 1.4]) B.box(x + q * co, y + 0.32, z - q * si, 0.62, 0.62, 1.86, "#15161a", "solid", ry);
  }
}
export function helicopter(world) {
  const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: "#23272b", roughness: 0.35, metalness: 0.3, envMap: world.env }), glass = new THREE.MeshStandardMaterial({ color: "#5d7685", roughness: 0.05, metalness: 0.8, envMap: world.env }), dark = new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.7 });
  const mesh = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  const sph = new THREE.SphereGeometry(1, 28, 18);
  mesh(sph, body, 0, 0, 0, 3.3, 1.35, 1.25); mesh(sph, glass, 1.35, 0.12, 0, 2.05, 1.12, 1.14); mesh(sph, body, -0.6, 1.1, 0, 1.7, 0.6, 0.65);
  const boom = mesh(new THREE.CylinderGeometry(0.17, 0.5, 6.4, 12), body, -5.6, 0.45, 0); boom.rotation.z = Math.PI / 2;
  mesh(unitBox, body, -8.5, 1.2, 0, 1, 2, 0.14); mesh(unitBox, body, -7.4, 0.5, 0, 0.8, 0.1, 2.4);
  for (const q of [-1.25, 1.25]) { const s = mesh(new THREE.CylinderGeometry(0.07, 0.07, 5, 8), dark, 0.2, -1.85, q); s.rotation.z = Math.PI / 2; for (const x of [-1, 1.3]) mesh(unitBox, dark, x, -1.45, q * 0.85, 0.09, 0.9, 0.09); }
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 8), dark, -0.3, 1.85, 0);
  const rotor = new THREE.Group(); rotor.position.set(-0.3, 2.25, 0);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(unitBox, dark); b.scale.set(6.4, 0.06, 0.34); b.position.x = 3.2; const p = new THREE.Group(); p.rotation.y = (i * Math.PI) / 2; p.add(b); rotor.add(p); }
  const tail = new THREE.Group(); tail.position.set(-8.6, 1.9, 0.2);
  for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(unitBox, dark); b.scale.set(2, 0.16, 0.05); b.rotation.z = (i * Math.PI) / 2; tail.add(b); }
  g.add(rotor, tail);
  world.scene.add(g);
  return { group: g, spin: (a) => { rotor.rotation.y = a; tail.rotation.z = a * 1.7; } };
}
export function cable(world) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 6), new THREE.MeshStandardMaterial({ color: "#2c2a26" }));
  m.castShadow = true; world.scene.add(m);
  const up = new V3(0, 1, 0), d = new V3();
  return (a, b) => { d.subVectors(b, a); m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); };
}

// ---------- painted ground ----------
export function ground(world, size, paint, seed = 1) {
  const px = 4096, cv = document.createElement("canvas"); cv.width = cv.height = px;
  const g = cv.getContext("2d"), k = px / size, R = rng(seed);
  const api = {
    g, R, k, X: (x) => (x + size / 2) * k,
    rect: (x, z, w, d, c) => { g.fillStyle = c; g.fillRect(api.X(x - w / 2), api.X(z - d / 2), w * k, d * k); },
    line: (pts, w, c, dash) => { g.strokeStyle = c; g.lineWidth = w * k; g.lineJoin = "round"; g.setLineDash(dash ? dash.map((v) => v * k) : []); g.beginPath(); pts.forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](api.X(x), api.X(z))); g.stroke(); g.setLineDash([]); },
    poly: (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](api.X(x), api.X(z))); g.closePath(); g.fill(); },
    court: (x, z, w, d, c, border) => { api.rect(x, z, w + 3, d + 3, border); api.rect(x, z, w, d, c); g.strokeStyle = "#f4f4f0"; g.lineWidth = 0.14 * k; g.strokeRect(api.X(x - w / 2 + 0.6), api.X(z - d / 2 + 0.6), (w - 1.2) * k, (d - 1.2) * k); api.line([[x, z - d / 2 + 0.6], [x, z + d / 2 - 0.6]], 0.14, "#f4f4f0"); api.line([[x - w / 2 + 0.6, z], [x + w / 2 - 0.6, z]], 0.1, "#f4f4f0"); },
  };
  g.fillStyle = "#4b5a2a"; g.fillRect(0, 0, px, px);
  paint(api);
  const im = g.getImageData(0, 0, px, px), D = im.data; // grain
  for (let i = 0; i < D.length; i += 4) { const n = (R() - 0.5) * 22; D[i] += n; D[i + 1] += n; D[i + 2] += n; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; world.scene.add(m);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: "#46552a", roughness: 1 }));
  far.rotation.x = -Math.PI / 2; far.position.y = -0.3; world.scene.add(far);
}
export function water(world, x, z, w, d, y = 0.12) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: "#1fa3bd", roughness: 0.08, metalness: 0.25, envMap: world.env }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; world.scene.add(m);
}
export { mergeGeometries };

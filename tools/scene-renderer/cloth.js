// Position-based cloth, draped over box colliders and pulled off by cables.
import * as THREE from "three";
import { rng } from "./engine.js";

export class Cloth {
  // box: {x,z,w,d,h} outer bounds of the draped volume; colliders: [{x0,x1,z0,z1,y}]
  // anchors: [[x,z], ...] where the cables grab the cloth
  constructor({ box, colliders, anchors, step = 0.9, seed = 1 }) {
    Object.assign(this, { colliders });
    const { x, z, w, d, h } = box, R = rng(seed);
    const len = h * 1.0;
    const nu = Math.round((w + 2 * len) / step) + 1, nv = Math.round((d + 2 * len) / step) + 1;
    const id = new Int32Array(nu * nv).fill(-1), P = [], rest = [];
    const phase = [R() * 9, R() * 9, R() * 9];
    const pleat = (s) => 0.5 + 0.5 * Math.sin(s * 1.15 + phase[0] + 1.6 * Math.sin(s * 0.31 + phase[1]) + Math.sin(s * 0.13 + phase[2]));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const u = -(w / 2 + len) + i * step, v = -(d / 2 + len) + j * step;
      const ex = Math.max(0, Math.abs(u) - w / 2), ez = Math.max(0, Math.abs(v) - d / 2), hyp = Math.hypot(ex, ez);
      if (hyp > len) continue;
      id[j * nu + i] = P.length / 3;
      const su = Math.sign(u), sv = Math.sign(v), k = hyp / len;
      let px = Math.min(Math.abs(u), w / 2) * su, pz = Math.min(Math.abs(v), d / 2) * sv, py = h - hyp;
      if (ex && !ez) px += su * k * 3 * pleat(v);
      else if (ez && !ex) pz += sv * k * 3 * pleat(u);
      else if (hyp) { const o = k * 7; px += (su * ex * o) / hyp; pz += (sv * ez * o) / hyp; }
      P.push(x + px + (R() - 0.5) * 0.05, py + 0.2, z + pz + (R() - 0.5) * 0.05);
      rest.push(u, v, ex, ez);
    }
    const n = (this.n = P.length / 3);
    this.p = new Float32Array(P); this.q = new Float32Array(P);
    // constraints: a, b, rest, stiffness
    const A = [], B = [], L = [], K = [];
    const link = (a, b, l, k) => {
      // corners: take in the excess cloth so it hangs in folds instead of crumpling
      const ex = (rest[a * 4 + 2] + rest[b * 4 + 2]) / 2, ez = (rest[a * 4 + 3] + rest[b * 4 + 3]) / 2;
      if (ex > 0 && ez > 0) {
        const hy = Math.hypot(ex, ez), du = Math.abs(rest[b * 4] - rest[a * 4]) * Math.sign((rest[b * 4] - rest[a * 4]) * rest[a * 4] || 1), dv = Math.abs(rest[b * 4 + 1] - rest[a * 4 + 1]) * Math.sign((rest[b * 4 + 1] - rest[a * 4 + 1]) * rest[a * 4 + 1] || 1);
        const ra = (du * ex + dv * ez) / hy, ta = (-du * ez + dv * ex) / hy;
        l = Math.hypot(ra, ta * 0.5);
      }
      A.push(a); B.push(b); L.push(l); K.push(k); };
    const at = (i, j) => (i < 0 || j < 0 || i >= nu || j >= nv ? -1 : id[j * nu + i]);
    const flare = (a, along) => { const ex = rest[a * 4 + 2], ez = rest[a * 4 + 3]; return along === 0 ? (ex ? 1 : 1 + (0.38 * ez) / len) : ez ? 1 : 1 + (0.38 * ex) / len; };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = at(i, j); if (a < 0) continue;
      const r = at(i + 1, j), t = at(i, j + 1), rt = at(i + 1, j + 1), lt = at(i - 1, j + 1), r2 = at(i + 2, j), t2 = at(i, j + 2), r4 = at(i + 4, j), t4 = at(i, j + 4);
      const fu = flare(a, 0), fv = flare(a, 1), dg = Math.hypot(fu, fv) * step;
      if (r >= 0) link(a, r, step * fu, 1);
      if (t >= 0) link(a, t, step * fv, 1);
      if (rt >= 0) link(a, rt, dg, 0.35);
      if (lt >= 0) link(a, lt, dg, 0.35);
      if (r2 >= 0) link(a, r2, 2 * step * fu, 0.14);
      if (t2 >= 0) link(a, t2, 2 * step * fv, 0.14);
      if (r4 >= 0) link(a, r4, 4 * step * fu, 0.025);
      if (t4 >= 0) link(a, t4, 4 * step * fv, 0.025);
    }
    this.A = new Int32Array(A); this.B = new Int32Array(B); this.L = new Float32Array(L); this.K = new Float32Array(K);
    // anchors + long-range limits
    this.anchors = anchors.map(([ax, az]) => {
      let best = 0, bd = 1e9;
      for (let k = 0; k < n; k++) { const dd = Math.hypot(rest[k * 4] - (ax - x), rest[k * 4 + 1] - (az - z)); if (dd < bd) { bd = dd; best = k; } }
      const lim = new Float32Array(n);
      for (let k = 0; k < n; k++) lim[k] = Math.hypot(rest[k * 4] - rest[best * 4], rest[k * 4 + 1] - rest[best * 4 + 1]) * 1.06 + 0.1;
      return { i: best, lim, home: null };
    });
    this.fixed = new Uint8Array(n);
    // mesh
    const idx = [];
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), e = at(i, j + 1);
      if (a >= 0 && b >= 0 && c >= 0) idx.push(a, c, b);
      if (a >= 0 && c >= 0 && e >= 0) idx.push(a, e, c);
    }
    const g = (this.geometry = new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.BufferAttribute(this.p, 3));
    g.setIndex(idx);
  }
  hold() { // freeze anchors where they came to rest
    for (const a of this.anchors) { this.fixed[a.i] = 1; a.home = [this.p[a.i * 3], this.p[a.i * 3 + 1], this.p[a.i * 3 + 2]]; }
  }
  move(dx, dy, dz) { for (const a of this.anchors) { this.p[a.i * 3] = a.home[0] + dx; this.p[a.i * 3 + 1] = a.home[1] + dy; this.p[a.i * 3 + 2] = a.home[2] + dz; } }
  substep(dt, { damp = 0.995, friction = 0.5, iters = 2, wind = 0, time = 0 } = {}) {
    const { p, q, n, A, B, L, K, fixed } = this, g = -9.8 * dt * dt;
    for (let i = 0; i < n; i++) {
      const o = i * 3;
      if (fixed[i]) { q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2]; continue; }
      const vx = (p[o] - q[o]) * damp, vy = (p[o + 1] - q[o + 1]) * damp, vz = (p[o + 2] - q[o + 2]) * damp;
      q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2];
      const gust = wind * dt * dt * Math.sin(time * 1.7 + q[o] * 0.12 + q[o + 1] * 0.17);
      p[o] += vx + gust; p[o + 1] += vy + g; p[o + 2] += vz + gust * 0.7;
    }
    for (let it = 0; it < iters; it++) {
      for (let c = 0, m = A.length; c < m; c++) {
        const a = A[c] * 3, b = B[c] * 3;
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        let k = K[c]; if (l < L[c]) k *= k > 0.9 ? 0.25 : 0.4; // fabric resists stretch, buckles easily
        const fa = fixed[A[c]], fb = fixed[B[c]], s = ((l - L[c]) / l) * k * (fa || fb ? 1 : 0.5);
        if (!fa) { p[a] += dx * s; p[a + 1] += dy * s; p[a + 2] += dz * s; }
        if (!fb) { p[b] -= dx * s; p[b + 1] -= dy * s; p[b + 2] -= dz * s; }
      }
    }
    for (const an of this.anchors) {
      if (!an.home) continue;
      const o = an.i * 3, ax = p[o], ay = p[o + 1], az = p[o + 2];
      for (let i = 0; i < n; i++) {
        const k = i * 3, dx = p[k] - ax, dy = p[k + 1] - ay, dz = p[k + 2] - az, l = Math.sqrt(dx * dx + dy * dy + dz * dz), m = an.lim[i];
        if (l > m) { const s = (m / l - 1) * 0.5; p[k] += dx * s; p[k + 1] += dy * s; p[k + 2] += dz * s; }
      }
    }
    for (let i = 0; i < n; i++) {
      if (fixed[i]) continue;
      const o = i * 3; let hit = false;
      if (p[o + 1] < 0.15) { p[o + 1] = 0.15; hit = true; }
      for (const b of this.colliders) {
        const x = p[o], y = p[o + 1], z = p[o + 2];
        if (y >= b.y || x <= b.x0 || x >= b.x1 || z <= b.z0 || z >= b.z1) continue;
        const up = b.y - y, l = x - b.x0, r = b.x1 - x, k = z - b.z0, f = b.z1 - z, m = Math.min(up, l, r, k, f);
        if (m === up) p[o + 1] = b.y; else if (m === l) p[o] = b.x0; else if (m === r) p[o] = b.x1; else if (m === k) p[o + 2] = b.z0; else p[o + 2] = b.z1;
        hit = true;
      }
      if (hit) { q[o] += (p[o] - q[o]) * friction; q[o + 1] += (p[o + 1] - q[o + 1]) * friction * 0.4; q[o + 2] += (p[o + 2] - q[o + 2]) * friction; }
    }
  }
  sync() { this.geometry.attributes.position.needsUpdate = true; this.geometry.computeVertexNormals(); this.geometry.computeBoundingSphere(); }
}

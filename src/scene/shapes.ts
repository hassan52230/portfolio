// Point clouds the background morphs between, one per group of sections:
// 0 head, 1 network, 2 terrain, 3 tree, 4 galaxy.
export const N = 11000;
const rnd = Math.random;

// signed-distance head, built from soft-blended ellipsoids
const ell = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
  return (Math.hypot(a, b, c) - 1) * Math.min(rx, ry, rz);
};
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

function head(x: number, y: number, z: number) {
  const ax = Math.abs(x);
  let d = ell(x, y, z, 0, 0.35, -0.08, 0.7, 0.8, 0.84);
  d = smin(d, ell(x, y, z, 0, -0.2, 0.18, 0.52, 0.62, 0.62), 0.3);
  d = smin(d, ell(ax, y, z, 0.3, -0.55, 0.25, 0.2, 0.25, 0.34), 0.15);
  d = smin(d, ell(x, y, z, 0, -0.86, 0.42, 0.17, 0.14, 0.17), 0.14);
  d = smin(d, ell(ax, y, z, 0.36, -0.12, 0.5, 0.17, 0.12, 0.18), 0.12);
  d = smin(d, ell(ax, y, z, 0.24, 0.2, 0.66, 0.2, 0.07, 0.13), 0.08);
  d = smin(d, ell(x, y, z, 0, -0.06, 0.82, 0.075, 0.24, 0.12), 0.08);
  d = smin(d, ell(x, y, z, 0, -0.26, 0.9, 0.09, 0.07, 0.09), 0.05);
  d = smin(d, ell(ax, y, z, 0.07, -0.3, 0.82, 0.06, 0.045, 0.06), 0.04);
  d = smax(d, -ell(ax, y, z, 0.25, 0.06, 0.74, 0.13, 0.075, 0.1), 0.06);
  d = smin(d, ell(ax, y, z, 0.25, 0.06, 0.66, 0.095, 0.075, 0.08), 0.02);
  d = smin(d, ell(x, y, z, 0, -0.45, 0.76, 0.2, 0.045, 0.09), 0.04);
  d = smin(d, ell(x, y, z, 0, -0.53, 0.74, 0.17, 0.05, 0.09), 0.04);
  d = smax(d, -ell(x, y, z, 0, -0.49, 0.83, 0.19, 0.012, 0.06), 0.02);
  d = smin(d, ell(ax, y, z, 0.72, -0.02, -0.05, 0.07, 0.21, 0.13), 0.05);
  const nk = Math.hypot(x, z + 0.12) - 0.33;
  d = smin(d, Math.max(nk, y + 0.6, -(y + 1.6)), 0.2);
  d = smin(d, Math.max(ell(x, y, z, 0, -1.72, -0.1, 1.25, 0.3, 0.5), -(y + 1.95)), 0.35);
  return d;
}

/** Per-point data of the head: light, kind (0 surface, 1 contour, 2 iris, 3 drifting dust) and whether it drifts. */
export const shade = new Float32Array(N), kind = new Uint8Array(N), flowA = new Float32Array(N);

function shapeHead() {
  const p = new Float32Array(N * 3), e = 1e-3;
  let i = 0;
  const nrm = (x: number, y: number, z: number) => {
    const d = head(x, y, z), gx = head(x + e, y, z) - d, gy = head(x, y + e, z) - d, gz = head(x, y, z + e) - d, g = Math.hypot(gx, gy, gz) || 1;
    return [gx / g, gy / g, gz / g];
  };
  const put = (x: number, y: number, z: number, k: number) => {
    const n = nrm(x, y, z);
    shade[i] = Math.max(0, -n[0] * 0.45 + n[1] * 0.55 + n[2] * 0.7);
    kind[i] = k; flowA[i] = k === 3 ? 1 : 0;
    p[i * 3] = x; p[i * 3 + 1] = y + 0.2; p[i * 3 + 2] = z;
    i++;
  };
  // 1) contour rings: horizontal slices, like a scanner reading the face
  while (i < N * 0.5) {
    const y = -1.9 + Math.floor(rnd() * 74) * 0.042, th = rnd() < 0.6 ? (rnd() - 0.5) * 3.4 : rnd() * 6.283;
    const dx = Math.sin(th), dz = Math.cos(th), cz = y < -0.6 ? -0.1 : 0.05;
    if (head(0, y, cz) >= 0) continue;
    let lo = 0, hi = 0;
    for (let rr = 0.02; rr < 1.7; rr += 0.02) { if (head(dx * rr, y, cz + dz * rr) > 0) { hi = rr; break; } lo = rr; }
    if (!hi) continue;
    for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; if (head(dx * m, y, cz + dz * m) > 0) hi = m; else lo = m; }
    if (y < -1.85 && rnd() < 0.7) continue;
    put(dx * hi, y, cz + dz * hi, 1);
  }
  // 2) free surface points, denser on the face
  while (i < N * 0.91) {
    let x = (rnd() * 2 - 1) * 1.3, y = rnd() * 3.15 - 1.95, z = rnd() * 2 - 1;
    for (let k = 0; k < 6; k++) { const d = head(x, y, z), n = nrm(x, y, z); x -= n[0] * d; y -= n[1] * d; z -= n[2] * d; }
    if (Math.abs(head(x, y, z)) > 0.008 || y < -1.92) continue;
    if (z < -0.15 && rnd() < 0.5) continue;
    put(x, y, z, 0);
  }
  // 3) irises: two small rings of light
  while (i < N * 0.93) {
    const sd = rnd() < 0.5 ? -1 : 1, a = rnd() * 6.283, rr = 0.028 + rnd() * 0.03;
    p[i * 3] = sd * 0.25 + Math.cos(a) * rr; p[i * 3 + 1] = 0.06 + Math.sin(a) * rr * 0.85 + 0.2; p[i * 3 + 2] = 0.75;
    shade[i] = 1; kind[i] = 2; flowA[i] = 0; i++;
  }
  // 4) dust that breaks off the back of the skull and drifts away
  while (i < N) {
    let x = (rnd() * 2 - 1) * 0.9, y = rnd() * 1.5 - 0.3, z = -rnd() * 0.9;
    for (let k = 0; k < 6; k++) { const d = head(x, y, z), n = nrm(x, y, z); x -= n[0] * d; y -= n[1] * d; z -= n[2] * d; }
    if (Math.abs(head(x, y, z)) > 0.01 || z > 0.1) continue;
    put(x, y, z, 3);
  }
  return p;
}

function shapeNet() {
  const p = new Float32Array(N * 3), hubs: number[][] = [];
  for (let h = 0; h < 26; h++) {
    const u = rnd() * 2 - 1, a = rnd() * 6.283;
    hubs.push([Math.sqrt(1 - u * u) * Math.cos(a) * 1.35, u * 1.35, Math.sqrt(1 - u * u) * Math.sin(a) * 1.35]);
  }
  for (let i = 0; i < N; i++) {
    let x: number, y: number, z: number;
    if (i < N * 0.55) {
      const t = i / (N * 0.55), ph = Math.acos(1 - 2 * t), th = i * 2.39996, r = 1.35 + 0.05 * Math.sin(th * 3 + ph * 5);
      x = r * Math.sin(ph) * Math.cos(th); y = r * Math.cos(ph); z = r * Math.sin(ph) * Math.sin(th);
    } else if (i < N * 0.8) {
      const h = hubs[i % 26], s = 0.12;
      x = h[0] + (rnd() - 0.5) * s; y = h[1] + (rnd() - 0.5) * s; z = h[2] + (rnd() - 0.5) * s;
    } else {
      const a = hubs[i % 26], b = hubs[(i * 7 + 3) % 26], t = rnd(), m = 1 - Math.sin(t * Math.PI) * 0.45;
      x = (a[0] + (b[0] - a[0]) * t) * m; y = (a[1] + (b[1] - a[1]) * t) * m; z = (a[2] + (b[2] - a[2]) * t) * m;
    }
    p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
  }
  return p;
}

function shapeTerrain() {
  const p = new Float32Array(N * 3), c = Math.ceil(Math.sqrt(N)), ca = Math.cos(0.55), sa = Math.sin(0.55);
  for (let i = 0; i < N; i++) {
    const x = ((i % c) / (c - 1)) * 5.6 - 2.8, z = (Math.floor(i / c) / (c - 1)) * 5.6 - 2.8;
    const y = 0.32 * Math.sin(x * 1.7 + z * 0.6) * Math.cos(z * 1.3) + 0.18 * Math.sin(Math.hypot(x, z) * 3.2) - 0.4;
    p[i * 3] = x; p[i * 3 + 1] = y * ca - z * sa; p[i * 3 + 2] = y * sa + z * ca;
  }
  return p;
}

function shapeTree() {
  const p = new Float32Array(N * 3), segs: number[][] = [];
  const br = (x: number, y: number, z: number, dx: number, dy: number, dz: number, len: number, dep: number) => {
    const ex = x + dx * len, ey = y + dy * len, ez = z + dz * len;
    segs.push([x, y, z, ex, ey, ez, dep]);
    if (dep >= 6) return;
    for (let k = 0; k < (dep < 2 ? 3 : 2); k++) {
      const a = rnd() * 6.283, sp = 0.45 + rnd() * 0.4;
      const nx = dx + Math.cos(a) * sp, ny = dy + 0.15, nz = dz + Math.sin(a) * sp, m = Math.hypot(nx, ny, nz);
      br(ex, ey, ez, nx / m, ny / m, nz / m, len * (0.66 + rnd() * 0.12), dep + 1);
    }
  };
  br(0, -1.9, 0, 0, 1, 0, 1.05, 0);
  for (let k = 0; k < 6; k++) { const a = k * 1.047 + rnd() * 0.4; segs.push([0, -1.9, 0, Math.cos(a) * 0.9, -2.25 - rnd() * 0.25, Math.sin(a) * 0.9, 2]); }
  const w = segs.map((q) => Math.hypot(q[3] - q[0], q[4] - q[1], q[5] - q[2]) * (1 + (6 - q[6]) * 0.35));
  const W = w.reduce((a, b) => a + b, 0);
  const leaves = segs.filter((q) => q[6] === 6);
  for (let i = 0; i < N; i++) {
    let x: number, y: number, z: number;
    if (i < N * 0.72) {
      let u = rnd() * W, j = 0;
      while (u > w[j] && j < w.length - 1) { u -= w[j]; j++; }
      const q = segs[j], t = rnd(), rr = 0.07 * Math.pow(0.62, q[6]);
      x = q[0] + (q[3] - q[0]) * t + (rnd() - 0.5) * rr * 2; y = q[1] + (q[4] - q[1]) * t + (rnd() - 0.5) * rr * 2; z = q[2] + (q[5] - q[2]) * t + (rnd() - 0.5) * rr * 2;
    } else {
      const q = leaves[(rnd() * leaves.length) | 0], g = () => (rnd() + rnd() + rnd() - 1.5) * 0.12;
      x = q[3] + g(); y = q[4] + g(); z = q[5] + g();
    }
    p[i * 3] = x; p[i * 3 + 1] = y + 0.25; p[i * 3 + 2] = z;
  }
  return p;
}

function shapeGalaxy() {
  const p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const arm = i % 3, r = Math.pow(rnd(), 0.6) * 2.9, a = arm * 2.094 + r * 1.6 + ((rnd() - 0.5) * 0.5) / (r + 0.3);
    const h = (rnd() - 0.5) * 0.18 * (1.2 - r / 3), x = Math.cos(a) * r, z = Math.sin(a) * r;
    p[i * 3] = x; p[i * 3 + 1] = h * Math.cos(0.4) - z * Math.sin(0.4) * 0.45; p[i * 3 + 2] = z;
  }
  return p;
}

export const buildShapes = () => [shapeHead(), shapeNet(), shapeTerrain(), shapeTree(), shapeGalaxy()];

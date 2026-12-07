// Experience timeline: 2D particles that grow from the roots up to each role.
type Pt = [number, number, number];
type Particle = { x: number; y: number; s: number; a: number; gold: boolean; ph: number; g: number };
type Path = { poly: Pt[]; rev?: boolean };
type Tip = { x: number; y: number; k: 'now' | 'root' | 'role' };

const rnd = Math.random;

const bez = (a: number[], b: number[], c: number[], d: number[], n: number): Pt[] => {
  const o: Pt[] = [];
  let L = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0];
    const y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1];
    if (i) L += Math.hypot(x - o[i - 1][0], y - o[i - 1][1]);
    o.push([x, y, L]);
  }
  return o;
};

const at = (poly: Pt[], d: number): [number, number] => {
  let i = 1;
  while (i < poly.length - 1 && poly[i][2] < d) i++;
  const a = poly[i - 1], b = poly[i];
  const k = b[2] > a[2] ? Math.min(1, Math.max(0, (d - a[2]) / (b[2] - a[2]))) : 0;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
};

/** Mounts the tree canvas into `.tl` and returns a cleanup function. */
export function mountTree(tl: HTMLElement, reduce: boolean): () => void {
  const cv = document.createElement('canvas');
  const cx = cv.getContext('2d')!;
  cv.className = 'treecv';
  cv.setAttribute('aria-hidden', 'true');
  tl.prepend(cv);

  let P: Particle[] = [], paths: Path[] = [], tips: Tip[] = [];
  let flow: { p: Path; d: number; v: number }[] = [];
  let grow = reduce ? 1 : 0, vis = false, key = '', TW = 0, TH = 0, lastT = 0, run = false, raf = 0;

  function scatter(poly: Pt[], w0: number, w1: number, dens: number, g0: number, g1: number) {
    const L = poly[poly.length - 1][2];
    for (let d = 0; d < L; d += 2.4) {
      const k = d / L, p = at(poly, d), q = at(poly, Math.min(L, d + 1));
      const nx = -(q[1] - p[1]), ny = q[0] - p[0], nl = Math.hypot(nx, ny) || 1, w = w0 + (w1 - w0) * k;
      for (let j = 0; j < dens; j++) {
        const o = ((rnd() + rnd() + rnd() - 1.5) / 1.5) * w;
        P.push({ x: p[0] + (nx / nl) * o, y: p[1] + (ny / nl) * o, s: 0.7 + rnd() * 1.3, a: 0.25 + rnd() * 0.6, gold: rnd() < 0.16, ph: rnd() * 6.28, g: g0 + (g1 - g0) * k });
      }
    }
  }

  function build() {
    const R = tl.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
    TW = R.width; TH = R.height;
    cv.width = TW * dpr; cv.height = TH * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pad = parseFloat(getComputedStyle(tl).paddingLeft), X = pad * 0.28;
    const nodes: Tip[] = [...tl.querySelectorAll<HTMLElement>('.tnode:not(.uni),.role')].map((el) => {
      const e = el.getBoundingClientRect(), c = el.closest('.job,.tnode')!.getBoundingClientRect();
      return { x: c.left - R.left, y: e.top - R.top + e.height / 2, k: el.classList.contains('now') ? 'now' : el.classList.contains('root') ? 'root' : 'role' };
    });
    const top = nodes.find((n) => n.k === 'now'), root = nodes.find((n) => n.k === 'root');
    if (!top || !root) return;
    P = []; paths = []; tips = [];
    const span = root.y - top.y;
    const trunk = bez([X, root.y], [X + 12, root.y - span * 0.33], [X - 12, root.y - span * 0.66], [X, top.y], 120);
    const TL = trunk[trunk.length - 1][2];
    const trunkD = (y: number) => { let i = 0; while (i < trunk.length - 1 && trunk[i][1] > y) i++; return trunk[i][2]; };
    const total = TL + pad * 1.4;
    scatter(trunk, 9, 4, 4, 0, TL / total);
    // roots fan down through the gutter
    for (let k = 0; k < 6; k++) {
      const ex = 4 + rnd() * (pad * 0.85), ey = TH - 2 - rnd() * 14;
      const poly = bez([X, root.y], [X + (ex - X) * 0.2, root.y + 18], [ex, ey - 30], [ex, ey], 40);
      scatter(poly, 3, 0.5, 1, 0, 0.08);
      paths.push({ poly, rev: true });
    }
    nodes.forEach((n) => {
      if (n.k === 'root') {
        const poly = bez([X, root.y], [X + (n.x - X) * 0.5, root.y], [n.x - (n.x - X) * 0.3, n.y], [n.x, n.y], 40);
        scatter(poly, 2.5, 1, 2, 0, 0.12);
        tips.push(n);
        return;
      }
      const sy = n.k === 'now' ? top.y : Math.min(root.y, n.y + 70), d0 = n.k === 'now' ? TL : trunkD(sy), p0 = at(trunk, d0);
      const poly = bez(p0, [p0[0] + 18, p0[1] - 30], [n.x - (n.x - X) * 0.35, n.y], [n.x, n.y], 50), BL = poly[poly.length - 1][2];
      scatter(poly, 5, 1.2, 3, d0 / total, (d0 + BL) / total);
      for (let t = 0; t < 3; t++) {
        const m = at(poly, BL * (0.25 + t * 0.22)), len = 14 + rnd() * 26;
        const tw = bez(m, [m[0] + 4, m[1] - len * 0.4], [m[0] + (rnd() - 0.3) * len, m[1] - len * 0.8], [m[0] + (rnd() - 0.3) * len * 0.9, m[1] - len], 10);
        scatter(tw, 1.2, 0.3, 1, (d0 + BL * 0.5) / total, (d0 + BL) / total);
        for (let l = 0; l < 7; l++) {
          const e = tw[tw.length - 1];
          P.push({ x: e[0] + (rnd() - 0.5) * 9, y: e[1] + (rnd() - 0.5) * 9, s: 1 + rnd() * 1.4, a: 0.5, gold: rnd() < 0.5, ph: rnd() * 6.28, g: (d0 + BL) / total });
        }
      }
      const full: Pt[] = [...trunk.filter((q) => q[2] <= d0), ...poly].map((q) => [q[0], q[1], 0] as Pt);
      let L = 0;
      full.forEach((q, i) => { if (i) L += Math.hypot(q[0] - full[i - 1][0], q[1] - full[i - 1][1]); q[2] = L; });
      paths.push({ poly: full });
      tips.push(n);
    });
    // crown: a cloud around the top
    for (let i = 0; i < 260; i++) {
      const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * Math.min(46, pad * 0.5);
      P.push({ x: X + Math.cos(a) * rr, y: top.y - 8 + Math.sin(a) * rr * 0.7, s: 0.8 + rnd() * 1.4, a: 0.3 + rnd() * 0.5, gold: rnd() < 0.35, ph: rnd() * 6.28, g: 0.92 + rnd() * 0.08 });
    }
    flow = Array.from({ length: Math.min(60, paths.length * 9) }, () => ({ p: paths[(rnd() * paths.length) | 0], d: rnd() * 400, v: 40 + rnd() * 70 }));
    if (reduce) draw(0);
  }

  const layoutKey = () =>
    [...tl.querySelectorAll('.tnode:not(.uni),.role')].map((e) => { const b = e.getBoundingClientRect(); return (b.top | 0) + ',' + (b.left | 0); }).join('|') + tl.offsetWidth + 'x' + tl.offsetHeight;

  function draw(now: number) {
    const t = now / 1000, dt = Math.min(0.05, t - lastT || 0);
    lastT = t;
    if (vis && grow < 1) grow = Math.min(1, grow + dt / 2.6);
    cx.clearRect(0, 0, TW, TH);
    cx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      if (p.g > grow) continue;
      const front = Math.max(0, 1 - (grow - p.g) / 0.06);
      const a = Math.min(1, p.a * (0.75 + 0.25 * Math.sin(t * 2 + p.ph)) + front * 0.8);
      cx.fillStyle = p.gold || front > 0.2 ? `rgba(120,240,222,${a})` : `rgba(230,237,243,${a * 0.8})`;
      cx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    if (grow >= 1) {
      for (const f of flow) {
        const L = f.p.poly[f.p.poly.length - 1][2];
        f.d += f.v * dt;
        if (f.d > L) { f.d = 0; f.p = paths[(rnd() * paths.length) | 0]; }
        for (let k = 0; k < 7; k++) {
          const d = f.p.rev ? L - (f.d - k * 4) : f.d - k * 4;
          if (d < 0 || d > L) continue;
          const q = at(f.p.poly, d), r = k ? 1.6 - k * 0.18 : 2.4;
          cx.fillStyle = `rgba(${150 - k * 10},255,${235 - k * 6},${(1 - k / 7) * 0.9})`;
          cx.beginPath(); cx.arc(q[0], q[1], r, 0, 6.283); cx.fill();
        }
      }
    }
    for (const n of tips) {
      if (grow < 0.95) break;
      const pr = reduce ? 0 : Math.sin(t * 2.4 + n.y) * 0.5 + 0.5;
      cx.fillStyle = 'rgba(120,240,222,.95)';
      cx.beginPath(); cx.arc(n.x, n.y, 3.2, 0, 6.283); cx.fill();
      cx.strokeStyle = `rgba(120,240,222,${0.6 - pr * 0.5})`;
      cx.lineWidth = 1;
      cx.beginPath(); cx.arc(n.x, n.y, 5 + pr * 9, 0, 6.283); cx.stroke();
    }
    cx.globalCompositeOperation = 'source-over';
  }

  const rebuildIfMoved = () => { const k = layoutKey(); if (k !== key) { key = k; build(); } };
  function loop(now: number) {
    if (!vis || reduce) { run = false; return; }
    rebuildIfMoved();
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  const io = new IntersectionObserver((es) => {
    vis = es[0].isIntersecting;
    if (reduce) { rebuildIfMoved(); draw(performance.now()); return; }
    if (vis && !run) { run = true; raf = requestAnimationFrame(loop); }
  }, { threshold: 0.08 });
  io.observe(tl);
  const ro = new ResizeObserver(() => { key = ''; if (reduce && vis) { key = layoutKey(); build(); draw(performance.now()); } });
  ro.observe(tl);

  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); cv.remove(); };
}

'use strict';
// What spiders hang up: webs with spokes and a sticky thread that goes round, silk laid over the grass, and long single threads.
// A web is painted once and after that only moved, so that it can tremble and sway. Nothing in it is ruled: spokes stand closer below than above,
// the sticky thread sags between them, light catches some of it and leaves the rest, and what flew through has torn it.
const WEBS = (() => {
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2, INK = '#070606', D = 1.6, PAD = 36;
  const sd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const COL = a => `rgba(224,230,227,${a < 0 ? 0 : a > 1 ? 1 : a})`;
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * D); c.height = Math.ceil(h * D); const g = c.getContext('2d'); if (g && g.scale) { g.scale(D, D); g.lineCap = 'round'; g.lineJoin = 'round'; } return [c, g]; };
  // how much of the light a thread at this place catches
  const light = s => (x, y) => clamp(.40 + .34 * sin(x * .0113 + s) * sin(y * .0127 + s * 1.7) + .30 * sin(x * .023 - y * .019 + s * 3.1) + .12 * sin(x * .071 + y * .053 + s), .07, 1);
  const bow = (a, b, sag) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag * 2, f = t => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1]]; }; f.m = [mx, my]; return f; };
  // one thread. It is as bright as the light it catches on its way
  function thread(g, f, lit, al, lw, n = 1, t0 = 0, t1 = 1) { g.lineWidth = lw; let p = f(t0); for (let i = 1; i <= n; i++) { const t = lerp(t0, t1, i / n), q = f(t), k = lit((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.strokeStyle = COL(al * k); g.beginPath(); g.moveTo(p[0], p[1]); if (n === 1 && f.m && !t0 && t1 === 1) g.quadraticCurveTo(f.m[0], f.m[1], q[0], q[1]); else { const c = f((t + lerp(t0, t1, (i - 1) / n)) / 2); g.quadraticCurveTo(2 * c[0] - (p[0] + q[0]) / 2, 2 * c[1] - (p[1] + q[1]) / 2, q[0], q[1]); } g.stroke(); p = q; } }
  // dew: small, and only where the light is
  function dew(g, f, lit, n, s, r = .8) { for (let i = 0; i < n; i++) { const p = f((i + .3 + sd(s + i) * .4) / n), k = lit(p[0], p[1]); if (k < .5) continue; g.fillStyle = COL((k - .3) * .9); g.beginPath(); g.arc(p[0], p[1] + .4, r * (.55 + sd(s + i * 3) * .6), 0, 7); g.fill(); } }
  // something that was caught: wound round and round, it hangs by what is left of the threads
  function prey(g, x, y, l, a, s) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = INK; g.beginPath(); g.moveTo(0, -l); g.bezierCurveTo(l * .52, -l * .7, l * .5, l * .5, 0, l); g.bezierCurveTo(-l * .5, l * .5, -l * .46, -l * .7, 0, -l); g.fill(); g.strokeStyle = COL(.30); g.lineWidth = .55; for (let i = 0; i < 5; i++) { const Y = lerp(-l * .7, l * .75, i / 4) + sd(s + i) * 2, w = l * .4 * Math.sqrt(Math.max(0, 1 - (Y / l) ** 2)); g.beginPath(); g.moveTo(-w, Y - 1); g.quadraticCurveTo(0, Y + 2, w, Y - .5); g.stroke(); } g.restore(); }

  // a web with spokes. A: the corners of its frame, in their order; hub: its middle; n: spokes; gap: from turn to turn; torn: holes [x, y, half as wide, half as high]; ties: threads that hold it [corner, x, y]; low: how the bottom is lit
  function orb({ w, h, A, hub: H, n = 21, gap = 12, torn = [], ties = [], s = 1, al = 1, prey: caught = 2 }) {
    const [c, g] = sheet(w + PAD * 2, h + PAD * 2), out = { im: c, w: w + PAD * 2, h: h + PAD * 2, pad: PAD }; if (!g || !g.createLinearGradient) return out; g.translate(PAD, PAD);
    const R = i => sd(i + s * 17), lit = light(s), holed = (x, y) => torn.some(([a, b, p, q], i) => ((x - a) / p) ** 2 + ((y - b) / q) ** 2 < .8 + .35 * sin(x * .12 + i) + .25 * sin(y * .15 + i * 2)), Q = [];
    A.forEach((a, i) => { const b = A[(i + 1) % A.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = .035 + R(i + 5) * .045, e = [m[0] + (H[0] - m[0]) * k * 2, m[1] + (H[1] - m[1]) * k * 2 + 3], f = t => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * e[0] + t * t * b[0], u * u * a[1] + 2 * u * t * e[1] + t * t * b[1]]; }; thread(g, f, (x, y) => .35 + .65 * lit(x, y), .50 * al, 1.15, 9); for (let j = 0; j <= 14; j++) Q.push(f(j / 14)); });
    ties.forEach(([i, x, y], j) => thread(g, bow(A[i], [x, y], 3 + R(j) * 5), (X, Y) => .3 + .7 * lit(X, Y), .42 * al, 1, 6));
    // the spokes: from the middle to the frame, closer together below
    const reach = a => { const dx = cos(a), dy = sin(a); let m = 1e9; for (let i = 0; i < Q.length - 1; i++) { const p = Q[i], q = Q[i + 1], ex = q[0] - p[0], ey = q[1] - p[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-6) continue; const t = ((p[0] - H[0]) * ey - (p[1] - H[1]) * ex) / d, u = ((p[0] - H[0]) * dy - (p[1] - H[1]) * dx) / d; if (t > 4 && u >= -.02 && u <= 1.02) m = Math.min(m, t); } return m > 1e8 ? 0 : m; };
    const T = Array.from({ length: n }, (_, j) => { const u = (j + (R(j + 30) - .5) * .5) / n * TAU; return Math.PI / 2 + u - .30 * sin(u); }), L = T.map(reach), mean = L.reduce((a, b) => a + b, 0) / n, at = (j, r) => [H[0] + cos(T[j]) * r, H[1] + sin(T[j]) * r];
    T.forEach((a, j) => { const f = t => at(j, L[j] * t), m = Math.max(4, Math.round(L[j] / 22)); for (let i = 0; i < m; i++) { const p = f((i + .5) / m); if (holed(...p) && R(j * 3 + 90) < .62) continue; thread(g, f, lit, .46 * al, .8, 1, i / m, (i + 1) / m); } });
    // round the middle a little spiral, then nothing, then the sticky thread, turn by turn out to the frame
    const turn = (r, q, f, drop, k0) => { const p = at(...r), b = at(...q), l = Math.hypot(b[0] - p[0], b[1] - p[1]), mx = (p[0] + b[0]) / 2, my = (p[1] + b[1]) / 2; if (l > 90 || (drop && (holed(...p) || holed(...b) || R(k0) < .035))) return; const F = bow(p, b, l * (.045 + R(k0 + 7) * .05)); thread(g, F, lit, f * al * (.7 + R(k0 + 3) * .5), .55, 1); if (drop && R(Math.floor(k0 / 9) + 400) < .34) dew(g, F, lit, Math.round(l / 5), k0, .75); };
    const spin = (r0, gp, max, f, drop) => { for (let k = 0; k < 70; k++) { let any = 0; for (let j = 0; j < n; j++) { const q = (j + 1) % n, e = i => lerp(1, L[i] / mean, drop ? .8 : .3), r = r0 + (k + j / n) * gp, r_ = r0 + (k + (j + 1) / n) * gp, a = r * e(j) + (R(j + k * 5) - .5) * gp * .22, b = r_ * e(q) + (R(q + (j + 1 === n ? k + 1 : k) * 5) - .5) * gp * .22; if (a > max(j) || b > max(q)) continue; any = 1; turn([j, a], [q, b], f, drop, j + k * n + 1000); } if (!any && k > 3) break; } };
    spin(2.5, 2.6, () => 11, .5, 0); spin(26 + R(8) * 6, gap, j => L[j] * (.94 - R(j + 60) * .06), .62, 1);
    // where it is torn, ends hang down
    torn.forEach(([a, b, p, q], i) => { for (let k = 0; k < 9; k++) { const v = Math.PI * (1.05 + R(k + i * 20) * .9), x = a + cos(v) * p, y = b + sin(v) * q, l = 10 + R(k + i * 9 + 3) * 34, d = (R(k + 70 + i) - .5) * 14; const f = t => [x + d * t * t + sin(t * 5 + k) * 1.4, y + l * t]; thread(g, f, (X, Y) => .3 + .7 * lit(X, Y), .40 * al, .6, 4); } });
    for (let i = 0; i < caught; i++) { const j = Math.floor(R(i + 200) * n), p = at(j, L[j] * (.34 + R(i + 210) * .4)); if (!holed(...p)) prey(g, p[0], p[1] + 4, 4 + R(i + 220) * 4.5, (R(i + 230) - .5) * .8, i + s); }
    return out; }
  // silk over the grass: stalks hold it up, between them it sags, and it is so thin that one sees through it. w: how long; the ground is at the height G of the picture
  const G = 96; function floor({ w, s = 1, al = 1, tall = 1 }) {
    const [c, g] = sheet(w + 120, G + 30), out = { im: c, w: w + 120, h: G + 30, pad: 60, G }; if (!g || !g.createLinearGradient) return out; g.translate(60, G); const R = i => sd(i + s * 13), l0 = light(s + 5), lit = (x, y) => l0(x * 1.4, y * 3), end = x => ease(clamp(Math.min(x + 34, w + 34 - x) / 80, 0, 1));
    // what it hangs on: dry stalks, bent to where it pulls
    const K = []; for (let x = -22, i = 0; x < w + 24; x += 22 + R(i) * 38, i++) { const h = (8 + R(i + 40) ** 1.6 * 50 * tall) * (.35 + .65 * end(x)), b = (R(i + 80) - .5) * 26; K.push([x + b, -h, x, i]); }
    for (const [x, y, x0, i] of K) { g.strokeStyle = INK; g.lineWidth = 1.1 + R(i + 9) * 1.1; g.beginPath(); g.moveTo(x0, 4); g.quadraticCurveTo(x0 + (x - x0) * .15, y * .6, x, y); g.stroke(); if (R(i + 120) < .5) { g.lineWidth = .9; g.beginPath(); g.moveTo(x0 + (x - x0) * .3, y * .55); g.quadraticCurveTo(x0 + (x - x0) * .3 + 6 * (R(i) < .5 ? -1 : 1), y * .8, x0 + (x - x0) * .3 + (9 + R(i + 4) * 8) * (R(i) < .5 ? -1 : 1), y * .78); g.stroke(); } }
    // the sheet itself: a film between their tips, brighter where it is folded
    g.beginPath(); g.rect(-60, -G, w + 120, G + 1.5); g.clip(); /* what sags lower than the ground lies in the grass */
    const T = [[-34, 1], ...K.map(k => [k[0], k[1]]), [w + 34, 1]], out_ = f => { const m = f(.5); return .25 + .75 * end(m[0]); }; for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], f = bow(a, b, 5 + R(i + 7) * 9), q = g.createLinearGradient(0, Math.min(a[1], b[1]), 0, 4); q.addColorStop(0, COL(.13 * al)); q.addColorStop(.55, COL(.07 * al)); q.addColorStop(1, COL(.02)); g.fillStyle = q; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(f.m[0], f.m[1], b[0], b[1]); g.lineTo(b[0], 4); g.lineTo(a[0], 4); g.fill(); }
    // threads from tip to tip, near and far
    T.forEach((a, i) => { for (const n of [1, 2, 3, 5]) { const b = T[i + n]; if (!b || n > 1 && (!i || i + n === T.length - 1)) continue; for (let k = 0; k < (n === 1 ? 3 : n === 2 ? 2 : 1); k++) { const j = i * 31 + n * 7 + k, u = 1 - k * .24 * R(j), v = 1 - k * .24 * R(j + 1), p = [a[0], a[1] * u], q = [b[0], b[1] * v], f = bow(p, q, 2 + R(j + 2) * 7 * Math.sqrt(n)); thread(g, f, lit, (.30 + R(j + 3) * .30) * al * out_(f), .45 + R(j + 4) * .45, 5); if (n < 3 && !k) dew(g, f, lit, 4 + (R(j + 5) * 9 | 0), j, .75); } }
      // and from each tip down to the ground, on both sides
      for (let k = 0; k < 5; k++) { const j = i * 17 + k, d = (k % 2 ? 1 : -1) * (8 + R(j + 11) * 46), f = bow([a[0], a[1] * (1 - .3 * R(j + 12))], [a[0] + d, 3], R(j + 13) * 3); thread(g, f, lit, (.16 + R(j + 14) * .22) * al * out_(f), .45, 2); } });
    // close to the ground it lies tangled
    for (let i = 0; i < w / 5; i++) { const x = -30 + R(i * 3 + 500) * (w + 40), l = 12 + R(i * 5 + 501) * 50, y = -1 - R(i * 7 + 502) * 11 * end(x), y1 = -1 - R(i * 11 + 503) * 11 * end(x + l); const f = bow([x, y], [x + l, y1], R(i + 504) * 3.4); thread(g, f, lit, (.12 + R(i + 505) * .22) * al * out_(f), .45, 1); }
    return out; }
  return { orb, floor, thread, bow, light, dew, prey, COL };
})();

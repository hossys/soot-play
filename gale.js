'use strict';
// What falls and what blows. The game and the last film take their snow from here, the very same flakes: when one hands over to the other, nothing in the air changes.
// Two rules keep it whole. Every flake has its place in a square of air (W x H) that repeats and has a measure of its own, never that of the picture: or they would all leap when the picture widens.
// And the way they have gone is added up step by step (air.x, air.y), never clock times speed: or they would all leap when the wind gets up.
const GALE = (() => {
  const W = 1700, H = 1300, N = 1100, CALM = 230, sin = Math.sin, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), wrap = (v, m) => (v % m + m) % m;
  const air = { x: 0, y: 0, v: 0, d: 50, t: 0, k: 0, hx: 0, hz: 0 };
  // near ones are few, large and out of focus; far ones many, small and slow
  const F = Array.from({ length: N }, (_, i) => { const z = i % 17 === 5 ? 2 : i % 5 < 2 ? 1 : 0, s = z === 2 ? rnd(1.6, 2.3) : z ? rnd(.85, 1.3) : rnd(.38, .72); return { u: Math.random(), v: Math.random(), z, s, r: z === 2 ? rnd(9, 19) : z ? rnd(2.4, 4.6) : rnd(1.6, 2.7), a: z === 2 ? rnd(.07, .15) : z ? rnd(.55, .95) : rnd(.32, .6), h: rnd(0, 6.28), w: rnd(.75, 1.3) }; });
  // wind: how fast it blows (to the left is less than 0), fall: how fast they come down, soon: how quickly the air obeys
  function flow(dt, wind = 0, fall = 50, k = 0, soon = 2.2) { const e = 1 - Math.exp(-soon * dt); air.t += dt; air.v += (wind - air.v) * e; air.d += (fall - air.d) * e; air.k += (k - air.k) * e; air.x += air.v * dt; air.y += air.d * dt; air.hx += (air.v * .9 - 14) * dt; air.hz += (.008 + .05 * air.k) * dt; }

  let blob = null; function dot() { if (blob) return blob; blob = document.createElement('canvas'); blob.width = blob.height = 48; const q = blob.getContext('2d'), G = q.createRadialGradient(24, 24, 0, 24, 24, 24); for (let i = 0; i <= 10; i++) { const u = i / 10; G.addColorStop(u, `rgba(246,250,253,${(u < .34 ? 1 : ((1 - u) / .66) ** 1.7).toFixed(3)})`); } q.fillStyle = G; q.fillRect(0, 0, 48, 48); return blob; }
  // v: what is seen: w wide, from top down to floor (where they are gone), x and y: where the camera is. o.a: how strong, o.low: how many are left under the ground (0..1), o.many: how many of them, o.skip(x, y): where there are none
  function flakes(g, v, o = {}) { const im = dot(), k = air.k, many = (o.many ?? CALM) + (N - CALM) * k ** 1.25, n = Math.min(N, Math.ceil(many)), speed = Math.hypot(air.v, air.d), a = Math.atan2(air.d, air.v), c = Math.cos(a), q = Math.sin(a), keep = g.globalAlpha, sway = 34 * (1 - k); g.save(); g.rotate(a);
    for (let i = 0; i < n; i++) { const f = F[i], m = f.r + 6, l = Math.max(0, speed * f.s * (.7 + .6 * f.u) / 36 - f.r * .5), x0 = wrap(f.u * W + air.x * f.s - v.x * (f.z === 2 ? 1.3 : f.z ? .8 : .42) + sin(air.t * .7 + f.h) * sway * f.s, W), y0 = wrap(f.v * H + air.y * f.s * f.w - v.y, H), A = f.a * Math.min(1, many - i) * (o.a ?? 1) / (1 + l / (f.r * 6)) * keep;
      for (let y = y0 - H * Math.floor((y0 - v.top + m) / H), end = o.low ? v.bottom + m : v.floor - v.y; y < end; y += H) { const e = Math.max(clamp((v.floor - v.y - y) / 46, 0, 1), o.low || 0); for (let x = x0 - (x0 > v.w + m + l ? W : 0); x < v.w + m + l; x += W) { if (x < -m - l || o.skip && o.skip(x, y)) continue; g.globalAlpha = A * e; g.drawImage(im, x * c + y * q - f.r - l / 2, -x * q + y * c - f.r, f.r * 2 + l, f.r * 2); } } }
    g.restore(); }

  // the haze of a storm. k: how thick, shut: 0..1 the whole picture closes; low: how far down it reaches under the ground (0..1); back: the one behind him
  const LIT = [.80, .84, .87], DIM = [.40, .44, .47], END = [.765, .827, .894];
  function haze(g, v, k, shut = 0, back = 0, low = 0) { if (k <= .003 && shut <= 0) return; const px = Math.min(360, v.w * .34), t = shut, lit = LIT.map((c, i) => mix(c, END[i], t)), dim = DIM.map((c, i) => mix(c, END[i] * mix(.86, 1, t), t));
    if (typeof CLOUD !== 'undefined' && CLOUD.lay(g, 'haze', -8, v.top - 8, v.w + 16, v.bottom - v.top + 16, px, (gl, u) => { gl.uniform4f(u.uAt, -air.hx * (back ? .55 : 1) + v.x * (back ? .5 : 1.1), air.y * .3, back ? .17 : .63, air.hz % 1); gl.uniform4f(u.uHow, k, mix((back ? 1.1 : 1.5) * Math.min(1, k * 3.2), .2, t), t, 0); /* a storm that has hardly begun has no thick places yet */ gl.uniform4f(u.uLow, v.floor - v.y, low, 0, 0); gl.uniform3fv(u.uLit, lit); gl.uniform3fv(u.uDark, dim); })) return;
    g.save(); g.globalAlpha *= clamp(k * .8 + shut, 0, 1); g.fillStyle = `rgb(${lit.map(c => Math.round(c * 255))})`; g.fillRect(-8, v.top - 8, v.w + 16, (low > .5 ? v.bottom : v.floor - v.y) - v.top + 16); g.restore(); }
  // a gust between x0 and x1: dust or loose snow, drawn out along the ground. run: how far it has gone, d: -1 to the left
  function gust(g, v, o) { if (o.k <= .01 || o.x1 < -260 || o.x0 > v.w + 260 || typeof CLOUD === 'undefined') return; const h = 640, y = v.floor - 35 - v.y; CLOUD.lay(g, 'haze', -8, y - h, v.w + 16, h + 230, Math.min(340, v.w * .32), (gl, u) => { gl.uniform4f(u.uAt, -o.d * o.run * .8 + v.x, 0, .41, air.hz * 3 % 1); gl.uniform4f(u.uHow, o.k * .34, 2.1 * Math.min(1, o.k * 1.6), 0, 230); gl.uniform4f(u.uLow, y, .75, o.x0, o.x1); gl.uniform3fv(u.uLit, o.lit); gl.uniform3fv(u.uDark, o.dim); }); }
  return { air, flow, flakes, haze, gust, dot };
})();
if (typeof module !== 'undefined') module.exports = GALE;

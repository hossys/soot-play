'use strict';
// The sea beside the ship: a real surface with waves, seen from the deck. The graphics chip follows a ray from the eye through every point of the picture until it meets the water,
// asks which way the water leans there and what part of the sky shines back from it. The far waves go under in the haze. Where a phone has no such chip, draw gives false and the caller draws its rows of waves.
const SEA = (() => {
  // how high the eye is above the water at rest; how far away the ship's side is
  const EYE = 176, AWAY = 620;
  const SRC = `#version 300 es
precision highp float; precision highp sampler3D; uniform sampler3D uN; uniform vec4 uBox; /* where the picture begins (left, bottom), how much of the world a point is */ uniform vec4 uAt; /* the horizon, the middle of the picture, where in the world that is, the time */ uniform vec4 uB[4]; /* waves that break: where, how high, which way, a great one? */ uniform float uGlow[9]; /* how bright the sky is over it, from left to right */ uniform vec3 uTint, uDeep; uniform vec2 uWide; /* how wide the picture is, how bright all of it */ out vec4 o;
float h1(vec2 q) { uvec2 v = uvec2(ivec2(q)) * uvec2(1597334673u, 3812015801u); uint n = (v.x ^ v.y) * 1597334673u; return float(n >> 8) / 16777215.; }
float glow(float x) { float u = clamp(x / uWide.x, 0., 1.) * 8., i = min(7., floor(u)); return mix(uGlow[int(i)], uGlow[int(i) + 1], smoothstep(0., 1., u - i)); }
// a wave that runs along the ship and breaks: a ridge that goes away from us, steeper in front
float ridge(vec2 q, out float front) { float h = 0.; front = 9.; for (int i = 0; i < 4; i++) { vec4 b = uB[i]; if (b.y < 1.) continue; float e = (q.x - b.x + b.z * .75 * b.y) * -b.z + (textureLod(uN, vec3(q.y / 1900., b.x * .0002, .3), 0.).r - .5) * 150. * min(1., q.y / 300.), w = (e < 0. ? 104. : mix(285., 900., b.w)) * (1. + .6 * b.w), z = mix(2.05, 1.05, b.w) * b.y * exp(-e * e / (w * w)) * exp(-q.y / 5200.) * smoothstep(-40., 330., q.y); if (z > h) { h = z; front = e / b.y; } } return h; }
// waves that run in slightly different ways, the small ones carried along by the great ones. fp: how much of the sea one point of the picture covers; what is smaller than that is left out
float waves(vec2 q, int n, float fp) { float a = 15.5, k = .0098, h = 0.; vec2 p = q + 90. * (textureLod(uN, vec3(q / 2600., uAt.w * .006), 0.).rg - .5); for (int i = 0; i < n; i++) { float an = 1.15 + 1.25 * sin(float(i) * 2.4 + .4); vec2 d = vec2(cos(an), sin(an)); float u = dot(p, d) * k + uAt.w * sqrt(k) * 17. + float(i * i) * 3.7, e = exp(1.6 * (sin(u) - 1.)), f = clamp(6.28 / (k * fp * 2.6) - .4, 0., 1.); h += a * f * (e - .33); p -= d * e * cos(u) * a * .9; a *= .745; k *= 1.37; } return h; }
void main() { vec2 P = vec2(uBox.x + gl_FragCoord.x * uBox.z, uBox.y - gl_FragCoord.y * uBox.w); vec3 v = vec3(P.x - uAt.y, uAt.x - P.y, ${AWAY}.); float j = h1(gl_FragCoord.xy), q = .6, last = q, gap = 1., was = 1., hit = -1., fr;
  for (int i = 0; i < 44; i++) { q = .6 * pow(23., (float(i) + (i == 0 ? 0. : j * .8)) / 44.); vec2 w = vec2(uAt.z + v.x * q, (q - 1.) * v.z); gap = v.y * q + ${EYE}. - waves(w, 6, q * q * 3.) - ridge(w, fr); if (gap < 0.) { hit = i == 0 ? .61 : mix(last, q, was / (was - gap)); break; } last = q; was = gap; }
  if (hit < 0.) { if (v.y > -${EYE}. / 14.) { o = vec4(0.); return; } hit = ${EYE}. / -v.y; }
  if (hit > .62) for (int i = 0; i < 3; i++) { vec2 w = vec2(uAt.z + v.x * hit, (hit - 1.) * v.z); gap = v.y * hit + ${EYE}. - waves(w, 7, hit * hit * 3.) - ridge(w, fr); hit = clamp(hit + gap / max(60., -v.y + 90.), last, last * 1.09); }
  vec2 w = vec2(uAt.z + v.x * hit, (hit - 1.) * v.z); float fp = 9. + hit * hit * 6. + pow(hit, 3.) * 1.1, d = 4. + fp * .4, a = waves(w, 10, fp), R = ridge(w, fr), f0, b = waves(w + vec2(d, 0.), 10, fp) + ridge(w + vec2(d, 0.), f0), c = waves(w + vec2(0., d), 10, fp) + ridge(w + vec2(0., d), f0);
  vec3 n = normalize(vec3(a + R - b, d, a + R - c)), e = normalize(v); float t = max(0., dot(-e, n)); vec3 r = reflect(e, n); r.y = abs(r.y);
  // the low sky is bright, the storm above it dark
  float g = glow(P.x + r.x * 260.), F = .02 + .98 * pow(1. - t, 3.2), rough = .07 + .012 * hit, L = g * exp(-max(0., r.y + rough) * 2.7) + .05; vec3 C = uDeep * (.6 + .8 * g) + uTint * L * F * uWide.y;
  // where the light comes through a thin crest; and foam: on the crests that are too steep, in threads on the back of a wave that has broken
  vec4 z = textureLod(uN, vec3(w.x / 330., w.y / 720., uAt.w * .03), 0.), z2 = textureLod(uN, vec3(w.x / 120. + .4, w.y / 260., uAt.w * .05), 0.); float crest = smoothstep(9., 34., a) ; C += uTint * g * crest * .10 * uWide.y;
  float foam = smoothstep(.0, .5, crest * 1.1 + (z.g - .72) * 2.1 + (z2.b - .5) * .8 - .35) * .34; if (R > 2.) { float k = smoothstep(2., 60., R), y = smoothstep(-1.35, -.45, fr) * (1. - smoothstep(-.1, 5.5, fr)); foam = max(foam, k * smoothstep(.42, .95, y * .95 + (z.g - .5) * 1.1 + (z2.g - .5) * .9)); }
  vec4 z3 = textureLod(uN, vec3(w.x / 47., w.y / 90. - uAt.w * .1, uAt.w * .09), 0.); C = mix(C, uTint * (.06 + .52 * g) * (.35 + .55 * z2.g + .75 * z3.g * z3.g) * (.55 + .6 * max(0., n.y)), clamp(foam, 0., 1.) * .85);
  float A = 1. - smoothstep(3.4, 12., hit); A *= A * .3 + .7; o = vec4(max(C, 0.) * A, A); }`;
  const U = ['uN', 'uBox', 'uAt', 'uB', 'uGlow', 'uTint', 'uDeep', 'uWide'];
  // how bright the painted sky is just above the horizon, in 64 places
  const seen = new Map(); function sky(im, band = [.6, .73]) { if (!im) return null; let a = seen.get(im); if (a) return a; a = new Float32Array(64).fill(.4); try { const c = document.createElement('canvas'); c.width = 64; c.height = 1; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, im.height * band[0], im.width, im.height * (band[1] - band[0]), 0, 0, 64, 1); const d = q.getImageData(0, 0, 64, 1).data; for (let i = 0; i < 64; i++) a[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765; } catch (e) { } seen.set(im, a); return a; }
  const B = new Float32Array(16), G = new Float32Array(9);
  // g's own transform holds; y: the horizon. from, wide: which part of the painted sky stands over it
  const ready = () => typeof CLOUD !== 'undefined' && CLOUD.add('sea', SRC, U);
  function draw(g, o) { if (typeof CLOUD === 'undefined') return false; ready(); const s = sky(o.im, o.band); for (let i = 0; i < 9; i++) { const u = s ? Math.max(0, Math.min(62.99, (o.from + o.w * i / 8) / o.wide * 64)) : 0, k = Math.floor(u); G[i] = s ? s[k] + (s[k + 1] - s[k]) * (u - k) : .4; } B.fill(0); o.waves.slice(0, 4).forEach((b, i) => { B[i * 4] = b.x; B[i * 4 + 1] = b.h; B[i * 4 + 2] = b.d; B[i * 4 + 3] = b.big ? 1 : 0; });
    return CLOUD.lay(g, 'sea', -24, o.y - 110, o.w + 48, EYE + 134, Math.min(620, (o.w + 48) * o.fine), (gl, u) => { gl.uniform4f(u.uAt, o.y, o.w / 2, o.x + o.w / 2, o.t % 3600); gl.uniform4fv(u.uB, B); gl.uniform1fv(u.uGlow, G); gl.uniform3f(u.uTint, .84, .96, 1); gl.uniform3f(u.uDeep, .052, .075, .086); gl.uniform2f(u.uWide, o.w, o.k ?? 1.5); }); }
  return { draw, ready, sky, EYE };
})();
if (typeof module !== 'undefined') module.exports = SEA;

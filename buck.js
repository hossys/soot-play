'use strict';
// The ram of the valley. Whatever stands between it and the boy, it runs against. The great stone in its meadow is too heavy for a boy, but not for a ram.
const BUCK = W => { // W: what the game lends, as for the places in wonders.js
  const { P, S, cam, Snd, near, clamp, lerp, rnd, far, soft_, puff, die } = W;
  const FLOOR = 930, NOSE = 112, TROT = 240, FAST = 580, PUSH = 950, ROOM = 430, abs = Math.abs, sim = () => W.sim;
  const stone = K => W.L.boxes.find(b => b.kind === 'crag' && b.x > K.x0 - 200 && b.x < K.x1 + 200);

  function rig() { for (const K of W.L.bucks) Object.assign(K, { x: K.home, v: 0, dir: -1, st: 0, t: 0, ph: 0, aim: K.home, what: 0, mem: {} }); }
  const go = (K, s) => { K.st = s; K.t = 0; };
  // where he is, as far as a ram can tell: on the stone or behind it, up where it can't get at him, or simply there
  function sees(K, b) { const c = b.x + b.w / 2; if (P.y < b.top + 12 && P.y > b.top - 240 && P.x > b.x - 24 && P.x < b.x + b.w + 24) return 'stone'; if (P.y < FLOOR - 190) return P.x < K.x0 + 80 ? 'ledge' : 'gone'; if (P.x < K.x0 - 20 || P.x > K.x1 + 20) return 'gone'; return (K.x < c) !== (P.x < c) ? 'stone' : 'him'; }

  // 0 it grazes, 1 it goes where it has room for a run, 2 it lowers its head and scrapes the ground, 3 it runs, 4 it has struck something and is dazed, 5 it ran past him and stops
  function step(dt, alive) { for (const K of W.L.bucks) { const b = stone(K), was = K.x, c = b.x + b.w / 2, side = K.x < c ? -1 : 1, face = side < 0 ? b.x : b.x + b.w, w = alive ? sees(K, b) : 'gone'; K.t += dt;
      if (K.st === 0) { K.v = near(K.v, 0, 6, dt); if ((w === 'him' || w === 'stone' || w === 'ledge') && abs(P.x - K.x) < (K.sight || 760)) { if (K.t > .5) { go(K, 1); Snd.play('bleat', .9 * far(K.x, 1500), rnd(.84, .94)); } } else K.t = 0; }
      else if (K.st === 1) { let to = K.x, at = K.x + K.dir * 300;
        if (w === 'gone') { if (K.t > 3) go(K, 0); }
        else if (w === 'ledge') { to = Math.min(K.x0 + NOSE + 230, b.x - 104); at = K.x0; if (K.x < to && K.x > to - 110) to = K.x; }
        else if (w === 'stone') { to = side < 0 ? Math.max(K.x0 + NOSE + 8, face - ROOM) : Math.min(K.x1 - NOSE - 8, face + ROOM); at = c; if (abs(face - K.x) > ROOM * .75 && abs(to - K.x) < 160) to = K.x; }
        else { const d = P.x - K.x; at = P.x; if (abs(d) > 560) to = P.x - Math.sign(d) * 470; }
        if (abs(to - K.x) > 16) { const d = Math.sign(to - K.x); if (K.dir !== d && K.t > .12) { K.dir = d; K.t = 0; } K.v = near(K.v, d * Math.min(TROT, abs(to - K.x) * 3 + 40) * (K.t < .45 ? .12 : 1), 5, dt); }
        else if (w !== 'gone') { K.v = near(K.v, 0, 9, dt); if (abs(K.v) < 40) { K.aim = at; K.what = w === 'him' ? 0 : w === 'stone' ? 1 : 2; K.dir = at < K.x ? -1 : 1; go(K, 2); } }
        else K.v = near(K.v, 0, 6, dt); }
      else if (K.st === 2) { K.v = near(K.v, 0, 8, dt); if (!K.what && w === 'him' && K.t < .55) { K.aim = P.x; K.dir = P.x < K.x ? -1 : 1; }
        if (K.t > .3 && Math.floor(K.t * 2.6) !== Math.floor((K.t - dt) * 2.6)) { Snd.play('step_earth', .7 * far(K.x, 1100), .6); if (!sim()) puff(K.x + K.dir * 34, FLOOR, .5); }
        if (K.t > .1 && K.t - dt <= .1) Snd.play('snort', .8 * far(K.x, 1300), rnd(.86, .96)); if (K.t > 1) { go(K, 3); Snd.play('snort', 1 * far(K.x, 1300), rnd(.74, .82)); } }
      else if (K.st === 3 || K.st === 5) { K.v = K.st === 3 ? clamp(K.v + K.dir * PUSH * dt, -FAST, FAST) : Math.sign(K.v) * Math.max(0, abs(K.v) - 1100 * dt); const n = K.x + K.dir * NOSE;
        if (K.dir > 0 ? K.x < c && n > b.x - 4 : K.x > c && n < b.x + b.w + 4) hit(K, b); else if (K.dir < 0 ? n < K.x0 + 4 : n > K.x1 - 4) wall(K); else if (K.st === 5) { if (abs(K.v) < 5) go(K, 1); } else if (!K.what && (K.x - K.aim) * K.dir > 230) go(K, 5);
        if (alive && K.st === 3 && abs(P.x - K.x - K.dir * 52) < 62 && P.y > FLOOR - 112 && abs(K.v) > 120) { Snd.play('hit', 1, .8); die('hit', [K.dir * 540, -400], 'blow', { spin: 7 }); go(K, 5); } }
      else if (K.st === 4) { K.v = near(K.v, 0, 5, dt); if (K.t > (K.what === 2 ? 2.7 : 2.1)) go(K, 1); }
      K.x = clamp(K.x + K.v * dt, K.x0 + NOSE - 6, K.x1 - NOSE + 6);
      // the stone on its way: who stands before it is run over
      const u = b.vx || 0; if (alive && abs(u) > 170 && P.y > b.top + 30 && (u > 0 ? P.x > b.x + b.w - 10 && P.x < b.x + b.w + 34 : P.x < b.x + 10 && P.x > b.x - 34)) die('hit', [Math.sign(u) * 520, -300], 'blow', { spin: Math.sign(u) * 5 });
      if (abs(u) > 40 && Math.floor(b.x / 30) !== Math.floor((b.px ?? b.x) / 30)) { Snd.play('rumble', .35 * far(c, 1200), 1.2); if (!sim()) puff(b.x + (u > 0 ? 8 : b.w - 8), FLOOR, .6); } b.px = b.x;
      const l = K.st === 3 || K.st === 5 && abs(K.v) > 240 ? 150 : 74, o = K.ph; K.ph += abs(K.x - was) / l;
      if (Math.floor(o) !== Math.floor(K.ph)) { Snd.play('hoof', (K.st === 3 ? 1 : .5) * far(K.x, 1300), rnd(.84, 1.12)); if (K.st === 3 && !sim()) { puff(K.x - K.dir * 60, FLOOR, .5); S.shake = Math.max(S.shake, .05 * far(K.x, 700)); } } } }
  // horns against stone. It gives way as far as the run was fast
  function hit(K, b) { const s = clamp(abs(K.v) / FAST, 0, 1), room = K.dir > 0 ? b.max - b.x : b.x - b.min; if (s > .3 && room > 3) { b.vx = K.dir * lerp(200, 660, s); b.glide = 570; b.lean = K.dir; }
    Snd.play('horns', far(K.x, 1700), rnd(.92, 1.04)); if (s > .3 && room > 3) Snd.play('boulder', .55 * far(K.x, 1500), .75); if (!sim()) { S.shake = Math.max(S.shake, .45 * s * far(K.x, 1200)); for (let i = 0; i < 5; i++) puff(b.x + (K.dir > 0 ? 0 : b.w) + rnd(-10, 10), FLOOR - rnd(0, 120), rnd(.3, .6)); } K.v = -K.dir * 130; K.what = 1; if (P.on === b && P.ground && s > .3 && room > 3) jolt(K.dir); go(K, 4); }
  // what he stands on is knocked away from under him: his knees give, and the rest of him comes after
  function jolt(d) { P.squash = Math.max(P.squash || 0, .2); P.pull = -d * P.dir; }
  function wall(K) { const s = clamp(abs(K.v) / FAST, 0, 1); Snd.play('horns', .95 * far(K.x, 1700), rnd(.82, .90)); if (!sim()) { S.shake = Math.max(S.shake, .4 * s * far(K.x, 1100)); for (let i = 0; i < 6; i++) puff(K.x + K.dir * NOSE, FLOOR - rnd(10, 220), rnd(.3, .6)); } K.v = -K.dir * 140; K.what = 2; go(K, 4); }

  // on its way to the other side it goes round behind the stone: there it is drawn first
  const gap = K => { const b = stone(K); return !K.what ? abs(P.x - K.x) - 60 : (K.what === 1 ? K.dir > 0 ? b.x - K.x : K.x - b.x - b.w : K.dir < 0 ? K.x - K.x0 : K.x1 - K.x) - NOSE; };
  const behind = K => { const b = stone(K); return abs(K.x - b.x - b.w / 2) < NOSE + b.w / 2 - 6; };
  function draw(back) { for (const K of W.L.bucks) { if (behind(K) !== !!back) continue; const x = K.x - cam.x; if (x < -400 || x > W.VW + 400) continue; const run = K.st === 3 && K.t > .04 || K.st === 5 && abs(K.v) > 240;
      Wild.ram(W.g, x, FLOOR - cam.y, { t: S.t, wx: K.x, left: K.dir < 0, mem: K.mem, rim: W.rim(), cx: W.VW / 2 - x, run, p: K.ph / 2, L: .55 + .4 * abs(K.v) / FAST, vel: [K.v, 0], low: K.st === 2 || K.st === 3 ? 1 : K.st === 4 ? .5 : 0, butt: K.st === 3 && gap(K) < 200, paw: K.st === 2 && K.t > .28, graze: K.st === 0 ? 1 : 0, shake: K.st === 4 ? clamp(1.7 - K.t * .8, 0, 1) * clamp(K.t * 5, 0, 1) : 0, call: K.st === 2 && K.t < .3 ? 1 : 0 }); } }
  return { rig, step, draw };
};

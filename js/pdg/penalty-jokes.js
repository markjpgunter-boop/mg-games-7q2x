'use strict';
/* ===================== THE JOKES of Penalty shootout (25 Dec 2026) =====================
   PdgPenalty.GLOVE = a right word: the octopus loses a glove (about 1 to 1.6 s): { play(K, a, done) }. a = the arm (x, y = its wrist, side: left or right of him). K.take(a) = the glove as a thing of its own.
   PdgPenalty.GOAL  = the ball goes in: { play(K, done), fly(K, hit), last, go, wait }. fly = another way for the ball to get there (else straight on); last = also good for the last kick;
                      go = Go is part of it (he doesn't run home by himself); wait = seconds until Next can be pressed, cap = until the big word at the bottom comes (when something still happens down there). K.knock('down' or 'back') = the picture leaves the goal: every one of these calls it once.
   PdgPenalty.SAVE  = he has the ball: { play(K, done), go, wait }. K.a = the arm that has it.
   PdgPenalty.keep(K) = a wrong word: he keeps his glove. PdgPenalty.end(K, d) = full time: d = 1 the class wins, -1 the octopus wins, 0 a draw.
   A new entry joins the mix by itself; all of them have a turn before one comes back. Everything is counted in units of the pitch (the goal is 1500 wide):
   K: O = the octopus {x, y, s, r, sx, sy}, ball {x, y, s, r, sx, sy, on}, go (Go: dash, leap), FLOOR, TOP, L / R = the edges of the screen, CELL[z], p = where the ball goes in,
      tw(s, fn, cb), later(fn, s), act(pictures, height, width / height, z-index), runner('monkey', height), fly(to, secs, arc, cb), tongue(), squash(thing, how much), shout(), cheer(n), fx(). */
const PdgPenalty = (() => {
  const lerp = (a, b, v) => a + (b - a) * v, sin = v => Math.sin(v * Math.PI), soft = v => v * v * (3 - 2 * v), out = v => 1 - (1 - v) * (1 - v), W = n => PDG_WIDE[n] || 1, side = (K, a) => a.x < K.O.x ? -1 : 1;

  /* ---------- a glove less ---------- */
  const GLOVE = {
    /** The monkey jumps up, takes it, and runs off with it on his head. */
    monkey: { play(K, a, done) {
      const M = K.runner('monkey', 330), x = a.x, y = a.y; K.fx('monkey'); M.dash({ x: K.R + 200, y: K.FLOOR, h: 330 }, { x: x + 130, y: K.FLOOR, h: 330 }, .5, () => M.leap({ x: x - 20, y: Math.min(K.FLOOR, y + 250), h: 330 }, .24, 60, () => {
        const g = K.take(a); K.fx('rip', .24, 1.3); done(); const hat = () => g.at(M.pos.x + 10, M.pos.y - M.pos.h * .9, Math.sin(K.O.y + M.pos.x / 40) * 14); M.leap({ x: x + 150, y: K.FLOOR, h: 330 }, .26, 40, () => { K.fx('run', .24); M.dash(M.home, { x: K.R + 260, y: K.FLOOR, h: 330 }, .55); }); K.tw(1.1, hat, g.bye);
      }));
    } },
    /** The frog thinks it is something to eat. */
    frog: { play(K, a, done) {
      const h = 250, x0 = K.R + 200, x1 = Math.min(K.R - 130, K.O.x + 560 * K.O.s), f = K.act(['frog', 'frog-open'], h, .975, 11), m = () => ({ x: f.x - h * .2, y: f.y - h * .52 }); K.fx('ribbit');
      K.tw(.36, v => f.at(lerp(x0, x1, v), K.FLOOR - sin(v) * 160, 0), () => { f.pic(1); K.fx('tongue'); K.tw(.13, v => { const p = m(); K.tongue(p.x, p.y, lerp(p.x, a.x, v), lerp(p.y, a.y - 90, v)); }, () => {
        const g = K.take(a), gx = g.x, gy = g.y; done(); K.tw(.24, v => { const p = m(), e = v * v; g.at(lerp(gx, p.x, e), lerp(gy, p.y + 60, e), g.r, lerp(a.s, .25, e)); K.tongue(p.x, p.y, g.x, g.y - 90 * (1 - e)); }, () => { g.bye(); K.tongue(); f.pic(0); K.fx('gulp', .3); K.tw(.4, v => f.at(x1, K.FLOOR, 0, 1 + .3 * sin(v), 1 + .1 * sin(v)), () => { K.fx('burp', .24, 1.2); K.tw(.5, v => f.at(lerp(x1, x0 + 60, v), K.FLOOR - Math.abs(Math.sin(v * 6.3)) * 110, 0, 1.12, 1), f.bye); }); });
      }); });
    } },
    /** A UFO beams it up. */
    ufo: { play(K, a, done) {
      const ht = 190, u = K.act('ufo', ht, 1.419, 11), y1 = Math.max(K.TOP + ht + 10, a.y - 520), x = a.x, b = K.act(h('i', { class: 'pk-beam' }), Math.max(120, a.y - y1 + 30), 230 / Math.max(120, a.y - y1 + 30), 6); b.el.style.opacity = 0; b.at(x, a.y + 10); K.fx('ufo');
      K.tw(.42, v => u.at(lerp(x + 500, x, out(v)), lerp(K.TOP - 80, y1, out(v)), (1 - v) * 16), () => { b.el.style.opacity = .6; const g = K.take(a), y0 = g.y; done(); K.tw(.55, v => { g.at(x + Math.sin(v * 16) * 14, lerp(y0, y1 + 40, v * v), Math.sin(v * 16) * 16, lerp(a.s, .3, v * v)); u.at(x, y1 + Math.sin(v * 20) * 5, 0); }, () => { g.bye(); b.bye(); K.fx('zip', .2, 1.4); K.tw(.36, v => u.at(x + 900 * v * v, y1 - 500 * v * v, 14), u.bye); }); });
    } },
    /** It falls down, and it has legs: tiny Eek is under it. */
    eek: { play(K, a, done) {
      const g = K.take(a), x = a.x, y0 = a.y, s = a.s, e = K.act('cast/eek', 150, W('eek'), 10); e.at(-999, -999); done(); K.fx('fall', .22, 1.4); K.tw(.36, v => g.at(x, lerp(y0, K.FLOOR, v * v), g.r * (1 - v) + 180 * v * 0), () => { K.fx('stamp', .24, 1.4);
        K.tw(.34, v => g.at(x + Math.sin(v * 30) * 8, K.FLOOR - Math.abs(Math.sin(v * 9.4)) * 26, Math.sin(v * 26) * 9), () => { K.fx('squeak'); K.tw(.16, v => { e.at(x, K.FLOOR, 0); g.at(x, K.FLOOR - 105 * v, 0, lerp(s, s * .8, v)); }, () => { K.fx('run', .2, 1.5); K.tw(.85, v => { const q = x + (K.R + 260 - x) * v * v, up = Math.abs(Math.sin(v * 26)) * 26; e.at(q, K.FLOOR - up, Math.sin(v * 26) * 8, -1, 1); g.at(q, K.FLOOR - 105 - up, Math.sin(v * 26) * 12); }, () => { e.bye(); g.bye(); }); }); }); });
    } },
    /** The wind cloud blows it away. */
    wind: { play(K, a, done) {
      const h = 260, right = a.x > K.O.x, x1 = Math.min(K.R - 170, K.O.x + 520 * K.O.s), p = K.act(['puff', 'puff-blow'], h, 1.52, 11), y = Math.max(K.TOP + h + 30, a.y - 60); K.fx('breath', .3, 1.3);
      K.tw(.38, v => p.at(lerp(K.R + 300, x1, out(v)), y, 0, 1 + .12 * v), () => { p.pic(1); K.fx('blow', .36, 1.2); const x0 = a.x, y0 = a.y, r0 = a.r; K.tw(.22, v => { a.free = true; a.x = x0 + Math.sin(v * 40) * 10; a.r = r0 + Math.sin(v * 44) * 22; }, () => {
        a.free = false; const g = K.take(a); done(); K.tw(.62, v => g.at(x0 - 1500 * v * v - 100 * v, y0 - 260 * v + 60 * Math.sin(v * 9), r0 - 900 * v), g.bye); K.tw(.45, v => p.at(x1 + Math.sin(v * 40) * 6, y, 0, 1.12), () => { p.pic(0); K.tw(.45, v => p.at(lerp(x1, K.R + 320, v * v), y, 0), p.bye); }); }); });
    } },
    /** Aaa … aaa … CHOO! The glove takes off like a rocket. */
    sneeze: { play(K, a, done) {
      const O = K.O, d = side(K, a); K.fx('breath', .3, 1.5); K.tw(.5, v => { O.r = -7 * d * v; O.sy = 1 + .1 * v; O.sx = 1 - .05 * v; }, () => { const m = K.mid(); K.shout('Achoo!', m.x, m.y - 330 * O.s); K.fx('blow', .34, 1.7); const g = K.take(a), x = a.x, y = a.y; done(); K.fx('rocket', .22, 1.4); K.tw(.2, v => { O.r = 12 * d * sin(v); O.sy = 1 - .16 * sin(v); O.sx = 1 + .12 * sin(v); }, () => { O.r = 0; K.squash(O, .1); });
        K.tw(.75, v => g.at(x + d * (120 * v + Math.sin(v * 22) * 60), y - 1700 * v * v, d * 20 * v + Math.sin(v * 22) * 20), g.bye); });
    } },
    /** It fills with air, floats up, and bang. */
    balloon: { play(K, a, done) {
      const x = a.x, y = a.y, s = a.s, g = K.take(a), top = Math.max(K.TOP + 330, y - 420); K.fx('inflate'); K.tw(.62, v => g.at(x, y - 20 * v, g.r * (1 - v) + Math.sin(v * 24) * 5, s * (1 + .85 * v)), () => { done(); K.fx('lift', .2); K.tw(.55, v => g.at(x + Math.sin(v * 7) * 30, lerp(y - 20, top, v), Math.sin(v * 7) * 10), () => { K.fx('bang'); const cx = g.x, cy = g.y - 200 * s; g.bye(); const b = K.act('crane/burst.svg', 420, 1, 11); K.tw(.26, v => { b.at(cx, cy + 210, v * 40, .4 + .8 * out(v)); b.el.style.opacity = 1 - v * v; }, b.bye); K.squash(K.O, .08); for (let i = 0; i < 5; i++) { const r = K.act('sky/rag-1.svg', 90, 1, 11), an = i * 1.26; K.tw(.8, v => r.at(cx + Math.cos(an) * 260 * v, cy + Math.sin(an) * 160 * v + 900 * v * v, 500 * v * (i % 2 ? 1 : -1)), r.bye); } }); });
    } },
    /** Clip gallops past and never looks where she is going: it is on her horn now. */
    clip: { play(K, a, done) {
      const h = Math.min(520, Math.max(400, (K.FLOOR - a.y + 120) * .95)), w = h * 1.09, u = K.act('clip-run', h, 1.09, 10), foot = a.y - 60 + h > K.FLOOR ? K.FLOOR : a.y - 90 + h, xA = K.R + w, xB = K.L - w, T1 = 1.5, tip = x => x - w * .3, hit = (xA - a.x - w * .3) / (xA - xB); let g = null; K.fx('clip');
      K.tw(T1, v => { const x = lerp(xA, xB, v), up = Math.abs(Math.sin(v * 24)) * 40; u.at(x, foot - up, Math.sin(v * 24) * 5); if (!g && v >= hit) { g = K.take(a); K.fx('pop', .3, 1.3); done(); K.squash(K.O, .1); } if (g) g.at(tip(x) + 8, foot - up - h * .84, -24 + Math.sin(v * 38) * 18, a.s * .8); }, () => { u.bye(); if (g) g.bye(); });
    } }
  };

  /** A wrong word: he keeps his glove, and he is happy about it. */
  function keep(K) { K.face('grin'); K.fx('tickle', .22); K.tw(.7, v => { K.O.r = Math.sin(v * 19) * 6 * (1 - v); K.arms.forEach((a, i) => { if (a.glove) { a.free = true; a.r += Math.sin(v * 26 + i) * 3; } }); }, () => { K.O.r = 0; K.arms.forEach(a => { a.free = false; }); }); }

  const stars = (K, x, y, s) => { const e = [0, 1, 2].map(() => K.act('star', 74, .97, 11)); K.tw(s || .9, v => e.forEach((q, i) => { const an = v * 9 + i * 2.1; q.at(x + Math.cos(an) * 130, y + Math.sin(an) * 34, v * 200, .9); }), () => e.forEach(q => q.bye())); };
  const fall = (K, x, y, cb) => { const b = K.ball, x0 = b.x, y0 = b.y, s0 = b.s; K.tw(.36, v => { b.x = lerp(x0, x, v); b.y = lerp(y0, y, v * v); b.s = lerp(s0, .78, v); b.r += 9; }, () => { K.fx('bounce', .3); K.tw(.28, v => { b.y = y - sin(v) * 90; b.r += 5; }, () => { b.y = y; if (cb) cb(); }); }); };

  /* ---------- goals ---------- */
  const GOAL = {
    /** Into the stand: one of the crowd gets it on the head. */
    crowd: { play(K, done) {
      K.knock('back'); const f = K.fans, w = f.length ? f[Math.floor(Math.random() * f.length)] : { x: K.MID, y: 200 }; K.fly({ x: w.x, y: w.y - 180, s: .6 }, .5, 260, () => { K.fx('bonk'); const b = K.ball; K.tw(.9, v => { b.y = w.y - 180 - Math.abs(Math.sin(v * 9.4)) * 90 * (1 - v * .5); b.r += 8; }, done); });
    } },
    /** His arms are in a knot. */
    knot: { wait: .9, play(K, done) {
      K.knock('down'); K.ball.on = false; K.fx('squirm'); const A = K.arms.filter(a => a.glove), from = A.map(a => ({ x: a.x, y: a.y, r: a.r })); A.forEach(a => { a.free = true; }); K.face('oh');
      K.tw(.95, v => { const e = soft(Math.min(1, v * 1.6)); A.forEach((a, i) => { const an = i / A.length * 6.28 + v * 11, R = 170 * (1 - .4 * v); a.x = lerp(from[i].x, K.MID + Math.cos(an) * R * 1.5, e); a.y = lerp(from[i].y, 640 + Math.sin(an) * R, e); a.r = from[i].r + v * 500; }); K.arms1(); K.O.r = Math.sin(v * 22) * 6; }, () => { K.fx('boing', .3); K.shout('Oops!', K.MID, 300, '#fff'); K.O.r = 0; K.squash(K.O, .16); done(); });
    } },
    /** Off with his cap: now Go has it. */
    cap: { play(K, done) {
      K.knock('down'); const O = K.O, h = O.y - 480 * O.s; K.fly({ x: O.x + 20, y: h, s: .62 }, .34, 60, () => { K.fx('bonk'); K.squash(O, .16); K.hat(false); const c = K.act('penalty/cap.svg', 125, 1.765, 11), g = K.go, x0 = O.x, y0 = h, P = K.HOME; K.fly({ x: O.x + 700, y: K.TOP - 200, s: .5 }, .5, 60, () => { K.ball.on = false; });
        K.tw(.75, v => c.at(lerp(x0, P.x + 14, v), lerp(y0, P.y - 262, v * v) - sin(v) * 260, 720 * v), () => { c.bye(); K.goHat(true); K.fx('pop', .26); g.hop(); K.later(() => g.drop(), .36); K.later(done, .8); }); });
    } },
    /** It wasn't a ball, it was an egg. */
    egg: { wait: .9, cap: 2.1, play(K, done) {
      K.knock('back'); const x = K.MID, y = 1196; fall(K, x, y, () => { const b = K.ball; K.fx('hop', .3); K.tw(.32, v => { b.r = Math.sin(v * 30) * 14; }, () => { K.fx('crack'); b.on = false; const half = i => { const e = K.act('penalty/ball.svg', 142, 1, 10); e.el.firstChild.style.clipPath = e.el.firstChild.style.webkitClipPath = i ? 'polygon(0 48%,18% 60%,34% 44%,50% 60%,66% 44%,82% 60%,100% 48%,100% 101%,0 101%)' : 'polygon(0 -1%,100% -1%,100% 48%,82% 60%,66% 44%,50% 60%,34% 44%,18% 60%,0 48%)'; return e; }, lo = half(1), hi = half(0), e = K.act('cast/eek', 210, W('eek'), 9); lo.at(x, K.FLOOR, 0); K.fx('squeak');
        K.tw(.5, v => { hi.at(x + 260 * v, K.FLOOR - 20 - sin(v) * 330, 420 * v); e.at(x, K.FLOOR - 40 - sin(Math.min(1, v * 1.3)) * 170, Math.sin(v * 20) * 8); }, () => { K.fx('run', .2, 1.5); K.later(done, .6); K.tw(.8, v => { const q = Math.max(0, v - .25) / .75; e.at(x - (x - K.L + 200) * q * q, K.FLOOR - Math.abs(Math.sin(v * 24)) * 34, Math.sin(v * 24) * 8); }, e.bye); }); }); });
    } },
    /** Too short! But then comes the wind cloud. */
    wind: { fly(K, hit) {
      const x = K.p.x, b = K.ball; K.fly({ x, y: 1150, s: .8 }, .36, 60, () => { K.fx('bounce', .3); K.tw(.3, v => { b.y = 1150 - sin(v) * 40; b.r += 2; }, () => { K.face('grin'); K.fx('breath', .32, 1.2); const p = K.act(['puff', 'puff-blow'], 270, 1.52, 11), d = x > K.MID ? -1 : 1, xs = d > 0 ? K.L - 250 : K.R + 250, x1 = x - d * 330; p.el.style.zIndex = 11;
        K.tw(.4, v => p.at(lerp(xs, x1, out(v)), 1290, 0, -d, 1), () => { p.pic(1); K.fx('blow'); K.fly(K.p, .3, 40, hit); K.tw(.5, v => p.at(x1, 1290 + Math.sin(v * 40) * 5, 0, -d * 1.08, 1.08), () => { p.pic(0); K.tw(.5, v => p.at(lerp(x1, xs, v * v), 1290, 0, -d, 1), p.bye); }); }); }); });
    }, play(K, done) { K.knock('back'); K.ball.on = false; K.later(done, .7); } },
    /** Post … his head … and in. */
    post: { last: true, fly(K, hit) {
      const d = K.p.x > K.MID ? 1 : K.p.x < K.MID ? -1 : Math.random() < .5 ? -1 : 1, O = K.O; K.fly({ x: K.MID + d * 798, y: 330, s: .8 }, .4, 90, () => { K.fx('clank', .3); K.shake(16); K.fly({ x: O.x + d * 40, y: O.y - 500 * O.s, s: .74 }, .34, 90, () => { K.fx('bonk'); K.squash(O, .2); K.fly(K.p, .36, 170, hit); }); });
    }, play(K, done) { K.knock('down'); K.ball.on = false; stars(K, K.O.x, K.O.y - 470 * K.O.s, 1.1); K.O.r = 0; K.tw(1.1, v => { K.O.r = Math.sin(v * 14) * 7 * (1 - v); }, done); } },
    /** Such a hard kick that the whole goal flies away. The octopus stays in the air … for a moment. */
    lift: { last: true, wait: 1.3, cap: 2.9, play(K, done) {
      K.knock('back'); const O = K.O, y0 = O.y, b = K.ball, bx = b.x, by = b.y, up = y => { K.goal.style.transform = K.cells1.style.transform = 'translate(0,' + y.toFixed(1) + 'px)'; }, A = K.arms.filter(a => a.glove); A.forEach(a => { a.free = false; }); K.fx('rocket'); K.shout('Wow!', K.MID + 420, 420, '#FFD430');
      K.tw(.62, v => { up(-1500 * v * v); b.x = bx; b.y = by - 1500 * v * v; }, () => { b.on = false; K.fx('hmm', .26); K.look({ x: O.x, y: K.FLOOR + 400 }); K.later(() => { K.face('oh'); K.fx('fall', .3); K.tw(.34, v => { O.y = lerp(y0, K.FLOOR - 40, v * v); }, () => { K.fx('thump'); K.squash(O, .26); K.look(null); stars(K, O.x, O.y - 520 * O.s, .9); K.later(() => { K.fx('fall', .2, .8); K.tw(.4, v => up(-1500 * (1 - v * v)), () => { up(0); K.fx('clank', .34); K.shake(14); const y1 = O.y; K.tw(.34, v => { O.y = lerp(y1, y0, soft(v)); }, () => { O.y = y0; done(); }); }); }, .6); }); }, .42); });
    } }
  };

  /* ---------- saves ---------- */
  const held = (K, a) => ({ x: a.x, y: a.y + 96 }), punch = (K, a) => K.tw(.16, v => { a.y += sin(v) * 6; });
  const SAVE = {
    /** He juggles with it and drops it on Go's head. */
    juggle: { wait: 1, play(K, done) {
      const b = K.ball, a = K.a, G = K.go; K.fx('clamp', .3); const up = i => { const h = held(K, a); K.fx('hop', .3, 1 + i * .15); K.tw(.28, v => { b.x = h.x; b.y = h.y - sin(v) * 220; b.r += 16; a.r = 180 + Math.sin(v * 6) * 8; }, () => { if (i < 2) return up(i + 1); const P = K.HOME; K.fly({ x: P.x, y: P.y - 300, s: .7 }, .46, 190, () => { K.fx('bonk'); G.hop(); K.later(() => G.drop(), .3); K.fly({ x: K.L - 160, y: K.FLOOR - 60, s: .7 }, .5, 190, () => { b.on = false; done(); }); }); }); }; up(0);
    } },
    /** Back into the camera: splat. */
    glass: { wait: .8, cap: 1.7, play(K, done) {
      const b = K.ball, a = K.a, h = held(K, a); K.fx('boing', .34); punch(K, a); const x = lerp(h.x, K.MID, .7), S0 = b.s; K.tw(.34, v => { b.x = lerp(h.x, x, v); b.y = lerp(h.y, 560, v); b.s = lerp(S0, 5.4, v * v); b.r += 10; }, () => { K.fx('splat', .3); K.fx('thump', .3); b.r = 0; K.tw(.3, v => { b.sx = 1 + .2 * Math.cos(v * 12) * (1 - v); b.sy = 1 - .2 * Math.cos(v * 12) * (1 - v); }, () => { K.fx('squeak', .3, .6); K.tw(.75, v => { b.y = 560 + 1500 * v * v; b.r = 16 * v; b.sx = 1 - .06 * v; }, () => { b.on = false; done(); }); }); });
    } },
    /** He hits it back, and Go goes with it. */
    bowl: { go: true, wait: .8, play(K, done) {
      const b = K.ball, G = K.go, P = Object.assign({}, G.pos || K.HOME); K.fx('boing', .34); punch(K, K.a); K.fly({ x: P.x, y: P.y - 130, s: .9 }, .3, 20, () => { K.fx('thump'); K.fx('whirl', .28); const x1 = K.L - 320; K.tw(.62, v => { b.x = lerp(P.x - 60, x1, v); b.y = P.y - 60; b.r -= 22; }, () => { b.on = false; }); G.leap({ x: x1, y: K.FLOOR, h: P.h }, .62, 150, () => K.later(() => { K.fx('run', .22); G.dash({ x: x1, y: K.FLOOR, h: P.h }, Object.assign({}, K.HOME), .5, done); }, .3), 3); });
    } },
    /** The monkey wants it too. */
    monkey: { wait: .9, cap: 2, play(K, done) {
      const b = K.ball, h = held(K, K.a), M = K.runner('monkey', 330), d = h.x > K.MID ? 1 : -1, x0 = d > 0 ? K.R + 220 : K.L - 220; K.fx('clamp', .3); K.fx('monkey'); M.dash({ x: x0, y: K.FLOOR, h: 330 }, { x: h.x + d * 130, y: K.FLOOR, h: 330 }, .5, () => M.leap({ x: h.x, y: Math.min(K.FLOOR, h.y + 300), h: 330 }, .26, 70, () => { K.fx('pop', .3); K.face('oh'); let on = true; K.tw(1.3, () => { if (on) { b.x = M.pos.x; b.y = M.pos.y - 375; b.r += 6; } }); M.leap({ x: h.x - d * 160, y: K.FLOOR, h: 330 }, .28, 50, () => { K.fx('run', .24); M.dash(Object.assign({}, M.home), { x: d > 0 ? K.L - 240 : K.R + 240, y: K.FLOOR, h: 330 }, .75, () => { on = false; b.on = false; done(); }); }); }));
    } },
    /** Up, up and away … and down on his own head. */
    sky: { wait: 1.2, play(K, done) {
      const b = K.ball, O = K.O, h = held(K, K.a); K.fx('boing', .34); punch(K, K.a); K.tw(.36, v => { b.y = lerp(h.y, K.TOP - 260, out(v)); b.x = lerp(h.x, O.x, v); b.r += 18; }, () => { K.look({ x: O.x, y: K.TOP - 900 }); K.later(() => { K.face('oh'); K.fx('fall', .3); K.tw(.34, v => { b.y = lerp(K.TOP - 260, O.y - 540 * O.s, v * v); }, () => { K.fx('bonk'); K.squash(O, .26); K.look(null); stars(K, O.x, O.y - 480 * O.s, 1); K.fly({ x: O.x + 760, y: K.FLOOR - 40, s: .78 }, .62, 260, () => { b.on = false; done(); }); }); }, .55); });
    } },
    /** He squeezes it too hard: pfffrrrt. */
    pfft: { wait: 1, play(K, done) {
      const b = K.ball, h = held(K, K.a); K.fx('clamp', .3); K.tw(.3, v => { b.sx = 1 - .3 * v; b.sy = 1 + .24 * v; b.x = h.x + Math.sin(v * 50) * 6; b.y = h.y; }, () => { K.fx('pfft'); K.face('oh'); const s0 = b.s; K.tw(1.15, v => { const an = v * 14, R = 330 * Math.min(1, v * 4); b.x = h.x + (K.MID - h.x) * v + Math.cos(an) * R; b.y = h.y - 120 * v + Math.sin(an) * R * .6; b.s = s0 * (1 - .8 * v); b.r += 25; }, () => { const x = b.x, y = b.y; K.tw(.5, v => { b.y = y + (K.FLOOR - y) * v * v; b.x = x + Math.sin(v * 9) * 40; b.sy = .4; }, () => { b.on = false; done(); }); }); });
    } }
  };

  /* ---------- full time ---------- */
  function end(K, d) {
    const O = K.O, G = K.go;
    if (d > 0) {   // confetti, and Go somersaults up onto the crossbar next to him
      K.fx('fanfare'); K.cheer(6); const col = ['#FFD430', '#6BA2FF', '#FF74B4', '#5BC763', '#FF9130']; for (let i = 0; i < 34; i++) { const e = h('i', { class: 'pk-bit', style: 'background:' + col[i % 5] }), a = K.act(e, 34, .8, 11), x = lerp(K.L, K.R, Math.random()), t = 1.6 + Math.random() * 1.4, q = Math.random() * 9; K.later(() => K.tw(t, v => a.at(x + Math.sin(v * 9 + q) * 60, lerp(K.TOP - 60, K.FLOOR + 160, v), v * 700), a.bye), Math.random() * .9); }
      G.dash(Object.assign({}, G.pos), { x: 620, y: K.FLOOR, h: 300 }, .35, () => { K.fx('zip'); G.leap({ x: 720, y: 212, h: 300 }, .6, 190, () => { K.fx('bounce', .3); const jump = i => { G.leap({ x: 720, y: 212, h: 300 }, .42, 70, () => { if (i) jump(i - 1); }, i % 2); }; jump(4); }, 2); }); K.face('grin'); K.tw(2.6, v => { O.r = Math.sin(v * 22) * 7; }, () => { O.r = 0; });
    } else if (d < 0) { K.fx('tickle'); K.face('grin'); K.tw(2.4, v => { O.r = Math.sin(v * 24) * 10; O.y = 432 - Math.abs(Math.sin(v * 15)) * 60; }, () => { O.r = 0; O.y = 432; }); K.later(() => { G.hop(); K.later(() => G.drop(), .4); }, .5); K.cheer(3); }
    else { K.fx('ooh'); K.cheer(4); K.tw(1.8, v => { O.r = Math.sin(v * 16) * 7; }, () => { O.r = 0; }); G.hop(); K.later(() => G.drop(), .5); }
  }
  return { GLOVE, GOAL, SAVE, keep, end };
})();

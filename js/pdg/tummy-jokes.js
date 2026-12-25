'use strict';
/* ===================== THE JOKES of Spot it (25 Dec 2026) =====================
   PdgTummyJokes.POP   = "No, I don't!": a button flies off the shirt: { play(K, b, done) }. b = the button as a thing of its own: b.at(x, y, turned, size), b.x, b.y, b.s, b.bye().
   PdgTummyJokes.BURST = the shirt is gone: { play(K, done) }. K.B wears it: K.halves() = [left, right], K.whole() = all of it, as things of their own (at, bye); both take it off him.
   PdgTummyJokes.BUMP  = the same one is found: the two of them bump tummies: { play(K, done) }.
   PdgTummyJokes.HOP   = One each: a child has found his: (A, K) => …. PdgTummyJokes.ALL = everybody has found theirs: { play(K, done) }, K.all = all the creatures.
   A new entry joins the mix by itself; all of them have a turn before one comes back. Everything is in pixels of the stage.
   K: A, B = the creatures (left, right), W, H, R = the tummy's radius, FLOOR, tw(secs, fn, cb), later(fn, secs), act(pictures, height, width / height, z), fx(sound, how loud, speed), tongue(x0, y0, x1, y1). */
const PdgTummyJokes = (() => {
  const lerp = (a, b, v) => a + (b - a) * v, sin = v => Math.sin(v * Math.PI), out = v => 1 - (1 - v) * (1 - v), W = n => PDG_WIDE[n] || 1;
  /** He wobbles like jelly. */
  const jelly = (A, d, secs, cb) => A.act(secs || .5, (v, p) => { const q = Math.cos(v * 20) * Math.exp(-v * 3.6) * (d || .1); Object.assign(p, { sx: 1 + q, sy: 1 - q }); }, () => { Object.assign(A.p, { sx: 1, sy: 1 }); if (cb) cb(); });
  /** Turned round his own middle, not round his feet. */
  const round = (A, p, deg, up) => { const a = deg * Math.PI / 180, m = 616 * A.k; p.r = deg; p.dx = -Math.sin(a) * m; p.dy = Math.cos(a) * m - m - (up || 0); };
  /** He jumps: h1 = how high, spin = how many times round. */
  const jump = (A, h1, secs, spin, cb) => A.act(secs, (v, p) => { const u = Math.max(0, (v - .16) / .84), q = v < .16 ? v / .16 * .13 : -.06 * sin(u); Object.assign(p, { sx: 1 + q, sy: 1 - q }); round(A, p, (spin || 0) * 360 * u * u * (3 - 2 * u), h1 * sin(u)); }, () => { Object.assign(A.p, { dx: 0, dy: 0, r: 0 }); jelly(A, .09, .35, cb); });

  const POP = {
    /** Bonk! It hits the other one on the head. */
    bonk: { play(K, b, done) {
      const h = K.A.head(), x0 = b.x, y0 = b.y; K.fx('pop', .34, 1.2); K.A.lookAt(b.x, b.y); K.tw(.42, v => b.at(lerp(x0, h.x, v), lerp(y0, h.y, v) - sin(v) * K.R * .5, 900 * v), () => { K.fx('bonk', .3); K.A.face('oh', 1); jelly(K.A, .1, .5); const x1 = b.x, y1 = b.y; done(); K.tw(.6, v => b.at(x1 - K.R * .9 * v, y1 - sin(Math.min(1, v * 1.4)) * 90 + K.H * 1.1 * v * v, 900 + 500 * v), b.bye); });
    } },
    /** Ping, ping, ping: it bounces off the edges of the screen. */
    ping: { play(K, b, done) {
      const m = b.s * .5, way = [[K.W - m, K.H * .3], [K.W * .56, m], [m, K.H * .42], [K.W * .36, -K.H * .2]]; let x = b.x, y = b.y, i = 0; K.fx('pop', .34, 1.2); const go = () => { const [X, Y] = way[i], x0 = x, y0 = y, last = i === way.length - 1; K.tw(.2, v => b.at(lerp(x0, X, v), lerp(y0, Y, v), (i * 500 + 500 * v)), () => { x = X; y = Y; if (last) return b.bye(); K.fx('bounce', .3, 1.3 + i * .15); if (i === 1) done(); i++; go(); }); }; go();
    } },
    /** The frog thinks it is a fly. */
    frog: { play(K, b, done) {
      const h = K.R * .62, x1 = K.W * .5, f = K.act(['frog', 'frog-open'], h, .975, 12), x0 = b.x, y0 = b.y, tx = K.B.x - K.R * .35, ty = K.B.foot - K.R * 2.35, mouth = () => ({ x: f.x + h * .16, y: f.y - h * .52 }); f.flip = -1; K.fx('pop', .34, 1.2); K.tw(.5, v => { b.at(lerp(x0, tx, out(v)), lerp(y0, ty, out(v)), 500 * v); f.at(x1, K.FLOOR + h * 1.05 * (1 - out(v)), 0); }, () => { f.pic(1); K.fx('tongue'); K.tw(.12, v => { const p = mouth(); K.tongue(p.x, p.y, lerp(p.x, tx, v), lerp(p.y, ty, v)); }, () => K.tw(.18, v => { const p = mouth(), X = lerp(tx, p.x, v), Y = lerp(ty, p.y, v); b.at(X, Y, 500, 1 - .5 * v); K.tongue(p.x, p.y, X, Y); }, () => { b.bye(); K.tongue(); f.pic(0); K.fx('gulp', .3); done(); K.tw(.6, v => f.at(x1, K.FLOOR + (v > .5 ? h * 1.1 * (v - .5) * 2 : 0), 0, 1 + .16 * sin(Math.min(1, v * 2))), f.bye); })); });
    } },
    /** It lands in front of the other one's eye: a monocle. */
    eye: { play(K, b, done) {
      const h = K.A.head(), x0 = b.x, y0 = b.y, x1 = h.x + K.R * .1, y1 = h.y + K.R * .02; K.fx('pop', .34, 1.2); K.tw(.45, v => b.at(lerp(x0, x1, v), lerp(y0, y1, v) - sin(v) * K.R * .45, 720 * v, 1 + .35 * v), () => { K.fx('stamp', .26, 1.4); K.A.face('oh', 1.4); done(); K.tw(.85, v => b.at(x1 + Math.sin(v * 22) * 3, y1 + Math.sin(v * 13) * 4, 0, 1.35), () => K.tw(.4, v => b.at(x1, y1 + K.H * v * v, 60 * v, 1.35), b.bye)); });
    } },
    /** It rolls away, and tiny Eek runs after it. */
    eek: { play(K, b, done) {
      const h = K.R * .42, e = K.act('cast/eek', h, W('eek'), 12), x0 = b.x, y0 = b.y, y1 = K.FLOOR - b.s * .5, x1 = K.W * .56; K.fx('pop', .34, 1.2); K.tw(.36, v => b.at(lerp(x0, x1, v), lerp(y0, y1, v * v), -400 * v), () => { K.fx('bounce', .3, 1.3); done(); K.fx('run', .22, 1.4); K.tw(1.15, v => { const X = lerp(x1, -K.R, v); b.at(X, y1 - Math.abs(Math.sin(v * 9)) * 16, -400 - 1500 * v); const q = lerp(K.W * .5 + K.R * 1.1, -K.R * .35, v); e.at(q, K.FLOOR - Math.abs(Math.sin(v * 30)) * h * .16, Math.sin(v * 30) * 9); }, () => { b.bye(); e.bye(); }); });
    } },
    /** Straight up … and down on his own head. */
    up: { play(K, b, done) {
      const h = K.B.head(), x0 = b.x, y0 = b.y; K.fx('zip', .26, 1.3); K.B.lookAt(h.x, -300); K.tw(.26, v => b.at(x0, lerp(y0, -b.s, v), 700 * v), () => K.later(() => { K.fx('fall', .2, 1.7); K.tw(.26, v => b.at(h.x, lerp(-b.s, h.y - K.R * .1, v * v), 300 * v), () => { K.fx('bonk', .3); K.B.face('oh', 1); jelly(K.B, .12, .5); done(); const y2 = b.y; K.tw(.6, v => b.at(h.x + K.R * 1.3 * v, y2 - sin(Math.min(1, v * 1.5)) * 80 + K.H * 1.1 * v * v, 700 * v), b.bye); }); }, .22));
    } }
  };

  const BURST = {
    /** It tears down the middle. */
    rip: { play(K, done) { const [a, b] = K.halves(), x = a.x, y = a.y; K.fx('rip', .34); jelly(K.B, .13, .6); K.later(done, .3); K.tw(.62, v => { a.at(x - K.R * 2.2 * v, y - K.R * .9 * sin(v * .8) + K.H * .9 * v * v, -120 * v); b.at(x + K.R * 2.2 * v, y - K.R * .9 * sin(v * .8) + K.H * .9 * v * v, 120 * v); }, () => { a.bye(); b.bye(); }); } },
    /** It flies onto the other one's head. */
    hat: { play(K, done) {
      const s = K.whole(), x = s.x, y = s.y, h = K.A.head(); K.fx('zip', .3); jelly(K.B, .12, .5); K.later(done, 1.2); K.tw(.5, v => s.at(lerp(x, h.x, v), lerp(y, h.y + K.R * .02, v) - sin(v) * K.R * .7, -360 * v, 1 - .55 * v), () => { K.fx('stamp', .28); K.A.face('oh', 1.1); jelly(K.A, .1, .5); K.tw(.6, v => s.at(h.x + Math.sin(v * 26) * 8 * (v > .4), h.y + K.R * .02, Math.sin(v * 26) * 10 * (v > .4), .45), () => K.tw(.3, v => s.at(h.x - K.R * 2.4 * v, h.y - K.R * .9 * v, -300 * v, .45), s.bye)); });
    } },
    /** Clip gallops past and takes it with her. She never looks where she is going. */
    clip: { play(K, done) {
      const h = K.R * 1.5, w = h * 1.09, u = K.act('clip-run', h, 1.09, 12), xA = K.W + w, xB = -w, foot = Math.min(K.FLOOR, K.B.foot), m = K.B.mid(), at = (xA - m.x - w * .3) / (xA - xB); let s = null; K.fx('clip'); K.tw(1.35, v => { const x = lerp(xA, xB, v), up = Math.abs(Math.sin(v * 22)) * h * .08; u.at(x, foot - up, Math.sin(v * 22) * 5); if (!s && v >= at) { s = K.whole(); K.fx('rip', .24, 1.2); jelly(K.B, .12, .5); K.later(done, .5); } if (s) s.at(x - w * .33, foot - up - h * .86, -20 + Math.sin(v * 34) * 16, .5); }, () => { u.bye(); if (s) s.bye(); });
    } },
    /** He takes a very deep breath … */
    puff: { play(K, done) { K.fx('inflate', .3); K.B.face('oh', 1); K.B.act(.5, (v, p) => { p.sx = 1 + .14 * v * v; p.sy = 1 + .06 * v * v; }, () => { Object.assign(K.B.p, { sx: 1, sy: 1 }); const s = K.whole(), x = s.x, y = s.y; K.fx('bang', .3); jelly(K.B, .16, .7); done(); K.tw(.5, v => s.at(x, y - K.H * 1.3 * v * v - 60 * v, 500 * v, 1 + .2 * v), s.bye); }); } }
  };

  const gap = K => Math.max(0, K.B.x - K.A.x - K.R * 2.26) / 2;
  const both = (K, f) => { f(K.A, 1); f(K.B, -1); };
  const BUMP = {
    /** Back a little, and boing. */
    belly: { play(K, done) { const g = gap(K) + K.R * .05; both(K, (A, d) => A.act(.58, (v, p) => { p.dx = d * (v < .5 ? -K.R * .16 * sin(v) : v < .66 ? lerp(-K.R * .16, g, (v - .5) / .16) : lerp(g, 0, out((v - .66) / .34))); p.sx = v > .62 && v < .84 ? .92 : 1; p.sy = v > .62 && v < .84 ? 1.05 : 1; }, () => { Object.assign(A.p, { dx: 0, sx: 1, sy: 1 }); jelly(A, .08, .4); })); K.later(() => { K.fx('boing', .3); done(); }, .38); } },
    /** High five with the tummy, in the air. */
    air: { play(K, done) { const g = gap(K) + K.R * .05, up = Math.min(K.R * .34, K.A.foot - K.R * 2.3); both(K, (A, d) => A.act(.62, (v, p) => { const u = Math.max(0, (v - .2) / .8); p.dy = -Math.max(K.R * .16, up) * sin(u); p.dx = d * g * sin(u) + d * -K.R * .1 * sin(Math.min(1, v * 5) * .5) * (1 - u); p.sy = v < .2 ? 1 - .1 * v * 5 : 1; p.r = d * 7 * sin(u); }, () => { Object.assign(A.p, { dx: 0, dy: 0, r: 0, sy: 1 }); jelly(A, .1, .45); })); K.fx('zip', .22); K.later(() => { K.fx('clap', .34, 1.1); }, .36); K.later(() => { K.fx('bounce', .3); done(); }, .6); } },
    /** Round and round, and then into each other. */
    spin: { play(K, done) { const g = gap(K) + K.R * .05; K.fx('whirl', .28, 1.2); both(K, (A, d) => A.act(.75, (v, p) => { const u = Math.min(1, v / .7); round(A, p, d * 360 * u * u * (3 - 2 * u), K.R * .1 * sin(u)); if (v > .7) p.dx = d * g * sin((v - .7) / .3); }, () => { Object.assign(A.p, { dx: 0, dy: 0, r: 0 }); jelly(A, .1, .5); })); K.later(() => { K.fx('boing', .3); done(); }, .64); } },
    /** Too hard! One of them flies out of the picture and comes back. */
    far: { play(K, done) { const g = gap(K) * 2 + K.R * .06; K.A.act(.34, (v, p) => { p.dx = v < .5 ? -K.R * .2 * sin(v) : lerp(-K.R * .2, g, (v - .5) * 2); }, () => { K.fx('boing', .32); K.A.act(.3, (v, p) => { p.dx = lerp(g, 0, out(v)); }); K.B.face('oh', 1); const off = K.W - K.B.x + K.R * 1.5; K.B.act(.8, (v, p) => { const u = v < .4 ? out(v / .4) : 1 - out((v - .4) / .6); p.dx = off * u; p.dy = -Math.abs(Math.sin(v * 9.4)) * K.R * .16; p.r = 24 * u; }, () => { Object.assign(K.B.p, { dx: 0, dy: 0, r: 0 }); jelly(K.B, .09, .4); }); K.later(done, .5); }); } },
    /** They wobble for a long time. */
    jelly: { play(K, done) { const g = gap(K) + K.R * .05; both(K, (A, d) => A.act(.24, (v, p) => { p.dx = d * g * v * v; }, () => A.act(.9, (v, p) => { const q = Math.cos(v * 34) * Math.exp(-v * 2.6) * .15; p.dx = d * g * Math.max(0, 1 - v * 3); p.sx = 1 - q; p.sy = 1 + q; }, () => Object.assign(A.p, { dx: 0, sx: 1, sy: 1 })))); K.later(() => { K.fx('splat', .24, 1.2); done(); }, .24); } }
  };

  /* One each: what a creature does when his child has found it (short: the others are still looking). */
  const HOP = {
    jump: (A, K) => { jump(A, A.R * .2, .42); K.fx('bounce', .22, 1.2); }, jelly: (A, K) => { jelly(A, .13, .7); K.fx('boing', .18, 1.2); }, spin: (A, K) => { jump(A, A.R * .16, .5, 1); K.fx('zip', .2, 1.2); },
    stretch: (A, K) => { A.act(.5, (v, p) => { p.sy = 1 + .1 * Math.sin(v * 9.4); p.sx = 1 - .07 * Math.sin(v * 9.4); }, () => { Object.assign(A.p, { sx: 1, sy: 1 }); }); K.fx('squeak', .2, 1.2); }, shake: (A, K) => { A.act(.5, (v, p) => { p.r = Math.sin(v * 25) * 9 * (1 - v); }, () => { A.p.r = 0; }); K.fx('tickle', .22, 1.2); }
  };
  const ALL = {
    /** A wave: one after another. */
    wave: { play(K, done) { K.all.forEach((A, i) => K.later(() => { jump(A, A.R * .24, .42); K.fx('bounce', .2, 1 + i * .08); }, i * .1)); K.later(done, .1 * K.all.length + .35); } },
    /** The big one jumps, lands, and all the others fly up. */
    stomp: { play(K, done) { const B = K.all[K.all.length - 1]; jump(B, Math.min(B.R * .34, Math.max(20, B.foot - B.R * 2.5)), .5); K.later(() => { K.fx('thump', .36); K.all.slice(0, -1).forEach(A => jump(A, A.R * (.18 + Math.random() * .16), .45)); done(); }, .52); } },
    /** Everybody laughs until they wobble. */
    laugh: { play(K, done) { K.fx('tickle', .3); K.all.forEach(A => jelly(A, .11, 1)); K.later(done, .6); } }
  };
  return { POP, BURST, BUMP, HOP, ALL, jelly, jump };
})();

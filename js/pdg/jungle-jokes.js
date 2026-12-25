'use strict';
/* ===================== JUNGLE MADNESS: the zookeeper's accidents (25 Dec 2026) =====================
   "Watch out!" The things the animals leave behind get him every time. PdgOuch = one entry for each animal's thing; js/pdg/jungle.js brings him to the thing and takes him home again.
   K = M (the zookeeper: x, y = his feet, r = turned round his middle, lift = higher, set('man-…', step) = another picture), thing (the thing itself), x / y = where it lies, k = his size,
   u, W, H, run(secs, (e, v) => …) and wait(secs) (promises on the game's own clock: a tap on the next card simply ends them), actor(name, size, z), fx(sound), roar(animal, speed),
   burst(x, y, colours, n), shake() = the whole screen. home = how he gets back to the cage: 'leap' (or nothing), or 'as' = as he is now (with the teeth, as a rabbit …).
   PdgOuch.again = the second time in a game: he has learned, steps over the thing … and then something comes from outside. */
const PdgOuch = (() => {
  const PI = Math.PI, out = v => 1 - (1 - v) * (1 - v);
  /** Straight up and down again in secs: h = how high; spin in degrees. */
  const hop = (K, a, dx, secs, h, spin, each) => { const x = a.x, r = a.r; return K.run(secs, (e, v) => { a.x = x + dx * v; a.lift = -4 * h * v * (1 - v); a.r = r + (spin || 0) * v; if (each) each(v); }); };
  /** The thing flies away. */
  const away = (K, dx, h, secs) => { const T = K.thing, x = T.x, y = T.y; return K.run(secs || .7, (e, v) => { T.x = x + dx * v; T.y = y - 4 * h * v * (1 - v) + (v > .5 ? (v - .5) * K.H * .9 : 0); T.r = 540 * v; }); };

  async function skin(K) {
    const M = K.M, T = K.thing, u = K.u; M.x = K.x - u * .1; M.set('man-slip'); K.fx('slide'); K.fx('boing');
    const x = T.x, y = T.y, sit = 760 * K.k; hop(K, M, u * 1.1, .62, K.H * .15, -380); await K.run(.62, (e, v) => { T.x = x - u * 1.6 * v; T.y = y - K.H * .5 * out(v); T.r = -500 * v; });
    M.r = 0; M.lift = 0; M.set('man-sit'); M.bump(3); K.fx('thump'); K.shake(.5); const x1 = T.x, y1 = T.y; await K.run(.34, (e, v) => { T.x = x1 + (M.x - x1) * v; T.y = y1 + (K.y - sit - y1) * v * v; T.r = -500 + 500 * v; }); M.bump(1.6); K.fx('splat', .24); await K.wait(.62);
  }
  async function puddle(K) {
    const M = K.M; await hop(K, M, K.x - M.x, .28, K.u * .9, 20); K.thing.el.style.visibility = 'hidden'; M.x = K.x; M.r = M.lift = 0; M.set('man-puddle', 0); M.bump(2.4); K.fx('splash'); K.burst(K.x, K.y - K.u, ['#6BA2FF', '#CFE4FF', '#fff'], 26, 1.3);
    await K.run(.62, (e, v) => { M.r = Math.sin(v * 12) * 5; }); M.r = 0; M.set('man-puddle', 1); M.bump(1.6); K.fx('bubble'); await K.wait(.42); M.set('man-puddle', 2); K.fx('squeak', .3, .8); K.burst(K.x, K.y - K.u * 2, ['#6BA2FF', '#CFE4FF'], 14, 1); await K.wait(.72);
  }
  async function honey(K) {
    const M = K.M; K.thing.el.style.visibility = 'hidden'; M.x = K.x - 170 * K.k; M.set('man-honey'); K.fx('splat'); await K.wait(.3); K.fx('strain', .3, 1.4); await K.run(.62, (e, v) => { M.dx = Math.sin(v * 40) * K.u * .05; M.sx = 1 - .08 * v; M.sy = 1 + .1 * v; }); M.dx = 0; M.sx = M.sy = 1;
    K.fx('boing'); M.set('man-pot', 0); await hop(K, M, 0, .42, K.H * .16, 360); M.r = M.lift = 0; M.set('man-pot'); M.bump(2.6); K.fx('bonk'); const x = M.x; await K.run(.86, (e, v) => { M.x = x + Math.sin(v * 13) * K.u * .55; M.r = Math.sin(v * 13) * 5; }); M.r = 0;
  }
  async function coconuts(K) {
    const M = K.M; M.set('man-bump', 0); const top = K.y - 900 * K.k;
    for (let i = 0; i < 3; i++) {
      const C = K.actor('coconut', K.k * 1.1, 32), dir = i % 2 ? -1 : 1; C.x = M.x + K.u * .1; await K.run(.2, (e, v) => { C.y = -K.u * 2 + (top - i * 34 * K.k + K.u * 2) * v * v; C.r = 200 * v; }); M.set('man-bump', i); M.bump(2.4); K.fx('bonk', .34, 1 - i * .1);
      const y = C.y; K.run(.6, (e, v) => { C.x = M.x + dir * K.u * 3.2 * v; C.y = y - K.u * 6 * v * (1 - v) + (K.y - y) * v * v; C.r = 200 + 400 * v * dir; }).then(() => { K.fx('place', .2); }); await K.wait(.1);
    }
    await K.run(.75, (e, v) => { M.r = Math.sin(v * 10) * 6; }); M.r = 0;
  }
  async function foot(K) {
    const M = K.M; if (K.first) M.x = K.x; M.set('man-oops'); K.fx('fall', .2, .8); const F = K.actor('foot', K.k * 1.25, 33); F.x = M.x; const y0 = -K.u; await K.run(.42, (e, v) => { F.y = y0 + Math.min(0, v - .3) * K.u; M.sy = 1 - .06 * v; });
    const full = 980 * K.k; await K.run(.13, (e, v) => { F.y = y0 + (K.y - K.u * .25 - y0) * v * v; const left = Math.min(1, Math.max(.07, (K.y - F.y) / full)); M.sy = left; M.sx = 1 + (1 - left) * .55; });
    K.fx('thump', .44); K.fx('boom', .22); K.shake(1); K.burst(M.x, K.y, ['#F1E4CB', '#D8B48A'], 16, 1); await K.wait(.32); const y1 = F.y; await K.run(.24, e => { F.y = y1 + (-K.H - y1) * e; }); F.bye();
    await K.run(.34, (e, v) => { M.sy = .07 + .02 * Math.sin(v * 20); M.dx = Math.sin(v * 24) * K.u * .08; }); M.dx = 0; K.fx('inflate', .3, 1.4); M.set('man-spin'); await K.run(.42, (e, v) => { const q = 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2); M.sy = Math.max(.07, q); M.sx = 1.55 - .55 * q; }); M.sx = M.sy = 1; await K.wait(.2);
  }
  async function teeth(K) {
    const M = K.M, T = K.thing; T.el.style.visibility = 'hidden'; const B = K.actor('teeth', T.k * 1.5, 34); B.x = K.x; B.y = K.y; B.pivot = 0; K.fx('lock', .3, 1.5); const x = M.x; M.set('man-stand');
    await K.run(.55, (e, v) => { B.lift = -Math.abs(Math.sin(v * PI * 3)) * K.u * .7; B.x = K.x - (K.x - x + K.u * 1.2) * v; B.r = -10 * v; if (v > .55) M.set('man-oops'); }); B.bye(); M.set('man-bitten'); K.fx('chomp', .4, 1.3); K.fx('boing', .2, 1.5);
    await hop(K, M, 0, .5, K.H * .2, 0); M.lift = 0; K.fx('chomp', .3, 1.6); await hop(K, M, K.u * .5, .34, K.H * .09, 0); M.lift = 0; return 'as';
  }
  async function carrot(K) {
    const M = K.M, T = K.thing, x = T.x, y = T.y, m = K.y - 640 * K.k; M.set('man-stand'); T.el.style.zIndex = 34; await K.run(.32, (e, v) => { T.x = x + (M.x + 40 * K.k - x) * e; T.y = y + (m - y) * e - K.u * 3 * v * (1 - v); T.r = -70 * e; }); M.set('man-cheer', 0);
    for (let i = 0; i < 2; i++) { K.fx('chomp', .3, 1.2); await K.run(.2, (e, v) => { T.sx = T.sy = 1 - (i + v) * .42; M.sy = 1 - .05 * Math.sin(v * PI); }); } T.el.style.visibility = 'hidden'; await K.wait(.1); K.fx('pop', .34, .8); K.burst(M.x, K.y - 800 * K.k, ['#FFB9D8', '#fff', '#FFD430'], 18, .8); M.set('man-bunny', 0); M.bump(3); await K.wait(.45); M.set('man-bunny');
    for (let i = 0; i < 2; i++) { K.fx('hop', .24, 1 + i * .2); await hop(K, M, (i ? -1 : 1) * K.u * .8, .3, K.u * 1.6, 0); M.lift = 0; M.bump(1.4); } return 'as';
  }
  async function bamboo(K) {
    const M = K.M; K.thing.el.style.visibility = 'hidden'; M.x = K.x - 60 * K.k; M.set('man-thwack'); M.bump(1.4); K.fx('bonk', .4); K.fx('wtick'); await K.run(.6, (e, v) => { M.r = Math.sin(v * 46) * 5 * (1 - v); }); M.pivot = 0; K.fx('fall', .22, 1.5); await K.run(.34, (e, v) => { M.r = -84 * v * v; }); K.fx('thump'); K.shake(.6); K.burst(M.x - K.u * 2, K.y, ['#F1E4CB'], 12, .8); await K.wait(.45); M.pivot = null; M.r = 0;
  }
  async function twig(K) {
    const M = K.M; K.thing.el.style.visibility = 'hidden'; M.set('man-sniff', 0); K.fx('breath', .34, 1.2); await K.wait(.3); M.set('man-sniff', 1); await K.wait(.22); M.set('man-sniff', 2); await K.run(.26, (e, v) => { M.sy = 1 + .06 * v; M.r = -5 * v; }); M.sy = 1; M.r = 0;
    M.set('man-sneeze'); M.bump(2); K.fx('blow', .44, 1.3); K.shake(.7); const S = K.actor('stache', K.k, 34), x = M.x + 20 * K.k, y = K.y - 690 * K.k; S.x = x; S.y = y;
    const fly = K.run(1.5, (e, v) => { const a = v * PI * 2; S.x = x + Math.sin(a) * K.u * 2.6 + Math.sin(v * PI) * K.u * 1.5; S.y = y - Math.sin(v * PI) * K.u * 2.2 + Math.sin(a * 2) * K.u * .5; S.r = Math.sin(a) * 24; S.sx = S.sy = 1 - .2 * Math.sin(v * PI); });
    await K.wait(.42); M.set('man-bare'); K.fx('flap', .26, 1.3); await fly; S.bye(); M.set('man-spin', 0); M.bump(2); K.fx('pop', .24, 1.4); await K.wait(.25);
  }
  async function crown(K) {
    const M = K.M, T = K.thing, x = T.x, y = T.y, top = K.y - 1010 * K.k; M.set('man-stand'); T.el.style.zIndex = 34; await K.run(.36, (e, v) => { T.x = x + (M.x - x) * v; T.y = y + (top - y) * e - K.u * 5 * v * (1 - v); T.r = 360 * v; }); T.el.style.visibility = 'hidden'; K.fx('magic', .24, 1.3); K.burst(M.x, K.y - 760 * K.k, ['#E8742A', '#FFD430'], 20, .9); M.set('man-lion', 0); M.bump(3); await K.wait(.5);
    M.set('man-lion', 1); K.roar('lion', 1.9); await K.run(.75, (e, v) => { M.sy = 1 + .05 * Math.sin(v * PI); M.dx = Math.sin(v * 50) * K.u * .04; }); M.sy = 1; M.dx = 0; M.set('man-lion', 0); await K.wait(.2);
  }
  async function paw(K) {
    const M = K.M, P = K.actor('paw', K.k * 1.15, 34), far = K.W + K.u * 2, at = M.x + 190 * K.k, y = K.y - 420 * K.k; P.x = far; P.y = y; P.pivot = 0; M.set('man-oops'); K.fx('swish'); await K.run(.24, e => { P.x = far + (at + K.u * .8 - far) * e; });
    for (let i = 0; i < 3; i++) { const y0 = y - (i % 2 ? -1 : 1) * K.u * .4; await K.run(.1, (e, v) => { P.x = at + K.u * .8 * (1 - v); P.y = y0 + (y - y0) * v; }); K.fx('bonk', .26, 1.3 + i * .15); M.set('man-spin', i % 2); M.face = i % 2 ? 1 : -1; const x = M.x; await K.run(.15, (e, v) => { M.x = x - K.u * .16 * v; M.r = (i % 2 ? 1 : -1) * 12 * Math.sin(v * PI); P.x = at + K.u * .8 * v; }); }
    M.face = 1; K.fx('swish', .3, 1.3); await K.run(.1, (e, v) => { P.x = at + K.u * (.8 - 1.2 * v); }); K.fx('whirl', .3, 1.3); const x = M.x; K.run(.4, e => { P.x = at + (far - at) * e; }); await K.run(.7, (e, v) => { M.sx = Math.cos(v * PI * 6); M.x = x - K.u * 1.5 * e; }); M.sx = 1; M.set('man-sit'); M.bump(2.4); K.fx('thump', .3); await K.wait(.55);
  }
  async function tail(K) {
    const M = K.M, T = K.thing, x = T.x; M.set('man-honey', 0); M.x = K.x - 250 * K.k; T.el.style.zIndex = 34; await K.run(.45, (e, v) => { T.x = x - Math.abs(Math.sin(v * 9)) * K.u * .3; T.r = Math.sin(v * 28) * 6; }); K.fx('squeak', .3, .7); M.set('man-oops'); T.el.style.visibility = 'hidden'; await K.wait(.16);
    const Z = K.actor('kick', K.k * 1.1, 34), y = K.y - 330 * K.k, far = K.W + K.u * 2, at = M.x + 60 * K.k; Z.pivot = 0; Z.y = y; Z.set('kick', 0); await K.run(.13, (e, v) => { Z.x = far + (at - far) * v * v; }); Z.set('kick', 1); K.fx('thump', .44); K.shake(.9); M.set('man-fly'); K.fx('fall', .26, 1.2); const x0 = M.x, x1 = K.homeX, dx = x1 - x0; K.run(.4, e => { Z.x = at + (far - at) * e; }).then(() => Z.bye());
    await K.run(.72, (e, v) => { M.x = x0 + dx * v; M.lift = -4 * K.H * .13 * v * (1 - v) - (K.y - K.homeY) * v; M.r = -420 * v; const s = 1 + (K.homeK / K.k - 1) * v; M.sx = M.sy = s; }); K.fx('clank', .3); return 'there';
  }
  /** He knows this one! He steps over it, very proud … */
  async function again(K, all) {
    const M = K.M; M.x = K.x - K.u * 1.5; M.set('man-stand'); M.bump(1.4); K.say('Ha ha!'); K.fx('hmm', .3); await K.wait(.5); M.set('man-spin', 0); await hop(K, M, K.u * 3.1, .4, K.u * 1.5, 0); M.lift = 0; M.set('man-stand'); M.bump(2); K.fx('place'); await K.wait(.35); K.first = false; await all[Math.floor(Math.random() * all.length)](K);
  }
  return { monkey: skin, hippo: puddle, bear: honey, gorilla: coconuts, elephant: foot, alligator: teeth, rabbit: carrot, panda: bamboo, giraffe: twig, lion: crown, tiger: paw, zebra: tail, again: K => again(K, [coconuts, foot, paw]) };
})();

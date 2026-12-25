'use strict';
/* ===================== ODD ONE OUT: who is inside the costume (25 Dec 2026) =====================
   Used by odd-one-out.js. PdgInside = one entry for everybody who can climb out: { name, animal, play(K) }. A new entry joins the surprise mix by itself (animal: true = never with animal words).
   play(K) starts at the moment the costume falls down, and it ends when he is out and in his place; what he does after that goes on by itself (K.every) until the next round. Everything happens on the
   spot of the one who was opened: (0, 0) = the ground between his feet, up is negative, K.wide and K.high = the room he has under the card (pixels).
   K = the toolkit: actor(name, high, z) = somebody from pics/pdg/odd/ or pics/pdg/jungle/ (set, x, y, lift, r, sx, sy, face, bump), img(src, high, z) = one still picture with the same moves,
   run(secs, fn) and wait(secs) = a movement (fn gets the eased and the plain share), every(fn) = goes on for ever (fn gets the seconds since the start and dt), out(A, high) = he jumps out,
   fx, snd (sounds of Jungle Madness), word(text), push(v) = the neighbours have to move over, costume = whose costume it is, puff() = dust. */
let PdgInsideDoes = null;
const PdgInside = (() => {
  const PI = Math.PI, sin = Math.sin, abs = Math.abs;

  /* Grandma. She has been waiting for this. */
  const gran = { name: 'Grandma', async play(K) {
    const A = K.actor('gran', K.high * .98, 3); A.speed = 0; K.fx('oooh', .34); await K.out(A); A.speed = 1; K.word('Ta-da!'); const w = Math.max(0, K.wide * .5 - A.w * .42);
    K.every(t => { A.x = sin(t * 1.78) * w * .5; });
  } };

  /* Go was in there all the time, and he has to run. */
  const go = { name: 'Go', async play(K) {
    const hh = K.high * .8, G = K.go(hh, 3), w = K.wide * .23, at = x => ({ x, y: 0, h: hh }); let i = 0, rest = 0; G.home = { x: 0, y: -K.high * .3, h: hh * .4 }; K.fx('zip'); G.leap(at(0), .42, K.high * .35, null, 1); await K.wait(.45); K.fx('bounce');
    const lap = () => { if (i++ < 5) { const a = G.home, b = at(i % 2 ? w : -w); K.fx('run', .2); G.dash(a, b, .16 + .2 * abs(b.x - a.x) / (w || 1), lap); } else G.dash(G.home, at(0), .2, () => { G.jog = true; rest = 2.2; }); }; lap();
    K.every((t, dt) => { if (rest > 0 && (rest -= dt) <= 0) { G.jog = false; i = 0; K.wait(.7).then(lap); } }); await K.wait(.4);
  } };

  /* The zookeeper from Jungle Madness: it is dusty in there. */
  const keeper = { name: 'The zookeeper', async play(K) {
    const A = K.actor('man-oops', K.high, 3); await K.out(A); const sneeze = async () => {
      for (let i = 0; i < 3; i++) { A.set('man-sniff', i); K.fx('hmm', .18, 1.1 + i * .12); await K.wait(i === 2 ? .42 : .3); }
      A.set('man-sneeze'); A.bump(2); K.word('Achoo!'); K.fx('blow', .4, 1.3); K.puff(); const S = K.actor('stache', K.high, 4, A.k), y = -690 * A.k; S.x = 20 * A.k; S.y = y;
      const top = -K.high * .92; await K.run(.5, (e, v) => { S.y = y + (top - y) * e; S.r = -28 * sin(v * 9); }); A.set('man-bare'); A.bump(1.6); await K.run(1.1, (e, v) => { S.x = 20 * A.k + sin(v * 4 * PI) * K.wide * .22; S.y = top + (y - top) * v * v; S.r = 20 * sin(v * 16); }); S.bye(); A.set('man-cheer'); A.bump(2); K.fx('boing', .2);
      for (let i = 0; i < 4; i++) { await K.wait(.65); A.bump(1.7); } A.set('man-look'); await K.wait(3); sneeze();
    }; sneeze(); await K.wait(.5);
  } };

  /* Inside the costume there is somebody in the same costume, and inside that … */
  const dolls = { name: 'One in one in one', async play(K) {
    const C = K.costume, sizes = [.94, .66, .42], n = sizes.length, spot = [-1, 1]; let y0 = -K.high * .35, x0 = 0;
    for (let i = 0; i < n; i++) {
      const A = K.actor(C + '-up', K.high * sizes[i], 4 + i), last = i === n - 1; A.set(C + '-up', 2); A.x = x0; A.y = y0; K.fx('pop', .34, 1 + i * .3); await K.run(.3, (e, v) => { A.x = x0 * (1 - v); A.y = y0 * (1 - v); A.lift = -4 * K.high * .22 * v * (1 - v); A.sx = A.sy = .5 + .5 * e; }); A.bump(2.4);
      if (last) { A.set(C + '-stand', 5); K.word('Hi!'); K.fx('squeak', .34); K.every(t => { const q = t * 1.5 % 1.4; A.lift = q < .5 ? -sin(q * 2 * PI) * K.high * .12 : 0; A.step = q < .5 ? 5 : t % 3.1 < .15 ? 1 : 4; }); return; }
      await K.wait(.14); K.fx('rip', .3, 1.15 + i * .25); for (let s = 0; s < 4; s++) { A.set(C + '-zip', s); await K.wait(.07); } await K.wait(.16); A.set(C + '-pile', 0); y0 = -K.high * sizes[i] * .3; x0 = A.x;
      K.wait(.08).then(() => { A.set(C + '-pile', 1); A.bump(2); const x1 = spot[i] * K.wide * .28; A.el.style.zIndex = 2; return K.run(.22, e => { A.x = x1 * e; }); });
    }
  } };

  /* Zonk hasn't noticed anything. */
  const zonk = { name: 'Zonk', async play(K) {
    const Z = K.img('cast/zonk', K.high * .8, 3); await K.out(Z, .15); K.fx('thump', .3); K.fx('zonk', .26); const B = K.actor('snot', K.high * .3, 4), bx = -Z.w * .02, by = -Z.h * .62; B.x = bx; B.y = by; let was = 0;
    K.every(t => { const q = t / 2.3 % 1, n = Math.floor(t / 2.3); Z.sy = 1 + .045 * sin(q * 2 * PI); Z.sx = 1 - .03 * sin(q * 2 * PI); const big = n % 3 === 2; let s = Math.max(.02, sin(q * PI)) * (big ? 1.25 : .7); if (big && q > .5) { if (was !== n) { was = n; K.fx('pop', .3, 1.2); Z.bump(2.4); K.word('Pop!'); } s = 0; } B.sx = B.sy = s; B.x = bx - B.w * .5 * s; B.y = by + B.h * .5 * s; if (q < .02 && n && n < 3) K.fx('zonk', .16); });
  } };

  /* Three chicks, one on top of the other. It goes well for a moment. */
  const chicks = { name: 'Three chicks', async play(K) {
    const hh = K.high * .47, up = hh * .66, L = [0, 1, 2].map(i => K.actor(i ? 'chick-up' : 'chick', hh, 3 + i)), put = (x, w) => L.forEach((A, i) => { A.x = x + w * i * i * hh * .12; A.y = -up * i; A.r = w * i * 9; }); K.fx('squeak', .3); L.forEach(A => { A.sx = A.sy = .4; });
    await K.run(.3, e => { L.forEach(A => { A.sx = A.sy = .4 + .6 * e; }); put(0, 0); }); K.snd('chase', .3); await K.run(1.15, (e, v) => put(sin(v * 9) * K.wide * .13 * v, sin(v * 15) * (.3 + 1.5 * v))); K.word('Eek!'); K.fx('aww', .22);
    const to = [0, -.34, .34].map(q => q * K.wide), from = L.map(A => [A.x, A.y, A.r]); L.forEach(A => A.set('chick')); await K.run(.42, (e, v) => L.forEach((A, i) => { const [x, y, r] = from[i]; A.x = x + (to[i] - x) * v; A.y = y * (1 - v * v); A.lift = -4 * hh * .3 * v * (1 - v) * i * .6; A.r = r + (i ? (i > 1 ? 360 : -360) - r : -r) * v; })); K.fx('thump', .28); L.forEach(A => { A.r = 0; A.lift = 0; A.bump(2.6); });
    K.every(t => L.forEach((A, i) => { const q = t * 1.15 + i * 2.1, x = sin(q) * K.wide * .36; A.face = Math.cos(q) > 0 ? 1 : -1; A.x = to[i] + (x - to[i]) * Math.min(1, t); A.y = (sin(q) * .04 - (i % 2) * .05) * K.high * Math.min(1, t); A.el.style.zIndex = 4 - (i % 2); }));
  } };

  /* Nobody! Or … */
  const ghost = { name: 'Nobody', async play(K) {
    K.fx('fall', .2); await K.wait(.75); K.word('Huh?'); K.fx('hmm', .3); await K.wait(.75); const A = K.actor('ghost', K.high * 1.02, 3); K.fx('ghost'); await K.run(.3, (e, v) => { A.sx = A.sy = .2 + .8 * (1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2)); A.y = -K.high * .06 * v; A.el.style.opacity = .25 + .67 * v; }); K.word('Boo!'); K.scare();
    K.every(t => { A.x = sin(t * 1.3) * K.wide * .08; A.y = -K.high * (.06 + .035 * sin(t * 2.4)); A.r = sin(t * 1.3) * 5; });
  } };

  /* Pop has been holding his breath in there. */
  const pop = { name: 'Pop', async play(K) {
    const P = K.img('pop', K.high * .8, 3); P.sx = P.sy = .3; K.fx('inflate', .3); await K.run(.7, (e, v) => { P.sx = (.3 + 1.05 * e) * (1 + .05 * sin(v * 40)); P.sy = (.3 + .92 * e) * (1 - .05 * sin(v * 40)); K.push(e); }); K.word('Pop!'); K.fx('pop', .44, .7); await K.wait(.35); K.fx('pfft'); await K.run(.75, (e, v) => { P.sx = 1.35 - .35 * e + .1 * sin(v * 30) * (1 - v); P.sy = 1.22 - .22 * e - .1 * sin(v * 30) * (1 - v); P.r = sin(v * 26) * 9 * (1 - v); P.lift = -abs(sin(v * 12)) * K.high * .1 * (1 - v); K.push(1 - e); }); P.r = P.lift = 0; P.bump(2);
    K.every(t => { const q = t % 2.6; P.sy = 1 + .02 * sin(t * 2.3); P.lift = q < .5 ? -sin(q * 2 * PI) * K.high * .1 : 0; });
  } };

  /* An animal from Jungle Madness, and it is busy. */
  const DOES = PdgInsideDoes = { dance: 'act-ballet', shower: 'act-shower', toilet: 'act-toilet', guitar: 'act-music', brush: 'act-brush', sleep: 'act-sleep', magic: 'act-magic', cook: 'act-cook', paint: 'act-paint', bike: 'act-bike', drink: 'act-slurp', read: 'act-read' };
  let who = [], does = [];
  const next = (list, all) => { if (!list.length) list.push(...shuffle(all.slice())); return list.pop(); };
  const animal = { name: 'An animal', animal: true, pick: () => next(who, ['hippo', 'gorilla', 'tiger', 'lion', 'monkey', 'panda', 'alligator', 'zebra', 'elephant', 'bear', 'rabbit', 'giraffe']) + '-' + next(does, Object.keys(DOES)), pics: n => [n],
    async play(K, n) { const A = K.actor(n, K.high * 1.02, 3), job = n.split('-')[1]; if (job !== 'magic') K.fx('zip'); await K.out(A); K.snd(DOES[job], .8); if (job === 'bike') K.every(t => { A.x = sin(t * 1.7) * K.wide * .1; }); if (['guitar', 'dance'].includes(job)) K.every(t => { A.lift = -abs(sin(t * 5)) * K.high * .035; }); } };

  return { gran, go, keeper, dolls, zonk, chicks, ghost, pop, animal, animal2: animal };
})(), PdgInsideSounds = ['chase'].concat(Object.values(PdgInsideDoes));

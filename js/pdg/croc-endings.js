'use strict';
/* ===================== THE FUNNY ENDINGS of Hungry Crocodile, new look (25 Dec 2026) =====================
   When the creature is on the last stone, one of these happens and it always gets home. The same 13 jokes as on the normal page, acted out again by
   this crocodile and the Pop Ding Go creatures. Each one takes about 3 seconds (the ride 4). Which one comes next: HcPile (js/games/hungry-crocodile.js), so all 13 come up
   before one comes back. A new entry here also needs its key in HC_ENDS there; it joins "The ending" under More choices by itself.
   { key, name, play(K) }. K = the toolkit in hungry-crocodile.js: C = the crocodile (mouth, chomp, eyes, look, move, squash, P(x, y) = a point on his drawing),
   F = the creature (go, home), at(ms, fn), run(ms, fn), act(picture, width, options) = something that moves (put, go), bits(...), bubble(...), fx / hc = sounds. */
const PdgCrocEnds = [
  { key: 'snap', name: 'Snap!', play(K) {   // he snaps at thin air: the creature jumps up and lands on his nose
    const { C, F, u, at } = K, nose = C.P(190, 262); C.mouth(1); C.tip = 4; C.eyes('open');
    at(330, () => { F.scared = 0; F.go(nose.x, nose.y, 760, { arc: u * 1.9, spin: 1 }, () => { K.fx('bounce'); C.squash(1.4); F.joy = 0; }); K.fx('boing'); });
    at(560, () => { C.tip = 0; C.chomp(); K.fx('chomp', .4); K.bits('star', K.last.x, K.last.y - u * .8, 5, { far: 1 }); });
    at(1180, () => { C.look = { x: nose.x, y: nose.y - u * .3 }; C.eyes('open'); });
    at(1500, () => { F.joy = 1; K.hc('giggle', .4); }); at(2150, () => { F.joy = 0; C.look = null; F.home(1050, { hops: 4 }); K.fx('boing'); });
    at(2350, () => { C.eyes('half'); C.tip = -5; K.fx('aww', .22); });
  } },
  { key: 'coconut', name: 'The coconut', play(K) {   // a coconut lands on his head
    const { C, F, u, at } = K, hit = C.P(690, 120), nut = K.act('coconut', 1.25).put({ x: hit.x, y: -u }); C.mouth(.9); K.fx('fall', .24);
    nut.go({ y: hit.y - u * .4, r: 200 }, 520, { ease: 'in' }, () => {
      K.fx('boing', .32); C.squash(6); C.chomp(); C.eyes('dizzy'); C.tip = -7; nut.go({ x: hit.x - u * 2.6, y: K.ys + u * .5, r: -300 }, 620, { arc: u * 1.6, ease: 'lin' }, () => { nut.bye(); pcDrops(K, hit.x - u * 2.6); });
      const p = C.P(830, 20); K.run(2500, t => { stars.forEach((s, i) => { const a = t * 15 + i * 2.09; s.put({ x: p.x + Math.cos(a) * u * 1.25, y: p.y + Math.sin(a) * u * .3, sx: 1 + Math.sin(a) * .25, sy: 1 + Math.sin(a) * .25, o: t > .92 ? 0 : 1 }); }); });
      const stars = [0, 1, 2].map(() => K.act(K.pic('star.webp'), .62)); K.run(2300, t => { C.rot = Math.sin(t * 17) * 3.5 * (1 - t); });
    });
    at(900, () => { F.home(1250); K.hc('giggle', .4); }); at(3150, () => { C.eyes('half'); C.tip = 0; });
  } },
  { key: 'ride', name: 'The ride', play(K) {   // the creature jumps on his head and he swims it home
    const { C, F, u, at } = K, a = C.P(430, 268), way = K.home.x + u * 1.1 - C.P(56, 0).x; C.tip = 0; C.mouth(0); C.tools(false);
    F.scared = 0; F.go(a.x, a.y, 460, { arc: u * 1.5 }, () => {
      C.squash(2); K.fx('bounce'); C.eyes('happy'); F.joy = 0; F.busy = true; const f0 = F.x, y0 = F.y;
      C.move(way, 0, 1500, 'io', 160); K.hc('splash', .4); K.fx('swim', .32); at(800, () => K.fx('swim', .3, 1.1));
      K.run(1500, t => { const e = K.EASE.io(t); C.dy = Math.sin(t * 19) * u * .09; F.x = f0 + way * e; F.y = y0 + C.dy - Math.abs(Math.sin(t * 19)) * u * .1; F.r = Math.sin(t * 19) * 8; if (Math.random() < .25) { const p = C.P(120, 500); K.bits('drop', p.x, K.ys, 1, { dx: 1, dy: -.8, ms: 500 }); } }, () => {
        C.dy = 0; F.home(480, { hops: 1, arc: u * .9 }); K.fx('boing'); C.eyes('open'); at(650, () => { C.move(0, 0, 1300); K.fx('swim', .26); }); at(2000, () => C.eyes('happy'));
      }, 160);
    });
  } },
  { key: 'sneeze', name: 'Achoo!', play(K) {   // he sneezes the creature all the way home
    const { C, F, u, at } = K, x = C.x - u * 2.5, y = K.ys - u * 1.6, b = K.bubble('Ah… ah…', x, y); C.mouth(.35); C.eyes('half'); K.hc('sneeze-a', .5);
    K.run(900, t => { C.tip = 9 * t + Math.sin(t * 22) * 2; }); at(950, () => {
      b.bye(); const a = K.bubble('ACHOO!', x - u * .3, y, true); at(1300, a.bye); C.tip = -9; C.mouth(1); C.eyes('happy'); C.squash(4); K.hc('sneeze-b', .5); const m = K.mouth(); K.bits('puff', m.x, m.y, 14, { dx: -4.4, dy: 0, gap: 22, ms: 800 });
      at(70, () => { K.hc('whoosh', .4); F.home(1200, { hops: 1, arc: u * .4, spin: -3 }); });
    });
    at(1500, () => { C.mouth(0); C.tip = 0; }); at(2000, () => C.eyes('open'));
  } },
  { key: 'pelican', name: 'The pelican', play(K) {   // a pelican carries it home in its beak
    const { C, F, u, at } = K, w = 4.4, wing = h('div', { class: 'pc-wing' }, K.svg('wing')), P = K.act(h('div', { class: 'pc-pel' }, K.svg('pelican'), wing), w, { layer: K.back, ax: 23, ay: 50 }), front = K.act('pouch', w, { ax: 23, ay: 50 }), go = (x, y, ms, o, d) => { P.go({ x, y }, ms, o, d); front.go({ x, y }, ms, o); }, top = K.last.y - u * .75;
    [P, front].forEach(a => a.put({ x: K.W + u * 1.5, y: u * 1.6 })); C.mouth(.8); C.look = P; K.fx('flap', .36); at(620, () => K.fx('flap', .36));
    go(K.last.x, top, 950, { ease: 'out' }, () => {
      K.hc('squawk', .4); F.scared = 0; F.busy = true; F.sx = F.sy = .85; at(60, () => { C.chomp(); K.fx('chomp', .4); C.move(-u * .35, 0, 140, 'out'); at(420, () => { C.move(0, 0, 400); C.eyes('half'); C.tip = 7; }); });
      go(K.home.x, K.home.y - u * 1.5, 1350, { bob: u * .16, bobs: 2.5 }, () => { F.busy = false; F.sx = F.sy = 1; F.own = null; F.go(K.home.x, K.home.y, 300, { ease: 'in' }, () => { F.joy = 1; }); K.hc('squawk', .34, 1.1); go(-u * 3.4, u * .6, 850, { ease: 'in' }); }); K.fx('flap', .3); at(700, () => K.fx('flap', .3));
      K.run(1350, () => { if (F.busy) { F.x = P.x; F.y = P.y + u * .2; F.r = Math.sin(F.t * 9) * 5; } });
    }); at(3300, () => { C.look = null; C.eyes('open'); C.tip = 0; });
  } },
  { key: 'turtle', name: 'The turtle taxi', play(K) {   // a taxi comes up out of the water
    const { C, F, u, at } = K, x = K.last.x - u * 1.9, w = 3.2, sign = h('div', { class: 'pc-taxi' }, K.svg('taxi'), h('b', null, 'TAXI')), T = K.act(h('div', { class: 'pc-tur' }, h('img', { src: 'pics/pdg/race/turtle.svg', alt: '' }), sign), w, { layer: K.water, ay: 100 }).put({ x, y: K.bed + u * 2.6 }), y = K.bed - u * .02;
    C.mouth(.7); C.look = T; pcDrops(K, x); K.hc('splash', .42); T.go({ y }, 480, { ease: 'back' }); at(520, () => K.hc('honk', .32)); const seat = () => T.y - u * 1.18;
    at(760, () => { F.scared = 0; F.go(x + u * .1, seat(), 420, { arc: u * .9 }, () => {
      K.fx('bounce'); F.busy = true; K.hc('honk', .32, 1.1); const to = K.home.x + u * 1.75; T.go({ x: to }, 1500, { bob: u * .07, bobs: 3 }, () => { F.home(400, { hops: 1, arc: u * .7 }); K.hc('honk', .28, 1.2); T.go({ y: K.bed + u * 2.6 }, 520, { ease: 'in', wait: 500 }); });
      K.run(1500, () => { if (F.busy) { F.x = T.x + u * .1; F.y = seat() + Math.sin(F.t * 12) * u * .04; F.r = Math.sin(F.t * 9) * 5; } }); K.fx('swim', .24);
      C.chomp(); K.fx('chomp', .3); at(500, () => { C.look = null; C.eyes('half'); });
    }); });
  } },
  { key: 'tickle', name: 'The feather', play(K) {   // a feather on his nose: he can't stop laughing
    const { C, F, u, at } = K, n = C.P(120, 300), f = K.act('feather', .62, { ax: 50, ay: 96 }).put({ x: F.x + u * .1, y: F.y - u * .75, r: 20, sy: 0 }); F.scared = 0; C.mouth(.15); f.go({ sy: 1 }, 200, { ease: 'back' }); K.fx('swish');
    K.run(950, t => { f.put({ x: F.x + u * .1, y: F.y - u * .75, r: 34 + Math.sin(t * 38) * 16 }); C.look = n; C.tip = Math.sin(t * 26) * 2.5; C.sq = Math.sin(t * 40) * .012; }, () => {
      C.tip = 0; C.look = null; C.mouth(.45); C.eyes('happy'); C.giggle = 1; C.squash(3); K.hc('laugh', .5); f.go({ y: K.ys + u * 1.4, x: F.x - u * 1.2, r: -120, o: 0 }, 900, { ease: 'lin' }, f.bye); K.run(1900, t => { C.dy = -Math.abs(Math.sin(t * 22)) * u * .16; });
    }, 180); at(300, () => K.fx('tickle')); at(1450, () => { F.home(1250); K.hc('giggle', .36); }); at(3250, () => { C.giggle = 0; C.dy = 0; C.mouth(0); });
  } },
  { key: 'umbrella', name: 'The umbrella', play(K) {   // it floats home under an umbrella
    const { C, F, u, at } = K, U = K.act('umbrella', 2, { ax: 50, ay: 74 }), x0 = F.x, y0 = F.y, hand = () => U.put({ x: F.x + u * .12, y: F.y - u * .95, r: F.r }); U.put({ x: F.x + u * .12, y: F.y - u * .95, sx: .1, sy: .7 }); C.mouth(.8); K.hc('umbrella', .42); U.go({ sx: 1, sy: 1 }, 260, { ease: 'back' }); F.scared = 0; F.busy = true;
    at(420, () => { C.chomp(); K.fx('chomp', .36); K.fx('breeze', .2); C.eyes('open'); });
    K.run(2500, t => { const e = K.EASE.io(t), up = Math.sin(Math.PI * Math.min(1, t * 1.02)); F.x = x0 + (K.home.x - x0) * e; F.y = y0 + (K.home.y - y0) * e - u * .6 * Math.pow(up, .7) + Math.sin(t * 15) * u * .12; F.r = Math.sin(t * 12) * 9; hand(); C.tip = 8 * up; }, () => { F.busy = false; F.r = 0; F.joy = 1; K.fx('boing', .2, 1.2); U.go({ x: K.home.x - u * 3, y: u * 2, r: -50, o: 0 }, 700, { ease: 'in' }, U.bye); C.eyes('half'); C.tip = 0; }, 330);
  } },
  { key: 'brush', name: 'The toothbrush', play(K) {   // clean teeth!
    const { C, F, u, at } = K, B = K.act('brush', 2.9, { ax: 17, ay: 50 }), spot = d => { const p = C.P(330 + d * 170, 424); B.put({ x: p.x, y: p.y, sx: -1, r: -7 + d * 4 }); }; F.scared = 0; F.busy = true; C.mouth(.42); C.tools(false); C.eyes('open'); C.look = B; spot(-1); K.hc('scrub', .42);
    K.run(1450, t => { const d = Math.sin(t * 34); spot(d); F.r = d * 6; F.x = K.last.x + d * u * .1; C.tip = Math.abs(d) * 1.5; if (Math.random() < .32) { const p = C.P(200 + Math.random() * 480, 440); K.bits('bubble', p.x, p.y, 1, { far: .7, ms: 900 }); } }, () => {
      B.bye(); F.busy = false; F.r = 0; C.look = null; C.eyes('happy'); C.mouth(.16); C.tip = 3; C.squash(2); K.hc('sparkle', .42); [180, 340, 520, 660].forEach((x, i) => at(i * 110, () => { const p = C.P(x, 430); K.bits('star', p.x, p.y, 1, { far: .15, ms: 700 }); })); K.run(500, t => { C.ar = -58 * K.EASE.back(t); });
    }); at(2050, () => { F.home(1200); K.fx('boing', .22); });
  } },
  { key: 'dinner', name: 'Dinner time!', play(K) {   // Mummy Crocodile has cooked
    const { C, F, u, at } = K, x = K.home.x + u * 2.5, w = 2.75, M = K.act(h('div', { class: 'pc-mum' }, K.svg('mum'), K.svg('pot')), w, { layer: K.water, ay: 100 }).put({ x, y: K.bed + u * 3.4 }); C.mouth(.9); pcDrops(K, x); K.hc('splash', .36); M.go({ y: K.bed + u * .62 }, 520, { ease: 'back' }); at(380, () => K.hc('bell', .36));
    let b; at(560, () => { b = K.bubble('Dinner time!', x + u * 2.75, K.ys - u * 1.65); K.hc('dinner', .55); K.run(900, t => { M.put({ r: Math.sin(t * 25) * 4 }); }, () => M.put({ r: 0 })); C.look = M; C.eyes('open'); C.mouth(0); });
    at(1250, () => { C.eyes('shy'); C.tools(false); C.tip = -6; C.squash(1.5); F.scared = 0; F.joy = 1; }); at(1950, () => { b.bye(); C.look = null; C.move(K.W - C.P(-120, 0).x, u * .3, 1500, 'in'); K.fx('swim', .28); K.run(1500, t => { C.rot = Math.sin(t * 20) * 2; }); });
    at(2350, () => M.go({ y: K.bed + u * 3.6 }, 700, { ease: 'in' })); at(2900, () => { F.joy = 0; F.home(1100); K.fx('boing', .2); });
  } },
  { key: 'hiccup', name: 'Hiccups', play(K) {   // a frog hops into his tummy
    const { C, F, u, at } = K, frog = n => K.pic(n + '.webp'), x = K.last.x - u * 2.4, R = K.act(frog('frog'), 1.15, { ay: 100 }).put({ x, y: K.ys - u * .1, sx: 0, sy: 0 }); K.fx('ribbit'); R.go({ sx: 1, sy: 1 }, 220, { ease: 'back' }); C.mouth(1); C.look = R; let inside;
    at(480, () => { const m = K.mouth(); K.fx('bounce', .25); R.go({ x: m.x + u * .6, y: m.y + u * .35 }, 560, { arc: u * 1.9, ease: 'lin' }, () => { R.bye(); C.chomp(); C.look = null; K.hc('gulp', .45); C.squash(2.6); at(120, () => { inside = K.swallow(frog('frog'), 4, 230); }); }); });
    [1500, 2100, 2700].forEach((t, i) => at(t, () => { K.hc('hic', .5, 1 + i * .06); C.squash(-4.5); C.mouth(.34); C.eyes('open'); at(150, () => C.mouth(0)); const p = C.P(90, 400); K.bits('bubble', p.x, p.y, 3, { dx: -1.1, dy: -1.3, gap: 60, ms: 1000 });
      const e = [...C.food.children].filter(y => y !== inside).pop(); if (e) { const g = K.act(K.tile(e.textContent), .8).put({ x: p.x, y: p.y }); e.remove(); C.full--; g.go({ x: p.x - u * (1.6 + i * .8), y: K.ys + u * .4, r: -400, o: 1 }, 640, { arc: u * 1.3, ease: 'lin' }, () => { g.bye(); pcDrops(K, p.x - u * (1.6 + i * .8), 3); }); } }));
    at(1750, () => { F.home(1300); K.hc('giggle', .36); });
    at(3200, () => { if (inside) { inside.remove(); C.full--; } C.mouth(.9); const p = K.mouth(), G = K.act(frog('frog-open'), 1.15, { ay: 100 }).put({ x: p.x, y: p.y + u * .3, sx: -1 }); K.fx('ribbit'); C.look = G; G.go({ x: p.x - u * 3.2, y: K.ys + u * .3 }, 640, { arc: u * 1.4, ease: 'lin' }, () => { pcDrops(K, G.x); K.fx('splash', .26); G.bye(); C.mouth(0); C.look = null; C.eyes('happy'); }); });
  } },
  { key: 'cake', name: 'The birthday cake', play(K) {   // happy birthday, crocodile
    const { C, F, u, at } = K, flame = K.svg('candle', 'pc-flame'), A = K.act(h('div', { class: 'pc-cake' }, flame, K.svg('cake')), 1.6, { ay: 100 }).put({ x: F.x - u * .1, y: F.y - u * 1.3, sx: .1, sy: .1 }), wick = () => ({ x: A.x, y: A.y - u * 1.5 }); F.scared = 0; A.go({ sx: 1, sy: 1 }, 260, { ease: 'back' }); K.fx('magic', .22); C.mouth(0); C.look = A; C.tools(false); at(300, () => { C.squash(2); C.eyes('open'); });
    at(800, () => { C.tip = 8; K.fx('breath', .24, 1.3); }); at(1150, () => { C.tip = -2; C.mouth(.22); K.hc('puff', .45); const p = C.P(80, 400); K.bits('puff', p.x, p.y, 8, { dx: -1.1, dy: -2.1, gap: 30, ms: 600 }); at(220, () => { flame.remove(); const q = wick(); K.bits('puff', q.x, q.y, 3, { dx: 0, dy: -.9, gap: 120, ms: 900 }); }); });
    at(1500, () => { K.hc('party', .42); C.eyes('happy'); const p = C.P(420, 60); K.bits('confetti', p.x, p.y, 34, { far: 3.2, ms: 1500, gap: 6 }); C.mouth(1); C.look = null; const m = K.mouth(); A.go({ x: m.x + u * .3, y: m.y + u * .5, r: -20 }, 480, { arc: u * .5, wait: 350 }, () => { A.bye(); C.chomp(); K.fx('chomp', .34); at(120, () => { K.swallow(K.svg('cake'), 7, 230); K.hc('gulp', .35); }); }); });
    at(1700, () => { F.home(1250); });
  } },
  { key: 'hippo', name: 'The hippo', play(K) {   // a hippo trampoline
    const { C, F, u, at } = K, x = K.last.x - u * .75, w = 2.9, H = K.act('hippo', w, { layer: K.water, ay: 100 }).put({ x, y: K.bed + u * 3.4 }), up = K.bed + u * .5, head = () => H.y - w * u * .82; K.bits('bubble', x, K.ys, 8, { dx: 0, dy: -.8, gap: 60, w: 1.6, ms: 800 }); K.hc('bubbles', .34); C.mouth(.7); F.scared = 0;
    const sq = () => K.run(280, t => H.put({ sy: 1 - .16 * Math.sin(Math.PI * t), sx: 1 + .08 * Math.sin(Math.PI * t) })), jump = (arc, r) => { sq(); K.hc('boing', .4, r); C.eyes('open'); };
    at(620, () => { K.hc('splash', .42); pcDrops(K, x, 9); H.go({ y: up }, 420, { ease: 'back' }); F.go(x, up - w * u * .82, 420, { ease: 'out', arc: u * .3 }); C.mouth(.2); });
    at(1080, () => { jump(1, 1); F.go(x, head(), 620, { arc: u * 1 }); }); at(1720, () => { jump(1.6, 1.1); F.go(x, head(), 720, { arc: u * 1.7, spin: 1 }); C.mouth(.5); }); at(2460, () => { jump(2, 1.2); K.hc('whoosh', .3); F.home(1150, { hops: 1, arc: u * 2, spin: -2 }); C.eyes('happy'); C.mouth(.2); });
    at(3000, () => H.go({ y: K.bed + u * 3.6 }, 650, { ease: 'in' }));
  } }
];
/** Water flies up at x. */
function pcDrops(K, x, n) { const s = K.act('splash', 1.9, { ay: 100 }).put({ x, y: K.ys + K.u * .12, sx: .5, sy: .1 }); s.go({ sx: 1, sy: 1 }, 150, { ease: 'out' }, () => s.go({ sy: 0, sx: 1.15 }, 260, { ease: 'in' }, s.bye)); K.bits('drop', x, K.ys, n || 6, { dy: -1.4, dx: 0, w: 1.6, ms: 600 }); }

'use strict';
/* ===================== TEAM LETTERS, new look: how a balloon goes, and where they land (25 Dec 2026) =====================
   Two lists for js/pdg/team-letters.js. A new entry joins the surprise mix, and its list under More choices, by itself.
   PdgSky.POP  = what happens to a balloon after a wrong letter: { key, name, pick, play(K) }. pick = which balloon: 'top', 'side' or nothing.
     play() brings somebody in and calls K.bang() when the balloon goes (bang(true) = without a bang: somebody has taken it). About 1 second until then.
     K: v = one unit (a balloon is about 1 wide), W, H = the window, from = 1 or -1 (the side they come from: 1 = right), p() = where the balloon is now,
     b = the balloon (b.puff = how much bigger it is), take() = the balloon comes off its string and can be moved by hand, act(), run(), at(), bits(), fx(), svg(), pic(), crew (who sits in the basket).
   PdgSky.LAND = where the basket comes down when all the balloons are gone (whole class): { key, name, high, set(K), play(K) }. high = how far above the grass
     they land. set() = put it on the grass before they fall (ms = how long they fall), play() = they hit it. Nobody is ever hurt.
     K: v, W, H, g = where the grass is, mid = the middle, crew = who sits in the basket ({ el, x, y, r, sx, sy, go() }), prop() = something on the grass, act() … as above.
   Drawings: tools/draw_sky.py (pics/pdg/sky/), and some from climb/, race/ and croc/. */
const PdgSky = (() => {
  const S = PdgShow, lerp = (a, b, t) => a + (b - a) * t;
  const POP = [
    { key: 'clip', name: 'Clip, the pink unicorn', pick: 'side', play(K) {   // she gallops across the sky and never looks where she is going
      const { v, from: f } = K, w = v * 2.7, h = w / 1.09, a = K.act(S.img('clip-run'), 2.7).put({ x: K.W / 2 + f * (K.W / 2 + w), y: K.p().y, sx: f }), x0 = a.x; let t0 = 0; K.fx('clip');   // the tip of her horn is at 20% / 1% of the picture
      const horn = () => { const p = K.p(); return { x: p.x + f * w * .3, y: p.y + h * .44 }; }, step = t => { t0 += .35; a.r = f * Math.sin(t0) * 7; };
      K.run(680, t => { const q = horn(); step(); a.put({ x: lerp(x0, q.x, t), y: q.y - Math.abs(Math.sin(t * 9)) * v * .22 * (1 - t) }); }, () => { K.bang(); const x1 = a.x, y1 = a.y; K.run(620, t => { step(); a.put({ x: x1 - f * t * (K.W + w), y: y1 - Math.abs(Math.sin(t * 9)) * v * .3 }); }, a.bye); });
    } },
    { key: 'gull', name: 'The seagull', pick: 'side', play(K) {   // peck, and off with the rag
      const { v, from: f } = K, a = K.act('climb/gull', 1.9).put({ x: K.W / 2 + f * (K.W / 2 + v * 1.4), y: -v, sx: -f }), x0 = a.x, y0 = a.y; K.fx('flap'); let p = K.p(); const near = 1.35, tip = .92;
      K.run(480, t => { p = K.p(); const e = 1 - (1 - t) * (1 - t); a.put({ x: lerp(x0, p.x + f * v * near * 1.25, e), y: lerp(y0, p.y - v * .15, e), r: f * Math.sin(t * 20) * 5 }); }, () => {
        K.run(170, t => { p = K.p(); a.put({ x: p.x + f * v * lerp(near * 1.25, 1.85, t), y: p.y - v * .15, r: f * 12 * t }); }, () => K.run(80, t => a.put({ x: p.x + f * v * lerp(1.85, tip, t), y: p.y - v * .1, r: f * (12 - 20 * t) }), () => {
          K.bang(); K.fx('flap'); const rag = K.act(K.rag(), .7), x1 = a.x, y1 = a.y; K.run(800, t => { a.put({ x: x1 + f * t * t * (K.W + v * 3), y: y1 - Math.sin(t * 1.9) * v * 3, r: f * -14, sx: f }); rag.put({ x: a.x + f * v * 1.05, y: a.y + v * .35, r: 30 + Math.sin(t * 30) * 20 }); }, () => { a.bye(); rag.bye(); });
        })); });
    } },
    { key: 'frog', name: 'The frog', pick: 'side', play(K) {   // he swallows it, blows up, and floats away like a balloon himself
      const { v, from: f } = K, cloud = K.act('climb/cloud', 2.6), a = K.act(S.img('frog'), 1.9), img = a.el.firstChild; let y = K.p().y + v * .6; const x0 = K.W / 2 + f * (K.W / 2 + v * 2), x1 = K.W / 2 + f * (K.W / 2 - v * .75), set = (x, dy) => { a.put({ x, y: y + (dy || 0), sx: -f }); cloud.put({ x, y: y + v * 1.25 }); }; set(x0);
      const m = () => ({ x: a.x - f * v * .3, y: a.y - v * .15 }), line = K.line(); K.fx('ribbit');
      K.run(330, t => set(lerp(x0, x1, 1 - (1 - t) * (1 - t))), () => K.at(110, () => { img.src = 'pics/pdg/frog-open.webp'; K.fx('tongue'); const tongue = (p, q) => { const r = m(); line.set(r, { x: lerp(r.x, p.x, q), y: lerp(r.y, p.y, q) }, v * .3); };
        K.run(120, t => tongue(K.p(), t), () => { const b = K.take(), q = { x: b.x, y: b.y }; K.bang(true); K.run(210, t => { const r = m(), e = t * t; b.put({ x: lerp(q.x, r.x, e), y: lerp(q.y, r.y, e), sx: 1 - .7 * e, sy: 1 - .7 * e }); line.set(r, b, v * .3); }, () => {
          b.bye(); line.bye(); img.src = 'pics/pdg/frog.webp'; K.fx('inflate', .26, 1.4); const y1 = a.y;
          K.run(380, t => { const s = 1 + .7 * t + Math.sin(t * 22) * .05; a.put({ sx: -f * s, sy: s * .96 }); }, () => { K.fx('burp', .26); K.run(1000, t => { a.put({ y: y1 - t * t * (y1 + v * 4), x: x1 + Math.sin(t * 7) * v * .3, r: Math.sin(t * 9) * 12 }); cloud.put({ x: lerp(x1, x0, t) }); }, () => { a.bye(); cloud.bye(); }); });
        }); }); }));
    } },
    { key: 'leak', name: 'It flies away', play(K) {   // pffffrrrt: round and round, smaller and smaller
      const { v, from: f } = K, b0 = K.b; K.run(300, t => { b0.puff = Math.sin(t * 40) * .06; }, () => {
        const b = K.take(), x0 = b.x, y0 = b.y; K.bang(true); K.fx('pfft'); let px0 = x0, py0 = y0;
        K.run(1150, t => { const a = t * 13, r = v * (1.5 + Math.sin(t * 5)) * Math.min(1, t * 4), x = clamp(x0 - f * v * 1.4 * t + Math.cos(a) * r * f, v * .4, K.W - v * .4), y = Math.max(v * .5, y0 + Math.sin(a) * r * .8 - v * .8 * t), s = 1 - .82 * t; b.put({ x, y, sx: s, sy: s, r: Math.atan2(y - py0, x - px0) * 57.3 + 90 }); if (Math.random() < .3) K.bits('puff', x, y, 1, { far: .3, ms: 300, k: .5 }); px0 = x; py0 = y; }, () => {
          b.bye(); const rag = K.act(K.rag(), .7).put({ x: px0, y: py0 }); K.run(800, t => rag.put({ x: px0 + Math.sin(t * 9) * v * .4, y: py0 + t * t * K.H, r: Math.sin(t * 9) * 40 }), rag.bye);
        });
      });
    } },
    { key: 'sheep', name: 'The sheep', pick: 'top', play(K) {   // boing, boing … bang
      const { v, from: f } = K, h = v * 1.55, a = K.act('climb/sheep', 2).put({ x: K.p().x, y: -v * 2, sx: f }), b = K.b, stand = () => K.p().y - v * .55 - h / 2; let y0 = a.y;
      const drop = (from, ms, cb) => K.run(ms, t => a.put({ x: K.p().x, y: lerp(from, stand(), t * t), r: Math.sin(t * 3) * 5 }), cb), hop = (up, ms, cb) => { K.fx('boing', .2); K.run(ms, t => { b.puff = -.22 * Math.max(0, 1 - t * 3); a.put({ x: K.p().x, y: stand() + v * .2 * Math.max(0, 1 - t * 3) - up * 4 * t * (1 - t), r: f * 8 * Math.sin(t * 6.3) }); }, cb); };
      drop(y0, 300, () => hop(v * .9, 330, () => hop(v * 1.3, 400, () => { b.puff = 0; K.bang(); const y1 = a.y; K.run(260, t => a.put({ y: y1 + Math.sin(t * 40) * v * .03, sx: f * (1 + .06 * t), sy: 1 + .12 * t }), () => { K.fx('fall', .2, 1.3); K.run(560, t => a.put({ y: y1 + t * t * (K.H + v * 2), r: f * 200 * t }), a.bye); }); })));
    } },
    { key: 'cactus', name: 'The cactus', pick: 'side', play(K) {   // he only wants a hug
      const { v, from: f } = K, own = h('img', { src: 'pics/pdg/sky/balloon-5.svg', alt: '', class: 'tl-own' }), a = K.act(h('div', { class: 'tl-cactus' }, own, h('i'), K.svg('sky/cactus')), 1.55).put({ x: K.W / 2 + f * (K.W / 2 + v * 1.2), y: K.p().y + v * .1 }), x0 = a.x; let heart = null;
      K.at(180, () => { heart = K.act(K.heart(), .62).put({ x: a.x, y: a.y - v * .9, sx: .1, sy: .1 }); heart.go({ sx: 1, sy: 1 }, 220, { ease: 'back' }); K.fx('hmm', .26, 1.2); });
      K.run(860, t => { const p = K.p(), e = t < .7 ? t * .8 : .56 + (t - .7) * 1.47; a.put({ x: lerp(x0, p.x + f * v * .92, Math.min(1, e)), y: p.y + v * .15 + Math.sin(t * 9) * v * .06, r: f * -7 * t }); if (heart) heart.put({ x: a.x - f * v * .75, y: a.y - v * 1.05 }); }, () => {
        K.bang(); if (heart) heart.go({ y: heart.y + v * 3, r: 90, o: 0 }, 500, { ease: 'in' }, heart.bye); const x1 = a.x, y1 = a.y; K.run(1000, t => a.put({ x: x1 + f * Math.max(0, t - .3) * (K.W + v * 2), y: y1 + Math.sin(t * 6) * v * .1, r: f * 10 * Math.min(1, t * 4) }), a.bye); });
    } },
    { key: 'ufo', name: 'The UFO', pick: 'top', play(K) {
      const { v, from: f } = K, beam = K.act('race/beam', 1.7, { ay: 0 }).put({ sy: 0 }), a = K.act(S.img('ufo'), 2.5).put({ x: K.W / 2 + f * (K.W / 2 + v * 2), y: v * .4 }), x0 = a.x, high = () => Math.max(v * .85, K.p().y - v * 2.3); K.fx('ufo');
      const put = (x, y) => { a.put({ x, y }); beam.put({ x, y: y + v * .45 }); };
      K.run(430, t => { const e = 1 - (1 - t) * (1 - t); put(lerp(x0, K.p().x, e), lerp(v * .3, high(), e) + Math.sin(t * 9) * v * .1); }, () => K.run(200, t => { put(K.p().x, high()); beam.put({ sy: t }); }, () => {
        const b = K.take(), y0 = b.y, y1 = a.y; K.bang(true); K.run(420, t => b.put({ y: lerp(y0, y1 + v * .3, t * t), sx: 1 - .75 * t * t, sy: 1 - .75 * t * t, r: Math.sin(t * 24) * 14 }), () => { b.bye(); beam.bye(); K.run(420, t => a.put({ x: a.x, y: y1 - t * t * (y1 + v * 3), r: Math.sin(t * 12) * 10 }), a.bye); });
      }));
    } },
    { key: 'blow', name: 'Too much air', pick: 'top', play(K) {   // somebody in the basket blows and blows
      const b = K.b, who = K.crew[rnd(K.crew.length)]; K.fx('inflate', .3); who.puff = 1; K.run(880, t => { b.puff = 1.15 * t * t * (3 - 2 * t) + (t > .7 ? Math.sin(t * 90) * .05 : 0); who.blow = 1 + .2 * Math.abs(Math.sin(t * 14)); }, () => { who.puff = 0; who.blow = 1; b.puff = 0; K.bang(); });
    } }
  ];

  const LAND = [
    { key: 'hay', name: 'The haystack', high: 0, set(K) { this.p = K.prop('sky/hay', 4.8, K.mid, .5, true); }, play(K) {
      const { v, g, mid, crew } = K, p = this.p, hats = []; K.fx('thump'); K.fx('swish'); K.bits('straw', mid, g - v * 1.7, 14, { far: 2.6, w: 2.6, ms: 900 }); K.run(600, t => p.put({ sy: 1 - .3 * Math.exp(-t * 5) * Math.cos(t * 17), sx: 1 + .16 * Math.exp(-t * 5) * Math.cos(t * 17) }));
      crew.forEach(a => a.go({ x: mid + a.i * v * .95, y: g - v * .1, r: 0 }, 130, { ease: 'in' }));
      crew.forEach((a, n) => K.at(620 + n * 190, () => { const hat = h('img', { src: 'pics/pdg/race/straw-hat.svg', alt: '', class: 'tl-hat' }); a.el.append(hat); hats.push(hat); K.fx('boing', .2, 1 + n * .15); a.go({ y: g - v * (a.i ? 1.22 : 1.85) }, 330, { arc: v * .7, ease: 'out' }, () => { a.joy = 1; }); K.bits('straw', a.x, g - v * 1.9, 4, { far: 1.2, ms: 600 }); }));
    } },
    { key: 'mud', name: 'The mud', high: 0, set(K) { this.p = K.prop('sky/mud', 5, K.mid, .55, true); }, play(K) {
      const { v, g, mid, crew } = K, p = this.p; K.fx('splat'); K.bits('mud', mid, g - v * .7, 16, { far: 3, w: 2.8, dy: -1.6, ms: 850 }); K.run(500, t => p.put({ sy: 1 + .35 * Math.exp(-t * 5) * Math.cos(t * 15) }));
      crew.forEach(a => a.go({ x: mid + a.i * v * 1.15, y: g - v * (a.i ? .2 : .34), r: a.i * 7 }, 120, { ease: 'in' }, () => a.el.append(h('img', { src: 'pics/pdg/sky/mud-hat.svg', alt: '', class: 'tl-hat mud' }))));
      const pig = K.act('race/pig', 2.7).put({ x: mid + v * (K.W > v * 6 ? 1.9 : 1.2), y: g + v * 1.4, sx: -1 }); K.at(650, () => { K.fx('pig'); pig.go({ y: g - v * 1.2 }, 260, { ease: 'back' }, () => { K.run(1600, t => pig.put({ r: Math.sin(t * 24) * 5 })); }); }); K.at(1150, () => crew.forEach(a => { a.joy = 1; }));
    } },
    { key: 'pudding', name: 'The giant pudding', high: 2.45, set(K) { this.p = K.prop('sky/pudding', 4.5, K.mid, .28); }, play(K) {
      const { v, g, mid, crew } = K, p = this.p, top = g - v * 2.16; let q = 0; const wob = k => { q = k; }; K.run(3200, t => { q *= .985; p.put({ sx: 1 + .13 * q * Math.cos(t * 62), sy: 1 - .17 * q * Math.cos(t * 62), r: 2 * q * Math.sin(t * 31) }); });
      const hop = (n, up, ms) => { K.fx('boing', .24, 1 - n * .1); wob(1 - n * .25); crew.forEach(a => a.go({ x: mid + a.i * v * .92, y: top, r: 0 }, ms, { arc: up * v * (1 + .15 * a.i), spin: n ? 0 : a.i || 1 }, a.i === 0 ? () => { if (n < 2) hop(n + 1, [0, 1.3, .6][n + 1], [0, 480, 330][n + 1]); else { K.fx('melt', .3); wob(.5); crew.forEach(x => { x.joy = 1; }); } } : null)); }; hop(0, 2.2, 640);
    } },
    { key: 'pond', name: 'The pond', high: 0, set(K) { this.p = K.prop('sky/pond', 5.2, K.mid, .62, true); }, play(K) {
      const { v, g, mid, crew } = K; K.fx('splash'); const s = K.act('croc/splash', 4.2, { ay: 100, layer: K.over }).put({ x: mid, y: g + v * .1, sy: .1 }); s.go({ sy: 1 }, 150, { ease: 'out' }, () => s.go({ sy: 0 }, 260, { ease: 'in' }, s.bye)); K.bits('drop', mid, g - v, 14, { far: 3, w: 2.6, dy: -1.8, ms: 850 });
      crew.forEach(a => a.go({ x: mid + a.i * v * 1.3, y: g + v * .55, r: 0 }, 110, { ease: 'in' }, () => { a.el.style.visibility = 'hidden'; }));
      crew.forEach((a, n) => K.at(560 + n * 170, () => { K.fx('bubble', .3, 1 + n * .12); a.el.style.visibility = ''; a.go({ y: g - v * (a.i ? .24 : .46) }, 300, { ease: 'back' }, () => { a.joy = .5; const ring = K.act('climb/ring', 1.5, { layer: K.over }).put({ sx: .2, sy: .2 }); ring.go({ sx: 1, sy: 1 }, 180, { ease: 'back' }); K.run(6000, () => ring.put({ x: a.px, y: a.py - v * .28 })); }); }));
    } },
    { key: 'sheep', name: 'The sheep', high: 1.3, set(K) { this.p = [-1, 0, 1].map(i => K.prop('climb/sheep', 1.75, K.mid + i * K.v * Math.min(1.7, K.W / K.v * .3), i ? .1 : .32).put({ sx: i || 1 })); }, play(K) {
      const { v, g, crew } = K, on = i => { const p = this.p[i]; return { x: p.x, y: g - v * (i === 1 ? .74 : .96) }; }, dent = i => { const p = this.p[i], s = Math.sign(p.sx); K.run(380, t => p.put({ sx: s * (1 + .2 * Math.exp(-t * 4) * Math.cos(t * 16)), sy: 1 - .3 * Math.exp(-t * 4) * Math.cos(t * 16) })); };
      crew.forEach((a, n) => { let k = 0; const go = () => { const i = (n + k) % crew.length, j = crew.length < 3 ? i * 2 : i; a.go(Object.assign({ r: 0 }, on(j)), 420 - k * 25, { arc: v * [2.1, 1.7, 1.3, .8][k], spin: k === 1 ? 1 : 0 }, () => { if (a.n === 0 || k === 3) K.fx('boing', .2, .9 + k * .12); dent(j); if (++k < 4) go(); else a.joy = .6; }); }; go(); }); K.fx('boing', .26, .85); [0, 1, 2].forEach(dent);
    } },
    { key: 'clop', name: 'Clop, the blue unicorn', high: 1.45, set(K, ms) {   // slow, cool, never worried: and he is always there in time
      const p = this.p = K.prop(S.img('cast/clop'), 3.1, K.W + K.v * 2.4, .1), x0 = p.x; K.at(ms * .35, () => K.fx('clop', .4)); K.run(ms, t => p.put({ x: lerp(x0, K.mid, 1 - (1 - t) * (1 - t)), r: Math.sin(t * 16) * 2.5 }));
    }, play(K) {
      const { v, g, mid, crew } = K, p = this.p, seat = n => ({ x: p.x + v * (.5 + (n % 2 ? .12 : 0)), y: g - v * (1.4 + n * 1.02) }); K.fx('boing', .2, .8); K.run(300, t => p.put({ sy: 1 - .16 * Math.sin(t * 3.14), sx: 1 + .08 * Math.sin(t * 3.14) }));
      crew.forEach((a, n) => a.go(Object.assign({ r: 0 }, seat(n)), 380 + n * 240, { arc: v * (1.2 + n * .9), spin: n }, () => { K.fx('stamp', .3, 1 + n * .15); a.sit = 1; if (n === crew.length - 1) { K.fx('clop', .4); K.run(3400, t => { p.put({ x: mid - t * v * 1.5, y: -v * .04 * Math.abs(Math.sin(t * 34)), r: Math.sin(t * 34) * 1.6 }); crew.forEach((b, i) => { const q = seat(i); Object.assign(b, { x: q.x + Math.sin(t * 17) * v * .07 * i, y: q.y, r: Math.sin(t * 17 + .5) * 3 * i }); }); }); } }));
    } }
  ];
  return { POP, LAND };
})();

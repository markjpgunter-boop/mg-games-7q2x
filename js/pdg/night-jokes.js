'use strict';
/* ===================== THE JOKES of Spotlight (25 Dec 2026) =====================
   PdgNight.MORE   = what happens to the torch when it goes to the next place (about 1 to 1.6 s): { play(K, to, cb) }. K.glide(to, …) moves the light, cb() = done, the light is at `to`.
                     big: true = only for the last place (the light gets bigger). still: true = it also works when a child holds the torch.
   PdgNight.FOUND  = who the light finds in the dark by mistake (joke "who").
   PdgNight.CAUGHT = the light goes on and somebody is caught (about 2 to 2.5 s): { set(K), play(K) }. set = how they stand there in the dark, play = what happens then.
   A new entry in one of the three joins the mix by itself; everybody has a turn before anybody comes back.
   K: u = the unit, tw(s, fn, cb) = a movement, later(fn, s), act(names, height, width / height) = somebody (at(x, y, turned, sx, sy): the middle of his feet), fx = a sound, S = PdgShow.
      In CAUGHT: x = the middle, w = how wide, f = the floor, h = how high the room is. In MORE: b = the light {x, y, r}, light(on), go = {dx, dy, r, spin, leg} (Go: to the side, higher, turned on his feet, turned over), tor = {r, k} (his torch), say(). */
const PdgNight = (() => {
  const soft = v => v * v * (3 - 2 * v), out = v => 1 - (1 - v) * (1 - v), back = v => 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2), lerp = (a, b, v) => a + (b - a) * v, sin = v => Math.sin(v * Math.PI), W = n => PDG_WIDE[n] || 1, cast = n => 'cast/' + n;

  /* ---------- More! : how the light gets to the next place ---------- */
  const MORE = {
    /** The battery is empty: the light flickers and goes out, Go shakes the torch, the old one flies out and a new one flies in. */
    battery: { still: true, play(K, to, cb) {
      [[0, 0], [.09, 1], [.17, 0], [.27, 1], [.34, 0]].forEach(([s, on]) => K.later(() => { K.light(on, true); K.fx('tick', .2, on ? 1.3 : .9); }, s)); K.later(() => { K.fx('back', .26, .9); K.say('Oh no!'); }, .36);
      K.later(() => { K.fx('clank', .24); K.tw(.42, v => { K.tor.r = Math.sin(v * 38) * 22; K.go.dy = -Math.abs(Math.sin(v * 12)) * K.u * .22; }, () => { K.tor.r = K.go.dy = 0; }); }, .44);
      K.later(() => { const T = K.tail(), o = K.act(['torch/battery.svg'], K.u * 1.25, .6), n = K.act(['torch/battery.svg'], K.u * 1.25, .6); n.at(-999, -999); K.fx('pop', .3, 1.1); K.tw(.7, v => o.at(T.x - K.u * 5.4 * v, T.y + K.u * .6 - sin(v) * K.u * 2.4 + v * v * K.H * .75, -420 * v), o.bye); K.later(() => { K.fx('zip', .16, 1.4); K.tw(.34, v => n.at(T.x, lerp(-K.u * .3, T.y + K.u * .6, v * v), lerp(400, 90, v)), () => { n.bye(); K.fx('clamp', .3); K.set(to); K.tw(.16, v => { K.tor.k = 1 + .25 * sin(v); }, () => { K.light(1); cb(); }); }); }, .22); }, .84);
    } },
    /** Go trips: a somersault, and the light goes once round the whole room. */
    trip: { play(K, to, cb) {
      const P = K.hand(), b = Object.assign({}, K.b), a0 = Math.atan2(b.y - P.y, b.x - P.x), d0 = Math.hypot(b.x - P.x, b.y - P.y), a1 = Math.atan2(to.y - P.y, to.x - P.x), d1 = Math.hypot(to.x - P.x, to.y - P.y), turn = a1 + Math.PI * 2 * (a1 - a0 > Math.PI ? 0 : 1) + (a1 - a0 < -Math.PI ? Math.PI * 2 : 0);
      K.fx('skid', .2, 1.2); K.fx('whirl', .22, 1.1); K.tw(1.05, v => { const e = soft(v), a = lerp(a0, turn, e), d = lerp(d0, d1, e); K.set({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: lerp(b.r, to.r, e) * (1 - .3 * sin(v)) }); K.go.spin = 360 * e; K.go.dy = -sin(v) * K.u * 1.1; K.go.leg = .8 * sin(v); }, () => { K.go.spin = K.go.dy = K.go.leg = 0; K.fx('thump', .3); K.set(to); K.squash(); cb(); });
    } },
    /** The light finds somebody else in the dark first. */
    who: { play(K, to, cb) {
      const F = FOUND[K.pick('found', FOUND)], w = K.nook(), a = K.act([F.pic], w.r * 1.5, F.ar, true), foot = w.y + w.r * .74; a.at(w.x, foot, 0); K.fx('swish', .16); K.tw(.3, v => { K.go.dx = K.u * .55 * v; }); K.glide(w, .36, soft, () => { K.fx(...F.fx); F.play(K, a, w.x, foot, w.r, () => { K.fx('swish', .16); K.tw(.3, v => { K.go.dx = K.u * .55 * (1 - v); }); K.glide(to, .36, soft, () => { a.bye(); w.shut(); cb(); }); }); });
    } },
    /** A fly sits down on the glass: a huge fly in the light. Go swats it. */
    fly: { still: true, play(K, to, cb) {
      const r = K.b.r, a = K.act(['magic/fly.svg'], r * 1.3, 1.15); K.fx('bees', .24, 1.3); const at = (v, q) => { const n = v * 9; a.at(K.b.x + Math.cos(n) * r * .3 * q, K.b.y + r * .62 + Math.sin(n * 1.7) * r * .2 * q, Math.sin(n * 2) * 24); };
      K.tw(.2, v => a.at(K.b.x + (1 - v) * r * 3, K.b.y + r * .62 - (1 - v) * r * 2, 0)); K.later(() => K.tw(.62, v => at(v, 1), () => { K.fx('clap', .3, 1.2); K.squash(); const x = K.b.x, y = K.b.y; K.tw(.22, v => { K.tor.r = sin(v) * -26; }); K.tw(.42, v => a.at(x + r * 9 * v, y + r * .6 - r * 7 * v * v, 700 * v, 1 - .5 * v, 1 - .5 * v), a.bye); K.glide(to, .42, back, cb); }), .2);
    } },
    /** The light falls down like a ball and bounces to the next place. */
    bounce: { play(K, to, cb) {
      const b = Object.assign({}, K.b), r = Math.min(b.r, to.r) * .62, floor = K.H - r * 1.05, xs = [b.x, lerp(b.x, to.x, .4), lerp(b.x, to.x, .75), to.x], up = [0, .3, .2];
      K.tw(.26, v => K.set({ x: b.x, y: lerp(b.y, floor, v * v), r: lerp(b.r, r, Math.min(1, v * 2)) }), () => { const hop = i => { K.fx('boing', .2, 1 + i * .22); K.go.dy = 0; if (i === 2) { K.tw(.36, v => K.set({ x: lerp(xs[2], to.x, v), y: lerp(floor, to.y, out(v)), r: lerp(r, to.r, v * v) }), () => { K.set(to); cb(); }); return; } K.tw(.3, v => { K.set({ x: lerp(xs[i], xs[i + 1], v), y: floor - sin(v) * K.H * (up[i + 1] + .06), r }); K.go.dy = -Math.abs(sin(v)) * K.u * .3; }, () => hop(i + 1)); }; hop(0); });
    } },
    /** Clip never looks where she is going. */
    clip: { play(K, to, cb) {
      const a = K.act(['clip-run'], K.u * 3, 1.09), y = K.foot() + K.u * .2, P = K.hand(), t = 1.05, b = Object.assign({}, K.b), hit = (K.W + K.u * 2 - P.x) / (K.W + K.u * 5); K.fx('clip'); K.tw(t, v => a.at(lerp(K.W + K.u * 2, -K.u * 3, v), y - Math.abs(Math.sin(v * 17)) * K.u * .35, Math.sin(v * 17) * 5), a.bye);
      K.later(() => { K.fx('bonk', .2); K.tw(.62, v => { K.go.dy = -sin(v) * K.u * 1.5; K.go.spin = -28 * sin(v); K.go.leg = sin(v); const e = soft(v), q = Math.sin(v * 30) * (1 - v) * K.u * 1.5; K.set({ x: lerp(b.x, to.x, e) + q, y: lerp(b.y, to.y, e) + Math.cos(v * 24) * (1 - v) * K.u - (1 - v) * sin(v) * K.u, r: lerp(b.r, to.r, e) }); }, () => { K.go.dy = K.go.spin = K.go.leg = 0; K.set(to); K.squash(); cb(); }); }, t * hit);
    } },
    /** Go blows the torch up like a balloon: a fat torch, a big light. */
    blow: { big: true, still: true, play(K, to, cb) {
      const b = Object.assign({}, K.b); let k = K.tor.fat || 1; const puff = i => { K.fx('inflate', .22, 1 + i * .12); K.tw(.36, v => { K.go.r = 7 * sin(v); K.tor.fat = lerp(k, k + .25, back(v)); K.set({ x: b.x, y: b.y, r: lerp(b.r, to.r, (i + back(v)) / 3) }); }, () => { k += .25; if (i < 2) puff(i + 1); else { K.go.r = 0; K.fx('boing', .2); K.glide(to, .3, back, cb); } }); }; puff(0);
    } }
  };

  /** pic, how wide, his sound, and what he does in the light (.6 to .9 s). */
  const jump = (n, h2, turn) => (K, a, x, y, r, cb) => K.tw(.7, v => a.at(x, y - Math.abs(Math.sin(v * Math.PI * n)) * r * h2, Math.sin(v * 24) * (turn || 0)), cb);
  const FOUND = {
    eek: { pic: 'cast/eek', ar: W('eek'), fx: ['squeak'], play: jump(3, .3, 9) },
    zonk: { pic: 'cast/zonk', ar: W('zonk'), fx: ['zonk'], play(K, a, x, y, r, cb) { a.add('magic/zzz.svg', 'sp-zzz'); K.tw(.9, v => a.at(x, y, 0, 1 + .05 * Math.sin(v * 9), 1 - .05 * Math.sin(v * 9)), cb); } },
    tada: { pic: 'cast/tada', ar: W('tada'), fx: ['tada'], play(K, a, x, y, r, cb) { K.tw(.85, v => { const q = v < .3 ? back(v / .3) : 1; a.at(x, y, Math.sin(v * 16) * 6 * (1 - v), .7 + .3 * q, .7 + .3 * q); }, cb); } },
    ghost: { pic: 'ghost', ar: .861, fx: ['ghost', .26], play(K, a, x, y, r, cb) { K.tw(.75, v => { const q = 1 + .22 * sin(Math.min(1, v * 1.6)); a.at(x, y, Math.sin(v * 22) * 7, q, q); }, cb); } },
    gran: { pic: 'gran-look', ar: .824, fx: ['hmm'], play(K, a, x, y, r, cb) { K.tw(.8, v => a.at(x + Math.sin(v * 5) * r * .12, y, Math.sin(v * 9) * 5), cb); } },
    teehee: { pic: 'cast/teehee', ar: W('teehee'), fx: ['tickle', .26], play: jump(4, .12, 5) },
    flip: { pic: 'cast/flip', ar: W('flip'), fx: ['boing'], play: jump(2, .4, 0) },
    worm: { pic: 'cast/worm', ar: W('worm'), fx: ['squirm', .24], play(K, a, x, y, r, cb) { K.tw(.75, v => a.at(x, y - r * .3, 0, 1 + .1 * Math.sin(v * 26), 1 - .1 * Math.sin(v * 26)), cb); } }
  };

  /* ---------- Answer: the light goes on, and somebody is caught ---------- */
  const th = K => K.t.h;
  const CAUGHT = {
    /** Ding has a bath. */
    bath: { set(K) {
      const u = K.u, tw = Math.min(K.w * .98, u * 5.4), th = tw * .532, y = K.f; K.y = y; K.r = th * .74; K.d = K.act(['ding'], th * 1.25, 1.058); K.br = K.act(['croc/brush.svg'], th * .3, 2.82); K.duck = K.act(['lava/duck.svg'], th * .38, 1.105); K.fo = K.act(['torch/foam.svg'], tw * .86 * .355, 2.82); K.t = K.act(['torch/tub.svg'], th, 1.879); K.tw0 = tw; K.top = y - th * .42; K.rim = y - th * .3;
      K.pose = (dy, r, b2) => { K.d.at(K.x - tw * .04, K.top + dy, r); K.d.el.style.clipPath = K.d.el.style.webkitClipPath = 'inset(-20% -20% ' + Math.max(0, (K.top + dy - K.rim) / K.d.h * 100).toFixed(1) + '% -20%)'; K.br.at(K.x + tw * .2 + b2, K.top - th * .72 + dy + Math.abs(b2) * .3, 58 + r * 2); }; K.pose(0, 0, 0); K.duck.at(K.x - tw * .33, y - K.r - th * .02, 0); K.fo.at(K.x, y - K.r + th * .1, 0); K.t.at(K.x, y, 0);
    }, play(K) {
      const u = K.u; K.fx('wipe', .22); K.later(() => K.fx('wipe', .22, 1.15), .42);
      K.tw(.95, v => { K.pose(0, Math.sin(v * 26) * 5, Math.sin(v * 26) * u * .28); K.duck.at(K.x - K.tw0 * .33, K.y - K.r, Math.sin(v * 13) * 8); }, () => { K.fx('squeak', .3); K.tw(.34, v => K.pose(-sin(v) * u * .5, 0, 0), () => { K.br.bye(); K.fx('splash', .3); K.tw(.2, v => { K.pose(v * th(K) * 1.1, 0, 0); K.fo.at(K.x, K.y - K.r + K.r * .13 - sin(v) * u * .3, 0); }, () => {
        K.tw(.7, v => K.duck.at(K.x - K.tw0 * .33, K.y - K.r - Math.abs(Math.sin(v * 9)) * u * .3 * (1 - v), Math.sin(v * 14) * 14 * (1 - v)), () => K.tw(.5, v => K.pose(th(K) * (1.1 - .95 * soft(v)), 0, 0))); }); }); });
    } },
    /** Grandma dances under a mirror ball. */
    disco: { set(K) { const u = K.u; K.g = K.act(['gran-yes', 'gran'], Math.min(u * 4.5, K.h * .62), .824); K.bh = Math.min(u * 3.6, K.h * .5); K.b0 = K.act(['torch/ball.svg'], K.bh, .638); K.ball = (dy, r) => K.b0.at(K.x - K.w * .27, K.f - K.h + K.bh - u * .3 + dy, r || 0); K.ball(0); K.g.at(K.x + K.w * .1, K.f, 0); },
      play(K) { const u = K.u, x = K.x + K.w * .1; [0, 2, 4, 2, 5, 4].forEach((n, i) => K.later(() => K.S.note(n), i * .2)); K.tw(1.25, v => { const n = v * 6, i = Math.floor(n), d = i % 2 ? -1 : 1; K.g.at(x + d * u * .22, K.f - Math.abs(sin(n)) * u * .45, d * 9, d, 1); K.ball(0, Math.sin(v * 12) * 4); }, () => { K.g.pic(1); K.g.at(x, K.f, 0); K.fx('hmm'); K.later(() => { K.fx('zip', .2, .8); K.tw(.4, v => K.ball(-v * v * K.bh * 1.3)); }, .35); K.later(() => { K.S.note(4); K.S.note(7); K.g.pic(0); K.tw(.36, v => K.g.at(x, K.f - sin(v) * u * .4, 12 * Math.sin(v * 12)), () => { K.g.pic(1); K.g.at(x, K.f, 0); }); }, 1.05); }); } },
    /** Three of them on each other's heads: they want the cake. */
    tower: { set(K) { const k = Math.min(K.u, K.h / 6.9, K.w / 5); K.k = k; K.cx = K.x - K.w * .1; K.shelf = K.x + K.w * .33; K.bar(K.shelf, K.f - k * 4.55, k * 2); K.ck = K.act(['croc/cake.svg'], k * 1.5, 1); K.l = [['three', 1.85], ['red', 1.75], ['eek', 1.55]].map(([n, h2]) => ({ a: K.act([cast(n)], k * h2, W(n)), h: k * h2 })); K.ck.at(K.shelf, K.f - k * 4.55, 0);
        K.lean = r => { let x = K.cx, y = K.f; const q = r * Math.PI / 180; K.l.forEach((o, i) => { o.x = x; o.y = y; o.a.at(x, y, r * i * .7); x += Math.sin(q * (i + 1) * .75) * o.h; y -= Math.cos(q * (i + 1) * .5) * o.h * .84; }); }; K.lean(0); },
      play(K) { const k = K.k; K.fx('squeak', .2, 1.2); K.later(() => K.fx('squeak', .24, 1.35), .4); K.tw(1.05, v => K.lean(Math.sin(v * 13) * (7 + 15 * v)), () => { const s = K.l.map(o => ({ x: o.x, y: o.y })), to = [[K.cx + k * .2, 0], [K.cx - k * 1.75, -180], [K.cx + k * 2.1, 372]]; K.fx('fall', .2, 1.3);
        K.tw(.55, v => K.l.forEach((o, i) => { const e = v * v; o.a.at(lerp(s[i].x, to[i][0], v), lerp(s[i].y, K.f - (i === 1 ? o.h * .97 : 0), e) - sin(v) * k * .6 * i, to[i][1] * v); }), () => { K.fx('thump', .34); K.tw(.3, v => K.l[0].a.at(to[0][0], K.f, 0, 1 + .12 * sin(v), 1 - .16 * sin(v))); K.later(() => { K.fx('fall', .12, 1.6); K.tw(.42, v => K.ck.at(lerp(K.shelf, to[0][0], v), lerp(K.f - k * 4.55, K.f - k * 1.6, v * v) - sin(v) * k * .7, 180 * v), () => { K.fx('splat', .34); K.ck.at(to[0][0], K.f - k * 2.55, 180); K.tw(.35, v => K.l[0].a.at(to[0][0], K.f, 0, 1 + .1 * sin(v), 1 - .12 * sin(v))); }); }, .2); }); }); } },
    /** Zonk sleeps upside down, like a bat. */
    bat: { set(K) { const u = K.u; K.hh = Math.min(u * 3.5, K.h * .5); K.L = K.h - K.hh * 1.55; K.z = K.act([cast('zonk')], K.hh, W('zonk')); K.rope = K.string(); K.zz = K.act(['magic/zzz.svg'], u * 1.5, 1); K.hang = a => { const q = a * Math.PI / 180, x0 = K.x, y0 = K.f - K.h, x = x0 - Math.sin(q) * K.L, y = y0 + Math.cos(q) * K.L; K.rope(x0, y0 - u, x, y + u * .12); K.zx = x; K.zy = y; K.z.at(x, y, 180 + a); K.zz.at(x + K.hh * .72, y + K.hh * .42, 0); }; K.hang(6); },
      play(K) { const u = K.u; K.fx('zonk'); K.tw(1.35, v => K.hang(6 * Math.cos(v * 9)), () => { K.fx('tile', .3, .8); K.rope(); K.zz.at(-999, -999); const x = K.zx, y = K.zy; K.tw(.3, v => K.z.at(x, lerp(y + K.hh, K.f, v * v), 180 - 180 * v), () => { K.fx('thump', .4); K.tw(.45, v => K.z.at(x, K.f - sin(v) * u * .5, 0, 1 + .14 * (1 - v) * Math.cos(v * 14), 1 - .14 * (1 - v) * Math.cos(v * 14)), () => { K.fx('zonk'); K.tw(.35, v => K.zz.at(x + K.hh * .62, K.f - K.hh * .8, 0, back(v), back(v))); }); }); }); } },
    /** That isn't a lamp. */
    lamp: { set(K) { const u = K.u; K.hh = Math.min(u * 3.9, K.h * .58); K.t = K.act([cast('teehee')], K.hh, W('teehee')); K.s = K.act(['torch/shade.svg'], K.hh * .78, 1.4); K.on = (x, y, r, up, q) => { K.t.at(x, y, r); K.s.at(x + (r || 0) * u * .02, y - K.hh * (.4 + (up || 0)), (r || 0) + (q || 0)); }; K.on(K.x, K.f, 0, 0, 0); },
      play(K) { const u = K.u; K.later(() => { K.fx('tickle', .24, 1.1); K.tw(.26, v => K.on(K.x, K.f, 0, .36 * out(v), -9 * v), () => K.later(() => { K.fx('place', .2); K.tw(.16, v => K.on(K.x, K.f, 0, .36 * (1 - v), -9 * (1 - v)), () => { const d = K.w * .19; let n = 0; K.later(() => K.tw(1.05, v => { const q = v * 5; if (q > n) { n++; K.fx('hop', .16, 1 + n * .05); } K.on(K.x + d * v, K.f - Math.abs(sin(q)) * u * .28, Math.sin(q * Math.PI) * 6, .02, 0); }, () => K.on(K.x + d, K.f, 0, 0, 0)), .25); }); }, .5)); }, .5); } },
    /** A pillow fight. */
    pillow: { set(K) { const u = K.u, k = Math.min(u * 3, K.w * .44, K.h * .5); K.k = k; K.a = K.act([cast('bigeye')], k, W('bigeye')); K.b1 = K.act([cast('red')], k * .92, W('red')); K.pa = K.act(['torch/pillow.svg'], k * .54, 1.33); K.pb = K.act(['torch/pillow.svg'], k * .54, 1.33); K.xa = K.x - K.w * .25; K.xb = K.x + K.w * .24; K.both = (a, b, ra, rb) => { K.a.at(K.xa, K.f, ra || 0); K.b1.at(K.xb, K.f, rb || 0); K.pa.at(K.xa + k * (.34 + .5 * a), K.f - k * (.62 + .34 * sin(Math.min(1, a))), 80 * a); K.pb.at(K.xb - k * (.34 + .5 * b), K.f - k * (.62 + .34 * sin(Math.min(1, b))), -80 * b); }; K.both(0, 0); K.dn = Array.from({ length: 7 }, () => { const e = K.act(['torch/down.svg'], u * .5, 1.36); e.at(-999, -999); return e; }); },
      play(K) { const u = K.u, hit = (i, cb) => { const L = i % 2 === 0; K.tw(.24, v => { const q = v < .5 ? out(v * 2) : 1; K.both(L ? q : 0, L ? 0 : q, L ? 9 * q : -8 * sin(v), L ? 12 * sin(v) : -9 * q); }, () => { K.fx('thump', .26, 1.2 + .1 * i); [0, 1].forEach(j => { const e = K.dn[i * 2 + j], x = L ? K.xb : K.xa, d = j ? 1 : -1; e.d = d; K.tw(1.5, v => e.at(x + d * u * (.5 + 1.1 * v) + Math.sin(v * 8 + j) * u * .3, K.f - K.k * .9 - out(Math.min(1, v * 3)) * u * 1.3 + v * v * (K.k * .9 + u * 1.3), Math.sin(v * 9 + j * 2) * 60, 1, 1)); }); cb(); }); };
        hit(0, () => hit(1, () => hit(2, () => { K.both(0, 0, 0, 0); K.fx('whistle', .14); const e = K.dn[6]; K.tw(.75, v => e.at(K.xb + Math.sin(v * 9) * u * .3, K.f - K.k * (1.5 - .62 * v), Math.sin(v * 9) * 40), () => { e.at(-999, -999); K.tw(.2, v => K.both(v, 0, 9 * v, 0), () => { K.fx('bonk', .24); K.both(1, 0, 9, 0); K.pb.at(-999, -999); const xe = K.x + K.w * .47 - K.k * .92, ye = K.f - K.k * .46; K.tw(.34, v => K.b1.at(lerp(K.xb, xe, v), lerp(K.f, ye, v) - sin(v) * u * .4, 88 * v), () => { K.fx('thump', .3); K.both(0, 0, 0); K.b1.at(xe, ye, 88); K.pb.at(xe + K.k * .5, K.f - K.k * .72, -7); }); }); }); }))); } },
    /** A midnight snack. */
    snack: { set(K) { const u = K.u, k = Math.min(u * 4, K.h * .56, K.w * .72); K.k = k; K.m = K.act([cast('teeth')], k, W('teeth')); K.bg = K.act(['croc/burger.svg'], k * .46, 1.095); K.pz = K.act(['croc/pizza.svg'], u * 1.5, 1); K.dn = K.act(['croc/doughnut.svg'], u * 1.4, 1); K.mx = K.x + K.w * .02; K.m.at(K.mx, K.f, 0); K.bg.at(K.mx - k * .52, K.f - k * .36, 0); K.pz.at(K.x + K.w * .36, K.f, 12); K.dn.at(K.x - K.w * .38, K.f, 0); },
      play(K) { const u = K.u, k = K.k, bite = i => { K.fx('chomp', .3, 1 + i * .08); K.tw(.34, v => { K.m.at(K.mx, K.f, -9 * sin(v), 1 + .05 * i + .06 * sin(v), 1 - .09 * sin(v)); const z = 1 - (i + v) * .3; K.bg.at(K.mx - k * (.52 - .16 * (i + v) / 3), K.f - k * .38, -20 * sin(v), z, z); }, () => { if (i < 2) bite(i + 1); else { K.bg.at(-999, -999); K.fx('gulp'); K.tw(.3, v => K.m.at(K.mx, K.f, 0, 1.12 + .1 * sin(v), 1 - .08 * sin(v)), () => K.later(() => { K.fx('swish', .2); const a = K.x + K.w * .36, b = K.x - K.w * .38; K.pz.el.style.zIndex = K.dn.el.style.zIndex = 0; K.tw(.3, v => { K.pz.at(lerp(a, K.mx + k * .36, v), K.f - sin(v) * u - k * .12 * v, 372 * v); K.dn.at(lerp(b, K.mx - k * .38, v), K.f - sin(v) * u - k * .1 * v, -360 * v); K.m.at(K.mx, K.f, 0, 1.12, 1); }, () => { K.fx('whistle', .2); K.tw(1, v => K.m.at(K.mx, K.f, Math.sin(v * 9) * 4, 1.12, 1)); }); }, .3)); } }); }; bite(0); } },
    /** A tiny chick and a big ghost: who is afraid of whom? */
    boo: { set(K) { const u = K.u; K.hh = Math.min(u * 4.1, K.h * .58); K.g = K.act(['ghost'], K.hh, .861); K.e = K.act([cast('eek')], u * 1.5, W('eek')); K.gx = K.x + K.w * .17; K.ex = K.x - K.w * .37; K.g.at(K.gx, K.f, 0); K.e.at(K.ex, K.f, 0, -1, 1); },
      play(K) { const u = K.u; let n = 0; K.tw(.55, v => { const q = v * 3; if (q > n) { n++; K.fx('hop', .12, 1.3); } K.e.at(K.ex + u * .7 * v, K.f - Math.abs(sin(q)) * u * .2, 0, -1, 1); }, () => { const x = K.ex + u * .7; K.fx('squeak', .34); K.shout('Boo!', x, K.f - u * 1.7); K.tw(.26, v => K.e.at(x, K.f - sin(v) * u * .6, 0, -1 - .3 * sin(v), 1 + .3 * sin(v)));
        K.later(() => { K.fx('ghost', .26, 1.3); K.tw(.5, v => K.g.at(K.gx + u * .25 * v, K.f - sin(Math.min(1, v * 1.5)) * u * 1.1, Math.sin(v * 30) * 9, 1 - .06 * v, 1 + .1 * v), () => { K.fx('pfft', .3, .9); K.tw(.5, v => { const e = v * v; K.g.at(K.gx + u * (.25 - .45 * e), K.f, Math.sin(v * 22) * 7 * (1 - v), .94 + .22 * e, 1.1 - .82 * e); }, () => { K.fx('splat', .24); K.tw(.5, v => K.e.at(x, K.f - Math.abs(Math.sin(v * 9)) * u * .3 * (1 - v), 0, v < .5 ? -1 : 1, 1)); }); }); }, .14); }); } }
  };
  return { MORE, FOUND, CAUGHT };
})();

'use strict';
/* ===================== WATCH AND MEMORISE: Go's suitcase (25 Dec 2026) =====================
   The game itself is js/pdg/watch-and-memorise.js. This file is one way to play it: what the pictures go into, and all the jokes. The other ways: Pop
   (memory-pop.js) and the bus (memory-bus.js). A new way = one more entry in PdgMemoryWays: a function that gets K (the toolkit, explained in
   watch-and-memorise.js) and returns the same functions as here (it = the word; the suitcase doesn't need it, the bus does):
     ask = the question · no = a wrong word · all = the green button that ends the question · look(i) = what is said at picture i · els = its elements · place(B, floor, big) = where it stands (big = while the pictures go in) · start(k, done) = a new round, k things · take(done, last) = opens for the
     next picture · got(it) = the picture is in · mix(done) = something happens to it, so the class has to remember for longer · right(it) = a right picture comes out (less(it) = one fewer inside) ·
     wrong(done) = something silly comes out · open(done) / shut(done) = open while the pictures are seen (Peek, or the forgotten ones) ·
     end(all, done) = the end of a round · mouth(it) = where the pictures go in and out · say(text) · frame(dt)
   The suitcase is drawn in three layers of 640 x 420 (tools/draw_case.py): back, front and lid; the lid turns on the point 604, 168; it stands on line 410.
   JOKES = what jumps out when the word isn't in there, TRIPS = what happens before the question, ENDS = when the class found everything.
   A new entry in one of these joins the mix by itself: all of them have a turn before one comes back. */
const PdgMemoryWays = {};
/** What all the ways share: pictures, the speech bubble, a mixed bag of jokes, somebody big who stands on a line, and Go's leap. */
const PdgMemoryKit = K => {
  const { S, run, at, mix, EASE, px } = K, rad = d => d * Math.PI / 180, img = n => h('img', { src: 'pics/pdg/' + n, alt: '', draggable: 'false' }), svg = n => img((n.includes('/') ? n : 'case/' + n) + '.svg');
  /** A list in a new order each time: everybody has a turn before one comes back. */
  const bag = list => { let l = [], last = ''; return () => { if (!l.length) { l = shuffle(Object.keys(list)); if (l.length > 1 && l[l.length - 1] === last) l.unshift(l.pop()); } last = l.pop(); return list[last]; }; };
  function bubble() {
    const txt = h('span'), el = h('div', { class: 'pg-bub wk-bub', hidden: true }, txt), A = { el, txt }; el.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 14 34 6 48C30 42 46 26 52 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>');
    A.fit = () => { if (el.hidden) return; let f = K.u * .72; txt.style.fontSize = px(f); const w = el.clientWidth * .92, hh = el.clientHeight * .8; for (let i = 0; i < 30 && w > 9 && (txt.scrollWidth > w || txt.offsetHeight > hh); i++) txt.style.fontSize = px(f *= .94); };
    A.say = t => { txt.textContent = t || ''; el.hidden = !t; if (!t) return; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); A.fit(); };
    /** Say t for ms milliseconds, then then (or nothing), if nobody has said anything else. */
    A.flash = (t, ms, then) => { A.say(t); at(ms, () => { if (txt.textContent === t) A.say(then || ''); }); };
    A.place = (x, y, w, hh) => { Object.assign(el.style, { left: px(x), top: px(y), width: px(w), height: px(hh) }); A.fit(); }; return A;
  }
  /** Somebody drawn on VW x VH, whose feet are on line foot and who turns round line my. x, y = his feet on the stage; hx, hy, hw = his place and how wide he is; hold = he is on his way somewhere. */
  function body(VW, VH, foot, my) {
    const C = { x: 0, y: 0, w: 100, r: 0, sx: 1, sy: 1, lift: 0, hx: 0, hy: 0, hw: 100, hold: false, sq: 0, sv: 0, t: 0 }, scale = () => [C.sx * (1 + C.sq), C.sy * (1 - C.sq)];
    C.reset = () => Object.assign(C, { r: 0, sx: 1, sy: 1, lift: 0, sq: 0, sv: 0, x: C.hx, hold: true }); C.squash = v => { C.sv += v; }; C.size = el => { C.w = C.hw; el.style.width = px(C.hw); el.style.height = px(C.hw * VH / VW); };
    /** A point of the drawing → a point on the stage. */
    C.P = (x, y) => { const k = C.w / VW, [sx, sy] = scale(), a = rad(C.r), m = (foot - my) * k, qx = (x - VW / 2) * k * sx, qy = (y - foot) * k * sy + m; return { x: C.x + qx * Math.cos(a) - qy * Math.sin(a), y: C.y - C.lift - m + qx * Math.sin(a) + qy * Math.cos(a) }; };
    C.step = dt => { C.t += dt; if (!C.hold) { const e = 1 - Math.exp(-dt * 9); C.x += (C.hx - C.x) * e; C.y += (C.hy - C.y) * e; } C.w = C.hw; C.sv += (-C.sq * 330 - C.sv * 13) * dt; C.sq = clamp(C.sq + C.sv * dt, -.2, .24); };
    C.css = () => { const k = C.w / VW, [sx, sy] = scale(); return 'translate(' + px(C.x - C.w / 2) + ',' + px(C.y - C.lift - foot * k) + ') translate(50%,' + px(my * k) + ') rotate(' + C.r.toFixed(2) + 'deg) translate(-50%,' + px(-my * k) + ') translate(50%,' + px(foot * k) + ') scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ') translate(-50%,' + px(-foot * k) + ')'; }; return C;
  }
  /** Go (G) leaps to a point ({x, y, h}, or a function) and turns over round his middle. */
  function leap(G, to, secs, arc, spin, done) {
    const f = Object.assign({}, G.pos || G.home), T = () => typeof to === 'function' ? to() : to;
    run(secs * 1000, p => { const q = T(), up = Math.sin(p * Math.PI), a0 = (spin || 0) * 360 * EASE.io(p) + 8 * up * (1 - 2 * p), a = rad(a0), k = mix(f.h, q.h, p), x = mix(f.x, q.x, p), y = mix(f.y, q.y, p) - 4 * arc * p * (1 - p) - k / 2; G.pose({ x: x - Math.sin(a) * k / 2, y: y + Math.cos(a) * k / 2, h: k }, a0, .2 + .6 * up); }, () => { G.leap(T(), .01, 0); if (done) done(); });
  }
  /** Something small on a drawing of VW x VH (parent). x, y = the middle of its feet and H = how high it is, all in points of the drawing. */
  function part(parent, e, H, VW, VH) {
    const box = h('div', { class: 'wk-part' }, e); parent.append(box); box.style.height = (H / VH * 100).toFixed(2) + '%'; const T = { el: box, x: 0, y: 0, r: 0, s: 1 };
    T.put = p => { Object.assign(T, p); box.style.left = (T.x / VW * 100).toFixed(2) + '%'; box.style.top = (T.y / VH * 100).toFixed(2) + '%'; box.style.transform = 'translate(-50%,-100%) rotate(' + T.r.toFixed(1) + 'deg) scale(' + T.s.toFixed(3) + ')'; return T; };
    T.to = (p, ms, ease, done, wait) => { const a = {}; run(ms, q => { Object.keys(p).forEach(n => { if (a[n] == null) a[n] = T[n]; T[n] = mix(a[n], p[n], (EASE[ease] || EASE.io)(q)); }); T.put({}); }, done, wait); return T; }; T.bye = () => box.remove(); return T;
  }
  return { img, svg, bag, bubble, body, leap, part };
};
PdgMemoryWays.case = K => {
  const { S, run, at, mix, EASE, px } = K, { svg, bag, bubble } = PdgMemoryKit(K), talk = bubble(), bub = talk.el, txt = talk.txt, OPEN = 62, rad = d => d * Math.PI / 180;
  const C = { x: 0, y: 0, w: 100, r: 0, hx: 0, hy: 0, hw: 100, hold: false, a: 0, av: 0, open: 0, n: 0, k: 4, f: 0, sq: 0, sv: 0, t: 0, legs: 0 };
  const G = S.go(), M = S.go('monkey'), inside = h('div', { class: 'wk-inside' }), tags = h('div', { class: 'wk-tags' }), lid = svg('lid'), legs = [svg('leg'), svg('leg')], fire = svg('climb/fire'), chute = svg('pants'), hat = svg('pants');
  lid.className = 'wk-lid'; legs.forEach(e => { e.className = 'wk-leg'; }); fire.className = 'wk-fire'; chute.className = 'wk-chute'; hat.className = 'wk-hat'; hat.hidden = true; G.el.append(hat); G.el.classList.add('wk-go'); M.el.hidden = true;
  const el = h('div', { class: 'wk-case' }, legs, fire, chute, svg('back'), inside, svg('front'), tags, lid);
  let ride = false, fly = false, hats = 0, B = null;

  /* ---------- where everything is ---------- */
  const rest = () => Math.min(9, C.n * 1.5), scale = () => [(1 + C.f * .5) * (1 + C.sq), (1 + C.f) * (1 - C.sq)], tall = () => C.hw * .52;   // tall = Go
  /** A point of the drawing → a point on the stage. It is squashed from below and turned round its middle. */
  function P(x, y) { const k = C.w / 640, [sx, sy] = scale(), a = rad(C.r), qx = (x - 320) * k * sx, qy = (y - 410) * k * sy + 170 * k; return { x: C.x + qx * Math.cos(a) - qy * Math.sin(a), y: C.y - 170 * k + qx * Math.sin(a) + qy * Math.cos(a) }; }
  /** The top of the lid when it is open by a degrees: Go stands there. */
  function top(a) { const q = rad(a), x = -304, y = -98; return P(604 + x * Math.cos(q) - y * Math.sin(q), 168 + x * Math.sin(q) + y * Math.cos(q)); }
  const seat = a => Object.assign(top(a == null ? C.a : a), { h: tall() });
  const mouth = () => P(300, 150), squash = v => { C.sv += v; };

  /* ---------- Go ---------- */
  /** He leaps to a point and turns over round his middle. */
  function leap(to, secs, arc, spin, done) {
    const f = Object.assign({}, G.pos || G.home); ride = false; fly = true; G.el.hidden = false;
    run(secs * 1000, p => { const q = typeof to === 'function' ? to() : to, up = Math.sin(p * Math.PI), r = (spin || 0) * 360 * EASE.io(p) + 8 * up * (1 - 2 * p), a = rad(r), k = mix(f.h, q.h, p), x = mix(f.x, q.x, p), y = mix(f.y, q.y, p) - 4 * arc * p * (1 - p) - k / 2; G.pose({ x: x - Math.sin(a) * k / 2, y: y + Math.cos(a) * k / 2, h: k }, r, .2 + .6 * up); }, () => { fly = false; const q = typeof to === 'function' ? to() : to; G.leap(q, .01, 0); if (done) done(); });
  }
  /** He lands on the lid and shuts it. */
  const land = (done, hard) => () => { ride = true; C.open = 0; C.av = -160; squash(hard || 1.5); S.fx('thump', .36); puffs(); if (done) done(); };
  const puffs = () => [40, 600].forEach(x => K.bits('puff', P(x, 400), 3, { far: .9, ms: 420 }));
  /** The lid flies open and throws him off the top of the screen … */
  function up(done) { C.open = OPEN; C.av += 420; squash(-1.4); S.fx('boing', .22); const p = G.pos || seat(); leap({ x: p.x, y: -K.u * .2, h: tall() }, .36, K.u * .4, .5, () => { G.el.hidden = true; if (done) done(); }); }
  /** … and down he comes. */
  function down(done, hard) { const q = () => seat(rest() * .6); G.pos = { x: q().x, y: -K.u * .2, h: tall() }; S.fx('fall', .12, 1.5); leap(q, .34, 0, 0, land(done, hard)); }
  /** A short jump on the spot: the lid opens, somebody goes in or comes out, and he lands on it again. */
  function hop(secs, arc, spin, done, hard) { C.open = OPEN; C.av += 300; squash(-.9); S.fx('zip', .22); leap(() => seat(rest() * .6), secs, arc, spin, land(done, hard)); }
  function wear(ms) { hat.hidden = false; const my = ++hats; at(ms, () => { if (my === hats) hat.hidden = true; }); }

  /* ---------- the things inside ---------- */
  /** Somebody or something in the suitcase, behind its front. H = how tall and x = where, in points of the drawing; rise = how far he is out (0 to 1, more = he jumps). */
  function thing(e, H, x) {
    H *= 1.2; const box = h('div', { class: 'wk-thing' }, e); inside.append(box); const T = { el: box, rise: 0, r: 0, dx: 0, o: 1, s: 1 };
    T.put = p => { Object.assign(T, p); const k = C.hw / 640; box.style.cssText = 'left:' + (x / 6.4).toFixed(1) + '%;height:' + px(H * k) + ';opacity:' + T.o + ';transform:translate(-50%,0) translate(' + px(T.dx * k) + ',' + px((204 - T.rise * (H + 30)) * k) + ') rotate(' + T.r.toFixed(1) + 'deg) scale(' + T.s + ')'; return T; };
    T.to = (p, ms, ease, done, wait) => { const a = {}; run(ms, q => { Object.keys(p).forEach(n => { if (a[n] == null) a[n] = T[n]; T[n] = mix(a[n], p[n], (EASE[ease] || EASE.io)(q)); }); T.put({}); }, done, wait); return T; }; T.bye = () => box.remove();
    T.shake = (deg, ms, wait, times) => run(ms, q => T.put({ r: Math.sin(q * Math.PI * 2 * (times || 4)) * deg * (1 - q * .5) }), () => T.put({ r: 0 }), wait); return T.put({});
  }
  const pop = (T, sound, v, r) => { T.to({ rise: 1 }, 230, 'back', null, 90); if (sound) at(150, () => S.fx(sound, v, r)); return T; }, away = T => T.to({ rise: 0 }, 190, 'in', T.bye, 1000);

  /** What jumps out when the class says a word that isn't in the suitcase. About 1.5 s, with Go in the air. */
  const JOKES = {
    sock() { const T = pop(thing(svg('sock'), 235, 300), 'squirm', .24), l = thing(svg('stink'), 130, 300); l.to({ rise: 2.1 }, 700, 'out', null, 200); l.to({ o: 0 }, 250, 'lin', l.bye, 900); T.shake(9, 800, 230); away(T); },
    pants() { pop(thing(svg('pants'), 215, 300), 'swish').to({ rise: 3.4, r: 200 }, 420, 'in', null, 420).to({ o: 0 }, 10, 'lin', null, 850); at(1500, () => wear(2600)); },
    zonk() { const T = pop(thing(S.img('cast/zonk'), 245, 300), 'snore', .3); T.shake(4, 900, 250, 1); const z = thing(svg('magic/zzz'), 130, 400); z.to({ rise: 1.8, dx: 40 }, 800, 'out', null, 260); z.to({ o: 0 }, 200, 'lin', z.bye, 900); away(T); },
    duck() { const T = pop(thing(svg('lava/duck'), 215, 300), 'quack', .3); T.shake(13, 800, 250, 3); at(620, () => S.fx('quack', .24, 1.15)); away(T); },
    frog() { const T = pop(thing(S.img('frog'), 230, 300), 'ribbit', .34); at(560, () => { T.bye(); const p = P(300, 190), A = K.act(S.img('frog'), C.hw * .33 / K.u, {}).put({ x: p.x, y: p.y - C.w * .18, s: 1, r: 0 }); S.fx('hop', .2); A.go({ x: K.W + K.u * 2, y: C.y }, 620, { arc: K.u * 1.6, r: 30 }, A.bye); }); },
    ghost() { const T = pop(thing(S.img('ghost'), 250, 300), 'ghost', .3); T.shake(7, 700, 200, 2); T.to({ rise: 2.4, o: 0 }, 620, 'in', T.bye, 640); },
    eek() { const T = thing(S.img('cast/eek'), 220, 300); at(120, () => S.fx('squeak', .34, 1.1)); run(640, q => T.put({ rise: 1.9 * 4 * q * (1 - q), r: Math.sin(q * 20) * 9 }), null, 90); run(420, q => T.put({ rise: 1.1 * 4 * q * (1 - q) }), T.bye, 760); },
    teehee() { const T = thing(S.img('cast/teehee'), 235, 230); T.to({ rise: .62 }, 200, 'back', null, 90); at(170, () => S.fx('tickle', .32)); T.shake(8, 420, 280, 5); T.to({ rise: 0 }, 130, 'in', () => T.put({ dx: 170 }), 720); T.to({ rise: .9 }, 160, 'back', null, 880); T.to({ rise: 0 }, 150, 'in', T.bye, 1130); },
    glove() { const g = h('div', { class: 'wk-glove' }, svg('spring'), svg('glove')), T = thing(g, 330, 300); at(110, () => S.fx('boing', .28, .85)); T.to({ rise: 1 }, 150, 'back', null, 90); run(620, q => T.put({ rise: 1 + .22 * Math.sin(q * 26) * (1 - q), r: Math.sin(q * 17) * 10 * (1 - q) }), null, 250); away(T); }
  };

  /* ---------- the trips: the suitcase goes away and comes back (about 2.5 s) ---------- */
  const carried = (who, wide) => {   // somebody runs off with it (and with Go on top), out on the left, in again on the right
    const y = C.hy, u = K.u, hh = u * 2.7; C.hold = true; const from = K.W + u * 3, secs = d => Math.abs(d) / (u * 17), carry = () => { C.x = who.x(); C.y = who.top(); };
    who.run(from, C.hx, y, hh, secs(from - C.hx), null, () => {
      squash(1); S.fx('zip', .24); const y0 = C.y; run(150, p => { C.y = mix(y0, who.top(), p) - Math.sin(p * Math.PI) * u * .4; }, () => who.run(C.hx, -wide, y, hh, secs(C.hx + wide), carry, () => { C.x = K.W + wide; at(220, () => { S.fx('skid', .24); who.run(K.W + wide, C.hx, y, hh, secs(K.W + wide - C.hx) + .12, carry, () => {
        const a = C.y; run(170, p => { C.y = mix(a, y, p * p); }, () => { squash(1.8); S.fx('thump', .34); puffs(); C.hold = false; who.done(); }); who.run(C.hx, K.W + wide, y, hh, secs(K.W + wide - C.hx), null, who.bye);
      }); }); }));
    });
  };
  const TRIPS = {
    tumble(done) {
      const y = C.hy, u = K.u, k = C.w; C.hold = true; leap({ x: C.x - k * .66, y, h: tall() }, .34, u * 1.1, 0, () => { S.fx('zip', .3); squash(1.2); S.fx('thump', .3); G.el.style.zIndex = 4;
        run(430, p => { C.x = C.hx + (K.W + k - C.hx) * EASE.in(p); C.r = 400 * EASE.in(p); }, () => at(160, () => {
          S.fx('run', .22, .8); let b = -1; run(1150, p => { C.x = mix(-k, C.hx, p); C.r = -720 * (1 - p); const q = p * 4, j = Math.floor(q), z = q - j; C.y = y - 4 * z * (1 - z) * u * [2.2, 1.5, .9, .4, 0][j] - Math.abs(Math.sin(rad(C.r))) * k * .08; if (j !== b) { b = j; if (j && j < 5) S.fx('bounce', .3, .9 + j * .08); } }, () => { C.r = 0; C.y = y; C.hold = false; squash(1.4); });
          at(700, () => leap(() => seat(rest() * .6), .62, u * 2.2, 1, () => { G.el.style.zIndex = ''; land(done)(); }));
        })); });
    },
    sky(done) {
      const y = C.hy, u = K.u; C.hold = true; squash(2.4); at(260, () => { S.fx('lift', .3, 1.3); run(480, p => { C.y = y - (y + u * 5) * EASE.in(p); C.r = Math.sin(p * 9) * 4; }, () => { ride = false; G.el.hidden = true; }); });
      at(1150, () => { S.fx('fall', .2, 1.2); run(480, p => { C.y = mix(-u * 3, y, EASE.in(p)); C.r = 0; }, () => { C.hold = false; squash(3.4); C.av += 240; S.fx('boom', .22, 1.2); K.shake(1); puffs(); at(330, () => down(done)); }); });
    },
    monkey(done) { M.el.hidden = false; carried({ run: (a, b, y, hh, s, each, cb) => { S.fx('run', .26); M.dash({ x: a, y, h: hh }, { x: b, y, h: hh }, s, cb); M.each = each; }, x: () => M.pos.x, top: () => M.pos.y - M.pos.h * .93, done, bye: () => { M.el.hidden = true; } }, K.u * 4); S.fx('monkey', .34); },
    clip(done) {
      const A = K.act(S.img('clip-run'), 3.2, { cls: 'wk-clip' }); A.X = 0; A.Y = 0; let flip = 1; S.fx('clip', .3);
      carried({ run: (a, b, y, hh, s, each, cb) => { flip = b < a ? 1 : -1; const w = K.u * 3.2, tallC = w * 460 / 502; run(s * 1000, p => { const g = Math.abs(Math.sin(p * s * 16)); A.X = mix(a, b, p); A.Y = y - g * K.u * .22; A.put({ x: A.X, y: A.Y - tallC / 2, r: Math.sin(p * s * 16) * 4 * flip, s: 1 }); A.el.style.scale = flip + ' 1'; if (each) each(); }, cb); }, x: () => A.X + K.u * .35 * flip, top: () => A.Y - K.u * 2.15, done, bye: A.bye }, K.u * 4);
    }
  };

  /* ---------- the ends: everything has been found (2 to 3 s) ---------- */
  const laundry = n => { const u = K.u, m = mouth(); for (let i = 0; i < n; i++) { const w = 1 + Math.random() * .5, A = K.act(svg(['sock', 'shirt', 'pants'][i % 3]), w, {}).put({ x: m.x, y: m.y, s: .3, r: Math.random() * 360 }), vx = (Math.random() * 2 - 1.15) * u * 6.2, vy = -(6 + Math.random() * 7) * u, r0 = A.r, vr = (Math.random() * 2 - 1) * 500; run(1500, p => { const t = p * 1.5; A.put({ x: m.x + vx * t, y: m.y + vy * t + 9.5 * u * t * t, r: r0 + vr * t, s: Math.min(1, .3 + t * 4) }); }, A.bye, i * 12); } };
  const ENDS = {
    /** Go looks inside, falls in, and the suitcase runs away on his legs. */
    legs(done) {
      C.open = OPEN; C.av += 300; S.fx('zip', .24); leap(() => { const p = P(300, 215); return { x: p.x, y: p.y, h: tall() * .7 }; }, .7, K.u * 1.5, -.5, () => { G.el.hidden = true; ride = false; C.open = 0; C.av = -300; squash(1.8); S.fx('gulp', .34);
        at(420, () => { S.fx('squeak', .3, .9); C.legs = .01; run(200, p => { C.legs = p; }); }); at(760, () => { S.fx('run', .32); bub.hidden = true; C.hold = true; const x = C.x; run(900, p => { C.x = mix(x, K.W + C.w, EASE.in(p)); C.y = C.hy - Math.abs(Math.sin(p * 20)) * K.u * .16; C.r = Math.sin(p * 20) * 3; }, done); }); });
    },
    /** It shakes, and all the washing flies out. Go comes down with pants on his head. */
    laundry(done) {
      run(620, p => { C.r = Math.sin(p * 60) * 5 * p; C.f = .1 + .22 * p; }, () => { C.r = 0; S.fx('boom', .3, 1.1); S.fx('open', .3); up(); K.shake(1); laundry(16); }); S.fx('strain', .2, 1.2);
      at(1750, () => { wear(4000); down(done, 2.6); });
    },
    /** Up like a rocket, and down again: the pants are the parachute. */
    chute(done) {
      const y = C.hy, u = K.u; squash(2.2); at(280, () => { C.hold = true; bub.hidden = true; el.classList.add('hot'); S.fx('rocket', .3); K.bits('puff', P(320, 410), 10, { far: 2.2, w: 2 }); run(620, p => { C.y = y - (y + u * 6) * EASE.in(p); C.r = Math.sin(p * 30) * 2; }, () => { el.classList.remove('hot'); el.classList.add('chuted'); }); });
      at(1250, () => { S.fx('pfft', .3, .8); run(1500, p => { C.y = mix(-u * 1.5, y, EASE.out(p) * .35 + p * .65); C.r = Math.sin(p * 10) * 9 * (1 - p); C.x = C.hx + Math.sin(p * 10) * u * .5 * (1 - p); }, () => { C.r = 0; C.x = C.hx; C.hold = false; squash(1.2); S.fx('thump', .3); puffs(); const m = P(320, -160), A = K.act(svg('pants'), C.w / u * 1.05, {}).put({ x: m.x, y: m.y, s: 1, r: 0 }); el.classList.remove('chuted'); A.go(() => ({ x: C.x, y: P(320, 20).y }), 340, { s: .5, r: 8, ease: 'in' }, () => { A.bye(); wear(4000); bub.hidden = !txt.textContent; done(); }); }); });
    }
  };
  const joke = bag(JOKES), trip = bag(TRIPS), end = bag(ENDS);

  /* ---------- what the game asks for ---------- */
  function tag(n) { [...tags.children].forEach((e, i) => { if (i >= n) e.remove(); }); while (tags.children.length < n) { const i = tags.children.length; tags.append(h('i', { class: 'wk-tag', style: '--i:' + i + ';--s:' + (C.k > 5 ? 11.2 : 16.5) + '%;--t:' + (C.k > 5 ? 12.5 : 15.5) + '%;--r:' + [-5, 6, -3, 4, -6, 3, -4, 5][i % 8] + 'deg' }, svg('tag'), h('b', null, i + 1))); } }
  return {
    ask: 'What’s in the suitcase?', jokes: JOKES, trips: TRIPS, ends: ENDS, els: [M.el, el, G.el, bub], mouth, C,
    no: 'Not in here!', all: 'Open!', say: talk.say, look: i => i ? 'Say them all!' : 'Say it!',
    /** B = the box at the side; floor = the line it stands on. */
    place(b, floor) {
      B = b; const u = K.u; C.hw = Math.min(b.w * .97, (floor - b.y - u * .95) / 1.24); C.hx = b.x + b.w / 2; C.hy = floor; if (!C.set) { C.set = true; C.x = C.hx; C.y = -u * 3; C.w = C.hw; }
      el.style.width = px(C.hw); el.style.height = px(C.hw * 420 / 640); el.style.setProperty('--cw', px(C.hw)); const head = floor - C.hw * (.56 * 1.18 + .52), bh = clamp(head - b.y - u * .3, u * .8, u * 1.5), bw = Math.min(b.w, u * 4.9); talk.place(b.x + (b.w - bw) / 2, Math.max(b.y, head - u * .34 - bh), bw, bh);
    },
    start(k, done) {
      inside.replaceChildren(); el.classList.remove('hot', 'chuted'); Object.assign(C, { k, n: 0, f: 0, sq: 0, sv: 0, r: 0, a: 0, av: 0, open: 0, legs: 0, hold: true, x: C.hx, w: C.hw }); hat.hidden = true; ride = fly = false; G.el.hidden = true; G.el.style.zIndex = ''; M.el.hidden = true; tag(0);
      C.y = -K.u; run(380, p => { C.y = mix(-K.u, C.hy, EASE.in(p)); }, () => { C.hold = false; C.y = C.hy; squash(2.4); C.av += 330; S.fx('thump', .34); puffs(); at(180, () => down(done)); });
    },
    take(done, last) {
      const u = K.u; if (!last) return hop(.84, u * 1.9, C.n % 2 ? 1 : 0, done, 1.7);
      // the last one: it won't shut! Go has to jump on it three times
      hop(.8, u * 1.8, 0, () => { C.open = 24; S.fx('boing', .16, 1.3); leap(() => seat(12), .34, u * .8, 0, () => { ride = true; squash(1); S.fx('thump', .24, 1.2); C.open = 15; leap(() => seat(rest()), .5, u * 1.7, 1, land(done, 2.6)); }); }, 1);
    },
    got() { C.n++; tag(C.n); squash(1.3); S.fx('place'); },
    mix(done) { trip()(done); },
    less() { C.n = Math.max(0, C.n - 1); tag(C.n); },
    right() { at(60, this.less); if (fly) { C.open = OPEN; return; } hop(.62, K.u * 1.3, [0, 1, 0, -1][C.n % 4], null, 1.1); },
    wrong(done) { up(); joke()(); at(1290, () => down(done)); },
    open(done) { up(done); }, shut(done) { down(done); },
    end(all, done) { if (all) end()(done); else { hop(.5, K.u * .9, 0, done); } },
    frame(dt) {
      C.t += dt; if (!C.hold) { const e = 1 - Math.exp(-dt * 9); C.x += (C.hx - C.x) * e; C.y += (C.hy - C.y) * e; } C.w = C.hw; const want = C.k ? C.n / C.k * .17 : 0; C.f += (want - C.f) * (1 - Math.exp(-dt * 8));
      C.sv += (-C.sq * 330 - C.sv * 13) * dt; C.sq = clamp(C.sq + C.sv * dt, -.2, .24); const to = C.open || rest() * (1 + .12 * Math.sin(C.t * 5)); C.av += ((to - C.a) * 260 - C.av * 17) * dt; C.a += C.av * dt; if (C.a < 0) { C.a = 0; C.av *= -.25; } if (C.a > 96) { C.a = 96; C.av *= -.3; }
      const k = C.w / 640, [sx, sy] = scale(), lift = C.legs * 88 * k; el.style.transform = 'translate(' + px(C.x - C.w / 2) + ',' + px(C.y - 410 * k - lift) + ') translate(50%,' + px(240 * k) + ') rotate(' + C.r.toFixed(2) + 'deg) translate(-50%,' + px(-240 * k) + ') translate(50%,' + px(410 * k) + ') scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ') translate(-50%,' + px(-410 * k) + ')';
      lid.style.transform = 'rotate(' + C.a.toFixed(2) + 'deg)'; legs.forEach((e, i) => { e.style.visibility = C.legs ? 'visible' : 'hidden'; e.style.transform = 'translateY(' + (-70 * (1 - C.legs)).toFixed(0) + '%) rotate(' + (C.hold ? Math.sin(C.t * 26 + i * Math.PI) * 34 : 0).toFixed(0) + 'deg)'; });
      if (M.each) M.each(); if (!M.el.hidden) M.frame(dt); if (M.each) M.each(); if (ride) { G.home = seat(); } if (!fly && !G.el.hidden) G.frame(dt);
    }
  };
};

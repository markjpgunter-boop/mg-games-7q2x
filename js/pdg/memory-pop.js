'use strict';
/* ===================== WATCH AND MEMORISE: what did Pop eat? (25 Dec 2026) =====================
   One more way to play (see js/pdg/memory-case.js for what the game asks of a way). The class says the word, Pop swallows the picture and gets fatter.
   "What did I eat?" Right = "Yes, I did!" and he burps it out. Wrong = "No, I didn't!" and something silly comes out of his mouth.
   He is pics/pdg/pop.webp (640 x 757, his feet on line 742), cut into legs, arm and belly, so the belly can grow (C.f = how fat). His mouth in the picture is open;
   pop-shut.svg lies on top of it when he shuts it (jaw(false)). Things in his throat are cut off along his lips (.wk-throat).
   JOKES, TRIPS and ENDS as in the suitcase: a new entry joins the mix by itself. */
PdgMemoryWays.pop = K => {
  const { S, run, at, mix, EASE, px } = K, { svg, img, bag, bubble, body, leap, part } = PdgMemoryKit(K), C = body(640, 757, 742, 400), G = S.go(), talk = bubble();
  const pic1 = S.img('pop'), legs = S.img('pop', 'wk-plegs'), arm = S.img('pop', 'wk-parm'), shut = svg('pop-shut'), throat = h('div', { class: 'wk-throat' }), tags = h('div', { class: 'wk-ptags' }), belly = h('div', { class: 'wk-belly' }, pic1, throat, shut, tags), el = h('div', { class: 'wk-body wk-pop' }, legs, belly, arm);
  pic1.className = 'wk-pbelly'; G.el.classList.add('wk-go'); G.el.hidden = true; const hat = svg('pants'); hat.className = 'wk-hat'; hat.hidden = true; G.el.append(hat); let gfly = false;

  Object.assign(C, { n: 0, k: 4, f: 0, puff: 0, shake: 0 });
  const wide = () => [1 + (C.f + C.puff) * .55, 1 + (C.f + C.puff) * .1], B = (x, y) => { const [a, b] = wide(); return C.P(388 + (x - 388) * a, 655 + (y - 655) * b); };   // B = a point of his belly, which grows
  const mouth = () => B(392, 425), head = () => Object.assign(B(388, 116), { h: C.hw * .5 }), jaw = on => { shut.style.visibility = on ? 'hidden' : ''; throat.style.visibility = on ? '' : 'hidden'; };
  const tint = c => { [belly, legs, arm].forEach(e => { e.classList.remove('hot', 'sick'); if (c) e.classList.add(c); }); };
  /** He jumps: high in units. */
  const jump = (high, ms, done, wait) => run(ms, p => { C.lift = 4 * p * (1 - p) * high * K.u; }, () => { C.lift = 0; C.squash(1.6); S.fx('thump', .3); if (done) done(); }, wait);
  const puffs = () => [230, 540].forEach(x => K.bits('puff', C.P(x, 735), 3, { far: .9, ms: 420 }));
  const burp = (v, r) => { S.fx('burp', v, r); C.squash(-2.2); C.sv2 = 1; };
  const wobble = (ms, much, wait) => run(ms, p => { C.shake = Math.sin(p * ms / 1000 * 34) * much * (1 - p); }, () => { C.shake = 0; }, wait);
  const dizzy = ms => { const e = h('div', { class: 'pl-dizzy' }, S.img('star'), S.img('star'), S.img('star')), A = K.act(e, 2.1, {}); run(ms, () => { const p = B(388, 90); A.put({ x: p.x, y: p.y - K.u * .1, s: 1, r: 0 }); }, A.bye); };
  function goTo(to, secs, arc, spin, done) { gfly = true; G.el.hidden = false; leap(G, to, secs, arc, spin, () => { gfly = false; if (done) done(); }); }
  const tag = n => { [...tags.children].forEach((e, i) => { if (i >= n) e.remove(); }); while (tags.children.length < n) { const i = tags.children.length; tags.append(h('i', { style: (C.k > 5 ? '--w:7.4%;--f:.05;' : '') + 'left:' + (C.k > 5 ? 60.5 + (i - (C.k - 1) / 2) * 6.8 : 60.5 + (i - (C.k - 1) / 2) * 10.5) + '%' }, i + 1)); } };

  /** What comes out when the class says a word that he didn't eat. About 1.4 s. */
  const inside = (e, H) => part(throat, e, H, 640, 757).put({ x: 392, y: 590 + H });
  const JOKES = {
    /** A frog in his throat. */
    frog() { jaw(true); const T = inside(S.img('frog'), 205); T.to({ y: 585 }, 230, 'back'); at(200, () => S.fx('ribbit', .36)); at(720, () => S.fx('ribbit', .3, 1.2)); run(700, p => T.put({ s: 1 + .07 * Math.sin(p * 22) }), null, 260); T.to({ y: 820 }, 180, 'in', () => { T.bye(); jaw(false); S.fx('gulp', .3); C.squash(1.2); }, 1080); },
    /** Go was in there all the time. */
    go() { jaw(true); const T = inside(S.img('go'), 270); T.to({ y: 610 }, 260, 'back'); at(180, () => S.fx('squeak', .36)); run(700, p => T.put({ r: Math.sin(p * 20) * 11 }), null, 280); T.to({ y: 880 }, 170, 'in', () => { T.bye(); jaw(false); S.fx('gulp', .3); C.squash(1.4); }, 1080); },
    /** That was hot! */
    fire() { tint('hot'); wobble(420, .05); at(330, () => { jaw(true); S.fx('rocket', .26, 1.3); K.shake(.4); const A = K.act(svg('climb/fire'), C.hw * .26 / K.u, { cls: 'wk-flame' }); run(620, p => { const m = mouth(), s = (.5 + 1.1 * Math.sin(p * Math.PI)) * (1 + .1 * Math.sin(p * 60)); A.put({ x: m.x - C.hw * .3 * s, y: m.y, s, r: 90 }); }, () => { A.bye(); tint(''); K.bits('puff', mouth(), 5, { far: 1.3 }); S.fx('steam', .2); }); }); at(1240, () => jaw(false)); },
    /** His teeth jump out and run about. */
    teeth() {
      jaw(true); const a = svg('teeth'), b = svg('teeth'), e = h('div', { class: 'wk-teeth' }, a, b), A = K.act(e, C.hw * .36 / K.u, {}), m = mouth(), y = C.hy - C.hw * .14; S.fx('pop', .36); A.put({ x: m.x, y: m.y, s: .4, r: 0 }).go({ x: C.x - C.hw * .1, y }, 260, { arc: K.u * .5, s: 1, r: -8 });
      run(620, p => { const q = Math.abs(Math.sin(p * Math.PI * 4)); a.style.transform = 'translateY(' + -26 * q + '%) rotate(' + -9 * q + 'deg)'; A.put({ x: C.x - C.hw * (.1 - .3 * p), y: y - Math.abs(Math.sin(p * Math.PI * 4)) * K.u * .28 }); }, null, 270); [300, 455, 610, 765].forEach((t, i) => at(t, () => S.fx('tile', .3, 1.1 + (i % 2) * .2)));
      at(900, () => A.go(mouth, 270, { arc: K.u * .7, s: .35, r: 180 }, () => { A.bye(); jaw(false); S.fx('chomp', .3); C.squash(1.4); }));
    },
    /** Hiccups, with bubbles. */
    hiccup() { [60, 500, 940].forEach((t, i) => at(t, () => { jaw(true); S.fx('squeak', .3, 1.25 + i * .12); jump(.32, 260); const m = mouth(), A = K.act(h('div', { class: 'wk-bubble' }, i === 1 ? S.img('cast/eek') : null, svg('climb/bubble')), .8 + i * .22, {}).put({ x: m.x, y: m.y, s: .2, r: 0 }); A.go({ x: m.x - K.u * (.9 - i * .7), y: m.y - K.u * (2.3 + i * .3) }, 820, { ease: 'out', s: 1 }, () => { S.fx('pop', .16, 1.4); K.bits('puff', A, 3, { far: .6, ms: 300 }); A.bye(); }); at(190, () => jaw(false)); })); },
    /** A smelly sock. */
    sock() { jaw(true); tint('sick'); S.fx('squirm', .24); const T = inside(svg('sock'), 210); T.to({ y: 560 }, 330, 'back'); at(520, () => { T.bye(); const m = mouth(), A = K.act(h('div', { class: 'wk-smelly' }, svg('stink'), svg('sock')), C.hw * .24 / K.u, {}).put({ x: m.x, y: m.y, s: 1, r: 0 }); S.fx('pfft', .26); A.go({ x: C.x - C.hw * .62, y: K.H + K.u * 2 }, 760, { arc: K.u * 2.6, r: -260 }, A.bye); C.squash(-1.6); }); at(1180, () => { jaw(false); tint(''); }); },
    /** Just a burp. */
    gas() { wobble(300, .06); at(260, () => { jaw(true); burp(.42, .7); const m = mouth(), A = K.act(svg('gas'), C.hw * .8 / K.u, {}).put({ x: m.x, y: m.y, s: .1, r: 0 }); run(980, p => { A.put({ x: m.x - K.u * .7 * p, y: m.y - K.u * 1.9 * p, s: .1 + .9 * EASE.out(Math.min(1, p * 1.8)), r: Math.sin(p * 9) * 5 }); A.el.style.opacity = p > .75 ? (1 - p) * 4 : 1; }, A.bye); }); at(900, () => jaw(false)); }
  };

  /* ---------- the trips, before the question (about 2.5 s) ---------- */
  const TRIPS = {
    /** So fat that he rolls away. */
    roll(done) {
      const y = C.hy, w = C.hw * 1.2, from = C.x; C.hold = true; S.fx('swish', .3); const over = (a, b, turns, ms, then) => { let last = -1; run(ms, p => { C.x = mix(a, b, p); C.r = turns * 360 * p; C.lift = Math.abs(Math.sin(p * Math.PI * 3)) * K.u * .5; const j = Math.floor(p * 3); if (j !== last) { last = j; if (j) S.fx('bounce', .32, .8 + j * .06); } }, then); };
      over(from, -w, -2, 1000, () => { C.x = K.W + w; at(160, () => over(K.W + w, C.hx, -1, 760, () => { C.r = C.lift = 0; C.y = y; C.hold = false; C.squash(2); S.fx('thump', .34); puffs(); dizzy(700); at(480, done); })); });
    },
    /** Go uses him as a trampoline. */
    tramp(done) { const hh = [1.5, 2.6, 6], hit = i => { C.squash(2.6 + i * .5); S.fx('boing', .22, .8 + i * .16); wobble(400, .05); goTo(i === 2 ? () => ({ x: head().x - K.u, y: -K.u, h: head().h }) : head, i === 2 ? .5 : .42 + i * .1, K.u * (i === 2 ? .3 : hh[i]), i ? i : 0, () => { if (i < 2) hit(i + 1); else { G.el.hidden = true; at(120, done); } }); }; G.pos = { x: head().x, y: -K.u * .2, h: head().h }; S.fx('fall', .14, 1.4); goTo(head, .34, 0, 0, () => hit(0)); },
    /** He blows up like a balloon and flies away. */
    float(done) {
      const y = C.hy; C.hold = true; S.fx('inflate', .36); run(520, p => { C.puff = p * .5; }, () => run(800, p => { C.y = y - (y + K.u) * EASE.in(p) * 1.05; C.x = C.hx - K.u * 3.2 * EASE.in(p); C.r = Math.sin(p * 12) * 9; }, () => at(260, () => {
        S.fx('pfft', .36); C.puff = 0; run(820, p => { const q = 1 - p; C.x = C.hx - Math.sin(p * 9) * K.u * 5 * q; C.y = y - (y + K.u) * q * q; C.r = 720 * q; }, () => { C.r = 0; C.x = C.hx; C.y = y; C.hold = false; C.squash(2.6); S.fx('thump', .36); puffs(); dizzy(600); at(420, done); });
      })));
    },
    /** Go runs into his belly. */
    jelly(done) {
      const hh = C.hw * .62, x = () => C.x - C.hw * (.2 + .24 * wide()[0]); S.fx('run', .3); gfly = false; G.el.hidden = false; G.dash({ x: -K.u * 3, y: C.hy, h: hh }, { x: x(), y: C.hy, h: hh }, .62, () => {
        S.fx('boing', .3, .75); C.squash(-2.4); wobble(1300, .17); K.shake(.4); goTo({ x: -K.u * 4, y: C.hy - K.u * 3, h: hh }, .55, K.u * 1.6, -2, () => { G.el.hidden = true; }); at(800, () => { jaw(true); S.fx('squeak', .3, 1.3); jump(.3, 260); at(200, () => jaw(false)); }); at(1400, done);
      });
    }
  };

  /* ---------- the ends: the class found everything ---------- */
  const ENDS = {
    /** The biggest burp in the world. */
    giant(done) {
      wobble(560, .09); S.fx('strain', .2, 1.2); run(560, p => { C.puff = .35 * p; }, () => {
        C.puff = 0; jaw(true); burp(.5, .55); S.fx('boom', .24, .7); K.shake(1.5); C.squash(-3.4); const m = mouth(), w = K.act(h('b', { class: 'wk-burp' }, 'BURP!'), 1, {}); w.el.style.width = 'auto'; run(900, p => w.put({ x: mix(m.x, K.W * .4, EASE.out(Math.min(1, p * 2))), y: m.y - K.u * 1.2, s: Math.min(1, p * 5) * (1 + .05 * Math.sin(p * 50)), r: -6 }), w.bye);
        for (let i = 0; i < 7; i++) { const A = K.act(svg('gas'), 1.4 + Math.random(), {}).put({ x: m.x, y: m.y, s: .1, r: 0 }), dy = (Math.random() - .5) * K.u * 7; A.go({ x: -K.u * 2, y: m.y + dy }, 760 + i * 60, { s: 1, r: -200 + i * 60, wait: i * 45 }, A.bye); } wobble(700, .1); at(1150, () => { jaw(false); C.squash(1); done(); });
      });
    },
    /** All the air goes out, and he flies round the room. */
    balloon(done) {
      const X = C.hx, Y = C.hy, { W, H, u } = K, way = [[X, Y], [W * .55, H * .55], [W * .2, H * .35], [W * .12, H * .8], [W * .42, H * .98], [W * .62, H * .45], [W * .8, H * .3], [X, Y]]; jaw(true); burp(.4, .8); S.fx('pfft', .4, .8); at(480, () => S.fx('pfft', .34, 1)); at(960, () => S.fx('pfft', .3, 1.25)); C.hold = true; el.classList.add('front');
      const at0 = q => { const s = Math.min(way.length - 1.001, q * (way.length - 1)), i = Math.floor(s), t = s - i, g = j => way[clamp(j, 0, way.length - 1)], f = d => { const [a, b, c1, e] = [g(i - 1)[d], g(i)[d], g(i + 1)[d], g(i + 2)[d]]; return .5 * (2 * b + (c1 - a) * t + (2 * a - 5 * b + 4 * c1 - e) * t * t + (3 * b - a - 3 * c1 + e) * t * t * t); }; return [f(0), f(1)]; };
      run(1650, p => { const [x, y] = at0(p); C.x = x; C.y = y; C.r = 1080 * p; C.sx = C.sy = 1 - .35 * Math.sin(p * Math.PI); }, () => { Object.assign(C, { x: X, y: Y, r: 0, sx: 1, sy: 1, hold: false }); el.classList.remove('front'); jaw(false); C.squash(2.6); S.fx('thump', .34); puffs(); dizzy(1500); done(); }); void u;
    },
    /** Still hungry? He eats Go. */
    go(done) {
      const hh = C.hw * .6, x = C.x - C.hw * .72; S.fx('run', .28); G.el.hidden = false; gfly = false; G.dash({ x: -K.u * 3, y: C.hy, h: hh }, { x, y: C.hy, h: hh }, .5, () => at(160, () => {
        jaw(true); S.fx('tongue', .3); C.squash(-1.8); goTo(() => { const m = mouth(); return { x: m.x, y: m.y + hh * .1, h: hh * .3 }; }, .28, K.u * .6, .5, () => {
          G.el.hidden = true; jaw(false); S.fx('chomp', .36); C.puff = .4; C.squash(2); talk.flash('Oops!', 700); at(820, () => { wobble(260, .07); at(260, () => { jaw(true); burp(.42, 1); C.puff = 0; hat.hidden = false; const m = mouth(); G.pos = { x: m.x, y: m.y + hh * .1, h: hh * .3 }; goTo({ x, y: C.hy, h: hh }, .5, K.u * 1.5, -1, () => { S.fx('thump', .3); K.bits('puff', { x, y: C.hy }, 4, { far: .9, ms: 420 }); jaw(false); done(); }); }); });
        });
      }));
    }
  };
  const joke = bag(JOKES), trip = bag(TRIPS), end = bag(ENDS), QUEST = 'What did I eat?';

  return {
    ask: QUEST, no: 'No, I didn’t!', all: 'Burp!', jokes: JOKES, trips: TRIPS, ends: ENDS, C, els: [el, G.el, talk.el], mouth, say: talk.say,
    look() { jaw(true); return 'Feed me!'; },
    place(b, floor) { C.hw = Math.min(b.w * .78, (floor - b.y - K.u * 1.25) * .96); C.hx = b.x + b.w * .57 - C.hw * .1; C.hy = floor; if (!C.set) { C.set = true; C.x = C.hx; C.y = -K.u; } C.size(el); el.style.setProperty('--cw', px(C.hw)); const top = floor - C.hw * 1.12, bh = clamp(top - b.y - K.u * .3, K.u * .8, K.u * 1.5), bw = Math.min(b.w, K.u * 4.9); talk.place(b.x + (b.w - bw) / 2, Math.max(b.y, top - K.u * .34 - bh), bw, bh); },
    start(k, done) {
      throat.replaceChildren(); el.classList.remove('front'); tint(''); C.reset(); Object.assign(C, { k, n: 0, f: 0, puff: 0, shake: 0, hold: true }); hat.hidden = true; gfly = false; G.el.hidden = true; tag(0); jaw(true); S.fx('fall', .14, 1.3);
      run(400, p => { C.y = mix(-K.u, C.hy, EASE.in(p)); }, () => { C.hold = false; C.y = C.hy; C.squash(2.6); S.fx('thump', .34); puffs(); at(330, done); });
    },
    take(done, last) {
      jaw(true); run(320, p => { C.r = -8 * p; }); at(560, () => run(200, p => { C.r = -8 * (1 - p); })); if (!last) return at(1080, done);
      // the last one: his mouth is so full that Go has to help
      at(620, () => { talk.say('Mmmpf!'); S.fx('strain', .2, 1.3); wobble(620, .09); }); at(900, () => { G.pos = { x: head().x, y: -K.u * .2, h: head().h }; goTo(head, .34, 0, 0, () => { C.squash(3.4); S.fx('thump', .36); at(60, () => S.fx('gulp', .4)); talk.say(''); puffs(); goTo({ x: head().x + K.u, y: -K.u, h: head().h }, .5, K.u * .5, 1, () => { G.el.hidden = true; }); }); }); at(1900, done);
    },
    got() { C.n++; tag(C.n); jaw(false); C.squash(1.9); S.fx('gulp', .36); wobble(420, .06); },
    mix(done) { jaw(false); trip()(done); },
    less() { C.n = Math.max(0, C.n - 1); tag(C.n); },
    right() { this.less(); jaw(true); burp(.3, 1.15 + Math.random() * .3); talk.flash('Yes, I did!', 1000, QUEST); const my = C.turn = (C.turn || 0) + 1; at(430, () => { if (C.turn === my) jaw(false); }); },
    wrong(done) { C.turn = (C.turn || 0) + 1; joke()(); at(1430, done); },
    open(done) { C.turn = (C.turn || 0) + 1; jaw(true); S.fx('yawn', .2, 1.2); run(240, p => { C.r = 7 * p; }, done); }, shut(done) { jaw(false); S.fx('gulp', .3); C.squash(1.4); run(180, p => { C.r = 7 * (1 - p); }, done); },
    end(all, done) { C.turn = (C.turn || 0) + 1; if (all) end()(done); else jump(.4, 340, done); },
    frame(dt) { C.f += ((C.k ? C.n / C.k * (C.k > 4 ? 1.15 : 1) : 0) - C.f) * (1 - Math.exp(-dt * 9)); C.step(dt); const [a, b] = wide(); const A = a * (1 + C.shake), D = b * (1 - C.shake * .6); belly.style.transform = 'scale(' + A.toFixed(3) + ',' + D.toFixed(3) + ')'; arm.style.transform = 'translate(' + (-152 * (A - 1) / 6.4).toFixed(2) + '%,' + (-288 * (D - 1) / 7.57).toFixed(2) + '%)'; el.style.transform = C.css(); if (!gfly && !G.el.hidden) G.frame(dt); }
  };
};

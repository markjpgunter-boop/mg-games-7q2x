'use strict';
/* ===================== WATCH AND MEMORISE: who's on the bus? (25 Dec 2026) =====================
   One more way to play (see js/pdg/memory-case.js for what the game asks of a way). Every picture gets on the bus and sits behind a window of its own; then the blind
   comes down, with its number on it. The class asks "Is the zebra on the bus?" Right = "Yes!" and that window opens. Wrong = "No!" and somebody silly looks out of the roof.
   The bus is drawn on 640 x 560 (tools/draw_case.py): it stands on line 545 and drives to the left. WIN(k) = where the windows are when there are k pictures.
   JOKES, TRIPS and ENDS as in the suitcase: a new entry joins the mix by itself. */
PdgMemoryWays.bus = K => {
  const { S, run, at, mix, EASE, px } = K, { svg, bag, bubble, body, part } = PdgMemoryKit(K), C = body(640, 560, 545, 300), G = S.go(), talk = bubble();
  const roof = h('div', { class: 'wk-roof' }), wins = h('div', { class: 'wk-wins' }), door = svg('bus-door'), driver = h('div', { class: 'wk-driver' }, S.img('go')), wing = svg('croc/wing'), car = h('div', { class: 'wk-car' }, svg('bus'), wins, driver, door), wheels = [svg('bus-wheel'), svg('bus-wheel')], el = h('div', { class: 'wk-body wk-bus' }, roof, car, wing, wheels);
  door.className = 'wk-door'; wing.className = 'wk-wing'; wheels.forEach((e, i) => { e.className = 'wk-wheel'; e.style.left = [8.6, 68.6][i] + '%'; }); G.el.hidden = true; G.el.classList.add('wk-go'); let gfly = false, seats = [];
  Object.assign(C, { k: 4, n: 0, spin: 0, lx: 0, drive: 0, door: 0, doorTo: 0 });

  const WIN = k => { const up = k > 6 ? 5 : Math.min(k, 4), low = Math.max(0, k - up), row = (x0, x1, y, hh, n, gap) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * ((x1 - x0 + gap) / n), y, w: (x1 - x0 + gap) / n - gap, h: hh })); return [...row(58, 598, 92, 122, up, 16), ...row(294, 598, 284, 112, low || 2, 16).map(o => Object.assign(o, { spare: !low }))]; };
  const DOOR = [218, 385], mouth = it => { const w = it && seats.find(s => s.it === it); return w ? C.P(w.x + w.w / 2, w.y + w.h / 2) : C.P(...DOOR); };
  const blind = (w, up, quiet) => { if (!w) return; if (!quiet && w.up !== up) S.fx(up ? 'open' : 'tile', up ? .24 : .36, up ? 1.3 : .8); w.up = up; w.el.classList.toggle('up', up); };
  const honk = r => { S.fx('quack', .34, r || .8); C.squash(1.4); }, puffs = () => [70, 570].forEach(x => K.bits('puff', C.P(x, 540), 3, { far: .9, ms: 420 })), smoke = n => K.bits('puff', C.P(632, 490), n || 3, { far: 1.4, ms: 560 });
  /** It drives from a to b in ms; bump = how high it jumps on the way, in units. */
  const drive = (a, b, ms, bump, done, ease) => { C.hold = true; S.fx('tractor', .24, 1.1); smoke(); run(ms, p => { C.x = mix(a, b, (EASE[ease] || EASE.lin)(p)); const w = Math.abs(Math.sin(p * Math.PI * (bump > .5 ? 3 : 6))); C.lift = w * (bump || .08) * K.u; C.r = Math.cos(p * Math.PI * (bump > .5 ? 3 : 6)) * (bump > .5 ? 7 : 1); }, () => { C.lift = C.r = 0; if (done) done(); }); };
  /** It comes in from the right and brakes. */
  const arrive = done => { drive(K.W + C.hw * .8, C.hx, 720, .1, () => { S.fx('skid', .24); C.hold = false; run(260, p => { C.r = -7 * Math.sin(p * Math.PI); }, () => { C.r = 0; C.squash(1); if (done) done(); }); }, 'out'); };

  /** Somebody comes up behind the roof. x = where, H = how tall, both in points of the drawing. */
  const who = (e, H, x, cls) => { const T = part(roof, e, H, 640, 560).put({ x, y: 80 + H }); if (cls) T.el.classList.add(cls); return T; };
  const up = (T, sound, v, r) => { T.to({ y: 78 }, 240, 'back', null, 60); if (sound) at(130, () => S.fx(sound, v, r)); return T; }, down = (T, wait, H) => T.to({ y: 90 + H }, 200, 'in', T.bye, wait || 1080), sway = (T, deg, times) => run(760, p => T.put({ r: Math.sin(p * Math.PI * 2 * times) * deg }), null, 280);
  const JOKES = {
    gran() { const T = up(who(S.img('gran-look'), 270, 320), 'hmm', .36); sway(T, 7, 1); down(T, 1080, 270); },
    monkey() { const T = up(who(S.img('monkey'), 280, 330), 'monkey', .38); sway(T, 12, 3); down(T, 1080, 280); },
    sheep() { const T = who(svg('climb/sheep'), 170, 330); [0, 1, 2].forEach(i => { at(60 + i * 420, () => S.fx('boing', .16, 1 + i * .15)); run(410, p => T.put({ y: 250 - 4 * p * (1 - p) * (230 + i * 40), r: (i % 2 ? -1 : 1) * 16 * Math.sin(p * Math.PI) }), i === 2 ? T.bye : null, 60 + i * 420); }); },
    clop() { const T = up(who(S.img('cast/clop'), 250, 330), 'clop', .4); sway(T, 4, 1.5); down(T, 1080, 250); },
    tada() { const T = up(who(S.img('cast/tada'), 250, 320), 'tada', .22); run(760, p => T.put({ y: 78 - Math.abs(Math.sin(p * Math.PI * 3)) * 50, r: Math.sin(p * 18) * 8 }), null, 300); down(T, 1080, 250); },
    worm() { const T = who(S.img('cast/worm'), 230, 150); T.to({ y: 78 }, 200, 'back', null, 60); at(110, () => S.fx('squeak', .32, .8)); run(800, p => T.put({ x: 150 + 330 * p, y: 78 - Math.abs(Math.sin(p * Math.PI * 4)) * 24 }), null, 260); down(T, 1080, 230); },
    honk() { honk(.7); K.shake(.5); at(60, () => C.squash(-2.6)); at(330, () => { honk(.9); C.squash(-2.4); }); at(700, () => { S.fx('pfft', .3); smoke(9); run(420, p => { C.r = Math.sin(p * 30) * 3 * (1 - p); }, () => { C.r = 0; }); }); },
    /** A wheel comes off. */
    wheel() { S.fx('clank', .32); wheels[0].style.visibility = 'hidden'; const p0 = C.P(110, 490), A = K.act(svg('bus-wheel'), C.hw * .185 / K.u, {}).put({ x: p0.x, y: p0.y, s: 1, r: 0 }), d = C.hw * .75; run(260, p => { C.r = -9 * EASE.back(p); }); A.go({ x: p0.x - d, y: p0.y }, 480, { r: -260, ease: 'out' }, () => A.go({ x: p0.x, y: p0.y }, 420, { r: 40, ease: 'in', wait: 70 }, () => { A.bye(); wheels[0].style.visibility = ''; S.fx('clank', .3, 1.2); run(180, p => { C.r = -9 * (1 - p); }, () => { C.r = 0; C.squash(1.6); }); })); }
  };

  /* ---------- the trips, before the question (2 to 3 s) ---------- */
  const TRIPS = {
    /** Over the hills. */
    hills(done) { honk(1); drive(C.x, -C.hw * .8, 1150, .95, () => at(160, () => arrive(() => at(140, done))), 'in'); [330, 660, 980].forEach(t => at(t, () => S.fx('bounce', .28))); },
    /** Loop the loop. */
    loop(done) {
      const u = K.u, y = C.hy, cx = K.W * .42, R = Math.min((y - u * .3) / 2, u * 4), m = C.hw * 245 / 640, ring = h('i', { class: 'wk-loop' }); Object.assign(ring.style, { left: px(cx - R), top: px(y - R * 2), width: px(R * 2), height: px(R * 2) }); K.top.append(ring); S.fx('swish', .24);
      drive(C.x, cx, 560, .08, () => { S.fx('slide', .3); run(900, p => { const a = Math.PI * 2 * EASE.io(p); C.x = cx - (R - m) * Math.sin(a); C.y = y - R + (R - m) * Math.cos(a) + m; C.r = a * 180 / Math.PI; C.spin -= 14; }, () => { C.r = 0; C.y = y; drive(cx, -C.hw * .8, 480, .08, () => { ring.remove(); arrive(() => at(120, done)); }); }); }, 'in');
    },
    /** A UFO takes it, and drops it again. */
    ufo(done) {
      const u = K.u, y = C.hy, w = C.hw * 1.25, e = h('div', { class: 'wk-ufo' }, h('i'), S.img('ufo')), A = K.act(e, w / u, {}), top = Math.max(u * 1.1, y - C.hw * 1.05), hh = w * 430 / 610; e.style.height = px(hh); A.put({ x: -w, y: top * .6, s: 1, r: 0 }); S.fx('ufo', .3);
      A.go({ x: C.hx, y: top - hh * .1 }, 620, { ease: 'out' }, () => { e.classList.add('on'); C.hold = true; run(520, p => { C.y = y - EASE.in(p) * C.hw * .34; C.r = Math.sin(p * 16) * 6; }, () => { const x0 = C.x, y0 = C.y, a0 = A.y; run(720, p => { const q = EASE.in(p), dx = -(K.W * .9) * q, dy = -u * 7 * q * q; C.x = x0 + dx; C.y = y0 + dy; C.r = Math.sin(p * 14) * 8; A.put({ x: C.hx + dx, y: a0 + dy }); }, () => { A.bye(); C.x = C.hx; C.r = 0; C.y = -u; at(240, () => { S.fx('fall', .2, 1.2); run(420, p => { C.y = mix(-u, y, EASE.in(p)); }, () => { C.hold = false; C.squash(3.4); S.fx('boom', .22, 1.2); K.shake(1); puffs(); at(380, done); }); }); }); }); });
    },
    /** A giant hand plays with it. */
    hand(done) {
      const y = C.hy, u = K.u, A = K.act(svg('magic/hand'), C.hw * .62 / u, { cls: 'wk-hand' }), hold = () => { const p = C.P(320, 60); A.put({ x: p.x, y: p.y - C.hw * .22 + C.lift * 0, r: 180 + C.r, s: 1 }); }; const p0 = C.P(320, 60); A.put({ x: p0.x, y: -u * 4, r: 180, s: 1 }); S.fx('whirl', .2);
      A.go(() => { const p = C.P(320, 60); return { x: p.x, y: p.y - C.hw * .22 }; }, 380, { ease: 'out' }, () => { S.fx('squeak', .26, .9); C.squash(1.6); C.hold = true; const x0 = C.x, to = K.W * .2; [0, 420, 840].forEach(t => at(t, () => S.fx('tractor', .2, 1.9)));
        run(1500, p => { const q = p < .5 ? p * 2 : 2 - p * 2, e = EASE.io(q); C.x = mix(x0, to, e); C.lift = Math.abs(Math.sin(p * Math.PI * 4)) * u * 1.6; C.r = Math.sin(p * Math.PI * 8) * 9; hold(); }, () => { C.lift = C.r = 0; C.x = C.hx; C.hold = false; C.squash(1.8); S.fx('thump', .3); A.go({ x: C.hx, y: -u * 5 }, 340, { ease: 'in' }, A.bye); at(330, done); }); });
    }
  };

  /* ---------- the ends: the class found everybody ---------- */
  const ENDS = {
    /** A party on the bus. */
    party(done) {
      const l = shuffle(S.CAST.filter(n => PDG_WIDE[n] < 1.08)).slice(0, 4);   // the narrow ones: nobody stands in front of anybody S.fx('tada', .24); for (let i = 0; i < 6; i++) at(i * 330, () => { C.squash(1.8); if (i % 2) honk(1 + (i % 3) * .12); else S.fx('clap', .3); });
      l.forEach((n, i) => { const x = 92 + i * 152, T = who(S.img('cast/' + n), 165, x); T.to({ y: 74 }, 260, 'back', null, 80 + i * 110); run(1300, p => T.put({ y: 74 - Math.abs(Math.sin(p * Math.PI * 4 + i)) * 95, r: Math.sin(p * 16 + i) * 14 }), null, 350 + i * 110); T.to({ y: 270 }, 220, 'in', T.bye, 2150 + i * 40); }); at(2500, done);
    },
    /** It falls to pieces, and Go drives on with the steering wheel. */
    pieces(done) {
      const u = K.u, y = C.hy; C.hold = true; S.fx('clank', .3); run(520, p => { C.r = Math.sin(p * 40) * 3; }, () => {
        C.r = 0; el.classList.add('flat'); wheels.forEach((w, i) => { const p = C.P([110, 494][i], 490), A = K.act(svg('bus-wheel'), C.hw * .185 / u, {}).put({ x: p.x, y: p.y, s: 1, r: 0 }); A.go({ x: i ? K.W + u * 2 : -u * 2, y: p.y }, i ? 620 : 1500, { r: i ? 700 : -1500, arc: u * .4 }, A.bye); }); S.fx('crack', .36);
        run(180, p => { C.y = y + C.hw * .09 * p; }, () => { S.fx('thump', .34); K.shake(.8); at(240, () => { S.fx('boom', .24, 1.1); K.bits('puff', C.P(320, 400), 16, { far: 3.4, w: 4, ms: 800 }); el.style.visibility = 'hidden';
          const hh = C.hw * .52, st = h('div', { class: 'wk-steer' }, svg('steer')); G.el.append(st); G.el.hidden = false; gfly = false; G.home = G.pos = { x: C.hx - C.hw * .1, y, h: hh }; G.mode = 'home'; at(560, () => { honk(1.2); at(260, () => { S.fx('run', .32); talk.say(''); G.dash({ x: C.hx - C.hw * .1, y, h: hh }, { x: K.W + u * 3, y, h: hh }, .75, () => { G.el.hidden = true; st.remove(); done(); }); }); }); }); });
      });
    },
    /** It has wings! */
    fly(done) { const y = C.hy, x = C.x; el.classList.add('winged'); S.fx('magic', .24); C.hold = true; run(560, p => { C.squash(0); C.lift = Math.abs(Math.sin(p * Math.PI * 2)) * K.u * .3; }, () => { S.fx('flap', .34); talk.say(''); at(420, () => S.fx('flap', .3, 1.1)); at(800, () => S.fx('flap', .24, 1.2)); run(1500, p => { const q = EASE.in(p); C.lift = 0; C.x = x - K.u * 2.2 * Math.sin(p * 5) * (1 - p) - K.W * .5 * q; C.y = y - (y + C.hw) * q + Math.sin(p * 22) * K.u * .22; C.r = 14 * q + Math.sin(p * 22) * 2; }, () => { el.classList.remove('winged'); done(); }); }); }
  };
  const joke = bag(JOKES), trip = bag(TRIPS), end = bag(ENDS), QUEST = K.who ? 'Who’s on the bus?' : 'What’s on the bus?';

  function build(k) {
    seats = WIN(k); wins.replaceChildren(...seats.map((w, i) => { w.face = h('div', { class: 'wk-seat' }); w.el = h('div', { class: 'wk-win' + (w.spare ? ' spare' : ''), style: 'left:' + (w.x / 6.4).toFixed(2) + '%;top:' + (w.y / 5.6).toFixed(2) + '%;width:' + (w.w / 6.4).toFixed(2) + '%;height:' + (w.h / 5.6).toFixed(2) + '%' }, w.face, !w.spare && h('div', { class: 'wk-blind' }, h('b', null, i + 1))); return w.el; }));
  }
  build(4);
  return {
    ask: QUEST, no: 'No!', all: 'Open!', jokes: JOKES, trips: TRIPS, ends: ENDS, C, els: [el, G.el, talk.el], mouth, say: talk.say,
    look: () => 'Next, please!',
    place(b, floor, big) {
      const room = floor - b.y - K.u * (big ? 1.2 : 2.5); C.hw = Math.min(b.w * .98, room / .87); C.hx = b.x + b.w / 2; C.hy = floor; if (!C.set) { C.set = true; C.x = K.W + C.hw; C.y = floor; } C.size(el); el.style.setProperty('--cw', px(C.hw));
      const top = floor - C.hw * .87, bh = clamp(top - b.y - K.u * .3, K.u * .8, K.u * 1.3), bw = Math.min(b.w, K.u * 4.9); talk.place(b.x + (b.w - bw) / 2, Math.max(b.y, top - K.u * (big ? .34 : 1.65) - bh), bw, bh);
    },
    start(k, done) { roof.replaceChildren(); el.classList.remove('flat', 'winged'); el.style.visibility = ''; wheels.forEach(e => { e.style.visibility = ''; }); C.reset(); Object.assign(C, { k, n: 0, door: 0, doorTo: 0, x: K.W + C.hw }); C.lx = C.x; gfly = false; G.el.hidden = true; G.el.querySelectorAll('.wk-steer').forEach(e => e.remove()); build(k); arrive(() => { honk(1); at(200, done); }); },
    take(done, last) {
      C.doorTo = 1; S.fx('swish', .2); if (!last) return at(1330, done);
      // the last one: the bus is full, and the door won't shut
      [620, 900, 1180].forEach((t, i) => { at(t, () => { C.doorTo = 0; S.fx('clank', .26, 1 + i * .1); C.squash(1.4 + i * .5); }); if (i < 2) at(t + 130, () => { C.doorTo = .6; S.fx('boing', .14, 1.3); }); }); at(1500, () => honk(1)); at(1850, done);
    },
    got(it) { const w = seats[C.n++]; if (!w) return; w.it = it; w.face.replaceChildren(hasPic(it) ? pic(it) : S.img('star')); C.squash(1.3); S.fx('place'); C.doorTo = C.n < C.k ? 0 : C.doorTo; at(90, () => blind(w, true)); at(780, () => blind(w, false)); },
    mix(done) { trip()(done); },
    less(it) { const w = seats.find(s => s.it === it); if (w) { w.out = true; blind(w, true, true); } },
    right(it) { this.less(it); S.fx('open', .24, 1.3); C.squash(-1.2); talk.flash('Yes!', 1000, QUEST); },
    wrong(done) { joke()(); at(1430, done); },
    open(done) { seats.forEach((w, i) => { if (w.it) at(i * 50, () => blind(w, true, i > 1)); }); if (done) at(300, done); }, shut(done) { seats.forEach((w, i) => { if (w.it && !w.out) at(i * 50, () => blind(w, false, i > 1)); }); C.squash(1.2); at(320, done); },
    end(all, done) { if (all) end()(done); else { honk(.7); at(300, done); } },
    frame(dt) {
      C.step(dt); C.spin += (C.x - C.lx) / (C.hw * .09) * 57.3; const moving = Math.abs(C.x - C.lx) > .3; C.lx = C.x; C.door += (C.doorTo - C.door) * (1 - Math.exp(-dt * 16)); door.style.transform = 'scaleX(' + (1 - C.door * .86).toFixed(3) + ')'; const j = Math.sin(C.t * (moving ? 40 : 21)) * (moving ? .7 : .28);
      car.style.transform = 'translateY(' + j.toFixed(2) + '%)'; roof.style.transform = car.style.transform; wheels.forEach(e => { e.style.transform = 'rotate(' + (C.spin % 360).toFixed(1) + 'deg)'; }); driver.firstChild.style.transform = 'translate(' + (Math.sin(C.t * 3) * 3).toFixed(1) + '%,' + (Math.sin(C.t * 21) * 1.4).toFixed(1) + '%) scaleX(-1)'; if (el.classList.contains('winged')) wing.style.transform = 'rotate(' + (Math.sin(C.t * 19) * 38 - 24).toFixed(1) + 'deg)';
      el.style.transform = C.css(); if (!gfly && !G.el.hidden) G.frame(dt);
    }
  };
};

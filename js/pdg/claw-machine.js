'use strict';
/* ===================== CLAW MACHINE, new look (24 Dec 2026) =====================
   A real crane machine: a sign, a glass box, and a front panel with three lights, a joystick, the big buttons and the prize door. It plays as before:
   1. The crane lowers three pictures. The class says the word: Right = one more light (grip 1, 2, 3), Wrong = the crane lets the picture fall.
   2. Go pushes the crane along its rail, the class shouts "Stop! Drop!", the teacher taps Drop! (on the front panel).
   3. The lights say what the crane can lift: red = small, yellow = medium, green = giant. The points (1, 2 or 3) are pure luck and have nothing to do with the size (Mark, 24 Dec). The numbers are secret (Mark, 24 Dec): none on the creatures or the lights. The creatures it can lift jump when a light comes on.
      Strong enough = the prize is always won: it falls down the hole, Pop eats it and pops it out big with a "?", and then the points are shown (REVEAL). Too weak = it slips out, and the missing light blinks.
   The prizes are the creatures. Each one you win stands on the shelves at the edges of the screen, and is a new friend in the top bar and the class photo.
   No sentences on the screen (Mark, 24 Dec). Same id and options as js/games/claw-machine.js, which the normal page still uses.
   Drawings: pics/pdg/crane/*.svg, made by tools/draw_crane.py. The machine is MW x MH units; layout() makes it as big as the screen allows. */
PdgShow.remake('claw', () => {
  let c = null, st = null, T = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', art = n => 'pics/pdg/crane/' + n + '.svg', one = (n, cls) => h('img', { src: art(n), class: cls || '', alt: '', draggable: 'false' });
  /* In units: the rail, the floor where the creatures stand, the hole, how far the crane swings, and how far below the rail its fingertips are when it is up. */
  const MW = 1220, MH = 1000, RAIL = 292, FLOOR = 668, HOLE = 179, MIN = 330, MAX = 1030, REACH = 152, HOME = 1010, ASKS = 3, REVEAL = 1500;
  const BOX = { 1: [130, 122], 2: [186, 170], 3: [268, 224] }, COL = { 1: '#F03E40', 2: '#FFD430', 3: '#5BC763' }, LAMP = { 1: [306, 824, 78], 2: [385, 824, 96], 3: [482, 824, 118] };
  /* How wide each creature is for its height. BIG = the ones that look good as the giant. */
  const AR = { arms: 1.18, bean: 1.52, bigeye: .83, blob: .93, cloud: 1.27, cyclops: .9, flip: .61, hotdog: 1.5, kidney: 1.05, lolly: .52, pear: .55, plank: .63, potato: 1.25, red: 1.12, runner: 1.19, shaggy: 1.03, sun: .98, tall: .57, teeth: .81, three: 1.26, waver: 1.12, worm: 1.38 };
  const BIG = ['arms', 'bigeye', 'blob', 'cloud', 'cyclops', 'potato', 'red', 'shaggy', 'sun', 'teeth', 'three', 'waver'];
  const fitIn = (who, w, hh) => AR[who] > w / hh ? [w, w / AR[who]] : [hh * AR[who], hh], play = (e, frames, ms, easing) => e.animate && e.animate(frames, { duration: ms, easing: easing || 'ease-in-out' });
  const HOP = [{ transform: 'none' }, { transform: 'scale(1.12,.82)', offset: .18 }, { transform: 'translateY(-30%) scale(.95,1.08)', offset: .5 }, { transform: 'scale(1.08,.88)', offset: .84 }, { transform: 'none' }];

  /* ---------- where everything stands ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), k = Math.min((H - u * .12) / MH, (W - u * 3.4) / MW), mw = MW * k, mx = (W - mw) / 2, my = H - MH * k; Object.assign(st, { u, W, H, k, mx, my });
    st.m.style.transform = 'translate(' + px(mx) + ',' + px(my) + ') scale(' + k.toFixed(4) + ')';
    const at = (e, x, y, w, hh) => Object.assign(e.style, { left: px(mx + x * k), top: px(my + y * k), width: px(w * k), height: px(hh * k) });
    [st.yes, st.drop].forEach(b => { at(b, 795, 736, 382, 160); }); at(st.no, 566, 736, 200, 160); [st.yes, st.drop, st.no].forEach(b => { b.style.setProperty('--su', px(160 * k / 1.9)); b.style.setProperty('--gk', (160 * k / 1.9 / 74).toFixed(3)); });
    at(st.hold, 235, 0, 750, 700); at(st.win, 0, 0, MW, MH); st.pop.at(mx + 26 * k, my + 968 * k, 282 * k); if (st.word) S.fit(st.card);
    shelves(mx);
  }
  /** The prize shelves: whole class = half on the left, half on the right; teams = a place for each team, under its name. */
  function shelves(room) {
    const { u, W, H, k } = st, pad = u * .16, zw = room - pad * 1.2 - 10 * k, nz = st.zones.length;
    st.zones.forEach((z, i) => {
      const right = i % 2, two = nz > 2 && !(nz === 3 && i === 1), top0 = two && i > 1 ? H / 2 + u * .1 : u * .15, hh = two ? H / 2 - u * .25 : H - u * .3, x = right ? W - pad - zw : pad; let top = top0;
      if (T) { const e = T.el.children[i], s = Math.min(u, zw / 2.35), eh = s * 1.42; Object.assign(e.style, { position: 'absolute', left: px(x), top: px(top0), width: px(zw), height: px(eh) }); e.style.setProperty('--su', px(s)); top += eh; }
      Object.assign(z.box.style, { left: px(x), top: px(top), width: px(zw), height: px(top0 + hh - top) }); const n = z.n, bw = u * .1, area = top0 + hh - top - bw * 2, board = u * .2, iw = zw - bw * 2; let best = null;
      for (let cols = 1; cols <= 4; cols++) { const rows = Math.ceil(n / cols), cw = iw / cols, ch = area / rows - board - u * .1, q = Math.min(cw, ch); if (!best || q > best.q * 1.04) best = { cols, rows, cw, ch, q }; }
      const { cols, rows, cw, ch } = best, step = area / rows; while (z.boards.length < rows - 1) { const e = h('i', { class: 'cm-board' }); z.boards.push(e); z.box.append(e); } while (z.boards.length > rows - 1) z.boards.pop().remove();
      z.boards.forEach((e, q) => Object.assign(e.style, { top: px(step * (q + 1) - board), height: px(board) })); const foot = q => top + bw + step * (Math.floor(q / cols) + 1) - (Math.floor(q / cols) < rows - 1 ? board : 0) + u * .03, mid = q => x + bw + cw * (q % cols + .5);
      z.stars.forEach((e, q) => { const d = Math.min(cw, ch) * .42; e.hidden = q < z.prizes.length; Object.assign(e.style, { left: px(mid(q) - d / 2), top: px(foot(q) - (ch + d) / 2), width: px(d) }); });
      z.prizes.forEach((p, q) => { const f = { 1: .74, 2: .88, 3: 1 }[p.size], [w, hq] = fitIn(p.who, cw * .96 * f, Math.min(ch, cw * 1.5) * f); Object.assign(p.el.style, { left: px(mid(q) - w / 2), top: px(foot(q) - hq), width: px(w), height: px(hq) }); });
    });
    if (T) T.fit();
  }

  /* ---------- the creatures in the machine ---------- */
  function toy(slot, fall) {
    const inside = st.toys.map(t => t.who), free = l => l.filter(w => !inside.includes(w)), won = st.won.map(x => x.who), all = slot.size === 3 ? BIG : S.CAST, fresh = free(all).filter(w => !won.includes(w));
    const who = shuffle((fresh.length ? fresh : free(all)).slice())[0], [w, hh] = fitIn(who, ...BOX[slot.size]), pic1 = S.img('cast/' + who), body = h('div', { class: 'cm-b', style: '--d:' + (-Math.random() * 3).toFixed(2) + 's' }, pic1);
    const el = h('div', { class: 'cm-toy', style: 'width:' + px(w) + ';height:' + px(hh) + ';--tc:' + COL[slot.size] }, body), p = { who, size: slot.size, slot, x: slot.x, w, h: hh, top: FLOOR - hh + slot.y, el, body };
    st.toys.push(p); st.w.append(el); put(p); el.classList.toggle('ok', p.size <= st.grip);
    if (fall) { play(el, [{ transform: 'translateY(' + px(-p.top - 60) + ')', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .62 }, { transform: 'scale(1.16,.72)', offset: .72 }, { transform: 'translateY(-12%) scale(.96,1.06)', offset: .85 }, { transform: 'none' }], 620, 'linear'); c.later(() => S.fx('bounce'), 390); }
  }
  const put = p => Object.assign(p.el.style, { left: px(p.x - p.w / 2), top: px(p.top) });
  const hop = (p, n) => { for (let i = 0; i < (n || 1); i++) c.later(() => play(p.body, HOP, 430), i * 430); };

  /* ---------- the crane: st.cx = where it is on the rail, st.L = how far down, st.a = how far it swings ---------- */
  function place() {
    st.trolley.style.transform = 'translateX(' + px(st.cx) + ')'; st.hang.style.transform = 'translate(' + px(st.cx) + ',' + RAIL + 'px) rotate(' + st.a.toFixed(2) + 'deg)'; st.cable.style.height = px(Math.max(0, st.L + 22)); st.claw.style.transform = st.midw.style.transform = 'translateY(' + px(st.L) + ')';
    st.f1.style.transform = 'rotate(' + st.open.toFixed(1) + 'deg)'; st.f2.style.transform = 'scaleX(-1) rotate(' + st.open.toFixed(1) + 'deg)'; st.stick.style.transform = 'rotate(' + (st.lean || 0).toFixed(1) + 'deg)';
  }
  const ease = (a, b, q) => a + (b - a) * Math.min(1, q);
  function step(dt) {
    if (!st) return; dt = Math.min(dt, .05); st.pop.frame(dt); const m = st.mode, was = st.cx; let push = 0;
    if (m === 'swing') {
      st.cx += st.dir * st.speed * dt; push = st.dir; if (st.cx > MAX) { st.cx = MAX; st.dir = -1; } else if (st.cx < MIN) { st.cx = MIN; st.dir = 1; }
      st.toys.forEach(p => { const near = Math.abs(p.x - st.cx) < p.w * .42; if (near && !p.near && p.size <= st.grip) hop(p); p.near = near; });   // "Me! Me!": only the ones it can lift
    } else if (m === 'down') {
      st.cx = ease(st.cx, st.target.x, dt * 9); st.L = Math.min(st.to, st.L + 235 * dt); st.open = ease(st.open, 40, dt * 12); if (st.L >= st.to) { st.mode = 'wait'; c.later(grab, 160); }
    } else if (m === 'up') {
      const slow = st.weak || st.held && st.held.size === 3; st.L = Math.max(0, st.L - (st.weak ? 46 : slow ? 150 : 230) * dt); if (st.weak && st.held && st.L < st.slip) slipOut();
      if (st.L <= 0) { if (st.held) { st.mode = 'home'; S.fx('run', .22); } else { st.mode = 'wait'; c.later(endTurn, 420); } }
    } else if (m === 'home') { push = -1; st.dir = -1; st.cx = Math.max(HOLE, st.cx - 460 * dt); if (st.cx <= HOLE) { st.mode = 'wait'; c.later(letGo, 330); } }
    else if (m === 'back') { push = 1; st.dir = 1; st.cx = Math.min(HOME, st.cx + 640 * dt); if (st.cx >= HOME) { st.mode = 'idle'; st.dir = -1; } }
    if (m !== 'down' && m !== 'wait') st.open = ease(st.open, st.held ? st.shut : 20, dt * 14); else if (st.held) st.open = ease(st.open, st.shut, dt * 22);
    // it swings when it stops or turns round
    const v = dt > 0 ? (st.cx - was) / dt : 0; st.av += (v - st.pv) * (m === 'down' ? .02 : .1); st.pv = v; st.av += (-st.a * 42 - st.av * 2.6) * dt; st.a = clamp(st.a + st.av * dt, -14, 14);
    st.lean = ease(st.lean || 0, push * 26, dt * 9);
    // Go stands behind the trolley and pushes; when it turns round, he hops over to the other side
    const side = -st.dir * 80, d = side - st.off; if (Math.abs(d) > 1) st.off += Math.sign(d) * Math.min(Math.abs(d), 620 * dt); else st.off = side;
    st.air = Math.sqrt(Math.max(0, 1 - (st.off / 80) * (st.off / 80))) * 30; st.go.speed = push ? (m === 'swing' ? .35 + st.speed / 700 : .95) : 0; st.go.frame(dt); if (st.weak && st.held) st.go.el.style.translate = px(Math.sin(performance.now() / 28) * 4); else if (st.go.el.style.translate) st.go.el.style.translate = '';
    place();
  }

  /* ---------- 1. three words for three lights ---------- */
  function nextItem() { if (!st.deck.length) { st.deck = shuffle(c.items.slice()); if (st.deck.length > 1 && st.deck[st.deck.length - 1] === st.last) st.deck.reverse(); } return (st.last = st.deck.pop()); }
  function grip(n) { st.grip = n; [1, 2, 3].forEach(i => { const e = st.lamps[i - 1], on = i <= n, was = e.classList.contains('on'); e.classList.remove('need'); e.classList.toggle('on', on); if (on && !was) play(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.42)', offset: .3 }, { transform: 'scale(.94)', offset: .65 }, { transform: 'scale(1)' }], 460); }); st.toys.forEach(p => { const ok = p.size <= n; if (ok && !p.el.classList.contains('ok')) hop(p); p.el.classList.toggle('ok', ok); }); }
  const buttons = (...on) => [st.yes, st.no, st.drop].forEach(b => { const see = on.includes(b); if (see) b.classList.remove('ring', 'off'); if (see && b.hidden) { b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); } b.hidden = !see; st.joy.classList.toggle('see', !on.includes(st.no)); });
  function showWord() { if (st.word) return; st.word = true; st.wordBtn.hidden = true; if (!st.card.querySelector('.solo')) st.card.append(h('div', { class: 'pg-w' }, c.word(st.it))); S.fit(st.card); }
  function ask() {
    if (!st) return; if (st.asked >= ASKS) return power(); PdgMusic.mix('soft'); const it = st.it = nextItem(); st.asked++; st.word = false; st.wordBtn.hidden = false;
    st.card.replaceChildren(hasPic(it) ? pic(it, 'pg-pic') : h('div', { class: 'pg-w solo' }, clueText(it) || c.word(it)), st.wordBtn); st.card.style.setProperty('--c', S.COLS[(st.n = (st.n || 0) + 1) % 6]);
    st.hold.className = 'cm-hold'; void st.hold.offsetWidth; st.hold.className = 'cm-hold in'; S.fit(st.card); S.fx('swish', .16); c.later(() => { if (st) { st.can = true; buttons(st.no, st.yes); } }, st.asked === 1 ? 380 : 240);
  }
  function answer(ok) {
    if (!st || !st.can) return; Sfx.unlock(); st.can = false; const it = st.it; c.record(it, ok); showWord(); [st.yes, st.no].forEach(b => b.classList.add('off')); c.later(() => c.say(it), ok ? S.AFTER : 420);
    if (ok) { st.yes.classList.add('ring'); S.bell(.2); star(++st.right); } else S.fx('aww');
    c.later(() => { if (!st) return; st.hold.className = 'cm-hold ' + (ok ? 'up' : 'fall'); if (!ok) S.fx('fall', .16); }, 1350); c.later(ask, 1350 + (ok ? 260 : 420));
  }
  /** A right answer: a star flies from the picture to the next light, and the light goes on. */
  function star(n) {
    const e = S.img('star', 'cm-star'), [x, y] = LAMP[n], { mx, my, k } = st, x0 = mx + 610 * k, y0 = my + 420 * k, x1 = mx + x * k, y1 = my + y * k, s = 130 * k; Object.assign(e.style, { left: px(x1 - s / 2), top: px(y1 - s / 2), width: px(s) }); st.root.append(e);
    play(e, [{ transform: 'translate(' + px(x0 - x1) + ',' + px(y0 - y1) + ') scale(.4)' }, { transform: 'translate(' + px((x0 - x1) * .7) + ',' + px((y0 - y1) * .9) + ') scale(1.7) rotate(120deg)', offset: .35 }, { transform: 'scale(.7) rotate(360deg)' }], 430, 'ease-in'); c.later(() => { e.remove(); S.fx('lamp'); grip(n); }, 420);
  }
  /** Three words done: the crane starts. No right answer: the red light comes on anyway, so there is always something to win. */
  function power() { buttons(); st.joy.classList.add('see'); if (st.right) return c.later(swing, 120); c.later(() => { S.fx('lamp'); grip(1); }, 250); c.later(swing, 900); }

  /* ---------- 2. the crane ---------- */
  function swing() { if (!st) return; PdgMusic.mix('full'); st.m.classList.add('live'); st.dir = -1; st.mode = 'swing'; st.toys.forEach(p => { p.near = false; }); buttons(st.drop); }
  function drop() {
    if (!st || st.mode !== 'swing') return; Sfx.unlock(); const gap = p => Math.abs(p.x - st.cx) - p.w / 2, p = st.target = st.toys.slice().sort((a, b) => gap(a) - gap(b))[0]; st.drop.classList.add('off', 'ring'); S.fx('select'); S.fx('crane');
    st.to = Math.max(20, p.top + Math.min(p.h * .5, 78) - RAIL - REACH); st.shut = { 1: 8, 2: 16, 3: 27 }[p.size]; st.mode = 'down'; c.later(() => { if (st && st.mode !== 'swing') st.drop.hidden = true; }, 500);
  }
  function grab() {
    if (!st) return; const p = st.held = st.target; st.weak = st.grip < p.size; st.slip = st.L - 34; S.fx('clamp'); play(p.body, [{ transform: 'none' }, { transform: 'scale(.86,1.1)', offset: .4 }, { transform: 'none' }], 260);
    p.x = st.cx; st.hang.insertBefore(p.el, st.claw); p.el.classList.add('held'); Object.assign(p.el.style, { left: px(-p.w / 2), top: '0px' }); p.dy = p.top - RAIL - st.L; hangs(p);
    if (st.weak) { p.el.classList.add('heavy'); S.fx('strain', .26); } c.later(() => { if (st) { st.mode = 'up'; if (!st.weak) S.fx('crane', .22, 1.2); } }, 260);
  }
  /** What the crane holds hangs from it: called on every frame by the loop. */
  function hangs(p) { p.el.style.transform = 'translateY(' + px(p.dy + st.L) + ')'; }
  function back(p) { p.el.classList.remove('held', 'heavy'); p.el.style.transform = ''; st.w.append(p.el); }
  function slipOut() {
    const p = st.held, y = RAIL + st.L + p.dy; st.held = null; st.weak = false; p.x = p.slot.x; back(p); put(p); S.fx('boing'); shout('Too heavy!', p.x, p.top - 10);
    play(p.el, [{ transform: 'translate(' + px(st.cx - p.x) + ',' + px(y - p.top) + ')', easing: 'ease-in' }, { transform: 'scale(1.2,.68)', offset: .32 }, { transform: 'translateY(-14%) scale(.94,1.08)', offset: .6 }, { transform: 'scale(1.06,.92)', offset: .84 }, { transform: 'none' }], 560, 'linear'); st.lamps[p.size - 1].classList.add('need');
  }
  function shout(t, x, y) { const e = h('b', { class: 'pg-word cm-shout', style: 'left:' + px(st.mx + clamp(x, 330, 880) * st.k) + ';top:' + px(st.my + y * st.k) }, t); st.root.append(e); c.later(() => e.remove(), 1500); }
  /** Over the hole: it falls in, tumbles down, and Pop eats it. */
  function letGo() {
    if (!st) return; const p = st.held, y = RAIL + st.L + p.dy; st.held = null; p.x = HOLE; p.top = y; st.w.append(p.el); p.el.classList.remove('held'); p.el.style.transform = ''; put(p); const q = Math.min(1, 128 / p.w); S.fx('fall', .2);
    play(p.el, [{ transform: 'none' }, { transform: 'translateY(' + px(660 - y - p.h) + ')', offset: .5 }, { transform: 'translateY(' + px(700 - y - p.h * .6) + ') scale(' + q.toFixed(2) + ',1.12)', offset: .62 }, { transform: 'translateY(' + px(740 - y) + ') scale(' + q.toFixed(2) + ',1.12)' }], 520, 'ease-in'); st.toys.splice(st.toys.indexOf(p), 1);
    c.later(() => { p.el.remove(); S.fx('chute'); st.pop.chew(true); st.pop.gulp(); st.mode = 'back'; }, 500); c.later(() => prize(p), 1250);
  }

  /* ---------- 3. the prize ---------- */
  function prize(p) {
    if (!st) return; st.pop.chew(false); const t = T ? st.team : 0, val = 1 + rnd(3), pts = val * (T ? T.mult || 1 : 1), hh = { 1: 400, 2: 490, 3: 590 }[p.size], [w, h1] = fitIn(p.who, hh * 1.25, hh), k = st.k, img = S.img('cast/' + p.who, 'cm-big'), tag = h('b', { class: 'cm-tag big', style: '--tc:' + (T ? T.cols[t] : COL[val]) }, '?'), rays = one('burst', 'cm-rays');
    st.win.replaceChildren(rays, img, tag); st.win.className = 'cm-win on'; const y = 452, set = (e, x, y1, ww, h2) => Object.assign(e.style, { left: px((x - ww / 2) * k), top: px((y1 - h2 / 2) * k), width: px(ww * k), height: px(h2 * k) }), r = { 1: 640, 2: 760, 3: 880 }[p.size];
    set(rays, 640, y, r, r); set(img, 640, y, w, h1); set(tag, 640 + r * .36, y + r * .3, 190, 190); tag.style.fontSize = px(92 * k); st.m.classList.add('live'); play(rays, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.08) rotate(6deg)', offset: .75 }, { transform: 'none' }], 480);
    S.outOfPop(img, st.pop, st.root); c.later(() => { if (!st) return; tag.textContent = '+' + pts; tag.classList.add('show'); S.fx(val === 3 ? 'fanfare' : 'jackpot'); if (T) T.add(t, val); else c.addScore(val); play(img, [{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-7deg)', offset: .25 }, { transform: 'scale(1.05,.93)', offset: .5 }, { transform: 'translateY(-9%) rotate(7deg)', offset: .75 }, { transform: 'none' }], 620); st.toys.forEach((q, i) => c.later(() => hop(q, 2), i * 70)); }, REVEAL);
    st.won.push(p); c.later(() => shelf(p, img, t), REVEAL + (val === 3 ? 1900 : 1500));
  }
  /** It flies to its place on the shelf, and a friend joins the line in the top bar. */
  function shelf(p, img, t) {
    if (!st) return; const z = st.zones[T ? t : (st.won.length - 1) % 2], from = img.getBoundingClientRect(), pic1 = S.img('cast/' + p.who); p.el = h('div', { class: 'cm-prize' }, pic1); z.prizes.push({ who: p.who, size: p.size, el: p.el }); st.root.append(p.el); layout();
    const to = p.el.getBoundingClientRect(), dx = from.left + from.width / 2 - to.left - to.width / 2, dy = from.top + from.height / 2 - to.top - to.height / 2; st.win.className = 'cm-win'; S.fx('zip', .24);
    play(p.el, [{ transform: 'translate(' + px(dx) + ',' + px(dy) + ') scale(' + (from.height / to.height).toFixed(3) + ')', easing: 'cubic-bezier(.4,0,.7,1)' }, { transform: 'translate(' + px(dx * .4) + ',' + px(dy * .4 - st.u * 1.6) + ') scale(' + (1 + (from.height / to.height - 1) * .4).toFixed(3) + ') rotate(' + (dx > 0 ? -200 : 200) + 'deg)', offset: .5, easing: 'cubic-bezier(.4,0,.8,.7)' }, { transform: 'rotate(' + (dx > 0 ? -360 : 360) + 'deg)', offset: .88 }, { transform: 'scale(1.18,.76)', offset: .94 }, { transform: 'none' }], 680, 'linear');
    c.later(() => { S.fx('stamp'); S.friend(p.el, p.who); play(pic1, HOP, 480); }, 610); const last = st.turn >= st.total; if (last) c.stopClock(); c.later(() => { if (!last) toy(p.slot, true); }, 760); c.later(endTurn, last ? 1500 : 1300);
  }

  /* ---------- turns ---------- */
  function endTurn() {
    if (!st) return; st.m.classList.remove('live'); if (st.turn >= st.total) { c.stopClock(); return c.finish(); }
    if (st.cx < HOME) st.mode = 'back'; else st.mode = 'idle'; st.target = null; st.turn++; c.progress(st.turn, st.total); if (T) { st.team = (st.turn - 1) % T.n; T.setTurn(st.team); } st.asked = 0; st.right = 0; grip(0); ask();
  }

  return {
    blurb: 'Say three words to switch on the lights. Then shout “Stop! Drop!”. More lights = bigger prizes!',
    init(ctx) {
      c = ctx; const teams = c.g.mode === 'teams'; T = teams ? S.teams(c.teams(0)) : null; const each = +c.g.turns || 3, total = teams ? T.n * each : +c.g.drops || 5;
      st = { total, turn: 0, team: 0, cx: HOME, L: 0, a: 0, av: 0, pv: 0, open: 20, shut: 10, dir: -1, off: 80, air: 0, mode: 'idle', deck: [], last: null, toys: [], won: [], grip: 0, asked: 0, right: 0, speed: { slow: 180, normal: 290, fast: 460 }[c.g.speed] || 290, pop: S.host(), go: S.go(), held: null };
      st.zones = Array.from({ length: teams ? T.n : 2 }, (_, i) => ({ n: teams ? each : Math.max(3, Math.ceil(total / 2)), boards: [], prizes: [], box: h('div', { class: 'cm-case pdg-w pdg-w' + [3, 6, 5, 2][i] }) })); st.zones.forEach((z, i) => { z.box.style.setProperty('--c', T ? T.cols[i] : ['#CFE0FF', '#BFEBC1'][i]); z.stars = Array.from({ length: z.n }, () => S.img('star', 'cm-empty')); });
      // the machine, from back to front: wall and floor, the creatures, Go and the crane, then the sign, the posts and the panel
      st.cable = h('i', { class: 'cm-cable' }); st.f1 = one('finger', 'cm-f'); st.f2 = one('finger', 'cm-f r'); const mid = one('finger-mid', 'cm-mid'); st.claw = h('div', { class: 'cm-claw' }, st.f1, st.f2, one('hub', 'cm-hub')); 
      st.midw = h('div', { class: 'cm-claw' }, mid); st.hang = h('div', { class: 'cm-hang' }, st.cable, st.midw, st.claw); st.trolley = one('trolley', 'cm-trolley'); st.w = h('div', { class: 'cm-w' }); st.go.el.classList.add('cm-go');
      st.lamps = [1, 2, 3].map(n => { const [x, y, d] = LAMP[n]; return h('div', { class: 'cm-lamp', style: 'left:' + (x - d / 2) + 'px;top:' + (y - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px;font-size:' + d * .4 + 'px' }, one('lamp-' + n), one('lamp-' + n + '-on', 'lit')); });
      st.stick = one('stick', 'cm-stick'); st.joy = h('div', { class: 'cm-joy' }, st.stick, one('stick-base', 'cm-base'));
      const bulbs = Array.from({ length: 14 }, (_, i) => h('i', { class: 'cm-bulb', style: 'left:' + (i < 7 ? 41 : 1159) + 'px;top:' + (178 + i % 7 * 76) + 'px;--n:' + (i % 2) }));
      st.m = h('div', { class: 'cm-m' }, one('back', 'cm-full'), h('div', { class: 'cm-in' }, st.w, h('div', { class: 'cm-w cm-crane' }, st.trolley, st.go.el, st.hang)), one('front', 'cm-full'), S.img('logo', 'cm-logo'), bulbs, st.lamps, st.joy);
      st.wordBtn = S.small('Word', () => { if (st && st.can) { showWord(); c.say(st.it); } }, 'cm-word'); st.card = h('div', { class: 'pg-card cm-card pdg-w pdg-w3' }); st.hold = h('div', { class: 'cm-hold up' }, h('i', { class: 'cm-rope' }), st.card, h('div', { class: 'cm-grip' }, one('finger', 'cm-f'), one('finger', 'cm-f r'), one('hub', 'cm-hub')));
      st.yes = S.button('Right', '#5BC763', 1, () => answer(true), 'ding'); st.no = S.button('Wrong', '#FFD430', 5, () => answer(false)); st.no.classList.add('n'); st.drop = S.button('Drop!', '#F03E40', 7, drop, 'ding'); st.win = h('div', { class: 'cm-win' }); st.back = h('div', { class: 'cm-back' }, st.zones.map(z => [z.box, z.stars]));
      c.stage.append(st.root = h('div', { class: 'pg-root cm-root' }, st.back, T && T.el, st.m, st.pop.el, st.no, st.yes, st.drop, st.hold, st.win)); if (T) T.el.classList.add('many', 'cm-teams'); buttons(); st.joy.classList.add('see');
      let x = 268; shuffle([1, 1, 2, 2, 3]).forEach(size => { const w = BOX[size][0] * .95; toy({ size, x: x + w / 2, y: Math.round(Math.random() * 14 - 4) }); x += w; });
      st.go.top = () => ({ x: st.cx + st.off, y: 283 - st.air, h: 118, face: st.dir }); st.go.mode = 'ride'; c.onResize(layout); layout(); if (c.g.music !== 'off') PdgMusic.ready('claw');
    },
    start() { if (c.g.music !== 'off') PdgMusic.start('claw', 'soft'); c.loop(dt => { step(dt); if (st && st.held) hangs(st.held); }); endTurn(); },
    destroy() { PdgMusic.stop(.3); c = null; st = null; T = null; }
  };
});

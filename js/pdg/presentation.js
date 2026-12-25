'use strict';
/* ===================== PRESENTATION, new look (25 Dec 2026) =====================
   Big flashcards for teaching new words. The card is in the middle, as big as the screen allows, and it stands still: the characters only
   move at the sides, and only between two cards.
     Pop (left) has all the cards in his tummy and spits them out, one at a time.
     Swipe left, or Again = the card goes back into Pop's mouth and comes back at the end. He gets a little fatter for every card he keeps.
     Swipe up or down, or Got it! = the class knows it: a new friend joins the line, and the climber in the tall window (right) goes up, with a
       higher note each time. CLIMBS = eight of them (a surprise each time; the four for a season only in that season).
     Swipe right, or Undo = one step back. Tap the card = hide or show the word (Word only: the picture). Pop's speech bubble = Listen.
   No cards left: all the words together in one picture, to say them once more. Again = Pop eats them all and starts again, Finish = the class photo.
   Same id, options (Show, Order) and swipes as js/games/presentation-magic.js, which the normal page still uses. Its sister game is magic-cards.js. */
PdgShow.remake('present', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', SIDE = 3.7;   // SIDE = how wide the left and the right column are, in units
  const COLS = S.COLS;

  /* ---------- the climb: a tall window on the right ---------- */
  /* when = the months in which "Surprise" may choose it (a Halloween witch in April would be odd); you can always choose it yourself. */
  const day = () => { const d = new Date(); return (d.getMonth() + 1) * 100 + d.getDate(); };   // 25 December = 1225
  const CLIMBS = {
    space: { name: 'Go in the rocket', make: () => PdgFlight(S.fx) },   // js/pdg/flight.js
    tree: { name: 'The monkey in the jungle', make: () => PdgClimbs.monkey(S.fx) },   // js/pdg/climbs.js
    ladder: { name: 'Go in the bell tower', make: () => PdgClimbs.tower(S.fx) },
    sea: { name: 'The octopus in the sea', make: () => PdgClimbs.octopus(S.fx) },   // js/pdg/climbs-more.js
    summer: { name: 'Summer: ice cream', make: () => PdgClimbs.ice(S.fx), when: d => d >= 601 && d <= 930 },
    halloween: { name: 'Halloween: the witch', make: () => PdgClimbs.witch(S.fx), when: d => d >= 1001 && d <= 1031 },
    xmas: { name: 'Christmas: Santa', make: () => PdgClimbs.santa(S.fx), when: d => d >= 1125 && d <= 1225 },
    newyear: { name: 'New Year: the sheep', make: () => PdgClimbs.sheep(S.fx), when: d => d >= 1226 || d <= 115 }
  };
  /** One word more (up) or less. Halfway something special happens. */
  function climb(up) { if (!st.fly) return; const k = st.known.length; if (up) st.fly.go(k, st.total >= 6 && k === Math.ceil(st.total / 2)); else st.fly.back(k); }

  /* ---------- where everything is ---------- */
  function layout() {
    const { W, H, su: u } = c.size(), cw = Math.min(W - 2 * SIDE * u, H * 1.06), side = (W - cw) / 2, bw = Math.min(side - u * .85, u * 3.9), top = u * .4, foot = H - u * .42, lx = Math.max(u * .4 + bw / 2, side / 2 - u * .1), rx = W - lx;
    Object.assign(st, { u, W, H, cw, cx: W / 2, cy: top + (H - u * .95) / 2, chh: H - u * .95, rx });
    const at = (b, col, x, hh, f) => { b.style.cssText = '--c:' + col + ';left:' + px(x - bw / 2) + ';top:' + px(foot - hh) + ';width:' + px(bw) + ';height:' + px(hh); const e = b.querySelector('span'); let z = u * f; e.style.fontSize = px(z); for (let i = 0; i < 20 && e.offsetWidth > bw - u * .5; i++) e.style.fontSize = px(z *= .94); };
    at(st.againBtn, '#FFD430', lx, u * 1.5, .85); at(st.gotBtn, '#5BC763', rx, u * 1.75, 1.05);
    st.base = Math.min(bw * 1.06, u * 3.6); st.popX = lx; st.popY = foot - u * 1.5 + u * .06; const ew = Math.min(u * 1.9, bw * .66), eh = ew * .78; st.eh = eh; fat(0, true);
    Object.assign(st.ear.style, { left: px(lx - ew * .42), width: px(ew), height: px(eh) });
    Object.assign(st.undoBtn.style, { left: px(lx - bw / 2), top: px(top) });
    if (st.fly) { const pw = Math.min(side - u * .6, u * 4.2); st.fly.layout({ x: Math.min(rx - pw / 2, W - u * .3 - pw), y: top, w: pw, h: foot - u * 1.75 - u * .3 - top, u }); }
    [...st.root.querySelectorAll('.pf')].forEach(place); if (st.all) grid();
  }
  function place(card) { Object.assign(card.style, { left: px(st.cx - st.cw / 2), top: px(st.cy - st.chh / 2), width: px(st.cw), height: px(st.chh) }); fit(card); }
  /** The word as big as it can be: one line for a word, two lines for a sentence under a picture; alone it may fill the card. */
  function fit(card) {
    const e = card.querySelector('.pf-w'), s = e && e.firstChild; if (!s || !e.offsetParent) return; const solo = card.classList.contains('nop'), long = S.long(s.textContent), max = card.clientHeight * (solo ? .84 : long ? .27 : .2), w = e.clientWidth + 1;
    let f = st.u * (solo ? 3 : long ? 1.15 : 1.75); s.style.fontSize = px(f); for (let i = 0; i < 40 && (s.offsetWidth > w || s.offsetHeight > max); i++) s.style.fontSize = px(f *= .94);
  }
  /** Pop's tummy: a little fatter for every card he keeps for later. */
  function fat(dt, now) { const want = 1 + .045 * Math.min(5, st.deck.filter(e => e.kept).length); st.fat = now ? want : st.fat + (want - st.fat) * Math.min(1, dt * 9); if (!now && Math.abs(want - st.fat) < .002 && st.popF === want) return; st.popF = Math.abs(want - st.fat) < .002 ? want : 0; const hh = st.base * st.fat; st.pop.at(st.popX - hh * .845 / 2, st.popY, hh); st.ear.style.top = px(st.popY - hh * 1.01 - st.eh - st.u * .36); }

  /* ---------- the cards ---------- */
  function reset() {
    const its = c.g.order === 'set' ? c.pool.filter(i => c.items.includes(i)) : shuffle(c.items.slice());
    st.deck = its.map((it, i) => ({ it, col: COLS[i % 6], n: i % 8 + 1 })); st.total = st.deck.length; st.known = []; st.hist = []; st.again = new Map(); st.fin = false;
  }
  function show(quick) {
    const e = st.deck[0]; $('#g-progress').textContent = st.known.length + ' / ' + st.total; st.undoBtn.classList.toggle('off', !st.hist.length); if (!e) return finished();
    e.kept = false; const it = e.it, p = hasPic(it), card = h('div', { class: 'pg-card pf pdg-w pdg-w' + e.n, style: '--c:' + e.col }, p && pic(it, 'pf-pic'), h('div', { class: 'pf-w' }, h('span', null, c.word(it))), h('b', { class: 'pf-tag' }));
    card.classList.toggle('nop', !p || c.g.show === 'word'); card.classList.toggle('now', p && c.g.show === 'pic'); st.card = card; st.root.insertBefore(card, st.root.firstChild); place(card); hook(card); if (!quick) out(card);
    st.deck.slice(1, 4).forEach(x => { if (x.it.image) new Image().src = x.it.image; });   // the next pictures are ready before Pop needs them
  }
  const mouth = () => { const m = st.pop.mouth(); return [m.x - st.cx, m.y - st.cy]; };
  /** Pop spits the card out. It can be swiped at once. */
  function out(card) {
    const [x, y] = mouth(); st.pop.gulp(); S.fx('pop', .3);
    if (card.animate) card.animate([{ transform: 'translate(' + px(x) + ',' + px(y) + ') scale(.03) rotate(-30deg)', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'scale(1.025) rotate(.6deg)', offset: .76 }, { transform: 'none' }], { duration: 330 });
  }
  /** The card leaves: into Pop's mouth, or off the screen (sign: -1 = up, 1 = down). d = how far it was dragged. */
  function away(card, eaten, sign, d) {
    const from = 'translate(' + px(d ? d.dx : 0) + ',' + px(d ? d.dy : 0) + ') rotate(' + (d ? d.dx / 30 : 0) + 'deg)', [x, y] = mouth(); card.classList.add('gone'); card.style.transform = from; if (!card.animate) return card.remove();
    const a = card.animate(eaten ? [{ transform: from, easing: 'ease-in' }, { transform: 'translate(' + px(x * .7) + ',' + px(y * .5) + ') scale(.4) rotate(-14deg)', offset: .6 }, { transform: 'translate(' + px(x) + ',' + px(y) + ') scale(.03) rotate(-50deg)' }]
      : [{ transform: from, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translate(' + px(d ? d.dx * 1.4 : 0) + ',' + px(sign * st.H * 1.1) + ') rotate(' + (d ? d.dx / 25 : sign * -5) + 'deg)' }], { duration: eaten ? 270 : 250, fill: 'forwards' });
    a.onfinish = () => card.remove(); setTimeout(() => card.remove(), 400);
  }
  const wait = (fn, ms) => { const my = ++st.token; st.busy = true; c.later(() => { if (st && st.token === my) fn(); }, ms); }, free = ms => wait(() => { st.busy = false; }, ms);
  function again(d) {
    if (!st || st.busy) return; if (st.fin) return over(); const e = st.deck.shift(); if (!e) return; st.hist.push({ k: 'again', e }); st.deck.push(e); st.again.set(e.it.id, (st.again.get(e.it.id) || 0) + 1);
    const alone = st.deck.length === 1; st.pop.chew(false); away(st.card, true, 0, d); c.later(() => { if (!st) return; S.fx('chomp', .3); st.pop.gulp(); e.kept = !alone; }, 200); wait(() => { show(); free(200); }, alone ? 560 : 400);   // the last card: he keeps it a moment longer
  }
  function got(sign, d) {
    if (!st || st.busy) return; if (st.fin) return done(); const e = st.deck.shift(); if (!e) return; const more = S.friends().length < 30; st.hist.push({ k: 'known', e, more }); st.known.push(e); const end = !st.deck.length;
    if (more) S.friend(st.card); away(st.card, false, sign || -1, d); if (end) S.bell(.2); else S.note(st.known.length - 1); climb(true); wait(() => { show(); if (!st.fin) free(200); }, end ? 620 : 150);
  }
  function undo() {
    if (!st || st.busy) return; const last = st.hist.pop(); if (!last) return; const e = last.e; S.fx('back'); e.kept = false; st.pop.chew(false);
    if (st.fin) { st.fin = false; st.all.remove(); st.all = null; st.gotBtn.querySelector('span').textContent = 'Got it!'; } else if (st.card) st.card.remove();
    if (last.k === 'again') { st.deck.splice(st.deck.lastIndexOf(e), 1); const n = st.again.get(e.it.id) - 1; if (n > 0) st.again.set(e.it.id, n); else st.again.delete(e.it.id); } else { st.known.splice(st.known.lastIndexOf(e), 1); if (last.more) S.unfriend(); climb(false); }
    st.deck.unshift(e); st.ear.hidden = !c.canSpeak; show(true); layout(); const [x, y] = mouth(), k = last.k === 'again'; if (st.card.animate) st.card.animate([{ transform: k ? 'translate(' + px(x) + ',' + px(y) + ') scale(.03)' : 'translate(0,' + px(-st.H) + ')' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); free(260);
  }
  /** Tap: hide or show the word. With "Word only": the picture. */
  function flip() { const e = st.deck[0]; if (!e || !st.card || !hasPic(e.it)) return; S.fx('flip', .3); st.card.classList.toggle(c.g.show === 'word' ? 'nop' : 'now'); fit(st.card); }
  /* swiping: the same way and the same distance as on the normal page */
  function hook(card) {
    let d = null; const tag = card.querySelector('.pf-tag'), dirOf = (x, y) => Math.abs(x) >= Math.abs(y) ? (x < 0 ? 'l' : 'r') : (y < 0 ? 'u' : 'd'), far = () => Math.max(50, st.cw * .2);
    card.addEventListener('pointerdown', ev => { if (st.busy || d) return; if (card.getAnimations) card.getAnimations().forEach(a => a.finish()); d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0 }; try { card.setPointerCapture(ev.pointerId); } catch (err) { /* ignore */ } card.style.transition = ''; });
    card.addEventListener('pointermove', ev => {
      if (!d || ev.pointerId !== d.id) return; d.dx = ev.clientX - d.x; d.dy = ev.clientY - d.y; const dist = Math.hypot(d.dx, d.dy), dir = dirOf(d.dx, d.dy);
      card.style.transform = 'translate(' + d.dx + 'px,' + d.dy + 'px) rotate(' + d.dx / 30 + 'deg)'; tag.className = 'pf-tag ' + dir; tag.textContent = { l: 'Again', r: 'Undo', u: 'Got it!', d: 'Got it!' }[dir]; tag.style.opacity = dist < 12 ? 0 : Math.min(1, dist / far()); st.pop.chew(dir === 'l' && dist > 20);
    });
    const end = ev => {
      if (!d || ev.pointerId !== d.id) return; const g = d, dist = Math.hypot(g.dx, g.dy), dir = dirOf(g.dx, g.dy); d = null; tag.style.opacity = 0; st.pop.chew(false);
      if (ev.type !== 'pointercancel' && dist >= far() && (dir !== 'r' || st.hist.length)) { if (dir === 'r') undo(); else if (dir === 'l') again(g); else got(dir === 'd' ? 1 : -1, g); if (card !== st.card || card.classList.contains('gone')) return; }
      card.style.transition = 'transform .2s ease-out'; card.style.transform = ''; if (ev.type !== 'pointercancel' && dist < 12) flip();
    };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  }

  /* ---------- no cards left: all the words together ---------- */
  function finished() {
    st.fin = true; st.card = null; st.ear.hidden = true; st.gotBtn.querySelector('span').textContent = 'Finish'; S.fx('win');
    const minis = st.known.map((e, i) => { const p = hasPic(e.it), b = h('button', { type: 'button', class: 'pf-mini pdg-w pdg-w' + (i % 8 + 1) + (p ? '' : ' nop'), style: '--c:' + e.col, onclick: () => { b.classList.remove('hey'); void b.offsetWidth; b.classList.add('hey'); if (c.canSpeak) c.say(e.it); } }, p && pic(e.it), h('span', null, h('i', null, c.word(e.it)))); return b; });
    st.all = h('div', { class: 'pf-all' }, minis); st.root.insertBefore(st.all, st.root.firstChild); grid(); layout(); S.deal(minis, st.pop, st.root, c, Math.min(90, 1300 / minis.length), () => { if (st && st.fin) st.busy = false; }, true); st.busy = true;
  }
  /** The most columns and rows that make the small cards as big as they can be. */
  function grid() {
    const n = st.known.length, u = st.u, pics = st.known.some(e => hasPic(e.it)), long = st.known.some(e => S.long(c.word(e.it))), k = pics ? (long ? 1.42 : 1.2) : .5, gap = u * .24, W = st.W - 2 * SIDE * u + u * .1, H = st.chh; let best = [0, 1];
    for (let q = 1; q <= n; q++) { const r = Math.ceil(n / q), w = Math.min((W - gap * (q - 1)) / q, (H - gap * (r - 1)) / r / k); if (w > best[0]) best = [w, q]; } const w = Math.min(best[0], u * 4.2), q = best[1], r = Math.ceil(n / q), hh = w * k, x0 = st.cx - (w * q + gap * (q - 1)) / 2, y0 = st.cy - (hh * r + gap * (r - 1)) / 2;
    st.all.classList.toggle('long', long); [...st.all.children].forEach((e, i) => {
      const row = Math.floor(i / q), inRow = row === r - 1 ? n - row * q : q, x = x0 + (q - inRow) * (w + gap) / 2 + (i % q) * (w + gap); e.style.cssText = '--c:' + st.known[i].col + ';left:' + px(x) + ';top:' + px(y0 + row * (hh + gap)) + ';width:' + px(w) + ';height:' + px(hh) + ';--t:' + px(w);
      const t = e.lastChild, s = t.firstChild; let f = w * (e.classList.contains('nop') ? .2 : .19); s.style.fontSize = px(f); for (let j = 0; j < 30 && (s.offsetWidth > t.clientWidth || s.offsetHeight > t.clientHeight + 1); j++) s.style.fontSize = px(f *= .93);
    });
  }
  /** Again at the end: Pop eats all the cards and the lesson starts from the beginning. */
  function over() {
    st.busy = true; const m = st.pop.mouth(), all = [...st.all.children], gap = Math.min(70, 900 / all.length); st.pop.chew(true); S.fx('chomp', .3); c.later(() => S.fx('chomp', .3), 420);
    all.forEach((e, i) => { const x = m.x - e.offsetLeft - e.offsetWidth / 2, y = m.y - e.offsetTop - e.offsetHeight / 2; if (e.animate) e.animate([{ transform: 'none', easing: 'ease-in' }, { transform: 'translate(' + px(x) + ',' + px(y) + ') scale(.03) rotate(-60deg)' }], { duration: 300, delay: i * gap, fill: 'both' }); });
    wait(() => { st.pop.chew(false); st.all.remove(); st.all = null; st.gotBtn.querySelector('span').textContent = 'Got it!'; st.ear.hidden = !c.canSpeak; reset(); climb(false); show(); free(250); }, 420 + all.length * gap);
  }
  function done() { st.busy = true; st.known.forEach(e => { const a = st.again.get(e.it.id) || 0; c.record(e.it, true, a ? 'again ' + plural(a, 'time') : ''); }); c.finish(); }
  function onKey(ev) {
    if (!st || ev.metaKey || ev.ctrlKey || ev.altKey) return; const k = ev.key;
    if (k === 'ArrowLeft') again(); else if (k === 'ArrowUp' || k === 'ArrowDown') got(k === 'ArrowDown' ? 1 : -1); else if (k === 'ArrowRight') undo(); else if ((k === ' ' || k === 'Enter') && !st.fin) flip(); else return; ev.preventDefault();
  }
  return {
    blurb: 'Big flashcards for teaching new words. Swipe up or down: they know it! Swipe left: Pop eats the card and it comes back later. Swipe right: undo. Tap the card to hide or show the word.',
    options: old.options.filter(o => o.key !== 'bar').concat([{ key: 'climb', label: 'Who climbs up?', choices: [['mix', 'Surprise'], ...Object.keys(CLIMBS).map(k => [k, CLIMBS[k].name]), ['off', 'Nobody']], def: 'mix', more: true }]),
    init(ctx) {
      c = ctx; const g = c.g.climb, keys = Object.keys(CLIMBS).filter(x => !CLIMBS[x].when || CLIMBS[x].when(day())), k = g === 'off' ? null : CLIMBS[g] ? g : (PdgShow.lastClimb = shuffle(keys.filter(x => x !== PdgShow.lastClimb))[0]);
      st = { pop: S.host(), token: 0, busy: true, fat: 1, deck: [], known: [], hist: [], u: c.size().su };
      st.againBtn = S.button('Again', '#FFD430', 5, () => again()); st.gotBtn = S.button('Got it!', '#5BC763', 1, () => got()); [st.againBtn, st.gotBtn].forEach(b => b.classList.add('n', 'pf-b')); st.undoBtn = S.small('Undo', undo, 'pf-undo off');
      st.ear = h('button', { type: 'button', class: 'pg-ear pf-ear', 'aria-label': 'Listen', onclick: () => { const e = !st.fin && st.deck[0]; if (e) { st.pop.gulp(); c.say(e.it); } } }, h('img', { src: GAME_ART.sound, alt: '' })); st.ear.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 14 34 6 48C30 42 46 26 52 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>'); st.ear.hidden = !c.canSpeak;
      if (k) st.fly = CLIMBS[k].make();
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.againBtn, st.gotBtn, st.undoBtn, st.pop.el, st.ear, st.fly && st.fly.el)); reset(); if (st.fly) st.fly.begin(st.total); c.onResize(layout); layout(); document.addEventListener('keydown', onKey);
    },
    start() { c.loop(dt => { if (!st) return; fat(dt); st.pop.frame(dt); if (st.fly) st.fly.frame(dt); }); wait(() => { show(); free(200); }, 250); },
    destroy() { document.removeEventListener('keydown', onKey); c = null; st = null; }
  };
});

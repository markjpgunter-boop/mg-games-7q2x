'use strict';
/* ===================== BINGO, new look (24 Dec 2026) =====================
   Go runs on the wheel, and Pop calls the word: the picture pops out of his mouth. Ding stands on the Bingo! button:
   press it, choose the child's card number, and he says whether it has a line.
   Same id, options and printed cards as js/games/bingo.js (the normal page still uses that one). The cards are rebuilt from
   the saved seed, so rng(), card() and lines() must stay exactly the same as in that file. */
PdgShow.remake('bingo', old => {
  let c = null, st = null; const S = PdgShow;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function card(pool, seed, k, size) {
    const r = rng(seed * 1000 + k), a = pool.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, size * size);
  }
  function lines(size) {
    const L = [];
    for (let i = 0; i < size; i++) { L.push(Array.from({ length: size }, (_, k) => i * size + k)); L.push(Array.from({ length: size }, (_, k) => k * size + i)); }
    L.push(Array.from({ length: size }, (_, k) => k * size + k)); L.push(Array.from({ length: size }, (_, k) => k * size + size - 1 - k));
    return L;
  }
  const poolOf = set => validItems(set).filter(hasVisual);
  const show = it => { const m = c.g.call, p = hasPic(it) && m !== 'word'; return m === 'listen' ? { pic: false, text: false } : { pic: p, text: !p || m !== 'pic' && !S.long(c.word(it)) }; };   // Listen only: an empty wheel, so it gives nothing away
  function layout() {
    const { W, H, su: u } = c.size(), D = Math.min(H - u * .5, W * .45 - u * .4), right = u * .35 + D, px = x => x.toFixed(1) + 'px', x0 = right + u * .3, x1 = W - u * .4;
    st.goH = u * 1.75; const popH = u * 2.95, bh = u * 1.75, by = H - u * .42 - bh, gw = (x1 - x0 - u * .75) * .42, strip = u * 1.15, sy = by - strip - u * .42;
    st.wheel.layout(D, right, H - Math.min((H - D) / 2, u * .9), st.goH + u * .16, popH);
    const put = (e, x, y, w, hh) => { Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(hh) }); };
    put(st.goBtn, x0, by, gw, bh); put(st.bingoBtn, x0 + gw + u * .75, by, x1 - x0 - gw - u * .75, bh);
    st.go.home = { x: x0 + u * .5, y: by + bh, h: u * 2 }; st.go.top = () => st.wheel.crown(st.goH);
    const cx = right + popH * 1.08; const ch = Math.min(sy - u * .73, (x1 - cx) * 1.25); put(st.card, cx, sy - u * .38 - ch, x1 - cx, ch); put(st.strip, cx, sy, x1 - cx, strip); S.fit(st.card);
  }
  function call(i) {
    const it = st.deck.splice(i, 1)[0], listen = c.g.call === 'listen', p = hasPic(it) && c.g.call !== 'word', w = c.word(it); st.called.push(it); st.card.style.setProperty('--c', st.wheel.colour(i));
    const fill = all => st.card.replaceChildren(...[h('b', { class: 'pg-num' }, st.called.length), !all && h('div', { class: 'pg-w solo' }, '?'), all && p && pic(it, 'pg-pic'), all && (c.g.call !== 'pic' || !p) && h('div', { class: 'pg-w' + (p ? '' : ' solo') }, w),
      h('div', { class: 'pg-row' }, c.canSpeak && S.speaker(() => c.say(it)), !all && S.small('Show', () => fill(true)))].filter(Boolean)) || S.fit(st.card);
    fill(!listen); st.card.classList.remove('wait'); S.outOfPop(st.card, st.wheel, st.root); c.later(() => c.say(it), S.AFTER);
    const mini = h('div', { class: 'pg-mini' }, listen ? '?' : hasPic(it) && c.g.call !== 'word' ? pic(it) : h('span', null, w)); st.strip.prepend(mini);
    c.progress(st.called.length, st.pool.length); st.wheel.draw(); st.wheel.kT = 1;
    st.go.jump('home', () => { st.busy = false; st.goBtn.classList.toggle('off', !st.deck.length); if (!st.deck.length) st.goBtn.lastChild.textContent = 'Done'; });
  }
  function spin() {
    if (!st || st.busy) return; if (!st.deck.length) return toast('All the words are called!');
    st.busy = true; Sfx.unlock(); st.goBtn.classList.add('off'); st.wheel.kT = st.wheel.kRide; const i = Math.floor(Math.random() * st.deck.length);
    st.go.jump('up', () => { st.wheel.squash(); st.wheel.spin(i, 2.6, () => { st.go.stop(); c.later(() => call(i), 350); }); });
  }
  /* ----- Bingo! ----- */
  function sheet(cls, ...kids) { if (st.over) st.over.remove(); st.over = h('div', { class: 'pg-over ' + cls }, kids); st.root.append(st.over); return st.over; }
  const shut = () => { if (st.over) { st.over.remove(); st.over = null; } };
  const grid = (items, size, hit, line) => h('div', { class: 'pg-grid', style: 'grid-template:repeat(' + size + ',minmax(0,1fr))/repeat(' + size + ',minmax(0,1fr))' }, items.map((it, i) => h('div', { class: (hit[i] ? 'hit' : '') + (line && line.includes(i) ? ' line' : '') }, hasPic(it) ? pic(it) : h('span', null, c.word(it)))));
  function bingo() {
    if (!st || st.busy || !st.called.length) return; const b = O.game.bingo || {}, n = +b.cards || 0; S.chime(.3);
    if (!b.seed || b.setId !== c.set.id || !n) {   // no cards printed from here: look at the called words together
      const k = Math.max(3, Math.ceil(Math.sqrt(st.called.length)));
      return sheet('blue', h('div', { class: 'pg-side' }, h('h2', null, 'Check the card!'), S.img('ding'), h('div', { class: 'pg-row' }, S.small('Not yet', () => no()), S.small('It\'s Bingo!', () => yes(''), 'pg-yes'))), h('div', { class: 'pg-board pdg-w pdg-w4', style: '--c:#FFD430' }, grid(st.called, k, st.called.map(() => 1))));
    }
    sheet('blue', h('div', { class: 'pg-side' }, h('h2', null, 'Which card?'), S.img('ding'), S.small('Back', shut)), h('div', { class: 'pg-board pdg-w pdg-w4', style: '--c:#FFD430' }, h('div', { class: 'pg-nums' }, Array.from({ length: n }, (_, k) => h('button', { type: 'button', onclick: () => check(k) }, k + 1)))));
  }
  function check(k) {
    const b = O.game.bingo, size = +b.size || 3, items = card(poolOf(c.set), b.seed, k, size), got = new Set(st.called), hit = items.map(it => got.has(it)), line = lines(size).find(l => l.every(i => hit[i]));
    const board = h('div', { class: 'pg-board pdg-w pdg-w6', style: '--c:' + (line ? '#5BC763' : '#fff') }, grid(items, size, hit, line)); if (line) yes('Card ' + (k + 1), board); else no('Card ' + (k + 1), board);
  }
  function yes(label, board) {
    const e = sheet('pink' + (board ? '' : ' solo'), h('div', { class: 'pg-side' }, label && h('small', null, label), h('h2', { class: 'big' }, 'Bingo!'), S.img('ding', 'pg-dance'), h('div', { class: 'pg-row' }, S.small('Carry on', shut), S.small('Finish', () => c.finish(), 'pg-yes'))), board, h('div', { class: 'pg-party' }, shuffle(S.CAST.slice()).slice(0, board ? 5 : 9).map((n, i) => { const x = S.img('cast/' + n); x.style.animationDelay = i * 70 + 'ms'; return x; })));
    [0, 260, 520].forEach(t => c.later(() => S.chime(.38), t)); c.later(() => c.sfx('fanfare'), 700); S.friend(e.querySelector('.pg-side img'));
  }
  function no(label, board) { c.sfx('aww'); const e = sheet('blue' + (board ? '' : ' solo'), h('div', { class: 'pg-side' }, label && h('small', null, label), h('h2', { class: 'big' }, 'Not yet!'), S.img('cast/lolly'), S.small('Carry on', shut, 'pg-yes')), board); return e; }
  return {
    init(ctx) {
      c = ctx; st = { pool: poolOf(c.set), called: [], busy: false }; st.deck = shuffle(st.pool.slice());
      st.wheel = S.wheel({ items: () => st.deck, show, word: it => c.word(it) }); st.wheel.load(st.deck); st.go = S.go();
      st.goBtn = S.button('Go!', '#5BC763', 1, spin); st.bingoBtn = S.button('Bingo!', '#FFD430', 7, bingo, 'ding');
      st.card = h('div', { class: 'pg-card pg-call wait pdg-w pdg-w3' }, h('div', { class: 'pg-hello' }, 'Cards ready?')); st.strip = h('div', { class: 'pg-strip' });
      st.wheel.disc.addEventListener('pointerdown', e => { e.preventDefault(); spin(); });
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.wheel.disc, st.card, st.wheel.pop, st.wheel.ptr, st.strip, st.goBtn, st.bingoBtn, S.small('Finish', () => c.finish(), 'pg-back'), st.go.el));
      c.onResize(layout); layout(); c.progress(0, st.pool.length);
      if ((O.game.bingo || {}).setId !== c.set.id) toast('Print the cards first: "Print bingo cards" on the Start screen.');
    },
    start() { c.loop(dt => { if (!st) return; st.wheel.frame(dt); st.go.speed = st.wheel.speed; st.go.frame(dt); }); },
    destroy() { c = null; st = null; }
  };
});
Games.list.forEach(PdgShow.wrap);   // after the remakes: every game gets the line of friends (keep this the last line of the last new-look game file)

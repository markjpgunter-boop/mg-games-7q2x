'use strict';
/* ===================== MEMORY PAIRS, new look (24 Dec 2026) =====================
   Pop spits the cards onto the table. Turn two over. A pair: Ding rings, a new friend joins the line, everybody hears
   the word, and Go runs past and carries the two cards away. Not a pair: Pop jumps, and when he lands the table shakes
   and the two cards flip back. When the table is empty: the class photo.
   Same id and options as js/games/memory-pairs.js, which the normal page still uses. */
PdgShow.remake('pairs', old => {
  let c = null, st = null, T = null; const S = PdgShow, px = x => x.toFixed(1) + 'px';
  function layout() {
    const { W, H, su: u } = c.size(), n = st.cards.length, side = clamp(W * .27, u * 4, u * 4.9), gap = u * .36, top = !T ? u * .5 : T.n > 2 ? u * 2 : u * 1.62, w = W - side - u * .95, hh = H - top - u * .55; let best = null;
    for (let k = 2; k <= n; k++) { const r = Math.ceil(n / k), cw = (w - gap * (k - 1)) / k, ch = (hh - gap * (r - 1)) / r, s = Math.min(cw, ch * 1.12) * (n % k ? .86 : 1); if (!best || s > best.s) best = { s, k, r, cw: Math.min(cw, ch * 1.22), ch: Math.min(ch, cw * 1.08) }; }
    const gw = best.k * best.cw + (best.k - 1) * gap, gh = best.r * best.ch + (best.r - 1) * gap, x0 = u * .5 + (w - gw) / 2, y0 = top + (hh - gh) / 2;
    st.cards.forEach((d, i) => { const r = Math.floor(i / best.k), inRow = r === best.r - 1 ? n - r * best.k : best.k, shift = (best.k - inRow) * (best.cw + gap) / 2; Object.assign(d, { x: x0 + shift + (i % best.k) * (best.cw + gap), y: y0 + r * (best.ch + gap), w: best.cw, h: best.ch }); d.el.style.cssText = '--c:' + S.COLS[i % 6] + ';--cs:' + px(Math.min(d.w, d.h)) + ';left:' + px(d.x) + ';top:' + px(d.y) + ';width:' + px(d.w) + ';height:' + px(d.h) + (d.gone ? ';visibility:hidden' : ''); fitText(d); });
    if (T) Object.assign(T.el.style, { left: px(u * .5), top: px(u * .3), width: px(w), height: px(u * (T.n > 2 ? 1.42 : 1.05)) });
    const x = W - side, dh = Math.min(u * 3, H * .3), ph = Math.min(u * 4, H * .4); st.pop.at(x + (side - ph * .845) / 2 - u * .1, H - u * .3, ph);
    Object.assign(st.ding.style, { left: px(x + side - dh * 1.02 - u * .35), top: px(H - u * .3 - ph - dh * .97), height: px(dh) });
    Object.assign(st.pop.bub.style, { left: px(x + u * .1), top: px(u * .4), width: px(side - u * .55), height: px(Math.max(u * 1.3, H - ph - dh - u * 1.15)) });
    st.k = u; st.pop.fit(); if (T) T.fit();
  }
  /** A word on a card: as big as it can be, never split in the middle. */
  function fitText(d) { const e = d.face.querySelector('span'); if (!e || !d.w) return; let f = Math.min(d.w, d.h) * .3; e.style.fontSize = f + 'px'; for (let i = 0; i < 30 && e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > d.face.clientHeight * .94); i++) e.style.fontSize = (f *= .92) + 'px'; }
  /** hop = the card jumps up while it turns (the table shakes). */
  function turnCard(d, up, now, hop) {
    d.up = up; const swap = () => { d.el.classList.toggle('up', up); if (up) fitText(d); }; if (now || !d.el.animate) return swap();
    const y = hop ? ' translateY(-20%)' : ' translateY(-3%)'; d.el.animate([{ transform: 'none' }, { transform: 'scaleX(.03)' + y }], { duration: 110, easing: hop ? 'ease-out' : 'ease-in' }); c.later(() => { swap(); d.el.animate([{ transform: 'scaleX(.03)' + y }, { transform: hop ? 'scale(1.04,.96) rotate(1.5deg)' : 'scale(1.05)', offset: .7 }, { transform: 'none' }], { duration: 190, easing: 'ease-out' }); }, 105);
  }
  function flip(d) {
    if (!st || st.busy || d.up || d.done) return; Sfx.unlock(); S.fx('flip'); turnCard(d, true); st.open.push(d); if (st.open.length < 2) return;
    const [a, b] = st.open; st.open = []; st.busy = true; if (a.it === b.it) c.later(() => pair(a, b), 620); else c.later(() => miss(a, b), 1150);
  }
  function pair(a, b) {
    a.done = b.done = true; [a, b].forEach(d => d.el.classList.add('yes')); st.found++; const last = st.found >= st.pairs; if (last) c.stopClock();
    S.bell(.2); st.ding.classList.remove('ring'); void st.ding.offsetWidth; st.ding.classList.add('ring'); S.friend(st.ding);
    c.record(a.it, true); if (T) T.add(T.turn, 1); c.progress(st.found, st.pairs); st.pop.say(c.word(a.it) + '!', S.COLS[0]);
    c.later(() => c.say(a.it), 720);
    c.later(() => { st.runs.push([a, b]); if (!st.run) next(); if (!last) { st.busy = false; if (T) c.later(() => { if (st && !st.open.length && !st.busy) st.pop.say(T.names[T.turn] + ': go again!', T.cols[T.turn]); }, 1500); } }, 1500);
  }
  /** Pop jumps (Ding, who stands over him, is lifted too). His landing makes every card on the table jump, and the two turn back. */
  function miss(a, b) {
    const u = st.k; st.pop.say(''); if (st.ding.animate) st.ding.animate([{ transform: 'none', easing: 'cubic-bezier(.3,.6,.6,1)' }, { transform: 'translateY(' + -u * 1.15 + 'px) rotate(-7deg)', offset: .5, easing: 'cubic-bezier(.4,0,.7,.4)' }, { transform: 'none' }], { duration: 440, delay: 150 });
    st.pop.jump(() => {
      if (!st) return; S.fx('thump'); turnCard(a, false, false, true); turnCard(b, false, false, true);
      st.cards.forEach(d => { if (d.gone || d.done || d === a || d === b || !d.el.animate) return; const r = () => Math.random() * 2 - 1; d.el.animate([{ transform: 'none' }, { transform: 'translate(' + px(r() * u * .06) + ',' + px(-u * (.1 + Math.random() * .12)) + ') rotate(' + (r() * 3.2).toFixed(1) + 'deg)', offset: .3 }, { transform: 'translateY(' + px(u * .03) + ') rotate(' + (r() * 1.4).toFixed(1) + 'deg)', offset: .65 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' }); });
      if (T) { T.nextTurn(); st.pop.say(T.names[T.turn] + ': your turn!', T.cols[T.turn]); } else st.pop.say('Not a pair!'); c.later(() => { st.busy = false; }, 240);
    });
  }
  /** Go runs along the bottom; the two cards jump onto his hands as he goes by. */
  function next() {
    const two = st.runs.shift(); st.run = null; if (!two) { if (st.found >= st.pairs) c.later(() => c.finish(), 350); return; }
    const { W, H } = c.size(), u = st.k, y = H - u * .1, h = u * 2.9; st.run = two.map((d, i) => ({ d, i, t: -1 })); two.forEach(d => { d.el.style.zIndex = 9; }); S.fx('run', .3, .9);
    st.go.el.hidden = false; st.go.dash({ x: -u * 2, y, h }, { x: W + u * 3, y, h }, (W + u * 5) / (u * 12), () => { two.forEach(d => { d.gone = true; d.el.style.visibility = 'hidden'; }); st.go.el.hidden = true; next(); });
  }
  function carry(dt) {
    if (!st.run || !st.go.pos) return; const u = st.k, g = st.go.pos;
    st.run.forEach(o => {
      const d = o.d; if (o.t < 0 && g.x > Math.max(-u, d.x + d.w / 2 - u * 2.4)) o.t = 0; if (o.t < 0) return; o.t += dt; const q = Math.min(1, o.t / .32), e = q * q * (3 - 2 * q), s = 1 + (u * 2.1 / Math.max(d.w, d.h) - 1) * e;
      const tx = g.x + (o.i ? .75 : -.55) * u - d.x - d.w / 2, ty = g.y - g.h * .98 - u * (o.i ? 1.15 : .95) - d.y - d.h / 2; d.el.style.transform = 'translate(' + px(tx * e) + ',' + px(ty * e - Math.sin(q * Math.PI) * u * .9) + ') rotate(' + ((o.i ? 11 : -9) * e).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
    });
  }
  return {
    init(ctx) {
      c = ctx; T = c.g.teams === 'on' ? S.teams(c.teams()) : null; const seen = new Set(), chosen = [];
      for (const it of shuffle(c.items.slice())) { const k = c.word(it).toLowerCase(); if (seen.has(k)) continue; seen.add(k); chosen.push(it); if (chosen.length >= (+c.g.pairs || 6)) break; }
      st = { pairs: chosen.length, found: 0, open: [], busy: true, cards: [], runs: [], run: null, pop: S.host(), go: S.go(), ding: S.img('ding', 'pg-ding') }; st.go.el.hidden = true;
      const deck = shuffle(chosen.flatMap(it => [{ it, side: 'pic' }, { it, side: c.g.match === 'word' ? 'word' : 'pic' }]));
      deck.forEach((d, i) => {
        d.face = h('div', { class: 'pg-mf' }, d.side === 'pic' ? pic(d.it) : h('span', { class: 'pg-mw' }, c.word(d.it)));
        d.el = h('button', { type: 'button', class: 'pg-mc pdg-w pdg-w' + (i % 8 + 1), 'aria-label': 'Card ' + (i + 1), onclick: () => flip(d) }, h('b', null, i + 1), d.face); st.cards.push(d);
      });
      c.stage.append(st.root = h('div', { class: 'pg-root' }, T && T.el, st.cards.map(d => d.el), st.ding, st.pop.el, st.pop.bub, st.go.el));
      if (T) T.setTurn(0); st.pop.say(''); c.onResize(layout); layout(); c.progress(0, st.pairs);
      S.deal(st.cards.map(d => d.el), st.pop, st.root, c, Math.max(55, 110 - st.cards.length * 3), () => { st.busy = false; st.pop.say(T ? T.names[T.turn] + ': your turn!' : 'Find the pairs!', T ? T.cols[T.turn] : '#fff'); });
    },
    start() { c.loop(dt => { if (!st) return; st.pop.frame(dt); if (!st.go.el.hidden) { st.go.frame(dt); carry(dt); } }); },
    destroy() { c = null; st = null; T = null; }
  };
});

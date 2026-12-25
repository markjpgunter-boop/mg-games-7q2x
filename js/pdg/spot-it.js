'use strict';
/* ===================== SPOT IT, new look (25 Dec 2026) =====================
   Mark, 25 Dec, 21:07, on three ideas: "let's do 1, 2, and 3"; "it's not really about winning, but it can be"; "maybe they have to write the word on a whiteboard once they find the
   answer"; the teacher or a child taps, "an iPad can be passed around". So there are three ways to play (option way), and whiteboards are a choice in all of them (answer = write):
   1. each  = One each. Every child has a small round creature of his own, with one picture that is also in the big one. "There's cheese in my tummy!" Everybody finds something every round.
              pace = race: a found one gives a star and new pictures at once, the first with five stars wins.
   2. shirt = The shirt. One tummy is open, the other one wears a shirt. The children take turns: "Do you have cheese?" No = a button flies off and they see a bit more; after three
              the shirt is gone and everybody looks for the same one. Fewer questions = more stars.
   3. race  = The race. Two open tummies after Go!. First to see it calls it out, then everybody says "They both have cheese!". Whoever found it takes the iPad and taps the next one.
   With whiteboards nothing is written or said on the screen until "Show me!".
   js/pdg/tummies.js = the creatures (drawing, pictures, words, eyes), js/pdg/tummy-jokes.js = the jokes. Same id as js/games/spot-it.js, which the normal page still uses.
   st.phase: wait (something is moving), go (waiting for Go!), ask (a question), look (find it), who (which team?), show (they write), told (Next), end. Everything that moves runs on st.tw or
   on the creatures themselves; settle() ends it all. A tap while something moves waits its turn (st.late). */
PdgShow.remake('spotit', old => {
  let c = null, st = null, T = null; const S = PdgShow, Y = PdgTummy, J = PdgTummyJokes, px = v => v.toFixed(1) + 'px', lerp = (a, b, v) => a + (b - a) * v, out = v => 1 - (1 - v) * (1 - v), sin = v => Math.sin(v * Math.PI);
  const GRN = '#5BC763', YEL = '#FFD430', KIDS = ['yellow', 'blue', 'pink', 'green', 'orange', 'red'], STARS = 5, GOAL = 5;
  const each = () => c.g.way === 'each', shirt = () => c.g.way === 'shirt', write = () => c.g.answer === 'write', words = () => c.g.right === 'word' && !write(), fast = () => each() && c.g.pace === 'race' && !write();

  /* ---------- what they say ---------- */
  /* Things nobody can have in his tummy (the sentence would be odd): these are only said as a word, like actions and feelings. */
  const ODD = new Set('air, evening, morning, night, noon, spring, summer, autumn, fall, winter, weather, ground, soccer, tennis, table tennis, baseball, basketball, volleyball, judo, chess, gymnastics, drama, pe, one, song, birthday'.split(', '));
  const word = it => c.word(it), plain = () => c.g.text !== 'sentence', big = w => w.charAt(0).toUpperCase() + w.slice(1), end = (w, m) => /[.?!]$/.test(w) ? w : w + m;
  /** All the sentences for one word: q = the question, yes / no = the answers, own = what a child says about his tummy, both = what everybody says, ask = the start of the question. */
  function talk(it) {
    const w = norm(it.word), k = PdgSay.kind(w, it.group), see = c.g.gram === 'see' && c.g.way === 'race';
    if (!plain()) {
      if (['one', 'many', 'some', 'done'].includes(k) && !ODD.has(w.toLowerCase())) { const n = PdgSay.np(w, it.group); return { ask: 'Do you have …?', q: 'Do you have ' + n + '?', yes: 'Yes, I do!', no: 'No, I don’t!', own: (k === 'many' ? 'There are ' : 'There’s ') + n + ' in my tummy!', both: see ? 'I can see ' + n + '!' : 'They both have ' + n + '!' }; }
      const v = PdgSay.can(w, 'my'), f = PdgSay.am(w); if (v) return { ask: 'Can you …?', q: 'Can you ' + PdgSay.can(w, 'your') + '?', yes: 'Yes, I can!', no: 'No, I can’t!', own: 'I can ' + v + '!', both: 'They can both ' + PdgSay.can(w, 'their') + '!' };
      if (f) return { ask: 'Are you …?', q: 'Are you ' + f + '?', yes: 'Yes, I am!', no: 'No, I’m not!', own: 'I’m ' + f + '!', both: 'They’re both ' + f + '!' };
    }
    const x = plain() ? word(it) : big(word(it)); return { ask: 'Ask him!', q: end(big(word(it)), '?'), yes: 'Yes!', no: 'No!', own: plain() ? x : end(x, '!'), both: plain() ? x : end(x, '!') };
  }

  /* ---------- where everything stands ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), top = T ? u * 1.5 : 0, m = u * .22; Object.assign(st, { W, H, u, m, top }); const at = (e, x, y, w, hh) => Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(hh) });
    if (T) { Object.assign(T.el.style, { position: 'absolute', left: px(m), top: px(u * .2), width: px(W - 2 * m), height: px(u * 1.2) }); T.fit(); }
    const bh = clamp(H * .15, u * 1.35, u * 1.7);
    if (each()) {
      // the children's creatures on the left, the big one on the right with the buttons under it: the shares that give the biggest pictures
      const K = st.kids.length, n = st.size, M = st.mid, foot = bh + m * 2.1 + u * .95; let best = null;
      for (let f = .24; f <= .46; f += .01) for (let cols = 1; cols <= K; cols++) { const rows = Math.ceil(K / cols), bw = W * f, aw = W - bw - m * 2, cw = aw / cols, ch = (H - m) / rows, r = Math.min(cw / 2.42, ch / 2.94), R = Math.min((bw - m) / 2.36, (H - foot - m) / 2.76), v = Math.min(r * Y.PACK[n][0], R * Y.PACK[M][0] * 1.06) + r * .02; if (!best || v > best.v) best = { v, cols, rows, bw, cw, ch, r, R }; }
      const b = best; st.kids.forEach((A, i) => { const row = Math.floor(i / b.cols), inRow = Math.min(b.cols, K - row * b.cols), x = m + (W - b.bw - m * 2) / 2 + (i % b.cols - (inRow - 1) / 2) * b.cw; A.size(b.r); A.at(x, m * .5 + row * b.ch + (b.ch + 2.94 * b.r) / 2 - b.r * .24); sign(A); });
      const x0 = W - b.bw; if (st.big) st.big.size(b.R); if (st.big) st.big.at(x0 + b.bw / 2 - m * .3, m + (H - foot - m - 2.76 * b.R) / 2 + 2.76 * b.R); const hw = b.bw * .36, y = H - m - bh; at(st.help, x0, y + bh * .1, hw, bh * .8); at(st.main, x0 + hw + u * .22, y, b.bw - hw - u * .22 - m, bh); at(st.msg, x0 - m, y - m * .5 - u * .95, b.bw + m * .4, u * .95); st.R = b.r;
    } else {
      const side = W / (H - top) > 1.72, col = side ? u * 3.95 : 0, strip = side ? 0 : bh + m * 1.4, aw = W - col, R = Math.min((aw - m * 2) / 4.56, (H - top - strip - m) / 2.74), foot = top + (H - top - strip - 2.74 * R) / 2 + 2.74 * R - (side ? m * .4 : 0), mx = aw / 2, d = Math.min(R * 1.4, Math.max(R * 1.135, (aw - m * 2) / 4)); st.R = R;
      [[st.A, mx - d], [st.B, mx + d]].forEach(([A, x]) => { if (A) { A.size(R); A.at(x, foot); } }); st.home = { a: mx - d, b: mx + d, foot };
      st.who.classList.toggle('col', side); if (side) {
        const x0 = W - col, w = col - m, ph = Math.min(u * 3.1, H - top - bh * 1.85 - u * 2.9); at(st.main, x0, H - m - bh, w, bh); at(st.help, x0 + w * .16, H - m * 1.9 - bh * 1.82, w * .68, bh * .8); st.pop.at(x0 + w * .3, H - bh * 1.9 - m * 2.6, ph); at(st.pop.bub, x0 - u * .2, top + m, w + u * .2, Math.max(u * 1.5, H - top - bh * 1.9 - ph - m * 4.4));
        at(st.who, x0, H - bh * 2 - m * 1.2, w, bh * 2);
      } else {
        const y = H - m - bh, mw = Math.min(u * 4.3, W * .3), hw = Math.min(u * 2.9, W * .2), ph = bh * 1.16; at(st.main, W - m - mw, y, mw, bh); at(st.help, W - m - mw - u * .3 - hw, y + bh * .1, hw, bh * .8); st.pop.at(m, H - m * .5, ph); const bx = m + ph * 1.02; at(st.pop.bub, bx, y - bh * .02, W - m - mw - u * .6 - hw - bx, bh * .92); at(st.who, W - m - mw - u * .3 - hw, y, mw + hw + u * .3, bh);
      }
      at(st.stars, m * .6, side ? H - m * .6 - u * .95 : top + m * .6, u * 1.7, u * .95); const cw = Math.min(aw * .44, (H - top - strip) * .62), ch = Math.min(H - top - strip - m, cw * 1.36); at(st.card, mx - cw / 2, top + (H - top - strip - ch) / 2, cw, ch); fitCard();
    }
    st.pop.fit(); labels(); if (st.msg) fitWord(st.msg, u * .72, u * .95); if (st.sayEl && !st.sayEl.hidden) placeSay();
  }
  /** The words as big as they fit: never cut off, never split in the middle. */
  function fitWord(box, f, hh, w1) { const e = box.querySelector('span'), w = w1 || box.clientWidth * .95; if (!e || !w || !e.textContent) return; e.style.maxWidth = px(w); e.style.fontSize = f + 'px'; for (let i = 0; i < 40 && (e.scrollWidth > w + 1 || e.offsetHeight > hh); i++) e.style.fontSize = (f *= .93) + 'px'; }
  const fitCard = () => { const u = st.u, w = st.cardWord; fitWord(w, u * 1.15, w.clientHeight * .98); };
  const labels = () => [st.main, st.help].forEach(e => { if (e.hidden) return; const s = e.querySelector('span'), w = e.clientWidth * .86; let f = Math.min(st.u * 1.2, e.clientHeight * .62); s.style.fontSize = f + 'px'; for (let i = 0; i < 20 && s.offsetWidth > w; i++) s.style.fontSize = (f *= .93) + 'px'; });
  /** The sign under a small creature: his child's name, then what the child says (or a little whiteboard until "Show me!"). */
  function sign(A) {
    const e = A.sign; if (!e) return; const R = A.R, w = R * 2.3, hh = R * .66, s = A.done && !A.board ? (write() ? word(A.match) : talk(A.match).own) : A.child || '', full = A.done && !A.board; e.classList.toggle('board', !!A.board); e.classList.toggle('on', full); e.hidden = !s && !A.board && !fast();
    e.style.cssText = 'left:' + px(650 * A.k) + ';top:' + px((750 + 500 * (full ? .82 : .86)) * A.k) + ';height:' + px(full ? hh : R * .36) + ';--c:' + A.col; const t = e.querySelector('span'); t.textContent = s; t.style.maxWidth = ''; if (fast()) e.querySelector('i').hidden = full; e.style.width = ''; if (full) { e.style.width = px(w); fitWord(e, R * .42, hh * .84, w * .9); } else t.style.fontSize = px(R * .24);
  }

  /* ---------- small movements ---------- */
  const tw = (s, fn, cb) => { st.tw.push({ t: 0, s, fn, cb, my: st.token }); }, later = (fn, s) => tw(s, () => {}, fn);
  function run(dt) { if (!st.tw.length) return; const now = st.tw; st.tw = []; now.forEach(w => { if (!st || w.my !== st.token) return; w.t += dt; const v = Math.min(1, w.t / w.s); w.fn(v); if (v < 1) st.tw.push(w); else if (w.cb) w.cb(); }); }
  /** Every movement ends now. */
  function settle() { ++st.token; st.tw = []; st.extra.forEach(e => e.remove()); st.extra = []; KIT.tongue(); all().forEach(A => { A.stop(); A.lookAt(); A.face('grin'); A.grow = 1; A.cells.forEach(o => { o.g = 1; }); A.paint(); }); speak(); }
  const all = () => [...st.kids, st.A, st.B, st.big].filter(Boolean);

  /* ---------- the toolkit of the jokes ---------- */
  function act(names, hh, ar, z) {
    const e = h('div', { class: 'si-act', style: 'width:' + px(hh * ar) + ';height:' + px(hh) + (z ? ';z-index:' + z : '') }, [].concat(names).map((n, i) => n instanceof Element ? n : h('img', { src: 'pics/pdg/' + n + (/\.svg$/.test(n) ? '' : '.webp'), alt: '', draggable: 'false', style: i ? 'visibility:hidden' : '' }))); st.root.append(e); st.extra.push(e);
    const A = { el: e, x: 0, y: 0, h: hh, flip: 1, pic: i => [...e.children].forEach((k, j) => { k.style.visibility = j === i ? '' : 'hidden'; }), bye: () => e.remove(), at: (x, y, r, sx, sy) => { A.x = x; A.y = y; e.style.transform = 'translate(' + px(x - hh * ar / 2) + ',' + px(y - hh) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (A.flip * (sx == null ? 1 : sx)).toFixed(3) + ',' + (sy == null ? sx == null ? 1 : sx : sy).toFixed(3) + ')'; return A; } }; return A.at(-3000, -3000);
  }
  /** Something that turns round its own middle (a button, a shirt). */
  function loose(el, x, y, s) { el.classList.add('si-loose'); el.style.width = el.style.height = px(s); st.root.append(el); st.extra.push(el); const b = { el, x, y, s, bye: () => el.remove(), at: (x, y, r, z) => { b.x = x; b.y = y; el.style.transform = 'translate(' + px(x - s / 2) + ',' + px(y - s / 2) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (z == null ? 1 : z).toFixed(3) + ')'; return b; } }; return b.at(x, y, 0); }
  const cloth = k => { const B = st.B, m = B.mid(), e = h('div', { class: 'si-cloth' }, h('img', { src: 'pics/pdg/spot/shirt-' + st.style + '-' + Math.min(2, st.pops) + '.svg', alt: '', draggable: 'false' })); if (k) e.style.clipPath = e.style.webkitClipPath = k; return loose(e, m.x, m.y, 1060 * B.k); };
  const KIT = { tw, later, act, fx: (n, v, r) => S.fx(n, v, r), get A() { return st.A; }, get B() { return st.B; }, get W() { return st.W; }, get H() { return st.H; }, get R() { return st.R; }, get FLOOR() { return st.H - st.m * .4; }, get all() { return [...shuffle(st.kids.slice()), st.big]; },
    halves() { const z = [[50, 0], [54, 20], [47, 34], [53, 50], [46, 66], [54, 82], [50, 100]], p = l => 'polygon(' + l.map(([a, b]) => a + '% ' + b + '%').join(',') + ')', r = [cloth(p([[0, 0], ...z, [0, 100]])), cloth(p([[100, 0], ...z, [100, 100]]))]; st.B.shirt(); return r; }, whole() { const r = cloth(); st.B.shirt(); return r; },
    tongue(x0, y0, x1, y1) { const e = st.tongue; if (x0 == null) { e.hidden = true; return; } e.hidden = false; const d = Math.hypot(x1 - x0, y1 - y0), w = st.R * .1; e.style.width = px(d); e.style.height = px(w); e.style.transform = 'translate(' + px(x0) + ',' + px(y0 - w / 2) + ') rotate(' + (Math.atan2(y1 - y0, x1 - x0) * 57.3).toFixed(1) + 'deg)'; } };
  /** A new one each time: all of them have a turn before one comes back. */
  function pick(bag, list) { const b = st.bags; if (!(b[bag] || []).length) { b[bag] = shuffle(Object.keys(list)); if (b[bag][0] === b[bag + '!'] && b[bag].length > 1) b[bag].push(b[bag].shift()); } return list[b[bag + '!'] = b[bag].shift()]; }

  /* ---------- what is said on the screen ---------- */
  function say(s) { if (each()) { st.msg.firstChild.textContent = s; fitWord(st.msg, st.u * .72, st.u * .95); } else st.pop.say(s); }
  /** The creature on the right answers: a speech bubble between the two heads. Nothing = gone. */
  function speak(s) { const e = st.sayEl; if (!s) { e.hidden = true; return; } e.hidden = false; e.querySelector('span').textContent = s; placeSay(); e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }
  function placeSay() { const e = st.sayEl, u = st.u, R = st.R, w = Math.min(R * 1.55, u * 4.6), hh = Math.min(u * 1.25, R * .5), x = (st.home.a + st.home.b) / 2; Object.assign(e.style, { left: px(x - w / 2), top: px(Math.max(st.top + st.m * .5, st.home.foot - 2.72 * R)), width: px(w), height: px(hh) }); fitWord(e, u * .8, hh * .8); }
  function buttons() {
    const p = st.phase, last = st.turn >= st.total, M = { go: 'Go!', look: write() ? 'Show me!' : 'Answer', show: 'Show me!', told: last ? 'Finish' : 'Next', end: 'Finish' }[p] || '', Hh = p === 'ask' ? 'Open!' : p === 'look' && helpful() ? 'Help' : '';
    [[st.main, fast() && p === 'look' ? '' : M], [st.help, Hh]].forEach(([e, s]) => { const fresh = s && (e.hidden || e.textContent !== s); e.hidden = !s; if (!s) return; e.querySelector('span').textContent = s; if (fresh) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } }); st.who.hidden = p !== 'who'; st.fin.hidden = st.total !== Infinity || ['wait', 'end'].includes(p) || st.turn < 2; labels();
    st.since = performance.now(); if (st.late && ['ask', 'look'].includes(p)) { const f = st.late; st.late = null; f(); }
  }
  const phase = p => { st.phase = p; buttons(); };

  /* ---------- which words ---------- */
  /** The next word to find: every word has a turn before one comes back. not = words that can't be it now. */
  function next1(not) { if (!st.deck.some(x => !not.includes(x))) st.deck = st.deck.concat(shuffle(st.pool.filter(x => !st.deck.includes(x)))); let i = st.deck.findIndex(x => !not.includes(x) && x !== st.last); if (i < 0) i = st.deck.findIndex(x => !not.includes(x)); return st.last = i < 0 ? st.pool.find(x => !not.includes(x)) || st.pool[0] : st.deck.splice(i, 1)[0]; }
  const others = (n, not) => shuffle(st.pool.filter(x => !not.includes(x))).slice(0, n);
  /** The pictures pop into the tummies. */
  function fill(list, cb) { list.forEach(A => { A.grow = 0; A.paint(); }); S.fx('deal', .3); tw(.28, v => { const q = v < 1 ? 1 + 1.6 * Math.pow(v - 1, 3) + .6 * Math.pow(v - 1, 2) : 1; list.forEach(A => { A.grow = Math.max(0, q); A.paint(); }); }, cb); }

  /* ---------- a new round ---------- */
  function round() {
    st.turn++; c.progress(st.turn, st.total === Infinity ? st.turn : st.total); st.late = null; phase('wait'); say(''); st.card.classList.remove('on'); if (each()) return roundEach();
    const from = [st.A, st.B].filter(Boolean), n = Math.min(+c.g.pics || 5, Math.floor((st.pool.length + 1) / 2)), it = st.it = next1([]), rest = others(2 * n - 2, [it]);
    from.forEach((A, i) => { A.sign = null; J.jump(A, st.R * .3, .5); const x = A.x, d = i ? 1 : -1; tw(.4, v => A.at(x + d * (st.W * .5 + st.R) * v * v, st.home.foot), () => A.el.remove()); });
    if (!st.looks || st.looks.length < 2) st.looks = shuffle(Y.names.slice()); let two = [st.looks.pop(), st.looks.pop()]; if (from.some(A => two.includes(A.look))) { const l = Y.names.filter(q => !from.some(A => A.look === q)); two = shuffle(l).slice(0, 2); }
    const [A, B] = two.map(q => Y.make(q)); st.A = A; st.B = B; st.pops = 0; st.root.insertBefore(A.el, st.card); st.root.insertBefore(B.el, st.card); A.grow = B.grow = 0; if (shirt()) { st.style = pick('shirt', { stripes: 'stripes', dots: 'dots', stars: 'stars' }); B.shirt(st.style, 0); }
    layout(); A.set(shuffle([it, ...rest.slice(0, n - 1)]), shirt() && words()); B.set(shuffle([it, ...rest.slice(n - 1)]), !shirt() && words(), shirt());
    [[A, -1], [B, 1]].forEach(([Q, d]) => { const x1 = Q.x, x0 = x1 + d * (st.W * .5 + st.R); Q.at(x0, st.home.foot); tw(.6, v => Q.at(lerp(x0, x1, out(v)), st.home.foot - Math.abs(Math.sin(v * 9.42)) * st.R * .16 * (1 - v * .6)), () => { Q.at(x1, st.home.foot); J.jelly(Q, .07, .35); }); }); S.fx('hop', .2); later(() => S.fx('bounce', .26), .58);
    later(() => {
      if (shirt()) { B.grow = 1; B.paint(); if (T) { st.asker = (st.asker + 1) % T.n; T.setTurn(st.asker); } fill([A], () => { say(asking()); phase('ask'); }); }
      else { say(st.turn > 1 && st.found && c.g.tapper !== 'off' && !T && !write() ? 'Who found it? You tap now!' : 'Ready?'); phase('go'); }
    }, .64);
  }
  const asking = () => { const l = new Set(st.A.cells.filter(o => !o.dim).map(o => talk(o.it).ask)); return T ? T.names[st.asker] + ', ask!' : l.size === 1 ? [...l][0] : 'Ask him!'; }, seek = () => write() ? 'Find it. Write it!' : 'Find the same one!';
  function start1() { phase('wait'); say(''); S.fx('zip', .26); fill(each() ? [...st.kids, st.big] : [st.A, st.B], () => { say(each() ? 'Find yours!' : seek()); phase('look'); }); }

  /* ---------- 2. The shirt: a question ---------- */
  function question(i) {
    const A = st.A, B = st.B, o = A.cells[i]; if (o.dim) { S.fx('tickle', .24); J.jelly(A, .06, .4); return; }
    phase('wait'); o.hit = YEL; A.paint(); S.fx('select'); say(talk(o.it).q); speak(); const w = A.where(i); B.lookAt(w.x, w.y); J.jelly(A, .05, .3);
    later(() => { const m = B.mid(); B.lookAt(m.x, m.y + B.R); B.face('oh'); S.fx('hmm', .28); B.act(.6, (v, p) => { p.r = Math.sin(v * 19) * 3 * (1 - v); }, () => { B.p.r = 0; }); }, .3);
    later(() => { B.lookAt(); if (o.it === st.it) { speak(talk(o.it).yes); B.face('grin'); later(() => { const n = STARS - 2 - st.pops; undress(() => found(n)); }, .5); } else no(o); }, 1.05);
  }
  function no(o) {
    const B = st.B, A = st.A, i = [1, 2, 0][st.pops]; speak(talk(o.it).no); B.face('sad', 1.2); S.fx('wrong', .16); B.act(.55, (v, p) => { p.r = Math.sin(v * 22) * 5 * (1 - v * .5); }, () => { B.p.r = 0; });
    later(() => { o.hit = null; o.dim = true; A.paint(); const at = B.lose(i), b = loose(h('img', { src: 'pics/pdg/spot/button.svg', alt: '' }), at.x, at.y, at.s); st.pops++; if (st.pops < 3) B.shirt(st.style, st.pops); if (st.pops < 3) [1, 2, 0].slice(0, st.pops).forEach(k => { B.buttons[k].style.visibility = 'hidden'; }); J.jelly(B, .07, .4);
      pick('pop', J.POP).play(KIT, b, () => { if (st.pops < 3) { if (T) { st.asker = (st.asker + 1) % T.n; T.setTurn(st.asker); } later(() => { speak(); say(asking()); phase('ask'); }, .45); } else later(() => { speak(); undress(openAll); }, .3); }); }, .6);
  }
  /** The shirt goes. */
  const undress = cb => pick('burst', J.BURST).play(KIT, () => later(cb, .3));
  function openAll() { st.A.cells.forEach(o => { o.hit = null; }); st.A.paint(); say(seek()); phase('look'); }

  /* ---------- a tap on a tummy ---------- */
  function tap(e) {
    if (!st || e.target.closest('button')) return; const b = st.root.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let who = null, i = null; for (const A of all()) { const q = A.hit(x, y); if (q != null) { who = A; i = q; break; } } if (!who) return; e.preventDefault(); Sfx.unlock();
    const go = () => { if (!st || !all().includes(who)) return; if (each()) return tapEach(who, i); if (st.phase === 'ask') { if (who === st.A && i >= 0) question(i); else giggle(who); } else if (st.phase === 'look') { if (i >= 0 && who.cells[i].it === st.it) found(1); else giggle(who, i); } };
    if (each() || ['ask', 'look'].includes(st.phase)) go(); else if (st.phase === 'wait' && !each()) st.late = go;
  }
  /** A new friend for the line, but never so many that the class photo is too full. */
  const friend = e => { if (S.friends().length < 16) S.friend(e); };
  const giggle = (A, i) => { if (A.busy()) return; S.fx(i >= 0 ? 'squeak' : 'tickle', .24); J.jelly(A, .07, .45); A.face('oh', .5); };

  /* ---------- found: The shirt and The race ---------- */
  function found(n) {
    const { A, B, it } = st; st.found = true; phase('wait'); speak(); say(''); S.bell(.2); c.record(it, true); friend(st.root); st.gain = n; [A, B].forEach(Q => { Q.cells.forEach(o => { o.hit = o.it === it ? YEL : null; o.dim = o.it !== it; }); Q.paint(); }); A.lookAt(B.x, B.y); B.lookAt(A.x, A.y);
    later(() => pick('bump', J.BUMP).play(KIT, () => { A.lookAt(); B.lookAt(); later(card, .12); }), .25);
  }
  /** The picture comes out big between them. */
  function card() {
    const it = st.it; st.cardPic.replaceChildren(pic(it, 'pfill')); st.card.style.setProperty('--c', S.COLS[st.turn % 6]); st.card.classList.toggle('board', write() && !st.open); st.cardWord.firstChild.textContent = write() ? '' : talk(it).both; st.card.classList.add('on'); fitCard(); S.fx('pop', .36);
    if (st.card.animate) st.card.animate([{ transform: 'scale(.05) rotate(-14deg)' }, { transform: 'scale(1.07) rotate(2deg)', offset: .7 }, { transform: 'none' }], { duration: 380 });
    if (write() && !st.open) { say('Write it!'); return phase('show'); } st.open = false; told();
  }
  function told() {
    const it = st.it; c.later(() => c.say(it), 260); if (write()) { st.card.classList.remove('board'); st.cardWord.firstChild.textContent = word(it); fitCard(); S.fx('flip', .34); }
    if (shirt() && !T) { st.score += st.gain; st.stars.hidden = false; st.stars.lastChild.textContent = st.score; if (st.stars.animate) st.stars.animate([{ transform: 'none' }, { transform: 'scale(1.5) rotate(-8deg)', offset: .4 }, { transform: 'none' }], { duration: 480 }); for (let i = 0; i < st.gain; i++) later(() => S.note(i * 2), .15 + i * .13); }
    say(write() ? (plain() ? 'Now say it!' : talk(it).both) : T ? 'Who found it?' : 'Everybody, say it!'); if (T && shirt() && st.gain > 1) { T.add(st.asker, st.gain); say('Everybody, say it!'); } else if (T) return phase('who'); phase('told');
  }
  function give(i) { if (!st || st.phase !== 'who' || performance.now() - st.since < 250) return; if (i >= 0) { T.add(i, 1); S.fx('place'); } else S.fx('pass'); say('Everybody, say it!'); phase('told'); }

  /* ---------- 1. One each ---------- */
  /** New tummies for everybody: every child has one picture of the big one, all of them another one when there are enough words. */
  function dealEach(only) {
    const N = st.pool.length, K = st.kids.length, M = Math.min(6, Math.max(K, 4), N - 2), kids = only || st.kids;
    if (!only) { const used = []; st.kids.forEach((A, i) => { A.match = i < M ? next1(used) : used[i % M]; if (i < M) used.push(A.match); }); st.cards = shuffle(used.concat(others(M - used.length, used))); }
    else {   // race: his picture leaves the big one, another one comes in, and he gets a new card
      const A = only[0], busy = st.kids.filter(q => q !== A).map(q => q.match), shown = st.kids.filter(q => q !== A).flatMap(q => q.cells.map(o => o.it)), can = st.pool.filter(x => !st.cards.includes(x) && !shown.includes(x) && x !== A.match); let free = null;
      if (can.length && !busy.includes(A.match)) { const y = st.deck.find(x => can.includes(x)) || shuffle(can)[0]; st.deck = st.deck.filter(x => x !== y); const o = st.big.cells.find(q => q.it === A.match); st.cards[st.cards.indexOf(A.match)] = y; if (o) { o.it = y; o.hit = null; o.g = 0; tw(.3, v => { o.g = out(v); st.big.paint(); }); } free = y; }
      const open = st.cards.filter(x => !busy.includes(x) && x !== A.match); A.match = open.length ? (Math.random() < .5 && open.includes(free) ? free : shuffle(open)[0]) : shuffle(st.cards.filter(x => x !== A.match))[0]; st.big.cells.forEach(o => { if (!st.kids.some(q => q.match === o.it && q.done)) o.hit = null; });
    }
    kids.forEach(A => { A.done = A.board = false; A.set(shuffle([A.match, ...others(st.size - 1, st.cards)]), words()); sign(A); });
  }
  function roundEach() {
    const old = st.big, look = pick('big', Object.fromEntries(Y.names.filter(q => !st.kids.some(A => A.look === q)).map(q => [q, q]))); if (old) { const x = old.x; J.jump(old, old.R * .3, .5); tw(.45, v => old.at(x + st.W * .55 * v * v, old.foot), () => old.el.remove()); }
    const B = st.big = Y.make(look); B.grow = 0; st.root.insertBefore(B.el, st.root.firstChild); dealEach(); st.kids.forEach(A => { A.grow = 0; }); layout(); B.set(st.cards); const x1 = B.x, foot = B.foot, x0 = x1 + st.W * .5; B.at(x0, foot);
    tw(.6, v => B.at(lerp(x0, x1, out(v)), foot - Math.abs(Math.sin(v * 9.42)) * B.R * .16 * (1 - v * .6)), () => { B.at(x1, foot); J.jelly(B, .07, .35); }); if (st.turn === 1) st.kids.forEach((A, i) => { const f = A.foot; A.at(A.x, f + st.H); later(() => tw(.34, v => A.at(A.x, f + st.H * (1 - out(v))), () => { A.at(A.x, f); J.jelly(A, .08, .35); S.fx('bounce', .16, 1.1 + i * .08); }), .05 + i * .07); });
    later(() => { if (fast()) { say('Ready?'); phase('go'); } else start1(); }, st.turn === 1 ? .8 : .62);
  }
  function tapEach(A, i) {
    if (st.phase !== 'look') return; if (A === st.big) { const o = i >= 0 && A.cells[i], k = o && st.kids.find(q => !q.done && q.match === o.it); return k ? hitEach(k) : giggle(A, i); }
    if (!A.done && i >= 0 && A.cells[i].it === A.match) hitEach(A); else giggle(A, i);
  }
  /** A child has found his: the two pictures light up in his colour. */
  function hitEach(A, quiet) {
    A.done = true; A.board = write() && !quiet; A.cells.forEach(o => { o.hit = o.it === A.match ? A.col : null; o.dim = o.it !== A.match; }); A.paint(); const o = st.big.cells.find(q => q.it === A.match); if (o) { o.hit = A.col; st.big.paint(); } c.record(A.match, true); sign(A); if (quiet) return;
    S.bell(.18); if (fast()) friend(A.el); if (!write()) { const it = A.match; c.later(() => c.say(it), S.AFTER); } st.big.lookAt(A.x, A.foot); later(() => st.big.lookAt(), .9); if (!st.big.busy()) J.jelly(st.big, .04, .4); pick('hop', J.HOP)(A, KIT);
    if (A.sign.animate) A.sign.animate([{ transform: 'translate(-50%,0) scale(.3)' }, { transform: 'translate(-50%,0) scale(1.1)', offset: .7 }, { transform: 'translate(-50%,0)' }], { duration: 300 });
    if (fast()) { A.stars++; starRow(A); if (A.stars >= GOAL) return won(A); later(() => { dealEach([A]); fill([A]); }, 1.5); return; }
    if (st.kids.every(q => q.done)) { phase('wait'); say(''); friend(st.big.el); later(() => pick('all', J.ALL).play(KIT, () => { if (write()) { say('Write it!'); phase('show'); } else { say('Say them all!'); phase('told'); } }), .75); } else if (write()) say('Write it!'); else buttons();
  }
  const starRow = A => { const e = A.sign.querySelector('i'); e.replaceChildren(...Array.from({ length: GOAL }, (_, i) => h('img', { src: 'pics/pdg/star.webp', alt: '', class: i < A.stars ? '' : 'no' }))); };
  function won(A) { phase('wait'); c.stopClock(); S.title((A.child || A.name) + ' wins!'); S.fx('fanfare', .34); [0, .5, 1].forEach(t => later(() => J.jump(A, A.R * .3, .45), t)); later(() => { st.turn = st.total; say((A.child || A.name) + ' wins!'); phase('end'); }, 1.5); }
  /** Answer / Show me!: everybody who hasn't found it yet, one after another; with whiteboards the words come now. */
  function showEach() {
    const w = write(), wait = st.kids.filter(A => !A.done), list = w ? st.kids : wait; phase('wait'); list.forEach((A, i) => later(() => { if (!A.done) hitEach(A, true); A.board = false; sign(A); J.jelly(A, .08, .4); S.note(i); if (A.sign.animate) A.sign.animate([{ transform: 'translate(-50%,0) scaleY(.05)' }, { transform: 'translate(-50%,0)' }], { duration: 220 }); }, .1 + i * .3));
    later(() => { if (!w || wait.length) friend(st.big.el); say(w ? 'Check it! Say it!' : 'Say them all!'); phase('told'); }, .4 + list.length * .3);
  }

  /* ---------- the buttons ---------- */
  function helpful() { if (each()) return st.kids.some(A => !A.done && A.cells.filter(o => !o.dim).length > 2); return st.A && [st.A, st.B].some(A => A.cells.filter(o => !o.dim).length > 2); }
  function help() {
    if (!st || performance.now() - st.since < 200) return; Sfx.unlock(); if (st.phase === 'ask') { phase('wait'); say(''); speak(); st.A.cells.forEach(o => { o.hit = null; }); return undress(openAll); }
    if (st.phase !== 'look') return; S.fx('swish', .3); (each() ? st.kids.filter(A => !A.done) : [st.A, st.B]).forEach(A => { const l = A.cells.filter(o => !o.dim && o.it !== (each() ? A.match : st.it)); if (l.length < 2) return; const o = l[rnd(l.length)]; tw(.25, v => { o.g = 1 - .6 * v; A.paint(); }, () => { o.g = 1; o.dim = true; A.paint(); buttons(); }); });
  }
  function main() {
    if (!st || performance.now() - st.since < 280) return; Sfx.unlock(); const p = st.phase;
    if (p === 'go') return start1(); if (p === 'look') return each() ? showEach() : reveal();
    if (p === 'show') return each() ? showEach() : told(); if (p === 'end') return c.finish(); if (p !== 'told') return; if (st.turn >= st.total) return finish(); settle(); round();
  }
  /** Answer: nobody has seen it. Show me!: everybody has written it, so the word comes with the picture. */
  function reveal() { st.open = write(); found(write() ? 1 : 0); st.found = false; }
  function finish() { if (shirt() && !T) S.title(st.score + (st.score === 1 ? ' star!' : ' stars!')); c.finish(); }

  const kidsN = go => clamp(+go.kids || 4, 2, 6), only = (...w) => go => w.includes(go.way);
  /** The pictures that can be used together: no two that look the same or are the same word. */
  const pool = list => { const seen = new Set(); return list.filter(it => { const a = 'w' + norm(it.word).toLowerCase(), b = 'p' + (it.image || it.emoji); if (seen.has(a) || seen.has(b)) return false; seen.add(a); seen.add(b); return true; }); };

  return {
    noScore: true, noTimer: true, teamTricks: false, allItems: true, minItems: 5,
    blurb: 'Big round tummies full of pictures. One picture is the same: find it, say it, or write it on a whiteboard!',
    options: [
      { key: 'way', label: 'How do you play?', choices: [['each', 'One each'], ['shirt', 'The shirt'], ['race', 'The race']], def: 'each' },
      { key: 'mode', label: 'Play', choices: [['class', 'Whole class'], ['teams', 'Teams']], def: 'class', show: only('shirt', 'race') },
      { key: 'kids', label: 'How many children?', short: 'Children', choices: [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']], def: '4', show: only('each') },
      { key: 'text', label: 'Say', choices: [['word', 'Word'], ['sentence', 'Sentence']], def: 'sentence' },
      { key: 'answer', label: 'When they find it', short: 'Found it?', choices: [['say', 'Say it'], ['write', 'Write it']], def: 'say' },
      { key: 'right', label: 'In the tummies', choices: [['pic', 'Pictures'], ['word', 'Pictures and words']], def: 'pic', show: go => go.answer !== 'write' },
      { key: 'pics', label: 'Pictures in a tummy', choices: [['3', '3 (easy)'], ['4', '4'], ['5', '5'], ['6', '6'], ['8', '8 (hard)']], def: '5', show: only('shirt', 'race') },
      { key: 'mine', label: 'Pictures for each child', choices: [['3', '3'], ['4', '4 (hard)']], def: '3', show: only('each') },
      { key: 'pace', label: 'One each', choices: [['all', 'All together'], ['race', 'Race to 5 stars']], def: 'all', show: go => go.way === 'each' && go.answer !== 'write' },
      { key: 'names', label: 'Names', choices: [['off', 'Off'], ['on', 'From my name list']], def: 'off', show: only('each') },
      { key: 'gram', label: 'The sentence', choices: [['both', 'They both have …'], ['see', 'I can see …']], def: 'both', show: only('race') },
      { key: 'tapper', label: 'Who found it taps the next one', choices: [['on', 'Yes'], ['off', 'No']], def: 'on', show: only('race') },
      { key: 'rounds', label: 'Rounds', choices: [['3', '3'], ['5', '5'], ['8', '8'], ['0', 'No limit']], def: '5', show: go => go.way === 'shirt' || go.way === 'each' && !(go.pace === 'race' && go.answer !== 'write') },
      { key: 'finds', label: 'How many to find', choices: [['5', '5'], ['10', '10'], ['15', '15'], ['0', 'No limit']], def: '10', show: only('race') }
    ],
    usable: hasPic,
    note(set) { const go = gopt(Games.get('spotit')), N = pool(validItems(set).filter(hasPic)).length, n = Math.min(+go.pics || 5, Math.floor((N + 1) / 2)); return go.way !== 'each' && n < (+go.pics || 5) ? 'With these words: ' + n + ' pictures in each tummy.' : ''; },
    hubExtra(set, redraw) { const go = gopt(Games.get('spotit')); return go.way === 'each' && go.names === 'on' ? h('div', { class: 'opt' }, h('button', { type: 'button', class: 'btn', onclick: () => NamePicker.edit().then(redraw) }, 'Change the names'), h('p', null, NamePicker.names().slice(0, 6).join(', ') || 'No names yet.')) : null; },
    init(ctx) {
      c = ctx; T = !each() && c.g.mode === 'teams' ? S.teams(c.teams(0)) : null; const div = (cls, ...k) => h('div', { class: cls }, ...k), P = pool(c.pool.filter(hasPic)), K = kidsN(c.g), n = +(c.g.way === 'race' ? c.g.finds : c.g.rounds);
      st = { token: 0, tw: [], extra: [], bags: {}, turn: 0, total: fast() ? 1 : n || Infinity, score: 0, deck: [], pool: P, last: null, phase: 'wait', since: 0, kids: [], A: null, B: null, big: null, asker: -1, pops: 0, pop: S.host(), size: Math.min(+c.g.mine || 3, Math.max(2, P.length - Math.min(6, Math.max(K, 4), P.length - 2) + 1)), mid: Math.min(6, Math.max(K, 4), P.length - 2), u: 60, R: 100, home: { a: 0, b: 0, foot: 0 } };
      const names = c.g.names === 'on' ? NamePicker.names() : []; if (each()) st.kids = KIDS.slice(0, K).map((q, i) => { const A = Y.make(q); A.child = names[i] || ''; A.stars = 0; A.sign = div('si-sign', h('i'), h('span')); A.el.append(A.sign); if (fast()) starRow(A); return A; });
      const btn = (l, col, w, f) => { const b = S.button(l, col, w, f); b.classList.add('n'); return b; }; st.main = btn('Next', GRN, 6, main); st.help = btn('Help', YEL, 5, help); st.msg = div('si-msg', h('span')); st.msg.hidden = !each();
      st.cardPic = div('si-pic'); st.cardWord = div('si-word', h('span')); st.card = div('si-card pdg-w pdg-w4', div('si-in', st.cardPic, st.cardWord, h('img', { class: 'si-slate', src: 'pics/pdg/penalty/slate.svg', alt: '' }))); st.stars = div('si-stars', S.img('star'), h('b', null, '0')); st.stars.hidden = !shirt() || !!T; st.tongue = div('si-tongue'); st.tongue.hidden = true;
      st.sayEl = div('si-say', h('span')); st.sayEl.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 26 36 54 40C46 30 44 16 46 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>'); st.sayEl.hidden = true;
      st.who = div('si-who', T && [...T.names.map((q, i) => h('button', { type: 'button', style: '--tc:' + T.cols[i], onpointerdown: e => { e.preventDefault(); give(i); } }, q)), h('button', { type: 'button', style: '--tc:#fff', onpointerdown: e => { e.preventDefault(); give(-1); } }, 'Nobody')]); st.who.hidden = true; if (T && T.n > 2) st.who.classList.add('many');
      st.fin = S.small('Finish', () => finish(), 'si-fin'); st.fin.hidden = true; if (each()) { st.pop.el.hidden = true; st.pop.bub.hidden = true; }
      c.stage.append(st.root = div('pg-root si-root', st.kids.map(A => A.el), !each() && st.pop.el, st.tongue, st.card, T && T.el, st.stars, st.msg, st.help, st.main, st.who, st.fin, !each() && st.pop.bub, st.sayEl)); st.root.addEventListener('pointerdown', tap);
      if (T) T.el.classList.add('many'); st.pop.say(''); st.main.hidden = st.help.hidden = true; P.forEach(it => { if (it.image) Y.picture(it); }); ['spot/button.svg', 'penalty/slate.svg', 'frog.webp', 'frog-open.webp', 'clip-run.webp', 'cast/eek.webp', ...(shirt() ? ['stripes', 'dots', 'stars'].flatMap(q => [0, 1, 2].map(k => 'spot/shirt-' + q + '-' + k + '.svg')) : []), ...Y.names.map(q => 'spot/' + q + '.svg')].forEach(q => { new Image().src = 'pics/pdg/' + q; });
      if (document.fonts && document.fonts.load) document.fonts.load('700 40px Fredoka').then(() => { if (st) all().forEach(A => { A.cells.forEach(o => { o.fit = null; }); A.paint(); }); }).catch(() => {});
      c.onResize(() => { layout(); if (st.phase === 'wait') c.later(() => { if (st) layout(); }, 900); }); layout();
    },
    start() { round(); c.loop(dt => { if (!st) return; run(dt); if (!st) return; all().forEach(A => A.frame(dt)); st.pop.frame(dt); }); },
    destroy() { c = null; st = null; T = null; }
  };
});

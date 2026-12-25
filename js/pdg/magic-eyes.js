'use strict';
/* ===================== MAGIC EYES, new look (25 Dec 2026) =====================
   3 to 8 cards, as big as they can be. The class says them all. Touch a card (or Go! = any card): somebody comes and takes it away, a different one each time (js/pdg/eye-tricks.js),
   and a dashed place stays. The class still says them all. When every card has gone they say them all together, with nothing to see. Then "Say it back" (Mark, 25 Dec): a "?" stands in one
   of the places, the class says what was there, and Show! (or a touch on any place) = the same friend brings that card back. Now and then something silly comes out first ("No!").
   All back = everybody who took a card jumps in: "Magic eyes!". New cards = words that haven't been seen yet; after the last ones Finish = the class photo.
   Peek (yellow) = the cards that have gone can be seen for a moment. While there are still cards, a touch on an empty place brings that card back too (a forgotten one, or the wrong card).
   Options: how many cards, the words or "I see …!" (PdgSay makes the little sentences), Places swap (the empty places change places before the class says them back), sound (off at the start).
   Same id as js/games/magic-eyes.js, which the normal page still uses. Everything moves on its own clock (run by c.loop), so nothing is left over when new cards come. */
PdgShow.remake('magiceyes', old => {
  let c = null, st = null; const S = PdgShow, px = v => v.toFixed(1) + 'px', PI = Math.PI, ease = q => q * q * (3 - 2 * q), framed = () => c.g.say === 'frame' && st.fits, thing = it => PdgSay.np(norm(it.word), it.group);
  const text = it => framed() ? thing(it) || c.word(it) : c.word(it), fx = (...a) => { if (c && c.g.sound === 'on') S.fx(...a); }, SAY = () => framed() ? 'I see …!' : 'Say them all!';

  /* ---------- where everything is ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), tall = W < H * 1.08, m = u * .26, col = tall ? W - m * 2 : clamp(W * .2, u * 3.3, u * 4.2); Object.assign(st, { u, W, H });
    const A = st.A = tall ? { x: m, y: m, w: W - m * 2, h: H * .68 } : { x: m, y: m, w: W - col - m * 3.2, h: H - m * 2.3 }, bx = tall ? W * .5 : W - m - col, bw = tall ? W * .5 - m : col, foot = H - m * 1.15, b1 = clamp(H * .19, u * 1.6, u * 2), b2 = u * 1.05, g = u * .24;
    const put = (b, y, k, f) => { b.style.cssText = '--c:' + b.dataset.c + ';left:' + px(bx) + ';top:' + px(y) + ';width:' + px(bw) + ';height:' + px(k); const e = b.querySelector('span'), was = b.hidden; let z = f * u; b.hidden = false; e.style.fontSize = px(z); for (let i = 0; i < 24 && e.offsetWidth > bw - u * .5; i++) e.style.fontSize = px(z *= .94); b.hidden = was; };
    put(st.goBtn, foot - b1, b1, 1.25); put(st.helpBtn, foot - b1 - g - b2, b2, .7);
    const small = u * .84, y0 = tall ? A.y + A.h + u * .25 : m * .8; Object.assign(st.tools.style, { left: px(tall ? m : bx), top: px(tall ? foot - small : y0), width: px(tall ? W * .46 : col) }); { const l = [...st.tools.children], size = z => l.forEach(b => { b.style.fontSize = px(z); }); let z = u * .4; size(z); for (let i = 0; i < 20 && l.reduce((t, b) => t + b.offsetWidth, u * .2) > (tall ? W * .46 : col); i++) size(z *= .94); }
    const top = tall ? y0 : y0 + small + u * .22, pf = tall ? foot - small - u * .2 : foot - b1 - g - b2 - u * .05, room = pf - top, bub = clamp(room * .36, u * 1.05, u * 1.7), ph = Math.min(room - bub - u * .22, u * 3.9, (tall ? W * .4 : col) / .845);
    st.pop.at(tall ? m : bx + (col - ph * .845) * .62, pf, ph); Object.assign(st.pop.bub.style, { left: px(tall ? m : bx), top: px(pf - ph - u * .22 - bub), width: px(tall ? W * .44 : col), height: px(bub) }); st.pop.fit(); arrange();
  }
  /** n places, so that the pictures are as big as they can be. */
  function grid(n) {
    const { A, u } = st, words = c.g.words !== 'off', gap = u * .24; let b = null;
    for (let k = 1; k <= n; k++) { const r = Math.ceil(n / k), w = (A.w - gap * (k - 1)) / k, hh = (A.h - gap * (r - 1)) / r, s = Math.min(w - u * .36, hh - u * .36 - (!words ? 0 : st.long ? hh * .3 : big(w, hh) * 1.27)) - (k * r - n) * u * .12; if (!b || s > b.s) b = { s, k, r, w, h: hh }; }   // rows of the same length look better
    const w = Math.min(b.w, b.h * 1.42), hh = Math.min(b.h, b.w * 1.36), gw = b.k * w + (b.k - 1) * gap, gh = b.r * hh + (b.r - 1) * gap; return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / b.k), inRow = r === b.r - 1 ? n - r * b.k : b.k; return { x: A.x + (A.w - gw) / 2 + (b.k - inRow) * (w + gap) / 2 + (i % b.k) * (w + gap), y: A.y + (A.h - gh) / 2 + r * (hh + gap), w, h: hh }; });
  }
  /** The biggest letters for a card of this size. */
  const big = (w, hh) => Math.min(st.u * .86, hh * .165, w * .19);
  const set = (e, p) => Object.assign(e.style, { left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.h) });
  function arrange() { if (!st.cards.length) return; st.cells = grid(st.cards.length); st.cards.forEach(d => { d.p = st.cells[d.at]; set(d.el, d.p); set(d.hole, d.p); d.hole.style.setProperty('--h', px(d.p.h)); fit(d); }); }
  /** The word on a card: as big as it can be, never cut off and never split in the middle. */
  function fit(d) {
    const e = d.el.querySelector('b'); if (!e) return; const was = d.el.style.visibility, max = d.p.h * (S.long(e.textContent) ? .36 : .25); let f = big(d.p.w, d.p.h); d.el.style.visibility = 'hidden'; e.style.fontSize = px(f); for (let i = 0; i < 44 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > max); i++) e.style.fontSize = px(f *= .95); d.el.style.visibility = was;
  }

  /* ---------- the buttons ---------- */
  function buttons(label, help) {
    const b = st.goBtn, t = b.querySelector('span'), now = b.hidden ? '' : t.textContent, h0 = st.helpBtn.hidden ? '' : st.helpBtn.querySelector('span').textContent; b.hidden = !label; if (label) t.textContent = label; st.helpBtn.hidden = !help; if (help) { st.helpBtn.querySelector('span').textContent = help; st.helpBtn.dataset.c = help === 'Peek' ? '#FFD430' : '#fff'; }
    if (now !== label || h0 !== (help || '')) layout(); [[b, label && now !== label], [st.helpBtn, help && h0 !== help]].forEach(([e, on]) => { if (on) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } });
  }
  const off = on => { st.goBtn.classList.toggle('off', on); st.helpBtn.classList.toggle('off', on); };

  /* ---------- new cards ---------- */
  function deal() {
    if (!st) return; st.token++; st.moves = []; st.acts.forEach(a => a.el.remove()); st.acts = []; st.busy.clear(); st.banner = null; st.cards.forEach(d => { d.el.remove(); d.hole.remove(); }); st.pop.chew(false);
    // words that haven't been seen yet come first; the last cards are filled up with words from before
    const n = Math.min(+c.g.cards || 5, st.pool.length), fresh = shuffle(st.pool.filter(it => !st.seen.has(it.id))), list = shuffle(fresh.slice(0, n).concat(shuffle(st.pool.filter(it => st.seen.has(it.id))).slice(0, Math.max(0, n - fresh.length)))); list.forEach(it => st.seen.add(it.id)); c.progress(st.seen.size, st.pool.length);
    const words = c.g.words !== 'off', from = rnd(6), my = st.token; Object.assign(st, { phase: 'deal', long: words && list.some(it => S.long(text(it))), oops: Math.random() < .7 ? 1 + rnd(Math.max(1, n - 1)) : -1, shown: 0, swaps: { one: 1, three: 3 }[c.g.swap] || 0 });
    st.cards = list.map((it, i) => {
      const d = { it, at: i, state: 'in', way: null, p: null }; d.el = h('button', { type: 'button', class: 'mx-card pdg-w pdg-w' + (i * 3 % 8 + 1) + (words ? '' : ' nw'), style: '--c:' + S.COLS[(from + i) % 6], 'aria-label': text(it), onpointerdown: e => { e.preventDefault(); touch(d); } }, pic(it), words && h('b', null, text(it)));
      d.hole = h('button', { type: 'button', class: 'mx-hole', hidden: true, 'aria-label': 'Empty place', onpointerdown: e => { e.preventDefault(); empty(d); } }, h('i', null, '?')); return d;
    });
    st.root.prepend(...st.cards.map(d => d.hole), ...st.cards.map(d => d.el)); st.tools.hidden = false; buttons('Go!', ''); off(true); layout(); st.pop.say(''); st.cards.forEach(d => { d.el.style.visibility = 'hidden'; });
    st.cards.forEach((d, i) => later(.15 + i * .1, () => {   // out of Pop's mouth, one after another
      const m = st.pop.mouth(), hx = d.p.x + d.p.w / 2, hy = d.p.y + d.p.h / 2; st.pop.gulp(); fx('deal'); d.el.style.zIndex = 7; tween(.4, (e, v) => { d.el.style.visibility = ''; const q = 1 - (1 - v) * (1 - v), k = Math.min(1.04, .05 + 1.1 * q); d.el.style.transform = 'translate(' + px((m.x - hx) * (1 - q)) + ',' + px((m.y - hy) * (1 - q)) + ') rotate(' + (-60 * (1 - q)).toFixed(1) + 'deg) scale(' + (v < 1 ? k : 1).toFixed(3) + ')'; }, () => { d.el.style.transform = d.el.style.zIndex = ''; });
    })); later(.25 + n * .1 + .4, () => { if (st.token !== my) return; st.phase = 'look'; off(false); st.pop.say(SAY()); });
  }

  /* ---------- a card goes, a card comes ---------- */
  function touch(d) { if (!st) return; Sfx.unlock(); if (st.phase === 'look' && d.state === 'in') go(d); else if (['back', 'end'].includes(st.phase) && d.state === 'in' && c.g.sound === 'on') c.say(d.it); }
  function empty(d) { if (!st || d.state !== 'gone' || !['look', 'gone', 'back'].includes(st.phase)) return; Sfx.unlock(); come(d); }
  /** Somebody who isn't on the screen now. Everybody has a turn before one comes back. */
  function who() { const all = Object.keys(PdgTricks), free = k => !st.busy.has(k); let i = st.bag.findIndex(free); if (i < 0) { st.bag = shuffle(all).filter(k => k !== st.last).concat(st.last || []); i = Math.max(0, st.bag.findIndex(free)); } return st.last = st.bag.splice(i, 1)[0]; }
  function go(d) { d.state = 'going'; d.way = who(); d.hole.hidden = false; d.hole.classList.remove('ask'); st.pop.say(''); const K = kit(d); PdgTricks[d.way].take(K); buttons('Go!', 'Peek'); if (!st.cards.some(o => o.state === 'in')) st.goBtn.classList.add('off'); }
  function went(d) {
    d.state = 'gone'; d.el.style.visibility = 'hidden'; if (st.phase !== 'look') return; if (st.cards.some(o => o.state !== 'gone')) { st.pop.say(SAY()); return; }
    st.phase = 'gone'; st.pop.say(SAY()); if (!st.swaps) next(); buttons(st.swaps ? 'Swap!' : 'Show!', st.swaps ? '' : 'Peek'); off(false);
  }
  /** The place the class says next gets a "?". */
  function next() { const l = st.cards.slice().sort((a, b) => a.at - b.at), n = l.find(d => d.state === 'gone'); l.forEach(d => d.hole.classList.toggle('ask', d === n)); return n; }
  function come(d) {
    const early = st.phase === 'look', K = kit(d); d.state = 'coming'; d.hole.classList.remove('ask'); st.pop.say(''); if (!early) { st.phase = 'back'; st.shown++; next(); if (!st.cards.some(o => o.state === 'gone')) off(true); buttons('Show!', st.cards.some(o => o.state === 'gone') ? 'Peek' : ''); }
    const give = () => PdgTricks[d.way].give(K); d.early = early; if (!early && st.shown - 1 === st.oops) silly(K, give); else give();
  }
  function came(d) {
    d.state = 'in'; d.hole.hidden = true; d.el.style.transform = d.el.style.zIndex = d.el.style.visibility = ''; if (d.early) { st.pop.say(SAY()); st.goBtn.classList.remove('off'); if (st.cards.every(o => o.state === 'in')) buttons('Go!', ''); return; }
    if (c.g.sound === 'on') { S.bell(.16); later(.25, () => c.say(d.it)); } c.record(d.it, true); const one = PdgTricks[d.way].one; if (S.friends().length < 30) S.friend(d.el, S.friends().includes(one) ? '' : one); if (st.cards.every(o => o.state === 'in')) all(); else if (st.phase === 'back') st.pop.say(framed() ? 'I see …!' : 'What’s here?');
  }
  /** Something that isn't a card at all comes out first: "No!" */
  function silly(K, then) {
    if (!st.jokes.length) st.jokes = shuffle(PdgOops.slice()); const [src, ar, snd, more] = st.jokes.pop(), hh = Math.min(K.h * .74, K.w * .9 / ar), im = n => h('img', { src: 'pics/pdg/' + n + '.svg', alt: '', draggable: 'false' }), a = K.actor([im(src)], ar, hh, 8), y = K.y + hh / 2, s = more ? K.actor([im(more)], 1, hh * .6, 8) : null; a.x = K.x; a.y = y; if (s) { s.x = K.x - hh * .05; s.y = y - hh * .98; s.sx = s.sy = .01; }
    fx('pop'); tween(.3, (e, v) => { a.sx = a.sy = Math.max(.02, 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2)); }, () => { fx(snd); st.pop.say('Oops!'); tween(.95, (e, v) => { a.r = Math.sin(v * 22) * 8 * (1 - v * .5); if (s) { s.sx = s.sy = Math.min(1, v * 4); s.y = y - hh * .98 - v * K.u * .3; } }, () => { st.pop.say(''); if (s) s.bye(); fx('fall', .2, 1.3); tween(.42, (e, v) => { a.y = y - Math.sin(v * PI * .6) * K.u * .8 + (st.H + hh * 1.2 - y) * v * v * 1.2; a.r = 200 * v * K.side; }, () => { a.bye(); then(); }); }); });
  }
  /** The empty places change places, two at a time. */
  function swap() {
    st.phase = 'swap'; off(true); st.pop.say('Watch!'); let n = st.swaps, prev = '';
    const one = () => {
      if (!n--) { st.swaps = 0; st.phase = 'gone'; st.cards.forEach(d => { d.hole.style.zIndex = d.hole.style.transform = ''; }); arrange(); next(); st.pop.say(framed() ? 'I see …!' : 'What’s here?'); buttons('Show!', 'Peek'); off(false); return; }
      let a, b, key; do { [a, b] = shuffle(st.cards.slice()); key = [a.it.id, b.it.id].sort().join(); } while (key === prev && st.cards.length > 2); prev = key; const pa = a.p, pb = b.p, t = (d, dx, dy, e, v, s) => { d.hole.style.zIndex = 3; d.hole.style.transform = 'translate(' + px(dx * e - s * dy / Math.hypot(dx, dy) * Math.sin(v * PI) * st.u) + ',' + px(dy * e + s * dx / Math.hypot(dx, dy) * Math.sin(v * PI) * st.u) + ')'; }; fx('swish');
      tween(.85, (e, v) => { t(a, pb.x - pa.x, pb.y - pa.y, e, v, 1); t(b, pa.x - pb.x, pa.y - pb.y, e, v, 1); }, () => { const x = a.at; a.at = b.at; b.at = x; [a, b].forEach(d => { d.hole.style.zIndex = d.hole.style.transform = ''; }); arrange(); fx('place'); later(.22, one); });
    }; later(.35, one);
  }
  /** The cards that have gone can be seen for a moment. */
  function peek() {
    const l = st.cards.filter(d => d.state === 'gone'); if (!l.length || st.peeking) return; st.peeking = true; off(true); fx('open'); const ph = st.phase; st.phase = 'peek'; l.forEach(d => { d.el.style.visibility = ''; d.el.classList.add('peek'); });
    const s = k => l.forEach(d => { d.el.style.transform = 'scale(' + Math.max(.02, k).toFixed(3) + ')'; }); tween(.22, e => s(.9 * e), () => later(.8 + l.length * .16, () => tween(.2, e => s(.9 * (1 - e)), () => { st.peeking = false; st.phase = ph; l.forEach(d => { d.el.classList.remove('peek'); d.el.style.transform = ''; d.el.style.visibility = 'hidden'; }); off(false); st.pop.say(ph === 'back' && !framed() ? 'What’s here?' : SAY()); if (ph === 'look' && !st.cards.some(o => o.state === 'in')) { if (st.cards.every(o => o.state === 'gone')) went(l[0]); else st.goBtn.classList.add('off'); } })));
  }
  function press() {
    if (!st || st.goBtn.classList.contains('off')) return; Sfx.unlock();
    if (st.phase === 'look') { const l = st.cards.filter(d => d.state === 'in'); if (l.length) go(l[rnd(l.length)]); } else if (st.phase === 'gone' && st.swaps) swap(); else if (st.phase === 'gone' || st.phase === 'back') { const d = next(); if (d) come(d); } else if (st.phase === 'end') { if (st.more) deal(); else c.finish(); }
  }
  function help() { if (!st || st.helpBtn.classList.contains('off')) return; Sfx.unlock(); if (st.phase === 'end') { if (st.more) c.finish(); else deal(); } else if (['look', 'gone', 'back'].includes(st.phase)) peek(); }

  /* ---------- all back: everybody who took a card jumps in ---------- */
  const EYE = '<svg viewBox="0 0 220 150"><path d="M10 78Q110 -34 210 74Q112 176 10 78Z" fill="#fff" stroke="#000" stroke-width="15" stroke-linejoin="round"/><g class="mx-ball"><circle cx="110" cy="74" r="38" fill="#2D78F6" stroke="#000" stroke-width="12"/><circle cx="110" cy="74" r="15"/><circle cx="124" cy="60" r="8" fill="#fff"/></g></svg>';
  function all() {
    st.phase = 'party'; st.pop.say(''); buttons('', ''); st.tools.hidden = true; st.more = st.seen.size < st.pool.length; if (!st.more) c.stopClock(); later(.45, () => {
      const { u, W, H, A } = st, faces = [...new Set(st.cards.map(d => PdgTricks[d.way].face).filter(Boolean))], n = faces.length; st.pop.say('Wow!'); st.pop.jump(null, .3); fx('fanfare', .3);
      const e = h('div', { class: 'mx-title pdg-w pdg-w3', style: '--c:#FFD430' }, h('i'), h('b', null, 'Magic eyes!'), h('i')); e.querySelectorAll('i').forEach(i => { i.innerHTML = EYE; }); const B = { el: e, draw() {} }; st.acts.push(B); st.root.append(e); { let z = u * 1.9; e.style.fontSize = px(z); for (let i = 0; i < 20 && e.offsetWidth > A.w * .98; i++) e.style.fontSize = px(z *= .94); } Object.assign(e.style, { left: px(A.x + A.w / 2 - e.offsetWidth / 2), top: px(A.y + A.h * .34 - e.offsetHeight / 2) });
      const hh = Math.min(u * 3.3, H * .36), step = Math.min(hh * 1.02, (A.w - hh * .4) / n), K = kit(st.cards[0]);
      const who = shuffle(faces).map((f, i) => { const a = K.actor([S.img(f)], 1, hh, 10); a.el.firstChild.style.objectFit = 'contain'; a.el.firstChild.style.objectPosition = '50% 100%'; a.x = A.x + A.w / 2 + (i - (n - 1) / 2) * step; a.y = H + hh * 1.2; return a; });
      tween(.3, (q, v) => { e.style.transform = 'scale(' + Math.max(.02, 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2)).toFixed(3) + ') rotate(' + (-10 * (1 - v) - 2) + 'deg)'; });
      who.forEach((a, i) => later(.12 + i * .07, () => { fx('hop', .16, 1 + i * .1); a.hop(a.x, H - u * .1, .42, u * 1.4, () => { a.bump(); tween(1.75, (q, v) => { a.lift = -Math.abs(Math.sin(v * PI * 4 + i * .5)) * u * .75; a.r = Math.sin(v * PI * 4 + i) * 6; }, () => { a.lift = 0; }); }); }));
      later(1.3, () => { st.phase = 'end'; buttons(st.more ? 'New cards' : 'Finish', st.more ? 'Finish' : 'Again'); off(false); });
      later(2.75, () => { st.pop.say(''); who.forEach((a, i) => later(i * .04, () => a.hop(a.x, H + hh * 1.3, .4, u * .8, a.bye))); tween(.25, q => { e.style.transform = 'scale(' + Math.max(.02, 1 - q).toFixed(3) + ') rotate(' + (-2 - 20 * q) + 'deg)'; }, () => e.remove()); });
    });
  }

  /* ---------- the clock, and what the tricks work with ---------- */
  const tween = (secs, fn, cb) => { st.moves.push({ t: 0, secs, fn, cb }); }, later = (s, fn) => tween(s, () => {}, fn);
  function kit(d) {
    const { u, W, H, A } = st, p = d.p, mine = [], my = st.token, on = () => st && st.token === my, way = d.way; st.busy.add(way); let left = 2;
    const K = { S, d, u, W, H, pop: st.pop, x: p.x + p.w / 2, y: p.y + p.h / 2, w: p.w, h: p.h, top: p.y, foot: p.y + p.h, fx, tween, later: (fn, s) => later(s, fn) }; K.side = K.x > A.x + A.w * .55 ? -1 : 1;
    const free = () => { if (--left <= 0) st.busy.delete(way); };
    K.card = (x, y, k, r, kx, ky) => { d.el.style.visibility = ''; k = k == null ? 1 : k; d.el.style.transform = 'translate(' + px(x - K.x) + ',' + px(y - K.y) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + Math.max(.004, k * (kx == null ? 1 : kx)).toFixed(3) + ',' + Math.max(.004, k * (ky == null ? 1 : ky)).toFixed(3) + ')'; };
    K.z = n => { d.el.style.zIndex = n; }; K.hide = () => { d.el.style.visibility = 'hidden'; };
    const add = a => { mine.push(a); st.acts.push(a); return a; }; K.root = add;
    K.layer = z => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('class', 'pg-over2'); e.setAttribute('width', W); e.setAttribute('height', H); e.style.zIndex = z; st.root.append(e); add({ el: e, draw() {} }); return e; };
    /** Somebody made of one or more pictures. x, y = his feet, lift / dx = a little higher or to the side, r = turned round his feet. */
    K.actor = (pics, ar, hh, z) => {
      const el = h('div', { class: 'pg-act', style: 'z-index:' + (z || 8) + ';width:' + px(hh * ar) + ';height:' + px(hh) }, pics), a = add({ el, x: -99 * u, y: 0, h: hh, w: hh * ar, r: 0, sx: 1, sy: 1, face: 1, lift: 0, dx: 0, sq: 0, sv: 0 }); st.root.append(el);
      a.draw = dt => { a.sv += (-a.sq * 330 - a.sv * 13) * (dt || 0); a.sq = clamp(a.sq + a.sv * (dt || 0), -.2, .24); el.style.transform = 'translate(' + px(a.x + a.dx - a.w / 2) + ',' + px(a.y + a.lift - a.h) + ') rotate(' + a.r.toFixed(1) + 'deg) scale(' + (a.sx * a.face * (1 + a.sq)).toFixed(3) + ',' + (a.sy * (1 - a.sq)).toFixed(3) + ')'; };
      a.pic = i => [...el.children].forEach((e, k) => { e.style.visibility = k === i ? '' : 'hidden'; }); if (pics.length > 1) a.pic(0); a.bump = v => { a.sv += v || 2.2; }; a.bye = () => { el.remove(); };
      /** One jump to x, y (his feet): arc = how high, spin = how many times he turns over, each = every frame. */
      a.hop = (x, y, secs, arc, cb, spin, each) => { const x0 = a.x, y0 = a.y; tween(secs, (_, v) => { a.x = x0 + (x - x0) * v; a.y = y0 + (y - y0) * v - 4 * arc * v * (1 - v); a.r = (spin || 0) * 360 * ease(v); if (each) each(); }, () => { a.r = 0; if (cb) cb(); }); }; a.draw(0); return a;
    };
    K.go = (hh, z) => { const G = S.go(); G.el.style.zIndex = z; st.root.append(G.el); G.start = (x, y) => { G.home = { x, y, h: hh }; G.pos = Object.assign({}, G.home); }; G.lift = v => { G.home.y = (G.base == null ? G.base = G.home.y : G.base) - v; }; G.start(-99 * u, H); add({ el: G.el, draw(dt) { if (!G.held) G.frame(dt || 0); } }); const pose = G.pose; G.pose = (...q) => { G.held = true; pose(...q); }; const leap = G.leap; G.leap = (...q) => { G.held = false; leap(...q); }; return G; };
    K.done = () => { free(); if (on() && d.state === 'going') went(d); }; K.found = () => { free(); if (on() && d.state === 'coming') came(d); };
    K.over = () => { free(); mine.forEach(a => a.el.remove()); if (st) st.acts = st.acts.filter(a => !mine.includes(a)); }; return K;
  }
  function tick(dt) {
    const l = st.moves; for (const w of l.slice()) { w.t += dt; const v = Math.min(1, w.t / w.secs); w.fn(ease(v), v); if (v >= 1) { w.off = true; if (w.cb) w.cb(); } if (!st || st.moves !== l) return; }   // new cards came: the old moves are gone
    st.moves = l.filter(w => !w.off); st.pop.frame(dt); st.acts.forEach(a => a.draw(dt));
  }

  return {
    blurb: 'Say all the cards. Touch one, and somebody takes it away … can you still say them all? When every card has gone, say the words back, and the cards come home.',
    options: [
      { key: 'cards', label: 'Cards', choices: [['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['7', '7'], ['8', '8']], def: '5' },
      { key: 'say', label: 'Say', choices: [['word', 'The words'], ['frame', '“I see a …!”']], def: 'word' },
      { key: 'sound', label: 'Sound', choices: [['off', 'Off'], ['on', 'On']], def: 'off' },
      { key: 'words', label: 'Words on the cards', choices: [['on', 'Show'], ['off', 'Pictures only']], def: 'on' },
      { key: 'swap', label: 'The empty places swap', choices: [['off', 'No'], ['one', 'Once'], ['three', '3 times']], def: 'off' }
    ],
    note(set) { const g = gopt(Games.get('magiceyes')), l = validItems(set).filter(hasPic), n = l.filter(thing).length; return g.say !== 'frame' || n === l.length ? '' : n < 3 ? 'These words don’t fit “I see a …!”, so the class says just the words.' : n + ' of these ' + l.length + ' words fit “I see a …!”. The others are left out.'; },
    init(ctx) {
      c = ctx; const { W, H, su } = c.size(); st = { token: 0, u: su, W, H, cards: [], moves: [], acts: [], busy: new Set(), bag: [], jokes: [], seen: new Set(), phase: '', pop: S.host(), swaps: 0 };
      const items = c.items.filter(hasPic), fit = items.filter(thing); st.fits = fit.length >= 3; st.pool = c.g.say === 'frame' && st.fits ? fit : items;
      const btn = (t, col, n, f) => { const b = S.button(t, col, n, f); b.classList.add('n'); b.dataset.c = col; return b; }; st.goBtn = btn('Go!', '#5BC763', 1, press); st.helpBtn = btn('Peek', '#FFD430', 5, help); st.helpBtn.hidden = true;
      st.tools = h('div', { class: 'mx-tools' }, S.small('New cards', () => { if (st && st.phase !== 'party') deal(); }), S.small('Finish', () => { if (c) c.finish(); }));
      c.stage.append(st.root = h('div', { class: 'pg-root mx-root' }, st.pop.el, st.pop.bub, st.goBtn, st.helpBtn, st.tools)); st.pop.say(''); layout(); c.onResize(layout);
      ['plane', 'hoover', 'bag', 'cloth', 'rubber', 'pencil'].forEach(n => { new Image().src = 'pics/pdg/eyes/' + n + '.svg'; }); PdgOops.forEach(o => { new Image().src = 'pics/pdg/' + o[0] + '.svg'; }); Object.values(PdgTricks).forEach(t => { if (t.face) S.img(t.face); });
    },
    start() { deal(); c.loop(dt => { if (st) tick(dt); }); },
    destroy() { c = null; st = null; }
  };
});

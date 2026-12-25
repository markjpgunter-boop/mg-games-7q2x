'use strict';
/* ===================== WATCH AND MEMORISE, new look (25 Dec 2026) =====================
   Three ways to play (the option "way"; Surprise = a new one every round): Go's suitcase (memory-case.js), Pop's tummy (memory-pop.js), the bus (memory-bus.js).
   In the suitcase, for example: the pictures go in, one at a time. Each one stands big and still; the class says everything that is inside so far, and then the new one
   (so 4 words = 1 + 2 + 3 + 4 = 10 words said). Go! = it flies in, and Go jumps on the lid. After the last one something happens to the suitcase. Then:
     "What's in the suitcase?" First from memory: a dashed place with a number for each one (tap a number = that one jumps out). Pictures = the cards to
     choose from: tap one, and the answer comes at once. Right = it jumps out (10 points), and the class hears the word. Wrong = something silly jumps out.
     Peek (yellow) = the lid flies open and everything can be seen for a moment. Open! = the class gives up: the forgotten ones come out.
   All found = a big silly ending (20 points more if nothing was wrong). After the last round: the class photo.
   Same id as js/games/watch-and-memorise.js, which the normal page still uses. No picture goes away by itself, unless "Next picture" says so.
   The suitcase and all the jokes: js/pdg/memory-case.js (PdgMemoryWays: another way to play = one more entry there). Drawings: tools/draw_case.py.
   K = what a way works with: S (PdgShow), u, W, H (a unit and the stage, in pixels), run / at (the clock), mix, EASE, px, act (something that flies about on top
   of everything), top (the layer for that), bits (little clouds), shake, who (these words are people or animals). */
PdgShow.remake('memory', old => {
  let c = null, st = null; const S = PdgShow, px = v => v.toFixed(1) + 'px', MOST = 15;   // MOST = never more cards than this: three rows of five, or they get too small for the back of the class
  const EASE = { lin: t => t, out: t => 1 - (1 - t) * (1 - t), in: t => t * t, io: t => t * t * (3 - 2 * t), back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2) }, mix = (a, b, p) => a + (b - a) * p;
  const PACE = { slow: 3000, normal: 2000, fast: 1200 };

  /* ---------- a small clock for everything that moves: emptied when a new round starts, so nothing is left over ---------- */
  function run(ms, fn, done, wait) { const x = { t: -(wait || 0) / 1000, d: Math.max(.001, ms / 1000), fn, done }; st.jobs.push(x); return x; }
  const at = (ms, fn) => run(1, null, fn, ms);
  function tick(dt) { const js = st.jobs; for (const x of js.slice()) { if (x.off) continue; x.t += dt; if (x.t < 0) continue; const p = Math.min(1, x.t / x.d); if (x.fn) x.fn(p); if (p >= 1) { x.off = true; if (x.done) x.done(); if (!st || st.jobs !== js) return; } } st.jobs = js.filter(x => !x.off); }

  /* ---------- things that fly about ---------- */
  /** Something on top of everything (in pixels on the stage), moved by its middle. w = width in units. */
  function act(el, w, o) {
    const e = h('div', { class: 'wk-act ' + (o && o.cls || '') }, el), A = { el: e, x: 0, y: 0, r: 0, s: 1 }; e.style.width = px(w * st.u); st.top.append(e);
    A.put = p => { Object.assign(A, p); e.style.transform = 'translate(' + px(A.x) + ',' + px(A.y) + ') translate(-50%,-50%) rotate(' + A.r.toFixed(1) + 'deg) scale(' + A.s.toFixed(3) + ')'; return A; };
    A.go = (to, ms, x, done) => { const a = [A.x, A.y, A.r, A.s], f = EASE[x.ease || 'lin']; return run(ms, p => { const q = typeof to === 'function' ? to() : to, z = f(p); A.put({ x: mix(a[0], q.x, z), y: mix(a[1], q.y, z) - (x.arc || 0) * 4 * p * (1 - p), r: mix(a[2], x.r == null ? a[2] : x.r, z), s: mix(a[3], x.s == null ? a[3] : x.s, z) }); }, done, x.wait); };
    A.bye = () => e.remove(); return A;
  }
  /** Little clouds that fly off by themselves. */
  function bits(kind, p, n, o) {
    const { u } = st, R = Math.random; o = o || {}; for (let i = 0; i < n; i++) {
      const s = u * .5 * (.7 + R() * .7), e = h('i', { class: 'wk-bit' }), a = R() * 6.28, d = (o.far || 1.5) * u * (.5 + R() * .7), x = p.x + (R() - .5) * (o.w || 0) * u, T = (x, y, k) => 'translate(' + px(x) + ',' + px(y) + ') scale(' + k + ')'; Object.assign(e.style, { width: px(s), height: px(s), margin: px(-s / 2) }); st.top.append(e);
      if (e.animate) e.animate([{ transform: T(x, p.y, .3) }, { transform: T(x + Math.cos(a) * d * .7, p.y + Math.sin(a) * d * .8, 1), offset: .45 }, { transform: T(x + Math.cos(a) * d, p.y + Math.sin(a) * d, .1) }], { duration: (o.ms || 650) * (.8 + R() * .4), easing: 'ease-out', fill: 'forwards' }); setTimeout(() => e.remove(), 900);
    }
  }
  const shake = v => { st.shake = v; };

  /* ---------- where everything is ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), tall = W < H * 1.08, m = u * .34, look = st.big; Object.assign(st, { u, W, H, tall });
    const col = tall ? W - m * 2 : look ? clamp(W * .3, u * 4.6, u * 5.6) : clamp(W * .22, u * 3.5, u * 4.6), A = st.A = tall ? { x: m, y: m, w: W - m * 2, h: H * .56 } : { x: m, y: m, w: W - m * 2.2 - col - u * .3, h: H - m * 2.1 }, B = tall ? { x: m, y: A.y + A.h + u * .3, w: (W - m * 2) * .56, h: H - A.h - m * 2 - u * .3 } : { x: W - m - col, y: m * .7, w: col, h: H - m * 1.75 };
    const foot = B.y + B.h, b1 = u * 1.6, b2 = u * 1.04, g = u * .22, bx = tall ? B.x + B.w + u * .3 : B.x, bw = tall ? W - m - bx : col, put = (b, y, k, f) => { b.style.cssText = '--c:' + b.dataset.c + ';left:' + px(bx) + ';top:' + px(y) + ';width:' + px(bw) + ';height:' + px(k); const e = b.querySelector('span'), was = b.hidden; let z = f * u; b.hidden = false; e.style.fontSize = px(z); for (let i = 0; i < 22 && e.offsetWidth > bw - u * .5; i++) e.style.fontSize = px(z *= .94); b.hidden = was; };
    put(st.goBtn, foot - b1, b1, 1.1); put(st.peekBtn, foot - b1 - g - b2, b2, .68); st.way.place(B, tall ? foot : foot - b1 - (st.peekBtn.hidden ? 0 : g + b2) - u * .03, look);
    if (st.card) place(st.card); if (st.q) arrange();
  }
  /** n places, so that the pictures are as big as they can be. long = there are sentences on them. */
  function grid(n, A, long) {
    const gap = st.u * .22; let b = null; for (let k = 1; k <= n; k++) { const r = Math.ceil(n / k), w = (A.w - gap * (k - 1)) / k, hh = (A.h - gap * (r - 1)) / r, s = Math.min(w - st.u * .3, hh - st.u * (long ? 1.25 : .95)) - (k * r - n) * st.u * .02; if (!b || s > b.s) b = { s, k, r, w, h: hh }; }
    const w = Math.min(b.w, b.h * 1.5), hh = Math.min(b.h, b.w * 1.4), gw = b.k * w + (b.k - 1) * gap, gh = b.r * hh + (b.r - 1) * gap; return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / b.k), inRow = r === b.r - 1 ? n - r * b.k : b.k; return { x: A.x + (A.w - gw) / 2 + (b.k - inRow) * (w + gap) / 2 + (i % b.k) * (w + gap), y: A.y + (A.h - gh) / 2 + r * (hh + gap), w, h: hh }; });
  }
  const set = (e, p) => Object.assign(e.style, { left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.h) });
  /** The word on a small card: as big as it can be, never cut off and never split in the middle. */
  function fit(d) {
    const e = d.el.querySelector('b'); if (!e || !d.p) return; const solo = !hasPic(d.it), max = solo ? d.p.h * .84 : S.long(e.textContent) ? d.p.h * .38 : d.p.h * .27; let f = solo ? d.p.w * .24 : Math.min(st.u * .86, d.p.h * .22, d.p.w * .24); e.style.fontSize = px(f);
    for (let i = 0; i < 44 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > max); i++) e.style.fontSize = px(f *= .95);
  }
  /** The big card: the same rules. */
  function place(e) {
    set(e, st.A); const w = e.querySelector('.pf-w'), s = w.firstChild, solo = e.classList.contains('nop'), long = S.long(s.textContent), max = e.clientHeight * (solo ? .86 : long ? .27 : .2), W = w.clientWidth + 1; let f = st.u * (solo ? 1.9 : long ? 1 : 1.35); s.style.fontSize = px(f); for (let i = 0; i < 44 && (s.offsetWidth > W || s.scrollWidth > W || s.offsetHeight > max); i++) s.style.fontSize = px(f *= .95);
  }
  function arrange() {
    const q = st.q, list = q.cards || q.holes; if (!list) return; const ps = grid(list.length, st.A, list.some(d => S.long(c.word(d.it)))); list.forEach((d, i) => { d.p = ps[i]; set(d.el, ps[i]); d.el.style.setProperty('--h', px(ps[i].h)); fit(d); });
  }
  const mid = d => ({ x: d.p.x + d.p.w / 2, y: d.p.y + d.p.h / 2 });

  /* ---------- the buttons ---------- */
  /** label = what the green button says now ('' = no button), help = the yellow one is there. */
  function buttons(label, help) {
    const was = st.peekBtn.hidden, b = st.goBtn, t = b.querySelector('span'), now = b.hidden ? '' : t.textContent; b.hidden = !label; b.classList.toggle('off', !label || st.lock); st.peekBtn.hidden = !help; if (label) t.textContent = label; if (was !== st.peekBtn.hidden || label !== now) layout();
    [[b, label && label !== now], [st.peekBtn, was && help]].forEach(([e, on]) => { if (on) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } });
  }
  const lock = on => { st.lock = on; st.goBtn.classList.toggle('off', on); st.peekBtn.classList.toggle('off', on); };

  /* ---------- a round: the pictures go in ---------- */
  function round() {
    if (!st) return; if (st.r >= st.rounds) return c.finish(); st.jobs = []; st.top.replaceChildren(); if (st.q) [...(st.q.cards || []), ...(st.q.holes || [])].forEach(d => d.el.remove()); if (st.card) { st.card.remove(); st.card = null; }
    c.progress(st.r + 1, st.rounds); const n = c.items.length, k = clamp(+c.g.count || 4, 2, Math.max(2, Math.min(n - 1, n - 3)));   // a short set: fewer to remember, so there are always some wrong ones too
    // words that haven't been in the suitcase yet come first, so every round feels new
    const deck = shuffle(c.items.slice()).sort((a, b) => (st.seen.has(a.id) ? 1 : 0) - (st.seen.has(b.id) ? 1 : 0)), items = deck.slice(0, k); items.forEach(it => st.seen.add(it.id)); const others = shuffle(c.items.filter(it => !items.includes(it))).slice(0, clamp(k, 2, MOST - k));
    nextWay(); const q = st.q = { k, items, all: shuffle(items.concat(others)), i: -1, found: new Set(), wrong: 0, phase: 'start' }; st.queue = []; st.big = true; lock(true); buttons('', false); layout(); st.way.say(''); st.way.frame(0);
    items.forEach(it => { if (it.image) new Image().src = it.image; });
    st.way.start(k, () => { if (st.pace) { q.phase = 'hello'; st.way.say(k + ' things!'); buttons('Go!', false); lock(false); } else look(0); });
  }
  /** The way to play: the chosen one, or with Surprise a new one every round. */
  function nextWay() {
    const all = Object.keys(PdgMemoryWays); let key = c.g.way; if (!PdgMemoryWays[key]) { if (!st.bag.length) { st.bag = shuffle(all.slice()); if (st.bag[st.bag.length - 1] === st.key) st.bag.unshift(st.bag.pop()); } key = st.bag.pop(); }
    if (st.way && st.key === key) return; if (st.way) st.way.els.forEach(e => e.remove()); st.key = key; st.way = st.ways[key] = st.ways[key] || PdgMemoryWays[key](st.K); st.top.before(...st.way.els);
  }
  /** The next picture, big and still. */
  function look(i) {
    const q = st.q, it = q.items[i], p = hasPic(it); Object.assign(q, { i, phase: 'look' }); st.card = h('div', { class: 'pg-card pf wk-big pdg-w pdg-w' + (i * 3 % 8 + 1) + (p ? '' : ' nop'), style: '--c:' + S.COLS[(i + st.r) % 6], onpointerdown: () => { Sfx.unlock(); c.say(it); } }, p && pic(it, 'pf-pic'), h('div', { class: 'pf-w' }, h('span', null, c.word(it)))); st.root.insertBefore(st.card, st.root.firstChild); place(st.card);
    S.fx('deal', .4); if (st.card.animate) st.card.animate([{ transform: 'translateX(-30%) scale(.5) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.03) rotate(1deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    st.way.say(st.way.look(i)); buttons('Go!', i > 0); at(300, () => { lock(false); c.say(it); }); if (st.pace) q.auto = at(300 + st.pace + Math.max(0, c.word(it).length - 12) * 70, () => { if (st.q === q && q.phase === 'look' && q.i === i && !st.lock) pack(); });
  }
  function pack() {
    const q = st.q, e = st.card, last = q.i === q.k - 1; q.phase = 'pack'; if (q.auto) q.auto.off = true; lock(true); st.way.say(''); st.card = null; const A = Object.assign({}, st.A), x0 = A.x + A.w / 2, y0 = A.y + A.h / 2; e.style.zIndex = 8; S.fx('swish', .24);
    st.way.take(() => { if (!last) return at(120, () => look(q.i + 1)); at(260, () => { st.big = false; buttons('', false); layout(); at(240, () => st.way.mix(() => at(160, ask))); }); }, last);
    run(430, p => { const m = st.way.mouth(), z = EASE.io(p), arc = 4 * p * (1 - p) * st.u * 1.1; e.style.transform = 'translate(' + px((m.x - x0) * z) + ',' + px((m.y - y0) * z - arc) + ') rotate(' + (24 * z).toFixed(1) + 'deg) scale(' + mix(1, .1, Math.pow(p, .8)).toFixed(3) + ')'; }, () => { e.remove(); st.way.got(q.items[q.i]); }, 70);
  }

  /* ---------- the question ---------- */
  const box = (it, i, cls, inner, on) => { const d = { it, i }; d.el = h('button', { type: 'button', class: 'wk-card pdg-w pdg-w' + (i * 3 % 8 + 1) + (hasPic(it) ? '' : ' nop') + (cls ? ' ' + cls : ''), style: '--c:' + S.COLS[(i * 2 + (i > 2 ? 1 : 0)) % 6], onpointerdown: e => { e.preventDefault(); Sfx.unlock(); on(d); } }, inner); return d; };
  const face = it => [hasPic(it) && pic(it), h('b', null, c.word(it))].filter(Boolean);
  const appear = list => list.forEach((d, i) => { if (d.el.animate) d.el.animate([{ transform: 'scale(.3) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.05) rotate(1deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 300, delay: i * 45, fill: 'backwards', easing: 'ease-out' }); });
  /** First from memory: a place with a number for each one. */
  function ask() {
    const q = st.q; if (c.g.first === 'pics') return choose(); q.phase = 'ask'; q.holes = q.items.map((it, i) => box(it, i, 'hole', h('i', null, i + 1), d => tap(d))); st.root.prepend(...q.holes.map(d => d.el)); arrange(); appear(q.holes); S.fx('flip', .4); st.way.say(st.way.ask); buttons('Pictures', true); lock(false);
  }
  /** The pictures to choose from. The ones that are out already are marked. */
  function choose() {
    const q = st.q; q.phase = 'pick'; if (q.holes) { q.holes.forEach(d => d.el.remove()); q.holes = null; } q.cards = q.all.map((it, i) => box(it, i, '', face(it), d => tap(d))); st.root.prepend(...q.cards.map(d => d.el)); arrange(); appear(q.cards); S.fx('deal', .4); q.cards.forEach(d => { if (q.found.has(d.it.id)) { d.done = true; d.el.classList.add('yes'); } }); st.way.say(st.way.ask); buttons(st.way.all, true); lock(false);
  }
  /** A tap while something silly is going on waits for its turn. */
  function tap(d) {
    const q = st.q; if (!q || d.done || q.phase !== 'ask' && q.phase !== 'pick') return; if (st.lock) { if (!st.queue.includes(d) && st.queue.length < 6) { st.queue.push(d); d.el.classList.add('wait'); } return; } d.done = true; d.el.classList.remove('wait'); if (q.items.includes(d.it)) right(d); else wrong(d);
  }
  function free() { lock(false); waiting(); }
  function waiting() { if (!st || st.lock || !st.queue.length) return; tap(st.queue.shift()); at(420, waiting); }
  function right(d) {
    const q = st.q, hole = q.phase === 'ask'; q.found.add(d.it.id); c.record(d.it, true); c.addScore(10); st.way.right(d.it); S.bell(.2); at(90, () => fly(d, () => { d.el.classList.add('yes'); S.friend(d.el); at(S.AFTER - 120, () => c.say(d.it)); }, hole)); if (q.found.size === q.k) { lock(true); st.queue = []; if (st.r >= st.rounds - 1) c.stopClock(); at(1500, () => result(true)); }
  }
  /** The picture flies out of the suitcase to its place. */
  function fly(d, done, hole) {
    const m = st.way.mouth(d.it), w = d.p.w * .9, A = act(h('div', { class: 'wk-chip', style: 'height:' + px(Math.min(w, d.p.h * .72)) }, hasPic(d.it) ? pic(d.it) : h('b', { style: 'font-size:' + px(w * .16) }, c.word(d.it))), w / st.u, {}).put({ x: m.x, y: m.y, s: .12, r: -50 }); S.fx('pop', .4);
    A.go(() => ({ x: mid(d).x, y: mid(d).y - d.p.h * .1 }), 400, { arc: st.u * 1.1, r: 0, s: 1, ease: 'out' }, () => { A.bye(); if (hole) { d.el.classList.remove('hole'); d.el.replaceChildren(...face(d.it)); fit(d); } S.fx('place', .3); if (d.el.animate) d.el.animate([{ transform: 'none' }, { transform: 'scale(1.09) rotate(-2deg)', offset: .35 }, { transform: 'scale(.98) rotate(1deg)', offset: .7 }, { transform: 'none' }], { duration: 380 }); done(); });
  }
  function wrong(d) { const q = st.q; q.wrong++; lock(true); st.way.say(st.way.no); d.el.classList.add('no'); st.way.wrong(() => { if (st.q !== q) return; st.way.say(st.way.ask); free(); }); }

  /** The lid flies open: everything that is inside can be seen for a moment. */
  function peek() {
    const q = st && st.q; if (!q || st.lock || !['look', 'ask', 'pick'].includes(q.phase)) return; Sfx.unlock(); lock(true); if (q.auto) q.auto.off = true; const said = q.phase === 'look' ? st.way.look(q.i) : st.way.ask, list = q.items.slice(0, q.phase === 'look' ? q.i : q.k).filter(it => !q.found.has(it.id)), n = list.length, A = st.A; st.way.say(''); st.root.classList.add('dim');
    const s = Math.min(st.u * 4, (A.w - st.u * .4) / Math.min(n, n > 4 ? Math.ceil(n / 2) : 4)), rows = n > 4 ? 2 : 1, per = Math.ceil(n / rows); st.way.open();
    list.forEach((it, i) => {
      const r = Math.floor(i / per), inRow = r === rows - 1 ? n - r * per : per, to = { x: A.x + A.w / 2 + (i % per - (inRow - 1) / 2) * s, y: A.y + A.h / 2 + (r - (rows - 1) / 2) * Math.min(s, A.h / rows) }, w = s * .93, C = act(h('div', { class: 'wk-chip', style: 'height:' + px(w) }, hasPic(it) ? pic(it) : h('b', { style: 'font-size:' + px(w * .16) }, c.word(it))), w / st.u, {}), m = st.way.mouth(it); C.put({ x: m.x, y: m.y, s: .02, r: -60 });
      at(150 + i * 60, () => S.fx('pop', .3, 1 + i * .06)); C.go(to, 330, { s: 1, r: [-4, 3, -2, 5][i % 4], ease: 'back', wait: 150 + i * 60 }, () => C.go(() => st.way.mouth(it), 280, { s: .05, r: 60, ease: 'in', wait: 1150 + n * 130 }, () => { C.bye(); S.fx('place', .24); }));
    });
    at(150 + n * 60 + 330 + 1150 + n * 130 + 300, () => { st.root.classList.remove('dim'); st.way.shut(() => { if (st.q !== q) return; st.way.say(said); free(); }); });
  }

  /* ---------- the end of a round ---------- */
  /** Open!: the forgotten ones come out, one after another. */
  function open() {
    const q = st.q, left = q.cards.filter(d => q.items.includes(d.it) && !q.found.has(d.it.id)); q.phase = 'open'; lock(true); st.queue = []; if (st.r >= st.rounds - 1) c.stopClock(); st.way.say(''); st.way.open();
    left.forEach((d, i) => at(420 + i * 900, () => { st.way.less(d.it); fly(d, () => { d.el.classList.add('late'); c.record(d.it, false, 'forgotten'); at(120, () => c.say(d.it)); }); })); at(420 + left.length * 900 + 250, () => st.way.shut(() => result(false)));
  }
  function result(all) {
    const q = st.q; q.phase = 'end'; st.r++; (q.cards || []).forEach(d => { if (!q.items.includes(d.it)) d.el.classList.add('out'); }); const best = all && !q.wrong; if (best) c.addScore(20); st.way.say(all ? 'All ' + q.k + '!' : q.found.size + ' out of ' + q.k + '!'); if (all) S.fx('fanfare', .3); st.way.end(all, () => {});
    at(all ? 1500 : 700, () => { buttons(st.r >= st.rounds ? 'Finish' : 'Go!', false); lock(false); });
  }
  function press() {
    const q = st && st.q; if (!q || st.lock) return; Sfx.unlock(); if (q.phase === 'hello') { lock(true); st.way.say(''); look(0); } else if (q.phase === 'look') pack(); else if (q.phase === 'ask') choose(); else if (q.phase === 'pick') open(); else if (q.phase === 'end') { q.phase = 'bye'; lock(true); round(); }
  }

  return {
    blurb: 'Pictures go into Go’s suitcase, into Pop’s tummy or onto the bus, one at a time. Then: can you remember them all? If a word isn’t in there, something silly comes out.',
    options: [
      { key: 'way', label: 'Where do they go?', choices: [['mix', 'Surprise'], ['case', 'Go’s suitcase'], ['pop', 'Pop’s tummy'], ['bus', 'The bus']], def: 'mix' },
      { key: 'count', label: 'To remember', choices: [[3, '3'], [4, '4'], [5, '5'], [6, '6'], [8, '8']], def: 4 },
      { key: 'rounds', label: 'Rounds', choices: [[1, '1'], [3, '3'], [5, '5']], def: 3 },
      { key: 'first', label: 'The question', choices: [['mind', 'From memory first'], ['pics', 'Pictures at once']], def: 'mind' },
      { key: 'pace', label: 'Next picture', choices: [['me', 'When you press Go!'], ['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']], def: 'me' }
    ],
    init(ctx) {
      c = ctx; const size = c.size(); st = { r: 0, rounds: +c.g.rounds || 3, pace: PACE[c.g.pace] || 0, seen: new Set(), bag: [], ways: {}, jobs: [], queue: [], q: null, card: null, lock: true, big: true, shake: 0, clock: 0, u: size.su, W: size.W, H: size.H }; st.top = h('div', { class: 'wk-top' });
      st.K = { S, run, at, mix, EASE, px, act, bits, shake, top: st.top, who: /animal|famil|people|jobs|friend|christmas|pets|characters/i.test(c.set.title || ''), get u() { return st.u; }, get W() { return st.W; }, get H() { return st.H; } };
      const btn = (t, col, n, f) => { const b = S.button(t, col, n, f); b.classList.add('n', 'wk-b'); b.dataset.c = col; b.hidden = true; return b; }; st.goBtn = btn('Go!', '#5BC763', 1, press); st.peekBtn = btn('Peek', '#FFD430', 5, peek);
      c.stage.append(st.root = h('div', { class: 'pg-root wk-root' }, st.goBtn, st.peekBtn, st.top)); nextWay(); st.bag.push(st.key); c.onResize(layout); layout();
      ['sock', 'stink', 'pants', 'shirt', 'spring', 'glove', 'teeth', 'gas', 'steer'].forEach(n => { new Image().src = 'pics/pdg/case/' + n + '.svg'; });
    },
    start() {
      round(); c.loop(dt => { if (!st) return; st.clock += dt; tick(dt); if (!st) return; st.way.frame(dt); st.shake = Math.max(0, st.shake - dt * 2.4); st.root.style.transform = st.shake ? 'translate(' + px(Math.sin(st.clock * 70) * st.shake * st.u * .14) + ',' + px(Math.cos(st.clock * 57) * st.shake * st.u * .1) + ')' : ''; });
    },
    destroy() { c = null; st = null; }
  };
});

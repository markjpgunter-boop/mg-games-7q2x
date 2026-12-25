'use strict';
/* ===================== ODD ONE OUT, new look (25 Dec 2026) =====================
   A row of creatures in the same costume, each holds a picture. One picture doesn't belong. Two ways to play (option "way"):
   inside = "Who's inside?": the class says the odd one, the teacher taps it: the card goes up, the zip comes down, two eyes in the dark, and somebody climbs out (who-inside.js). The wrong one: "Not me!".
            Help! = the one in the costume gets nervous.
   why    = "Say why!": one set is enough. Every picture can be the odd one if a child gives a reason: tap it and see who is inside. All open = the whole row is a party.
   Only words, no sentences: the teacher does those (Mark, 25 Dec).
   Drawings: tools/draw_odd.py (pics/pdg/odd/, js/pdg/odd-art.js); FOLK there = the costumes. (0, 0) of everybody = the ground between his feet; everything is counted in units of the drawings, st.k = pixels for one unit.
   PdgOddGroups = which words belong together, and which words would make a question unfair. */
const PdgOddGroups = (() => {
  /* what a set is about: the same topic = too much alike. The first one that fits counts. */
  const TOPIC = [[/animal|birds and pond|^bugs|minibeast|farm friends/i, 'animal'], [/food|fruit|vegetable|^meals|snack/i, 'food'], [/^drinks/i, 'drink'], [/cloth|shoes and/i, 'wear'], [/weather|hot and cold/i, 'weather'], [/^(starter )?toys|things and toys/i, 'toy'], [/school|classroom|art supplies/i, 'school'], [/^jobs/i, 'job'], [/family|people/i, 'people'], [/feel(ing)?s?$|how i feel/i, 'feeling'],
    [/numbers/i, 'number'], [/colou?rs/i, 'colour'], [/days of the week/i, 'day'], [/seasons/i, 'season'], [/^sports/i, 'sport'], [/^actions|activities|daily routine/i, 'action'], [/directions/i, 'direction'], [/town|buildings|out and about/i, 'place'], [/^outdoors|nature|garden/i, 'outside'], [/bedroom|^home|our home/i, 'home'], [/my body|my face|our faces/i, 'body'], [/getting around/i, 'ride'], [/ailments/i, 'ill'], [/countries/i, 'country'], [/birthday/i, 'birthday'], [/opposites|describing|big and small|long and short/i, 'describe']];
  const NAMES = new Set(['animal', 'animals', 'food', 'clothes', 'toys', 'fruit', 'vegetables', 'drinks', 'colours', 'colors', 'numbers']);   // a card "animals" between the lion and the bear helps nobody
  /** "🎵 Words: Where? (song)" → "Where?", "Unit 5 Food" → "Food". */
  const bare = t => String(t || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/^(Unit \d+|Starter)\s+/, '').replace(/^(Words|Phrases):\s*/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const song = t => /\((song|story|poem|chant|action|big book)\b/.test(t || ''), topic = t => song(t) ? '' : (TOPIC.find(([r]) => r.test(bare(t))) || [])[1] || '', low = it => norm(it.word).toLowerCase();
  let about = null;
  /** Every topic a word belongs to anywhere on the site: a fish is food and an animal. */
  function topicsOf(w) {
    if (!about) { about = new Map(); APP.sets.forEach(s => { const all = topic(shortTitle(s)); validItems(s).forEach(it => { const t = topic(norm(it.group)) || all; if (!t) return; const k = low(it); if (!about.has(k)) about.set(k, new Set()); about.get(k).add(t); }); }); }
    return about.get(w) || new Set();
  }
  /** Name → words. Two sets chosen together: each set is a group (what is inside them doesn't matter); one set: the groups typed inside it. */
  function groups(items) {
    const src = new Set(items.map(i => bare(i.src)).filter(Boolean)), by = src.size > 1 ? i => bare(i.src) : i => norm(i.group), m = new Map(), full = new Map(); items.forEach(it => { const g = by(it); if (!g) return; if (!m.has(g)) { m.set(g, []); full.set(g, topic(it.src && src.size > 1 ? it.src : g)); } m.get(g).push(it); });
    m.topic = full; m.sets = src.size > 1; return m;
  }
  /** The words of group A that are clearly not B. */
  function clear(m, A, B, twice) { const b = m.topic.get(B), a = m.topic.get(A), L = m.get(A), ok = L.filter(it => !NAMES.has(low(it)) && !(twice && twice.has(low(it))) && !(b && b !== a && topicsOf(low(it)).has(b))); return ok.length > 1 ? ok : L; }
  /** Words that are in two of the chosen sets. */
  function twice() { const n = new Map(); if (typeof Lesson === 'undefined') return new Set(); const seen = new Set(); Lesson.order().forEach(s => { const g = bare(shortTitle(s)); validItems(s).forEach(it => { const k = low(it), q = g + '|' + k; if (seen.has(q)) return; seen.add(q); n.set(k, (n.get(k) || 0) + 1); }); }); return new Set([...n].filter(([, c]) => c > 1).map(([k]) => k)); }
  const enough = m => [...m.keys()].length > 1 && [...m.values()].some(l => l.length > 1);
  /** Other sets that go well with this one: about something else, things you can see, the nearest units first. */
  function partners(set, max) {
    const mine = Lesson.order(), have = mine.length ? mine : [set], topics = new Set(have.map(s => topic(shortTitle(s))).filter(Boolean)), names = new Set(have.map(s => bare(shortTitle(s)))), home = folderOf(have[0]) || '', unit = s => +(/^Unit (\d+)$/.exec(folderOf(s) || '') || [])[1] || 0, u = unit(have[0]), good = new Set(['animal', 'food', 'wear', 'toy', 'school', 'job', 'people', 'place', 'home', 'body', 'ride', 'outside', 'weather', 'sport', 'season']), at = {};
    if (topics.size) have.forEach(s => validItems(s).forEach(it => norm(it.group) && topics.add(topic(norm(it.group)))));
    return APP.sets.filter(s => { const t = topic(shortTitle(s)); return good.has(t) && !topics.has(t) && !names.has(bare(shortTitle(s))) && !/phrases|phonics|grammar|steam/i.test(shortTitle(s)) && validItems(s).filter(hasPic).length > 4; })
      .map(s => { const f = folderOf(s) || '', n = unit(s); return { s, t: topic(shortTitle(s)), d: f === home ? 0 : u && n ? (n < u ? u - n : 8 + n - u) : !f ? 40 : u || !n ? 20 : 30 }; }).sort((a, b) => a.d - b.d).filter(x => !at[x.t] && (at[x.t] = 1)).slice(0, max || 4).map(x => x.s);
  }
  return { vague: it => NAMES.has(low(it)), groups, clear, twice, enough, partners, topic, song, bare };
})();

PdgShow.remake('odd', old => {
  let c = null, st = null; const S = PdgShow, G0 = PdgOddGroups, ODD = PdgOddArt, JUN = PdgJungleArt, px = v => v.toFixed(1) + 'px', PI = Math.PI, ease = q => q * q * (3 - 2 * q), back = v => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2), fx = S.fx;
  const FOLK = ['horns', 'feelers', 'ears', 'tuft'], CARD = { w: 440, h: 500, top: -596 }, TALL = 864, SLOT = 498, UP = { y: -856, k: .84 }, ROOM = 424;   // UP = where the card is when it is over his head, ROOM = what is left under it
  const art = n => ODD[n] || JUN[n], url = n => 'pics/pdg/' + (ODD[n] ? 'odd/' : 'jungle/') + n + '.webp', why = () => c.g.way === 'why';
  const rot = (key, list) => { let b = []; try { b = JSON.parse(localStorage.getItem(key) || '[]').filter(x => list.includes(x)); } catch (e) { /* no storage */ } if (!b.length) b = shuffle(list.slice()); const x = b.shift(); try { localStorage.setItem(key, JSON.stringify(b)); } catch (e) { /* no storage */ } return x; };   // everybody has a turn before one comes back, also in the next game
  const ready = n => { if (st.pre.has(n)) return; const i = new Image(); i.src = url(n); st.pre.set(n, i); if (i.decode) i.decode().catch(() => {}); };

  /* ---------- somebody on the screen ---------- */
  /** x, y = his feet, k = pixels for one unit, r = turned round his middle, sx / sy, face, lift, bump() = he wobbles. set(name, step): another picture; no step = it moves by itself. src = one still picture (high pixels) instead. */
  function actor(name, k, z, home, src, high) {
    const el = h('div', { class: 'jz-a', style: 'z-index:' + (z || 1) }), pics = {}, A = { el, k, x: 0, y: 0, dx: 0, lift: 0, r: 0, sx: 1, sy: 1, face: 1, speed: 1, name: '', step: null, w: 0, h: 0 }; let t = 0, at = -1, sq = 0, sv = 0, was = '', a = [1, 1, 1, 0, 0, 0];
    if (src) { const im = S.img(src, 'od-still'); im.style.height = px(high); el.append(im); A.h = high; const fit = () => { A.w = high * (im.naturalWidth / im.naturalHeight || PDG_WIDE[src.split('/').pop()] || 1); im.style.left = px(-A.w / 2); im.style.top = px(-high); }; A.w = high; fit(); im.onload = fit; a = [0, high, 1, 0, 0, high]; A.k = 1; A.set = () => A; }
    else A.set = (n, step) => {
      if (A.name !== n) {
        if (pics[A.name]) pics[A.name].box.style.display = 'none'; a = art(n); if (!pics[n]) { const im = h('img', { src: url(n), alt: '', draggable: 'false' }), box = h('div', { class: 'jz-p' }, im); im.style.width = a[2] * 100 + '%'; pics[n] = { box, im }; el.append(box); }
        pics[n].box.style.cssText = 'left:' + px(-a[4] * A.k) + ';top:' + px(-a[5] * A.k) + ';width:' + px(a[0] * A.k) + ';height:' + px(a[1] * A.k); A.name = n; A.w = a[0] * A.k; A.h = a[1] * A.k; t = 0; at = -1;
      }
      A.step = step == null ? null : step; return A;
    };
    A.size = k2 => { if (src || Math.abs(k2 - A.k) < .0001) return; A.k = k2; const n = A.name, s = A.step; Object.values(pics).forEach(p => p.box.remove()); Object.keys(pics).forEach(q => delete pics[q]); A.name = ''; A.set(n, s); };
    A.bump = v => { sv += v || 2; }; A.bye = () => { A.gone = true; el.remove(); };
    A.draw = dt => {
      if (A.fresh && dt) { A.fresh = false; el.style.visibility = ''; }   // not on the screen before his first movement
      const n = a[2]; if (n > 1) { t += dt * 1000 * A.speed; const i = Math.min(n - 1, A.step != null ? A.step : a[3] ? Math.floor(t / a[3]) % n : 0); if (i !== at) { at = i; pics[A.name].im.style.transform = 'translateX(' + (-100 * i / n) + '%)'; } }
      sv += (-sq * 340 - sv * 13) * dt; sq = clamp(sq + sv * dt, -.22, .26); const pv = (a[5] - a[1] / 2) * A.k, s = 'translate(' + px(A.x + A.dx) + ',' + px(A.y + A.lift) + ')' + (A.r ? 'translateY(' + px(-pv) + ') rotate(' + A.r.toFixed(1) + 'deg) translateY(' + px(pv) + ')' : '') + ' scale(' + (A.sx * A.face * (1 + sq)).toFixed(3) + ',' + (A.sy * (1 - sq)).toFixed(3) + ')'; if (s !== was) el.style.transform = was = s;
    };
    if (!src) A.set(name); home.append(el); return A;
  }

  /* ---------- the clock: groups of movements that can be ended together ---------- */
  function group() {
    const G = { moves: [], acts: [], more: [] }; st.groups.add(G); G.run = (secs, fn) => new Promise(ok => { G.moves.push({ t: 0, secs: Math.max(.001, secs), fn, ok }); }); G.wait = s => G.run(s, null);
    G.end = () => { G.acts.forEach(a => a.el.remove()); G.more.forEach(m => m.el && m.el.remove()); if (st) st.groups.delete(G); }; return G;
  }
  function tick(dt) {
    for (const G of [...st.groups]) {
      for (const w of G.moves.slice()) { w.t += dt; const v = Math.min(1, w.t / w.secs); if (w.fn) w.fn(ease(v), v); if (v >= 1) { w.off = true; w.ok(); } if (!st || !st.groups.has(G)) break; }
      if (!st) return; if (!st.groups.has(G)) continue; G.moves = G.moves.filter(w => !w.off); G.acts.forEach(a => a.draw(dt)); G.more.forEach(m => m.frame && m.frame(dt));
    }
    st.t += dt; st.row.forEach(o => live(o, dt)); st.parts.frame(dt);
  }
  /** While the class thinks: he breathes, blinks, looks at the others. His card never moves. */
  function live(o, dt) {
    const B = o.body; if (o.mood === 'wait') { o.next -= dt; if (o.next <= 0) { const q = Math.random(), was = o.eyes; o.eyes = was ? 0 : q < .5 ? 1 : q < .68 ? 2 : q < .86 ? 3 : 4; o.next = o.eyes === 1 ? .14 : o.eyes ? .5 + Math.random() * .7 : 1 + Math.random() * 3.2; B.set(o.D + '-stand', o.eyes); } B.sy = 1 + .009 * Math.sin(st.t * 2.4 + o.i * 1.7); }
    else if (o.moodT > 0 && (o.moodT -= dt) <= 0) { const f = o.then; o.then = null; mood(o, 'wait'); if (f) f(); }
    if (o.mood === 'nervous') { B.dx = Math.sin(st.t * 60) * st.u * .035; } else B.dx = 0;
    if (o.mood === 'laugh') o.lift = -Math.abs(Math.sin(st.t * 7 + o.i)) * st.u * .09;
    B.draw(dt); place(o);
  }
  /** What he looks like for some seconds; then he waits again. */
  function mood(o, m, secs, step, then) { if (o.out) return; o.mood = m; o.moodT = secs || 0; o.then = then || null; o.lift = 0; o.body.sy = 1; if (m === 'wait') { o.eyes = 0; o.next = .4 + Math.random() * 2; o.body.set(o.D + '-stand', 0); } else o.body.set(o.D + '-' + m, step); }
  const T3 = (x, y, r) => 'translate(' + px(x) + ',' + px(y) + ')' + (r ? ' rotate(' + r.toFixed(2) + 'deg)' : '');
  function place(o) { const s = T3(o.x + o.push * st.u, o.y + o.lift, o.r) + (o.z ? ' scale(' + o.z.toFixed(3) + ')' : ''); if (s !== o.was) o.el.style.transform = o.was = s; }

  /* ---------- where everything is ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), n = st.n, m = u * .16; Object.assign(st, { W, H, u });
    // two ways: the question on top and the buttons at the bottom, or both in a column on the right. The one with the bigger pictures wins.
    const a = { x: m * 1.6, w: W - m * 3.2, y: u * 1.18, h: H - u * 2.72 }, b = { x: m * 1.6, w: W - u * 3.12 - m * 1.6, y: m * 1.5, h: H - m * 2.5 }, big = (q, r) => Math.min(q.h / r / TALL, q.w / Math.ceil(n / r) / SLOT), rows = big(a, 2) > big(a, 1) ? 2 : 1, side = rows < 2 && big(b, 1) > big(a, 1), A = side ? b : a, k = big(A, rows), cols = Math.ceil(n / rows); st.k = k; st.side = side;   // two rows only when the iPad stands upright
    const slot = Math.min(A.w / cols, SLOT * k * 1.16), rh = A.h / rows; st.slot = slot; st.row.forEach((o, i) => { const r = Math.floor(i / cols), m2 = r === rows - 1 ? n - r * cols : cols; o.x = o.home = A.x + (A.w - slot * m2) / 2 + slot * (i - r * cols + .5); o.y = A.y + rh * (r + 1) - Math.max(0, (rh - TALL * k) / 2); o.el.classList.toggle('low', r > 0); if (o.out) { o.z = k / o.k0; place(o); } else shape(o); });
    const q = st.q.style, B = (e, w, hh, right, bottom, f) => Object.assign(e.style, { width: px(w), height: px(hh), right: px(right), bottom: px(bottom), left: 'auto', fontSize: px(f) }); st.q.classList.toggle('side', side);
    st.root.classList.toggle('od-side', side); if (side) { const w = u * 2.8; Object.assign(q, { left: px(W - w - m * 1.6), top: px(u * .4), width: px(w), height: px(H - u * 4.9), fontSize: px(u * .56) }); B(st.go, w, u * 1.7, m * 1.6, m * 2, u * 1); B(st.help, u * 2.6, u * 1.2, m * 1.6 + (w - u * 2.6) / 2, m * 2 + u * 2.1, u * .7); }
    else { Object.assign(q, { left: px(m * 2), top: px(m * .4), width: px(W - m * 4), height: px(u * 1.1), fontSize: px(u * .84) }); B(st.go, u * 4.5, u * 1.4, m * 2, m, u * 1); B(st.help, u * 2.9, u * 1.15, 0, m * 1.3, u * .72); Object.assign(st.help.style, { left: px(m * 2), right: 'auto' }); }
    fitQ(); st.parts.size(W, H);
  }
  const say = s => { st.q.firstChild.textContent = s; fitQ(); };
  function fitQ() { const e = st.q, t = e.firstChild; t.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize); for (let i = 0; i < 30 && e.clientWidth > 9 && (t.scrollWidth > e.clientWidth + 1 || t.offsetHeight > e.clientHeight + 1); i++) t.style.fontSize = px(f *= .94); }
  /** His card and his body for the size of the screen. */
  function shape(o) {
    const k = st.k, s = o.card.style, w = CARD.w * k, hh = CARD.h * k; o.body.size(k); Object.assign(s, { width: px(w), height: px(hh), left: px(-w / 2), top: 0, borderWidth: px(Math.max(3, 17 * k)), borderRadius: [22, 14, 26, 12].map(v => px(v * k)).join(' ') });
    Object.assign(o.tap.style, { left: px(-SLOT * k / 2), top: px(-TALL * k), width: px(SLOT * k), height: px(TALL * k) }); const H1 = ODD[o.D + '-hands'], f = o.hands.style; Object.assign(f, { width: px(H1[0] * k), height: px(H1[1] * k), left: px((CARD.w / 2 - H1[4]) * k - 17 * k), top: px(190 * k - 17 * k) }); const lg = S.long(c.word(o.it)) && c.g.labels !== 'off'; o.card.style.setProperty('--st', px(hh * (lg ? .25 : .15))); const b = o.card.querySelector('b');
    if (b) { let z = Math.min(hh * .13, w * .15); b.style.fontSize = px(z); for (let i = 0; i < 40 && b.clientWidth > 9 && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1); i++) b.style.fontSize = px(z *= .94); } card(o); place(o);
  }
  /** Where the card is: up = 0 in front of him, 1 over his head. */
  function card(o, up, r) { if (up != null) o.up = up; const e = o.up, y = CARD.top + (UP.y - CARD.top) * e, z = 1 + (UP.k - 1) * e; o.card.style.transform = 'translateY(' + px(y * (o.k0 || st.k)) + ') scale(' + z.toFixed(3) + ')' + (r ? ' rotate(' + r.toFixed(2) + 'deg)' : ''); }

  /* ---------- which pictures ---------- */
  /** The least seen words first. */
  const fresh = (list, n) => shuffle(list.slice()).sort((a, b) => (st.seen.get(a.id) || 0) - (st.seen.get(b.id) || 0)).slice(0, n), see = it => st.seen.set(it.id, (st.seen.get(it.id) || 0) + 1);
  function question() {
    const k = clamp(+c.g.size || 4, 3, 5);
    if (why()) { const seen = c.pool.filter(hasPic), pool = seen.filter(it => !G0.vague(it)), list = shuffle(fresh(pool.length >= k ? pool : seen.length >= 3 ? seen : c.pool, k)); return { list, odd: null }; }
    const m = st.m, names = [...m.keys()]; let best = null;
    names.forEach(B => names.forEach(A => {   // A = the group, B = where the odd one comes from. Everybody has a turn, no odd word twice; if a group is small, there is one picture less
      if (A === B) return; const a = G0.clear(m, A, B, st.twice), b = G0.clear(m, B, A, st.twice), n = Math.min(k, a.length + 1); if (n < 3) return; const left = b.filter(it => !st.odds.has(it.id)), v = (st.used[B] || 0) + (st.main[A] || 0) * .5 + (k - n) * .8 + (left.length ? 0 : 4) + Math.random() * .4; if (!best || v < best.v) best = { v, A, B, a, n, b: left.length ? left : b };
    })); if (!best) return null;
    const odd = fresh(best.b, 1)[0], same = fresh(best.a.filter(it => it.id !== odd.id), best.n - 1); st.odds.add(odd.id); st.used[best.B] = (st.used[best.B] || 0) + 1; st.main[best.A] = (st.main[best.A] || 0) + 1;
    let at; do { at = rnd(same.length + 1); } while (at === st.at && Math.random() < .8); st.at = at; same.splice(at, 0, odd); return { list: same, odd };
  }

  /* ---------- a round ---------- */
  function round() {
    const q = question(); if (!q) return c.finish(); st.phase = 'in'; st.miss = false; st.want = null; st.n = q.list.length; st.odd = q.odd; c.progress(st.r + 1, st.rounds); q.list.forEach(see); st.D = rot('wg.oddCostume', FOLK); ['stand', 'walk', 'gasp', 'no', 'laugh', 'nervous', 'up', 'zip', 'pile', 'hands'].forEach(m => ready(st.D + '-' + m));
    const words = c.g.labels !== 'off'; st.row = q.list.map((it, i) => {
      const o = { it, i, D: st.D, x: 0, y: 0, home: 0, lift: 0, r: 0, push: 0, up: 0, mood: 'walk', moodT: 0, next: 1, eyes: 0, was: '', out: false }; o.el = h('div', { class: 'od-one' }); o.body = actor(st.D + '-walk', st.k || .5, 1, o.el);
      o.card = h('div', { class: 'od-card' + (words ? '' : ' nw') }, h('div', { class: 'od-in' }, pic(it), h('b', null, c.word(it))), o.hands = h('img', { src: url(st.D + '-hands'), class: 'od-hands', alt: '', draggable: 'false' })); o.tap = h('button', { type: 'button', class: 'od-tap', 'aria-label': c.word(it), onpointerdown: e => { e.preventDefault(); tap(o); } }); o.el.append(o.card, o.tap); st.root.append(o.el); return o;
    });
    buttons(); st.q.classList.remove('right'); say(why() ? 'Which one is different? Say why!' : 'Which one is different?'); layout(); const G = st.main0 = group(), n = st.n, last = n - 1; let k = 0;
    st.row.forEach((o, i) => { o.x = -st.slot; place(o); const from = o.home - st.W - st.slot * .3, late = (last - i) * .1; G.wait(late).then(() => G.run(1.15, (e, v) => { const q2 = 1 - (1 - v) * (1 - v) * (1 - v * .35); o.x = from + (o.home - from) * q2; o.lift = -Math.abs(Math.sin(v * PI * 5)) * st.u * .16 * (1 - v * .5); o.r = Math.sin(v * PI * 5) * 1.6 * (1 - v); })).then(() => { o.x = o.home; o.r = o.lift = 0; mood(o, 'wait'); o.body.bump(1.6); fx('hop', .1); if (++k === n) { G.end(); st.phase = 'ask'; buttons(); if (st.want) { const w = st.want; st.want = null; tap(w); } } }); });
    fx('run', .2); nextUp();
  }
  /** Who is going to be inside: chosen before, so that his pictures are ready. */
  function nextUp() {
    const need = why() ? st.n : 1; while (st.who.length < need) { const list = Object.keys(PdgInside).filter(n => !(PdgInside[n].animal && st.animals)), key = rot('wg.oddInside' + (st.animals ? '2' : ''), list), I = PdgInside[key]; st.who.push([I, I.pick ? I.pick() : '']); }
    st.who.slice(0, need).forEach(([I, n]) => (n ? [n] : { gran: ['gran'], keeper: ['man-oops', 'man-sniff', 'man-sneeze', 'man-bare', 'man-cheer', 'man-look', 'stache'], zonk: ['snot'], chicks: ['chick', 'chick-up'], ghost: ['ghost'] }[Object.keys(PdgInside).find(q => PdgInside[q] === I)] || []).forEach(ready));
  }
  function buttons() {
    const w = why(), all = st.row.length && st.row.every(o => o.out), told = st.phase === 'told', end = st.r + 1 >= st.rounds; st.help.hidden = w || st.phase !== 'ask'; const see = w ? st.phase === 'ask' || told : told, was = st.go.hidden; st.go.hidden = !see; st.go.querySelector('span').textContent = end ? 'Finish' : 'Next'; if (see && was) { st.go.classList.remove('in'); void st.go.offsetWidth; st.go.classList.add('in'); } st.go.classList.toggle('od-soft', w && !all && !st.row.some(o => o.out));
  }
  function tap(o) {
    if (!st || o.out) return; Sfx.unlock(); if (st.phase === 'in') { st.want = o; return; } if (st.phase !== 'ask') return;
    if (!why() && o.it !== st.odd) {   // not him
      st.miss = true; fx('wrong'); mood(o, 'no', 1.15); o.body.bump(2); const x = o.x; word('Not me!', x, o.y - st.u * 1.15); st.base.run(.36, (e, v) => { o.lift = -Math.sin(v * PI) * st.u * .42; }); return;
    }
    open(o);
  }
  function help() { const o = st.row.find(q => q.it === st.odd); if (st.phase !== 'ask' || !o) return; fx('squirm', .26); mood(o, 'nervous', 2.8); }
  const word = (s, x, y) => { const w = h('b', { class: 'pg-word od-word' }, s); st.root.append(w); const ww = w.offsetWidth; w.style.left = px(clamp(x - ww / 2, st.u * .2, st.W - ww - st.u * .2) + st.u * 1.05); w.style.top = px(Math.max(y, st.u * .1) + st.u * 1.05); setTimeout(() => w.remove(), 1100); };

  /* ---------- somebody climbs out ---------- */
  async function open(o) {
    const w = why(), my = st.r, D = o.D, B = o.body, u = st.u, others = st.row.filter(q => q !== o && !q.out); o.out = true; o.k0 = st.k; o.mood = 'open'; o.moodT = 0; o.lift = 0; B.sy = 1; o.el.style.zIndex = 5; const G = o.G = group(), here = () => st && st.r === my && st.groups.has(G);
    if (!w) st.phase = 'show'; buttons(); c.record(o.it, !st.miss || w); if (!st.miss || w) c.addScore(10); fx('ding'); c.later(() => c.say(o.it), S.AFTER); if (c.g.labels === 'off') { o.card.classList.remove('nw'); shape(o); } if (!w) { st.q.classList.toggle('right', o.x < st.W * .52); say(c.word(o.it) + (/[.!?]$/.test(c.word(o.it)) ? '' : '!')); } others.forEach(q => mood(q, 'stand', w ? .9 : 9, q.i < o.i ? 3 : 2));
    // the card goes up over his head, and there is a zip
    await G.run(.36, (e, v) => { card(o, back(v), Math.sin(v * PI) * -4); B.set(D + '-up', v < .35 ? 0 : v < .75 ? 1 : 2); o.lift = -Math.sin(v * PI) * u * .3; }); if (!here()) return; card(o, 1); o.lift = 0; B.bump(1.6); await G.wait(.12);
    fx('rip', .4); for (let i = 0; i < 3; i++) { B.set(D + '-zip', i); await G.wait(.13); } await G.wait(.2); for (const s of [3, 4, 5]) { B.set(D + '-zip', s); await G.wait(s === 5 ? .1 : .22); } if (!here()) return;
    await G.run(.26, (e, v) => { B.dx = Math.sin(v * 38) * u * .1; B.sy = 1 + .04 * v; }); B.dx = 0; B.sy = 1; if (!here()) return;
    // the costume falls down
    o.hands.style.visibility = 'hidden'; o.card.classList.add('up'); B.set(D + '-pile', 0); fx('pop', .4); const K = kit(o, G); K.puff(); G.wait(.09).then(() => { B.set(D + '-pile', 1); B.bump(2.4); }); G.run(.7, (e, v) => card(o, 1, Math.sin(v * 14) * 4 * (1 - v)));
    others.forEach(q => { if (!q.out) { mood(q, 'gasp', .95, q.i < o.i ? 1 : 0, () => { if (here() && !q.out) mood(q, 'laugh', 2.4); }); q.body.bump(2); } }); S.friend(); if (!w) { st.phase = 'told'; buttons(); } const [I, n] = st.who.shift() || [PdgInside.gran, '']; await I.play(K, n); if (!here()) return;
    st.done++; if (w && st.phase === 'ask') { if (st.row.every(q => q.out) && st.done >= st.row.length) party(); } buttons();
  }
  function party() { st.phase = 'told'; const cols = S.COLS, { W, H, u } = st; fx('fanfare', .3); say('Everybody is different!'); st.parts.firework(W * .25, H * .3, cols); st.parts.firework(W * .7, H * .26, cols); }
  /** What somebody inside can use: see the top of who-inside.js. */
  const first = A => { A.fresh = true; A.el.style.visibility = 'hidden'; return A; };
  function kit(o, G) {
    const k = st.k, high = ROOM * k, wide = Math.min(st.slot, SLOT * k * 1.05), K = { G, high, wide, u: st.u, costume: o.D, fx, run: G.run, wait: G.wait, push(v) { st.row.forEach(q => { if (q !== o) q.push = Math.sign(q.i - o.i) * v * wide * .055 / st.u; }); }, word: s => word(s, o.x, o.y - st.u * .85), snd: (n, v) => JmAudio.play(n, v || .8) };
    K.actor = (n, hh, z, k2) => { const a = art(n), A = actor(n, k2 || Math.min(hh / a[5], wide * 1.04 / a[0]), z, o.el); G.acts.push(A); const bye = A.bye; A.bye = () => { bye(); G.acts = G.acts.filter(q => q !== A); }; return first(A); };
    K.img = (src, hh, z) => { const A = actor('', 1, z, o.el, src, hh); G.acts.push(A); return first(A); };
    K.go = (hh, z) => { const g = S.go(); g.el.style.zIndex = z; g.home = { x: 0, y: 0, h: hh }; g.el.style.visibility = 'hidden'; o.el.append(g.el); G.more.push({ el: g.el, frame(dt) { g.frame(dt); g.el.style.visibility = ''; } }); return g; };
    K.every = fn => { const m = { t: 0, frame(dt) { m.t += dt; fn(m.t, dt); } }; G.more.push(m); };
    K.out = async (A, spin) => { A.sx = A.sy = .4; await G.run(.4, (e, v) => { A.sx = A.sy = .4 + .6 * e; A.y = -high * .3 * (1 - v); A.lift = -4 * high * .2 * v * (1 - v); A.r = (spin || 0) * 360 * Math.sin(v * PI) * .3; }); A.y = A.lift = A.r = 0; A.bump(2.6); fx('bounce', .26); };
    K.puff = () => { for (let i = 0; i < 5; i++) { const P = first(actor('puff', high / 900, 6, o.el)), x = (i - 2) * wide * .2; G.acts.push(P); G.run(.42, (e, v) => { P.x = x * (1 + v * .6); P.y = -high * (.1 + .16 * (i % 2)); P.lift = -v * high * .16; P.sx = P.sy = .5 + v * .9; P.el.style.opacity = v > .45 ? (1 - v) * 1.8 : 1; }).then(() => { P.bye(); G.acts = G.acts.filter(q => q !== P); }); } };
    K.scare = () => { st.row.forEach(q => { if (q !== o && !q.out) { mood(q, 'gasp', .9, q.i < o.i ? 1 : 0, () => { if (st && st.row.includes(q)) mood(q, 'laugh', 2); }); st.base.run(.3, (e, v) => { q.lift = -Math.sin(v * PI) * st.u * .4; }); } }); }; return K;
  }
  /** Everybody walks off to the right, then the next ones come in. */
  function next() {
    if (!st || st.go.hidden) return; Sfx.unlock(); st.phase = 'out'; st.go.hidden = st.help.hidden = true; const row = st.row, { W, u } = st, G = group(); say(''); fx('run', .24);
    row.forEach(o => { if (!o.out) { mood(o, 'walk', 99); } }); G.run(.62, (e, v) => row.forEach((o, i) => { o.x = o.home + (W * 1.12) * v * (.35 + .65 * v); if (!o.out) { o.lift = -Math.abs(Math.sin(v * PI * 4 + i)) * u * .16; } else { o.lift = -Math.abs(Math.sin(v * PI * 3 + i)) * u * .3; o.r = Math.sin(v * PI * 6) * 2.5; } })).then(() => { G.end(); row.forEach(o => { if (o.G) o.G.end(); o.el.remove(); }); st.row = []; st.done = 0; st.r++; if (st.r >= st.rounds) { st.phase = 'end'; c.finish(); } else round(); });
  }

  const two = set => !!set && G0.enough(G0.groups(validItems(set))), way = () => (O.game.odd || {}).way || 'inside';
  return {
    blurb: 'Everybody in the row wears the same costume and holds a picture. One picture doesn’t belong: say it, tap it, and see who’s inside! Choose two sets of words, and the odd one comes from the other set. In “Say why!” one set is enough: every picture can be the odd one, if somebody can say why.',
    options: [
      { key: 'way', label: 'How do you play?', choices: [['inside', 'Who’s inside?'], ['why', 'Say why!']], def: 'inside' },
      { key: 'size', label: 'Pictures', choices: [[3, '3'], [4, '4'], [5, '5']], def: 4 },
      { key: 'rounds', label: 'Rounds', choices: [[5, '5'], [8, '8'], [10, '10']], def: 5 },
      { key: 'labels', label: 'Words', choices: [['on', 'Show words'], ['off', 'Pictures only']], def: 'on' }
    ],
    /** The start screen (screens.js): stop = why Go! can't start yet, mix = sets that go well with this one, note = a line of text. */
    stop: set => way() === 'inside' && !two(set) ? 'Choose one more set' : '',
    mix: set => way() === 'inside' && !two(set) ? G0.partners(set, 4) : [],
    note(set) {
      if (way() !== 'inside' || !two(set)) return ''; const m = G0.groups(validItems(set)), t = [...m.topic.values()]; if (!m.sets) return ''; const l = Lesson.order().map(shortTitle);
      if (l.some(G0.song)) return 'Songs and stories have all kinds of words. Two topics, such as animals and food, are clearer.'; return t.length > 1 && t[0] && t.every(x => x === t[0]) ? 'These sets are nearly the same. It is easier with two different ones.' : '';
    },
    init(ctx) {
      c = ctx; const m = G0.groups(c.pool), W = c.pool.map(it => ' ' + norm(it.word).toLowerCase().replace(/s$/, '') + ' ').join('');
      st = { m, twice: c.set.temp ? G0.twice() : new Set(), n: 4, r: 0, rounds: +c.g.rounds || 5, row: [], who: [], seen: new Map(), odds: new Set(), used: {}, main: {}, phase: '', done: 0, t: 0, k: 0, groups: new Set(), pre: new Map(), animals: /giraffe|tiger|lion|hippo|monkey|panda|alligator|crocodile|zebra|gorilla|elephant| bear|rabbit| dog | cat | pig | cow /.test(W) };
      st.q = h('div', { class: 'od-q', 'aria-live': 'polite' }, h('span')); st.go = S.button('Next', '#5BC763', 1, next, 'go'); st.help = S.button('Help!', '#FFD430', 5, help); st.help.classList.add('n'); st.go.hidden = st.help.hidden = true;
      st.root = h('div', { class: 'pg-root od-root' }, st.q, st.go, st.help); c.stage.append(st.root); st.parts = makeParticles(st.root); st.base = group(); if (!why() && !two(c.set) && !G0.enough(m)) { c.g.way = 'why'; }
      ready('puff'); JmAudio.open(false, st.animals ? ['chase'] : PdgInsideSounds); c.onResize(() => { if (st && st.phase !== 'out') layout(); });
    },
    start() { if (!st) return; round(); c.loop(dt => { if (st) tick(dt); }); },
    destroy() { JmAudio.close(); c = null; st = null; }
  };
});

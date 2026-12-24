'use strict';
/* ===================== ANAGRAM, new look (24 Dec 2026) =====================
   Pop spits out the picture, then the letters. Every letter is a sign that a creature holds up, and they stand in the
   wrong order. Tap one: he jumps up, puts his letter in the next empty place and goes back down, so only the letters
   are in the word (Mark: not too crowded or noisy up there). Tap it again: he fetches it. All right: the letters turn
   green, the creatures below jump, Ding rings, and one of them joins the line of friends. Some wrong: those fall back.
   Help! = Go jumps off the button and carries the next right letter to its place.
   A phrase: every word has its own row at the bottom, or a gap; a word is never split over two rows.
   Same id, options and points as js/games/anagram.js, which the normal page and the homework links still use. */
PdgShow.remake('anagram', old => {
  let c = null, st = null, hw = false; const S = PdgShow, px = x => x.toFixed(1) + 'px', isLetter = ch => /[\p{L}\p{N}]/u.test(ch);
  /** "ice-cream van" -> [[{ch, fixed} …], …]: spaces split the words, a hyphen or a full stop stays in its place. */
  const parts = text => text.split(' ').filter(Boolean).map(w => [...w].map(ch => ({ ch, fixed: !isLetter(ch) })));
  function scramble(words, within) {   // never the right order, when that is possible
    const groups = words.map(w => w.filter(x => !x.fixed).map(x => x.ch)), flat = groups.flat(), orig = flat.join('\u0001');
    for (let i = 0; i < 200; i++) { const r = within ? groups.map(g => shuffle(g.slice())).flat() : shuffle(flat.slice()); if (r.join('\u0001') !== orig && !rudeMix(r.join(''))) return r; }
    const rev = flat.slice().reverse(); return rudeMix(rev.join('')) ? flat : rev;
  }

  /* ---------- where everything stands ---------- */
  /** The rows of the word for a sign of this size; null = a word is too wide. */
  function wordRows(q, t, SW) {
    const lens = q.words.map(w => w.reduce((a, x) => a + (x.fixed ? .55 : 1.1) * t, 0)), rows = [[]]; if (Math.max(...lens) > SW) return null;
    let w = 0; lens.forEach((l, i) => { if (w && w + t * .6 + l > SW) { rows.push([]); w = 0; } w += (w ? t * .6 : 0) + l; rows[rows.length - 1].push(i); }); return { t, lens, rows };
  }
  /** The waiting letters in r rows: whole words only, the longest row as short as possible. [how many letters in each row, how wide the longest is for signs of size 1] */
  function poolRows(q, r) {
    const g = []; q.tiles.forEach((o, i) => { if (!i || o.gap) g.push(0); g[g.length - 1]++; }); const wide = a => a.reduce((n, x) => n + x * 1.1, 0) - .1 + (a.length - 1) * .4;
    if (r === 1) return { rows: [q.tiles.length], wide: wide(g) }; if (g.length === 1) { const n = g[0], k = Math.ceil(n / r); return n < 15 || r > n ? null : { rows: Array.from({ length: r }, (_, i) => Math.max(0, Math.min(k, n - i * k))).filter(Boolean), wide: k * 1.1 - .1 }; }   // one very long word (or "Mix all letters")
    if (r > g.length) return null; let best = null; const go = (i, left, rows) => { if (left === 1) { const all = [...rows, g.slice(i)], w = Math.max(...all.map(wide)); if (!best || w < best.wide) best = { rows: all.map(a => a.reduce((x, y) => x + y, 0)), wide: w }; return; } for (let k = i + 1; k <= g.length - left + 1; k++) go(k, left - 1, [...rows, g.slice(i, k)]); }; go(0, r, []); return best;
  }
  /** The biggest signs that fit: t = in the word, b = waiting at the bottom with their creatures (a bit smaller). */
  function sizes(q, u, SW, PW, room, least, body) {
    let best = null; const pools = [1, 2, 3, 4].map(r => poolRows(q, r));
    for (let t = u * 1.7; t > u * .3; t -= u * .04) {
      const a = wordRows(q, t, SW); if (!a) continue; const ha = a.rows.length * t + (a.rows.length - 1) * t * .22, left = room - ha; if (left < least) continue;
      pools.forEach((p, i) => { if (!p) return; const r = i + 1, b = Math.min(t, u * 1.3, PW / p.wide, left / (r * (1 + body) + (r - 1) * .12)); if (b < u * .3) return; const v = t + b * 1.3; if (!best || v > best.v) best = Object.assign({ v, b, pool: p.rows, ha, hb: r * b * (1 + body) + (r - 1) * b * .12 }, a); });
    }
    return best;
  }
  function layout() {
    const q = st && st.cur, { W, H, su: u } = c.size(), hints = st.hints, flat = H < u * 9.6, bw = clamp(W * .27, u * 4.6, u * 5.3), bh = u * (flat ? 1.75 : 1.95), bx = W - bw - u * .45, by = H - u * .42 - bh; st.u = u;
    st.help.style.cssText = '--c:#5BC763;left:' + px(bx) + ';top:' + px(by) + ';width:' + px(bw) + ';height:' + px(bh); st.rest = { x: bx + u * .6, y: by + bh - u * .02, h: u * (flat ? 2.05 : 2.3) }; if (!st.trip) st.go.home = Object.assign({}, st.rest);
    if (!q) return; const x0 = u * .45, PW = (hints ? bx - u * .7 : W - u * .45) - x0, SW = W - u * .9, n = q.tiles.length, body = q.body = n > 14 ? .66 : .84, least = hints ? u * (flat ? 2.2 : 2.6) : 0; let P = null, top = u * (flat ? 3.15 : 3.5);
    for (; !P && top > u * 1.4; top -= u * .3) P = sizes(q, u, SW, PW, H - top - u * 1.35, least, body); if (!P) return;
    const t = q.t = P.t, tb = q.tb = P.b, low = Math.max(P.hb, least), free = H - u * 1.35 - P.ha - low; top = Math.min(free, u * 3.7); const spare = Math.max(0, free - top) / 3;
    const ask = st.ask, dh = Math.min(top, u * 3), dw = dh * 1.06; ask.wide = u * .5; ask.at(x0, u * .3 + spare * .5, W - u * .9, top, u);
    const tl = W - u * .45 - Math.max(u * 1.9, ask.tools.offsetWidth), room = tl - ask.right; st.ding.hidden = room < dw + u * .2; Object.assign(st.ding.style, { left: px(ask.right + (room - dw) / 2), top: px(ask.foot - dh), height: px(dh) });
    // the word
    let y = u * .3 + spare * 1.5 + top + u * .3, s = 0, f = 0;
    P.rows.forEach(row => {
      const w = row.reduce((a, i) => a + P.lens[i], 0) + (row.length - 1) * t * .6; let x = (W - w) / 2;
      row.forEach(i => { q.words[i].forEach(ch => { if (ch.fixed) { Object.assign(q.fixed[f++].style, { left: px(x), top: px(y), width: px(t * .55), height: px(t), fontSize: px(t * .8) }); x += t * .55; } else { const o = q.slots[s++]; o.x = x + t * .05; o.y = y; Object.assign(o.el.style, { left: px(o.x), top: px(y), width: px(t), height: px(t) }); x += t * 1.1; } }); x += t * .6; });
      y += t * 1.22;
    });
    // the creatures who wait, each row one word or more
    let k = 0; P.pool.forEach((m, r) => { const row = q.tiles.slice(k, k += m), w = m * tb * 1.1 - tb * .1 + row.slice(1).filter(o => o.gap).length * tb * .4, yy = H - u * .3 - P.hb + r * tb * (1.12 + body); let x = x0 + (PW - w) / 2; row.forEach((o, i) => { if (i && o.gap) x += tb * .4; o.px = x; o.py = yy; x += tb * 1.1; }); });
    q.tiles.forEach(o => { Object.assign(o.mon.style, { left: px(o.px), top: px(o.py + tb * .98), width: px(tb), height: px(tb * body) }); if (o.slot) put(o, o.slot.x, o.slot.y, t); else put(o, o.px, o.py, tb); });
  }
  /** Put a letter somewhere: x, y = its corner, t = how big. The creature always stays at the bottom. */
  function put(o, x, y, t) { const e = o.el.style; o.x = x; o.y = y; o.t = t; e.left = px(x); e.top = px(y); e.setProperty('--t', px(t)); e.setProperty('--k', (t / 74 * .34).toFixed(3)); e.setProperty('--r', (t / 74 * .5).toFixed(3)); }
  const foot = o => ({ x: o.x + o.t / 2, y: o.y + o.t, t: o.t });   // the middle of the letter's lower edge: the creature's head
  const UP = 'cubic-bezier(.25,.65,.45,1)', DOWN = 'cubic-bezier(.5,0,.8,.55)', at = (a, b, k) => 'translate(' + px(a) + ',' + px(b) + ')' + (k ? ' scale(' + k.toFixed(3) + ')' : '');
  function play(o, key, e, frames, ms) { if (!e.animate) return; if (o[key]) o[key].cancel(); e.classList.add('mv'); const a = o[key] = e.animate(frames, { duration: ms }); a.onfinish = a.oncancel = () => { if (o[key] === a) o[key] = null; if (!o[key]) e.classList.remove('mv'); }; }
  /** He jumps up with his letter, lets go of it in its place, and comes back down without it. */
  function up(o, s) {
    const f = foot(o), head = { x: o.px + st.cur.tb / 2, y: o.py + st.cur.tb }; put(o, s.x, s.y, st.cur.t); const g = foot(o);
    play(o, 'an', o.el, [{ transform: at(f.x - g.x, f.y - g.y, f.t / g.t), easing: UP }, { transform: 'none' }], 300); play(o, 'mn', o.mon, [{ transform: 'none', easing: UP }, { transform: at(g.x - head.x, g.y - head.y), offset: .47, easing: DOWN }, { transform: 'none', offset: .9 }, { transform: 'scale(1.14,.84)', offset: .95 }, { transform: 'none' }], 640);
  }
  /** He jumps up with empty hands and brings his letter back. */
  function fetch(o) {
    const f = foot(o); put(o, o.px, o.py, st.cur.tb); const g = foot(o), a = f.x - g.x, b = f.y - g.y;
    play(o, 'an', o.el, [{ transform: at(a, b, f.t / g.t) }, { transform: at(a, b, f.t / g.t), offset: .45, easing: DOWN }, { transform: 'none', offset: .92 }, { transform: 'none' }], 560); play(o, 'mn', o.mon, [{ transform: 'none', easing: UP }, { transform: at(a, b), offset: .45, easing: DOWN }, { transform: 'none', offset: .92 }, { transform: 'scale(1.12,.86)', offset: .96 }, { transform: 'none' }], 560);
  }
  /** Only the letter moves: it falls back onto its creature's head, or flies to its place (Skip). */
  function fly(o, x, y, t, ms) { const f = foot(o); put(o, x, y, t); const g = foot(o); play(o, 'an', o.el, [{ transform: at(f.x - g.x, f.y - g.y, f.t / g.t), easing: 'cubic-bezier(.45,0,.6,1)' }, { transform: 'none' }], ms); }

  /* ---------- the letters ---------- */
  const filled = q => q.slots.filter(s => s.tile).length;
  function setTile(s, o) { s.tile = o; o.slot = s; o.el.classList.add('in'); s.el.classList.add('full'); }
  /** A letter leaves its place. how: 'fetch' = its creature comes for it, 'stay' = it doesn't move yet, else it falls back by itself. */
  function free(o, how) { const s = o.slot; if (!s) return; s.tile = null; s.el.classList.remove('full'); o.slot = null; o.el.classList.remove('in', 'ok', 'bad', 'lock'); if (how === 'fetch') fetch(o); else if (how !== 'stay') fly(o, o.px, o.py, st.cur.tb, 360); }
  function tap(o) {
    const q = st && st.cur; if (!q || q.busy) return; Sfx.unlock();
    if (o.slot) { if (o.slot.locked) return; free(o, 'fetch'); return c.sfx('back'); }
    const s = q.slots.find(x => !x.tile); if (!s) return; const k = filled(q); setTile(s, o); up(o, s); c.later(() => S.note(k), 200); look(q);
  }
  /** The last place is full: wait until the letter is in its place, then look. */
  function look(q) { if (q.slots.every(x => x.tile)) { q.busy = true; c.later(() => { if (st && q === st.cur) check(q); }, 520); } }
  function check(q) {
    const wrong = q.slots.filter(s => s.tile.ch !== s.ch); if (!wrong.length) return solved(q);
    q.mistakes++; c.sfx('wrong'); q.slots.forEach(s => s.tile.el.classList.add(wrong.includes(s) ? 'bad' : 'ok')); st.help.classList.add('off');
    c.later(() => { if (!st || q !== st.cur) return; c.sfx('back'); wrong.forEach(s => free(s.tile)); q.slots.forEach(s => s.tile && s.tile.el.classList.remove('ok')); c.later(() => { if (!st || q !== st.cur) return; q.busy = false; st.help.classList.remove('off'); }, 380); }, 950);
  }
  function solved(q) {
    q.busy = true; const last = st.i + 1 >= c.items.length; if (last) c.stopClock(); st.help.classList.add('off'); st.ask.show();
    q.slots.forEach((s, i) => { s.tile.el.classList.add('ok'); s.tile.mon.style.setProperty('--n', i); s.tile.mon.classList.add('win'); });
    c.addScore(Math.max(10, 100 - 20 * q.mistakes - 25 * q.hints - 15 * q.peeks)); c.record(q.item, true, q.mistakes ? plural(q.mistakes + 1, 'try').replace('trys', 'tries') : '');
    S.bell(.2); st.ding.classList.remove('ring'); void st.ding.offsetWidth; st.ding.classList.add('ring');
    const here = S.friends(), o = shuffle(q.tiles.slice()).find(x => !here.includes(x.who)) || q.tiles[0]; S.friend(o.mon.firstChild, o.who);
    c.later(() => c.say(q.item), 740); go(2500 + Math.min(1200, q.slots.length * 60));
  }
  /** On to the next word: by itself, or with a big Next button in the place of Help! */
  function go(ms) {
    st.i++; c.advance(round, ms); const b = c.stage.querySelector('.next-btn'); if (!b) return;
    ['left', 'top', 'width', 'height'].forEach(k => { b.style[k] = st.help.style[k]; }); b.style.right = 'auto'; st.help.hidden = true;
  }
  /** Go jumps off the button, picks up the next right letter and carries it to its place. */
  function help() {
    const q = st && st.cur; if (!q || q.busy || st.trip) return; const s = q.slots.find(x => !x.locked && (!x.tile || x.tile.ch !== x.ch)); if (!s) return; Sfx.unlock();
    if (s.tile) free(s.tile); const o = q.tiles.find(x => !x.slot && x.ch === s.ch) || (q.slots.find(x => x !== s && !x.locked && x.tile && x.tile.ch === s.ch && x.ch !== s.ch) || q.slots.find(x => x !== s && !x.locked && x.tile && x.tile.ch === s.ch) || {}).tile; if (!o) return;
    q.busy = true; q.hints++; st.trip = true; st.help.classList.add('off'); const { u, go: G } = st, h = u * 2.1, on = () => st && q === st.cur; S.fx('zip'); if (o.slot) free(o, 'stay');
    const f = foot(o); G.leap({ x: f.x, y: o.y === o.py ? o.py + q.tb * (1 + q.body) : f.y + h * .97, h }, .42, u * 1.3, () => {   // to the creature (or under the letter, when it is in a wrong place)
      if (!on()) return; if (o.an) o.an.cancel(); o.el.classList.add('mv'); st.carry = { o, t: 0 }; S.fx('zip', .2, 1.2);
      G.leap({ x: s.x + q.t / 2, y: s.y + q.t + h * .97, h }, .5, u * .5, () => {
        if (!on()) return; st.carry = null; o.el.style.transform = ''; const k = o.t / q.t; put(o, s.x, s.y, q.t); setTile(s, o); s.locked = true; o.el.classList.add('lock'); play(o, 'an', o.el, [{ transform: 'scale(' + k.toFixed(3) + ')' }, { transform: 'none' }], 140); S.note(filled(q) - 1);
        G.leap(Object.assign({}, st.rest), .5, u * .4, () => { if (!st) return; st.trip = false; if (q !== st.cur) return; if (q.slots.every(x => x.tile)) return look(q); q.busy = false; st.help.classList.remove('off'); });
      });
    });
  }
  function peek() {
    const q = st && st.cur; if (!q || q.busy || q.peeking) return; q.peeking = true; q.peeks++; Sfx.unlock(); S.fx('flash');
    const e = h('div', { class: 'pg-peek' }, h('span', null, q.text)); st.root.append(e); const t = e.firstChild; let f = st.u * 2.2; t.style.fontSize = f + 'px'; for (let i = 0; i < 40 && (t.scrollWidth > e.clientWidth * .94 || t.offsetHeight > e.clientHeight * .9); i++) t.style.fontSize = (f *= .93) + 'px';
    c.later(() => { e.remove(); q.peeking = false; }, 1500);
  }
  /** Skip: the letters fly to their right places, so the class sees the word. */
  function skip() {
    const q = st && st.cur; if (!q || q.busy) return; q.busy = true; st.help.classList.add('off'); st.ask.show(); if (st.i + 1 >= c.items.length) c.stopClock();
    q.slots.forEach(s => { if (s.tile && s.tile.ch !== s.ch) free(s.tile, 'stay'); }); c.sfx('wrong');
    q.slots.filter(s => !s.tile).forEach((s, i) => { const o = q.tiles.find(x => !x.slot && x.ch === s.ch); if (!o) return; setTile(s, o); c.later(() => { if (!st || q !== st.cur) return; o.el.classList.add('bad'); fly(o, s.x, s.y, q.t, 420); }, 120 + i * 45); });
    c.record(q.item, false, 'skipped'); c.later(() => c.say(q.item), 900); go(3000);
  }
  function round() {
    if (st.cur) st.cur.all.forEach(e => e.remove()); if (st.i >= c.items.length) return c.finish();
    const item = c.items[st.i], text = c.word(item), words = parts(text), within = c.g.phrases === 'within', who = shuffle(S.CAST.slice()), q = { item, text, words, slots: [], tiles: [], fixed: [], mistakes: 0, hints: 0, peeks: 0, busy: true }; c.progress(st.i + 1, c.items.length);
    words.forEach(w => { w.forEach(x => { if (x.fixed) q.fixed.push(h('div', { class: 'pg-fx' }, x.ch)); else q.slots.push({ ch: x.ch, tile: null, locked: false, el: h('div', { class: 'pg-slot' }) }); }); });
    const starts = new Set(); if (within) { let k = 0; words.slice(0, -1).forEach(w => { k += w.filter(x => !x.fixed).length; starts.add(k); }); }
    scramble(words, within).forEach((ch, i) => {
      const o = { ch, slot: null, who: who[i % who.length], gap: starts.has(i) }; const press = e => { e.preventDefault(); tap(o); }; o.el = h('button', { type: 'button', class: 'pg-ls pdg-w pdg-w' + (i % 8 + 1), 'aria-label': 'Letter ' + ch, onpointerdown: press }, ch); o.mon = h('div', { class: 'pg-lc', onpointerdown: press }, S.img('cast/' + o.who));
      o.el.style.setProperty('--c', S.COLS[i % 6]); o.mon.style.setProperty('--d', (-Math.random() * 2).toFixed(2) + 's'); q.tiles.push(o);
    });
    q.all = [...q.slots.map(s => s.el), ...q.fixed, ...q.tiles.map(o => o.mon), ...q.tiles.map(o => o.el)]; q.all.forEach(e => st.root.insertBefore(e, st.go.el)); st.cur = q; st.help.hidden = !st.hints; st.help.classList.add('off'); st.ask.set(item); layout();
    if (!st.ask.frame.hidden) S.outOfPop(st.ask.frame, st.ask.pop, st.root);
    q.tiles.forEach(o => { o.el.style.visibility = o.mon.style.visibility = 'hidden'; });
    c.later(() => { if (!st || q !== st.cur) return; const gap = Math.max(40, 130 - q.tiles.length * 6); q.tiles.forEach((o, i) => c.later(() => { if (!st || q !== st.cur) return; const m = st.pop.mouth(), e = o.mon; e.style.visibility = ''; if (e.animate) e.animate([{ transform: at(m.x - o.px - q.tb / 2, m.y - o.py - q.tb * 1.8) + ' scale(.05)', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'translate(0,-8px) scale(1.06)', offset: .78 }, { transform: 'none' }], { duration: 430 }); }, 200 + i * gap));
      S.deal(q.tiles.map(o => o.el), st.ask.pop, st.root, c, gap, () => { if (!st || q !== st.cur) return; q.busy = false; st.help.classList.remove('off'); }, true); }, 330);
  }
  return {
    blurb: 'The creatures hold the letters, but they stand in the wrong order! Tap them in the right order to spell the word.',
    init(ctx) {
      if (typeof HW !== 'undefined' && HW.active) { hw = true; return old.init(ctx); } hw = false;
      c = ctx; st = { i: 0, cur: null, hints: c.g.hints !== 'off', trip: false, carry: null, go: S.go(), ding: S.img('ding', 'pg-ding') };
      st.ask = S.asker(c, c.g.picture !== 'off', [st.hints && S.small('Peek', peek), S.small('Skip', skip)]); st.pop = st.ask.pop;
      st.help = S.button('Help!', '#5BC763', 1, help); st.help.hidden = !st.hints; st.go.el.hidden = !st.hints;
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.ask.els, st.ding, st.help, st.go.el)); c.onResize(layout); layout();
    },
    start() {
      if (hw) return old.start(); round();
      c.loop(dt => {
        if (!st) return; st.pop.frame(dt); st.go.frame(dt); const k = st.carry, g = st.go.pos; if (!k || !g) return;
        k.t += dt; const f = foot(k.o), e = Math.min(1, k.t / .1); k.o.el.style.transform = at((g.x - f.x) * e, (g.y - g.h * .97 - f.y) * e);   // over his head
      });
    },
    destroy() { if (hw) return old.destroy(); c = null; st = null; }
  };
});

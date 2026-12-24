'use strict';
/* ===================== ANAGRAM, new look (24 Dec 2026) =====================
   Pop spits out the picture, then the letters. Every letter is a sign that a creature holds up, and they stand in the
   wrong order. Tap one: it jumps to the next empty place in the word. Tap it again: it jumps back. All right: they jump
   one after another, Ding rings, and one of them joins the line of friends. Some wrong: those shake and jump back.
   Help! = Go jumps off the button and carries the next right letter to its place.
   Same id, options and points as js/games/anagram.js, which the normal page and the homework links still use. */
PdgShow.remake('anagram', old => {
  let c = null, st = null, hw = false; const S = PdgShow, px = x => x.toFixed(1) + 'px', isLetter = ch => /[\p{L}\p{N}]/u.test(ch);
  /** "ice-cream van" -> [[{ch, fixed} …], …]: spaces split the words, a hyphen or a full stop stays in its place. */
  const parts = text => text.split(' ').filter(Boolean).map(w => [...w].map(ch => ({ ch, fixed: !isLetter(ch) })));
  function scramble(words, within) {   // never the right order, when that is possible
    const groups = words.map(w => w.filter(x => !x.fixed).map(x => x.ch)), flat = groups.flat(), orig = flat.join('\u0001');
    for (let i = 0; i < 40; i++) { const r = within ? groups.map(g => shuffle(g.slice())).flat() : shuffle(flat.slice()); if (r.join('\u0001') !== orig) return r; }
    return flat.slice().reverse();
  }

  /* ---------- where everything stands ---------- */
  /** The rows of the word for a sign of this size; null = a word is too wide. */
  function wordRows(q, t, SW) {
    const lens = q.words.map(w => w.reduce((a, x) => a + (x.fixed ? .55 : 1.1) * t, 0)), rows = [[]]; if (Math.max(...lens) > SW) return null;
    let w = 0; lens.forEach((l, i) => { if (w && w + t * .6 + l > SW) { rows.push([]); w = 0; } w += (w ? t * .6 : 0) + l; rows[rows.length - 1].push(i); }); return { t, lens, rows };
  }
  /** The biggest signs that fit: a = in the word, b = waiting at the bottom (those are a bit smaller). */
  function sizes(q, u, SW, PW, room, least, body) {
    let best = null; const n = q.tiles.length, gaps = q.tiles.filter(x => x.gap).length * .4, line = u * .14;
    for (let t = u * 1.56; t > u * .3; t -= u * .04) {
      const a = wordRows(q, t, SW); if (!a) continue; const ha = a.rows.length * (t * (1 + body) + line) + (a.rows.length - 1) * t * .14;
      for (let r = 1; r <= 4; r++) { const inRow = Math.ceil(n / r), left = room - ha, b = Math.min(t, u * 1.3, PW / (inRow * 1.1 + (r === 1 ? gaps : Math.min(gaps, 1.2))), left / (r * (1 + body) + (r - 1) * .12)); if (b < u * .3 || left < least) continue; const v = t + b * 1.25; if (!best || v > best.v) best = Object.assign({ v, b, r, inRow, ha, hb: r * b * (1 + body) + (r - 1) * b * .12 }, a); }
    }
    return best;
  }
  function layout() {
    const q = st && st.cur, { W, H, su: u } = c.size(), hints = st.hints, flat = H < u * 9.6, bw = clamp(W * .27, u * 4.6, u * 5.3), bh = u * (flat ? 1.75 : 1.95), bx = W - bw - u * .45, by = H - u * .42 - bh; st.u = u;
    st.help.style.cssText = '--c:#5BC763;left:' + px(bx) + ';top:' + px(by) + ';width:' + px(bw) + ';height:' + px(bh); st.rest = { x: bx + u * .6, y: by + bh - u * .02, h: u * (flat ? 2.05 : 2.3) }; if (!st.trip) st.go.home = Object.assign({}, st.rest);
    if (!q) return; const x0 = u * .45, PW = (hints ? bx - u * .7 : W - u * .45) - x0, SW = W - u * .9, n = q.tiles.length, body = n > 14 ? .6 : .7, line = u * .14, least = hints ? u * (flat ? 2.2 : 2.6) : 0; let P = null, top = u * (flat ? 2.95 : 3.4);
    for (; !P && top > u * 1.4; top -= u * .3) P = sizes(q, u, SW, PW, H - top - u * 1.05, least, body); if (!P) return;
    const t = q.t = P.t, tb = q.tb = P.b, rh = t * (1 + body); q.body = body; const low = Math.max(P.hb, least), free = H - u * 1.05 - P.ha - low; top = Math.min(free, u * 4.4); const spare = Math.max(0, free - top) / 2;
    const ask = st.ask, dh = Math.min(top, u * 3), dw = dh * 1.06; ask.wide = u * .5; ask.at(x0, u * .3 + spare * .5, W - u * .9, top, u);
    const tl = W - u * .45 - Math.max(u * 1.9, ask.tools.offsetWidth), room = tl - ask.right; st.ding.hidden = room < dw + u * .2; Object.assign(st.ding.style, { left: px(ask.right + (room - dw) / 2), top: px(ask.foot - dh), height: px(dh) });
    // the word
    let y = u * .3 + spare + top + u * .22, s = 0, f = 0; q.floors.forEach(e => { e.hidden = true; });
    P.rows.forEach(row => {
      const w = row.reduce((a, i) => a + P.lens[i], 0) + (row.length - 1) * t * .6; let x = (W - w) / 2;
      row.forEach(i => {
        Object.assign(q.floors[i].style, { left: px(x - t * .06), top: px(y + rh - line * .2), width: px(P.lens[i] + t * .12), height: px(line) }); q.floors[i].hidden = false;
        q.words[i].forEach(ch => { if (ch.fixed) { Object.assign(q.fixed[f++].style, { left: px(x), top: px(y), width: px(t * .55), height: px(t), fontSize: px(t * .8) }); x += t * .55; } else { const o = q.slots[s++]; o.x = x + t * .05; o.y = y; Object.assign(o.el.style, { left: px(o.x), top: px(y), width: px(t), height: px(t) }); x += t * 1.1; } }); x += t * .6;
      }); y += rh + line + t * .14;
    });
    // the creatures who wait
    const rows = [], step = tb * 1.1; q.tiles.forEach((o, i) => { const r = Math.floor(i / P.inRow); (rows[r] = rows[r] || []).push(o); });
    rows.forEach((row, r) => { const w = row.length * step - tb * .1 + row.slice(1).filter(o => o.gap).length * tb * .4; let x = x0 + (PW - w) / 2; const yy = H - u * .3 - low + (low - P.hb) + r * tb * (1.12 + body); row.forEach((o, k) => { if (k && o.gap) x += tb * .4; o.px = x; o.py = yy; x += step; }); });
    q.tiles.forEach(o => o.slot ? put(o, o.slot.x, o.slot.y, t) : put(o, o.px, o.py, tb));
  }
  /** Put a creature somewhere: x, y = the corner of the sign, t = how big. */
  function put(o, x, y, t) { const e = o.el.style; o.x = x; o.y = y; o.t = t; e.left = px(x); e.top = px(y); e.width = px(t); e.height = px(t * (1 + st.cur.body)); e.setProperty('--t', px(t)); e.setProperty('--k', (t / 74 * .34).toFixed(3)); e.setProperty('--r', (t / 74 * .5).toFixed(3)); }
  const foot = o => ({ x: o.x + o.t / 2, y: o.y + o.t * (1 + st.cur.body), t: o.t });
  /** The creature jumps to a new place. was = where his feet are now, when that isn't his old place (Go was carrying him). */
  function jump(o, x, y, t, ms, was) {
    was = was || foot(o); put(o, x, y, t); const now = foot(o), a = was.x - now.x, b = was.y - now.y, k = was.t / t, up = Math.max(st.u * .7, Math.abs(b) * .22), e = o.el; if (!e.animate) return; if (o.an) o.an.cancel(); e.classList.add('mv');
    o.an = e.animate([{ transform: 'translate(' + px(a) + ',' + px(b) + ') scale(' + k.toFixed(3) + ')', easing: 'cubic-bezier(.3,.6,.6,1)' }, { transform: 'translate(' + px(a * .45) + ',' + px(Math.min(b, 0) * .75 + Math.max(b, 0) * .3 - up) + ') rotate(' + (a > 0 ? -9 : 9) + 'deg) scale(' + ((1 + k) / 2).toFixed(3) + ')', offset: .5, easing: 'cubic-bezier(.4,0,.7,.4)' }, { transform: 'none', offset: .86 }, { transform: 'scale(1.07,.92)', offset: .92 }, { transform: 'none' }], { duration: ms || 360 });
    o.an.onfinish = () => { o.an = null; e.classList.remove('mv'); };
  }

  /* ---------- the letters ---------- */
  const filled = q => q.slots.filter(s => s.tile).length;
  function setTile(s, o) { s.tile = o; o.slot = s; o.el.classList.add('in'); }
  function free(o, quick) { const s = o.slot; if (!s) return; s.tile = null; o.slot = null; o.el.classList.remove('in', 'ok', 'bad', 'lock'); if (!quick) jump(o, o.px, o.py, st.cur.tb); }
  function tap(o) {
    const q = st && st.cur; if (!q || q.busy) return; Sfx.unlock();
    if (o.slot) { if (o.slot.locked) return; free(o); return c.sfx('back'); }
    const s = q.slots.find(x => !x.tile); if (!s) return; S.note(filled(q)); setTile(s, o); jump(o, s.x, s.y, q.t); look(q);
  }
  /** The last place is full: wait until the creature has landed, then look. */
  function look(q) { if (q.slots.every(x => x.tile)) { q.busy = true; c.later(() => { if (st && q === st.cur) check(q); }, 430); } }
  function check(q) {
    const wrong = q.slots.filter(s => s.tile.ch !== s.ch); if (!wrong.length) return solved(q);
    q.mistakes++; c.sfx('wrong'); q.slots.forEach(s => s.tile.el.classList.add(wrong.includes(s) ? 'bad' : 'ok')); st.help.classList.add('off');
    c.later(() => { if (!st || q !== st.cur) return; c.sfx('back'); wrong.forEach(s => free(s.tile)); q.slots.forEach(s => s.tile && s.tile.el.classList.remove('ok')); c.later(() => { if (!st || q !== st.cur) return; q.busy = false; st.help.classList.remove('off'); }, 330); }, 950);
  }
  function solved(q) {
    q.busy = true; const last = st.i + 1 >= c.items.length; if (last) c.stopClock(); st.help.classList.add('off'); st.ask.show();
    q.slots.forEach((s, i) => { s.tile.el.style.setProperty('--n', i); s.tile.el.classList.add('ok', 'win'); });
    c.addScore(Math.max(10, 100 - 20 * q.mistakes - 25 * q.hints - 15 * q.peeks)); c.record(q.item, true, q.mistakes ? plural(q.mistakes + 1, 'try').replace('trys', 'tries') : '');
    S.bell(.2); st.ding.classList.remove('ring'); void st.ding.offsetWidth; st.ding.classList.add('ring');
    const here = S.friends(), o = shuffle(q.tiles.slice()).find(x => !here.includes(x.who)) || q.tiles[0]; S.friend(o.el.querySelector('img'), o.who);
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
    q.busy = true; q.hints++; st.trip = true; st.help.classList.add('off'); const { u, go: G } = st, h = u * 2.1; S.fx('zip');
    G.leap({ x: foot(o).x, y: foot(o).y, h }, .42, u * 1.3, () => {
      if (!st || q !== st.cur) return; if (o.an) o.an.cancel(); if (o.slot) free(o, true); o.el.classList.add('mv'); st.carry = o; S.fx('zip', .2, 1.2);
      G.leap({ x: s.x + q.t / 2, y: s.y + q.t * (1 + q.body), h }, .55, u * 1.2, () => {
        if (!st || q !== st.cur) return; st.carry = null; o.el.style.transform = ''; setTile(s, o); s.locked = true; o.el.classList.add('lock'); S.note(filled(q) - 1); jump(o, s.x, s.y, q.t, 260, { x: s.x + q.t / 2, y: s.y + q.t * (1 + q.body) - h * .8, t: o.t });
        c.later(() => { if (st) G.leap(Object.assign({}, st.rest), .5, u * 1.1, () => { if (!st) return; st.trip = false; if (q !== st.cur) return; if (q.slots.every(x => x.tile)) return look(q); q.busy = false; st.help.classList.remove('off'); }); }, 200);
      });
    });
  }
  function peek() {
    const q = st && st.cur; if (!q || q.busy || q.peeking) return; q.peeking = true; q.peeks++; Sfx.unlock(); S.fx('flash');
    const e = h('div', { class: 'pg-peek' }, h('span', null, q.text)); st.root.append(e); const t = e.firstChild; let f = st.u * 2.2; t.style.fontSize = f + 'px'; for (let i = 0; i < 40 && (t.scrollWidth > e.clientWidth * .94 || t.offsetHeight > e.clientHeight * .9); i++) t.style.fontSize = (f *= .93) + 'px';
    c.later(() => { e.remove(); q.peeking = false; }, 1500);
  }
  /** Skip: they all run to their right places, so the class sees the word. */
  function skip() {
    const q = st && st.cur; if (!q || q.busy) return; q.busy = true; st.help.classList.add('off'); st.ask.show(); if (st.i + 1 >= c.items.length) c.stopClock();
    q.slots.forEach(s => { if (s.tile && s.tile.ch !== s.ch) free(s.tile, true); }); c.sfx('wrong');
    q.slots.filter(s => !s.tile).forEach((s, i) => { const o = q.tiles.find(x => !x.slot && x.ch === s.ch); if (!o) return; setTile(s, o); c.later(() => { if (!st || q !== st.cur) return; o.el.classList.add('bad'); jump(o, s.x, s.y, q.t, 420); }, 120 + i * 45); });
    c.record(q.item, false, 'skipped'); c.later(() => c.say(q.item), 900); go(3000);
  }
  function round() {
    if (st.cur) st.cur.all.forEach(e => e.remove()); if (st.i >= c.items.length) return c.finish();
    const item = c.items[st.i], text = c.word(item), words = parts(text), within = c.g.phrases === 'within', who = shuffle(S.CAST.slice()), q = { item, text, words, slots: [], tiles: [], fixed: [], floors: [], mistakes: 0, hints: 0, peeks: 0, busy: true }; c.progress(st.i + 1, c.items.length);
    words.forEach(w => { q.floors.push(h('div', { class: 'pg-floor' })); w.forEach(x => { if (x.fixed) q.fixed.push(h('div', { class: 'pg-fx' }, x.ch)); else q.slots.push({ ch: x.ch, tile: null, locked: false, el: h('div', { class: 'pg-slot' }) }); }); });
    const starts = new Set(); if (within) { let k = 0; words.slice(0, -1).forEach(w => { k += w.filter(x => !x.fixed).length; starts.add(k); }); }
    scramble(words, within).forEach((ch, i) => {
      const o = { ch, slot: null, who: who[i % who.length], gap: starts.has(i) }; o.el = h('button', { type: 'button', class: 'pg-lt', 'aria-label': 'Letter ' + ch, onpointerdown: e => { e.preventDefault(); tap(o); } }, h('span', { class: 'pg-ls pdg-w pdg-w' + (i % 8 + 1) }, ch), S.img('cast/' + o.who));
      o.el.style.setProperty('--c', S.COLS[i % 6]); o.el.style.setProperty('--d', (-Math.random() * 2).toFixed(2) + 's'); q.tiles.push(o);
    });
    q.all = [...q.floors, ...q.slots.map(s => s.el), ...q.fixed, ...q.tiles.map(o => o.el)]; q.all.forEach(e => st.root.insertBefore(e, st.go.el)); st.cur = q; st.help.hidden = !st.hints; st.help.classList.add('off'); st.ask.set(item); layout();
    if (!st.ask.frame.hidden) S.outOfPop(st.ask.frame, st.ask.pop, st.root);
    q.tiles.forEach(o => { o.el.style.visibility = 'hidden'; });
    c.later(() => { if (!st || q !== st.cur) return; S.deal(q.tiles.map(o => o.el), st.ask.pop, st.root, c, Math.max(40, 130 - q.tiles.length * 6), () => { if (!st || q !== st.cur) return; q.busy = false; st.help.classList.remove('off'); }, true); }, 330);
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
        if (!st) return; st.pop.frame(dt); st.go.frame(dt); const o = st.carry, g = st.go.pos;
        if (o && g) { const f = foot(o); o.el.style.transform = 'translate(' + px(g.x - f.x) + ',' + px(g.y - g.h * .8 - f.y) + ')'; }
      });
    },
    destroy() { if (hw) return old.destroy(); c = null; st = null; }
  };
});

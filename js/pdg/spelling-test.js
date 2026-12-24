'use strict';
/* ===================== SPELLING TEST, new look (24 Dec 2026) =====================
   Go wants to get across the river to Ding. Every right letter becomes a stepping stone, and he hops onto it. The river is
   always exactly as wide as the word (Mark), so the last letter reaches the other side: one big leap, Ding rings, and a new friend joins the line. A wrong letter: the stone sinks
   for a moment and Go wobbles. Help! (or three wrong letters in a row) = Pop spits out the next letter.
   Same id, options and points as js/games/spelling.js, which the normal page and the homework links still use. */
PdgShow.remake('spell', old => {
  let c = null, st = null, hw = false; const S = PdgShow, px = x => x.toFixed(1) + 'px', ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const flash = (e, cls, ms) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(() => e.classList.remove(cls), ms || 480); };

  /* ---------- where everything stands ---------- */
  const wOf = s => s.space ? .45 : s.fixed ? .5 : 1.1, sum = a => a.reduce((n, s) => n + wOf(s), 0);
  /** The word in rows of stones of this size, the rows about as long as each other; null = a word is too long for one row. wide = the longest row. */
  function rowsOf(q, t, RW) {
    const words = [[]]; q.slots.forEach(s => { if (s.space) words.push([]); else words[words.length - 1].push(s); }); const len = words.map(w => sum(w) * t), of = (a, b) => len.slice(a, b).reduce((x, y) => x + y, 0) + (b - a - 1) * .45 * t; if (Math.max(...len) > RW) return null;
    let r = 1, w = 0; len.forEach(l => { if (w && w + .45 * t + l > RW) { r++; w = 0; } w += (w ? .45 * t : 0) + l; });
    let best = null; const go = (i, left, cuts) => { if (left === 1) { const all = [...cuts, [i, len.length]], m = Math.max(...all.map(([a, b]) => of(a, b))); if (!best || m < best.wide) best = { wide: m, cuts: all }; return; } for (let k = i + 1; k <= len.length - left + 1; k++) go(k, left - 1, [...cuts, [i, k]]); }; go(0, r, []);
    return { wide: best.wide, rows: best.cuts.map(([a, b]) => ({ words: words.slice(a, b), wide: of(a, b) })) };
  }
  function layout() {
    const q = st && st.cur, { W, H, su: u } = c.size(), flat = H < u * 9.6, bw = clamp(W * .25, u * 4.1, u * 4.8), kw = W - bw - u * 1.5; st.u = u;
    let best = null; [[13, 2], [9, 3]].forEach(([k, r]) => { const w = kw / k, hh = Math.min(w * .98, u * (r === 3 ? 1.02 : 1.08)), v = Math.min(w, hh) * (r === 3 ? flat ? .8 : .9 : 1); if (!best || v > best.v) best = { v, k, r, w: Math.min(w, hh * 1.35), hh }; });
    const kh = best.r * best.hh, ky = H - u * .32 - kh, gap = u * .13; Object.assign(st.keys.style, { left: px(u * .45), top: px(ky), width: px(kw), height: px(kh), gridTemplateColumns: 'repeat(' + best.k + ',' + px(best.w - gap) + ')', gridAutoRows: px(best.hh - gap), gap: px(gap), fontSize: px(Math.min(best.w, best.hh) * .7), justifyContent: 'start' });
    [...st.keys.children].forEach(b => { b.style.setProperty('--k', (u / 74 * .34).toFixed(3)); b.style.setProperty('--r', (u / 74 * .45).toFixed(3)); });
    const bh = Math.min(u * 1.95, kh); st.help.style.cssText = '--c:#6BA2FF;left:' + px(W - bw - u * .45) + ';top:' + px(H - u * .42 - bh) + ';width:' + px(bw) + ';height:' + px(bh);
    if (!q) return; const n = q.slots.length, dh0 = u * 2.1, bankL = u * 1.6, bankR = u * 3.75, RW = W - bankL - bankR - u * .4, long = n > 15; let P = null;
    for (let least = u * (long ? 2.3 : flat ? 2.5 : 2.7); !P && least > u * .5; least -= u * .4) for (let t = u * 1.5; t > u * .3 && !P; t -= u * .03) { const R = rowsOf(q, t, RW); if (!R) continue; const n = R.rows.length, g = clamp(t * 1.05, u * (n > 1 ? .8 : 1.3), u * 1.7), hh = n * (g + t * 1.22); if (hh <= ky - u * .75 - least) P = { t, rows: R.rows, wide: R.wide, g, hh }; } if (!P) return;
    const t = q.t = P.t, top = Math.min(ky - u * .55 - P.hh - u * .2, u * 4.2), ask = st.ask; ask.at(u * .45, u * .3, W - u * .9, top - u * .1, u); q.g = P.g;
    const y0 = ky - u * .35 - P.hh, bot = i => y0 + (i + 1) * (P.g + t * 1.22), sy = i => bot(i) - t * 1.22;
    const river0 = P.wide - t * .1 + u * .44, xl = clamp((W - river0) / 2, bankL, W - bankR - river0), xr = xl + river0;   // as wide as the word, in the middle if it can be
    P.rows.forEach((row, i) => { const more = P.wide - row.wide, k = row.words.length - 1; let x = xl + u * .22 + (k ? 0 : more / 2); row.words.forEach(w => { w.forEach(s => { Object.assign(s, { x, y: sy(i), row: i, w: s.fixed ? wOf(s) * t : t }); x += wOf(s) * t; }); x += .45 * t + (k ? more / k : 0); }); });
    q.slots.forEach(s => { if (s.space) return; s.el.style.setProperty('--t', px(t)); s.el.style.setProperty('--k', (t / 74 * .34).toFixed(3)); s.el.style.setProperty('--r', (t / 74 * .5).toFixed(3)); Object.assign(s.el.style, { left: px(s.x), top: px(s.y), width: px(s.w), height: px(t) }); });
    // the two banks and the water between them
    const last = P.rows.length - 1, yl = sy(0), yr = yl; river(W, P.rows.map((_, i) => ({ y: sy(i) + t * .5, b: i < last ? sy(i) + t * 1.1 : bot(i) })), xl, xr, yl, yr, bot(last), u);
    const dh = Math.min(dh0, yr - u * 1.35), h = P.g * .98; q.gh = h; q.start = { x: xl - u * .8, y: yl + u * .04, h }; q.end = { x: xr + u * .74, y: yr + u * .04, h: clamp(h, u * 1.3, u * 1.6) }; Object.assign(st.ding.style, { left: px(xr + u * 1.42), top: px(yr - dh * .98), height: px(dh) });
    const at = q.at === -1 ? q.start : q.over ? q.end : spot(q, q.at); if (st.go.mode !== 'leap') st.go.home = Object.assign({}, at); else Object.assign(st.go.home, at);
  }
  const spot = (q, i) => { const s = q.slots[i]; return { x: s.x + s.w / 2, y: s.y + q.t * .03, h: q.gh }; };   // Go stands on this stone
  /** Wavy blue water under every row, the green bank on the left (Go starts there) and on the right (Ding waits there). */
  function river(W, rows, xl, xr, yl, yr, bot, u) {
    const lw = u * .12, f = n => n.toFixed(1), wave = (a, b, y, amp) => { let d = 'M' + f(a) + ' ' + f(y); const n = Math.max(2, Math.round((b - a) / (u * .95))), s = (b - a) / n; for (let i = 0; i < n; i++) d += 'q' + f(s / 4) + ' ' + f(-amp) + ' ' + f(s / 2) + ' 0t' + f(s / 2) + ' 0'; return d; };
    const bank = (a, b, y, right) => { const r = u * .5, x0 = right ? a : -u, x1 = right ? W + u : b, k = right ? 1 : 0; const box = (o, p) => right ? 'M' + f(x1 + o) + ' ' + f(y + p) + 'L' + f(x0 + r + o) + ' ' + f(y - u * .05 + p) + 'Q' + f(x0 + o) + ' ' + f(y + p) + ' ' + f(x0 + u * .06 + o) + ' ' + f(y + r + p) + 'L' + f(x0 - u * .05 + o) + ' ' + f(bot + p) + 'L' + f(x1 + o) + ' ' + f(bot + p) + 'Z' : 'M' + f(x0 + o) + ' ' + f(y + u * .05 + p) + 'L' + f(x1 - r + o) + ' ' + f(y + p) + 'Q' + f(x1 + o) + ' ' + f(y + p) + ' ' + f(x1 - u * .05 + o) + ' ' + f(y + r + p) + 'L' + f(x1 + u * .06 + o) + ' ' + f(bot + p) + 'L' + f(x0 + o) + ' ' + f(bot + p) + 'Z';
      return '<path d="' + box(0, 0) + '" fill="#fff"/><path d="' + box(k ? u * .1 : -u * .1, u * .12) + '" fill="#5BC763"/><path d="' + box(0, 0) + '" fill="none" stroke="#000" stroke-width="' + f(lw) + '" stroke-linejoin="round"/>'; };
    const water = rows.map(r => { const a = xl - u * .3, b = xr + u * .3; return '<path d="' + wave(a, b, r.y + u * .09, u * .16) + 'V' + f(r.b) + 'H' + f(a) + 'Z" fill="#6BA2FF"/><path d="' + wave(a, b, r.y, u * .16) + '" fill="none" stroke="#000" stroke-width="' + f(lw) + '" stroke-linecap="round"/>'; }).join('');
    st.river.setAttribute('width', W); st.river.setAttribute('height', bot + u); st.river.innerHTML = water + bank(0, xl, yl, false) + bank(xr, 0, yr, true) + '<path d="M' + f(-u) + ' ' + f(bot) + 'H' + f(W + u) + '" stroke="#000" stroke-width="' + f(lw) + '"/>';
  }

  /* ---------- Go hops after the letters ---------- */
  function hop() {
    const q = st && st.cur; if (!q || q.hopping) return; let i = q.at + 1; while (i < q.pos && q.slots[i].fixed) i++;
    if (i < q.pos) { const far = q.at >= 0 && q.slots[i].row !== q.slots[q.at].row, behind = q.pos - i > 1; q.hopping = true; return st.go.leap(spot(q, i), far ? .42 : behind ? .15 : .27, st.u * (far ? .9 : .55), () => { if (!st || q !== st.cur) return; q.hopping = false; q.at = i; hop(); }); }
    if (q.solved && !q.over) { q.over = true; q.hopping = true; S.fx('zip'); st.go.leap(q.end, .72, st.u * 1.5, () => { if (st && q === st.cur) arrive(q); }, 1); }
  }
  function arrive(q) {
    q.hopping = false; S.bell(.2); st.ding.classList.remove('ring'); void st.ding.offsetWidth; st.ding.classList.add('ring'); S.friend(st.ding); st.go.stop();
    q.slots.forEach((s, i) => { if (s.fixed) return; s.el.style.setProperty('--n', i); s.el.classList.remove('new'); s.el.classList.add('ok', 'win'); }); c.later(() => c.say(q.item), 740); go(2500 + Math.min(1200, q.slots.length * 60));
  }

  /* ---------- the letters ---------- */
  function mark(q) { q.slots.forEach((s, i) => { if (s.space) return; const on = s.full || q.shown || i === q.pos && !s.fixed; s.el.hidden = !on; s.el.classList.toggle('next', i === q.pos && !q.busy); }); }
  function fill(q, cls) {   // the next letter is right: it's a stone now. Spaces, hyphens and full stops fill themselves in.
    const s = q.slots[q.pos]; s.full = true; s.el.textContent = s.ch; s.el.classList.add('full', 'new'); if (cls) s.el.classList.add(cls); q.pos++; q.run = 0; S.note(q.good++);
    while (q.pos < q.slots.length && q.slots[q.pos].fixed) { const f = q.slots[q.pos]; f.full = true; q.pos++; }
    if (q.pos >= q.slots.length) solved(q); mark(q); hop();
  }
  function key(k, b) {
    const q = st && st.cur; if (!q || q.busy || q.wait) return; Sfx.unlock(); const s = q.slots[q.pos];
    if (k === s.ch.toLowerCase()) { flash(b, 'yes', 260); return fill(q); }
    q.misses++; q.run++; c.sfx('wrong'); flash(b, 'no'); flash(s.el, 'sink', 520); st.go.stop(); if (q.misses >= 2) q.shown = true; mark(q); if (q.run >= 3) { q.wait = true; c.later(() => { if (st && q === st.cur) { q.wait = false; help(); } }, 520); }
  }
  /** Pop spits out the next letter: it flies to its place, and Go hops on. */
  function help() {
    const q = st && st.cur; if (!q || q.busy || q.wait) return; Sfx.unlock(); q.shown = true; q.hints++; q.wait = true; st.help.classList.add('off'); const s = q.slots[q.pos]; mark(q);
    const m = st.pop.mouth(), e = h('div', { class: 'pg-st pdg-w full ' + s.shape }, s.ch); e.style.cssText = s.el.style.cssText; e.style.setProperty('--c', '#6BA2FF'); e.style.zIndex = 8; st.root.append(e); st.pop.gulp(); S.fx('pop', .42);
    const dx = m.x - s.x - s.w / 2, dy = m.y - s.y - q.t / 2; if (e.animate) e.animate([{ transform: 'translate(' + px(dx) + ',' + px(dy) + ') scale(.1) rotate(-200deg)', easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: 'translate(' + px(dx * .4) + ',' + px(dy * .55 - st.u * 1) + ') scale(1.25) rotate(-40deg)', offset: .5, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: 'none' }], { duration: 520, fill: 'both' });
    c.later(() => { e.remove(); if (!st || q !== st.cur) return; q.wait = false; s.el.style.setProperty('--c', '#6BA2FF'); if (!q.busy) { fill(q); if (!q.busy) st.help.classList.remove('off'); } }, 520);
  }
  function solved(q) {
    q.busy = true; q.solved = true; if (st.i + 1 >= c.items.length) c.stopClock(); st.keys.classList.add('off'); st.help.classList.add('off'); st.ask.show();
    c.addScore(Math.max(10, 100 - 15 * q.misses - 25 * q.hints)); c.record(q.item, !q.misses && !q.hints, [q.misses && plural(q.misses, 'mistake'), q.hints && plural(q.hints, 'letter') + ' shown'].filter(Boolean).join(', '));
  }
  function skip() {
    const q = st && st.cur; if (!q || q.busy || q.wait) return; q.busy = true; if (st.i + 1 >= c.items.length) c.stopClock(); st.keys.classList.add('off'); st.help.classList.add('off'); st.ask.show();
    q.slots.forEach(s => { if (s.space || s.full) return; s.full = true; s.el.textContent = s.ch; s.el.classList.add('full', 'new', 'bad'); }); mark(q); c.record(q.item, false, 'skipped'); c.sfx('wrong'); c.later(() => c.say(q.item), 700); go(2900);
  }
  /** On to the next word: by itself, or with a big Next button in the place of Help! */
  function go(ms) {
    st.i++; c.advance(round, ms); const b = c.stage.querySelector('.next-btn'); if (!b) return;
    ['left', 'top', 'width', 'height'].forEach(k => { b.style[k] = st.help.style[k]; }); b.style.right = 'auto'; st.help.hidden = true;
  }
  function round() {
    if (st.cur) st.cur.slots.forEach(s => s.el && s.el.remove()); if (st.i >= c.items.length) return c.finish(); const item = c.items[st.i], text = c.word(item); c.progress(st.i + 1, c.items.length);
    const q = { item, text, pos: 0, at: -1, good: 0, misses: 0, hints: 0, run: 0, busy: false, wait: true, shown: c.g.blanks === 'always' }; let k = 0;
    q.slots = [...text.replace(/\s+/g, ' ')].map(ch => { const s = { ch, space: ch === ' ', fixed: !/[a-z]/i.test(ch) }; if (s.space) return s; s.shape = 'pdg-w' + (k % 8 + 1); s.el = h('div', { class: 'pg-st pdg-w ' + s.shape + (s.fixed ? ' fx full' : '') }, s.fixed ? ch : ''); s.el.style.setProperty('--c', S.COLS[k++ % 6]); st.root.insertBefore(s.el, st.go.el); return s; });
    while (q.pos < q.slots.length && q.slots[q.pos].fixed) q.slots[q.pos++].full = true;
    st.cur = q; st.go.mode = 'home'; st.help.hidden = false; st.help.classList.add('off'); st.keys.classList.add('off'); st.ask.set(item); layout(); mark(q); if (!st.ask.frame.hidden) S.outOfPop(st.ask.frame, st.ask.pop, st.root);
    c.later(() => { if (!st || q !== st.cur) return; q.wait = false; st.keys.classList.remove('off'); st.help.classList.remove('off'); }, 450); if (c.g.speak !== 'off') c.later(() => { if (st && q === st.cur) c.say(item); }, 620);
  }
  return {
    blurb: 'Spell the word, and Go hops across the river to Ding! Every right letter is a stepping stone.',
    usable: it => /[a-z]/i.test(norm(it.word)),
    init(ctx) {
      if (typeof HW !== 'undefined' && HW.active) { hw = true; return old.init(ctx); } hw = false;
      c = ctx; const upper = O.letterCase === 'upper', NS = 'http://www.w3.org/2000/svg'; st = { i: 0, cur: null, go: S.go(), ding: S.img('ding', 'pg-ding'), river: document.createElementNS(NS, 'svg') }; st.river.setAttribute('class', 'pg-river');
      st.keys = h('div', { class: 'pg-keys' }, ABC.map((k, i) => { const b = h('button', { type: 'button', class: 'pg-key pdg-w pdg-w' + (i % 8 + 1), onpointerdown: e => { e.preventDefault(); key(k, b); } }, upper ? k.toUpperCase() : k); return b; }));
      st.ask = S.asker(c, c.g.picture !== 'off', [S.small('Skip', skip)]); st.ask.tools.classList.add('row'); st.pop = st.ask.pop; st.help = S.button('Help!', '#6BA2FF', 3, help); st.help.classList.add('n');
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.river, st.ask.els, st.ding, st.keys, st.help, st.go.el)); c.onResize(layout); layout();
    },
    start() { if (hw) return old.start(); round(); c.loop(dt => { if (!st) return; st.pop.frame(dt); st.go.frame(dt); }); },
    destroy() { if (hw) return old.destroy(); c = null; st = null; }
  };
});

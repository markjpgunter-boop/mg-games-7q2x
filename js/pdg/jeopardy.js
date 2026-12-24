'use strict';
/* ===================== JEOPARDY BOARD, new look (24 Dec 2026): the number towers =====================
   Every category is a tower of five blocks (100 on top, 500 at the bottom, the biggest) with a creature standing on it. The towers have
   the creatures' colours, so the class can say "Blue, 300!". Tap a block: the creature jumps and stomps, the block shoots out and turns into
   the question, and what was above it falls down with a bump. Pop asks, and spits out the answers. Then Answer, and who gets the points:
   Go runs in with the block and jumps up against the team's score with it. Nobody = Pop eats the block. An empty tower = its creature
   dances and joins the line of friends. Questions, points and category sets are the same as in js/games/jeopardy.js, which the normal page
   still uses. The choices have letters (A to D). A 300 block is a picture game (GAMES: blurry, zoomed in, quick flash, hidden), chosen under More
   choices (Mark, 25 Dec): the yellow button shows a bit more, Answer shows it all. New here: Whole class (points for the class) and 15, 20 or 25 questions. No time limits, nothing happens by itself. */
PdgShow.remake('jeopardy', old => {
  let c = null, st = null, T = null; const S = PdgShow, px = x => x.toFixed(1) + 'px';
  const VALUES = [100, 200, 300, 400, 500], KINDS = ['choose3', 'choose4', 'say', 'unscramble', 'spell'], ANSWER = '#5BC763';
  /* The towers: name, colour, who can stand on it. */
  const TOWERS = [['Red', '#FF7A72', ['red', 'runner', 'shaggy', 'teeth']], ['Blue', '#6BA2FF', ['arms', 'bigeye', 'blob', 'three', 'lolly']], ['Green', '#5BC763', ['potato', 'waver', 'worm']], ['Orange', '#FF9130', ['bean', 'cyclops', 'sun']], ['Pink', '#FF74B4', ['cloud', 'kidney', 'pear', 'plank', 'tall', 'flip']]];
  const HIGH = [.88, .94, 1, 1.06, 1.12], WIDE = [.66, .74, .82, .91, 1];   // the blocks from 100 to 500: how high and how wide
  const play = (e, frames, ms, more) => e.animate && e.animate(frames, Object.assign({ duration: ms, easing: 'ease-in-out' }, more));

  /* ---------- the questions (as in js/games/jeopardy.js) ---------- */
  const chosenSets = () => ((O.game.jeopardy || {}).sets || []).map(id => APP.sets.find(s => s.id === id)).filter(s => s && validItems(s).length >= 5).slice(0, 5);
  /** The row decides the question, then it is changed to what the word can do. */
  function kindFor(it, row) {
    const vis = hasVisual(it), letters = [...norm(it.word)].filter(isLetterCh).length >= 2; let k = KINDS[row];
    if ((k === 'choose3' || k === 'choose4' || k === 'say') && !vis) k = letters ? 'unscramble' : 'read';
    if (k === 'spell' && !vis && !c.canSpeak) k = letters ? 'unscramble' : 'read'; if (k === 'unscramble' && !letters) k = vis ? 'say' : 'read'; return k;
  }
  function build() {
    const sets = c.g.cats === 'sets' ? chosenSets() : [], cats = []; const tidy = s => s.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
    if (sets.length >= 2) sets.forEach(s => { const v = shuffle(validItems(s)); cats.push({ name: tidy(s.title.split(' · ').pop()), items: v.slice(0, 5), pool: v }); });
    else { const v = shuffle(validItems(c.set)), n = v.length, C = Math.min(+c.g.qs || 5, clamp(Math.floor(n / 2), 2, 5)); for (let i = 0; i < C; i++) cats.push({ items: shuffle(VALUES.map((_, r) => v[(5 * i + r) % n])), pool: v }); }
    cats.forEach((cat, i) => {
      const [name, col, who] = TOWERS[i]; cat.name = cat.name || name; cat.col = col; cat.who = who[rnd(who.length)]; cat.wide = PDG_WIDE[cat.who];
      cat.blocks = cat.items.map((it, r) => ({ cat, r, item: Object.assign({}, it, { id: it.id + '#' + i + r }), value: VALUES[r], kind: kindFor(it, r), game: null, used: false, out: false, y: 0 }));
    });
    // the picture games for the 300 blocks: all the chosen ones before one comes back
    const on = [].concat(c.g.pics || []).filter(k => GAMES[k]), plain = [].concat(c.g.pics || []).includes('pic'); let bag = [];
    shuffle(cats.flatMap(x => x.blocks).filter(b => b.kind === 'say' && hasPic(b.item))).forEach(b => { if (!bag.length) bag = shuffle(on.concat(plain ? ['pic'] : [])); b.game = GAMES[bag.pop()] || null; });
    return cats;
  }

  /* ---------- the picture games: start(q) hides the picture, more(q) shows a bit more (false = that was the last bit), all(q) shows it all ---------- */
  const BLUR = [.08, .052, .032, .017, .008], ZOOM = [6.5, 4, 2.5, 1.6, 1], FLASH = [250, 400, 700, 1200], SQ = 4;   // how blurry, how big, how long (ms), squares in a row
  const GAMES = {
    blur: { label: 'Clearer', start(q) { q.step = 0; this.set(q, 0); }, set(q, ms) { const k = q.open ? 0 : BLUR[q.step] * st.card.at.w; q.pic.style.transition = ms ? 'filter ' + ms + 'ms, transform ' + ms + 'ms' : 'none'; q.pic.style.filter = k ? 'blur(' + k.toFixed(1) + 'px)' : 'none'; q.pic.style.transform = k ? 'scale(1.06)' : 'none'; }, more(q) { q.step++; this.set(q, 420); S.note(q.step); return q.step < BLUR.length - 1; }, all(q) { this.set(q, 200); } },
    zoom: { label: 'Zoom out', start(q) { q.step = 0; q.pic.style.transformOrigin = '50% 45%'; this.set(q, 0); spot(q.pic).then(o => { if (st && st.q === q && !q.step) q.pic.style.transformOrigin = o; }); }, set(q, ms) { q.pic.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.3,1.3,.5,1)' : 'none'; q.pic.style.transform = 'scale(' + (q.open ? 1 : ZOOM[q.step]) + ')'; }, more(q) { q.step++; this.set(q, 420); S.fx('swish', .2); return q.step < ZOOM.length - 1; }, all(q) { this.set(q, 260); } },
    flash: {
      label: 'Flash!', start(q) { q.step = 0; q.cover = h('div', { class: 'jb-cover' }, '?'); q.view.append(q.cover); },
      /** The card flips over, the picture is there for a moment, and it flips back. */
      more(q) { const flip = (on, cb) => { S.fx('flip'); play(st.card, [{ transform: 'none' }, { transform: 'scaleX(.03)' }], 90); c.later(() => { if (st.q !== q) return; if (!q.open) q.cover.hidden = on; play(st.card, [{ transform: 'scaleX(.03)' }, { transform: 'none' }], 90); if (cb) c.later(cb, 90); }, 88); }; const ms = FLASH[Math.min(q.step++, FLASH.length - 1)]; q.wait = true; flip(true, () => c.later(() => { if (st.q !== q || q.open) return; flip(false, () => { q.wait = false; }); }, ms)); return true; },
      all(q) { q.cover.hidden = true; }
    },
    tiles: {
      label: 'Pop two!', start(q) { q.tiles = Array.from({ length: SQ * SQ }, (_, i) => { const e = h('button', { type: 'button', class: 'jb-tile', style: '--c:' + S.COLS[(i * 5 + Math.floor(i / SQ) * 2) % 6], 'aria-label': 'Square ' + (i + 1), onclick: () => { if (st.busy || q.open || e.off) return; Sfx.unlock(); this.pop(q, e); if (!q.tiles.some(x => !x.off)) st.more.hidden = true; } }); return e; }); q.grid = h('div', { class: 'jb-grid', style: '--n:' + SQ }, q.tiles); q.view.append(q.grid); },
      pop(q, e, quiet) { e.off = true; if (!quiet) { S.cork(.3); st.pop.gulp(); } play(e, [{ transform: 'none' }, { transform: 'scale(1.18) rotate(' + (rnd(2) ? 8 : -8) + 'deg)', offset: .4 }, { transform: 'scale(0) rotate(40deg)' }], 200); c.later(() => { e.style.visibility = 'hidden'; }, 190); },
      more(q) { const left = shuffle(q.tiles.filter(e => !e.off)); this.pop(q, left[0]); if (left[1]) c.later(() => { if (!q.open && !left[1].off) this.pop(q, left[1]); }, 130); return left.length > 2; }, all(q) { shuffle(q.tiles.filter(e => !e.off)).forEach((e, i) => { e.off = true; c.later(() => { e.off = false; this.pop(q, e, i % 3 > 0); }, i * 22); }); }
    }
  };
  /** A good place to zoom in on: somewhere in the drawing, not in the white around it. */
  async function spot(e) {
    try {
      const im = e.querySelector('img'); if (!im) return '50% 45%'; if (!im.complete) await im.decode(); const N = 24, cv = h('canvas', { width: N, height: N }), x = cv.getContext('2d', { willReadFrequently: true }), k = Math.min(N / im.naturalWidth, N / im.naturalHeight), w = im.naturalWidth * k, hh = im.naturalHeight * k; x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.drawImage(im, (N - w) / 2, (N - hh) / 2, w, hh);
      const d = x.getImageData(0, 0, N, N).data, full = (i, j) => { const o = (j * N + i) * 4; return Math.min(d[o], d[o + 1], d[o + 2]) < 225; }, good = []; for (let j = 4; j < N - 4; j++) for (let i = 4; i < N - 4; i++) { let n = 0; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (full(i + a, j + b)) n++; if (n > 22) good.push([i, j]); }
      if (!good.length) return '50% 45%'; const [i, j] = good[rnd(good.length)]; return ((i + .5) / N * 100).toFixed(0) + '% ' + ((j + .5) / N * 100).toFixed(0) + '%';
    } catch (err) { return '50% 45%'; }
  }

  /* ---------- the towers ---------- */
  function layBoard() {
    const { W, H, su: u } = c.size(), n = st.cats.length, top = u * (T ? 1.75 : 1.3), sign = u * .86, floor = H - u * .28 - sign, col = Math.min((W - u * .7) / n, u * 4.3), x0 = (W - col * n) / 2, ch = Math.min(u * 1.9, (floor - top) * .25), unit = (floor - top - ch + u * .1 * 5) / 5;
    Object.assign(st, { u, W, H, floor, ch });
    if (T) { Object.assign(T.el.style, { left: px(u * .5), top: px(u * .3), width: px(W - u * 3.1), height: px(u * (T.n > 2 ? 1.36 : 1.1)) }); T.fit(); } Object.assign(st.finish.style, { right: px(u * .4), top: px(u * (T ? T.n > 2 ? .5 : .38 : .28)) });
    st.cats.forEach((cat, i) => {
      const mid = x0 + col * (i + .5), w = col - u * .42; cat.mid = mid; Object.assign(cat.sign.style, { left: px(mid - col / 2 + u * .12), top: px(floor), width: px(col - u * .24), height: px(sign) }); fitTo(cat.sign.firstChild, u * .52, cat.sign.clientWidth - u * .2, sign - u * .22);
      cat.blocks.forEach(b => { b.w = w * WIDE[b.r]; b.h = unit * HIGH[b.r]; Object.assign(b.el.style, { left: px(mid - b.w / 2 + b.dx * u), width: px(b.w), height: px(b.h), fontSize: px(Math.min(b.h * .74, b.w * .4)) }); });
      const h1 = Math.min(ch, w * .8 / cat.wide); cat.h = h1; Object.assign(cat.el.style, { left: px(mid - h1 * cat.wide / 2), width: px(h1 * cat.wide), height: px(h1) }); stack(cat);
    });
  }
  /** Where every block and the creature stand now. fall = they get there by falling (with a bump) or, when a block comes back, by being pushed up. */
  function stack(cat, fall) {
    let y = st.floor + st.u * .05; const go = (e, to, o, i) => {
      const from = o.y; o.y = to; e.style.top = px(to); const d = from - to; if (!fall || Math.abs(d) < 1) return;
      play(e, d < 0 ? [{ transform: 'translateY(' + px(d) + ')', easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: 'translateY(' + px(-st.u * .16) + ') rotate(' + (i % 2 ? 1.6 : -1.6) + 'deg)', offset: .7, easing: 'ease-in' }, { transform: 'scale(1.03,.95)', offset: .86 }, { transform: 'none' }] : [{ transform: 'translateY(' + px(d) + ')' }, { transform: 'translateY(' + px(-st.u * .12) + ')', offset: .7 }, { transform: 'none' }], d < 0 ? 460 : 260, { delay: i * 22, fill: 'backwards' });
    };
    const inTower = cat.blocks.filter(b => !b.out).reverse(); inTower.forEach((b, i) => { y -= b.h; go(b.el, y, b, i); y += st.u * .1; });
    go(cat.el, y - st.u * .1 - cat.h + st.u * .1, cat, inTower.length); cat.el.style.zIndex = 4;
  }
  function fitTo(e, f, w, hh) { e.style.fontSize = f + 'px'; for (let i = 0; i < 34 && (e.scrollWidth > w + 1 || e.offsetHeight > hh); i++) e.style.fontSize = (f *= .93) + 'px'; }

  /** A block is chosen: the creature jumps, stomps, and the block shoots out. */
  function choose(b) {
    if (!st || st.busy || st.q || b.used) return; Sfx.unlock(); st.busy = true; const cat = b.cat, u = st.u; S.fx('select'); S.fx('boing', .16); b.el.classList.add('pg-on');
    play(cat.el, [{ transform: 'none', easing: 'ease-out' }, { transform: 'scale(1.14,.74)', offset: .2, easing: 'cubic-bezier(.2,.6,.5,1)' }, { transform: 'translateY(' + px(-u * 1.35) + ') scale(.94,1.1) rotate(-6deg)', offset: .56, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: 'none', offset: .86 }, { transform: 'scale(1.2,.7)' }], 520, { easing: 'linear' });
    c.later(() => {
      S.fx('thump'); cat.blocks.forEach(x => { if (!x.out) play(x.el, [{ transform: 'none' }, { transform: 'scale(1.05,.86)', offset: .4 }, { transform: 'none' }], 170); });
      st.cats.forEach(o => { if (o !== cat && !o.gone) play(o.el, [{ transform: 'none' }, { transform: 'translateY(' + px(-u * .14) + ')', offset: .4 }, { transform: 'none' }], 200); });   // the ground shakes: the others hop
      c.later(() => shoot(b), 90);
    }, 470);
  }
  /** A block with its number that can fly about: a copy, so the real one can stay in the tower. */
  const flyer = (b, col) => h('div', { class: 'jb-bl jb-fly pdg-w pdg-w' + b.shape, style: '--c:' + (col || b.cat.col) }, h('b', null, b.value));
  const box = e => { const r = e.getBoundingClientRect(), g = st.root.getBoundingClientRect(); return { x: r.left - g.left + r.width / 2, y: r.top - g.top + r.height / 2, w: r.width, h: r.height }; };
  const setBox = (e, x, y, w, hh) => Object.assign(e.style, { left: px(x - w / 2), top: px(y - hh / 2), width: px(w), height: px(hh), fontSize: px(Math.min(hh * .74, w * .4)) });
  function shoot(b) {
    const u = st.u, from = box(b.el), f = flyer(b); b.out = true; b.el.classList.remove('pg-on'); b.el.style.visibility = 'hidden'; ask(b); const to = st.card.at, k = Math.min(to.h * .62 / from.h, to.w * .8 / from.w); setBox(f, from.x, from.y, from.w, from.h); st.root.append(f); S.fx('swish');
    play(f, [{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translate(' + px((to.x - from.x) * .3) + ',' + px((to.y - from.y) * .3 - u * .8) + ') scale(' + (1 + (k - 1) * .45).toFixed(2) + ') rotate(9deg)', offset: .45 }, { transform: 'translate(' + px(to.x - from.x) + ',' + px(to.y - from.y) + ') scale(' + k.toFixed(2) + ')', offset: .8 }, { transform: 'translate(' + px(to.x - from.x) + ',' + px(to.y - from.y) + ') scale(.02,' + (k * 1.05).toFixed(2) + ')' }], 520, { easing: 'linear', fill: 'forwards' });
    c.later(() => { stack(b.cat, true); c.later(() => S.fx('stamp'), 230); }, 60); c.later(() => st.board.classList.add('away'), 330);
    c.later(() => { f.remove(); S.fx('flip'); st.card.style.visibility = ''; play(st.card, [{ transform: 'scaleX(.02)' }, { transform: 'scale(1.03)', offset: .7 }, { transform: 'none' }], 230, { easing: 'ease-out' }); }, 500);
    c.later(popAsks, 640);
  }

  /* ---------- the question ---------- */
  /** Two shapes: a picture card on the left (st.wide = false), or a card over the whole width for letters and words to read. */
  function ask(b) {
    const it = b.item, w = c.word(it), k = b.kind, p = hasPic(it), cl0 = clueText(it), clue = /\p{L}/u.test(cl0 || '') ? cl0 : '', q = st.q = { b, it, w, k, p, clue, miss: false, open: false, opts: null, tiles: null }; q.wide = k === 'unscramble' || k === 'read';
    q.task = k === 'unscramble' ? 'Unscramble!' : k === 'read' ? 'Read it!' : k === 'spell' ? 'Spell it!' : S.long(w) ? k === 'say' ? 'What can you say?' : 'Which one?' : p ? 'What is it?' : 'What’s the word?';
    const same = o => c.word(o).toLowerCase() === w.toLowerCase(), pool = b.cat.pool, view = h('div', { class: 'pg-view' }); st.word = h('div', { class: 'pg-bword' }, h('span'));
    if (k === 'unscramble') {
      const parts = wordParts(w); q.right = parts; q.words = scrambleParts(parts).map(wd => ({ el: h('div', { class: 'jb-wd' }), tiles: wd.map(x => ({ ch: x.ch, fixed: x.fixed, el: h('span', { class: x.fixed ? 'jb-fx' : 'jb-lt pdg-w pdg-w' + (1 + rnd(8)), style: '--c:' + b.cat.col }, x.ch) })) })); q.words.forEach(o => o.el.append(...o.tiles.map(t => t.el)));
      view.append(h('div', { class: 'jb-lts' }, q.words.map(o => o.el)), clue ? h('div', { class: 'jb-clue' }, h('span', null, clue)) : '');
    } else if (k === 'read') view.append(h('div', { class: 'jb-text' }, h('span', null, w)));
    else if (p) { const e = pic(it); e.classList.add('pg-seen'); view.append(e); q.pic = e; q.view = view; } else if (clue) view.append(h('div', { class: 'jb-text' }, h('span', null, clue)));
    else view.append(h('button', { type: 'button', class: 'jb-hear', 'aria-label': 'Listen', onclick: () => c.say(it) }, h('img', { src: GAME_ART.sound, alt: '' })));
    if (k === 'choose3' || k === 'choose4') q.opts = shuffle([it, ...pickItems(it, pool, k === 'choose3' ? 2 : 3, c.word)]).map((o, i) => { const e = answerBtn(c.word(o), i, () => tap(e), '', 'ABCD'[i]); e.ok = same(o); e.style.visibility = 'hidden'; return e; });
    st.ans.className = 'pg-ans pg-bans'; st.ans.replaceChildren(...(q.opts || [])); st.ans.hidden = !q.opts; q.ear = c.canSpeak && !(k !== 'spell' || !p && !clue) ? S.speaker(() => c.say(it)) : null;
    st.tag = h('b', { class: 'jb-tag', style: '--tc:' + b.cat.col }, b.value); st.card.className = 'pg-bbox jb-card pdg-w pdg-w' + b.shape; st.card.style.setProperty('--c', b.cat.col); st.card.replaceChildren(h('div', { class: 'pg-bin' }, view, st.word), st.tag, q.ear || ''); st.card.hidden = false; st.card.style.visibility = 'hidden';
    show(); q.pop = false; st.pop.el.hidden = true; st.pop.say(''); q.game = b.game; if (q.game) st.more.querySelector('span').textContent = q.game.label; layQ(); if (q.game) q.game.start(q);
  }
  const answerBtn = (label, i, fn, col, letter) => { const e = h('button', { type: 'button', class: 'pg-an pdg-w pdg-w' + (i * 3 % 8 + 1), onclick: fn }, letter && h('i', { class: 'jb-l' }, letter), h('span', null, label)); e.style.setProperty('--n', i); if (col) e.style.setProperty('--c', col); return e; };
  /** Which of the buttons can be seen. */
  function show(...on) { [st.back, st.answer, st.more, st.yes, st.no].forEach(e => { const see = on.includes(e); if (see) e.classList.remove('off', 'ring'); if (see && e.hidden && e.classList.contains('pg-btn')) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } e.hidden = !see; }); }
  function layQ() {
    const q = st.q; if (!q) return; const { u, W, H } = st, top = u * (T ? T.n > 2 ? 1.95 : 1.75 : .5), end = H - u * .42, bh = u * 1.9, by = end - bh, right = W - u * .5, award = st.award, set = (e, x, y, w, hh) => Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(hh) }); let aw = u * 5, x0, cw, cx, cy, w, hh, ph, py, ax, ay, aww, ah;
    const n = st.ans.children.length, one = !award && !!q.opts && q.opts.some(e => S.long(e.textContent)), rows = one ? n : Math.ceil(n / 2); st.ans.classList.toggle('one', one); st.ans.classList.toggle('flat', q.wide); st.ans.style.gridTemplateColumns = '';
    if (q.wide) { ph = Math.min(u * 3, H * .3); hh = end - ph - u * .4 - top; w = W - u; cx = u * .5; cy = top; x0 = u * .55; py = H - u * .3; ax = x0 + ph + u * .3; if (award && T.n > 2) ax = u * .5; aww = right - ax; const cols = n === 5 ? 3 : n, rw = Math.ceil(n / Math.max(1, cols)); ah = Math.min(ph, rw * u * 1.35 + (rw - 1) * u * .28); ay = end - ah - (rw === 1 ? (ph - ah) * .4 : 0); st.ans.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))'; st.bubW = Math.min(u * 5, right - aw - u * 2.4 - (x0 + ph * .85)); }
    else {
      w = hh = Math.min(end - top, W - u * 8.5); cx = u * .55 + Math.max(0, W - w - u * 11.5) * .3; cy = top + (end - top - hh) / 2; x0 = cx + w + u * .6; cw = right - x0; aw = Math.min(aw, cw - u * 2.05); const low = award ? end : by - u * .35; ah = n ? Math.min(u * (award ? 1.35 : one ? 1.05 : 1.25) * rows + u * .28 * (rows - 1), (low - top) * (one ? .66 : .56)) : 0; ay = low - ah; ax = x0; aww = cw;
      const g = q.game && !q.open && !award ? by - u * 2.1 : 0, foot = n ? ay : g || by; if (g) set(st.more, right - aw, g, aw, u * 1.65); ph = Math.min(u * (n || g ? 3.6 : 4.8), foot - top - u * .3); py = foot - u * .22; st.bubW = right - (x0 + ph * .85);
    }
    set(st.card, cx, cy, w, hh); st.card.at = { x: cx + w / 2, y: cy + hh / 2, w, h: hh }; if (n) { set(st.ans, ax, ay, aww, ah); const l = [...st.ans.children]; l.forEach(fitAns); if (!award) { const f = Math.min(...l.map(e => parseFloat(e.lastChild.style.fontSize))); l.forEach(e => { e.lastChild.style.fontSize = px(f); }); } }
    st.pop.at(x0, py, ph); set(st.pop.bub, x0 + ph * .85, py - ph, Math.min(st.bubW, u * 7), Math.max(ph * .52, u * 1.1)); st.pop.fit();
    set(st.answer, right - aw, by, aw, bh); const yw = q.wide ? aw : Math.min(aw, cw - u * 2.95), nw = u * 2.5; set(st.yes, right - yw, by, yw, bh); set(st.no, right - yw - nw - u * .5, by, nw, bh); Object.assign(st.back.style, { left: px(right - aw - u * 2.05), top: px(by + bh - u * .92), width: px(u * 1.5) });
    fitCard(); if (q.game && q.game.set && q.step != null) q.game.set(q, 0);
  }
  function fitAns(e) { const s = e.querySelector('span'); fitTo(s, st.u * .82, s.clientWidth, e.clientHeight * .84); }
  function fitCard() {
    const q = st.q, u = st.u, v = st.card.querySelector('.pg-view'), W = v.clientWidth, H = v.clientHeight; if (q.words) { const e = v.querySelector('.jb-lts'); let t = Math.min(u * 1.9, H * .5); const hi = H * (q.clue ? .72 : .94) - u * .8; e.style.setProperty('--t', px(t)); for (let i = 0; i < 40 && (e.offsetHeight > hi || q.words.some(o => o.el.offsetWidth > W * .94)); i++) e.style.setProperty('--t', px(t *= .93)); const cl = v.querySelector('.jb-clue span'); if (cl) fitTo(cl, u * .6, W * .92, H * .24); }
    const tx = v.querySelector('.jb-text span'); if (tx) fitTo(tx, u * (q.k === 'read' ? 2 : 1.05), tx.parentNode.clientWidth, H * .84); if (q.open) fitWord();
  }
  function fitWord() { fitTo(st.word.firstChild, st.u * 1.25, st.word.clientWidth, st.u * 1.62); }
  function popAsks() {
    const q = st.q; if (!q) return; st.pop.el.hidden = false; layQ(); q.pop = true; st.pop.say(q.task); play(st.pop.el.firstChild, [{ transform: 'translateY(115%)' }, { transform: 'translateY(-9%) scale(.96,1.05)', offset: .6 }, { transform: 'scale(1.06,.92)', offset: .82 }, { transform: 'none' }], 340, { easing: 'ease-out' });
    const ready = () => { if (st.q !== q) return; st.busy = false; show(st.back, st.answer, q.game && st.more); if (q.k === 'spell' && !q.p && !q.clue) c.say(q.it); }; if (!q.opts) { S.cork(.3); return c.later(ready, 300); }
    st.ans.classList.add('dealt'); c.later(() => S.deal(q.opts, st.pop, st.root, c, 110, ready), 180);
  }
  /** The yellow button: a bit more of the picture. */
  function showMore() { const q = st && st.q; if (!q || !q.game || q.open || st.busy || q.wait) return; Sfx.unlock(); st.pop.gulp(); if (!q.game.more(q)) c.later(() => { if (st.q === q && !q.open) { st.more.hidden = true; } }, 200); }
  /** One of the answers is tapped. */
  function tap(e) { const q = st.q; if (!q || q.open || st.busy || e.disabled) return; Sfx.unlock(); if (e.ok) return reveal(true); q.miss = true; e.disabled = true; e.classList.add('bad'); c.sfx('wrong'); }
  /** The answer is shown. hit = the class tapped the right one. */
  function reveal(hit) {
    const q = st.q; if (!q || q.open || st.busy) return; Sfx.unlock(); q.open = true; st.busy = true; show(); if (q.game) q.game.all(q); let ms = 500; if (q.opts) q.opts.forEach(e => e.classList.add(e.ok ? 'good' : 'dim')); st.pop.say(''); st.pop.gulp(); const straight = hit && !q.miss && !T;
    if (q.words) ms = sortLetters(q) + 200; else if (q.k !== 'read') {
      const e = st.word.firstChild, chars = [...q.w]; st.card.classList.add('lit'); e.textContent = q.w; fitWord(); S.fx('swish', .16);
      if (q.k === 'spell' && chars.length < 16) { e.replaceChildren(...q.w.split(' ').flatMap((wd, i) => [i ? ' ' : '', h('span', { class: 'jb-w' }, [...wd].map(x => h('i', { class: 'jb-ch' }, x)))])); const l = [...e.querySelectorAll('.jb-ch')], gap = Math.min(150, 1100 / l.length); l.forEach((x, i) => { x.style.animationDelay = 200 + i * gap + 'ms'; c.later(() => S.note(i), 210 + i * gap); }); ms = 350 + l.length * gap; }
    }
    if (straight) return c.later(() => { c.say(q.it); c.later(() => give(0), 750); S.bell(.2); q.rang = true; }, 120);
    c.later(() => c.say(q.it), Math.max(S.AFTER, ms - 150)); c.later(() => { if (st.q === q) points(); }, ms + 250);
  }
  /** The letters jump to their places, one after another, and every one plays a note. */
  function sortLetters(q) {
    let n = 0; const all = q.words.flatMap(o => o.tiles).filter(t => !t.fixed).length, gap = Math.min(110, 1300 / all);
    q.words.forEach((o, wi) => { const left = o.tiles.slice(), want = q.right[wi].map(x => left.splice(left.findIndex(t => t.ch === x.ch && t.fixed === x.fixed), 1)[0]), was = o.tiles.map(t => [t, t.el.getBoundingClientRect()]); o.el.append(...want.map(t => t.el)); o.tiles = want; want.forEach(t => { t.was = was.find(x => x[0] === t)[1]; }); });
    q.words.flatMap(o => o.tiles).filter(t => !t.fixed).forEach(t => { const i = n++, r = t.el.getBoundingClientRect(), dx = t.was.left - r.left, dy = t.was.top - r.top, up = st.u * (i % 2 ? 1.1 : 1.5); play(t.el, [{ transform: 'translate(' + px(dx) + ',' + px(dy) + ')', easing: 'cubic-bezier(.2,.6,.5,1)' }, { transform: 'translate(' + px(dx * .5) + ',' + px(dy * .5 - up) + ') rotate(' + (dx > 0 ? -10 : 10) + 'deg) scale(1.08)', offset: .5, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: 'none', offset: .86 }, { transform: 'scale(1.1,.86)', offset: .93 }, { transform: 'none' }], 420, { delay: i * gap, fill: 'backwards', easing: 'linear' }); c.later(() => { S.note(i); t.el.style.setProperty('--c', ANSWER); }, i * gap + 360); }); return all * gap + 420;
  }

  /* ---------- who gets the points? ---------- */
  function points() {
    st.busy = false; if (!T) { return show(st.no, st.yes); }
    st.award = true; st.ans.className = 'pg-ans pg-bans jb-who'; st.ans.replaceChildren(...T.names.map((n, i) => answerBtn(n, i, () => give(i), T.cols[i])), answerBtn('Nobody', T.n, () => give(-1), 'transparent')); st.ans.hidden = false; st.pop.el.hidden = !!st.q.wide && T.n > 2; st.pop.say(st.q.wide ? '' : 'Who got it?'); layQ();
  }
  /** who = a team (or 0 = the class); -1 = nobody: Pop eats the block. */
  function give(who) {
    const q = st.q; if (!q || q.gone) return; Sfx.unlock(); q.gone = true; st.busy = true; const b = q.b, u = st.u, ok = who >= 0, at = Object.assign({}, st.card.at), bw = u * 3, bh = u * 1.75, col = T && ok ? T.cols[who] : b.cat.col; b.used = true; st.used++; c.record(q.it, ok); c.progress(st.used, st.total); if (st.used >= st.total) c.stopClock();
    if (ok) { if (!q.rang) S.bell(.2); S.friend(st.card, st.pals.pop()); } else S.fx('aww', .22); [...st.ans.children].forEach(e => e.classList.add('dim')); st.ans.classList.add('done'); show(); st.pop.say('');
    // the card turns back into the block
    const f = flyer(b, col), k = Math.min(at.w * .8 / bw, at.h * .7 / bh); setBox(f, at.x, at.y, bw, bh); f.style.visibility = 'hidden'; st.root.append(f); S.fx('flip'); play(st.card, [{ transform: 'none' }, { transform: 'scaleX(.02)' }], 150, { fill: 'forwards' });
    c.later(() => { st.card.hidden = true; st.card.getAnimations && st.card.getAnimations().forEach(a => a.cancel()); st.ans.hidden = true; f.style.visibility = ''; play(f, [{ transform: 'scale(.02,' + k.toFixed(2) + ')' }, { transform: 'scale(' + (k * .8).toFixed(2) + ')', offset: .45 }, { transform: 'scale(.92)', offset: .8 }, { transform: 'none' }], 260); if (ok) carry(f, at, who, b, bh); else eat(f, at, bh); }, 150);
  }
  /** Go runs in, takes the block, and jumps up against the score with it. */
  function carry(f, at, who, b, bh) {
    const { u, H, W } = st, G = st.go, y = H - u * .2, hh = u * 2.7, chip = T ? T.el.children[who] : $('#g-score'), r = box(chip), tx = clamp(r.x, u * 1.6, W - u * 1.6), ty = Math.max(0, r.y + r.h / 2 - (T ? u * .12 : 0)); play(st.pop.el.firstChild, [{ transform: 'none' }, { transform: 'scale(1.1,.8)', offset: .3 }, { transform: 'translateY(30%) scale(.1)' }], 200, { fill: 'forwards' }); c.later(() => { if (!st) return; st.pop.el.hidden = true; st.pop.el.firstChild.getAnimations && st.pop.el.firstChild.getAnimations().forEach(a => a.cancel()); }, 190); G.el.hidden = false; S.fx('run'); st.hold = null;
    G.dash({ x: -u * 1.5, y, h: hh }, { x: at.x, y, h: hh }, clamp((at.x + u * 1.5) / (u * 22), .28, .5), () => {
      if (!st) return; const p = G.pos, my = p.y - p.h * 1.02 - bh / 2 - at.y; S.fx('zip'); play(f, [{ transform: 'none' }, { transform: 'translateY(' + px(my) + ')' }], 110, { easing: 'ease-in' }); st.hold = { f, at, bh, t: 0, from: 0 };
      c.later(() => G.leap({ x: tx, y: ty + bh * .9 + u * 2.2, h: u * 2.2 }, .38, u * .35, () => {
        if (!st) return; st.hold = null; S.fx('stamp'); if (b.value === 500) S.fx('jackpot'); if (T) T.add(who, b.value); else c.addScore(b.value); play(chip, [{ transform: 'none' }, { transform: 'translateY(' + px(-u * .2) + ') scale(1.06,.8)', offset: .25 }, { transform: 'translateY(' + px(u * .1) + ') scale(.98,1.12)', offset: .55 }, { transform: 'none' }], 380);
        const plus = h('b', { class: 'pg-word jb-plus', style: 'left:' + px(tx) + ';top:' + px(ty + u * 1.5) }, '+' + b.value); st.root.append(plus); c.later(() => plus.remove(), 1100); f.remove(); c.later(done, 200);
        G.leap({ x: clamp(tx + (tx > W / 2 ? -u * 3 : u * 3), 0, W), y: H + u * 3, h: u * 2.6 }, .5, u * .4, () => { if (st) G.el.hidden = true; }, 1);
      }), 120);
    });
  }
  /** Nobody knew it: the block flies into Pop's mouth, he chews and burps. */
  function eat(f, at, bh) {
    st.pop.el.hidden = false; c.later(() => {
      const m = st.pop.mouth(), dx = m.x - at.x, dy = m.y - at.y; S.fx('zip', .22); st.pop.el.style.zIndex = 6; play(f, [{ transform: 'none' }, { transform: 'translate(' + px(dx * .5) + ',' + px(dy * .5 - st.u * 1.4) + ') rotate(160deg) scale(.7)', offset: .55 }, { transform: 'translate(' + px(dx) + ',' + px(dy) + ') rotate(330deg) scale(.12)' }], 380, { fill: 'forwards', easing: 'ease-in' });
      c.later(() => { f.remove(); S.fx('chomp'); st.pop.gulp(); st.pop.chew(true); }, 370); c.later(() => { st.pop.chew(false); st.pop.gulp(); S.fx('burp'); st.pop.say('Burp!'); }, 1050); c.later(done, 1650);
    }, 280);
  }
  /** Back to the towers. Is this tower finished? */
  function done() {
    if (!st) return; const cat = st.q.b.cat; close(); if (T) T.nextTurn(); const last = st.used >= st.total; let ms = 250;
    if (cat.blocks.every(b => b.used)) {
      cat.gone = true; ms = 1650; c.later(() => { S.fx('done', .3); play(cat.el, [{ transform: 'none' }, { transform: 'scale(1.12,.82)', offset: .1 }, { transform: 'translateY(-45%) rotate(-14deg)', offset: .28 }, { transform: 'scale(1.1,.86)', offset: .42 }, { transform: 'translateY(-45%) rotate(14deg)', offset: .6 }, { transform: 'scale(1.1,.86)', offset: .74 }, { transform: 'translateY(-60%) rotate(360deg)', offset: .92 }, { transform: 'rotate(360deg)' }], 1150); }, 250);
      c.later(() => { S.fx('zip'); S.friend(cat.el, cat.who); cat.el.style.visibility = 'hidden'; cat.star.hidden = false; play(cat.star, [{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.3) rotate(12deg)', offset: .6 }, { transform: 'none' }], 420); }, 1420);
    }
    c.later(() => { if (last) c.later(() => c.finish(), 700); else st.busy = false; }, ms);
  }
  function close() { st.q = null; st.award = false; st.card.hidden = true; st.ans.hidden = true; st.ans.replaceChildren(); st.pop.say(''); st.pop.el.hidden = true; st.pop.el.style.zIndex = ''; show(); st.board.classList.remove('away'); }
  /** The wrong block: it goes back into its tower. */
  function putBack() { const q = st.q; if (!q || q.open || st.busy) return; const b = q.b; S.fx('back'); close(); b.out = false; b.el.style.visibility = ''; stack(b.cat, true); play(b.el, [{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(1.7)', opacity: 1, offset: .3 }, { transform: 'scale(.95)', offset: .8 }, { transform: 'none' }], 300); }

  return {
    noScore: false,
    blurb: 'Say a tower and a number: “Blue, 300!” Bigger blocks are harder questions and win more points.',
    options: [{ key: 'mode', label: 'Play', choices: [['class', 'Whole class'], ['teams', 'Teams']], def: 'class' },
      { key: 'qs', label: 'Questions', choices: [['3', '15'], ['4', '20'], ['5', '25']], def: '5', show: go => go.cats !== 'sets' },
      { key: 'cats', label: 'Towers', choices: [['auto', 'These words, mixed'], ['sets', 'A word set for each tower']], def: 'auto' },
      { key: 'pics', label: 'Picture games for 300', multi: true, choices: [['blur', 'Blurry picture'], ['zoom', 'Zoomed in'], ['flash', 'Quick flash'], ['tiles', 'Hidden picture'], ['pic', 'Just the picture']], def: ['blur', 'zoom', 'flash', 'tiles'] }],
    hubExtra(set, redraw) { const e = old.hubExtra(set, redraw), n = chosenSets().length; e.textContent = 'Choose the word sets for the towers (' + (n ? n + ' chosen' : 'none yet') + ')'; return e; },
    init(ctx) {
      c = ctx; T = c.g.mode === 'teams' ? S.teams(c.teams(0, { step: 100, min: -99900 })) : null; if (c.g.cats === 'sets' && chosenSets().length < 2) toast('Choose 2 to 5 word sets first (More choices). Using these words for now.');
      st = { cats: build(), q: null, busy: true, used: 0, award: false, pop: S.host(), go: S.go(), hold: null }; st.total = st.cats.length * 5; c.items.splice(0, c.items.length, ...st.cats.flatMap(x => x.blocks.map(b => b.item)));   // the photo counts these: every block is a question of its own, also when a word comes twice
      st.go.el.hidden = true; const on = st.cats.map(x => x.who); st.pals = shuffle(S.CAST.filter(x => !on.includes(x)));
      st.cats.forEach((cat, i) => {
        cat.blocks.forEach((b, r) => { b.shape = (i * 3 + r * 5) % 8 + 1; b.dx = (Math.random() - .5) * .16; b.el = h('button', { type: 'button', class: 'jb-bl pdg-w pdg-w' + b.shape, style: '--c:' + cat.col + ';rotate:' + ((Math.random() - .5) * 2.4).toFixed(1) + 'deg', 'aria-label': cat.name + ' ' + b.value, onclick: () => choose(b) }, h('b', null, b.value)); });
        cat.el = h('div', { class: 'jb-cr' }, S.img('cast/' + cat.who)); cat.el.firstChild.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's'; cat.star = S.img('star', 'jb-star'); cat.star.hidden = true; cat.sign = h('div', { class: 'jb-sign' }, h('span', null, cat.name)); 
      });
      st.board = h('div', { class: 'jb-board' }, h('i', { class: 'jb-floor' }), st.cats.map(x => [x.sign, x.blocks.map(b => b.el), x.star, x.el])); st.card = h('div', { class: 'pg-bbox jb-card', hidden: true }); st.ans = h('div', { class: 'pg-ans pg-bans', hidden: true });
      st.answer = S.button('Answer', ANSWER, 1, () => reveal(false), 'ding'); st.yes = S.button('Right', ANSWER, 1, () => give(0), 'ding'); st.no = S.button('Wrong', '#FFD430', 5, () => give(-1)); st.no.classList.add('n'); st.more = S.button('Clearer', '#FFD430', 6, showMore); st.more.classList.add('n', 'jb-more'); st.back = S.small('Back', putBack, 'jb-back'); st.finish = S.small('Finish', () => { if (st && !st.busy) c.finish(); }, 'jb-finish'); [st.answer, st.yes, st.no, st.back, st.more].forEach(e => { e.hidden = true; });
      st.board.append(st.finish); st.pop.el.hidden = true; st.pop.say(''); c.stage.append(st.root = h('div', { class: 'pg-root jb-root' }, st.board, T && T.el, st.card, st.ans, st.pop.el, st.pop.bub, st.back, st.no, st.more, st.yes, st.answer, st.go.el));
      const lay = () => { layBoard(); st.cats.forEach(x => Object.assign(x.star.style, { left: px(x.mid - st.u * .55), top: px(st.floor - st.u * 1.15), width: px(st.u * 1.1) })); layQ(); }; c.onResize(lay); lay(); c.progress(0, st.total); if (T) T.setTurn(0);
      st.cats.forEach(cat => [...cat.blocks].reverse().map(b => b.el).concat(cat.el).forEach(e => { e.style.visibility = 'hidden'; }));
    },
    /** The towers are built: the blocks fall from the sky, and the creatures on top of them. */
    start() {
      c.loop(dt => { if (!st) return; if (!st.pop.el.hidden) st.pop.frame(dt); if (st.go.el.hidden) return; st.go.frame(dt); const o = st && st.hold, g = st && st.go.pos; if (o && g) { o.f.style.transform = 'translate(' + px(g.x - o.at.x) + ',' + px(g.y - g.h * 1.02 - o.bh / 2 - o.at.y) + ') rotate(' + (Math.sin(performance.now() / 50) * 4).toFixed(1) + 'deg)'; } });
      const rows = 5; st.cats.forEach((cat, i) => [...cat.blocks].reverse().map(b => b.el).concat(cat.el).forEach((e, r) => c.later(() => { e.style.visibility = ''; play(e, [{ transform: 'translateY(' + px(-e.offsetTop - st.u * 3) + ')', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .6 }, { transform: 'scale(1.06,.84)', offset: .72 }, { transform: 'translateY(-5%)', offset: .86 }, { transform: 'none' }], 380, { easing: 'linear' }); if (i === 0 || r === rows) c.later(() => S.fx(r < rows ? 'stamp' : 'bounce', r < rows ? .26 : .14), 225); }, 120 + r * 130 + i * (r < rows ? 26 : 70))));
      c.later(() => { st.busy = false; }, 120 + rows * 130 + st.cats.length * 70 + 420);
    },
    destroy() { c = null; st = null; T = null; }
  };
});

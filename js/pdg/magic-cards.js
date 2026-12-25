'use strict';
/* ===================== MAGIC CARDS, new look (25 Dec 2026) =====================
   Mark's real flashcard game: the class goes through the cards, and magic cards are hidden in between. It belongs to Presentation (the same big card in the
   middle, the same swipes, Pop on the left), but the cards come out of a magic hat. Go lives in it and throws them.
     Swipe left, or Again = Pop eats the card and it goes to the back of the deck.   Swipe up or down, or Got it! = the class knows it, a friend joins the line.
     Swipe right, or Undo = one step back, also to the last round.                   Tap the card = hide or show the word (Word only: the picture).
   A magic card: the hat shakes, the card flies out and opens into a scene as big as the screen (js/pdg/magic-moments.js). The green button does what it says
   (Click!, Melt!, Jump! ...) and then turns into Next. A swipe always goes on. Above the hat: the magic cards that are still hidden (?) and the ones they have found.
   Rounds: the same rule as before. The bomb ends the round; the next round has all the words and magic cards again, with the bomb closer to the front each time.
   After every round: Finish = the class photo.
   Same id, options and rules as js/games/presentation-magic.js, which the normal page still uses. This page has 15 new magic cards (EXTRAS), the normal page the first 7. */
PdgShow.remake('magic', old => {
  let c = null, st = null; const S = PdgShow, M = PdgMoments.MOMENTS, px = x => x.toFixed(1) + 'px', SIDE = 3.7, COLS = S.COLS, EXTRAS = ['freeze', 'jump', 'spin', 'clap', 'whisper', 'shout', 'robot', 'echo', 'giant', 'slow', 'act', 'rewind', 'wave', 'teacher', 'thief'], rnd = n => Math.floor(Math.random() * n), svg = PdgMoments.svg;   // SIDE: the same as in Presentation

  /* ---------- the deck: every word once, and the magic cards (the same rules as on the normal page) ---------- */
  function build() {
    const its = c.g.order === 'set' ? c.pool.filter(i => c.items.includes(i)) : shuffle(c.items.slice()), words = its.map((it, i) => ({ it, col: COLS[i % 6], n: i % 8 + 1 })), n = words.length, slots = new Map(), at1 = x => (slots.get(x) || []), full = new Map();
    // at = how many word cards come before it (1 to n): never the very first card. The emptiest place, and two cards that change the voice never in the same place, because each needs a word of its own (with very few words one stays out this round)
    const talk = m => !!M[m].voice, put = (m, lo, hi) => { lo = Math.max(1, Math.min(lo, n)); hi = Math.max(lo, Math.min(hi, n)); const busy = x => (full.get(x) || 0) + (talk(m) && at1(x).some(e => talk(e.m)) ? 99 : 0), at = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).sort((a, b) => busy(a) - busy(b))[0]; if (busy(at) > 98) return; full.set(at, (full.get(at) || 0) + 1); slots.set(at, at1(at).concat({ m })); };
    // the bomb first: round 1 near the end, then a little closer to the front each round, down to straight after the first card, then back near the end
    let bombAt = 0; if (c.g.bomb === 'end') { const prev = st.bombAt, lo = Math.ceil(n * .7); if (!prev || prev <= 1 || n < 2) bombAt = lo + rnd(n - lo + 1); else { const step = Math.max(1, Math.ceil(n * .3)), a = Math.max(1, prev - step); bombAt = a + rnd(prev - a); } } else if (c.g.bomb === 'any') bombAt = 1 + rnd(n);
    if (bombAt) { bombAt = Math.max(1, Math.min(n, bombAt)); full.set(bombAt, 1); } st.bombAt = bombAt; const before = bombAt ? Math.max(1, bombAt - 1) : n - 1;   // the other magic cards come before the bomb
    for (let k = 0; k < (+c.g.camera || 0); k++) put('camera', 1, before); some(+c.g.extras || 0).forEach(m => put(m, m === 'rewind' ? Math.min(3, before) : 1, before));   // Rewind needs three words before it
    const out = []; for (let i = 0; i <= n; i++) { at1(i).sort((a, b) => talk(a.m) - talk(b.m)).forEach(e => out.push(e)); if (i === bombAt && bombAt) out.push({ m: 'bomb' }); if (i < n) out.push(words[i]); } return out;
  }
  /** k of the new magic cards: over the rounds all of them come before one comes back. */
  function some(k) { const l = new Set(); k = Math.min(k, EXTRAS.length); while (l.size < k) l.add(PdgMoments.next('extras', EXTRAS)); return [...l]; }
  /** A word for a scene (js/pdg/magic-moments.js, face()): the last words (Rewind), and the word that comes next (the monkey runs off with it). */
  const forScene = e => ({ it: e.it, col: e.col, text: c.word(e.it), pic: hasPic(e.it) && c.g.show !== 'word' });
  function lastWords() { const l = []; for (let i = st.hist.length - 1; i >= 0 && l.length < 3; i--) { const e = st.hist[i].e; if (e && e.it && !l.some(x => x.it === e.it)) l.push(e); } return l.map(forScene); }
  function nextWord() { const e = st.deck.find((x, i) => i && (x.it || x.m === 'bomb')); return forScene(e && e.it ? e : { it: c.items[rnd(c.items.length)], col: COLS[rnd(6)] }); }
  function round() { st.deck = build(); st.all = st.deck.filter(e => e.m).length; st.found = []; st.got = 0; st.voice = null; PdgMoments.ready([...new Set(st.deck.filter(e => e.m).map(e => e.m))]); shelf(); }

  /* ---------- where everything is ---------- */
  function layout() {
    const { W, H, su: u } = c.size(), cw = Math.min(W - 2 * SIDE * u, H * 1.06), side = (W - cw) / 2, bw = Math.min(side - u * .85, u * 3.9), top = u * .4, foot = H - u * .42, lx = Math.max(u * .4 + bw / 2, side / 2 - u * .1), rx = W - lx;
    Object.assign(st, { u, W, H, cw, cx: W / 2, cy: top + (H - u * .95) / 2, chh: H - u * .95, rx });
    const at = (b, col, x, hh, f) => { b.style.cssText = '--c:' + col + ';left:' + px(x - bw / 2) + ';top:' + px(foot - hh) + ';width:' + px(bw) + ';height:' + px(hh); const e = b.querySelector('span'); let z = u * f; e.style.fontSize = px(z); for (let i = 0; i < 20 && e.offsetWidth > bw - u * .5; i++) e.style.fontSize = px(z *= .94); };
    st.bw = bw; st.fitBtn = () => { at(st.againBtn, '#FFD430', lx, u * 1.5, .85); at(st.endBtn, '#fff', lx, u * 1.5, .85); at(st.gotBtn, '#5BC763', rx, u * 1.75, 1.05); }; st.fitBtn();
    st.base = Math.min(bw * 1.06, u * 3.6); st.popX = lx; st.popY = foot - u * 1.5 + u * .06; const ew = Math.min(u * 1.9, bw * .66); st.eh = ew * .78; fat(0, true); Object.assign(st.ear.style, { left: px(lx - ew * .42), width: px(ew), height: px(st.eh) }); Object.assign(st.undoBtn.style, { left: px(lx - bw / 2), top: px(top) });
    // the hat stands on the green button; above it the magic cards of this round
    const hw = Math.min(bw * 1.02, u * 3.5), hh = hw * 460 / 560, hy = foot - u * 1.75 - hh + u * .1; Object.assign(st.hat.style, { left: px(rx - hw / 2), top: px(hy), width: px(hw), height: px(hh) }); st.hx = rx; st.hy = hy + hh * .24; st.box = { x: rx - bw / 2, y: top, w: bw, h: hy - hw * .44 - top }; slots();
    [...st.root.querySelectorAll('.pf')].forEach(place); if (st.sc) { const k = Math.min(W / st.sc.W, H / st.sc.H); st.sc.box.style.transform = k === 1 ? '' : 'translate(' + px((W - st.sc.W * k) / 2) + ',' + px((H - st.sc.H * k) / 2) + ') scale(' + k + ')'; }
  }
  function place(card) { Object.assign(card.style, { left: px(st.cx - st.cw / 2), top: px(st.cy - st.chh / 2), width: px(st.cw), height: px(st.chh) }); fit(card); }
  /** The word as big as it can be: one line for a word, two lines for a sentence under a picture; alone it may fill the card. */
  function fit(card) {
    const e = card.querySelector('.pf-w'), s = e && e.firstChild; if (!s || !e.offsetParent) return; const solo = card.classList.contains('nop'), long = S.long(s.textContent), ban = card.querySelector('.mg-ban'); if (ban) { let b = st.u * .86; ban.style.fontSize = ''; for (let i = 0; i < 20 && ban.offsetWidth > card.clientWidth - st.u * .5; i++) ban.style.fontSize = px(b *= .95); }
    const max = (card.clientHeight - (ban ? ban.offsetHeight : 0)) * (solo ? .84 : long ? .27 : .2), w = e.clientWidth + 1;
    let f = st.u * (solo ? 3 : long ? 1.15 : 1.75); s.style.fontSize = px(f); for (let i = 0; i < 40 && (s.offsetWidth > w || s.offsetHeight > max); i++) s.style.fontSize = px(f *= .94);
  }
  /** Pop's tummy: a little fatter for every card he keeps for later. */
  function fat(dt, now) { const want = 1 + .045 * Math.min(5, st.deck.filter(e => e.kept).length); st.fat = now ? want : st.fat + (want - st.fat) * Math.min(1, dt * 9); if (!now && Math.abs(want - st.fat) < .002 && st.popF === want) return; st.popF = Math.abs(want - st.fat) < .002 ? want : 0; const hh = st.base * st.fat; st.pop.at(st.popX - hh * .845 / 2, st.popY, hh); st.ear.style.top = px(st.popY - hh * 1.01 - st.eh - st.u * .36); }

  /* ---------- the hat, and the magic cards above it ---------- */
  function shelf() { const n = st.all, f = st.found; st.shelf.replaceChildren(...Array.from({ length: n }, (_, i) => h('div', { class: 'mg-slot pdg-w pdg-w' + (i * 3 % 8 + 1) + (f[i] ? ' on' : ''), style: '--c:' + (f[i] ? M[f[i]].bg : '#9B7BE0') }, f[i] ? svg(M[f[i]].sign) : h('b', null, '?')))); slots(); }
  /** As big as they can be. */
  function slots() {
    if (!st.box) return; const n = st.all, { x, y, w, h: hh } = st.box, gap = st.u * .2; let best = [0, 1]; for (let q = 1; q <= n; q++) { const r = Math.ceil(n / q), s = Math.min((w - gap * (q - 1)) / q, (hh - gap * (r - 1)) / r); if (s > best[0]) best = [s, q]; } const s = Math.min(best[0], st.u * 1.55), q = best[1], r = Math.ceil(n / q), y0 = y + (hh - s * r - gap * (r - 1)) / 2;
    [...st.shelf.children].forEach((e, i) => { const k = Math.floor(i / q), inRow = k === r - 1 ? n - k * q : q, x0 = x + (w - s * inRow - gap * (inRow - 1)) / 2; e.style.left = px(x0 + (i - k * q) * (s + gap)); e.style.top = px(y0 + k * (s + gap)); e.style.width = e.style.height = px(s); e.style.setProperty('--s', px(s)); });
  }
  const jig = (e, list, ms, ease) => { if (e.animate) e.animate(list.map(([t, o]) => o == null ? { transform: t } : { transform: t, offset: o }), { duration: ms, easing: ease || 'ease-in-out' }); };
  /** Go jumps up in the hat and throws. big = a magic card is coming. */
  function toss(big) { jig(st.hatGo, [['none'], ['translateY(-34%) rotate(-9deg)', .35], ['translateY(-30%) rotate(7deg)', .6], ['none']], big ? 620 : 380); jig(st.hat, [['none'], ['scale(1.09,.88)', .2], ['scale(.95,1.07)', .5], ['none']], 340); }

  /* ---------- the cards ---------- */
  function show(quick) {
    const e = st.deck[0]; $('#g-progress').textContent = 'Round ' + st.round; st.undoBtn.classList.toggle('off', !st.hist.length); if (!e) return scene('curtain', quick); if (e.m) return scene(e.m, quick);
    e.kept = false; buttons(false); const it = e.it, p = hasPic(it), v = st.voice && M[st.voice], card = h('div', { class: 'pg-card pf pdg-w pdg-w' + e.n, style: '--c:' + e.col }, v && h('div', { class: 'mg-ban', style: '--vb:' + v.bg }, svg(v.sign), h('span', null, v.voice)), p && pic(it, 'pf-pic'), h('div', { class: 'pf-w' }, h('span', null, c.word(it))), h('b', { class: 'pf-tag' }));
    card.classList.toggle('nop', !p || c.g.show === 'word'); card.classList.toggle('now', p && c.g.show === 'pic'); st.card = card; sign(); st.root.insertBefore(card, st.root.firstChild); place(card); hook(card, card.querySelector('.pf-tag'), false); if (!quick) out(card);
    st.deck.slice(1, 5).forEach(x => { if (x.it && x.it.image) new Image().src = x.it.image; });   // the next pictures are ready before the hat needs them
  }
  /** What Go in the hat wears or says while the class says the next word in a funny way. */
  function sign() { st.hat.dataset.v = st.voice || ''; const s = st.voice && M[st.voice].hat || ''; st.says.textContent = s; st.hat.classList.toggle('says', !!s); }
  const mouth = () => { const m = st.pop.mouth(); return [m.x - st.cx, m.y - st.cy]; }, brim = () => [st.hx - st.cx, st.hy - st.cy];
  /** The card flies out of the hat. It can be swiped at once. */
  function out(card) {
    const [x, y] = brim(); toss(false); S.fx('pop', .3); if (card.animate) card.animate([{ transform: 'translate(' + px(x) + ',' + px(y) + ') scale(.03) rotate(50deg)', easing: 'cubic-bezier(.3,.7,.6,1)' }, { transform: 'translate(' + px(x * .82) + ',' + px(y - st.u * 2.4) + ') scale(.24) rotate(16deg)', offset: .36, easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'scale(1.025) rotate(-.6deg)', offset: .84 }, { transform: 'none' }], { duration: 400 });
  }
  /** The card leaves: into Pop's mouth, or off the screen (sign: -1 = up, 1 = down; left = a magic card that was swiped to the left). d = how far it was dragged. */
  function away(card, eaten, sign, d, left) {
    const from = 'translate(' + px(d ? d.dx : 0) + ',' + px(d ? d.dy : 0) + ') rotate(' + (d ? d.dx / 30 : 0) + 'deg)', [x, y] = mouth(); card.classList.add('gone'); card.style.transform = from; if (!card.animate) return card.remove();
    const a = card.animate(eaten ? [{ transform: from, easing: 'ease-in' }, { transform: 'translate(' + px(x * .7) + ',' + px(y * .5) + ') scale(.4) rotate(-14deg)', offset: .6 }, { transform: 'translate(' + px(x) + ',' + px(y) + ') scale(.03) rotate(-50deg)' }]
      : [{ transform: from, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: left ? 'translate(' + px(-st.W * 1.15) + ',' + px(d ? d.dy * 1.4 : 0) + ') rotate(-10deg)' : 'translate(' + px(d ? d.dx * 1.4 : 0) + ',' + px(sign * st.H * 1.15) + ') rotate(' + (d ? d.dx / 25 : sign * -5) + 'deg)' }], { duration: eaten ? 270 : 260, fill: 'forwards' });
    a.onfinish = () => card.remove(); setTimeout(() => card.remove(), 420);
  }
  const wait = (fn, ms) => { const my = ++st.token; st.busy = true; c.later(() => { if (st && st.token === my) fn(); }, ms); }, free = ms => wait(() => { st.busy = false; }, ms);

  /* ---------- a magic card ---------- */
  /** What the buttons say: for a word (magic = false), or in a scene. */
  function buttons(magic) { st.againBtn.hidden = magic; st.endBtn.hidden = true; st.ear.hidden = magic || !c.canSpeak; [st.gotBtn, st.undoBtn, st.endBtn].forEach(b => b.classList.toggle('mg-top', magic)); label(magic ? 'Next' : 'Got it!', !magic); }
  function label(s, on) { const e = st.gotBtn.querySelector('span'); if (e.textContent !== s) { e.textContent = s; st.fitBtn(); if (on) jig(st.gotBtn, [['scale(.8)'], ['scale(1.12)', .5], ['none']], 300); } st.gotBtn.classList.toggle('off', !on); st.gotBtn.classList.toggle('mg-call', on && !!st.sc && st.sc.waiting()); }
  function scene(kind, quick) {
    st.card = null; const last = kind === 'bomb' || kind === 'curtain'; buttons(true);
    const K = st.sc = PdgMoments.stage({ kind, W: st.W, H: st.H, u: st.u, friends: S.friends(), words: lastWords(), coming: nextWord(), button: (s, on) => { if (st && st.sc === K) label(s, on); }, done: () => { if (!st || st.sc !== K) return; K.over = true; label(last ? 'Round ' + (st.round + 1) : 'Next', true); if (last) { st.endBtn.hidden = false; jig(st.endBtn, [['scale(.6)'], ['scale(1.1)', .5], ['none']], 300); } } });
    K.box = K.el.querySelector('.mg-in'); K.el.style.visibility = 'hidden'; st.root.append(K.el); hook(K.el, K.tag, true);
    const open = () => { if (!st || st.sc !== K) return; K.el.style.visibility = ''; if (K.el.animate) K.el.animate([{ transform: 'scale(.34) rotate(-3deg)', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'scale(1.02) rotate(.4deg)', offset: .75 }, { transform: 'none' }], { duration: 280 }); S.fx('swish', .3); K.live = true; K.play(); wait(() => { st.busy = false; }, 280); };
    st.busy = true; if (quick || kind === 'curtain') return open();
    // the hat shakes, and a purple card flies out and grows
    S.fx('magic', .3); toss(true); jig(st.hat, [['none'], ['rotate(-13deg)'], ['rotate(12deg)'], ['rotate(-11deg)'], ['rotate(9deg)'], ['scale(1.12,.84)'], ['scale(.92,1.12)'], ['none']], 460); wait(() => {
      const [x, y] = brim(), s = Math.min(st.cw, st.chh) * .56, b = h('div', { class: 'mg-back pdg-w pdg-w4', style: 'left:' + px(st.cx - s * .4) + ';top:' + px(st.cy - s / 2) + ';width:' + px(s * .8) + ';height:' + px(s) }, S.img('star')); st.root.append(b); S.fx('zip', .26, 1.1);
      if (b.animate) b.animate([{ transform: 'translate(' + px(x) + ',' + px(y) + ') scale(.04)', easing: 'cubic-bezier(.3,.7,.6,1)' }, { transform: 'translate(' + px(x * .8) + ',' + px(y - st.u * 2.2) + ') scale(.4) scaleX(-1) rotate(20deg)', offset: .35 }, { transform: 'scale(.9) scaleX(.1)', offset: .7 }, { transform: 'none' }], { duration: 430, fill: 'both' }); wait(() => { open(); b.remove(); }, 450);
    }, 330);
  }
  /** The green button in a scene: do what it says, or go on. */
  function main() { if (!st.sc) return got(); if (st.busy) return; if (st.sc.press()) return; if (st.sc.over) next(-1); }
  /** On to the next card. sign 0 = to the left. */
  function next(sign, d) {
    const K = st.sc; if (!K || st.busy) return; const e = st.deck[0] || null; st.sc = null; away(K.el, false, sign || -1, d, !sign); S.fx('swish');
    if (!e || e.m === 'bomb') { st.hist.push({ k: 'round', e, voice: st.voice, deck: st.deck.slice(1), found: st.found, all: st.all, got: st.got, round: st.round, bombAt: st.bombAt }); st.round++; return wait(fresh, 300); }   // the bomb ends the round
    st.deck.shift(); st.hist.push({ k: 'magic', e, voice: st.voice }); st.voice = M[e.m].voice ? e.m : st.voice; st.found.push(e.m); wait(() => { const s = st.shelf.children[st.found.length - 1]; shelf(); const n = st.shelf.children[st.found.length - 1]; if (s && n) { jig(n, [['scaleX(.05) scale(1.3)'], ['scale(1.35) rotate(-6deg)', .5], ['none']], 380); S.fx('place'); } show(); if (!st.sc) free(200); }, 230);
  }
  /** A new round: all the magic cards jump back into the hat. */
  function fresh() {
    buttons(false); st.againBtn.classList.add('off'); st.ear.hidden = true; label('Got it!', false); $('#g-progress').textContent = 'Round ' + st.round; round(); sign(); const w = h('b', { class: 'mg-round' }, 'Round ' + st.round); st.root.append(w); c.later(() => w.remove(), 1250); S.fx('open');
    [...st.shelf.children].forEach((e, i) => { if (e.animate) e.animate([{ transform: 'translate(0,' + px(st.hy - e.offsetTop) + ') scale(.1)' }, { transform: 'scale(1.15) rotate(-5deg)', offset: .7 }, { transform: 'none' }], { duration: 420, delay: 180 + i * 90, fill: 'backwards', easing: 'ease-out' }); c.later(() => S.fx('hop', .14, 1 + i * .12), 200 + i * 90); }); c.later(() => { if (st) toss(true); }, 700);
    wait(() => { st.againBtn.classList.remove('off'); show(); if (!st.sc) free(250); }, 1150);
  }

  /* ---------- the words ---------- */
  function again(d) {
    if (!st || st.busy) return; if (st.sc) return next(0, d); const e = st.deck.shift(); if (!e) return; st.hist.push({ k: 'again', e, voice: st.voice }); st.voice = null; st.deck.push(e); st.again.set(e.it.id, (st.again.get(e.it.id) || 0) + 1); const alone = st.deck.length === 1;
    st.pop.chew(false); away(st.card, true, 0, d); c.later(() => { if (!st) return; S.fx('chomp', .3); st.pop.gulp(); e.kept = !alone; }, 200); wait(() => { show(); if (!st.sc) free(200); }, alone ? 560 : 400);
  }
  function got(sign, d) {
    if (!st || st.busy) return; if (st.sc) return next(sign || -1, d); const e = st.deck.shift(); if (!e) return; const more = S.friends().length < 30; st.hist.push({ k: 'known', e, voice: st.voice, more }); st.voice = null; st.known.push(e.it);
    if (more) S.friend(st.card); away(st.card, false, sign || -1, d); S.note(st.got++); wait(() => { show(); if (!st.sc) free(200); }, 150);
  }
  function undo() {
    if (!st || st.busy) return; const last = st.hist.pop(); if (!last) return; const e = last.e; S.fx('back'); st.pop.chew(false); if (st.sc) { st.sc.el.remove(); st.sc = null; } else if (st.card) st.card.remove();
    if (last.k === 'again') { st.deck.splice(st.deck.lastIndexOf(e), 1); const n = st.again.get(e.it.id) - 1; if (n > 0) st.again.set(e.it.id, n); else st.again.delete(e.it.id); } else if (last.k === 'known') { st.known.splice(st.known.lastIndexOf(e.it), 1); st.got--; if (last.more) S.unfriend(); } else if (last.k === 'magic') st.found.pop();
    else Object.assign(st, { deck: last.deck, round: last.round, bombAt: last.bombAt, found: last.found, all: last.all, got: last.got });   // back to the end of the last round
    st.voice = last.voice; if (e) { e.kept = false; st.deck.unshift(e); } shelf(); show(true); layout(); if (st.sc) return; const [x, y] = mouth(), k = last.k === 'again'; if (st.card.animate) st.card.animate([{ transform: k ? 'translate(' + px(x) + ',' + px(y) + ') scale(.03)' : 'translate(0,' + px(-st.H) + ')' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); free(260);
  }
  /** Tap: hide or show the word. With "Word only": the picture. */
  function flip() { const e = st.deck[0]; if (!e || !e.it || !st.card || !hasPic(e.it)) return; S.fx('flip', .3); st.card.classList.toggle(c.g.show === 'word' ? 'nop' : 'now'); fit(st.card); }
  /** Finish: everybody in the class photo. */
  function finish() { if (!st || st.busy) return; st.busy = true; new Map(st.known.map(it => [it.id, it])).forEach(it => { const a = st.again.get(it.id) || 0; c.record(it, true, a ? 'again ' + plural(a, 'time') : ''); }); c.finish(); }
  /* swiping: the same way and the same distance as in Presentation. A magic card has only Next and Undo; a tap on it does what the green button says. */
  function hook(card, tag, magic) {
    let d = null; const dirOf = (x, y) => Math.abs(x) >= Math.abs(y) ? (x < 0 ? 'l' : 'r') : (y < 0 ? 'u' : 'd'), far = () => Math.max(50, st.cw * .2), mine = () => magic ? st.sc && st.sc.el === card : card === st.card;
    card.addEventListener('pointerdown', ev => { if (st.busy || d || !mine()) return; if (!magic && card.getAnimations) card.getAnimations().forEach(a => a.finish()); d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0 }; try { card.setPointerCapture(ev.pointerId); } catch (err) { /* ignore */ } card.style.transition = ''; });
    card.addEventListener('pointermove', ev => {
      if (!d || ev.pointerId !== d.id) return; d.dx = ev.clientX - d.x; d.dy = ev.clientY - d.y; const dist = Math.hypot(d.dx, d.dy), dir = dirOf(d.dx, d.dy); if (magic && dist < 12) return;
      card.style.transform = 'translate(' + d.dx + 'px,' + d.dy + 'px) rotate(' + d.dx / (magic ? 60 : 30) + 'deg)'; tag.className = 'pf-tag ' + dir; tag.textContent = dir === 'r' ? 'Undo' : magic ? 'Next' : dir === 'l' ? 'Again' : 'Got it!'; tag.style.opacity = dist < 12 ? 0 : Math.min(1, dist / far()); if (!magic) st.pop.chew(dir === 'l' && dist > 20);
    });
    const end = ev => {
      if (!d || ev.pointerId !== d.id) return; const g = d, dist = Math.hypot(g.dx, g.dy), dir = dirOf(g.dx, g.dy); d = null; tag.style.opacity = 0; if (!st) return; st.pop.chew(false); if (!mine()) return;
      if (ev.type !== 'pointercancel' && dist >= far() && (dir !== 'r' || st.hist.length)) { if (dir === 'r') undo(); else if (dir === 'l') again(g); else got(dir === 'd' ? 1 : -1, g); if (!mine() || card.classList.contains('gone')) return; }
      card.style.transition = 'transform .2s ease-out'; card.style.transform = ''; if (ev.type !== 'pointercancel' && dist < 12) { if (magic) st.sc.press(); else flip(); }
    };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  }
  function onKey(ev) {
    if (!st || ev.metaKey || ev.ctrlKey || ev.altKey) return; const k = ev.key;
    if (k === 'ArrowLeft') again(); else if (k === 'ArrowUp' || k === 'ArrowDown') got(k === 'ArrowDown' ? 1 : -1); else if (k === 'ArrowRight') undo(); else if (k === ' ' || k === 'Enter') { if (!st.sc) flip(); else if (!st.busy) st.sc.press(); } else return; ev.preventDefault();
  }
  return {
    options: old.options.map(o => o.key === 'extras' ? Object.assign({}, o, { choices: [[0, 'Off'], [2, '2'], [4, '4'], [7, '7'], [15, 'All 15']] }) : o),   // the normal page has only the first seven
    blurb: 'Flashcards, and magic cards are hidden between them. Camera: strike a pose! Bomb: 5, 4, 3, 2, 1, get down! The bomb ends the round and comes a little sooner each round. Swipe up or down: they know it. Swipe left: Pop eats the card and it comes back later. Swipe right: undo.',
    init(ctx) {
      c = ctx; st = { pop: S.host(), token: 0, busy: true, fat: 1, deck: [], known: [], hist: [], again: new Map(), found: [], all: 0, got: 0, round: 1, bombAt: 0, voice: null, sc: null, card: null, u: c.size().su };
      st.againBtn = S.button('Again', '#FFD430', 5, () => again()); st.endBtn = S.button('Finish', '#fff', 7, finish); st.gotBtn = S.button('Got it!', '#5BC763', 1, main); [st.againBtn, st.endBtn, st.gotBtn].forEach(b => b.classList.add('n', 'pf-b')); st.endBtn.hidden = true; st.undoBtn = S.small('Undo', undo, 'pf-undo off');
      st.ear = h('button', { type: 'button', class: 'pg-ear pf-ear', 'aria-label': 'Listen', onclick: () => { const e = !st.sc && st.deck[0]; if (e && e.it) { st.pop.gulp(); c.say(e.it); } } }, h('img', { src: GAME_ART.sound, alt: '' })); st.ear.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 14 34 6 48C30 42 46 26 52 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>'); st.ear.hidden = !c.canSpeak;
      st.hatGo = h('div', { class: 'mg-hatgo' }, S.img('go'), h('i', { class: 'mg-hr' }, svg('robot-head'))); st.hat = h('div', { class: 'mg-hat' }, svg('hat-back'), h('div', { class: 'mg-peek' }, st.hatGo), svg('hat-front'), h('i', { class: 'mg-hs' }, svg('megaphone')), st.says = h('b', { class: 'mg-hw' })); st.shelf = h('div', { class: 'mg-shelf' });
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.againBtn, st.endBtn, st.gotBtn, st.undoBtn, st.pop.el, st.ear, st.shelf, st.hat)); round(); c.onResize(layout); layout(); document.addEventListener('keydown', onKey);
    },
    start() { c.loop(dt => { if (!st) return; fat(dt); st.pop.frame(dt); if (st.sc && st.sc.live) st.sc.frame(Math.min(dt, .05)); }); wait(() => { show(); if (!st.sc) free(200); }, 250); },
    destroy() { document.removeEventListener('keydown', onKey); c = null; st = null; }
  };
});

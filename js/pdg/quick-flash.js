'use strict';
/* ===================== QUICK FLASH, new look (24 Dec 2026; a real flash since the afternoon) =====================
   A big card stands on the screen, face down. Go! = Go jumps and flips it: the picture flashes. He stays in
   the air, flips it back, and only then comes down. The card never
   moves across the screen (Mark: "it flashes on screen and it goes"). The class shouts what it was. Again = one more
   flash. Pop! = Pop spits the picture out, big, with the word. Then Ding! = right (a new friend joins the line) or Next.
   Same id and options as js/games/quick-flash.js, which the normal page still uses, plus "Super fast". */
PdgShow.remake('flash', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px';
  const kind = it => { const s = c.g.show; return !hasPic(it) ? 'word' : s === 'mix' ? (Math.random() < .5 ? 'pic' : 'word') : s; };
  function layout() {
    const { W, H, su: u } = c.size(), bw = clamp(W * .33, u * 4.9, u * 5.9), bh = u * 2.2, bx = W - bw - u * .45, by = H - u * .42 - bh, ph = Math.min(u * 4.3, by - u * 2), right = bx - u * .8; st.u = u;
    [st.goBtn, st.popBtn, st.dingBtn].forEach((b, i) => { b.style.cssText = '--c:' + ['#5BC763', '#6BA2FF', '#FFD430'][i] + ';left:' + px(bx) + ';top:' + px(by) + ';width:' + px(bw) + ';height:' + px(bh); });
    st.pop.at(bx + (bw - ph * .845) / 2, by + u * .06, ph); Object.assign(st.pop.bub.style, { left: px(bx - u * .1), top: px(u * .4), width: px(bw + u * .2), height: px(Math.min(u * 1.75, by - ph - u * .75)) }); st.pop.fit();
    const goW = u * 2.75, room = Math.min(st.pop.x - u * .2, bx - u * .35) - goW - u * .25; st.cs = Math.min(room, H - u * 1.1); const x = goW + u * .25 + (room - st.cs) / 2, y = (H - st.cs) / 2;
    Object.assign(st.held.style, { left: px(x), top: px(y), width: px(st.cs), height: px(st.cs) }); fitWord();
    st.go.home = { x: x - u * 1.35, y: Math.min(H - u * .25, y + st.cs), h: u * 2.9 }; Object.assign(st.again.style, { left: px(Math.max(u * .3, x - u * 2.65)), top: px(st.go.home.y - u * 4.6), width: px(u * 2.4) });
    st.card.style.cssText = '--c:' + st.col + ';left:' + px(u * .45) + ';top:' + px(u * .5) + ';width:' + px(right - u * .45) + ';height:' + px(H - u * 1.05); S.fit(st.card);
  }
  function fitWord() { const e = st.held.querySelector('.pg-hw'); if (!e) return; let f = st.cs * .3; e.style.fontSize = f + 'px'; for (let i = 0; i < 30 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > st.cs * .8); i++) e.style.fontSize = (f *= .92) + 'px'; }
  /** The picture is always there, under the cover: so it is ready at once, even for the fastest flash. */
  function newCard() { const { it, k } = st.cur; st.held.classList.remove('up'); st.held.replaceChildren(k === 'pic' ? pic(it) : h('span', { class: 'pg-hw' }, c.word(it)), h('div', { class: 'pg-cv' }, '?')); st.held.hidden = false; fitWord(); }
  const main = b => { [st.goBtn, st.popBtn, st.dingBtn].forEach(x => { x.hidden = x !== b; x.classList.remove('off', 'in', 'ring'); }); void b.offsetWidth; b.classList.add('in'); };
  function round() {
    if (st.i >= c.items.length) return c.finish(); const it = c.items[st.i]; st.cur = { it, k: kind(it), runs: 0 }; st.col = S.COLS[st.i % 6]; c.progress(st.i + 1, c.items.length); st.busy = true; main(st.goBtn); st.goBtn.classList.add('off'); st.again.hidden = true;
    st.pop.say(''); newCard(); S.deal([st.held], st.pop, st.root, c, 0, () => { st.busy = false; st.goBtn.classList.remove('off'); st.pop.say('Watch!'); }, true);
  }
  /** Turn the card over, very fast (a tenth of a second). */
  function flip(up, cb) {
    const e = st.held; if (e.animate) e.animate([{ transform: 'none' }, { transform: 'scaleX(.02) skewY(-3deg)' }], { duration: 45, easing: 'ease-in' });
    c.later(() => { e.classList.toggle('up', up); if (e.animate) e.animate([{ transform: 'scaleX(.02) skewY(3deg)' }, { transform: 'none' }], { duration: 45, easing: 'ease-out' }); c.later(cb, 45); }, 42);
  }
  function run() {
    if (!st || st.busy) return; st.busy = true; Sfx.unlock(); st.cur.runs++; [st.goBtn, st.popBtn].forEach(b => b.classList.add('off')); st.again.hidden = true; st.pop.say(''); S.fx('zip', .28); st.go.hop();
    c.later(() => { S.fx('flash'); flip(true, () => c.later(() => { st.go.drop(); S.fx('flash', .26, 1.2); flip(false, () => c.later(() => { st.busy = false; main(st.popBtn); st.again.hidden = false; st.pop.say('What was it?'); }, 300)); }, Math.max(60, (+c.g.speed || 300) - 70))); }, 340);   // 340 = he is at the top of his hop; 70 = the time the card needs to turn
  }
  function show() {
    if (!st || st.busy || !st.cur) return; st.busy = true; const it = st.cur.it, p = hasPic(it), w = c.word(it); st.again.hidden = true; st.pop.say('');
    st.card.replaceChildren(...[p && pic(it, 'pg-pic'), h('div', { class: 'pg-w' + (p ? '' : ' solo') }, w), norm(it.clue) && h('div', { class: 'pg-clue' }, norm(it.clue)), h('div', { class: 'pg-row' }, c.canSpeak && S.speaker(() => c.say(it)), S.small('Next', () => close(false), 'pg-next'))].filter(Boolean));
    st.card.hidden = false; st.held.hidden = true; layout(); S.outOfPop(st.card, st.pop, st.root); main(st.dingBtn); c.later(() => c.say(it), S.AFTER); st.open = true;
  }
  function close(right) {
    if (!st || !st.open) return; st.open = false; const { it, runs } = st.cur; st.i++; if (st.i >= c.items.length) c.stopClock(); st.dingBtn.classList.add('off'); c.record(it, right, runs > 1 ? 'flashed ' + runs + ' times' : '');
    if (right) { S.bell(.2); st.dingBtn.classList.add('ring'); S.friend(st.dingBtn.querySelector('img')); }
    c.later(() => { st.card.classList.add('bye'); c.later(() => { st.card.hidden = true; st.card.classList.remove('bye'); round(); }, 220); }, right ? 900 : 0);
  }
  return {
    blurb: 'Go flips the card: a picture flashes, and it’s gone! What was it? Shout it out! Then Pop spits it out.',
    options: old.options.map(o => o.key === 'speed' ? Object.assign({}, o, { choices: [[150, 'Super fast'], ...o.choices], def: 300 }) : o),
    init(ctx) {
      c = ctx; st = { i: 0, busy: true, col: S.COLS[0], pop: S.host(), go: S.go(), cur: null };
      st.goBtn = S.button('Go!', '#5BC763', 1, run); st.popBtn = S.button('Pop!', '#6BA2FF', 3, show); st.dingBtn = S.button('Ding!', '#FFD430', 5, () => close(true), 'ding'); [st.goBtn, st.popBtn].forEach(b => b.classList.add('n'));
      st.held = h('div', { class: 'pg-held', hidden: true }); st.card = h('div', { class: 'pg-card pdg-w pdg-w3', hidden: true }); st.again = S.small('Again', run, 'pg-again'); st.again.hidden = true;
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.pop.el, st.pop.bub, st.goBtn, st.popBtn, st.dingBtn, st.held, st.go.el, st.again, st.card)); st.go.el.classList.add('low'); st.pop.say(''); c.onResize(layout); layout();
    },
    start() { round(); c.loop(dt => { if (!st) return; st.pop.frame(dt); st.go.frame(dt); }); },
    destroy() { c = null; st = null; }
  };
});

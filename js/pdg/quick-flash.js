'use strict';
/* ===================== QUICK FLASH, new look (24 Dec 2026) =====================
   Go! = Go runs across the screen with the picture over his head and throws it into Pop's mouth. The class shouts what
   it was. Again = Pop gives the card back and Go runs once more. Pop! = Pop spits it out, big, with the word.
   Then Ding! = right (a new friend joins the line) or Next.
   Same id and options as js/games/quick-flash.js, which the normal page still uses. */
PdgShow.remake('flash', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px';
  const SEEN = { 300: .42, 600: .75, 1000: 1.25, 2000: 2.3 };   // how many seconds the class sees the picture while he runs
  const kind = it => { const s = c.g.show; return !hasPic(it) ? 'word' : s === 'mix' ? (Math.random() < .5 ? 'pic' : 'word') : s; };
  function layout() {
    const { W, H, su: u } = c.size(), bw = clamp(W * .33, u * 4.9, u * 5.9), bh = u * 2.2, bx = W - bw - u * .45, by = H - u * .42 - bh, ph = Math.min(u * 4.6, by - u * .15), goH = u * 2.8; st.u = u;
    [st.goBtn, st.popBtn, st.dingBtn].forEach((b, i) => { b.style.cssText = '--c:' + ['#5BC763', '#6BA2FF', '#FFD430'][i] + ';left:' + px(bx) + ';top:' + px(by) + ';width:' + px(bw) + ';height:' + px(bh); });
    st.pop.at(bx + (bw - ph * .845) / 2, by + u * .06, ph); st.left = st.pop.x - u * .15; const right = bx - u * .8;   // the free part of the screen: left of Pop, and left of Ding
    st.cs = Math.min(H - u * .9 - goH, st.left * .62, u * 6); st.spot = { x: u * .35 + st.cs * .5, y: H - u * .25, h: goH }; if (st.go.mode === 'home') st.go.home = st.spot;
    st.held.style.width = st.held.style.height = px(st.cs); fitWord(st.held.querySelector('.pg-hw'), st.cs * .86, st.cs * .8, st.cs * .3);
    st.ask.style.cssText = 'left:' + px(st.spot.x + st.cs * .1) + ';top:' + px(u * .6) + ';width:' + px(st.left - st.spot.x - st.cs * .1) + ';height:' + px(H - u * 1.1);
    st.card.style.cssText = '--c:' + st.col + ';left:' + px(u * .45) + ';top:' + px(u * .5) + ';width:' + px(right - u * .45) + ';height:' + px(H - u * 1.05); S.fit(st.card);
  }
  function fitWord(e, w, hh, f) { if (!e) return; e.style.fontSize = f + 'px'; for (let i = 0; i < 26 && (e.scrollWidth > w || e.offsetHeight > hh); i++) e.style.fontSize = (f *= .92) + 'px'; }
  /** The card over Go's head: face up or face down. k = 0 on his hands, 1 = in Pop's mouth. */
  function face(up) { const { it, k } = st.cur; st.held.classList.toggle('up', up); st.held.replaceChildren(!up ? h('b', null, '?') : k === 'pic' ? pic(it) : h('span', { class: 'pg-hw' }, c.word(it))); fitWord(st.held.querySelector('.pg-hw'), st.cs * .86, st.cs * .8, st.cs * .3); }
  const main = b => { [st.goBtn, st.popBtn, st.dingBtn].forEach(x => { x.hidden = x !== b; x.classList.remove('off', 'in', 'ring'); }); if (b) { void b.offsetWidth; b.classList.add('in'); } };
  /** Pop gives the card to Go. */
  function give(cb) { if (st.go.mode !== 'home') return c.later(() => give(cb), 60); face(false); st.k = 1; st.kT = 0; st.held.hidden = false; st.pop.gulp(); st.pop.chew(false); S.cork(.2); c.later(cb, 420); }
  function round() {
    if (st.i >= c.items.length) return c.finish(); const it = c.items[st.i]; st.cur = { it, k: kind(it), runs: 0 }; st.col = S.COLS[st.i % 6]; c.progress(st.i + 1, c.items.length); st.busy = true; main(st.goBtn); st.goBtn.classList.add('off'); st.ask.hidden = true;
    give(() => { st.busy = false; st.goBtn.classList.remove('off'); });
  }
  function run() {
    if (!st || st.busy) return; st.busy = true; Sfx.unlock(); const first = !st.cur.runs++; st.goBtn.classList.add('off'); st.popBtn.classList.add('off'); st.ask.hidden = true;
    const off = () => {
      const { W } = c.size(), u = st.u, { y, h } = st.spot, at = x => ({ x, y, h }), x1 = st.left - st.cs * .42; S.voice('go'); face(true);
      st.go.dash(st.spot, at(x1), SEEN[+c.g.speed] || .75, () => { st.at = at(x1); st.thrown = true; st.kT = 1; st.go.dash(at(x1), at(W + u * 2.5), (W + u * 2.5 - x1) / (u * 15), () => st.go.dash(at(-u * 2), st.spot, .45)); });
    };
    if (first) off(); else give(() => c.later(off, 250));
  }
  function swallowed() { st.held.hidden = true; st.pop.gulp(); st.pop.chew(true); c.sfx('place'); c.later(() => { st.busy = false; main(st.popBtn); st.ask.hidden = false; }, 260); }
  function show() {
    if (!st || st.busy || !st.cur) return; st.busy = true; const it = st.cur.it, p = hasPic(it), w = c.word(it); st.ask.hidden = true; st.pop.chew(false);
    st.card.replaceChildren(...[p && pic(it, 'pg-pic'), h('div', { class: 'pg-w' + (p ? '' : ' solo') }, w), norm(it.clue) && h('div', { class: 'pg-clue' }, norm(it.clue)), h('div', { class: 'pg-row' }, c.canSpeak && S.speaker(() => c.say(it)), S.small('Next', () => close(false), 'pg-next'))].filter(Boolean));
    st.card.hidden = false; layout(); S.outOfPop(st.card, st.pop, st.root); main(st.dingBtn); c.later(() => c.say(it), S.AFTER); st.open = true;
  }
  function close(right) {
    if (!st || !st.open) return; st.open = false; const { it, runs } = st.cur; st.i++; if (st.i >= c.items.length) c.stopClock(); st.dingBtn.classList.add('off'); c.record(it, right, runs > 1 ? 'flashed ' + runs + ' times' : '');
    if (right) { S.bell(.2); st.dingBtn.classList.add('ring'); S.friend(st.dingBtn.querySelector('img')); }
    c.later(() => { st.card.classList.add('bye'); c.later(() => { st.card.hidden = true; st.card.classList.remove('bye'); round(); }, 220); }, right ? 900 : 0);
  }
  return {
    blurb: 'Go runs past with a picture. What was it? Shout it out! Then Pop spits it out.',
    init(ctx) {
      c = ctx; st = { i: 0, busy: true, k: 1, kT: 0, col: S.COLS[0], pop: S.host(), go: S.go(), cur: null };
      st.goBtn = S.button('Go!', '#5BC763', 1, run); st.popBtn = S.button('Pop!', '#6BA2FF', 3, show); st.dingBtn = S.button('Ding!', '#FFD430', 5, () => close(true), 'ding'); [st.goBtn, st.popBtn].forEach(b => b.classList.add('n'));
      st.held = h('div', { class: 'pg-held', hidden: true }); st.card = h('div', { class: 'pg-card pdg-w pdg-w3', hidden: true }); st.ask = h('div', { class: 'pg-ask', hidden: true }, h('h2', null, 'What was it?'), S.small('Again', run, 'pg-again'));
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.pop.el, st.goBtn, st.popBtn, st.dingBtn, st.ask, st.go.el, st.held, st.card)); st.go.el.classList.add('low'); c.onResize(layout); layout(); st.go.home = st.spot;
    },
    start() {
      round();
      c.loop(dt => {
        if (!st) return; st.pop.frame(dt); st.go.frame(dt); if (st.held.hidden || !st.go.pos) return;
        const g = st.go.pos;
        st.k += clamp(st.kT - st.k, -dt / .34, dt / .2); const e = st.k * st.k * (3 - 2 * st.k), m = st.pop.mouth(), from = st.thrown ? st.at : g, hx = from.x, hy = from.y - g.h * .97 - st.cs / 2;
        st.held.style.transform = 'translate(' + px(hx + (m.x - hx) * e - st.cs / 2) + ',' + px(hy + (m.y - hy) * e - Math.sin(e * Math.PI) * st.u * .5 - st.cs / 2) + ') rotate(' + (e * 60 + (st.go.mode === 'dash' ? Math.sin(performance.now() / 45) * 1.5 : -2)).toFixed(1) + 'deg) scale(' + (1 - e * .95).toFixed(3) + ')';
        if (st.kT === 1 && st.k >= 1) { st.kT = 0; st.thrown = false; swallowed(); }
      });
    },
    destroy() { c = null; st = null; }
  };
});

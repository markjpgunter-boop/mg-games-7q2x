'use strict';
/* ===================== SPIN THE WHEEL, new look (24 Dec 2026, Mark's idea) =====================
   Press Go!: Go jumps off the button, lands on top of the wheel and runs, so the wheel turns under him. Pop holds the
   pointer; when the wheel stops, the picture pops out of his mouth. The class says it, you press Ding!, and a new
   friend joins the line. "Next" goes on without a Ding. When every word is done: the class photo.
   Same id and options as js/games/spin-the-wheel.js, which the normal page still uses. */
PdgShow.remake('wheel', old => {
  let c = null, st = null; const S = PdgShow;
  const show = it => { let m = c.g.show; if (m === 'both' && st.left.length > 24) m = 'pictures'; const p = hasPic(it); return { pic: p && m !== 'words', text: !p || m === 'words' || m === 'both' && !S.long(c.word(it)) }; };   // a whole sentence would be too small to read on the wheel
  function layout() {
    const { W, H, su: u } = c.size(), D = Math.min(H - u * .5, W - u * 6.65), right = u * .35 + D, w = st.wheel;
    st.goH = u * 1.75; const head = st.goH + u * .16, col = right + u * .75, bw = Math.min(u * 6.4, W - col - u * .4), bx = col + (W - u * .4 - col - bw) / 2, bh = u * 2.2, by = H - u * .42 - bh;
    w.layout(D, right, H - (H - D) / 2, head, Math.min(u * 4.2, (by - u * .1) - (H / 2) + u * 2.6));
    [st.goBtn, st.dingBtn].forEach(b => { b.style.cssText = '--c:' + (b === st.goBtn ? '#5BC763' : '#FFD430') + ';left:' + bx + 'px;top:' + by + 'px;width:' + bw + 'px;height:' + bh + 'px'; });
    st.go.home = { x: bx + u * .75, y: by + bh - u * .02, h: u * 2.55 }; st.go.top = () => w.crown(st.goH);
    const top = H - (H - D) / 2 - w.D * w.kRide;   // the card's top edge is where Go stands
    st.card.style.cssText = '--c:' + (st.col || '#fff') + ';left:' + u * .35 + 'px;top:' + (top - 4) + 'px;width:' + (right - u * .35) + 'px;height:' + (H - top - u * .4) + 'px'; S.fit(st.card);
  }
  function info() { const n = st.left.length; c.progress(c.g.remove === 'on' ? st.all.length - n : st.n, c.g.remove === 'on' ? st.all.length : st.n); st.back.hidden = c.g.remove !== 'on' || n === st.all.length || st.busy; $('#g-progress').textContent = c.g.remove === 'on' ? n + ' left' : ''; }
  function spin() {
    if (!st || st.busy || !st.left.length) return; st.busy = true; Sfx.unlock(); info(); st.goBtn.classList.add('off');
    st.wheel.kT = st.wheel.kRide; const i = Math.floor(Math.random() * st.left.length);
    st.go.jump('up', () => { st.wheel.squash(); st.wheel.spin(i, +c.g.time || 5, () => { st.go.stop(); c.later(() => result(i), 650); }); });
  }
  function result(i) {
    const it = st.left[i], mode = c.g.show, p = hasPic(it), w = c.word(it); let sp = p && mode !== 'words', sw = mode !== 'pictures' || !p;
    st.it = it; st.n++; st.col = st.wheel.colour(i);
    const fill = () => st.card.replaceChildren(...[sp && pic(it, 'pg-pic'), sw && h('div', { class: 'pg-w' + (sp ? '' : ' solo') }, w), sp && sw && norm(it.clue) && h('div', { class: 'pg-clue' }, norm(it.clue)),
      h('div', { class: 'pg-row' }, c.canSpeak && S.speaker(() => c.say(it)), !(sp && sw) && p && S.small(sp ? 'Show the word' : 'Show the picture', () => { sp = sw = true; fill(); c.say(it); }), S.small('Next', () => close(false), 'pg-next'))].filter(Boolean)) || S.fit(st.card);
    fill(); st.card.hidden = false; layout(); S.outOfPop(st.card, st.wheel, st.root); st.goBtn.hidden = true; st.dingBtn.hidden = false; st.dingBtn.classList.remove('off', 'in'); void st.dingBtn.offsetWidth; st.dingBtn.classList.add('in');
    if (mode === 'both') c.later(() => c.say(it), S.AFTER);   // in Pictures or Words mode the children answer first
  }
  function close(right) {
    if (!st.it) return; const it = st.it; st.it = null; st.dingBtn.classList.add('off');
    if (right) { S.bell(.2); st.dingBtn.classList.add('ring'); S.friend(st.dingBtn.querySelector('img')); }
    c.later(() => {
      st.card.classList.add('bye'); c.later(() => { st.card.hidden = true; st.card.classList.remove('bye'); }, 220);
      st.dingBtn.hidden = true; st.dingBtn.classList.remove('ring', 'in'); st.goBtn.hidden = false;
      if (c.g.remove === 'on') { st.left = st.left.filter(x => x !== it); st.wheel.draw(); }
      if (!st.left.length) return c.later(() => c.finish(), 500);
      st.wheel.kT = 1; st.go.jump('home', () => { st.busy = false; st.goBtn.classList.remove('off'); info(); });
    }, right ? 900 : 0);
  }
  return {
    init(ctx) {
      c = ctx; st = { all: c.items.slice(), left: c.items.slice(), busy: false, n: 0, it: null };
      st.wheel = S.wheel({ items: () => st.left, show, word: it => c.word(it) }); st.wheel.load(st.all); st.go = S.go();
      st.goBtn = S.button('Go!', '#5BC763', 1, spin); st.dingBtn = S.button('Ding!', '#FFD430', 5, () => close(true), 'ding'); st.dingBtn.hidden = true;
      st.card = h('div', { class: 'pg-card pdg-w pdg-w3', hidden: true }); st.back = S.small('Put them all back', () => { if (st.busy) return; st.left = st.all.slice(); st.wheel.draw(); info(); }, 'pg-back');
      st.wheel.disc.addEventListener('pointerdown', e => { e.preventDefault(); spin(); });
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.wheel.disc, st.wheel.pop, st.wheel.ptr, st.goBtn, st.dingBtn, st.card, st.back, st.go.el));
      c.onResize(layout); layout(); info();
    },
    start() { c.loop(dt => { if (!st) return; st.wheel.frame(dt); st.go.speed = st.wheel.speed; st.go.frame(dt); }); },
    destroy() { c = null; st = null; }
  };
});

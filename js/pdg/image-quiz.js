'use strict';
/* ===================== IMAGE QUIZ, new look (24 Dec 2026) =====================
   Pop blows bubbles all over the picture. They burst one by one, and the points go down. Buzz! = choose the word.
   Right: Ding rings, a new friend joins the line, and the bubbles that are left go pop, pop, pop, one after another (Mark, 24 Dec);
   then the word is said. Wrong: they all burst at once, without the pops.
   Same id, options, speed and points as js/games/image-quiz.js, which the normal page still uses ("Squares" = bubbles),
   but it starts on 48 bubbles, and when they are all gone it waits for Buzz! (no time limit; Mark, 24 Dec). */
PdgShow.remake('imagequiz', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px';
  const GRID = { 12: [4, 3], 24: [6, 4], 48: [8, 6], 108: [12, 9], 192: [16, 12], 300: [20, 15], 432: [24, 18], 768: [32, 24] };
  const secs = v => ({ slow: 30, normal: 18, fast: 10 })[v] || +v || 30, worthOf = q => Math.max(10, Math.round(100 * q.left.length / q.total / 5) * 5);
  function layout() {
    const { W, H, su: u } = c.size(), fw = Math.min(W * .58, (H - u * 2.35) * 4 / 3), fh = fw * 3 / 4, x = u * .75, y = Math.max(u * .55, (H - u * 1.7 - fh) / 2), x0 = x + fw + u * .85, cw = W - x0 - u * .5, bh = u * 2.2, n = +c.g.choices || 4, ah = Math.min(u * 1.32 * n, H * .62), ph = Math.min(u * 4, H - ah - u * .95, cw * .62);
    Object.assign(st, { u, fx: x, fy: y, fw, fh });
    Object.assign(st.frame.style, { left: px(x), top: px(y), width: px(fw), height: px(fh) }); Object.assign(st.low.style, { left: px(x), top: px(y + fh + u * .28), width: px(fw), height: px(Math.min(u * 1.5, H - y - fh - u * .35)) });
    Object.assign(st.buzz.style, { left: px(x0), top: px(H - u * .45 - bh), width: px(cw), height: px(bh) }); Object.assign(st.ans.style, { left: px(x0), top: px(H - u * .4 - ah), width: px(cw), height: px(ah) });
    st.pop.at(x0 - u * .1, H - ah - u * .55, ph); const bx = x0 + ph * .8; Object.assign(st.pop.bub.style, { left: px(bx), top: px(H - ah - u * .55 - ph + u * .1), width: px(W - u * .35 - bx), height: px(ph * .52) }); st.pop.fit();
    st.ding.style.cssText = 'left:' + px(x - u * .5) + ';top:' + px(H - u * 2.95) + ';height:' + px(u * 2.8);
    const dpr = Math.min(2, window.devicePixelRatio || 1); [st.cv, st.fxv].forEach(v => { v.width = Math.round(W * dpr); v.height = Math.round(H * dpr); v.style.width = W + 'px'; v.style.height = H + 'px'; v.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }); st.W = W; st.H = H; st.dpr = dpr;
    if (st.cur) { sprites(st.cur); st.cur.draw = true; } [...st.ans.children].forEach(fitAns); fitLow();
  }
  /** Eight different bubbles, drawn once: a wobbly black ring, blue that slips, a white shine. */
  function sprites(q) {
    const r = st.fw / q.cols * .8, s = Math.ceil(r * 2.5 * st.dpr); q.r = r; q.sp = Array.from({ length: 8 }, (_, k) => {
      const v = document.createElement('canvas'); v.width = v.height = s; const x = v.getContext('2d'); x.translate(s / 2, s / 2); x.scale(st.dpr, st.dpr);
      const ring = (d, rr) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, w = rr * (1 + .035 * Math.sin(3 * a + k * 1.7) + .02 * Math.sin(5 * a + k)); x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * w + d[0], Math.sin(a) * w + d[1]); } x.closePath(); };
      ring([0, 0], r); x.fillStyle = '#fff'; x.fill(); x.save(); x.clip(); ring([Math.cos(k * 2.4) * r * .13, Math.sin(k * 2.4) * r * .13], r); x.fillStyle = ['#2D78F6', '#6BA2FF', '#2D78F6', '#8FB9FF'][k % 4]; x.fill(); x.restore();
      ring([0, 0], r); x.lineWidth = clamp(r * .17, 1.4, st.u * .1); x.strokeStyle = '#000'; x.stroke();
      x.beginPath(); x.arc(0, 0, r * .62, Math.PI * 1.08, Math.PI * 1.42); x.lineWidth = Math.max(1.2, r * .15); x.lineCap = 'round'; x.strokeStyle = '#fff'; x.stroke(); return v;
    });
  }
  const spot = (q, b) => [st.fx + (b.col + .5 + b.dx) * st.fw / q.cols, st.fy + (b.row + .5 + b.dy) * st.fh / q.rows];
  function paint(q) {
    const x = st.cv.getContext('2d'); x.clearRect(0, 0, st.W, st.H); const m = st.pop.mouth(), size = q.r * 2.5;
    for (const b of q.all) { if (b.gone) continue; let [bx, by] = spot(q, b), s = size; if (q.in < 1) { const w = clamp((q.in * 1.5 - b.wait) / .5, 0, 1); if (w <= 0) continue; const e = 1 - (1 - w) * (1 - w); bx = m.x + (bx - m.x) * e; by = m.y + (by - m.y) * e - Math.sin(w * Math.PI) * st.u * 1.2 * (b.wait + .3); s *= .25 + .75 * e; } x.drawImage(q.sp[b.k], bx - s / 2, by - s / 2, s, s); }
    q.draw = false;
  }
  function burst(q, b) { b.gone = true; q.draw = true; if (st.fx2.length < 60) { const [x, y] = spot(q, b); st.fx2.push({ x, y, r: q.r, t: 0, a: Math.random() }); } }
  function bursts(dt) {
    if (!st.fx2.length && !st.dirty) return; const x = st.fxv.getContext('2d'); x.clearRect(0, 0, st.W, st.H); st.dirty = st.fx2.length > 0; x.lineCap = 'round'; x.strokeStyle = '#000';
    st.fx2 = st.fx2.filter(f => (f.t += dt / .2) < 1); st.fx2.forEach(f => { x.lineWidth = clamp(f.r * .2, 1.5, st.u * .1) * (1 - f.t * .6); x.beginPath(); for (let i = 0; i < 6; i++) { const a = (i + f.a) * Math.PI / 3, r0 = f.r * (.55 + .6 * f.t), r1 = f.r * (.95 + .5 * f.t); x.moveTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0); x.lineTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); } x.stroke(); });
  }
  /** Right answer: one pop for each bubble that is left, at most 35 (with more bubbles, a few burst on each pop). Returns how long it takes, in ms. */
  function popAll(q) { const n = Math.min(35, q.left.length); if (!n) return 0; q.pops = { n, gap: clamp(2.1 / n, .06, .12), t: .35 }; return 350 + n * q.pops.gap * 1000; }
  function popping(q, dt) {
    const f = q.pops; f.t -= dt; if (f.t > 0) return; f.t = Math.max(f.t, -.03) + f.gap * (.65 + Math.random() * .7);
    for (let k = Math.ceil(q.left.length / Math.max(1, f.n--)); k > 0; k--) burst(q, q.left.pop()); S.cork(.13 + Math.random() * .07, .85 + Math.random() * .75);
  }
  const worth = q => { st.low.replaceChildren(h('div', { class: 'pg-worth' }, S.img('star'), h('b', null, q.phase === 'reveal' ? worthOf(q) : q.points))); };
  function fitLow() { const e = st.low.querySelector('.pg-lw'); if (!e) return; let f = st.u * 1.25; e.style.fontSize = f + 'px'; const room = st.fw - (st.ding.hidden ? 0 : st.u * 5.7); for (let i = 0; i < 26 && e.scrollWidth > room; i++) e.style.fontSize = (f *= .93) + 'px'; }
  function fitAns(b) { const e = b.querySelector('span'); let f = st.u * .82; e.style.fontSize = f + 'px'; for (let i = 0; i < 26 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > b.clientHeight * .86); i++) e.style.fontSize = (f *= .93) + 'px'; }
  function round() {
    if (st.i >= c.items.length) return c.finish(); const item = c.items[st.i]; c.progress(st.i + 1, c.items.length); const [cols, rows] = GRID[c.g.grid] || GRID[300], total = cols * rows;
    const all = shuffle(Array.from({ length: total }, (_, i) => ({ col: i % cols, row: Math.floor(i / cols), dx: (Math.random() - .5) * .14, dy: (Math.random() - .5) * .14, k: rnd(8), wait: Math.random(), gone: false })));
    const q = st.cur = { item, cols, rows, all, left: shuffle(all.slice()), total, phase: 'in', in: 0, points: 0, draw: true };
    st.frame.className = 'pg-frame wait'; st.frame.replaceChildren(hasPic(item) ? pic(item) : h('div', { class: 'pg-fclue' }, clueText(item))); st.ding.hidden = true; st.ans.hidden = true; st.ans.replaceChildren(); st.buzz.hidden = false; st.buzz.classList.add('off'); st.buzz.classList.remove('ring', 'in');
    layout(); q.phase = 'reveal'; worth(q); q.phase = 'in'; st.pop.say(''); S.fx('bubble'); st.pop.gulp();
  }
  function ready(q) { q.phase = 'reveal'; st.frame.classList.remove('wait'); st.buzz.classList.remove('off'); st.pop.say('What is it?'); tick(q); }
  function tick(q) {
    const ms = secs(c.g.speed) * 1000, per = Math.max(1, Math.ceil(q.total * 50 / ms)), step = ms * per / q.total;   // so the whole picture takes exactly the chosen time
    c.later(() => {
      if (!st || q !== st.cur || q.phase !== 'reveal') return; for (let k = 0; k < per && q.left.length; k++) burst(q, q.left.pop());
      q.ticks = (q.ticks || 0) + 1; if (q.ticks % Math.max(1, Math.round(280 / step)) === 0) S.cork(.055, 1.15 + Math.random() * .6);
      const w = worthOf(q); if (w !== q.shown) { q.shown = w; worth(q); } if (q.left.length) tick(q);
    }, step);
  }
  function buzz() {
    const q = st && st.cur; if (!q || q.phase !== 'reveal') return; q.points = worthOf(q); q.phase = 'answer'; worth(q); c.sfx('buzz'); st.pop.say(''); st.buzz.hidden = true; let open = false;
    /* The buzz finger is often still on the screen when the answers appear under it: they wait a moment, and a tap only counts if it starts and ends on the same answer. */
    st.ans.replaceChildren(...pickOptions(q.item, c.pool, +c.g.choices, c.word).map((w, i) => { const b = h('button', { type: 'button', class: 'pg-an pdg-w pdg-w' + (i * 2 % 8 + 1), onpointerdown: () => { b._down = open; }, onpointercancel: () => { b._down = false; }, onclick: e => { if (!open || e.detail !== 0 && !b._down) return; answer(q, w, b); } }, h('span', null, w)); b._w = w; b.style.setProperty('--n', i); return b; }));
    st.ans.hidden = false; st.ans.className = 'pg-ans wait'; [...st.ans.children].forEach(fitAns); c.later(() => { open = true; st.ans.classList.remove('wait'); }, 700);
  }
  function answer(q, w, btn) {
    if (q.phase !== 'answer') return; q.phase = 'done'; const right = c.word(q.item), same = x => x.toLowerCase() === right.toLowerCase(), ok = same(w); st.i++; if (st.i >= c.items.length) c.stopClock();
    st.ans.classList.add('done'); [...st.ans.children].forEach(b => b.classList.add(same(b._w) ? 'good' : b === btn ? 'bad' : 'dim')); c.record(q.item, ok, ok ? '' : 'answered “' + w + '”');
    st.ding.hidden = !ok; st.low.replaceChildren(h('b', { class: 'pg-lw' }, right)); fitLow();
    if (ok) { c.addScore(q.points); st.pop.say('+' + q.points + '!', '#FFD430'); S.bell(.2); st.ding.classList.remove('ring'); void st.ding.offsetWidth; st.ding.classList.add('ring'); S.friend(st.ding); } else { c.sfx('wrong'); st.pop.say('Not this time!'); }
    const ms = ok ? popAll(q) : 0; c.later(() => { if (st && q === st.cur) c.say(q.item); }, ok ? Math.max(740, ms + 200) : 520); c.advance(round, ok ? Math.max(2500, ms + 1900) : 2700); const go = c.stage.querySelector('.next-btn'); if (go) Object.assign(go.style, { left: px(st.fx + st.fw - go.offsetWidth - st.u * .3), top: px(st.fy + st.u * .3), right: 'auto' });   // on the corner of the picture
  }
  return {
    blurb: 'The picture is under Pop’s bubbles. They burst one by one. Buzz when you know it: the faster you are, the more points you win.',
    options: old.options.map(o => o.key === 'grid' ? Object.assign({}, o, { label: 'Bubbles', def: 48 }) : o.key === 'speed' ? Object.assign({}, o, { label: 'The bubbles are all gone after' }) : o),
    init(ctx) {
      c = ctx; st = { i: 0, cur: null, pop: S.host(), fx2: [], frame: h('div', { class: 'pg-frame wait' }), low: h('div', { class: 'pg-low' }), cv: h('canvas', { class: 'pg-bubs' }), fxv: h('canvas', { class: 'pg-bubs' }), ans: h('div', { class: 'pg-ans', hidden: true }), ding: S.img('ding', 'pg-ding'), buzz: S.button('Buzz!', '#FFD430', 5, buzz, 'ding') };
      c.stage.append(st.root = h('div', { class: 'pg-root' }, h('div', { class: 'pg-fb pdg-w pdg-w4' }), st.frame, st.low, st.buzz, st.ans, st.pop.el, st.pop.bub, st.cv, st.fxv, st.ding)); c.onResize(layout);
    },
    start() {
      round();
      c.loop(dt => {
        if (!st) return; st.pop.frame(dt); const q = st.cur; if (!q) return; if (q.phase === 'in') { q.in += dt / 1.25; q.draw = true; if (q.in >= 1) { q.in = 1; ready(q); } }
        if (q.phase === 'done' && q.left.length) { if (q.pops) popping(q, dt); else for (let k = Math.ceil(q.total * dt / .45); k > 0 && q.left.length; k--) burst(q, q.left.pop()); }
        if (q.draw) paint(q); bursts(dt);
      });
    },
    destroy() { c = null; st = null; }
  };
});

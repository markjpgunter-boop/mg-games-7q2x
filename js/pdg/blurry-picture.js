'use strict';
/* ===================== BLURRY PICTURE, new look (24 Dec 2026; Mark's idea: a grandma with very thick glasses) =====================
   Buttons (Mark, 24 Dec, evening: he expects green to give the answer): Answer = big and green, Clearer = smaller and yellow, with glasses on it.
   The big picture is what Grandma sees, and she can't see much. Clearer = she does something with her glasses (about a second, a different
   thing each time: MOVES) and the picture gets one step clearer. Now and then a joke first (JOKES: the wrong glasses, or they are on top of
   her head) that makes it worse for a moment. The class shouts the word. Answer = Go runs in with the right glasses, she puts them on, the
   picture is sharp and the word is under it. After the last step the Clearer button is gone: it can't get any clearer.
   Nothing happens by itself: "Gets clearer" starts on "When I press Clearer" (Mark's rule for every game).
   Same id, options, blur steps and points as js/games/blurry-picture.js, which the normal page still uses.
   Pictures: pics/pdg/gran.webp, gran-push, gran-look, gran-yes, all on the same canvas (659 x 800), so only the eyes move: POSE. The glasses are drawn here. */
PdgShow.remake('blurry', old => {
  let c = null, st = null, T = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', CW = 659, CH = 800;
  const STEPS = [0.075, 0.05, 0.034, 0.022, 0.013, 0.007], WORSE = .11, EVERY = { slow: 2600, normal: 1700 };   // blur as a share of the picture's width
  /* Where the middle between her eyes is, and what is in front of the glasses: her nose (an ellipse) and, when she pushes them up, her hand. */
  const POSE = {
    still: { pic: 0, x: 282, y: 236, nose: [266, 262] }, push: { pic: 1, x: 282, y: 236, nose: [266, 262], hand: [[195, 250], [232, 256], [226, 286], [214, 340], [150, 340], [146, 300], [186, 262]] },
    look: { pic: 2, x: 221, y: 253, nose: [207, 283] }, yes: { pic: 3, x: 317, y: 226, nose: [302, 253] }
  };
  const PICS = ['gran', 'gran-push', 'gran-look', 'gran-yes'];

  /* ---------- the glasses ---------- */
  /** kind: old (thick, with rings like the bottom of a bottle), sun, silly, right. lvl = how much she sees, 0 to 5 (only for the old ones). */
  function lens(x, kind, lvl) {
    const rim = { old: '#FF9130', sun: '#000', silly: '#FF74B4', right: '#5BC763' }[kind], C = (cx, cy, r, s) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" ' + s + '/>', eye = kind === 'right' ? 27 : 7 + lvl * 2.2, ex = x - (kind === 'right' ? 9 : 11), ey = kind === 'right' ? 0 : 2; let s = C(x, 0, 60, 'fill="' + (kind === 'sun' ? '#000' : '#fff') + '"');
    if (kind === 'sun') s += '<path d="M' + (x - 32) + ' 14L' + (x + 2) + ' -30M' + (x - 14) + ' 24L' + (x + 14) + ' -12" stroke="#fff" stroke-width="8" stroke-linecap="round"/>';
    else if (kind === 'silly') { let d = 'M' + x + ' 0'; for (let i = 1; i <= 46; i++) { const a = i * .36, r = i * 1.02; d += 'L' + (x + Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); } s += '<g class="pg-swirl" style="transform-origin:' + x + 'px 0px"><path d="' + d + '" fill="none" stroke="#000" stroke-width="7" stroke-linecap="round"/></g>'; }
    else {
      if (kind === 'old') [44, 34, 25].slice(0, 3 - Math.floor(lvl / 2)).forEach((r, i) => { s += C(x + i, -i, r, 'fill="none" stroke="#6BA2FF" stroke-width="5"'); });
      s += '<g class="pg-blink" style="transform-origin:' + ex + 'px ' + ey + 'px">' + C(ex, ey, eye, 'fill="#000"') + (eye > 12 ? C(ex + eye * .32, ey - eye * .36, eye * .3, 'fill="#fff"') : '') + (kind === 'right' ? C(ex - 10, ey + 11, 4, 'fill="#fff"') : '') + '</g>';
    }
    return s + C(x, 0, 62, 'fill="none" stroke="#000" stroke-width="27"') + (kind === 'sun' ? '' : C(x + 1.5, 1.5, 62, 'fill="none" stroke="' + rim + '" stroke-width="10"'));
  }
  function specs(kind, lvl) {
    const star = kind === 'right' ? '<path class="pg-shine" d="M-150 -62l-24 -22M-128 -84l-10 -30M150 -62l24 -22M128 -84l10 -30" stroke="#000" stroke-width="9" stroke-linecap="round"/>' : '';
    return '<svg viewBox="0 0 ' + CW + ' ' + CH + '"><path class="pg-arm" d="M128 -4L168 24" stroke="#000" stroke-width="13" stroke-linecap="round"/>' + lens(-64, kind, lvl) + lens(64, kind, lvl) + '<path d="M-9 -8Q0 -16 9 -8" fill="none" stroke="#000" stroke-width="13" stroke-linecap="round"/>' + star + '</svg>';
  }
  /** One pair of glasses on her face. at = the pose; the element is as big as her picture and turns round the point between her eyes. */
  function pair(kind) {
    const el = h('div', { class: 'pg-gg' }), A = { el, kind }; A.draw = lvl => { el.innerHTML = specs(kind, lvl || 0); A.at(A.pose || POSE.still); };
    A.at = p => { A.pose = p; const g = el.firstChild; g.style.transform = 'translate(' + (p.x / CW * 100) + '%,' + (p.y / CH * 100) + '%)'; el.style.transformOrigin = p.x / CW * 100 + '% ' + p.y / CH * 100 + '%'; };
    /** Move it: a list of [x, y (shares of her height), turned, size, offset]. It ends where the last one says. */
    A.go = (list, ms, ease) => { const f = list.map(([x, y, r, k, o]) => { const e = { transform: 'translate(' + px(x * st.gh) + ',' + px(y * st.gh) + ') rotate(' + (r || 0) + 'deg) scale(' + (k == null ? 1 : k) + ')', easing: ease || 'ease-in-out' }; if (o != null) e.offset = o; return e; }); if (el.animate) { if (A.an) A.an.cancel(); A.an = el.animate(f, { duration: ms, fill: 'none' }); } el.style.transform = f[f.length - 1].transform; };
    A.off = v => el.classList.toggle('off', v);   // off her face: no eyes in them
    A.home = () => { A.off(false); if (A.an) A.an.cancel(); el.style.transform = 'none'; }; A.draw(0); return A;
  }
  function pose(name) {
    const p = POSE[name], clip = (e, s) => { e.style.webkitClipPath = e.style.clipPath = s; }; st.pose = name; st.pics.forEach((e, i) => { e.style.visibility = i === p.pic ? '' : 'hidden'; }); [st.old, st.odd, st.right].forEach(g => g && g.at(p));
    st.nose.src = st.hand.src = st.pics[p.pic].src; clip(st.nose, 'ellipse(' + 36 / CW * 100 + '% ' + 33 / CH * 100 + '% at ' + p.nose[0] / CW * 100 + '% ' + p.nose[1] / CH * 100 + '%)'); st.hand.hidden = !p.hand; if (p.hand) clip(st.hand, 'polygon(' + p.hand.map(([x, y]) => (x / CW * 100).toFixed(1) + '% ' + (y / CH * 100).toFixed(1) + '%').join(',') + ')');
  }
  /** Her whole body: [x, y, turned, wide, high, offset]. */
  function body(list, ms) { const e = st.gran; if (e.animate) e.animate(list.map(([x, y, r, a, b, o]) => Object.assign({ transform: 'translate(' + px(x * st.gh) + ',' + px(y * st.gh) + ') rotate(' + (r || 0) + 'deg) scale(' + (a || 1) + ',' + (b || 1) + ')', easing: 'ease-in-out' }, o == null ? {} : { offset: o })), { duration: ms }); }

  /* ---------- where everything stands ---------- */
  function layout() {
    const { W, H, su: u } = c.size(), n = st.opts ? st.opts.list.length : st.award ? T.n + 1 : 0, top = u * .4 + (T ? u * 1.3 : 0), fs = Math.min(H - top - u * .45, W - u * 7.75), spare = Math.max(0, W - fs - u * 10.6), x = u * .5 + spare * .3, y = top + (H - top - u * .4 - fs) / 2, x0 = x + fs + u * .6, cw = W - u * .45 - spare * .15 - x0, xr = x0 + cw, bh = u * 1.9, by = H - u * .42 - bh, dw = Math.min(cw * .54, u * 5), gow = Math.min(cw - dw - u * .32, u * 3.7);
    Object.assign(st, { u, W, H, fs, x0, by, bh }); if (T) { Object.assign(T.el.style, { left: px(u * .5), top: px(u * .3), width: px(W - u), height: px(u * 1.2) }); T.fit(); }
    Object.assign(st.box.style, { left: px(x), top: px(y), width: px(fs), height: px(fs) }); st.box.style.setProperty('--c', st.col); fitWord(); blur(0);
    const at = (e, col, l, w) => { e.style.cssText = '--c:' + col + ';left:' + px(l) + ';top:' + px(by) + ';width:' + px(w) + ';height:' + px(bh); }; at(st.dingBtn, '#5BC763', xr - dw, dw); at(st.goBtn, '#FFD430', n ? xr - gow : xr - dw - u * .32 - gow, gow); st.dingBtn.style.fontSize = px(Math.min(u * 1.15, (dw - u * .4) / 3.9)); st.goBtn.style.fontSize = px(Math.min(u * .78, (gow - u * .4) / 4.1)); const nw = Math.min(cw, u * 5); at(st.nextBtn, '#5BC763', xr - nw, nw);
    const tower = st.opts && cw > u * 7.4, rows = tower ? n : Math.ceil(n / 2), ah = rows * u * 1.15 + (rows - 1) * u * .22, ay = st.award || tower ? H - u * .42 - ah : by - u * .35 - ah, aw = tower ? cw * .5 : cw;   // on a wide screen the answers stand on top of each other, beside her
    st.ans.classList.toggle('one', !!tower); Object.assign(st.ans.style, { left: px(x0), top: px(ay), width: px(aw), height: px(ah) }); [...st.ans.children].forEach(fitAns);
    const foot = (n && !tower ? ay : by) - u * .1, beside = cw > u * 7.4 || !!n, bubH = u * 1.2, gh = Math.min(foot - top - (beside ? 0 : bubH + u * .32), cw * (tower ? .5 : beside ? .62 : .94) / CW * CH, u * 7.6), gw = gh * CW / CH, gx = beside ? xr - gw : x0 + (cw - gw) * .75; st.gh = gh;
    Object.assign(st.gran.style, { left: px(gx), top: px(foot - gh), width: px(gw), height: px(gh) }); Object.assign(st.bub.style, beside ? { left: px(x0), top: px(tower ? top : foot - gh), width: px(Math.max(u * 2, gx + gw * .16 - x0)), height: px(tower ? Math.min(u * 1.5, ay - top - u * .55) : Math.min(u * 1.7, gh * .4)) } : { left: px(x0 + cw * .02), top: px(top), width: px(cw * .9), height: px(bubH) }); fitBub();
    st.rest = { x: xr - nw + u * .8, y: by + bh - u * .02, h: u * 2.3 }; if (!st.run) st.go.home = Object.assign({}, st.rest);
  }
  function fitTo(e, f, w, hh) { e.style.fontSize = f + 'px'; for (let i = 0; i < 30 && (e.scrollWidth > w + 1 || e.offsetHeight > hh); i++) e.style.fontSize = (f *= .93) + 'px'; }
  function fitWord() { fitTo(st.word.firstChild, st.u * 1.25, st.word.clientWidth, st.u * 1.62); }
  function fitAns(b) { const e = b.querySelector('span'); if (e) fitTo(e, st.u * .72, e.clientWidth, b.clientHeight * .88); }
  function fitBub() { if (!st.bub.hidden) fitTo(st.bub.firstChild, st.u * .72, st.bub.clientWidth * .94, st.bub.clientHeight * .92); }
  const say = s => { st.bub.firstChild.textContent = s; st.bub.hidden = !s; if (s) { fitBub(); st.bub.classList.remove('in'); void st.bub.offsetWidth; st.bub.classList.add('in'); } };
  /** Show the picture as she sees it now. ms = how long the change takes; k = another blur (for the jokes), dark = through sunglasses. */
  function blur(ms, k, dark) {
    if (!st.pic) return; const b = (st.lit ? 0 : k == null ? STEPS[st.step] : k) * st.fs; st.pic.style.transition = ms ? 'filter ' + ms + 'ms ease-out, transform ' + ms + 'ms ease-out' : 'none';
    st.pic.style.filter = b ? 'blur(' + b.toFixed(1) + 'px)' + (dark ? ' brightness(.35)' : '') : 'none'; st.pic.style.transform = b ? 'scale(1.06)' : 'none';
  }
  const last = () => st.step >= STEPS.length - 1;
  function buttons() { const off = st.busy || !st.it; st.goBtn.classList.toggle('off', off); if (last()) st.goBtn.hidden = true; st.dingBtn.classList.toggle('off', off); st.ans.classList.toggle('wait', off && !st.award); }

  /* ---------- a round ---------- */
  function next() {
    if (st.i >= c.items.length) return c.finish(); const it = c.items[st.i], my = ++st.token, n = +c.g.choices || 0; Object.assign(st, { it, lit: false, step: 0, miss: false, busy: true, joked: false, award: false, col: S.COLS[(st.i + 1) % 6] }); c.progress(st.i + 1, c.items.length);
    st.pic = sqPic(it); st.pic.classList.add('pg-seen'); st.view.replaceChildren(st.pic); const soon = sqMoving(c.items[st.i + 1]); if (soon) new Image().src = soon;   // a moving picture if there is one (peek-a-boo.js)
    st.word.firstChild.textContent = ''; st.box.classList.remove('lit'); st.nextBtn.hidden = true; st.goBtn.hidden = false; st.dingBtn.hidden = !!n; st.dingBtn.classList.remove('ring');
    st.opts = n ? { list: shuffle([it, ...pickItems(it, c.pool, n - 1, c.word, true)]) } : null; st.ans.className = 'pg-ans pg-bans' + (n ? ' wait' : ''); st.ans.hidden = !n; st.ans.replaceChildren(...(n ? st.opts.list.map((o, i) => answerBtn(c.word(o), i, b => choose(o, b))) : []));
    say('What is it?'); st.right.el.hidden = true; st.right.home(); st.odd.el.hidden = true; st.old.el.hidden = false; st.old.home(); st.old.draw(0); pose('still'); layout(); buttons();
    if (st.box.animate) st.box.animate([{ transform: 'scale(.6) rotate(-4deg)', opacity: 0 }, { transform: 'scale(1.03) rotate(1deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); S.fx('swish');
    c.later(() => { if (st.token === my) { st.busy = false; buttons(); } }, 380);
    const ms = EVERY[c.g.clear]; if (ms) { const tick = () => { if (!st || st.token !== my || st.lit || last()) return; if (!st.busy) clearer(true); c.later(tick, ms); }; c.later(tick, ms + 600); }   // "Gets clearer by itself"
  }
  const answerBtn = (label, i, fn, col) => { const b = h('button', { type: 'button', class: 'pg-an pdg-w pdg-w' + (i * 2 % 8 + 1), onclick: () => fn(b) }, h('span', null, label)); b.style.setProperty('--n', i); if (col) b.style.setProperty('--c', col); return b; };

  /* ---------- Clearer: she does something with her glasses ---------- */
  /** The picture gets one step clearer, and so do her glasses (fewer rings, bigger eyes). */
  function better() { if (st.lit) return; st.step++; blur(420); st.old.draw(st.step); S.note(st.step - 1); }
  const slip = [[0, 0, 0], [-.012, .055, -9]];
  /* Each one: what happens, how long it takes in seconds. on(fn, s) = later, only if this word is still on. */
  const MOVES = {
    push(on) { st.old.go(slip, 200); S.fx('swish', .16); on(() => pose('push'), .2); on(() => { st.old.go([[-.012, .055, -9], [.004, -.022, 4], [0, 0, 0]], 260, 'ease-out'); body([[0, 0, 0], [0, 0, 0, 1.03, .97], [0, -.015, 0, .98, 1.02], [0, 0, 0]], 300); S.fx('place'); better(); }, .4); on(() => pose('still'), .95); return 1; },
    wipe(on) {
      pose('push'); st.old.off(true); st.old.go([[0, 0, 0], [-.09, .2, -14, .92]], 200, 'ease-out'); on(() => { S.fx('wipe'); st.cloth.hidden = false; st.old.go([[-.09, .2, -14, .92], [-.075, .205, -10, .92], [-.105, .195, -18, .92], [-.075, .205, -10, .92], [-.09, .2, -14, .92]], 480); }, .2);
      on(() => { st.cloth.hidden = true; st.old.go([[-.09, .2, -14, .92], [0, -.02, 3], [0, 0, 0]], 230, 'ease-out'); }, .7); on(() => { st.old.off(false); S.fx('place'); better(); }, .86); on(() => pose('still'), 1.1); return 1.15;
    },
    look(on) { pose('look'); body([[0, 0, 0], [-.05, 0, -5, 1.05, 1.03, .3], [-.05, 0, -4, 1.06, 1.04, .75], [0, 0, 0]], 950); S.fx('hmm', .26); on(better, .42); on(() => pose('still'), .92); return 1; },
    turn(on) { pose('push'); S.fx('boing', .2); st.old.go([[0, 0, 0], [0, 0, 22, 1.08, .2], [0, 0, -24, 1.1, .5], [0, 0, 12, 1.05, .78], [0, 0, 0]], 620); on(better, .45); on(() => pose('still'), .9); return .95; },
    jump(on) { on(() => st.old.off(true), .15); on(() => st.old.off(false), .42); st.old.go([[0, 0, 0], [0, .03, 0, 1, .2], [0, -.1, -10, 1, .55], [0, 0, 0]], 520); body([[0, 0, 0], [0, 0, 0, 1.07, .9, .22], [0, -.07, 0, .97, 1.05, .52], [0, 0, 0, 1.05, .94, .85], [0, 0, 0]], 560); S.fx('hop', .22); on(() => { S.fx('bounce'); better(); }, .5); return .95; }
  };
  const JOKES = {
    /** The wrong glasses: it gets worse. Oops! */
    wrong(on) {
      const o = st.odd; o.kind = Math.random() < .5 ? 'sun' : 'silly'; st.oddKind = o.kind; o.set(o.kind); o.el.hidden = false; o.at(POSE[st.pose]); S.fx('swish'); st.old.off(true); st.old.go([[0, 0, 0], [.12, -.42, 60, .8]], 260, 'ease-in'); o.go([[-.1, -.5, -50], [0, .02, 3], [0, 0, 0]], 360, 'ease-out');
      on(() => { st.old.el.hidden = true; blur(200, WORSE, st.oddKind === 'sun'); S.fx('aww', .22); say('Oops!'); }, .3); on(() => { S.fx('zip', .22, 1.1); o.go([[0, 0, 0], [-.15, -.5, -70, .8]], 260, 'ease-in'); st.old.el.hidden = false; st.old.go([[.12, -.42, 60, .8], [0, .02, -3], [0, 0, 0]], 330, 'ease-out'); }, 1.05);
      on(() => { o.el.hidden = true; st.old.off(false); S.fx('place'); better(); say('What is it?'); }, 1.34); return 1.7;
    },
    /** Where are my glasses? On top of her head. */
    lost(on) {
      S.fx('boing', .16); st.old.off(true); st.old.go([[0, 0, 0], [.03, -.23, 14], [.028, -.2, 9]], 260, 'ease-out'); blur(200, WORSE); on(() => { pose('look'); S.fx('hmm'); say('Where are my glasses?'); st.old.go([[.065, -.205, 9], [.065, -.205, 9]], 50); body([[0, 0, 0], [-.035, 0, -3], [.035, 0, 3], [-.02, 0, -2], [0, 0, 0]], 800); }, .28);
      on(() => { pose('still'); st.old.go([[.028, -.2, 9], [0, .03, -4], [0, -.012, 2], [0, 0, 0]], 300, 'ease-in'); }, 1.15); on(() => { st.old.off(false); S.fx('bounce'); better(); say('What is it?'); }, 1.32); return 1.7;
    }
  };
  function clearer(auto) {
    if (!st || st.busy || st.lit || last()) return; Sfx.unlock(); const my = st.token, on = (fn, s) => c.later(() => { if (st && st.token === my && !st.lit) fn(); }, s * 1000);
    const joke = !auto && !st.joked && st.step > 0 && Math.random() < .3; let k;
    if (joke) { st.joked = true; k = st.lastJoke = st.lastJoke === 'wrong' ? 'lost' : st.lastJoke ? 'wrong' : Math.random() < .5 ? 'wrong' : 'lost'; } else { if (!st.bag.length) { st.bag = shuffle(Object.keys(MOVES)); if (st.bag[st.bag.length - 1] === st.move) st.bag.unshift(st.bag.pop()); } k = st.move = st.bag.pop(); }
    st.busy = true; buttons(); const secs = (joke ? JOKES : MOVES)[k](on); on(() => { st.busy = false; buttons(); }, secs);
  }

  /* ---------- the answer: Go brings the right glasses ---------- */
  function choose(o, b) { if (st.busy || st.lit) return; Sfx.unlock(); if (o !== st.it) { st.miss = true; b.disabled = true; b.classList.add('bad'); c.sfx('wrong'); return; } b.classList.add('good'); reveal(!st.miss); }
  /** ok = a right answer: Ding rings and a new friend joins the line. */
  function reveal(ok) {
    if (!st || st.busy || st.lit) return; Sfx.unlock(); const { u, H } = st, my = ++st.token, on = () => st && st.token === my, G = st.go, it = st.it, w = c.word(it); st.busy = true; buttons(); say(''); st.i++; if (st.i >= c.items.length && !T) c.stopClock();
    if (ok) { S.bell(.2); if (!st.dingBtn.hidden) st.dingBtn.classList.add('ring'); S.friend(st.dingBtn.hidden ? st.gran : st.dingBtn.querySelector('img')); } c.record(it, st.opts ? !st.miss && ok : ok, ok && st.step <= 1 ? 'very blurry' : '');
    st.run = true; G.el.hidden = false; st.right.el.hidden = false; st.right.home(); st.right.el.classList.add('new'); st.carry = true; S.fx('run'); const y = H - u * .3;
    G.dash({ x: -u * 1.5, y, h: u * 2.6 }, { x: st.x0 - u * .9, y, h: u * 2.6 }, .55, () => {
      if (!on()) return; S.fx('zip'); if (st.opts) st.ans.hidden = true; [st.goBtn, st.dingBtn].forEach(b => { b.hidden = true; });
      G.leap(Object.assign({}, st.rest), .5, u * 1.9, () => { st.run = false; S.fx('bounce', .3); });
      c.later(() => {   // he throws them, the old ones fly away
        if (!on()) return; st.carry = false; st.right.el.classList.remove('new'); const p = handAt(), k = [p.x / st.gh, p.y / st.gh]; st.right.go([[k[0], k[1], -20, .7], [k[0] * .4, k[1] * .4 - .16, 200, .9, .55], [0, .015, 356], [0, 0, 360]], 340, 'ease-out'); st.old.off(true); st.old.go([[0, 0, 0], [.35, -.75, 300, .5]], 380, 'ease-in'); S.fx('swish');
        c.later(() => {
          if (!on()) return; st.old.el.hidden = true; st.right.home(); st.lit = true; blur(160); st.word.firstChild.textContent = w; st.box.classList.add('lit'); fitWord(); pose('yes'); S.fx('oooh'); body([[0, 0, 0, 1.06, .92], [0, -.09, -3, .97, 1.05], [0, 0, 0, 1.05, .94], [0, -.05, 3, .98, 1.03], [0, 0, 0]], 760);
          c.later(() => { if (on()) c.say(it); }, S.AFTER + 180); c.later(() => { if (!on()) return; if (T && (ok || st.opts)) who(); else ready(); }, 420);
        }, 330);
      }, 190);
    });
  }
  /** Where the glasses are when Go carries them over his head: from their place on her face, in pixels. */
  function handAt() { const g = st.go.pos, b = st.gran, p = POSE[st.pose], k = st.gh / CH; return { x: g.x - b.offsetLeft - p.x * k, y: g.y - g.h * 1.12 - b.offsetTop - p.y * k }; }
  function ready() { st.award = false; st.opts = null; st.ans.hidden = true; layout(); st.nextBtn.querySelector('span').textContent = st.i >= c.items.length ? 'Finish' : 'Next'; st.nextBtn.hidden = false; st.nextBtn.classList.remove('in'); void st.nextBtn.offsetWidth; st.nextBtn.classList.add('in'); st.busy = false; if (T && st.i >= c.items.length) c.stopClock(); }
  /** Teams: who said it first? */
  function who() {
    st.award = true; st.opts = null; st.go.el.hidden = true; const done = () => { if (!st.award) return; st.go.el.hidden = false; say(''); ready(); };
    st.ans.className = 'pg-ans pg-bans'; st.ans.replaceChildren(...T.names.map((n, i) => answerBtn(n, i, () => { if (!st.award) return; T.add(i, 1); S.fx('correct'); done(); }, T.cols[i])), answerBtn('Nobody', T.n, done, 'transparent')); st.ans.hidden = false; layout(); say('Who said it first?');
  }
  function onward() { if (!st || st.busy || !st.lit) return; st.busy = true; const { u, W } = st, G = st.go; st.nextBtn.hidden = true; st.run = true; S.fx('zip', .2); G.dash(Object.assign({}, G.home), { x: W + u * 3, y: G.home.y, h: G.home.h }, .3, () => { if (!st) return; st.run = false; G.el.hidden = true; next(); }); }

  return {
    blurb: 'Grandma has very thick glasses, but she can’t see the picture. Clearer = she sees a bit more. Shout the word when you know it! Answer = Go brings her the right glasses.',
    options: old.options.map(o => o.key === 'clear' ? Object.assign({}, o, { choices: [['off', 'When I press Clearer'], ['slow', 'By itself, slowly'], ['normal', 'By itself, faster']], def: 'off' }) : o),
    init(ctx) {
      c = ctx; T = c.g.teams === 'on' ? S.teams(c.teams(0)) : null; st = { i: 0, step: 0, token: 0, lit: false, busy: true, bag: [], col: S.COLS[1], go: S.go(), opts: null, award: false, carry: false, run: false, gh: 100, u: c.size().su };
      st.view = h('div', { class: 'pg-view' }); st.word = h('div', { class: 'pg-bword' }, h('span')); st.ear = c.canSpeak ? S.speaker(() => { if (st.lit) c.say(st.it); }) : null; st.box = h('div', { class: 'pg-bbox pdg-w pdg-w4' }, h('div', { class: 'pg-bin' }, st.view, st.word), st.ear);
      st.pics = PICS.map(p => S.img(p)); st.nose = S.img('gran', 'pg-front'); st.hand = S.img('gran-push', 'pg-front'); st.old = pair('old'); st.odd = pair('sun'); st.odd.set = k => { st.odd.el.innerHTML = specs(k, 0); st.odd.at(POSE[st.pose]); }; st.right = pair('right'); st.odd.el.hidden = st.right.el.hidden = true;
      st.cloth = h('div', { class: 'pg-cloth', hidden: true }); st.cloth.innerHTML = '<svg viewBox="0 0 120 110"><path d="M14 18Q58 4 104 16Q96 52 108 88Q62 104 18 94Q26 54 14 18Z" fill="#FFD430" transform="translate(5 4)"/><path d="M14 18Q58 4 104 16Q96 52 108 88Q62 104 18 94Q26 54 14 18ZM40 40L56 34M66 70L84 64" fill="none" stroke="#000" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      st.gran = h('div', { class: 'pg-gran' }, st.pics, st.old.el, st.odd.el, st.right.el, st.nose, st.hand, st.cloth);
      st.bub = h('div', { class: 'pg-bub pg-gbub', hidden: true, 'aria-live': 'polite' }, h('span')); st.bub.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 14 34 6 48C30 42 46 26 52 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>');
      st.goBtn = S.button('Clearer', '#FFD430', 5, () => clearer()); st.goBtn.classList.add('n', 'pg-clear'); st.goBtn.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 150 66"><g fill="#fff" stroke="#000" stroke-width="11" stroke-linecap="round"><circle cx="42" cy="34" r="25"/><circle cx="108" cy="34" r="25"/><path d="M68 30q7-7 14 0M17 28L5 20M133 28l12-8" fill="none"/></g></svg>'); st.dingBtn = S.button('Answer', '#5BC763', 1, () => reveal(true), 'ding'); st.nextBtn = S.button('Next', '#5BC763', 3, onward); st.nextBtn.hidden = true;
      st.ans = h('div', { class: 'pg-ans pg-bans', hidden: true }); st.go.el.hidden = true;
      c.stage.append(st.root = h('div', { class: 'pg-root' }, T && T.el, st.box, st.gran, st.bub, st.ans, st.goBtn, st.dingBtn, st.nextBtn, st.go.el)); pose('still'); c.onResize(layout); layout();
    },
    start() { next(); c.loop(dt => { if (!st || st.go.el.hidden) return; st.go.frame(dt); if (st && st.carry && st.go.pos) { const p = handAt(); st.right.el.style.transform = 'translate(' + px(p.x) + ',' + px(p.y) + ') rotate(' + (Math.sin(performance.now() / 60) * 7).toFixed(1) + 'deg) scale(.7)'; } }); },
    destroy() { c = null; st = null; T = null; }
  };
});

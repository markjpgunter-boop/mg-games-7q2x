'use strict';
/* ===================== STOP THE SQUARES, new look (25 Dec 2026) =====================
   The squares are square creatures, and a picture hides behind them. Pop spits them onto the board. Go! = Go jumps off his button and hops from
   square to square (the music plays); every eye on the board follows him. The class shouts "Stop!". Stop! = the music stops, Go stamps on the
   square he is on, and that creature leaves in its own way (EXITS: a new one each time, about a second). Everybody looks at the hole: "What is it?"
   Then Go! again, or Answer = Pop sucks in all the squares that are left (pop, pop, pop), and the word is under the picture.
   Nothing starts by itself. Same id, options and speeds as js/games/peek-a-boo.js, which the normal page still uses (the moving pictures too: sqPic). */
PdgShow.remake('peek', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', STEP = { slow: .5, normal: .3, fast: .17 }, KEYS = [0, 2, 4, 7, 9, 12];

  /* ---------- the square creatures: drawn here, 200 x 200, wobbly black line, colour that slips ---------- */
  const edge = s => {
    const p = Array.from({ length: 36 }, (_, i) => { const a = i / 18 * Math.PI, x = Math.cos(a), y = Math.sin(a), r = 90 / Math.pow(Math.pow(Math.abs(x), 7) + Math.pow(Math.abs(y), 7), 1 / 7) * (1 + .013 * Math.sin(3 * a + s * 1.7) + .011 * Math.sin(5 * a + s * 2.9)); return [100 + x * r, 100 + y * r]; });
    const mid = (a, b) => ((a[0] + b[0]) / 2).toFixed(1) + ' ' + ((a[1] + b[1]) / 2).toFixed(1); return 'M' + mid(p[35], p[0]) + p.map((q, i) => 'Q' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' ' + mid(q, p[(i + 1) % 36])).join('') + 'Z';
  };
  const EDGES = Array.from({ length: 8 }, (_, i) => edge(i)), K9 = 'stroke="#000" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"', open = (d, more) => '<path d="' + d + '" fill="#000" ' + K9 + '/>' + (more || ''), line = d => '<path d="' + d + '" fill="none" ' + K9 + '/>', tooth = d => '<path d="' + d + '" fill="#fff" stroke="#000" stroke-width="6" stroke-linejoin="round"/>';
  /* Each face: its eyes [x, y, how big], its mouth, and what else it has. */
  const FACES = [
    [[[68, 82, 24], [132, 82, 24]], open('M58 124Q100 136 142 122Q138 168 100 168Q64 168 58 124Z', '<path d="M78 156Q100 138 124 154Q114 166 100 166Q86 166 78 156Z" fill="#FF74B4"/>')],
    [[[100, 80, 38]], line('M62 146q10 -14 20 0t20 0t20 0t18 -2')],
    [[[54, 88, 18], [100, 72, 22], [146, 88, 18]], tooth('M56 126Q100 140 144 126Q142 160 100 162Q58 160 56 126Z') + '<path d="M78 133V157M100 136V161M122 133V157" stroke="#000" stroke-width="6"/>'],
    [[[66, 78, 29], [136, 88, 18]], '<ellipse cx="104" cy="142" rx="17" ry="20" fill="#000"/>'],
    [[[82, 76, 21], [121, 76, 21]], line('M58 126Q100 140 144 124') + tooth('M82 132V154H101V134M101 134V154H120V131')],
    [[[56, 84, 20], [144, 84, 20]], open('M60 124Q100 130 140 124Q132 152 100 152Q68 152 60 124Z', tooth('M70 126L78 144L88 128Z') + tooth('M112 128L122 144L130 126Z'))],
    [[[100, 86, 31]], line('M66 38Q100 26 134 40') + line('M60 134Q100 152 142 132') + '<path d="M102 144Q104 174 122 172Q138 168 132 138Z" fill="#FF74B4" ' + K9 + '/>'],
    [[[72, 88, 23], [128, 88, 23]], line('M48 58L88 66M152 58L112 66') + line('M72 144Q100 130 128 144')],
    [[[62, 74, 17], [104, 66, 17], [142, 80, 17], [84, 104, 14]], open('M74 134Q104 142 132 132Q128 160 102 160Q78 160 74 134Z')]
  ];
  function creature(i, col, face) {
    const d = EDGES[i % 8], [eyes, mouth] = FACES[face], slip = [[7, 6], [-6, 7], [6, -5], [-7, -5]][i % 4], C = (x, y, r, s) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + s + '/>', W8 = 'fill="#fff" stroke="#000" stroke-width="8"';
    const calm = eyes.map(([x, y, r]) => C(x, y, r, W8) + '<g class="pu" data-r="' + (r * .42).toFixed(1) + '">' + C(x, y, r * .5, 'fill="#000"') + C(x + r * .17, y - r * .2, r * .17, 'fill="#fff"') + '</g>').join('') + mouth;
    const flat = eyes.map(([x, y, r], k) => { const m = (eyes.length > 1 ? k * 2 < eyes.length - 1 || k === 0 : true) ? 1 : -1; return line('M' + (x - m * r * .6) + ' ' + (y - r * .55) + 'L' + (x + m * r * .5) + ' ' + y + 'L' + (x - m * r * .6) + ' ' + (y + r * .55)); }).join('') + line('M64 146q9 -13 18 0t18 0t18 0t18 0');
    const scared = eyes.map(([x, y, r]) => C(x, y, r * 1.12, W8) + C(x, y, Math.max(5, r * .24), 'fill="#000"')).join('') + '<ellipse cx="100" cy="148" rx="21" ry="24" fill="#000"/><ellipse cx="100" cy="162" rx="12" ry="8" fill="#FF74B4"/>';
    return '<svg viewBox="0 0 200 200"><rect class="bs" x="-1" y="-1" width="202" height="202" fill="#fff"/><g class="bd"><path d="' + d + '" fill="#fff"/><path class="cl" d="' + d + '" fill="' + col + '" transform="translate(' + slip.join(' ') + ')"/><path d="' + d + '" fill="none" stroke="#000" stroke-width="12" stroke-linejoin="round"/><g class="f0">' + calm + '</g><g class="f1">' + flat + '</g><g class="f2">' + scared + '</g></g></svg>';
  }
  /** A new board: neighbours never have the same colour, and the faces are mixed. */
  function board(n) {
    const from = rnd(6); let bag = [];
    return Array.from({ length: n * n }, (_, i) => { if (!bag.length) bag = shuffle(FACES.map((_, k) => k)); const col = S.COLS[(i % n + Math.floor(i / n) * 2 + from) % 6], el = h('div', { class: 'pg-sq' }); el.innerHTML = creature(i + rnd(8), col, bag.pop()); return { el, col, gone: false, eyes: [...el.querySelectorAll('.pu')].map(e => [e, +e.dataset.r]) }; });
  }

  /* ---------- where everything stands ---------- */
  function layout() {
    const { W, H, su: u } = c.size(), fs = Math.min(H - u * .85, W - u * 6.1), col = Math.min(W - fs - u * 1.45, u * 6.6), spare = Math.max(0, W - fs - col - u * 1.45), x = u * .45 + spare * .4, y = (H - u * .1 - fs) / 2, x0 = x + fs + u * .55 + spare * .15, xr = x0 + col;
    const bh = clamp(H * .17, u * 1.5, u * 1.8), b2 = H - u * .45 - bh, b1 = b2 - u * .4 - bh, top = u * .35, ph = Math.min(u * 3.5, b1 - top - u * 1.75, col * .62), bub = b1 - ph - top - u * .3; Object.assign(st, { u, W, H, fs, bx: x, x0, b1 });
    Object.assign(st.box.style, { left: px(x), top: px(y), width: px(fs), height: px(fs) }); st.box.style.setProperty('--c', st.col); fitWord();
    const at = (e, c1, t, hh) => { e.style.cssText = '--c:' + c1 + ';left:' + px(x0) + ';top:' + px(t) + ';width:' + px(col) + ';height:' + px(hh); }; at(st.goBtn, st.mode === 'run' || st.mode === 'stop' ? '#F03E40' : '#FFD430', b1, bh); at(st.ansBtn, '#5BC763', b2, bh); at(st.nextBtn, '#5BC763', b1, b2 + bh - b1);
    st.pop.at(xr - ph * .87 * (st.fat || 1), b1 + u * .02, ph * (st.fat || 1)); Object.assign(st.pop.bub.style, { left: px(x0), top: px(top), width: px(col), height: px(Math.min(bub, u * 1.9)) }); st.pop.fit();
    st.home = { x: x0 + Math.min(u * 1.25, (col - ph * .85) / 2), y: b1 + u * .04, h: Math.min(u * 2.5, ph * .86) }; if (st.go.mode === 'home' && (st.mode !== 'run' && st.mode !== 'stop')) st.go.home = Object.assign({}, st.home);
  }
  function fitWord() { const e = st.word.firstChild; let f = st.u * 1.25; e.style.fontSize = f + 'px'; for (let i = 0; i < 30 && (e.scrollWidth > st.word.clientWidth + 1 || e.offsetHeight > st.u * 1.62); i++) e.style.fontSize = (f *= .93) + 'px'; }
  /** A square on the board: its middle and its size, in pixels on the stage. */
  const place = q => { const r = q.el.getBoundingClientRect(), b = st.root.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, s: r.width }; };
  const spot = q => { const p = place(q); return { x: p.x, y: p.y + p.s * .43, h: p.s * .86 }; };
  /** Everybody on the board looks at this point (no smooth move: one drawing for each hop is easier for the iPad). */
  function eyes(x, y) { st.cells.forEach(q => { if (q.gone) return; const p = place(q), dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / p.s); q.eyes.forEach(([e, r]) => e.setAttribute('transform', 'translate(' + (dx / d * r * k).toFixed(1) + ' ' + (dy / d * r * k).toFixed(1) + ')')); }); }
  function buttons() {
    const m = st.mode, run = m === 'run' || m === 'stop'; st.goBtn.querySelector('span').textContent = run ? 'Stop!' : 'Go!'; st.goBtn.style.setProperty('--c', run ? '#F03E40' : '#FFD430');
    st.goBtn.classList.toggle('off', !(m === 'ready' || m === 'run' || (m === 'look' && st.cells.some(q => !q.gone)))); st.ansBtn.classList.toggle('off', !(m === 'look' || m === 'run')); st.goBtn.hidden = m === 'done';
  }

  /* ---------- a round ---------- */
  function next() {
    if (!st) return; if (st.i >= c.items.length) return c.finish(); const it = c.items[st.i], n = +c.g.grid || 4, my = ++st.token; Object.assign(st, { it, at: -1, opened: 0, mode: 'deal', fat: 1, wait: null, col: S.COLS[(st.i + 1) % 6] }); c.progress(st.i + 1, c.items.length);
    [it, c.items[st.i + 1]].forEach(o => { const f = o && (sqMoving(o) || o.image); if (f) new Image().src = f; });   // the pictures are ready before anybody can see them
    st.box.classList.remove('lit'); st.nextBtn.hidden = true; st.ansBtn.hidden = false; st.ansBtn.classList.remove('ring'); st.cells = board(n); st.grid.style.gridTemplate = 'repeat(' + n + ',1fr)/repeat(' + n + ',1fr)'; st.grid.classList.remove('down'); st.grid.replaceChildren(...st.cells.map(q => q.el)); st.pop.say(''); layout(); buttons();
    // the new picture only goes behind the squares when the last one is down, so nobody sees it
    S.deal(st.cells.map(q => q.el), st.pop, st.root, c, Math.round(clamp(900 / (n * n), 32, 75)), () => { if (!st || st.token !== my) return; st.grid.classList.add('down'); const p = sqPic(it); p.classList.add('pg-seen'); st.view.replaceChildren(p); st.word.firstChild.textContent = ''; st.mode = 'ready'; eyes(st.home.x, st.home.y - st.home.h / 2); st.pop.say('Ready?'); buttons(); });
  }
  function go() {
    if (!st || (st.mode !== 'ready' && st.mode !== 'look')) return; Sfx.unlock(); st.mode = 'run'; buttons(); st.pop.say('Shout “Stop!”'); if (c.g.music !== 'off') { if (PdgMusic.playing) PdgMusic.mix('full'); else PdgMusic.start('squares'); } S.fx('zip'); hop(true);
  }
  const main = () => { if (st) st.mode === 'run' ? stop() : go(); };
  const dark = () => st.cells.forEach(q => q.el.classList.remove('on'));
  function hop(first) {
    const left = st.cells.map((q, i) => i).filter(i => !st.cells[i].gone); if (!left.length) return; const i = c.g.order === 'order' ? left.find(k => k > st.at) ?? left[0] : (l => l[rnd(l.length)])(left.length > 1 ? left.filter(k => k !== st.at) : left);
    const q = st.cells[i], p = spot(q), secs = first ? .4 : Math.min(.15, st.step * .5); st.at = i; st.t = 0; st.due = secs + (first ? st.step : st.step - secs); st.landed = false; dark();
    st.go.leap(p, secs, first ? st.u * 1.6 : p.h * .5, () => { if (!st || st.at !== i) return; st.landed = true; q.el.classList.add('on'); eyes(p.x, p.y - p.h / 2); S.fx('hop', .14, Math.pow(2, KEYS[st.hops++ % 6] / 12)); if (st.wait) { const f = st.wait; st.wait = null; f(); } });
  }
  function stop() {
    if (!st || st.mode !== 'run') return; Sfx.unlock(); st.mode = 'stop'; buttons(); PdgMusic.mix('off', .03); st.pop.say(''); const my = st.token, q = st.cells[st.at], stamp = () => {
      const p = spot(q), w = h('b', { class: 'pg-word pg-stopw', style: 'left:' + px(clamp(p.x, st.bx + st.u * 1.6, st.bx + st.fs - st.u * 1.4)) + ';top:' + px(Math.max(st.u * .95, p.y - p.h * 1.7)) }, 'Stop!'); st.root.append(w); setTimeout(() => w.remove(), 900); S.fx('zip', .24, 1.15); c.later(() => { if (st && st.token === my) q.el.classList.add('sc'); }, 90);
      st.go.leap(p, .34, p.h * .95, () => { if (!st || st.token !== my) return; S.fx('thump'); if (st.box.animate) st.box.animate([{ transform: 'none' }, { transform: 'translateY(' + px(st.u * .13) + ') rotate(.5deg)' }, { transform: 'translateY(' + px(-st.u * .06) + ') rotate(-.3deg)' }, { transform: 'none' }], { duration: 260 }); leave(q); });
    }; if (st.landed) stamp(); else st.wait = stamp;
  }
  /** The square goes: Go jumps home, and something happens to it. */
  function leave(q) {
    const my = st.token, K = kit(q); q.gone = true; st.opened++; q.el.classList.remove('on'); st.go.leap(Object.assign({}, st.home), .5, st.u * 1.5, () => S.fx('bounce', .2), 1);
    if (!st.bag.length) { st.bag = shuffle(Object.keys(EXITS)); if (st.bag[st.bag.length - 1] === st.last) st.bag.unshift(st.bag.pop()); } st.last = st.bag.pop(); const secs = EXITS[st.last](K);
    c.later(() => { K.clear(); if (!st || st.token !== my) return; st.mode = 'look'; if (st.cells.some(o => !o.gone)) eyes(K.x, K.y); st.pop.say('What is it?'); buttons(); }, secs * 1000);
  }
  /** Answer: Pop sucks in the squares that are left, the nearest first. */
  function answer() {
    if (!st || (st.mode !== 'run' && st.mode !== 'look')) return; Sfx.unlock(); const my = ++st.token, on = () => st && st.token === my, it = st.it, run = st.mode === 'run'; st.mode = 'eat'; st.wait = null; dark(); buttons(); PdgMusic.mix('off', .05); st.pop.say(''); st.i++; if (st.i >= c.items.length) c.stopClock();
    S.bell(.2); st.ansBtn.classList.add('ring'); S.friend(st.ansBtn.querySelector('img')); c.record(it, true, plural(st.opened, 'square') + ' opened'); if (run) st.go.leap(Object.assign({}, st.home), .5, st.u * 1.5, null, 1);
    const m = st.pop.mouth(), left = st.cells.filter(q => !q.gone).map(q => ({ q, d: Math.hypot(m.x - place(q).x, m.y - place(q).y) })).sort((a, b) => a.d - b.d).map(o => o.q), gap = left.length ? clamp(1000 / left.length, 45, 95) : 0; left.forEach(q => q.el.classList.add('sc')); st.pop.chew(true);
    left.forEach((q, k) => c.later(() => {
      if (!on()) return; const K = kit(q), dx = m.x - K.x, dy = m.y - K.y, r = k % 2 ? 1 : -1; q.gone = true; K.a([K.t(0, 0), K.t(-dx * .06, -dy * .06, -8 * r, 1.06), K.t(dx * .55, dy * .55 - st.u * .7, 120 * r, .55), K.t(dx, dy, 300 * r, .05)], 360, 'ease-in'); c.later(() => { K.clear(); if (!on()) return; st.pop.gulp(); S.cork(.3, .85 + .9 * k / Math.max(8, left.length)); }, 340);
    }, 180 + k * gap));
    c.later(() => {
      if (!on()) return; const n = st.opened; st.pop.chew(false); st.mode = 'done'; if (left.length > 9) { st.fat = 1.1; c.later(() => { if (on()) S.fx('burp', .3); }, 1500); }
      st.word.firstChild.textContent = c.word(it); st.box.classList.add('lit'); st.ansBtn.hidden = true; st.nextBtn.hidden = false; st.nextBtn.querySelector('span').textContent = st.i >= c.items.length ? 'Finish' : 'Next'; st.nextBtn.classList.remove('in'); void st.nextBtn.offsetWidth; st.nextBtn.classList.add('in'); layout(); buttons(); S.fx('swish', .2);
      st.pop.say(n ? (n <= (+c.g.grid || 4) ? 'Only ' : '') + plural(n, 'square') + '!' : 'Wow!'); c.later(() => { if (on()) c.say(it); }, 260);
    }, 180 + left.length * gap + (left.length ? 330 : 120));
  }

  /* ---------- how a square leaves ---------- */
  /** What an exit works with: el = the square, now free above the board (x, y = its middle, s = its size); a = move it, on = later, tween = every frame, add = something extra. */
  function kit(q) {
    const p = place(q), my = st.token, el = h('div', { class: 'pg-sqf', style: 'left:' + px(p.x - p.s / 2) + ';top:' + px(p.y - p.s / 2) + ';width:' + px(p.s) + ';height:' + px(p.s) }), mine = [el]; el.append(q.el.firstChild); if (q.el.classList.contains('sc')) el.classList.add('sc'); st.fly.append(el);
    const K = { el, q, x: p.x, y: p.y, s: p.s, u: st.u, W: st.W, H: st.H, svg: el.firstChild };
    K.t = (x, y, r, sx, sy) => 'translate(' + px(x) + ',' + px(y) + ') rotate(' + (r || 0) + 'deg) scale(' + (sx == null ? 1 : sx) + ',' + (sy == null ? sx == null ? 1 : sx : sy) + ')';
    /** list = K.t(…), or [K.t(…), when from 0 to 1]; the square stays where the last one says. */
    K.a = (list, ms, ease, e) => { const f = list.map(o => Array.isArray(o) ? { transform: o[0], offset: o[1] } : { transform: o }); e = e || el; if (e.animate) e.animate(f, { duration: ms, easing: ease || 'ease-in-out' }); e.style.transform = f[f.length - 1].transform; };
    K.on = (fn, s) => c.later(() => { if (st && st.token === my) fn(); }, s * 1000); K.tween = (s, fn, cb) => st.tw.push({ t: 0, s, fn, cb, on: () => st && st.token === my });
    K.add = (html, under) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('class', 'pg-over2'); e.setAttribute('width', K.W); e.setAttribute('height', K.H); e.innerHTML = html || ''; mine.push(e); st.fly.insertBefore(e, under ? el : null); return e; };
    K.actor = (names, hh, ar) => { const e = h('div', { class: 'pg-act', style: 'width:' + px(hh * ar) + ';height:' + px(hh) }, names.map(n => S.img(n))); [...e.children].forEach((k, i) => { if (i) k.style.visibility = 'hidden'; }); mine.push(e); st.fly.append(e); return e; };
    K.in = html => K.svg.insertAdjacentHTML('afterbegin', html); K.hide = () => { el.style.visibility = 'hidden'; }; K.clear = () => mine.forEach(e => e.remove()); return K;
  }
  const lerp = (a, b, e) => a + (b - a) * e;
  const EXITS = {
    /** It grows legs and runs away. */
    legs(K) {
      const { s, x, u } = K, leg = (n, a) => '<g class="lg' + n + '" style="transform-origin:' + a + 'px 180px"><path d="M' + a + ' 180V236h-22" fill="none" stroke="#000" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>'; K.in(leg(1, 66) + leg(2, 134)); S.fx('boing', .2);
      K.a([K.t(0, 0), K.t(0, -s * .36, 4, .94, 1.08), K.t(0, -s * .28)], 230, 'ease-out'); K.on(() => { S.fx('run'); K.el.classList.add('runs'); K.a([K.t(0, -s * .28), K.t(-x - s - u, -s * .28, -9)], 640, 'cubic-bezier(.5,0,.85,.7)'); }, .24); return .92;
    },
    /** It hangs on one nail, swings, and falls. */
    nail(K) {
      const { s, y, H } = K, e = K.el, n = K.add('<circle cx="' + (K.x - s * .4) + '" cy="' + (y - s * .4) + '" r="' + s * .06 + '" fill="#fff" stroke="#000" stroke-width="' + s * .035 + '"/>'); e.style.transformOrigin = '10% 10%'; S.fx('boing', .22);
      K.a([K.t(0, 0), [K.t(0, 0, 74), .28], [K.t(0, 0, 24), .52], [K.t(0, 0, 58), .74], K.t(0, 0, 42)], 640); K.on(() => { n.remove(); S.fx('fall', .24, 1.4); K.a([K.t(0, 0, 42), K.t(-s * .1, H - y + s * 1.5, 110)], 430, 'cubic-bezier(.5,0,.9,.6)'); }, .64); return 1.05;
    },
    /** It blows up like a balloon. Bang! */
    balloon(K) {
      const { s, x, y } = K; S.fx('inflate'); K.a([K.t(0, 0), [K.t(0, 0, -4, 1.14), .25], [K.t(0, 0, 3, 1.1), .35], [K.t(0, 0, 5, 1.32), .62], [K.t(0, 0, -3, 1.27), .72], K.t(0, 0, 0, 1.55)], 620);
      K.on(() => { K.hide(); S.fx('pop', .44); const b = K.add(), bits = Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * 6.283 + Math.random() * .5, r: Math.random() * 360 })); K.tween(.3, e => { const r0 = s * (.35 + .55 * e), r1 = s * (.75 + .4 * e), w = s * .06 * (1 - e * .8); b.innerHTML = Array.from({ length: 9 }, (_, i) => { const a = (i + .5) / 9 * 6.283; return '<path d="M' + (x + Math.cos(a) * r0) + ' ' + (y + Math.sin(a) * r0) + 'L' + (x + Math.cos(a) * r1) + ' ' + (y + Math.sin(a) * r1) + '" stroke="#000" stroke-width="' + w + '" stroke-linecap="round"/>'; }).join('') + bits.map(o => '<rect x="' + -s * .09 + '" y="' + -s * .06 + '" width="' + s * .18 + '" height="' + s * .12 + '" rx="' + s * .04 + '" transform="translate(' + (x + Math.cos(o.a) * s * (.2 + e)) + ' ' + (y + Math.sin(o.a) * s * (.2 + e) + s * .5 * e * e) + ') rotate(' + (o.r + 400 * e) + ') scale(' + (1 - e * .5) + ')" fill="' + K.q.col + '" stroke="#000" stroke-width="' + s * .035 + '"/>').join(''); }, () => { b.innerHTML = ''; }); }, .62); return .95;
    },
    /** Fire under it, and up it goes. */
    rocket(K) {
      const { s, y } = K; K.in('<g class="fire"><path d="M52 184Q34 236 64 250Q70 282 100 296Q130 282 136 250Q166 236 148 184Z" fill="#FF9130" stroke="#000" stroke-width="11" stroke-linejoin="round"/><path d="M78 186Q70 226 100 250Q130 226 122 186Z" fill="#FFD430"/></g>'); K.el.classList.add('fires'); S.fx('rocket', .3);
      const j = s * .035; K.a([K.t(0, 0), K.t(j, 0, 2), K.t(-j, j, -2), K.t(j, 0, 2), K.t(-j, j, -2), K.t(j, 0, 1), K.t(0, j * 2, 0, 1.05, .93)], 320); K.on(() => K.a([K.t(0, j * 2, 0, 1.05, .93), K.t(0, -y - s * 2, 3, .93, 1.12)], 460, 'cubic-bezier(.6,0,.9,.5)'), .32); return .85;
    },
    /** It melts and runs down the board. */
    melt(K) {
      const { s, y, H } = K, drip = (x, w, l, d) => '<path class="dr" style="animation-delay:' + d + 's" d="M' + (x - w) + ' 172V' + (190 + l) + 'a' + w + ' ' + w + ' 0 0 0 ' + w * 2 + ' 0V172Z" fill="' + K.q.col + '" stroke="#000" stroke-width="11"/>'; K.in(drip(46, 13, 34, .1) + drip(92, 16, 62, .04) + drip(146, 14, 44, .16)); K.el.style.transformOrigin = '50% 100%'; S.fx('melt');
      K.a([K.t(0, 0), [K.t(0, 0, 0, 1.04, .86), .25], [K.t(0, s * .05, 0, 1.1, .5), .7], K.t(0, s * .1, 0, 1.14, .3)], 620, 'ease-in'); K.on(() => { S.fx('slide', .2, 1.2); K.a([K.t(0, s * .1, 0, 1.14, .3), [K.t(0, s * .5, 0, .8, .7), .35], K.t(0, H - y + s * 1.3, 0, .6, .8)], 400, 'ease-in'); }, .62); return 1.05;
    },
    /** It cracks in two, and the halves fall. */
    crack(K) {
      const { s, y, H, el } = K, Z = [[53, 0], [42, 20], [59, 38], [41, 58], [58, 78], [48, 100]], two = el.cloneNode(true), cut = (e, l) => { e.style.webkitClipPath = e.style.clipPath = 'polygon(' + l.map(p => p[0] + '% ' + p[1] + '%').join(',') + ')'; }; S.fx('crack'); K.svg.insertAdjacentHTML('beforeend', '<path class="ck" d="M' + Z.map(p => p[0] * 2 + ' ' + p[1] * 2).join('L') + '" fill="none" stroke="#000" stroke-width="13" stroke-linejoin="round"/>'); K.a([K.t(0, 0), K.t(0, 0, 3, 1.04), K.t(0, 0, -3, 1.04), K.t(0, 0)], 170);
      K.on(() => { two.innerHTML = el.innerHTML; two.className = el.className; st.fly.append(two); const old = K.clear; K.clear = () => { old(); two.remove(); }; cut(el, [[-20, -20], [53, -20], ...Z, [48, 120], [-20, 120]]); cut(two, [[120, -20], [53, -20], ...Z, [48, 120], [120, 120]]); S.fx('fall', .14, 1.7); K.a([K.t(0, 0), [K.t(-s * .16, -s * .12, -14), .3], K.t(-s * .9, H - y + s * 1.4, -95)], 620, 'ease-in'); K.a([K.t(0, 0), [K.t(s * .16, -s * .08, 16), .3], K.t(s * .9, H - y + s * 1.4, 105)], 660, 'ease-in', two); }, .24); return .95;
    },
    /** Pop is hungry. */
    eaten(K) {
      const m = st.pop.mouth(), dx = m.x - K.x, dy = m.y - K.y; st.pop.chew(true); S.fx('breath', .3, 1.5); K.a([K.t(0, 0), [K.t(-dx * .03, -dy * .03, -6, .96, 1.04), .18], [K.t(dx * .03, dy * .03, 7, 1.1, .92), .4], [K.t(dx * .6, dy * .6 - st.u * .8, 150, .6), .75], K.t(dx, dy, 330, .05)], 640, 'ease-in'); K.on(() => { K.hide(); st.pop.gulp(); S.fx('chomp', .36, 1.1); }, .62); K.on(() => { st.pop.chew(false); if (Math.random() < .4) S.fx('burp', .3); }, .85); return .98;
    },
    /** The frog's long tongue. */
    frog(K) {
      const { u, s, H } = K, hh = u * 3.1, w = hh * .975, mid = st.bx + st.fs / 2, fx0 = K.x < mid ? mid + st.fs * .24 : mid - st.fs * .24, face = K.x > fx0 ? 1 : -1, e = K.actor(['frog', 'frog-open'], hh, .975), t = K.add(), y0 = H + u * .15, put = v => K.t(fx0 - w / 2, y0 - hh + v * hh * 1.1, 0, face, 1), m = { x: fx0 + .16 * w * face, y: y0 - .58 * hh };
      const tongue = p => { const l = q => '<path d="M' + m.x + ' ' + m.y + 'L' + p.x + ' ' + p.y + '" stroke-linecap="round" fill="none" ' + q + '/>'; t.innerHTML = l('stroke="#000" stroke-width="' + u * .52 + '"') + l('stroke="#FF74B4" stroke-width="' + u * .3 + '"') + '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + u * .42 + '" fill="#FF74B4" stroke="#000" stroke-width="' + u * .11 + '"/>'; }; S.fx('ribbit', .3); K.a([put(1), [put(-.06), .75], put(0)], 220, 'ease-out', e);
      K.on(() => { [...e.children].forEach((k, i) => { k.style.visibility = i ? '' : 'hidden'; }); S.fx('tongue'); K.tween(.1, v => tongue({ x: lerp(m.x, K.x, v), y: lerp(m.y, K.y, v) }), () => { K.tween(.16, v => { const q = .06 * Math.sin(v * Math.PI * 2); tongue({ x: lerp(K.x, m.x, q), y: lerp(K.y, m.y, q) }); K.el.style.transform = K.t((m.x - K.x) * q, (m.y - K.y) * q, q * 120); }, () => K.tween(.2, v => { const p = { x: lerp(K.x, m.x, v), y: lerp(K.y, m.y, v) }; tongue(p); K.el.style.transform = K.t(p.x - K.x, p.y - K.y, 70 * v, lerp(1, .22, v)); }, () => { t.innerHTML = ''; K.hide(); [...e.children].forEach((k, i) => { k.style.visibility = i ? 'hidden' : ''; }); S.fx('chomp', .3); K.a([put(0), [K.t(fx0 - w / 2, y0 - hh, 0, face * 1.2, .9), .4], put(0)], 240, 'ease-out', e); K.on(() => K.a([put(0), put(1)], 200, 'ease-in', e), .26); })); }); }, .22); return 1.2;
    },
    /** A UFO beams it up. */
    ufo(K) {
      const { u, s, x, y } = K, hh = u * 1.9, w = hh * 1.42, e = K.actor(['ufo'], hh, 1.42), b = K.add('', true), y1 = Math.max(hh * .62, y - s * 1.05), put = (dx, yy, r) => K.t(x + dx - w / 2, yy - hh / 2, r); S.fx('ufo'); K.a([put(-u * 1.5, -hh, 14), [put(u * .15, y1, -6), .8], put(0, y1)], 340, 'ease-out', e);
      const beam = (yy, k) => { b.innerHTML = '<path d="M' + (x - w * .16) + ' ' + (y1 + hh * .1) + 'H' + (x + w * .16) + 'L' + (x + s * .62 * k) + ' ' + yy + 'H' + (x - s * .62 * k) + 'Z" fill="#FFF1A8" stroke="#000" stroke-width="' + u * .09 + '" stroke-linejoin="round"/>'; };
      K.on(() => K.tween(.1, v => beam(lerp(y1 + hh * .2, y + s * .6, v), v), () => { S.fx('swish', .18, .8); K.tween(.36, v => { beam(y + s * .6, 1); K.el.style.transform = K.t(Math.sin(v * 14) * s * .04, (y1 + hh * .25 - y) * v * v, Math.sin(v * 12) * 12, lerp(1, .16, v)); }, () => { K.hide(); b.innerHTML = ''; S.fx('zip', .26); K.a([put(0, y1), [put(-u * .4, y1 + u * .15, -8), .3], put(u * 5, -hh * 1.6, 16)], 380, 'ease-in', e); }); }), .34); return 1.2;
    },
    /** The monkey steals it. */
    monkey(K) {
      const { u, s, x, y } = K, M = st.monkey, hh = Math.max(s * .95, u * 2.1), at = { x: x - s * .15, y: Math.min(K.H - u * .1, y + s * .5 + hh * .3), h: hh }, out = { x: -u * 3, y: at.y, h: hh }; M.el.hidden = false; S.fx('run', .22); S.fx('monkey');
      M.dash(out, at, .36, () => { if (!st) return; S.fx('place'); let live = true; const x0 = K.x, y0 = K.y; K.tween(.12, v => { K.el.style.transform = K.t((at.x - x0) * v, (at.y - hh * 1.04 - s * .24 - y0) * v, -8 * v, lerp(1, .72, v)); }, () => { S.fx('run', .22); M.dash(at, out, .5, () => { live = false; if (st) st.monkey.el.hidden = true; }); const carry = () => { if (!live || !M.pos) return; K.el.style.transform = K.t(M.pos.x - x0, M.pos.y - hh * 1.04 - s * .24 - y0, Math.sin(M.pos.x / u * 2) * 9, .72); }; K.tween(.5, carry); }); }); return 1.08;
    }
  };

  return {
    blurb: 'Go hops over the square creatures, and a picture hides behind them. Shout “Stop!” and that square runs away, melts or gets eaten. What is it?',
    options: old.options.map(o => o.key === 'order' ? Object.assign({}, o, { label: 'Go hops' }) : o),
    init(ctx) {
      c = ctx; st = { i: 0, token: 0, mode: 'idle', step: STEP[c.g.speed] || STEP.normal, hops: 0, t: 0, due: 9, at: -1, cells: [], bag: [], tw: [], fat: 1, col: S.COLS[1], pop: S.host(), go: S.go(), monkey: S.go('monkey'), u: c.size().su };
      st.view = h('div', { class: 'pg-view' }); st.word = h('div', { class: 'pg-bword' }, h('span')); st.grid = h('div', { class: 'pg-sqs' }); st.fly = h('div', { class: 'pg-fly' }); st.monkey.el.hidden = true; st.monkey.el.style.zIndex = 5;
      st.box = h('div', { class: 'pg-bbox pdg-w pdg-w4', onpointerdown: e => { if (st && st.mode === 'run') { e.preventDefault(); stop(); } }, onclick: () => { if (st && st.mode === 'done') c.say(st.it); } }, h('div', { class: 'pg-bin' }, st.view, st.word), st.grid, c.canSpeak && S.speaker(e => { e.stopPropagation(); if (st.mode === 'done') c.say(st.it); }));
      st.goBtn = S.button('Go!', '#FFD430', 5, main); st.goBtn.classList.add('n'); st.ansBtn = S.button('Answer', '#5BC763', 1, answer, 'ding'); st.nextBtn = S.button('Next', '#5BC763', 3, () => { if (st && st.mode === 'done') next(); }); st.nextBtn.classList.add('n'); st.nextBtn.hidden = true;
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.box, st.pop.el, st.pop.bub, st.goBtn, st.ansBtn, st.nextBtn, st.monkey.el, st.fly, st.go.el)); if (c.g.music !== 'off') PdgMusic.ready('squares'); c.onResize(layout); layout();
    },
    start() {
      next(); c.loop(dt => {
        if (!st) return; st.pop.frame(dt); st.go.frame(dt); if (!st.monkey.el.hidden) st.monkey.frame(dt); if (st.mode === 'run' && !st.wait && (st.t += dt) >= st.due) hop();
        if (st.tw.length) { const now = st.tw; st.tw = []; now.forEach(w => { if (!w.on()) return; w.t += dt; const v = Math.min(1, w.t / w.s); w.fn(v); if (v < 1) st.tw.push(w); else if (w.cb) w.cb(); }); }
      });
    },
    destroy() { PdgMusic.stop(.3); c = null; st = null; }
  };
});

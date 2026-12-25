'use strict';
/* ===================== TEAM LETTERS, new look (25 Dec 2026): the balloon ride =====================
   The rules are the same as before: choose letters, a right one gives a point for every time it is in the word, a wrong one costs a balloon, and "Guess!"
   is for saying the whole word (right = a point for every letter that is still hidden, and 2 more). New: Whole class is the default, with one basket; with
   teams everybody has their own basket, in their own colour.
   Three creatures sit in a basket under a bunch of balloons. A right letter: Go jumps up from below, bumps the basket, and up they go. The world moves, not the
   basket, so one letter always goes the same long way, and somebody new comes past at every stop. A wrong letter hangs under the basket, and somebody bursts a
   balloon (PdgSky.POP in sky-jokes.js). The word is right: up through the clouds to Ding and Tada. No balloons left: down they go, to one of the funny landings
   (PdgSky.LAND); a team that has no balloons just drops out of the window until the next word.
   Same id and options as js/games/team-letters.js, which the normal page still uses. Drawings: tools/draw_sky.py.
   In the window: v = one unit of a basket (a balloon is about 1 wide), alt = how high they are (pixels), g = where the grass is when alt = 0. */
PdgShow.remake('teamletters', old => {
  let c = null, st = null, T = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', ABC = 'abcdefghijklmnopqrstuvwxyz'.split(''), NS = 'http://www.w3.org/2000/svg', isAZ = ch => /^[a-z]$/i.test(ch), lerp = (a, b, t) => a + (b - a) * t;
  const svg = (n, cls) => h('img', { src: 'pics/pdg/' + n + '.svg', class: cls || '', alt: '', draggable: 'false' }), show = ch => O.letterCase === 'upper' ? ch.toUpperCase() : ch;
  const EASE = { lin: t => t, out: t => 1 - (1 - t) * (1 - t), in: t => t * t, io: t => t * t * (3 - 2 * t), back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2) };
  /* Tada doesn't ride: he waits at the top. */
  const PAINT = { '#FF7A72': 6, '#6BA2FF': 2, '#5BC763': 4, '#FF74B4': 3 }, CUTE = ['eek', 'teehee', 'zonk'], RIDERS = ['arms', 'bean', 'bigeye', 'blob', 'cyclops', 'flip', 'kidney', 'lolly', 'pear', 'plank', 'red', 'runner', 'shaggy', 'sun', 'tall', 'teeth', 'three'];
  /* Where n balloons hang, seen from the ring where all the strings meet (0, 0). The first ones are in front. */
  const BUNCH = [[], [[0, -1.7]], [[-.52, -1.6], [.52, -1.6]], [[-.86, -1.5], [.86, -1.5], [0, -1.85]], [[-.55, -1.45], [.55, -1.45], [-.56, -2.55], [.56, -2.55]], [[-.95, -1.55], [.95, -1.55], [0, -1.7], [-.54, -2.7], [.54, -2.7]], [[-.98, -1.5], [.98, -1.5], [0, -1.62], [-1, -2.6], [1, -2.6], [0, -2.78]],
    [[-.52, -1.4], [.52, -1.4], [-1.05, -2.3], [1.05, -2.3], [0, -2.45], [-.52, -3.42], [.52, -3.42]], [[-.98, -1.5], [.98, -1.5], [0, -1.6], [-1, -2.58], [1, -2.58], [0, -2.72], [-.53, -3.65], [.53, -3.65]]];
  const RIM = 1.45, DEEP = 1.3, FOOT = RIM + .5, HIGH = 1.5;   // the basket under the ring: its edge, how deep it is, where the creatures stand, how tall they are

  /* ---------- a small clock for everything that moves: it is emptied when the next word comes, so nothing is left over ---------- */
  function run(ms, fn, done, wait) { const x = { t: -(wait || 0) / 1000, d: Math.max(.001, ms / 1000), fn, done }; st.jobs.push(x); return x; }
  const at = (ms, fn) => run(1, null, fn, ms);
  function tickJobs(dt) { const js = st.jobs; for (const x of js.slice()) { if (x.off) continue; x.t += dt; if (x.t < 0) continue; const u = Math.min(1, x.t / x.d); if (x.fn) x.fn(u); if (u >= 1) { x.off = true; if (x.done) x.done(); if (!st || st.jobs !== js) return; } } st.jobs = js.filter(x => !x.off); }

  /* ---------- things in the window ---------- */
  /** A picture that is moved by hand: x, y = where its point (ax, ay) is, r = turned, sx / sy = stretched, o = how visible. w = width in units of v. */
  function act(what, w, o) {
    o = o || {}; const el = h('div', { class: 'pc-act ' + (o.cls || '') }, typeof what === 'string' ? svg(what) : what), ax = o.ax == null ? 50 : o.ax, ay = o.ay == null ? 50 : o.ay, A = { el, x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 };
    el.style.width = px(w * st.v); el.style.transformOrigin = ax + '% ' + ay + '%'; (o.layer || st.top).append(el);
    A.put = p => { if (p) Object.assign(A, p); el.style.transform = 'translate(calc(' + px(A.x) + ' - ' + ax + '%),calc(' + px(A.y) + ' - ' + ay + '%)) rotate(' + A.r.toFixed(1) + 'deg) scale(' + A.sx.toFixed(3) + ',' + A.sy.toFixed(3) + ')'; el.style.opacity = A.o; return A; };
    A.go = (p, ms, x, done) => { x = x || {}; const a = {}, e = EASE[x.ease || 'io'], ks = Object.keys(p); ks.forEach(k => { a[k] = A[k]; }); return run(ms, u => { const q = e(u); ks.forEach(k => { A[k] = lerp(a[k], p[k], q); }); A.put(); }, done, x.wait); };
    A.bye = () => el.remove(); return A.put();
  }
  /** Small things that fly off by themselves: puff, star, confetti, straw, mud, drop, rubber (pieces of a balloon, o.col). */
  function bits(kind, x, y, n, o) {
    o = o || {}; const R = Math.random, v = st.v;
    for (let i = 0; i < n; i++) {
      const s = v * ({ puff: .5, star: .42, confetti: .24, straw: .5, mud: .3, drop: .24, rubber: .26 }[kind]) * (o.k || 1) * (.7 + R() * .7), e = h('i', { class: 'pc-bit ' + kind }, kind === 'star' && S.img('star'), kind === 'straw' && svg('sky/straw')); Object.assign(e.style, { width: px(s), height: px(s), margin: px(-s / 2) }); if (kind === 'confetti') e.style.background = S.COLS[i % 6]; if (o.col) e.style.background = o.col; st.over.append(e);
      const x0 = x + (R() - .5) * (o.w || 0) * v, y0 = y, a = R() * 6.28, far = (o.far || 1.5) * v * (.5 + R() * .7), dx = Math.cos(a) * far, dy = Math.sin(a) * far + (o.dy || 0) * v, T0 = (p, q, k) => 'translate(' + px(p) + ',' + px(q) + ') rotate(' + (kind === 'puff' ? 0 : R() * 300).toFixed(0) + 'deg) scale(' + k + ')', fall = { confetti: 1.8, straw: 1.6, mud: 2.2, drop: 2.2, rubber: 1.2 }[kind] || 0;
      if (!e.animate) { e.remove(); continue; } const an = e.animate([{ transform: T0(x0, y0, .2), opacity: 1 }, { transform: T0(x0 + dx * .6, y0 + dy * .7, 1), opacity: 1, offset: .45 }, { transform: T0(x0 + dx, y0 + dy + fall * v, .7), opacity: kind === 'star' ? 1 : 0 }], { duration: (o.ms || 700) * (.8 + R() * .4), fill: 'backwards', easing: 'ease-out' }); an.onfinish = () => e.remove();
    }
  }
  const tile = ch => h('b', { class: 'pc-tile' }, show(ch));

  /* ---------- a basket with its balloons and its creatures ---------- */
  function basket(i, crew, cols) {
    const ns = document.createElementNS(NS, 'svg'), strings = document.createElementNS(NS, 'path'), ropes = document.createElementNS(NS, 'path'), hang = document.createElementNS(NS, 'path'); ns.append(strings, ropes, hang); [strings, ropes, hang].forEach(p => p.setAttribute('class', 'tl-str'));
    const hat = h('div', { class: 'tl-bunch' }), back = svg('sky/basket-back', 'tl-back'), front = svg('sky/basket', 'tl-front'), bag = h('div', { class: 'tl-bag' }), el = h('div', { class: 'tl-b' }, ns, hat, back, crew.map(k => k.el), front, bag);
    const B = { i, el, crew, x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, r: 0, vr: 0, shake: 0, bal: [], tiles: [], t: Math.random() * 9, out: false, auto: true, col: cols };
    /** A new balloon is blown up on its string. */
    B.blow = col => { const b = { el: h('div', { class: 'tl-bal' }, svg('sky/balloon-' + col)), col, x: 0, y: -.4, vx: 0, vy: 0, k: 0, puff: 0, ph: Math.random() * 6 }; B.bal.push(b); hat.append(b.el); return b; };
    /** A point of the basket (in units, from the ring) as a place in the window. */
    B.P = (x, y) => { const a = B.r / 57.3, v = st.v, q = Math.cos(a), s = Math.sin(a); return { x: B.x + (x * q - y * s) * v, y: B.y + (x * s + y * q) * v }; };
    B.lose = b => { B.bal = B.bal.filter(x => x !== b); b.el.remove(); };
    B.kick = k => { B.vy -= k * st.v; };
    B.size = () => { const v = st.v; el.style.setProperty('--v', px(v)); const n = crew.length; crew.forEach((k, j) => { const a = PDG_WIDE[k.who] || 1, hh = Math.min(HIGH, 1.34 / a) * (k.i === 0 && n > 2 ? 1.08 : 1); k.h = hh; Object.assign(k.el.style, { width: px(hh * a * v), height: px(hh * v), left: px((k.i * (n > 2 ? .68 : .5) - hh * a / 2) * v), top: px((FOOT - hh) * v) }); }); };
    /** The wrong letter hangs under the basket. */
    B.add = ch => { const e = tile(ch); B.tiles.push(e); if (B.tiles.length > 8) B.tiles.shift().remove(); bag.append(e); B.tiles.forEach((x, k, l) => { const row = Math.floor(k / 4), m = Math.min(4, l.length - row * 4), dx = (k % 4 - (m - 1) / 2) * .56, dy = RIM + DEEP + .16 + row * .56 + (k % 2) * .1; x.p = [dx, dy]; x.style.left = px((dx - .25) * st.v); x.style.top = px(dy * st.v); }); };
    B.frame = dt => {
      B.t += dt; const v = st.v, t = B.t; if (B.auto) { B.vx += ((B.tx - B.x) * 26 - B.vx * 8) * dt; B.x += B.vx * dt; B.vy += ((B.ty + Math.sin(t * 1.9) * v * .07 - B.y) * 30 - B.vy * 7) * dt; B.y += B.vy * dt; const want = Math.sin(t * 1.3) * 2.2 + clamp(B.vx / v * 5, -14, 14); B.vr += ((want - B.r) * 34 - B.vr * 4.6) * dt; B.r += B.vr * dt; }
      B.shake = Math.max(0, B.shake - dt * 1.6); const sh = B.shake * Math.sin(t * 60) * v * .05; el.style.transform = 'translate(' + px(B.x + sh) + ',' + px(B.y) + ') rotate(' + B.r.toFixed(2) + 'deg)';
      const n = B.bal.length, at0 = BUNCH[Math.min(8, n)]; let d = '';
      B.bal.forEach((b, j) => { const [ax, ay] = at0[j % 8] || [0, -2]; b.k += (1 - b.k) * Math.min(1, dt * 9); b.vx += ((ax * (.4 + .6 * b.k) - b.x) * 70 - b.vx * 9) * dt; b.vy += ((ay - b.y) * 70 - b.vy * 9) * dt; b.x += b.vx * dt; b.y += b.vy * dt; const wob = Math.sin(t * 1.7 + b.ph) * .035, x = b.x + wob - B.r * .012 * -ay * .5, s = b.k * (1 + b.puff), a = clamp(x * 9, -20, 20), key = j; b.wx = x; if (b.z !== key) { b.z = key; b.el.style.zIndex = 20 - j; }
        b.el.style.transform = 'translate(' + px((x - .5) * v) + ',' + px((b.y - .65) * v) + ') rotate(' + a.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ',' + (s * (1 + Math.min(0, b.puff) * .3)).toFixed(3) + ')'; const kx = x - Math.sin(a / 57.3) * .6 * s, ky = b.y + .6 * s; d += 'M0 0Q' + (kx * .75 * v).toFixed(1) + ' ' + (ky * .45 * v).toFixed(1) + ' ' + (kx * v).toFixed(1) + ' ' + (ky * v).toFixed(1); });
      strings.setAttribute('d', d); const rx = (.98 * v).toFixed(1), ry = ((RIM + .02) * v).toFixed(1); ropes.setAttribute('d', n || !B.used ? 'M-' + rx + ' ' + ry + 'L0 0L' + rx + ' ' + ry : [-1, 1].map(f => 'M' + f * rx + ' ' + ry + 'q' + (f * v * .34).toFixed(1) + ' ' + (-v * .3).toFixed(1) + ' ' + (f * v * .3).toFixed(1) + ' ' + (v * (.55 + Math.sin(t * 9) * .06)).toFixed(1)).join('')); if (n) B.used = true;   // no balloons left: the ropes hang down
      hang.setAttribute('d', B.tiles.map(x => 'M' + (x.p[0] * v).toFixed(1) + ' ' + ((RIM + DEEP - .12) * v).toFixed(1) + 'V' + ((x.p[1] + .1) * v).toFixed(1)).join(''));
      B.tiles.forEach((x, k) => { x.style.transform = 'rotate(' + (Math.sin(t * 2.3 + k) * 7 - B.r * .6).toFixed(1) + 'deg)'; });
      crew.forEach((k, j) => { const s = Math.sin(t * 2.6 + j * 2), up = k.joy ? Math.abs(Math.sin(t * 6.5 + j)) * .3 : k.who === 'zonk' ? 0 : Math.max(0, s) * .03, sc = k.scared ? Math.sin(t * 44 + j) * 3 : 0; k.el.style.transform = 'translate(0,' + px(-up * v) + ') rotate(' + (sc + s * (k.who === 'zonk' ? .6 : 2)).toFixed(1) + 'deg) scale(' + ((k.blow || 1) + (k.puff ? .06 : 0)).toFixed(3) + ',' + (1 + .02 * s).toFixed(3) + ')'; });
    };
    return B;
  }

  /* ---------- who they meet on the way up ---------- */
  const inCloud = (who, cls, w) => [w || 2.2, () => h('div', { class: 'tl-cl ' + cls }, S.img('cast/' + who, 'tl-in'), svg('climb/cloud'))], thing = (n, w) => [w, () => svg(n)], bubble = who => [1.5, () => h('div', { class: 'tl-bb' }, S.img('cast/' + who), svg('climb/bubble'))];
  function guests(crew) {
    const free = shuffle(['hotdog', 'potato', 'worm', 'waver']), has = w => crew.includes(w), low = shuffle([thing('climb/kite', 1.3), thing('climb/hot-balloon', 1.5), thing('race/plane', 2.1), thing('climb/gull', 1.6)]);
    const mid = shuffle([!has('teehee') && inCloud('teehee', 'hide'), !has('zonk') && inCloud('zonk', 'nap', 2.3), inCloud('clop', 'on', 2.4), !has('eek') && bubble('eek'), bubble(free[0]), inCloud(free[1], 'on')].filter(Boolean)), high = shuffle([thing('climb/satellite', 1.9), thing('climb/moon', 1.7), thing('climb/home', 2), thing('climb/jupiter', 1.7), bubble(free[2]), thing('climb/earth', 1.6)]);
    return [low[0], mid[0], low[1], mid[1], high[0], mid[2], high[1], high[2], mid[3] || high[3], high[4], high[5], high[3]];
  }
  /** Somebody waits at a height: x = the side (0 to 1), y = how high in the world (pixels above the grass). */
  function put(g, side, high, small) { const w = g[0] * (small || 1) * st.gv, el = h('div', { class: 'tl-guest', style: 'width:' + px(w) + ';left:' + px(st.VW * side - w / 2) + ';top:' + px(-high) + ';--d:' + (-Math.random() * 3).toFixed(1) + 's' }, g[1]()); st.world.append(el); st.near.push({ el, y: -high, on: null }); return el; }
  /** Stop n is where they are after n + 1 right letters. */
  function stop(n) {
    const want = STOP(n), y = st.g + want - st.VH * (.3 + .34 * ((n * 7 % 5) / 4)), side = (n + st.flip) % 2; put(st.list[n % st.list.length], side ? .84 : .16, y); [[side ? .1 : .9, .52, .8], [side ? .75 : .25, .86, .55]].forEach(([x, k, s]) => { if (n < 6) put(thing('climb/cloud', 1.9), x, y + st.VH * k * .7, s); });
  }
  const STOP = n => st.VH * (.95 + n * .72);

  /* ---------- where everything stands ---------- */
  const wOf = s => s.space ? .5 : s.fixed ? .5 : 1.1;
  /** The word as big as it can be in a box: whole words only, as few rows as it takes. */
  function putWord(q, x0, y0, W, H) {
    const words = [[]]; q.slots.forEach(s => { if (s.space) words.push([]); else words[words.length - 1].push(s); }); const u = st.u, len = words.map(w => w.reduce((n, s) => n + wOf(s), 0)); let t = Math.min(u * 1.6, H), rows;
    for (; t > u * .25; t -= u * .02) { rows = [[]]; let w = 0; words.forEach((x, i) => { const l = len[i] * t; if (w && w + .5 * t + l > W) { rows.push([]); w = 0; } w += (w ? .5 * t : 0) + l; rows[rows.length - 1].push(i); }); if (Math.max(...len) * t <= W && rows.length * t * 1.16 <= H) break; }
    const top = y0 + (H - rows.length * t * 1.16 + .16 * t) / 2;
    rows.forEach((row, r) => { let x = x0 + (W - row.reduce((n, i) => n + len[i] * t, 0) - (row.length - 1) * .5 * t) / 2; row.forEach(i => { words[i].forEach(s => { const w = s.fixed ? wOf(s) * t : t; s.el.style.setProperty('--t', px(t)); s.el.style.setProperty('--k', (t / 74 * .34).toFixed(3)); s.el.style.setProperty('--r', (t / 74 * .5).toFixed(3)); Object.assign(s.el.style, { left: px(x), top: px(top + r * t * 1.16), width: px(w), height: px(t) }); x += wOf(s) * t; }); x += .5 * t; }); });
  }
  const box = (e, x, y, w, hh) => Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(hh) });
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), q = st.cur, tall = H > W, n = T ? T.n : 1; Object.assign(st, { u, W, H }); let top = u * .28;
    if (T) { const bh = u * (T.n > 2 ? 1.3 : 1.05); box(T.el, u * .35, top, W - u * .7, bh); T.fit(); top += bh + u * .28; }
    // the window: on the left, or on top when the screen stands upright
    const ww = tall ? W - u * .7 : W * (T ? [.4, .44, .46][n - 2] : .36), wh = tall ? (H - top) * .4 : H - top - u * .32, x = u * .35, was = [st.VW, st.VH].join(); box(st.win, x, top, ww, wh); st.wx = x; st.wy = top;
    const bw = u * .12; st.VW = ww - bw * 2; st.VH = wh - bw * 2; const most = Math.min(8, st.max === Infinity ? 5 : st.max), bunch = -Math.min(...BUNCH[most].map(p => p[1])) + .7; st.bunch = bunch; st.v = Math.min(st.VW / n / (n > 1 ? 3.1 : 3.4), st.VH * (tall ? .82 : .75) / (bunch + RIM + DEEP)); st.gv = Math.min(st.VW / 4.6, st.v * 1.25);
    const sh = Math.max(st.VH, st.VW / 1.55); st.g = st.VH - sh * .13; Object.assign(st.scene.style, { width: px(sh * 1.6), height: px(sh), left: px(-(sh * 1.6 - st.VW) * st.where), top: px(-sh * .87) }); st.line = sh * .87;
    if (was !== [st.VW, st.VH].join() && was !== ',') { st.alt = st.want = st.steps < 0 ? 0 : STOP(st.steps); st.near.forEach(o => o.el.remove()); st.near = []; for (let k = 0; k <= st.steps + 1; k++) stop(k); }
    st.root.style.setProperty('--v', px(st.v)); st.bs.forEach((B, i) => { B.tx = st.VW * (i + .5) / n; B.size(); }); home();
    // Pop, his Listen bubble, the picture and the small buttons; the word; the keys
    const rx = tall ? u * .35 : x + ww + u * .4, rw = W - u * .3 - rx, ask = st.ask, tw = ask.tools.offsetWidth + u * .25, noPic = c.g.pic === 'off'; let y = tall ? top + wh + u * .35 : top; const floor = H - u * .35, all = floor - y;
    const parts = noPic ? .845 : 1.845; let th = Math.min(u * 3, all * .31, (rw - tw - u * 1.75) / parts); const under = th < u * 2.2 && all > u * 7.4; if (under) th = Math.min(u * 2.3, (rw - u * 1.8) / parts); ask.at(rx, y, rw, th, u); /* under = no room beside the picture: the small buttons go below it */ const pw = th * .845, ew = Math.min(u * 1.35, th * .55), ex = rx + pw * .98;
    box(st.ear, ex, y + th * .03, ew, ew * .84); box(ask.frame, ex + (c.canSpeak ? ew + u * .22 : u * .2), y, th, th); if (noPic) ask.frame.hidden = true; ask.tools.classList.toggle('row', under); Object.assign(ask.tools.style, { top: px(under ? y + th + u * .16 : y), right: under ? px(rw - ask.tools.offsetWidth + u * .3) : px(u * .3) }); Object.assign(st.back.style, { right: px(u * .3), top: px(y) }); { const m = ask.frame.querySelector('.pg-qv'); if (m) m.style.fontSize = px(th * .78); } { const cl = ask.frame.querySelector('.pg-qc'); if (cl) { let z = u * .62; cl.style.fontSize = z + 'px'; for (let i = 0; i < 24 && cl.scrollHeight > th * .86; i++) cl.style.fontSize = (z *= .93) + 'px'; } }
    y += th + u * (under ? 1.32 : .3); const lots = q ? q.slots.length : 6, wdh = Math.min(u * (lots > 22 ? 2.6 : lots > 12 ? 2.1 : 1.65), (floor - y) * .36); if (q) putWord(q, rx, y, rw, wdh); y += wdh + u * .28;
    const kh0 = floor - y, g = u * .12; let best = null;
    [[9, 3], [10, 3], [7, 4], [8, 4], [12, 3], [13, 2]].forEach(([cols, r]) => { const w = rw / cols, free = cols * r - 26; [[kh0 - u * 1.5, false], [kh0, true]].forEach(([hh, inRow]) => { if (inRow && free < 3) return; const kh = Math.min(hh / r, w * 1.12), v = Math.min(w, kh, u * 1.25) + (inRow ? 0 : 1); if (kh > 0 && (!best || v > best.v + 1)) best = { v, cols, r, w, kh, inRow, free }; }); });
    const kw = best.w, kh = best.kh, used = kh * best.r + (best.inRow ? 0 : u * 1.5), ky = y + (kh0 - used) * .4; Object.assign(st.keys.style, { left: px(rx), top: px(ky), width: px(rw), gridTemplateColumns: 'repeat(' + best.cols + ',' + px(kw - g) + ')', gridAutoRows: px(kh - g), gap: px(g), fontSize: px(Math.min(kw, kh) * .7) });
    [...st.keys.children].forEach(b => { b.style.setProperty('--k', (u / 74 * .34).toFixed(3)); b.style.setProperty('--r', (u / 74 * .45).toFixed(3)); }); st.key = Math.min(kw, kh) - g;
    if (best.inRow) { const w = Math.min(best.free * kw - g, u * 5.4); box(st.guess, rx + rw - w - g * .6, ky + kh * (best.r - 1), w, kh - g); } else { const w = Math.min(u * 5.2, rw * .62); box(st.guess, rx + rw - w - g, ky + kh * best.r + u * .14, w, u * 1.3); }
    const gh = parseFloat(st.guess.style.height), gw = parseFloat(st.guess.style.width); st.guess.style.fontSize = px(Math.min(gh * .66, gw * .19, u * 1.05));
    // Right and Wrong, and Next, stand where the keys were
    const bh = Math.min(u * 2.3, kh0 * .62), by = floor - bh - (kh0 - bh) * .22, nw = rw * .36, yw = rw - nw - u * 1.1; box(st.no, rx + u * .25, by, nw, bh); box(st.yes, rx + nw + u * .85, by, yw, bh); st.no.style.fontSize = px(Math.min(u * 1.05, nw * .24)); st.yes.style.fontSize = px(Math.min(u * 1.25, (yw - u * 2.3) / 2.6));
    const xw = Math.min(u * 6, rw * .8); box(st.next, rx + rw - xw - u * .25, by, xw, bh); st.next.style.fontSize = px(Math.min(u * 1.35, bh * .7));
  }
  /** How high every basket hangs in the window: the fewer balloons, the lower. */
  function home() {
    const v = st.v, lo = st.VH - (RIM + DEEP + .82) * v, hi = (st.bunch + .1) * v + Math.max(0, lo - (st.bunch + .1) * v) * .22; st.bs.forEach(B => { if (B.away) return; const k = st.max === Infinity ? 1 : B.bal.length / st.max; B.ty = st.steps < 0 ? st.g - (RIM + DEEP - .1) * v : lerp(lo, Math.min(hi, lo), Math.pow(k, .85)); B.crew.forEach(m => { m.scared = !B.done && st.max !== Infinity && B.bal.length <= 1 ? 1 : 0; }); });
  }

  /* ---------- the sky ---------- */
  const SKY = [[0, [169, 203, 255]], [.45, [107, 162, 255]], [1, [45, 120, 246]]], hue = k => { const i = k < .45 ? 0 : 1, [a, x] = SKY[i], [b, y] = SKY[i + 1], t = clamp((k - a) / (b - a), 0, 1); return 'rgb(' + x.map((n, j) => Math.round(lerp(n, y[j], t))).join() + ')'; };
  function look(dt) {
    const a0 = st.alt; if (st.hand == null) st.alt += (st.want - st.alt) * (1 - Math.exp(-dt * st.rate)); const cam = st.g + st.alt; st.world.style.transform = st.front.style.transform = 'translate3d(0,' + px(cam) + ',0)'; const tl = st.u * 6;
    st.far.style.transform = 'translate3d(0,' + px((st.alt * .4) % tl - tl) + ',0)'; st.stars.style.transform = 'translate3d(0,' + px((st.alt * .22) % tl - tl) + ',0)'; const k = clamp((st.alt - st.VH * 1.2) / (st.VH * 4), 0, 1), q = Math.round(k * 30); if (q !== st.hue) { st.hue = q; st.view.style.backgroundColor = hue(q / 30); st.stars.style.opacity = clamp((q / 30 - .45) * 2.4, 0, 1); st.far.style.opacity = 1 - q / 30; }
    st.near.forEach(o => { const y = o.y + cam, on = y > -st.v * 5 && y < st.VH + st.v; if (on !== o.on) { o.on = on; o.el.style.visibility = on ? '' : 'hidden'; } if (!o.hi && on && y > st.VH * .16) { o.hi = 1; o.el.classList.add('hi'); if (o.el.querySelector('.nap')) S.fx('zonk'); } });
    const sp = Math.abs(st.alt - a0) / Math.max(dt, .001) / st.VH, o = clamp((sp - .9) * .8, 0, .85); st.dash += (st.alt - a0) * 1.6; if (o > 0 || st.air > 0) { st.air = o; st.wind.style.opacity = o.toFixed(2); [...st.wind.children].forEach((e, i) => { const L = st.VH * 1.5; e.style.transform = 'translateY(' + px((((st.dash * (1 + i * .13) + i * 137) % L) + L) % L - st.VH * .35) + ')'; }); }
  }

  /* ---------- the letters ---------- */
  const me = () => st.bs[T ? st.team : 0], left = B => st.max === Infinity ? 99 : B.bal.length;
  function key(ch, b) {
    const q = st && st.cur; if (!q || q.done || st.busy || b.classList.contains('used')) return; Sfx.unlock(); b.classList.add('used'); const hit = q.slots.filter(s => !s.fixed && !s.space && !s.full && s.ch.toLowerCase() === ch);
    if (!hit.length) { b.classList.add('eaten'); q.miss++; return wrong(ch, b); }
    b.classList.add('yes'); st.busy = true; const n = hit.length, B = me(); hit.forEach((s, i) => { s.full = true; at(i * 130, () => { S.note(q.good++); s.el.textContent = s.ch; s.el.classList.add('full', 'new'); }); }); at(n * 130, () => points(n));
    const all = q.slots.every(s => s.full || s.fixed || s.space); if (all) { q.done = true; off(); return at(n * 130 + 120, () => solved(q, false)); }
    lift(B); at(620 + n * 60, () => { if (st.cur === q) { st.busy = false; if (T && c.g.again !== 'on') pass(); } });
  }
  const points = n => { if (T) T.add(st.team, n); else c.addScore(n); };
  /** Go jumps up from below and bumps the basket: up they go, and the world moves. */
  function lift(B, far) {
    const v = st.v, G = st.go, hh = 2 * v, foot = B.y + (RIM + DEEP + .1) * v + hh, up = () => { if (!st) return; S.fx('lift', far ? .34 : 0); S.fx('bounce', .2); B.kick(far ? 9 : 6.5); B.vr += B.i % 2 ? -50 : 50; bits('puff', B.x, B.y + (RIM + DEEP) * v, 4, { far: 1.1, ms: 420 }); climb(far); };
    G.el.hidden = false; S.fx('zip', .22); G.leap({ x: B.x, y: Math.min(foot, st.VH + v * 1.4), h: hh }, .2, 0, () => { up(); if (st) G.leap({ x: B.x + (B.x > st.VW * .6 ? -1 : 1) * v * 1.6, y: st.VH + v * 3.4, h: hh }, .5, v * .3, () => { if (st) G.el.hidden = true; }, 1); });
  }
  function climb(far) { if (far) return; st.steps++; st.rate = 3.6; st.want = STOP(st.steps); stop(st.steps + 1); home(); st.bs.forEach(B => { if (!B.away) B.vy -= st.v * 1.5; }); }
  /** A wrong letter: it flies under the basket and hangs there, and somebody bursts a balloon. */
  function wrong(ch, b) {
    const B = me(), q = st.cur, v = st.v; st.busy = true; S.fx('wrong', .17);
    const r = b.getBoundingClientRect(), o = st.root.getBoundingClientRect(), e = tile(ch), k = st.key, s1 = v * .5; e.classList.add('tl-fly'); e.style.setProperty('--s', px(k)); e.style.width = px(k); st.root.append(e); const x0 = r.left - o.left + r.width / 2, y0 = r.top - o.top + r.height / 2;
    run(400, t => { const p = B.P(0, RIM + DEEP + .4), m = EASE.io(t), x = lerp(x0, st.wx + p.x, m), y = lerp(y0, st.wy + p.y, m) - Math.sin(Math.PI * t) * st.u * 1.2; e.style.transform = 'translate(' + px(x - k / 2) + ',' + px(y - k / 2) + ') rotate(' + (-360 * m).toFixed(0) + 'deg) scale(' + lerp(1, s1 / k, m).toFixed(3) + ')'; }, () => { e.remove(); B.add(ch); S.fx('clamp', .22); B.vy += v * 3.4; B.vr += 40; });
    if (st.max === Infinity) { at(300, () => burst(B, q, true)); } else at(240, () => burst(B, q));
  }
  const pile = {}; const next1 = (name, list) => { const k = pile[name] = pile[name] && pile[name].length ? pile[name] : shuffle(list.slice()); return k.pop(); };
  /** One balloon goes. free = there is no limit, so a new one is blown up afterwards. */
  function burst(B, q, free) {
    const J = PdgSky.POP.find(p => p.key === c.g.who) || next1('pop', PdgSky.POP), v = st.v, bal = B.bal.slice(), f = B.x > st.VW * .62 ? 1 : B.x < st.VW * .38 ? -1 : rnd(2) ? 1 : -1;
    const b = J.pick === 'top' ? bal.reduce((a, x) => x.y < a.y ? x : a) : J.pick === 'side' ? bal.reduce((a, x) => x.x * f > a.x * f + .1 ? x : a) : bal[rnd(bal.length)]; let gone = false, held = null;
    const p = () => held || (gone ? gone : B.P(b.wx || b.x, b.y)), K = {
      v, W: st.VW, H: st.VH, from: f, b, p, crew: B.crew, run, at, bits, act, fx: S.fx, svg, rag: () => svg('sky/rag-' + b.col),
      heart: () => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', '0 0 100 92'); e.innerHTML = '<path d="M52 24C46 4 16 2 10 28 6 52 30 66 51 84 72 68 96 50 91 27 86 3 58 4 52 24z" fill="#FF74B4" stroke="#000" stroke-width="11" stroke-linejoin="round"/>'; return e; },
      line() { const e = document.createElementNS(NS, 'svg'); e.setAttribute('class', 'tl-tongue'); st.top.append(e); return { set: (a, z, w) => { const d = 'M' + px(a.x).slice(0, -2) + ' ' + a.y.toFixed(1) + 'L' + z.x.toFixed(1) + ' ' + z.y.toFixed(1); e.innerHTML = '<path d="' + d + '" stroke="#000" stroke-width="' + (w * 1.7).toFixed(1) + '"/><path d="' + d + '" stroke="#FF74B4" stroke-width="' + w.toFixed(1) + '"/>'; }, bye: () => e.remove() }; },
      /** The balloon comes off its string. */
      take() { const at0 = p(); held = act('sky/balloon-' + b.col, 1).put({ x: at0.x, y: at0.y }); b.el.style.visibility = 'hidden'; B.lose(b); return held; },
      bang(quiet) {
        if (gone) return; const w = p(); gone = { x: w.x, y: w.y }; B.lose(b); B.shake = 1; B.vr += (f > 0 ? -1 : 1) * 60; home();
        if (!quiet) { S.fx('bang'); bits('rubber', w.x, w.y, 9, { far: 1.7, ms: 620, col: ['', '#FFD430', '#6BA2FF', '#FF74B4', '#5BC763', '#FF9130', '#FF7A72'][b.col] }); const e = act(h('div', { class: 'tl-pop' }, svg('crane/burst'), h('b', null, 'Pop!')), 2.1).put({ x: w.x, y: w.y, sx: .3, sy: .3, r: -8 }); e.go({ sx: 1, sy: 1 }, 110, { ease: 'back' }, () => at(300, () => e.go({ sx: 0, sy: 0 }, 120, { ease: 'in' }, e.bye))); }
        at(quiet ? 700 : 380, () => { if (st.cur !== q) return; if (free) { const n = B.blow(b.col); n.x = 0; S.fx('bubble', .2, 1.3); } if (left(B) <= 0) return empty(B, q); st.busy = false; if (T) pass(); });
      }
    };
    B.crew.forEach(k => { k.scared = 1; }); if (J.pick === 'top') B.ty = Math.min(B.ty + v * 1.5, st.VH - (RIM + DEEP + .5) * v); J.play(K);   // room for somebody above the balloons
  }
  /** No balloons left. */
  function empty(B, q) {
    if (!T) return nobody(q, B); B.out = true; T.el.children[B.i].classList.add('tl-out'); if (st.bs.every(x => x.out)) return nobody(q, B); drop(B); S.fx('fall', .24); at(500, () => S.fx('aww', .2)); at(350, () => { if (st.cur === q) { st.busy = false; pass(); } });
  }
  function drop(B) { B.away = true; B.auto = false; B.crew.forEach(k => { k.scared = 1; }); const y = B.y, r = B.r; run(850, t => { B.y = y - Math.sin(t * 5) * st.v * .15 * (1 - t) + t * t * (st.VH + st.v * (st.bunch + .8) - y); B.r = r + Math.sin(t * 14) * 8; }); }
  /** The next team that still has balloons. */
  function pass() { if (!T || !st || st.cur.done) return; let t = st.team, n = 0; do { t = (t + 1) % T.n; } while (st.bs[t].out && n++ < 4); st.team = t; turn(); }
  function turn() { T.setTurn(st.team); st.keys.style.setProperty('--kc', T.cols[st.team]); st.bs.forEach((B, i) => { B.el.classList.toggle('me', i === st.team); }); const B = me(); if (!B.away) { B.kick(3); at(60, () => B.crew.forEach(k => { k.joy = 1; })); at(700, () => { if (!st.cur.done) B.crew.forEach(k => { k.joy = 0; }); }); } }

  /* ---------- Guess! ---------- */
  function guess() { const q = st.cur; if (!q || q.done || st.busy) return; Sfx.unlock(); S.fx('select'); st.busy = true; st.keys.hidden = st.guess.hidden = true; st.ask.tools.classList.add('gone'); [st.yes, st.no].forEach(pop); st.back.hidden = false; me().crew.forEach(k => { k.joy = 1; }); }
  function pop(e) { e.hidden = false; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }
  function shut() { st.yes.hidden = st.no.hidden = st.back.hidden = true; st.keys.hidden = st.guess.hidden = false; st.ask.tools.classList.remove('gone'); if (!st.cur.done) me().crew.forEach(k => { k.joy = 0; }); }
  function said(ok) {
    const q = st.cur; if (!q || q.done || st.yes.hidden) return; Sfx.unlock(); shut();
    if (!ok) { q.miss++; S.fx('wrong', .2); return burst(me(), q, st.max === Infinity); }
    q.done = true; off(); const rest = q.slots.filter(s => !s.full && !s.fixed && !s.space); points(rest.length + 2); const gap = Math.min(110, 900 / Math.max(1, rest.length)); rest.forEach((s, i) => at(i * gap, () => { S.note(q.good++); s.full = true; s.el.textContent = s.ch; s.el.classList.add('full', 'new'); })); S.fx('jackpot', .3); at(rest.length * gap + 150, () => solved(q, true));
  }
  function off() { st.keys.classList.add('off'); st.guess.hidden = true; st.ask.show(); st.ask.tools.classList.add('gone'); if (st.i + 1 >= c.items.length) c.stopClock(); }
  /** The Next button comes in the place of the keys. */
  function nextIn(ms) { at(ms, () => { st.next.lastChild.textContent = st.i + 1 >= c.items.length ? 'Finish' : 'Next'; st.keys.hidden = true; pop(st.next); }); }

  /* ---------- the word is right: up through the clouds to Ding ---------- */
  function solved(q, all) {
    const B = me(), v = st.v; st.busy = true; c.record(q.item, true, q.miss ? plural(q.miss, 'wrong letter') : ''); q.slots.forEach((s, i) => { if (s.fixed || s.space) return; s.el.style.setProperty('--n', i); s.el.classList.remove('new'); s.el.classList.add('ok', 'win'); }); at(650, () => c.say(q.item));
    B.done = true; B.crew.forEach(k => { k.scared = 0; k.joy = 1; }); st.near.slice(-3).forEach(o => { if (!o.on) { o.el.remove(); } }); st.near = st.near.filter(o => o.el.isConnected);
    const from = Math.max(st.alt, st.want), up = Math.max(st.VH * 1.55, STOP(0) + st.VH * .6 - from), end = from + up, y = st.VH * .8, high = end + st.g - y, bw = Math.max(st.VW * 1.25, v * 5), w = st.VW, tall = Math.min(w * .33, st.VH * .24), ground = h('div', { class: 'tl-cloudtop', style: 'top:' + px(-high) + ';' });
    const cl = svg('climb/clouds'), rb = svg('sky/rainbow'), dn = st.ding = S.img('ding', 'tl-ding'), td = S.img('cast/tada', 'tl-tada'); Object.assign(cl.style, { width: px(bw), left: px((w - bw) / 2), top: px(-bw * .09) }); const rw = Math.min(w * 1.02, st.VH * 1.15); Object.assign(rb.style, { width: px(rw), left: px((w - rw) / 2), top: px(-rw * .54 + bw * .05) }); Object.assign(dn.style, { height: px(tall), left: px(w * .03), top: px(-tall * .9) }); Object.assign(td.style, { height: px(tall), right: px(w * .03), top: px(-tall * .9) }); ground.append(rb, cl, dn, td); st.world.append(ground); const under = h('i', { class: 'tl-white', style: 'top:' + px(bw * .165) + ';height:' + px(st.VH) }); ground.append(under);
    lift(B, true); at(230, () => { st.want = end; st.rate = 3.2; B.tx = w / 2; B.away = true; B.ty = y - (RIM + DEEP + .02) * v; st.bs.forEach(x => { if (x !== B && !x.out) drop(x); }); });
    at(1150, () => { S.bell(.22); dn.classList.add('ring'); td.classList.add('up'); bits('confetti', w / 2, st.VH * .3, 26, { far: 3.4, w: 4, ms: 1500 }); bits('star', w / 2, st.VH * .42, 6, { far: 2.6, w: 2, ms: 900 }); if (all || st.i + 1 >= c.items.length) S.fx('tada'); });
    at(1350, () => { const here = S.friends(), k = B.crew.find(m => CUTE.includes(m.who) && !here.includes(m.who)) || shuffle(B.crew.slice()).find(m => !here.includes(m.who)) || B.crew[0]; S.friend(k.el, k.who); }); nextIn(1500);
  }

  /* ---------- nobody knew it: down they go ---------- */
  function nobody(q, B) {
    q.done = true; st.busy = true; off(); q.slots.forEach(s => { if (s.full || s.fixed || s.space) return; s.full = true; s.el.textContent = s.ch; s.el.classList.add('full', 'new', 'bad'); }); c.record(q.item, false, 'no balloons left'); if (T) T.setTurn(-1);
    const L = PdgSky.LAND.find(l => l.key === c.g.land) || next1('land', PdgSky.LAND), v = st.v, mid = st.VW / 2, a0 = st.alt, ms = 950 + Math.min(700, a0 / st.VH * 170), hang = B.bal.length ? 500 : 320; st.root.dataset.land = L.key; B.auto = false; B.away = true; B.crew.forEach(k => { k.scared = 1; });
    if (B.bal.length) B.bal.slice().forEach((b, i) => at(100 + i * 70, () => { const p = B.P(b.wx || b.x, b.y); B.lose(b); S.fx('bang', .3, 1 + i * .06); bits('rubber', p.x, p.y, 6, { far: 1.4, ms: 500 }); }));   // "Show word": the balloons go one after another
    const K = { v, W: st.VW, H: st.VH, g: st.g, mid, run, at, act, bits, fx: S.fx, svg, over: st.over, crew: [], prop: (what, w, x, y, front) => act(what, w, { layer: front ? st.front : st.world, ay: 100, cls: 'tl-prop' }).put({ x, y: y * v }) };
    // the world comes up; the basket hangs in the air for a moment, then falls with it
    const y0 = B.y, x0 = B.x, r0 = B.r, y1 = st.g - (RIM + DEEP + L.high) * v, midY = Math.min(st.VH * .42, y1); at(hang * .5, () => S.fx('fall', .34, .95)); L.set(K, hang + ms);
    st.hand = 1; run(hang, t => { B.y = y0 - Math.sin(t * Math.PI) * v * .2; }, () => run(ms, t => { st.alt = a0 * (1 - Math.pow(t, 1.35)); B.x = lerp(x0, mid, EASE.io(Math.min(1, t * 1.5))); B.y = t < .75 ? lerp(y0, midY, EASE.io(t / .75)) : lerp(midY, y1, EASE.in((t - .75) / .25)); B.r = lerp(r0, 0, t) + Math.sin(t * 22) * 9 * (1 - t); }, () => {
      st.alt = st.want = 0; st.hand = null; st.steps = -1;
      // everybody is thrown out of the basket; the basket rolls to the side
      K.crew = B.crew.map((k, n) => { const p = B.P(k.i * (B.crew.length > 2 ? .68 : .5), FOOT), a = { who: k.who, i: B.crew.length > 2 ? k.i : k.i * .62, n, el: h('div', { class: 'tl-man' }, S.img('cast/' + k.who)), x: p.x, y: p.y, r: 0, sx: 1, sy: 1, joy: 0, t: n * 1.7, h: k.h }; Object.assign(a.el.style, { width: px(k.h * (PDG_WIDE[k.who] || 1) * v), height: px(k.h * v), margin: px(-k.h * v) + ' 0 0 ' + px(-k.h * (PDG_WIDE[k.who] || 1) * v / 2) });
        a.go = (to, d, o, done) => { o = o || {}; const f = { x: a.x, y: a.y, r: a.r }, e = EASE[o.ease || 'lin']; a.busy = true; return run(d, t => { const m = e(t); a.x = lerp(f.x, to.x == null ? f.x : to.x, m); a.y = lerp(f.y, to.y == null ? f.y : to.y, m) - (o.arc || 0) * 4 * t * (1 - t); a.r = lerp(f.r, to.r == null ? f.r : to.r, m) + (o.spin || 0) * 360 * t; }, () => { a.busy = false; a.bump = 1; if (done) done(); }); };
        k.el.style.visibility = 'hidden'; st.top.append(a.el); return a; }); st.men = K.crew;
      const bx = B.x, by = B.y, side = L.key === 'clop' || rnd(2) ? 1 : -1, ex = mid + side * Math.min(st.VW / 2 - v * .7, v * 2.6), ey = st.g + v * .25; run(620, t => { const a = side * 100 * EASE.out(t); B.r = a; const cy = RIM + DEEP * .5, q2 = a / 57.3, wx = lerp(bx, ex, t), wy = lerp(by + cy * v, ey - v * .75, t * t) - Math.sin(t * Math.PI) * v * 1.4; B.x = wx + Math.sin(q2) * cy * v; B.y = wy - Math.cos(q2) * cy * v; }, () => S.fx('stamp', .26)); B.el.classList.add('low');
      B.shake = 1; L.play(K); at(500, () => c.say(q.item)); nextIn(1100);
    }));
  }

  /* ---------- a round ---------- */
  function round() {
    if (st.i >= c.items.length) return c.finish(); if (st.cur) st.cur.slots.forEach(s => s.el && s.el.remove()); const item = c.items[st.i], n = T ? T.n : 1; c.progress(st.i + 1, c.items.length);
    st.jobs = []; st.men = []; [st.top, st.over, st.air0, st.front].forEach(l => l.replaceChildren()); st.root.querySelectorAll('.tl-fly').forEach(e => e.remove()); st.near = []; st.where = [.13, .3, .62, .9][rnd(4)]; st.world.replaceChildren(st.scene); Object.assign(st, { steps: -1, alt: 0, want: 0, hand: null, rate: 3.6, hue: -1, flip: rnd(2), ding: null }); delete st.root.dataset.land; st.go.el.hidden = true; st.go.mode = 'home'; st.next.hidden = true; st.busy = true;
    let k = 0; const q = { item, good: 0, miss: 0, done: false }; q.slots = [...c.word(item).replace(/\s+/g, ' ')].map(ch => { const s = { ch, space: ch === ' ', fixed: ch !== ' ' && !isAZ(ch) }; if (s.space) return s; s.el = h('div', { class: 'pg-st pdg-w pdg-w' + (k % 8 + 1) + (s.fixed ? ' fx full' : '') }, s.fixed ? ch : ''); s.el.style.setProperty('--c', S.COLS[k++ % 6]); st.root.insertBefore(s.el, st.win.nextSibling); return s; }); st.cur = q;
    // who rides today: one of the cute gang in every basket
    if (!st.cute.length) st.cute = shuffle(CUTE.slice()); const crews = []; for (let i = 0; i < n; i++) { if (!st.cute.length) st.cute = shuffle(CUTE.filter(x => !crews.flat().includes(x))); if (!st.cute.length) st.cute.push('cloud'); const two = []; while (two.length < (n > 1 ? 1 : 2)) { if (!st.pals.length) st.pals = shuffle(RIDERS.slice()); const w = st.pals.pop(); if (!crews.flat().includes(w) && !two.includes(w)) two.push(w); } crews.push(shuffle([st.cute.pop(), ...two])); }
    st.list = guests(crews.flat()); st.bs = crews.map((l, i) => basket(i, l.map((who, j) => ({ who, i: l.length > 2 ? j - 1 : j * 2 - 1, el: h('div', { class: 'tl-man in' }, S.img('cast/' + who)) })), T ? T.cols[i] : null)); st.air0.append(...st.bs.map(B => B.el));
    const many = st.max === Infinity ? 5 : st.max, cols = shuffle([1, 2, 3, 4, 5, 6]); if (T) [...T.el.children].forEach(e => e.classList.remove('tl-out'));
    st.keys.hidden = st.guess.hidden = false; [st.yes, st.no, st.back].forEach(e => { e.hidden = true; }); [...st.keys.children].forEach(b => b.classList.remove('used', 'yes', 'eaten')); st.keys.classList.remove('off'); st.ask.tools.classList.remove('gone');
    st.ask.pics = c.g.pic === 'show'; st.ask.set(item); if (c.g.pic === 'off') { st.ask.tools.firstChild.hidden = true; } layout(); st.bs.forEach(B => { B.x = B.tx; B.y = B.ty; }); [0, 1].forEach(stop); if (c.g.pic !== 'off' && !st.ask.frame.hidden) S.outOfPop(st.ask.frame, st.ask.pop, st.root);
    // the balloons are blown up, and off they go
    st.bs.forEach((B, i) => { for (let j = 0; j < many; j++) at(90 + j * 55 + i * 25, () => { B.blow(T ? PAINT[T.cols[i]] : cols[j % 6]); if (!i) S.fx('bubble', .16, .9 + j * .09); }); }); st.team = T ? st.i % T.n : 0; if (T) turn();
    at(330 + many * 55, () => { S.fx('lift', .2); climb(); }); at(620 + many * 55, () => { if (!q.done) st.busy = false; });
  }
  function next() { if (!st || st.next.hidden) return; Sfx.unlock(); S.fx('place'); st.i++; round(); }
  const o = k => Object.assign({}, old.options.find(x => x.key === k));
  return {
    blurb: 'Choose letters. A right one lifts the basket, a wrong one bursts a balloon! Do you know the word? Guess!',
    options: [{ key: 'mode', label: 'Play', choices: [['class', 'Whole class'], ['teams', 'Teams']], def: 'class' }, o('words'), o('lives'), Object.assign(o('pic'), { choices: [['hint', 'When I tap it'], ['show', 'Show it'], ['off', 'Off']] }), Object.assign(o('again'), { show: go => go.mode === 'teams' }),
      { key: 'who', label: 'Who bursts the balloons?', more: true, def: 'mix', choices: [['mix', 'Surprise'], ...PdgSky.POP.map(x => [x.key, x.name])] }, { key: 'land', label: 'Where do they land?', more: true, def: 'mix', show: go => go.lives !== 'inf', choices: [['mix', 'Surprise'], ...PdgSky.LAND.map(x => [x.key, x.name])] }],
    init(ctx) {
      c = ctx; T = c.g.mode === 'teams' ? S.teams(c.teams(0)) : null; const deck = shuffle(c.items.slice()), total = +c.g.words || 5; c.items.splice(0, c.items.length, ...Array.from({ length: total }, (_, i) => i < deck.length ? deck[i] : Object.assign({}, deck[i % deck.length], { id: deck[i % deck.length].id + '#' + i })));
      st = { i: 0, team: 0, steps: -1, max: c.g.lives === 'inf' ? Infinity : +c.g.lives || 5, jobs: [], bs: [], men: [], near: [], cute: [], pals: [], list: [], cur: null, alt: 0, want: 0, rate: 3.6, dash: 0, air: 0, where: .3, busy: true, go: S.go() };
      st.far = h('div', { class: 'tl-far' }); st.stars = h('div', { class: 'tl-far stars' }); st.wind = h('div', { class: 'tl-wind' }, [8, 24, 47, 70, 91].map((x, i) => h('i', { style: 'left:' + x + '%;height:' + (16 + i * 7 % 13) + '%' }))); st.scene = svg('race/farm', 'tl-scene'); st.world = h('div', { class: 'tl-world' }, st.scene); st.front = h('div', { class: 'tl-world' }); st.air0 = h('div', { class: 'pc-layer' }); st.top = h('div', { class: 'pc-layer top tl-top' });
      st.over = h('div', { class: 'pc-layer tl-over' }); st.view = h('div', { class: 'pf-view tl-view' }, st.stars, st.far, st.wind, st.world, st.air0, st.go.el, st.top, st.front, st.over); st.win = h('div', { class: 'pf-win pdg-w pdg-w3 tl-win', style: '--c:#6BA2FF' }, st.view);
      st.keys = h('div', { class: 'pg-keys pc-keys tl-keys' + (T ? ' many' : '') }, ABC.map((k, i) => { const b = h('button', { type: 'button', class: 'pg-key pdg-w pdg-w' + (i % 8 + 1), 'aria-label': k, onpointerdown: e => { e.preventDefault(); key(k, b); } }, h('span', null, show(k))); return b; }));
      st.ask = S.asker(c, false, [S.small('Show word', () => { const q = st && st.cur; if (!q || q.done || st.busy) return; Sfx.unlock(); if (T) st.bs.forEach(B => { if (B !== me() && !B.out) drop(B); }); nobody(q, me()); })]); st.ear = st.ask.els[1];
      st.guess = S.button('Guess!', '#6BA2FF', 5, guess); st.yes = S.button('Right', '#5BC763', 1, () => said(true), 'ding'); st.no = S.button('Wrong', '#FFD430', 6, () => said(false)); st.next = S.button('Next', '#5BC763', 3, next); [st.guess, st.no, st.next].forEach(e => e.classList.add('n')); st.back = S.small('Back', () => { if (!st || st.yes.hidden) return; S.fx('back'); shut(); st.busy = false; }, 'tl-bk'); [st.yes, st.no, st.next, st.back].forEach(e => { e.hidden = true; });
      c.stage.append(st.root = h('div', { class: 'pg-root tl-root' }, T && T.el, st.win, st.keys, st.guess, st.back, st.no, st.yes, st.next, st.ask.els)); c.onResize(layout);
    },
    start() {
      round(); c.loop(dt => {
        if (!st) return; tickJobs(dt); if (!st) return; look(dt); st.ask.pop.frame(dt); if (!st.go.el.hidden) st.go.frame(dt); if (!st) return; st.bs.forEach(B => B.frame(dt));
        st.men.forEach(a => { a.t += dt; a.bump = Math.max(0, (a.bump || 0) - dt * 3.4); const b = a.bump * Math.cos(a.t * 26) * .13, j = a.joy && !a.busy ? Math.abs(Math.sin(a.t * 6)) * a.joy : 0; a.px = a.x; a.py = a.y - j * st.v * .28; a.el.style.transform = 'translate(' + px(a.px) + ',' + px(a.py) + ') rotate(' + (a.r + (j ? Math.sin(a.t * 6) * 6 : 0)).toFixed(1) + 'deg) scale(' + (1 + b).toFixed(3) + ',' + (1 - b + j * .06).toFixed(3) + ')'; });
      });
    },
    destroy() { c = null; st = null; T = null; }
  };
});

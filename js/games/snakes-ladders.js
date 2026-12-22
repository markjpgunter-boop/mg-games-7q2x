'use strict';
/* ===================== SNAKES AND LADDERS (Dec 2026) =====================
   With Baamboozle's December 2026 twist (mechanics only; own look): a team that
   reaches the end scores a point and goes back to the start, and the whole board
   SHAKES and the snakes and ladders move to new places. Star squares hold power-ups
   (Roll again, Jump 3, Snake shield); when the last one is taken they all come back.
   Turn: tap the die → a picture → the team says the word → Right = roll and move,
   Wrong = stay. Game length = turns per team; most points (finishes) wins.
   New look (15 Dec 2026): the Temple of Snakes. Gemini temple courtyard, stone tiles, a golden idol on the last square,
   friendly snakes (Gemini heads, bodies drawn here so they can reach any square, they sway) that gulp the animal: a bulge
   slides down the body and the tail spits it out, dizzy. Bamboo ladders (Gemini pieces, built rung by rung); the animal climbs.
   The shake is an earthquake: dust, the ladders topple, the snakes slither off, new ones drop and slither in.
   Extra squares (22 Dec 2026; More options, On/Off): four of boulder (back 3), mud (two right answers next turn), vine (on 4),
   magic doors (a pair) and Do it! (the class does an action). st.lay.extras = { square: { k, pic, to } }.
   Pictures pics/snakes/ (SL_ART, SL_TOKENS); sounds and music sounds/snakes/ (SnakeAudio). Snakes and ladders: one canvas. */
/* Gemini animal tokens (9 Dec 2026), one per team, standing on a disc in the team colour */
const SL_TOKENS = ['pics/snakes/lion.webp', 'pics/snakes/frog.webp', 'pics/snakes/monkey.webp', 'pics/snakes/pig.webp'];
const SL_ANIMALS = ['lion', 'frog', 'monkey', 'pig'];
const slPoseUrl = (i, pose) => pose ? 'pics/snakes/' + SL_ANIMALS[i % SL_ANIMALS.length] + '-' + pose + '.webp' : SL_TOKENS[i % SL_TOKENS.length];
const SL_SNAKES = {   // colours sampled from the Gemini necks, so the drawn body meets the head without a seam
  green: { line: '#37532b', main: '#a8c85d', shade: '#819f49', belly: '#e5ea8e' },
  purple: { line: '#422b55', main: '#aa77af', shade: '#845897', belly: '#dbbad9' },
  orange: { line: '#873619', main: '#f9a238', shade: '#dd7329', belly: '#fdd786' },
  red: { line: '#70161f', main: '#e74240', shade: '#c93130', belly: '#f9a78f' }
};
const SL_ART = (() => {
  const o = {}; Object.keys(SL_SNAKES).forEach(k => { o[k] = 'pics/snakes/' + k + '.webp'; o[k + '-open'] = 'pics/snakes/' + k + '-open.webp'; });
  ['idol', 'tile1', 'tile2', 'tile3', 'tile4', 'tile5', 'tile6', 'tile-gold', 'gem', 'lad-rung', 'lad-pole', 'lad-top', 'lad-bot', 'temple', 'boulder', 'boulder-roll', 'mud', 'mud-splash', 'vine', 'door', 'door2', 'action'].forEach(k => { o[k] = 'pics/snakes/' + k + '.webp'; });
  return o;
})();
const SnakeAudio = makeGameAudio('snakes', { temple: [13.96, 61.95] });
Games.register((() => {
  let c = null, st = null, T = null;
  const pics = canvasPics(SL_ART), SNAKE_KEYS = Object.keys(SL_SNAKES);
  const BOARDS = { 30: [6, 5, 4], 40: [8, 5, 5], 50: [10, 5, 5] };   // [cols, rows, ladders/snakes count]
  const POWERS = [{ k: 'again', name: 'Roll again!' }, { k: 'jump', name: 'Jump 3!' }, { k: 'shield', name: 'Snake shield!' }];
  const ACTIONS = ['Hop!', 'Roar!', 'Spin!', 'Freeze!'], MAX_CHAIN = 2;   // at most two pushes, swings or doors in one turn, so it can't loop
  const HEAD_W = .92, FACE = .4;   // head picture width in squares; the face's middle, as a share of the head's height
  const ease = t => 1 - Math.pow(1 - t, 3), clamp1 = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ----- board geometry: square n (1-based) → column/row (row 0 = bottom), zig-zag ----- */
  const cell = n => { const r = Math.floor((n - 1) / st.cols), k = (n - 1) % st.cols; return { r, col: r % 2 ? st.cols - 1 - k : k }; };
  const centre = n => { const p = cell(n); return { x: p.col + 0.5, y: st.rows - p.r - 0.5 }; };   // board units (1 = a square), y down
  function makeLayout(avoid) {
    const N = st.N, used = new Set([1, N, ...(avoid || [])]), links = {}, out = [];
    const free = n => !used.has(n);
    const tryAdd = (kind, k) => {
      for (let t = 0; t < 300; t++) {
        const a = 2 + Math.floor(Math.random() * (N - 2)), b = 2 + Math.floor(Math.random() * (N - 2));
        const from = kind === 'ladder' ? Math.min(a, b) : Math.max(a, b), to = kind === 'ladder' ? Math.max(a, b) : Math.min(a, b);
        if (!free(from) || !free(to) || cell(from).r === cell(to).r) continue;
        const dr = Math.abs(cell(from).r - cell(to).r), dc = Math.abs(cell(from).col - cell(to).col);
        const span = Math.abs(from - to);
        if (kind === 'ladder' && (dr > 2 || dc > 2 || span > Math.round(N * .34))) continue;
        if (kind === 'snake' && (dr > 3 || dc > 3 || span > Math.round(N * .4) || Math.hypot(dr, dc) < 1.9 || cell(from).r === st.rows - 1 && dr < 2)) continue;   // room for the head and a body
        if (out.some(l => l.kind === kind && crosses(l, from, to))) continue;   // two ladders (or two snakes) never cross
        used.add(from); used.add(to); links[from] = to;
        out.push(kind === 'ladder' ? { kind, from, to, a: 0, gone: 0 } : { kind, from, to, a: 0, gone: 0, col: SNAKE_KEYS[k % 4], ph: Math.random() * 6, open: false, bulge: -1, pop: 0, wig: 0 });
        return;
      }
    };
    const n = st.count || 5;
    for (let i = 0; i < n; i++) { tryAdd('ladder'); tryAdd('snake', i); }
    const stars = shuffle(Array.from({ length: N - 2 }, (_, i) => i + 2).filter(free)).slice(0, 3);
    stars.forEach(n => used.add(n));
    return { links, list: out, stars: new Set(stars), extras: st.extrasOn ? makeExtras(free, out) : {} };
  }
  /** Four of the five extra squares, on free squares, away from the snakes and ladders where there is room. */
  function makeExtras(free, list) {
    const N = st.N, ex = {}, ok = n => free(n) && !ex[n];
    const clear = n => {   // distance from the nearest snake or ladder, in squares
      const p = centre(n); let d = 9;
      list.forEach(l => { const a = centre(l.from), b = centre(l.to), vx = b.x - a.x, vy = b.y - a.y, t = clamp1(((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy), 0, 1); d = Math.min(d, Math.hypot(p.x - a.x - vx * t, p.y - a.y - vy * t)); });
      return d;
    };
    const spots = shuffle(Array.from({ length: N - 2 }, (_, i) => i + 2)).map(n => ({ n, d: clear(n) })).sort((a, b) => (b.d > .75) - (a.d > .75)).map(o => o.n);
    const find = test => spots.find(n => ok(n) && (!test || test(n)));
    shuffle(['boulder', 'mud', 'vine', 'door', 'action']).slice(0, 4).sort((a, b) => (b === 'door') - (a === 'door')).forEach(k => {   // the doors first: they need two squares
      if (k === 'door') {
        for (const a of spots) {
          if (!ok(a)) continue;
          const b = find(n => n !== a && cell(n).r !== cell(a).r && Math.abs(n - a) >= 5 && Math.abs(n - a) <= Math.round(N * .4));
          if (b) { ex[a] = { k, pic: 'door', to: b }; ex[b] = { k, pic: 'door2', to: a }; return; }
        }
        return;
      }
      const n = find(k === 'boulder' ? m => m >= 5 : k === 'vine' ? m => m + 4 < N : null);
      if (n) ex[n] = { k, pic: k };
    });
    return ex;
  }
  function crosses(l, from, to) {
    const p = centre(l.from), q = centre(l.to), r = centre(from), s = centre(to);
    const d = (a, b, c2) => (b.x - a.x) * (c2.y - a.y) - (b.y - a.y) * (c2.x - a.x);
    return d(p, q, r) * d(p, q, s) < 0 && d(r, s, p) * d(r, s, q) < 0;
  }
  /* ----- the board: stone tiles (DOM), ladders and snakes (canvas), animals (DOM) ----- */
  function drawBoard() {
    const R = st.rows, C = st.cols, N = st.N;
    st.grid.innerHTML = ''; st.grid.style.gridTemplateColumns = 'repeat(' + C + ',1fr)'; st.grid.style.gridTemplateRows = 'repeat(' + R + ',1fr)';
    for (let r = R - 1; r >= 0; r--) for (let k = 0; k < C; k++) {
      const n = r * C + (r % 2 ? C - 1 - k : k) + 1, alt = (r + k) % 2;
      const tile = n === N ? 'tile-gold' : alt ? 'tile' + (5 + (n * 7) % 2) : 'tile' + (1 + (n * 5) % 4);
      const sq = h('div', { class: 'sl-sq' + (n === N ? ' end' : '') + (n === 1 ? ' start' : ''), style: 'background-image:url(' + SL_ART[tile] + ')' }, h('span', null, n === N ? '' : n === 1 ? 'Start' : String(n)));
      if (n === N) sq.append(h('img', { class: 'sl-idol', src: SL_ART.idol, alt: '', draggable: 'false' }));
      if (st.lay.stars.has(n)) sq.append(h('img', { class: 'sl-star', src: SL_ART.gem, alt: '', draggable: 'false' }));
      const x = st.lay.extras[n]; if (x) sq.append(h('img', { class: 'sl-x ' + x.k, src: SL_ART[x.pic], alt: '', draggable: 'false' }));
      st.grid.append(sq);
    }
  }
  /** Ladder from square centre a (bottom) to b (top), in pixels: built from the Gemini pieces, rung by rung. */
  function ladder(g, l, sq) {
    const a = centre(l.from), b = centre(l.to), top = pics('lad-top'), rung = pics('lad-rung'), pole = pics('lad-pole'), bot = pics('lad-bot');
    if (!top || !rung || !pole || !bot) return;
    const ax = a.x * st.sx, ay = a.y * st.sy, bx = b.x * st.sx, by = b.y * st.sy, len = Math.hypot(bx - ax, by - ay) + sq * .3, W = sq * .52, k = W / 220;
    const capT = 53 * k, capB = 59 * k, unit = (31 + 86) * k, n = Math.max(1, Math.round((len - capT - capB - 31 * k) / unit)), f = (len - capT - capB - 31 * k) / (n * unit);
    if (l.a <= 0) return;
    const ap = l.a < 1 ? ease(l.a) : 1, fall = l.gone;
    g.save(); g.globalAlpha = clamp1(Math.min(1, l.a * 2) * (1 - fall), 0, 1);
    g.translate((ax + bx) / 2, (ay + by) / 2 - (1 - ap) * sq * 2.2);
    g.rotate(Math.atan2(bx - ax, ay - by) + fall * (l.from % 2 ? 1.1 : -1.1)); g.translate(0, fall * sq * 1.2);
    let y = -len / 2; const put = (im, hh) => { g.drawImage(im, -W / 2, y, W, hh + 1); y += hh; };
    put(top, capT); put(rung, 31 * k * f);
    for (let i = 0; i < n; i++) { put(pole, 43 * k * f); put(pole, 43 * k * f); put(rung, 31 * k * f); }
    put(bot, capB); g.restore();
  }
  /** The snake's spine: head (neck bottom) → tail, a curve plus a sway that keeps both ends still. */
  function spine(l, sq, clock) {
    const A = centre(l.from), B = centre(l.to), dx = (B.x - A.x) * st.sx, dy = (B.y - A.y) * st.sy;
    const rot = clamp1(Math.atan2(-dx, dy), -.55, .55), hw = HEAD_W * sq, hh = hw * 361 / 340, ux = -Math.sin(rot), uy = Math.cos(rot);
    const P0 = { x: A.x * st.sx + ux * hh * (1 - FACE - .12), y: A.y * st.sy + uy * hh * (1 - FACE - .12) }, P2 = { x: B.x * st.sx, y: B.y * st.sy };
    const L = Math.hypot(P2.x - P0.x, P2.y - P0.y), P1 = { x: P0.x + ux * L * .45, y: P0.y + uy * L * .45 };
    const pts = [], M = 44, amp = Math.min(.3, .1 + L / sq * .05) * sq, waves = Math.max(1.5, L / sq * .9);
    for (let i = 0; i <= M; i++) {
      const t = i / M, q = 1 - t, x = q * q * P0.x + 2 * q * t * P1.x + t * t * P2.x, y = q * q * P0.y + 2 * q * t * P1.y + t * t * P2.y;
      const tx = 2 * q * (P1.x - P0.x) + 2 * t * (P2.x - P1.x), ty = 2 * q * (P1.y - P0.y) + 2 * t * (P2.y - P1.y), tl = Math.hypot(tx, ty) || 1;
      const nt = clamp1(t / .2, 0, 1), neck = nt * nt * (3 - 2 * nt);
      const w = Math.sin(t * Math.PI * waves - clock * 2.2 + l.ph) * amp * neck * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.1)), .8);
      pts.push({ x: x - ty / tl * w, y: y + tx / tl * w, t });
    }
    return { pts, rot, hw, hh, head: { x: A.x * st.sx, y: A.y * st.sy } };
  }
  function snake(g, l, sq, clock) {
    if (l.a <= 0) return;
    const pal = SL_SNAKES[l.col], sp = spine(l, sq, clock), grow = clamp1(l.a < 1 ? ease(l.a) : 1 - l.gone, 0, 1), s0 = 1 - grow;
    if (grow <= .01) return;
    const P = sp.pts, M = P.length - 1, i0 = Math.min(M - 1, Math.floor(s0 * M)), Wn = sp.hw * .43, lw = Math.max(1.5, sq * .03);
    const pts = P.slice(i0), wid = p => { let w = Wn * (1 - .82 * Math.pow(p.t, 1.4)); if (l.bulge >= 0) w += Wn * .75 * Math.exp(-Math.pow((p.t - l.bulge) / .07, 2)); return w / 2; };
    const side = (s, f) => pts.map((p, j) => { const q = pts[Math.min(pts.length - 1, j + 1)], o = pts[Math.max(0, j - 1)], tx = q.x - o.x, ty = q.y - o.y, tl = Math.hypot(tx, ty) || 1, w = wid(p) * f; return [p.x - ty / tl * w * s, p.y + tx / tl * w * s]; });
    const path = (f) => { const L = side(1, f), Rr = side(-1, f).reverse(); g.beginPath(); L.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); Rr.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    path(1); g.fillStyle = pal.main; g.fill(); g.lineWidth = lw * 2; g.strokeStyle = pal.line; g.stroke();
    path(.5); g.fillStyle = pal.belly; g.fill();
    g.lineWidth = lw * .7; g.strokeStyle = pal.shade;   // belly scales across the light stripe
    for (let j = 2; j < pts.length - 2; j += 2) { const p = pts[j], q = pts[j + 1], tx = q.x - p.x, ty = q.y - p.y, tl = Math.hypot(tx, ty) || 1, w = wid(p) * .42; g.beginPath(); g.moveTo(p.x - ty / tl * w, p.y + tx / tl * w); g.lineTo(p.x + ty / tl * w, p.y - tx / tl * w); g.stroke(); }
    g.fillStyle = pal.shade;   // spots along both sides
    for (let j = 3; j < pts.length - 3; j += 3) { const p = pts[j], q = pts[j + 1], tx = q.x - p.x, ty = q.y - p.y, tl = Math.hypot(tx, ty) || 1, w = wid(p) * .76, s = j % 2 ? 1 : -1; g.beginPath(); g.ellipse(p.x - ty / tl * w * s, p.y + tx / tl * w * s, wid(p) * .17, wid(p) * .12, Math.atan2(ty, tx), 0, 7); g.fill(); }
    if (l.bulge >= 0 && l.eaten) {   // the animal inside, faintly
      const j = Math.round(l.bulge * M) - i0; const p = pts[clamp1(j, 0, pts.length - 1)], im = l.eaten, r = Wn * .55;
      g.save(); path(1); g.clip(); g.globalAlpha = .45; g.drawImage(im, p.x - r, p.y - r * 1.1, r * 2, r * 2.2); g.restore();
    }
    // the head: at its square while the body is all there, otherwise at the front of what has slithered in so far
    const hp = s0 > .001 ? P[i0] : null, im = pics(l.col + (l.open ? '-open' : ''));
    if (im) {
      const hw = sp.hw * (1 + l.pop * .18), hh = hw * im.naturalHeight / im.naturalWidth, wig = Math.sin(clock * 9) * l.wig * .12;
      g.translate(hp ? hp.x : sp.head.x, hp ? hp.y : sp.head.y); g.rotate(sp.rot + wig);
      const top = hp ? -hh * .97 : -sp.hh * FACE - (hh - sp.hh);
      g.drawImage(im, -hw / 2, top, hw, hh);
    }
    g.restore();
  }
  function frame(dt) {
    if (!st || !st.lay) return; st.clock += dt; st.fx.frame(dt);
    const g = st.g, sq = st.sq, R = st.dpr; if (!sq) return;
    st.lay.list.forEach(l => { if (l.a < 1) l.a = Math.min(1, l.a + dt / (l.kind === 'ladder' ? .55 : 1.1)); l.pop = Math.max(0, l.pop - dt * 3); l.wig = Math.max(0, (l.wig || 0) - dt * .8); });
    (st.old || []).forEach(l => { l.gone = Math.min(1, l.gone + dt / (l.kind === 'ladder' ? .7 : .9)); });
    if (st.bulge) { const b = st.bulge; b.t += dt / b.dur; b.l.bulge = Math.min(1, b.t); if (b.t >= 1) { b.l.bulge = -1; b.l.eaten = null; st.bulge = null; b.done(); } }
    g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, st.bw + st.pad * 2, st.bh + st.pad * 2);
    g.translate(st.pad, st.pad);
    const all = (st.old || []).concat(st.lay.list);
    all.filter(l => l.kind === 'ladder').forEach(l => ladder(g, l, sq));
    all.filter(l => l.kind === 'snake').sort((p, q) => centre(p.from).y - centre(q.from).y).forEach(l => snake(g, l, sq, st.clock));
    if (st.old && st.old.every(l => l.gone >= 1)) st.old = null;
  }
  function placeTokens(anim) {
    const byPos = {};
    st.pos.forEach((p, i) => { if (!st.hidden[i]) (byPos[p] = byPos[p] || []).push(i); });
    st.tokens.forEach((tk, i) => {
      if (st.hidden[i]) return;
      const p = st.pos[i], group = byPos[p], j = group.indexOf(i), m = group.length, c0 = centre(p);
      const off = m > 1 ? [(j % 2 - 0.5) * 0.4, (Math.floor(j / 2) - (m > 2 ? 0.5 : 0)) * 0.3] : [0, 0];
      tk.style.transition = anim === false ? 'none' : '';
      tk.style.left = ((c0.x + off[0]) / st.cols * 100) + '%'; tk.style.top = ((c0.y + off[1]) / st.rows * 100) + '%';
      tk.classList.toggle('turn', i === st.team);
    });
  }
  function layout() {
    if (!st) return;
    const a = st.area, aw = a.clientWidth, ah0 = a.clientHeight; if (!aw || !ah0) return;
    // a wide screen (TV): the message goes beside the board, so the board gets its height; only when there is room for it there
    const side = st.wrap.classList.contains('side'); if (!side) st.msgH = st.msg.offsetHeight + 8;
    const ahS = side ? ah0 : ah0 + (st.msgH || 60), syS = ahS * .94 / st.rows, sxS = Math.min(aw * .86 / st.cols, syS * 1.42), room = (aw - sxS * st.cols - Math.min(syS * 1.25, aw * .14)) / 2;
    const su = parseFloat(getComputedStyle(st.wrap).getPropertyValue('--su')) || 40, wide = room > Math.max(200, su * 3.2);
    if (wide !== side) { st.wrap.classList.toggle('side', wide); return requestAnimationFrame(layout); }
    const ah = ah0 * .94;
    let sy = Math.floor(ah / st.rows), sx = Math.floor(Math.min(aw * .85 / st.cols, sy * 1.42)); if (sx < sy) sy = sx;   // squares may be wider than tall
    const sq = sy, w = sx * st.cols, hh = sy * st.rows, pad = Math.ceil(sq * .6);
    st.board.style.width = w + 'px'; st.board.style.height = hh + 'px';
    st.board.style.setProperty('--sq', sq + 'px'); st.wrap.style.setProperty('--bw', w + 'px');
    const dw = Math.max(72, Math.min(sq * 1.25, (aw - w) * .72, aw * .14)); st.qbtn.style.width = dw + 'px'; st.qbtn.style.height = Math.round(dw * 1.25) + 'px'; st.wrap.style.setProperty('--dw', dw + 'px');
    const popSize = Math.max(132, Math.min(sq * 2.1, hh * .42, 220)); st.die.style.width = st.die.style.height = popSize + 'px';
    st.sq = sq; st.sx = sx; st.sy = sy; st.bw = w; st.bh = hh; st.pad = pad; st.dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    st.cv.width = Math.round((w + pad * 2) * st.dpr); st.cv.height = Math.round((hh + pad * 2) * st.dpr);
    st.cv.style.width = (w + pad * 2) + 'px'; st.cv.style.height = (hh + pad * 2) + 'px';
    st.cv.style.left = -pad + 'px'; st.cv.style.top = -pad + 'px';
    st.fx.size(w, hh);
  }
  const px = n => { const p = centre(n); return { x: p.x * st.sx, y: p.y * st.sy }; };
  function dust(n, many) {
    const p = px(n), u = st.sq;
    st.fx.burst({ x: p.x, y: p.y + u * .3, n: many ? 14 : 7, cols: ['#e9d9b4', '#d6c194', '#f4ead0'], sp: u * 1.6, up: u * .6, size: u * .09, life: .7, g: u * 2, shape: 'dot', w: u * .5 });
  }
  /* ----- die ----- */
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const NUM_WORDS = ['one', 'two', 'three', 'four', 'five', 'six'];
  function face(n) { st.pips.replaceChildren(...Array.from({ length: 9 }, (_, i) => h('i', { class: PIPS[n].includes(i) ? 'on' : '' }))); }
  function rollDie(done) {
    let k = 0; const n = 1 + Math.floor(Math.random() * 6);
    st.dieNum.textContent = ''; st.dieNum.classList.remove('on');
    st.die.style.setProperty('--tc', T.cols[st.team]);
    st.diePop.classList.add('on');
    st.die.classList.add('rolling'); SnakeAudio.play('dice', .7);
    const spin = () => {
      if (!st) return;
      if (k++ < 9) { face(1 + Math.floor(Math.random() * 6)); return c.later(spin, 70 + k * 12); }
      face(n); st.die.classList.remove('rolling'); st.die.classList.add('landed');
      st.dieNum.textContent = n + '!'; st.dieNum.classList.add('on');
      say(chip(st.team), String(n) + '!');
      Speech.say(NUM_WORDS[n - 1]);
      c.later(() => { if (st) st.die.classList.remove('landed'); }, 500);
      c.later(() => { if (!st) return; st.diePop.classList.remove('on'); st.dieNum.classList.remove('on'); done(n); }, 950);
    };
    spin();
  }
  /* ----- turns ----- */
  const chip = i => h('span', { class: 'sl-who', style: '--tc:' + T.cols[i] });
  const say = (...a) => st.msg.replaceChildren(...a);
  function nextTurn() {
    if (st.turn >= st.total) return over();
    if (st.turn > 0 && st.turnsSinceQuake >= st.quakeEvery) return quake(st.team, false);
    st.turn++; st.turnsSinceQuake++; st.chain = 0; if (st.total === Infinity) $('#g-progress').textContent = 'Turn ' + st.turn; else c.progress(st.turn, st.total);
    st.team = (st.turn - 1) % T.n; T.setTurn(st.team); placeTokens();
    st.qbtn.style.setProperty('--tc', T.cols[st.team]); st.qbtn.classList.add('ready');
    st.die.style.setProperty('--tc', T.cols[st.team]);
    say('Temple of Snakes');
    st.set(st.total === Infinity ? gbtn('End game', () => { if (st.qbtn.classList.contains('ready')) over(); }) : null); SnakeAudio.mix('full');
  }
  function tapDie() {
    if (!st.qbtn.classList.contains('ready')) return;
    st.qbtn.classList.remove('ready'); c.sfx('select');
    st.need = st.mud[st.team] ? 2 : 1; ask();
  }
  function ask() {
    st.it = st.deck[st.qi++ % st.deck.length];
    st.card.replaceChildren(hasPic(st.it) ? pic(st.it, 'pfill bc-pic') : h('div', { class: 'bc-word solo' }, clueText(st.it) || c.word(st.it)));
    st.q.classList.add('on'); SnakeAudio.mix('soft');
    say(chip(st.team), st.need > 1 ? 'Stuck! Two right answers!' : st.mud[st.team] ? 'One more!' : 'What is it?');
    st.set(gbtn('Wrong', wrong), gbtn('Right', right, true));
  }
  function setPose(t, pose) {
    if (!st) return;
    const im = st.tokens[t] && st.tokens[t].querySelector('img');
    if (im) im.src = slPoseUrl(t, pose);
  }
  function stopWave() { if (st && st.waveT) { clearInterval(st.waveT); st.waveT = null; } }
  function startWave(t) {
    stopWave(); let k = 0; setPose(t, 'happy1');
    st.waveT = setInterval(() => { if (!st) return stopWave(); setPose(t, (k++ % 2) ? 'happy1' : 'happy2'); }, 220);
  }
  function wrong() {
    c.record(st.it, false); c.sfx('aww'); st.q.classList.remove('on'); st.set(); SnakeAudio.mix('full');
    unstick(st.team, false);
    const tk = st.tokens[st.team]; tk.classList.remove('sad'); void tk.offsetWidth; tk.classList.add('sad'); setPose(st.team, 'upset');
    say(chip(st.team), 'Stay there!');
    c.later(() => { if (st) { tk.classList.remove('sad'); setPose(st.team, ''); } nextTurn(); }, 1400);
  }
  function right() {
    c.record(st.it, true); c.say(st.it); c.sfx('correct'); st.q.classList.remove('on'); st.set(); SnakeAudio.mix('full');
    if (--st.need > 0) { say(chip(st.team), 'One more!'); return c.later(ask, 1500); }
    unstick(st.team, true);
    c.later(() => rollDie(n => move(n)), 600);
  }
  /** Mud only lasts for the next turn. */
  function unstick(t, splash) {
    if (!st.mud[t]) return; st.mud[t] = false; st.tokens[t].classList.remove('muddy');
    if (splash) { say(chip(t), 'Free!'); mudSplash(st.pos[t]); }
  }
  function mudSplash(n) {
    const p = px(n), im = h('img', { class: 'sl-splash', src: SL_ART['mud-splash'], alt: '', style: 'left:' + p.x + 'px;top:' + p.y + 'px' });
    st.board.append(im); SnakeAudio.play('spit', .4); c.later(() => im.remove(), 800);
  }
  /** Walk n squares one at a time, then ladders/snakes/stars/finish. */
  function move(n) {
    const t = st.team, tk = st.tokens[t];
    say(chip(t), String(n) + '!');
    const step = () => {
      if (!st) return;
      if (n <= 0 || st.pos[t] >= st.N) return landed();
      st.pos[t]++; n--; placeTokens(); c.sfx('place');
      tk.classList.remove('hop'); void tk.offsetWidth; tk.classList.add('hop');
      c.later(step, 330);
    };
    c.later(step, 200);
  }
  function landed() {
    const t = st.team, p = st.pos[t], tk = st.tokens[t];
    tk.classList.remove('hop');
    if (p >= st.N) return finished();
    const to = st.lay.links[p];
    if (to && to > p) return climb(t, p, to);
    if (to) {
      if (st.shield[t]) {
        st.shield[t] = false; tk.classList.remove('shield'); say(chip(t), 'Snake shield!'); c.sfx('ding');
        const l = st.lay.list.find(k => k.from === p); if (l) { l.wig = 1.2; SnakeAudio.play('hiss', .4); }
        return c.later(nextTurn, 1500);
      }
      return gulp(t, p, to);
    }
    if (st.lay.stars.has(p)) return star(p);
    if (st.lay.extras[p]) return extra(t, p, st.lay.extras[p]);
    c.later(nextTurn, 900);
  }
  /* ----- extra squares ----- */
  function extra(t, p, x) {
    if (x.k === 'mud') return mud(t, p);
    if (x.k === 'action') return action(t);
    if (st.chain >= MAX_CHAIN) { say(chip(t), 'Safe!'); return c.later(nextTurn, 1200); }
    st.chain++;
    return x.k === 'boulder' ? boulder(t, p) : x.k === 'vine' ? vine(t, p) : door(t, p, x.to);
  }
  /** Slide the animal straight to square `to` in ms, then done(). */
  function glide(t, to, ms, done) {
    const tk = st.tokens[t]; st.pos[t] = to; placeTokens(); tk.style.transition = 'left ' + ms + 'ms ease-in-out,top ' + ms + 'ms ease-in-out';
    c.later(() => { if (!st) return; tk.style.transition = ''; done(); }, ms + 60);
  }
  function boulder(t, p) {
    const to = Math.max(1, p - 3), a = px(p), b = px(to), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, u = st.sq;
    const tile = squareEl(p).querySelector('.sl-x'); if (tile) tile.classList.add('away');
    say(chip(t), 'Boulder! Back 3!'); SnakeAudio.play('rumble', .5); setPose(t, 'upset');
    const at = (q, k) => 'translate(' + (q.x + ux * u * k) + 'px,' + (q.y + uy * u * k) + 'px)', flip = ux < -.01 ? ' scaleX(-1)' : '';   // the dust trails behind the ball
    const im = h('img', { class: 'sl-boulder', src: SL_ART['boulder-roll'], alt: '' }); st.board.append(im);
    im.animate([{ transform: at(a, -2.4) + flip, opacity: 0 }, { transform: at(a, -1.6) + flip, opacity: 1, offset: .25 }, { transform: at(a, -.7) + flip, opacity: 1 }], { duration: 750, easing: 'ease-in', fill: 'forwards' });
    c.later(() => {
      if (!st) return; SnakeAudio.play('thunk', .5); dust(p, true);
      im.animate([{ transform: at(a, -.7) + flip }, { transform: at(b, -.7) + flip }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' });
      glide(t, to, 800, () => {
        im.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }); c.later(() => im.remove(), 320);
        if (tile) tile.classList.remove('away');
        c.later(() => { if (!st) return; setPose(t, ''); landed(); }, 700);
      });
    }, 750);
  }
  function mud(t, p) {
    st.mud[t] = true; say(chip(t), 'Stuck in the mud!'); mudSplash(p); setPose(t, 'upset'); st.tokens[t].classList.add('muddy');
    c.later(() => { if (!st) return; setPose(t, ''); nextTurn(); }, 2000);
  }
  function vine(t, p) {
    const tk = st.tokens[t], im = h('img', { class: 'sl-swing', src: SL_ART.vine, alt: '' });
    say(chip(t), 'Swing! On 4!'); SnakeAudio.play('climb', .55); startWave(t); tk.append(im); tk.classList.add('swing');
    c.later(() => { if (st) glide(t, Math.min(st.N, p + 4), 1200, () => {
      im.remove(); tk.classList.remove('swing'); tk.classList.add('cheer'); SnakeAudio.play('cheer', .4);
      c.later(() => { if (!st) return; stopWave(); setPose(t, ''); tk.classList.remove('cheer'); landed(); }, 900);
    }); }, 500);
  }
  /** In one door and out of the other. The turn ends there (it would only go back in again). */
  function door(t, p, to) {
    const tk = st.tokens[t];
    say(chip(t), 'Magic door!'); SnakeAudio.play('treasure', .5);
    c.later(() => { if (st) tk.classList.add('eaten'); }, 500);
    c.later(() => {
      if (!st) return; st.pos[t] = to; placeTokens(false); void tk.offsetWidth; tk.classList.remove('eaten'); tk.classList.add('spat');
      const q = px(to), u = st.sq; st.fx.burst({ x: q.x, y: q.y, n: 14, cols: ['#5fd8ff', '#b57bff', '#ffffff'], sp: u * 1.5, up: u * .5, size: u * .1, life: 1, g: u, shape: 'star' });
      say(chip(t), to > p ? 'Up you go!' : 'Down you go!'); SnakeAudio.play('slide', .4);
      c.later(() => { if (!st) return; tk.style.transition = ''; tk.classList.remove('spat'); }, 480);
      c.later(nextTurn, 1700);
    }, 1050);
  }
  /** The whole class does the action; Done goes on to the next turn. */
  function action(t) {
    if (!st.acts.length) st.acts = shuffle(ACTIONS.slice());
    const word = st.acts.pop(), pop = h('div', { class: 'sl-act' }, h('img', { src: SL_ART.action, alt: '' }), h('div', { class: 'sl-act-word' }, word));
    say(chip(t), 'Do it!'); SnakeAudio.play('cheer', .4); startWave(t);
    c.later(() => {
      if (!st) return; st.area.append(pop); SnakeAudio.mix('low'); Speech.say(word);
      st.set(gbtn('Done', () => { if (!pop.isConnected) return; pop.remove(); stopWave(); setPose(t, ''); st.set(); SnakeAudio.mix('full'); c.later(nextTurn, 300); }, true));
    }, 800);
  }
  function climb(t, p, to) {
    const tk = st.tokens[t];
    say(chip(t), 'Up the ladder!'); SnakeAudio.play('climb', .55); startWave(t);
    const steps = Math.max(1, Math.round(Math.hypot((centre(to).x - centre(p).x) * st.sx, (centre(to).y - centre(p).y) * st.sy) / st.sq * 2.5)), dur = 260 * steps + 200;
    tk.style.transition = 'left ' + dur + 'ms linear,top ' + dur + 'ms linear'; tk.classList.add('climb');
    st.pos[t] = to; placeTokens(); tk.style.transition = 'left ' + dur + 'ms linear,top ' + dur + 'ms linear';
    c.later(() => {
      if (!st) return; tk.classList.remove('climb'); tk.style.transition = ''; tk.classList.add('cheer'); SnakeAudio.play('cheer', .4);
      c.later(() => { if (!st) return; stopWave(); setPose(t, ''); tk.classList.remove('cheer'); landed(); }, 900);
    }, dur + 60);
  }
  function gulp(t, p, to) {
    const tk = st.tokens[t], l = st.lay.list.find(k => k.from === p);
    say(chip(t), 'Oh no, a snake!'); SnakeAudio.play('hiss', .5); setPose(t, 'upset');
    l.open = true; l.pop = 1; l.wig = .8;
    c.later(() => {   // into the mouth
      if (!st) return; tk.classList.add('eaten'); SnakeAudio.play('gulp', .6);
      c.later(() => {
        if (!st) return; st.hidden[t] = true; l.open = false; l.pop = 1; l.eaten = st.tokImg[t]; SnakeAudio.play('slide', .45);
        st.bulge = { l, t: 0, dur: 1.1 + Math.hypot(centre(to).x - centre(p).x, centre(to).y - centre(p).y) * .15, done: () => spit(t, to) };
      }, 450);
    }, 650);
  }
  function spit(t, to) {
    const tk = st.tokens[t];
    st.pos[t] = to; st.hidden[t] = false; setPose(t, 'dizzy'); placeTokens(false); void tk.offsetWidth;
    tk.classList.remove('eaten'); tk.classList.add('spat'); SnakeAudio.play('spit', .55);
    const p = px(to), u = st.sq; st.fx.burst({ x: p.x, y: p.y - u * .3, n: 9, cols: ['#ffd23f', '#ffffff'], sp: u * 1.4, up: u * .8, size: u * .1, life: .9, g: u * 1.6, shape: 'star' });
    say(chip(t), 'Ptooey!');
    c.later(() => { if (!st) return; tk.style.transition = ''; tk.classList.remove('spat'); tk.classList.add('dizzy'); }, 450);
    c.later(() => { if (!st) return; tk.classList.remove('dizzy'); setPose(t, ''); nextTurn(); }, 1900);
  }
  function star(p) {
    const t = st.team;
    st.lay.stars.delete(p);
    const g = squareEl(p).querySelector('.sl-star'); if (g) { g.classList.add('took'); c.later(() => g.remove(), 500); }
    if (!st.lay.stars.size) c.later(respawnStars, 1600);
    const pw = POWERS[Math.floor(Math.random() * POWERS.length)];
    say(chip(t), pw.name); SnakeAudio.play('treasure', .55);
    const q = px(p), u = st.sq; st.fx.burst({ x: q.x, y: q.y, n: 14, cols: ['#ffd23f', '#5fe0d6', '#ffffff'], sp: u * 1.5, up: u * .5, size: u * .1, life: 1, g: u, shape: 'star' });
    if (pw.k === 'again') return c.later(() => rollDie(n => move(n)), 1100);
    if (pw.k === 'jump') return c.later(() => move(3), 900);
    st.shield[t] = true; st.tokens[t].classList.add('shield');
    c.later(nextTurn, 1500);
  }
  function squareEl(n) {
    const p = cell(n), idx = (st.rows - 1 - p.r) * st.cols + p.col;
    return st.grid.children[idx];
  }
  function respawnStars() {
    if (!st) return;
    const busy = new Set([1, st.N, ...Object.keys(st.lay.links).map(Number), ...Object.values(st.lay.links), ...Object.keys(st.lay.extras).map(Number), ...st.pos]);
    st.lay.stars = new Set(shuffle(Array.from({ length: st.N - 2 }, (_, i) => i + 2).filter(n => !busy.has(n))).slice(0, 3));
    st.lay.stars.forEach(n => squareEl(n).append(h('img', { class: 'sl-star new', src: SL_ART.gem, alt: '', draggable: 'false' })));
    SnakeAudio.play('treasure', .35);
  }
  function finished() {
    const t = st.team, tk = st.tokens[t];
    T.add(t, 1); SnakeAudio.play('fanfare', .55); c.later(() => SnakeAudio.play('cheer', .45), 500);
    startWave(t); tk.classList.add('cheer'); st.board.classList.add('won');
    const p = px(st.N), u = st.sq; st.fx.firework(p.x, p.y, ['#ffd23f', T.cols[t], '#ffffff']);
    say(chip(t), T.names[t] + ' made it! +1');
    c.later(() => quake(t, true), 2100);
  }
  /** The earthquake: dust, the ladders topple and the snakes slither off, then new ones come in. */
  function quake(t, resetPos) {
    if (!st) return; const tk = st.tokens[t];
    stopWave(); setPose(t, '');
    st.turnsSinceQuake = 0;
    tk.classList.remove('cheer'); st.board.classList.remove('won');
    say('Earthquake!'); SnakeAudio.play('rumble', .7); SnakeAudio.mix('low');
    st.board.classList.add('shake');
    if (resetPos) { st.pos[t] = 1; placeTokens(); }
    for (let i = 0; i < 6; i++) c.later(() => { if (st) dust(2 + Math.floor(Math.random() * (st.N - 2)), true); }, i * 160);
    c.later(() => {
      if (!st) return; st.old = st.lay.list; st.old.forEach(l => { l.gone = 0; }); SnakeAudio.play('clatter', .5);
      st.grid.querySelectorAll('.sl-star,.sl-x').forEach(s => s.classList.add('took'));
    }, 350);
    c.later(() => {
      if (!st) return; st.board.classList.remove('shake');
      st.lay = makeLayout(st.pos); drawBoard(); placeTokens(false);
      st.lay.list.forEach((l, i) => { l.a = l.kind === 'ladder' ? -i * .25 : -.6 - i * .15; });
      c.later(() => { if (st) SnakeAudio.play('thunk', .5); }, 500); c.later(() => { if (st) SnakeAudio.play('hiss', .4); }, 1000);
      say('New board!'); SnakeAudio.mix('full');
      c.later(nextTurn, 2300);
    }, 1350);
  }
  /** Game over: the winner's animal holds up the golden idol. */
  function over() {
    T.setTurn(-1); st.set(); c.stopClock(); st.qbtn.classList.remove('ready'); st.diePop.classList.remove('on');
    const rank = T.scores.map((s, i) => s * 1000 + st.pos[i]), best = Math.max(...rank), top = rank.map((s, i) => s === best ? i : -1).filter(i => i >= 0);   // level on points: the animal furthest along wins
    if (top.length === 1) T.winner = top[0];
    say(T.n === 1 ? 'Well played!' : top.length > 1 ? 'It\'s a draw!' : h('span', null, chip(top[0]), ' ' + T.names[top[0]] + ' wins!'));
    SnakeAudio.music('win');
    const show = h('div', { class: 'sl-end' }, h('img', { class: 'sl-end-idol', src: SL_ART.idol, alt: '' }),
      h('div', { class: 'sl-end-row' }, top.map(i => h('div', { class: 'sl-end-ani', style: '--tc:' + T.cols[i] }, h('img', { src: slPoseUrl(i, 'happy1'), alt: '' })))));
    st.board.append(show);
    const u = st.sq;
    for (let k = 0; k < 4; k++) c.later(() => { if (st) st.fx.firework(st.bw * (.2 + Math.random() * .6), st.bh * (.15 + Math.random() * .35), ['#ffd23f', '#ff6f86', '#5fe0d6', '#ffffff']); }, 300 + k * 650);
    SnakeAudio.play('cheer', .5);
    c.later(() => { if (st) st.wrap.append(h('button', { class: 'g-btn pri sl-scores', onclick: () => c.finish() }, 'Scores')); }, 2600);
    c.later(() => { if (st) c.finish(); }, 14000);
  }

  return {
    id: 'snakes', name: 'Snakes and ladders', icon: '', minItems: 2, noScore: true, noTimer: true, allItems: true, usable: hasVisual,
    blurb: 'Say the word, roll the die. Reach the golden idol for a point, then an earthquake moves everything!',
    options: [
      { key: 'mode', label: 'Play', choices: [['class', 'Whole class'], ['teams', 'Teams']], def: 'class' },
      { key: 'turns', label: 'Turns', choices: [['10', '10'], ['20', '20'], ['30', '30'], ['none', 'No limit']], def: 'none' },
      { key: 'size', label: 'Board', choices: [['30', 'Small (30)'], ['40', 'Medium (40)'], ['50', 'Big (50)']], def: '50' },
      { key: 'extras', label: 'Extra squares', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx; T = c.g.mode === 'teams' ? c.teams(0) : { n: 1, names: ['The class'], cols: TEAM_COLS.slice(0, 1), scores: [0], winner: null, el: null, setTurn() {}, add(i, p) { this.scores[0] += p; } };
      const bcfg = BOARDS[+c.g.size] || BOARDS[50];
      st = { turn: 0, qi: 0, deck: shuffle(c.items.slice()), cols: bcfg[0], rows: bcfg[1], count: bcfg[2], clock: 0 };
      st.N = st.cols * st.rows; st.total = c.g.turns === 'none' ? Infinity : T.n * (+c.g.turns || 10);
      st.quakeEvery = st.total === Infinity ? 8 : Math.max(2, Math.ceil(st.total / 3)); st.turnsSinceQuake = 0;
      st.pos = Array(T.n).fill(1); st.shield = Array(T.n).fill(false); st.hidden = Array(T.n).fill(false);
      st.extrasOn = c.g.extras !== 'off'; st.mud = Array(T.n).fill(false); st.chain = 0; st.acts = [];
      st.msg = h('div', { class: 'mm-msg sl-msg' });
      st.grid = h('div', { class: 'sl-grid' });
      st.cv = h('canvas', { class: 'sl-cv' }); st.g = st.cv.getContext('2d');
      st.tokImg = T.cols.map((_, i) => { const im = new Image(); im.src = SL_TOKENS[i % SL_TOKENS.length]; ['happy1', 'happy2', 'upset', 'dizzy'].forEach(p => { const q = new Image(); q.src = slPoseUrl(i, p); }); return im; });
      st.tokens = T.cols.map((col, i) => h('div', { class: 'sl-tok', style: '--tc:' + col }, h('img', { src: SL_TOKENS[i % SL_TOKENS.length], alt: '', draggable: 'false' })));
      st.board = h('div', { class: 'sl-board' }, st.grid, st.cv, st.tokens);
      st.fx = makeParticles(st.board); st.fx.el.classList.add('sl-fx');
      st.qbtn = h('button', { class: 'sl-qbtn', 'aria-label': 'Ask question', onclick: tapDie }, h('span', { class: 'sl-qmark' }, '?'), h('span', { class: 'sl-qlabel' }, 'Ask!'));
      st.pips = h('div', { class: 'sl-pips' });
      st.die = h('div', { class: 'sl-die ready' }, st.pips);
      st.dieNum = h('div', { class: 'sl-die-num' });
      st.diePop = h('div', { class: 'sl-die-pop' }, h('div', { class: 'sl-die-box' }, st.die, st.dieNum));
      st.card = h('div', { class: 'bc-card pd-card' });
      st.q = h('div', { class: 'pd-q' }, st.card);
      st.area = h('div', { class: 'bc-area pd-area sl-area' }, st.board, st.qbtn, st.diePop, st.q);
      st.btns = h('div', { class: 'wc-btns' });
      st.set = (...b) => { st.btns.innerHTML = ''; st.btns.append(...b.filter(Boolean)); };
      st.wrap = h('div', { class: 'wc-wrap in-tm sl-wrap' }, st.msg, st.area, st.btns);
      c.stage.append(h('div', { class: 'tm-wrap' }, T.el, st.wrap));
      c.onResize(layout); c.loop(frame);
      if (window.ResizeObserver) { st.ro = new ResizeObserver(() => layout()); st.ro.observe(st.area); }
      SnakeAudio.open(c.g.music !== 'off', ['dice', 'hiss', 'gulp', 'slide', 'spit', 'climb', 'cheer', 'treasure', 'fanfare', 'rumble', 'clatter', 'thunk', 'music-temple', 'music-win']);
    },
    start() {
      st.lay = makeLayout(); st.lay.list.forEach((l, i) => { l.a = -.3 - i * .18; });
      drawBoard(); layout(); face(6); placeTokens(false); say('Temple of Snakes');
      SnakeAudio.music('temple'); c.later(() => { if (st) SnakeAudio.play('hiss', .35); }, 900);
      c.later(() => { if (st) nextTurn(); }, 900);
    },
    destroy() { stopWave(); if (st && st.ro) st.ro.disconnect(); SnakeAudio.close(); c = null; st = null; T = null; }
  };
})());

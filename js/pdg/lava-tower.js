'use strict';
/* ===================== LAVA TOWER, new look (25 Dec 2026) =====================
   The rules are the same as before (js/games/lava-tower.js): right = one block more, wrong = no block, the lava rises after every question, the tower is as
   high as the top = the class wins, the lava reaches the top of the tower = friendly ending and Try again. Same options.
   New: we are inside a volcano, and the window follows Go up (as with the rocket in Presentation), so a block is always BH units high (a third of the screen),
   however many there are. The picture card IS the block: Pop swallows it and spits it under Go's feet while he jumps. Somebody waits for help on a ledge at
   every height; when Go gets there, he joins the line of friends. The lava is a hungry monster who climbs after Go and bites the tower.
   Wrong = Pop burps, a doughnut (or a pizza …) comes out, bounces off Go's head, and the monster eats it and grows.
   The class wins: Go leaps to Ding, the monster burps, and the volcano shoots everybody out onto the beach, with all the pictures to say once more.
   The lava wins: it is only a hot bath. Everybody jumps in, with a towel on their heads.
   In the world (st.world) 0 = the bottom of the first block and up is minus; everything is in units (u). st.cam = how far the world is pushed down.
   Drawings: tools/draw_lava.py. The monster's eyes and mouth are drawn here (monster()), because they move. */
PdgShow.remake('lava', old => {
  let c = null, st = null; const S = PdgShow, px = v => v.toFixed(1) + 'px', NS = 'http://www.w3.org/2000/svg', RATES = { easy: .45, normal: .6, hard: .75 };   // RATES: how much of a block the lava rises after a question, as before
  const BH = 3, BW = 3.35, TALL = 2.55;   // a block, and Go, in units
  const EASE = { lin: t => t, out: t => 1 - (1 - t) * (1 - t), in: t => t * t, io: t => t * t * (3 - 2 * t), back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2) };
  const LOW = .95;   // a ledge is this much lower than the top of its block: so the next friend can always be seen
  const mix = (a, b, p) => a + (b - a) * p, svg = (n, cls) => h('img', { src: 'pics/pdg/' + (n.includes('/') ? n : 'lava/' + n) + '.svg', class: cls || '', alt: '', draggable: 'false' });
  const SNACKS = ['croc/doughnut', 'croc/pizza', 'croc/burger', 'croc/snackfish', 'croc/cake', 'climb/banana'];   // what Pop burps up when the answer is wrong
  let ready0 = null; const fetchAll = () => { ready0 = ready0 || [...SNACKS, ...['splash', 'drop', 'towel', 'duck', 'sign', 'steam', 'island', 'volcano', 'beach', 'fountain', 'bubble'].map(n => 'lava/' + n)].map(n => { const i = new Image(); i.src = 'pics/pdg/' + n + '.svg'; return i; }); };

  /* ---------- a small clock for everything that moves: emptied when a new round starts, so nothing is left over ---------- */
  /** fn(0 … 1) for ms milliseconds (after wait), then done. */
  function run(ms, fn, done, wait) { const x = { t: -(wait || 0) / 1000, d: Math.max(.001, ms / 1000), fn, done }; st.jobs.push(x); return x; }
  const at = (ms, fn) => run(1, null, fn, ms);
  function tickJobs(dt) { const js = st.jobs; for (const x of js.slice()) { if (x.off) continue; x.t += dt; if (x.t < 0) continue; const p = Math.min(1, x.t / x.d); if (x.fn) x.fn(p); if (p >= 1) { x.off = true; if (x.done) x.done(); if (!st || st.jobs !== js) return; } } st.jobs = js.filter(x => !x.off); }

  /* ---------- the lava monster ---------- */
  /** Two layers with the same moves: back (behind the tower) and front (the arm that holds on to it). Drawn on 900 x 900; the lava comes up to line 640 when he is up (up = 1). */
  function monster() {
    const E = [[322, 330, 92, 99, 38], [596, 312, 72, 78, 30]], ink = 'stroke="#000" stroke-linecap="round" stroke-linejoin="round"', face = document.createElementNS(NS, 'svg'); face.setAttribute('viewBox', '0 0 900 900');
    face.innerHTML = '<defs><clipPath id="plM"><path class="mc"/></clipPath>' + E.map(([x, y, a, b], i) => '<clipPath id="plE' + i + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '"/></clipPath>').join('') + '</defs>' +
      '<path class="mo" ' + ink + ' stroke-width="23"/><g clip-path="url(#plM)"><ellipse class="tg" cx="480" cy="760" rx="150" ry="84" fill="#FF74B4"/></g><path class="t1" fill="#fff" stroke-width="15" ' + ink + '/><path class="t2" fill="#fff" stroke-width="15" ' + ink + '/>' +
      E.map(([x, y, a, b, r], i) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="#fff"/><circle class="pu" cx="' + x + '" cy="' + y + '" r="' + r + '"/><g clip-path="url(#plE' + i + ')"><g class="lid"><rect x="' + (x - 190) + '" y="' + (y - 400) + '" width="380" height="300" fill="#FF9130"/><path d="M' + (x - 190) + ' ' + (y - 100) + 'h380" fill="none" stroke-width="22" ' + ink + '/></g></g>' +
        '<g class="hp"><ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="#FF9130"/><path d="M' + (x - a * .62) + ' ' + (y + 20) + 'q' + a * .62 + ' -86 ' + a * 1.24 + ' 0" fill="none" stroke-width="22" ' + ink + '/></g><ellipse class="ring" cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="none" stroke-width="22" ' + ink + '/>').join('');
    const g = q => face.querySelector(q), mo = g('.mo'), mc = g('.mc'), tg = g('.tg'), teeth = [g('.t1'), g('.t2')], pus = [...face.querySelectorAll('.pu')], lids = [...face.querySelectorAll('.lid')];
    const armR = svg('arm', 'pl-arm r'), armL = svg('arm', 'pl-arm l'), hat = svg('towel', 'pl-hat'), back = h('div', { class: 'pl-mon back' }, armR, svg('monster'), face, hat), front = h('div', { class: 'pl-mon front' }, armL);
    const M = { back, front, x: 0, y: 0, w: 3.7, up: .8, want: .8, lean: 0, dx: 0, size: 1, m: 0, open: 0, v: 0, sq: 0, sv: 0, lid: .3, tilt: 13, aL: -42, aR: 24, wave: 0, look: null, t: 0, blink: 2 }; let l = 0;
    M.face = k => { [back, front].forEach(e => e.classList.toggle('happy', k === 'happy')); M.lid = k === 'mean' ? .3 : k === 'oh' ? -.1 : k === 'half' ? .5 : .06; M.tilt = k === 'mean' ? 13 : 0; };
    M.chomp = v => { M.open = v || 0; M.v = -15; }; M.squash = v => { M.sv += v == null ? 2.2 : v; }; M.towel = on => back.classList.toggle('bath', !!on);
    /** A point on the drawing → a place in the world. */
    M.P = (x, y) => { const k = M.w * M.size * st.u / 900, a = M.lean * Math.PI / 180, ax = 450, ay = 760, qx = (x - ax) * k, qy = (y - ay) * k; return { x: M.x + M.dx + qx * Math.cos(a) - qy * Math.sin(a), y: M.y + (ay - line()) * k + qx * Math.sin(a) + qy * Math.cos(a) }; };
    const line = () => mix(250, 640, M.up);
    M.frame = dt => {
      M.t += dt; const t = M.t, u = st.u; M.up += (M.want - M.up) * (1 - Math.exp(-dt * 6)); M.v += ((M.open - M.m) * 260 - M.v * 21) * dt; M.m += M.v * dt; if (M.m < 0) { M.m = 0; if (M.v < 0) M.v *= -.2; } M.sv += (-M.sq * 300 - M.sv * 13) * dt; M.sq += M.sv * dt;
      const k = M.w * M.size * u / 900, sq = M.sq + Math.sin(t * 2.3) * .014, bob = Math.sin(t * 1.7) * u * .07;
      const T = 'translate(' + px(M.x + M.dx - 450 * k) + ',' + px(M.y + bob - line() * k) + ') rotate(' + (M.lean + Math.sin(t * 1.2) * 1.6).toFixed(2) + 'deg) scale(' + (1 + sq).toFixed(3) + ',' + (1 - sq).toFixed(3) + ')'; [back, front].forEach(e => { e.style.width = e.style.height = px(900 * k); e.style.transform = T; });
      armL.style.transform = 'rotate(' + (M.aL + Math.sin(t * 2.1) * 3).toFixed(1) + 'deg)'; armR.style.transform = 'scaleX(-1) rotate(' + (-M.aR + Math.sin(t * (M.wave ? 13 : 1.9)) * (M.wave || 4)).toFixed(1) + 'deg)';
      // his mouth: a grin when it is shut, a big black hole when it is open
      const m = Math.min(1.25, M.m), A = [296, 478], B = [646, 462], top = 575 - 105 * m, q1 = [A[0] + (470 - A[0]) * 2 / 3, A[1] + (top - A[1]) * 2 / 3], q2 = [B[0] + (470 - B[0]) * 2 / 3, B[1] + (top - B[1]) * 2 / 3], r = p => p.map(v => v.toFixed(0)).join(' '), y1 = A[1] + (575 - A[1]) * 2 / 3 + 285 * m, d = 'M' + r(A) + 'C' + r(q1) + ' ' + r(q2) + ' ' + r(B) + 'C' + r([B[0] - 118 + 170 * Math.min(1, m), y1]) + ' ' + r([A[0] + 116 - 170 * Math.min(1, m), y1]) + ' ' + r(A) + 'Z';
      mo.setAttribute('d', d); mc.setAttribute('d', d); tg.setAttribute('cy', (610 + 150 * m).toFixed(0));
      teeth.forEach((e, i) => { const s = i ? .7 : .27, z = 1 - s, X = z * z * z * A[0] + 3 * z * z * s * q1[0] + 3 * z * s * s * q2[0] + s * s * s * B[0], Y = z * z * z * A[1] + 3 * z * z * s * q1[1] + 3 * z * s * s * q2[1] + s * s * s * B[1], w = i ? 23 : 28; e.setAttribute('d', 'M' + r([X - w, Y - 3]) + 'L' + r([X + w, Y - 3]) + 'L' + r([X + w * .5, Y + (i ? 50 : 62)]) + 'L' + r([X - w * .4, Y + (i ? 46 : 60)]) + 'Z'); });
      M.blink -= dt; if (M.blink < -.13) M.blink = 1.6 + Math.random() * 3; l += ((M.blink < 0 ? 1 : M.lid) - l) * Math.min(1, dt * 24);
      E.forEach(([x, y, a, b], i) => { lids[i].setAttribute('transform', 'rotate(' + (i ? -M.tilt : M.tilt) + ' ' + x + ' ' + y + ') translate(0 ' + (-12 + l * (b * 2 + 14)).toFixed(0) + ')'); const q = M.look && (typeof M.look === 'function' ? M.look() : M.look), e = q && M.P(x, y), n = e && (Math.hypot(q.x - e.x, q.y - e.y) || 1); pus[i].setAttribute('transform', 'translate(' + (n ? (q.x - e.x) / n * a * .5 : Math.sin(t) * 14).toFixed(0) + ' ' + (n ? (q.y - e.y) / n * b * .5 : 0).toFixed(0) + ')'); });
    };
    return M;
  }

  /* ---------- where everything is ---------- */
  const hh = () => BH * st.u, level = n => -n * hh();   // in the world: the top of a tower of n blocks
  /** The top of the tower now (it sways and bounces, and Go stands on it). */
  const tip = n => { const y = n * hh() * (1 - st.sq); return { x: st.tx + Math.sin(st.sway) * y, y: -Math.cos(st.sway) * y }; };
  const lavaY = () => level(st.lv), gap = () => st.k - st.lava;
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), tall = W < H * 1.08; Object.assign(st, { u, W, H, tall }); st.root.style.setProperty('--u', px(u));
    st.w0 = tall ? W : clamp(W * .54, Math.min(8.5 * u, W * .56), W - 7.2 * u); st.h0 = tall ? H * .56 : H;
    // the panel: the card, and under (or beside) it Pop and the buttons
    const m = u * .38, x0 = tall ? m : st.w0 + u * .5, y0 = tall ? st.h0 + u * .5 : m, pw = W - x0 - m, ph = H - m - y0, side = tall && pw > ph * 1.1, low = side ? ph : u * 3.05, cw = side ? pw * .56 : pw, ch = side ? ph : ph - low - u * .42, foot = H - m, bx0 = side ? x0 + cw + u * .4 : x0, bw0 = W - m - bx0, pop = Math.min(u * 3.05, side ? ph - u * 3.1 : 9e9, bw0 * .48), popW = pop * .845;
    st.box = { x: x0, y: y0, w: cw, h: ch }; if (st.card) place(st.card); st.popH = pop; st.popAt = side ? [bx0 + (bw0 - popW) / 2, foot - u * 2.95] : [bx0 - u * .12, foot]; if (!st.popFree) st.pop.at(...st.popAt, pop);
    const bx = side ? bx0 : bx0 + popW + u * .22, bw = W - m - bx, b2 = u * 1.62, b1 = u * 1.04, g = u * .28, put = (b, x, y, w, k, f) => { b.style.cssText = '--c:' + b.dataset.c + ';left:' + px(x) + ';top:' + px(y) + ';width:' + px(w) + ';height:' + px(k); const e = b.querySelector('span'), was = b.hidden; let z = f * u; b.hidden = false; e.style.fontSize = px(z); for (let i = 0; i < 20 && e.offsetWidth > w - u * .42; i++) e.style.fontSize = px(z *= .94); b.hidden = was; };
    put(st.rightBtn, bx, foot - b2, bw, b2, 1.15); put(st.wordBtn, bx, foot - b2 - g - b1, (bw - g) / 2, b1, .62); put(st.wrongBtn, bx + (bw + g) / 2, foot - b2 - g - b1, (bw - g) / 2, b1, .62); put(st.startBtn, bx, foot - b2 - u * .3, bw, b2 + u * .3, 1.2);
    { const a = [st.wordBtn, st.wrongBtn].map(b => b.querySelector('span')), f = Math.min(...a.map(e => parseFloat(e.style.fontSize))); a.forEach(e => { e.style.fontSize = px(f); }); } const ew = Math.min(u * 3.9, W * .3); put(st.finBtn, m, foot - u * 1.5, ew, u * 1.5, .95); put(st.againBtn, W - m - ew, foot - u * 1.62, ew, u * 1.62, st.lost ? .92 : 1.1);
    world(); if (st.out) st.out.arrange(); if (st.bath) st.bath.arrange();
  }
  /** Everything in the world that depends on the size. */
  function world() {
    const { u, tall, W } = st, R = level(st.need), lw = 2.4 * u, spare = Math.max(0, st.w0 - 8.6 * u); st.tx = tall ? W * .47 : 2.42 * u + spare * .42 + BW * u / 2; st.ledge = Math.min(lw + spare * .3, st.tx - BW * u / 2 - u * .08);
    const lav = Math.round(1.8 * u) * 3; st.tile = lav; [st.front, st.behind].forEach(e => { e.style.width = px(W + lav * 2); e.firstChild.style.height = px(lav / 3); e.firstChild.style.backgroundSize = px(lav) + ' ' + px(lav / 3); const d = e.lastChild; d.style.top = px(lav / 3 - 2); d.style.height = px(Math.max(6.5 * u, st.H * .7)); d.style.backgroundSize = px(lav / 2); });
    st.far.style.height = px(st.H + 6 * u); st.far.style.backgroundSize = px(6 * u); Object.assign(st.sky.style, { top: px(R - st.H - 3 * u), height: px(st.H + 3 * u - u * .3) }); st.lip.style.top = px(R - u * .62); st.lip.style.height = px(u * .8); st.lip.style.backgroundSize = px(u * 7.2) + ' ' + px(u * .8);
    st.clouds.forEach((e, i) => Object.assign(e.style, { width: px(u * (1.9 - i * .4)), left: px(st.w0 * (i ? .56 : .2)), top: px(R - u * (i ? 4.6 : 3.4)) }));
    Object.assign(st.wallL.style, { top: px(R + u * .2), height: px(-R + 9 * u), width: px(1.2 * u), backgroundSize: '100% ' + px(3.6 * u) }); Object.assign(st.wallR.style, { top: px(R + u * 1.2), height: px(-R + 9 * u), width: px(1.2 * u), backgroundSize: '100% ' + px(3.6 * u) });
    const rw = 4.3 * u; Object.assign(st.rimR.style, { width: px(rw), top: px(R - rw * .05) }); Object.assign(st.rimL.style, { width: px(rw), top: px(R - rw * .05), left: px(st.ledge * .92 - rw) });
    const mw = 4.9 * u; Object.assign(st.mound.style, { width: px(mw), left: px(st.tx - mw / 2), top: px(-mw * .06) });
    Object.assign(st.tower.style, { transformOrigin: px(st.tx) + ' 0' }); st.blocks.forEach(seat);
    st.pals.forEach(p => { const y = level(p.n) + LOW * u, w = st.ledge + u * .06, ph = 1.75 * u; Object.assign(p.rock.style, { width: px(w), left: px(-u * .06), top: px(y - w * .078) }); Object.assign(p.el.style, { width: px(ph), height: px(ph), left: px(Math.max(u * .28, st.ledge * .56 - ph / 2)), top: px(y - ph + u * .02) }); });
    const dh = 2.45 * u; st.ding.style.height = px(dh); st.ding.style.top = px(R - dh + u * .03); const qh = 1.7 * u; Object.assign(st.top0.el.style, { width: px(qh), height: px(qh), left: px(Math.max(0, st.ledge * .45 - qh / 2)), top: px(R - qh + u * .03) });
    st.M.w = 3.7; wide();
  }
  /** What depends on how wide the window is: it opens over the whole screen at the end (st.open: 0 … 1). */
  function wide() {
    const { u, W, H, tall } = st, e = st.open, w = mix(st.w0, W, e), k = mix(st.h0, H, e); st.w = w; st.h = k; Object.assign(st.scene.style, { width: px(w), height: px(k) });
    const over = e >= 1 ? u : 0; if (st.popFree) { const q = st.pop; tall ? q.at(q.x, Math.max(st.popAt[1], k + q.popH), q.popH) : q.at(Math.max(st.popAt[0], w), q.foot, q.popH); } st.edge.setAttribute('viewBox', tall ? '0 0 1000 60' : '0 0 60 1000'); st.edge.setAttribute('preserveAspectRatio', 'none'); Object.assign(st.edge.style, tall ? { left: 0, top: px(k - u * .3 + over), width: px(W), height: px(u * .6) } : { left: px(w - u * .3 + over), top: 0, width: px(u * .6), height: px(H) });
    st.wallR.style.left = px(w - 1.2 * u); st.rimR.style.left = px(w - 4.3 * u + u * .15); const dw = 2.45 * u * 800 / 756; st.ding.style.left = px(w - 1.75 * u - dw / 2); st.dingX = w - 1.75 * u; const r = st.tx + BW * u / 2; if (!st.bath) st.M.x = Math.min(mix(r, w, .5) + u * .16, r + 2.2 * u);
  }
  const EDGE = t => { let d = 'M'; for (let i = 0; i <= 40; i++) { const p = i * 25, q = 30 + 9 * Math.sin(p / 71) + 5 * Math.sin(p / 29 + 1); d += (i ? 'L' : '') + (t ? p + ' ' + q.toFixed(1) : q.toFixed(1) + ' ' + p); } return d; };
  function edge() { const t = st.tall, d = EDGE(t); st.edge.innerHTML = '<path d="' + d + (t ? 'V60H0Z' : 'H60V0Z') + '" fill="#fff"/><path d="' + d + '" fill="none" stroke="#000" vector-effect="non-scaling-stroke" stroke-width="' + (st.u * .13).toFixed(1) + '"/>'; }

  /* ---------- the window follows Go ---------- */
  /** Where the world goes when the window looks at Go on n blocks, g blocks above the lava: high enough to see the next friend, low enough to see the lava. */
  const lookGo = () => { const { u, h: H } = st, k = st.up || st.k; if (k >= st.need) return Math.min(6.3 * u, H * .66) - level(st.need); return clamp(H - 1.45 * u - (k - st.lava) * hh(), Math.min(3.6 * u, H * .5), H - 1.6 * u) - level(k); };
  const lookAt = () => st.view === 'top' ? Math.min(6.3 * st.u, st.h * .66) - level(st.need) : st.view === 'lava' ? Math.min(lookGo(), st.h - 1.75 * st.u - lavaY()) : st.view === 'bath' ? st.h - 2.75 * st.u - lavaY() : lookGo();
  function camera(dt) {
    const want = lookAt(); st.cam = dt ? st.cam + (want - st.cam) * (1 - Math.exp(-dt * st.rush)) : want; const q = st.shake > 0 ? Math.sin(st.clock * 70) * st.shake * st.u * .12 : 0; st.shake = Math.max(0, st.shake - dt * 1.6);
    st.world.style.transform = 'translate3d(' + px(q) + ',' + px(st.cam) + ',0)'; const t = 6 * st.u; st.far.style.transform = 'translate3d(0,' + px((((st.cam * .45) % t) + t) % t - t) + ',0)';
    const see = (e, y, r) => { const on = y + st.cam > -r * st.u && y + st.cam < st.h + r * st.u; if (e.seen !== on) { e.seen = on; e.style.visibility = on ? '' : 'hidden'; } }; st.pals.forEach(p => { see(p.rock, level(p.n), 3); if (!p.gone) see(p.el, level(p.n), 3); }); st.blocks.forEach((b, i) => see(b, level(i + .5), 3.5));   // what can't be seen isn't drawn
  }

  /* ---------- the blocks ---------- */
  /** A block with the word's picture on it (the first one has a star). */
  function block(it, i) {
    const p = it && hasPic(it), e = h('div', { class: 'pl-block pdg-w pdg-w' + (i * 3 % 8 + 1), style: '--c:' + S.COLS[(i * 2 + (i > 2 ? 1 : 0)) % 6] }, h('div', { class: 'pl-face' + (it && !p ? ' t' : '') }, p ? pic(it) : it ? h('span', null, c.word(it)) : S.img('star'))); e.it = it; e.lean = [-1.6, 1.9, -1, 2.2, -2, 1.2, -1.4, 1.8][i % 8]; e.off = [0, .1, -.08, .06, -.1, .09, -.05, .08][i % 8]; return e;
  }
  const small = (e, w) => { const s = e.querySelector('.pl-face.t span'); if (!s) return; let f = w * .24; s.style.fontSize = px(f); for (let i = 0; i < 34 && (s.scrollWidth > s.parentNode.clientWidth * .9 || s.offsetHeight > s.parentNode.clientHeight * .96); i++) s.style.fontSize = px(f *= .93); };
  function seat(e, i) { const u = st.u; e.classList.remove('fly'); e.style.cssText = '--c:' + e.style.getPropertyValue('--c') + ';--t:' + px(BW * u) + ';left:' + px(st.tx - BW * u / 2 + e.off * u) + ';top:' + px(level(i + 1)) + ';width:' + px(BW * u) + ';height:' + px(BH * u) + ';transform:rotate(' + e.lean + 'deg)'; small(e, BW * u); }

  /* ---------- things that fly about ---------- */
  /** Something on top of everything (in pixels on the stage), moved by its middle. w = width in units. */
  function act(el, w, o) {
    const e = h('div', { class: 'pl-act ' + (o && o.cls || '') }, el), A = { el: e, x: 0, y: 0, r: 0, s: 1 }; e.style.width = px(w * st.u); (o && o.layer || st.top).append(e);
    A.put = p => { Object.assign(A, p); e.style.transform = 'translate(' + px(A.x) + ',' + px(A.y) + ') translate(-50%,-50%) rotate(' + A.r.toFixed(1) + 'deg) scale(' + A.s.toFixed(3) + ')'; return A; };
    /** To a point (or a moving point: a function) in ms; arc = how high on the way, r = turned to, s = size at the end. */
    A.go = (to, ms, x, done) => { const a = [A.x, A.y, A.r, A.s], f = EASE[x.ease || 'lin']; return run(ms, p => { const q = typeof to === 'function' ? to() : to, z = f(p); A.put({ x: mix(a[0], q.x, z), y: mix(a[1], q.y, z) - (x.arc || 0) * 4 * p * (1 - p), r: mix(a[2], x.r == null ? a[2] : x.r, z), s: mix(a[3], x.s == null ? a[3] : x.s, Math.min(1, p * (x.fast || 1))) }); }, done, x.wait); };
    A.bye = () => e.remove(); return A;
  }
  const scr = p => ({ x: p.x, y: p.y + st.cam });   // world → stage
  /** Small bits that fly off by themselves, from a point on the stage: puff, crumb, drop, star. */
  function bits(kind, p, n, o) {
    o = o || {}; const { u } = st, R = Math.random; for (let i = 0; i < n; i++) {
      const s = u * ({ puff: .5, crumb: .34, drop: .42, star: .44, steam: .4 }[kind]) * (.7 + R() * .7) * (o.k || 1), e = h('i', { class: 'pl-bit ' + kind }, kind === 'star' ? S.img('star') : kind === 'drop' ? svg('drop') : null); Object.assign(e.style, { width: px(s), height: px(s), margin: px(-s / 2) }); if (kind === 'crumb') e.style.background = S.COLS[i % 6]; st.top.append(e);
      const a = o.up ? -Math.PI * (.15 + .7 * R()) : R() * 6.28, d = (o.far || 1.5) * u * (.5 + R() * .7), x = p.x + (R() - .5) * (o.w || 0) * u, y = p.y, T = (x, y, k) => 'translate(' + px(x) + ',' + px(y) + ') rotate(' + (kind === 'puff' ? 0 : R() * 360).toFixed(0) + 'deg) scale(' + k + ')', fall = kind === 'crumb' || kind === 'drop' ? u * 1.4 : 0;
      const an = e.animate([{ transform: T(x, y, .3) }, { transform: T(x + Math.cos(a) * d * .7, y + Math.sin(a) * d * .8, 1), offset: .45 }, { transform: T(x + Math.cos(a) * d, y + Math.sin(a) * d + fall, .1) }], { duration: (o.ms || 650) * (.8 + R() * .4), easing: 'ease-out' }); an.onfinish = () => e.remove(); setTimeout(() => e.remove(), 1500);
    }
  }
  /** A speech bubble in the world. who = 'go' or 'mon' (one each). */
  function say(who, text, o) { const old2 = st.says[who]; if (old2) old2.remove(); st.says[who] = null; if (!text) return; const e = h('b', { class: 'pl-say ' + who + (o && o.big ? ' big' : '') }, text), p = o && o.at || (who === 'go' ? { x: st.tx + .62 * st.u, y: level(st.k) - 2.5 * st.u } : { x: st.M.x, y: lavaY() - 3.4 * st.u }); (o && o.layer || st.world).append(e); const w = e.offsetWidth / 2, x = who === 'go' ? p.x + w : p.x; Object.assign(e.style, { left: px(clamp(x, w + st.u * .2, (o && o.at ? st.W : st.w) - w - st.u * .3)), top: px(p.y) }); st.says[who] = e; }

  /* ---------- the card ---------- */
  function place(e) { const b = st.box; if (!b) return; Object.assign(e.style, { left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h) }); fit(e); }
  /** The word as big as it can be: under a picture, or alone on the card. */
  function fit(e) { const w = e.querySelector('.pl-w'), s = w && w.firstChild; if (!s) return; const solo = e.classList.contains('nop'), max = e.clientHeight * (solo ? .86 : S.long(s.textContent) ? .27 : .2), W = w.clientWidth + 1; let f = st.u * (solo ? 1.9 : S.long(s.textContent) ? .95 : 1.3); s.style.fontSize = px(f); for (let i = 0; i < 40 && (s.offsetWidth > W || s.scrollWidth > W || s.offsetHeight > max); i++) s.style.fontSize = px(f *= .94); }
  function newCard(kids, i, cls) { if (st.card) st.card.remove(); const e = st.card = h('div', { class: 'pg-card pl-card pdg-w pdg-w' + (i % 8 + 1) + (cls ? ' ' + cls : ''), style: '--c:' + S.COLS[(i * 2 + 4) % 6] }, kids); st.root.insertBefore(e, st.scene); place(e); return e; }
  const wordOn = t => h('div', { class: 'pl-w' }, h('span', null, t));
  /** Pop swallows the card. */
  function swallow(done) {
    const e = st.card, m = st.pop.mouth(), b = st.box, x = m.x - b.x - b.w / 2, y = m.y - b.y - b.h / 2; st.card = null; st.pop.chew(true); e.classList.add('gone');
    if (e.animate) e.animate([{ transform: 'none', easing: 'ease-in' }, { transform: 'translate(' + px(x * .7) + ',' + px(y * .6) + ') scale(.4) rotate(-14deg)', offset: .6 }, { transform: 'translate(' + px(x) + ',' + px(y) + ') scale(.03) rotate(-50deg)' }], { duration: 240, fill: 'forwards' }); at(240, () => { e.remove(); st.pop.chew(false); st.pop.gulp(); done(); }); setTimeout(() => e.remove(), 900);
  }
  const buttons = k => { [[st.startBtn, 'start'], [st.wordBtn, 'ask'], [st.wrongBtn, 'ask'], [st.rightBtn, 'ask'], [st.finBtn, 'end'], [st.againBtn, 'end']].forEach(([b, x]) => { b.hidden = !(x === k || k === 'off' && x === 'ask'); b.classList.toggle('off', k === 'off'); }); if (k === 'end') { st.againBtn.querySelector('span').textContent = st.lost ? 'Try again' : 'Again'; layout(); } if (k === 'end') [st.finBtn, st.againBtn].forEach(b => { b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); }); };

  /* ---------- a round: from "Help!" to the escape (or the hot bath) ---------- */
  function newRound() {
    if (!st) return; const u = st.u; st.jobs = []; Object.assign(st, { k: 1, lava: 0, lv: 0, over: false, lost: false, busy: false, hot: false, open: 0, sq: 0, sv: 0, sway: 0, swv: 0, shake: 0, popFree: false, fly: false, keep: false, up: 0, view: 'top', rush: 99, q: null }); if (st.out) { st.out.el.remove(); st.out = null; } if (st.bath) { st.bath.els.forEach(e => e.remove()); st.bath = null; }
    st.top.replaceChildren(); st.says = {}; st.world.querySelectorAll('.pl-say').forEach(e => e.remove()); st.blocks.forEach(b => b.remove()); st.blocks = [block(null, 0)]; st.tower.append(st.blocks[0]); st.words = [];
    // who waits on the ledges: nobody who is in the line of friends already, if it can be helped
    st.pals.forEach(p => { p.rock.remove(); p.el.remove(); }); st.top0.el.remove(); const here = new Set(S.friends()), all = shuffle(S.CAST.slice()), crew = [...all.filter(x => here.has(x)), ...all.filter(x => !here.has(x))], pal = who => h('div', { class: 'pl-pal', style: '--d:' + -Math.random() * 2 + 's' }, h('div', null, S.img('cast/' + who)));
    st.pals = Array.from({ length: st.need - 2 }, (_, i) => { const who = crew.pop(); return { n: i + 2, who, rock: svg('ledge', 'pl-abs pl-ledge'), el: pal(who) }; }); const who = crew.pop(); st.top0 = { who, el: pal(who) }; st.world.insertBefore(st.top0.el, st.mound); st.pals.forEach(p => { st.world.insertBefore(p.rock, st.mound); st.world.insertBefore(p.el, st.mound); });
    const M = st.M; Object.assign(M, { up: .6, want: 1, lean: 0, dx: 0, size: 1, m: 0, open: 0, v: 0, aL: -42, aR: 24, wave: 0, look: goHead }); M.face('mean'); M.towel(false); [M.back, M.front].forEach(e => { e.hidden = false; }); st.behind.after(M.back); st.go.el.after(M.front); st.go.el.hidden = false; st.go.mode = 'home'; st.go.jog = false; st.pop.el.style.visibility = ''; st.ding.style.visibility = '';
    newCard(wordOn('Build a tower up to the top!'), 2, 'nop hello'); buttons('start'); layout(); edge(); stand(); st.go.frame(0); camera(0); c.progress(1, st.need); c.sfx('pop');
    // the way up, seen once from the top: Ding calls, then the window goes down to Go
    ring(.14); at(1000, () => { if (st.view === 'top') { st.view = 'go'; st.rush = 2.1; } }); at(2100, () => say('go', 'Help!'));
  }
  const ring = v => { S.bell(v || .2); st.ding.classList.remove('ring'); void st.ding.offsetWidth; st.ding.classList.add('ring'); };
  const goHead = () => { const p = st.go.pos || tip(st.k); return { x: p.x, y: p.y - TALL * .6 * st.u }; };
  /** Go stands on the tower. When the lava is near, he hops. */
  function stand() { const p = tip(st.k), u = st.u; st.go.home = { x: p.x, y: p.y - (st.hot && !st.over ? Math.abs(Math.sin(st.clock * 8.5)) * u * .34 : 0), h: TALL * u }; }

  function next() {
    if (!st || st.over) return; st.view = 'go'; st.rush = 6; say('mon'); if (!st.hot) say('go'); const it = st.q = st.deck[st.di++ % st.deck.length], show = c.g.show || 'pic', p = show !== 'word' && hasPic(it), w = show !== 'pic' || !hasPic(it);
    newCard([p && pic(it, 'pl-pic'), w && wordOn(clueText(it) || c.word(it))], st.di, p ? '' : 'nop'); S.outOfPop(st.card, st.pop, st.root); const soon = st.deck[st.di % st.deck.length]; if (soon.image) new Image().src = soon.image; buttons('off'); at(260, () => { st.busy = false; buttons('ask'); });
  }
  /** Say the word, and write it on the card. */
  function word() { if (!st || st.busy || !st.q) return; Sfx.unlock(); c.say(st.q); st.pop.gulp(); if (!st.card.querySelector('.pl-w')) { st.card.append(wordOn(c.word(st.q))); fit(st.card); } }

  /** Right: Pop spits the card out as a block, Go jumps, the block slides under his feet. */
  function right() {
    if (!st || st.busy || !st.q) return; const it = st.q, u = st.u, G = st.go, n = st.k + 1, half = n === Math.ceil((st.need + 1) / 2), last = n >= st.need; st.busy = true; Sfx.unlock(); c.record(it, true); S.bell(.2); buttons('off'); say('go'); st.hot = false; G.jog = false; at(280, () => c.say(it));
    swallow(() => {
      const e = block(it, n - 1), m = st.pop.mouth(), T = act(e, BW, { cls: 'fly' }); e.style.height = px(BH * u); e.style.setProperty('--t', px(BW * u)); small(e, BW * u); T.put({ x: m.x, y: m.y, s: .1, r: 0 }); S.fx('pop', .42); st.view = 'go'; st.rush = 5;
      leap(jumpTo(n), half ? 1.02 : .8, u * (half ? 2.35 : 1.75), () => landed(n, half), half ? 2 : n % 2 ? 0 : 1); S.fx(half ? 'boing' : 'zip', .2); st.up = n;
      T.go(() => scr({ x: tip(st.k).x + e.off * u, y: tip(st.k).y - BH * u / 2 }), 460, { arc: u * .35, r: 360 + e.lean, s: 1, fast: 1.5, ease: 'out', wait: half ? 200 : 110 }, () => {
        T.bye(); st.tower.append(e); st.blocks.push(e); seat(e, n - 1); st.words.push(it); S.fx('stamp', .34); st.sv += 1.1; st.swv += (n % 2 ? 1 : -1) * .16; const y = level(n - 1); [-1, 1].forEach(d => bits('puff', scr({ x: st.tx + d * BW * u * .5, y }), 3, { far: 1, ms: 480 })); st.M.face('oh'); st.M.squash(1);
      });
    });
    function landed(k) {
      st.k = k; st.up = 0; c.progress(k, st.need); S.fx('bounce', .3); st.sv += .5; say('go', 'Yes!'); const p = st.pals.find(x => x.n === k) || (last ? st.top0 : null); if (p && !p.gone) { p.gone = true; p.el.classList.add('hi'); at(200, () => { S.friend(p.el, p.who); p.el.style.visibility = 'hidden'; }); }
      at(last ? 650 : 420, last ? escape : rise);
    }
  }
  /** Go leaps from where he is to a point in the world, and turns over round his middle (not round his feet, as PdgShow's own leap does: his head would go through the block). */
  function leap(to, secs, arc, done, spin) {
    const G = st.go, f = Object.assign({}, G.pos || G.home); st.fly = true;
    run(secs * 1000, p => { const up = Math.sin(p * Math.PI), r = (spin || 0) * 360 * EASE.io(p) + 9 * up * (1 - 2 * p), a = r * Math.PI / 180, k = mix(f.h, to.h, p), x = mix(f.x, to.x, p), y = mix(f.y, to.y, p) - 4 * arc * p * (1 - p) - k / 2; G.pose({ x: x - Math.sin(a) * k / 2, y: y + Math.cos(a) * k / 2, h: k }, r, .2 + .65 * up); }, () => { st.fly = false; G.leap(to, .01, 0); if (done) done(); });
  }
  /** Where Go lands on block n: worked out with the tower standing straight. */
  const jumpTo = n => ({ x: st.tx, y: level(n), h: TALL * st.u });

  /** Wrong: Pop burps, something silly comes out, bounces off Go's head, and the monster eats it. */
  function wrong() {
    if (!st || st.busy || !st.q) return; const u = st.u, M = st.M; st.busy = true; Sfx.unlock(); c.record(st.q, false); S.fx('wrong'); buttons('off'); say('go'); st.view = 'go'; st.rush = 6; const next1 = st.pals.find(p => !p.gone); if (next1) next1.el.classList.add('oh');
    swallow(() => at(120, () => {
      S.fx('burp', .4); st.pop.gulp(); const m = st.pop.mouth(); if (!st.menu.length) st.menu = shuffle(SNACKS.slice()); const T = act(svg(st.menu.pop()), 1.7, {}).put({ x: m.x, y: m.y, s: .15, r: 0 });
      T.go(() => scr({ x: tip(st.k).x + u * .25, y: tip(st.k).y - TALL * u * .98 }), 520, { arc: u * 1.5, r: -400, s: 1, fast: 2 }, () => {
        S.fx('bonk', .34); st.swv += .5; st.sv += 1.4; st.bonk = 1; dizzy(); say('go', 'Ouch!'); bits('star', { x: T.x, y: T.y }, 4, { far: 1.4 }); M.look = () => ({ x: T.x, y: T.y - st.cam }); M.open = 1.1; M.want = 1.12; M.face('oh'); st.view = 'lava';
        T.go(() => scr(M.P(470, 560)), 620, { arc: u * 1.5, r: -760, s: .8 }, () => { T.bye(); M.chomp(); S.fx('chomp', .36); M.squash(2.4); M.look = goHead; bits('crumb', scr(M.P(470, 540)), 6, { far: 1.5, up: 1 }); at(140, () => { S.fx('gulp', .3); M.face('happy'); say('mon', 'Yum!'); }); at(420, rise); });
      });
    }));
  }
  function dizzy() { const e = h('div', { class: 'pl-dizzy' }, S.img('star'), S.img('star'), S.img('star')), p = tip(st.k), u = st.u; Object.assign(e.style, { left: px(p.x - u * 1.05), top: px(p.y - TALL * u - u * .3) }); st.world.append(e); at(1300, () => e.remove()); }

  /** After every question: the monster climbs, and bites the tower. */
  function rise() {
    if (!st || st.over) return; const M = st.M, from = st.lv, u = st.u; say('go'); say('mon'); st.lava = Math.round((st.lava + st.rate) * 100) / 100; st.view = 'lava'; st.rush = 7; M.look = goHead; M.want = 1.12; M.face('mean'); S.fx('melt', .28, .8); M.squash(-2);
    run(620, p => { st.lv = mix(from, st.lava, EASE.back(p)); }); const end = gap() <= 0;
    at(260, () => { M.open = 1.05; }); if (!end) { run(200, p => { M.lean = -15 * p; M.dx = -u * .75 * p; }, null, 330); at(560, () => { M.chomp(); S.fx('chomp', .25); st.swv -= .28; st.sv += .6; bits('crumb', scr({ x: st.tx + BW * u * .5, y: lavaY() - u * .8 }), 5, { far: 1.3 }); }); run(260, p => { M.lean = -15 * (1 - p); M.dx = -u * .75 * (1 - p); }, null, 700); }
    at(380, () => bits('drop', { x: M.x - u * .4, y: lavaY() + st.cam - u * .5 }, 5, { far: 2.2, up: 1, ms: 700 }));
    if (end) return at(620, caught);
    at(960, () => { const near = gap() < 1.2; st.hot = near; st.go.jog = near; M.want = near ? 1.12 : 1; M.open = near ? .75 : 0; next(); if (near) { say('go', 'Hot, hot!'); S.fx('steam', .2); } });
  }

  /* ---------- the class wins: the big escape ---------- */
  function escape() {
    if (!st) return; const { u } = st, G = st.go, M = st.M; st.over = true; say('go'); st.rush = 5; c.stopClock(); const y = level(st.need);
    st.popFree = true; run(520, p => { st.open = EASE.io(p); wide(); }, null, 100); st.pop.chew(false); if (st.card) { st.card.remove(); st.card = null; } buttons('none');
    at(520, () => { S.fx('zip', .28); leap({ x: st.dingX - u * 2.2, y, h: TALL * u }, .8, u * 1.6, () => { S.fx('bounce', .3); ring(.24); const w = h('b', { class: 'pl-ding' }, 'Ding!'); Object.assign(w.style, { left: px(st.dingX - u * 2), top: px(y - u * 3.6) }); st.world.append(w); setTimeout(() => w.remove(), 1500); at(420, () => S.bell(.16)); }, 1); });
    // … but the monster is very hungry now, and he comes up for everybody
    at(1850, () => { st.shake = 1.3; S.fx('boom', .3, .7); M.face('mean'); M.size = 1.5; M.open = 1.2; M.want = 1.2; const a = st.lv; run(700, p => { st.lv = mix(a, st.need - .3, EASE.in(p)); }); }); at(2330, flood);
  }
  /** The lava goes over the whole screen, and when it is gone we are outside. */
  function flood() {
    const { u, H } = st, e = h('div', { class: 'pl-flood' }, h('i'), h('i')), lav = st.tile; e.firstChild.style.cssText = 'height:' + px(lav / 3) + ';background-size:' + px(lav) + ' ' + px(lav / 3); e.lastChild.style.cssText = 'top:' + px(lav / 3 - 2) + ';height:' + px(H + u) + ';background-size:' + px(lav / 2); st.top.append(e); const y = v => { e.style.transform = 'translate3d(0,' + px(v) + ',0)'; }; y(H); S.fx('melt', .4, .7);
    run(430, p => y(mix(H, -lav / 3, EASE.io(p))), () => { outside(); at(160, () => run(420, p => y(mix(-lav / 3, H + u, EASE.in(p))), () => e.remove())); });
  }
  function outside() {
    const { u } = st, w = { list: st.words.slice(), row: [] }; [st.M.back, st.M.front].forEach(e => { e.hidden = true; }); st.go.el.hidden = true; st.pop.el.style.visibility = 'hidden'; st.view = 'top';
    const vol = svg('volcano', 'pl-pan'), jet = svg('fountain', 'pl-jet'), hole = h('div', { class: 'pl-hole' }), pan = h('div', { class: 'pl-pans' }, svg('island', 'pl-pan'), jet, vol, hole, svg('beach', 'pl-pan')), el = h('div', { class: 'pl-out' }, pan); st.scene.after(el); st.out = w; w.el = el; const O = w;
    /** A point on the drawing → a place on the stage. */
    O.P = (x, y) => ({ x: O.ox + x * O.k, y: O.oy + y * O.k }); const n = w.list.length; let done = false;
    w.row = w.list.map((it, i) => { const e = block(it, i + 1); e.classList.add('tap'); e.addEventListener('pointerdown', () => { if (!done) return; Sfx.unlock(); e.classList.remove('hey'); void e.offsetWidth; e.classList.add('hey'); c.say(it); }); return { e, A: act(e, 1, { layer: el, cls: 'row' }) }; });
    const crew = [...st.pals.slice(0, Math.ceil(st.pals.length / 2)).map(p => p.who), '*pop', '*go', '*ding', ...st.pals.slice(Math.ceil(st.pals.length / 2)).map(p => p.who), st.top0.who], jump = crew.map(x => { const star = x[0] === '*', e = h('div', { class: 'pl-one' }, S.img(star ? x.slice(1) : 'cast/' + x)); el.append(e); return { x, star, e, on: false }; });
    /** The pictures stand in a row on the sand, and everybody stands on them. */
    O.arrange = () => {
      const { W, H, u } = st; O.k = Math.max(H / 1500, W / 3200); O.ox = (W - 3200 * O.k) / 2; O.oy = H - 1500 * O.k; Object.assign(pan.style, { width: px(3200 * O.k), height: px(1500 * O.k), left: px(O.ox), top: px(O.oy) }); Object.assign(jet.style, { width: px(620 * O.k), left: px((1600 - 310) * O.k), top: px((352 - 689) * O.k) }); Object.assign(hole.style, { left: px(1380 * O.k), width: px(440 * O.k), top: px(-700 * O.k), height: px(1052 * O.k) });
      const s = Math.min(2.85 * u, (W - u * 1.4) / (n * 1.09)), foot = H - u * 2.35; O.s = s; O.y = foot - s * .9; w.row.forEach((r, i) => { r.to = { x: W / 2 + (i - (n - 1) / 2) * s * 1.09, y: foot - s * .45 }; r.A.el.style.width = px(s); r.e.style.cssText = '--c:' + r.e.style.getPropertyValue('--c') + ';--t:' + px(s) + ';height:' + px(s * .9); small(r.e, s); if (r.down) r.A.put({ x: r.to.x, y: r.to.y, r: r.e.lean, s: 1 }); });
      const wd = o => (o.star ? 2.6 : 1.62) * (PDG_WIDE[o.star ? o.x.slice(1) : o.x] || 1), sum = jump.reduce((q, o) => q + wd(o), 0) * u, k = Math.min(1, (n * s * 1.09 - u * .1) / sum), free = Math.min(u * .35, (W - u * 1.2 - sum * k) / jump.length); let x = W / 2 - (sum * k + free * (jump.length - 1)) / 2;
      jump.forEach(o => { const a = wd(o) * u * k; o.to = { x: x + a / 2, y: O.y + u * .08 }; Object.assign(o.e.style, { width: px(a), height: px((o.star ? 2.6 : 1.62) * u * k), left: px(x), top: px(O.y + u * .08 - (o.star ? 2.6 : 1.62) * u * k) }); x += a + free; });
    }; O.arrange();
    // the burp
    const word = h('b', { class: 'pl-burp' }, 'BURP!'), P = O.P; el.append(word); const b = P(1600, 700); Object.assign(word.style, { left: px(b.x), top: px(b.y) });
    at(480, () => { vol.classList.add('burp'); S.fx('burp', .44, .62); }); at(760, () => {
      S.fx('boom', .4); word.classList.add('on'); jet.classList.add('on'); const m = P(1600, 330); bits('drop', m, 9, { far: 4.4, up: 1, ms: 1100, k: 1.3 });
      // Go and Ding first, on their block, high up and out of the picture
      const sled = act(h('div', { class: 'pl-sled' }, S.img('go'), S.img('ding'), h('i', { class: 'pl-block pdg-w pdg-w2', style: '--c:#FFD430' })), 3.9, { layer: el, cls: 'sled' }).put({ x: m.x, y: m.y, s: .25 }); S.fx('rocket', .3);
      sled.go({ x: m.x + st.W * .06, y: -3 * u }, 520, { ease: 'out', s: .6, r: 14 }, () => {
        sled.put({ x: P(1860, 0).x, y: -3 * u, r: 40, s: .85 }); const a = P(1880, 420), z = P(2150, 770);   // down again, onto the side of the volcano, and down to the beach
        sled.go(a, 480, { ease: 'in', r: 52, wait: 130 + 190 * (n - 1) }, () => { S.fx('slide', .34); bits('puff', { x: sled.x, y: sled.y }, 5, { far: 1.2 }); sled.go(z, 560, { ease: 'in', r: 46, s: 1 }, () => { S.fx('boing', .28); const go = jump.find(o => o.x === '*go'); sled.go({ x: go.to.x, y: go.to.y - u * 1.6 }, 520, { arc: u * 1.5, r: -360, s: 1.05 }, () => { sled.bye(); on('*go'); on('*ding'); S.fx('stamp'); party(); }); }); run(560, () => { if (Math.random() < .3) bits('puff', { x: sled.x, y: sled.y + u * .4 }, 1, { far: .8, ms: 420 }); }); });
      });
      w.row.forEach((r, i) => at(260 + i * 190, () => { const q = P(1600, 330); r.A.el.classList.add('on'); r.A.put({ x: q.x, y: q.y, s: .12, r: 0 }); S.fx('pop', .3, 1 + i * .07); r.A.go(() => r.to, 860, { arc: u * 3.1, r: (i % 2 ? 360 : -360) + r.e.lean, s: 1 }, () => { r.down = true; S.note(i); bits('puff', { x: r.to.x, y: r.to.y + O.s * .45 }, 2, { far: .9, ms: 420 }); }); }));
      at(1500, () => jet.classList.add('low'));
    });
    const on = x => { const o = jump.find(q => q.x === x); if (o && !o.on) { o.on = true; o.e.classList.add('on'); } };
    function party() {
      S.fx('fanfare'); c.addScore(1); jump.forEach((o, i) => at(i * 90, () => { on(o.x); })); for (let i = 0; i < 5; i++) at(i * 260, () => bits('star', { x: st.W * (.15 + .7 * Math.random()), y: st.H * (.12 + .3 * Math.random()) }, 5, { far: 2.6, ms: 1000, k: 1.3 }));
      at(350, () => { done = true; buttons('end'); });
      // the monster looks out and waves goodbye
      at(1000, () => { jet.classList.remove('on', 'low'); const M = st.M, k = 440 * O.k / st.u; M.towel(false); Object.assign(M, { w: Math.min(3.1, k * .94), size: 1, up: -.6, want: 1.02, lean: 0, dx: 0, open: .35, wave: 17, look: null, aL: -8, aR: 14, x: 220 * O.k, y: 1052 * O.k }); M.face('happy'); [M.back, M.front].forEach(e => { e.hidden = false; }); hole.append(M.back, M.front); O.mon = true; S.fx('bubble', .24, .6); at(600, () => { const q = O.P(1600, 330); say('mon', 'Bye-bye!', { at: { x: q.x + 2.6 * st.u, y: Math.max(st.u * .8, q.y - 1.5 * st.u) }, layer: el }); }); });
    }
  }

  /* ---------- the lava wins: it is only a hot bath ---------- */
  function caught() {
    if (!st) return; const { u } = st, G = st.go, M = st.M; st.over = true; st.lost = true; st.view = 'go'; say('go', 'Hot! Hot! Hot!'); st.hot = false; G.jog = true; S.fx('boing'); M.face('oh'); M.open = 1.1; buttons('none'); if (st.card) { st.card.remove(); st.card = null; } layout();
    run(1150, p => { const q = tip(st.k); G.home = { x: q.x, y: q.y - Math.abs(Math.sin(p * Math.PI * 5)) * u * .8, h: TALL * u }; }); [230, 460, 690, 920].forEach(t => at(t, () => { S.fx('hop', .26, 1.2); bits('puff', scr(tip(st.k)), 3, { far: 1, up: 1 }); })); st.keep = true;
    st.popFree = true; run(600, p => { st.open = EASE.io(p); wide(); }, null, 250); at(600, () => { st.view = 'bath'; st.rush = 4; bath(); });
    at(1180, () => { say('go'); G.jog = false; S.fx('fall', .3); leap({ x: st.W * .355, y: lavaY() + u * 1.6, h: TALL * u * 1.1 }, .95, u * 3.6, () => { G.el.hidden = true; st.keep = false; plop(st.bath.who[1], 620); }, 2); });
  }
  const splash = (x, k) => { const u = st.u, e = act(svg('splash'), 3.6 * k, { layer: st.world, cls: 'splash' }); S.fx('splash', .36, .9); e.el.style.transformOrigin = '50% 100%'; run(520, p => { e.el.style.transform = 'translate(' + px(x) + ',' + px(lavaY() + u * .5) + ') translate(-50%,-100%) scale(' + (.7 + .5 * p).toFixed(2) + ',' + (Math.sin(p * Math.PI) * 1.15).toFixed(2) + ')'; }, e.bye); bits('drop', { x, y: lavaY() + st.cam }, 6, { far: 3, up: 1, ms: 900 }); st.M.squash(1.6); };
  /** In he goes: a splash, a moment of nothing, and up he comes with a towel on his head. */
  function plop(o, wait) { splash(o.x(), 1); at(wait || 380, () => { o.in = true; S.fx('bubble', .28, .7); run(520, p => { o.up = EASE.back(p); }, () => { if (o.after) o.after(); }); }); }
  function bath() {
    const u = st.u, M = st.M, one = (n, k, x, hat) => ({ n, k, x: () => st.W * x, up: 0, in: false, hat, e: h('div', { class: 'pl-bather ' + n }, S.img(n), svg('towel')) }), who = [one('ding', 3.7, .125), one('go', 4.2, .355), one('pop', 4, .59)], duck = svg('duck', 'pl-duck'), sign = h('div', { class: 'pl-sign' }, svg('sign'), h('b', null, 'Hot bath')), els = [...who.map(o => o.e), duck, sign], mist = Array.from({ length: 6 }, (_, i) => { const e = svg('steam', 'pl-steam'); e.style.setProperty('--n', i); return e; });
    st.bath = { who, els: [...els, ...mist], duck: { y: 0 }, arrange() { const { u, W } = st; who.forEach(o => { o.e.style.height = px(o.k * u); }); duck.style.width = px(1.5 * u); Object.assign(sign.style, { width: px(3 * u), left: px(W * .5 - 1.5 * u) }); mist.forEach((e, i) => { e.style.width = px(u * .85); e.style.left = px(W * (.06 + .175 * i)); }); } };
    who.forEach(o => { st.world.insertBefore(o.e, st.front); }); st.world.append(duck); st.scene.insertBefore(sign, st.world); mist.forEach(e => st.scene.insertBefore(e, st.world)); st.bath.arrange(); st.go.el.style.zIndex = '';
    const from = M.x, s = M.size; run(700, p => { M.x = mix(from, st.W * .86, EASE.io(p)); M.size = mix(s, 1.35, p); M.aL = mix(-42, -14, p); });
    const [ding, go, pop] = who; go.after = () => {
      say('go', 'Ahhh!', { big: 1, at: { x: go.x() + .5 * u, y: lavaY() - 3 * u } }); S.fx('oooh', .34); S.fx('steam', .24); mist.forEach(e => e.classList.add('on')); M.face('half'); M.open = 0; sign.classList.add('on'); S.fx('swish');
      // Pop next: he runs up and jumps in like a cannonball. Then Ding falls in from above.
      at(500, () => { const p = st.pop, hop = p.popH * 1.15, x0 = st.W + u * .3, y0 = lavaY() + st.cam; p.chew(true); S.fx('zip', .26); run(760, q => { p.at(mix(x0, pop.x() - hop * .42, q), mix(y0, lavaY() + st.cam + hop * .7, q) - 4 * u * 4 * q * (1 - q), hop); }, () => { p.chew(false); p.el.style.visibility = 'hidden'; plop(pop, 300); }); });
      at(1300, () => { const d = act(S.img('ding'), 3.1, { layer: st.top }).put({ x: ding.x(), y: -2 * u, r: -20 }); S.fx('fall', .26, 1.1); d.go({ x: ding.x(), y: lavaY() + st.cam + u }, 560, { ease: 'in', r: 20 }, () => { d.bye(); plop(ding, 300); S.bell(.12); }); });
      at(1500, () => { st.bath.duck.on = true; S.fx('quack', .3); });
      at(2300, () => { M.towel(true); M.face('happy'); M.squash(-2); M.open = .25; S.fx('bubble', .2, .6); }); at(1500, () => buttons('end'));
    };
  }
  function bathe() {
    const b = st.bath, u = st.u, y = lavaY(), t = st.clock; b.who.forEach((o, i) => { const H1 = o.k * u; o.e.style.visibility = o.in ? '' : 'hidden'; o.e.style.transform = 'translate(' + px(o.x()) + ',' + px(y + H1 * (1 - .66 * o.up) + Math.sin(t * 1.9 + i * 2) * u * .1) + ') translate(-50%,-100%) translateY(' + px(H1 * .1) + ') rotate(' + (Math.sin(t * 1.3 + i) * 3 - (i === 1 ? 7 : 0)).toFixed(1) + 'deg)'; });
    const d = b.els[3]; d.style.visibility = b.duck.on ? '' : 'hidden'; if (b.duck.on) { b.duck.x = (b.duck.x || 0) + st.dt * u * .32; const w = st.W * .435 + Math.sin(t * .35) * st.u * .5; d.style.transform = 'translate(' + px(w) + ',' + px(y - u * .8 + Math.sin(t * 2.4) * u * .09) + ') rotate(' + (Math.sin(t * 2) * 6).toFixed(1) + 'deg)'; }
  }

  /* ---------- every frame ---------- */
  function frame(dt) {
    st.clock += dt; st.dt = dt; tickJobs(dt); if (!st) return; st.sv += (-st.sq * 260 - st.sv * 12) * dt; st.sq = clamp(st.sq + st.sv * dt, -.05, .05) * 1; st.swv += (-st.sway * 60 - st.swv * 3.4) * dt; st.sway = clamp(st.sway + st.swv * dt, -.05, .05);
    st.tower.style.transform = 'rotate(' + (st.sway + Math.sin(st.clock * 1.1) * .0035).toFixed(4) + 'rad) scaleY(' + (1 - st.sq).toFixed(4) + ')'; if (!st.keep && !st.over && !st.up) stand();
    if (!st.fly) st.go.frame(dt); const y = lavaY(), w = Math.sin(st.clock * 1.6) * st.u * .08; st.front.style.transform = 'translate3d(' + px(-((st.clock * st.u * .5) % st.tile)) + ',' + px(y - st.u * .3 + w) + ',0)'; st.behind.style.transform = 'translate3d(' + px(((st.clock * st.u * .34) % st.tile) - st.tile) + ',' + px(y - st.u * .72 - w) + ',0)';
    if (!(st.out && st.out.mon)) st.M.y = y; st.M.frame(dt); st.pop.frame(dt); camera(dt); if (st.bath) bathe();
  }

  return {
    blurb: 'The whole class together: Go is stuck in a volcano, and the lava monster is climbing after him! Every right answer is a new block under his feet. Build the tower up to the top before the lava gets there.',
    options: old.options.map(o => o.key === 'need' ? Object.assign({}, o, { label: 'Tower to the top' }) : o),
    init(ctx) {
      c = ctx; st = { need: +c.g.need || 6, rate: RATES[c.g.lava] || RATES.normal, deck: shuffle(c.items.slice()), di: 0, k: 1, lava: 0, lv: 0, clock: 0, dt: 0, jobs: [], blocks: [], pals: [], menu: [], says: {}, words: [], open: 0, sq: 0, sv: 0, sway: 0, swv: 0, shake: 0, cam: 0, rush: 6, view: 'top', M: monster(), go: S.go(), pop: S.host(), u: c.size().su, top0: { el: h('div') } };
      const lava = n => h('div', { class: 'pl-lava ' + n }, h('i'), h('i')), btn = (t, col, n, f) => { const b = S.button(t, col, n, f); b.classList.add('n', 'pl-b'); b.dataset.c = col; return b; };
      st.front = lava('front'); st.behind = lava('back'); st.far = h('div', { class: 'pl-far' }); st.sky = h('div', { class: 'pl-sky' }); st.lip = h('div', { class: 'pl-lip' }); st.clouds = [svg('climb/cloud', 'pl-abs pj-cloud'), svg('climb/cloud', 'pl-abs pj-cloud')]; st.wallL = h('div', { class: 'pl-wall' }); st.wallR = h('div', { class: 'pl-wall r' }); st.rimL = svg('rim', 'pl-abs pf-flip'); st.rimR = svg('rim', 'pl-abs'); st.mound = svg('mound', 'pl-abs'); st.tower = h('div', { class: 'pl-tower' }); st.ding = S.img('ding', 'pg-ding pl-dinger');
      st.world = h('div', { class: 'pl-world' }, st.sky, st.clouds, st.lip, st.wallL, st.wallR, st.rimL, st.rimR, st.ding, st.top0.el, st.mound, st.behind, st.M.back, st.tower, st.go.el, st.M.front, st.front); st.scene = h('div', { class: 'pl-scene' }, st.far, st.world); st.edge = document.createElementNS(NS, 'svg'); st.edge.setAttribute('class', 'pl-edge'); st.top = h('div', { class: 'pl-top' });
      st.startBtn = btn('Start', '#5BC763', 1, () => { if (!st || st.busy) return; st.busy = true; Sfx.unlock(); say('go'); buttons('none'); st.view = 'go'; st.rush = 7; S.fx('place'); swallow(() => at(120, next)); }); st.rightBtn = btn('Right', '#5BC763', 3, right); st.wrongBtn = btn('Wrong', '#FF7A72', 5, wrong); st.wordBtn = btn('Word', '#FFD430', 8, word);
      const over = f => () => { if (!st || st.finBtn.hidden) return; Sfx.unlock(); S.fx('place'); f(); }; st.finBtn = btn('Finish', '#6BA2FF', 5, over(() => c.finish())); st.againBtn = btn('Again', '#5BC763', 1, over(newRound));
      c.stage.append(st.root = h('div', { class: 'pg-root pl-root' }, st.startBtn, st.wordBtn, st.wrongBtn, st.rightBtn, st.scene, st.edge, st.pop.el, st.top, st.finBtn, st.againBtn)); buttons('none'); c.onResize(() => { layout(); edge(); stand(); camera(0); }); fetchAll();
    },
    start() { newRound(); c.loop(dt => { if (st) frame(dt); }); },
    destroy() { c = null; st = null; }
  };
});

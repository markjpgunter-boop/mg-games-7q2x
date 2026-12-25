'use strict';
/* ===================== PENALTY SHOOTOUT, new look (25 Dec 2026) =====================
   Mark, 25 Dec, 20:07, on three ideas: "Let's do 123 all together". One child or everyone shouts; how many words before the kick and word / sentence are choices.
   1. Gloves off! The goalkeeper is an octopus with gloves: every glove saves one of the six squares. Before each kick the class says 1, 2 or 3 words. A right word =
      he loses a glove in a funny way (js/pdg/penalty-jokes.js, GLOVE). A wrong word = he keeps it, so the kick is harder, but there is always a kick.
      Gloves at the start = words + 1 (Easy) or words + 2 (Normal). So with every word right one square in six (Easy) or two in six (Normal) are saved, as in the old game.
   2. In the goal: six pictures with small numbers (say the word to aim; a goal knocks the picture out; all six out = six new ones), or only the numbers.
   3. Who is the goalkeeper? The octopus (his gloves go to any squares), or a child: he writes as many secret numbers on a mini whiteboard as there are gloves left. The teacher
      taps where the class shoots, "Show me!", then the goalkeeper's numbers, and Kick! With a child every knocked-out picture gets a new one at once, so there are always six numbers.
   Whole class (goals against saves) or teams (goals; no double points). Nothing goes on by itself. Same id as js/games/penalty.js, which the normal page still uses.
   The pitch is a world counted in units (TOP to BOT, the middle of the goal at MID); layout() makes it as big as the screen allows. Only the card and the buttons are pixels.
   Drawings: tools/draw_penalty.py. Everything that moves in the world runs on st.tw (small movements); settle() ends them all, so the teacher can always go on. */
PdgShow.remake('penalty', old => {
  let c = null, st = null, T = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', lerp = (a, b, v) => a + (b - a) * v, soft = v => v * v * (3 - 2 * v), back = v => 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2);
  const TOP = -100, BOT = 1300, MID = 1200, FLOOR = 1272, CW = 481, CH = 373, CELL = Array.from({ length: 6 }, (_, z) => ({ x: 701 + z % 3 * 499, y: 458 + Math.floor(z / 3) * 391 })), UP = { x: MID, y: 432, s: .95 }, HOME = { x: 270, y: FLOOR, h: 300 }, SPOT = { x: MID, y: 1196, s: .78 };
  const art = (n, cls) => h('img', { src: 'pics/pdg/penalty/' + n + '.svg', class: cls || '', alt: '', draggable: 'false' }), child = () => c.g.dive === 'child', pics = () => st.pics;
  /* Where the gloves are: FAN = in front of the goal, from the middle of his body; BAR = on the crossbar. */
  const FAN = [[-335, 50, -30], [335, 50, 30], [-300, -165, -14], [300, -165, 14], [0, -340, 0]], WHICH = { 2: [0, 1], 3: [0, 1, 4], 4: [0, 1, 2, 3], 5: [0, 1, 2, 3, 4] }, BAR = [-300, 300, -440, 440, 580], COLS = ['#FFD430', '#FF9130', '#5BC763', '#FF74B4', '#6BA2FF', '#FF7A72'];

  /* ---------- where everything stands ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), top = T ? u * 1.55 : 0, m = u * .3, b = u * .13, k = Math.min((H - top) / (BOT - TOP), W / 1720); Object.assign(st, { W, H, u, k, top, tx: W / 2 - MID * k, ty: H - BOT * k });
    st.w.style.transform = 'translate(' + px(st.tx) + ',' + px(st.ty) + ') scale(' + k.toFixed(4) + ')'; st.L = -st.tx / k; st.R = (W - st.tx) / k; HOME.x = Math.max(270, st.L + 140); st.fans.forEach(f => { f.el.hidden = f.x - 95 < st.L || f.x + 95 > st.R; });
    if (T) { Object.assign(T.el.style, { position: 'absolute', left: px(m), top: px(u * .22), width: px(W - 2 * m), height: px(u * 1.2) }); T.fit(); }
    // the card on the left, the octopus and the buttons on the right (upright: the card on top)
    const tall = H > W * 1.05, strip = u * 1.6, h0 = H - top, q = tall ? Math.min(W - 2 * m - 2 * b, h0 * .47 - strip - 2 * b) : Math.max(u * 3, Math.min(h0 - 2 * m - 2 * b - strip, W - u * 6.4 - 3 * m - 2 * b)), cw = q + 2 * b, ch = q + 2 * b + strip, spare = tall ? 0 : Math.max(0, W - cw - 3 * m - u * 8.4), cx = tall ? (W - cw) / 2 : m + spare * .5;
    const at = (e, x, y, w, hh) => Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(hh) }), cy = tall ? top + m * 1.6 + (T ? 0 : u * 1.12) : top + (h0 - ch) / 2; at(st.card, cx, cy, cw, ch); at(st.view, 0, 0, q, q); st.word.style.height = px(strip); st.card.style.setProperty('--off', px(-cx - cw - u)); fitWord(st.word, u * 1.25, u * 1.5);
    const x0 = tall ? m : cx + cw + m, col = W - x0 - m - spare * .2, bh = clamp(H * .16, u * 1.45, u * 1.75), by = H - m - bh, y1 = tall ? cy + ch : top; at(st.yes, x0 + col * .4, by, col * .6, bh); at(st.no, x0 + u * .1, by, col * .4 - u * .75, bh); const nw = Math.min(col * .72, u * 5); at(st.on, W - m - nw - spare * .2, by, nw, bh);
    st.yes.style.fontSize = px(Math.min(u * 1.12, (col * .6 - u * 1.95) / 2.45)); st.no.style.fontSize = px(Math.min(u, (col * .4 - u * 1.25) / 3)); const sh = u * 1.12, sw = u * 4.3; at(st.score, W - m - sw, top + m, sw, sh); Object.assign(st.undo.style, { left: px(x0), top: px(y1 + m) });
    const fx0 = x0 + col / 2, room = by - y1 - m, n5 = st.arms.length === 5 || st.arms.length === 3, sq = Math.min(col / 980, (room - (tall ? 0 : u * .65)) / (n5 ? 845 : 690), (by - u * .5 - top - m - sh) / 665); st.front = { x: (fx0 - st.tx) / k, y: (by - u * .42 - st.ty) / k, s: Math.min(1.7, sq / k) };
    // the kick: the speech bubble top left, the word at the bottom
    const bx = Math.max(m, st.tx + 120 * k); at(st.bub, bx, Math.max(m * .7, st.ty + (TOP + 20) * k + (T ? u * .1 : 0)), Math.max(u * 3.1, st.tx + 700 * k - bx), Math.min(u * 1.75, 215 * k)); st.pop.fit(); const kw = Math.min(u * 4.4, W * .3), gb = st.ty + 1062 * k; at(st.next, W - m - kw, Math.max(gb + u * .06, H - m * .6 - bh), kw, Math.min(bh, H - m * .6 - gb - u * .06)); const cl = st.tx + 465 * k, cr = W - m - kw - u * .3; at(st.cap, cl, Math.max(gb + u * .06, H - m * .6 - bh), cr - cl, Math.min(bh, H - m * .6 - gb - u * .06)); fitWord(st.cap, u * 1.15, st.cap.clientHeight * .96);
    if (st.mode === 'words' && !st.hop) Object.assign(st.O, st.front); snapArms(); draw(true);
  }
  /** The words as big as they fit: never cut off, never split in the middle. */
  function fitWord(box, f, hh) { const e = box.querySelector('span'), w = box.clientWidth * .94; if (!w || !e.textContent) return; e.style.maxWidth = px(w); e.style.fontSize = f + 'px'; for (let i = 0; i < 36 && (e.scrollWidth > w + 1 || e.offsetHeight > hh); i++) e.style.fontSize = (f *= .93) + 'px'; }
  const text = it => c.g.text === 'sentence' ? PdgSay.it(norm(it.word), it.group) : c.word(it);

  /* ---------- small movements in the world ---------- */
  const tw = (s, fn, cb) => { st.tw.push({ t: 0, s, fn, cb, my: st.token }); }, later = (fn, s) => tw(s, () => {}, fn);
  function run(dt) { if (!st.tw.length) return; const now = st.tw; st.tw = []; now.forEach(w => { if (!st || w.my !== st.token) return; w.t += dt; const v = Math.min(1, w.t / w.s); w.fn(v); if (v < 1) st.tw.push(w); else if (w.cb) w.cb(); }); }

  /* ---------- the octopus: O = where his feet are, f = 1 in front of the goal, 0 behind the crossbar ---------- */
  const mid = O => ({ x: O.x, y: O.y - 268 * O.s });
  function rest(a) {
    const O = st.O, C = mid(O), F = FAN[a.slot], fx0 = C.x + F[0] * O.s * (a.glove ? 1 : .84), fy = C.y + (F[1] + (a.glove ? 0 : a.slot === 4 ? 190 : 150)) * O.s, j = st.arms.filter(q => q.glove).indexOf(a), bx = MID + (j < 0 ? 0 : BAR[j]), f = O.f;
    return { x: lerp(bx, fx0, f), y: lerp((j < 0 ? 330 : 250) + O.y - UP.y, fy, f), r: lerp(bx < MID ? -7 : 7, F[2], f), s: lerp(.76, .95 * O.s, f), bx };
  }
  const snapArms = () => { if (st) { st.arms.forEach(a => { if (!a.free) Object.assign(a, rest(a)); }); st.dirty = true; } };
  function draw(force) {
    if (!st) return; const O = st.O, t = st.t, br = 1 + Math.sin(t * 2.4) * .008; st.octo.style.transform = 'translate(' + px(O.x - 232) + ',' + px(O.y - 510) + ') rotate(' + O.r.toFixed(2) + 'deg) scale(' + (O.s * O.sx / br).toFixed(4) + ',' + (O.s * O.sy * br).toFixed(4) + ')'; const z = O.f > .5 ? 7 : 2; if (st.oz !== z) st.octo.style.zIndex = st.oz = z;
    const L = st.look || (st.ball.on ? st.ball : { x: O.x + Math.sin(t * .7) * 300, y: O.y + 200 }), an = Math.atan2(L.y - (O.y - 310 * O.s), L.x - O.x), dx = Math.cos(an) * 24, dy = Math.sin(an) * 24; st.pupils.forEach(e => { e.style.transform = 'translate(' + px(dx) + ',' + px(dy) + ')'; });
    const n = [O.x, O.y, O.s, O.f, O.r, ...st.arms.map(a => a.x.toFixed(0) + ' ' + a.y.toFixed(0) + a.glove)].join(); if (n !== st.was) { st.was = n; st.dirty = true; }
    st.arms.forEach((a, i) => {
      if (!a.free) { const q = rest(a), v = st.hop || force || O.f < .5 && O.y !== UP.y ? 1 : 1 - Math.exp(-st.dt * 13), d = Math.abs(q.x - a.x) + Math.abs(q.y - a.y); if (d > .5) { a.x = lerp(a.x, q.x, v); a.y = lerp(a.y, q.y, v); st.dirty = true; } a.r = lerp(a.r, q.r, v); a.s = lerp(a.s, q.s, v); a.bx = q.bx; }
      const w = Math.sin(t * 2.1 + i * 1.9) * (a.free ? 0 : 5), out = O.f < .5 && a.glove && (a.free || a.y > 300 + O.y - UP.y), gz = O.f > .5 || out ? 8 : 2; a.out = out; if (a.gz !== gz) a.el.style.zIndex = a.gz = gz; a.el.style.visibility = a.glove ? '' : 'hidden';
      a.el.style.transform = 'translate(' + px(a.x - 100) + ',' + px(a.y - 226) + ') rotate(' + (a.r + w).toFixed(1) + 'deg) scale(' + (a.s * (a.x > O.x ? -1 : 1)).toFixed(3) + ',' + a.s.toFixed(3) + ')';
    });
    if (st.dirty || force) { st.dirty = false; arms(); }
    const B = st.ball; B.el.style.visibility = B.on ? '' : 'hidden'; if (B.on) B.el.style.transform = 'translate(' + px(B.x - 90) + ',' + px(B.y - 90) + ') rotate(' + B.r.toFixed(0) + 'deg) scale(' + (B.s * (B.sx || 1)).toFixed(3) + ',' + (B.s * (B.sy || 1)).toFixed(3) + ')';
  }
  /** His arms: a thick black line, white and pink on it. In front of the goal from his body to the glove; in the goal over the crossbar to a square. */
  function arms() {
    const O = st.O, C = mid(O); let d = ''; const n = v => v.toFixed(0);
    st.arms.forEach(a => {
      if (O.f > .5) { const s = O.s, g = a.slot === 4 ? 0 : a.slot % 2 ? 1 : -1, y0 = C.y + (a.slot < 2 ? 70 : a.slot === 4 ? -110 : -20) * s, x0 = C.x + g * 110 * s; d += g ? 'M' + n(x0) + ' ' + n(y0) + 'C' + n(x0 + g * 130 * s) + ' ' + n(y0 + 130 * s) + ' ' + n(a.x + g * (a.glove ? 6 : 60) * s) + ' ' + n(a.y + (a.glove ? 150 : -60) * s) + ' ' + n(a.x) + ' ' + n(a.y) : 'M' + n(C.x) + ' ' + n(y0) + 'L' + n(a.x) + ' ' + n(a.y); }
      else if (a.out) d += 'M' + n(a.bx) + ' ' + n(262 + O.y - UP.y) + 'C' + n(a.bx) + ' ' + n(130 + O.y - UP.y) + ' ' + n(a.x) + ' ' + n(Math.max(130, a.y - 330)) + ' ' + n(a.x) + ' ' + n(a.y);
    });
    const w = O.f > .5 ? O.s : .85; st.lines.forEach((e, i) => { e.setAttribute('d', d || 'M0 0'); e.setAttribute('stroke-width', [66, 40, 34][i] * w); });
  }
  const face = m => { if (st.mouth !== m) { st.mouth = m; st.mouths.forEach(e => { e.style.visibility = e.dataset.m === m ? '' : 'hidden'; }); } };
  /** He jumps in front of the goal, or behind the crossbar. */
  function hop(front, cb) { const a = Object.assign({}, st.O), to = front ? Object.assign({ f: 1 }, st.front) : Object.assign({ f: 0 }, UP); st.hop = true; S.fx('octo', .26); face('grin'); tw(.52, v => { const e = soft(v); Object.assign(st.O, { x: lerp(a.x, to.x, e), y: lerp(a.y, to.y, e) - Math.sin(v * Math.PI) * 300, s: lerp(a.s, to.s, e), f: front ? Math.min(1, v * 2.2) : v < .62 ? 1 : 1 - (v - .62) / .38, r: Math.sin(v * Math.PI * 2) * 8 }); }, () => { Object.assign(st.O, to, { r: 0 }); st.hop = false; S.fx('bounce', .26); squash(st.O, .16); if (cb) cb(); }); }
  const squash = (o, d) => tw(.32, v => { const q = Math.cos(v * 13) * Math.exp(-v * 4) * d; o.sx = 1 + q; o.sy = 1 - q; }, () => { o.sx = o.sy = 1; });

  /* ---------- somebody or something in the world; the toolkit of the jokes ---------- */
  function act(names, hh, ar, z) {
    const e = h('div', { class: 'pk-act', style: 'width:' + px(hh * ar) + ';height:' + px(hh) + (z ? ';z-index:' + z : '') }, [].concat(names).map((n, i) => n instanceof Element ? n : h('img', { src: 'pics/pdg/' + n + (/\.svg$/.test(n) ? '' : '.webp'), alt: '', draggable: 'false', style: i ? 'visibility:hidden' : '' }))); st.w.append(e); st.extra.push(e);
    const A = { el: e, x: 0, y: 0, h: hh, w: hh * ar, pic: i => [...e.children].forEach((k, j) => { k.style.visibility = j === i ? '' : 'hidden'; }), bye: () => e.remove(), at: (x, y, r, sx, sy) => { A.x = x; A.y = y; e.style.transform = 'translate(' + px(x - hh * ar / 2) + ',' + px(y - hh) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (sx == null ? 1 : sx).toFixed(3) + ',' + (sy == null ? sx == null ? 1 : Math.abs(sx) : sy).toFixed(3) + ')'; return A; } }; return A.at(-3000, -3000);
  }
  /** Somebody with running legs (Go's cousin, the monkey): he moves by himself, with dash and leap. */
  function runner(who, hh) { const A = S.go(who); A.home = { x: -999, y: FLOOR, h: hh }; A.el.style.zIndex = 11; st.w.append(A.el); st.extra.push(A.el); st.runs.push(A); A.frame(0); return A; }
  /** A new one each time: all of them have a turn before one comes back. */
  function pick(bag, list, ok) { const b = st.bags, fits = k => !ok || ok(list[k]); let l = b[bag] || (b[bag] = []); if (!l.some(fits)) l = b[bag] = l.concat(shuffle(Object.keys(list).filter(k => !l.includes(k)))); let i = l.findIndex(k => fits(k) && k !== b[bag + '!']); if (i < 0) i = l.findIndex(fits); return b[bag + '!'] = l.splice(i, 1)[0]; }
  /** The glove comes off his arm: the same glove as a thing of its own (at(x, y of the wrist, turned, size)). */
  function take(a) { const s = a.s * (a.x > st.O.x ? -1 : 1), g = art('glove', 'pk-glove'); g.style.zIndex = 11; st.w.append(g); st.extra.push(g); a.glove = false; const G = { el: g, x: a.x, y: a.y, r: a.r, s: a.s, f: Math.sign(s), bye: () => g.remove(), at: (x, y, r, q) => { Object.assign(G, { x, y, r: r == null ? G.r : r, s: q == null ? G.s : q }); g.style.transform = 'translate(' + px(x - 100) + ',' + px(y - 226) + ') rotate(' + G.r.toFixed(1) + 'deg) scale(' + (G.s * G.f).toFixed(3) + ',' + G.s.toFixed(3) + ')'; return G; } }; return G.at(a.x, a.y); }
  /** The picture (or number) in square z: it can be knocked out. */
  const cell = z => { const o = st.cells[z]; return { x: CELL[z].x, y: CELL[z].y, el: o.el, at: (dx, dy, r, s) => { o.el.style.transform = 'translate(' + px(dx) + ',' + px(dy) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (s == null ? 1 : s).toFixed(3) + ')'; } }; };
  function cheer(n) { st.fans.forEach((f, i) => { if (!f.up || f.el.hidden) return; const e = f.el.firstChild; if (e.animate) e.animate([{ transform: 'none' }, { transform: 'scale(1.1,.84)', offset: .18 }, { transform: 'translateY(-30%) scale(.96,1.07) rotate(' + (i % 2 ? 9 : -9) + 'deg)', offset: .5 }, { transform: 'scale(1.07,.9)', offset: .85 }, { transform: 'none' }], { duration: 460, delay: i * 45, iterations: n || 2, easing: 'ease-in-out' }); }); }
  const shake = d => tw(.4, v => { st.goal.style.transform = 'translate(' + px(Math.sin(v * 34) * (d || 9) * (1 - v)) + ',0)'; }, () => { st.goal.style.transform = ''; });
  const KIT = { S, tw, later, act, runner, take, cell, cheer, shake, squash: (o, d) => squash(o, d), face, lerp, soft, back, sin: v => Math.sin(v * Math.PI), fx: (n, v, r) => S.fx(n, v, r), get FLOOR() { return st.mode === 'words' ? st.front.y : FLOOR; }, get TOP() { return st.mode === 'words' ? (st.top + st.u * 1.55 - st.ty) / st.k : TOP; }, MID, SPOT, HOME, CELL, WIDE: PDG_WIDE,
    look: p => { st.look = p; }, shout: (s, x, y) => shout(s, x, y), get O() { return st.O; }, get ball() { return st.ball; }, get go() { return st.go; }, get arms() { return st.arms; }, get L() { return st.L; }, get R() { return st.R; }, get fans() { return st.fans.filter(f => !f.el.hidden); }, get goal() { return st.goal; }, get cells() { return st.cells; }, get cells1() { return st.squares; }, mid: () => mid(st.O), arms1: arms,
    /** The ball flies to {x, y, s} in a curve (arc = how high). */
    fly(to, secs, arc, cb) { const b = st.ball, a = { x: b.x, y: b.y, s: b.s, r: b.r }, s = to.s || b.s, turn = (to.x < a.x ? -1 : 1) * 620 * secs; tw(secs, v => Object.assign(b, { x: lerp(a.x, to.x, v), y: lerp(a.y, to.y, v) - 4 * (arc || 0) * v * (1 - v), s: lerp(a.s, s, v), r: a.r + turn * v }), cb); },
    /** A line (the frog's tongue): tongue(x0, y0, x1, y1), nothing = gone. */
    tongue(x0, y0, x1, y1) { const d = x0 == null ? 'M0 0' : 'M' + x0.toFixed(0) + ' ' + y0.toFixed(0) + 'L' + x1.toFixed(0) + ' ' + y1.toFixed(0); st.tongue.forEach(e => e.setAttribute('d', d)); },
    hat(on) { st.cap1.style.visibility = on ? '' : 'hidden'; }, goHat(on) { st.goCap.hidden = !on; } };
  function shout(s, x, y, col) { const e = h('b', { class: 'pk-shout', style: 'left:' + px(st.tx + x * st.k) + ';top:' + px(st.ty + y * st.k) + (col ? ';color:' + col : '') }, s); st.root.append(e); const w = e.offsetWidth / 2 + st.u * .45; e.style.left = px(clamp(st.tx + x * st.k, w, Math.max(w, st.W - w))); st.extra.push(e); c.later(() => e.remove(), 1500); }
  /** Every movement ends now, and everybody is where he should be. */
  function settle() {
    ++st.token; st.tw = []; st.extra.forEach(e => e.remove()); st.extra = []; st.runs = []; st.hop = false; st.look = null; KIT.tongue(); Object.assign(st.O, { r: 0, sx: 1, sy: 1 }, st.mode === 'words' ? Object.assign({ f: 1 }, st.front) : Object.assign({ f: 0 }, UP)); st.arms.forEach(a => { a.free = !!a.held && st.mode !== 'words'; if (a.due) { a.due = false; a.glove = true; } if (a.gone) a.glove = false; });
    st.goal.style.transform = st.squares.style.transform = ''; st.cells.forEach(o => { if (!o.out) o.el.style.transform = ''; }); Object.assign(st.ball, { sx: 1, sy: 1 }); st.goal.style.zIndex = ''; face('grin'); KIT.hat(true); KIT.goHat(false); st.go.home = Object.assign({}, HOME); st.go.pose(HOME, 0, 0); st.go.mode = 'home'; st.go.el.style.visibility = ''; snapArms();
  }

  /* ---------- buttons, bubble, scoreboard ---------- */
  function buttons() {
    const p = st.phase, n = st.words.length, see = { yes: p === 'ask', no: p === 'ask', on: p === 'told', next: ['done', 'end', 'guard'].includes(p), undo: ['ask', 'told', 'aim', 'guard'].includes(p) && (st.got.length > 0 || p === 'guard') };
    st.on.querySelector('span').textContent = st.got.length < n ? 'Next' : 'Shoot!'; st.next.querySelector('span').textContent = p === 'guard' ? 'Kick!' : p === 'end' ? 'Finish' : 'Next';
    ['yes', 'no', 'on', 'next', 'undo'].forEach(k => { const e = st[k], on = see[k]; if (on && e.hidden) { e.classList.remove('in', 'ring', 'off'); void e.offsetWidth; e.classList.add('in'); } e.hidden = !on; }); st.undo.classList.toggle('low', st.mode === 'goal'); st.score.hidden = !!T; st.root.classList.toggle('kick', st.mode === 'goal');
    if (!st.next.hidden) { const e = st.next.querySelector('span'); st.next.style.fontSize = px(Math.min(st.u * 1.25, st.next.offsetHeight * .66)); }
  }
  const say = s => st.pop.say(s), count = () => { [st.g1, st.g2].forEach((e, i) => { e.textContent = i ? st.saves : st.goals; }); }, bump = e => e.animate && e.animate([{ transform: 'none' }, { transform: 'scale(1.7) rotate(-8deg)', offset: .35 }, { transform: 'none' }], { duration: 480 });

  /* ---------- 1. the words: a right one = a glove less ---------- */
  function nextItem(not) { if (!st.deck.length) st.deck = shuffle(c.items.slice()); let i = st.deck.findIndex(x => !not.includes(x)); if (i < 0) { const more = shuffle(c.items.filter(x => !st.deck.includes(x) && !not.includes(x))); if (more.length) { st.deck.push(...more); i = st.deck.length - more.length; } else i = 0; } return st.deck.splice(i, 1)[0]; }
  function turn() {
    st.turn++; c.progress(st.turn, st.total); if (T) { st.team = (st.turn - 1) % T.n; T.setTurn(st.team); } st.got = []; st.words = []; const inGoal = st.cells.filter(o => o.it && !o.out).map(o => o.it); for (let i = 0; i < st.each; i++) st.words.push(nextItem(inGoal.concat(st.words)));
    st.mode = 'words'; st.phase = 'wait'; say(''); buttons(); st.arms.forEach(a => { a.held = null; a.free = false; }); st.cap.classList.remove('on'); st.slate.hidden = true; st.ball.on = false; st.squares.classList.remove('on'); fans(false);
    const from = st.turn > 1; if (from) hop(true); st.arms.forEach((a, i) => { a.gone = false; a.due = !a.glove; if (a.glove) return; later(() => { a.due = false; a.glove = true; pop(a); S.note(i); }, .5 + i * .11); }); later(() => ask(0), from ? .3 : .15);
  }
  const pop = a => { const s0 = st.O.s * .95; a.free = false; snap1(a); tw(.26, v => { a.s = s0 * back(v); }); }, snap1 = a => { Object.assign(a, rest(a)); st.dirty = true; };
  function ask(i) {
    const it = st.it = st.words[i]; st.phase = 'ask'; st.mode = 'words'; st.card.classList.remove('lit'); st.view.replaceChildren(hasPic(it) ? pic(it, 'pfill') : h('div', { class: 'pk-clue' }, h('span', null, clueText(it) || c.word(it)))); const q = st.view.querySelector('.pk-clue'); if (q) fitWord(q, st.u * 1.5, st.view.clientHeight * .9); st.word.firstChild.textContent = '';
    st.card.style.setProperty('--c', T ? T.cols[st.team] : S.COLS[(st.n = (st.n || 0) + 1) % 6]); st.dots.replaceChildren(...st.words.map((_, j) => h('i', { class: j < i ? 'was' : j === i ? 'now' : '' }))); st.dots.hidden = st.words.length < 2; st.card.classList.remove('away'); if (st.view.animate) st.view.animate([{ transform: 'scale(.6) rotate(-4deg)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 300 }); S.fx('swish', .16); buttons();
  }
  function answer(ok) {
    if (!st || st.phase !== 'ask') return; Sfx.unlock(); if (st.hop || st.arms.some(a => a.due)) settle(); const it = st.it, on = st.arms.filter(a => a.glove && !a.gone), a = ok ? on[rnd(on.length)] : null; st.phase = 'told'; st.got.push({ ok, a }); c.record(it, ok); st.word.firstChild.textContent = caseWord(text(it)); fitWord(st.word, st.u * 1.25, st.u * 1.5); st.card.classList.add('lit'); c.later(() => c.say(it), ok ? S.AFTER : 350);
    if (ok) { S.bell(.2); const k = pick('glove', PdgPenalty.GLOVE); st.last = k; face('oh'); PdgPenalty.GLOVE[k].play(KIT, a, () => { face('sad'); later(() => face('grin'), .7); }); a.gone = true; } else { S.fx('wrong', .2); PdgPenalty.keep(KIT); }
    buttons(); if (ok) st.on.classList.add('ring');
  }
  /** One step back: the last answer, or where the class wanted to shoot. */
  function undo() {
    if (!st) return; if (st.phase === 'guard') { st.target = null; st.arms.forEach(a => { a.held = null; a.free = false; }); S.fx('back'); st.phase = 'aim'; aimSay(); mark(); buttons(); return; }
    if (!st.got.length || !['ask', 'told', 'aim'].includes(st.phase)) return; const far = st.mode === 'goal'; if (far) { st.squares.classList.remove('on'); fans(false); say(''); st.slate.hidden = true; st.ball.on = false; } st.mode = 'words'; settle(); const g = st.got.pop(); if (g.a) { g.a.gone = false; g.a.glove = true; pop(g.a); } S.fx('back'); ask(st.got.length);
  }

  /* ---------- 2. the goal: where do they shoot? ---------- */
  function fans(up) { st.fans.forEach((f, i) => { f.up = up; f.el.style.transitionDelay = up ? .15 + i * .04 + 's' : '0s'; f.el.classList.toggle('up', up); }); }
  function fill() {
    const free = st.cells.filter(o => !o.it || o.out), all = free.length === 6; if (!pics()) { st.cells.forEach(o => { o.out = false; }); return; } if (!all && !child()) return;
    free.forEach(o => { const has = st.cells.filter(q => q !== o && !q.out && q.it).map(q => q.it); o.it = nextPic(has.concat(st.words)); o.out = false; }); 
  }
  function nextPic(not) { const ok = c.items.filter(hasPic); if (!st.deck2.some(x => !not.includes(x))) st.deck2 = shuffle(ok.slice()); let i = st.deck2.findIndex(x => !not.includes(x)); if (i < 0) { const busy = st.cells.filter(q => !q.out && q.it).map(q => q.it); i = Math.max(0, st.deck2.findIndex(x => !busy.includes(x))); } return st.deck2.splice(i, 1)[0]; }
  function mark() { st.cells.forEach((o, z) => { o.el.classList.toggle('aim', z === st.target && !o.out); o.el.classList.toggle('gone', !!o.out); }); }
  const aimSay = () => { const n = gloves(); st.slate.hidden = !(child() && n); say(child() && n ? 'Write ' + n + (n === 1 ? ' number!' : ' numbers!') : st.turn === st.total ? 'Last kick!' : pics() ? 'Where?' : 'What number?'); }, gloves = () => st.arms.filter(a => a.glove).length;
  function toGoal() {
    if (!st || st.phase !== 'told' || st.got.length < st.words.length) return; settle(); st.mode = 'goal'; st.phase = 'wait'; buttons(); st.target = null; fill(); st.cells.forEach((o, z) => { o.el.style.transform = ''; o.box.replaceChildren(...(pics() && o.it ? [pic(o.it, 'pfill')] : [])); o.word.firstChild.textContent = ''; o.el.classList.remove('told'); o.el.style.setProperty('--n', z); }); mark();
    st.card.classList.add('away'); S.fx('swish', .2); st.squares.classList.remove('on'); hop(false); later(() => { st.squares.classList.add('on'); fans(true); [0, 1, 2, 3, 4, 5].forEach(i => later(() => S.fx('deal', .2), i * .06)); }, .25);
    const big = st.turn === st.total, B = st.ball; later(() => { Object.assign(B, { on: true, x: SPOT.x, r: 0, s: SPOT.s * (big ? 1.55 : 1) }); const y1 = big ? SPOT.y - 30 : SPOT.y; tw(.36, v => { B.y = lerp(300, y1, v * v); }, () => { S.fx('bounce', .3); tw(.3, v => { B.y = y1 - Math.sin(v * Math.PI) * 60; }, () => { B.y = y1; }); }); }, .35);
    later(() => { st.phase = 'aim'; aimSay(); buttons(); }, .62);
  }
  function tap(z) {
    if (!st) return; const o = st.cells[z]; Sfx.unlock();
    if (st.phase === 'aim') { if (o.out) return; st.target = z; mark(); S.fx('select'); if (pics()) { o.word.firstChild.textContent = caseWord(text(o.it)); o.el.classList.add('told'); fitCell(o); c.record(o.it, true); const it = o.it; c.later(() => c.say(it), 120); } if (child() && gloves()) { st.phase = 'guard'; say('Show me!'); buttons(); } else shoot(); return; }
    if (st.phase === 'guard') { const was = st.arms.find(a => a.held === z + 1), free = st.arms.filter(a => a.glove && !a.held).sort((a, b) => Math.abs(rest(a).bx - CELL[z].x) - Math.abs(rest(b).bx - CELL[z].x))[0]; if (was) { was.held = null; was.free = false; S.fx('back'); } else if (free) { free.held = z + 1; reach(free, z); } }
  }
  function fitCell(o) { const e = o.word.firstChild; let f = 76; e.style.fontSize = f + 'px'; for (let i = 0; i < 30 && (e.offsetWidth > CW - 50 || e.offsetHeight > 96 || e.scrollWidth > e.offsetWidth + 1); i++) e.style.fontSize = (f *= .93) + 'px'; }
  /** An arm shoots over the crossbar to square z. */
  function reach(a, z, cb) { const p = CELL[z], x0 = a.x, y0 = a.y, r0 = a.r, s0 = a.s, dir = p.x < a.bx ? 1 : -1; a.free = true; S.fx('zip', .18, 1.3); tw(.26, v => { const e = back(v); a.x = lerp(x0, p.x, e); a.y = lerp(y0, p.y - 88, e); a.r = lerp(r0, 180 * dir, Math.min(1, v * 1.5)); a.s = lerp(s0, 1, v); st.dirty = true; }, cb); }

  /* ---------- 3. the kick ---------- */
  function shoot() {
    if (!st || !['aim', 'guard'].includes(st.phase) || st.target == null) return; const z = st.target, mine = st.arms.filter(a => a.glove); st.phase = 'fly'; say(''); st.slate.hidden = true; buttons(); if (!child()) { const by = a => rest(a).bx, sq = shuffle([0, 1, 2, 3, 4, 5]).slice(0, mine.length).sort((a, b) => a % 3 - b % 3 || a - b), left = mine.slice().sort((a, b) => by(a) - by(b)); sq.forEach((q, i) => { left[i].held = q + 1; }); }
    const by = mine.find(a => a.held === z + 1), saved = !!by, last = st.turn === st.total, list = saved ? PdgPenalty.SAVE : PdgPenalty.GOAL, J = list[pick(saved ? 'save' : 'goal', list, q => last && !saved ? q.last : true)], G = st.go, p = { x: CELL[z].x, y: CELL[z].y, s: .72 * (last ? 1.4 : 1) };
    st.J = J; const spot = { x: st.ball.x - 118, y: FLOOR, h: HOME.h }; S.fx('run', .26); G.dash(Object.assign({}, HOME), spot, .5, () => {
      S.fx('thump', .34, 1.3); G.leap({ x: spot.x + 60, y: FLOOR, h: HOME.h }, .34, 70); if (!child()) later(() => mine.forEach(a => reach(a, a.held - 1)), .06);
      const hit = () => { result(saved); J.play(Object.assign(Object.create(KIT), { z, p, a: by, card: cell(z), knock: how => knock(z, how) }), () => { if (st.phase === 'fly' || st.phase === 'done' || st.phase === 'end') told(true); }); if (!J.go) later(goHome, .3); later(() => told(false), J.wait || .7); if (J.cap) later(caption, J.cap); }; if (J.fly) J.fly(Object.assign(Object.create(KIT), { z, p }), hit); else KIT.fly(p, .42, 130, hit);
    });
  }
  const goHome = () => { const G = st.go; if (G.mode === 'home') G.dash(Object.assign({}, G.pos), Object.assign({}, HOME), .45); else later(goHome, .1); };
  /** The picture leaves the goal: down = it tumbles down, back = it flies away into the stand. */
  function knock(z, how) { const q = cell(z), d = z % 3 - 1 || (Math.random() < .5 ? -.6 : .6); S.fx('flip', .3); tw(.62, v => how === 'back' ? q.at(d * 380 * v, -520 * v, 620 * v * d, 1 - .92 * v) : q.at(d * 240 * v, -300 * v + 1400 * v * v, 260 * v * d, 1 + .25 * v), () => { q.el.style.transform = ''; st.cells[z].out = true; mark(); }); }
  function result(saved) {
    const z = st.target; if (saved) { st.saves++; S.fx('ooh', .3); shout('Saved!', 530, 62, '#FF74B4'); face('grin'); } else { st.goals++; S.bell(.2); S.fx('jackpot', .34); shout('Goal!', 530, 62, '#5BC763'); face('oh'); cheer(3); shake(); S.friend(st.ball.el); if (T) T.add(st.team, 1); else { c.addScore(1); } st.cells[z].hit = true; }
    count(); if (!T) bump(saved ? st.g2 : st.g1); if (st.turn >= st.total) c.stopClock();
  }
  /** The word, big, and Next. full = the joke is over: his arms go back. */
  function caption() { if (!st || !pics() || st.cap.classList.contains('on') || !['done', 'fly'].includes(st.phase)) return; st.cap.firstChild.textContent = caseWord(text(st.cells[st.target].it)); st.cap.classList.add('on'); fitWord(st.cap, st.u * 1.15, st.cap.clientHeight * .96); }
  function told(full) {
    if (!st) return; if (st.phase === 'fly') { st.phase = 'done'; buttons(); if (!st.J.cap) caption(); } if (full) caption();
    if (full) { st.arms.forEach(a => { a.held = null; a.free = false; }); if (pics() && !child() && st.cells.every(q => q.out || q.hit && !q.out)) { if (!st.clear) { st.clear = true; shout('All six!', 530, 62, '#FFD430'); S.fx('fanfare', .34); cheer(4); } } }
  }
  function next() {
    if (!st) return; if (st.phase === 'guard') return shoot(); if (st.phase === 'end') return c.finish(); if (st.phase !== 'done') return; Sfx.unlock(); st.cells.forEach(o => { if (o.hit) { o.hit = false; o.out = pics(); } }); st.arms.forEach(a => { a.held = null; }); settle(); mark(); st.clear = false; st.ball.on = false; if (st.turn < st.total) return turn(); end();
  }
  /** Full time: who has won? */
  function end() {
    const d = T ? 1 : Math.sign(st.goals - st.saves); st.phase = 'wait'; buttons(); st.cap.classList.remove('on'); st.squares.classList.remove('on'); S.fx('whistle', .16); if (!T) S.title(d > 0 ? 'You win!' : d < 0 ? 'Octopus wins!' : 'It’s a draw!'); later(() => { shout(T ? 'Full time!' : d > 0 ? 'You win!' : d < 0 ? 'Good try!' : 'A draw!', MID, 560, d > 0 ? '#FFD430' : '#fff'); PdgPenalty.end(KIT, d); }, .25); later(() => { st.phase = 'end'; buttons(); }, 1.5);
  }

  return {
    noScore: false, teamTricks: false,
    blurb: 'Say the words. Every right word costs the octopus a glove, and every glove saves one square. Then say where to shoot, and kick!',
    options: [
      { key: 'mode', label: 'Play', choices: [['class', 'Whole class'], ['teams', 'Teams']], def: 'class' },
      { key: 'words', label: 'Words before each kick', short: 'Words before a kick', choices: [['1', '1'], ['2', '2'], ['3', '3']], def: '2' },
      { key: 'text', label: 'Say', choices: [['word', 'Word'], ['sentence', 'Sentence']], def: 'word' },
      { key: 'aim', label: 'In the goal', short: 'In the goal', choices: [['pics', 'Pictures'], ['nums', 'Numbers']], def: 'pics' },
      { key: 'dive', label: 'Goalkeeper', choices: [['octo', 'Octopus'], ['child', 'A child']], def: 'octo' },
      { key: 'kicks', label: 'Kicks', choices: [['6', '6'], ['8', '8'], ['10', '10'], ['12', '12']], def: '10', show: go => go.mode !== 'teams' },
      { key: 'turns', label: 'Kicks', choices: [['3', '3 each'], ['5', '5 each'], ['8', '8 each']], def: '5', show: go => go.mode === 'teams' },
      { key: 'keeper', label: 'The octopus is', choices: [['easy', 'Easy (a glove less)'], ['normal', 'Normal']], def: 'normal' }
    ],
    note(set) { const g = gopt(Games.get('penalty')), n = validItems(set).filter(hasPic).length; return g.aim !== 'nums' && n < 6 ? 'Pictures in the goal need six words with pictures. This set gets numbers.' : ''; },
    init(ctx) {
      c = ctx; T = c.g.mode === 'teams' ? S.teams(c.teams(0)) : null; const div = (cls, ...k) => h('div', { class: cls }, ...k), each = clamp(+c.g.words || 2, 1, 3), n = each + (c.g.keeper === 'easy' ? 1 : 2);
      st = { t: 0, dt: .016, token: 0, tw: [], extra: [], runs: [], bags: {}, turn: 0, team: 0, total: T ? T.n * (+c.g.turns || 5) : +c.g.kicks || 10, each, goals: 0, saves: 0, got: [], words: [], deck: [], deck2: [], mode: 'words', phase: 'wait', target: null, pics: c.g.aim !== 'nums' && c.items.filter(hasPic).length >= 6, O: { x: 0, y: 0, s: 1, r: 0, sx: 1, sy: 1, f: 1 }, front: { x: 0, y: 0, s: 1 }, ball: { x: 0, y: 0, s: .78, r: 0, on: false }, go: S.go(), pop: S.host() };
      st.arms = WHICH[n].map(slot => ({ slot, glove: true, el: art('glove', 'pk-glove'), x: 0, y: 0, r: 0, s: 1, bx: MID, held: null }));
      // the world, from back to front
      const who = shuffle(S.CAST.filter(w => (PDG_WIDE[w] || 1) < 1.2)); st.fans = [[245, 575], [2155, 575], [245, 785], [2155, 785], [2155, 995], [60, 680], [2340, 680], [60, 890], [2340, 890], [-125, 575], [2525, 575], [-125, 785], [2525, 785]].map(([x, y], i) => ({ x, y, up: false, el: div('pk-fan', S.img('cast/' + who[i % who.length])) })); st.fans.forEach(f => Object.assign(f.el.style, { left: px(f.x - 90), top: px(f.y - 172) }));
      st.pupils = [0, 1].map(i => h('i', { class: 'pk-pupil', style: 'left:' + (i ? 302 : 160) + 'px;top:' + (i ? 194 : 196) + 'px' })); st.mouths = ['grin', 'oh', 'sad'].map(m => { const e = art('mouth-' + m, 'pk-mouth ' + m); e.dataset.m = m; return e; }); st.cap1 = art('cap', 'pk-cap1'); st.octo = div('pk-octo', art('octo'), st.pupils, st.mouths, st.cap1);
      st.goal = art('goal', 'pk-goal1'); st.cells = CELL.map((p, z) => { const box = div('pk-pic'), word = h('b', { class: 'pk-cw' }, h('span')), num = h('b', { class: 'pk-num' }, z + 1), el = h('button', { type: 'button', class: 'pk-cell pdg-w pdg-w' + [1, 4, 6, 3, 7, 5][z], style: '--c:' + COLS[z] + ';left:' + (p.x - CW / 2) + 'px;top:' + (p.y - CH / 2) + 'px;width:' + CW + 'px;height:' + CH + 'px', 'aria-label': 'Square ' + (z + 1), onpointerdown: e => { e.preventDefault(); tap(z); } }, h('span', { class: 'pk-in' }, box, word), num); return { el, box, word, it: null, out: false }; }); st.squares = div('pk-squares' + (st.pics ? ' pics' : ''), st.cells.map(o => o.el));
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), line = (col, w, dx) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('stroke', col); if (w) e.setAttribute('stroke-width', w); e.setAttribute('d', 'M0 0'); if (dx) e.setAttribute('transform', 'translate(' + dx + ' ' + dx + ')'); svg.append(e); return e; }; svg.setAttribute('viewBox', '-600 -500 3600 2000'); svg.setAttribute('class', 'pk-arms'); st.lines = [line('#000'), line('#fff'), line('#FF74B4', 0, 3)]; const svg2 = svg.cloneNode(false); svg2.setAttribute('class', 'pk-arms tongue'); const t1 = line('#000', 46), t2 = line('#F03E40', 26); svg2.append(t1, t2); st.tongue = [t1, t2];
      st.ball.el = art('ball', 'pk-ball1'); st.goCap = art('cap', 'pk-gocap'); st.goCap.hidden = true; st.go.el.append(st.goCap); st.slate = art('slate', 'pk-slate'); st.slate.hidden = true;
      st.w = div('pk-w', art('pitch', 'pk-pitch'), st.fans.map(f => f.el), st.octo, st.goal, st.squares, svg, st.arms.map(a => a.el), st.ball.el, st.slate, st.go.el, svg2);
      // the card, the buttons, the scoreboard
      st.view = div('pk-view'); st.word = div('pg-bword', h('span')); st.dots = div('pk-dots'); st.card = div('pg-bbox pk-card pdg-w pdg-w4 away', div('pg-bin', st.view, st.word), st.dots, c.canSpeak && S.speaker(() => { if (st && st.phase === 'told') c.say(st.it); }));
      st.yes = S.button('Right', '#5BC763', 1, () => answer(true), 'ding'); st.no = S.button('Wrong', '#FFD430', 5, () => answer(false)); st.on = S.button('Next', '#5BC763', 3, () => { if (!st || st.phase !== 'told') return; if (st.got.length < st.words.length) { settle(); ask(st.got.length); } else toGoal(); }); st.next = S.button('Next', '#5BC763', 6, next); st.undo = S.small('Undo', undo, 'pk-undo'); st.no.classList.add('n'); st.on.classList.add('n'); st.next.classList.add('n');
      st.g1 = h('b', null, '0'); st.g2 = h('b', null, '0'); st.score = div('pk-score', S.img('go'), st.g1, h('i', null, '–'), st.g2, art('face')); st.cap = div('pk-cap', h('span')); st.bub = st.pop.bub; st.pop.say('');
      c.stage.append(st.root = div('pg-root pk-root', st.w, T && T.el, st.score, st.bub, st.cap, st.card, st.undo, st.no, st.yes, st.on, st.next)); if (T) T.el.classList.add('many'); else { const e = $('#g-score'); if (e) e.hidden = true; }
      ['mouth-grin', 'mouth-oh', 'mouth-sad', 'cap', 'slate'].forEach(q => { new Image().src = 'pics/pdg/penalty/' + q + '.svg'; }); ['frog', 'frog-open', 'ufo', 'puff', 'puff-blow', 'clip-run', 'monkey', 'cast/eek'].forEach(q => { new Image().src = 'pics/pdg/' + q + '.webp'; }); face('grin'); buttons(); c.onResize(() => { layout(); if (st.mode === 'words' && st.phase !== 'wait') { settle(); } }); layout();
    },
    start() {
      st.mode = 'words'; Object.assign(st.O, { f: 1 }, st.front); snapArms(); settle(); count(); turn();
      c.loop(dt => { if (!st) return; st.t += dt; st.dt = dt; run(dt); if (!st) return; st.go.frame(dt); st.runs.forEach(a => a.frame(dt)); draw(); });
    },
    destroy() { c = null; st = null; T = null; }
  };
});

'use strict';
/* ===================== HUNGRY CROCODILE, new look (25 Dec 2026) =====================
   The rules are the same as before: tap the letters of the word, and every wrong letter brings somebody one stone closer to the crocodile.
   New: the crocodile really EATS the wrong letters. He opens his mouth and slurps: the letter flies off the keyboard into his mouth and down into his
   tummy, where everybody can see it, and the slurp drags the creature on the stones one stone closer. Halfway he gets out his knife and fork.
   The word is right: Ding rings, Go runs across the stones and carries the creature home (it joins the line of friends), and Pop throws the crocodile a snack.
   The last stone: one of the 13 funny endings (croc-endings.js). Nobody is ever eaten.
   Same id, points and Stones option as js/games/hungry-crocodile.js, which the normal page still uses (its shuffled pile HcPile and the ending sounds HcAudio are used here too).
   Drawings: tools/draw_croc.py. The crocodile is drawn on 1300 x 1000; C.P(x, y) turns a point on that drawing into a place on the stage. */
PdgShow.remake('croc', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', ABC = 'abcdefghijklmnopqrstuvwxyz'.split(''), NS = 'http://www.w3.org/2000/svg', LEVEL = 484;   // LEVEL = where the water comes up to on the drawing
  const svg = (n, cls) => h('img', { src: 'pics/pdg/croc/' + n + '.svg', class: cls || '', alt: '', draggable: 'false' }), isAZ = ch => /^[a-z]$/i.test(ch);
  const EASE = { lin: t => t, out: t => 1 - (1 - t) * (1 - t), in: t => t * t, io: t => t * t * (3 - 2 * t), back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2) };

  let ready0 = null; const fetchAll = () => { ready0 = ready0 || ['croc/mum', 'croc/pot', 'croc/splash', 'croc/coconut', 'croc/feather', 'croc/umbrella', 'croc/brush', 'croc/cake', 'croc/candle', 'croc/hippo', 'croc/pelican', 'croc/pouch', 'croc/wing', 'croc/taxi', 'croc/pizza', 'croc/burger', 'croc/snackfish', 'croc/doughnut', 'race/turtle', 'frog.webp', 'frog-open.webp', 'star.webp'].map(n => { const i = new Image(); i.src = 'pics/pdg/' + n + (n.includes('.') ? '' : '.svg'); return i; }); };

  /* ---------- a small clock for everything that moves: it is emptied when the next word comes, so nothing is left over ---------- */
  /** fn(0 … 1) for ms milliseconds (after wait), then done. */
  function run(ms, fn, done, wait) { const x = { t: -(wait || 0) / 1000, d: Math.max(.001, ms / 1000), fn, done }; st.jobs.push(x); return x; }
  const at = (ms, fn) => run(1, null, fn, ms);
  function tickJobs(dt) { const js = st.jobs; for (const x of js.slice()) { if (x.off) continue; x.t += dt; if (x.t < 0) continue; const u = Math.min(1, x.t / x.d); if (x.fn) x.fn(u); if (u >= 1) { x.off = true; if (x.done) x.done(); if (!st || st.jobs !== js) return; } } st.jobs = js.filter(x => !x.off); }

  /* ---------- the crocodile ---------- */
  function crocodile() {
    const eyes = document.createElementNS(NS, 'svg'); eyes.setAttribute('viewBox', '0 0 1300 1000');
    const E = [[770, 170, 78, 82, 33], [905, 152, 66, 70, 28]], ring = 'stroke="#000" stroke-width="18" stroke-linecap="round" fill="none"';
    eyes.innerHTML = '<defs>' + E.map(([x, y, a, b], i) => '<clipPath id="pcEye' + i + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '"/></clipPath>').join('') + '</defs><g class="blush"><ellipse cx="930" cy="318" rx="52" ry="36" fill="#FF74B4"/></g>' +
      E.map(([x, y, a, b, r], i) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="#fff"/><circle class="pu" cx="' + x + '" cy="' + y + '" r="' + r + '"/><g clip-path="url(#pcEye' + i + ')"><g class="lid"><rect x="' + (x - 100) + '" y="' + (y - 290) + '" width="200" height="200" fill="#5BC763"/><path d="M' + (x - 100) + ' ' + (y - 90) + 'h200" ' + ring + '/></g></g>' +
        '<g class="dz"><path d="M' + x + ' ' + y + 'c8-12 24 0 14 14s-36 6-34-14 32-38 50-16 4 52-22 54-52-18-50-46" ' + ring.replace('18', '13') + '/></g><g class="hp"><ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="#5BC763"/><path d="M' + (x - a * .55) + ' ' + (y + 18) + 'q' + a * .55 + ' -66 ' + a * 1.1 + ' 0" ' + ring + '/></g><g class="sl"><ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="#5BC763"/><path d="M' + (x - a * .55) + ' ' + (y + 4) + 'q' + a * .55 + ' 56 ' + a * 1.1 + ' 0" ' + ring + '/></g><ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" ' + ring + '/>').join('');
    const throat = document.createElementNS(NS, 'svg'); throat.setAttribute('viewBox', '0 0 1300 1000'); const hole = document.createElementNS(NS, 'path'); throat.append(hole);
    const food = h('div', { class: 'pc-food' }), belly = h('div', { class: 'pc-belly' }, svg('tummy'), food), jaw = h('div', { class: 'pc-part' }, svg('jaw')), bite = h('div', { class: 'pc-part' }), head = h('div', { class: 'pc-part' }, svg('head'), eyes), armL = h('div', { class: 'pc-part pc-al' }, svg('fork', 'pc-tool'), svg('arm-l')), armR = h('div', { class: 'pc-part pc-ar' }, svg('knife', 'pc-tool'), svg('arm-r')), tail = h('div', { class: 'pc-part pc-tail' }, svg('tail'));
    const el = h('div', { class: 'pc-croc' }, tail, svg('body'), belly, svg('feet'), throat, jaw, bite, armL, armR, head), pus = [...eyes.querySelectorAll('.pu')], lids = [...eyes.querySelectorAll('.lid')];
    const C = { el, food, bite, x: 0, y: 0, k: .36, dx: 0, dy: 0, rot: 0, m: 0, want: 0, v: 0, sq: 0, sv: 0, lid: 0, tip: 0, al: 0, ar: 0, look: null, t: 0, giggle: 0, full: 0, blink: 2 };
    C.P = (x, y) => ({ x: C.x + C.dx + x * C.k, y: C.y + C.dy + y * C.k });
    C.at = (x, y, k) => { Object.assign(C, { x, y, k }); el.style.width = px(1300 * k); el.style.height = px(1000 * k); el.style.setProperty('--ck', px(k * 100)); C.frame(0); };
    /** How wide his mouth is open: 0 … 1. */
    C.mouth = v => { C.want = v; }; C.chomp = v => { C.want = v || 0; C.v = -15; }; C.squash = v => { C.sv += v == null ? 2.2 : v; };
    /** open, happy (two arcs), dizzy, shy (looks down, pink cheeks), sleep, half. */
    C.eyes = m => { ['happy', 'dizzy', 'shy', 'sleep'].forEach(x => el.classList.toggle(x, m === x)); C.lid = m === 'half' || m === 'shy' ? .5 : 0; };
    C.tools = on => el.classList.toggle('tools', !!on);
    C.move = (dx, dy, ms, ease, wait) => { const a = C.dx, b = C.dy, e = EASE[ease || 'io']; return run(ms, u => { C.dx = a + (dx - a) * e(u); C.dy = b + (dy - b) * e(u); }, null, wait); };
    C.reset = () => { Object.assign(C, { dy: 0, rot: 0, want: 0, tip: 0, al: 0, ar: 0, giggle: 0, look: null, full: 0 }); C.eyes('open'); C.tools(false); food.replaceChildren(); bite.replaceChildren(); };
    let l = 0; const old2 = new Map(), set = (e, k, v) => { if (old2.get(e) !== v) { old2.set(e, v); e.setAttribute(k, v); } };   // only touch the drawing when something has changed
    C.frame = dt => {
      C.t += dt; const t = C.t; C.v += ((C.want - C.m) * 250 - C.v * 21) * dt; C.m += C.v * dt; if (C.m < 0) { C.m = 0; if (C.v < 0) C.v *= -.18; } C.sv += (-C.sq * 300 - C.sv * 13) * dt; C.sq += C.sv * dt;
      const g = C.giggle ? Math.abs(Math.sin(t * 17)) * .3 : 0, m = C.m + g, up = m * 26 + C.tip, dn = -m * 9, sq = C.sq + Math.sin(t * 2.1) * .007;
      head.style.transform = 'rotate(' + up.toFixed(2) + 'deg)'; jaw.style.transform = bite.style.transform = 'rotate(' + dn.toFixed(2) + 'deg)';
      // the dark inside of his mouth: a slice between the two jaws
      const ray = (a, r) => (905 - Math.cos(a) * r).toFixed(0) + ' ' + (412 - Math.sin(a) * r).toFixed(0), a0 = (dn - 1.5) * Math.PI / 180, a1 = (up + .5) * Math.PI / 180; set(hole, 'd', up - dn < 2 ? '' : 'M935 440L' + ray(a0, 640) + 'Q' + ray((a0 + a1) / 2, 470) + ' ' + ray(a1, 640) + 'L935 380Z');
      armL.style.transform = 'rotate(' + (C.al + Math.sin(t * 2.1) * 2 + (C.giggle ? Math.sin(t * 19) * 12 : 0)).toFixed(1) + 'deg)'; armR.style.transform = 'rotate(' + (C.ar - Math.sin(t * 2.1) * 2 + (C.giggle ? Math.sin(t * 19 + 1) * 12 : 0)).toFixed(1) + 'deg)'; tail.style.transform = 'rotate(' + (Math.sin(t * 1.7) * 4).toFixed(1) + 'deg)';
      belly.style.transform = 'scale(' + (1 + C.full * .012 + sq * .6).toFixed(3) + ',' + (1 + C.full * .009 - sq * .4).toFixed(3) + ')';
      C.blink -= dt; if (C.blink < -.14) C.blink = 1.8 + Math.random() * 3; const want = C.blink < 0 ? 1 : C.lid; l += (want - l) * Math.min(1, dt * 26);
      E.forEach(([x, y, a, b], i) => {
        set(lids[i], 'transform', 'translate(0 ' + (-12 + l * (b * 2 + 26)).toFixed(0) + ')'); const q = C.look || st && st.F; let ox = -.5, oy = .35;
        if (q) { const e = C.P(x, y), d = Math.hypot(q.x - e.x, q.y - e.y) || 1; ox = (q.x - e.x) / d; oy = (q.y - e.y) / d; } if (C.lid === .5) oy = 1; set(pus[i], 'transform', 'translate(' + (ox * a * .46).toFixed(0) + ' ' + (oy * b * .46).toFixed(0) + ')');
      });
      el.style.transform = 'translate(' + px(C.x + C.dx) + ',' + px(C.y + C.dy) + ') rotate(' + (C.rot + (C.giggle ? Math.sin(t * 15) * 2.4 : 0)).toFixed(2) + 'deg) scale(' + (1 + sq).toFixed(3) + ',' + (1 - sq).toFixed(3) + ')';
      // when he swims out of his pool, the ground in front of him hides his legs
      const q = st && st.pool; if (q && C.dx < -2) { const a = q.x - C.x - C.dx, b = q.y - C.y - C.dy, Z = 4000; el.style.clipPath = 'polygon(-' + Z + 'px -' + Z + 'px,' + Z + 'px -' + Z + 'px,' + Z + 'px ' + Z + 'px,' + px(a) + ' ' + Z + 'px,' + px(a) + ' ' + px(b) + ',-' + Z + 'px ' + px(b) + ')'; } else if (el.style.clipPath) el.style.clipPath = '';
    };
    return C;
  }
  /** Where the letters lie in his tummy (the bottom fills up first). */
  const HEAP = [[795, 848], [690, 842], [900, 842], [742, 752], [848, 752], [640, 748], [950, 748], [795, 656], [692, 660], [898, 660]];
  /** Something lands in his tummy: a letter, a snack, a frog. w = its width on the drawing. */
  function swallow(e, i, w) {
    const [x, y] = HEAP[i % 10], C = st.C, s = w || 98; e.className = (e.className || '') + ' pc-in'; Object.assign(e.style, { width: s / 13 + '%', left: (x - s / 2) / 13 + '%', top: (y - s / 2) / 10 + '%' }); C.food.append(e); C.full++; C.squash(1.6);
    const r = (i * 47 % 30) - 15, d = -(y - 560) * C.k; run(300, u => { e.style.transform = 'translateY(' + px(d * (1 - EASE.in(u))) + ') rotate(' + (r - 60 * (1 - u)).toFixed(0) + 'deg)'; }, () => { C.squash(-1); }); return e;
  }

  /* ---------- the creature on the stones ---------- */
  function creature() {
    const el = h('div', { class: 'pc-kid' }), F = { el, x: 0, y: 0, r: 0, sx: 1, sy: 1, w: 0, scared: 0, joy: 0, t: 0, own: null };
    F.be = who => { F.who = who; el.replaceChildren(S.img('cast/' + who)); };
    F.mid = on => { el.style.transformOrigin = on ? '50% 50%' : ''; };   // he turns over round his middle, but leans over on his feet
    /** Move to (x, y): arc = how high, hops = how many jumps, spin = how many times he turns over, lean = how far he leans back. */
    F.go = (x, y, ms, o, done) => { o = o || {}; if (F.own) F.own.off = true; const x0 = F.x, y0 = F.y, e = EASE[o.ease || 'lin'], n = o.hops || 1; F.busy = true; F.mid(o.spin);
      return F.own = run(ms, u => { const q = e(u), j = Math.abs(Math.sin(Math.PI * n * u)); F.x = x0 + (x - x0) * q; F.y = y0 + (y - y0) * q - (o.arc || 0) * j; F.r = (o.spin || 0) * 360 * u + (o.lean || 0) * Math.sin(Math.PI * u); F.sy = 1 + .1 * (j - .45); F.sx = 1 - .08 * (j - .45); }, () => { F.busy = false; F.r = 0; F.sx = F.sy = 1; F.own = null; F.bump = 1; F.mid(0); if (done) done(); }, o.wait); };
    /** Home, over the stones: always happy. */
    F.home = (ms, o, done) => { F.scared = 0; F.go(st.home.x, st.home.y, ms, Object.assign({ hops: 4, arc: st.u * .55 }, o), () => { F.joy = 1; if (done) done(); }); };
    F.frame = dt => { F.t += dt; F.bump = Math.max(0, (F.bump || 0) - dt * 3.4); const t = F.t, b = F.bump * Math.cos(F.t * 26) * .12; let y = F.y, sx = F.sx + b, sy = F.sy - b, r = F.r, x = F.x;
      if (!F.busy) { if (F.joy) { const j = Math.abs(Math.sin(t * 6)); y -= j * st.u * .28; sy += (j - .4) * .12; r += Math.sin(t * 6) * 6; } else if (F.scared) { x += Math.sin(t * 46) * st.u * .022 * F.scared; r -= 5 * F.scared; } else sy += Math.sin(t * 3) * .02; }
      el.style.transform = 'translate(' + px(x) + ',' + px(y) + ') rotate(' + r.toFixed(1) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')'; };
    return F;
  }

  /* ---------- where everything stands ---------- */
  const wOf = s => s.space ? .5 : s.fixed ? .5 : 1.1;
  /** The word as big as it can be in a box: whole words only, as few rows as it takes. */
  function putWord(q, x0, y0, W, H) {
    const words = [[]]; q.slots.forEach(s => { if (s.space) words.push([]); else words[words.length - 1].push(s); }); const u = st.u, len = words.map(w => w.reduce((n, s) => n + wOf(s), 0)); let t = Math.min(u * 1.35, H), rows;
    for (; t > u * .25; t -= u * .02) { rows = [[]]; let w = 0; words.forEach((x, i) => { const l = len[i] * t; if (w && w + .5 * t + l > W) { rows.push([]); w = 0; } w += (w ? .5 * t : 0) + l; rows[rows.length - 1].push(i); }); if (Math.max(...len) * t <= W && rows.length * t * 1.16 <= H) break; }
    const top = y0 + (H - rows.length * t * 1.16 + .16 * t) / 2; q.t = t;
    rows.forEach((row, r) => { let x = x0 + (W - row.reduce((n, i) => n + len[i] * t, 0) - (row.length - 1) * .5 * t) / 2; row.forEach(i => { words[i].forEach(s => { const w = s.fixed ? wOf(s) * t : t; s.el.style.setProperty('--t', px(t)); s.el.style.setProperty('--k', (t / 74 * .34).toFixed(3)); s.el.style.setProperty('--r', (t / 74 * .5).toFixed(3)); Object.assign(s.el.style, { left: px(x), top: px(top + r * t * 1.16), width: px(w), height: px(t) }); x += wOf(s) * t; }); x += .5 * t; }); });
  }
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), q = st.cur; st.u = u; st.W = W; st.H = H;
    const ys = Math.min(H * .55, H - u * 4), CH = Math.min((H - u * 1.78 - ys) / .505, W * .4 / 1.3), k = CH / 1000, cx = W - 1300 * k + u * .12, cy = ys - LEVEL * k, seat = cy + 988 * k, wall = cx + 345 * k, bed = ys + u * .62, n = st.n;
    st.ys = ys; st.pool = { x: wall, y: bed }; st.C.at(cx, cy, k);
    // the bank on the left (Ding, and the creature at the start), the stones as far as his nose
    const bank = u * 3.42, a = bank + u * .6, z = cx + 60 * k - u * .3, gap = (z - a) / (n - 1), sw = Math.min(u * 1.2, gap * .99), fy = ys - u * .1; st.home = { x: u * 2.62, y: ys - u * .32 }; st.spots = st.stones.map((e, i) => { const x = a + i * gap; Object.assign(e.style, { left: px(x - sw / 2), top: px(fy - sw * .12), width: px(sw) }); return { x, y: fy + sw * .06 }; });
    river(W, H, u, ys, bank, wall, bed);
    const F = st.F, fh = u * 1.62; F.el.style.width = px(fh * 1.06); F.el.style.height = px(fh); F.el.style.margin = px(-fh) + ' 0 0 ' + px(-fh * .53); if (!F.busy && !st.free) Object.assign(F, place(st.step));
    const dh = u * 1.62; Object.assign(st.ding.style, { left: px(u * .12), top: px(st.home.y - dh * .985), height: px(dh) }); st.go.home = { x: -u * 2, y: fy, h: u * 1.55 };
    // the keys, as big as the space on the left allows
    const kx = u * .42, kw = wall - u * .2 - kx, ky = bed + u * .24, kh0 = H - u * .3 - ky; let best = null; [[9, 3], [7, 4]].forEach(([cols, r]) => { const w = kw / cols, hh = Math.min(kh0 / r, w * 1.1), v = Math.min(w, hh); if (!best || v > best.v + 1) best = { v, cols, w: Math.min(w, hh * 1.6), hh }; });
    const g = u * .13; Object.assign(st.keys.style, { left: px(kx), top: px(ky), width: px(kw), gridTemplateColumns: 'repeat(' + best.cols + ',' + px(best.w - g) + ')', gridAutoRows: px(best.hh - g), gap: px(g), fontSize: px(best.v * .7) }); st.keyBox = { w: best.w - g, h: best.hh - g };
    [...st.keys.children].forEach(b => { b.style.setProperty('--k', (u / 74 * .34).toFixed(3)); b.style.setProperty('--r', (u / 74 * .45).toFixed(3)); });
    // his seat: a rock, and when the word is over the Next button pushes up under him
    const mid = cx + 800 * k, nh = Math.min(u * 1.8, H - u * .36 - seat), nw = Math.min(u * 4.2, W - wall); Object.assign(st.rock.style, { left: px(mid - u * 2.1), top: px(seat - u * .2), width: px(u * 4.2) });
    st.next.style.cssText = '--c:#5BC763;left:' + px(Math.min(mid - nw / 2, W - nw - u * .35)) + ';top:' + px(H - u * .36 - nh) + ';width:' + px(nw) + ';height:' + px(nh) + ';font-size:' + px(Math.min(u * 1.2, nh * .74));
    // Pop, his Listen bubble and the picture on the left, the word on the right
    const ask = st.ask, top = u * .25, th = Math.min(ys - u * 2.14, u * 4.4) - top; ask.at(u * .3, top, W, th, u); const pw = ask.pop.popH * .845, ew = u * 1.45, ex = u * .3 + pw * .98, f = th, fx0 = ex + (c.canSpeak ? ew + u * .3 : u * .3);
    Object.assign(st.ear.style, { left: px(ex), top: px(top + th - ask.pop.popH * .98), width: px(ew), height: px(ew * .84) }); Object.assign(ask.frame.style, { left: px(fx0), top: px(top), width: px(f), height: px(f) }); Object.assign(ask.tools.style, { top: px(u * .2), right: px(u * .35) });
    if (q) putWord(q, fx0 + f + u * .4, u * 1.12, W - fx0 - f - u * .8, Math.max(u * .9, Math.min(cy, ys - u * 2) - u * 1.12));
  }
  const place = i => i ? st.spots[i - 1] : st.home;
  /** The river, cut open: a green bank, shallow water under the stones, and the crocodile's deep pool on the right. */
  function river(W, H, u, ys, bank, wall, bed) {
    const lw = u * .12, f = n => n.toFixed(1), n = Math.round((W - bank + u) / (u * .95)), s = (W - bank + u) / n, x0 = bank - u * .3; let wave = ''; for (let i = 0; i < n; i++) wave += 'q' + f(s / 4) + ' ' + f(-u * .15) + ' ' + f(s / 2) + ' 0t' + f(s / 2) + ' 0';
    const r = u * .5, floor = 'V' + f(H + u) + 'H' + f(wall) + 'L' + f(wall + u * .05) + ' ' + f(bed + r) + 'Q' + f(wall) + ' ' + f(bed) + ' ' + f(wall - r) + ' ' + f(bed), y = ys - u * .34, b = (o, p) => 'M' + f(-u + o) + ' ' + f(y + u * .06 + p) + 'L' + f(bank - r + o) + ' ' + f(y + p) + 'Q' + f(bank + o) + ' ' + f(y + p) + ' ' + f(bank - u * .04 + o) + ' ' + f(y + r + p) + 'L' + f(bank + u * .04 + o) + ' ' + f(bed + p) + 'L' + f(-u + o) + ' ' + f(bed + p) + 'Z';
    const ripple = (x, yy, l) => '<path d="M' + f(x) + ' ' + f(yy) + 'q' + f(l / 4) + ' ' + f(-u * .12) + ' ' + f(l / 2) + ' 0t' + f(l / 2) + ' 0" fill="none" stroke="#000" stroke-width="' + f(lw * .62) + '" stroke-linecap="round"/>';
    st.river.setAttribute('width', W); st.river.setAttribute('height', H); st.river.innerHTML = '<path d="M' + f(x0) + ' ' + f(ys + u * .1) + wave + floor + 'H' + f(x0) + 'Z" fill="#6BA2FF"/><path d="M' + f(x0) + ' ' + f(ys) + wave + '" fill="none" stroke="#000" stroke-width="' + f(lw) + '" stroke-linecap="round"/>' +
      '<path d="M' + f(x0) + ' ' + f(bed) + 'H' + f(wall - r) + 'Q' + f(wall) + ' ' + f(bed) + ' ' + f(wall + u * .05) + ' ' + f(bed + r) + 'L' + f(wall) + ' ' + f(H + u) + '" fill="none" stroke="#000" stroke-width="' + f(lw) + '"/>' + ripple(wall + u * .3, H - u * .5, u * .5) + ripple(W - u * .75, ys + u * .75, u * .5) +
      '<path d="' + b(0, 0) + '" fill="#fff"/><path d="' + b(-u * .1, u * .12) + '" fill="#5BC763"/><path d="' + b(0, 0) + '" fill="none" stroke="#000" stroke-width="' + f(lw) + '" stroke-linejoin="round"/>'; st.water.style.height = px(bed - lw * .4);
  }

  /* ---------- things that fly about ---------- */
  /** A picture (or a box of pictures) that is moved by hand: x, y = where its point (ax, ay) is, r = turned, sx / sy = stretched, o = how visible. w = width in units. */
  function act(what, w, o) {
    o = o || {}; const el = h('div', { class: 'pc-act ' + (o.cls || '') }, typeof what === 'string' ? svg(what) : what), ax = o.ax == null ? 50 : o.ax, ay = o.ay == null ? 50 : o.ay, A = { el, x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 };
    el.style.width = px(w * st.u); el.style.transformOrigin = ax + '% ' + ay + '%'; (o.layer || st.top).append(el);
    A.put = p => { if (p) Object.assign(A, p); el.style.transform = 'translate(calc(' + px(A.x) + ' - ' + ax + '%),calc(' + px(A.y) + ' - ' + ay + '%)) rotate(' + A.r.toFixed(1) + 'deg) scale(' + A.sx.toFixed(3) + ',' + A.sy.toFixed(3) + ')'; el.style.opacity = A.o; return A; };
    /** To p ({x, y, r, sx, sy, o}) in ms; arc = how high on the way. */
    A.go = (p, ms, x, done) => { x = x || {}; const a = {}, e = EASE[x.ease || 'io']; Object.keys(p).forEach(k => { a[k] = A[k]; }); let first = true; return run(ms, u => { if (first) { first = false; Object.keys(p).forEach(k => { a[k] = A[k]; }); } const q = e(u); Object.keys(p).forEach(k => { A[k] = a[k] + (p[k] - a[k]) * q; }); const y = A.y; A.y -= (x.arc || 0) * Math.sin(Math.PI * u) + (x.bob || 0) * Math.sin(u * 6.28 * (x.bobs || 2)); A.put(); A.y = y; }, done, x.wait); };
    A.bye = () => el.remove(); return A.put();
  }
  /** Small things that fly off by themselves: puff, bubble, star, confetti, drop. (dx, dy) = which way, in units. */
  function bits(kind, x, y, n, o) {
    o = o || {}; const R = Math.random, u = st.u;
    for (let i = 0; i < n; i++) {
      const s = u * ({ puff: .5, bubble: .26, star: .42, confetti: .22, drop: .2 }[kind]) * (.7 + R() * .7), e = h('i', { class: 'pc-bit ' + kind }, kind === 'star' && S.img('star')); Object.assign(e.style, { width: px(s), height: px(s), margin: px(-s / 2) }); if (kind === 'confetti') e.style.background = S.COLS[i % 6]; st.top.append(e);
      const x0 = x + (R() - .5) * (o.w || 0) * u, y0 = y + (R() - .5) * (o.h || 0) * u, a = R() * 6.28, far = (o.far || 1.5) * u * (.5 + R() * .7), dx = o.dx == null ? Math.cos(a) * far : o.dx * u * (.6 + R() * .8), dy = o.dy == null ? Math.sin(a) * far : o.dy * u * (.6 + R() * .8) + (R() - .5) * u * .6, T = (p, q, k) => 'translate(' + px(p) + ',' + px(q) + ') rotate(' + (kind === 'confetti' || kind === 'star' ? R() * 300 : 0).toFixed(0) + 'deg) scale(' + k + ')';
      const an = e.animate([{ transform: T(x0, y0, .2), opacity: 1 }, { transform: T(x0 + dx * .6, y0 + dy * .6, 1), opacity: 1, offset: .45 }, { transform: T(x0 + dx, y0 + dy + (kind === 'confetti' ? u * 1.6 : 0), kind === 'star' ? .2 : .7), opacity: kind === 'star' ? 1 : 0 }], { duration: (o.ms || 750) * (.8 + R() * .4), delay: i * (o.gap || 0), fill: 'backwards', easing: 'ease-out' }); an.onfinish = () => e.remove();
    }
  }
  /** The slurp: lines of air rush into his mouth. */
  function slurp(ms) { const m = mouth(), u = st.u; for (let i = 0; i < 5; i++) { const e = h('i', { class: 'pc-air' }), y = m.y + (i - 2) * u * .3; e.style.width = px(u * (.7 + (i % 3) * .3)); st.top.append(e); const a = e.animate([{ transform: 'translate(' + px(m.x - u * (3.6 + i % 2)) + ',' + px(y - (i - 2) * -u * .22) + ') scaleX(.3)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translate(' + px(m.x - u * .3) + ',' + px(m.y) + ') scaleX(1)', opacity: 0 }], { duration: ms * .8, delay: i * 45, fill: 'both', easing: 'ease-in' }); a.onfinish = () => e.remove(); } }
  const mouth = () => st.C.P(300, 420);
  /** Words in a bubble, behind the creature, so it is never hidden. */
  function bubble(text, x, y, big) { const e = h('b', { class: 'pc-say' + (big ? ' big' : '') }, text); Object.assign(e.style, { left: px(x), top: px(y) }); st.back.append(e); return { bye: () => { if (e.isConnected) { e.classList.add('bye'); setTimeout(() => e.remove(), 200); } } }; }
  const tile = (ch, w) => { const e = h('b', { class: 'pc-tile' }, ch); if (w) e.style.setProperty('--s', px(w)); return e; };

  /* ---------- the letters ---------- */
  const show = ch => O.letterCase === 'upper' ? ch.toUpperCase() : ch;
  function key(ch, b) {
    const q = st && st.cur; if (!q || q.done || b.classList.contains('used')) return; Sfx.unlock(); b.classList.add('used');
    if (q.need.has(ch)) {
      b.classList.add('yes'); q.need.delete(ch); S.note(q.good++); q.slots.forEach(s => { if (!s.fixed && !s.space && s.ch.toLowerCase() === ch) { s.full = true; s.el.textContent = s.ch; s.el.classList.add('full', 'new'); } });
      if (!q.need.size) return solved(q); st.C.tip = -4; at(180, () => { st.C.tip = 0; }); return;   // the crocodile is disappointed
    }
    const n = q.miss++; b.classList.add('eaten'); st.step++; if (st.step >= st.n) { q.done = true; off(); } eat(ch, b, n);
  }
  /** He slurps: the letter flies into his mouth and lands in his tummy, and the creature is dragged one stone closer. */
  function eat(ch, b, n) {
    const C = st.C, u = st.u, r = b.getBoundingClientRect(), o = st.root.getBoundingClientRect(), last = st.step >= st.n, me = st.step, T = act(tile(show(ch), st.keyBox.h), st.keyBox.h / u); T.put({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 });
    S.fx('breath', .34, 1.25); C.look = T; C.eyes('open'); C.mouth(.95); slurp(420); const m = mouth(), x0 = T.x, y0 = T.y;
    run(430, t => { const e = EASE.in(t); T.put({ x: x0 + (m.x - x0) * e, y: y0 + (m.y - y0) * e - u * 1.1 * Math.sin(Math.PI * t), r: -300 * e, sx: 1 - .35 * e, sy: 1 - .35 * e }); }, () => {
      T.bye(); C.chomp(); C.look = null; S.fx('chomp', .34, 1); C.squash(1.4); const x = tile(show(ch)); at(110, () => { swallow(x, n); HcAudio.play('gulp', .3); });
      at(330, () => { if (st.cur.done) return; ready(); });
    });
    // the slurp pulls him along: he leans back, but it doesn't help
    at(130, () => { if (st.cur.up) return; const p = place(me); st.F.scared = me / st.n > .74 ? 1 : me / st.n > .45 ? .45 : 0; st.F.go(p.x, p.y, 330, { arc: u * .34, lean: -24, ease: 'io' }); });
    if (last) at(1050, ending);
  }
  /** How hungry he looks between two letters: the closer the creature is, the wider his mouth. */
  function ready() { const C = st.C, k = st.step / st.n; C.mouth(k < .3 ? 0 : k * .5); if (k >= .5 && !C.el.classList.contains('tools')) { C.tools(true); S.fx('zip', .16, 1.3); C.squash(1); } if (k > .7) dribble(); }
  function dribble() { const p = st.C.P(110, 520); bits('drop', p.x, p.y, 3, { dx: 0, dy: 1, gap: 260, ms: 700, w: .3 }); }
  function off() { st.keys.classList.add('off'); st.ask.show(); st.ask.tools.classList.add('gone'); if (st.i + 1 >= c.items.length) c.stopClock(); }
  function wave(q, cls) { q.slots.forEach((s, i) => { if (s.fixed || s.space) return; s.el.style.setProperty('--n', i); s.el.classList.remove('new'); s.el.classList.add(cls); if (cls === 'ok') s.el.classList.add('win'); }); }
  function reveal(q) { q.slots.forEach(s => { if (s.full || s.fixed || s.space) return; s.full = true; s.el.textContent = s.ch; s.el.classList.add('full', 'new', 'bad'); }); }
  /** The Next button comes up under the crocodile and gives him a bump. */
  function nextIn(ms) { at(ms, () => { const last = st.i + 1 >= c.items.length; st.next.lastChild.textContent = last ? 'Finish' : 'Next'; st.next.hidden = false; st.rock.hidden = true; st.next.classList.remove('in'); void st.next.offsetWidth; st.next.classList.add('in'); st.C.squash(2.4); }); }

  /* ---------- the word is right ---------- */
  function solved(q) {
    q.done = true; off(); const C = st.C, F = st.F, u = st.u, go = st.go; c.addScore(1); c.record(q.item, true, q.miss ? plural(q.miss, 'wrong letter') : ''); F.scared = 0;
    at(140, () => { S.bell(.2); st.ding.classList.remove('ring'); void st.ding.offsetWidth; st.ding.classList.add('ring'); wave(q, 'ok'); }); at(800, () => c.say(q.item));
    const join = () => { F.joy = 1; at(260, () => S.friend(F.el, F.who)); };
    if (st.step) {   // Go fetches him: across the stones and back, the creature above his head
      const p = place(st.step), far = p.x / u; at(260, () => { S.fx('run', .3); go.dash({ x: -u * 1.2, y: st.home.y, h: u * 1.55 }, { x: p.x - u * .35, y: p.y, h: u * 1.55 }, .3 + far * .034, () => {
        if (!st || st.cur !== q) return; st.carry = true; F.busy = true; S.fx('zip', .22); go.dash(go.home, { x: st.home.x, y: st.home.y, h: u * 1.55 }, .3 + far * .034, () => { if (!st || st.cur !== q) return; st.carry = false; F.busy = false; Object.assign(F, st.home, { r: 0 }); join(); go.dash(go.home, { x: -u * 2, y: st.home.y, h: u * 1.55 }, .4); });
      }); });
    } else at(300, join);
    // Pop throws a snack across the river
    const name = st.snacks.pop() || (st.snacks = shuffle(['pizza', 'burger', 'snackfish', 'doughnut'])).pop(), wait = st.step ? 760 : 420;
    at(wait, () => { const pop = st.ask.pop, m = pop.mouth(); pop.gulp(); S.fx('pop', .42); const T = act(name, 1.5).put({ x: m.x, y: m.y, sx: .1, sy: .1 }); C.look = T; C.eyes('open'); C.mouth(1); T.go({ sx: 1, sy: 1 }, 220, { ease: 'back' }); const e = mouth(); T.go({ x: e.x, y: e.y - u * .1, r: 380 }, 720, { arc: u * .5, ease: 'lin' }, () => {
      T.bye(); C.look = null; C.chomp(); S.fx('chomp', .34); C.squash(2); bits('puff', e.x, e.y, 4, { far: .9, ms: 420 }); at(130, () => { swallow(svg(name), 7, 210); HcAudio.play('gulp', .3); C.eyes('happy'); }); }); });
    at(wait + 1900, nap); nextIn(wait + 1000);
  }
  /** Full and happy, he falls asleep. */
  function nap() { const C = st.C; C.tools(false); C.eyes('sleep'); C.mouth(0); const z = i => { const p = C.P(760, 40), e = h('b', { class: 'pc-z', style: 'left:' + px(p.x) + ';top:' + px(p.y) }, 'z'); e.style.setProperty('--z', px(st.u * (.6 + i % 3 * .22))); st.top.append(e); e.onanimationend = () => e.remove(); at(950, () => z(i + 1)); }; z(0); }
  function giveUp() {
    const q = st && st.cur; if (!q || q.done) return; q.done = q.up = true; off(); reveal(q); c.record(q.item, false, 'shown'); c.sfx('back'); at(600, () => c.say(q.item)); st.F.scared = 0; if (st.step) st.F.home(500 + st.step * 90, { hops: Math.max(2, Math.round(st.step / 2)) }); S.fx('yawn', .2); st.C.mouth(.7); at(700, nap); nextIn(500);
  }

  /* ---------- the last stone ---------- */
  function ending() {
    const q = st.cur, end = PdgCrocEnds.find(e => e.key === (c.g.end && c.g.end !== 'mix' ? c.g.end : HcPile.next())) || PdgCrocEnds[0], C = st.C; reveal(q); c.record(q.item, false, 'crocodile'); c.say(q.item); st.free = true; st.root.dataset.end = end.key; C.look = null; nextIn(1500);
    end.play({ u: st.u, W: st.W, H: st.H, ys: st.ys, bed: st.pool.y, C, F: st.F, at, run, act, bits, bubble, swallow, tile, svg, slurp, mouth, home: st.home, last: st.spots[st.n - 1], spots: st.spots, water: st.water, top: st.top, back: st.back, pic: n => h('img', { src: 'pics/pdg/' + n, alt: '', draggable: 'false' }), fx: S.fx, hc: (n, v, r) => HcAudio.play(n, v == null ? .45 : v, r), nap, EASE });
  }

  /* ---------- a round ---------- */
  function round() {
    if (st.i >= c.items.length) return c.finish(); if (st.cur) st.cur.slots.forEach(s => s.el && s.el.remove()); const item = c.items[st.i], C = st.C, F = st.F, u = st.u; c.progress(st.i + 1, c.items.length);
    st.jobs = []; [st.top, st.water, st.back].forEach(l => l.replaceChildren()); C.reset(); delete st.root.dataset.end; st.step = 0; st.free = false; st.carry = false; st.next.hidden = true; st.rock.hidden = false; st.go.mode = 'home'; if (Math.abs(C.dx) > 2) C.move(0, 0, 500, 'out'); else C.dx = 0;
    let k = 0; const q = { item, good: 0, miss: 0, done: false }; q.slots = [...c.word(item).replace(/\s+/g, ' ')].map(ch => { const s = { ch, space: ch === ' ', fixed: ch !== ' ' && !isAZ(ch) }; if (s.space) return s; s.el = h('div', { class: 'pg-st pdg-w pdg-w' + (k % 8 + 1) + (s.fixed ? ' fx full' : '') }, s.fixed ? ch : ''); s.el.style.setProperty('--c', S.COLS[k++ % 6]); st.root.insertBefore(s.el, st.F.el); return s; });
    q.need = new Set(q.slots.filter(s => !s.space && !s.fixed).map(s => s.ch.toLowerCase())); st.cur = q;
    [...st.keys.children].forEach(b => b.classList.remove('used', 'yes', 'eaten')); st.keys.classList.remove('off'); st.ask.tools.classList.remove('gone');
    if (!st.crew.length) st.crew = shuffle(S.CAST.filter(x => !['potato', 'waver', 'worm'].includes(x) && x !== F.who)); F.be(st.crew.pop()); if (F.own) F.own = null; F.mid(0); Object.assign(F, { busy: false, joy: 0, scared: 0, r: 0, sx: 1, sy: 1 });
    st.ask.set(item); layout(); Object.assign(F, st.home); F.x = -u; F.go(st.home.x, st.home.y, 420, { hops: 2, arc: u * .4 }); S.outOfPop(st.ask.frame, st.ask.pop, st.root);
  }
  function next() { if (!st || st.next.hidden) return; Sfx.unlock(); S.fx('place'); st.i++; round(); }
  return {
    blurb: 'Spell the word! The hungry crocodile eats every wrong letter, and somebody gets one stone closer.',
    options: [...old.options.filter(o => o.key === 'stones'), { key: 'end', label: 'The ending', more: true, def: 'mix', choices: [['mix', 'Surprise'], ...PdgCrocEnds.map(e => [e.key, e.name])] }],
    init(ctx) {
      c = ctx; st = { i: 0, n: +c.g.stones || 8, step: 0, jobs: [], crew: [], snacks: [], cur: null, C: crocodile(), F: creature(), go: S.go(), ding: S.img('ding', 'pg-ding'), river: document.createElementNS(NS, 'svg') }; st.river.setAttribute('class', 'pg-river');
      st.stones = Array.from({ length: st.n }, () => svg('stone', 'pc-stone')); ['top', 'water', 'back'].forEach(k => { st[k] = h('div', { class: 'pc-layer ' + k }); }); st.rock = svg('rock', 'pc-rock');
      st.keys = h('div', { class: 'pg-keys pc-keys' }, ABC.map((k, i) => { const b = h('button', { type: 'button', class: 'pg-key pdg-w pdg-w' + (i % 8 + 1), onpointerdown: e => { e.preventDefault(); key(k, b); } }, h('span', null, show(k))); return b; }));
      st.ask = S.asker(c, true, [S.small('Show word', giveUp)]); st.ask.tools.classList.add('row'); st.ear = st.ask.els[1]; st.next = S.button('Next', '#5BC763', 3, next); st.next.classList.add('n'); st.next.hidden = true;
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.river, st.water, st.back, st.stones, st.ding, st.rock, st.next, st.C.el, st.keys, st.ask.els, st.F.el, st.go.el, st.top)); HcAudio.open(false, HC_SOUNDS); c.onResize(layout); layout(); fetchAll();
    },
    start() { round(); c.loop(dt => { if (!st) return; tickJobs(dt); if (!st) return; st.ask.pop.frame(dt); st.go.frame(dt); if (st.carry && st.go.pos) Object.assign(st.F, { x: st.go.pos.x, y: st.go.pos.y - st.u * 1.2, r: Math.sin(st.F.t * 20) * 7 }); st.F.frame(dt); st.C.frame(dt); }); },
    destroy() { HcAudio.close(); c = null; st = null; }
  };
});

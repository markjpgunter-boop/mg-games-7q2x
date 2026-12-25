'use strict';
/* ===================== SPOTLIGHT, new look (25 Dec 2026; Mark: the children know the words a little, a part of the picture helps them remember) =====================
   Night. Go holds a big torch. It shines on a tricky bit of the picture first (a foot, a tail), the class guesses. More! (yellow) = something happens to the torch
   (js/pdg/night-jokes.js, MORE) and it shines on a better bit, then on the best one. js/pdg/spots.js finds the three places by itself.
   Answer (green) = the light goes on: the whole picture with the word (or the sentence) under it, and somebody is caught doing something silly (CAUGHT).
   Mark, 25 Dec, 18:39: better when it is automatic, or when a child does it, not so much the teacher. So: "Who moves the torch?"
     Go = the light moves by itself, slowly, round its place; after the last More! it goes for a walk over the whole picture.
     A child = it goes where the finger is (a little above it, so the hand isn't in the way) and stays there. More! = a bigger light. In the dark there are eyes: shine on them!
   A finger works in both. Nothing moves the class on by itself. Same id, Beam and Speed as js/games/spotlight.js, which the normal page still uses.
   The dark: four plain sheets round a square with a hole in it (T = how much bigger the square is than the hole). Only these move, so it stays smooth. */
PdgShow.remake('spotlight', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', lerp = (a, b, v) => a + (b - a) * v, soft = v => v * v * (3 - 2 * v), back = v => 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2);
  const NIGHT = '#1D1B52', T = 1.3, SIZE = { s: .8, m: 1, l: 1.3 }, PACE = { slow: 1, normal: 1.8 }, child = () => c.g.who === 'child', walks = () => !child() && c.g.look === 'walk', bits = () => !child() && !walks(), size = () => SIZE[c.g.beam] || 1, LAST = 2;

  /* ---------- the picture's place, the light's place ---------- */
  function layout() {
    const { W, H, su: u } = c.size(), m = u * .3, b = u * .13, strip = u * 1.6, colMin = u * 5.2; Object.assign(st, { W, H, u }); const q = Math.max(u * 3, Math.min(H - 2 * m - 2 * b - strip, W - colMin - 3 * m - 2 * b)), cw = q + 2 * b, ch = q + 2 * b + strip, col = Math.min(W - cw - 3 * m, u * 7.4), spare = Math.max(0, W - cw - col - 3 * m), cx = m + spare * .5, x0 = cx + cw + m + spare * .22;
    const at = (e, x, y, w, hh) => Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(hh) }); at(st.card, cx, (H - ch) / 2, cw, ch); at(st.view, 0, 0, q, q); st.word.style.height = px(strip); st.box = { x: cx + b, y: (H - ch) / 2 + b, q }; Object.assign(st, { x0, col, cx, cw });
    const bh = clamp(H * .17, u * 1.5, u * 1.8), b2 = H - m - bh, b1 = b2 - u * .35 - bh; at(st.moreBtn, x0, b1, col, bh); at(st.ansBtn, x0, b2, col, bh); at(st.nextBtn, x0, b2, col, bh); Object.assign(st, { b1, b2 }); st.ansBtn.style.fontSize = px(Math.min(u * 1.12, (col - u * 2.05) / 3.45));
    st.gh = Math.min(u * 3.5, b1 - m - u * 1.75); st.gx = x0 + col * .73; if (!st.gy || !st.tw.length) st.gy = floor(); const bw = Math.min(col, u * 6); at(st.bub, x0 + (col - bw) * .3, m, bw, Math.min(u * 1.65, b1 - st.gh - m - u * .2)); st.pop.fit();
    const ew = u * 1.1, E = [[x0 + col * .16, m + u * 2.5], [W - u * .85, b1 - st.gh + u * .2]]; if (spare * .5 > u * 1.6) E.push([cx / 2, H * .24], [cx / 2, H * .55], [cx / 2, H * .85]); if (W - x0 - col > u * 1.8) E.push([W - (W - x0 - col) / 2, H * .3], [W - (W - x0 - col) / 2, H * .68]); st.eyeAt = E; st.ew = ew; st.eyes.forEach(putEye);
    const R = st.rmax = Math.max(st.box.q * PdgSpots.R * 1.42 * 1.35 * size(), u * 2) * 1.05; st.hole.style.width = st.hole.style.height = px(2 * R * T); [st.up, st.dn, st.lf, st.rt].forEach(e => { e.style.width = px(W * 2.6); e.style.height = px(H * 2.6); });
    zoom(); fitWord();
    // the window changed in the middle: a joke stops, the light is where it should be; or the caught ones stand still in their new places
    if (st.lit && !st.nextBtn.hidden) { st.tw = []; st.extra.forEach(e => e.remove()); st.extra = []; scene(st.scene); }
    else if (st.spots && !st.lit && st.on) { ++st.token; wipe(); st.gy = floor(); if (bits()) set(place(st.spots[st.step])); else set({ x: clamp(st.b.x, 0, W), y: clamp(st.b.y, 0, H), r: big(st.step) }); eyes(); ready(); }
    draw();
  }
  const floor = () => (st.step >= LAST ? st.b2 : st.b1) + st.u * .06;
  /** The thing fills the card: white edges go (never a part of the picture). */
  function zoom() { const f = st.fit; if (!f || !st.pic) return; const [a, b, d, e] = f.box, z = f.zoom, k = (z - 1) / 2, tx = clamp((.5 - (a + d) / 2) * z, -k, k), ty = clamp((.5 - (b + e) / 2) * z, -k, k); Object.assign(st, { z, tx, ty }); Object.assign(st.pic.style, { width: z * 100 + '%', height: z * 100 + '%', left: (.5 - z / 2 + tx) * 100 + '%', top: (.5 - z / 2 + ty) * 100 + '%' }); }
  /** A place of js/pdg/spots.js in pixels on the stage. */
  const place = p => ({ x: st.box.x + st.box.q * (.5 + st.tx + (p.x - .5) * st.z), y: st.box.y + st.box.q * (.5 + st.ty + (p.y - .5) * st.z), r: st.box.q * PdgSpots.R * size() * p.k }), big = n => st.box.q * PdgSpots.R * size() * Math.pow(1.32, n);
  function fitWord() { const e = st.word.firstChild, w = st.word.clientWidth * .93, hh = st.u * 1.5; let f = st.u * 1.25; if (!w) return; e.style.maxWidth = px(w); e.style.fontSize = f + 'px'; for (let i = 0; i < 34 && (e.scrollWidth > w + 1 || e.offsetHeight > hh); i++) e.style.fontSize = (f *= .93) + 'px'; }

  /* ---------- the dark and the light ---------- */
  const HOLE = (() => { let d = 'M-130 -130H130V130H-130ZM', e = ''; const p = (a, r) => { const q = r * (1 + .012 * Math.sin(3 * a + 1) + .009 * Math.sin(7 * a)); return (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); }, ring = r => { let s = ''; for (let i = 0; i <= 72; i++) s += (i ? 'L' : '') + p(i / 72 * Math.PI * 2, r); return s + 'Z'; }; d += ring(100); e = 'M' + ring(100) + 'M' + ring(90); return '<svg viewBox="-130 -130 260 260"><path fill-rule="evenodd" fill="' + NIGHT + '" d="' + d + '"/><path fill-rule="evenodd" fill="' + NIGHT + '" opacity=".45" d="' + e + '"/></svg>'; })();
  const set = b => { Object.assign(st.b, { x: b.x, y: b.y }); if (b.r) st.b.r = b.r; };
  function light(on, quiet) { if (!st) return; st.on = !!on; if (on && !quiet) S.fx('lamp', .26, 1.15); }
  /** A four-cornered piece of light, from the glass of the torch to the circle (one flat sheet, bent into place). */
  function bend(e, P) { const [a, b, d, f] = P, dx1 = b[0] - d[0], dx2 = f[0] - d[0], sx = a[0] - b[0] + d[0] - f[0], dy1 = b[1] - d[1], dy2 = f[1] - d[1], sy = a[1] - b[1] + d[1] - f[1], q = dx1 * dy2 - dx2 * dy1 || 1e-6, g = (sx * dy2 - dx2 * sy) / q, k = (dx1 * sy - sx * dy1) / q, n = v => (v / 100).toFixed(7); e.style.transform = 'matrix3d(' + [n(b[0] - a[0] + g * b[0]), n(b[1] - a[1] + g * b[1]), 0, n(g), n(f[0] - a[0] + k * f[0]), n(f[1] - a[1] + k * f[1]), 0, n(k), 0, 0, 1, 0, a[0].toFixed(2), a[1].toFixed(2), 0, 1].join(',') + ')'; }
  function hand() { const f = st.face, hh = st.gh; return { x: st.gx + st.go.dx + f * hh * .43, y: st.gy + st.go.dy - hh * .5 }; }
  function draw() {
    if (!st || st.lit) return; const b = st.b, r = st.on ? Math.max(1, b.r) : 1, k = r / (st.rmax || 1), half = st.rmax * T, d = r * T - Math.min(5, r * .12), W = st.W * 2.6, H = st.H * 2.6, tr = (e, x, y) => { e.style.transform = 'translate(' + px(x) + ',' + px(y) + ')'; };
    st.hole.style.transform = 'translate(' + px(b.x - half) + ',' + px(b.y - half) + ') scale(' + k.toFixed(4) + ')'; st.hole.style.opacity = st.on ? 1 : 0; const n = st.on ? d : 0;
    tr(st.up, b.x - W / 2, b.y - n - H); tr(st.dn, b.x - W / 2, b.y + n); tr(st.lf, b.x - n - W, b.y - H / 2); tr(st.rt, b.x + n, b.y - H / 2);
    // Go and his torch
    if (!st.busy || !st.turned) { const f = b.x < st.gx - st.u * .3 ? -1 : b.x > st.gx + st.u * .3 ? 1 : st.face; st.face = f; } const G = st.go, q = G.spin * Math.PI / 180, hh = st.gh / 2; G.a.pose({ x: st.gx + G.dx - Math.sin(q) * hh, y: st.gy + G.dy + (Math.cos(q) - 1) * hh, h: st.gh, face: st.face }, G.r + G.spin + Math.sin(st.t * 2.2) * 1.2, G.leg);
    const P = hand(), D = st.tor, len = st.u * 3.1, z = len / 520 * D.k * D.fat, dist = Math.hypot(b.x - P.x, b.y - P.y), an = Math.atan2(b.y - P.y, b.x - P.x) * 180 / Math.PI + D.r; st.torch.style.transform = 'translate(' + px(P.x) + ',' + px(P.y) + ') rotate(' + (an + 180).toFixed(1) + 'deg) scale(' + (D.k * (.5 + .5 * D.fat)).toFixed(3) + ',' + (D.k * D.fat * (Math.abs(an) > 90 ? 1 : -1)).toFixed(3) + ')';
    const ux = Math.cos(an * Math.PI / 180), uy = Math.sin(an * Math.PI / 180), g = 400 * len / 520 * D.k * (.5 + .5 * D.fat), w0 = 88 * z, w1 = r * .62, far = dist - r * .82, show = st.on && Math.abs(D.r) < 3 && far > g + st.u * .3; st.cone.style.visibility = show ? '' : 'hidden';
    if (show) bend(st.cone, [[P.x + ux * g - uy * w0, P.y + uy * g + ux * w0], [P.x + ux * far - uy * w1, P.y + uy * far + ux * w1], [P.x + ux * far + uy * w1, P.y + uy * far - ux * w1], [P.x + ux * g + uy * w0, P.y + uy * g - ux * w0]]);
    st.eyes.forEach(e => { const a = Math.atan2(b.y - e.y, b.x - e.x), s = st.on ? 1 : 0; e.el.style.setProperty('--lx', (Math.cos(a) * 26 * s).toFixed(0) + '%'); e.el.style.setProperty('--ly', (Math.sin(a) * 26 * s).toFixed(0) + '%'); if (st.on && !e.found && !st.busy && Math.hypot(b.x - e.x, b.y - e.y) < r * .85) found(e); });
  }

  /* ---------- moving things: tw = a list of small movements, all forgotten when the word changes or the light goes on ---------- */
  const tw = (s, fn, cb) => { const my = st.token; st.tw.push({ t: 0, s, fn, cb, on: () => st && st.token === my }); };
  const later = (fn, s) => { const my = st.token; c.later(() => { if (st && st.token === my) fn(); }, s * 1000); };
  /** Somebody: names = his pictures (the first one can be seen). under = he stands in the dark, so only the light shows him. */
  function act(names, hh, ar, under) {
    const e = h('div', { class: 'pg-act', style: 'width:' + px(hh * ar) + ';height:' + px(hh) }, names.map(n => /\.svg$/.test(n) ? h('img', { src: 'pics/pdg/' + n, alt: '', draggable: 'false' }) : S.img(n))); [...e.children].forEach((k, i) => { if (i) k.style.visibility = 'hidden'; }); (under ? st.under : st.fly).append(e); st.extra.push(e);
    return { el: e, w: hh * ar, h: hh, bye: () => e.remove(), pic: i => [...e.children].forEach((k, j) => { k.style.visibility = j === i ? '' : 'hidden'; }), add: (n, cls) => e.append(h('img', { src: 'pics/pdg/' + n, class: cls, alt: '' })), at: (x, y, r, sx, sy) => { e.style.transform = 'translate(' + px(x - hh * ar / 2) + ',' + px(y - hh) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (sx == null ? 1 : sx).toFixed(3) + ',' + (sy == null ? 1 : sy).toFixed(3) + ')'; } };
  }
  /** A new one each time: all of them have a turn before one comes back. ok = which ones fit now. */
  function pick(bag, list, ok) { const b = st.bags, fits = k => !ok || ok(list[k], k); let l = b[bag] || (b[bag] = []); if (!l.some(fits)) { l = b[bag] = l.concat(shuffle(Object.keys(list).filter(k => !l.includes(k)))); } let i = l.findIndex(k => fits(k) && k !== b[bag + '!']); if (i < 0) i = l.findIndex(fits); return b[bag + '!'] = l.splice(i, 1)[0]; }
  const say = s => st.pop.say(s);
  const glide = (to, s, ease, cb) => { const a = Object.assign({}, st.b); tw(s, v => { const e = (ease || soft)(v); set({ x: lerp(a.x, to.x, e), y: lerp(a.y, to.y, e), r: lerp(a.r, to.r, e) }); }, () => { set(to); if (cb) cb(); }); };
  const squash = () => tw(.3, v => { st.go.dy = -Math.abs(Math.sin(v * Math.PI * 2)) * st.u * .16 * (1 - v); }, () => { st.go.dy = 0; });
  /** A place in the dark next to the picture, for somebody the light finds by mistake: white behind him, and nobody else there (until shut()). */
  function nook() { const r = st.u * 1.45, x = st.x0 + Math.max(r * .72, st.col * .2), y = st.u * 1.85, e = h('div', { class: 'sp-patch', style: 'left:' + px(x - r) + ';top:' + px(y - r) + ';width:' + px(2 * r) + ';height:' + px(2 * r) }), near = st.eyes.filter(k => !k.found && Math.hypot(k.x - x, k.y - y) < r * 1.9); near.forEach(k => { k.el.hidden = k.a.el.hidden = true; }); st.under.append(e); st.extra.push(e); return { x, y, r, shut: () => { e.remove(); near.forEach(k => { k.el.hidden = k.a.el.hidden = false; }); } }; }
  const KIT = { S, tw, later, act, pick: (b, l) => pick(b, l), say, light, set, glide, squash, hand, fx: (n, v, r) => S.fx(n, v, r), tail: () => { const P = hand(); return { x: P.x - st.face * st.u * .9, y: P.y + st.u * .1 }; }, foot: () => st.gy, nook, get b() { return st.b; }, get go() { return st.go; }, get tor() { return st.tor; }, get u() { return st.u; }, get W() { return st.W; }, get H() { return st.H; } };

  /* ---------- eyes in the dark (js: who is behind them; the light on them = he jumps and is gone) ---------- */
  const WHO = [['red', 2], ['cyclops', 1], ['three', 3], ['bigeye', 1], ['kidney', 1], ['lolly', 2], ['shaggy', 2], ['sun', 2], ['teeth', 2], ['pear', 1], ['runner', 2], ['plank', 2]];
  function putEye(e) { const p = st.eyeAt[e.i % st.eyeAt.length]; e.x = p[0]; e.y = p[1]; Object.assign(e.el.style, { left: px(p[0]), top: px(p[1]) }); if (e.a && !e.found) e.a.at(e.x, e.y + e.a.h * .62, 0); }
  function eyes() {
    st.eyes.forEach(e => e.el.remove()); st.eyes = []; const n = Math.min(st.eyeAt.length, st.eyeAt.length > 3 ? 3 : 2); shuffle(st.eyeAt.map((_, i) => i)).slice(0, n).forEach(i => { if (!st.whos.length) st.whos = shuffle(WHO.slice()); const [w, k] = st.whos.pop(), el = h('div', { class: 'sp-eyes', style: '--d:' + (-Math.random() * 5).toFixed(1) + 's' }, Array.from({ length: k }, () => h('i', null, h('b')))), e = { i, el, found: false }; st.dark.append(el); e.a = act(['cast/' + w], st.u * 1.9, PDG_WIDE[w] || 1, true); st.eyes.push(e); putEye(e); });
  }
  function found(e) { e.found = true; e.el.remove(); S.fx(['squeak', 'boing', 'tickle', 'hop'][rnd(4)], .26); const y = e.y + e.a.h * .62; tw(.45, v => e.a.at(e.x, y - Math.abs(Math.sin(v * Math.PI * 2)) * st.u * .35, Math.sin(v * 20) * 6), () => { S.fx('zip', .2); tw(.35, v => e.a.at(e.x, y + v * v * st.u * 3.4, 0, 1, 1 + .2 * v), e.a.bye); }); }

  /* ---------- a round ---------- */
  const PEOPLE = /(^|\s)(acrobat|artist|astronaut|aunt|baby|baker|boy|brother|builder|driver|chef|cleaner|clown|cousin|dancer|director|doctor|farmer|father|firefighter|friend|girl|grandfather|grandmother|carrier|king|man|mother|nurse|officer|person|pilot|pirate|player|prince|princess|queen|reporter|secretary|singer|sister|soldier|superhero|teacher|uncle|vet|witch|woman)$/i;
  const text = it => c.g.text === 'sentence' ? PdgSay.it(norm(it.word), it.group) : c.word(it);
  function ask() { const k = PdgSay.kind(norm(st.it.word), st.it.group); return k === 'many' ? 'What are they?' : k === 'one' && PEOPLE.test(norm(st.it.word)) ? 'Who is it?' : ['one', 'some', 'the', 'done'].includes(k) ? 'What is it?' : 'What can you see?'; }
  const wipe = () => { st.extra.forEach(e => e.remove()); st.extra = []; st.tw = []; Object.assign(st.go, { dx: 0, dy: 0, r: 0, spin: 0, leg: 0 }); Object.assign(st.tor, { r: 0, k: 1, fat: 1 }); };
  async function next() {
    if (!st) return; if (st.i >= c.items.length) return c.finish(); wipe(); const my = ++st.token, it = c.items[st.i]; Object.assign(st, { it, step: 0, busy: true, lit: false, on: false, drag: null, want: null, spots: null, scene: null, mid: null, goal: null, rest: 0, face: -1 }); c.progress(st.i + 1, c.items.length); st.gy = floor();
    st.root.classList.remove('lit'); st.card.classList.remove('lit'); st.nextBtn.hidden = true; st.hint.hidden = true; S.fx('back', .2, .8); set({ x: st.x0 + st.col * .3, y: st.b1 }); say(''); buttons(); st.view.replaceChildren(); st.word.firstChild.textContent = ''; eyes(); draw();
    PdgSpots.soon(it); const f = await PdgSpots.of(it, size()); if (!st || st.token !== my) return; st.fit = f || { spots: [.25, .5, .4].map((y, i) => ({ x: .5, y, k: PdgSpots.BIG[i] })), box: [0, 0, 1, 1], zoom: 1, b: null }; st.spots = st.fit.spots;
    st.pic = h('div', { class: 'sp-pic' }, it.image ? h('img', { src: it.image, alt: '', draggable: 'false' }) : pic(it, 'pfill')); st.view.replaceChildren(st.pic); zoom(); [1, 2].forEach(n => { const o = c.items[st.i + n]; if (o) later(() => PdgSpots.soon(o), .8 + n * .4); });
    later(() => {
      if (child()) { st.busy = false; st.hint.hidden = false; Object.assign(st.hint.style, { left: px(st.box.x + st.box.q * .5), top: px(st.box.y + st.box.q * .56) }); set({ x: st.b.x, y: st.b.y, r: big(0) }); say('Touch!'); buttons(); return; }
      const p = place(st.spots[0]); set({ x: p.x, y: p.y, r: p.r * .3 }); light(1); glide(p, .28, back, () => ready());
    }, .4);
  }
  function ready() { st.busy = false; st.mid = Object.assign({}, st.b); st.since = 0; st.goal = null; say(ask()); buttons(); if (st.step >= LAST) drop(); }
  /** More! has gone, so Go comes down onto the Answer button. */
  function drop() { const y = st.gy, to = floor(); if (Math.abs(y - to) < 2) return; later(() => tw(.34, v => { st.gy = lerp(y, to, v * v); }, () => { st.gy = to; S.fx('bounce', .2); squash(); }), .12); }
  function buttons() { const off = st.busy || st.lit, idle = child() && !st.on; st.moreBtn.hidden = st.lit || st.step >= LAST; st.ansBtn.hidden = st.lit; st.moreBtn.classList.toggle('off', off || idle); st.ansBtn.classList.toggle('off', !st.spots || st.lit); }
  function more() {
    if (!st || st.busy || st.lit || st.step >= LAST || !st.on) return; Sfx.unlock(); st.busy = true; st.drag = null; st.step++; const st2 = st.step, to = bits() ? place(st.spots[st2]) : { x: st.b.x, y: st.b.y, r: big(st2) }; say(''); buttons(); const k = pick('more', PdgNight.MORE, m => bits() ? !m.big || st2 === LAST : m.still); PdgNight.MORE[k].play(KIT, to, ready);
  }
  function answer() {
    if (!st || st.lit || !st.spots) return; Sfx.unlock(); const first = !st.step, my = ++st.token, it = st.it; wipe(); st.busy = true; st.lit = true; st.drag = null; st.i++; if (st.i >= c.items.length) c.stopClock(); say(''); st.hint.hidden = true;
    S.bell(.2); S.fx('lamp', .3, .9); S.friend(st.ansBtn.querySelector('img')); c.record(it, true, first ? 'first look' : ''); const on = () => st && st.token === my, w = text(it); st.word.firstChild.textContent = caseWord(w); fitWord(); st.eyes.forEach(e => e.el.remove()); st.eyes = [];
    const K = scene(), show = v => st.root.classList.toggle('lit', v); show(true); c.later(() => { if (on()) show(false); }, 80); c.later(() => { if (!on()) return; show(true); st.card.classList.add('lit'); buttons(); st.nextBtn.querySelector('span').textContent = st.i >= c.items.length ? 'Finish' : 'Next'; st.nextBtn.hidden = false; st.nextBtn.classList.remove('in'); void st.nextBtn.offsetWidth; st.nextBtn.classList.add('in'); PdgNight.CAUGHT[st.scene].play(K); }, 170);
    c.later(() => { if (on()) c.say(it); }, S.AFTER + 180);
  }
  /** Who is caught this time: he already stands there when the light goes on. */
  function scene(key) {
    const u = st.u, m = u * .3, K = Object.create(KIT), wide = Math.min(st.W - st.x0 - m, u * 8.6); Object.assign(K, { x: st.x0 + (st.col + Math.max(0, wide - st.col) * .4) / 2, w: Math.min(wide, st.col + u * 1), f: st.b2 - u * .16, h: st.b2 - u * .16 - m * .5 }); if (K.x + K.w / 2 > st.W - m * .4) K.w = (st.W - m * .4 - K.x) * 2; K.act = (n, hh, ar) => act(n, hh, ar, true);
    K.bar = (x, y, w) => { const e = h('div', { class: 'sp-bar', style: 'left:' + px(x - w / 2) + ';top:' + px(y) + ';width:' + px(w) }); st.under.append(e); st.extra.push(e); };
    K.string = () => { const e = h('div', { class: 'sp-rope' }); st.under.append(e); st.extra.push(e); return (x0, y0, x, y) => { if (x == null) { e.remove(); return; } const L = Math.hypot(x - x0, y - y0); e.style.height = px(L); e.style.transform = 'translate(' + px(x0) + ',' + px(y0) + ') rotate(' + (Math.atan2(x0 - x, y - y0) * 57.3).toFixed(2) + 'deg)'; }; };
    K.shout = (s, x, y) => { const e = h('div', { class: 'pg-bub sp-shout in' }, h('span', null, s)); e.style.left = px(x); e.style.top = px(y); st.fly.append(e); st.extra.push(e); c.later(() => e.remove(), 900); };
    st.scene = key || pick('caught', PdgNight.CAUGHT); PdgNight.CAUGHT[st.scene].set(K); return K;
  }
  const again = () => { if (st && st.lit) c.say(st.it); };

  /* ---------- a finger moves the light ---------- */
  function down(e) {
    if (!st || e.target.closest('button')) return; if (st.lit) { if (e.target.closest('.sp-card')) again(); return; } if (st.busy || !st.spots) return; Sfx.unlock(); st.drag = e.pointerId; try { st.root.setPointerCapture(e.pointerId); } catch (x) { /* a test tap */ } e.preventDefault(); finger(e);
    if (!st.on) { set({ x: st.want.x, y: st.want.y, r: big(0) * .3 }); light(1); st.hint.hidden = true; const my = st.token; tw(.26, v => { if (st.token === my && !st.busy) st.b.r = lerp(big(0) * .3, big(st.step), back(v)); }); say(ask()); buttons(); }
  }
  /** The light is a little higher than the finger, except near the bottom of the picture (else he couldn't get there). */
  function finger(e) { const r = st.root.getBoundingClientRect(), x = (e.clientX - r.left) * st.W / r.width, y = (e.clientY - r.top) * st.H / r.height, up = e.pointerType === 'touch' ? st.b.r * .55 * clamp((st.box.y + st.box.q - y) / (st.b.r * 1.6), 0, 1) : 0; st.want = { x: clamp(x, 0, st.W), y: clamp(y - up, 0, st.H) }; }
  const slide = e => { if (st && st.drag === e.pointerId) finger(e); }, lift = e => { if (st && st.drag === e.pointerId) { st.drag = null; st.mid = { x: st.want.x, y: st.want.y, r: st.b.r }; st.rest = 1.4; st.since = 0; st.goal = null; } };
  /** The light moves by itself: slowly round its place, or (walk) from one part of the picture to another. */
  function wander(dt) {
    if (st.rest > 0) { st.rest -= dt; return; } st.since += dt; const p = PACE[c.g.speed] || 1, b = st.b, q = st.box.q;
    if (walks() || (st.step >= LAST && st.since > 4)) { if (!st.fit.b) return; if (!st.goal) { const g = place(Object.assign(PdgSpots.anywhere(st.fit.b, { x: (b.x - st.box.x) / q, y: (b.y - st.box.y) / q }), { k: 1 })); st.goal = g; st.vx = st.vx || 0; st.vy = st.vy || 0; } const dx = st.goal.x - b.x, dy = st.goal.y - b.y, d = Math.hypot(dx, dy); if (d < q * .04) { st.goal = null; return; } const v = q * .085 * p, k = Math.min(1, dt * 1.6); st.vx += (dx / d * v - st.vx) * k; st.vy += (dy / d * v - st.vy) * k; b.x += st.vx * dt; b.y += st.vy * dt; return; }
    const m = st.mid, a = b.r * .2 * Math.min(1, st.since / 2), t = st.since * .7 * p; b.x = m.x + Math.sin(t) * a; b.y = m.y + Math.sin(t * .73) * a * .8; st.vx = st.vy = 0;
  }

  return {
    needs: 0,
    blurb: 'Night! Go’s torch shines on a tricky bit of the picture. What is it? More! = a better bit. Answer = the light goes on. Or a child moves the torch, and the class says where: Up! Down! Stop!',
    options: [
      { key: 'who', label: 'Who moves the torch?', choices: [['go', 'Go'], ['child', 'A child']], def: 'go' },
      { key: 'text', label: 'Under the picture', choices: [['word', 'Word'], ['sentence', 'Sentence']], def: 'word' },
      { key: 'look', label: 'The torch shines', choices: [['bit', 'On a tricky bit first'], ['walk', 'Here and there, all the time']], def: 'bit', show: go => go.who !== 'child' },
      { key: 'beam', label: 'Light', choices: [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], def: 'm' },
      { key: 'speed', label: 'Speed', choices: [['slow', 'Slow'], ['normal', 'Normal']], def: 'slow', show: go => go.who !== 'child' }
    ],
    init(ctx) {
      c = ctx; const div = (cls, ...k) => h('div', { class: cls }, ...k); st = { i: 0, token: 0, t: 0, tw: [], extra: [], bags: {}, eyes: [], whos: [], eyeAt: [], b: { x: 0, y: 0, r: 50 }, go: { a: S.go(), dx: 0, dy: 0, r: 0, spin: 0, leg: 0 }, tor: { r: 0, k: 1, fat: 1 }, face: -1, step: 0, busy: true, lit: false, on: false, z: 1, tx: 0, ty: 0, pop: S.host() };
      st.bub = st.pop.bub; st.view = div('sp-view'); st.word = div('pg-bword', h('span')); st.card = div('pg-bbox sp-card pdg-w pdg-w4', div('pg-bin', st.view, st.word), c.canSpeak && S.speaker(e => { e.stopPropagation(); again(); })); st.card.style.setProperty('--c', '#6BA2FF');
      [st.up, st.dn, st.lf, st.rt] = [0, 1, 2, 3].map(() => { const e = div('sp-sheet'); e.style.background = NIGHT; return e; }); st.hole = div('sp-hole'); st.hole.innerHTML = HOLE; st.cone = div('sp-cone'); st.dark = div('sp-dark', st.up, st.dn, st.lf, st.rt, st.hole, st.cone);
      st.torch = h('img', { class: 'sp-torch', src: 'pics/pdg/torch/torch.svg', alt: '', draggable: 'false' }); st.hint = h('img', { class: 'sp-hint', src: 'pics/pdg/magic/hand.svg', alt: '', draggable: 'false', hidden: true }); st.under = div('sp-under'); st.fly = div('pg-fly sp-fly');
      st.moreBtn = S.button('More!', '#FFD430', 5, more); st.ansBtn = S.button('Answer', '#5BC763', 1, answer, 'ding'); st.nextBtn = S.button('Next', '#5BC763', 3, () => { if (st && st.lit) next(); }); st.moreBtn.classList.add('n'); st.nextBtn.classList.add('n'); st.nextBtn.hidden = true;
      st.root = div('pg-root sp-root', st.card, st.under, st.dark, st.go.a.el, st.torch, st.hint, st.moreBtn, st.ansBtn, st.nextBtn, st.fly, st.bub); [['pointerdown', down], ['pointermove', slide], ['pointerup', lift], ['pointercancel', lift]].forEach(([n, f]) => st.root.addEventListener(n, f)); c.stage.append(st.root); c.onResize(layout); layout();
    },
    start() {
      next();
      c.loop(dt => {
        if (!st) return; st.t += dt; if (st.tw.length) { const now = st.tw; st.tw = []; now.forEach(w => { if (!st || !w.on()) return; w.t += dt; const v = Math.min(1, w.t / w.s); w.fn(v); if (v < 1) { if (st) st.tw.push(w); } else if (w.cb) w.cb(); }); } if (!st || st.lit) return;
        if (st.on && !st.busy) { if (st.drag != null && st.want) { const k = 1 - Math.exp(-dt * 20); st.b.x += (st.want.x - st.b.x) * k; st.b.y += (st.want.y - st.b.y) * k; } else if (!child()) wander(dt); } draw();
      });
    },
    destroy() { c = null; st = null; }
  };
});

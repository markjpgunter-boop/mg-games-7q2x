'use strict';
/* ===================== SHADOW MATCH, new look (25 Dec 2026; Mark chose A "a bit at a time" with B "two at once" as a choice) =====================
   A white sheet hangs on a rail with a lamp behind it. Behind the sheet: the real picture. On the sheet: its shadow (js/pdg/shadows.js), a bit at a time:
   0. a peek from an edge (PEEKS), 1. the whole shadow, but something is wrong with it (TRICKS: too thin, upside down, too small, too big, or Zonk sleeps on it),
   2. big and still. More! (yellow) = the next step; the class guesses every time. Answer (green) = the sheet goes in one of eight ways (EXITS) and the picture
   is there, on exactly the same spot, with the word (or the sentence: js/pdg/sentences.js) under it.
   "Two at once": two shadows melted into one strange animal. More! = two friends pull them apart. Answer = both pictures.
   Now and then somebody else's shadow is there first (FAKES). Everybody behind the sheet is a black shadow, everybody in front of it is in colour.
   Nothing starts by itself. Same id and "Answers" as js/games/shadow-match.js, which the normal page still uses. */
PdgShow.remake('shadow', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', lerp = (a, b, e) => a + (b - a) * e, soft = v => v * v * (3 - 2 * v), out = v => 1 - (1 - v) * (1 - v), back = v => 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2);
  const HOME = { x: 0, y: 0, r: 0, sx: 1, sy: 1 }, two = () => String(c.g.shadows) === '2', sentence = () => c.g.text === 'sentence';
  const last = () => two() || c.g.look === 'all' ? (two() ? 1 : 0) : 2;   // how many times More! can be pressed

  /* ---------- the sheet and the rail: drawn here in the right size, wobbly line, colour that slips ---------- */
  function cloth(w, hh, u) {
    const a = u * .05, P = [], n = 14, wav = (t, s) => Math.sin(t * 9.4 + s) * a + Math.sin(t * 23 + s * 2.3) * a * .5;
    for (let i = 0; i <= n; i++) P.push([w * i / n, u * .07 + Math.abs(Math.sin(i / n * Math.PI * 3)) * u * .1]);
    for (let i = 1; i < n; i++) P.push([w + wav(i / n, 1), hh * i / n]);
    for (let i = 0; i <= n; i++) P.push([w * (1 - i / n), hh - u * .1 + Math.sin(i / n * Math.PI * 7 + .6) * u * .09]);
    for (let i = 1; i < n; i++) P.push([wav(i / n, 4), hh * (1 - i / n)]);
    const mid = (p, q) => ((p[0] + q[0]) / 2).toFixed(1) + ' ' + ((p[1] + q[1]) / 2).toFixed(1); return 'M' + mid(P[P.length - 1], P[0]) + P.map((p, i) => 'Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + mid(p, P[(i + 1) % P.length])).join('') + 'Z';
  }
  const blob = (x, y, rx, ry) => { const f = v => v.toFixed(1); return 'M' + f(x - rx) + ' ' + f(y + ry * .06) + 'C' + f(x - rx * 1.03) + ' ' + f(y - ry * .62) + ' ' + f(x - rx * .5) + ' ' + f(y - ry * 1.04) + ' ' + f(x + rx * .06) + ' ' + f(y - ry) + 'C' + f(x + rx * .6) + ' ' + f(y - ry * .97) + ' ' + f(x + rx * 1.04) + ' ' + f(y - ry * .5) + ' ' + f(x + rx) + ' ' + f(y + ry * .04) + 'C' + f(x + rx * .98) + ' ' + f(y + ry * .6) + ' ' + f(x + rx * .52) + ' ' + f(y + ry * 1.02) + ' ' + f(x - rx * .04) + ' ' + f(y + ry) + 'C' + f(x - rx * .58) + ' ' + f(y + ry * .99) + ' ' + f(x - rx * .98) + ' ' + f(y + ry * .56) + ' ' + f(x - rx) + ' ' + f(y + ry * .06) + 'Z'; };
  function drawSheet() {
    const { sw, shh, u } = st, d = cloth(sw, shh, u), box = 'viewBox="0 0 ' + sw.toFixed(1) + ' ' + shh.toFixed(1) + '"';
    st.back.innerHTML = '<svg ' + box + '><path d="' + d + '" fill="#fff"/></svg><svg class="shw-light" ' + box + '><path d="' + blob(sw * .5 + u * .1, shh * .5 + u * .08, sw * .465, shh * .455) + '" fill="#FFF1A8"/></svg>'; st.clip.style.webkitClipPath = st.clip.style.clipPath = "path('" + d + "')";
    st.line.innerHTML = '<svg ' + box + '><path d="' + d + '" fill="none" stroke="#000" stroke-width="' + u * .13 + '" stroke-linejoin="round"/></svg>';
    const W = sw + u * .7, H = u * .3, k = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="' + u * .24 + '"', y = u * .26; st.rail.setAttribute('viewBox', '0 0 ' + W + ' ' + u * .52);
    const bar = 'M' + u * .3 + ' ' + (y - H * .3) + 'Q' + W * .4 + ' ' + (y - H * .48) + ' ' + (W - u * .3) + ' ' + (y - H * .26) + 'V' + (y + H * .34) + 'Q' + W * .6 + ' ' + (y + H * .2) + ' ' + u * .3 + ' ' + (y + H * .36) + 'Z';
    st.rail.innerHTML = '<path d="' + bar + '" fill="#fff"/><path d="' + bar + '" fill="#FF9130" transform="translate(' + u * .06 + ' ' + u * .05 + ')"/><path d="' + bar + '" fill="none" stroke="#000" stroke-width="' + u * .1 + '" stroke-linejoin="round"/>' + [u * .26, W - u * .26].map(x => k(x, y) + ' fill="#fff"/>' + k(x + u * .04, y + u * .04) + ' fill="#FF9130"/>' + k(x, y) + ' fill="none" stroke="#000" stroke-width="' + u * .1 + '"/>').join('');
    st.pegs.forEach((p, i) => { const w = u * .3; Object.assign(p.style, { left: px(st.sx + sw * [.06, .345, .655, .94][i] - w / 2), top: px(st.sy - u * .3), width: px(w), height: px(u * .72) }); });
  }
  const PEG = '<svg viewBox="0 0 60 144"><path d="M12 8Q30 2 48 9L45 134Q30 140 15 133Z" fill="#fff"/><path d="M12 8Q30 2 48 9L45 134Q30 140 15 133Z" fill="#6BA2FF" transform="translate(6 5)"/><path d="M12 8Q30 2 48 9L45 134Q30 140 15 133ZM13 52L47 50" fill="none" stroke="#000" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></svg>';

  /* ---------- where everything stands ---------- */
  function layout() {
    const { W, H, su: u } = c.size(), n = two() ? 2 : 1, colMin = n === 2 ? u * 4.7 : u * 5, top = u * .52, fs = Math.min(H - u * 1.22, W - colMin - u * 2); Object.assign(st, { u, W, H });
    const free = W - colMin - u * 1.5; st.sw = n === 2 ? Math.min(free, (H - top) * 1.55) : Math.min(free, fs * 1.2 + u * .5); st.sx = u * .5; st.sy = top; st.shh = H - top - u * .2; st.sw = Math.max(st.sw, fs + u * .5);
    const col = Math.min(W - st.sw - u * 1.5, u * 6.4), spare = Math.max(0, W - st.sw - col - u * 1.5); st.sx += spare * .4; const x0 = st.sx + st.sw + u * .55 + spare * .2, xr = x0 + col; Object.assign(st, { x0, col });
    const at = (e, x, y, w, hh) => Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(hh) }); at(st.sheet, st.sx, st.sy, st.sw, st.shh); at(st.rail, st.sx - u * .35, st.sy - u * .3, st.sw + u * .7, u * .52); drawSheet();
    // the cards behind the sheet: one big square, or two next to each other (and the sentence under them)
    const line = n === 2 && sentence(), room = st.shh - u * .66, y0 = st.sy + u * .3; if (n === 1) at(st.cards[0].el, st.sx + (st.sw - fs) / 2, y0, fs, Math.min(room, fs));
    else { const gap = u * .3, cw = Math.min((st.sw - u * .56 - gap) / 2, room - u * (line ? 1.75 : 1.5)), ch = line ? cw : cw + u * 1.5, y = y0 + Math.max(0, room - ch - (line ? u * 1.75 : 0)) / 2, x = st.sx + (st.sw - cw * 2 - gap) / 2; st.cards.forEach((k, i) => at(k.el, x + i * (cw + gap), y, cw, ch)); at(st.long, x, y + cw + u * .25, cw * 2 + gap, u * 1.5); }
    st.cards.forEach(k => { const e = k.el, w = parseFloat(e.style.width), hh = n === 2 ? w : parseFloat(e.style.height), b = u * .13, q = (Math.min(w, hh) - 2 * b) * .94; k.q = q; k.x = parseFloat(e.style.left) + w / 2 - st.sx; k.y = parseFloat(e.style.top) + hh / 2 - st.sy; k.x0 = (w - 2 * b - q) / 2; at(k.view, k.x0, (hh - 2 * b - q) / 2, q, q); k.view.style.setProperty('--up', n === 2 ? 1 : ((hh - 2 * b - u * 1.75) / (hh - 2 * b)).toFixed(3)); });
    st.parts.forEach(home); st.parts.forEach(home); st.parts.forEach(put); fitWords();
    const bh = clamp(H * .17, u * 1.5, u * 1.8), b2 = H - u * .45 - bh, b1 = b2 - u * .4 - bh, choose = !!+c.g.choices, ph = choose ? 0 : Math.min(u * 3.4, b1 - u * 2.2, col * .62), btn = (e, y, hh) => at(e, x0, y, col, hh);
    btn(st.moreBtn, choose || !last() ? b2 : b1, bh); btn(st.ansBtn, b2, bh); btn(st.nextBtn, b1, b2 + bh - b1); const cy = u * .35, foot = !last() ? H - u * .45 : b2 - u * .45; at(st.opts, x0, cy, col, foot - cy);
    if (!choose) { const f = last() ? b1 : b2; st.pop.at(xr - ph * .87, f + u * .02, ph); at(st.pop.bub, x0, u * .35, col, Math.min(f - ph - u * .65, u * 1.9)); st.pop.fit(); } st.pop.el.hidden = choose; if (choose) st.pop.bub.hidden = true;
    st.opts.querySelectorAll('span').forEach(e => { let f = u * .78; const b = e.parentNode; e.style.fontSize = f + 'px'; for (let i = 0; i < 26 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > b.clientHeight * .86); i++) e.style.fontSize = (f *= .93) + 'px'; });
  }
  function fitTo(e, f, w, hh) { e.style.fontSize = f + 'px'; for (let i = 0; i < 34 && (e.scrollWidth > w + 1 || e.offsetHeight > hh); i++) e.style.fontSize = (f *= .93) + 'px'; }
  function fitWords() { const u = st.u; st.cards.forEach(k => { const b = k.word, w = b.clientWidth; if (w) fitTo(b.firstChild, u * (two() ? .95 : 1.25), w, u * (two() ? 1.35 : 1.62)); }); if (!st.long.hidden && st.long.clientWidth) fitTo(st.long.firstChild, u * .95, st.long.clientWidth * .94, u * 1.2); }
  /** Where a shadow is when it is right: exactly over its picture. A small shadow gets bigger (the picture behind it too): z. B = its box on the sheet, in pixels. */
  function home(p) {
    const k = st.cards[p.i], [a, b, d, e] = p.s.box, z = clamp(.95 / Math.max(d - a, e - b), 1, 1.5), m = (z - 1) / 2, tx = clamp((.5 - (a + d) / 2) * z, -m, m), ty = clamp((.5 - (b + e) / 2) * z, -m, m), q = k.q * z, L = k.x + tx * k.q - q / 2, T = k.y + ty * k.q - q / 2;
    p.B = { x0: L + a * q, y0: T + b * q, x1: L + d * q, y1: T + e * q }; p.B.w = p.B.x1 - p.B.x0; p.B.h = p.B.y1 - p.B.y0; p.B.x = (p.B.x0 + p.B.x1) / 2; p.B.y = (p.B.y0 + p.B.y1) / 2;
    Object.assign(p.el.style, { left: px(L), top: px(T), width: px(q), height: px(q), transformOrigin: (a + d) * 50 + '% ' + (b + e) * 50 + '%' }); if (p.pic) Object.assign(p.pic.style, { width: z * 100 + '%', height: z * 100 + '%', left: ((1 - z) / 2 + tx) * 100 + '%', top: ((1 - z) / 2 + ty) * 100 + '%' });
    if (p.want) p.now = Object.assign({}, p.want(p));
  }
  const put = p => { const s = p.now; p.el.style.transform = 'translate(' + px(s.x) + ',' + px(s.y) + ') rotate(' + s.r.toFixed(1) + 'deg) scale(' + s.sx.toFixed(3) + ',' + s.sy.toFixed(3) + ')'; };

  /* ---------- moving things: tw = a list of small movements, all forgotten when the word changes ---------- */
  const tween = (s, fn, cb) => { const my = st.token; st.tw.push({ t: 0, s, fn, cb, on: () => st && st.token === my }); };
  const later = (fn, s) => { const my = st.token; c.later(() => { if (st && st.token === my) fn(); }, s * 1000); };
  /** Shadow p goes to the state that want(p) gives (it keeps this when the window changes). ease = how; more(v) = something extra on the way. */
  function move(p, want, s, ease, cb, more) { const a = Object.assign({}, p.now), b = Object.assign({}, HOME, want(p)); p.want = null; tween(s, v => { const e = (ease || soft)(v); for (const k of ['x', 'y', 'r', 'sx', 'sy']) p.now[k] = lerp(a[k], b[k], e); if (more) more(p.now, v); put(p); }, () => { p.now = b; p.now.r %= 360; p.want = q => Object.assign({}, HOME, want(q)); put(p); if (cb) cb(); }); }
  /** Somebody behind the sheet: a black shadow. x = his middle, y = his feet (pixels on the sheet), h = how tall, face = 1 or -1, r = how far he leans. */
  function shade(name, hh) { const im = S.img(name), a = { el: h('div', { class: 'shw-who' }, im), x: 0, y: 0, h: hh, r: 0, face: 1, sy: 1, ar: 1 }; const wide = PDG_WIDE[name.split('/').pop()] || 1; a.put = () => { const w = a.h * wide; a.w = w; Object.assign(a.el.style, { width: px(w), height: px(a.h), transform: 'translate(' + px(a.x - w / 2) + ',' + px(a.y - a.h) + ') rotate(' + a.r.toFixed(1) + 'deg) scale(' + a.face + ',' + a.sy + ')' }); }; a.bye = () => a.el.remove(); st.clip.append(a.el); st.extra.push(a.el); return a; }
  /** Somebody in front of the sheet, in colour (pixels on the stage). */
  function actor(names, hh, ar) { const e = h('div', { class: 'pg-act', style: 'width:' + px(hh * ar) + ';height:' + px(hh) }, names.map(n => S.img(n))); [...e.children].forEach((k, i) => { if (i) k.style.visibility = 'hidden'; }); st.fly.append(e); st.extra.push(e); const a = { el: e, w: hh * ar, h: hh, pic: i => [...e.children].forEach((k, j) => { k.style.visibility = j === i ? '' : 'hidden'; }), at: (x, y, r, sx, sy) => { e.style.transform = 'translate(' + px(x - hh * ar / 2) + ',' + px(y - hh) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (sx == null ? 1 : sx) + ',' + (sy == null ? 1 : sy) + ')'; } }; return a; }
  const wipe = () => { st.extra.forEach(e => e.remove()); st.extra = []; st.tw = []; [st.go, st.monkey, st.sgo].forEach(G => { G.el.hidden = true; }); };
  /** The sheet itself: x, y (pixels), r, sx, sy; o = the point that stays (transform-origin). */
  const cloth1 = (x, y, r, sx, sy, o) => { if (o) st.sheet.style.transformOrigin = o; st.sheet.style.transform = 'translate(' + px(x) + ',' + px(y) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (sx == null ? 1 : sx).toFixed(3) + ',' + (sy == null ? 1 : sy).toFixed(3) + ')'; };
  const bump = k => tween(.3, v => cloth1(0, Math.sin(v * Math.PI * 3) * st.u * .09 * (k || 1) * (1 - v), 0, 1, 1, '50% 0'));
  const say = s => { if (!+c.g.choices) st.pop.say(s); };

  /* ---------- 0. a peek ---------- */
  /** Each one: where the shadow stands, so that only a part of it is on the sheet. from = which side it comes from. */
  const part = (len, all) => Math.max(.42 * len, Math.min(.24 * all, .7 * len)), PEEKS = {
    left: { from: [-1, 0], at: ({ B }) => ({ x: part(B.w, st.sw) - B.x1 }) }, right: { from: [1, 0], at: ({ B }) => ({ x: st.sw - part(B.w, st.sw) - B.x0 }) },
    below: { from: [0, 1], at: ({ B }) => ({ y: st.shh - part(B.h, st.shh) - B.y0 }) }, above: { from: [0, -1], at: ({ B }) => ({ y: part(B.h, st.shh) - B.y1 }) }
  };
  function peek(cb) {
    const p = st.parts[0], P = PEEKS[pick('peek', PEEKS)], [dx, dy] = P.from, far = q => Object.assign({}, HOME, P.at(q)); p.now = far(p); p.now.x += dx * st.sw * .7; p.now.y += dy * st.shh * .7; put(p); p.el.hidden = false; S.fx('slide', .2, 1.2); st.side = dx || (Math.random() < .5 ? 1 : -1); st.from = P.from;
    move(p, q => P.at(q), .5, back, cb, (n, v) => { n.r = Math.sin(v * 15) * 3 * (1 - v); });
  }
  /** A new one each time: all of them have a turn before one comes back. */
  function pick(bag, list) { const b = st.bags; if (!b[bag] || !b[bag].length) { b[bag] = shuffle(Object.keys(list)); if (b[bag].length > 1 && b[bag][b[bag].length - 1] === b[bag + '!']) b[bag].unshift(b[bag].pop()); } return b[bag + '!'] = b[bag].pop(); }

  /* ---------- 1. the whole shadow, but something is wrong. in(p, cb) = it comes, right(p, cb) = it is put right ---------- */
  /** It goes back the way it came. */
  const away = (p, cb) => { const [dx, dy] = st.from; S.fx('swish', .16); move(p, ({ B }) => dx ? { x: dx < 0 ? -B.x1 - st.u : st.sw - B.x0 + st.u } : { y: dy < 0 ? -B.y1 - st.u : st.shh - B.y0 + st.u }, .22, v => v * v, cb); }, FLOOR = () => st.shh - st.u * .55;
  const TRICKS = {
    thin: { say: 'Too thin!', at: () => ({ sx: .17 }),
      in(p, cb) { away(p, () => { p.now = Object.assign({}, HOME, { sx: .17, x: st.side * st.sw * .8 }); S.fx('slide', .2, 1.4); move(p, this.at, .42, back, cb); }); },
      right(p, cb) { const G = st.sgo, y = FLOOR(), hh = st.u * 2.5, x = p.B.x; G.el.hidden = false; S.fx('run'); G.dash({ x: -hh, y, h: hh }, { x: st.sw + hh, y, h: hh }, .75, () => { G.el.hidden = true; }); later(() => { S.fx('whirl', .3); const a = p.now; p.want = null; tween(.75, v => { const e = out(v); a.sx = lerp(.17, 1, e) * Math.cos((1 - e) * Math.PI * 4); a.x = Math.sin(v * Math.PI) * st.u * .3; put(p); }, () => { S.fx('place'); move(p, () => HOME, .12, soft, cb); }); }, .75 * (x + hh * .4) / (st.sw + 2 * hh)); } },
    flip: { say: 'Upside down!', at: () => ({ r: 180 }),
      in(p, cb) { S.fx('zip'); const y0 = p.now.y; move(p, this.at, .55, soft, () => { S.fx('thump'); bump(); squash(p, cb); }, (n, v) => { n.r = 540 * soft(v); n.y -= Math.sin(v * Math.PI) * st.shh * (Math.abs(y0) > 5 ? .05 : .16); }); },
      right(p, cb) { const w = shade('cast/' + ['eek', 'tada', 'teehee', 'runner', 'three'][rnd(5)], st.u * 2.1); w.y = st.shh + st.u * 2.3; w.x = p.B.x; S.fx('boing'); tween(.62, v => { w.y = st.shh + st.u * 2.3 - Math.sin(v * Math.PI) * st.u * 3.4; w.put(); }, w.bye); later(() => { S.fx('bonk'); const a = p.now; p.want = null; tween(.5, v => { a.r = 180 + 180 * soft(v); a.y = -Math.sin(v * Math.PI) * st.shh * .13; put(p); }, () => { p.now = Object.assign({}, HOME); S.fx('thump'); bump(); squash(p, cb); }); }, .24); } },
    tiny: { say: 'Too small!', at: ({ B }) => ({ sx: .2, sy: .2, y: FLOOR() - B.y - B.h * .1 }),
      in(p, cb) { away(p, () => { const to = this.at(p); p.now = Object.assign({}, HOME, to, { x: -st.side * st.sw * .6 }); let n = 0; move(p, this.at, .95, v => v, cb, (a, v) => { const k = v * 5; a.y -= Math.abs(Math.sin(k * Math.PI)) * st.u * .45; a.r = Math.sin(k * Math.PI) * 9; if (k > n) { n++; S.fx('squeak', .22, 1 + n * .05); } }); }); },
      right(p, cb) { const go = (i, l) => { if (i >= l.length) return cb(); const s = l[i]; move(p, ({ B }) => ({ sx: s, sy: s, y: (FLOOR() - B.y - B.h * s / 2) * (1 - (s - .2) / .8) }), .2, back, () => { S.fx('thump', .16 + .1 * i, 1.35 - i * .16); bump(.4 + i * .3); later(() => go(i + 1, l), .1); }); }; go(0, [.42, .68, 1]); } },
    giant: { say: 'Too big!', at: ({ B }) => { const k = Math.max(1.45, Math.min(1.9, st.sw * .8 / B.w)); return { sx: k, sy: k, x: st.sw * .5 - B.x, y: st.shh * .27 + B.h * k / 2 - B.y }; },   // his head is on the sheet, his feet are not; never a black box
      in(p, cb) { away(p, () => { const to = this.at(p); p.now = Object.assign({}, HOME, to, { y: to.y + st.shh * 1.6 }); S.fx('wave', .3, 1.1); move(p, this.at, .5, back, () => { S.fx('thump'); bump(1.6); later(cb, .1); }); }); },
      right(p, cb) { S.fx('pfft', .34, .9); move(p, () => HOME, .55, v => { const e = out(v); return e + Math.sin(v * Math.PI * 3) * .09 * (1 - v); }, () => { S.fx('place'); cb(); }, (n, v) => { n.r = Math.sin(v * 22) * 5 * (1 - v); }); } },
    flat: { say: 'Shh!', at: ({ B }) => ({ sy: .26, sx: 1.08, y: FLOOR() - B.y - B.h * .13 }),
      in(p, cb) { away(p, () => { const Z = st.zonk = shade('cast/zonk', st.u * 2.7), top = () => { const s = p.now; Z.x = p.B.x + s.x; Z.y = p.B.y + s.y - p.B.h * .5 * s.sy + st.u * .4; Z.put(); }; p.now = Object.assign({}, HOME, this.at(p), { x: -st.side * st.sw }); S.fx('slide', .2, .8); move(p, this.at, .65, back, () => { S.fx('zonk'); snore(Z); cb(); }, top); st.top = top; }); },
      right(p, cb) { const Z = st.zonk || shade('cast/zonk', st.u * 2.7), x = Z.x, y = Z.y, d = st.side; st.top = null; S.fx('boing'); tween(.62, v => { Z.x = x + d * st.sw * .75 * v; Z.y = y - Math.sin(Math.min(1, v * 1.4) * Math.PI) * st.u * 1.3 + v * v * st.shh * .5; Z.r = d * 300 * v; Z.put(); }, () => { Z.bye(); st.zonk = null; }); const a = p.now, s0 = Object.assign({}, a); p.want = null; tween(.62, v => { const e = 1 - Math.exp(-v * 7) * Math.cos(v * 15); a.sy = lerp(s0.sy, 1, e); a.sx = lerp(s0.sx, 1, e); a.y = lerp(s0.y, 0, e); put(p); }, () => { p.now = Object.assign({}, HOME); put(p); cb(); }); } }
  };
  const squash = (p, cb) => { const r = p.now.r; tween(.26, v => { const k = Math.sin(v * Math.PI * 2) * .1 * (1 - v); p.now.sy = 1 - k; p.now.sx = 1 + k; put(p); }, () => { p.now = Object.assign({}, HOME, { r }); p.want = () => Object.assign({}, HOME, { r }); put(p); if (cb) cb(); }); };
  /** Zonk's z z z, as a shadow. */
  function snore(Z) { const e = h('img', { class: 'shw-zzz', src: 'pics/pdg/magic/zzz.svg', alt: '' }); Z.el.append(e); }

  /* ---------- two at once ---------- */
  /** Both shadows melted together (gap < 0) or next to each other (gap > 0; gap = a share of the narrower one), as big as the sheet allows, on the same floor. */
  function pair(gap) {
    const [a, b] = st.parts, H1 = st.shh * .8, W1 = st.sw * .9, z = p => Math.min(H1 / p.B.h, st.sw * .62 / p.B.w), sa = z(a), sb = z(b), wa = a.B.w * sa, wb = b.B.w * sb, all = wa + wb + gap * Math.min(wa, wb), k = Math.min(1, W1 / all), x = st.sw / 2 - all * k / 2, foot = st.shh / 2 + Math.max(a.B.h * sa, b.B.h * sb) * k / 2;
    return p => { const s = (p === a ? sa : sb) * k, w = p.B.w * s, cx = p === a ? x + w / 2 : x + all * k - w / 2; return { sx: s, sy: s, x: cx - p.B.x, y: foot - p.B.h * s / 2 - p.B.y }; };
  }
  function merged(cb) { S.fx('wave', .26, 1.1); st.parts.forEach((p, i) => { const to = pair(-.42)(p); p.now = Object.assign({}, HOME, to, { x: to.x, y: to.y + st.shh * 1.2 }); put(p); p.el.hidden = false; move(p, q => pair(-.42)(q), .55, back, i ? () => { S.fx('thump'); bump(); cb(); } : null); }); }
  /** Two friends run in, one on each side, and pull. */
  function pull(cb) {
    const y = FLOOR(), l = shade('cast/arms', st.u * 2.6), r = shade('cast/runner', st.u * 2.4), all = [[l, -1], [r, 1]]; r.face = -1; S.fx('run'); all.forEach(([a, d]) => { a.y = y; tween(.35, v => { a.x = st.sw / 2 + d * lerp(st.sw * .75, st.sw * .4, soft(v)); a.r = d * 8 * Math.sin(v * 20); a.put(); }); });
    later(() => { S.fx('strain', .24, 1.3); const s0 = st.parts.map(p => Object.assign({}, p.now)); tween(.5, v => { const w = Math.sin(v * 34) * st.u * .07; st.parts.forEach((p, i) => { p.now.x = s0[i].x + w + (i ? 1 : -1) * v * st.u * .2; put(p); }); all.forEach(([a, d]) => { a.r = d * (12 + 5 * Math.sin(v * 34)); a.put(); }); }, () => { S.fx('boing', .3); st.parts.forEach((p, i) => move(p, q => pair(.12)(q), .34, back, i ? cb : null)); all.forEach(([a, d]) => { const x = a.x; tween(.4, v => { a.x = x + d * st.sw * .6 * v; a.y = y - Math.sin(v * Math.PI) * st.u; a.r = d * 200 * v; a.put(); }, a.bye); }); }); }, .36);
  }

  /* ---------- a wrong shadow first (now and then, never on the first word) ---------- */
  const FAKES = [['cast/tada', 'tada'], ['cast/worm', 'squirm'], ['cast/teeth', 'chomp'], ['ding', 'chime'], ['cast/clop', 'clop'], ['cast/shaggy', 'grump'], ['cast/eek', 'squeak'], ['cast/arms', 'tickle'], ['pop', 'bubble'], ['cast/kidney', 'boing']];
  function fake(cb) {
    if (!st.fakes.length) st.fakes = shuffle(FAKES.slice()); const [n, s] = st.fakes.pop(), a = shade(n, Math.min(st.shh * .74, st.sw * .7 / (PDG_WIDE[n.split('/').pop()] || 1))), y = st.shh * .9; a.x = st.sw / 2; say('');
    tween(.32, v => { a.y = y + (1 - back(v)) * st.shh; a.put(); }, () => { S.fx(s); say('Oops!'); tween(.6, v => { a.r = Math.sin(v * 16) * 5; a.put(); }, () => { S.fx('zip'); tween(.3, v => { a.y = y - Math.sin(Math.min(1, v * 2) * Math.PI) * st.u * .6 + v * v * st.shh * 1.2; a.r = 40 * v; a.put(); }, () => { a.bye(); cb(); }); }); });
  }

  /* ---------- the answer: how the sheet goes. Each one ends with gone() = the picture is free ----------
     Mark, 25 Dec, 15:27: they were too quick. So everybody comes in, stops for a moment (the class sees who it is), and only then takes the sheet: about 2 s.
     PACE = all of them slower (more than 1) or quicker (less than 1). */
  const PACE = 1, tw = (s, fn, cb) => tween(s * PACE, fn, cb);
  /** The lamp goes off: only when the sheet is really taken, so the shadow stays while somebody comes in. */
  const dark = () => { S.fx('lamp', .16, 1.3); st.sheet.classList.remove('on'); };
  const EXITS = {
    /** Pop breathes in, the sheet shakes and pulls towards him, and he eats it. */
    eat() {
      const m = st.pop.mouth(), x = m.x - st.sx - st.sw / 2, y = m.y - st.sy - st.shh / 2, u = st.u; st.pop.chew(true); S.fx('breath', .34, 1);
      tw(.6, v => cloth1(u * .28 * v + Math.sin(v * 38) * u * .05 * v, 0, -1.6 * v, 1 + .012 * v, 1, '20% 0'), () => { dark(); pegs(); tw(.9, v => { const e = Math.max(0, v * v * (1.9 * v - .9)), k = lerp(1, .05, e); cloth1(u * .28 * (1 - v) + x * e, y * e - Math.sin(v * Math.PI) * u * .7, 200 * e, k * (1 + .05 * Math.sin(v * 30) * (1 - v)), k, '50% 50%'); }, () => { gone(); st.pop.chew(false); st.pop.gulp(); S.fx('gulp'); later(() => { S.fx('burp', .3); st.pop.jump(null, .12); }, .6); }); });
    },
    /** One peg after another pops off, the sheet falls on somebody, he waves his arms as a ghost, and off he goes. */
    fall() {
      const u = st.u, y = st.H + u * .3, x0 = st.x0 + st.col * .28; st.pegs.forEach((p, i) => later(() => { S.fx('drop'); fly1(p, i); }, i * .17 * PACE));
      tw(.6, v => cloth1(0, 0, 5 * v * v, 1, 1, '96% 0'), () => { dark(); S.fx('fall', .2, 1.2); tw(.8, v => cloth1(Math.sin(v * 9) * u * .15, st.H * 1.05 * v * v, 5 * (1 - v) + Math.sin(v * 7) * 4, 1, 1, '96% 0'), () => { gone(); const a = actor(['ghost'], u * 3, .86); tw(.35, v => a.at(x0, y + u * 3 * (1 - back(v)), 0), () => { S.fx('ghost', .28); tw(.55, v => a.at(x0, y - Math.abs(Math.sin(v * 9.4)) * u * .25, Math.sin(v * 18) * 8), () => tw(1, v => a.at(lerp(x0, st.W + u * 3, v * v), y - Math.abs(Math.sin(v * 15)) * u * .35, Math.sin(v * 15) * 7), () => a.el.remove())); }); }); });
    },
    /** Go runs in, takes a corner, and runs away with it. */
    go() {
      const G = st.go, u = st.u, hh = u * 2.6, y = st.H - u * .15, at = { x: st.sx + st.sw * .82, y, h: hh }; G.el.hidden = false; S.fx('run'); G.dash({ x: st.W + u * 2, y, h: hh }, at, .75 * PACE, () => { S.fx('place', .2); tw(.4, v => cloth1(0, 0, -.9 * Math.sin(v * Math.PI), 1, 1 - .012 * Math.sin(v * Math.PI), '80% 0'), () => {
        dark(); pegs(); S.fx('swish', .3); S.fx('run'); G.dash(Object.assign({}, at), { x: -u * 3, y, h: hh }, .95 * PACE, () => { G.el.hidden = true; gone(); }); tw(.95, v => cloth1((-st.sx - st.sw * 1.15) * v * (.35 + .65 * v), st.shh * .32 * out(v), -13 * out(v), lerp(1, .8, v), lerp(1, .55, v), '80% 100%')); }); });
    },
    /** Clip never looks where she is going: straight through it. */
    rip() {
      const u = st.u, a = actor(['clip-run'], u * 3.3, 1.09), y = st.sy + st.shh * .52, Z = Array.from({ length: 13 }, (_, i) => [i / 12 * 100, 52 + (i % 2 ? 5 : -5) + Math.sin(i * 2.1) * 2]), cut = l => 'polygon(' + l.map(p => p[0] + '% ' + p[1] + '%').join(',') + ')', low = st.sheet.cloneNode(true), wide = l => l.map(p => [p[0] === 100 ? 110 : p[0] ? p[0] : -10, p[1]]); S.fx('clip'); later(() => S.fx('clip', .22), .45 * PACE);
      tw(1.35, v => a.at(lerp(st.W + u * 2, -u * 3, v), y + u * 1.5 - Math.abs(Math.sin(v * 19)) * u * .4, Math.sin(v * 19) * 5), () => a.el.remove());
      later(() => { S.fx('rip'); dark(); low.classList.remove('on'); st.sheet.after(low); st.extra.push(low); low.style.clipPath = low.style.webkitClipPath = cut([...wide(Z), [110, 112], [-10, 112]]); st.sheet.style.clipPath = st.sheet.style.webkitClipPath = cut([[-10, -10], [110, -10], ...wide(Z).reverse()]); tw(.4, v => { cloth1(0, -u * .22 * v, -1.2 * v, 1, 1, '0% 50%'); low.style.transform = 'translate(0,' + px(u * .22 * v) + ')'; }); }, .55 * PACE);
      later(() => { pegs(); S.fx('fall', .14, 1.4); tw(.75, v => { cloth1(-u * v, -u * .22 - st.H * .75 * v * v, -1.2 - 8 * v, 1, 1, '0% 50%'); low.style.transform = 'translate(' + px(u * v) + ',' + px(u * .22 + st.H * .75 * v * v) + ') rotate(' + (8 * v).toFixed(1) + 'deg)'; }, () => { low.remove(); gone(); }); }, 1.02 * PACE);
    },
    /** The wind cloud floats in, takes a deep breath, and blows. */
    wind() {
      const u = st.u, a = actor(['puff', 'puff-blow'], u * 2.9, 1.52), x1 = st.x0 + st.col * .45, y = u * 3.9;
      tw(.75, v => a.at(lerp(st.W + u * 3, x1, out(v)), y + Math.sin(v * 6) * u * .15, 0), () => { S.fx('breath'); tw(.55, v => { a.at(x1 + u * .3 * v, y, 3 * v, 1 + .16 * v, 1 + .2 * v); cloth1(u * .12 * v, 0, -.8 * v, 1, 1, '0% 0%'); }, () => { a.pic(1); S.fx('blow'); dark(); pegs(1);
        tw(1, v => { a.at(x1 + Math.sin(v * 70) * u * .04, y, 0, .96, .96); cloth1(-(st.sx + st.sw * 1.3) * v * v * v, -st.H * .5 * v * v, (v < .4 ? Math.sin(v * 34) * 5 : 0) - 46 * v * v, 1 - .25 * v, 1 + .05 * Math.sin(v * 40), '0% 0%'); }, () => { gone(); a.pic(0); tw(.7, v => a.at(lerp(x1, st.W + u * 3, v * v), y), () => a.el.remove()); }); }); });
    },
    /** The frog looks at it for a moment. Then his tongue. */
    frog() {
      const u = st.u, hh = u * 3.6, a = actor(['frog', 'frog-open'], hh, .975), x = st.x0 + st.col * .42, y = st.H - u * .1, m = { x: x - .16 * hh * .975, y: y - .58 * hh }, t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.setAttribute('class', 'pg-over2'); t.setAttribute('width', st.W); t.setAttribute('height', st.H); st.fly.append(t); st.extra.push(t);
      const tong = (px1, py1) => { const l = q => '<path d="M' + m.x + ' ' + m.y + 'L' + px1 + ' ' + py1 + '" stroke-linecap="round" fill="none" ' + q + '/>'; t.innerHTML = l('stroke="#000" stroke-width="' + u * .56 + '"') + l('stroke="#FF74B4" stroke-width="' + u * .34 + '"') + '<circle cx="' + px1 + '" cy="' + py1 + '" r="' + u * .45 + '" fill="#FF74B4" stroke="#000" stroke-width="' + u * .11 + '"/>'; }, X = st.sx + st.sw * .55, Y = st.sy + st.shh * .5;
      tw(.45, v => a.at(x, y + hh * (1 - back(v)), 0, -1, 1), () => { S.fx('ribbit'); tw(.5, v => a.at(x, y, 0, -(1 + .07 * Math.sin(v * Math.PI * 2)), 1 - .07 * Math.sin(v * Math.PI * 2)), () => { a.pic(1); S.fx('tongue'); tw(.18, v => tong(lerp(m.x, X, v), lerp(m.y, Y, v)), () => { S.fx('place');
        tw(.32, v => { const q = Math.sin(v * Math.PI * 2) * .035; tong(lerp(X, m.x, Math.abs(q)), lerp(Y, m.y, Math.abs(q))); cloth1((m.x - X) * Math.abs(q), 0, q * 40, 1, 1, '50% 0'); }, () => { dark(); pegs(); tw(.6, v => { const e = v * v; tong(lerp(X, m.x, e), lerp(Y, m.y, e)); cloth1((m.x - X) * e, (m.y - Y) * e, 90 * e, lerp(1, .06, e), lerp(1, .06, e), '55% 50%'); }, () => {
          t.remove(); a.pic(0); S.fx('gulp'); gone(); tw(.7, v => a.at(x, y, 0, -(1 + .2 * Math.sin(v * Math.PI)), 1 - .1 * Math.sin(v * Math.PI)), () => tw(.4, v => a.at(x, y + hh * v * v * 1.1, 0, -1, 1), () => a.el.remove())); }); }); }); }); });
    },
    /** Eek hops up, hangs on the end of the sheet, looks around, pulls, and up it goes, with him. */
    blind() {
      const u = st.u, a = actor(['cast/eek'], u * 2.3, .83), x = st.sx + st.sw * .5, y0 = st.sy + st.shh + u * .1, f = st.sy + u * 1.2; S.fx('hop', .22);
      tw(.5, v => a.at(x, y0 + u * 2.4 - Math.sin(v * Math.PI * .5) * u * 2.2, Math.sin(v * 12) * 6), () => tw(.5, v => a.at(x, y0 + u * .2, Math.sin(v * Math.PI * 2) * 9), () => { S.fx('squeak'); tw(.35, v => { cloth1(0, 0, 0, 1, 1 + .05 * Math.sin(v * Math.PI), '50% 0'); a.at(x, y0 + u * (.2 + .4 * Math.sin(v * Math.PI))); }, () => { dark(); S.fx('zip', .3, 1); S.fx('flap', .3);
        tw(.5, v => { const e = v * v; cloth1(0, 0, 0, 1, Math.max(.02, 1 - e), '50% 0'); a.at(x, lerp(y0 + u * .2, f, e), 360 * e); }, () => { gone(); S.fx('bonk', .22, 1.3); tw(1, v => a.at(x + st.sw * .62 * v, f - Math.sin(v * Math.PI) * u * .8 + v * v * (st.H + u * 2.5 - f), 360 + 400 * v), () => a.el.remove()); }); }); }));
    },
    /** The monkey wants a cape. */
    cape() {
      const M = st.monkey, u = st.u, hh = u * 3, y = st.sy + st.shh * .8, at = { x: st.sx + st.sw * .3, y, h: hh }; M.el.hidden = false; S.fx('run', .22); M.dash({ x: -u * 3, y, h: hh }, at, .7 * PACE, () => { S.fx('monkey'); M.leap(Object.assign({}, at), .5 * PACE, u * .9, () => {
        dark(); pegs(); S.fx('swish', .3); S.fx('run', .22); M.dash(Object.assign({}, at), { x: st.W + u * 4, y: y - u, h: hh }, 1.1 * PACE, () => { M.el.hidden = true; }); tw(1.1, v => { const e = out(Math.min(1, v * 1.8)), g = M.pos || { x: 0, y }; cloth1(lerp(0, g.x - st.sx - st.sw * .72, e), lerp(0, g.y - hh * .95 - st.sy, e), 8 * Math.sin(v * 26), lerp(1, .42, e), lerp(1, .34, e), '0% 0%'); }, gone); }); });
    }
  };
  /** The pegs jump off (one = only the ones on the right). */
  function pegs(one) { st.pegs.forEach((p, i) => { if (one && i < 1) { later(() => fly1(p, i), .3); return; } fly1(p, i); }); }
  function fly1(p, i) { if (p.gone) return; p.gone = true; S.fx('tile', .14, 1.2 + i * .1); const dx = (i - 1.5) * st.u * .7, r = (i % 2 ? 1 : -1) * 400; tween(.55, v => { p.style.transform = 'translate(' + px(dx * v) + ',' + px(st.u * (-3.4 * v + 13 * v * v)) + ') rotate(' + r * v + 'deg)'; p.style.opacity = v > .8 ? (1 - v) * 5 : 1; }, () => { p.style.visibility = 'hidden'; }); }
  /** The sheet is away: the word comes. */
  const gone = () => { st.sheet.style.visibility = 'hidden'; const f = st.free; st.free = null; if (f) f(); };

  /* ---------- a round ---------- */
  const text = () => { const l = st.items; if (l.length < 2) return sentence() ? PdgSay.it(norm(l[0].word), l[0].group) : ''; return PdgSay.see(l.map(i => [norm(i.word), i.group])) || l.map(i => norm(i.word)).join(' and '); };
  async function next() {
    if (!st) return; if (st.i >= st.rounds.length) return c.finish(); wipe(); const my = ++st.token, items = st.rounds[st.i], first = !st.i; Object.assign(st, { items, step: 0, busy: true, lit: false, miss: false, trick: '', zonk: null, top: null, found: new Set() }); c.progress(st.i + 1, st.rounds.length); buttons(); say(''); st.nextBtn.hidden = true;
    // the sheet rolls down over the old picture; only then the new one goes behind it
    st.sheet.style.visibility = ''; st.sheet.style.clipPath = st.sheet.style.webkitClipPath = ''; st.sheet.classList.remove('on'); st.parts.forEach(p => { p.el.hidden = true; }); st.pegs.forEach(p => { p.gone = false; p.style.visibility = p.style.transform = p.style.opacity = ''; }); S.fx('flap', .26);
    const down = new Promise(ok => tween(.36, v => cloth1(0, 0, 0, 1, Math.max(.02, back(v)), '50% 0'), ok)), sh = await Promise.all(items.map(i => PdgShadow.of(i))); await down; if (!st || st.token !== my) return;
    if (sh.some(s => !s.ok)) { st.rounds.splice(st.i, 1); return next(); }   // a new picture without a clear shadow (it is in neither list yet)
    st.cards.forEach((k, i) => { k.el.classList.remove('lit'); k.el.hidden = i >= items.length; k.view.replaceChildren(); k.word.firstChild.textContent = ''; }); st.long.hidden = true; st.long.classList.remove('lit'); st.clip.querySelectorAll('.shw-sh').forEach(e => e.remove());
    st.parts = items.map((it, i) => { const pic1 = h('img', { src: sh[i].pic, alt: '', draggable: 'false', class: 'shw-pic' }), el = h('div', { class: 'shw-sh', hidden: true }, h('img', { src: sh[i].url, alt: '', draggable: 'false' })); st.cards[i].view.append(pic1); st.clip.prepend(el); return { i, it, s: sh[i], el, pic: pic1, now: Object.assign({}, HOME), want: null }; });
    const n = +c.g.choices || 0; st.opts.hidden = !n; if (n) { const want = Math.max(n, items.length + (items.length > 1 ? 1 : 0)), rest = pickItems(items[0], c.pool.filter(o => !items.includes(o) && !items.some(i => norm(i.word) === norm(o.word))), want - items.length, c.word, true); st.opts.replaceChildren(...shuffle([...items, ...rest]).map((o, i) => { const b = h('button', { type: 'button', class: 'pg-an pdg-w pdg-w' + (i * 2 % 8 + 1), onclick: () => choose(o, b) }, h('span', null, c.word(o))); b.style.setProperty('--n', i); b.style.setProperty('--c', '#6BA2FF'); return b; })); }
    layout(); soon(); later(() => { S.fx('lamp', .22); st.sheet.classList.add('on'); }, .08);
    const come = () => { const ready = () => { st.busy = false; say(two() ? 'What can you see?' : 'What is it?'); buttons(); }; if (two()) return merged(ready); if (!last()) { const p = st.parts[0]; p.now = Object.assign({}, HOME, { sx: .01, sy: .01 }); p.el.hidden = false; S.fx('swish', .2); return move(p, () => HOME, .4, back, ready); } peek(ready); };
    later(() => { if (!first && st.i - st.lastFake > 2 && Math.random() < .5 && items.length < 2) { st.lastFake = st.i; fake(come); } else come(); }, .26);
  }
  /** The next shadows are made while the class is guessing. */
  function soon() { (st.rounds[st.i + 1] || []).concat(st.rounds[st.i + 2] || []).forEach((it, k) => later(() => PdgShadow.of(it), .9 + k * .25)); }
  function buttons() {
    const off = st.busy || st.lit, n = !!+c.g.choices; st.moreBtn.hidden = st.lit || !last() || st.step >= last(); st.ansBtn.hidden = st.lit || n; st.moreBtn.classList.toggle('off', off); st.ansBtn.classList.toggle('off', off); st.opts.classList.toggle('wait', off); if (st.lit) st.opts.hidden = true;
  }
  /** More!: the next step. */
  function more() {
    if (!st || st.busy || st.lit || st.step >= last()) return; Sfx.unlock(); st.busy = true; st.step++; say(''); buttons(); const p = st.parts[0], done = s => () => { st.busy = false; say(s); buttons(); };
    if (two()) return pull(done('What can you see?')); if (st.step === 1) { const k = st.trick = pick('trick', TRICKS), T = TRICKS[k]; return T.in(p, done(T.say)); } TRICKS[st.trick].right(p, done('What is it?'));
  }
  function choose(o, b) {
    if (!st || st.busy || st.lit) return; Sfx.unlock(); if (!st.items.includes(o)) { st.miss = true; b.disabled = true; b.classList.add('bad'); c.sfx('wrong'); return; } if (st.found.has(o)) return; st.found.add(o); b.classList.add('good'); b.style.setProperty('--c', '#5BC763'); if (st.found.size < st.items.length) { S.bell(.16); return; } answer(b);
  }
  /** Answer: every shadow jumps to its place, then somebody takes the sheet. */
  function answer(b) {
    if (!st || st.busy || st.lit) return; Sfx.unlock(); const step = st.step; ++st.token; st.tw = []; const my = st.token, on = () => st && st.token === my; st.busy = true; st.i++; if (st.i >= st.rounds.length) c.stopClock(); say(''); buttons(); S.bell(.2); if (!b) { st.ansBtn.classList.remove('ring'); void st.ansBtn.offsetWidth; st.ansBtn.classList.add('ring'); } S.friend(b || st.ansBtn.querySelector('img')); st.items.forEach(it => c.record(it, !st.miss, st.miss ? 'not first try' : last() && !step ? 'first look' : ''));
    if (st.zonk) { const Z = st.zonk; st.zonk = null; const x = Z.x, y = Z.y; tween(.4, v => { Z.x = x + st.side * st.sw * .8 * v; Z.y = y + v * v * st.shh * .4; Z.r = st.side * 200 * v; Z.put(); }, Z.bye); } st.sgo.el.hidden = true;
    const far = st.parts.some(p => Math.abs(p.now.x) + Math.abs(p.now.y) > 2 || p.now.r || Math.abs(p.now.sx - 1) + Math.abs(p.now.sy - 1) > .01), t0 = far ? .3 : .02; if (far) { S.fx('swish', .2); st.parts.forEach(p => move(p, () => HOME, .28, back)); }
    c.later(() => {
      if (!on()) return; const list = Object.assign({}, EXITS); if (+c.g.choices) delete list.eat; st.free = () => { if (on()) reveal(step); }; EXITS[pick('exit', list)]();
    }, (t0 + .16) * 1000);
  }
  function reveal(step) {
    const w = text(), one = st.items.length < 2, my = st.token; st.lit = true; st.busy = false; st.cards.forEach((k, i) => { const it = st.items[i]; if (!it) return; k.word.firstChild.textContent = one && w ? caseWord(w) : c.word(it); if (one || !sentence()) k.el.classList.add('lit'); }); if (!one && sentence()) { st.long.hidden = false; st.long.firstChild.textContent = caseWord(w); st.long.classList.add('lit'); } buttons(); fitWords(); S.fx('swish', .16);
    say(last() && !step ? 'Wow!' : 'Yes!'); st.nextBtn.querySelector('span').textContent = st.i >= st.rounds.length ? 'Finish' : 'Next'; st.nextBtn.hidden = false; st.nextBtn.classList.remove('in'); void st.nextBtn.offsetWidth; st.nextBtn.classList.add('in'); st.items.forEach((it, i) => c.later(() => { if (st && st.token === my) c.say(it); }, S.AFTER + 100 + i * 1150));
  }
  const again = () => { if (st && st.lit) { const my = st.token; st.items.forEach((it, i) => c.later(() => { if (st && st.token === my) c.say(it); }, i * 1150)); } };

  return {
    usable: it => PdgShadow.can(it), needs: 3,
    blurb: 'A shadow comes, a bit at a time. What is it? Guess, then More! = a bit more of the shadow. Answer = the sheet goes and the real picture is there. Two at once = two shadows in one strange animal.',
    options: [
      { key: 'shadows', label: 'Shadows', choices: [['1', 'One'], ['2', 'Two at once']], def: '1' },
      { key: 'text', label: 'Under the picture', choices: [['word', 'Word'], ['sentence', 'Sentence']], def: 'word' },
      { key: 'look', label: 'The shadow comes', choices: [['bit', 'A bit at a time'], ['all', 'All at once']], def: 'bit', show: go => String(go.shadows) !== '2' },
      ...old.options
    ],
    /** For the start screen: how many of the words have a shadow. */
    note(set) { const l = validItems(set), n = l.filter(PdgShadow.can).length; return n && n < l.length ? n + ' of these ' + l.length + ' words have a clear shadow. The others are left out.' : ''; },
    init(ctx) {
      c = ctx; const n = two() ? 2 : 1, items = c.items.slice(); st = { i: 0, token: 0, rounds: [], items: [], parts: [], tw: [], extra: [], bags: {}, fakes: [], lastFake: 0, side: 1, busy: true, lit: false, step: 0, found: new Set(), u: c.size().su, pop: S.host(), go: S.go(), monkey: S.go('monkey'), sgo: S.go() };
      if (n === 2) { for (let i = 0; i < items.length; i += 2) st.rounds.push(items[i + 1] ? [items[i], items[i + 1]] : [items[i], items[0]].slice(0, items.length > 1 ? 2 : 1)); } else st.rounds = items.map(i => [i]);
      const card = () => { const k = { view: h('div', { class: 'shw-view' }), word: h('div', { class: 'pg-bword' }, h('span')) }; k.el = h('div', { class: 'pg-bbox shw-card pdg-w pdg-w' + (st.cards.length ? 6 : 4), onclick: again }, h('div', { class: 'pg-bin' }, k.view, k.word), c.canSpeak && S.speaker(e => { e.stopPropagation(); again(); })); k.el.style.setProperty('--c', st.cards.length ? '#FF74B4' : '#6BA2FF'); st.cards.push(k); return k; };
      st.cards = []; card(); if (n === 2) card(); st.long = h('div', { class: 'shw-long pdg-w pdg-w2', hidden: true, onclick: again }, h('span')); st.long.style.setProperty('--c', '#FFD430');
      st.back = h('div', { class: 'shw-back' }); st.clip = h('div', { class: 'shw-clip' }, st.sgo.el); st.line = h('div', { class: 'shw-line' }); st.sheet = h('div', { class: 'shw-sheet' }, st.back, st.clip, st.line); st.rail = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); st.rail.setAttribute('class', 'shw-rail'); st.pegs = [0, 1, 2, 3].map(() => { const e = h('div', { class: 'shw-peg' }); e.innerHTML = PEG; return e; });
      st.moreBtn = S.button('More!', '#FFD430', 5, more); st.moreBtn.classList.add('n'); st.ansBtn = S.button('Answer', '#5BC763', 1, () => answer(), 'ding'); st.nextBtn = S.button('Next', '#5BC763', 3, () => { if (st && st.lit) next(); }); st.nextBtn.classList.add('n'); st.nextBtn.hidden = true; st.opts = h('div', { class: 'pg-ans shw-opts', hidden: true }); st.fly = h('div', { class: 'pg-fly' });
      st.go.el.hidden = st.monkey.el.hidden = st.sgo.el.hidden = true; st.go.el.style.zIndex = st.monkey.el.style.zIndex = 6;
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.cards.map(k => k.el), st.long, st.rail, st.sheet, st.pegs, st.pop.el, st.pop.bub, st.opts, st.moreBtn, st.ansBtn, st.nextBtn, st.fly, st.go.el, st.monkey.el)); st.root.classList.toggle('two', n === 2); c.onResize(layout); layout();
    },
    start() {
      next();
      c.loop(dt => { if (!st) return; st.pop.frame(dt); [st.go, st.monkey, st.sgo].forEach(G => { if (!G.el.hidden) G.frame(dt); }); if (st.tw.length) { const now = st.tw; st.tw = []; now.forEach(w => { if (!st || !w.on()) return; w.t += dt; const v = Math.min(1, w.t / w.s); w.fn(v); if (v < 1) { if (st) st.tw.push(w); } else if (w.cb) w.cb(); }); } if (st && st.top && st.zonk) st.top(); });
    },
    destroy() { c = null; st = null; }
  };
});

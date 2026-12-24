'use strict';
/* ===================== WHAT'S MISSING?, new look (24 Dec 2026; Mark's idea and his two characters) =====================
   Pop spits out the cards and the class looks at them. Go! = they all turn face down, and then (one of eight, at random; six more are in js/pdg/thieves.js):
   - the naughty monkey runs on, jumps twice so the cards are in a muddle, and runs off with one of them (about 3 s: Mark found 5 s too long). "What's
     missing?" Go! = Go chases him right across the screen and brings the card back;
   - the wind cloud takes a huge breath and blows the cards up into the air. One flies into Pop's mouth; Go jumps about and
     puts the others back. "What's missing?" Pop! = Pop spits it out.
   Nobody has to close their eyes: the cards are face down and all the same colour. Then Ding! = right (a new friend joins
   the line) or Next. Same id and options as js/games/whats-missing.js, which the normal page still uses, plus "Who takes it?". */
PdgShow.remake('missing', old => {
  let c = null, st = null; const S = PdgShow, px = x => x.toFixed(1) + 'px', BACK = '#FFD430', THIEVES = ['monkey', 'wind', ...Object.keys(PdgThieves)], ease = q => q * q * (3 - 2 * q);

  /* ---------- where everything stands ---------- */
  /** The lines of the wind: long curls across the table, from the cloud's mouth to Pop. */
  const GUST = ['M22 16C36 10 46 22 64 15S86 8 97 14', 'M24 26C40 19 50 32 68 25C82 20 87 31 79 32S73 26 84 23', 'M18 37C36 30 46 44 66 37S88 32 99 38', 'M12 48C30 41 46 54 63 48C77 42 83 53 75 55S67 48 79 46', 'M6 59C26 52 46 64 70 57S90 53 98 59'];
  /** n places on the table, as big as they can be. */
  function grid(n) {
    const { tx, ty, tw, th, u } = st, gap = u * .34; let b = null;
    for (let k = 2; k <= n; k++) { const r = Math.ceil(n / k), w = (tw - gap * (k - 1)) / k, hh = (th - gap * (r - 1)) / r, s = Math.min(w, hh * .95) * (n % k ? .9 : 1); if (!b || s > b.s) b = { s, k, r, w: Math.min(w, hh * 1.12), h: Math.min(hh, w * 1.12) }; }
    const gw = b.k * b.w + (b.k - 1) * gap, gh = b.r * b.h + (b.r - 1) * gap; return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / b.k), inRow = r === b.r - 1 ? n - r * b.k : b.k; return { x: tx + (tw - gw) / 2 + (b.k - inRow) * (b.w + gap) / 2 + (i % b.k) * (b.w + gap), y: ty + (th - gh) / 2 + r * (b.h + gap), w: b.w, h: b.h }; });
  }
  function layout() {
    const { W, H, su: u } = c.size(), bw = clamp(W * .3, u * 5, u * 5.8), bh = u * 2.1, bx = W - bw - u * .45, by = H - u * .42 - bh; Object.assign(st, { u, W, H, bx, tx: u * .5, ty: u * .45, tw: bx - u * 1.55, th: H - u * 1.05 });
    [st.goBtn, st.popBtn, st.dingBtn].forEach((b, i) => { b.style.cssText = '--c:' + ['#5BC763', '#6BA2FF', BACK][i] + ';left:' + px(bx) + ';top:' + px(by) + ';width:' + px(bw) + ';height:' + px(bh); });
    st.rest = { x: bx + u * .7, y: by + bh - u * .02, h: u * 2.45 }; if (!st.trip) st.go.home = Object.assign({}, st.rest);
    const ph = Math.min(u * 3.7, by - u * 2.2); st.pop.at(bx + bw - ph * .845 - u * .1, by - u * .1, ph); Object.assign(st.pop.bub.style, { left: px(bx - u * .1), top: px(u * .4), width: px(bw + u * .15), height: px(Math.min(u * 1.75, by - ph - u * .8)) }); st.pop.fit();
    st.card.style.cssText = '--c:' + st.col + ';left:' + px(st.tx) + ';top:' + px(st.ty) + ';width:' + px(st.tw) + ';height:' + px(st.th); S.fit(st.card);
    if (st.cur) { st.cur.cells = grid(st.cur.n); st.cur.cards.forEach(d => put(d, d.at)); if (!st.gap.hidden) hole(st.cur); }
    const k = [(bx + u * 1.5) / 100, (H - u * .8) / 64]; st.gust.setAttribute('width', W); st.gust.setAttribute('height', H); st.gust.innerHTML = GUST.map((d, i) => { let n = 0; return '<path pathLength="100" style="--n:' + i + '" d="' + d.replace(/[\d.]+/g, v => (v * k[n++ % 2]).toFixed(1)) + '"/>'; }).join('');
    Object.assign(st.puff.style, { width: px(u * 5.2), height: px(u * 5.2 * 470 / 713) });
  }
  function put(d, i) { const p = st.cur.cells[i]; d.at = i; Object.assign(d, { x: p.x, y: p.y, w: p.w, h: p.h }); Object.assign(d.el.style, { left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.h) }); d.el.style.setProperty('--cs', px(Math.min(p.w, p.h))); fitText(d); }
  /** The word on a card: as big as it can be, never split in the middle. */
  function fitText(d) { const e = d.face.querySelector('b'); if (!e || !e.clientWidth) return; const p = d.face.querySelector('.pic'), room = d.face.clientHeight * (p ? .27 : .9); let f = p ? Math.min(room * .85, d.w * .2) : d.w * .26; e.style.fontSize = f + 'px'; for (let i = 0; i < 34 && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1); i++) e.style.fontSize = (f *= .93) + 'px'; }
  const hole = q => { const p = q.cells[q.miss.home]; Object.assign(st.gap.style, { left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.h) }); };
  const main = b => { [st.goBtn, st.popBtn, st.dingBtn].forEach(x => { x.hidden = x !== b; x.classList.remove('off', 'in', 'ring'); }); void b.offsetWidth; b.classList.add('in'); };

  /* ---------- the cards ---------- */
  function turn(d, up, wait) {
    c.later(() => { const e = d.el, swap = () => { e.classList.toggle('up', up); e.style.setProperty('--c', up ? d.col : BACK); if (up) fitText(d); }; if (!e.animate) return swap(); e.animate([{ transform: 'none' }, { transform: 'scaleX(.03) translateY(-3%)' }], { duration: 100, easing: 'ease-in' }); c.later(() => { swap(); e.animate([{ transform: 'scaleX(.03) translateY(-3%)' }, { transform: 'scale(1.05)', offset: .7 }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); }, 95); }, wait || 0);
  }
  /** A card slides and jumps to another place on the table. */
  function slide(d, i, ms) {
    const ox = d.x, oy = d.y; put(d, i); if (!d.el.animate) return; const dx = ox - d.x, dy = oy - d.y, r = Math.random() * 2 - 1;
    d.el.animate([{ transform: 'translate(' + px(dx) + ',' + px(dy) + ')', easing: 'ease-out' }, { transform: 'translate(' + px(dx * .5 + r * st.u * .5) + ',' + px(dy * .5 - st.u * (.5 + Math.random() * .7)) + ') rotate(' + (r * 22).toFixed(0) + 'deg)', offset: .5, easing: 'ease-in' }, { transform: 'none' }], { duration: ms });
  }
  function muddle(q, last) {   // the last time, everybody goes back to his own place (or a new one, with "Shuffle")
    const to = q.cards.map(d => d.home); if (!last) { const was = q.cards.map(d => d.at); for (let i = 0; i < 20; i++) { shuffle(to); if (to.every((x, k) => x !== was[k])) break; } } S.fx('swish', .34); q.cards.forEach((d, k) => slide(d, to[k], 360 + Math.random() * 60));
  }

  /* ---------- a round ---------- */
  function round() {
    if (st.r >= st.rounds) return c.finish(); c.progress(st.r + 1, st.rounds); const n = clamp(+c.g.count || 6, 3, Math.min(12, c.items.length));
    const fresh = shuffle(c.items.filter(it => !st.gone.has(it.id))), miss = (fresh.length ? fresh : shuffle(c.items.slice()))[0]; st.gone.add(miss.id);   // a word that hasn't been the missing one yet
    const items = shuffle([miss, ...shuffle(c.items.filter(it => it !== miss)).slice(0, n - 1)]), words = c.g.labels !== 'off'; if (st.cur) st.cur.cards.forEach(d => d.el.remove());
    if (!st.bag.length) { st.bag = shuffle(THIEVES.slice()); if (st.bag[st.bag.length - 1] === st.last) st.bag.unshift(st.bag.pop()); } const who = THIEVES.includes(c.g.who) ? c.g.who : st.bag.pop(); st.last = who;   // all of them have a turn before one comes back
    const q = st.cur = { n: items.length, who, phase: 'deal' }; st.gap.hidden = true;
    q.cards = items.map((it, i) => { const p = hasPic(it), d = { it, home: i, at: i, col: S.COLS[i % 6] }; d.face = h('div', { class: 'pg-mf' + (p && words ? ' lab' : '') }, p && pic(it), (!p || words) && h('b', null, c.word(it))); d.el = h('div', { class: 'pg-mc pg-wm up pdg-w pdg-w' + (i % 8 + 1) }, h('b', null, '?'), d.face); d.el.style.setProperty('--c', d.col); st.root.insertBefore(d.el, st.gap); return d; });
    q.miss = q.cards.find(d => d.it === miss); layout(); main(st.goBtn); st.goBtn.classList.add('off'); st.pop.say(''); if (st.away) { st.away = false; st.trip = true; st.go.el.hidden = false; st.go.pos = { x: st.rest.x, y: -st.u, h: st.rest.h }; st.go.leap(Object.assign({}, st.rest), .45, 0, () => { st.trip = false; }); }
    S.deal(q.cards.map(d => d.el), st.pop, st.root, c, Math.max(70, 140 - n * 6), () => { if (!st || q !== st.cur) return; q.phase = 'look'; st.goBtn.classList.remove('off'); st.pop.say('Look!'); });
  }
  function press() { const q = st && st.cur; if (!q) return; if (q.phase === 'look') hide(q); else if (q.phase === 'ask' && q.who === 'monkey') chase(q); else if (q.phase === 'ask' && PdgThieves[q.who]) { q.phase = 'busy'; Sfx.unlock(); st.goBtn.classList.add('off'); st.pop.say(''); st.trip = true; PdgThieves[q.who].give(kit(q)); } }
  function hide(q) {
    q.phase = 'busy'; Sfx.unlock(); st.goBtn.classList.add('off'); st.pop.say(''); S.fx('flip'); q.cards.forEach((d, i) => turn(d, false, i * 40)); c.later(() => { if (st && q === st.cur) PdgThieves[q.who] ? PdgThieves[q.who].take(kit(q)) : (q.who === 'wind' ? wind : monkey)(q); }, 420 + q.n * 40);
  }
  /** Everybody turns over again, except the one that has gone. */
  function ask(q) {
    const rest = q.cards.filter(d => d !== q.miss); q.miss.el.style.visibility = 'hidden';
    if (c.g.mode === 'shuffle') { q.cells = grid(q.n - 1); const to = shuffle(rest.map((_, i) => i)); q.n--; q.miss.home = q.miss.at = 0; rest.forEach((d, i) => { d.home = to[i]; slide(d, to[i], 380); }); } else { st.gap.hidden = false; hole(q); }
    c.later(() => { if (!st || q !== st.cur) return; S.fx('flip'); rest.forEach((d, i) => turn(d, true, i * 40)); st.pop.say('What’s missing?'); main(q.who === 'wind' ? st.popBtn : st.goBtn); q.phase = 'ask'; }, c.g.mode === 'shuffle' ? 420 : 120);
  }

  /* ---------- what the thieves in thieves.js work with ---------- */
  const clearActs = () => { st.acts.forEach(a => a.el.remove()); st.acts = []; st.moves = []; };
  function kit(q) {
    const { u, W, H } = st, on = () => st && q === st.cur, K = { q, u, W, H, S, d: q.miss, cards: q.cards, go: st.go, mid: st.tx + st.tw / 2, cy: st.ty + st.th / 2, floor: H - u * .12, tx: st.tx, tw: st.tw, rest: q.cards.filter(d => d !== q.miss), gap: c.g.mode !== 'shuffle' };
    K.later = (fn, s) => c.later(() => { if (on()) fn(); }, s * 1000);
    /** fn(e, u) every frame for secs: u = 0 to 1 at a steady speed, e = the same with a soft start and end. */
    K.tween = (secs, fn, cb) => { st.moves.push({ t: 0, secs, fn, cb, on }); };
    /** Somebody made of one or two pictures. x, y = his feet, h = how tall, ar = width / height. */
    K.actor = (pics, ar, hh) => {
      const el = h('div', { class: 'pg-act' }, pics.map(p => typeof p === 'string' ? S.img(p) : p)), a = { el, x: -99 * u, y: K.floor, h: hh, w: hh * ar, r: 0, sx: 1, sy: 1, face: 1 }; st.root.append(el); st.acts.push(a); el.style.width = px(a.w); el.style.height = px(hh);
      a.draw = () => { el.style.transform = 'translate(' + px(a.x - a.w / 2) + ',' + px(a.y - a.h) + ') rotate(' + a.r.toFixed(1) + 'deg) scale(' + (a.sx * a.face).toFixed(3) + ',' + a.sy.toFixed(3) + ')'; }; a.pic = i => [...el.children].forEach((e, k) => { e.style.visibility = k === i ? '' : 'hidden'; }); a.pic(0); a.draw();
      a.to = (to, secs, cb, each) => { const f = {}; Object.keys(to).forEach(k => { f[k] = a[k]; }); K.tween(secs, (e, v) => { Object.keys(to).forEach(k => { a[k] = f[k] + (to[k] - f[k]) * e; }); if (each) each(e, v); }, cb); };
      a.walk = (x, secs, hops, high, cb, each) => { const x0 = a.x, y0 = a.y; a.face = x < x0 ? -1 : 1; K.tween(secs, (e, v) => { const s = Math.abs(Math.sin(v * Math.PI * hops)); a.x = x0 + (x - x0) * v; a.y = y0 - s * high; a.r = Math.sin(v * Math.PI * hops) * 5; if (each) each(v); }, () => { a.y = y0; a.r = 0; if (cb) cb(); }); };
      a.at = (fx, fy) => ({ x: a.x + (fx - .5) * a.w * a.sx * a.face, y: a.y - (1 - fy) * a.h * a.sy }); return a;
    };
    /** Put a card with its middle at x, y. k = its size, r = turned, sx = how wide. */
    K.card = (d, x, y, k, r, z) => { d.el.style.visibility = ''; if (z != null) d.el.style.zIndex = z; d.el.style.transform = 'translate(' + px(x - d.x - d.w / 2) + ',' + px(y - d.y - d.h / 2) + ') rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + Math.max(.01, k == null ? 1 : k).toFixed(3) + ')'; };
    K.root = a => { st.root.append(a.el); st.acts.push(a); }; K.home = d => ({ x: d.x + d.w / 2, y: d.y + d.h / 2 }); K.size = s => s * u / Math.max(q.miss.w, q.miss.h); K.hide = d => { d.el.style.visibility = 'hidden'; };
    K.place = K.gap ? K.home(q.miss) : { x: K.mid, y: K.cy };
    K.done = () => { clearActs(); q.cards.forEach(d => { d.el.style.transform = d.el.style.zIndex = ''; }); ask(q); };
    K.found = () => { st.acts.forEach(a => { a.el.style.zIndex = 4; }); found(q); K.later(clearActs, .5); }; return K;
  }

  /* ---------- the monkey ---------- */
  function monkey(q) {
    const { u, H } = st, M = st.monkey, hh = u * 3.6, y = H - u * .12, mid = st.tx + st.tw / 2, on = () => st && q === st.cur; M.el.hidden = false; S.fx('run'); S.fx('monkey');
    M.dash({ x: -u * 2.5, y, h: hh }, { x: mid - u * 1.2, y, h: hh }, .6, () => jump(0));
    const jump = k => { if (!on()) return; if (k === 2) return grab(); c.later(() => { if (on()) muddle(q, k === 1); }, 110); M.leap({ x: mid + [1.6, 0][k] * u, y, h: hh }, .43, u * 2, () => { S.fx('thump'); jump(k + 1); }, k); };
    const grab = () => { S.fx('zip', .3, 1.1); st.carry = { d: q.miss, who: M, t: 0 }; q.miss.el.style.zIndex = 9; c.later(() => { if (!on()) return; S.fx('monkey', .42, 1.1); S.fx('run'); M.dash(Object.assign({}, M.home), { x: -u * 4, y, h: hh }, .75, () => { if (!on()) return; M.el.hidden = true; st.carry = null; q.miss.el.style.transform = ''; ask(q); }); }, 330); };
  }
  /** Go runs after him: off on the left, a moment of noise, then the monkey flees across the screen and Go comes back with the card. */
  function chase(q) {
    q.phase = 'busy'; Sfx.unlock(); st.goBtn.classList.add('off'); st.pop.say(''); const { u, H, W } = st, M = st.monkey, G = st.go, y = H - u * .12, hh = u * 3.6, gh = u * 3, on = () => st && q === st.cur; st.trip = true; S.fx('zip');
    G.leap({ x: st.bx - u * 1.2, y, h: gh }, .34, u * .9, () => { S.fx('run'); G.dash(Object.assign({}, G.home), { x: -u * 2.5, y, h: gh }, .5, () => {
      if (!on()) return; S.fx('boing');
      c.later(() => {
        if (!on()) return; M.el.hidden = false; S.fx('run', .3, 1.1); M.dash({ x: -u * 2.5, y, h: hh }, { x: W + u * 3, y, h: hh }, 1.05, () => { M.el.hidden = true; });
        c.later(() => { if (!on()) return; const d = q.miss; d.el.style.visibility = ''; d.el.style.zIndex = 9; st.carry = { d, who: G, t: 9 }; G.dash({ x: -u * 3, y, h: gh }, { x: st.tx + st.tw / 2, y, h: gh }, .6, () => { if (on()) found(q); }); }, 260);
      }, 260);
    }); });
  }
  function found(q) { const r = q.miss.el.getBoundingClientRect(); st.carry = null; q.miss.el.style.visibility = 'hidden'; q.miss.el.style.transform = ''; S.fx('open'); show(q); const e = st.card, b = e.getBoundingClientRect(); if (e.animate) e.animate([{ transform: 'translate(' + px(r.left + r.width / 2 - b.left - b.width / 2) + ',' + px(r.top + r.height / 2 - b.top - b.height / 2) + ') scale(' + (r.width / b.width).toFixed(3) + ')', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'scale(1.04) rotate(-1deg)', offset: .75 }, { transform: 'none' }], { duration: 460 }); }

  /* ---------- the wind ---------- */
  function wind(q) {
    const { u } = st, P = st.puff, on = () => st && q === st.cur, at = (x, y, s, r) => 'translate(' + px(x * u) + ',' + px(y * u) + ') scale(' + s + ') rotate(' + r + 'deg)', go = (a, b, ms, e) => { P.style.transform = b; if (P.animate) P.animate([{ transform: a }, { transform: b }], { duration: ms, easing: e || 'ease-in-out' }); };
    P.hidden = false; P.classList.remove('blow'); const A = at(-6, .1, 1, -6), B = at(.15, .3, 1, 0), C = at(.35, .35, 1.3, -5), D = at(.75, .5, 1.02, 7); S.fx('swish'); go(A, B, 700, 'cubic-bezier(.2,.8,.4,1)');
    c.later(() => { if (!on()) return; S.fx('breath'); go(B, C, 950, 'cubic-bezier(.3,0,.4,1)'); }, 760);
    c.later(() => {
      if (!on()) return; P.classList.add('blow'); S.fx('blow'); go(C, D, 170, 'cubic-bezier(.2,1.6,.5,1)'); st.gust.style.display = ''; st.gust.classList.remove('on'); void st.gust.getBoundingClientRect(); st.gust.classList.add('on'); st.storm = { t: 0, cards: q.cards.map((d, i) => ({ d, a: Math.atan2(d.y + d.h / 2 - st.ty - st.th / 2, d.x + d.w / 2 - st.tx - st.tw / 2), rx: .16 + .3 * Math.random(), ry: .12 + .28 * Math.random(), w: 4.6 + Math.random() * 2.2, f: Math.random() * 6, land: -1, i })) };
      c.later(() => { if (on()) { S.fx('zip'); st.storm.eat = st.storm.t; } }, 1350);
      c.later(() => { if (!on()) return; st.pop.gulp(); S.fx('chomp'); q.miss.el.style.visibility = 'hidden'; st.pop.chew(true); }, 1790);
    }, 1760);
    c.later(() => { if (on()) { go(D, at(-7, -.6, 1, -10), 620, 'ease-in'); st.gust.style.display = 'none'; } }, 4350); c.later(() => { if (st) P.hidden = true; }, 4950);
    c.later(() => { if (on()) tidy(q); }, 3300);
  }
  /** Go jumps about on the table, and every time a few cards come down to their places. */
  function tidy(q) {
    const { u, H } = st, G = st.go, rest = q.cards.filter(d => d !== q.miss).sort((a, b) => a.x - b.x), k = rest.length > 5 ? 4 : 3, groups = Array.from({ length: k }, (_, i) => rest.filter((_, j) => Math.floor(j * k / rest.length) === i)); shuffle(groups); st.trip = true; S.fx('zip');
    const next = i => {
      if (!st || q !== st.cur) return; if (i === k) { return G.leap(Object.assign({}, st.rest), .5, u * 1.2, () => { st.trip = false; if (st && q === st.cur) { st.storm = null; q.cards.forEach(d => { d.el.style.transform = ''; d.el.style.zIndex = ''; }); ask(q); } }); }
      const g = groups[i], x = g.reduce((a, d) => a + d.x + d.w / 2, 0) / g.length; if (i) S.fx('hop', .2, 1 + i * .12); c.later(() => { if (st && st.storm) g.forEach(d => { st.storm.cards.find(o => o.d === d).land = st.storm.t; }); }, 130); G.leap({ x, y: H - u * .15, h: u * 2.6 }, .46, u * 1.9, () => { S.fx('place'); next(i + 1); }, i % 2);
    }; next(0);
  }
  function blowing(dt) {
    const s = st.storm; if (!s) return; s.t += dt; const { u, tx, ty, tw, th } = st, cx = tx + tw / 2, cy = ty + th * .46;
    s.cards.forEach(o => {
      const d = o.d, hx = d.x + d.w / 2, hy = d.y + d.h / 2, up = ease(clamp((s.t - o.i * .03) / .4, 0, 1)), down = o.land < 0 ? 0 : ease(clamp((s.t - o.land) / .42, 0, 1)), e = up * (1 - down), a = o.a + s.t * o.w; let x = cx + Math.cos(a) * o.rx * tw + Math.sin(s.t * 3 + o.f) * u * .3, y = cy + Math.sin(a) * o.ry * th + Math.cos(s.t * 4 + o.f) * u * .3, k = .72, m = e;
      if (d === st.cur.miss && s.eat) { const v = clamp((s.t - s.eat) / .44, 0, 1), p = st.pop.mouth(); x += (p.x - x) * v * v; y += (p.y - y) * v * v - Math.sin(v * Math.PI) * u; k = .72 * (1 - v) + .08 * v; m = 1; d.el.style.zIndex = 9; }
      d.el.style.transform = 'translate(' + px((x - hx) * m) + ',' + px((y - hy) * m) + ') rotate(' + (m * Math.sin(s.t * 5 + o.f) * 38).toFixed(1) + 'deg) scale(' + ((1 + (k - 1) * m) * (1 - .55 * m * Math.pow(Math.sin(s.t * 6 + o.f), 2))).toFixed(3) + ',' + (1 + (k - 1) * m).toFixed(3) + ')'; if (e > 0 && d !== st.cur.miss) d.el.style.zIndex = 5;
    });
  }
  function spit() { const q = st && st.cur; if (!q || q.phase !== 'ask') return; q.phase = 'busy'; Sfx.unlock(); st.popBtn.classList.add('off'); st.pop.chew(false); st.pop.say(''); show(q); S.outOfPop(st.card, st.pop, st.root); }

  /* ---------- the answer ---------- */
  function show(q) {
    const it = q.miss.it, p = hasPic(it); st.col = q.miss.col; st.card.replaceChildren(...[p && pic(it, 'pg-pic'), h('div', { class: 'pg-w' + (p ? '' : ' solo') }, c.word(it)), norm(it.clue) && h('div', { class: 'pg-clue' }, norm(it.clue)), h('div', { class: 'pg-row' }, c.canSpeak && S.speaker(() => c.say(it)), S.small('Next', () => close(false), 'pg-next'))].filter(Boolean));
    st.card.hidden = false; st.root.classList.add('told'); st.go.el.hidden = true; st.away = true; st.trip = false; layout(); main(st.dingBtn); q.phase = 'answer'; c.later(() => c.say(it), S.AFTER + 150);
  }
  function close(right) {
    const q = st && st.cur; if (!q || q.phase !== 'answer') return; q.phase = 'bye'; st.r++; if (st.r >= st.rounds) c.stopClock(); st.dingBtn.classList.add('off'); c.record(q.miss.it, right);
    if (right) { S.bell(.2); st.dingBtn.classList.add('ring'); S.friend(st.dingBtn.querySelector('img')); }
    c.later(() => { q.cards.forEach(d => { d.el.style.visibility = 'hidden'; }); st.gap.hidden = true; st.card.classList.add('bye'); c.later(() => { st.card.hidden = true; st.card.classList.remove('bye'); st.root.classList.remove('told'); round(); }, 220); }, right ? 900 : 0);
  }
  return {
    blurb: 'Look at the pictures. Then somebody takes one: the naughty monkey, the wind, a hungry monster, a frog… Shout out what’s missing.',
    options: [...old.options, { key: 'who', label: 'Who takes it?', choices: [['mix', 'Surprise'], ['monkey', 'The monkey'], ['wind', 'The wind'], ...Object.entries(PdgThieves).map(([k, t]) => [k, t.name])], def: 'mix' }],
    init(ctx) {
      c = ctx; const NS = 'http://www.w3.org/2000/svg'; st = { r: 0, rounds: +c.g.rounds || 5, gone: new Set(), bag: [], cur: null, col: S.COLS[0], pop: S.host(), go: S.go(), monkey: S.go('monkey'), carry: null, storm: null, acts: [], moves: [], trip: false, away: false };
      st.goBtn = S.button('Go!', '#5BC763', 1, press); st.popBtn = S.button('Pop!', '#6BA2FF', 3, spit); st.dingBtn = S.button('Ding!', BACK, 5, () => close(true), 'ding'); st.monkey.el.hidden = true; st.monkey.el.classList.add('top');
      st.gap = h('div', { class: 'pg-hole', hidden: true }, '?'); st.card = h('div', { class: 'pg-card pdg-w pdg-w3', hidden: true }); st.puff = h('div', { class: 'pg-puff', hidden: true }, S.img('puff'), S.img('puff-blow'));
      st.gust = document.createElementNS(NS, 'svg'); st.gust.setAttribute('class', 'pg-gust'); st.gust.style.display = 'none';
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.gap, st.pop.el, st.pop.bub, st.goBtn, st.popBtn, st.dingBtn, st.gust, st.puff, st.go.el, st.monkey.el, st.card)); st.pop.say(''); c.onResize(layout); layout();
    },
    start() {
      round();
      c.loop(dt => {
        if (!st) return; st.pop.frame(dt); if (!st.go.el.hidden) st.go.frame(dt); if (!st.monkey.el.hidden) st.monkey.frame(dt); blowing(dt); st.moves.slice().forEach(w => { if (!w.on()) return; w.t += dt; const v = Math.min(1, w.t / w.secs); w.fn(ease(v), v); if (v >= 1) { st.moves = st.moves.filter(x => x !== w); if (w.cb) w.cb(); } }); st.acts.forEach(a => a.draw()); const o = st.carry; if (!o || !o.who.pos) return;
        o.t += dt; const g = o.who.pos, d = o.d, e = ease(Math.min(1, o.t / .34)), s = 1 + (st.u * 2.3 / Math.max(d.w, d.h) - 1) * e, tx = g.x - d.x - d.w / 2, ty = g.y - g.h * .97 - d.h * s * .5 - d.y - d.h / 2;   // over his head, on his hands
        d.el.style.transform = 'translate(' + px(tx * e) + ',' + px(ty * e - Math.sin(e * Math.PI) * st.u * .8) + ') rotate(' + (Math.sin(o.t * 16) * 4 * e).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      });
    },
    destroy() { c = null; st = null; }
  };
});

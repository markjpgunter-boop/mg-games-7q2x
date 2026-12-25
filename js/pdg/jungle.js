'use strict';
/* ===================== JUNGLE MADNESS, new look (25 Dec 2026) =====================
   Mark's most popular game: it plays exactly as before (js/games/hide-and-seek.js, which the normal page still uses). Twelve real animals, drawn the Pop Ding Go way (tools/jungle/, pics/pdg/jungle/).
   The animals run away, the zookeeper after them; they sneak back, a cloud of dust, and everybody hides behind the word cards. Upstairs in the cage stands the black shadow of the one he wants. The class says a word, its card
   turns round. The wrong animal is doing something silly ("What's the hippo doing?" "He's dancing!") and stays on its card. A thing somebody left behind: the zookeeper walks into it ("Watch out!", js/pdg/jungle-jokes.js).
   The right one hops into the cage and moves downstairs, the others hide again. All caught = they break out, one of three endings (ENDS).
   JOKES = the twelve silly things: every animal can do all of them, and no two animals do the same one at the same time. Everything moves on the game's own clock in groups (group()): a tap on the next card just ends the joke's group (settle()).
   Pop, Ding and Go only come between two turns: Go catches the zookeeper by mistake in the first chase, Pop never finds a card to hide behind, Ding is the alarm bell on the cage. */
PdgShow.remake('hide', old => {
  let c = null, st = null, T = null; const S = PdgShow, ART = PdgJungleArt, px = v => v.toFixed(1) + 'px', PI = Math.PI, ease = q => q * q * (3 - 2 * q), back = v => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2), DIR = 'pics/pdg/jungle/';
  const NAMES = ['giraffe', 'tiger', 'lion', 'hippo', 'monkey', 'panda', 'alligator', 'zebra', 'gorilla', 'elephant', 'bear', 'rabbit'], ALSO = { hippo: 'hippopotamus', alligator: 'crocodile', rabbit: 'bunny', bear: 'teddy bear' };
  const LEFT = { giraffe: 'A twig!', tiger: 'A paw print!', lion: 'A crown!', hippo: 'A puddle!', monkey: 'A banana skin!', panda: 'Bamboo!', alligator: 'Teeth!', zebra: 'A tail!', gorilla: 'Coconuts!', elephant: 'A giant footprint!', bear: 'A honey pot!', rabbit: 'A carrot!' };
  /* what he is doing: the end of the sentence, and the sound (sounds/jungle/, made for this game) */
  const JOKES = { toilet: ['on the toilet', 'act-toilet'], shower: ['having a shower', 'act-shower'], read: ['reading', 'act-read'], dance: ['dancing', 'act-ballet'], drink: ['drinking', 'act-slurp'], sleep: ['sleeping', 'act-sleep'], brush: ['brushing his teeth', 'act-brush'], paint: ['painting', 'act-paint'], guitar: ['playing the guitar', 'act-music'], bike: ['riding a bike', 'act-bike'], cook: ['cooking', 'act-cook'], magic: ['doing magic', 'act-magic'] };
  const FAST = { rabbit: .9, monkey: .92, tiger: .94, lion: .96, zebra: .94, alligator: .98, giraffe: 1.02, panda: 1.05, bear: 1.06, gorilla: 1.05, hippo: 1.08, elephant: 1.1 };
  const COLS = ['#FFD430', '#5BC763', '#6BA2FF', '#FF9130', '#FF74B4', '#F03E40'], fx = S.fx, play = (n, v, r) => JmAudio.play(n, v, r), the = a => 'the ' + a, C0 = { x: -52, y: -34, w: 840, h: 1010, up: 74, mid: 560, low: 612, end: 880, sw: 520 };   // C0 = the cage in the numbers of its drawing (tools/jungle/zoo.py)
  const rot = (key, list) => { let b = []; try { b = JSON.parse(localStorage.getItem(key) || '[]').filter(x => list.includes(x)); } catch (e) { /* no storage */ } if (!b.length) b = shuffle(list.slice()); const x = b.shift(); try { localStorage.setItem(key, JSON.stringify(b)); } catch (e) { /* no storage */ } return x; };   // one after another, all before one comes back, also in the next game

  /* ---------- somebody on the screen ---------- */
  /** x, y = his feet, k = pixels for one unit of the drawing, r = turned (round his middle, or round his feet with pivot 0), sx / sy, face = -1: looks to the left, lift = higher, bump() = he wobbles. set(name, step): another picture; no step = it moves by itself. */
  function actor(name, k, z, home) {
    const el = h('div', { class: 'jz-a', style: 'z-index:' + (z || 1) }), pics = {}, A = { el, k, x: 0, y: 0, dx: 0, lift: 0, r: 0, sx: 1, sy: 1, face: 1, pivot: null, speed: 1, name: '', step: null, w: 0, h: 0 }; let t = 0, at = -1, sq = 0, sv = 0, was = '';
    A.set = (n, step) => {
      if (A.name !== n) {
        if (pics[A.name]) pics[A.name].box.style.display = 'none'; const a = ART[n]; if (!pics[n]) { const im = h('img', { src: DIR + n + '.webp', alt: '', draggable: 'false' }), box = h('div', { class: 'jz-p' }, im); im.style.width = a[2] * 100 + '%'; pics[n] = { box, im }; el.append(box); }
        const p = pics[n], K = A.k; p.box.style.cssText = 'left:' + px(-a[4] * K) + ';top:' + px(-a[5] * K) + ';width:' + px(a[0] * K) + ';height:' + px(a[1] * K); A.name = n; A.a = a; A.w = a[0] * K; A.h = a[1] * K; t = Math.random() * (a[2] > 1 && step == null ? a[3] * a[2] : 0); at = -1;
      }
      A.step = step == null ? null : step; return A;
    };
    A.size = k2 => { A.k = k2; const n = A.name, s = A.step; Object.values(pics).forEach(p => p.box.remove()); Object.keys(pics).forEach(q => delete pics[q]); A.name = ''; A.set(n, s); A.draw(0); };
    A.bump = v => { sv += v || 2; }; A.bye = () => { A.gone = true; el.remove(); };
    A.draw = dt => {
      const a = A.a, n = a[2]; if (n > 1) { t += dt * 1000 * A.speed; const i = Math.min(n - 1, A.step != null ? A.step : a[3] ? Math.floor(t / a[3]) % n : 0); if (i !== at) { at = i; pics[A.name].im.style.transform = 'translateX(' + (-100 * i / n) + '%)'; } }
      sv += (-sq * 340 - sv * 13) * dt; sq = clamp(sq + sv * dt, -.22, .26); const pv = A.pivot == null ? (a[5] - a[1] / 2) * A.k : A.pivot, s = 'translate(' + px(A.x + A.dx) + ',' + px(A.y + A.lift) + ')' + (A.r ? 'translateY(' + px(-pv) + ') rotate(' + A.r.toFixed(1) + 'deg) translateY(' + px(pv) + ')' : '') + ' scale(' + (A.sx * A.face * (1 + sq)).toFixed(3) + ',' + (A.sy * (1 - sq)).toFixed(3) + ')'; if (s !== was) el.style.transform = was = s;
    };
    A.set(name); (home || st.root).append(el); return A;
  }
  /** As big as it can be in a place w wide and hh high, standing on its floor. */
  const fitted = (name, w, hh) => { const a = ART[name]; return Math.min(w / a[0], hh / a[1]); };
  const stand = (A, w, hh) => { const a = A.a; A.x = w / 2 + (a[4] - a[0] / 2) * A.k; A.y = hh - (a[1] - a[5]) * A.k; };

  /* ---------- the clock: groups of movements that can be ended together ---------- */
  function group() {
    const G = { moves: [], acts: [], more: [] }; st.groups.add(G);
    G.run = (secs, fn) => new Promise(ok => { G.moves.push({ t: 0, secs: Math.max(.001, secs), fn, ok }); }); G.wait = s => G.run(s, null);
    G.actor = (n, k, z, home) => { const A = actor(n, k, z, home), bye = A.bye; A.bye = () => { bye(); G.acts = G.acts.filter(a => a !== A); }; G.acts.push(A); return A; };
    G.end = () => { G.acts.forEach(a => a.el.remove()); G.more.forEach(m => m.el && m.el.remove()); if (st) st.groups.delete(G); }; return G;
  }
  function tick(dt) {
    for (const G of [...st.groups]) {
      for (const w of G.moves.slice()) { w.t += dt; const v = Math.min(1, w.t / w.secs); if (w.fn) w.fn(ease(v), v); if (v >= 1) { w.off = true; w.ok(); } if (!st || !st.groups.has(G)) break; }
      if (!st) return; G.moves = G.moves.filter(w => !w.off); G.acts.forEach(a => a.draw(dt)); G.more.forEach(m => m.frame && m.frame(dt));
    }
    if (st.sayT > 0 && (st.sayT -= dt) <= 0) { const f = st.sayNext; st.sayNext = null; if (f) f(); }
    if (st.phase === 'look' && st.hintT > 0 && (st.hintT -= dt) <= 0) peek();
    st.parts.frame(dt);
  }

  /* ---------- where everything is ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), m = u * .2, tall = W < H * 1.08, P = tall ? W * .33 : clamp(W * .285, u * 3.6, H * .47), bh = clamp(H * .165, u * 1.4, u * 2.2); Object.assign(st, { u, W, H, tall });
    const mh = Math.min(H * .27, P * .92), ck = Math.min((P - m) / C0.w, (H - m * 2 - bh - mh) / (C0.h - 30)), K = st.cage; Object.assign(K, { k: ck, w: C0.w * ck, h: C0.h * ck }); K.x = m + (P - m - K.w) / 2; K.y = H - m * .6 - K.h; K.roof = K.y + (8 - C0.y) * ck; K.cx = K.x + (360 - C0.x) * ck;
    Object.assign(K.el.style, { left: px(K.x), top: px(K.y), width: px(K.w), height: px(K.h) }); const pc = (e, x, y, w, hh) => Object.assign(e.style, { left: (x - C0.x) / C0.w * 100 + '%', top: (y - C0.y) / C0.h * 100 + '%', width: w / C0.w * 100 + '%', height: hh / C0.h * 100 + '%' }); pc(K.shade, 360 - C0.sw / 2, C0.up + 14, C0.sw, C0.mid - C0.up - 26); pc(K.box, C0.x, C0.up - 10, C0.w, C0.mid - C0.up + 14); { const b = C0.mid - C0.up + 14; Object.assign(K.gate.style, { top: -(C0.up - 10 - C0.y) / b * 100 + '%', height: C0.h / b * 100 + '%' }); } pc(K.low, 64, C0.low - 4, 592, C0.end - C0.low + 4);
    K.sign.style.fontSize = px(56 * ck); st.manK = mh / 1090; st.bigK = Math.min(H * .43, W * .37) / 1090; st.manX = K.x + K.w * .4;
    const top = Math.max(m, K.roof - mh - bh - u * .16); Object.assign(st.bub.style, { left: px(m), top: px(top), width: px(P - m * .5), height: px(bh) }); st.tail.style.left = px(st.manX - m - u * .1); fitSay();
    const dh = mh * .5; Object.assign(st.ding.style, { height: px(dh), left: px(K.x + K.w - dh * 1.16), top: px(K.roof - dh * .97) });
    const tb = T ? u * (T.n > 2 ? 1.36 : 1.1) : 0; if (T) { Object.assign(T.el.style, { position: 'absolute', left: px(P + m * 2), top: px(m), width: px(W - P - m * 3), height: px(tb) }); T.fit(); }
    st.A = { x: P + m * 2.4, y: m + tb + (T ? m : 0), w: W - P - m * 3.8, h: H - m * 2.2 - tb - (T ? m : 0) }; st.P = P; if (!st.busyMan) atHome(); shape(); st.parts.size(W, H); heads();
  }
  function shape() {
    const { A, u } = st, n = st.cards.length; if (!n) return; const gap = u * .26, words = c.g.labels !== 'off'; let b = null;
    for (let k = 1; k <= n; k++) { const r = Math.ceil(n / k), w0 = (A.w - gap * (k - 1)) / k, h0 = (A.h - gap * (r - 1)) / r, w = Math.min(w0, h0 * 1.25), hh = Math.min(h0, w0 * 1.4), s = Math.min(w, hh * (words ? .78 : 1)) * (.8 + .2 * k * w * r * hh / A.w / A.h) - (k * r - n) * u * .1; if (!b || s > b.s) b = { s, k, r, w, h: hh }; }
    const gw = b.k * b.w + (b.k - 1) * gap, gh = b.r * b.h + (b.r - 1) * gap; st.slots = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / b.k), inRow = r === b.r - 1 ? n - r * b.k : b.k; return { x: A.x + (A.w - gw) / 2 + (b.k - inRow) * (b.w + gap) / 2 + (i % b.k) * (b.w + gap), y: A.y + (A.h - gh) / 2 + r * (b.h + gap), w: b.w, h: b.h }; });
    st.strip = words ? b.h * .22 : b.h * .16; st.cards.forEach(d => { d.p = st.slots[d.at]; Object.assign(d.el.style, { left: px(d.p.x), top: px(d.p.y), width: px(d.p.w), height: px(d.p.h) }); d.el.style.setProperty('--st', px(st.strip)); fitWord(d); if (d.act) { const n = d.act.name; inside(d, n, d.act.step); } });
  }
  /** The word on a card, outside and inside: as big as it can be, never cut off, never split in the middle. */
  function fitWord(d) { d.el.querySelectorAll('b').forEach(e => { const ins = e.parentNode.classList.contains('jz-strip'), max = st.strip * (ins ? .92 : 1) + 1; let f = Math.min(st.strip * .72, d.p.w * .17); e.style.fontSize = px(f); for (let i = 0; i < 50 && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > max); i++) e.style.fontSize = px(f *= .95); }); }

  /* ---------- the zookeeper on the roof, his bubble, the cage ---------- */
  function atHome() { const M = st.man; M.pivot = null; Object.assign(M, { x: st.manX, y: st.cage.roof, r: 0, lift: 0, dx: 0, sx: 1, sy: 1, face: 1 }); M.set('man-look'); if (Math.abs(M.k - st.manK) > .0001) M.size(st.manK); M.el.style.visibility = ''; M.el.style.zIndex = 6; M.draw(0); }
  function fitSay() { const e = st.txt, b = st.bub; if (b.hidden) return; let f = st.u * (st.txt.textContent.length < 12 ? .98 : .74); e.style.fontSize = px(f); const w = b.clientWidth * .92, hh = b.clientHeight * .84; for (let i = 0; i < 40 && w > 9 && (e.scrollWidth > w || e.offsetHeight > hh); i++) e.style.fontSize = px(f *= .95); }
  /** What the bubble says. col = its colour, secs and next = and then. nobody = no tail (he isn't on the roof). */
  function say(s, col, secs, next, nobody) { st.txt.textContent = s; st.bub.hidden = !s; st.bub.style.setProperty('--bc', col || '#fff'); st.bub.classList.toggle('free', !!nobody); st.bub.classList.remove('in'); void st.bub.offsetWidth; st.bub.classList.add('in'); fitSay(); st.sayT = secs || 0; st.sayNext = next || null; }
  const find = () => say('Find ' + the(st.target) + '!', '#FFF3BF');
  function gate(G, up, secs) { const g = st.cage.gate; return G.run(secs || .16, e => { g.style.transform = 'translateY(' + (-(up ? e : 1 - e) * 100) + '%)'; }).then(() => { if (!up) { fx('lock'); shakeCage(); } }); }
  function shakeCage(wild) { const e = st.cage.el; e.classList.remove('shake', 'wild'); void e.offsetWidth; e.classList.add(wild ? 'wild' : 'shake'); ring(wild); }
  function ring(wild) { const e = st.ding; e.classList.remove('ring', 'wild'); void e.offsetWidth; e.classList.add(wild ? 'wild' : 'ring'); }
  /** The black shadow upstairs (or the animal itself, in colour). */
  function shadow(a, colour) { const K = st.cage; K.shade.replaceChildren(); if (!a) return; const w = C0.sw, hh = C0.mid - C0.up - 26, k = fitted(a, w, hh), A = ART[a], e = h('img', { src: DIR + a + '.webp', alt: '', class: 'jz-sh' + (colour ? ' on' : '') }); Object.assign(e.style, { width: A[0] * k / w * 100 + '%', height: A[1] * k / hh * 100 + '%', left: (50 - A[0] * k / w * 50) + '%', bottom: 0 }); K.shade.append(e); }
  /** Downstairs: the ones he has caught, their heads one next to the other. The more he catches, the more they have to squeeze in. */
  function heads() {
    const K = st.cage; st.headG.acts.slice().forEach(a => a.bye()); const n = Math.max(2, st.down), two = n > 3, cols = two ? Math.ceil(n / 2) : n, W = 592 * K.k, H = (C0.end - C0.low + 4) * K.k, step = W / cols;
    st.caught.slice(0, st.down).forEach((a, i) => { const low = !two || i % 2 === 0, q = two ? Math.floor(i / 2) : i, s = H * (two ? .7 : .94), name = a + '-head', k = Math.min(fitted(name, step * 1.32, s), s / 330), A = st.headG.actor(name, k, low ? 2 : 1, K.low); A.x = step * (q + .5) + (two && !low ? step * .28 : 0) - (two ? step * .12 : 0) + W * .02; A.y = low ? H - 2 : H * .56; A.speed = .5 + Math.random() * .4; if (i === st.down - 1 && st.newHead) { A.bump(3); st.newHead = false; } });
  }

  /* ---------- the cards ---------- */
  /** A picture inside a card (behind the word). */
  function inside(d, name, step) { const w = d.p.w * .94, hh = d.p.h - st.strip - st.u * .42, thing = /^left-/.test(name), k = thing ? Math.min(fitted(name, w * .74, hh * .7), w / 420) : fitted(name, w, hh); if (d.act) d.act.bye(); const A = d.act = st.base.actor(name, k, 1, d.spot); A.set(name, step); stand(A, w, hh * (thing ? .97 : 1)); A.y += st.u * .16; return A; }
  function empty(d) { if (d.act) d.act.bye(); d.act = null; }
  /** The card turns round: on = we see what is behind it. */
  function flip(d, on, G) { return (G || st.base).run(.12, e => { d.el.style.transform = 'scaleX(' + Math.max(.02, 1 - e) + ')'; }).then(() => { d.el.classList.toggle('open', on); if (on) { const n = d.animal ? d.animal === st.target ? d.animal : d.animal + '-' + d.joke : 'left-' + d.left; inside(d, n); } else empty(d); return (G || st.base).run(.14, (e, v) => { d.el.style.transform = 'scaleX(' + Math.max(.02, back(v)).toFixed(3) + ')'; }); }).then(() => { d.el.style.transform = ''; }); }
  /** Who and what is behind the cards this round. */
  function hide() {
    const free = st.animals.filter(a => !st.caught.includes(a)), pool = shuffle(free.map(a => ({ animal: a })).concat(st.caught.map(a => ({ left: a })))), jokes = shuffle(Object.keys(JOKES)); st.target = st.order[st.ti];
    // every animal gets a joke of its own: none twice at the same time, and not the one it did last time
    const mine = {}; free.forEach(a => { const seen = st.did[a] || (st.did[a] = []); let i = jokes.findIndex(j => !seen.includes(j)); if (i < 0) { st.did[a] = []; i = 0; } mine[a] = jokes.splice(i, 1)[0]; if (a !== st.target) ready(a + '-' + mine[a]); });
    st.cards.forEach((d, i) => { Object.assign(d, { animal: pool[i].animal || null, left: pool[i].left || null, open: false, joke: pool[i].animal ? mine[pool[i].animal] : null }); if (d.left) ready('left-' + d.left); }); st.wrong = 0;
  }
  const ready = n => { if (st.pre.has(n)) return; const i = new Image(); i.src = DIR + n + '.webp'; st.pre.set(n, i); if (i.decode) i.decode().catch(() => {}); };

  /* ---------- the show at the beginning ---------- */
  const dim = on => st.root.classList.toggle('dim', on), mid = () => ({ x: st.A.x + st.A.w / 2, y: st.A.y + st.A.h / 2 });
  function show() { const G = st.show = group(); st.phase = 'show'; settle(); return G; }
  async function opening() {
    const G = show(), { W, H, u } = st, pack = st.animals, n = pack.length, k = Math.min(H * .4, W * .3) / 850, step = clamp(1.9 / n, .24, .38), lane = i => H * (.97 - (2 - i % 3) * .13); st.busyMan = true; st.man.el.style.visibility = 'hidden'; dim(true); st.skip.hidden = false; shadow(null); say('Whoa! They’re running away!', '#FFF3BF', 0, null, true);
    // 1. they run across, he runs after them, Go after him
    play('chase'); let end = 0; const cry = Math.max(1, Math.ceil(n / 4)); pack.forEach((a, i) => {
      const A = G.actor(a + '-run', k * [.86, .97, 1.08][i % 3], 30 + i % 3), secs = 2.2 * FAST[a], y = lane(i), x0 = -A.w, x1 = W + A.w; A.x = x0; A.y = y; if (i % cry === 0) G.wait(i * step + .32).then(() => play('ani-' + a, .85)); G.wait(i * step).then(() => G.run(secs, (e, v) => { A.x = x0 + (x1 - x0) * v; A.lift = -Math.abs(Math.sin(v * PI * 5)) * u * .3; })).then(() => A.bye()); end = Math.max(end, i * step + secs); dust(G, i * step, secs, y, x0, x1, 30);
    });
    const M = st.man; if (Math.abs(M.k - st.bigK * .92) > .001) M.size(st.bigK * .92); M.set('man-chase'); M.el.style.zIndex = 34; const y = H * .95, at = W * .66, late = (n - 1) * step + .3, t1 = 1.45; M.x = -W * .2; M.y = y; M.lift = M.r = 0; M.face = 1;
    const go = G2(G, H * .3, 36), N = G.actor('net', st.bigK * .9, 37); N.x = -W; N.pivot = 0; go.home = { x: -W * .3, y, h: H * .3 };
    await G.wait(late); M.el.style.visibility = ''; dust(G, 0, t1, y, 0, at, 33); G.wait(t1 - .95).then(() => { go.dash({ x: -W * .12, y, h: H * .3 }, { x: at - H * .3, y, h: H * .3 }, .95); fx('run'); }); let held = true; G.more.push({ frame() { if (!held) return; N.x = go.pos ? go.pos.x + H * .1 : -W; N.y = (go.pos ? go.pos.y : y) - H * .13; N.r = -28; } });
    await G.run(t1, (e, v) => { M.x = -W * .2 + (at + W * .2) * v; M.lift = -Math.abs(Math.sin(v * PI * 3)) * u * .2; }); held = false; M.set('man-oops'); M.bump(2.4); fx('swish', .4); const nx = N.x, ny = N.y;
    await G.run(.2, (e, v) => { N.x = nx + (at - H * .07 - nx) * v; N.y = ny + (y - 700 * M.k - ny) * v; N.r = -28 + 170 * e; }); fx('bonk'); N.x = M.x; N.y = y - 1010 * M.k; N.r = 180; M.bump(3); word('Oops!', go.pos.x - u * .8, y - H * .42); go.hop(); await G.wait(.62);
    go.dash(go.home, { x: W * 1.3, y, h: H * .3 }, .7); fx('run'); await G.wait(.12); M.set('man-chase'); await G.run(.7, (e, v) => { M.x = at + (W * 1.25 - at) * v * (.4 + .6 * v); M.lift = -Math.abs(Math.sin(v * PI * 2)) * u * .2; N.x = M.x + H * .02; N.y = y + M.lift - 1010 * M.k; }); M.el.style.visibility = 'hidden'; go.el.remove(); N.bye();
    // 2. on tiptoe they all come back
    say('Shh! They’re coming back!', '#FFF3BF', 0, null, true); const q = mid(), st2 = clamp(.9 / n, .1, .17), secs = 1.5; pack.slice(0, 2).forEach((a, i) => G.wait(.2 + i * .42).then(() => play('ani-' + a, .8)));
    pack.forEach((a, i) => { const A = G.actor(a, k * [.8, .9, 1][i % 3], 30 + i % 3), y0 = lane(i), y1 = q.y + A.h * .5; A.face = -1; A.x = W + A.w; A.y = y0; G.wait(i * st2).then(() => G.run(secs, (e, v) => { const s = v * 3, f = Math.floor(s), w = Math.min(1, (s - f) / .7), p = Math.min(1, (f + ease(w)) / 3); A.x = W + A.w + (q.x - W - A.w) * p; A.y = y0 + (y1 - y0) * p; A.lift = -Math.sin(w * PI) * u * .55; A.r = -Math.sin(w * PI) * 6; })).then(() => A.bye()); });
    await G.wait((n - 1) * st2 + secs);
    // 3. dust, and 4. nobody there … but Pop
    say('Where are they hiding?', '#FFF3BF', 0, null, true); await cloud(G, 1.25, true); await pop(G);
    M.set('man-walk'); M.face = -1; M.x = W + st.bigK * 300; M.y = q.y + 420 * M.k; M.el.style.visibility = ''; const x0 = M.x; await G.run(.72, (e, v) => { M.x = x0 + (q.x - x0) * v; }); M.face = 1; M.set('man-look', 0); M.bump(1.6); fx('place'); await G.wait(.36); M.face = -1; await G.wait(.36); M.set('man-oops'); M.bump(2); fx('hmm', .3); await G.wait(.3); await leapHome(G);
    st.skip.hidden = true; await want(G); G.end(); search();
  }
  /** Go in a group: he has his own way of moving (show.js). */
  function G2(G, hh, z) { const g = S.go(); g.el.style.zIndex = z; g.home = { x: -999, y: 0, h: hh }; st.root.append(g.el); G.more.push(g); return g; }
  function dust(G, late, secs, y, x0, x1, z) { for (let i = 1; i < 5; i++) G.wait(late + secs * i / 5).then(() => { const x = x0 + (x1 - x0) * i / 5 - st.u; if (x < 0 || x > st.W) return; const P = G.actor('puff', st.u / 210, z - 1); P.x = x; P.y = y; G.run(.4, (e, v) => { P.lift = -v * st.u * .35; P.sx = P.sy = .5 + v * .7; P.el.style.opacity = v > .5 ? 2 - 2 * v : 1; }).then(() => P.bye()); }); }
  const word = (s, x, y) => { const w = h('b', { class: 'pg-word jz-word', style: 'left:' + px(clamp(x, st.u, st.W - st.u * 3)) + ';top:' + px(Math.max(y, st.u * 1.2)) }, s); st.root.append(w); setTimeout(() => w.remove(), 1100); };
  /** A cartoon fight in the middle of the cards: everybody's head comes out for a moment. */
  async function cloud(G, secs, first) {
    const q = mid(), k = Math.min(st.A.w * .74 / 1170, st.A.h * .92 / 900), C = G.actor('cloud', k, 32); C.x = q.x; C.y = q.y + 450 * k; play('kerfuffle'); const who = shuffle(st.animals.filter(a => !st.caught.includes(a)));
    G.run(.18, (e, v) => { C.sx = C.sy = Math.max(.05, back(v)); }); const outs = Array.from({ length: Math.round(secs / .17) }, (_, i) => G.wait(.12 + i * .15).then(async () => { const a = who[i % who.length], H = G.actor(a + '-head', k * .95, 31), an = (i * 137 + 20) * PI / 180, X = Math.cos(an) * 540 * k, Y = Math.sin(an) * 390 * k; H.r = X > 0 ? 20 : -20; H.step = 0; await G.run(.34, (e, v) => { const p = .45 + .75 * Math.sin(v * PI); H.x = q.x + X * p; H.y = q.y + Y * p + H.h * .5; }); H.bye(); }));
    await G.run(secs, (e, v) => { C.dx = Math.sin(v * 40) * st.u * .12; C.r = Math.sin(v * 22) * 3; }); await Promise.all(outs); if (first) dim(false); await G.run(.26, (e, v) => { C.sx = C.sy = 1 + .25 * v; C.el.style.opacity = 1 - v; }); C.bye(); st.cards.forEach((d, i) => G.wait(i * .02).then(() => jump(d)));
  }
  const jump = d => { d.el.classList.remove('hop'); void d.el.offsetWidth; d.el.classList.add('hop'); };
  /** Pop wants to hide too, but there is never a card left for him. */
  async function pop(G) { const q = mid(), hh = st.H * .3, e = S.img('pop', 'jz-pop'), P = { el: e }; e.style.height = px(hh); st.root.append(e); G.more.push(P); const w = hh * .845, put = (x, y, r, sy) => { e.style.transform = 'translate(' + px(x - w / 2) + ',' + px(y - hh) + ') rotate(' + (r || 0) + 'deg) scale(1,' + (sy || 1) + ')'; }, y = q.y + hh * .5; put(q.x, y); fx('pop'); word('Oops!', q.x + w * .2, y - hh * 1.02); await G.run(.62, (_, v) => put(q.x, y, Math.sin(v * 20) * 5 * (1 - v), 1 - .12 * Math.sin(v * PI * 3) * (1 - v))); fx('hop', .24); await G.run(.62, (_, v) => { const s = v * 4, f = s % 1; put(q.x + (st.W + w - q.x) * v, y + (st.H * .95 - y) * v - Math.sin(f * PI) * st.u * .7, 10 * Math.sin(f * PI)); }); e.remove(); }
  async function leapHome(G, secs) { const M = st.man, x = M.x, y = M.y + M.lift, k0 = M.k, s0 = M.sy, r0 = M.r % 360; fx('zip', .24); const k1 = st.manK; await G.run(secs || .42, (e, v) => { M.x = x + (st.manX - x) * v; M.lift = 0; M.y = y + (st.cage.roof - y) * v - st.H * .5 * v * (1 - v); M.sx = M.sy = s0 + (k1 / k0 - s0) * e; M.r = r0 * (1 - v); }); home(); st.man.bump(2); shakeCage(); fx('place', .3); }
  function home() { st.busyMan = false; atHome(); }
  /** The next shadow comes up in the cage (and with "Watch carefully" the animal shows where it hides). */
  async function want(G) { c.progress(st.ti + 1, st.n); shadow(st.target); const e = st.cage.shade.firstChild; fx('open', .24); await G.run(.24, (_, v) => { e.style.transform = 'translateY(' + (100 - 100 * back(v)).toFixed(1) + '%)'; }); e.style.transform = ''; if (c.g.how === 'watch') await watch(G); }
  async function watch(G) {
    const d = st.cards.find(x => x.animal === st.target); if (!d) return; say('Watch! Where’s ' + the(st.target) + ' going?', '#FFF3BF'); const K = st.cage, A = G.actor(st.target + '-run', fitted(st.target, C0.sw * K.k, 440 * K.k), 32), x0 = K.cx, y0 = K.y + (C0.mid - C0.y) * K.k, x1 = d.p.x + d.p.w / 2, y1 = d.p.y + d.p.h * .92; shadow(null); await gate(G, true); await G.run(.62, (e, v) => { A.x = x0 + (x1 - x0) * v; A.y = y0 + (y1 - y0) * v; A.lift = -Math.abs(Math.sin(v * PI * 2)) * st.u * 1.3; }); fx('hop', .24);
    d.el.classList.add('peek'); await G.run(.3, (e, v) => { d.front.style.transform = 'perspective(' + px(d.p.w * 4) + ') rotateY(' + -62 * Math.min(1, v * 3) + 'deg)'; A.sx = A.sy = 1 - .75 * e; A.lift = -d.p.h * .3 * e; }); A.bye(); fx('pop'); await G.run(.14, e => { d.front.style.transform = 'perspective(' + px(d.p.w * 4) + ') rotateY(' + -62 * (1 - e) + 'deg)'; }); d.front.style.transform = ''; d.el.classList.remove('peek'); shadow(st.target); gate(G, false); await G.wait(.2);
    say('Keep watching!', '#FFF3BF'); const n = { slow: 3, medium: 5, fast: 7 }[c.g.speed] || 5, secs = { slow: .68, medium: .46, fast: .31 }[c.g.speed] || .46; let was = null;
    for (let i = 0; i < n; i++) {
      let a, b; do { [a, b] = shuffle(st.cards.slice()); } while (was && was.includes(a) && was.includes(b) && st.cards.length > 2); was = [a, b]; const pa = a.p, pb = b.p, dx = pb.x - pa.x, dy = pb.y - pa.y, L = Math.hypot(dx, dy) || 1; fx('swish'); a.el.style.zIndex = b.el.style.zIndex = 5;
      await G.run(secs, (e, v) => { const q = Math.sin(v * PI) * st.u * .9, t = (o, s) => { o.el.style.transform = 'translate(' + px(s * dx * e - s * dy / L * q) + ',' + px(s * dy * e + s * dx / L * q) + ')'; }; t(a, 1); t(b, -1); }); [a.at, b.at] = [b.at, a.at]; [a, b].forEach(o => { o.el.style.transform = o.el.style.zIndex = ''; }); shape(); fx('place', .24); await G.wait(.06);
    }
  }
  /** The teacher doesn't want to see the whole chase this time. */
  function skip() { if (!st || st.phase !== 'show' || st.skip.hidden) return; st.show.end(); st.skip.hidden = true; st.root.querySelectorAll('.jz-word').forEach(e => e.remove()); st.cards.forEach(d => { d.front.style.transform = d.el.style.transform = d.el.style.zIndex = ''; d.el.classList.remove('peek'); }); dim(false); home(); const G = show(); want(G).then(() => { G.end(); search(); }); }

  /* ---------- the search ---------- */
  function search() { st.phase = 'look'; st.hintT = c.g.peek === 'time' ? 7.2 : 0; find(); }
  /** A friendly hint: his own card opens a little, like a door, and he looks out. */
  async function peek() {
    const d = st.cards.find(x => x.animal === st.target); if (!d || d.open || d.peeking || st.phase !== 'look') return; if (st.joke) { st.hintT = .8; return; } d.peeking = true; const G = st.peekG = group(), k = fitted(st.target + '-head', d.p.w * .6, d.p.h * .56), A = G.actor(st.target + '-head', k, 1, d.spot); A.step = 0; const w = d.p.w * .94, y = (d.p.h - st.strip) * .86, x0 = w * .42, x1 = w * .69; d.el.classList.add('peek'); fx('open', .3);
    const door = q => { d.front.style.transform = 'perspective(' + px(d.p.w * 3.4) + ') rotateY(' + (-70 * q).toFixed(1) + 'deg)'; }; A.y = y; await G.run(.26, (e, v) => { door(back(v)); A.x = x0 + (x1 - x0) * e; }); await G.wait(.42); A.step = 1; await G.wait(.32); A.step = 0; await G.wait(.36); fx('place', .3); await G.run(.12, e => door(1 - e)); shut(d); st.hintT = c.g.peek === 'time' ? 7.2 : 0;
  }
  function shut(d) { if (st.peekG) st.peekG.end(); st.peekG = null; d.peeking = false; d.front.style.transform = ''; d.el.classList.remove('peek'); }
  /** Whatever joke is going on is over at once: he is back on the roof, the thing is back on its card. */
  function settle() { if (st.joke) { const J = st.joke; st.joke = null; J.end(); if (J.card && J.card.act) J.card.act.el.style.visibility = ''; st.cue.hidden = true; home(); } st.sayT = 0; st.sayNext = null; }
  async function look(d) {
    if (!st || st.phase !== 'look' || d.open) return; Sfx.unlock(); settle(); const p = st.cards.find(x => x.peeking); if (p) shut(p); st.hintT = 0; d.open = true; play('flip', .65); const hit = d.animal === st.target; if (hit) st.phase = 'hit'; const my = st.round; await flip(d, true); if (!st || my !== st.round) return;
    if (hit) return found(d); if (T) T.nextTurn(); st.wrong++; if (d.animal) silly(d); else if (st.phase === 'look') ouch(d);
  }
  function silly(d) {
    const [verb, snd] = JOKES[d.joke]; st.did[d.animal].push(d.joke); d.act.bump(2.6); play(snd); if (st.phase !== 'look') return; st.man.set('man-oops'); st.man.bump(1.6);
    say('What’s ' + the(d.animal) + ' doing?', '#fff', 1.7, () => { if (st.phase !== 'look') return; st.man.set('man-look'); say('He’s ' + verb + '!', '#D9F2DB', 2.8, () => { if (st.phase === 'look') { find(); hint(); } }); });
  }
  const hint = () => { st.hintT = c.g.peek === 'two' && st.wrong >= 2 ? .5 : c.g.peek === 'time' ? 7.2 : 0; };
  /** Something that a caught animal has left behind. He walks to it … "Watch out!" */
  async function ouch(d) {
    const J = st.joke = group(); J.card = d; const M = st.man, { u, H, W } = st, a = d.act, r = d.p, k = st.bigK, gx = r.x + st.u * .12 + a.x + (a.a[0] / 2 - a.a[4]) * a.k, gy = r.y + st.u * .12 + a.y + (a.a[1] - a.a[5]) * a.k, y = Math.max(gy, 1090 * k + u * .55); a.bump(2.4); fx('pop', .24); say(LEFT[d.left], '#fff'); st.busyMan = true;
    const x0 = Math.max(gx - Math.max(r.w * 1.25, H * .42), W * .07), x1 = gx - 120 * k, hx = M.x, hy = M.y; await J.wait(.16); M.el.style.zIndex = 33; M.size(k); M.set('man-spin', 0); fx('zip', .24); const q0 = st.manK / k; await J.run(.36, (e, v) => { M.x = hx + (x0 - hx) * v; M.y = hy + (y - hy) * v - H * .3 * v * (1 - v); M.sx = M.sy = q0 + (1 - q0) * e; }); M.set('man-walk'); M.bump(1.6);
    // the thing comes off its card, so it can move (from the top row it drops down to where he walks)
    const B = J.actor('left-' + d.left, a.k, 32); B.x = r.x + u * .12 + a.x; B.y = r.y + u * .12 + a.y; a.el.style.visibility = 'hidden'; const again = st.hurt[d.left], by = B.y, fall = y - gy; st.hurt[d.left] = 1; if (fall > 4) J.run(.34, (e, v) => { B.y = by + fall * v * v; }).then(() => { B.bump(2.4); fx('place', .3); });
    st.cue.hidden = false; st.cue.style.top = px(r.y + r.h / 2 > H * .5 ? st.A.y + u * .1 : H - u * 1.75); st.cue.classList.remove('in'); void st.cue.offsetWidth; st.cue.classList.add('in'); fx('whistle', .16); await J.run(.95, (e, v) => { M.x = x0 + (x1 - x0) * v; }); st.cue.hidden = true;
    const K = { M, thing: B, x: gx, y, k, u, W, H, first: true, homeX: st.manX, homeY: st.cage.roof, homeK: st.manK, run: J.run, wait: J.wait, actor: J.actor, fx, say: s => say(s), roar: (n, r2) => play('ani-' + n, .6, r2), shake: v => { const e = st.root; e.style.setProperty('--sh', px(u * .22 * v)); e.classList.remove('quake'); void e.offsetWidth; e.classList.add('quake'); }, burst: (x, yy, cols, n, life) => st.parts.burst({ x, y: yy, n, cols, sp: H * .5, size: u * .16, life: life || 1, g: H * .8, shape: 'dot', drag: 1.6 }) };
    const how = await PdgOuch[again ? 'again' : d.left](K); a.el.style.visibility = ''; B.bye(); if (how === 'there') { home(); st.man.bump(3); shakeCage(); } else { if (how !== 'as') M.set('man-spin', 0); await leapHome(J, .4); } st.joke = null; J.end(); if (st.phase === 'look') { find(); hint(); }
  }

  /* ---------- found ---------- */
  async function found(d) {
    const G = show(); st.phase = 'hit'; const { u, H } = st, a = st.target, K = st.cage, A = d.act; st.round++; c.record(d.it, true); play('ani-' + a); G.wait(.3).then(() => play('caught')); S.bell(.16); if (S.friends().length < 30) S.friend(d.el); st.man.set('man-cheer'); say('Yes! You found ' + the(a) + '!', '#BFEBC2'); if (T) T.add(T.turn, 1); d.el.classList.add('hit'); ring();
    const cx = d.p.x + d.p.w / 2, cy = d.p.y + d.p.h / 2; st.parts.burst({ x: cx, y: cy, n: 26, cols: COLS, sp: H * .5, size: u * .2, life: 1, g: H * .3, shape: 'star', drag: 1.8 }); G.run(.95, (e, v) => { A.lift = -Math.abs(Math.sin(v * PI * 3)) * d.p.h * .07; st.man.lift = -Math.abs(Math.sin(v * PI * 3)) * u * .3; }); await G.wait(.95); st.man.lift = 0;
    // into the cage
    const R = G.actor(a + '-run', Math.max(A.k, st.bigK * .5), 32), k1 = fitted(a, C0.sw * K.k, 440 * K.k) / R.k, x1 = K.cx, y1 = K.y + (C0.mid - C0.y) * K.k; R.face = -1; const x0 = d.p.x + d.p.w / 2, y0 = d.p.y + d.p.h - st.strip; empty(d); gate(G, true, .2); fx('open', .3); shadow(null); fx('hop', .24); await G.run(.84, (e, v) => { R.x = x0 + (x1 - x0) * v; R.y = y0 + (y1 - y0) * v; R.lift = -Math.abs(Math.sin(v * PI * 3)) * u * 1.1 * (1 - v * .5); R.sx = R.sy = 1 + (k1 - 1) * e; }); R.bye(); shadow(a, true); await gate(G, false, .12); fx('clank', .26);
    st.caught.push(a); st.ti++; await G.wait(.5); const e = K.shade.firstChild; if (e) await G.run(.2, q => { e.style.transform = 'translateY(' + q * 110 + '%)'; }); shadow(null); st.down = st.caught.length; st.newHead = true; heads(); fx('pop', .3, .8); await G.wait(.4); st.man.set('man-look'); if (st.ti >= st.n) { G.end(); ending(); } else { G.end(); next(); }
  }
  /** The others hide again; every card stays. */
  async function next() {
    const G = show(), { u } = st, q = mid(); say('Hide again!', '#FFF3BF'); const outs = st.cards.filter(d => d.open && d.animal && d.act), left = [];
    outs.forEach(d => { const A = G.actor(d.animal, fitted(d.animal, d.p.w * .9, d.p.h * .72), 31), x0 = d.p.x + d.p.w / 2, y0 = d.p.y + d.p.h - st.strip; if (x0 > q.x) A.face = -1; left.push(G.run(.42, (e, v) => { A.x = x0 + (q.x - x0) * v; A.y = y0 + (q.y + A.h * .4 - y0) * v; A.lift = -4 * u * 1.1 * v * (1 - v); }).then(() => A.bye())); });
    fx('hop', .24); st.cards.filter(d => d.open).forEach(d => { d.el.classList.remove('hit'); flip(d, false, G); }); await G.wait(outs.length ? .44 : .3); hide(); await cloud(G, 1.0); if (st.ti % 3 === 2) await pop(G); if (T) T.nextTurn(); await want(G); G.end(); search();
  }

  /* ---------- they break out: three endings, a different one every time ---------- */
  /** A place for everybody on both sides of the middle (wide = how much room that needs), two rows, nobody behind somebody else. Bottom right is the Finish button. */
  function places(n, wide) {
    const { W, H, u } = st, x0 = mx(), rows = [[u * .15, x0 - wide / 2, .97, 34], [x0 + wide / 2, W - u * 4.9, .97, 34], [x0 + wide / 2, W - u * .15, .6, 30], [u * .15, x0 - wide / 2, .6, 30]].map(([a, b, y, z]) => ({ a, w: b - a, y, z, n: 0 }));
    for (let i = 0; i < n; i++) rows.reduce((b, q) => q.w / (q.n + 1) > b.w / (b.n + 1) + 1 ? q : b).n++; return shuffle(rows.flatMap(q => Array.from({ length: q.n }, (_, i) => ({ x: q.a + q.w * (i + .5) / q.n, y: H * q.y, w: Math.min(q.w / q.n * .98, H * .5), h: H * (q.z > 32 ? .37 : .35), z: q.z }))));
  }
  const mx = () => (st.W - st.u * 4.6) / 2;
  async function party(G, wide, x0, y0) { const list = places(st.n, wide), jokes = shuffle(['dance', 'guitar', 'dance', 'cook', 'dance', 'magic']); st.animals.forEach((a, i) => { const p = list[i], name = a + '-' + jokes[i % jokes.length], A = G.actor(a + '-run', fitted(name, p.w, p.h), p.z); A.x = x0; A.y = y0; A.sx = A.sy = .4; if (p.x < x0) A.face = -1; ready(name); G.wait(i * .06).then(() => G.run(.75, (e, v) => { A.x = x0 + (p.x - x0) * v; A.y = y0 + (p.y - y0) * v; A.lift = -4 * st.H * .16 * v * (1 - v); A.sx = A.sy = .4 + .6 * v; })).then(() => { A.set(name); A.face = i % 2 ? -1 : 1; A.bump(2.4); }); }); st.animals.slice(0, 3).forEach((a, i) => G.wait(.18 + i * .34).then(() => play('ani-' + a, .85))); await G.wait(.75 + st.n * .06); }
  const cageTo = (q) => { st.cage.el.classList.remove('shake', 'wild'); st.cage.el.style.transform = 'translate(' + px(q.x) + ',' + px(q.y) + ') rotate(' + (q.r || 0).toFixed(1) + 'deg) scale(' + (q.k || 1).toFixed(3) + ')'; };
  const ENDS = {
    /* he throws his net … over himself */
    async net(G) {
      const { W, H, u } = st, M = st.man, y = H * .96, x = mx(); st.down = 0; heads(); cageOff(G); party(G, 560 * st.bigK, st.cage.cx, st.cage.y + st.cage.h); st.busyMan = true; M.el.style.zIndex = 33; M.size(st.bigK * 1.1); M.set('man-chase'); fx('zip'); await G.run(.5, (e, v) => { M.x = st.manX + (W * .05 - st.manX) * v; M.y = st.cage.roof + (y - st.cage.roof) * v * v; }); await G.run(.75, (e, v) => { M.x = W * .05 + (x - W * .05) * v; M.lift = -Math.abs(Math.sin(v * PI * 2)) * u * .3; }); M.lift = 0; M.set('man-slip'); fx('slide'); await G.run(.4, (e, v) => { M.lift = -4 * H * .1 * v * (1 - v); M.r = -300 * v; }); M.r = M.lift = 0; M.set('man-tangled'); M.bump(3.4); fx('thump'); play('wrong-animal', .85); quake(1);
    },
    /* the cage gets up and runs away, with him on the roof */
    async run(G) {
      const { W, H, u } = st, K = st.cage, M = st.man; st.busyMan = true; st.root.append(K.el); const L = G.actor('cage-legs', K.k, 1, K.legs), lh = 175; L.x = 0; L.y = 0; L.el.style.visibility = 'hidden'; let q = { x: 0, y: 0, k: 1, r: 0 }; const ride = () => { cageTo(q); const kx = q.k, ox = K.x + K.w / 2 + q.x, oy = K.y + K.h + q.y; M.sx = M.sy = kx; M.x = ox + (st.manX - K.x - K.w / 2) * kx; M.y = oy - (K.y + K.h - K.roof) * kx; M.r = q.r; };
      M.el.style.zIndex = 41; M.set('man-oops'); fx('strain', .3); L.el.style.visibility = ''; await G.run(.4, e => { q.y = -lh * K.k * e; ride(); }); M.set('man-spin'); fx('run'); play('chase'); const trot = v => { q.r = Math.sin(v * 34) * 2.4; }; await G.run(1.5, (e, v) => { q.x = (W * 1.15) * v * (.3 + .7 * v); q.y = -lh * K.k - Math.abs(Math.sin(v * 24)) * u * .3; trot(v); ride(); }); await G.wait(.25); fx('run');
      const k2 = Math.min(1.25, (H * .74) / K.h), x2 = mx() - K.x - K.w / 2, x0 = -W * .7; q.k = k2; await G.run(1.25, (e, v) => { q.x = x0 + (x2 - x0) * (1 - (1 - v) * (1 - v)); q.y = -lh * K.k * k2 - u * .15 - Math.abs(Math.sin(v * 22)) * u * .3; trot(v); ride(); }); fx('skid'); const X = q.x, Y = q.y; q.r = 0; ride();
      M.set('man-fly'); fx('fall', .26, 1.2); const ax = M.x, my = M.y, bx = Math.max(st.bigK * 330, mx() - K.w * k2 / 2 - st.bigK * 330); await G.run(.6, (e, v) => { M.x = ax + (bx - ax) * v; M.y = my + (H * .96 - my) * v * v - H * .2 * v * (1 - v); M.r = 360 * v; }); M.r = 0; M.size(st.bigK); M.sx = M.sy = 1; M.set('man-sit'); M.bump(3.4); fx('thump'); quake(.8); play('wrong-animal', .85); [['pop', .61, .97, .32], ['ding', .65, .5, .27], ['go', .905, .64, .32]].forEach(([n, x, yy, hh], i) => { const e = S.img(n, 'jz-fan'); e.style.cssText = 'height:' + px(H * hh) + ';left:' + px(Math.min(W * x, W - H * hh * 1.06) - H * hh * .3) + ';top:' + px(H * (yy - hh)) + ';animation-delay:' + i * -.17 + 's;--fr:' + (i % 2 ? -6 : 5) + 'deg'; G.more.push({ el: e }); st.root.append(e); });
      G.more.push({ t: 0, frame(dt) { this.t += dt; q.x = X; q.y = Y - Math.abs(Math.sin(this.t * 6)) * u * .35; q.r = Math.sin(this.t * 6) * 2; cageTo(q); } }); st.animals.slice(0, 2).forEach((a, i) => G.wait(i * .4).then(() => play('ani-' + a, .8)));
    },
    /* a fight, and when the dust goes away somebody else is in the cage */
    async locked(G) {
      const { W, H, u } = st, K = st.cage, M = st.man; st.busyMan = true; st.down = 0; heads(); const k2 = Math.min(1.2, H * .64 / K.h), x2 = mx() - K.x - K.w / 2, cx = K.x + K.w / 2 + x2, cy = H * .55; M.set('man-spin'); M.el.style.zIndex = 33; const ax = M.x, my = M.y; await G.run(.5, (e, v) => { M.x = ax + (cx - ax) * v; M.y = my + (H * .75 - my) * v - H * .3 * v * (1 - v); M.r = 360 * v; }); M.el.style.visibility = 'hidden';
      const ck = H * .95 / 900, C = G.actor('cloud', ck, 45); C.x = cx; C.y = cy + 450 * ck; play('kerfuffle'); await G.run(.16, (e, v) => { C.sx = C.sy = back(v); }); st.root.append(K.el); K.el.style.zIndex = 32; cageTo({ x: x2, y: -u * .1, k: k2 }); K.in.hidden = K.front.hidden = false; const last = st.order[st.n - 1], top = G.actor(last + '-roof', H * .3 / 830, 36), roofY = K.y + K.h - u * .1 - (K.y + K.h - K.roof) * k2; top.x = cx; top.y = roofY; ready(last + '-roof');
      await G.run(.85, (e, v) => { C.dx = Math.sin(v * 44) * u * .16; C.r = Math.sin(v * 24) * 4; }); const rest = st.animals.filter(a => a !== last), all = st.animals; st.animals = rest; const n0 = st.n; st.n = rest.length; party(G, K.w * k2 * .96, cx, H * .9); st.n = n0; st.animals = all; await G.run(.3, (e, v) => { C.sx = C.sy = 1 + .3 * v; C.el.style.opacity = 1 - v; }); C.bye(); top.bump(3); fx('lock'); fx('clank', .26); play('wrong-animal', .85); quake(.6); G.more.push({ t: 0, frame(dt) { this.t += dt; top.lift = -Math.abs(Math.sin(this.t * 5)) * u * .25; } });
    }
  };
  const quake = v => { const e = st.root; e.style.setProperty('--sh', px(st.u * .22 * v)); e.classList.remove('quake'); void e.offsetWidth; e.classList.add('quake'); };
  const cageOff = G => { const K = st.cage; G.wait(1.1).then(() => { fx('fall', .2); return G.run(.5, e => cageTo({ x: 0, y: (st.H - K.y + 20) * e, r: -14 * e })); }); };
  async function ending() {
    const G = show(), { u, W, H } = st; st.phase = 'end'; c.stopClock(); shakeCage(true); play('breakout'); fx('ding', .2); say('Oh no! …', '#FFD9D9'); st.man.set('man-oops'); await G.wait(.6); say(''); st.root.classList.add('end'); await gate(G, true, .14); fx('open'); st.parts.burst({ x: st.cage.cx, y: st.cage.y + st.cage.h * .4, n: 55, cols: COLS, sp: Math.min(W, H) * .65, size: u * .2, life: 1.5, g: H * .45, shape: 'paper', drag: 1.4 });
    const e = h('div', { class: 'jz-title pdg-w pdg-w3', style: '--c:#FFD430' }, 'Breakout!'); st.root.append(e); const z = u * 1.6; e.style.fontSize = px(z); Object.assign(e.style, { left: px(mx() - e.offsetWidth / 2), top: px(u * .25) }); G.wait(2.9).then(() => G.run(.25, q => { e.style.transform = 'scale(' + Math.max(.02, 1 - q).toFixed(3) + ') rotate(' + (-2 - 20 * q) + 'deg)'; })).then(() => e.remove()); st.title = e; G.run(.3, (_, v) => { e.style.transform = 'scale(' + Math.max(.02, back(v)).toFixed(3) + ') rotate(' + (-10 * (1 - v) - 2) + 'deg)'; });
    const how = rot('wg.jmEnd', Object.keys(ENDS)); st.last = how; await ENDS[how](G); st.parts.firework(W * .2, H * .3, COLS); st.parts.firework(W * .62, H * .26, COLS); fx('fanfare', .3); st.fin.hidden = false; st.fin.classList.add('in'); G.wait(1.6).then(() => st.parts.firework(W * .42, H * .24, COLS)); await G.wait(14); if (st && st.phase === 'end') c.finish();
  }

  /* ---------- a new game ---------- */
  function begin() {
    const n = st.n, items = shuffle(c.items.slice()).slice(0, n), words = items.map(it => norm(it.word).toLowerCase()), on = a => words.some(w => (' ' + w + ' ').replace(/s /g, ' ').includes(' ' + a + ' ') || ALSO[a] && w.includes(ALSO[a]));
    // an animal that is on one of the cards hides only if there aren't enough others ("Find the rabbit!" with a rabbit on a card)
    const all = shuffle(NAMES.slice()); st.animals = shuffle(all.filter(a => !on(a)).concat(all.filter(on)).slice(0, n)); st.order = shuffle(st.animals.slice());
    const from = rnd(6), words2 = c.g.labels !== 'off'; st.cards = items.map((it, i) => {
      const d = { it, at: i, act: null, p: null }, b = () => words2 && h('b', null, c.word(it)), shape = i * 3 % 8 + 1; d.spot = h('div', { class: 'jz-spot' }); d.front = h('div', { class: 'jz-front' }, pic(it), b()); d.el = h('button', { type: 'button', class: 'jz-card pdg-w pdg-w' + shape + (words2 ? '' : ' nw'), style: '--c:' + S.COLS[(from + i) % 6], 'aria-label': c.word(it), onpointerdown: e => { e.preventDefault(); look(d); } }, h('div', { class: 'jz-in' }, d.spot, h('div', { class: 'jz-strip' + (words2 && S.long(c.word(it)) ? ' long' : '') }, pic(it), b())), d.front); return d;
    }); st.root.prepend(...st.cards.map(d => d.el)); st.animals.forEach(a => { ready(a); ready(a + '-run'); ready(a + '-head'); }); hide(); layout(); opening();
  }

  return {
    blurb: 'The animals have run away, and they hide behind the cards! Say the word, turn the card. Who does the zookeeper want? Watch out for bananas …',
    options: [
      { key: 'count', label: 'Cards', choices: [[4, '4'], [6, '6'], [8, '8'], [9, '9'], [12, '12']], def: 6 },
      { key: 'how', label: 'How they hide', short: 'Hiding', choices: [['eyes', 'Dust cloud'], ['watch', 'Watch them']], def: 'eyes' },
      { key: 'labels', label: 'Words', choices: [['on', 'Show words'], ['off', 'Pictures only']], def: 'on' },
      { key: 'teams', label: 'Teams', choices: [['off', 'Whole class'], ['on', 'Teams']], def: 'off' },
      { key: 'speed', label: 'Shuffle', choices: [['slow', 'Slow'], ['medium', 'Medium'], ['fast', 'Fast']], def: 'medium', more: true, show: g => g.how === 'watch' },
      { key: 'peek', label: 'The animal looks out', choices: [['two', 'After 2 wrong cards'], ['time', 'After 7 seconds'], ['off', 'Never']], def: 'two', more: true },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx; T = c.g.teams === 'on' ? S.teams(c.teams()) : null; const div = (cls, ...k) => h('div', { class: cls }, ...k), im = n => h('img', { src: DIR + n + '.webp', alt: '', draggable: 'false' }), lay = (n, cls) => { const e = im(n); e.className = 'jz-lay ' + (cls || ''); return e; };
      st = { n: clamp(+c.g.count || 6, 4, Math.min(12, c.items.length, NAMES.length)), ti: 0, caught: [], down: 0, did: {}, hurt: {}, cards: [], round: 0, wrong: 0, phase: '', groups: new Set(), pre: new Map(), sayT: 0, hintT: 0, busyMan: false };
      const K = st.cage = {}; K.gate = lay('cage-gate', 'g'); K.shade = div('jz-shade'); K.low = div('jz-low'); K.sign = div('jz-sign', 'Wanted!'); K.in = lay('caged-back'); K.front = lay('caged-front'); K.in.hidden = K.front.hidden = true; K.legs = div('jz-legs'); K.el = div('jz-cage', K.legs, lay('cage-back'), K.box = div('jz-gate', K.gate), K.shade, K.in, K.low, lay('cage-low'), lay('cage-frame'), K.front, K.sign);
      st.txt = h('span'); st.tail = h('i'); st.tail.innerHTML = '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 14 34 6 48C30 42 46 26 52 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>'; st.bub = h('div', { class: 'pg-bub jz-bub', 'aria-live': 'polite', hidden: true }, st.txt, st.tail);
      st.ding = S.img('ding', 'jz-ding'); st.cue = h('div', { class: 'jz-cue pdg-w pdg-w5', style: '--c:#FF7A72', hidden: true }, 'Watch out!'); st.skip = S.small('Skip', skip, 'jz-skip'); st.skip.hidden = true; st.fin = S.button('Finish', '#5BC763', 1, () => { Sfx.unlock(); c.finish(); }); st.fin.classList.add('n', 'jz-fin'); st.fin.hidden = true;
      st.root = div('pg-root jz-root', K.el, st.ding, T && T.el, st.bub, st.cue, st.skip, st.fin); if (T) T.setTurn(0); c.stage.append(st.root); st.parts = makeParticles(st.root); st.base = group(); st.headG = group(); st.man = st.base.actor('man-look', .3, 6);
      ['look', 'oops', 'chase', 'walk', 'spin', 'cheer', 'stand', 'sit', 'slip', 'bump', 'honey', 'pot', 'puddle', 'bitten', 'bunny', 'thwack', 'sniff', 'sneeze', 'bare', 'lion', 'fly', 'tangled'].forEach((n, i) => setTimeout(() => { if (st) ready('man-' + n); }, i < 6 ? 0 : 1500 + i * 120)); ['cloud', 'puff', 'net'].forEach(ready); setTimeout(() => { if (st) ['foot', 'paw', 'kick', 'coconut', 'teeth', 'stache', 'cage-legs'].forEach(ready); }, 5000);
      JmAudio.open(c.g.music !== 'off', ['music-jungle', 'chase', 'kerfuffle', 'flip', 'wrong-animal', 'caught', 'breakout'].concat(NAMES.map(a => 'ani-' + a), Object.values(JOKES).map(j => j[1]))); if (c.g.music !== 'off') JmAudio.music('jungle');
      c.onResize(() => { if (!st) return; if (st.phase === 'show' && !st.skip.hidden) skip(); else if (st.phase !== 'end') { settle(); } if (st.phase !== 'end') layout(); });
    },
    start() { begin(); c.loop(dt => { if (st) tick(dt); }); },
    destroy() { JmAudio.close(); c = null; st = null; T = null; }
  };
});

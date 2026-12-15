'use strict';
/* ===================== HUNGRY CROCODILE (Dec 2026) =====================
   Rebuilt from the Gemini draft. Spell the word (picture or clue as the hint) by
   tapping letters. Each wrong letter makes the child hop one stone closer to the
   crocodile. Nobody gets eaten: on the last stone the crocodile snaps, misses,
   and the child jumps back to the bank. Ages 6–12, like Anagram and Spelling.
   9 Dec 2026 (after its first class): much bigger square keys in 4 rows (option: 3 rows), sized to the screen;
   "Show the word" moved to the top-right corner, well away from the keys; "Hear it" and "Next" in the bottom corners.
   9 Dec 2026: Mark's two funny endings join the snap (random, never twice in a row): a coconut falls on the
   crocodile's head and the child runs off laughing; the child rides the crocodile to the bank.
   15 Dec 2026: 10 more endings (Mark picked them all): sneeze, pelican, turtle taxi, tickle, umbrella, toothbrush,
   dinner time, hiccups, birthday cake, hippo bounce. 13 endings in a shuffled pile kept on the iPad (wg.hcBag): every
   ending comes up before any comes back, and never the same twice in a row. Gemini pictures in pics/croc/ (3 grids),
   ElevenLabs sounds in sounds/croc/ (HcAudio). New endings move things with the Web Animations API (anim/path below). */
/* Gemini pictures for Hungry Crocodile (8 Dec 2026) */
const HC_ART = { river: 'pics/croc/river.webp', stone: 'pics/croc/stone.webp', shut: 'pics/croc/croc-shut.webp', open: 'pics/croc/croc-open.webp', sleep: 'pics/croc/croc-sleep.webp', stand: 'pics/croc/kid-stand.webp', hop: 'pics/croc/kid-hop.webp', cheer: 'pics/croc/kid-cheer.webp',
  coconut: 'pics/croc/coconut.webp', dizzy: 'pics/croc/croc-dizzy.webp', ride: 'pics/croc/kid-ride.webp', run: 'pics/croc/kid-run.webp',
  /* 15 Dec 2026: more endings */
  sneeze: 'pics/croc/croc-sneeze.webp', laugh: 'pics/croc/croc-laugh.webp', grin: 'pics/croc/croc-grin.webp', shy: 'pics/croc/croc-shy.webp',
  hiccup: 'pics/croc/croc-hiccup.webp', blow: 'pics/croc/croc-blow.webp', lookup: 'pics/croc/croc-lookup.webp', wide: 'pics/croc/croc-wide.webp', mummy: 'pics/croc/mummy.webp',
  blown: 'pics/croc/kid-blown.webp', feather: 'pics/croc/kid-feather.webp', umbrella: 'pics/croc/kid-umbrella.webp', brush: 'pics/croc/kid-brush.webp',
  cake: 'pics/croc/kid-cake.webp', giggle: 'pics/croc/kid-giggle.webp', star: 'pics/croc/kid-star.webp', turtleKid: 'pics/croc/turtle-kid.webp', pelicanKid: 'pics/croc/pelican-kid.webp',
  turtle: 'pics/croc/turtle.webp', pelican: 'pics/croc/pelican.webp', frog: 'pics/croc/frog.webp', frogJump: 'pics/croc/frog-jump.webp', hippo: 'pics/croc/hippo.webp',
  hippoLaugh: 'pics/croc/hippo-laugh.webp', cakeAlone: 'pics/croc/cake.webp', splash: 'pics/croc/splash.webp', foam: 'pics/croc/foam.webp' };
/* ElevenLabs sound effects (15 Dec 2026), soft and low-passed; "Dinner time!" = Matilda */
const HcAudio = makeGameAudio('croc');
const HC_SOUNDS = ['sneeze-a', 'sneeze-b', 'whoosh', 'flap', 'squawk', 'splash', 'honk', 'laugh', 'umbrella', 'scrub', 'sparkle', 'bell', 'dinner', 'ribbit', 'hic', 'bubbles', 'gulp', 'puff', 'party', 'boing', 'giggle'];
/** All the endings. The pile is kept on the iPad so short games still see every one before any comes back. */
const HC_ENDS = ['snap', 'coconut', 'ride', 'sneeze', 'pelican', 'turtle', 'tickle', 'umbrella', 'brush', 'dinner', 'hiccup', 'cake', 'hippo'];
const HcPile = (() => {
  let mem = { bag: [], last: '' };
  const load = () => { try { return { bag: JSON.parse(localStorage.getItem('wg.hcBag') || '[]'), last: localStorage.getItem('wg.hcLast') || '' }; } catch (e) { return mem; } };
  const save = o => { mem = o; try { localStorage.setItem('wg.hcBag', JSON.stringify(o.bag)); localStorage.setItem('wg.hcLast', o.last); } catch (e) { /* memory only */ } };
  return {
    next() {
      const o = load(); let bag = (Array.isArray(o.bag) ? o.bag : []).filter(k => HC_ENDS.includes(k));
      if (!bag.length) { bag = shuffle(HC_ENDS.slice()); if (bag[0] === o.last) bag.push(bag.shift()); }
      const k = bag.shift(); save({ bag, last: k }); return k;
    }
  };
})();
Games.register((() => {
  let c = null, st = null;
  const KEY_ROWS = { 4: ['abcdefg', 'hijklmn', 'opqrst', 'uvwxyz'], 3: ['abcdefghi', 'jklmnopqr', 'stuvwxyz'] };
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, a, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); kids.forEach(k => e.append(k)); return e; };
  const isAZ = ch => /^[a-z]$/i.test(ch);

  /* ----- the river picture (viewBox 1000 × 250, Gemini art 8 Dec 2026): river, stones, child, crocodile ----- */
  const BANK = 70, CROC_X = 865, WATER_Y = 182;
  const stoneX = (i, n) => 200 + i * (520 / Math.max(1, n - 1));   // i = 0 … n-1
  const img = (href, x, y, w, hgt, cls) => sv('image', { href, x, y, width: w, height: hgt, class: cls || '', preserveAspectRatio: 'xMidYMid meet' });
  function scene(n) {
    const svg = sv('svg', { viewBox: '0 0 1000 250', class: 'hc-scene', 'aria-hidden': 'true' });
    svg.append(img(HC_ART.river, 0, 0, 1000, 250));
    st.stones = [];
    const sw = Math.min(96, 560 / n);
    for (let i = 0; i < n; i++) {
      const s = img(HC_ART.stone, stoneX(i, n) - sw / 2, WATER_Y - sw * 0.42, sw, sw, 'hc-stone');
      st.stones.push(s); svg.append(s);
    }
    // crocodile, in the water on the right, facing left (pictures: shut / open / asleep)
    st.crocImg = img(HC_ART.shut, -125, -170, 250, 250);
    st.croc = sv('g', { class: 'hc-croc', transform: 'translate(' + CROC_X + ' ' + (WATER_Y + 25) + ')' }, sv('g', { class: 'hc-body' }, st.crocImg));
    // the child
    st.kidImg = img(HC_ART.stand, -75, -146, 150, 150);
    st.kid = sv('g', { class: 'hc-kid' }, sv('g', { class: 'hc-hop' }, st.kidImg));
    // funny endings (Mark, 9 Dec 2026): a coconut falls on the crocodile's head; the child rides off on its back
    st.coco = sv('g', { class: 'hc-coco' }, img(HC_ART.coconut, -32, -32, 64, 64));
    st.ride = sv('g', { class: 'hc-ride' }, img(HC_ART.ride, -150, -230, 300, 300));
    // layers for the newer endings: far = behind the crocodile, back = between crocodile and child, fx = on top
    st.far = sv('g', { class: 'hc-far' }); st.back = sv('g', { class: 'hc-back' }); st.fx = sv('g', { class: 'hc-fx' });
    st.crocBody = st.croc.firstChild;
    svg.append(st.far, st.croc, st.back, st.kid, st.coco, st.ride, st.fx);
    return svg;
  }
  // the 15 Dec child pictures fill their square more than the old ones: draw them a bit smaller, feet in the same place
  const KID_NEW = ['blown', 'feather', 'umbrella', 'brush', 'cake', 'giggle', 'star'];
  const kidPic = k => {
    const n = KID_NEW.includes(k);
    st.kidImg.setAttribute('href', HC_ART[k]);
    [['x', n ? -68 : -75], ['y', n ? -139 : -146], ['width', n ? 136 : 150], ['height', n ? 136 : 150]].forEach(([a, v]) => st.kidImg.setAttribute(a, v));
  };
  const crocPic = k => st.crocImg.setAttribute('href', HC_ART[k]);
  /** Where the child stands: 0 = bank, 1 … n = stones. */
  function placeKid(step, quick) {
    const n = st.n, x = step === 0 ? BANK : stoneX(step - 1, n), y = step === 0 ? 178 : WATER_Y - 2;
    st.kid.classList.toggle('quick', !!quick);
    st.kid.style.transform = 'translate(' + x + 'px,' + y + 'px)'; st.kx = x; st.ky = y;
    const hop = st.kid.firstChild; hop.classList.remove('go');
    if (!quick) { kidPic('hop'); c.later(() => st && !st.kid.classList.contains('cheer') && kidPic('stand'), 380); }
    requestAnimationFrame(() => hop.classList.add('go'));
    st.stones.forEach((s, i) => s.classList.toggle('on', i === step - 1));
    // the crocodile opens its mouth when the child comes close
    if (!st.croc.classList.contains('sleep')) crocPic(step / n >= 0.5 ? 'open' : 'shut');
  }

  function next() {
    if (st.i >= c.items.length) return c.finish();
    const it = c.items[st.i], w = c.word(it); st.it = it; st.done = false; st.step = 0; st.miss = 0;
    c.progress(st.i + 1, c.items.length);
    st.need = new Set([...w.toLowerCase()].filter(isAZ));
    st.got = new Set();
    // hint: picture, or the clue sentence
    st.hint.innerHTML = '';
    st.hint.append(hasPic(it) ? pic(it, 'pfill') : h('div', { class: 'q-clue hc-clue' }, clueText(it)));
    // blanks (spaces split words, punctuation shown)
    st.word.innerHTML = ''; st.slots = [];
    w.split(' ').forEach((part, k) => {
      if (k) st.word.append(h('span', { class: 'hc-gap' }));
      const grp = h('span', { class: 'hc-grp' });
      [...part].forEach(ch => {
        const az = isAZ(ch), s = h('span', { class: 'hc-slot' + (az ? '' : ' fx') }, az ? '' : ch);
        if (az) st.slots.push({ ch, el: s });
        grp.append(s);
      });
      st.word.append(grp);
    });
    st.word.classList.toggle('long', w.length > 9);
    st.keys.querySelectorAll('button').forEach(b => { b.disabled = false; b.className = 'hc-key'; });
    resetFx();
    st.croc.classList.remove('snap', 'sleep', 'gone'); crocPic('shut'); st.kid.classList.remove('cheer', 'gone'); kidPic('stand');
    st.coco.classList.remove('on', 'fall', 'off'); st.ride.classList.remove('on', 'go');
    placeKid(0, true);
    st.put(st.left, c.canSpeak && gbtn('Hear it', () => c.say(it)));
    st.put(st.top, gbtn('Show the word', giveUp));
    st.put(st.right);
  }
  /** Keys as big as the screen allows (square, in 4 or 3 rows), then the picture and the river in the space above. */
  function layout() {
    if (!st || !st.wrap) return;
    const { W, H, su } = c.size(), pad = su * 0.2, gap = su * 0.14, g = Math.max(6, Math.round(su * 0.12));
    const rows = st.rows, cols = KEY_ROWS[rows][0].length, narrow = W < H;
    const K = Math.floor(Math.min(((narrow ? W * 0.96 : W * 0.62) - (cols - 1) * g) / cols, (H * (c.g.keyShare || (rows === 4 ? 0.47 : 0.4)) - (rows - 1) * g) / rows, su * 1.4));
    const kh = rows * K + (rows - 1) * g;
    st.wrap.style.setProperty('--hk', K + 'px'); st.wrap.style.setProperty('--hg', g + 'px');
    st.wrap.classList.toggle('narrow', narrow);
    const topH = Math.max(su * 2, H - 2 * pad - kh - gap);
    const hint = Math.max(su * 1.5, Math.min(topH, W * 0.34));
    Object.assign(st.hint.style, { width: hint + 'px', height: hint + 'px' });
    const colW = W - 2 * pad - hint - su * 0.6;
    st.river.style.width = Math.max(su * 4, Math.min(colW, (topH - su * 1.4 - gap) * 4)) + 'px';
  }
  function press(ch, b) {
    if (st.done) return;
    b.disabled = true;
    if (st.need.has(ch)) {
      b.classList.add('good'); st.got.add(ch); c.sfx('tile');
      st.slots.forEach(s => { if (s.ch.toLowerCase() === ch) { s.el.textContent = s.ch; s.el.classList.add('in'); } });
      if ([...st.need].every(x => st.got.has(x))) solved();
    } else {
      b.classList.add('bad'); st.miss++; st.step++; c.sfx('bounce');
      placeKid(st.step);
      if (st.step >= st.n) { st.done = true; st.keys.querySelectorAll('button').forEach(k => k.disabled = true); c.later(ending, 520); }
    }
  }
  function solved() {
    st.done = true; c.sfx('win'); c.say(st.it); c.addScore(1);
    c.record(st.it, true, st.miss ? plural(st.miss, 'wrong letter') : '');
    st.kid.classList.add('cheer'); kidPic('cheer'); st.croc.classList.add('sleep'); crocPic('sleep');
    
    end();
  }
  /** Last stone: one of the 13 funny endings, from the shuffled pile (HcPile). */
  function ending() {
    if (!st) return;
    const k = HcPile.next(); st.wrap.dataset.end = k;
    const run = { snap, coconut, ride, sneeze, pelican, turtle, tickle, umbrella, brush, dinner, hiccup, cake, hippo }[k] || snap;
    run();
    showAll(); c.record(st.it, false, 'crocodile'); c.say(st.it);
    end();
  }
  /** A coconut falls on the crocodile's head: it sees stars, and the child runs back to the bank laughing. */
  function coconut() {
    st.croc.classList.add('sleep');   // stops placeKid changing the crocodile's picture
    st.coco.style.setProperty('--cx', (CROC_X - 70) + 'px'); st.coco.style.setProperty('--cy', (WATER_Y - 95) + 'px');
    st.coco.classList.add('on'); requestAnimationFrame(() => st && st.coco.classList.add('fall'));
    c.sfx('swish');
    L(() => { crocPic('dizzy'); c.sfx('boing'); st.coco.classList.add('off'); }, 520);
    L(() => { placeKid(0); L(() => st && kidPic('run'), 60); c.sfx('bounce'); }, 800);
    L(() => { if (st) { st.kid.classList.add('cheer'); kidPic('cheer'); } }, 1700);
  }
  /** The child jumps on the crocodile's back and they ride off to the bank together. */
  function ride() {
    st.croc.classList.add('sleep');
    st.kid.classList.remove('quick'); kidPic('hop'); c.sfx('boing');
    st.kid.style.transform = 'translate(' + (CROC_X - 20) + 'px,' + (WATER_Y - 30) + 'px)';
    L(() => {
      if (!st) return;
      st.kid.classList.add('gone'); st.croc.classList.add('gone');
      st.ride.style.setProperty('--rx', CROC_X + 'px'); st.ride.style.setProperty('--ry', (WATER_Y + 40) + 'px'); st.ride.style.setProperty('--bx', (BANK + 150) + 'px');
      st.ride.classList.add('on'); c.sfx('magic');
      requestAnimationFrame(() => st && st.ride.classList.add('go'));
    }, 450);
    L(() => st && c.sfx('whistle'), 1200);
  }
  /** Last stone: the crocodile snaps … and misses. The child jumps back to the bank. */
  function snap() {
    if (!st) return;
    st.croc.classList.add('snap'); crocPic('open'); L(() => st && crocPic('shut'), 300); c.sfx('chomp');
    L(() => { placeKid(0); c.sfx('boing'); }, 380);
    L(() => st && c.sfx('yawn'), 1250);
    L(() => { st.croc.classList.remove('snap'); st.croc.classList.add('sleep'); crocPic('sleep'); }, 1200);
  }
  /* ===== helpers for the 15 Dec endings (SVG + Web Animations API, positions in the scene's 1000 × 250 units) ===== */
  const T = (x, y, r, sx, sy) => 'translate(' + x + 'px,' + y + 'px) rotate(' + (r || 0) + 'deg) scale(' + (sx == null ? 1 : sx) + ',' + (sy == null ? (sx == null ? 1 : Math.abs(sx)) : sy) + ')';
  const EASE = { lin: t => t, out: t => 1 - (1 - t) * (1 - t), in: t => t * t, io: t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t) };
  /** A timer that is dropped if the word changes (Next) before it fires. */
  function L(fn, ms) { const tok = st.tok; c.later(() => { if (st && st.tok === tok) fn(); }, ms); }
  function anim(el, frames, ms, o) {
    o = o || {};
    const a = el.animate(frames, { duration: Math.max(1, ms), easing: o.easing || 'linear', fill: 'forwards', delay: o.delay || 0, iterations: o.times || 1, direction: o.dir || 'normal' });
    st.anims.push(a); return a;
  }
  /** Move an element along fn(t) → { x, y, r, sx, sy, o } (t from 0 to 1). */
  function path(el, fn, ms, o) {
    const N = Math.max(6, Math.min(40, Math.round(ms / 45))), fr = [];
    for (let i = 0; i <= N; i++) { const p = fn(i / N), f = { transform: T(p.x, p.y, p.r, p.sx, p.sy) }; if (p.o != null) f.opacity = p.o; fr.push(f); }
    return anim(el, fr, ms, o);
  }
  /** The child travels from where it is: arc = hop height, hops = number of hops, spin = degrees. */
  function kidGo(x, y, ms, o) {
    o = o || {}; const x0 = st.kx, y0 = st.ky, e = EASE[o.ease || 'lin']; st.kx = x; st.ky = y;
    return path(st.kid, t => ({ x: x0 + (x - x0) * e(t), y: y0 + (y - y0) * e(t) - (o.arc || 0) * Math.abs(Math.sin(Math.PI * (o.hops || 1) * t)), r: (o.spin || 0) * t }), ms, o);
  }
  /** The crocodile's body moves relative to its place in the water. */
  function crocGo(dx, dy, ms, o) {
    o = o || {}; const x0 = st.cx, y0 = st.cy, e = EASE[o.ease || 'out']; st.cx = dx; st.cy = dy;
    return path(st.crocBody, t => ({ x: x0 + (dx - x0) * e(t), y: y0 + (dy - y0) * e(t) - (o.arc || 0) * Math.sin(Math.PI * t) }), ms, o);
  }
  const play = (f, v, rate) => HcAudio.play(f, v == null ? .5 : v, rate);
  /** A picture that takes part in an ending: S = its square size, (ax, ay) = the point of the square on its position. */
  function actor(layer, key, S, ax, ay) {
    const im = img(HC_ART[key], 0, 0, S, S), g = sv('g', { class: 'hc-act' }, im), a = { g, im, x: 0, y: 0 };
    a.pic = (k, s2) => { im.setAttribute('href', HC_ART[k]); S = s2 || S; [['x', -S * (ax == null ? .5 : ax)], ['y', -S * (ay == null ? 1 : ay)], ['width', S], ['height', S]].forEach(([n, v]) => im.setAttribute(n, v)); };
    a.at = (x, y, r, sx) => { a.x = x; a.y = y; g.style.transform = T(x, y, r, sx); };
    a.go = (x, y, ms, o) => { o = o || {}; const x0 = a.x, y0 = a.y, e = EASE[o.ease || 'io']; a.x = x; a.y = y;
      return path(g, t => ({ x: x0 + (x - x0) * e(t), y: y0 + (y - y0) * e(t) - (o.arc || 0) * Math.sin(Math.PI * t) + (o.bob || 0) * Math.sin(Math.PI * 2 * (o.bobs || 2) * t), r: (o.rock || 0) * Math.sin(Math.PI * 2 * (o.bobs || 2) * t), sx: o.sx }), ms, o); };
    a.pic(key, S); layer.append(g); return a;
  }
  /** Little effects drawn in code: puffs, bubbles, sparkles, confetti, smoke, foam, wind lines. */
  function bits(kind, x, y, n, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const d = (o.delay || 0) + i * (o.gap == null ? 60 : o.gap), R = Math.random;
      let el, fr, ms;
      if (kind === 'puff') {
        const r = 7 + R() * 9; el = sv('circle', { r, fill: '#fff', stroke: '#9cc9e0', 'stroke-width': 2.5 });
        const dx = (o.dx || -60) * (.6 + R() * .8), dy = (o.dy || 0) + (R() - .5) * 40; ms = 650;
        fr = [{ transform: T(x, y, 0, .3), opacity: 1 }, { transform: T(x + dx, y + dy, 0, 1.4), opacity: 0 }];
      } else if (kind === 'bubble') {
        const r = 5 + R() * 8; el = sv('circle', { r, fill: 'rgba(255,255,255,.35)', stroke: '#6fc3ec', 'stroke-width': 2 });
        const sx = x + (R() - .5) * (o.w || 30); ms = 900 + R() * 500;
        fr = [{ transform: T(sx, y, 0, .4), opacity: 0 }, { transform: T(sx + 8, y - 40, 0, 1), opacity: 1, offset: .3 }, { transform: T(sx - 6, y - 90 - R() * 40, 0, 1.15), opacity: .9, offset: .85 }, { transform: T(sx, y - 120, 0, 1.6), opacity: 0 }];
      } else if (kind === 'spark') {
        el = sv('path', { d: 'M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4Z', fill: '#fff8c4', stroke: '#e8b500', 'stroke-width': 2, 'stroke-linejoin': 'round' });
        const sx = x + (R() - .5) * (o.w || 70), sy = y + (R() - .5) * (o.h || 40); ms = 700;
        fr = [{ transform: T(sx, sy, 0, 0) }, { transform: T(sx, sy, 45, 1.3), offset: .4 }, { transform: T(sx, sy, 90, 0) }];
      } else if (kind === 'confetti') {
        const cols = ['#e23d4f', '#ffd23f', '#3ba7f0', '#45c46b', '#b35cf2', '#ff8a2a'];
        el = sv('rect', { x: -5, y: -3, width: 10, height: 6, rx: 1.5, fill: cols[i % cols.length] });
        const a = -Math.PI / 2 + (R() - .5) * 2.4, v = 60 + R() * 90, ex = x + Math.cos(a) * v, ey = y + Math.sin(a) * v; ms = 1300 + R() * 500;
        fr = [{ transform: T(x, y, 0), opacity: 1 }, { transform: T(ex, ey, 200, 1), opacity: 1, offset: .35 }, { transform: T(ex + (R() - .5) * 40, ey + 120, 520), opacity: 0 }];
      } else if (kind === 'smoke') {
        el = sv('circle', { r: 6, fill: '#b9c2cc', opacity: .8 }); ms = 1100;
        fr = [{ transform: T(x, y, 0, .5), opacity: .8 }, { transform: T(x + 10 * Math.sin(i * 2), y - 35, 0, 1.2), opacity: .5, offset: .5 }, { transform: T(x - 6, y - 70, 0, 2), opacity: 0 }];
      } else if (kind === 'foam') {
        const S = 26 + R() * 22; el = img(HC_ART.foam, -S / 2, -S / 2, S, S);
        const sx = x + (R() - .5) * (o.w || 40), sy = y + (R() - .5) * (o.h || 26); ms = 800;
        fr = [{ transform: T(sx, sy, 0, .2), opacity: 1 }, { transform: T(sx, sy, 0, 1.1), opacity: 1, offset: .4 }, { transform: T(sx + (R() - .5) * 20, sy + 30, 0, .9), opacity: 0 }];
      } else if (kind === 'wind') {
        el = sv('path', { d: 'M0 0c-20-10-40 10-60 0s-40 10-60 0', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .9 });
        const sy = y + (R() - .5) * 70; ms = 900;
        fr = [{ transform: T(x, sy), opacity: 0 }, { transform: T(x - 80, sy), opacity: .9, offset: .3 }, { transform: T(x - 260, sy + 10), opacity: 0 }];
      }
      el.style.opacity = 0; st.fx.append(el);
      const a = anim(el, fr, ms, { delay: d }); a.onfinish = () => el.remove();
    }
  }
  /** A speech bubble (big = the sneeze). */
  function speech(text, x, y, big) {
    const fs = big ? 40 : 28, t = sv('text', { x: 0, y: fs * .36, 'text-anchor': 'middle', 'font-size': fs, fill: '#1d2b3a', style: 'font-family:var(--font-title,sans-serif)' });
    t.textContent = text;
    const w = Math.max(90, text.length * fs * .52 + 34), hgt = fs * 1.55;
    const g = sv('g', { class: 'hc-say' }, sv('path', { d: 'M-12 ' + (hgt / 2 - 2) + 'L-4 ' + (hgt / 2 + 18) + 'L12 ' + (hgt / 2 - 2) + 'Z', fill: '#fff', stroke: '#1d2b3a', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      sv('rect', { x: -w / 2, y: -hgt / 2, width: w, height: hgt, rx: 16, fill: '#fff', stroke: '#1d2b3a', 'stroke-width': 3 }), t);
    st.fx.append(g);
    anim(g, [{ transform: T(x, y, 0, 0) }, { transform: T(x, y, 0, 1.12), offset: .7 }, { transform: T(x, y, 0, 1) }], 260);
    g.bye = () => { const a = anim(g, [{ transform: T(x, y, 0, 1), opacity: 1 }, { transform: T(x, y - 10, 0, .6), opacity: 0 }], 220); a.onfinish = () => g.remove(); };
    return g;
  }
  /** Back to a clean river for the next word. */
  function resetFx() {
    st.tok = (st.tok || 0) + 1;
    (st.anims || []).forEach(a => { try { a.cancel(); } catch (e) { /* ignore */ } });
    st.anims = []; st.cx = 0; st.cy = 0;
    [st.far, st.back, st.fx].forEach(l => l.replaceChildren());
    if (st.flame) { st.flame.remove(); st.flame = null; }
  }
  const cheer = () => { st.kid.classList.add('cheer'); kidPic('cheer'); };
  const SX = () => stoneX(st.n - 1, st.n), KY = WATER_Y - 2, BY = 178;

  /** 1. The crocodile sneezes ("Achoo!") and blows the child back to the bank. */
  function sneeze() {
    st.croc.classList.add('sleep'); crocPic('shut');
    anim(st.crocBody, [{ transform: T(0, 0) }, { transform: T(-6, -2, -2) }, { transform: T(0, 0) }, { transform: T(-8, -3, -3) }, { transform: T(0, 0) }], 800);
    const b1 = speech('Ah… ah…', 790, 52); play('sneeze-a', .5);
    L(() => { b1.bye(); crocPic('sneeze'); const b2 = speech('ACHOO!', 800, 30, true); play('sneeze-b', .5); L(() => b2.bye(), 1100);
      anim(st.crocBody, [{ transform: T(0, 0) }, { transform: T(10, 0, 4) }, { transform: T(0, 0) }], 300);
      bits('puff', 772, 110, 10, { dx: -90, gap: 25 }); }, 950);
    L(() => { kidPic('blown'); play('whoosh', .45); kidGo(BANK, BY, 1100, { arc: 110, spin: -360 }); }, 1080);
    L(() => { cheer(); play('boing', .3, 1.1); }, 2200);
    L(() => crocPic('shut'), 2500);
  }
  /** 2. A pelican swoops down, the crocodile snaps at thin air, the pelican carries the child home. */
  function pelican() {
    st.croc.classList.add('sleep');
    const x = SX(), p = actor(st.fx, 'pelican', 200, .5, .5); p.at(-140, 0, 0, -1);
    play('flap', .45); p.go(x + 15, 105, 900, { ease: 'out', sx: -1, bob: 6 });
    L(() => { crocPic('open'); crocGo(-45, 0, 280); }, 600);
    L(() => { st.kid.classList.add('gone'); p.pic('pelicanKid'); p.at(x + 15, 105); play('squawk', .45); }, 900);
    L(() => { crocPic('shut'); c.sfx('chomp'); crocGo(0, 0, 450); }, 1000);
    L(() => crocPic('lookup'), 1450);
    L(() => { play('flap', .35); p.go(BANK + 45, 100, 1400, { bob: 8, bobs: 3 }); }, 1050);
    L(() => { kidGo(BANK, BY, 1); st.kid.classList.remove('gone'); p.pic('pelican'); play('squawk', .35, 1.1); p.go(-160, -90, 900, { ease: 'in' }); }, 2480);
    L(cheer, 2560);
    L(() => crocPic('shut'), 3000);
  }
  /** 3. A turtle taxi pops up, the child climbs on and rides back to the bank. */
  function turtle() {
    st.croc.classList.add('sleep');
    const x = SX() - 80, tt = actor(st.fx, 'turtle', 181, .5, 1); tt.at(x, 300);
    const sp = actor(st.fx, 'splash', 120, .5, 1); sp.at(x, 214);
    anim(sp.g, [{ transform: T(x, 214, 0, .3), opacity: 0 }, { transform: T(x, 214, 0, 1), opacity: 1, offset: .4 }, { transform: T(x, 214, 0, 1.1), opacity: 0 }], 700);
    play('splash', .45); tt.go(x, 218, 520, { ease: 'out' });
    L(() => play('honk', .35), 550);
    L(() => { kidPic('hop'); kidGo(x + 5, 150, 380, { arc: 45 }); }, 700);
    L(() => { st.kid.classList.add('gone'); tt.pic('turtleKid', 200); play('honk', .35, 1.1); }, 1080);
    L(() => tt.go(BANK + 95, 218, 2200, { bob: 4, bobs: 3, rock: 3 }), 1200);
    L(() => { kidGo(BANK, BY, 1); st.kid.classList.remove('gone'); cheer(); tt.pic('turtle', 181); play('honk', .3, 1.2); tt.go(BANK + 95, 320, 700, { ease: 'in', delay: 350 }); }, 3420);
  }
  /** 4. The child tickles the crocodile's nose with a feather; it rolls over laughing. */
  function tickle() {
    st.croc.classList.add('sleep'); crocPic('open'); kidPic('feather'); c.sfx('swish');
    crocGo(-40, 0, 420);
    L(() => { anim(st.kid.firstChild, [{ transform: T(0, 0) }, { transform: T(7, -3) }, { transform: T(-3, 0) }, { transform: T(7, -3) }, { transform: T(0, 0) }], 800, { times: 1 });
      anim(st.crocBody, [{ transform: T(-40, 0) }, { transform: T(-40, -3, -3) }, { transform: T(-40, 0, 2) }, { transform: T(-40, -3, -3) }, { transform: T(-40, 0) }], 800); }, 420);
    L(() => { crocPic('laugh'); play('laugh', .5); st.cx = -10; st.cy = -38;
      anim(st.crocBody, [{ transform: T(-10, -38, 0) }, { transform: T(-10, -44, -5) }, { transform: T(-10, -38, 0) }, { transform: T(-10, -44, 5) }, { transform: T(-10, -38, 0) }], 640, { times: 3 }); }, 1250);
    L(() => { kidPic('giggle'); play('giggle', .4); kidGo(BANK, BY, 1300, { arc: 22, hops: 4 }); }, 1500);
    L(cheer, 2850);
  }
  /** 5. The child opens an umbrella and floats back to the bank. */
  function umbrella() {
    st.croc.classList.add('sleep'); kidPic('umbrella'); play('umbrella', .45);
    const x0 = st.kx, y0 = st.ky; st.kx = BANK; st.ky = BY;
    anim(st.kid, [{ transform: T(x0, y0) }, { transform: T(x0, y0 - 12, 0, 1.05) }, { transform: T(x0, y0 - 6) }], 300);
    L(() => { play('whoosh', .3, .8); bits('wind', 930, 95, 4, { gap: 140 }); }, 250);
    L(() => path(st.kid, t => ({ x: x0 + (BANK - x0) * EASE.io(t), y: y0 - 6 + (BY - y0 + 6) * t - 62 * Math.sin(Math.PI * t) + 8 * Math.sin(5 * Math.PI * t), r: 8 * Math.sin(4 * Math.PI * t) }), 3000), 300);
    L(() => { crocPic('lookup'); crocGo(-25, 0, 1600, { ease: 'io' }); }, 450);
    L(() => { cheer(); play('boing', .25, 1.2); }, 3320);
    L(() => { crocPic('shut'); crocGo(0, 0, 500); }, 3500);
  }
  /** 6. The child brushes the crocodile's teeth: sparkle, grin and a thumbs-up. */
  function brush() {
    st.croc.classList.add('sleep'); crocPic('wide'); kidPic('brush'); c.sfx('swish');
    crocGo(-45, 0, 400);
    L(() => { play('scrub', .45);
      anim(st.kid.firstChild, [{ transform: T(0, 0) }, { transform: T(9, -2) }, { transform: T(-2, 0) }], 200, { times: 6 });
      bits('foam', 772, 95, 7, { gap: 150, w: 50, h: 30 }); }, 420);
    L(() => { crocPic('grin'); crocGo(-15, 0, 300); play('sparkle', .45); bits('spark', 795, 108, 6, { gap: 70, w: 80, h: 40 }); }, 1700);
    L(() => { kidPic('hop'); kidGo(BANK, BY, 1100, { arc: 30, hops: 3 }); }, 2100);
    L(cheer, 3220);
  }
  /** 7. Mummy Crocodile calls "Dinner time!" and the crocodile swims off, embarrassed. */
  function dinner() {
    st.croc.classList.add('sleep'); crocPic('shut');
    const m = actor(st.far, 'mummy', 250, .5, 1); m.at(1140, 257); play('bell', .4);
    m.go(935, 257, 650, { ease: 'out' });
    let b; L(() => { b = speech('Dinner time!', 830, 40); play('dinner', .55); }, 450);
    L(() => { crocPic('shy'); anim(st.crocBody, [{ transform: T(0, 0) }, { transform: T(0, 4, 0, .96) }, { transform: T(0, 2, 0, .98) }], 400); }, 1150);
    L(cheer, 1300);
    L(() => { crocGo(270, 6, 1700, { ease: 'in' }); m.go(1160, 257, 1300, { ease: 'in', delay: 300 }); }, 1700);
    L(() => b && b.bye(), 2300);
    L(() => { st.kid.classList.remove('cheer'); kidPic('hop'); kidGo(BANK, BY, 1100, { arc: 30, hops: 3 }); }, 2000);
    L(cheer, 3120);
  }
  /** 8. A frog hops into the crocodile's mouth: hiccups and bubbles; the frog pops out again. */
  function hiccup() {
    st.croc.classList.add('sleep'); crocPic('wide'); crocGo(-30, 0, 400);
    const n = st.n, fx0 = n > 1 ? stoneX(n - 2, n) : SX() - 70, f = actor(st.fx, 'frog', 56, .5, 1); f.at(fx0, KY);
    anim(f.g, [{ transform: T(fx0, KY, 0, 0) }, { transform: T(fx0, KY, 0, 1.15) }, { transform: T(fx0, KY, 0, 1) }], 280); play('ribbit', .4);
    L(() => { f.pic('frogJump', 60); f.go(785, 100, 700, { ease: 'lin', arc: 110 }); }, 520);
    L(() => { f.g.style.opacity = 0; play('gulp', .45); crocPic('hiccup'); anim(st.crocBody, [{ transform: T(-30, 0) }, { transform: T(-30, 3, 0, 1.04, .95) }, { transform: T(-30, 0) }], 260); }, 1220);
    [1600, 2250, 2900].forEach((t, i) => L(() => { play('hic', .5, 1 + i * .06); bits('bubble', 772, 108, 3, { gap: 90, w: 30 });
      anim(st.crocBody, [{ transform: T(-30, 0) }, { transform: T(-30, -18, -3) }, { transform: T(-30, 0) }], 320, { easing: 'ease-out' }); }, t));
    L(() => play('bubbles', .3), 1650);
    L(() => { kidPic('giggle'); play('giggle', .4); kidGo(BANK, BY, 1600, { arc: 22, hops: 4 }); }, 1400);
    L(() => { f.g.style.opacity = 1; f.at(785, 100); f.go(1080, 150, 750, { ease: 'lin', arc: 90 }); play('ribbit', .4, 1.1); }, 2950);
    L(cheer, 3050);
    L(() => { crocPic('shut'); crocGo(0, 0, 500); }, 3500);
  }
  /** 9. The child gives the crocodile a birthday cake and it blows out the candle. */
  function cake() {
    st.croc.classList.add('sleep'); kidPic('cake'); c.sfx('ding');
    // the candle flame sits on the wick of the cake in the child's hands (kid-cake picture: wick at 320, 142 of 480)
    const fl = sv('g', { class: 'hc-flame' }, sv('path', { d: 'M0 0C-7-4-8-13 0-24 8-13 7-4 0 0Z', fill: '#ff9a1f', stroke: '#c85a00', 'stroke-width': 1.5 }), sv('path', { d: 'M0-2C-3-4-4-9 0-15 4-9 3-4 0-2Z', fill: '#ffe46b' }));
    st.flame = sv('g', { transform: 'translate(22.7 -99)' }, fl); st.kid.append(st.flame);
    anim(fl, [{ transform: T(0, 0, -4, 1, .9) }, { transform: T(0, 0, 4, 1, 1.12) }], 180, { times: 40, dir: 'alternate' });
    L(() => { crocPic('lookup'); crocGo(-5, -45, 600, { ease: 'io' }); }, 300);
    L(() => { crocPic('blow'); play('puff', .5); bits('puff', 770, 108, 6, { dx: -40, dy: -25, gap: 40 }); }, 950);
    L(() => { anim(fl, [{ transform: T(0, 0, 0, 1) }, { transform: T(-6, 0, -30, .2, .2), opacity: 0 }], 200); const k = st.kx + 22.7, y = st.ky - 104; bits('smoke', k, y, 5, { gap: 110 }); }, 1250);
    L(() => { crocPic('grin'); crocGo(-5, -25, 300); play('party', .45); bits('confetti', 760, 70, 32, { gap: 8 }); }, 1500);
    L(() => { if (st.flame) { st.flame.remove(); st.flame = null; } const x = st.kx;
      const ck = actor(st.fx, 'cakeAlone', 62, .5, .97); ck.at(x + 20, KY + 2); kidPic('hop'); kidGo(BANK, BY, 1200, { arc: 30, hops: 3 }); }, 2100);
    L(cheer, 3320);
    L(() => crocGo(0, 0, 600, { ease: 'io' }), 3300);
  }
  /** 10. A hippo pops up under the child and bounces them back to the bank like a trampoline. */
  function hippo() {
    st.croc.classList.add('sleep'); crocPic('shut');
    const x = SX(), hp = actor(st.back, 'hippo', 230, .5, 1); hp.at(x - 25, 400);
    bits('bubble', x, 205, 7, { gap: 70, w: 60 }); play('bubbles', .35);
    const top = 156;
    L(() => { play('splash', .45); hp.go(x - 25, 252, 450, { ease: 'out' }); kidGo(x, top, 450, { ease: 'out' });
      const sp = actor(st.fx, 'splash', 140, .5, 1); anim(sp.g, [{ transform: T(x, 214, 0, .3), opacity: 0 }, { transform: T(x, 214, 0, 1), opacity: 1, offset: .4 }, { transform: T(x, 214, 0, 1.1), opacity: 0 }], 700); }, 650);
    const squash = () => anim(hp.g, [{ transform: T(hp.x, hp.y) }, { transform: T(hp.x, hp.y, 0, 1.05, .9) }, { transform: T(hp.x, hp.y) }], 260);
    L(() => { kidPic('star'); play('boing', .4); kidGo(x, top, 600, { arc: 80 }); }, 1150);
    L(squash, 1720);
    L(() => { play('boing', .4, 1.1); kidGo(x, top, 700, { arc: 125 }); }, 1760);
    L(squash, 2430);
    L(() => { play('boing', .4, 1.2); play('whoosh', .3); kidGo(BANK, BY, 1100, { arc: 150, spin: -360 }); hp.pic('hippoLaugh'); }, 2470);
    L(cheer, 3580);
    L(() => hp.go(x - 25, 400, 700, { ease: 'in' }), 3700);
  }

  function giveUp() {
    if (st.done) return;
    st.done = true; showAll(); c.say(st.it); c.record(st.it, false, 'shown'); c.sfx('back');
    end();
  }
  function showAll() { st.slots.forEach(s => { if (!s.el.textContent) { s.el.textContent = s.ch; s.el.classList.add('shown'); } }); }
  function end() {
    st.keys.querySelectorAll('button').forEach(b => b.disabled = true);
    st.i++;
    st.put(st.top);
    st.put(st.right, gbtn(st.i >= c.items.length ? 'Finish' : 'Next', next, true));
  }

  return {
    id: 'croc', name: 'Hungry Crocodile', icon: '🐊', minItems: 1, listAnswered: true,
    usable: it => hasVisual(it) && [...norm(it.word)].filter(isAZ).length >= 2,
    blurb: 'Spell the word before you reach the crocodile! Every wrong letter is one hop closer.',
    options: [
      { key: 'stones', label: 'Stones', choices: [['6', '6'], ['8', '8'], ['10', '10']], def: '8' },
      { key: 'keys', label: 'Keyboard', choices: [['4', '4 rows (biggest keys)'], ['3', '3 rows']], def: '4' }
    ],
    init(ctx) {
      c = ctx; st = { i: 0, n: +c.g.stones || 8, rows: c.g.keys === '3' ? 3 : 4 };
      st.hint = h('div', { class: 'hc-hint' });
      st.word = h('div', { class: 'hc-word' });
      const upper = O.letterCase === 'upper';
      st.keys = h('div', { class: 'hc-keys' }, KEY_ROWS[st.rows].map(row => h('div', { class: 'hc-row' }, [...row].map(ch => {
        const b = h('button', { class: 'hc-key', onclick: () => press(ch, b) }, upper ? ch.toUpperCase() : ch);
        return b;
      }))));
      // buttons: "Show the word" alone in the top-right corner (away from the keys), "Hear it" bottom left, "Next" bottom right
      st.top = h('div', { class: 'hc-corner t' }); st.left = h('div', { class: 'hc-corner l' }); st.right = h('div', { class: 'hc-corner r' });
      st.put = (box, ...b) => { box.innerHTML = ''; box.append(...b.filter(Boolean)); };
      st.river = h('div', { class: 'hc-river' }, scene(st.n));
      st.wrap = h('div', { class: 'hc-wrap' },
        h('div', { class: 'hc-top-row' }, st.hint, h('div', { class: 'hc-col' }, st.word, st.river)),
        h('div', { class: 'hc-bottom' }, st.left, st.keys, st.right), st.top);
      c.stage.append(st.wrap);
      st.anims = []; st.tok = 0; st.cx = 0; st.cy = 0;
      HcAudio.open(false, HC_SOUNDS);
      c.onResize(layout); layout();
    },
    start() { next(); },
    destroy() { if (st) (st.anims || []).forEach(a => { try { a.cancel(); } catch (e) { /* ignore */ } }); HcAudio.close(); c = null; st = null; }
  };
})());

'use strict';
/* ===================== SPEED RACE, new look (24 Dec 2026) =====================
   A picture races across the whole screen, too fast to see; the class shouts what it is. It plays as before (Mark: "it plays well"): Again = the
   same picture, slower; Answer = shows it. The buttons only come when nothing is moving, or with a tap on the screen.
   New: every theme is a drawn scene (SCENES) with a few creatures who watch and jump, and the picture is a card that somebody brings (RIDES): a
   different one each time, everybody has a turn before anybody comes back. Answer = the same ride comes once more and leaves the card, big.
   Same id, options and points as js/games/speed-race.js, which the normal page still uses. Themes: Plain, Christmas, Halloween, Farm, Space, Under the ocean.
   Pictures: pics/pdg/race/*.svg, all made by tools/draw_race.py (change a drawing there), and the creatures of pics/pdg/cast/.
   To add a ride: an entry in RIDES and its name in a scene. To add a theme: an entry in SCENES, its drawing, its tune in SR_MUSIC / PdgMusic. */
const PdgRace = (() => {
  /* A ride: w, h = its box, where the card is 100 wide; card = the card's corner; parts = [picture, x, y, width, what it does, turned over], drawn in this
     order ('CARD' = the card goes here). air = it flies: also straight up and down. fx = its sound. Names with a / are from pics/pdg/. */
  const RIDES = {
    tractor: { w: 222, h: 138, card: [5, 0], fx: 'tractor', back: 4, dust: [6, 118],
      parts: ['CARD', ['/cast/pear', 124, 29, 34, 'bob'], ['straw-hat', 118, 15, 46, 'bob'], ['trailer', 0, 90, 118], ['dust', 189, 24, 20, 'smoke'], ['tractor', 114, 48, 104], ['wheel', 13, 102, 34, 'roll'], ['wheel', 66, 102, 34, 'roll'], ['wheel', 107, 70, 67, 'roll'], ['wheel', 180, 96, 41, 'roll']] },
    pig: { w: 134, h: 162, card: [8, 0], fx: 'pig', back: 0, dust: [-6, 140],
      parts: ['CARD', ['pig-leg', 24, 138, 13, 'leg'], ['pig-leg', 42, 138, 13, 'leg2'], ['pig-leg', 74, 138, 13, 'leg2'], ['pig-leg', 91, 138, 13, 'leg'], ['pig', 0, 90, 132]] },
    plane: { w: 230, h: 108, card: [0, 6], fx: 'plane', air: true, slope: true, back: 0, parts: ['CARD', ['ropes', 97, 20, 30], ['/cast/lolly', 157, 20, 31, 'bob'], ['plane', 122, 24, 104], ['propeller', 212, 34, 12, 'prop']] },
    ghost: { w: 174, h: 110, card: [0, 8], fx: 'ghost', air: true, back: 0, sway: true, parts: ['CARD', ['/ghost', 84, 3, 90, 'wave']] },
    broom: { w: 222, h: 126, card: [10, 0], fx: 'broom', air: true, slope: true, back: 0, parts: ['CARD', ['/cast/teeth', 124, 53, 50, 'bob'], ['witch-hat', 123, 15, 52, 'bob'], ['broom', 0, 88, 216]] },
    bats: { w: 202, h: 138, card: [51, 36], fx: 'flap', air: true, back: 50, sway: true,
      parts: ['CARD', ['bat-wing', 1, 4, 40, 'flapl'], ['bat-wing', 59, 4, 40, 'flapr', true], ['bat', 25, 2, 50, 'bob'], ['bat-wing', 103, 4, 40, 'flapl'], ['bat-wing', 161, 4, 40, 'flapr', true], ['bat', 127, 2, 50, 'bob']] },
    go: { w: 178, h: 108, card: [0, 4], fx: 'run', air: true, back: 0, parts: ['CARD', ['go', 88, 14, 92]] },
    monkey: { w: 104, h: 168, card: [2, 0], fx: 'monkey', air: true, back: 0, parts: ['CARD', ['monkey', 14, 90, 78]] },
    sleigh: { w: 214, h: 131, card: [9, 0], fx: 'sleigh', back: 2, dust: [0, 112],
      parts: ['CARD', ['sleigh', 0, 80, 122], ['deer-leg', 127, 90, 16, 'leg'], ['deer-leg', 138, 90, 16, 'leg2'], ['deer-leg', 154, 90, 16, 'leg2'], ['deer-leg', 165, 90, 16, 'leg'], ['reindeer', 113, 38, 100], ['rein', 100, 71, 30]] },
    snowman: { w: 186, h: 112, card: [6, 3], fx: 'slide', back: 0, dust: [-2, 92], parts: ['CARD', ['snowman', 101, 3, 64, 'bob'], ['snowboard', 0, 93, 184]] },
    ginger: { w: 104, h: 172, card: [2, 0], fx: 'run', back: 0, dust: [10, 152], parts: ['CARD', ['ginger-leg', 38, 145, 16, 'leg'], ['ginger-leg', 51, 145, 16, 'leg2'], ['ginger', 16, 91, 72]] },
    rocket: { w: 228, h: 104, card: [44, 2], fx: 'rocket', air: true, slope: true, back: -26, parts: [['flame', -22, 41.5, 30, 'flame'], ['rocket', 0, 6, 228], ['porthole', 146, 36, 33], ['/cast/bigeye', 153, 40.5, 19, 'bob'], 'CARD'] },
    ufo: { w: 152, h: 172, card: [26, 70], fx: 'ufo', air: true, back: 6, sway: true, parts: [['beam', 1, 62, 150], 'CARD', ['/ufo', 20, 0, 112, 'bob']] },
    star: { w: 178, h: 108, card: [0, 4], fx: 'star', air: true, slope: true, back: -30, parts: [['comet', -46, 9, 90, 'comet'], 'CARD', ['/cast/sun', 92, 11, 85, 'wave']] },
    submarine: { w: 230, h: 134, card: [58, 29], fx: 'sub', air: true, slope: true, back: -4, parts: [['propeller', 2, 53, 12, 'prop'], ['submarine', 0, 0, 230], ['porthole', 168, 57, 37], ['/cast/red', 175, 64.5, 23, 'bob'], 'CARD'] },
    octopus: { w: 180, h: 112, card: [0, 6], fx: 'octo', air: true, back: 0, sway: true,
      parts: ['CARD', ['tentacle', 114, 68, 18, 'tent'], ['tentacle', 129, 69, 18, 'tent2'], ['tentacle', 144, 69, 18, 'tent'], ['tentacle', 156, 68, 18, 'tent2'], ['octopus', 86, 4, 92]] },
    turtle: { w: 144, h: 166, card: [14, 0], fx: 'swim', air: true, back: 0, parts: ['CARD', ['flipper', 17, 136, 19, 'paddle'], ['turtle', 0, 91, 142], ['flipper', 90, 133, 25, 'paddle2']] }
  };
  /* A scene: a drawing of 2400 x 1500 that always fills the screen, standing on the bottom edge (on a wide TV the top 300 are cut off).
     crowd = [creature, x, where the feet are, height, [what he wears, left and top and width in % of him]]; things = [picture, x, y, width, what it does].
     falls = 'snow' or 'bubbles' (they go up). big = the colours of the big answer card (not the colour of the sky). */
  const SCENES = {
    plain: { name: 'Plain', rides: ['go', 'monkey'] },
    farm: { name: 'Farm', bg: 'farm', rides: ['tractor', 'pig', 'plane'], things: [['farm-mill', 1715, 640, 165], ['farm-blades', 1662, 545, 270, 'mill']], crowd: [['potato', 577, 1012, 168], ['worm', 1235, 1012, 205], ['bean', 2060, 1006, 170]] },
    halloween: { name: 'Halloween', bg: 'halloween', rides: ['ghost', 'broom', 'bats'], things: [['pumpkin', 815, 1150, 190], ['pumpkin', 1235, 1165, 170], ['pumpkin', 985, 1095, 255]], crowd: [['bigeye', 215, 965, 235], ['shaggy', 962, 952, 190], ['cyclops', 1960, 1100, 240]], big: ['#FFD430', '#6BA2FF', '#5BC763'] },
    xmas: { name: 'Christmas', bg: 'xmas', rides: ['sleigh', 'snowman', 'ginger'], things: [['presents', 925, 1090, 330]], falls: 'snow', big: ['#FFD430', '#6BA2FF', '#5BC763', '#FF74B4'],
      crowd: [['blob', 228, 1085, 205, ['santa-hat', 22, -29, 50]], ['plank', 1000, 1078, 215, ['santa-hat', 25, -21, 54]], ['three', 1560, 1085, 170, ['santa-hat', 31, -33, 40]]] },
    space: { name: 'Space', bg: 'space', rides: ['rocket', 'ufo', 'star'], things: [['planet', 610, 420, 340, 'float']], big: ['#FFD430', '#5BC763', '#FF9130', '#FF74B4'],
      crowd: [['lolly', 850, 1080, 250, ['helmet', -18, -8, 136]], ['cyclops', 1400, 1085, 195, ['helmet', -13, -15, 126]], ['tall', 2070, 1085, 245, ['helmet', 5, -3, 78]]] },
    ocean: { name: 'Under the ocean', bg: 'ocean', rides: ['submarine', 'octopus', 'turtle'], falls: 'bubbles', big: ['#FFD430', '#5BC763', '#FF9130', '#FF74B4'],
      things: [['fish', 620, 640, 130, 'fish'], ['fish', 1500, 560, 100, 'fish2'], ['fish', 1150, 790, 115, 'fish'], ['seaweed', 40, 750, 155, 'weed'], ['seaweed', 548, 860, 106, 'weed2'], ['seaweed', 2235, 740, 160, 'weed'], ['chest', 930, 1110, 300]],
      crowd: [['tall', 1140, 1122, 205], ['waver', 1345, 1118, 175], ['cyclops', 1968, 1122, 165, ['snorkel', 17, -17, 78]]] }
  };
  const byDate = d => { const m = (d || new Date()).getMonth() + 1, day = (d || new Date()).getDate(), k = m === 12 && day <= 25 ? 'xmas' : m === 10 ? 'halloween' : m <= 2 || m === 9 || m === 12 ? 'space' : m >= 6 && m <= 8 ? 'ocean' : 'farm'; return SCENES[k] ? k : 'farm'; };
  return { RIDES, SCENES, byDate };
})();
PdgShow.remake('speed', old => {
  let c = null, st = null, T = null, TH = 'plain'; const S = PdgShow, { RIDES, SCENES, byDate } = PdgRace, px = x => x.toFixed(1) + 'px', src = n => n[0] === '/' ? 'pics/pdg' + n + '.webp' : 'pics/pdg/race/' + n + '.svg';
  const dur = n => { const a = +c.g.start || 400; return c.g.slow === 'gentle' ? Math.round(a * Math.pow(1.5, n)) : Math.min(a * Math.pow(2, n), 6400); };
  const pts = n => c.g.points === 'flat' ? 1 : n === 0 ? 3 : n === 1 ? 2 : 1, brake = () => c.g.run !== 'big', music = () => TH !== 'plain' && c.g.music !== 'off';
  const pic1 = (n, cls) => h('img', { src: src(n), class: cls || '', alt: '', draggable: 'false' });

  /* ---------- the ride: somebody with a card ---------- */
  function makeRide(name, it) {
    const R = RIDES[name], at = (e, x, y, w) => { Object.assign(e.style, { left: x / R.w * 100 + '%', top: y / R.h * 100 + '%', width: w / R.w * 100 + '%' }); return e; };
    st.card = at(h('div', { class: 'pr-card' }, pic1('card-' + (1 + st.i % 4)), h('div', { class: 'pr-pic' }, pic(it, 'pfill'))), R.card[0], R.card[1], 100);
    const parts = R.parts.map(p => {
      if (p === 'CARD') return st.card; const [n, x, y, w, act, flip] = p;
      if (n === 'go' || n === 'monkey') { const g = S.go(n).el, b = at(h('div', { class: 'pr-run2' }, g), x, y, w); st.runs = { g, w }; return b; }   // the same picture with legs that run as in the other games
      return at(h('div', { class: 'pr-p' + (flip ? ' flip' : '') }, pic1(n, act ? 'pr-' + act : '')), x, y, w);
    });
    st.runs = parts.some(e => e.className === 'pr-run2') ? st.runs : null;
    st.body = h('div', { class: 'pr-body' + (R.sway ? ' sway' : '') }, at(pic1('whoosh', 'pr-whoosh'), R.back - 42, R.card[1] + 14, 38), parts, R.dust && [0, 1, 2].map(i => at(h('i', { class: 'pr-dust', style: '--n:' + i }, pic1('dust')), R.dust[0] - 14, R.dust[1], 24)));
    st.runner.replaceChildren(st.body); st.rideName = name; st.R = R;
  }
  /** Everybody has a turn before anybody comes back, and never the same one twice in a row. */
  function nextRide() { const all = SCENES[TH].rides; if (!st.bag.length) { st.bag = shuffle(all.slice()); if (all.length > 1 && st.bag[st.bag.length - 1] === st.rideName) st.bag.unshift(st.bag.pop()); } return st.bag.pop(); }

  /* ---------- where everything stands ---------- */
  function layout() {
    if (!st) return; const { W, H, su: u } = c.size(), top = T ? u * 1.65 : 0; Object.assign(st, { u, W, H, top });
    if (T) { Object.assign(T.el.style, { left: px(u * .5), top: px(u * .3), width: px(W - u), height: px(u * 1.2) }); T.fit(); }
    const k = Math.max(W / 2400, H / 1500); st.sc = k; st.sx = (W - 2400 * k) / 2; st.scene.style.setProperty('--fall', px(1580 * k)); Object.assign(st.scene.style, { width: px(2400 * k), height: px(1500 * k), left: px(st.sx), bottom: '0px' });
    if (st.R) { const s = Math.min(W * .9 / st.R.w, (H - top) * .95 / st.R.h, H * .0067); st.s = s * 100; Object.assign(st.runner.style, { width: px(st.R.w * s), height: px(st.R.h * s) }); 
      if (st.runs) { const g = st.runs.g, q = st.runs.w * s / parseFloat(g.style.width); Object.assign(g.style, { margin: '0', transformOrigin: '0 0', transform: 'scale(' + q.toFixed(4) + ')' }); } }
    const bw = Math.min(W * .4, u * 5.9), bh = u * 1.95, by = H - u * .42 - bh, place = (b, col, l, w) => { b.style.cssText = '--c:' + col + ';left:' + px(l) + ';top:' + px(by) + ';width:' + px(w) + ';height:' + px(bh); };
    place(st.ansBtn, '#5BC763', W - bw - u * .45, bw); const aw = Math.min(W * .32, u * 4.5); place(st.againBtn, '#FFD430', u * .45, aw); const nw = Math.min(W * .36, u * 5); place(st.nextBtn, '#5BC763', W - nw - u * .45, nw);
    // the answer: the card in the middle of the space beside the button
    const side = st.team ? Math.max(nw, u * 5.4) : nw, room = W - side - u * 1.5, ch = H - top - u * .95, cw = Math.min(room, ch * .98); st.big.style.cssText = '--c:' + (cols => cols[st.i % cols.length])(SCENES[TH].big || S.COLS) + ';left:' + px(u * .45 + (room - cw) / 2) + ';top:' + px(top + u * .4) + ';width:' + px(cw) + ';height:' + px(ch); if (!st.big.hidden) S.fit(st.big);
    if (st.team) { const n = T.n + 1, ah = Math.min(H - top - u * 2.4, n * u * 1.35), x = W - side - u * .45; Object.assign(st.who.style, { left: px(x), top: px(H - u * .45 - ah), width: px(side), height: px(ah) }); Object.assign(st.ask.style, { left: px(x), top: px(H - u * .45 - ah - u * 1.35), width: px(side) }); [...st.who.children].forEach(b => { const e = b.querySelector('span'); let f = u * .66; e.style.fontSize = f + 'px'; for (let i = 0; i < 24 && e.scrollWidth > e.clientWidth + 1; i++) e.style.fontSize = (f *= .93) + 'px'; }); }
  }

  /* ---------- the race ---------- */
  function stopFly() { if (!st) return; if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } clearTimeout(st.cue); }
  const show = (...b) => [st.ansBtn, st.againBtn, st.nextBtn].forEach(x => { const on = b.includes(x); if (on && x.hidden) { x.classList.remove('in', 'ring', 'off'); void x.offsetWidth; x.classList.add('in'); } x.hidden = !on; });
  /** A short empty moment, then it goes. */
  function ready(go) { stopFly(); show(); st.runner.style.visibility = 'hidden'; st.cue = setTimeout(() => { if (st) go(); }, 650); }
  /** Where it is (0 to 1) after t ms. Braking: in fast, slow down to a stop in the middle, then off again. */
  function runPlan(ms) {
    if (!brake()) return { total: ms, at: t => Math.min(1, t / ms) };
    const move = Math.max(180, Math.min(900, ms * 0.45)), hold = Math.round(ms * 0.3);
    return { total: move * 2 + hold, stop: move, off: move + hold, move, at: t => t < move ? 0.5 * (1 - Math.pow(1 - t / move, 2)) : t < move + hold ? 0.5 : Math.min(1, 0.5 + 0.5 * Math.pow((t - move - hold) / move, 2)) };
  }
  function playBtns() {
    const r = st.cur.replays, more = T && c.g.points !== 'flat' ? pts(r + 1) + (pts(r + 1) === 1 ? ' point' : ' points') : ''; st.againBtn.querySelector('small').textContent = more; st.againBtn.classList.toggle('two', !!more); show(st.ansBtn, st.againBtn);
  }
  /** Where it starts, stops and leaves (centre points), its tilt, and whether it faces left. */
  function path(straight) {
    const { W, H, top } = st, w = st.runner.offsetWidth, hh = st.runner.offsetHeight, R = st.R, way = straight ? 'lr' : c.g.way || 'lr', free = Math.max(0, H - top - hh);
    const my = top + hh / 2 + free * (R.air ? .5 : .93), off = w / 2 + st.s * .5;
    let kind = 'flat', left = way !== 'lr' && Math.random() < .5, mx = W / 2;
    if (way === 'any') {
      const kinds = (R.air && !R.slope ? ['flat', 'down', 'up', 'fall', 'rise'] : ['flat', 'down', 'up']).filter(k => k !== st.lastKind);
      kind = kinds[Math.floor(Math.random() * kinds.length)]; st.lastKind = kind;
      if (brake()) mx += (Math.random() * 2 - 1) * Math.max(0, W - w * .8) / 2;
    }
    if (kind === 'fall' || kind === 'rise') { const d = kind === 'fall' ? 1 : -1, o = hh / 2 + 30, m = top + (H - top) / 2; return { a: [mx, d > 0 ? -o : H + o], m: [mx, m], b: [mx, d > 0 ? H + o : -o], tilt: 0, left: false, high: true }; }   // straight down / straight up
    const s = left ? -1 : 1, dy = kind === 'flat' ? 0 : H * (R.air ? .5 : .3) * (kind === 'down' ? 1 : -1), x0 = left ? W + off : -off, x1 = left ? -off : W + off;
    return { a: [x0, my - dy], m: [mx, my], b: [x1, my + dy], tilt: s * Math.sign(dy) * (R.air && !R.slope ? 13 : 7), left };
  }
  /** Move the ride along P. on.stop = it stops in the middle, on.mid = it is half way, on.end = it has gone. */
  function run(P, plan, on) {
    stopFly(); const w2 = st.runner.offsetWidth / 2, h2 = st.runner.offsetHeight / 2, turn = (P.tilt ? ' rotate(' + P.tilt + 'deg)' : '') + (P.left ? ' scaleX(-1)' : ''), crowd = st.crowd.map(e => ({ e, x: st.sx + e._x * st.sc, done: false }));
    st.card.querySelector('.pr-pic').style.transform = P.left ? 'scaleX(-1)' : '';   // the ride turns round, the picture never does
    const put = (p, t) => {
      const [f, to, k] = p < .5 ? [P.a, P.m, p * 2] : [P.m, P.b, p * 2 - 1], x = f[0] + (to[0] - f[0]) * k, y = f[1] + (to[1] - f[1]) * k;
      st.runner.style.transform = 'translate3d(' + Math.round(x - w2) + 'px,' + Math.round(y - h2) + 'px,0)' + turn;   // whole pixels: sharper on the iPad
      let lean = 0; if (plan.stop) { const a = t / plan.move, b = (t - plan.off) / plan.move, d = (t - plan.stop) / 1000; lean = t < plan.stop ? (a > .6 ? 5 * (a - .6) / .4 : -4 * Math.max(0, 1 - a * 2)) : t < plan.off ? 5 * Math.exp(-d * 11) * Math.cos(d * 24) : -6 * Math.max(0, 1 - Math.abs(b - .3) / .3); }   // it brakes: nose down; off again: nose up
      st.body.style.transform = 'rotate(' + lean.toFixed(2) + 'deg)';
      crowd.forEach(m => { if (!m.done && Math.abs(x - m.x) < w2 * .8) { m.done = true; cheer(m.e, 1); } });
    };
    put(0, 0); st.runner.style.visibility = 'visible'; st.runner.classList.add('mv'); st.runner.classList.remove('hold');
    const t0 = performance.now(); let stopped = false, off = false, mid = false;
    const step = now => {
      if (!st) return; const t = Math.max(0, now - t0), p = t >= plan.total ? 1 : plan.at(t);
      if (plan.stop && !stopped && t >= plan.stop) { stopped = true; st.runner.classList.add('hold'); if (on.stop) on.stop(); }
      if (plan.off && !off && t >= plan.off) { off = true; st.runner.classList.remove('hold'); }
      put(p, t); if (!mid && p >= .5) { mid = true; if (on.mid) on.mid(); }
      if (p < 1) { st.raf = requestAnimationFrame(step); return; }
      st.raf = 0; st.runner.style.visibility = 'hidden'; st.runner.classList.remove('mv', 'hold'); if (on.end) on.end();
    };
    st.raf = requestAnimationFrame(step);
  }
  function fly(ms) { layout(); S.fx(st.R.fx); if (music()) XmasMusic.start(SR_MUSIC[TH]); run(path(), runPlan(ms), { stop: () => S.fx('skid'), end: () => { if (!st.revealed) playBtns(); } }); }
  function cheer(e, n) { const i = e.firstChild; if (i.animate) i.animate([{ transform: 'none' }, { transform: 'scale(1.1,.84)', offset: .18 }, { transform: 'translateY(-38%) scale(.96,1.07) rotate(' + (Math.random() * 16 - 8).toFixed(0) + 'deg)', offset: .5 }, { transform: 'scale(1.07,.9)', offset: .85 }, { transform: 'none' }], { duration: 520, iterations: n, easing: 'ease-in-out' }); }

  /* ---------- a round ---------- */
  function next() {
    if (st.i >= c.items.length) return c.finish(); const it = c.items[st.i]; st.cur = { it, replays: 0 }; st.revealed = false; c.progress(st.i + 1, c.items.length);
    makeRide(nextRide(), it); if (!st.big.hidden) { st.big.classList.add('bye'); c.later(() => { if (st && !st.revealed) { st.big.hidden = true; st.big.classList.remove('bye'); } }, 210); } ready(() => fly(dur(0)));
  }
  function again() { if (!st || st.revealed || !st.cur) return; Sfx.unlock(); st.cur.replays++; const ms = dur(st.cur.replays); ready(() => fly(ms)); }
  /** The ride comes once more and leaves its card in the middle: it grows, with the word under it. */
  function reveal() {
    if (!st || st.revealed || !st.cur) return; Sfx.unlock(); stopFly(); st.revealed = true; const { it, replays: r } = st.cur, w = c.word(it), my = st.cur, on = () => st && st.cur === my;
    st.ansBtn.hidden = false; st.ansBtn.classList.add('off', 'ring'); st.againBtn.hidden = true; S.bell(.2); S.friend(st.ansBtn.querySelector('img'));
    st.big.replaceChildren(pic(it, 'pg-pic'), h('div', { class: 'pg-w' }, w)); if (c.canSpeak) st.big.append(S.speaker(() => c.say(it))); st.big.classList.remove('bye'); st.big.hidden = true; c.record(it, true, r ? 'replayed ' + r + (r === 1 ? ' time' : ' times') : ''); st.i++; if (st.i >= c.items.length && !T) c.stopClock();
    layout(); S.fx('swish'); run(path(true), { total: 620, at: t => Math.min(1, t / 620) }, {
      mid() {
        const a = st.card.getBoundingClientRect(); st.card.style.visibility = 'hidden'; st.big.hidden = false; layout(); const b = st.big.getBoundingClientRect(); S.fx('place');
        if (st.big.animate) st.big.animate([{ transform: 'translate(' + px(a.left + a.width / 2 - b.left - b.width / 2) + ',' + px(a.top + a.height / 2 - b.top - b.height / 2) + ') scale(' + (a.width / b.width).toFixed(3) + ') rotate(-5deg)', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'scale(1.05) rotate(2deg)', offset: .7 }, { transform: 'none' }], { duration: 420 });
        st.crowd.forEach((e, i) => setTimeout(() => cheer(e, 3), i * 90)); c.later(() => { if (on()) c.say(it); }, S.AFTER); c.later(() => { if (on()) { if (T) whoSaid(pts(r)); else done(); } }, 650);
      }
    });
  }
  function done() { st.team = false; st.who.hidden = st.ask.hidden = true; st.nextBtn.querySelector('span').textContent = st.i >= c.items.length ? 'Finish' : 'Next'; layout(); show(st.nextBtn); if (T && st.i >= c.items.length) c.stopClock(); }
  function whoSaid(p) {
    show(); st.team = true; const pick = i => { if (!st || !st.team) return; if (i >= 0) { T.add(i, p); S.fx('correct'); } done(); };
    st.who.replaceChildren(...T.names.map((n, i) => ans(n, i, () => pick(i), T.cols[i])), ans('Nobody', T.n, () => pick(-1), 'transparent')); st.who.hidden = st.ask.hidden = false; st.ask.textContent = p + (p === 1 ? ' point!' : ' points!'); layout();
  }
  const ans = (label, i, fn, col) => { const b = h('button', { type: 'button', class: 'pg-an pdg-w pdg-w' + (i * 2 % 8 + 1), onclick: fn }, h('span', null, label)); b.style.setProperty('--n', i); b.style.setProperty('--c', col); return b; };

  return {
    options: old.options.map(o => o.key === 'look' ? Object.assign({}, o, { choices: [['auto', 'By date'], ...['plain', 'xmas', 'halloween', 'farm', 'space', 'ocean'].map(k => [k, SCENES[k].name])], def: 'auto' }) : o),
    init(ctx) {
      c = ctx; TH = SCENES[c.g.look] ? c.g.look : byDate(); T = c.g.teams === 'on' ? S.teams(c.teams(0)) : null; const Q = SCENES[TH]; st = { i: 0, raf: 0, cue: 0, lastKind: '', revealed: false, bag: [], cur: null, team: false, s: 100 };
      const spot = (e, x, y, w) => { Object.assign(e.style, { left: x / 24 + '%', top: y / 15 + '%', width: w / 24 + '%' }); return e; };
      st.crowd = (Q.crowd || []).map(([who, x, foot, hh, hat]) => { const e = h('div', { class: 'pr-fan', style: 'left:' + x / 24 + '%;bottom:' + (1500 - foot) / 15 + '%;height:' + hh / 15 + '%' }, h('div', { class: 'pr-who1' }, S.img('cast/' + who), hat && h('img', { class: 'pr-hat', src: src(hat[0]), alt: '', style: 'left:' + hat[1] + '%;top:' + hat[2] + '%;width:' + hat[3] + '%' }))); e._x = x; return e; });
      const drops = Q.falls ? Array.from({ length: Q.falls === 'snow' ? 26 : 16 }, (_, i) => { const w = Q.falls === 'snow' ? 1 + Math.random() * .7 : .7 + Math.random() * 1.5, t = 6 + Math.random() * 6; return h('i', { class: 'pr-drop ' + Q.falls, style: 'left:' + ((i + Math.random()) / (Q.falls === 'snow' ? 26 : 16) * 98).toFixed(1) + '%;width:' + w.toFixed(2) + '%;animation-duration:' + t.toFixed(1) + 's;animation-delay:' + (-Math.random() * t).toFixed(1) + 's' }); }) : null;
      st.scene = h('div', { class: 'pr-scene' }, Q.bg && pic1(Q.bg, 'pr-bg'), (Q.things || []).map(([n, x, y, w, act]) => spot(pic1(n, act ? 'pr-' + act : ''), x, y, w)), st.crowd, drops);
      Q.rides.forEach(r => RIDES[r].parts.forEach(p => { if (p !== 'CARD' && !['go', 'monkey'].includes(p[0])) new Image().src = src(p[0]); })); for (let i = 1; i < 5; i++) new Image().src = src('card-' + i);
      st.runner = h('div', { class: 'pr-ride' }); st.big = h('div', { class: 'pg-card pr-big pdg-w pdg-w3', hidden: true });
      st.ansBtn = S.button('Answer', '#5BC763', 1, reveal, 'ding'); st.againBtn = S.button('Again', '#FFD430', 5, again); st.againBtn.classList.add('n'); st.againBtn.append(h('small')); st.nextBtn = S.button('Next', '#5BC763', 3, () => { if (st && st.revealed && !st.nextBtn.hidden) { show(); next(); } }); st.nextBtn.classList.add('n');
      st.who = h('div', { class: 'pg-ans pr-who', hidden: true }); st.ask = h('div', { class: 'pr-ask', hidden: true });
      c.stage.append(st.root = h('div', { class: 'pg-root pr-root pr-t-' + TH, onclick: e => { if (st.raf && !st.revealed && !e.target.closest('button')) playBtns(); } }, st.scene, st.runner, st.big, T && T.el, st.ask, st.who, st.againBtn, st.ansBtn, st.nextBtn)); show(); c.onResize(layout); layout();
    },
    start() { if (music()) XmasMusic.start(SR_MUSIC[TH]); next(); },
    destroy() { XmasMusic.stop(); stopFly(); c = null; st = null; T = null; }
  };
});

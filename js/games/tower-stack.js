'use strict';
/* ===================== TALLEST TOWER (Dec 2026) =====================
   Idea from Kahoot's Tallest Tower (mechanics only; own look and name).
   Say the word: Right = a new floor (with that picture in its big window) swings from the crane.
   The class shouts "Now!" and the teacher taps Drop. Whatever hangs over the edge breaks off, so the
   tower gets thinner; a perfect drop keeps the full width. Miss completely and the floor falls.
   New look (15 Dec 2026): Sky-High Tower.
   - Whole class (default): one big tower that everybody builds; the view climbs with it past the
     treetops, birds, clouds, an aeroplane, a hot-air balloon and the stars to the Moon, and the sky
     gets darker as it goes. Each height reached gets a cheer. Score = floors.
   - Teams: a tower for each team (as before; 1 point a floor); the view zooms out as they grow.
   - The beaver foreman (Gemini, nine poses) shouts "Now!", cheers, worries, shrugs.
   Pictures pics/tower/ (TW_ART); sounds and music sounds/tower/ (TowerAudio). */
const TW_FLOORS = ['red', 'blue', 'green', 'purple'];   // the same order as the team colours
const TW_ART = (() => {
  const o = { ground: 'pics/tower/ground.webp', hook: 'pics/tower/hook.webp' };
  TW_FLOORS.forEach(k => { o['floor-' + k] = 'pics/tower/floor-' + k + '.webp'; });
  ['tree', 'birds', 'cloud1', 'cloud2', 'plane', 'balloon', 'moon', 'stars'].forEach(k => { o[k] = 'pics/tower/' + k + '.webp'; });
  ['wave', 'now', 'cheer', 'thumbs', 'worried', 'clap', 'look', 'oops', 'jump'].forEach(k => { o['beaver-' + k] = 'pics/tower/beaver-' + k + '.webp'; });
  return o;
})();
const TowerAudio = makeGameAudio('tower', { build: [9.54, 53.17] });
Games.register((() => {
  let c = null, st = null, T = null;
  const ASPECT = 3, FAR = [[135, 210, 239], [74, 127, 214], [27, 35, 80]];   // a full floor is 3 floors' heights wide; sky colours low → high
  const lerp = (a, b, t) => a + (b - a) * t, clamp1 = (v, a, b) => Math.max(a, Math.min(b, v));
  const wait = ms => new Promise(r => c.later(r, ms));
  function tween(ms, fn) { return new Promise(res => { st.tw.push({ t: 0, ms, fn, res }); }); }

  /* ----- the world: x as a share of the view's width, y in floors (level 0 = the ground floor) ----- */
  function sizes() {
    const W = st.view.clientWidth, H = st.view.clientHeight; if (!W || !H) return false;
    const gh = W * 1152 / 2048;   // the ground picture's height
    st.W = W; st.H = H; st.groundY = H - gh * .12;
    st.U0 = Math.min(H / 6.2, W * .3 / ASPECT);   // floor height before any zooming out
    if (!st.U) st.U = st.U0;
    st.left = st.mode === 'teams' ? Math.min(W * .16, st.U0 * 2.1) / W : 0;
    st.fx.size(W, H);
    return true;
  }
  const yOf = lv => st.groundY - (lv + 1) * st.U + st.cam;   // top edge of a floor at level lv, in pixels
  const xOf = f => f * st.W;
  function towerX(i) { const n = st.towers.length, l = st.left; return l + (1 - l) * (i + .5) / n; }
  function baseW() { const n = st.towers.length, room = (1 - st.left) / n * .7; return Math.min(room, st.U0 * ASPECT / st.W); }
  function blockEl(t, colour, it) {
    const inner = h('div', { class: 'tw-in', style: 'background-image:url(' + TW_ART['floor-' + colour] + ')' }, it && hasPic(it) ? h('div', { class: 'tw-win' }, pic(it, 'pfill')) : null);
    const el = h('div', { class: 'tw-floor' }, inner); st.world.append(el); return { el, inner };
  }
  function place(b) {   // b: { x, w, ox, ow, lv, el, inner, rot }
    const U = st.U, W = st.W;
    b.el.style.cssText = 'left:' + (xOf(b.x - b.w / 2)) + 'px;top:' + yOf(b.lv) + 'px;width:' + b.w * W + 'px;height:' + U + 'px' + (b.rot ? ';transform:rotate(' + b.rot + 'deg)' : '') + (b.op != null ? ';opacity:' + b.op : '');
    b.inner.style.cssText = 'left:' + (b.ox - (b.x - b.w / 2)) * W + 'px;width:' + b.ow * W + 'px;background-image:' + b.inner.style.backgroundImage;
  }
  function colourFor(i, lv) { return st.mode === 'teams' ? TW_FLOORS[i % 4] : TW_FLOORS[lv % 4]; }
  function build() {
    st.towers = Array.from({ length: st.n }, (_, i) => ({ blocks: [], h: 0 }));
    st.towers.forEach((tw, i) => {
      const x = towerX(i), w = baseW(), e = blockEl(i, colourFor(i, 0), null);
      tw.blocks.push(Object.assign(e, { x, w, ox: x - w / 2, ow: w, lv: 0 }));
    });
  }
  /* ----- heights to reach (whole class) ----- */
  function markers() {
    const N = st.mode === 'teams' ? +c.g.turns || 6 : st.total, list = [], L = [];
    const plan = [['tree', 'the treetops', 2.6, .12], ['birds', 'the birds', .28, .84], ['cloud1', 'the clouds', .45, .16], ['plane', 'the aeroplane', .6, .82], ['balloon', 'the hot-air balloon', .75, .15], ['stars', 'the stars', .8, .84], ['moon', 'the Moon', 1, .5]];   // the Moon sits right above the tower: the goal
    let prev = 1;
    plan.forEach(([k, name, at, x], i) => {
      const lv = i === 0 ? 3 : k === 'moon' ? Math.max(prev + 1, N - 1) : Math.max(prev + 1, Math.round(N * at)); prev = lv;
      const el = h('img', { class: 'tw-mark ' + k, src: TW_ART[k], alt: '' }); st.world.prepend(el);
      list.push({ k, name, lv, x, el, done: false });
    });
    if (st.mode !== 'teams') { const c2 = h('img', { class: 'tw-mark cloud2', src: TW_ART.cloud2, alt: '' }); st.world.prepend(c2); list.push({ k: 'cloud2', lv: list[2].lv + .6, x: .8, el: c2, done: true, extra: true }); }
    return list;
  }
  function drawMarks() {
    const U = st.U;
    st.marks.forEach(m => {
      const big = { tree: 2.8, birds: 1.3, cloud1: 1.5, cloud2: 1.1, plane: 1.5, balloon: 1.8, stars: 1.5, moon: 2.4 }[m.k] * U, x = xOf(m.x);
      const y = m.k === 'tree' ? yOf(-1) - big : m.k === 'moon' ? yOf(m.lv + .4) - big : yOf(m.lv) + U / 2 - big / 2 + (m.k === 'plane' ? Math.sin(st.clock * .8) * U * .1 : 0);
      const dx = m.k === 'plane' ? ((st.clock * 18) % (st.W * .3)) - st.W * .15 : m.k === 'birds' ? Math.sin(st.clock * .6) * U * .4 : 0;
      m.el.style.cssText = 'height:' + big + 'px;left:' + (x + dx) + 'px;top:' + y + 'px';
    });
  }
  /* ----- every frame ----- */
  function frame(dt) {
    if (!st || !st.W || !st.towers) return; st.clock += dt; st.fx.frame(dt);
    st.tw = st.tw.filter(w => { w.t += dt * 1000; const k = Math.min(1, w.t / w.ms); w.fn(k); if (k >= 1) { w.res(); return false; } return true; });
    const s = st.swing;
    if (s && s.moving) {
      const cx = towerX(s.tower), lo = cx - s.amp, hi = cx + s.amp;
      s.b.x += s.dir * s.speed * dt; if (s.b.x > hi) { s.b.x = hi; s.dir = -1; } if (s.b.x < lo) { s.b.x = lo; s.dir = 1; }
      s.b.ox = s.b.x - s.b.ow / 2; s.b.rot = -s.dir * 2.2 * Math.sin(st.clock * 3);
    }
    // camera: whole class climbs with the tower; teams zoom out so every tower fits
    const top = Math.max(...st.towers.map(t => t.h)), room = st.groundY - st.H * .16;
    if (st.mode === 'teams' || st.zoomOut) { const want = Math.min(st.U0, room / (top + (st.zoomOut ? 2.2 : 3.6))); st.U += (want - st.U) * Math.min(1, dt * 3); st.cam += (0 - st.cam) * Math.min(1, dt * 3); }
    else { st.U = st.U0; const want = Math.max(0, (top + 3.7) * st.U - room); st.cam += (want - st.cam) * Math.min(1, dt * 2.5); }
    // the sky darkens with height
    const alt = clamp1(st.cam / st.U / Math.max(4, st.marks[st.marks.length - 1].lv || 10), 0, 1), k = alt < .5 ? alt * 2 : (alt - .5) * 2, a = FAR[alt < .5 ? 0 : 1], b = FAR[alt < .5 ? 1 : 2];
    st.view.style.backgroundColor = 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',') + ')';
    const gh = st.W * 1152 / 2048; st.ground.style.height = gh + 'px'; st.ground.style.top = (st.groundY + st.cam - gh * .88) + 'px';
    st.towers.forEach(t => t.blocks.forEach(place)); st.bits.forEach(place); if (s) place(s.b);
    // the hook and its cable
    if (s) { const hw = st.U * .62, hh = hw * 510 / 218, hx = xOf(s.b.x) - hw / 2, hy = yOf(s.b.lv) - hh * .92 + (s.hookUp || 0); st.hook.style.cssText = 'width:' + hw + 'px;left:' + hx + 'px;top:' + hy + 'px;transform:rotate(' + (s.b.rot || 0) + 'deg)'; st.cable.style.cssText = 'left:' + (hx + hw / 2) + 'px;height:' + Math.max(0, hy + 4) + 'px'; }
    st.hook.style.display = st.cable.style.display = s ? '' : 'none';
    drawMarks();
    const bh = Math.min(st.H * .3, st.U0 * 2.3); st.beaver.style.height = bh + 'px';
  }
  function beaver(p) { st.beaver.src = TW_ART['beaver-' + p]; st.beaver.classList.remove('hop'); void st.beaver.offsetWidth; st.beaver.classList.add('hop'); }
  /* ----- the swinging floor ----- */
  async function startSwing() {
    const ti = st.team, tw = st.towers[ti], top = tw.blocks[tw.blocks.length - 1];
    const amp = Math.min(st.mode === 'teams' ? (1 - st.left) / st.n / 2 : .34, Math.max(top.w * .85, .06)), e = blockEl(ti, colourFor(ti, tw.h + 1), st.it);   // it swings a little more than its own width each way
    const b = Object.assign(e, { x: towerX(ti) - amp, w: top.w, ow: top.w, lv: tw.h + 2.3, rot: 0 }); b.ox = b.x - b.w / 2;
    st.swing = { b, tower: ti, dir: 1, amp, moving: false, speed: st.speed * amp * 1.3, hookUp: -st.H };
    TowerAudio.play('crane', .45); beaver('now');
    await tween(700, k => { st.swing.hookUp = -st.H * Math.pow(1 - k, 2); }); if (!st || !st.swing) return;
    st.swing.moving = true;
    say(chip(), 'Shout "Now!"');
    st.set(gbtn('Drop!', drop, true));
  }
  async function drop() {
    const s = st.swing; if (!s || !s.moving) return;
    s.moving = false; st.set();
    const tw = st.towers[s.tower], top = tw.blocks[tw.blocks.length - 1], b = s.b; b.rot = 0;
    let l = Math.max(b.x - b.w / 2, top.x - top.w / 2), r = Math.min(b.x + b.w / 2, top.x + top.w / 2);
    const perfect = Math.abs(b.x - top.x) < top.w * .1, base = tw.blocks[0].w;
    if (perfect) { b.x = top.x; const nw = Math.min(base, top.w + base * .15); l = top.x - nw / 2; r = top.x + nw / 2; b.ox = b.x - b.ow / 2; }   // a perfect drop also makes the tower a little wider again
    else if (r - l > b.w * .04 && r - l < base * .3) { const m = (l + r) / 2; l = m - base * .15; r = m + base * .15; }   // never thinner than a third of the ground floor (kinder for young classes)
    const hook = tween(500, k => { s.hookUp = -st.H * k * k; });
    const lv0 = b.lv, land = tw.h + 1;
    if (r - l <= b.w * .04) {   // missed the tower completely
      TowerAudio.play('fall', .55); beaver('worried');
      await tween(1100, k => { b.lv = lerp(lv0, -4, k * k); b.rot = k * (b.x < top.x ? -40 : 40); }); await hook;
      b.el.remove(); st.swing = null; say(chip(), 'Oh no, it fell!'); beaver('oops'); TowerAudio.play('uhoh', .5);
      return c.later(nextTurn, 1300);
    }
    await tween(280, k => { b.lv = lerp(lv0, land, k * k); });
    TowerAudio.play('thunk', .7);
    // the part hanging over the edge breaks off and falls
    [[b.x - b.w / 2, l - (b.x - b.w / 2)], [r, (b.x + b.w / 2) - r]].forEach(([x0, cw], side) => {
      if (cw < .004 || perfect) return;
      const e = blockEl(s.tower, colourFor(s.tower, land), null); e.inner.style.backgroundImage = b.inner.style.backgroundImage;
      const bit = Object.assign(e, { x: x0 + cw / 2, w: cw, ox: b.ox, ow: b.ow, lv: land, rot: 0 }); st.bits.push(bit);
      tween(900, k => { bit.lv = land - k * k * 9; bit.rot = (side ? 1 : -1) * k * 70; bit.x += (side ? 1 : -1) * .002; }).then(() => { bit.el.remove(); st.bits = st.bits.filter(x => x !== bit); });
      TowerAudio.play('crumble', .5);
    });
    b.x = (l + r) / 2; b.w = r - l; b.lv = land; if (perfect) { b.ox = b.x - b.w / 2; b.ow = b.w; } tw.h = land; tw.blocks.push(b); st.swing = null;
    if (st.mode === 'teams') T.add(s.tower, 1); else c.addScore(1);
    const p = { x: xOf(b.x), y: yOf(land) + st.U };
    st.fx.burst({ x: p.x, y: p.y, n: 12, w: b.w * st.W, cols: ['#e9d9b4', '#d6c194', '#ffffff'], sp: st.U * 2, up: st.U, size: st.U * .08, life: .6, g: st.U * 6, shape: 'dot' });
    if (perfect) { TowerAudio.play('perfect', .55); beaver('thumbs'); say(chip(), top.w < base ? 'Perfect! Wider again!' : 'Perfect!'); st.fx.burst({ x: p.x, y: yOf(land), n: 18, cols: ['#ffd23f', '#ffffff'], sp: st.U * 3, up: st.U * 1.5, size: st.U * .12, life: 1, g: st.U * 3, shape: 'star' }); }
    else { beaver(b.w < top.w * .5 ? 'oops' : 'clap'); say(chip(), b.w < top.w * .5 ? 'Careful! It\'s getting thin!' : 'Good drop!'); }
    await hook; await wait(650); if (!st) return;
    if (st.mode !== 'teams' && await reached()) return;
    c.later(nextTurn, 500);
  }
  /** Whole class: a new height passed? A cheer, then on. */
  async function reached() {
    const h0 = st.towers[0].h, m = st.marks.filter(x => !x.done && !x.extra && h0 >= x.lv).pop(); if (!m) return false;
    st.marks.forEach(x => { if (!x.extra && h0 >= x.lv) x.done = true; }); st.best = m;
    say('We reached ' + m.name + '!'); TowerAudio.play('wow', .55); beaver('look');
    m.el.classList.remove('yay'); void m.el.offsetWidth; m.el.classList.add('yay');
    if (m.k === 'stars' || m.k === 'moon' || m.k === 'plane') TowerAudio.play('wind', .3);
    const r = m.el.getBoundingClientRect(), v = st.view.getBoundingClientRect();
    st.fx.burst({ x: r.left - v.left + r.width / 2, y: r.top - v.top + r.height / 2, n: 30, cols: ['#ffd23f', '#ff6f86', '#5fe0d6', '#ffffff'], sp: st.U * 3, up: st.U, size: st.U * .1, life: 1.3, g: st.U * 2.5, shape: 'paper' });
    c.later(() => { if (st) nextTurn(); }, 1900);
    return true;
  }
  /* ----- turns ----- */
  const chip = () => st.mode === 'teams' ? h('span', { class: 'tw-who', style: '--tc:' + T.cols[st.team] }) : null;
  const say = (...a) => st.msg.replaceChildren(...a.filter(Boolean));
  function nextTurn() {
    if (!st) return;
    if (st.turn >= st.total) return over();
    st.turn++; c.progress(st.turn, st.total);
    st.team = st.mode === 'teams' ? (st.turn - 1) % st.n : 0; if (T) T.setTurn(st.team);
    st.it = st.deck[(st.turn - 1) % st.deck.length];
    const show = c.g.show || 'pic';
    st.card.replaceChildren(...[
      show !== 'word' && hasPic(st.it) ? pic(st.it, 'pfill bc-pic') : null,
      show !== 'pic' || !hasPic(st.it) ? h('div', { class: 'bc-word' + (show === 'word' || !hasPic(st.it) ? ' solo' : '') }, clueText(st.it) || c.word(st.it)) : null].filter(Boolean));
    st.q.classList.add('on'); TowerAudio.mix('soft'); beaver('wave');
    say(chip(), st.mode === 'teams' ? T.names[st.team] : 'Floor ' + (st.towers[0].h + 1) + '!');
    st.set(gbtn('Word', () => { c.say(st.it); if (!st.card.querySelector('.bc-word')) st.card.append(h('div', { class: 'bc-word' }, c.word(st.it))); }),
      gbtn('Wrong', () => { c.record(st.it, false); c.sfx('aww'); st.q.classList.remove('on'); st.set(); TowerAudio.mix('full'); beaver('oops'); say(chip(), 'No floor this time!'); c.later(nextTurn, 1300); }),
      gbtn('Right', () => { c.record(st.it, true); c.say(st.it); c.sfx('correct'); st.q.classList.remove('on'); st.set(); TowerAudio.mix('full'); startSwing(); }, true));
  }
  async function over() {
    if (T) T.setTurn(-1); st.set(); c.stopClock(); st.zoomOut = true; TowerAudio.music('win'); beaver('jump');
    if (st.mode === 'teams') {
      const best = Math.max(...T.scores), top = T.scores.map((s, i) => s === best ? i : -1).filter(i => i >= 0);
      say(top.length > 1 ? 'It\'s a draw!' : h('span', null, h('span', { class: 'tw-who', style: '--tc:' + T.cols[top[0]] }), ' ' + T.names[top[0]] + ' wins!'));
      await wait(900); if (!st) return;
      top.forEach(i => { const t = st.towers[i], b = t.blocks[t.blocks.length - 1]; st.fx.firework(xOf(b.x), yOf(t.h) - st.U, ['#ffd23f', T.cols[i], '#ffffff']); });
    } else {
      const fl = st.towers[0].h;
      say(st.best ? 'Our tower reached ' + st.best.name + '!' : 'Our tower is ' + fl + (fl === 1 ? ' floor' : ' floors') + ' tall!');
      await wait(1200); if (!st) return;
      for (let k = 0; k < 4; k++) c.later(() => { if (!st) return; const t = st.towers[0]; st.fx.firework(xOf(.5) + (Math.random() - .5) * st.W * .4, Math.max(st.H * .15, yOf(t.h) - st.U * (1 + Math.random())), ['#ffd23f', '#ff6f86', '#5fe0d6', '#ffffff']); }, k * 550);
    }
    TowerAudio.play('cheer', .5);
    c.later(() => { if (st) st.view.append(h('button', { class: 'g-btn pri tw-scores', onclick: () => c.finish() }, 'Scores')); }, 2400);
    c.later(() => { if (st) c.finish(); }, 14000);
  }

  return {
    id: 'tower', name: 'Tallest tower', icon: '', minItems: 2, noTimer: true, allItems: true, usable: hasVisual, teamTricks: false,
    blurb: 'Say the word to get a floor. Shout "Now!" to drop it from the crane. How high can you build?',
    options: [
      { key: 'mode', label: 'Play as', choices: [['class', 'Whole class'], ['teams', 'Teams']], def: 'class' },
      { key: 'qs', label: 'Questions', choices: [['10', '10'], ['15', '15'], ['20', '20']], def: '15', show: go => go.mode !== 'teams' },
      { key: 'turns', label: 'Turns', choices: [['4', '4 each'], ['6', '6 each'], ['8', '8 each']], def: '6', show: go => go.mode === 'teams' },
      { key: 'speed', label: 'Swing', choices: [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']], def: 'normal' },
      { key: 'show', label: 'Question', choices: [['pic', 'Picture'], ['both', 'Picture + word'], ['word', 'Word']], def: 'pic', more: true },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx; const teams = c.g.mode === 'teams';
      T = teams ? c.teams(0) : null;
      st = { mode: teams ? 'teams' : 'class', turn: 0, deck: shuffle(c.items.slice()), swing: null, tw: [], bits: [], clock: 0, cam: 0, U: 0, team: 0 };
      st.n = teams ? T.n : 1;
      st.total = teams ? T.n * (+c.g.turns || 6) : +c.g.qs || 15;
      st.speed = { slow: .55, normal: .85, fast: 1.3 }[c.g.speed] || .85;
      st.msg = h('div', { class: 'mm-msg tw-msg' });
      st.ground = h('div', { class: 'tw-ground', style: 'background-image:url(' + TW_ART.ground + ')' });
      st.world = h('div', { class: 'tw-world' });
      st.cable = h('i', { class: 'tw-cable' }); st.hook = h('img', { class: 'tw-hook', src: TW_ART.hook, alt: '' });
      st.beaver = h('img', { class: 'tw-beaver', src: TW_ART['beaver-wave'], alt: '' });
      st.view = h('div', { class: 'tw-view' }, st.ground, st.world, st.cable, st.hook, st.beaver);
      st.fx = makeParticles(st.view);
      st.card = h('div', { class: 'bc-card pd-card' });
      st.q = h('div', { class: 'pd-q' }, st.card);
      st.area = h('div', { class: 'bc-area pd-area tw-area' }, st.q);
      st.btns = h('div', { class: 'wc-btns' });
      st.set = (...b) => { st.btns.innerHTML = ''; st.btns.append(...b.filter(Boolean)); };
      const wrap = h('div', { class: 'wc-wrap tw-wrap' + (teams ? ' in-tm' : '') }, st.view, st.msg, st.area, st.btns);
      c.stage.append(teams ? h('div', { class: 'tm-wrap' }, T.el, wrap) : wrap);
      const rs = () => { if (st && sizes()) { if (!st.towers) { build(); st.marks = markers(); } } };
      c.onResize(rs);
      if (window.ResizeObserver) { st.ro = new ResizeObserver(rs); st.ro.observe(st.view); }
      c.loop(frame);
      TowerAudio.open(c.g.music !== 'off', ['crane', 'thunk', 'perfect', 'crumble', 'fall', 'wind', 'wow', 'cheer', 'uhoh', 'music-build', 'music-win']);
    },
    start() { if (sizes() && !st.towers) { build(); st.marks = markers(); } TowerAudio.music('build'); nextTurn(); },
    destroy() { if (st && st.ro) st.ro.disconnect(); TowerAudio.close(); c = null; st = null; T = null; }
  };
})());

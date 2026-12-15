'use strict';
/* ===================== PYRAMID CLIMB: THE LOST PYRAMID (new look 15 Dec 2026) =====================
   Idea from Kahoot's The Lost Pyramid (confidence betting; mechanics only, own look).
   A picture comes up; the team says its answer, then bets how sure it is:
     Maybe = right +1 step, wrong 0;  Sure = +2 / −1;  Totally! = +3 / −3.
   Each team is an explorer (lion, frog, monkey, pig) climbing its own lane up a stone pyramid
   of 8, 12 or 16 steps (Height option).
   Hidden traps (Traps option, on by default) are found by landing on their step, and stay shown:
     sand slide −2, mummy −1, secret stairs +1.  A rolling boulder every 3 rounds knocks the leaders down 1.
   At the top is the treasure door: on the team's next turn one more right answer opens it and wins;
   a wrong answer slides the team down 2.  Out of turns: the highest team wins.
   Pictures pics/pyramid/ (PY_ART, Gemini); sounds and music sounds/pyramid/ (PyAudio, ElevenLabs). */
const PY_ANIMALS = ['lion', 'frog', 'monkey', 'pig'];
const PY_ART = { bg: 'pics/pyramid/desert.webp', stone: 'pics/pyramid/stone.webp', door: 'pics/pyramid/door.webp', doorL: 'pics/pyramid/door-l.webp', doorR: 'pics/pyramid/door-r.webp',
  mummy: 'pics/pyramid/mummy.webp', boulder: 'pics/pyramid/boulder.webp', chest: 'pics/pyramid/chest.webp', sand: 'pics/pyramid/sand.webp', scarab: 'pics/pyramid/scarab.webp', coins: 'pics/pyramid/coins.webp' };
PY_ANIMALS.forEach(a => ['climb', 'cheer', 'slip'].forEach(p => { PY_ART[a + '-' + p] = 'pics/pyramid/' + a + '-' + p + '.webp'; }));
const PyAudio = makeGameAudio('pyramid', { desert: [4.1, 54.51] });
Games.register((() => {
  let c = null, st = null, T = null;
  const BETS = [{ k: 'maybe', name: 'Maybe', up: 1, down: 0 }, { k: 'sure', name: 'Sure', up: 2, down: 1 }, { k: 'totally', name: 'Totally!', up: 3, down: 3 }];
  const TRAPS = { sand: { d: -2, pic: 'sand', name: 'Sand trap!' }, mummy: { d: -1, pic: 'mummy', name: 'Mummy!' }, stairs: { d: 1, pic: 'scarab', name: 'Secret stairs!' } };
  const DOOR_AR = 494 / 460;
  const wait = ms => new Promise(r => c.later(r, ms));
  const chip = i => h('span', { class: 'py-who', style: '--tc:' + T.cols[i] });
  const say = (...k) => { if (st) st.msg.replaceChildren(...k); };
  const ani = i => PY_ANIMALS[i % PY_ANIMALS.length];

  /* ---------- geometry (px inside the play area) ---------- */
  function geo() {
    const W = st.area.clientWidth, H = st.area.clientHeight; if (!W || !H) return false;
    const N = st.N, n = T.n, G = H * .975, top = H * .3, rh = (G - top) / N;
    const dh = top - H * .02, dw = dh * DOOR_AR;
    const ah = Math.min(H * .22, W * .13, dh * .85), lane = Math.min(W * .1, ah * .95);
    const tw = Math.max(W * .24, lane * (n - 1) + ah * 1.5, dw + ah * 2.3), bw = Math.min(W * .98, Math.max(tw * 2.2, W * .84));
    st.g = { W, H, N, G, top, rh, ah, lane, tw, bw, dh, dw };
    return true;
  }
  const rowW = l => st.g.bw - (st.g.bw - st.g.tw) * (l - 1) / Math.max(1, st.g.N - 1);
  const footY = p => st.g.G - p * st.g.rh;
  const laneX = i => st.g.W / 2 + (i - (T.n - 1) / 2) * st.g.lane;
  /** at the top the explorers wait beside the treasure door, so it is never hidden */
  function topX(i) {
    const at = st.pos.map((p, k) => p >= st.N ? k : -1).filter(k => k >= 0), j = Math.max(0, at.indexOf(i)), g = st.g;
    return g.W / 2 + (j % 2 ? 1 : -1) * (g.dw / 2 + g.ah * (.36 + Math.floor(j / 2) * .55));
  }
  const exX = i => st.pos[i] >= st.N ? topX(i) : laneX(i);

  function build() {
    st.rows = [];
    for (let l = 1; l <= st.N; l++) {
      const r = h('div', { class: 'py-row', style: 'background-image:url(' + PY_ART.stone + ');background-position:' + (l * 37 % 100) + '% ' + (l * 23 % 100) + '%' },
        h('span', { class: 'py-num' }, String(l)));
      st.rows.push(r);
    }
    st.door = h('div', { class: 'py-door' }, h('img', { src: PY_ART.door, alt: '', draggable: 'false' }),
      h('img', { class: 'py-dl', src: PY_ART.doorL, alt: '' }), h('img', { class: 'py-dr', src: PY_ART.doorR, alt: '' }), h('i', { class: 'py-glow' }));
    st.ex = T.names.map((_, i) => {
      const img = h('img', { src: PY_ART[ani(i) + '-climb'], alt: '', draggable: 'false' });
      const el = h('div', { class: 'py-ex', style: '--tc:' + T.cols[i] }, h('i', { class: 'py-ring' }), h('div', { class: 'py-body' }, img));
      el._img = img; return el;
    });
    st.scene.append(...st.rows.slice().reverse(), st.door, ...st.ex);
  }
  /** hidden traps: about a quarter of the steps are bad (sand or mummy), about a sixth are secret stairs */
  function hideTraps() {
    st.traps = {};
    if (c.g.traps === 'off') return;
    const N = st.N, bad = Math.round(N / 4), good = Math.round(N / 6);
    const free = shuffle(Array.from({ length: N - 2 }, (_, k) => k + 2));   // steps 2 … N−1
    const kinds = shuffle([...Array.from({ length: bad }, (_, k) => k % 2 ? 'mummy' : 'sand'), ...Array(good).fill('stairs')]);
    kinds.forEach((k, j) => { if (free[j]) st.traps[free[j]] = { k, found: false, el: null }; });
  }

  function layout() {
    if (!st || !geo()) return; const g = st.g;
    st.scene.style.setProperty('--ah', g.ah + 'px'); st.scene.style.setProperty('--rh', g.rh + 'px');
    st.fx.size(g.W, g.H);
    st.rows.forEach((r, k) => {
      const l = k + 1, w = rowW(l);
      Object.assign(r.style, { left: (g.W - w) / 2 + 'px', top: footY(l) + 'px', width: w + 'px', height: g.rh + 1 + 'px', backgroundSize: 'auto ' + Math.max(g.rh * 3.2, 60) + 'px' });
    });
    const dh = g.dh, dw = g.dw;
    Object.assign(st.door.style, { left: (g.W - dw) / 2 + 'px', top: footY(g.N) - dh + g.rh * .12 + 'px', width: dw + 'px', height: dh + 'px' });
    Object.values(st.traps).forEach((t, k) => { if (t.el) placeIcon(t); });
    st.ex.forEach((_, i) => place(i, true));
  }
  function place(i, instant) {
    const el = st.ex[i], p = st.pos[i];
    if (instant) el.classList.add('nt');
    el.style.transform = 'translate(' + exX(i) + 'px,' + footY(p) + 'px)';
    el.style.zIndex = 20 + (st.N - p) * 2 + (i === st.team ? 1 : 0);
    if (instant) { void el.offsetWidth; el.classList.remove('nt'); }
  }
  const pose = (i, p) => { const k = PY_ART[ani(i) + '-' + p]; if (st.ex[i]._img.getAttribute('src') !== k) st.ex[i]._img.src = k; };
  function hop(i) { st.ex[i]._img.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-16%)' }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' }); }
  function pop(x, y, text, col) {
    const p = h('div', { class: 'py-pop', style: 'left:' + x + 'px;top:' + y + 'px;' + (col ? 'color:' + col : '') }, text);
    st.scene.append(p); c.later(() => p.remove(), 1700);
  }

  /** walk team i to step `to`, one step at a time */
  async function walk(i, to) {
    to = clamp(to, 0, st.N); const dir = to > st.pos[i] ? 1 : -1;
    if (to === st.pos[i]) return;
    st.ex[i].classList.toggle('down', dir < 0);
    pose(i, dir > 0 ? 'climb' : 'slip');
    if (dir < 0) PyAudio.play('slip', .45);
    while (st && st.pos[i] !== to) {
      st.pos[i] += dir; place(i);
      if (dir > 0) { PyAudio.play('step', .4, 1 + st.pos[i] * .025); hop(i); }
      await wait(dir > 0 ? 300 : 190);
    }
    if (!st) return; st.ex[i].classList.remove('down');
    if (dir < 0) c.later(() => { if (st && !st.over && st.ex[i]._img.getAttribute('src') === PY_ART[ani(i) + '-slip']) pose(i, 'climb'); }, 650);
  }
  function cheer(i, ms) {
    pose(i, 'cheer');
    c.later(() => { if (st && !st.over) pose(i, 'climb'); }, ms || 1300);
  }

  /* ---------- traps ---------- */
  function placeIcon(t) {
    const g = st.g, w = rowW(t.row), s = clamp(g.rh * 1.7, 34, g.ah * .5);
    Object.assign(t.el.style, { left: (g.W + w) / 2 - s * 1.35 + 'px', top: footY(t.row) + g.rh / 2 + 'px', height: s + 'px' });
  }
  function reveal(row) {
    const t = st.traps[row]; if (t.found) return; t.found = true; t.row = row;
    const k = TRAPS[t.k];
    t.el = h('div', { class: 'py-trap ' + t.k }, h('img', { src: PY_ART[k.pic], alt: '' }), h('b', null, (k.d > 0 ? '+' : '−') + Math.abs(k.d)));
    st.scene.append(t.el); placeIcon(t);
  }
  async function trap(i) {
    const row = st.pos[i], t = st.traps[row]; if (!t) return;
    reveal(row);
    const k = TRAPS[t.k], x = laneX(i), y = footY(row), g = st.g, from = row;
    say(chip(i), k.name + (k.d > 0 ? ' Up ' + k.d + '!' : ' Down ' + -k.d + '.'));
    pop(x, y - g.ah * 1.15, k.name, k.d > 0 ? '#ffd23f' : '#ff8a5c');
    if (t.k === 'sand') {
      const s = h('img', { class: 'py-fx py-sandfx', src: PY_ART.sand, alt: '', style: 'left:' + x + 'px;top:' + y + 'px;height:' + g.ah * .45 + 'px' });
      st.scene.append(s); PyAudio.play('sand', .55); pose(i, 'slip');
      st.fx.burst({ x, y, n: 26, cols: ['#e9c27a', '#d9a94f', '#f5dba0'], sp: g.ah * 2, up: g.ah * 1.5, size: g.ah * .04, life: .9, g: g.ah * 6, shape: 'dot', spread: [Math.PI * 1.1, Math.PI * 1.9] });
      await wait(650); if (!st) return; await walk(i, row + k.d); c.later(() => s.remove(), 600);
    } else if (t.k === 'mummy') {
      const m = h('img', { class: 'py-fx py-mummy', src: PY_ART.mummy, alt: '', style: 'left:' + (x + g.ah * .55) + 'px;top:' + y + 'px;height:' + g.ah * 1.05 + 'px' });
      st.scene.append(m); PyAudio.play('mummy', .6);
      await wait(380); if (!st) return; pose(i, 'slip'); st.ex[i].classList.add('shake');
      await wait(500); if (!st) return; st.ex[i].classList.remove('shake');
      await walk(i, row + k.d); m.classList.add('go'); c.later(() => m.remove(), 700);
    } else {
      PyAudio.play('secret', .55);
      st.fx.burst({ x, y: y - g.ah * .5, n: 22, cols: ['#ffd23f', '#ffffff', '#6fd3ff'], sp: g.ah * 2.4, up: g.ah * .5, size: g.ah * .07, life: 1, g: g.ah * 1.5, shape: 'star' });
      await wait(450); if (!st) return; await walk(i, row + k.d); if (st) cheer(i, 900);
    }
    if (st) T.add(i, st.pos[i] - from, true);
  }

  async function boulder() {
    const best = Math.max(...st.pos), hit = st.pos.map((p, k) => p === best ? k : -1).filter(k => k >= 0), g = st.g;
    say('Watch out! A boulder is rolling down!'); PyAudio.play('boulder', .65);
    const bs = g.ah * .62, y0 = footY(st.N) - g.ah * .9;
    hit.forEach(i => {
      const b = h('img', { class: 'py-fx py-boulder', src: PY_ART.boulder, alt: '', style: 'width:' + bs + 'px;height:' + bs + 'px' });
      st.scene.append(b);
      const x = exX(i), y1 = footY(best) - bs * .55, t = (best / st.N) * 900 + 500;
      b.animate([{ transform: 'translate(' + (g.W / 2 - bs / 2) + 'px,' + y0 + 'px) rotate(0)' }, { transform: 'translate(' + (x - bs / 2) + 'px,' + (y1 - bs / 2) + 'px) rotate(-' + (best * 70 + 200) + 'deg)' },
        { transform: 'translate(' + (x - bs / 2 + g.lane * .6) + 'px,' + (y1 - bs * 1.3) + 'px) rotate(-' + (best * 70 + 290) + 'deg)', offset: .82 },
        { transform: 'translate(' + (x - bs / 2 + g.lane * 1.4) + 'px,' + (g.H + bs) + 'px) rotate(-' + (best * 70 + 520) + 'deg)' }],
        { duration: t + 1100, easing: 'linear', fill: 'forwards' });
      c.later(() => b.remove(), t + 1200);
      st.bHit = t;
    });
    await wait(st.bHit * .62); if (!st) return;
    hit.forEach(i => { pop(exX(i), footY(best) - g.ah * 1.15, 'Bump!', '#ff8a5c'); st.ex[i].classList.add('shake'); });
    say(...hit.flatMap(i => [chip(i), ' ']), 'Bump! The leaders slip down 1.');
    await wait(420); if (!st) return;
    hit.forEach(i => st.ex[i].classList.remove('shake'));
    await Promise.all(hit.map(i => walk(i, best - 1)));
    if (!st) return; hit.forEach(i => T.add(i, -1, true));
    await wait(1100);
  }

  /* ---------- turns ---------- */
  function showCard() {
    const show = c.g.show || 'pic';
    st.card.replaceChildren(...[
      show !== 'word' && hasPic(st.it) ? pic(st.it, 'pfill bc-pic') : null,
      show !== 'pic' || !hasPic(st.it) ? h('div', { class: 'bc-word' + (show === 'word' || !hasPic(st.it) ? ' solo' : '') }, clueText(st.it) || c.word(st.it)) : null].filter(Boolean));
    st.q.classList.add('on'); PyAudio.mix('soft');
  }
  const wordBtn = () => gbtn('Word', () => { c.say(st.it); if (!st.card.querySelector('.bc-word')) st.card.append(h('div', { class: 'bc-word' }, c.word(st.it))); });
  const closeCard = () => { st.q.classList.remove('on'); st.set(); PyAudio.mix('full'); };

  async function nextTurn() {
    if (!st || st.over) return;
    if (st.turn >= st.total) return over(null);
    const round = st.turn / T.n;
    if (st.trapsOn && st.turn > 0 && st.turn % T.n === 0 && round % 3 === 0 && st.lastB !== st.turn && Math.max(...st.pos) >= 2) {
      st.lastB = st.turn; await boulder(); if (!st) return;
    }
    st.turn++; c.progress(st.turn, st.total);
    st.team = (st.turn - 1) % T.n; T.setTurn(st.team);
    st.ex.forEach((e, k) => { e.classList.toggle('me', k === st.team); place(k); });
    st.it = st.deck[(st.turn - 1) % st.deck.length];
    showCard();
    const i = st.team;
    if (st.pos[i] >= st.N) {
      st.door.classList.add('ready');
      say(chip(i), T.names[i] + ': the treasure door! Say the answer to open it!');
      st.set(wordBtn(), gbtn('Wrong', () => door(false)), gbtn('Right', () => door(true), true));
      return;
    }
    say(chip(i), T.names[i] + ': say your answer. How sure are you?');
    st.set(...BETS.map(b => h('button', { class: 'g-btn py-bet ' + b.k, onclick: () => bet(b) },
      h('b', null, b.name), h('small', null, '+' + b.up + (b.down ? ' / −' + b.down : ' / 0')))));
  }
  function bet(b) {
    st.bet = b; c.sfx('select');
    say(chip(st.team), T.names[st.team] + ' says: ' + b.name);
    st.set(wordBtn(), gbtn('Wrong', () => judge(false)), gbtn('Right', () => judge(true), true));
  }
  async function judge(ok) {
    const b = st.bet, i = st.team, from = st.pos[i], g = st.g;
    c.record(st.it, ok); closeCard();
    const d = ok ? b.up : -b.down, to = clamp(from + d, 0, st.N);
    if (ok) { c.say(st.it); c.sfx('correct'); } else c.sfx(d < 0 ? 'aww' : 'pass');
    say(chip(i), ok ? 'Right! Up ' + (to - from) + (to - from === 1 ? ' step!' : ' steps!') : d < 0 ? (from ? 'Wrong! Slip down ' + (from - to) + '.' : 'Wrong! Still at the bottom.') : 'Wrong, but safe! No steps lost.');
    if (!ok && d < 0 && from) st.ex[i].classList.add('shake');
    await wait(ok ? 350 : 500); if (!st) return; st.ex[i].classList.remove('shake');
    if (to !== from) { await walk(i, to); if (!st) return; T.add(i, to - from, true); }
    if (ok) {
      cheer(i); if (d >= 3) { PyAudio.play('cheer', .4); st.fx.burst({ x: exX(i), y: footY(st.pos[i]) - g.ah * .6, n: 24, cols: ['#ffd23f', '#ffffff', T.cols[i]], sp: g.ah * 2.6, up: g.ah, size: g.ah * .07, life: 1, g: g.ah * 2, shape: 'star' }); }
    }
    if (to !== from && st.traps[st.pos[i]] && st.pos[i] < st.N) { await wait(250); if (!st) return; await trap(i); if (!st) return; }
    if (st.pos[i] >= st.N) { say(chip(i), T.names[i] + ' reached the treasure door! Next turn: one more right answer opens it!'); PyAudio.play('secret', .4); st.door.classList.add('ready'); await wait(900); }
    await wait(900); nextTurn();
  }
  async function door(ok) {
    const i = st.team; c.record(st.it, ok); closeCard();
    if (ok) { c.say(st.it); c.sfx('correct'); T.add(i, 1, true); return over(i); }
    c.sfx('aww'); PyAudio.play('locked', .6); st.door.classList.remove('ready'); st.door.classList.add('locked');
    say(chip(i), 'The door is still locked! Whoosh… down 2.');
    await wait(700); if (!st) return; st.door.classList.remove('locked');
    PyAudio.play('sand', .5); const from = st.pos[i]; await walk(i, from - 2); if (!st) return; T.add(i, st.pos[i] - from, true);
    await wait(1000); nextTurn();
  }

  /* ---------- the ending ---------- */
  async function over(winner) {
    if (!st || st.over) return;
    st.over = true; T.setTurn(-1); st.set(); c.stopClock(); const g = st.g;
    let top;
    if (winner != null) {
      top = [winner]; cheer(winner, 99999);
      say(chip(winner), T.names[winner] + ' opened the treasure door!');
      PyAudio.play('door', .6); st.door.classList.remove('ready'); st.door.classList.add('open');
      await wait(1100); if (!st) return;
      PyAudio.play('coins', .6); PyAudio.music('win');
      const dx = g.W / 2, dy = footY(st.N) - g.H * .1;
      for (let k = 0; k < 4; k++) c.later(() => { if (!st) return; st.fx.burst({ x: dx, y: dy, n: 34, cols: ['#ffd23f', '#f5b72a', '#fff3b0'], sp: g.H * .9, up: g.H * .5, size: g.H * .012, life: 1.8, g: g.H * 1.3, shape: 'dot', drag: 1.2 }); st.fx.burst({ x: dx, y: dy, n: 10, cols: ['#fff6c9'], sp: g.H * .6, up: g.H * .3, size: g.H * .02, life: 1.2, g: g.H * .6, shape: 'star' }); }, k * 380);
      await wait(1700); if (!st) return;
    } else {
      const best = Math.max(...st.pos); top = st.pos.map((p, k) => p === best ? k : -1).filter(k => k >= 0);
      top.forEach(i => cheer(i, 99999));
      say(top.length > 1 ? 'Out of turns! It\'s a draw!' : h('span', null, chip(top[0]), ' Out of turns! ' + T.names[top[0]] + ' climbed the highest!'));
      PyAudio.music('win'); PyAudio.play('cheer', .45);
      await wait(1500); if (!st) return;
    }
    const end = h('div', { class: 'py-end' },
      h('img', { class: 'py-chest', src: PY_ART.chest, alt: '' }),
      h('div', { class: 'py-champs' }, top.map(i => h('div', { class: 'py-champ', style: '--tc:' + T.cols[i] },
        h('img', { src: PY_ART[ani(i) + '-cheer'], alt: '' }), h('span', null, T.names[i])))));
    st.wrap.append(end); PyAudio.play('coins', .5);
    const efx = makeParticles(end), ew = end.clientWidth, eh = end.clientHeight; efx.size(ew, eh); st.efx = efx;
    for (let k = 0; k < 5; k++) c.later(() => { if (st) efx.firework(ew * (.15 + Math.random() * .7), eh * (.12 + Math.random() * .3), ['#ffd23f', '#ff6f86', '#5fe0d6', '#ffffff', T.cols[top[0]]]); }, 300 + k * 600);
    c.later(() => { if (st) st.wrap.append(h('button', { class: 'g-btn pri py-scores', onclick: () => c.finish() }, 'Scores')); }, 2600);
    c.later(() => { if (st) c.finish(); }, 14000);
  }

  return {
    id: 'pyramid', name: 'Pyramid climb', icon: '🔺', minItems: 2, noScore: true, noTimer: true, allItems: true, usable: hasVisual, teamTricks: false,
    blurb: 'Say your answer, then bet: Maybe, Sure or Totally! Climb the pyramid, watch out for traps, and open the treasure door at the top.',
    options: [
      { key: 'turns', label: 'Turns', choices: [['6', '6 each'], ['8', '8 each'], ['10', '10 each']], def: '8' },
      { key: 'height', label: 'Height', choices: [['8', 'Short'], ['12', 'Normal'], ['16', 'Tall']], def: '12' },
      { key: 'show', label: 'Question', choices: [['pic', 'Picture'], ['both', 'Picture + word'], ['word', 'Word']], def: 'pic' },
      { key: 'traps', label: 'Traps', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx; T = c.teams(0);
      st = { turn: 0, team: -1, deck: shuffle(c.items.slice()), pos: T.names.map(() => 0), over: false, N: clamp(+c.g.height || 12, 6, 20), trapsOn: c.g.traps !== 'off' };
      st.total = T.n * (+c.g.turns || 8);
      st.msg = h('div', { class: 'mm-msg py-msg' });
      st.scene = h('div', { class: 'py-scene' });
      st.card = h('div', { class: 'bc-card pd-card' });
      st.q = h('div', { class: 'pd-q' }, st.card);
      st.area = h('div', { class: 'bc-area pd-area py-area' }, st.scene, st.q);
      st.btns = h('div', { class: 'wc-btns' });
      st.set = (...b) => { st.btns.innerHTML = ''; st.btns.append(...b.filter(Boolean)); };
      st.wrap = h('div', { class: 'wc-wrap in-tm py-wrap' }, st.msg, st.area, st.btns);
      c.stage.append(h('div', { class: 'tm-wrap' }, T.el, st.wrap));
      st.fx = makeParticles(st.scene);
      build(); hideTraps();
      c.onResize(layout); c.loop(dt => { if (st) { st.fx.frame(dt); if (st.efx) st.efx.frame(dt); } });
      if (window.ResizeObserver) { st.ro = new ResizeObserver(() => layout()); st.ro.observe(st.area); }
      PyAudio.open(c.g.music !== 'off', ['step', 'slip', 'sand', 'mummy', 'secret', 'boulder', 'door', 'coins', 'locked', 'cheer', 'music-desert', 'music-win']);
    },
    start() { layout(); PyAudio.music('desert'); nextTurn(); },
    destroy() { if (st && st.ro) st.ro.disconnect(); PyAudio.close(); c = null; st = null; T = null; }
  };
})());

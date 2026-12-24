/* Made by tools/build_new.py from js/games/game-show.js: do not edit by hand (tools/pdg_patches.py). */
'use strict';
/* ---------- 12f. GAME SHOW QUIZ ---------- */
/* Multiple choice in a TV studio. New look and rules 10 Dec 2026 (Mark: flashier, like a real big-prize quiz show, with the
   score much easier to see):
   - A prize ladder: question 1 = 1,000 points, question 2 = 2,000 … (teams: every team gets a question at each step).
     Right = the points of that step; wrong = nothing, and the show goes on.
   - Tap an answer = it lights up gold and the clock stops: "Is that your final answer?" The class can still change its mind;
     Final answer! (or the same answer again) locks it → the lights go down, drum roll, the answer.
   - Lifelines, each once (once per team): 50:50, Ask a friend (stops the clock), ×2 points.
   - Huge scores that count up; an ending with fireworks.
   Picture: Gemini (pics/quiz/studio.webp). Sounds, music: sounds/quiz/ (ElevenLabs). Host: 'quizhost' lines, voices/qs-….mp3. */
const HOST_POSES = ['welcome', 'asking', 'final', 'waiting', 'right', 'wrong', 'timeup', 'last', 'ending'];
function hostByDate(d) {
  d = d || new Date(); const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  if (m === 12) return day <= 25 ? 'xmas' : 'newyear';
  if (m === 1 && day <= 10) return 'newyear';
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
    f = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - c % 4) % 7, g = e + f - 7 * Math.floor((a + 11 * e + 22 * f) / 451) + 114;
  const left = Math.round((new Date(y, Math.floor(g / 31) - 1, g % 31 + 1) - new Date(y, m - 1, day)) / 864e5);   // days to Easter Sunday
  if (left >= 0 && left <= 14) return 'easter';
  return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m === 9 ? 'sports' : m === 10 ? 'halloween' : 'on';
}
const HOST_THEMES = [['auto', 'By date'], ['on', 'Classic'], ['xmas', 'Christmas'], ['newyear', 'New Year'], ['spring', 'Spring'], ['easter', 'Easter'], ['summer', 'Summer'], ['sports', 'Sports day'], ['halloween', 'Halloween'], ['off', 'Off']];
const QUIZ_ART = (() => {
  const o = { bg: 'pics/quiz/studio.webp' };
  HOST_POSES.forEach(p => { o[p] = 'pics/quiz/host-' + p + '.webp'; });
  return o;
})();
const QuizAudio = makeGameAudio('quiz', { think: [2.4, 26.4055] });
Games.register((() => {
  let c = null, st = null, T = null;
  const LIFE = [['fifty', '50:50'], ['friend', 'Ask a friend'], ['double', '×2 points']], STEP = 1000, COLS = ['#ffd23f', '#ffffff', '#ff8fab', '#70d6ff', '#c8b6ff'];
  const same = (a, b) => c.word(a).toLowerCase() === c.word(b).toLowerCase(), fmt = n => Math.round(n).toLocaleString('en-GB');
  const who = () => T ? T.turn : 0;
  const line = t => {
    if (!O.sound) return Promise.resolve();
    QuizAudio.mix('low');
    if (st && st.host) st.host.classList.add('talking');
    return ChunkVoice.say('quizhost', t).then(() => {
      if (st && st.host) st.host.classList.remove('talking');
      if (st) QuizAudio.mix(st.cur && st.cur.phase === 'ask' ? 'soft' : 'low');
    });
  };
  function bubble(text, ms) {
    if (!st || !st.bub) return;
    st.bubN = (st.bubN || 0) + 1; const my = st.bubN;
    st.bub.textContent = text; st.bub.classList.remove('on'); void st.bub.offsetWidth; st.bub.classList.add('on');
    c.later(() => { if (st && st.bub && st.bubN === my) st.bub.classList.remove('on'); }, ms || 1900);
  }
  const hostSrc = pose => 'pics/quiz/' + (st && st.hostTheme && st.hostTheme !== 'on' && st.hostTheme !== 'off' ? 'host-' + st.hostTheme + '-' : 'host-') + pose + '.webp';
  function host(pose) {
    if (!st || !st.hostImg || !st.host) return;
    const same = st.hostPose === pose;
    st.hostPose = pose; st.host.dataset.pose = pose;
    if (!same) st.hostImg.src = hostSrc(pose);
    st.hostN = (st.hostN || 0) + 1; const my = st.hostN;
    st.hostImg.classList.remove('hop'); void st.hostImg.offsetWidth; st.hostImg.classList.add('hop');
    c.later(() => { if (st && st.hostImg && st.hostN === my) st.hostImg.classList.remove('hop'); }, 290);
  }
  function fit() { if (!st) return; const { W, H } = c.size(), q = st.cur; st.fx.size(W, H); if (q && q.promptPic) fitBox(q.promptPic, q.promptPic._box || q.mid, 4 / 3); }

  /* ----- the scores and the ladder ----- */
  /** Every score on the screen runs up to its new number. */
  function scores(dt) {
    st.nums.forEach((n, i) => {
      const to = T ? T.scores[i] : st.total; if (n.v === to) return;
      n.v = Math.abs(to - n.v) < 30 ? to : n.v + (to - n.v) * Math.min(1, dt * 5); n.el.textContent = fmt(n.v);
    });
  }
  function ladder() {
    const n = st.steps, show = Math.min(n, 10), from = clamp(st.step - 4, 0, n - show), rows = [];
    for (let k = from + show - 1; k >= from; k--) rows.push(h('div', { class: 'gs-rung' + (k === st.step ? ' now' : k < st.step ? ' past' : '') + (k === n - 1 ? ' top' : '') + (!T && st.won[k] != null ? (st.won[k] ? ' yes' : ' no') : '') }, h('span', null, k + 1), h('b', null, fmt((k + 1) * STEP))));
    st.ladder.replaceChildren(...rows);
  }

  /* ----- a question ----- */
  function round() {
    if (st.i >= st.items.length) return finale();
    const item = st.items[st.i], per = T ? T.n : 1; st.step = Math.floor(st.i / per); c.progress(st.i + 1, st.items.length);
    if (T) T.setTurn(st.i % T.n);
    const q = makeQuestion(item, c.pool, c.word, c.g.qtype, 4), total = +c.g.limit || 0, pics = q.type === 'w2p';
    const cur = st.cur = { q, total, left: total, worth: (st.step + 1) * STEP, double: false, hold: false, phase: 'ask', btns: [], lastSec: -1, pick: null };
    cur.ring = h('div', { class: 'gs-ring' + (total ? '' : ' none') }, h('b', null, total));
    const L = st.lives[who()];
    const lifeBtns = c.g.lifelines === 'on' ? LIFE.map(([k, label]) => { const b = h('button', { class: 'gs-life' + (L[k] ? '' : ' used'), onclick: () => useLife(k, b) }, label); return b; }) : [];
    const opts = h('div', { class: 'gs-opts n' + q.options.length + (pics ? '' : Math.max(...q.options.map(o => c.word(o).length)) > 13 ? ' long' : Math.max(...q.options.map(o => Math.max(...c.word(o).split(' ').map(x => x.length)))) > 9 ? ' mid' : '') });
    q.options.forEach((o, i) => {
      const b = h('button', { class: 'gs-opt' + (pics ? ' pic' : ''), onclick: () => choose(b) }, h('b', null, 'ABCD'[i]), pics ? pic(o, 'pfill') : h('span', null, c.word(o)));
      b._o = o; cur.btns.push(b); opts.append(b);
    });
    const prompt = questionPrompt(q, c.word); cur.promptPic = q.type === 'p2w' ? prompt : prompt._pic || null;
    cur.mid = h('div', { class: 'gs-mid' }, prompt);
    cur.prize = h('div', { class: 'gs-prize' }, 'For ', h('b', null, fmt(cur.worth)));
    cur.final = h('button', { class: 'gs-final', onclick: lock }, 'Final', h('br'), 'answer!');
    cur.wrap = h('div', { class: 'gs-wrap' + (pics ? ' pics' : '') },
      h('div', { class: 'gs-top' }, cur.ring, cur.prize, h('div', { class: 'gs-lives' }, lifeBtns)), h('div', { class: 'gs-screen' }, cur.mid, cur.final), opts);
    st.body.replaceChildren(cur.wrap); st.root.classList.remove('dark', 'win'); if (st.host) st.host.classList.remove('tense'); ladder(); fit();
    QuizAudio.music('think'); QuizAudio.mix('soft');
    const isLast = st.i === st.items.length - 1 && st.items.length > 1;
    host(isLast ? 'last' : 'asking');
    if (isLast) { bubble('Last question!', 2200); line('This is the last question!'); }
  }
  function useLife(k, b) {
    const cur = st.cur, L = st.lives[who()]; if (!cur || cur.phase !== 'ask' || !L[k]) return;
    if (k === 'fifty') {
      const wrong = shuffle(cur.btns.filter(x => !same(x._o, cur.q.item) && !x.classList.contains('out')));
      const drop = wrong.slice(0, Math.min(2, wrong.length - 1)); if (!drop.length) return;   // nothing to remove: keep the lifeline
      drop.forEach(x => { x.classList.add('out'); x.disabled = true; }); if (drop.includes(cur.pick)) unpick();
    }
    if (k === 'friend') { cur.hold = true; cur.ring.classList.add('hold'); }
    if (k === 'double') { cur.double = true; cur.prize.classList.add('x2'); cur.prize.lastChild.textContent = fmt(cur.worth * 2); }
    L[k] = false; b.classList.add('used'); c.sfx('life');
  }
  function unpick() { const cur = st.cur; if (cur.pick) cur.pick.classList.remove('lock'); cur.pick = null; cur.wrap.classList.remove('picked'); }
  function choose(b) {
    const cur = st.cur; if (!cur || cur.phase !== 'ask') return;
    if (cur.pick === b) return lock();
    const first = !cur.pick && !cur.asked; unpick(); cur.pick = b; b.classList.add('lock'); cur.wrap.classList.add('picked'); c.sfx('select');
    if (st.host) st.host.classList.remove('tense'); host('final'); bubble('Final answer?', 2600);
    if (first) { cur.asked = true; if (st.i < 2 || st.i % 3 === 0) line('Is that your final answer?'); }   // not every time: the class says it too
  }
  function lock() {
    const cur = st.cur; if (!cur || cur.phase !== 'ask' || !cur.pick) return;
    cur.phase = 'locked'; ChunkVoice.stop(); c.sfx('lock'); cur.wrap.classList.remove('picked'); st.root.classList.add('dark');
    if (st.host) st.host.classList.remove('tense'); host('waiting');
    QuizAudio.stopMusic(.4); QuizAudio.play('roll', .5);
    c.later(() => reveal(cur.pick), 2250);
  }
  function reveal(b) {
    const cur = st.cur; if (!cur) return;
    cur.phase = 'done'; const o = b && b._o, ok = !!o && same(o, cur.q.item), w = who(), { W, H } = c.size();
    st.root.classList.remove('dark'); if (ok) st.root.classList.add('win');
    cur.btns.forEach(x => { x.classList.remove('lock'); x.classList.add(same(x._o, cur.q.item) ? 'good' : x === b ? 'bad' : 'dim'); });
    let talk = Promise.resolve(); if (ok || !o) cur.wrap.classList.add('ans');
    if (ok) {
      const pts = cur.worth * (cur.double ? 2 : 1); st.won[st.step] = true; st.right++;
      if (T) T.add(w, pts); else { st.total += pts; c.addScore(pts); }
      QuizAudio.play('cheer', .34); c.sfx('correct'); host('right'); if (st.right % 3 === 1) talk = line('That\'s the right answer!');
      st.streak[w] = (st.streak[w] || 0) + 1;
      const run = st.streak[w];
      bubble(run >= 3 ? run + ' in a row!' : 'Correct!', 2100);
      cur.mid.append(h('div', { class: 'gs-banner' }, run >= 3 ? '+' + fmt(pts) + ' · ' + run + ' in a row!' : '+' + fmt(pts)));
      [.2, .8].forEach(x => st.fx.burst({ x: W * x, y: H * .5, n: 34, cols: COLS, sp: H * .9, up: H * .45, size: H * .02, life: 2, g: H * .9 }));
      if (st.host) st.fx.burst({ x: W * .9, y: H * .78, n: 18, cols: ['#ffd23f', '#fff6c9', '#7ae582'], sp: H * .65, up: H * .5, size: H * .018, life: 1.5, g: H * .8, shape: 'star' });
    } else {
      st.streak[w] = 0;
      st.won[st.step] = false; QuizAudio.play('aww', .3); host(o ? 'wrong' : 'timeup'); bubble(o ? 'Oh no!' : 'Time’s up!', 2000); talk = line(o ? 'Oh no! Not this time!' : 'Time\'s up!');
      if (!o) cur.mid.append(h('div', { class: 'gs-banner bad' }, 'Time’s up!'));
    }
    c.record(cur.q.item, ok, ok ? '' : o ? 'answered “' + c.word(o) + '”' : 'ran out of time');
    ladder(); const mine = cur; talk.then(() => c && st && st.cur === mine && c.later(() => { if (st && st.cur === mine) c.say(mine.q.item); }, ok ? 250 : 100));
    st.i++; c.advance(round, 4200);
  }
  function frame(dt) {
    if (!st) return; st.fx.frame(dt); scores(dt);
    const cur = st.cur; if (!cur || cur.phase !== 'ask' || cur.hold || cur.pick || !cur.total) return;
    cur.left -= dt; const s = Math.max(0, Math.ceil(cur.left));
    cur.ring.style.setProperty('--p', clamp(cur.left / cur.total, 0, 1) * 360 + 'deg');
    if (s !== cur.lastSec) {
      cur.lastSec = s; cur.ring.firstChild.textContent = s; cur.ring.classList.toggle('low', s <= 5);
      if (s === 5 && st.host) { host('waiting'); st.host.classList.add('tense'); bubble('Hurry!', 1300); }
      if (s <= 5 && s > 0) c.sfx('tick');
    }
    if (cur.left <= 0) { cur.phase = 'locked'; QuizAudio.stopMusic(.3); reveal(null); }
  }

  /* ----- the start and the end of the show ----- */
  function intro() {
    let gone = false; const go = () => { if (gone || !st) return; gone = true; card.remove(); round(); };
    const card = h('div', { class: 'gs-title', onclick: go }, h('small', null, 'Welcome to'), h('b', null, 'The Big Quiz Show')); st.body.replaceChildren(card); ladder(); host('welcome'); bubble('Welcome!', 2400);
    QuizAudio.play('cheer', .3); line('Welcome to the Big Quiz Show!'); c.later(go, 3300);
  }
  function finale() {
    st.cur = null; c.stopClock(); st.step = st.steps; ladder(); if (T) T.setTurn(-1); st.root.classList.remove('dark'); st.root.classList.add('win', 'fin');
    const max = T ? Math.max(...T.scores) : 0, top = T ? T.names.filter((_, i) => T.scores[i] === max) : [];
    st.body.replaceChildren(h('div', { class: 'gs-title end' }, h('small', null, T ? (top.length > 1 ? 'It’s a draw!' : 'Winner') : 'Your prize'), h('b', null, T && top.length === 1 ? top[0] : fmt(T ? max : st.total)), T && top.length === 1 ? h('small', null, fmt(max)) : null,
      h('button', { class: 'gs-final on', onclick: () => c.finish() }, 'Scores')));
    QuizAudio.play('cheer', .4); host('ending'); bubble('What a show!', 3200); line('What a show! Give them a big hand!');
    const { W, H } = c.size(), bang = n => { if (!st || n > 9) return; st.fx.firework(W * (.1 + Math.random() * .7), H * (.12 + Math.random() * .35), [COLS[n % 5], '#fff6c9']); c.later(() => bang(n + 1), 600); }; bang(0);
    if (st.host) st.fx.burst({ x: W * .9, y: H * .74, n: 32, cols: COLS, sp: H * .85, up: H * .55, size: H * .022, life: 2.2, g: H * .75 });
    c.later(() => c.finish(), 9000);
  }
  return {
    id: 'gameshow', name: 'Game show quiz', icon: '', minItems: 3, noTimer: true, teamTricks: false,
    blurb: 'A big TV quiz show. Choose A, B, C or D, say “Final answer!” and climb the prize ladder.',
    usable: hasVisual,
    options: [
      { key: 'qtype', label: 'Questions', choices: QTYPES, def: 'mix' },
      { key: 'players', label: 'Players', choices: [['solo', 'Whole class'], ['teams', 'Teams take turns']], def: 'solo' },
      { key: 'limit', label: 'Time limit for each question', choices: [['off', 'None'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s']], def: 'off' },
      { key: 'lifelines', label: 'Lifelines', choices: [['on', 'On'], ['off', 'Off']], def: 'on' },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true },
      { key: 'host', label: 'Host', choices: HOST_THEMES, def: 'auto', more: true }
    ],
    init(ctx) {
      c = ctx; T = c.g.players === 'teams' ? c.teams(0, { step: STEP }) : null;
      const n = T ? T.n : 1; let items = c.items; if (T && items.length >= n) items = items.slice(0, items.length - items.length % n);   // the same number of questions for every team
      st = { i: 0, step: 0, items, steps: Math.ceil(items.length / n), total: 0, right: 0, won: [], cur: null, streak: Array(n).fill(0), bubN: 0, lives: Array.from({ length: n }, () => ({ fifty: true, friend: true, double: true })) };
      st.body = h('div', { class: 'gs-body' }); st.ladder = h('div', { class: 'gs-ladder' });
      const showHost = c.g.host !== 'off';
      st.hostTheme = !c.g.host || c.g.host === 'auto' ? hostByDate() : c.g.host;
      if (showHost) HOST_POSES.forEach(p => { const im = new Image(); im.src = hostSrc(p); });
      st.hostImg = showHost ? h('img', { src: hostSrc('welcome'), alt: '', draggable: 'false' }) : null;
      st.bub = showHost ? h('div', { class: 'gs-bub' }) : null;
      st.host = showHost ? h('div', { class: 'gs-host', 'data-pose': 'welcome' }, st.bub, st.hostImg) : null;
      st.hostPose = 'welcome';
      st.side = h('div', { class: 'gs-side' + (showHost ? '' : ' no-host') }, st.ladder, st.host);
      let bar;
      if (T) {
        bar = T.el; const els = [...T.el.querySelectorAll('.tm-score')]; st.nums = els.map(el => ({ el, v: 0 }));
        const draw = T.render; T.render = () => { draw(); st.nums.forEach(x => { x.el.textContent = fmt(x.v); }); };   // the running numbers stay in charge
      } else { const el = h('b', null, '0'); bar = h('div', { class: 'gs-total' }, h('span', null, 'Score'), el); st.nums = [{ el, v: 0 }]; $('#g-score').hidden = true; }
      st.root = h('div', { class: 'gs-root', style: 'background-image:url(' + QUIZ_ART.bg + ')' }, h('i', { class: 'gs-dim' }), bar, h('div', { class: 'gs-main' }, st.body, st.side));
      c.stage.append(st.root); st.fx = makeParticles(st.root); c.onResize(fit); fit();
      QuizAudio.open(c.g.music !== 'off', ['roll', 'cheer', 'aww', 'music-think']); ChunkVoice.preload('qs-');
    },
    start() { intro(); c.loop(frame); },
    destroy() { QuizAudio.close(); ChunkVoice.stop(); c = null; st = null; T = null; },
    printLabel: 'Print quiz sheet',
    print(p) {
      const sheet = h('div'), key = h('ol', { class: 'pr-key' });
      p.items.forEach((it, n) => {
        const opts = shuffle([it, ...pickItems(it, p.pool, 3, p.word)]);
        sheet.append(h('div', { class: 'pr-card' }, h('b', { class: 'pr-num' }, n + 1),
          hasPic(it) ? pic(it) : h('div', { class: 'pr-clue' }, clueText(it)),
          h('div', { class: 'pr-choices' }, opts.map((o, i) => h('div', { class: 'pr-choice' }, h('span', { class: 'pr-letter' }, 'ABCD'[i]), p.word(o))))));
        key.append(h('li', null, 'ABCD'[opts.indexOf(it)] + '   ' + p.word(it)));
      });
      return { sheet, key, instruction: 'Quiz time! Circle the letter of the correct answer: A, B, C or D.' };
    }
  };
})());

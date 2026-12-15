'use strict';
/* ===================== HOOPS (Dec 2026) =====================
   A whole game made from Shot choice (idea from Baamboozle's B-Ball; js/games/shot-choice.js is still the small court
   the grammar games can use). Teams take turns. A picture comes up and the team says the word: Wrong = no shot.
   Right = the team chooses 1, 2 or 3 points (8, 5 or 3 in 10 go in) and shoots.
   New look (15 Dec 2026): the Animal Slam Dunk Arena. A Gemini arena with an animal crowd; each team has an animal
   player (lion red, frog blue, monkey green, pig purple; nine Gemini poses each) who dribbles to the chosen spot and
   shoots. The ball swishes through the net or rattles off the rim; a made 1-pointer can be a slam dunk (the player
   hangs on the rim); a made 3-pointer goes into slow motion with a roar. Ending: the winners lift the trophy.
   Positions are in the arena picture's own pixels (2048 × 1152, drawn with background-size: cover, bottom aligned).
   Pictures pics/hoops/ (HOOP_ART); sounds and music sounds/hoops/ (HoopAudio). */
const HOOP_ANIMALS = ['lion', 'frog', 'monkey', 'pig'];
const HOOP_POSES = ['ready', 'run', 'crouch', 'shoot', 'dunk', 'cheer', 'ohno', 'hang', 'trophy'];
const HOOP_ART = (() => {
  const o = { arena: 'pics/hoops/arena.webp', hoop: 'pics/hoops/hoop2.webp', ball: 'pics/hoops/ball2.webp' };
  HOOP_ANIMALS.forEach(a => HOOP_POSES.forEach(p => { o[a + '-' + p] = 'pics/hoops/' + a + '-' + p + '.webp'; }));
  return o;
})();
const HoopAudio = makeGameAudio('hoops', { arena: [6.83, 43.40] });
Games.register((() => {
  let c = null, st = null, T = null;
  const IW = 2048, IH = 1152, FLOOR = 1040, HREF = 330, BALL = 96;   // arena picture size; the players' feet; a player's height; the ball
  const RIM = { x: 1600, y: 520, half: 105 };                         // the rim's middle and half its width, in arena pixels
  const HOOP = { w: 640, h: 776, rx: .19, ry: .465 };                  // the hoop picture: size, and where the rim's middle is on it
  const SHOTS = [{ pts: 1, odds: .8, x: 1290 }, { pts: 2, odds: .5, x: 930 }, { pts: 3, odds: .3, x: 520 }];
  const HOME = 230;                                                    // where the player waits
  const sizes = {};   // natural sizes of the pose pictures, so every pose is drawn at the same scale as "ready"
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, lerp = (a, b, t) => a + (b - a) * t;
  const wait = ms => new Promise(r => c.later(r, ms));

  /* ----- the arena picture → the screen ----- */
  function layout() {
    if (!st) return; const W = st.wrap.clientWidth, H = st.wrap.clientHeight; if (!W || !H) return;
    const s = Math.max(W / IW, H / IH); st.map = { s, ox: (W - IW * s) / 2, oy: H - IH * s, W, H };
    st.fx.size(W, H);
    const hp = st.hoop; hp.style.width = HOOP.w * s + 'px'; hp.style.left = st.map.ox + (RIM.x - HOOP.rx * HOOP.w) * s + 'px'; hp.style.top = st.map.oy + (RIM.y - HOOP.ry * HOOP.h) * s + 'px';
    SHOTS.forEach((p, i) => { const b = st.spots[i], q = P(p.x, FLOOR + 8); b.style.left = q.x + 'px'; b.style.top = q.y + 'px'; b.style.setProperty('--u', s * 100 + 'px'); });
    draw();
  }
  const P = (x, y) => ({ x: st.map.ox + x * st.map.s, y: st.map.oy + y * st.map.s });
  /* ----- drawing the player and the ball (positions in arena pixels) ----- */
  function setPose(pose) { const k = HOOP_ANIMALS[st.team % 4] + '-' + pose; if (st.pl.pose !== k) { st.pl.pose = k; st.plImg.src = HOOP_ART[k]; } }
  function poseSize(k) { const z = sizes[k], r = sizes[HOOP_ANIMALS[st.team % 4] + '-ready']; return z && r ? { h: HREF * z[1] / r[1], w: HREF * z[1] / r[1] * z[0] / z[1] } : { h: HREF, w: HREF * .75 }; }
  function draw() {
    if (!st || !st.map) return; const s = st.map.s, pl = st.pl, b = st.ball;
    const z = poseSize(pl.pose), q = P(pl.x, pl.y);
    st.plImg.style.cssText = 'width:' + z.w * s + 'px;left:' + (q.x - z.w * s / 2) + 'px;top:' + (q.y - z.h * s) + 'px;opacity:' + pl.op + ';transform:rotate(' + (pl.rot || 0) + 'deg)';
    const sh = P(pl.x, FLOOR + 4), lift = Math.max(0, FLOOR - pl.y) / 300;
    st.plShadow.style.cssText = 'left:' + sh.x + 'px;top:' + sh.y + 'px;width:' + 190 * s * (1 - lift * .5) + 'px;opacity:' + pl.op * (1 - lift * .6);
    const bq = P(b.x, b.y), d = BALL * s * (b.scale || 1);
    st.ballImg.style.cssText = 'width:' + d + 'px;left:' + (bq.x - d / 2) + 'px;top:' + (bq.y - d / 2) + 'px;transform:rotate(' + b.rot + 'deg);opacity:' + (b.on ? 1 : 0) + ';z-index:' + (b.behind ? 2 : 6);
  }
  /** Where the ball sits in the player's hands for a pose. */
  function inHand(pose, t) {
    const pl = st.pl, H = HREF, z = poseSize(pl.pose);
    if (pose === 'run') return { x: pl.x + .26 * H, y: FLOOR - BALL / 2 - Math.abs(Math.sin(t * 9)) * .36 * H };
    if (pose === 'crouch') return { x: pl.x + .27 * H, y: pl.y - .42 * z.h };
    if (pose === 'shoot') return { x: pl.x + .05 * H, y: pl.y - z.h + .02 * H };
    if (pose === 'dunk') return { x: pl.x + .38 * z.w, y: pl.y - z.h + .06 * H };
    return { x: pl.x + .3 * H, y: pl.y - .45 * z.h };
  }
  /* ----- a tiny animation runner: each step gets t from 0 to 1 over ms ----- */
  function tween(ms, fn) {
    return new Promise(res => { st.tw.push({ t: 0, ms, fn, res }); });
  }
  function frame(dt) {
    if (!st) return; st.fx.frame(dt); st.clock += dt;
    st.tw = st.tw.filter(w => { w.t += dt * 1000 / (st.slow || 1); const k = Math.min(1, w.t / w.ms); w.fn(k); if (k >= 1) { w.res(); return false; } return true; });
    const b = st.ball;
    if (b.mode === 'hold') { const q = inHand(st.pl.held, st.clock); b.x = q.x; b.y = q.y; b.rot += dt * (st.pl.held === 'run' ? 0 : 20); }
    else if (b.mode === 'free') {   // bouncing about after a shot
      b.vy += 2600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt * .6;
      if (b.y > FLOOR - BALL / 2) { b.y = FLOOR - BALL / 2; if (Math.abs(b.vy) > 160) { b.vy *= -.55; b.vx *= .8; } else { b.vy = 0; b.vx *= .96; } }
    }
    if (st.idle && b.mode === 'hold' && st.pl.held === 'ready') st.pl.y = FLOOR - Math.abs(Math.sin(st.clock * 3)) * 6;
    draw();
  }
  /* ----- one shot ----- */
  async function runTo(x) {
    const pl = st.pl, x0 = pl.x, ms = 350 + Math.abs(x - x0) * .7;
    setPose('run'); pl.held = 'run'; st.idle = false; HoopAudio.play('dribble', .5);
    await tween(ms, k => { pl.x = lerp(x0, x, ease(k)); pl.y = FLOOR - Math.abs(Math.sin(k * ms / 110)) * 10; });
    pl.y = FLOOR;
  }
  /** The ball flies from where it is to (x, y), peaking `top` pixels above the higher end. */
  function fly(x, y, top, ms, slowEnd) {
    const b = st.ball, x0 = b.x, y0 = b.y; b.mode = 'fly';
    return tween(ms, k => {
      if (slowEnd) st.slow = k > .55 ? 2.4 : 1;
      const yb = Math.max(Math.min(y0, y) - top, Math.max(0, -st.map.oy / st.map.s) + BALL * .8); b.x = lerp(x0, x, k);
      b.y = k < .5 ? lerp(y0, yb, 1 - Math.pow(1 - k * 2, 2)) : lerp(yb, y, Math.pow((k - .5) * 2, 2)); b.rot -= 9;
    }).then(() => { st.slow = 1; });
  }
  async function through() {   // in from the top of the rim, down through the net
    const b = st.ball; b.behind = true; b.mode = 'fly'; HoopAudio.play('swish', .7); st.hoop.classList.remove('swish'); void st.hoop.offsetWidth; st.hoop.classList.add('swish');
    const y0 = b.y; await tween(380, k => { b.y = lerp(y0, RIM.y + 190, k); b.x = lerp(b.x, RIM.x, .2); });
    b.behind = false; b.mode = 'free'; b.vx = -260; b.vy = 300;
  }
  function confetti(big) {
    const q = P(RIM.x, RIM.y + 60), u = st.map.s;
    st.fx.burst({ x: q.x, y: q.y, n: big ? 70 : 36, cols: [T.cols[st.team], '#ffd23f', '#ffffff', '#5fe0d6'], sp: 900 * u, up: 500 * u, size: 16 * u, life: 1.6, g: 1300 * u, shape: 'paper' });
  }
  function popText(txt) {
    const q = P(Math.min(RIM.x - 380, IW / 2 + 260), RIM.y - 200), el = h('div', { class: 'hp-pop', style: 'left:' + q.x + 'px;top:' + q.y + 'px;--tc:' + T.cols[st.team] }, txt);
    st.wrap.append(el); c.later(() => el.remove(), 1800);
  }
  async function shoot(i) {
    const sh = SHOTS[i], made = Math.random() < sh.odds, pl = st.pl, b = st.ball;
    st.spots.forEach(x => x.classList.remove('on')); st.spots[i].classList.add('picked');
    say(chip(st.team), sh.pts === 1 ? '1 point!' : sh.pts + ' points!');
    await runTo(sh.x - (sh.pts === 1 ? 60 : 0));
    const dunk = made && sh.pts === 1 && Math.random() < .65;
    setPose('crouch'); pl.held = 'crouch'; await wait(320);
    if (dunk) return slamDunk(sh);
    setPose('shoot'); pl.held = 'shoot'; HoopAudio.play('jump', .5);
    await tween(260, k => { pl.y = FLOOR - Math.sin(k * Math.PI / 2) * 70; });
    b.mode = 'fly'; if (sh.pts > 1) HoopAudio.play('oooh', .35);
    const land = tween(300, k => { pl.y = FLOOR - Math.cos(k * Math.PI / 2) * 70; }).then(() => { if (st) setPose('ready'); });
    const top = 170 + (RIM.x - sh.x) * .16, ms = 800 + (RIM.x - sh.x) * .55;
    if (made) {
      await fly(RIM.x - 6, RIM.y - BALL * .55, top, ms, sh.pts === 3);
      await land; await through();
      T.add(st.team, sh.pts); setPose('cheer'); HoopAudio.play(sh.pts === 3 ? 'roar' : 'cheer', .6); confetti(sh.pts === 3); popText('+' + sh.pts);
      say(chip(st.team), sh.pts === 3 ? 'Three points! Amazing!' : 'Basket! +' + sh.pts);
    } else {
      const left = Math.random() < .6;   // off the front of the rim, or off the back
      await fly(RIM.x + (left ? -RIM.half * .9 : RIM.half * .7), RIM.y - BALL * .45, top, ms, false);
      await land; HoopAudio.play('rim', .6); st.hoop.classList.remove('clank'); void st.hoop.offsetWidth; st.hoop.classList.add('clank');
      b.mode = 'free'; b.vx = left ? -420 - Math.random() * 200 : -120; b.vy = -650 - Math.random() * 250;
      await wait(380); setPose('ohno'); HoopAudio.play('aww', .5);
      say(chip(st.team), 'So close!');
    }
    await wait(1700); turnDone();
  }
  async function slamDunk(sh) {
    const pl = st.pl, b = st.ball;
    setPose('dunk'); pl.held = 'dunk'; HoopAudio.play('jump', .55); HoopAudio.play('oooh', .3);
    const x0 = pl.x, hx = RIM.x - 40, z = poseSize(HOOP_ANIMALS[st.team % 4] + '-hang');
    await tween(620, k => { pl.x = lerp(x0, hx, ease(k)); pl.y = lerp(FLOOR, RIM.y + z.h * .92, ease(k)) - Math.sin(k * Math.PI) * 120; pl.rot = -8 * Math.sin(k * Math.PI); });
    pl.rot = 0; setPose('hang'); pl.y = RIM.y + z.h * .92; b.mode = 'fly'; b.x = RIM.x; b.y = RIM.y - BALL * .4;
    HoopAudio.play('dunk', .75); st.hoop.classList.remove('dunk'); void st.hoop.offsetWidth; st.hoop.classList.add('dunk');
    through(); T.add(st.team, sh.pts); confetti(true); popText('Slam dunk!'); say(chip(st.team), 'Slam dunk! +1'); HoopAudio.play('roar', .5);
    await tween(700, k => { pl.rot = Math.sin(k * Math.PI * 4) * 4; }); pl.rot = 0;
    const y0 = pl.y; await tween(380, k => { pl.y = lerp(y0, FLOOR, k * k); pl.x = hx - 30 * k; });
    setPose('cheer'); HoopAudio.play('cheer', .45);
    await wait(1500); turnDone();
  }
  /* ----- turns ----- */
  const chip = i => h('span', { class: 'hp-who', style: '--tc:' + T.cols[i] });
  const say = (...a) => st.msg.replaceChildren(...a);
  async function enter() {   // the team's player runs on with the ball
    const pl = st.pl, b = st.ball; pl.x = -200; pl.y = FLOOR; pl.op = 1; b.on = true; b.mode = 'hold'; b.behind = false;
    setPose('run'); pl.held = 'run'; HoopAudio.play('dribble', .35);
    await tween(700, k => { pl.x = lerp(-200, HOME, ease(k)); });
    setPose('ready'); pl.held = 'ready'; st.idle = true;
  }
  async function nextTurn() {
    if (!st) return;
    if (st.turn >= st.total) return over();
    st.turn++; c.progress(st.turn, st.total);
    st.team = (st.turn - 1) % T.n; T.setTurn(st.team);
    say(chip(st.team), T.names[st.team]);
    await enter(); if (!st) return;
    st.it = st.deck[(st.turn - 1) % st.deck.length];
    const show = c.g.show || 'pic';
    st.card.replaceChildren(...[
      show !== 'word' && hasPic(st.it) ? pic(st.it, 'pfill bc-pic') : null,
      show !== 'pic' || !hasPic(st.it) ? h('div', { class: 'bc-word' + (show === 'word' || !hasPic(st.it) ? ' solo' : '') }, clueText(st.it) || c.word(st.it)) : null].filter(Boolean));
    st.q.classList.add('on'); HoopAudio.mix('soft');
    st.set(gbtn('Word', () => { c.say(st.it); if (!st.card.querySelector('.bc-word')) st.card.append(h('div', { class: 'bc-word' }, c.word(st.it))); }),
      gbtn('Wrong', wrong), gbtn('Right', right, true));
  }
  function wrong() {
    c.record(st.it, false); c.sfx('aww'); st.q.classList.remove('on'); st.set(); HoopAudio.mix('full');
    setPose('ohno'); st.idle = false; st.pl.y = FLOOR;
    say(chip(st.team), 'No shot this time!');
    c.later(turnDone, 1600);
  }
  function right() {
    c.record(st.it, true); c.say(st.it); c.sfx('correct'); st.q.classList.remove('on'); st.set(); HoopAudio.mix('full');
    say(chip(st.team), 'Choose your shot!');
    st.spots.forEach(x => { x.classList.remove('picked'); x.classList.add('on'); });
  }
  async function turnDone() {
    if (!st) return; const pl = st.pl, x0 = pl.x;
    st.idle = false; st.ball.on = false; st.ball.mode = 'hold';
    await tween(320, k => { pl.op = 1 - k; }); if (!st) return;
    st.spots.forEach(x => x.classList.remove('picked'));
    nextTurn();
  }
  /** Game over: the winners lift the trophy. */
  async function over() {
    T.setTurn(-1); st.set(); c.stopClock(); HoopAudio.play('buzzer', .5); HoopAudio.music('win');
    const best = Math.max(...T.scores), top = T.scores.map((s, i) => s === best ? i : -1).filter(i => i >= 0);
    say(top.length > 1 ? 'It\'s a draw!' : h('span', null, chip(top[0]), ' ' + T.names[top[0]] + ' wins!'));
    st.ball.on = false; st.pl.op = 0; draw();
    const row = h('div', { class: 'hp-end' }, top.map(i => h('div', { class: 'hp-champ', style: '--tc:' + T.cols[i] },
      h('img', { src: HOOP_ART[HOOP_ANIMALS[i % 4] + '-trophy'], alt: '' }), h('span', null, T.names[i]))));
    st.wrap.append(row); HoopAudio.play('roar', .5);
    const u = st.map.s;
    for (let k = 0; k < 5; k++) c.later(() => { if (st) st.fx.firework(st.map.W * (.15 + Math.random() * .7), st.map.H * (.12 + Math.random() * .3), ['#ffd23f', '#ff6f86', '#5fe0d6', '#ffffff', T.cols[top[0]]]); }, 200 + k * 600);
    c.later(() => { if (st) st.wrap.append(h('button', { class: 'g-btn pri hp-scores', onclick: () => c.finish() }, 'Scores')); }, 2600);
    c.later(() => { if (st) c.finish(); }, 14000);
  }

  return {
    id: 'hoops', name: 'Hoops', icon: '', minItems: 2, noScore: true, noTimer: true, allItems: true, usable: hasVisual,
    blurb: 'Teams take turns. Say the word, then choose your shot: 1, 2 or 3 points. The far shots are harder!',
    options: [
      { key: 'turns', label: 'Shots', choices: [['3', '3 each'], ['5', '5 each'], ['8', '8 each']], def: '5' },
      { key: 'show', label: 'Question', choices: [['pic', 'Picture'], ['both', 'Picture + word'], ['word', 'Word']], def: 'pic' },
      { key: 'odds', label: 'Show the chances', choices: [['on', 'On'], ['off', 'Off']], def: 'on' },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx; T = c.teams(0);
      st = { turn: 0, deck: shuffle(c.items.slice()), tw: [], clock: 0, slow: 1, team: 0, pl: { x: -300, y: FLOOR, op: 0, held: 'ready', pose: '' }, ball: { x: 0, y: 0, rot: 0, on: false, mode: 'hold' } };
      st.total = T.n * (+c.g.turns || 5);
      HOOP_ANIMALS.forEach(a => HOOP_POSES.forEach(p => { const k = a + '-' + p, im = new Image(); im.onload = () => { sizes[k] = [im.naturalWidth, im.naturalHeight]; }; im.src = HOOP_ART[k]; }));
      st.msg = h('div', { class: 'mm-msg hp-msg' });
      st.card = h('div', { class: 'bc-card pd-card' });
      st.q = h('div', { class: 'pd-q' }, st.card);
      st.area = h('div', { class: 'bc-area pd-area hp-area' }, st.q);
      st.btns = h('div', { class: 'wc-btns' });
      st.set = (...b) => { st.btns.innerHTML = ''; st.btns.append(...b.filter(Boolean)); };
      st.hoop = h('img', { class: 'hp-hoop', src: HOOP_ART.hoop, alt: '' });
      st.plImg = h('img', { class: 'hp-player', alt: '' }); st.plShadow = h('i', { class: 'hp-shadow' });
      st.ballImg = h('img', { class: 'hp-ball', src: HOOP_ART.ball, alt: '' });
      const odds = c.g.odds !== 'off';
      st.spots = SHOTS.map((p, i) => h('button', { class: 'hp-spot', onclick: () => { if (st.spots[i].classList.contains('on')) shoot(i); } },
        h('b', null, String(p.pts)), h('span', null, p.pts === 1 ? '1 point' : p.pts + ' points'),
        odds ? h('em', null, Array.from({ length: 10 }, (_, k) => h('i', { class: k < p.odds * 10 ? 'in' : '' }))) : null));
      st.wrap = h('div', { class: 'wc-wrap in-tm hp-wrap' }, st.hoop, st.plShadow, st.plImg, st.ballImg, ...st.spots, st.msg, st.area, st.btns);
      c.stage.append(h('div', { class: 'tm-wrap' }, T.el, st.wrap));
      st.fx = makeParticles(st.wrap);
      c.onResize(layout); c.loop(frame);
      if (window.ResizeObserver) { st.ro = new ResizeObserver(() => layout()); st.ro.observe(st.wrap); }
      HoopAudio.open(c.g.music !== 'off', ['dribble', 'swish', 'rim', 'dunk', 'jump', 'cheer', 'roar', 'aww', 'oooh', 'buzzer', 'music-arena', 'music-win']);
    },
    start() { layout(); HoopAudio.music('arena'); HoopAudio.play('cheer', .3); nextTurn(); },
    destroy() { if (st && st.ro) st.ro.disconnect(); HoopAudio.close(); c = null; st = null; T = null; }
  };
})());

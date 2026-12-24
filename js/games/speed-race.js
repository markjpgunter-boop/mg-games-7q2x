'use strict';
/* Speed race themes: a background behind the track and a carrier for the picture (Gemini pictures). */
const SR_THEMES = {
  xmas: { bg: "pics/speed-race/xmas-bg.webp",
    carrier: "pics/speed-race/xmas-carrier.webp" },
  winter: { bg: "pics/speed-race/winter-bg.webp",
    carrier: "pics/speed-race/winter-carrier.webp" },
  farm: { bg: "pics/speed-race/farm-bg.webp",
    carrier: "pics/speed-race/farm-carrier.webp", w: 1.9, h: 1.4, ride: 'sr-trailer' },
  space: { bg: "pics/speed-race/space-bg.webp?v=2",
    carrier: "pics/speed-race/space-carrier.webp", w: 2.2, h: 1.05, ride: 'sr-port', front: true },
  ocean: { bg: "pics/speed-race/ocean-bg.webp?v=2",
    carrier: "pics/speed-race/ocean-carrier.webp", w: 1.5, h: 1.5, ride: 'sr-deck' }
};

/* ---------- 12l2. SPEED RACE ---------- */
/* A picture races across the whole screen, too fast to see. The class calls out what it is. Again = the same
   picture, slower; Answer = shows it. The buttons only appear when nothing is moving (or tap the screen).
   How it runs: 'brake' (default) = stops in the middle for a moment, longer each replay; 'big' = no stop.
   Which way (24 Dec 2026): 'lr' left to right; 'sides' from either side; 'any' = also slopes, straight up and
   down (space and plain), and it stops in a different place. With teams, the teacher gives points
   (3/2/1 by number of replays, or 1 each time). */
const srByDate = d => { const m = (d || new Date()).getMonth() + 1, day = (d || new Date()).getDate();
  return m === 12 && day <= 25 ? 'xmas' : m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'farm' : m <= 8 ? 'ocean' : 'space'; };
Games.register((() => {
  let c = null, st = null, T = null, TH = 'plain';   // TH = the theme in play
  const dur = n => { const a = +c.g.start || 400; return c.g.slow === 'gentle' ? Math.round(a * Math.pow(1.5, n)) : Math.min(a * Math.pow(2, n), 6400); };
  const pts = n => c.g.points === 'flat' ? 1 : n === 0 ? 3 : n === 1 ? 2 : 1;
  const ptxt = n => n + (n === 1 ? ' point' : ' points');
  const xmas = () => c && TH === 'xmas';
  const winter = () => c && TH === 'winter';
  const ride = () => c && SR_THEMES[TH] && SR_THEMES[TH].ride ? SR_THEMES[TH] : null;   // farm, space, ocean
  const brake = () => c.g.run !== 'big', music = () => TH !== 'plain' && c.g.music !== 'off';
  const BIG = { xmas: .72, winter: .75, farm: .7, space: .9, ocean: .66 };   // how big the ride is, as a share of the track's height (see .sr-big in the CSS)
  function layout() {
    if (!st) return; const H = st.track.clientHeight, W = st.track.clientWidth;
    let s = Math.floor(H * (BIG[TH] || 0.84));
    s = Math.min(s, Math.floor(W * 0.9 / (ride() ? ride().w : TH === 'plain' ? 1 : 1.6)));
    if (xmas()) { st.runner.style.width = Math.round(s * 1.6) + 'px'; st.runner.style.height = Math.round(s * 1.35) + 'px'; }   // picture riding in the sleigh
    else if (ride()) { const R = ride(); st.runner.style.width = Math.round(s * R.w) + 'px'; st.runner.style.height = Math.round(s * R.h) + 'px'; }   // picture in the trailer / rocket window / boat
    else if (winter()) { st.runner.style.width = Math.round(s * 1.5) + 'px'; st.runner.style.height = Math.round(s * 1.3) + 'px'; }   // picture riding on the sledge
    else st.runner.style.width = st.runner.style.height = s + 'px';
  }
  /** What races across: the picture, or the picture in Santa's sleigh. */
  function fillRunner(it) {
    st.runner.innerHTML = '';
    if (ride()) { const R = ride(), box = h('div', { class: 'sr-ride ' + R.ride }, pic(it, 'pfill sr-pic')), car = h('img', { class: 'sr-carrier', src: R.carrier, alt: '' }); return R.front ? st.runner.append(car, box) : st.runner.append(box, car); }
    if (winter()) return st.runner.append(h('div', { class: 'sr-ride sr-sled' }, pic(it, 'pfill sr-pic')), h('img', { class: 'sr-carrier', src: SR_THEMES.winter.carrier, alt: '' }));
    if (!xmas()) return st.runner.append(pic(it, 'pfill sr-pic'));
    st.runner.append(h('div', { class: 'sr-ride' }, pic(it, 'pfill sr-pic')), h('img', { class: 'sr-carrier', src: SR_THEMES.xmas.carrier, alt: '' }));
  }
  function stopFly() { if (!st) return; if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } clearTimeout(st.cue); }
  /** A short empty moment, then it goes. */
  function ready(go) { stopFly(); setBtns(); st.runner.style.visibility = 'hidden'; st.cue = setTimeout(() => { if (st) go(); }, 650); }
  /** Where it is (0 to 1) after t ms. Braking: in fast, slow down to a stop in the middle, then off again. */
  function runPlan(ms) {
    if (!brake()) return { total: ms, at: t => Math.min(1, t / ms) };
    const move = Math.max(180, Math.min(900, ms * 0.45)), hold = Math.round(ms * 0.3);
    return { total: move * 2 + hold, stop: move, at: t => t < move ? 0.5 * (1 - Math.pow(1 - t / move, 2)) : t < move + hold ? 0.5 : Math.min(1, 0.5 + 0.5 * Math.pow((t - move - hold) / move, 2)) };
  }
  function setBtns(...b) { st.btns.innerHTML = ''; st.btns.append(...b); }
  function playBtns() {
    const r = st.cur.replays;
    setBtns(h('button', { class: 'g-btn sr-left', onclick: again }, 'Again' + (T && c.g.points !== 'flat' ? ' (' + ptxt(pts(r + 1)) + ')' : '')),
      h('button', { class: 'g-btn pri', onclick: reveal }, 'Answer'));
  }
  /** Where it starts, stops and leaves (centre points), its tilt, and whether it faces left. */
  function path() {
    const W = st.track.clientWidth, H = st.track.clientHeight, w = st.runner.offsetWidth, hh = st.runner.offsetHeight;
    const air = TH === 'plain' || TH === 'space', way = c.g.way || 'lr';
    const my = hh / 2 + Math.max(0, H - hh) * (air ? .5 : .85), off = w / 2 + 20;
    let kind = 'flat', left = way !== 'lr' && Math.random() < .5, mx = W / 2;
    if (way === 'any') {
      const kinds = (air ? ['flat', 'down', 'up', 'fall', 'rise'] : ['flat', 'down', 'up']).filter(k => k !== st.lastKind);
      kind = kinds[Math.floor(Math.random() * kinds.length)]; st.lastKind = kind;
      if (brake()) mx += (Math.random() * 2 - 1) * Math.max(0, W - w * .8) / 2;
    }
    if (kind === 'fall' || kind === 'rise') {   // straight down / straight up
      const d = kind === 'fall' ? 1 : -1, o = Math.max(w, hh) / 2 + 20;
      return { a: [mx, d > 0 ? -o : H + o], m: [mx, H / 2], b: [mx, d > 0 ? H + o : -o], tilt: TH === 'space' ? 90 * d : 0, left: false };
    }
    const s = left ? -1 : 1, dy = kind === 'flat' ? 0 : H * (air ? .55 : .3) * (kind === 'down' ? 1 : -1);
    const x0 = left ? W + off : -off, x1 = left ? -off : W + off;
    return { a: [x0, my - dy], m: [mx, my], b: [x1, my + dy], tilt: TH === 'plain' ? 0 : s * Math.sign(dy) * (air ? 24 : 9), left: left && TH !== 'plain' };
  }
  function fly(ms) {
    stopFly(); layout();
    const w2 = st.runner.offsetWidth / 2, h2 = st.runner.offsetHeight / 2, P = path();
    const turn = (P.tilt ? ' rotate(' + P.tilt + 'deg)' : '') + (P.left ? ' scaleX(-1)' : '');
    // the ride turns and flips, but the picture itself always stays the right way round
    st.runner.querySelectorAll('.sr-pic').forEach(el => { el.style.transform = (P.left ? 'scaleX(-1)' : '') + (TH === 'space' && P.tilt ? ' rotate(' + -P.tilt + 'deg)' : ''); });
    const put = p => {
      const [f, t, k] = p < .5 ? [P.a, P.m, p * 2] : [P.m, P.b, p * 2 - 1];
      st.runner.style.transform = 'translate3d(' + Math.round(f[0] + (t[0] - f[0]) * k - w2) + 'px,' + Math.round(f[1] + (t[1] - f[1]) * k - h2) + 'px,0)' + turn;   // whole pixels: sharper on the iPad
    };
    put(0); st.runner.style.visibility = 'visible'; c.sfx('place');
    if (music()) XmasMusic.start(SR_MUSIC[TH]);
    if (xmas()) XmasMusic.jingle();
    const t0 = performance.now(), plan = runPlan(ms); let stopped = false;
    const step = now => {
      if (!st) return;
      const t = Math.max(0, now - t0), p = t >= plan.total ? 1 : plan.at(t);
      if (plan.stop && !stopped && t >= plan.stop) { stopped = true; c.sfx('reelstop'); }
      put(p);
      if (p < 1) { st.raf = requestAnimationFrame(step); return; }
      st.raf = 0; st.runner.style.visibility = 'hidden';
      if (!st.revealed) playBtns();
    };
    st.raf = requestAnimationFrame(step);
  }
  function next() {
    if (st.i >= c.items.length) return c.finish();
    const it = c.items[st.i];
    st.cur = { it, replays: 0 }; st.revealed = false;
    c.progress(st.i + 1, c.items.length);
    fillRunner(it);
    st.reveal.classList.remove('on'); st.reveal.innerHTML = '';
    ready(() => fly(dur(0)));
  }
  function again() {
    if (!st || st.revealed) return;
    st.cur.replays++; const ms = dur(st.cur.replays); ready(() => fly(ms));
  }
  function reveal() {
    if (!st || st.revealed) return;
    stopFly(); st.revealed = true; st.runner.style.visibility = 'hidden';
    const it = st.cur.it, w = c.word(it), r = st.cur.replays;
    st.reveal.replaceChildren(h('div', { class: 'sr-card' }, pic(it, 'pfill sr-pic'), h('div', { class: 'sr-rword' }, w))); st.reveal.classList.add('on');
    c.sfx('correct'); c.say(it); c.record(it, true, r ? 'replayed ' + r + (r === 1 ? ' time' : ' times') : '');
    st.i++;
    const nextBtn = () => h('button', { class: 'g-btn pri', onclick: next }, st.i >= c.items.length ? 'Finish' : 'Next');
    if (T) {
      setBtns(T.awardRow(pts(r), () => setBtns(nextBtn())));
    } else { setBtns(); const cur = st.cur; c.later(() => { if (st && st.cur === cur) setBtns(nextBtn()); }, 600); }   // Next sits where Answer was: a short wait stops a double tap
  }
  return {
    id: 'speed', teamTricks: false, name: 'Speed race', icon: '🏎️', minItems: 2, noScore: true, listAnswered: true,
    usable: hasPic,
    blurb: 'A picture races past, very fast! What is it? Each replay is slower.',
    options: [
      { key: 'start', label: 'First run', choices: [[400, 'Very fast'], [700, 'Fast'], [1000, 'Normal']], def: 400 },
      { key: 'run', label: 'How it runs', choices: [['brake', 'Stops for a moment'], ['big', 'No stop']], def: 'brake' },
      { key: 'way', label: 'Which way', choices: [['lr', 'Left to right'], ['sides', 'From both sides'], ['any', 'Surprise (harder)']], def: 'lr' },
      { key: 'slow', label: 'Replays', choices: [['double', 'Much slower'], ['gentle', 'A bit slower']], def: 'double' },
      { key: 'teams', label: 'Teams', choices: [['off', 'Whole class'], ['on', 'Teams']], def: 'off' },
      { key: 'points', label: 'Points', choices: [['scaled', '3 · 2 · 1'], ['flat', '1 each time']], def: 'scaled' },
      { key: 'look', label: 'Theme', choices: [['auto', 'By date'], ['plain', 'Plain'], ['xmas', 'Christmas'], ['winter', 'Winter'], ['farm', 'Farm'], ['space', 'Space'], ['ocean', 'Ocean']], def: 'auto' },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on' }
    ],
    init(ctx) {
      c = ctx; TH = !c.g.look || c.g.look === 'auto' ? srByDate() : c.g.look; T = c.g.teams === 'on' ? c.teams() : null;
      st = { i: 0, raf: 0, cue: 0, lastKind: '', revealed: false };
      st.runner = h('div', { class: 'sr-run' });
      st.reveal = h('div', { class: 'sr-reveal' });
      st.track = h('div', { class: 'sr-track sr-big sr-t-' + TH, onclick: e => { if (st.raf && !st.revealed && !e.target.closest('button')) playBtns(); } }, st.runner, st.reveal);   // a tap brings the buttons up early
      st.btns = h('div', { class: 'wc-btns sr-btns' }); st.track.append(st.btns);
      const wrap = h('div', { class: 'wc-wrap sr-wrap' + (T ? ' in-tm' : '') }, st.track);
      c.stage.append(T ? h('div', { class: 'tm-wrap' }, T.el, wrap) : wrap);
      if (ride()) { st.track.classList.add('sr-farm', 'sr-' + TH); st.track.style.backgroundImage = 'url(' + ride().bg + ')'; }
      if (xmas() || winter()) {
        const th = TH; st.track.classList.add('sr-' + th); st.track.style.backgroundImage = 'url(' + SR_THEMES[th].bg + ')';
        for (let i = 0; i < 36; i++) { const s = 0.4 + Math.random() * 0.8; st.track.prepend(h('i', { class: 'sr-flake', style: 'left:' + rnd(100) + '%;width:' + s + 'em;height:' + s + 'em;animation-delay:' + (-Math.random() * 7).toFixed(2) + 's;animation-duration:' + (5 + Math.random() * 4).toFixed(2) + 's' })); }
      }
      c.onResize(layout); layout();
    },
    start() { if (music()) XmasMusic.start(SR_MUSIC[TH]); next(); },
    destroy() { XmasMusic.stop(); stopFly(); c = null; st = null; T = null; }
  };
})());

'use strict';
/* ===================== CLAW MACHINE (Dec 2026; arcade upgrade 21 Dec 2026) =====================
   Idea from Blooket's Claw Mania (via the Gemini platforms report; mechanics only, own look).
   Mark, 10 Dec: the grip was just luck. Now the answers make the grip:
   1. Power up: say three words from the set. Each right one = one more grip (1 at least, 3 at most).
   2. The claw swings, the class shouts "Stop! Drop!", the teacher taps Drop.
   3. Small toys need grip 1 (+1 point), medium toys 2 (+2), the giant toy 3 (+3). Enough grip = the toy is won, always.
      Not enough = it lifts a little and falls back ("Too heavy!"). No luck in the grip: only answers and aim.
   21 Dec 2026: Whole class default (one wide bottom prize shelf) + Teams option (team bays along the bottom),
   arcade room setting + twinkling marquee bulbs, won toys pop big in the middle then fly onto the shelf,
   Grand Prize Show ending (~14 s + Scores button), bouncy arcade music + recorded SFX.
   Pictures: Gemini (pics/claw/: machine inside, claw open and shut, nine soft toys; optional arcade-bg.webp). */
const CW_TOYS = ['dragon', 'octopus', 'whale', 'unicorn', 'dinosaur', 'teddy', 'fox', 'duck', 'koala'];
const CW_HAS_BG = false;       // flip to true once Mark drops pics/claw/arcade-bg.webp in
const CW_HAS_SOUNDS = false;   // flip to true if custom sounds/claw/*.mp3 files are added
const CW_ART = (() => {
  const o = { bg: 'pics/claw/machine.webp', open: 'pics/claw/claw-open.webp', shut: 'pics/claw/claw-shut.webp' };
  if (CW_HAS_BG) o.arcade = 'pics/claw/arcade-bg.webp';
  CW_TOYS.forEach(t => { o[t] = 'pics/claw/toy-' + t + '.webp'; });
  return o;
})();
const ClawCustomAudio = makeGameAudio('claw', { arcade: [0, 28] });

/** Arcade audio: plays custom sounds/claw/ MP3s when CW_HAS_SOUNDS is true; otherwise combines peak-capped
    recorded ElevenLabs effects already in sounds/ with a gentle Web Audio fairground-arcade loop. */
const CwAudio = (() => {
  const CLIPS = {
    motor: 'sounds/tower/crane.mp3',
    heavy: 'sounds/tower/uhoh.mp3',
    slip: 'sounds/marble/boing.mp3',
    sparkle: 'sounds/party/sparkle.mp3',
    land: 'sounds/marble/pop1.mp3',
    giant: 'sounds/tower/wow.mp3',
    cheer: 'sounds/party/kidscheer.mp3',
    firework: 'sounds/marble/firework.mp3'
  };
  const cache = {}, peaks = {};
  let musOn = true, mode = 'soft', timer = 0, master = null, next = 0, step = 0, fin = false, btn = null;
  const MIX = { full: .26, soft: .11, low: .06 };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  // Bouncy arcade melody in F major (F5 A5 C6 A5 D6 C6 A5 F5 | G5 Bb5 D6 Bb5 C6 Bb5 A5 G5 ...)
  const MEL = [77, 81, 84, 81, 86, 84, 81, 77, 79, 82, 86, 82, 84, 82, 81, 79, 77, 81, 84, 89, 86, 84, 81, 84, 82, 81, 79, 76, 77, 0, 72, 0];
  const FIN = [81, 84, 89, 84, 91, 89, 86, 84, 86, 89, 93, 89, 91, 89, 88, 86, 84, 88, 91, 96, 93, 91, 89, 91, 89, 86, 84, 88, 89, 0, 89, 0];
  const BASS = [53, 60, 53, 60, 55, 62, 48, 52, 53, 60, 50, 57, 46, 48, 53, 48];

  function loadClip(k) {
    const a = Sfx.ac, url = CLIPS[k]; if (!a || !url) return Promise.reject(new Error('no clip'));
    if (!cache[k]) cache[k] = fetch(url + '?v=' + (typeof BUILD !== 'undefined' ? BUILD : ''))
      .then(r => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .then(b => new Promise((res, rej) => a.decodeAudioData(b, res, rej)))
      .catch(e => { delete cache[k]; throw e; });
    return cache[k];
  }
  function clipPeak(k, b) {
    if (!peaks[k]) {
      const d = b.getChannelData(0); let m = .01;
      for (let i = 0; i < d.length; i++) { const x = Math.abs(d[i]); if (x > m) m = x; }
      peaks[k] = m;
    }
    return peaks[k];
  }
  function play(k, v, rate) {
    if (!O.sound) return;
    if (CW_HAS_SOUNDS) return ClawCustomAudio.play(k, v, rate);
    if (!Sfx.ac) Sfx.unlock();
    const a = Sfx.ac; if (!a || !CLIPS[k]) return;
    const asked = performance.now();
    loadClip(k).then(b => {
      if (!O.sound || !btn || performance.now() - asked > 700) return;
      if (a.state !== 'running') a.resume();
      const s = a.createBufferSource(), g = a.createGain();
      g.gain.value = Math.min(v || .28, .38 / clipPeak(k, b));
      s.buffer = b; if (rate) s.playbackRate.value = rate;
      s.connect(g); g.connect(Sfx.out || a.destination); s.start();
    }).catch(() => {});
  }
  function note(f, t, d, type, v) {
    const a = Sfx.ac; if (!a || !master) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + .014);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .04);
  }
  function sched() {
    const a = Sfx.ac; if (!a || !master) return;
    const E = 60 / (fin ? 146 : 128) / 2, seq = fin ? FIN : MEL;
    while (next < a.currentTime + .32) {
      const i = step % 32, m = seq[i];
      if (m) {
        note(N(m), next, E * .88, 'triangle', .18);
        if (i % 4 === 0) note(N(m + 12), next, E * .45, 'sine', .05);
      }
      if (i % 2 === 0) note(N(BASS[i / 2]), next, E * 1.55, 'sine', .22);
      if (i % 4 === 2) note(N(BASS[i / 2] + 12), next, E * .4, 'triangle', .07);
      next += E; step++;
    }
  }
  const level = () => (O.sound && musOn ? MIX[mode] || MIX.full : .0001);
  function stopSynth() {
    clearInterval(timer); timer = 0;
    if (master) {
      const a = Sfx.ac, old = master; master = null;
      try { old.gain.cancelScheduledValues(a.currentTime); old.gain.setTargetAtTime(.0001, a.currentTime, .04); } catch (e) { /* ignore */ }
      setTimeout(() => { try { old.disconnect(); } catch (e) { /* ignore */ } }, 280);
    }
  }
  function startSynth() {
    if (CW_HAS_SOUNDS) { ClawCustomAudio.music('arcade'); return; }
    stopSynth();
    if (!musOn) return;
    if (!Sfx.ac && O.sound) Sfx.unlock();
    const a = Sfx.ac; if (!a) return;
    master = a.createGain(); master.gain.value = level();
    master.connect(Sfx.out || a.destination);
    next = a.currentTime + .06; step = 0; sched();
    timer = setInterval(sched, 85);
  }
  function mix(k) {
    mode = MIX[k] ? k : 'full';
    if (CW_HAS_SOUNDS) return ClawCustomAudio.mix(mode);
    if (!master && musOn && O.sound) startSynth();
    if (master && Sfx.ac) {
      try { master.gain.setTargetAtTime(level(), Sfx.ac.currentTime, .12); } catch (e) { /* ignore */ }
    }
  }
  const onSoundBtn = () => setTimeout(() => mix(mode), 30);
  const onWake = () => { if (!master && musOn && O.sound && btn) startSynth(); };
  return {
    play, mix,
    start() { fin = false; startSynth(); },
    finale() { fin = true; step = 0; mix('full'); play('cheer', .34); },
    open(on) {
      musOn = on; mode = 'soft'; fin = false; btn = $('#g-sound');
      if (btn) btn.addEventListener('click', onSoundBtn);
      window.addEventListener('pointerdown', onWake, { passive: true });
      if (CW_HAS_SOUNDS) ClawCustomAudio.open(on, ['motor', 'heavy', 'slip', 'sparkle', 'land', 'giant', 'cheer', 'firework', 'music-arcade']);
      else if (Sfx.ac && O.sound) Object.keys(CLIPS).forEach(k => loadClip(k).catch(() => {}));
    },
    close() {
      stopSynth();
      if (CW_HAS_SOUNDS) ClawCustomAudio.close();
      if (btn) btn.removeEventListener('click', onSoundBtn);
      window.removeEventListener('pointerdown', onWake);
      btn = null;
    }
  };
})();

const CW_BURST_SVG = '<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="#ffd23f" stroke="#16213f" stroke-width="4" stroke-linejoin="round"><polygon points="100,6 116,66 168,26 136,78 194,96 136,118 172,170 116,134 100,194 84,134 28,170 64,118 6,96 64,78 32,26 84,66"/></g><circle cx="100" cy="100" r="46" fill="#fff6c9" stroke="#16213f" stroke-width="4"/></svg>';
const CW_ARCADE_SVG = '<svg class="cw-bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
  '<rect width="1600" height="900" fill="#232c5c"/>' +
  '<rect y="0" width="1600" height="132" fill="#182042"/>' +
  '<rect y="128" width="1600" height="10" fill="#ffd23f" stroke="#16213f" stroke-width="4"/>' +
  // Arcade ceiling bunting flags at the far left and right edges (clear of team chips & centre cabinet)
  '<g stroke="#16213f" stroke-width="4" stroke-linejoin="round">' +
    '<polygon points="24,134 88,134 56,186" fill="#e23d4f"/><polygon points="104,134 168,134 136,186" fill="#ffd23f"/>' +
    '<polygon points="184,134 248,134 216,186" fill="#3fae49"/>' +
    '<polygon points="1352,134 1416,134 1384,186" fill="#38bdf8"/><polygon points="1432,134 1496,134 1464,186" fill="#ffd23f"/>' +
    '<polygon points="1512,134 1576,134 1544,186" fill="#e23d4f"/>' +
  '</g>' +
  // Calm cartoon arcade cabinets tucked at far left and right edges
  '<g stroke="#16213f" stroke-width="5" stroke-linejoin="round">' +
    '<rect x="-24" y="250" width="170" height="430" rx="16" fill="#303d7a"/>' +
    '<rect x="6" y="282" width="116" height="92" rx="10" fill="#4662ad"/>' +
    '<rect x="6" y="392" width="116" height="24" rx="8" fill="#e23d4f"/>' +
    '<circle cx="44" cy="462" r="22" fill="#ffd23f"/><circle cx="94" cy="462" r="22" fill="#3fae49"/>' +
    '<rect x="1454" y="250" width="170" height="430" rx="16" fill="#303d7a"/>' +
    '<rect x="1478" y="282" width="116" height="92" rx="10" fill="#4662ad"/>' +
    '<rect x="1478" y="392" width="116" height="24" rx="8" fill="#ff9f1c"/>' +
    '<circle cx="1508" cy="462" r="22" fill="#38bdf8"/><circle cx="1558" cy="462" r="22" fill="#e23d4f"/>' +
  '</g>' +
  // Wainscoting & arcade floor
  '<rect y="648" width="1600" height="14" fill="#ffd23f" stroke="#16213f" stroke-width="4"/>' +
  '<rect y="662" width="1600" height="238" fill="#182042"/>' +
  '<g fill="#202a56">' +
    '<rect x="0" y="680" width="160" height="110"/><rect x="320" y="680" width="160" height="110"/><rect x="640" y="680" width="160" height="110"/><rect x="960" y="680" width="160" height="110"/><rect x="1280" y="680" width="160" height="110"/>' +
    '<rect x="160" y="790" width="160" height="110"/><rect x="480" y="790" width="160" height="110"/><rect x="800" y="790" width="160" height="110"/><rect x="1120" y="790" width="160" height="110"/><rect x="1440" y="790" width="160" height="110"/>' +
  '</g>' +
'</svg>';

Games.register((() => {
  let c = null, st = null, T = null;
  const RAIL = 23, UP = RAIL + 6, FLOOR = 90, CHUTE_X = 21, MIN_X = 36, MAX_X = 89;   // % of the machine (x of width, y of height)
  const SIZE = { 1: ['Small', 10], 2: ['Medium', 14.5], 3: ['Giant', 21] }, ASKS = 3;      // toy width in % of the machine
  const toyH = p => SIZE[p.size][1] * 16 / 9;                                            // height in % (the picture sits at the bottom of a square)
  const svgWrap = (cls, markup) => { const d = h('div', { class: cls }); d.innerHTML = markup; return d; };

  function fitShelves() {
    if (!st || !st.shelves) return;
    st.shelves.forEach(sh => {
      const n = sh.children.length, bw = sh.clientWidth || 260, bh = sh.clientHeight || 88;
      const per = n > 0 ? bw / n : bw;
      const k = clamp(Math.min(1, per / (bh * .78)), .54, 1);
      sh.style.setProperty('--ps', k.toFixed(2));
    });
  }
  function layout() {
    if (!st) return;
    const t = st.top, sw = st.side.offsetWidth || 180;
    const availW = Math.max(200, t.clientWidth - sw - 24), availH = Math.max(120, t.clientHeight);
    const w = Math.floor(Math.min(availW, availH * 16 / 9)), h0 = Math.floor(w * 9 / 16);
    st.box.style.width = w + 'px'; st.box.style.height = h0 + 'px';
    st.side.style.height = h0 + 'px';
    st.fx.size(st.area.clientWidth, st.area.clientHeight);
    fitShelves();
  }
  function placeClaw() {
    st.cable.style.left = st.cx + '%'; st.cable.style.top = RAIL + '%'; st.cable.style.height = (st.cy - RAIL) + '%';
    st.hand.style.left = st.cx + '%'; st.hand.style.top = st.cy + '%';
    if (st.held) { st.held.el.style.left = (st.cx + st.hold) + '%'; st.held.el.style.top = (st.cy + 7) + '%'; }
  }
  const put = p => { p.el.style.left = p.x + '%'; p.el.style.top = (FLOOR - toyH(p)) + '%'; };
  function newToy(slot, fall) {
    const inside = st.toys.map(t => t.who), pool = CW_TOYS.filter(t => !inside.includes(t));
    const who = shuffle((pool.length ? pool : CW_TOYS).slice())[0];
    const el = h('div', { class: 'cw-toy', style: 'width:' + SIZE[slot.size][1] + '%' }, h('img', { src: CW_ART[who], alt: '', draggable: 'false' }), h('b', null, '+' + slot.size));
    const p = { who, size: slot.size, x: slot.x, slot, el }; st.toys.push(p); st.box.insertBefore(el, st.cable);
    put(p); if (fall) { el.style.top = '-5%'; void el.offsetWidth; c.later(() => { if (st) put(p); }, 60); c.later(() => { if (st) c.sfx('drop'); }, 420); }
  }

  /* ----- 1. power up: three words ----- */
  function nextItem() { if (!st.deck.length) { st.deck = shuffle(c.items.slice()); if (st.deck.length > 1 && st.deck[st.deck.length - 1] === st.last) st.deck.reverse(); } return (st.last = st.deck.pop()); }
  function setGrip(n, pop) {
    st.grip = n;
    st.rows.forEach((r, i) => {
      r.classList.toggle('lit', i < n);
      if (pop && i === n - 1) { r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); }
    });
  }
  function ask() {
    if (!st || st.fin) return;
    if (st.asked >= ASKS) { st.q.classList.remove('on'); return c.later(swing, 420); }
    CwAudio.mix('soft');
    st.box.classList.remove('live');
    const it = nextItem(); st.asked++; st.open = true;
    st.card.replaceChildren(hasPic(it) ? pic(it, 'pfill bc-pic') : h('div', { class: 'bc-word solo' }, clueText(it) || c.word(it)));
    st.q.classList.add('on');
    st.msg.replaceChildren(...[T ? chip(st.team) : null, (T ? T.names[st.team] + ' · ' : '') + 'Power up! Word ' + st.asked + ' of ' + ASKS].filter(Boolean));
    const word = () => { if (!st.card.querySelector('.bc-word:not(.solo)')) st.card.append(h('div', { class: 'bc-word' }, c.word(it))); };
    const answer = ok => {
      if (!st || !st.open) return; st.open = false; st.set(); c.record(it, ok); c.say(it); word();
      if (ok) {
        st.right++;
        c.sfx(st.right === ASKS ? 'jackpot' : 'ding');
        if (st.right === ASKS) CwAudio.play('sparkle', .28);
        setGrip(Math.max(1, st.right), true);
      } else c.sfx('aww');
      c.later(ask, 1200);
    };
    const wrongBtn = gbtn('Wrong', () => answer(false)); wrongBtn.classList.add('cw-no');
    const wordBtn = gbtn('Word', () => { c.say(it); word(); });
    const rightBtn = gbtn('Right', () => answer(true), true); rightBtn.classList.add('cw-yes');
    st.set(wrongBtn, wordBtn, rightBtn);
  }

  /* ----- 2. the claw ----- */
  function swing() {
    if (!st || st.fin) return;
    CwAudio.mix('full');
    st.box.classList.add('live');
    st.cx = MIN_X + Math.random() * (MAX_X - MIN_X); st.dir = Math.random() < .5 ? -1 : 1; st.mode = 'swing'; st.hand.classList.remove('off');
    st.toys.forEach(p => p.el.classList.toggle('ok', p.size <= st.grip));
    st.msg.replaceChildren(...[T ? chip(st.team) : null, 'Grip ' + st.grip + '! Shout “Stop! Drop!”'].filter(Boolean));
    const b = gbtn('Drop!', tapDrop, true); b.classList.add('sq-big'); st.set(b);
  }
  function step(dt) {
    if (!st) return; st.fx.frame(dt); const m = st.mode;
    if (m === 'swing') {
      st.cx += st.dir * st.speed * dt;
      if (st.cx > MAX_X) { st.cx = MAX_X; st.dir = -1; }
      if (st.cx < MIN_X) { st.cx = MIN_X; st.dir = 1; }
    } else if (m === 'down') {
      st.cy = Math.min(st.ty, st.cy + 50 * dt);
      if (st.cy >= st.ty) { st.mode = 'wait'; c.later(grab, 280); }
    } else if (m === 'up') {
      st.cy = Math.max(UP, st.cy - (st.weak ? 14 : 38) * dt);
      if (st.held && st.weak && st.cy < st.slipAt) slip();
      if (st.cy <= UP) { st.mode = st.held ? 'home' : 'wait'; if (!st.held) c.later(endTurn, 850); }
    } else if (m === 'home') {
      st.cx = Math.max(CHUTE_X, st.cx - 36 * dt);
      if (st.cx <= CHUTE_X) { st.mode = 'wait'; c.later(release, 240); }
    }
    placeClaw();
  }
  function tapDrop() {
    if (!st || st.mode !== 'swing') return;
    c.sfx('select'); CwAudio.play('motor', .24); st.set();
    const p = st.target = st.toys.slice().sort((a, b) => Math.abs(a.x - st.cx) - SIZE[a.size][1] / 2 - (Math.abs(b.x - st.cx) - SIZE[b.size][1] / 2))[0];
    st.ty = FLOOR - toyH(p) - 7; st.mode = 'down';
    st.msg.replaceChildren(...[T ? chip(st.team) : null, 'Down it goes…'].filter(Boolean));
  }
  function grab() {
    if (!st) return;
    const p = st.held = st.target; st.clawImg.src = CW_ART.shut; c.sfx('lock'); p.el.classList.add('held');
    st.hold = clamp(p.x - st.cx, -2, 2); st.weak = st.grip < p.size; st.slipAt = st.cy - 11;
    if (st.weak) {
      p.el.classList.add('shaky');
      CwAudio.play('heavy', .3);
      st.msg.replaceChildren(...[T ? chip(st.team) : null, 'Uh-oh… it’s heavy!'].filter(Boolean));
    }
    c.later(() => { if (st) st.mode = 'up'; }, 350);
  }
  function slip() {
    const p = st.held; st.held = null; st.weak = false; p.el.classList.remove('held', 'shaky'); put(p);
    CwAudio.play('slip', .32); c.sfx('boing'); st.clawImg.src = CW_ART.open;
    st.msg.replaceChildren(...[T ? chip(st.team) : null, 'Too heavy! That toy needs grip ' + p.size + '.'].filter(Boolean));
  }
  function release() {
    if (!st) return;
    const p = st.held; st.held = null; st.clawImg.src = CW_ART.open; c.sfx('drop');
    p.el.classList.remove('held'); p.el.classList.add('chute'); p.el.style.top = '88%';
    c.later(() => won(p), 520);
  }

  /* ----- 3. the prize: big centre pop, then fly to the bottom shelf ----- */
  function flyToShelf(winImg, p, teamIdx, done) {
    if (!st) return;
    const shelf = st.shelves[teamIdx];
    const slotEl = h('div', { class: 'cw-prize s' + p.size + ' wait' },
      h('img', { src: CW_ART[p.who], alt: '', draggable: 'false' }),
      h('b', null, '+' + p.size));
    shelf.append(slotEl);
    st.counts[teamIdx].textContent = String(shelf.children.length);
    const hint = st.hints[teamIdx]; if (hint) hint.hidden = true;
    fitShelves();

    const ar = st.area.getBoundingClientRect();
    const r0 = winImg.getBoundingClientRect();
    const targetImg = slotEl.querySelector('img');
    const r1 = targetImg.getBoundingClientRect();
    st.win.classList.remove('on');

    if (!r0.width || !r1.width) {
      slotEl.classList.remove('wait'); slotEl.classList.add('land');
      if (done) done(r1, ar);
      return;
    }
    const x0 = r0.left - ar.left + r0.width / 2, y0 = r0.top - ar.top + r0.height / 2;
    const x1 = r1.left - ar.left + r1.width / 2, y1 = r1.top - ar.top + r1.height / 2;
    const sc = r1.height / Math.max(1, r0.height);
    const flyer = h('img', { class: 'cw-fly', src: CW_ART[p.who], alt: '', draggable: 'false',
      style: 'width:' + r0.width + 'px;height:' + r0.height + 'px;left:' + (x0 - r0.width / 2) + 'px;top:' + (y0 - r0.height / 2) + 'px' });
    st.area.append(flyer);

    let landed = false;
    const finishFly = () => {
      if (landed || !st) return;
      landed = true;
      flyer.remove();
      slotEl.classList.remove('wait'); slotEl.classList.add('land');
      CwAudio.play('land', .26); CwAudio.play('sparkle', .22);
      st.fx.burst({ x: x1, y: y1, n: 16, cols: ['#ffd23f', '#ffffff', '#7ae582', '#70d6ff'], sp: ar.height * .45, up: ar.height * .18, size: ar.height * .022, life: .85, g: ar.height * .7, shape: 'star' });
      if (done) done(r1, ar);
    };
    const dx = x1 - x0, dy = y1 - y0, lift = Math.min(-26, -Math.abs(dy) * .24);
    if (flyer.animate) {
      const anim = flyer.animate([
        { transform: 'translate(0px, 0px) scale(1) rotate(0deg)' },
        { transform: 'translate(' + (dx * .48).toFixed(1) + 'px, ' + (dy * .32 + lift).toFixed(1) + 'px) scale(' + (.62 + sc * .38).toFixed(3) + ') rotate(' + (dx >= 0 ? 8 : -8) + 'deg)', offset: .48 },
        { transform: 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ') rotate(0deg)' }
      ], { duration: 560, easing: 'cubic-bezier(.22,.88,.32,1)', fill: 'forwards' });
      anim.onfinish = finishFly;
    }
    c.later(finishFly, 600);
  }

  function won(p) {
    if (!st) return;
    const ti = T ? st.team : 0, col = T ? T.cols[ti] : '#e23d4f';
    const pts = p.size * (T ? (T.mult || 1) : 1);
    const img = h('img', { class: 'cw-win-toy', src: CW_ART[p.who], alt: '', draggable: 'false' });
    st.toys.splice(st.toys.indexOf(p), 1); p.el.remove();
    if (T) T.add(ti, p.size); else c.addScore(p.size);
    st.wonList.push({ who: p.who, size: p.size, pts, team: ti });
    c.sfx(p.size === 3 ? 'fanfare' : 'jackpot');
    if (p.size === 3) CwAudio.play('giant', .34); else CwAudio.play('sparkle', .26);

    const W = st.area.clientWidth, H = st.area.clientHeight;
    st.win.style.setProperty('--tc', col);
    st.win.replaceChildren(
      h('div', { class: 'cw-win-spot' }, svgWrap('cw-burst', CW_BURST_SVG), img),
      h('div', { class: 'cw-win-tag' }, h('span', null, SIZE[p.size][0] + ' prize!'), h('b', null, '+' + pts)));
    st.win.classList.add('on');
    st.fx.burst({ x: W * .46, y: H * .4, n: 24 + p.size * 24, cols: [col, '#ffd23f', '#ffffff', '#ff8fab', '#70d6ff'], sp: H * 1.05, up: H * .28, size: H * .028, life: 1.7, g: H * 1.05 });
    st.msg.replaceChildren(...[T ? chip(ti) : null, (T ? T.names[ti] + ' wins the ' : 'We won the ') + p.who + '!'].filter(Boolean));

    c.later(() => {
      if (!st) return;
      flyToShelf(img, p, ti, () => {
        if (!st) return;
        newToy(p.slot, true);
        c.later(endTurn, 520);
      });
    }, 1350);
  }

  /* ----- 4. Grand Prize Show ending (~14 s + Scores button) ----- */
  function prizeShow() {
    if (!st || st.fin) return;
    st.fin = true; st.box.classList.add('live');
    if (T) T.setTurn(-1);
    st.set(); c.stopClock();
    CwAudio.finale(); c.sfx('fanfare');

    const won = st.wonList, totalPts = won.reduce((a, x) => a + x.pts, 0);
    let headTxt = 'Grand Prize Show!', subEl = null;
    if (T) {
      const best = Math.max(...T.scores), top = T.scores.map((s, i) => s === best ? i : -1).filter(i => i >= 0);
      headTxt = best <= 0 ? 'Grand Prize Show!' : top.length > 1 ? 'It’s a draw!' : T.names[top[0]] + ' wins!';
      subEl = h('div', { class: 'cw-show-pills' }, ...T.names.map((nm, i) => {
        const cnt = won.filter(x => x.team === i).length;
        return h('span', { class: 'cw-pill' + (top.includes(i) && best > 0 ? ' win' : ''), style: '--tc:' + T.cols[i] },
          h('i', { class: 'cw-dot' }), nm + ': ' + cnt + (cnt === 1 ? ' toy' : ' toys') + ' (' + T.scores[i] + ')');
      }));
    } else {
      const subTxt = won.length
        ? 'We won ' + won.length + (won.length === 1 ? ' soft toy' : ' soft toys') + '  ·  ' + totalPts + (totalPts === 1 ? ' point!' : ' points!')
        : 'The toys escaped this time — try again!';
      subEl = h('div', { class: 'cw-show-sub' }, subTxt);
    }

    const stage = h('div', { class: 'cw-show-grid' + (won.length > 6 ? ' many' : '') });
    if (won.length) {
      // Giant prizes take pride of place in the middle/front, sorted largest first
      const ordered = won.slice().sort((a, b) => b.size - a.size);
      ordered.forEach((item, idx) => {
        const card = h('div', {
          class: 'cw-show-item s' + item.size,
          style: '--d:' + (idx * .14).toFixed(2) + 's;--tc:' + (T ? T.cols[item.team] : '#ffd23f')
        },
          h('img', { src: CW_ART[item.who], alt: '', draggable: 'false' }),
          h('span', { class: 'cw-show-badge' + (T ? ' tm' : '') }, '+' + item.pts));
        stage.append(card);
        c.later(() => { if (st && idx < 8) CwAudio.play(item.size === 3 ? 'sparkle' : 'land', .18); }, 200 + idx * 140);
      });
    } else {
      ['teddy', 'dragon', 'duck'].forEach((who, idx) => {
        stage.append(h('div', { class: 'cw-show-item s2 shy', style: '--d:' + (idx * .16).toFixed(2) + 's;--tc:#70d6ff' },
          h('img', { src: CW_ART[who], alt: '', draggable: 'false' })));
      });
    }

    const shelfBoard = h('div', { class: 'cw-show-board' }, stage, h('div', { class: 'cw-show-ledge' }));
    st.wrap.classList.add('fin');
    st.show.replaceChildren(
      h('div', { class: 'cw-show-card' },
        h('div', { class: 'cw-show-head' }, h('h2', null, headTxt), subEl),
        shelfBoard));
    st.show.classList.add('on');
    layout();

    // Celebratory fireworks across the stage
    const fireCols = [['#ffd23f', '#ff8fab', '#ffffff'], ['#70d6ff', '#7ae582', '#ffd23f'], ['#e23d4f', '#ffd23f', '#ffffff']];
    for (let k = 0; k < 7; k++) {
      c.later(() => {
        if (!st) return;
        const W = st.area.clientWidth, H = st.area.clientHeight;
        st.fx.firework(W * (.16 + .68 * ((k * .37 + .18) % 1)), H * (.16 + .28 * (k % 2)), fireCols[k % fireCols.length]);
        if (k < 3) CwAudio.play('firework', .2);
      }, 300 + k * 950);
    }

    c.later(() => {
      if (!st) return;
      const b = gbtn('Scores', () => c.finish(), true); b.classList.add('sq-big');
      st.set(b);
    }, 1500);
    c.later(() => { if (st) c.finish(); }, 14000);
  }

  /* ----- turns ----- */
  const chip = i => h('span', { class: 'sl-who', style: '--tc:' + T.cols[i] + ';margin-right:.3em' });
  function endTurn() { if (!st || st.fin) return; st.cy = UP; st.mode = 'idle'; st.target = null; st.clawImg.src = CW_ART.open; nextTurn(); }
  function nextTurn() {
    if (!st || st.fin) return;
    st.toys.forEach(p => p.el.classList.remove('ok'));
    if (st.turn >= st.total) return prizeShow();
    st.turn++; c.progress(st.turn, st.total);
    st.team = T ? (st.turn - 1) % T.n : 0;
    if (T) {
      T.setTurn(st.team);
      st.side.style.setProperty('--tc', T.cols[st.team]);
      st.bays.forEach((b, i) => b.classList.toggle('turn', i === st.team));
    }
    st.asked = 0; st.right = 0; setGrip(1); ask();
  }

  return {
    id: 'claw', name: 'Claw machine', icon: '', minItems: 3, noTimer: true, usable: hasVisual,
    blurb: 'Say three words to power up the claw, then shout “Stop! Drop!”. Bigger soft toys need a stronger grip!',
    options: [
      { key: 'mode', label: 'Play', choices: [['class', 'Whole class'], ['teams', 'Teams']], def: 'class' },
      { key: 'drops', label: 'Turns', choices: [['5', '5'], ['8', '8'], ['10', '10']], def: '5', show: go => go.mode !== 'teams' },
      { key: 'turns', label: 'Turns', choices: [['3', '3 each'], ['5', '5 each'], ['8', '8 each']], def: '3', show: go => go.mode === 'teams' },
      { key: 'speed', label: 'Claw speed', choices: [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']], def: 'normal' },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx;
      const teams = c.g.mode === 'teams';
      T = teams ? c.teams(0) : null;
      st = {
        turn: 0, cx: 60, cy: UP, dir: 1, mode: 'idle', hold: 0, deck: [], last: null,
        toys: [], grip: 1, team: 0, wonList: [], fin: false
      };
      st.total = teams ? T.n * (+c.g.turns || 3) : (+c.g.drops || 5);
      st.speed = { slow: 15, normal: 24, fast: 38 }[c.g.speed] || 24;
      st.msg = h('div', { class: 'mm-msg cw-msg' });

      // Cabinet, marquee bulbs, claw and 5 plushies
      st.cable = h('div', { class: 'cw-cable' });
      st.clawImg = h('img', { class: 'cw-claw', src: CW_ART.open, alt: '', draggable: 'false' });
      st.hand = h('div', { class: 'cw-hand' }, st.clawImg);
      const bulbs = h('div', { class: 'cw-bulbs', 'aria-hidden': 'true' },
        ...Array.from({ length: 15 }, (_, i) => h('i', { class: i % 2 ? 'odd' : 'ev' })));
      st.box = h('div', { class: 'cw-box', style: 'background-image:url(' + CW_ART.bg + ')' }, bulbs, st.cable, st.hand);
      let x = 33; shuffle([1, 1, 2, 2, 3]).forEach(size => { const w = SIZE[size][1] * .83; newToy({ size, x: x + w / 2 }); x += w; });

      // Compact Grip meter card beside the cabinet
      const rowToys = ['duck', 'fox', 'dragon'];
      st.rows = [1, 2, 3].map(n => h('div', { class: 'cw-row r' + n },
        h('i'),
        h('img', { src: CW_ART[rowToys[n - 1]], alt: '', draggable: 'false' }),
        h('div', { class: 'cw-row-txt' }, h('span', null, SIZE[n][0]), h('b', null, '+' + n))));
      st.side = h('div', { class: 'cw-side' },
        h('h3', null, 'Grip'),
        h('div', { class: 'cw-meter' }, st.rows.slice().reverse()));

      // Question overlay & Centre Win Spotlight inside top row
      st.card = h('div', { class: 'bc-card cw-card' });
      st.q = h('div', { class: 'cw-q' }, st.card);
      st.mid = h('div', { class: 'cw-mid' }, st.box, st.q);
      st.top = h('div', { class: 'cw-top' }, st.mid, st.side);

      // Wide bottom Prize Shelf (one big shared shelf for Whole class, or team bays for Teams)
      const nBays = teams ? T.n : 1;
      st.shelves = []; st.counts = []; st.hints = [];
      st.bays = Array.from({ length: nBays }, (_, i) => {
        const items = h('div', { class: 'cw-shelf-items' });
        const cnt = h('b', { class: 'cw-shelf-cnt' }, '0');
        const hint = h('span', { class: 'cw-shelf-empty' }, teams ? 'Win a toy!' : 'Won soft toys land here!');
        st.shelves.push(items); st.counts.push(cnt); st.hints.push(hint);
        const col = teams ? T.cols[i] : '#ffd23f';
        const head = h('div', { class: 'cw-bay-h' },
          teams ? h('i', { class: 'cw-dot' }) : null,
          h('span', null, teams ? T.names[i] : 'Prize shelf'),
          cnt);
        return h('div', { class: 'cw-bay' + (teams ? ' tm' : ' cls'), style: '--sc:' + col },
          head, h('div', { class: 'cw-bay-well' }, hint, items), h('div', { class: 'cw-ledge' }));
      });
      st.rack = h('div', { class: 'cw-rack' + (teams ? ' tm n' + T.n : ' cls') }, ...st.bays);

      st.win = h('div', { class: 'cw-win' });
      st.show = h('div', { class: 'cw-show' });
      const bgLayer = CW_HAS_BG
        ? h('div', { class: 'cw-bg-pic', style: 'background-image:url(' + CW_ART.arcade + ')' })
        : svgWrap('cw-bg-wrap', CW_ARCADE_SVG);

      st.area = h('div', { class: 'bc-area cw-area' }, st.top, st.rack, st.win, st.show);
      st.fx = makeParticles(st.area);
      st.btns = h('div', { class: 'wc-btns cw-btns' });
      st.set = (...b) => { st.btns.innerHTML = ''; st.btns.append(...b.filter(Boolean)); };

      const wrap = st.wrap = h('div', { class: 'wc-wrap cw-wrap' + (teams ? ' in-tm' : '') }, st.msg, st.area, st.btns);
      const root = h('div', { class: 'cw-stage' }, bgLayer, teams ? h('div', { class: 'tm-wrap' }, T.el, wrap) : wrap);
      c.stage.append(root);

      c.onResize(layout);
      if (window.ResizeObserver) { st.ro = new ResizeObserver(() => layout()); st.ro.observe(st.area); }
      placeClaw(); c.loop(step);
      CwAudio.open(c.g.music !== 'off');
    },
    start() { layout(); CwAudio.start(); nextTurn(); },
    destroy() { if (st && st.ro) st.ro.disconnect(); CwAudio.close(); c = null; st = null; T = null; }
  };
})());

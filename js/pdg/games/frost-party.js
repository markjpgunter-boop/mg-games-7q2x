/* Made by tools/build_new.py from js/games/frost-party.js: do not edit by hand (tools/pdg_patches.py). */
'use strict';
/* ===================== CHRISTMAS PARTY: MR FROST (14 Dec 2026) =====================
   A one-off party game built from Boss battle's parts (Mr Frost's pictures, attacks, sounds and voice).
   Boss battle itself is unchanged. Plans: claude/christmas-party-boss-plan.md, -game-flow.md, -boss-ending.md.

   1. Battle: choose an attack (3 big cards; a 4th shiny "Super star" card when the star is full) → a flashcard →
      Right: the hero throws it, Mr Frost reacts (held longer), his icy heart warms up. Wrong, or his angry
      thermometer full: he throws something at the hero; the class shouts Duck! or Jump!, the hero does it.
      The class can't lose. No crying, no "I'm angry" lines (Mark, 11 and 14 Dec).
   2. When every flashcard has come up once: the physical game in the room.
        clean (4–5s): Snowball Clean Up. Santa, three snow piles, music and lines; More snow! / Done →
          How many presents? → the number → the final hit.
        cups (5–6s): Cup Throw. The icy canyon (3 pictures, wider each round), +1 present button, Round done ×3.
   3. The Thaw: the final hit melts his icy heart, the hero pops the Christmas jumper on him → the party card.
   Pictures pics/party/ (XP_ART), sounds and music sounds/party/ (XPAudio), lines voices/xp-… (who frost / santa / narrator). */
const XP_ART = (() => {
  const o = {};
  ['h-ready', 'h-throw', 'h-duck', 'h-jump', 'h-cheer', 'h-snow', 'h-mud', 'h-worried', 'h-wave', 'h-run', 'h-jumper',
    'p-grumpy', 'p-point', 'p-presents', 'p-snowmen', 'p-surprised', 'p-shy', 'p-drip', 'p-hat', 'p-dance', 'p-shiver', 'p-flag', 'p-throw',
    'p-wink', 'p-stamp', 'p-wet', 'p-jumperopen', 'x-pullover', 'x-hug',
    's-happy', 's-worried', 's-vworried', 's-catch', 's-cheer', 's-vacuum', 'vacuum',
    'pile-full', 'pile-half', 'pile-present', 'gift-red', 'gift-blue', 'gift-green', 'sack-empty', 'sack-full', 'star',
    'heart-ice', 'heart-crack', 'heart-warm', 'therm-0', 'therm-1', 'therm-2', 'therm-3', 'canyon1', 'canyon2', 'canyon3'].forEach(k => { o[k] = 'pics/party/' + k + '.webp'; });
  return o;
})();
const XP_LOOPS = { 'xp-clean': [0, 60], 'xp-cups': [0, 60] };   // the loop files are made to join up (crossfaded), so they go round from start to end
const XPAudio = makeGameAudio('party', XP_LOOPS);

Games.register((() => {
  let c = null, st = null;
  const HP = 36, FLOOR = 8, CHARGE = 5, RAGE = 3, BX = 82, BY = 48, HX = 11, FL = 90;
  const F = () => BOSSES.snow;
  const src = k => XP_ART[k] || BOSS_ART[k] || k;
  const wait = ms => new Promise(r => c.later(r, ms));
  const NEVER = new Promise(() => {});
  const img = (k, cls) => h('img', { src: src(k), class: cls || '', alt: '', draggable: 'false' });
  const btn = (label, fn, cls) => h('button', { class: 'g-btn ' + (cls || ''), onclick: fn }, label);
  const pick = a => a[rnd(a.length)];
  const FLIP = new Set(['wind']);   // the wind-up picture faces away from the boy: mirror it so he looks at him (Mark, 14 Dec)
  const POSE = () => Object.assign({}, F().pose, {
    grumpy: ['p-grumpy', 1], point: ['p-point', 1], presents: ['p-presents', 1], snowmen: ['p-snowmen', 1], surprised: ['p-surprised', 1], shy: ['p-shy', 1],
    drip: ['p-drip', 1], hat: ['p-hat', 1], pdance: ['p-dance', 1], shiver: ['p-shiver', 1], flag: ['p-flag', 1], pthrow: ['p-throw', 1], wink: ['p-wink', 1],
    pstamp: ['p-stamp', 1], wet: ['p-wet', 1], jumperopen: ['p-jumperopen', 1], beg: ['p-shiver', 1], cry: ['p-shiver', 1]
  });

  /* ----- talking ----- */
  async function say(text, who) {
    if (!text) return; const S = st, my = ++S.sayN, b = who === 'santa' ? S.sbub : S.bub;
    S.bub.classList.remove('on'); S.sbub.classList.remove('on');
    b.textContent = text; void b.offsetWidth; b.classList.add('on'); mixAll('low');
    await ChunkVoice.say(who || 'frost', text);
    if (st !== S) return NEVER; if (my !== S.sayN) return; mixAll(S.qOpen ? 'soft' : 'full');
    c.later(() => { if (my === S.sayN) b.classList.remove('on'); }, 1300);
  }
  const santa = t => say(t, 'santa');
  const hush = () => { st.sayN++; st.bub.classList.remove('on'); st.sbub.classList.remove('on'); ChunkVoice.stop(); mixAll(st.qOpen ? 'soft' : 'full'); };
  const label = t => { const S = st; st.sayN++; return ChunkVoice.say('narrator', t).then(() => (st === S ? undefined : NEVER)); };
  function mixAll(k) { BossAudio.mix(k); XPAudio.mix(k); }
  function msg(t) { st.msg.textContent = t || ''; st.msg.classList.toggle('on', !!t); }
  function big(t, cls) { const e = h('div', { class: 'bb-big xp-bigw ' + (cls || '') }, t); st.scene.append(e); c.later(() => e.remove(), 1500); }

  /* ----- Mr Frost and the hero ----- */
  function pose(k, move) {
    const p = st.poses[k] || st.poses.grumpy, im = st.bossImg; st.poseK = k;
    if (im.dataset.k !== k) { im.src = src(p[0]); im.dataset.k = k; im.style.height = p[1] * 100 + '%'; im.classList.toggle('flip', FLIP.has(k)); }
    st.bossEl.className = 'bb-boss xp-boss'; steam(0); if (st.hold) { st.hold.remove(); st.hold = null; }
    if (move) { void st.bossEl.offsetWidth; st.bossEl.classList.add(move); }
  }
  function steam(n) {
    if (!st.steamEl) { st.steamEl = h('div', { class: 'bb-steam' }, [0, 1, 2, 3].map(i => h('img', { src: src('steam'), alt: '', draggable: 'false', style: '--i:' + i }))); st.bossEl.append(st.steamEl); }
    st.steamEl.dataset.n = n;
  }
  function hero(k, move) {
    st.heroImg.src = src('h-' + k); st.heroEl.className = 'xp-hero' + (move ? ' ' + move : '');
  }
  function idle() {
    const a = Math.min(2, st.anger);
    if (!a || st.shield) pose(st.shield ? 'hide' : st.p3 ? 'shiver' : st.p2 ? 'annoyed' : ['grumpy', 'point', 'laugh'][st.n % 3], 'idle');
    else pose((a === 1 ? 'cross' : 'red') + (1 + st.n % 2), a === 1 ? 'idle' : 'fume');
    steam(a); hero('ready', 'idle');
  }

  /* ----- meters: his icy heart (warms up), the angry thermometer, the super star ----- */
  function draw() {
    const w = 1 - Math.max(0, st.hp) / HP; st.warm.style.width = (w * 100).toFixed(1) + '%';
    st.heartIc.src = src(w >= 1 ? 'heart-warm' : w >= .5 ? 'heart-crack' : 'heart-ice');
    const tk = 'therm-' + Math.min(RAGE, st.anger); if (st.thermo.dataset.k !== tk) { st.thermo.src = src(tk); st.thermo.dataset.k = tk; st.thermo.classList.remove('pop'); void st.thermo.offsetWidth; st.thermo.classList.add('pop'); } st.thermoBox.dataset.n = st.anger;
    st.starFill.style.setProperty('--f', Math.min(1, st.charge / CHARGE).toFixed(3)); st.starBox.classList.toggle('full', st.charge >= CHARGE);
  }
  function burst(x, y, n, own) {
    const cols = own || ['#ffd23f', '#ffffff', '#ff8c1a', '#4cc9f0'], box = h('div', { class: 'bb-burst' + (own ? ' wet' : ''), style: 'left:' + x + '%;top:' + y + '%' });
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .4, d = 2.2 + Math.random() * 2.4; box.append(h('i', { style: 'background:' + cols[i % cols.length] + ';--x:calc(var(--su)*' + (Math.cos(a) * d).toFixed(2) + ');--y:calc(var(--su)*' + (Math.sin(a) * d).toFixed(2) + ')' })); }
    st.scene.append(box); c.later(() => box.remove(), 800);
  }
  /** A hit warms his heart. In the battle it never warms it all the way: the last bit is the final hit after the game in the room. */
  function damage(d, strong, final) {
    const lim = final ? 0 : FLOOR, real = Math.max(0, Math.min(d, st.hp - lim)); st.hp -= real; draw(); burst(BX, BY, strong ? 22 : 12);
    if (real) { const e = h('div', { class: 'bb-num xp-num' + (strong ? ' big' : '') }, '+' + real); e.style.right = 3 + Math.random() * 4 + '%'; st.scene.append(e); c.later(() => e.remove(), 1300); }
    st.scene.classList.remove('shake', 'shake2'); void st.scene.offsetWidth; st.scene.classList.add(strong ? 'shake2' : 'shake');
  }

  /* ----- things that fly (as in Boss battle, but most attacks start from the hero's hand) ----- */
  function flyer(k, size, cls) { const e = h('div', { class: 'bb-fly ' + (cls || ''), style: '--s:' + size }, img(k)); st.scene.append(e); return e; }
  function path(e, pts, ms, o) {
    o = o || {}; const W = st.scene.clientWidth, H = st.scene.clientHeight, N = 14, fr = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(t)), f = t - a, p = pts[a], q = pts[a + 1], m = j => (p[j] === undefined ? (j === 2 ? 1 : 0) : p[j]) * (1 - f) + (q[j] === undefined ? (j === 2 ? 1 : 0) : q[j]) * f;
      fr.push({ transform: 'translate(' + (m(0) * W / 100).toFixed(1) + 'px,' + ((m(1) - (o.arc || 0) * 4 * (i / N) * (1 - i / N)) * H / 100).toFixed(1) + 'px) translate(-50%,-50%) scale(' + (m(2) * (o.flip ? -1 : 1)).toFixed(3) + ',' + m(2).toFixed(3) + ') rotate(' + m(3).toFixed(0) + 'deg)' });
    }
    if (e.animate) e.animate(fr, { duration: ms, easing: o.ease || 'linear', fill: 'forwards' }); else e.style.transform = fr[N].transform;
    if (!o.keep) c.later(() => e.remove(), ms + 20);
    return wait(ms);
  }
  const HAND = [HX + 3, 60];
  async function launch(a, slow) {
    const z = slow ? 2.3 : 1, S = st; BossAudio.play('throw', 1.6);
    const fromHero = ['lob', 'slide', 'ring', 'plop', 'tickle', 'wrap', 'grow', 'shower'].includes(a.fx);
    if (fromHero) { hero('throw', 'throw'); c.later(() => st === S && hero('ready', 'idle'), 650); }
    if (slow) S.world.classList.add('zoom');
    if (a.fx === 'lob') await path(flyer(a.pic, 2.4), [[HAND[0], HAND[1], .7, 0], [BX, 36, 1.15, a.spin === 0 ? 0 : a.spin ? 380 : 720]], 620 * z, { arc: 22 });
    else if (a.fx === 'slide') await path(flyer(a.pic, 1.9), [[HX, FL, 1, -8], [BX, FL - 2, 1, 0]], 600 * z, { ease: 'ease-out' });
    else if (a.fx === 'ring') {
      const e = flyer(a.pic, 3); await path(e, [[HAND[0], HAND[1], .6], [BX - 14, 30, 1.15]], 480 * z, { arc: 12, keep: true });
      path(e, [[BX - 14, 30, 1.15, -18], [BX - 14, 30, 1.15, 18], [BX - 14, 30, 1.15, -18], [BX - 14, 30, 1.15, 18], [BX - 14, 30, 1.15, 0]], 1100);
    } else if (a.fx === 'swarm') {
      const e = flyer(a.pic, 4); await path(e, [[-12, 30], [BX - 4, 30]], 720 * z, { keep: true });
      path(e, [[BX - 4, 30], [112, 12]], 420, { keep: true }).then(() => path(e, [[112, 34], [BX, 34], [30, 10], [-14, 4]], 1100, { flip: true }));
    } else if (a.fx === 'run') {
      const y = a.y || 78, e = flyer(a.pic, a.sz || 5.4, 'gallop'); await path(e, [[-18, y], [BX - 8, y]], 820 * z, { keep: true }); path(e, [[BX - 8, y], [125, y]], 480);
    } else if (a.fx === 'walk') {
      await path(flyer(a.pic, a.sz, 'gallop'), [[-18, a.y], [BX - 6, a.y]], 1000 * z);
    } else if (a.fx === 'plop') {
      await path(flyer(a.pic, a.sz || 3), [[HAND[0], HAND[1], .6, 0], [64, 6, 1, 0], [BX, 4, 1.1, 0], [BX, 27, 1.1, 0]], 760 * z);
    } else if (a.fx === 'tickle') {
      const e = flyer(a.pic, 3); await path(e, [[HAND[0], HAND[1], .7, 0], [BX - 7, 56, 1.1, 20]], 440 * z, { arc: 10, keep: true });
      await path(e, [[BX - 7, 56, 1.1, 20], [BX - 3, 60, 1.1, -25], [BX - 7, 64, 1.1, 20], [BX - 2, 56, 1.1, -25], [BX - 6, 60, 1.1, 10]], 620 * z);
    } else if (a.fx === 'wrap') {
      const e = flyer(a.pic, 3.2); await path(e, [[HAND[0], HAND[1], .6, 0], [BX - 10, 40, 1, 180]], 420 * z, { arc: 10, keep: true });
      await path(e, [[BX - 10, 36, 1, 180], [BX + 10, 44, .8, 300], [BX - 10, 52, 1.1, 420], [BX + 10, 60, .8, 540], [BX - 8, 66, 1.1, 660], [BX, 60, 1, 720]], 760 * z);
    } else if (a.fx === 'grow') {
      await path(flyer(a.pic, 5), [[HAND[0], HAND[1], .2, 0], [64, 50, .7, -8], [BX - 3, 48, 1.25, 4]], 1000 * z, { ease: 'ease-in' });
    } else if (a.fx === 'shower') {
      for (let i = 0; i < 5; i++) c.later(() => st === S && path(flyer(a.pic, 1.9), [[HAND[0], HAND[1], .7, 0], [BX + (i % 3 - 1) * 5, 30 + i * 8, 1, 300 + i * 60]], 520 * z, { arc: 18 }), i * 110);
      await wait(560 * z);
    } else if (a.fx === 'sneeze') {
      const y = a.y || 64, e = flyer(a.pic, a.sz); await path(e, [[-22, y], [27, y]], 560 * z, { keep: true, ease: 'ease-out' });
      if (!a.air) await path(e, [[27, y, 1, 0], [24, y, 1.04, -7], [23, y, 1.06, -9]], 420 * z, { keep: true });
      path(e, [[27, y, 1.05, 4], [26, y, 1.05, -2], [27, y, 1.05, 4], [26, y, 1.05, -2], [27, y, 1, 0]], 800, { keep: true }).then(() => path(e, [[27, y], [-26, y]], 480));
      for (let i = 0; i < 7; i++) c.later(() => { if (st !== S) return; if (a.air) path(flyer('steam', 1.5), [[42, y - 6, .4, 0], [BX, 34 + i % 3 * 12, 1.1, 60]], 420); else burst(44 + i * 4, y - 8 + i % 3 * 3, 8, a.col); }, i * 70);
      await wait(a.air ? 620 * z : 420 * z);
    } else if (a.fx === 'flyby') {
      path(flyer(a.pic, 4.6), [[-18, 48, .9, -4], [40, 36, 1, 0], [BX, 33, 1, 0], [122, 22, .9, -10]], 1700 * z);
      for (let i = 0; i < 6; i++) c.later(() => st === S && path(flyer(a.shot, 1.5), [[BX - 16 + i * 4, 40, .8, 0], [BX - 7 + i * 3, 62 + i % 2 * 12, 1.1, i % 2 ? 200 : -200]], 420, { ease: 'ease-in' }), (700 + i * 95) * z);
      await wait(1180 * z);
    } else {
      const e = flyer(a.pic, 5.4); await path(e, [[BX, -30], [BX, 48]], 480 * z, { keep: true, ease: 'ease-in' });
      path(e, [[BX, 48], [BX + 6, 30, 1, 25], [118, 60, 1, 160]], 800);
    }
    if (st === S && slow) c.later(() => S.world.classList.remove('zoom'), 700);
  }

  /* ----- choose an attack: three big cards, plus the shiny Super star card when the star is full ----- */
  const KIND = { safe: ['#22b455', '2'], strong: ['#ef4444', '3'], lucky: ['#8b45d6', '1–5'] };
  function draw1(k, all) {
    const bag = st.bag[k] = st.bag[k] || [];
    if (!bag.length) { const l = shuffle(all.slice()); l.sort((a, b) => st.used.includes(a.id) - st.used.includes(b.id)); bag.push(...l); }
    return bag.shift();
  }
  function deal() { st.hand = ['safe', 'strong', 'lucky'].map(k => Object.assign({ kind: k }, draw1(k, F().attacks[k]))); }
  /** Shrink each attack card's name until it fits its box (Mark, 14 Dec: long names spilled out or hid behind the number). */
  function fitTitles() {
    if (!st || !st.cards) return;
    st.cards.querySelectorAll('.xp-card b').forEach(b => {
      let s = .42; b.style.fontSize = '';
      for (let i = 0; i < 14 && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1); i++) { s -= .02; b.style.fontSize = 'calc(var(--su)*' + s.toFixed(2) + ')'; }
    });
  }
  function choose() {
    return new Promise(res => {
      msg('Choose your attack!'); let done = false;
      const go = (a, el) => {
        if (done) return; done = true; c.sfx('select'); hush();
        [...st.cards.children].forEach(x => x.classList.add(x === el ? 'go' : 'bye'));
        c.later(() => { st.cards.replaceChildren(); msg(''); res(a); }, 380);
      };
      const list = st.hand.slice(); if (st.charge >= CHARGE) list.push({ kind: 'super', name: 'Super star!', pic: 'star' });
      st.cards.replaceChildren(...list.map((a, i) => {
        const el = h('button', { class: 'xp-card k-' + a.kind, style: '--i:' + i + (KIND[a.kind] ? ';--kc:' + KIND[a.kind][0] : ''), onclick: () => go(a, el) },
          h('b', null, a.name), img(a.pic), KIND[a.kind] ? h('span', { class: 'xp-hit' }, KIND[a.kind][1]) : h('span', { class: 'xp-hit gold' }, '★'));
        return el;
      }));
      fitTitles(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitles);
      draw();
    });
  }

  /* ----- the flashcard, played as a little picture game (Mark, 14 Dec): What's this? / Quick flash / Speed race / Blurry picture / Shadow.
     Safe attacks get an easier game, Strong ones a harder one, Lucky any. Big Wrong (left) and Right (right), Show the word in the middle. ----- */
  const QG = { pic: 'What\'s this?', flash: 'Quick flash!', speed: 'Speed race!', blur: 'Blurry picture!', shadow: 'Shadow!' };
  const QG_KIND = { safe: ['pic', 'flash', 'speed'], strong: ['blur', 'shadow', 'speed', 'flash'], lucky: ['pic', 'flash', 'speed', 'blur', 'shadow'] };
  function qGame(a) {
    const on = [].concat(c.g.cards || Object.keys(QG)).filter(k => QG[k]); if (!on.length) return 'pic';
    let list = (QG_KIND[a && a.kind] || on).filter(k => on.includes(k)); if (!list.length) list = on;
    if (list.length > 1) list = list.filter(k => k !== st.lastQ); return (st.lastQ = pick(list));
  }
  /** A black shadow of the picture: the flashcards are JPEGs on white, so the white is made see-through first. */
  function shadowOf(it) {
    const cv = h('canvas', { class: 'xp-shadow' }), im = new Image();
    im.onload = () => { const W = cv.width = im.naturalWidth, H = cv.height = im.naturalHeight, x = cv.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H), p = d.data;
      // only the white joined to the edges is background (white inside the picture, like Santa's beard, stays part of the shadow)
      const N = W * H, bg = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
      const white = j => Math.min(p[j * 4], p[j * 4 + 1], p[j * 4 + 2]) > 232;
      const push = j => { if (!bg[j] && white(j)) { bg[j] = 1; q[qt++] = j; } };
      for (let X = 0; X < W; X++) { push(X); push((H - 1) * W + X); } for (let Y = 0; Y < H; Y++) { push(Y * W); push(Y * W + W - 1); }
      while (qh < qt) { const j = q[qh++], X = j % W; if (X > 0) push(j - 1); if (X < W - 1) push(j + 1); if (j >= W) push(j - W); if (j < N - W) push(j + W); }
      for (let j = 0; j < N; j++) { const i = j * 4; p[i] = 30; p[i + 1] = 38; p[i + 2] = 72; p[i + 3] = bg[j] ? 0 : 255; } x.putImageData(d, 0, 0); };
    im.src = it.image || it.img || ''; return cv;
  }
  function ask(a, o) {
    o = o || {}; const S = st; S.qOpen = true; mixAll('soft'); c.sfx('open');
    return new Promise(res => {
      const it = o.item || S.deck.pop(); S.seen++;
      const g = hasPic(it) ? qGame(a) : 'pic', picEl = hasPic(it) ? pic(it, 'pfill') : h('div', { class: 'q-word' }, c.word(it));
      const box = h('div', { class: 'xp-qpic g-' + g }, picEl), word = h('div', { class: 'xp-word' }, c.word(it));
      let shadow = null, revealed = false;
      const reveal = () => { if (revealed) return; revealed = true; box.classList.add('reveal'); if (shadow) shadow.remove(); const p = box.querySelector('.pfill'); if (p) p.style.filter = ''; };
      const run = () => {   // start (or play again) the game's moving part
        box.classList.remove('go', 'hide'); void box.offsetWidth;
        if (g === 'flash') { box.classList.add('go'); c.sfx('swish'); c.later(() => { if (!revealed && S.q === card) box.classList.add('hide'); }, 550); }
        else if (g === 'speed') { box.classList.add('go'); c.sfx('swish'); }
        else if (g === 'blur') { setBlur(); tick(); }
      };
      // Blurry picture: gets clearer by itself, one step every 3 seconds; the "Clearer!" button jumps a step now (Mark, 14 Dec)
      const BLUR = [.55, .4, .28, .18, .1, .04]; let bl = 0, bt = 0;
      const setBlur = () => { const p = box.querySelector('.pfill'); if (p) p.style.filter = 'blur(calc(var(--su)*' + BLUR[bl] + '))'; };
      const tick = () => { const my = ++bt; c.later(() => { if (my !== bt || revealed || S.q !== card) return; if (bl < BLUR.length - 1) { bl++; setBlur(); tick(); } }, 3000); };
      const clearer = () => { if (revealed) return; if (bl < BLUR.length - 1) { bl++; setBlur(); c.sfx('select'); tick(); } else reveal(); };
      if (g === 'shadow') { shadow = shadowOf(it); box.append(shadow); }
      const close = v => { if (S.q !== card) return; Speech.stop(); card.remove(); S.q = null; S.qOpen = false; mixAll('full'); c.record(it, v); res(v); };
      const again = g === 'flash' || g === 'speed' ? h('button', { class: 'xp-again', onclick: () => { if (!revealed) run(); } }, 'Again')
        : g === 'blur' ? h('button', { class: 'xp-again', onclick: clearer }, 'Clearer!') : null;
      const card = h('div', { class: 'xp-q' },
        h('div', { class: 'xp-qhead' }, a && a.pic ? img(a.pic) : null, h('span', null, o.title || QG[g]), h('em', null, S.seen + ' / ' + S.total)),
        box, word,
        h('div', { class: 'xp-qfoot' },
          h('button', { class: 'xp-no', onclick: () => close(false) }, 'Wrong'),
          h('div', { class: 'xp-qmid' }, again, h('button', { class: 'xp-show', onclick: () => { reveal(); word.classList.add('on'); c.say(it); } }, 'Show the word')),
          h('button', { class: 'xp-yes', onclick: () => close(true) }, o.yes || 'Right!')));
      S.q = card; S.area.append(card); c.later(run, 350);
    });
  }

  /* ----- right: hit him ----- */
  function spin() {
    return new Promise(res => {
      let n = 1 + rnd(5), on = true; const num = h('b', null, n), box = h('div', { class: 'bb-spin xp-spin' }, num); st.scene.append(box); msg('Shout "Stop!"');
      const stop = () => { if (!on) return; on = false; st.foot.replaceChildren(); msg(''); box.classList.add('stop'); c.sfx('reelstop'); c.later(() => { box.remove(); res(n); }, 900); };
      const step = () => { if (!on) return; n = n % 5 + 1; num.textContent = n; c.sfx('wtick'); c.later(step, 75); }; step(); if (+c.g.limit) c.later(stop, 4000);
      st.foot.replaceChildren(btn('Stop!', stop, 'pri xp-bigbtn'));
    });
  }
  async function strike(a) {
    if (!st.used.includes(a.id)) st.used.push(a.id);
    let d = a.kind === 'safe' ? 2 : a.kind === 'strong' ? 3 : await spin();
    const sup = Math.random() < 1 / 6; if (sup) d *= 2;
    const sh = st.shield; if (sh) d = Math.max(1, Math.floor(d / 2));
    await launch(a);
    BossAudio.play(sh ? F().breakSnd : a.snd);
    st.shield = false; pose(sh ? 'shock' : a.pose, 'hurt'); damage(d, sup || d >= 4); hero('cheer', 'cheer');
    if (sup) { await wait(350); big('Super hit!', 'gold'); BossAudio.play('super', 1.3); label('Super hit!'); await wait(900); }
    // the funny reaction stays on screen while he talks, and 1.6 seconds after (Mark: "let the reactions stay longer")
    const p = say(sh ? F().lines.broke : turnAbout(a.say)); await Promise.race([p.then(() => wait(1600)), wait(6500)]);
  }
  const turnAbout = list => { const k = list[0]; st.said[k] = (st.said[k] || 0) + 1; return list[(st.said[k] - 1) % list.length]; };

  /* ----- his anger, and how he fights back at the hero ----- */
  async function anger(n) { st.anger = Math.min(RAGE, st.anger + (n || 1)); draw(); if (st.anger >= RAGE) return attack(); BossAudio.play('steam1', 1.6); }
  async function attack() {
    const S = st, hid = S.shield; S.anger = RAGE; draw(); S.boils++; hush(); BossAudio.play('steam2', 1.7);
    pose(S.boils % 2 ? 'mad1' : 'mad2', 'rage'); steam(3); hero('worried', 'idle'); S.scene.classList.remove('shake'); void S.scene.offsetWidth; S.scene.classList.add('shake');
    big('Look out!', 'gold'); if (S.boils === 1) await label('Look out! He\'s angry!'); else await wait(1200);
    await fightBack(false); if (S.p3) await fightBack(true);
    S.anger = 0; S.shield = hid; draw(); pose('cool', 'sway'); BossAudio.play('cool', 1.6); await Promise.race([say(F().lines.cool), wait(3700)]);
  }
  const ARROW = up => { const d = h('i', { class: 'bb-arrow' }); d.innerHTML = '<svg viewBox="0 0 40 40"><path d="' + (up ? 'M20 4l15 17h-9v15H14V21H5z' : 'M20 36L5 19h9V4h12v15h9z') + '"/></svg>'; return d; };
  const MESSY = ['s-sprouts', 's-turkey'];
  async function fightBack(again) {
    const w = draw1('throws', F().throws), H = st.bossEl.clientHeight, o = F().hold; pose('wind', 'windup'); steam(2);
    st.hold = h('img', { class: 'bb-hold', src: src(w.pic), alt: '', draggable: 'false', style: 'left:' + -o[0] * H + 'px;bottom:' + o[1] * 100 + '%;height:' + o[2] * 100 + '%' }); st.bossEl.append(st.hold);
    const talk = say(again ? F().lines.again : w.say); await Promise.race([talk, wait(again ? 1100 : 1500)]);
    msg('Duck or jump?');
    const ch = await new Promise(r => { st.cards.replaceChildren(...['duck', 'jump'].map(k => h('button', { class: 'bb-dodge xp-dodge ' + k, onclick: () => { st.cards.replaceChildren(); r(k); } }, ARROW(k === 'jump'), k === 'duck' ? 'Duck!' : 'Jump!'))); });
    hush(); msg(''); big(ch === 'duck' ? 'Duck!' : 'Jump!', 'gold'); label(ch === 'duck' ? 'Duck!' : 'Jump!'); await wait(1000);
    const low = Math.random() < .5, safe = (ch === 'jump') === low, y = low ? 86 : 62, e = flyer(w.pic, 2.6, 'front');
    pose('throw', 'lunge'); BossAudio.play('throw', 1.6);
    c.later(() => { if (st) hero(ch, ch); }, 240);   // the hero ducks or jumps just before it arrives
    await path(e, [[BX - 10, 42, .5, 0], [HX + 2, y, 1.1, -300]], 560, { keep: true, arc: low ? 0 : 6 });
    if (safe) {
      path(e, [[HX + 2, y, 1.1, -300], [-12, y + (low ? 2 : -6), 1.2, -480]], 380); BossAudio.play('dodge', 1.8); big('Missed!', 'gold');
      pose('annoyed', 'stamp'); await wait(500); hero('cheer', 'cheer'); c.sfx('boing');
      await path(flyer(w.pic, 2.4, 'front'), [[-10, low ? 80 : 20, 1.3, 0], [BX, 34, .8, 620]], 560, { arc: 14 });
      BossAudio.play('bonk', 1.8); pose('ears', 'hurt'); damage(1);
      await wait(250); await Promise.race([say(st.bonks++ % 2 ? F().lines.miss : F().lines.bonk), wait(3800)]);
    } else {
      BossAudio.play('squelch', 2); e.classList.add('splat'); burst(HX, y - 6, 18, ['#ffffff', '#dfefff', '#bcdcff']); e.remove();
      hero(MESSY.includes(w.pic) ? 'mud' : 'snow', 'hit'); big('Splat!', 'gold');
      await wait(400); pose('laugh', 'dance'); await Promise.race([say(F().lines.got), wait(3000)]); await wait(900);
    }
    hero('ready', 'idle'); await wait(200);
  }
  async function phases() {
    if (!st.p3 && st.hp <= HP / 3 + 2) { st.p2 = st.p3 = true; st.shield = false; BossAudio.music('snow-fast'); pose('shiver', 'shiver'); await wait(900); }
    else if (!st.p2 && st.hp <= HP * 2 / 3) { st.p2 = true; st.shield = true; pose('hide', 'pop'); c.sfx('boing'); await say(F().lines.hide); }
  }

  /* ----- the super star: everyone names three pictures in 12 seconds ----- */
  async function superMove() {
    st.charge = 0; draw(); XPAudio.play('sparkle', 1.4); BossAudio.play('charge', 1.5); big('Super star!', 'gold'); pose('surprised', 'shiver'); label('Super move!'); await wait(1500);
    const S = st, vis = S.pool.filter(hasPic), list = shuffle((vis.length >= 3 ? vis : S.pool).slice()).slice(0, 3), SECS = +c.g.limit || 0;
    const hits = await new Promise(res => {
      let i = -1, n = 0, on = false, over = false; const bar = h('i'), pips = h('div', { class: 'gm-pips' }, list.map(() => h('i'))), view = h('div', { class: 'bb-sview' }), foot = h('div', { class: 'xp-qfoot' });
      const card = h('div', { class: 'xp-q xp-super' }, h('div', { class: 'bb-stop-row' }, pips, h('div', { class: 'bb-clock' + (SECS ? '' : ' none') }, bar)), view, foot); S.area.append(card); S.qOpen = true; mixAll('soft');
      const end = () => { if (over) return; over = true; S.qOpen = false; view.replaceChildren(h('div', { class: 'bb-sres' }, n + ' / ' + list.length)); foot.replaceChildren(); c.sfx(n ? 'fanfare' : 'aww'); c.later(() => { card.remove(); mixAll('full'); res(n); }, 1000); };
      const show = () => { if (++i >= list.length) return end(); const it = list[i]; on = true; view.replaceChildren(hasPic(it) ? pic(it, 'pfill') : h('div', { class: 'q-word' }, c.word(it))); c.sfx('swish'); };
      const mark = ok => { if (!on || over) return; on = false; if (ok) { n++; pips.children[i].classList.add('on'); c.sfx('correct'); } else c.sfx('back'); show(); };
      view.append(h('div', { class: 'bb-sgate' }, h('b', null, 'Super star!'), h('p', null, SECS ? 'Everyone! Say three words in ' + SECS + ' seconds.' : 'Everyone! Say three words!')));
      foot.append(h('button', { class: 'xp-yes', onclick: () => {
        foot.replaceChildren(h('button', { class: 'xp-no', onclick: () => mark(false) }, 'Skip'), h('button', { class: 'xp-yes', onclick: () => mark(true) }, 'Right!'));
        if (SECS) { bar.style.transition = 'width ' + SECS + 's linear'; requestAnimationFrame(() => { bar.style.width = '0%'; }); c.later(end, SECS * 1000); } show();
      } }, 'Go!'));
    });
    if (!hits) { pose('laugh', 'dance'); await wait(900); return draw(); }
    const all = shuffle(Object.values(F().attacks).flat().filter(a => a.fx === 'lob'));
    for (let i = 0; i < hits; i++) {
      const a = all[i % all.length]; hero('throw', 'throw'); await path(flyer(a.pic, 2.8), [[HAND[0], HAND[1], .7], [BX, 38, 1.2, 420]], 430, { arc: 18 });
      BossAudio.play(st.shield ? F().breakSnd : a.snd); st.shield = false; pose(i % 2 ? 'ears' : a.pose, 'hurt'); damage(2, true); await wait(380);
    }
    hero('cheer', 'cheer'); pose('dizzy', 'sway'); await Promise.race([say(F().lines.super), wait(3500)]); await wait(600);
  }

  /* ----- the battle: until every flashcard has come up once ----- */
  async function battle() {
    const S = st; await S.ready; if (st !== S) return; S.scene.classList.remove('wait');
    pose('grumpy', 'enter'); hero('ready', 'enter'); await wait(600); say('Bah humbug! I don\'t like Christmas! And I don\'t want you to like it either!');
    await new Promise(r => S.foot.replaceChildren(btn('Fight!', () => { S.foot.replaceChildren(); c.sfx('select'); r(); }, 'xp-start')));
    if (st !== S) return; hush();
    if (c.g.start === 'game') { S.deck = []; return physical(); }
    BossAudio.music('snow'); deal(); let first = true;
    while (st === S && S.deck.length) {
      idle(); if (first) label('Choose your attack!'); first = false;
      const a = await choose(); S.n++;
      if (a.kind === 'super') { await superMove(); await phases(); deal(); continue; }
      const ok = await ask(a);
      if (ok) { if (S.charge < CHARGE) S.charge++; draw(); if (S.charge >= CHARGE) { XPAudio.play('sparkle', 1.2); big('Super star ready!', 'gold'); } await strike(a); await phases(); await anger(); await phases(); }
      else { await attack(); await phases(); }
      deal();
    }
    if (st === S) physical();
  }

  /* ----- the game in the room ----- */
  function lineLoop(list) {
    const S = st, my = ++S.loopN; let i = 0;
    const next = () => { if (st !== S || S.loopN !== my) return; const [who, t, ps] = list[i++ % list.length]; if (who === 'santa') { if (!S.scene.classList.contains('xp-cups')) santaPose(ps); santa(t); } else { pose(ps, 'idle'); say(t); } c.later(next, 11000 + rnd(5000)); };
    c.later(next, 7000);
  }
  const stopLines = () => { st.loopN++; };
  function santaPose(k, move) { st.santaImg.src = src('s-' + k); st.santaEl.className = 'xp-santa on' + (move ? ' ' + move : ''); }
  async function physical() {
    const S = st; S.phys = true; msg(''); S.cards.replaceChildren(); BossAudio.stopMusic(.8);
    pose('presents', 'pop'); await Promise.race([say('Hmph! You know all the Christmas words!'), wait(4000)]); await wait(300);
    return c.g.mode === 'cups' ? cupThrow() : cleanUp();
  }

  /* Snowball Clean Up (4–5s) */
  async function cleanUp() {
    const S = st; S.scene.classList.add('xp-clean');
    S.piles = [0, 1, 2].map(i => { const e = h('div', { class: 'xp-pile', style: '--i:' + i }, img('pile-full')); S.scene.append(e); return e; });
    hero('ready'); S.heroEl.classList.add('away');
    pose('presents', 'idle'); await Promise.race([say('Ha ha! I\'ve hidden all the presents under lots and lots of snowballs!'), wait(6000)]);
    santaPose('worried', 'enter'); await wait(500); await Promise.race([santa('Ho ho ho! Hello, children! Oh no, where are my presents?'), wait(6000)]);
    // Santa shows what a snowball vacuum looks like (the real one: cups taped together with ping-pong balls inside)
    santaPose('vacuum'); const vac = S.vac = h('div', { class: 'xp-vac' }, img('vacuum')); S.scene.append(vac);
    await Promise.race([santa('I\'ve left you some snowball vacuums in your classroom. Use them to clean up the snow and find the presents!'), wait(9000)]);
    await wait(1200); vac.classList.add('small'); santaPose('happy');
    XPAudio.music('xp-clean'); let shrink = 0;
    const melt = () => { if (st !== S || !S.cleaning) return; shrink = Math.min(.45, shrink + .05); S.piles.forEach(p => p.style.setProperty('--k', 1 - shrink)); if (shrink > .2) S.piles.forEach(p => p.firstChild.src = src('pile-half')); c.later(melt, 9000); };
    S.cleaning = true; c.later(melt, 9000);
    lineLoop([['santa', 'Come on, keep going!', 'cheer'], ['frost', 'Oh no! Stop that!', 'surprised'], ['santa', 'Wow! Super cleaning!', 'happy'], ['frost', 'Hey! Put those snowballs back!', 'pstamp'],
      ['santa', 'You can do this, kids!', 'cheer'], ['frost', 'Grrr! Not my snowballs!', 'pstamp'], ['santa', 'Ho ho ho! Look at all that snow go!', 'happy'], ['frost', 'Stop cleaning! Stop it!', 'shiver'], ['santa', 'Don\'t give up! I believe in you!', 'happy']]);
    await new Promise(done => {
      const more = async () => {
        if (S.busy) return; S.busy = true; hush(); pose('pthrow', 'lunge'); XPAudio.play('snowwhoosh', 1.5);
        for (let i = 0; i < 5; i++) c.later(() => st === S && path(flyer('s-snowball', 1.6), [[BX - 8, 40, .6], [24 + (i % 3) * 18, 80, 1, 300]], 620, { arc: 18 }), i * 120);
        await wait(700); shrink = Math.max(0, shrink - .15); S.piles.forEach(p => { p.style.setProperty('--k', 1 - shrink); if (shrink <= .2) p.firstChild.src = src('pile-full'); p.classList.remove('grow'); void p.offsetWidth; p.classList.add('grow'); });
        await Promise.race([say(pick(['We need more snow!', 'More snow! More snow! Ha ha!'])), wait(4000)]); pose('point', 'idle'); S.busy = false;
      };
      S.foot.replaceChildren(btn('More snow!', more, 'xp-more'), btn('Done!', () => { S.foot.replaceChildren(); done(); }, 'xp-done'));
    });
    S.cleaning = false; stopLines(); hush(); msg(''); XPAudio.mix('low');
    S.piles.forEach((p, i) => { p.style.setProperty('--k', .8); p.firstChild.src = src('pile-present'); c.later(() => c.sfx('select'), i * 200); });
    pose('surprised', 'hurt'); santaPose('happy');
    S.sack = h('div', { class: 'xp-sack' }, img('sack-empty')); S.scene.append(S.sack);
    await Promise.race([santa('How many presents did you find?'), wait(4000)]);
    const n = await new Promise(r => S.foot.replaceChildren(...[1, 2, 3, 4, 5, 6].map(k => btn(String(k), () => { S.foot.replaceChildren(); r(k); }, 'xp-numbtn'))));
    const GIFTS = ['gift-red', 'gift-blue', 'gift-green'], NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
    for (let i = 0; i < n; i++) {
      const g = flyer(GIFTS[i % 3], 2.2, 'front'); XPAudio.play('catch', 1.4); label(NUM[i]); big(String(i + 1), 'gold');
      await path(g, [[24 + (i % 3) * 18, 78, .6, 0], [18, 70, 1, 0]], 700, { arc: 26 }); burst(18, 72, 10);
      if (i === n - 1) S.sack.firstChild.src = src('sack-full'); S.sack.classList.remove('bump'); void S.sack.offsetWidth; S.sack.classList.add('bump'); await wait(450);
    }
    S.piles.forEach(p => p.remove()); santaPose('cheer', 'cheer'); XPAudio.play('kidscheer', 1.2);
    await Promise.race([santa('Ho ho ho! Thank you, children! Now, let\'s warm up Mr Frost\'s heart!'), wait(7000)]);
    S.sack.classList.add('bye');
    return finalHit();
  }

  /* Cup Throw (5–6s): three rounds, the canyon gets wider */
  async function cupThrow() {
    const S = st; S.total = 0; S.scene.classList.add('xp-cups');
    const canyon = h('div', { class: 'xp-canyon' }, img('canyon1')); S.scene.append(canyon);
    const count = h('div', { class: 'xp-count' }, img('gift-red'), h('b', null, '0')), countN = count.lastChild; S.scene.append(count);
    await Promise.race([say('Ha ha! The presents can\'t get over my icy canyon!'), wait(5000)]);
    await Promise.race([santa('Listen, kids, I need your help! Blow into your present cups and throw them over the canyon to me!'), wait(9000)]);
    const GIFTS = ['gift-red', 'gift-blue', 'gift-green'];
    for (let r = 1; r <= 3 && st === S; r++) {
      if (r > 1) {
        hush(); XPAudio.mix('low'); XPAudio.play('rumble', 1.6); S.scene.classList.remove('shake2'); void S.scene.offsetWidth; S.scene.classList.add('shake2');
        await Promise.race([say(r === 2 ? 'Right! I\'ll make the canyon even bigger!' : 'Even bigger! And here come my snowmen!'), wait(5000)]);
        const next = img('canyon' + r, 'in'); canyon.append(next); c.later(() => { if (canyon.children.length > 1) canyon.firstChild.remove(); }, 900);
        await wait(700); await Promise.race([santa('Oh dear! The canyon is getting bigger!'), wait(4500)]);
        await new Promise(go => S.foot.replaceChildren(btn('Ready!', () => { S.foot.replaceChildren(); go(); }, 'xp-done')));
        await label(r === 2 ? 'Round two!' : 'Round three!');
      }
      await Promise.race([santa('Ready? Throw!'), wait(2500)]); XPAudio.music('xp-cups'); XPAudio.mix('full'); msg('');
      lineLoop([['santa', 'That\'s it, throw harder!', 'cheer'], ['frost', 'Oh no! Stop that!', 'surprised'], ['santa', 'Come on, keep going!', 'happy'], ['frost', r === 3 ? 'My canyon is too big for you! Ha ha!' : 'Oh no! The presents are getting to Santa!', 'point'],
        ['santa', 'You can do this, kids!', 'cheer'], ['santa', 'Don\'t give up! I believe in you!', 'happy']]);
      let caught = 0;
      await new Promise(done => {
        const plus = () => {
          S.total++; caught++; countN.textContent = S.total; count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
          const g = flyer(GIFTS[S.total % 3], 2.1, 'front'); XPAudio.play('catch', 1.3);
          path(g, [[10, 96, .7, 0], [81, 52, 1, 360]], 760, { arc: 34 }).then(() => st === S && burst(81, 52, 10));
          if (caught === 1 || caught % 4 === 0) c.later(() => { if (st === S && !S.sayBusy) santa('Ho ho ho! I caught one!'); }, 800);
        };
        const minus = () => { if (!S.total) return; S.total--; caught = Math.max(0, caught - 1); countN.textContent = S.total; c.sfx('back'); };
        S.foot.replaceChildren(btn('−1', minus, 'xp-minus'), btn('Round done', () => { S.foot.replaceChildren(); done(); }, 'xp-more'), btn('+1 present', plus, 'xp-done xp-plus'));
      });
      stopLines(); XPAudio.mix('low');
    }
    hush(); XPAudio.play('kidscheer', 1.2); big(S.total + ' presents!', 'gold');
    await Promise.race([santa('Wow! Look at all these presents!'), wait(4000)]);
    await Promise.race([santa('Ho ho ho! Thank you, children! Now, let\'s warm up Mr Frost\'s heart!'), wait(7000)]);
    canyon.classList.add('bye'); count.classList.add('bye'); c.later(() => { canyon.remove(); }, 700);
    return finalHit();
  }

  /* ----- the final hit and The Thaw (about 10 seconds; Skip goes straight to the party) ----- */
  async function finalHit() {
    const S = st; if (S.vac) { S.vac.remove(); S.vac = null; } S.scene.classList.remove('xp-clean', 'xp-cups'); XPAudio.stopMusic(.6); msg(''); S.anger = 0; draw();
    pose('surprised', 'idle'); hero('ready', 'enter'); S.heroEl.classList.remove('away'); santaPose('cheer', 'enter'); S.santaEl.classList.add('side'); await wait(700);
    big('Super star!', 'gold'); await new Promise(r => S.foot.replaceChildren(btn('Warm his heart!', () => { S.foot.replaceChildren(); r(); }, 'xp-start')));
    S.foot.replaceChildren(btn('Skip', () => { S.skip = true; S.foot.replaceChildren(); party(); }, 'sm xp-skip'));
    const T = () => st === S && !S.skip;
    XPAudio.play('sparkle', 1.5); hero('throw', 'throw'); S.world.classList.add('zoom');
    await path(flyer('star', 3.4, 'front'), [[HAND[0], HAND[1], .5, 0], [BX, 44, 1.6, 720]], 1700, { arc: 14 }); if (!T()) return;
    S.world.classList.remove('zoom'); S.charge = 0; damage(S.hp, true, true); const flash = h('div', { class: 'xp-flash' }); S.scene.append(flash); BossAudio.stopMusic(.2);
    pose('drip', 'hurt'); hero('cheer', 'cheer'); await wait(900); if (!T()) return;
    // the heart flies from the bar to his chest, cracks, shatters, and a warm heart beats
    const ht = h('div', { class: 'xp-bigheart' }, img('heart-ice')); S.scene.append(ht); await wait(1000); if (!T()) return;
    XPAudio.play('icecrack', 1.6); ht.firstChild.src = src('heart-crack'); ht.classList.add('crack'); await wait(1100); if (!T()) return;
    burst(50, 48, 30, ['#cfe9ff', '#ffffff', '#9fd0ff', '#e8f6ff']); burst(50, 48, 20, ['#cfe9ff', '#ffffff']);
    ht.firstChild.src = src('heart-warm'); ht.classList.remove('crack'); ht.classList.add('warm'); XPAudio.play('heartbeat', 1.6); XPAudio.music('xp-thaw');
    S.scene.classList.add('golden'); await wait(1500); if (!T()) return;
    ht.classList.add('bye'); pose('shy', 'idle'); await Promise.race([say('My heart feels... warm. Maybe Christmas is... fun!'), wait(7000)]); if (!T()) return;
    // the hero runs over and pops the Christmas jumper on him
    hero('jumper', 'run'); await wait(1000); if (!T()) return;
    S.heroEl.classList.add('gone'); S.bossEl.classList.add('gone'); const pull = h('div', { class: 'xp-pull' }, img('x-pullover')); S.scene.append(pull);
    BossAudio.play('jumper', 1.4); await wait(1500); if (!T()) return;
    pull.remove(); S.bossEl.classList.remove('gone'); pose('jumperopen', 'dance'); S.heroEl.classList.remove('gone'); hero('cheer', 'cheer'); XPAudio.play('kidscheer', 1.4); burst(BX, 40, 30); burst(HX, 50, 20);
    await wait(2200); if (!T()) return;
    party();
  }

  /* ----- the party card: the old end card with his warm heart, and everyone says Merry Christmas ----- */
  function party() {
    const S = st; if (S.partyEl) S.partyEl.remove(); if (S.fw) S.fw(); S.foot.replaceChildren(); hush(); XPAudio.stopMusic(.4);
    const cv = h('canvas', { class: 'bb-fw' }), conf = h('div', { class: 'bb-conf' }, Array.from({ length: 46 }, (_, i) => h('i', { style: 'left:' + rnd(100) + '%;background:' + ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#fff', '#ec4899'][i % 6] + ';animation-delay:' + (Math.random() * 3).toFixed(2) + 's;animation-duration:' + (2.6 + Math.random() * 2).toFixed(2) + 's' })));
    const bub = h('div', { class: 'bb-pbub' }, 'Merry Christmas, everyone!');
    const extra = c.g.mode === 'cups' ? h('div', { class: 'xp-ptot' }, img('gift-green'), h('b', null, (S.total || 0) + ' presents for Santa!')) : h('div', { class: 'xp-psack' }, img('sack-full'));
    const foot = h('div', { class: 'bb-pfoot' });
    const el = h('div', { class: 'bb-party xp-party' }, h('div', { class: 'bb-pbg', style: 'background-image:url(' + src('end-snow') + ')' }), cv, conf,
      h('div', { class: 'bb-title' }, 'Mr Frost loves Christmas!'), h('div', { class: 'xp-pheart' }, img('heart-warm')), bub, extra, foot);
    S.partyEl = el; S.area.append(el); S.fw = fireworks(cv);
    BossAudio.music('snow-end'); XPAudio.play('kidscheer', 1.3);
    c.later(() => { if (st !== S) return; bub.classList.add('on'); mixAll('low'); ChunkVoice.say('frost', 'Merry Christmas, everyone!').then(() => { if (st === S) mixAll('full'); }); }, 1800);
    c.later(() => { if (st !== S) return; foot.append(btn('Watch again', () => { el.remove(); S.partyEl = null; party(); }), btn('Finish', () => c.finish(), 'pri')); }, 3800);
  }
  function fireworks(cv) {
    const x = cv.getContext('2d'), COL = ['#ff5d5d', '#ffd23f', '#4ade80', '#60a5fa', '#f472b6', '#ffffff']; let on = true, sp = [], next = 0, last = performance.now();
    const frame = now => {
      if (!on || !cv.isConnected) return; const W = cv.clientWidth, H = cv.clientHeight, dt = Math.min(.05, (now - last) / 1000); last = now; if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H; x.clearRect(0, 0, W, H);
      if (now > next) { next = now + 420 + Math.random() * 420; const cx = W * (.08 + Math.random() * .84), cy = H * (.08 + Math.random() * .24), col = COL[rnd(6)]; for (let i = 0; i < 54; i++) { const a = i / 54 * 6.283, v = H * (.14 + Math.random() * .16); sp.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.3 + Math.random() * .5, col }); } }
      sp = sp.filter(p => { p.l -= dt; if (p.l <= 0) return false; p.vy += H * .16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = Math.min(1, p.l); x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, Math.max(2, W / 300), 0, 6.283); x.fill(); return true; }); x.globalAlpha = 1;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame); return () => { on = false; };
  }

  return {
    id: 'xmasparty', name: 'Christmas party: Mr Frost', icon: '', minItems: 3, allItems: true, noScore: true, noTimer: true, teamTricks: false,
    blurb: 'Grumpy Mr Frost hates Christmas! Hit him with Christmas things to warm his icy heart, then play the game in the room. Use the set "Christmas · Party flashcards".',
    options: [
      { key: 'mode', label: 'Game in the room', choices: [['clean', 'Snowball Clean Up (4–5)'], ['cups', 'Cup Throw (5–6)']], def: 'clean' },
      { key: 'cards', label: 'Picture games', multi: true, choices: [['pic', 'What\'s this?'], ['flash', 'Quick flash'], ['speed', 'Speed race'], ['blur', 'Blurry picture'], ['shadow', 'Shadow']], def: ['pic', 'flash', 'speed', 'blur', 'shadow'] },
      { key: 'start', label: 'Start with', choices: [['battle', 'The battle'], ['game', 'The game in the room']], def: 'battle' },
      { key: 'limit', label: 'Time limit (super star)', choices: [['off', 'None'], ['12', '12 seconds'], ['20', '20 seconds'], ['30', '30 seconds']], def: 'off' },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx; const g = c.g;
      // Snowball Clean Up (4–5s) leaves out stocking, elf and sleigh; Cup Throw (5–6s) uses every card (Mark, 14 Dec)
      const SKIP = g.mode === 'clean' ? ['stocking', 'elf', 'sleigh'] : [];
      let pool = c.pool.filter(it => !SKIP.includes(String(c.word(it)).trim().toLowerCase())); if (pool.length < 3) pool = c.pool;
      st = { pool, deck: shuffle(pool.slice()), total: pool.length, seen: 0, hp: HP, charge: 0, anger: 0, boils: 0, bonks: 0, n: 0, p2: false, p3: false, shield: false, bag: {}, used: [], said: {}, sayN: 0, loopN: 0, poses: POSE() };
      st.total = st.deck.length;
      st.warm = h('i', { class: 'xp-warm' }); st.heartIc = img('heart-ice', 'xp-hic');
      const bar = h('div', { class: 'xp-bar' }, st.heartIc, h('div', { class: 'xp-track' }, st.warm, h('b', null, 'Mr Frost\'s heart')));
      st.thermo = img('therm-0', 'xp-therm'); st.thermoBox = h('div', { class: 'xp-thermbox' }, st.thermo, h('small', null, 'Angry'));
      st.starFill = h('div', { class: 'xp-star' }, img('star', 'bg'), img('star', 'fg')); st.starBox = h('div', { class: 'xp-starbox' }, st.starFill, h('small', null, 'Super star'));
      st.bossImg = h('img', { alt: 'Mr Frost', draggable: 'false' }); st.bossEl = h('div', { class: 'bb-boss xp-boss' }, st.bossImg);
      st.heroImg = h('img', { alt: '', draggable: 'false', src: src('h-ready') }); st.heroEl = h('div', { class: 'xp-hero' }, st.heroImg);
      st.santaImg = h('img', { alt: 'Santa', draggable: 'false', src: src('s-happy') }); st.santaEl = h('div', { class: 'xp-santa' }, st.santaImg);
      st.bub = h('div', { class: 'bb-bub xp-bub' }); st.sbub = h('div', { class: 'xp-sbub' }); st.msg = h('div', { class: 'bb-msg xp-msg' }); st.cards = h('div', { class: 'xp-cards' }); st.foot = h('div', { class: 'xp-foot' });
      st.world = h('div', { class: 'bb-world' }, h('div', { class: 'bb-bg', style: 'background-image:url(' + src('bg-snow') + ')' }), st.heroEl, st.bossEl, st.santaEl);
      st.scene = h('div', { class: 'bb-scene bb-snow xp-scene' }, st.world, st.bub, st.sbub, bar, st.starBox, st.thermoBox, st.msg, st.cards, st.foot);
      st.area = h('div', { class: 'tm-area bb-area' }, st.scene); c.stage.append(h('div', { class: 'tm-wrap' }, st.area));
      const pre = k => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src(k); });
      st.scene.classList.add('wait'); st.ready = Promise.race([Promise.all([pre('bg-snow'), pre('p-grumpy'), pre('h-ready')]), wait(6000)]);
      st.ready.then(() => st && [...Object.values(XP_ART), ...Object.values(st.poses).map(p => p[0]), ...Object.values(F().attacks).flat().map(a => a.pic), ...F().throws.map(w => w.pic), 's-present', 'steam', 'end-snow'].forEach(pre));
      st.snd = () => c && c.later(() => BossAudio.tick(), 30); $('#g-sound').addEventListener('click', st.snd);
      BossAudio.setMusic(g.music !== 'off'); BossAudio.mix('full');
      BossAudio.preload(['throw', 'steam1', 'steam2', 'bonk', 'cool', 'super', 'squelch', 'dodge', 'charge', 'cheer', 'icewall', 'jumper', ...Object.values(F().attacks).flat().map(a => a.snd)].concat(g.music === 'off' ? [] : ['music-snow', 'music-snow-fast', 'music-snow-end']));
      XPAudio.open(g.music !== 'off', ['icecrack', 'heartbeat', 'snowwhoosh', 'catch', 'rumble', 'sparkle', 'kidscheer', 'music-xp-thaw', g.mode === 'cups' ? 'music-xp-cups' : 'music-xp-clean']);
      ChunkVoice.preload(['bb-frost', 'xp-', 'bb-narrator']);
      draw();
    },
    start() { battle(); },
    destroy() { if (st) { if (st.fw) st.fw(); $('#g-sound').removeEventListener('click', st.snd); } BossAudio.free(); XPAudio.close(); ChunkVoice.stop(); c = null; st = null; }
  };
})());

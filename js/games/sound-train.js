'use strict';
/* ===================== SOUND TRAIN (GrapeSEED / ages 5–6 phonics blending) =====================
   Whole-class phonics game: a steam engine with a child driver pulls three letter carriages
   into the countryside station (e.g. c — a — t, sh — i — p, d — u — ck).
   Tap each carriage (or Sound out) to bounce it, puff steam, and hear its pure British phoneme;
   the class blends aloud; tap Blend! to shunt the carriages together, blow the whistle, reveal
   the matching picture + word, and hear Lily say the word. Ends with a celebratory station parade. */

const ST_ART = {
  station: 'pics/sound-train/bg-station.webp',
  drive: 'pics/sound-train/engine-drive.webp',
  cheer: 'pics/sound-train/engine-cheer.webp',
  carriage: 'pics/sound-train/carriage.webp'
};

const StAudio = makeGameAudio('sound-train', { station: [0, 16] });

Games.register((() => {
  let c = null, st = null;

  /* Map grapheme token -> pure phoneme clip name in sounds/sound-train/ph-<key>.mp3 */
  const PH_MAP = {
    a: 'a', b: 'b', c: 'k', ck: 'k', ch: 'ch', d: 'd', e: 'e', f: 'f', ff: 'f',
    g: 'g', h: 'h', i: 'i', j: 'j', k: 'k', l: 'l', ll: 'l', m: 'm', n: 'n',
    ng: 'ng', o: 'o', p: 'p', q: 'qu', qu: 'qu', r: 'r', s: 's', ss: 's',
    sh: 'sh', t: 't', th: 'th', u: 'u', v: 'v', w: 'w', wh: 'w', x: 'x',
    y: 'y', z: 'z', zz: 'z'
  };
  const ALL_PH = ['a', 'b', 'ch', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'ng', 'o', 'p', 'qu', 'r', 's', 'sh', 't', 'th', 'u', 'v', 'w', 'x', 'y', 'z'];

  /* Irregular or non-short-vowel 3-phoneme spellings excluded from automatic CVC matching */
  const IRREGULAR = new Set([
    'path', 'bath', 'was', 'has', 'his', 'put', 'the', 'she', 'who', 'why', 'one', 'two', 'are', 'you',
    'full', 'pull', 'push', 'wash', 'bush', 'bull', 'wolf', 'what', 'when', 'chef', 'math',
    'car', 'far', 'jar', 'bar', 'tar', 'for', 'nor', 'her', 'per', 'fur', 'sir', 'fir',
    'cow', 'now', 'how', 'bow', 'row', 'low', 'mow', 'tow', 'sow', 'saw', 'paw', 'raw', 'jaw', 'law',
    'boy', 'toy', 'joy', 'day', 'say', 'way', 'pay', 'may', 'lay', 'hay', 'bay', 'ray',
    'new', 'few', 'dew', 'pew', 'sew', 'key', 'eye', 'buy', 'guy', 'any', 'out', 'our', 'off', 'old',
    'all', 'ball', 'call', 'fall', 'hall', 'mall', 'tall', 'wall', 'roll', 'poll', 'toll', 'sam'
  ]);

  const SEG_RE = /^(sh|ch|th|wh|qu|[bcdfghjklmnpqrstvwxyz])([aeiou])(sh|ch|th|ck|ng|ll|ss|ff|zz|[bcdfghjklmnpqstvwxz])$/;

  function segmentWord(raw, allowDigraphs) {
    const w = norm(raw).toLowerCase();
    if (!w || IRREGULAR.has(w)) return null;
    const m = SEG_RE.exec(w);
    if (!m) return null;
    const [, o, v, cd] = m;
    if (cd === 'w' || cd === 'y' || cd === 'r' || cd === 'h' || cd === 'q') return null;
    if (!PH_MAP[o] || !PH_MAP[v] || !PH_MAP[cd]) return null;
    const hasDig = o.length > 1 || cd.length > 1;
    if (hasDig && !allowDigraphs) return null;
    return [o, v, cd];
  }

  function playPhoneme(tok) {
    const k = PH_MAP[tok];
    if (k) StAudio.play('ph-' + k, 8);   // play() caps this at a peak of .44, so quiet clips (r, w) come up to the same level
  }

  /** Build the round list: current set's decodable words first, topped up from GrapeSEED units / packs. */
  function buildDeck() {
    const digOn = c.g.digraphs !== 'off', want = +c.g.rounds || 8, mode = c.g.unit || 'auto';
    const seen = new Set(), fromSet = [], extra = [];
    const accept = (it, list) => {
      if (!hasPic(it)) return;
      const w = norm(it.word).toLowerCase(), seg = segmentWord(w, digOn);
      if (!seg || seen.has(w)) return;
      seen.add(w);
      list.push({ item: it, word: w, seg });
    };

    // 1. If a specific GrapeSEED unit limit wasn't forced, prioritise matching words in the chosen set
    const uCur = typeof gsUnit === 'function' ? gsUnit(c.set) : 0;
    const maxU = mode === 'u2' ? 2 : mode === 'u4' ? 4 : mode === 'u6' ? 6 : mode === 'u8' ? 8 : (mode === 'auto' && uCur > 0 ? uCur : 0);
    if (mode === 'auto') (c.pool || []).forEach(it => accept(it, fromSet));

    // 2. Gather from loaded packs according to unit selection
    const sets = APP.sets || [];
    if (maxU > 0) {
      sets.forEach(s => {
        const n = typeof gsUnitOf === 'function' ? gsUnitOf(s) : 0;
        if (n >= 1 && n <= maxU) validItems(s).forEach(it => accept(it, extra));
      });
    }
    // Fallback if still short of 'want' (or when mode === 'all' or non-GrapeSEED set)
    if (fromSet.length + extra.length < want || mode === 'all' || (mode === 'auto' && !maxU)) {
      // GrapeSEED sets in unit order first, then all remaining packs
      sets.filter(s => typeof gsUnitOf === 'function' && gsUnitOf(s) > 0)
        .sort((a, b) => gsUnitOf(a) - gsUnitOf(b))
        .forEach(s => validItems(s).forEach(it => accept(it, extra)));
      if (mode === 'all' || fromSet.length + extra.length < want) {
        sets.forEach(s => validItems(s).forEach(it => accept(it, extra)));
      }
    }

    // As a final safety fallback (e.g. offline with only SAMPLE set loaded), allow current set items
    let combined = shuffle(fromSet).concat(shuffle(extra));
    if (!combined.length && !digOn) {
      c.g.digraphs = 'on';
      return buildDeck();
    }
    return combined.slice(0, want);
  }

  function puffAt(x, y) {
    if (!st) return;
    const p = h('div', { class: 'st-puff', style: 'left:' + x + 'px;top:' + y + 'px' });
    st.box.append(p);
    c.later(() => p.remove(), 620);
  }

  function resize() {
    if (!st) return;
    const { W, H, su } = c.size();
    // bg-station.webp is 16:9 anchored center bottom; top of steel rail sits 16.1% up from image bottom
    const bgH = Math.max(H, W * 9 / 16), railY = Math.round(bgH * 0.161);
    // Rounds: three big carriages fill the width (the engine stops mostly off the left edge).
    // Parade: the whole small train, inside 92% of stage width and 25% of stage height.
    const cw = Math.round(st.par ? Math.min(W * 0.92 / 4.46, H * 0.255 * 2.091) : W * 0.285);
    const ch = Math.round(cw * 306 / 640);
    const ew = Math.round(cw * (st.par ? 1.05 : 1.15));
    const eh = Math.round(ew * 524 / 680);
    // Letter board: about 40% of the stage height, standing up from the wagon floor; one letter size for all three
    const bw = Math.round(cw * 0.84), bh = Math.round(Math.min(H * 0.4, bw * 1.25)), lf = Math.round(Math.min(bh * 0.68, bw * 0.72));
    const top = Math.round(ch * 0.27) + bh;   // top of the board above the rail
    st.d = { W, H, su, railY, cw, ch, ew, eh, top };
    const s = c.stage.style;
    s.setProperty('--rail-y', railY + 'px');
    s.setProperty('--cw', cw + 'px');
    s.setProperty('--ch', ch + 'px');
    s.setProperty('--ew', ew + 'px');
    s.setProperty('--eh', eh + 'px');
    s.setProperty('--bw', bw + 'px');
    s.setProperty('--bh', bh + 'px');
    s.setProperty('--lf', lf + 'px');
    st.sky.style.setProperty('--su', Math.min(su, (H - railY - top - 36) / 3.27) + 'px');   // picture card stays clear of the boards
    st.fx.size(W, H);
    if (st.par) sizeParade();
    else layoutTrain();
  }

  /** Engine mostly off the left edge (driver showing) + 3 carriages filling the width. Blend! closes the gaps. */
  function layoutTrain(offsetX) {
    if (!st || !st.eng || st.par) return;
    const { W, cw, ew } = st.d, joined = st.blended, dx = offsetX || 0;
    const gap = joined ? -Math.round(cw * 0.032) : Math.round(cw * 0.035), gap0 = gap;
    const x0 = Math.round(W * (joined ? 0.975 : 0.994)) - (ew + gap0 + cw * 3 + gap * 2) + dx;
    st.engX = x0;
    st.eng.style.transform = 'translate3d(' + x0 + 'px,0,0)';
    let cx = x0 + ew + gap0;
    st.cars.forEach(car => {
      car.x = cx;
      car.el.style.transform = 'translate3d(' + cx + 'px,0,0)';
      cx += cw + gap;
    });
  }

  /** How far right the train starts, so that the whole engine is off the screen. */
  function driveFrom() { const { W, cw, ew } = st.d; return Math.round(W * 0.02 + ew + cw * 3.105); }

  function renderSky(entry, showPic, showWord) {
    st.sky.innerHTML = '';
    st.sky.classList.remove('show', 'blended');
    if (!showPic && !showWord) return;
    const vowOn = c.g.vowel !== 'off';
    const wordEl = h('div', { class: 'st-sky-word' + (showWord ? '' : ' hid') },
      entry.seg.map((tok, idx) => h('span', { class: idx === 1 && vowOn ? 'st-v' : '' }, c.word({ word: tok }))));
    st.sky.append(pic(entry.item, 'st-pic'), wordEl);
    st.sky.onclick = () => { if (st && st.cur) Speech.say(st.cur.word); };
    void st.sky.offsetWidth;
    st.sky.classList.add('show');
    if (showWord) st.sky.classList.add('blended');
  }

  function renderControls() {
    st.ctrl.innerHTML = '';
    if (!st.cur || st.busy) return;
    if (!st.blended) {
      st.ctrl.append(
        h('button', { class: 'st-btn sound', type: 'button', onclick: () => soundOutAll() }, 'Sound out'),
        h('button', { class: 'st-btn blend', type: 'button', onclick: () => blendNow() }, 'Blend!')
      );
    } else {
      const isLast = st.idx >= st.deck.length;
      st.ctrl.append(
        h('button', { class: 'st-btn', type: 'button', onclick: () => Speech.say(st.cur.word) }, 'Hear word'),
        h('button', { class: 'st-btn sound', type: 'button', onclick: () => unblend() }, 'Again'),
        h('button', { class: 'st-btn next', type: 'button', onclick: () => leaveRound() }, isLast ? 'Finish' : 'Next')
      );
    }
  }

  function tapCarriage(car, fromAuto) {
    if (!st || st.par || (st.busy && !fromAuto)) return;
    const { railY, top, cw, H } = st.d;
    car.said = true;
    car.el.classList.add('said', 'active');
    car.el.classList.remove('hop'); void car.el.offsetWidth; car.el.classList.add('hop');
    playPhoneme(car.tok);
    StAudio.play('puff', .22);
    puffAt(car.x + cw * 0.5, H - railY - top);
    c.later(() => { if (car.el) car.el.classList.remove('active'); }, 360);
  }

  function soundOutAll() {
    if (!st || st.par || st.busy) return;
    st.seqId = (st.seqId || 0) + 1;
    const my = st.seqId;
    st.cars.forEach((car, idx) => {
      c.later(() => {
        if (!st || st.seqId !== my || st.blended || st.par) return;
        tapCarriage(car, true);
      }, idx * 560);
    });
  }

  function blendNow() {
    if (!st || st.blended || st.busy || st.par) return;
    st.seqId = (st.seqId || 0) + 1;
    st.blended = true;
    st.train.classList.add('joined');
    StAudio.play('shunt', .85);
    layoutTrain(0);

    const { W, H, railY, ew, eh, ch } = st.d;
    // Puff at couplings + funnel
    st.cars.forEach(car => puffAt(car.x, H - railY - ch * 0.42));

    c.later(() => {
      if (!st || !st.blended || st.par) return;
      st.engImg.src = ST_ART.cheer;
      st.eng.classList.remove('hop'); void st.eng.offsetWidth; st.eng.classList.add('hop');
      StAudio.play('whistle', .62);
      puffAt(st.engX + ew * 0.8, H - railY - eh * 0.8);
      renderSky(st.cur, true, true);
      if (!st.cur.scored) {
        st.cur.scored = true;
        c.addScore(1);
        c.record(st.cur.item, true);
        if (st.idx >= st.deck.length) c.stopClock();
      }
      st.fx.burst({
        x: W * 0.5, y: H - railY - ch * 0.85, n: 22,
        cols: ['#ffd23f', '#fff3b0', '#ff8fab', '#70d6ff', '#7ae582'],
        sp: H * 0.52, up: H * 0.22, size: H * 0.022, life: 1.15, g: H * 0.75, shape: 'star', drag: 1.6
      });
      renderControls();
    }, 190);

    c.later(() => {
      if (!st || !st.blended || st.par) return;
      Speech.say(st.cur.word);
    }, 480);
  }

  function unblend() {
    if (!st || !st.blended || st.busy || st.par) return;
    st.blended = false;
    st.train.classList.remove('joined');
    st.engImg.src = ST_ART.drive;
    StAudio.play('puff', .32);
    renderSky(st.cur, c.g.pic === 'before', false);
    layoutTrain(0);
    renderControls();
  }

  function leaveRound() {
    if (!st || st.busy || st.par) return;
    if (st.idx >= st.deck.length) return startParade();
    st.busy = true;
    renderControls();
    st.sky.classList.remove('show', 'blended');
    StAudio.play('chuff', .42);
    st.driveAnim = { dir: 'out', t: 0, dur: 0.62 };
  }

  function startRound() {
    if (!st) return;
    if (st.idx >= st.deck.length) return startParade();
    const entry = st.cur = st.deck[st.idx++];
    c.progress(st.idx, st.deck.length);
    st.blended = false;
    st.busy = true;
    st.seqId = (st.seqId || 0) + 1;
    st.train.innerHTML = '';
    st.train.classList.remove('joined');
    st.train.classList.add('moving');

    st.engImg = h('img', { class: 'st-eng-img', src: ST_ART.drive, alt: '', draggable: 'false' });
    st.eng = h('div', { class: 'st-unit st-eng', onclick: () => {
      if (!st || st.par) return;
      StAudio.play('whistle', .55);
      st.eng.classList.remove('hop'); void st.eng.offsetWidth; st.eng.classList.add('hop');
      puffAt(st.engX + st.d.ew * 0.8, st.d.H - st.d.railY - st.d.eh * 0.8);
    } }, st.engImg);

    const vowOn = c.g.vowel !== 'off';
    st.cars = entry.seg.map((tok, idx) => {
      const disp = c.word({ word: tok }), isDig = tok.length > 1;
      const car = { tok, idx, x: 0, said: false, el: null };
      car.el = h('button', {
        class: 'st-unit st-car', type: 'button', 'aria-label': disp,
        onclick: () => tapCarriage(car, false)
      }, h('div', { class: 'st-car-inner' },
        h('img', { class: 'st-car-img', src: ST_ART.carriage, alt: '', draggable: 'false' }),
        h('div', { class: 'st-board' },
          h('span', { class: 'st-let' + (isDig ? ' dig' : '') + (idx === 1 && vowOn ? ' vow' : '') }, disp),
          h('span', { class: 'st-sbtn' + (isDig ? ' bar' : '') })
        )
      ));
      return car;
    });

    st.train.append(st.eng, ...st.cars.map(k => k.el));
    renderSky(entry, false, false);
    renderControls();
    StAudio.play('chuff', .42);
    StAudio.mix('soft');
    st.driveAnim = { dir: 'in', t: 0, dur: 1 };
    layoutTrain(driveFrom());
  }

  /* ===================== GRAND STATION PARADE ENDING ===================== */
  function startParade() {
    if (!st || st.par) return;
    c.stopClock();
    st.busy = false;
    st.sky.classList.remove('show', 'blended');
    st.ctrl.innerHTML = '';
    st.train.innerHTML = '';
    st.train.classList.add('moving');

    StAudio.mix('full');
    StAudio.play('whistle', .65);
    StAudio.play('cheer', .7);
    c.later(() => StAudio.play('hooray', .85), 450);

    st.engImg = h('img', { class: 'st-eng-img', src: ST_ART.cheer, alt: '', draggable: 'false' });
    st.eng = h('div', { class: 'st-unit st-eng' }, st.engImg);

    const els = st.deck.map(entry => h('div', { class: 'st-unit st-car' },
      h('div', { class: 'st-car-inner' },
        h('img', { class: 'st-car-img', src: ST_ART.carriage, alt: '', draggable: 'false' }),
        h('div', { class: 'st-par-board' },
          pic(entry.item),
          h('span', { class: 'st-par-w' }, c.word(entry.item))
        )
      )
    ));

    st.train.append(st.eng, ...els);
    st.box.append(h('div', { class: 'st-banner' }, 'Great reading!'));
    st.ctrl.append(h('button', { class: 'st-btn next', type: 'button', onclick: () => c.finish() }, 'Scores'));

    st.par = { t: 0, x: 0, els, over: false };
    resize();   // back to the small train

    const COLS = [['#ffd23f', '#fff3b0'], ['#ff8fab', '#ffd3e0'], ['#70d6ff', '#d6f4ff'], ['#7ae582', '#dbffe0'], ['#ffb347', '#ffe5c2']];
    const spark = n => {
      if (!st || !st.par || st.par.over) return;
      const { W, H } = st.d;
      st.fx.firework(W * (0.14 + Math.random() * 0.72), H * (0.15 + Math.random() * 0.24), COLS[n % COLS.length]);
      c.later(() => spark(n + 1), 720 + Math.random() * 480);
    };
    c.later(() => spark(0), 350);
  }

  function sizeParade() {
    if (!st || !st.par) return;
    const { W, cw, ew } = st.d, P = st.par;
    P.gap0 = -Math.round(cw * 0.025);
    P.pitch = Math.round(cw * 0.97);
    P.total = ew + P.gap0 + P.els.length * P.pitch;
    P.startX = W + 40;
    P.dist = P.startX + P.total + 60;
    P.speed = Math.max(W * 0.24, P.dist / 13.5);   // finishes cleanly in ~13.5 s
  }

  function frame(dt) {
    if (!st) return;
    st.fx.frame(dt);

    if (st.par) {
      const P = st.par, { W, cw, ew } = st.d;
      P.t += dt;
      P.x += P.speed * dt;
      const ex = P.startX - P.x, bob = i => Math.sin(P.t * 10 + i * 1.4) * 2;
      st.eng.style.transform = 'translate3d(' + ex + 'px,' + bob(0) + 'px,0)';
      let cx = ex + ew + P.gap0;
      P.els.forEach((el, i) => {
        const vis = cx > -cw * 1.4 && cx < W + cw;
        el.style.display = vis ? '' : 'none';
        if (vis) el.style.transform = 'translate3d(' + cx + 'px,' + bob(i + 1) + 'px,0)';
        cx += P.pitch;
      });
      if (P.x >= P.dist && !P.over) {
        P.over = true;
        c.later(() => c.finish(), 250);
      }
      return;
    }

    if (st.driveAnim) {
      const A = st.driveAnim, { W } = st.d;
      A.t = Math.min(1, A.t + dt / A.dur);
      if (A.dir === 'in') {
        const e = 1 - Math.pow(1 - A.t, 3);
        layoutTrain(Math.round(driveFrom() * (1 - e)));
        if (A.t >= 1) {
          st.driveAnim = null;
          st.busy = false;
          st.train.classList.remove('moving');
          layoutTrain(0);
          if (c.g.pic === 'before') renderSky(st.cur, true, false);
          renderControls();
          if (c.g.soundout === 'auto') c.later(() => soundOutAll(), 240);
        }
      } else {
        const e = A.t * A.t;
        layoutTrain(-Math.round(W * 1.05 * e));
        if (A.t >= 1) {
          st.driveAnim = null;
          startRound();
        }
      }
    }
  }

  return {
    id: 'soundtrain', name: 'Sound Train', icon: '', minItems: 1, noTimer: true, noScore: true,
    blurb: 'Tap each carriage to hear its pure phonics sound, shout the blended word together, and shunt the train together to check!',
    usable: hasVisual,
    options: [
      { key: 'unit', label: 'Words', choices: [['auto', 'This unit'], ['u2', 'Units 1–2'], ['u4', 'Units 1–4'], ['u6', 'Units 1–6'], ['u8', 'Units 1–8'], ['all', 'All words']], def: 'auto' },
      { key: 'rounds', label: 'Rounds', choices: [[6, '6'], [8, '8'], [10, '10']], def: 8 },
      { key: 'soundout', label: 'Sound out', choices: [['tap', 'Tap each'], ['auto', 'Auto c-a-t']], def: 'tap' },
      { key: 'pic', label: 'Picture', choices: [['after', 'After blend'], ['before', 'Show first']], def: 'after' },
      { key: 'digraphs', label: 'Digraphs (sh, ch, ck)', choices: [['on', 'Include'], ['off', '3 letters only']], def: 'on', more: true },
      { key: 'vowel', label: 'Vowel colour', choices: [['on', 'Highlight'], ['off', 'Plain']], def: 'on', more: true },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx;
      st = { idx: 0, deck: [], cur: null, cars: [], blended: false, busy: false, par: null, driveAnim: null, d: null };
      st.deck = buildDeck();
      c.items.splice(0, c.items.length, ...st.deck.map(d => d.item));
      try { WordAudio.preload(st.deck.map(d => d.word)); } catch (e) { /* ignore */ }

      st.sky = h('div', { class: 'st-sky' });
      st.train = h('div', { class: 'st-train' });
      st.ctrl = h('div', { class: 'st-ctrl' });
      st.box = h('div', { class: 'st-stage' },
        h('img', { class: 'st-bg', src: ST_ART.station, alt: '', draggable: 'false' }),
        st.sky, st.train, st.ctrl
      );
      c.stage.append(st.box);
      st.fx = makeParticles(c.stage);

      // Preload sounds used by this deck + core train effects
      const phUsed = [...new Set(st.deck.flatMap(d => d.seg.map(t => 'ph-' + PH_MAP[t])))];
      StAudio.open(c.g.music !== 'off', ['chuff', 'puff', 'shunt', 'whistle', 'cheer', 'aboard', 'hooray', 'music-station', ...phUsed, ...ALL_PH.map(k => 'ph-' + k)]);

      c.onResize(resize);
      resize();
    },
    start() {
      StAudio.music('station');
      c.later(() => { if (st && !st.par) StAudio.play('aboard', .82); }, 250);
      startRound();
      c.loop(frame);
    },
    destroy() {
      StAudio.close();
      Speech.stop();
      c = null; st = null;
    }
  };
})());

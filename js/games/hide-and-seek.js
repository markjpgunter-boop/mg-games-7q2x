'use strict';
/* ===================== JUNGLE MADNESS (replaces Hide and seek, Dec 2026) =====================
   Twelve jungle animals run across the clearing chased by a zookeeper with a net, then vanish
   in a cartoon kerfuffle behind the word cards. The cage on the right shows the black silhouette
   of the animal the zookeeper wants. Found animals stay alive on their cards until the target
   is caught and walks into the cage; then the remaining animals re-hide in a fresh kerfuffle.
   Every word card stays on the board: cards where a caught animal used to hide now reveal that
   animal's funny left-behind symbol (banana skin, puddle, half-eaten carrot...). When the last
   animal is caught, everyone breaks out of the cage and the zookeeper ends up in his own net. */
const JM_ART = {
  bg: 'pics/jungle-madness/bg-jungle.webp',
  'keeper-wave': 'pics/jungle-madness/keeper-wave.webp',
  'keeper-chase': 'pics/jungle-madness/keeper-chase.webp',
  'keeper-look': 'pics/jungle-madness/keeper-look.webp',
  'keeper-cheer': 'pics/jungle-madness/keeper-cheer.webp',
  'keeper-oops': 'pics/jungle-madness/keeper-oops.webp',
  'keeper-tangled': 'pics/jungle-madness/keeper-tangled.webp',
  cage: 'pics/jungle-madness/cage.webp',
  'cage-open': 'pics/jungle-madness/cage-open.webp',
  'kerfuffle-1': 'pics/jungle-madness/kerfuffle-1.webp',
  'kerfuffle-2': 'pics/jungle-madness/kerfuffle-2.webp',
  giraffe: 'pics/jungle-madness/giraffe.webp',
  tiger: 'pics/jungle-madness/tiger.webp',
  lion: 'pics/jungle-madness/lion.webp',
  hippo: 'pics/jungle-madness/hippo.webp',
  monkey: 'pics/jungle-madness/monkey.webp',
  panda: 'pics/jungle-madness/panda.webp',
  alligator: 'pics/jungle-madness/alligator.webp',
  zebra: 'pics/jungle-madness/zebra.webp',
  gorilla: 'pics/jungle-madness/gorilla.webp',
  elephant: 'pics/jungle-madness/elephant.webp',
  bear: 'pics/jungle-madness/bear.webp',
  rabbit: 'pics/jungle-madness/rabbit.webp',
  'sym-giraffe': 'pics/jungle-madness/sym-giraffe.webp',
  'sym-tiger': 'pics/jungle-madness/sym-tiger.webp',
  'sym-lion': 'pics/jungle-madness/sym-lion.webp',
  'sym-hippo': 'pics/jungle-madness/sym-hippo.webp',
  'sym-monkey': 'pics/jungle-madness/sym-monkey.webp',
  'sym-panda': 'pics/jungle-madness/sym-panda.webp',
  'sym-alligator': 'pics/jungle-madness/sym-alligator.webp',
  'sym-zebra': 'pics/jungle-madness/sym-zebra.webp',
  'sym-gorilla': 'pics/jungle-madness/sym-gorilla.webp',
  'sym-elephant': 'pics/jungle-madness/sym-elephant.webp',
  'sym-bear': 'pics/jungle-madness/sym-bear.webp',
  'sym-rabbit': 'pics/jungle-madness/sym-rabbit.webp',
  'run-giraffe': 'pics/jungle-madness/run-giraffe.webp',
  'run-tiger': 'pics/jungle-madness/run-tiger.webp',
  'run-lion': 'pics/jungle-madness/run-lion.webp',
  'run-hippo': 'pics/jungle-madness/run-hippo.webp',
  'run-monkey': 'pics/jungle-madness/run-monkey.webp',
  'run-panda': 'pics/jungle-madness/run-panda.webp',
  'run-alligator': 'pics/jungle-madness/run-alligator.webp',
  'run-zebra': 'pics/jungle-madness/run-zebra.webp',
  'run-gorilla': 'pics/jungle-madness/run-gorilla.webp',
  'run-elephant': 'pics/jungle-madness/run-elephant.webp',
  'run-bear': 'pics/jungle-madness/run-bear.webp',
  'run-rabbit': 'pics/jungle-madness/run-rabbit.webp',
  'silly-giraffe': 'pics/jungle-madness/silly-giraffe.webp',
  'silly-tiger': 'pics/jungle-madness/silly-tiger.webp',
  'silly-lion': 'pics/jungle-madness/silly-lion.webp',
  'silly-hippo': 'pics/jungle-madness/silly-hippo.webp',
  'silly-monkey': 'pics/jungle-madness/silly-monkey.webp',
  'silly-panda': 'pics/jungle-madness/silly-panda.webp',
  'silly-alligator': 'pics/jungle-madness/silly-alligator.webp',
  'silly-zebra': 'pics/jungle-madness/silly-zebra.webp',
  'silly-gorilla': 'pics/jungle-madness/silly-gorilla.webp',
  'silly-elephant': 'pics/jungle-madness/silly-elephant.webp',
  'silly-bear': 'pics/jungle-madness/silly-bear.webp',
  'silly-rabbit': 'pics/jungle-madness/silly-rabbit.webp',
  'silly-giraffe-2': 'pics/jungle-madness/silly-giraffe-2.webp',
  'silly-giraffe-3': 'pics/jungle-madness/silly-giraffe-3.webp',
  'silly-tiger-2': 'pics/jungle-madness/silly-tiger-2.webp',
  'silly-tiger-3': 'pics/jungle-madness/silly-tiger-3.webp',
  'silly-lion-2': 'pics/jungle-madness/silly-lion-2.webp',
  'silly-lion-3': 'pics/jungle-madness/silly-lion-3.webp',
  'silly-hippo-2': 'pics/jungle-madness/silly-hippo-2.webp',
  'silly-hippo-3': 'pics/jungle-madness/silly-hippo-3.webp',
  'silly-monkey-2': 'pics/jungle-madness/silly-monkey-2.webp',
  'silly-panda-2': 'pics/jungle-madness/silly-panda-2.webp',
  'silly-alligator-2': 'pics/jungle-madness/silly-alligator-2.webp',
  'silly-zebra-2': 'pics/jungle-madness/silly-zebra-2.webp',
  'silly-gorilla-2': 'pics/jungle-madness/silly-gorilla-2.webp',
  'silly-elephant-2': 'pics/jungle-madness/silly-elephant-2.webp',
  'silly-bear-2': 'pics/jungle-madness/silly-bear-2.webp',
  'silly-rabbit-2': 'pics/jungle-madness/silly-rabbit-2.webp',
  'silly-monkey-3': 'pics/jungle-madness/silly-monkey-3.webp',
  'silly-panda-3': 'pics/jungle-madness/silly-panda-3.webp',
  'silly-alligator-3': 'pics/jungle-madness/silly-alligator-3.webp',
  'silly-zebra-3': 'pics/jungle-madness/silly-zebra-3.webp',
  'silly-gorilla-3': 'pics/jungle-madness/silly-gorilla-3.webp',
  'silly-elephant-3': 'pics/jungle-madness/silly-elephant-3.webp',
  'silly-bear-3': 'pics/jungle-madness/silly-bear-3.webp',
  'silly-rabbit-3': 'pics/jungle-madness/silly-rabbit-3.webp',
  'silly-giraffe-toilet': 'pics/jungle-madness/silly-giraffe-toilet.webp',
  'silly-lion-toilet': 'pics/jungle-madness/silly-lion-toilet.webp',
  'silly-monkey-toilet': 'pics/jungle-madness/silly-monkey-toilet.webp',
  'silly-panda-toilet': 'pics/jungle-madness/silly-panda-toilet.webp',
  'silly-alligator-toilet': 'pics/jungle-madness/silly-alligator-toilet.webp',
  'silly-zebra-toilet': 'pics/jungle-madness/silly-zebra-toilet.webp',
  'silly-elephant-toilet': 'pics/jungle-madness/silly-elephant-toilet.webp',
  'silly-bear-toilet': 'pics/jungle-madness/silly-bear-toilet.webp',
  'silly-rabbit-toilet': 'pics/jungle-madness/silly-rabbit-toilet.webp',
  'silly-giraffe-paint': 'pics/jungle-madness/silly-giraffe-paint.webp',
  'silly-tiger-paint': 'pics/jungle-madness/silly-tiger-paint.webp',
  'silly-lion-paint': 'pics/jungle-madness/silly-lion-paint.webp',
  'silly-hippo-paint': 'pics/jungle-madness/silly-hippo-paint.webp',
  'silly-monkey-paint': 'pics/jungle-madness/silly-monkey-paint.webp',
  'silly-panda-paint': 'pics/jungle-madness/silly-panda-paint.webp',
  'silly-alligator-paint': 'pics/jungle-madness/silly-alligator-paint.webp',
  'silly-elephant-paint': 'pics/jungle-madness/silly-elephant-paint.webp',
  'silly-bear-paint': 'pics/jungle-madness/silly-bear-paint.webp'
};
const JmAudio = makeGameAudio('jungle', { jungle: [0, 21.95] });

Games.register((() => {
  let c = null, st = null, T = null;
  const JM_ANIMALS = ['giraffe', 'tiger', 'lion', 'hippo', 'monkey', 'panda', 'alligator', 'zebra', 'gorilla', 'elephant', 'bear', 'rabbit'];
  const JM_NAMES = {
    giraffe: 'the giraffe', tiger: 'the tiger', lion: 'the lion', hippo: 'the hippo',
    monkey: 'the monkey', panda: 'the panda', alligator: 'the alligator', zebra: 'the zebra',
    gorilla: 'the gorilla', elephant: 'the elephant', bear: 'the bear', rabbit: 'the rabbit'
  };
  const JM_SYMS = {
    giraffe: 'A leafy twig!', tiger: 'A striped paw print!', lion: 'A tiny crown!', hippo: 'A splashy puddle!',
    monkey: 'A banana skin!', panda: 'Chewed bamboo!', alligator: 'A croc tooth!', zebra: 'A striped tail!',
    gorilla: 'A cracked coconut!', elephant: 'A giant footprint!', bear: 'A honey pot!', rabbit: 'A half-eaten carrot!'
  };
  const JM_COLS = ['#facc15', '#22c55e', '#38bdf8', '#fb923c', '#f472b6', '#fef08a'];
  const JM_MOVE = {
    elephant:  { hops: 4, hopH: 12, dur: 1.12, sqX: 1.11, sqY: 0.87, lean: 4, dust: 7 },
    hippo:     { hops: 4, hopH: 13, dur: 1.10, sqX: 1.10, sqY: 0.88, lean: 4, dust: 7 },
    bear:      { hops: 4, hopH: 16, dur: 1.08, sqX: 1.09, sqY: 0.89, lean: 5, dust: 6 },
    gorilla:   { hops: 4, hopH: 18, dur: 1.06, sqX: 1.09, sqY: 0.89, lean: 6, dust: 6 },
    rabbit:    { hops: 5, hopH: 48, dur: 0.90, sqX: 1.08, sqY: 0.90, lean: 9, dust: 4 },
    monkey:    { hops: 5, hopH: 44, dur: 0.92, sqX: 1.07, sqY: 0.91, lean: 9, dust: 4 },
    tiger:     { hops: 4, hopH: 38, dur: 0.94, sqX: 1.07, sqY: 0.91, lean: 9, dust: 5 },
    lion:      { hops: 4, hopH: 34, dur: 0.96, sqX: 1.07, sqY: 0.91, lean: 8, dust: 5 },
    zebra:     { hops: 4, hopH: 36, dur: 0.94, sqX: 1.06, sqY: 0.92, lean: 8, dust: 5 },
    giraffe:   { hops: 4, hopH: 26, dur: 1.04, sqX: 1.05, sqY: 0.94, lean: 6, dust: 4 },
    panda:     { hops: 4, hopH: 24, dur: 1.05, sqX: 1.08, sqY: 0.90, lean: 6, dust: 5 },
    alligator: { hops: 6, hopH: 7,  dur: 0.96, sqX: 1.06, sqY: 0.94, lean: 4, dust: 3 },
    keeper:    { hops: 5, hopH: 24, dur: 0.98, sqX: 1.06, sqY: 0.93, lean: 8, dust: 5 }
  };
  const JM_SILLY = {
    giraffe:   [{ key: 'silly-giraffe', act: 'act-shower' },   { key: 'silly-giraffe-2', act: 'act-sleep' },  { key: 'silly-giraffe-3', act: 'act-read' },     { key: 'silly-giraffe-toilet', act: 'act-toilet' },   { key: 'silly-giraffe-paint', act: 'act-paint' }],
    tiger:     [{ key: 'silly-tiger', act: 'act-toilet' },     { key: 'silly-tiger-2', act: 'act-cook' },     { key: 'silly-tiger-3', act: 'act-brush' },      { key: 'silly-tiger-paint', act: 'act-paint' }],
    lion:      [{ key: 'silly-lion', act: 'act-read' },        { key: 'silly-lion-2', act: 'act-shower' },    { key: 'silly-lion-3', act: 'act-music' },       { key: 'silly-lion-toilet', act: 'act-toilet' },      { key: 'silly-lion-paint', act: 'act-paint' }],
    hippo:     [{ key: 'silly-hippo', act: 'act-ballet' },     { key: 'silly-hippo-2', act: 'act-toilet' },   { key: 'silly-hippo-3', act: 'act-slurp' },      { key: 'silly-hippo-paint', act: 'act-paint' }],
    monkey:    [{ key: 'silly-monkey', act: 'act-slurp' },     { key: 'silly-monkey-2', act: 'act-magic' },   { key: 'silly-monkey-3', act: 'act-bike' },      { key: 'silly-monkey-toilet', act: 'act-toilet' },    { key: 'silly-monkey-paint', act: 'act-paint' }],
    panda:     [{ key: 'silly-panda', act: 'act-sleep' },      { key: 'silly-panda-2', act: 'act-ballet' },   { key: 'silly-panda-3', act: 'act-cook' },       { key: 'silly-panda-toilet', act: 'act-toilet' },     { key: 'silly-panda-paint', act: 'act-paint' }],
    alligator: [{ key: 'silly-alligator', act: 'act-brush' },  { key: 'silly-alligator-2', act: 'act-shower' }, { key: 'silly-alligator-3', act: 'act-ballet' }, { key: 'silly-alligator-toilet', act: 'act-toilet' }, { key: 'silly-alligator-paint', act: 'act-paint' }],
    zebra:     [{ key: 'silly-zebra', act: 'act-paint' },      { key: 'silly-zebra-2', act: 'act-read' },     { key: 'silly-zebra-3', act: 'act-bike' },       { key: 'silly-zebra-toilet', act: 'act-toilet' }],
    gorilla:   [{ key: 'silly-gorilla', act: 'act-music' },    { key: 'silly-gorilla-2', act: 'act-toilet' }, { key: 'silly-gorilla-3', act: 'act-paint' }],
    elephant:  [{ key: 'silly-elephant', act: 'act-bike' },    { key: 'silly-elephant-2', act: 'act-sleep' }, { key: 'silly-elephant-3', act: 'act-magic' },   { key: 'silly-elephant-toilet', act: 'act-toilet' },  { key: 'silly-elephant-paint', act: 'act-paint' }],
    bear:      [{ key: 'silly-bear', act: 'act-cook' },        { key: 'silly-bear-2', act: 'act-slurp' },     { key: 'silly-bear-3', act: 'act-music' },       { key: 'silly-bear-toilet', act: 'act-toilet' },      { key: 'silly-bear-paint', act: 'act-paint' }],
    rabbit:    [{ key: 'silly-rabbit', act: 'act-magic' },     { key: 'silly-rabbit-2', act: 'act-brush' },   { key: 'silly-rabbit-3', act: 'act-paint' },     { key: 'silly-rabbit-toilet', act: 'act-toilet' }]
  };
  let sillyBag = {}, sillyLast = {};
  try {
    sillyBag = JSON.parse(localStorage.getItem('wg.jmSillyBag') || '{}') || {};
    sillyLast = JSON.parse(localStorage.getItem('wg.jmSillyLast') || '{}') || {};
  } catch (e) { sillyBag = {}; sillyLast = {}; }
  /** Return the next funny pose for an animal from a shuffled bag (no back-to-back repeats). */
  function nextSilly(a) {
    const list = JM_SILLY[a];
    if (!list || !list.length) return { key: a, act: null };
    const valid = list.map(x => x.key);
    let q = Array.isArray(sillyBag[a]) ? sillyBag[a].filter(k => valid.includes(k)) : [];
    if (!q.length) {
      q = shuffle(valid.slice());
      if (q.length > 1 && q[0] === sillyLast[a]) [q[0], q[1]] = [q[1], q[0]];
    }
    const key = q.shift();
    sillyBag[a] = q;
    sillyLast[a] = key;
    try {
      localStorage.setItem('wg.jmSillyBag', JSON.stringify(sillyBag));
      localStorage.setItem('wg.jmSillyLast', JSON.stringify(sillyLast));
    } catch (e) { /* storage unavailable */ }
    return list.find(x => x.key === key) || list[0];
  }
  const runPic = a => JM_ART['run-' + a] || JM_ART[a];
  const wait = ms => new Promise(r => { if (c) c.later(r, ms); else r(); });
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  const JM_HAS_SOUNDS = true;
  const JM_HAS_ACT_SOUNDS = true;
  const JM_ACT_SOUNDS = ['act-shower', 'act-toilet', 'act-read', 'act-ballet', 'act-slurp', 'act-sleep', 'act-brush', 'act-paint', 'act-music', 'act-bike', 'act-cook', 'act-magic'];
  const JM_SOUNDS = ['music-jungle', 'chase', 'kerfuffle', 'flip', 'wrong-animal', 'caught', 'breakout'].concat(JM_ANIMALS.map(a => 'ani-' + a), JM_HAS_ACT_SOUNDS ? JM_ACT_SOUNDS : []);
  const sfxPlay = (name, gain) => { if (JM_HAS_SOUNDS) JmAudio.play(name, gain); };

  function layout() {
    if (!st || !st.cards.length) return;
    fitCards(st.grid, st.area, st.cards.length);
    st.cs = parseFloat(st.grid.style.getPropertyValue('--cs')) || 100;
    if (st.particles) st.particles.size(st.stageEl.clientWidth, st.stageEl.clientHeight);
  }
  function setMsg(text) {
    if (!st) return;
    st.msg.textContent = text;
    st.msg.classList.remove('pop'); void st.msg.offsetWidth; st.msg.classList.add('pop');
  }
  function setKeeper(pose) {
    if (!st) return;
    st.keeperImg.src = JM_ART['keeper-' + pose];
    st.keeperImg.className = 'jm-keeper ' + pose;
  }
  function flashKeeper(pose, after, ms) {
    setKeeper(pose);
    const my = st.token;
    c.later(() => { if (st && st.token === my && !st.ended) setKeeper(after); }, ms || 1100);
  }
  function setSil(animal) {
    if (!st) return;
    st.sil.classList.remove('in', 'caught');
    if (!animal) { st.sil.hidden = true; return; }
    st.sil.src = JM_ART[animal];
    st.sil.hidden = false;
    void st.sil.offsetWidth;
    st.sil.classList.add('in');
  }
  function spotIn(el, ref) {
    const a = ref.getBoundingClientRect(), r = el.getBoundingClientRect();
    return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2];
  }
  function buildSlots() {
    const cols = st.n === 4 ? 4 : st.n === 6 ? 3 : st.n === 9 ? 3 : 4;
    st.caughtBox.style.setProperty('--jmc', String(cols));
    st.caughtBox.replaceChildren(...st.order.map(() => h('div', { class: 'jm-slot' })));
  }
  function fillSlot(i, animal) {
    const slot = st.caughtBox.children[i];
    if (!slot) return;
    slot.classList.add('full');
    slot.replaceChildren(h('img', { src: JM_ART[animal], alt: '' }));
  }
  function paintBack(card) {
    card.el.classList.remove('hit', 'sym-miss', 'other-hit');
    const kids = [];
    if (card.animal) {
      kids.push(h('img', { class: 'jm-ani jm-alive', src: JM_ART[card.animal], alt: '' }));
    } else if (card.sym) {
      kids.push(h('img', { class: 'jm-sym jm-wobble', src: JM_ART['sym-' + card.sym], alt: '' }));
    }
    card.back.replaceChildren(...kids);
  }
  function assignPool() {
    const remaining = st.animals.filter(a => !st.caught.includes(a)).map(a => ({ animal: a, sym: null }));
    const left = st.caught.map(a => ({ animal: null, sym: a }));
    const pool = shuffle(remaining.concat(left));
    st.cards.forEach((card, i) => {
      card.animal = pool[i].animal;
      card.sym = pool[i].sym;
      card.open = false;
      card.el.classList.remove('open', 'hit', 'sym-miss', 'other-hit', 'wobble', 'jiggle');
      paintBack(card);
    });
  }
  function targetCard() {
    return st.cards.find(x => x.animal === st.target) || null;
  }

  /** Play the animated cartoon kerfuffle cloud over the grid centre. */
  async function kerfuffle(alive, ms) {
    const [cx, cy] = spotIn(st.area, st.stageEl);
    const cloud = h('div', { class: 'jm-cloud', style: 'left:' + cx + 'px;top:' + cy + 'px' });
    const img = h('img', { src: JM_ART['kerfuffle-1'], alt: '' });
    cloud.append(img);
    st.fxLayer.append(cloud);
    if (JM_HAS_SOUNDS) sfxPlay('kerfuffle'); else c.sfx('pop');
    const dur = ms || 1150;
    let tick = 0;
    const iv = setInterval(() => {
      if (!st || !alive()) { clearInterval(iv); return; }
      tick++;
      img.src = JM_ART[tick % 2 ? 'kerfuffle-2' : 'kerfuffle-1'];
      if (st.particles && tick % 2 === 0) {
        st.particles.burst({ x: cx, y: cy, n: 6, cols: ['#fff8dc', '#e7d6b0', '#facc15'], sp: Math.min(st.stageEl.clientWidth, st.stageEl.clientHeight) * 0.25, size: 12, life: 0.7, g: 40, shape: tick % 4 ? 'dot' : 'star', drag: 2.2 });
      }
    }, 125);
    await wait(dur);
    clearInterval(iv);
    if (!alive()) { cloud.remove(); return; }
    cloud.classList.add('out');
    await wait(320);
    cloud.remove();
  }

  /** Animate an element smoothly from (x0,y0) to (x1,y1) with parabolic cartoon bounds and squash-and-stretch. */
  function runAcross(el, x0, y0, x1, y1, dur, flip, hops, delay) {
    const sx = flip ? -1 : 1;
    const hCount = Math.max(1, hops || 1);
    const hopH = hCount >= 4 ? 26 : 18;
    const sub = 4;
    const total = hCount * sub;
    const frames = [];
    for (let s = 0; s <= total; s++) {
      const t = s / total;
      const p = (s % sub) / sub;
      const onGround = s === total || p === 0;
      const arc = onGround ? 0 : Math.sin(Math.PI * p);
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - arc * hopH;
      let scX = 1, scY = 1, rot = 0;
      if (hops) {
        if (onGround) { scX = 1.07; scY = 0.92; rot = 2; }
        else if (p === 0.25) { scX = 0.95; scY = 1.06; rot = 7; }
        else if (p === 0.5) { scX = 0.98; scY = 1.03; rot = 4; }
        else { scX = 1.02; scY = 0.98; rot = -1; }
      }
      frames.push({
        transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%) scaleX(' + (sx * scX).toFixed(3) + ') scaleY(' + scY.toFixed(3) + ') rotate(' + rot + 'deg)'
      });
    }
    return el.animate(frames, { duration: dur, delay: delay || 0, easing: 'linear', fill: 'forwards' });
  }
  function runDust(alive, x0, y0, x1, y1, dur, hops, delay, footOff, count) {
    if (!st || !st.particles || !hops) return;
    for (let k = 1; k < hops; k++) {
      const t = k / hops;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t + footOff;
      c.later(() => {
        if (!alive() || !st || !st.particles) return;
        st.particles.burst({ x: px, y: py, n: count || 4, cols: ['#fff8dc', '#e7d6b0', '#d6c49a'], sp: 65, up: 28, size: 8, life: 0.45, g: 90, shape: 'dot', drag: 2.8 });
      }, (delay || 0) + Math.round(dur * t));
    }
  }
  function makeRunner(src, sz, x, y, flip, z) {
    const sx = flip ? -1 : 1;
    const shad = h('div', { class: 'jm-runner-shad' });
    const pic = h('img', { class: 'jm-runner-pic', src, alt: '', style: 'transform:scaleX(' + sx + ')' });
    const wrap = h('div', {
      class: 'jm-runner-wrap',
      style: 'width:' + sz + 'px;height:' + sz + 'px;z-index:' + (z || 2) + ';transform:translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)'
    }, shad, pic);
    st.fxLayer.append(wrap);
    return { wrap, shad, pic };
  }
  /** Grounded cartoon bound: wrapper glides on a gentle wave, shadow shrinks on leap, picture squashes & bounds. */
  function boundRunner(r, x0, y0, x1, y1, dur, flip, prof, delay) {
    const sx = flip ? -1 : 1;
    const hCount = prof.hops || 4, hopH = prof.hopH || 24, sqX = prof.sqX || 1.07, sqY = prof.sqY || 0.92, lean = prof.lean || 6;
    const sub = 4, total = hCount * sub;
    const wFrames = [], pFrames = [], sFrames = [];
    for (let s = 0; s <= total; s++) {
      const t = s / total;
      const p = (s % sub) / sub;
      const onGround = s === total || p === 0;
      const arc = onGround ? 0 : Math.sin(Math.PI * p);
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI * 2) * 8;
      wFrames.push({ transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)' });
      let scX = 1, scY = 1, rot = 0;
      if (onGround) { scX = sqX; scY = sqY; rot = 2; }
      else if (p === 0.25) { scX = 0.95; scY = 1.06; rot = lean; }
      else if (p === 0.5) { scX = 0.98; scY = 1.03; rot = Math.round(lean * 0.55); }
      else { scX = 1.02; scY = 0.98; rot = -1; }
      pFrames.push({
        transform: 'translateY(' + (-arc * hopH).toFixed(1) + 'px) scaleX(' + (sx * scX).toFixed(3) + ') scaleY(' + scY.toFixed(3) + ') rotate(' + rot + 'deg)'
      });
      sFrames.push({
        transform: 'translateX(-50%) scaleX(' + (1 - arc * 0.34).toFixed(2) + ') scaleY(' + (1 - arc * 0.28).toFixed(2) + ')',
        opacity: (1 - arc * 0.45).toFixed(2)
      });
    }
    const opts = { duration: dur, delay: delay || 0, easing: 'linear', fill: 'forwards' };
    r.wrap.animate(wFrames, opts);
    r.pic.animate(pFrames, opts);
    r.shad.animate(sFrames, opts);
  }
  /** Cheeky cartoon tiptoe sneak: 3 stop-start creeping steps with brief freezes before piling into the scuffle. */
  function sneakRunner(r, x0, y0, x1, y1, dur, flip, delay) {
    const sx = flip ? -1 : 1;
    const steps = 3;
    const wFrames = [], pFrames = [], sFrames = [];
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps, t1 = (k + 1) / steps;
      const tm = (t0 + t1) / 2;
      const xA = x0 + (x1 - x0) * t0, yA = y0 + (y1 - y0) * t0;
      const xM = x0 + (x1 - x0) * tm, yM = y0 + (y1 - y0) * tm;
      const xB = x0 + (x1 - x0) * t1, yB = y0 + (y1 - y0) * t1;
      const o0 = k / steps, oMid = (k + 0.36) / steps, oLand = (k + 0.72) / steps, oHold = (k + 0.96) / steps;
      // Start of step (planted)
      wFrames.push({ transform: 'translate(' + xA.toFixed(1) + 'px,' + yA.toFixed(1) + 'px) translate(-50%,-50%)', offset: o0 });
      pFrames.push({ transform: 'translateY(0px) scaleX(' + sx + ') scaleY(1) rotate(0deg)', offset: o0 });
      sFrames.push({ transform: 'translateX(-50%) scale(1)', opacity: '1', offset: o0 });
      // Mid tiptoe (lifted & leaning forward)
      wFrames.push({ transform: 'translate(' + xM.toFixed(1) + 'px,' + yM.toFixed(1) + 'px) translate(-50%,-50%)', offset: oMid });
      pFrames.push({ transform: 'translateY(-11px) scaleX(' + (sx * 0.96).toFixed(3) + ') scaleY(1.04) rotate(8deg)', offset: oMid });
      sFrames.push({ transform: 'translateX(-50%) scale(.84)', opacity: '.72', offset: oMid });
      // Land quietly
      wFrames.push({ transform: 'translate(' + xB.toFixed(1) + 'px,' + yB.toFixed(1) + 'px) translate(-50%,-50%)', offset: oLand });
      pFrames.push({ transform: 'translateY(0px) scaleX(' + (sx * 1.04).toFixed(3) + ') scaleY(0.95) rotate(1deg)', offset: oLand });
      sFrames.push({ transform: 'translateX(-50%) scale(1.04)', opacity: '1', offset: oLand });
      // Brief freeze checking if coast is clear
      wFrames.push({ transform: 'translate(' + xB.toFixed(1) + 'px,' + yB.toFixed(1) + 'px) translate(-50%,-50%)', offset: oHold });
      pFrames.push({ transform: 'translateY(0px) scaleX(' + sx + ') scaleY(1) rotate(-2deg)', offset: oHold });
      sFrames.push({ transform: 'translateX(-50%) scale(1)', opacity: '1', offset: oHold });
    }
    wFrames.push({ transform: 'translate(' + x1.toFixed(1) + 'px,' + y1.toFixed(1) + 'px) translate(-50%,-50%)', offset: 1 });
    pFrames.push({ transform: 'translateY(0px) scaleX(' + sx + ') scaleY(1) rotate(0deg)', offset: 1 });
    sFrames.push({ transform: 'translateX(-50%) scale(1)', opacity: '1', offset: 1 });
    const opts = { duration: dur, delay: delay || 0, easing: 'ease-in-out', fill: 'forwards' };
    r.wrap.animate(wFrames, opts);
    r.pic.animate(pFrames, opts);
    r.shad.animate(sFrames, opts);
  }
  const nextFrame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

  /** Opening chase:
      1. Animals run left -> right chased by the zookeeper; all exit off-screen right.
      2. Animals rush back from off-screen right -> middle of the clearing (no zookeeper yet).
      3. Cartoon scuffle & hide behind the cards (cards brighten).
      4. Zookeeper walks on from right -> pauses in the middle doing a looking action -> walks to left side by the cage. */
  async function openingShow() {
    const my = ++st.token, alive = () => st && st.token === my;
    st.busy = true;
    clearInterval(st.hintIv);
    setSil(null);
    st.keeperImg.style.visibility = 'hidden';
    st.grid.classList.add('intro-dim');
    await nextFrame();
    if (!alive()) return;

    const W = st.stageEl.clientWidth, H = st.stageEl.clientHeight;
    const midY = H * 0.54;
    const size = Math.max(150, Math.min(280, Math.round(Math.min(W, H) * 0.34)));
    const kSize = Math.round(size * 1.18);
    const pack = st.animals.slice();
    const step = Math.max(240, Math.min(380, Math.round(1900 / pack.length)));
    const runMs = 2250;
    const laneGap = Math.round(size * 0.42);
    const laneScales = [0.84, 0.98, 1.10];
    const clampY = (y, s) => Math.max(s * 0.56 + 64, Math.min(H - s * 0.52 - 14, y));

    // Beat 1: animals run left -> right, zookeeper chases right behind them, all exit off-screen right
    setMsg('Whoa! The animals escaped!');
    sfxPlay('chase'); if (!JM_HAS_SOUNDS) c.sfx('bounce');
    const stride = Math.max(1, Math.ceil(pack.length / 4));
    const beat1Idx = [];
    for (let i = 0; i < pack.length; i += stride) {
      beat1Idx.push(i);
      const ani = pack[i];
      c.later(() => { if (alive()) sfxPlay('ani-' + ani, 0.85); }, i * step + 320);
    }
    let maxEnd = 0;
    const b1 = pack.map((a, i) => {
      const prof = JM_MOVE[a] || JM_MOVE.panda;
      const lane = i % 3;
      const sz = Math.round(size * laneScales[lane]);
      const y = clampY(midY + (lane - 1) * laneGap, sz);
      const dur = Math.round(runMs * prof.dur);
      const r = makeRunner(runPic(a), sz, -sz, y, false, lane + 1);
      boundRunner(r, -sz, y, W + sz, y, dur, false, prof, i * step);
      runDust(alive, -sz, y, W + sz, y, dur, prof.hops, i * step, Math.round(sz * 0.42), prof.dust);
      maxEnd = Math.max(maxEnd, i * step + dur);
      return r;
    });
    const kProf = JM_MOVE.keeper;
    const kDur = Math.round(runMs * kProf.dur);
    const chaseDelay = (pack.length - 1) * step + 340;
    const kChase = makeRunner(JM_ART['keeper-chase'], kSize, -kSize, midY, false, 4);
    boundRunner(kChase, -kSize, midY, W + kSize, midY, kDur, false, kProf, chaseDelay);
    runDust(alive, -kSize, midY, W + kSize, midY, kDur, kProf.hops, chaseDelay, Math.round(kSize * 0.40), kProf.dust);
    maxEnd = Math.max(maxEnd, chaseDelay + kDur);
    await wait(maxEnd + 140);
    b1.forEach(r => r.wrap.remove());
    kChase.wrap.remove();
    if (!alive()) return;

    // Beat 2: brief comedic beat, then ONLY the animals tiptoe back from off-screen right to the middle
    await wait(220);
    if (!alive()) return;
    setMsg('Shh! Here they sneak back!');
    if (!JM_HAS_SOUNDS) c.sfx('bounce');
    const unused = pack.filter((_, i) => !beat1Idx.includes(i));
    const retCries = (unused.length ? unused : pack).slice(0, 2);
    retCries.forEach((ani, k) => {
      c.later(() => { if (alive()) sfxPlay('ani-' + ani, 0.8); }, 180 + k * 420);
    });
    const [cx, cy] = spotIn(st.area, st.stageEl);
    const retStep = Math.max(120, Math.min(180, Math.round(900 / pack.length))), retMs = 1550;
    const b2 = pack.map((a, i) => {
      const lane = i % 3;
      const sz = Math.round(size * laneScales[lane]);
      const sy = clampY(cy + (lane - 1) * laneGap, sz);
      const r = makeRunner(JM_ART[a], sz, W + sz, sy, true, lane + 1);
      sneakRunner(r, W + sz, sy, cx, cy, retMs, true, i * retStep);
      return r;
    });
    await wait((pack.length - 1) * retStep + retMs + 40);
    b2.forEach(r => r.wrap.remove());
    if (!alive()) return;

    // Beat 3: cartoon scuffle & hide behind the cards
    setMsg('Scuffle! Where did they go?');
    await kerfuffle(alive, 1250);
    if (!alive()) return;
    st.grid.classList.remove('intro-dim');

    // Beat 4: zookeeper walks on from right, looks around in the middle, then walks to the left side by the cage
    setMsg('Where did everybody go?');
    const kWalk = h('img', {
      class: 'jm-runner', src: JM_ART['keeper-look'], alt: '',
      style: 'width:' + kSize + 'px;height:' + kSize + 'px;transform:translate(' + (W + kSize) + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(-1)'
    });
    st.fxLayer.append(kWalk);
    const walkInMs = 850;
    runAcross(kWalk, W + kSize, cy, cx, cy, walkInMs, true, 3, 0);
    await wait(walkInMs + 20);
    if (!alive()) { kWalk.remove(); return; }

    // Looking action in the middle: comical left -> right -> left double-take
    c.sfx('place');
    const lookAnim = kWalk.animate([
      { transform: 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(-1) rotate(-4deg)', offset: 0 },
      { transform: 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(-1) rotate(-8deg)', offset: 0.25 },
      { transform: 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(1) rotate(8deg)', offset: 0.45 },
      { transform: 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(1) rotate(4deg)', offset: 0.7 },
      { transform: 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(-1) rotate(-5deg)', offset: 0.88 },
      { transform: 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(-1) rotate(0deg)', offset: 1 }
    ], { duration: 1200, easing: 'ease-in-out', fill: 'forwards' });
    await wait(1220);
    lookAnim.cancel();
    if (!alive()) { kWalk.remove(); return; }

    // Walk over to the left side by the cage, scaling to match the sidebar keeper
    const [kx, ky] = spotIn(st.keeperWrap, st.stageEl);
    const targetH = st.keeperImg.getBoundingClientRect().height || kSize;
    const endScale = Math.max(0.55, Math.min(1.15, targetH / kSize));
    const walkOutMs = 780;
    kWalk.animate([
      { transform: 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scaleX(-1) scale(1)' },
      { transform: 'translate(' + (cx + (kx - cx) * 0.25) + 'px,' + (cy + (ky - cy) * 0.25 - 12) + 'px) translate(-50%,-50%) scaleX(-1) scale(' + (1 + (endScale - 1) * 0.25).toFixed(2) + ')' },
      { transform: 'translate(' + (cx + (kx - cx) * 0.5) + 'px,' + (cy + (ky - cy) * 0.5) + 'px) translate(-50%,-50%) scaleX(-1) scale(' + (1 + (endScale - 1) * 0.5).toFixed(2) + ')' },
      { transform: 'translate(' + (cx + (kx - cx) * 0.75) + 'px,' + (cy + (ky - cy) * 0.75 - 10) + 'px) translate(-50%,-50%) scaleX(-1) scale(' + (1 + (endScale - 1) * 0.75).toFixed(2) + ')' },
      { transform: 'translate(' + kx + 'px,' + ky + 'px) translate(-50%,-50%) scaleX(-1) scale(' + endScale.toFixed(2) + ')' }
    ], { duration: walkOutMs, easing: 'ease-in-out', fill: 'forwards' });
    await wait(walkOutMs + 20);
    kWalk.remove();
    if (!alive()) return;

    st.keeperImg.style.visibility = '';
    setKeeper('wave');
    st.target = st.order[st.ti];
    c.progress(st.ti + 1, st.n);
    setSil(st.target);
    if (c.g.how === 'watch') {
      await watchShow(alive);
      if (!alive()) return;
    }
    startSearch();
  }

  /** Watch-carefully mode: the wanted animal dives behind its card in view, then cards shuffle. */
  async function watchShow(alive) {
    const t = targetCard(); if (!t) return;
    setMsg('Watch carefully! Where does ' + JM_NAMES[st.target] + ' go?');
    const [sx, sy] = spotIn(st.cageWrap, st.stageEl);
    const [tx, ty] = spotIn(t.el, st.stageEl);
    const sz = Math.round(st.cs * 0.92);
    const jumper = h('img', {
      class: 'jm-runner', src: JM_ART[st.target], alt: '',
      style: 'width:' + sz + 'px;height:' + sz + 'px;transform:translate(' + sx + 'px,' + sy + 'px) translate(-50%,-50%)'
    });
    st.fxLayer.append(jumper);
    runAcross(jumper, sx, sy, tx, ty - sz * 0.25, 580, tx < sx, 2, 0);
    c.sfx('bounce');
    await wait(620); if (!alive()) { jumper.remove(); return; }
    jumper.animate([
      { transform: 'translate(' + tx + 'px,' + (ty - sz * 0.25) + 'px) translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: 'translate(' + tx + 'px,' + (ty + sz * 0.08) + 'px) translate(-50%,-50%) scale(.22)', opacity: 0 }
    ], { duration: 360, easing: 'ease-in', fill: 'forwards' });
    t.el.classList.add('wobble'); c.sfx('pop');
    await wait(400); jumper.remove(); t.el.classList.remove('wobble');
    if (!alive()) return;
    const swaps = { slow: 3, medium: 5, fast: 7 }[c.g.speed] || 5;
    const ms = { slow: 680, medium: 460, fast: 310 }[c.g.speed] || 460;
    setMsg('Keep watching!');
    for (let n = 0; n < swaps; n++) {
      await swap(ms);
      if (!alive()) return;
    }
  }

  /** Swap two cards smoothly in the grid (hidden contents stay with their cards). */
  function swap(ms) {
    return new Promise(res => {
      const n = st.cards.length;
      if (n < 2) return res();
      const i = rnd(n); let j = rnd(n - 1); if (j >= i) j++;
      const A = st.cards[i].el, B = st.cards[j].el;
      const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect();
      const ph = h('i'); A.replaceWith(ph); B.replaceWith(A); ph.replaceWith(B);
      [st.cards[i], st.cards[j]] = [st.cards[j], st.cards[i]];
      [[A, ra], [B, rb]].forEach(([el, r0]) => {
        const r1 = el.getBoundingClientRect();
        el.style.transition = 'none';
        el.style.transform = 'translate(' + (r0.left - r1.left) + 'px,' + (r0.top - r1.top) + 'px)';
        el.style.zIndex = 5;
      });
      void A.offsetWidth; c.sfx('tile');
      [A, B].forEach(el => {
        el.style.transition = 'transform ' + ms + 'ms ease-in-out';
        el.style.transform = '';
      });
      c.later(() => {
        [A, B].forEach(el => { el.style.transition = el.style.zIndex = ''; });
        res();
      }, ms + 55);
    });
  }

  function startSearch() {
    if (!st) return;
    st.busy = false;
    setKeeper('look');
    setMsg('Find ' + JM_NAMES[st.target] + '!');
    clearInterval(st.hintIv);
    if (c.g.hints === 'on') {
      st.hintIv = setInterval(() => {
        const t = targetCard();
        if (t && !st.busy && !t.open) peek(t);
      }, 7200);
    }
  }

  /** Friendly hint: the target animal peeks out from behind its card edge for a moment. */
  function peek(card) {
    if (!st || card.open || st.busy) return;
    const a = st.area.getBoundingClientRect(), r = card.el.getBoundingClientRect();
    const right = r.left + r.width / 2 < a.left + a.width / 2;
    const hh = r.height * 0.62, ww = hh * 0.85;
    const img = h('img', { class: 'jm-peek ' + (right ? 'right' : 'left'), src: JM_ART[card.animal], alt: '' });
    const box = h('div', {
      class: 'jm-peekbox',
      style: 'top:' + (r.top - a.top + r.height * 0.16) + 'px;height:' + hh + 'px;width:' + ww + 'px;left:' + (right ? r.right - a.left : r.left - a.left - ww) + 'px'
    }, img);
    st.area.append(box); c.sfx('place');
    card.el.classList.remove('jiggle'); void card.el.offsetWidth; card.el.classList.add('jiggle');
    c.later(() => { box.remove(); card.el.classList.remove('jiggle'); }, 1700);
  }

  /** Animate a caught animal hopping from its flipped card into the cage. */
  async function walkToCage(card, animal, alive) {
    const [sx, sy] = spotIn(card.el, st.stageEl);
    const [ex, ey] = spotIn(st.cageWrap, st.stageEl);
    const sz = Math.max(115, Math.round(st.cs * 0.95));
    const flip = ex < sx ? -1 : 1;
    const walker = h('img', {
      class: 'jm-runner', src: JM_ART[animal], alt: '',
      style: 'width:' + sz + 'px;height:' + sz + 'px;transform:translate(' + sx + 'px,' + sy + 'px) translate(-50%,-50%) scaleX(' + flip + ')'
    });
    card.back.replaceChildren();
    st.fxLayer.append(walker);
    walker.animate([
      { transform: 'translate(' + sx + 'px,' + sy + 'px) translate(-50%,-50%) scaleX(' + flip + ') scale(1)' },
      { transform: 'translate(' + (sx + (ex - sx) * 0.25) + 'px,' + (sy + (ey - sy) * 0.25 - 24) + 'px) translate(-50%,-50%) scaleX(' + flip + ') scale(.92)' },
      { transform: 'translate(' + (sx + (ex - sx) * 0.5) + 'px,' + (sy + (ey - sy) * 0.5 - 6) + 'px) translate(-50%,-50%) scaleX(' + flip + ') scale(.82)' },
      { transform: 'translate(' + (sx + (ex - sx) * 0.75) + 'px,' + (sy + (ey - sy) * 0.75 - 20) + 'px) translate(-50%,-50%) scaleX(' + flip + ') scale(.7)' },
      { transform: 'translate(' + ex + 'px,' + ey + 'px) translate(-50%,-50%) scaleX(' + flip + ') scale(.56)' }
    ], { duration: 840, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'forwards' });
    await wait(860);
    walker.remove();
    if (!alive()) return;
    st.cageWrap.classList.remove('bounce'); void st.cageWrap.offsetWidth; st.cageWrap.classList.add('bounce');
  }

  /** Between catches: revealed animals hop back to the centre, all cards stay, fresh kerfuffle re-hides them. */
  async function nextRound() {
    const my = st.token, alive = () => st && st.token === my;
    const [cx, cy] = spotIn(st.area, st.stageEl);
    const openAnimals = st.cards.filter(x => x.open && x.animal && !st.caught.includes(x.animal));
    const jumpers = openAnimals.map(card => {
      const [sx, sy] = spotIn(card.el, st.stageEl);
      const sz = Math.max(96, Math.round(st.cs * 0.85));
      const el = h('img', { class: 'jm-runner hop', src: JM_ART[card.animal], alt: '', style: 'width:' + sz + 'px;height:' + sz + 'px;left:' + sx + 'px;top:' + sy + 'px' });
      st.fxLayer.append(el);
      return el;
    });
    st.cards.forEach(card => card.el.classList.remove('open', 'hit', 'sym-miss', 'other-hit'));
    if (jumpers.length) {
      void jumpers[0].offsetWidth;
      jumpers.forEach(el => {
        el.style.transition = 'left 420ms ease-in, top 420ms ease-in';
        el.style.left = cx + 'px'; el.style.top = cy + 'px';
      });
      await wait(440);
      jumpers.forEach(el => el.remove());
      if (!alive()) return;
    } else {
      await wait(240);
      if (!alive()) return;
    }
    setMsg('Swap and hide!');
    await kerfuffle(alive, 1050);
    if (!alive()) return;
    assignPool();
    st.target = st.order[st.ti];
    c.progress(st.ti + 1, st.n);
    setSil(st.target);
    if (c.g.how === 'watch') {
      await watchShow(alive);
      if (!alive()) return;
    }
    if (T) T.nextTurn();
    startSearch();
  }

  /** Finale: every animal bursts out of the open cage while the zookeeper gets tangled in his own net! */
  async function breakoutEnding() {
    const my = ++st.token, alive = () => st && st.token === my;
    st.busy = true; st.ended = true;
    clearInterval(st.hintIv);
    c.stopClock();
    sfxPlay('breakout');
    if (!JM_HAS_SOUNDS) c.sfx('win');
    setMsg('Breakout! All the animals escaped!');

    // Shake and burst open the cage
    st.cageWrap.classList.remove('shake'); void st.cageWrap.offsetWidth; st.cageWrap.classList.add('shake');
    await wait(520);
    if (!alive()) return;
    st.cageImg.src = JM_ART['cage-open'];
    setSil(null);

    const W = st.stageEl.clientWidth, H = st.stageEl.clientHeight;
    const [ox, oy] = spotIn(st.cageWrap, st.stageEl);
    const [lx, ly] = spotIn(st.area, st.stageEl);
    const lr = st.area.getBoundingClientRect(), sr = st.stageEl.getBoundingClientRect();
    const rx = Math.min(lr.width * 0.41, lr.height * 0.56);
    const ry = Math.min(lr.height * 0.36, 175);
    if (st.particles) {
      st.particles.burst({ x: ox, y: oy, n: 55, cols: JM_COLS, sp: Math.min(W, H) * 0.65, size: 12, life: 1.5, g: H * 0.45, shape: 'paper', drag: 1.4 });
    }

    // All caught animals burst out of the cage in a joyful ring around the tangled zookeeper
    const party = st.animals.map((a, i) => {
      const ang = -Math.PI * 0.8 + (i / st.n) * Math.PI * 2;
      const ring = st.n > 8 && i % 2 ? 0.72 : 1;
      const tx = lx + Math.cos(ang) * rx * ring;
      const ty = Math.max(lr.top - sr.top + 54, Math.min(lr.bottom - sr.top - 98, ly - 10 + Math.sin(ang) * ry * ring));
      const el = h('img', { class: 'jm-break-ani', src: JM_ART[a], alt: '', style: 'left:' + ox + 'px;top:' + oy + 'px;transform:translate(-50%,-50%) scale(.25)' });
      st.fxLayer.append(el);
      return { el, tx, ty, i };
    });
    st.area.style.opacity = '0.14';
    st.area.style.transition = 'opacity .5s';
    void st.fxLayer.offsetWidth;
    party.forEach(p => {
      p.el.style.transition = 'left 780ms cubic-bezier(.22,1.25,.5,1) ' + (p.i * 55) + 'ms, top 780ms cubic-bezier(.22,1.25,.5,1) ' + (p.i * 55) + 'ms, transform 650ms cubic-bezier(.22,1.25,.5,1) ' + (p.i * 55) + 'ms';
      p.el.style.left = p.tx + 'px'; p.el.style.top = p.ty + 'px';
      p.el.style.transform = 'translate(-50%,-50%) scale(1)';
    });
    st.animals.slice(0, 3).forEach((ani, k) => {
      c.later(() => { if (alive()) sfxPlay('ani-' + ani, 0.85); }, 180 + k * 340);
    });
    c.later(() => {
      if (!alive()) return;
      party.forEach(p => p.el.classList.add('dance'));
    }, 850);

    // Zookeeper ends up tangled in his own net (hide sidebar duplicate so he only appears once!)
    const bigKeeper = h('img', {
      class: 'jm-tangled-big',
      src: JM_ART['keeper-tangled'],
      alt: '',
      style: 'left:' + lx + 'px;top:' + (ly - 42) + 'px'
    });
    st.endBar.style.left = lx + 'px';
    c.later(() => {
      if (!alive()) return;
      st.keeperImg.style.visibility = 'hidden';
      st.fxLayer.append(bigKeeper);
      if (JM_HAS_SOUNDS) sfxPlay('wrong-animal', 0.85); else c.sfx('wrong');
      if (st.particles) {
        st.particles.firework(W * 0.22, H * 0.28, JM_COLS);
        st.particles.firework(W * 0.56, H * 0.26, JM_COLS);
      }
      st.endBar.hidden = false;
    }, 950);

    // Gentle celebratory fireworks loop while end bar is visible
    const fw = c.later(() => {
      if (!alive()) return;
      if (st.particles) st.particles.firework(W * (0.2 + Math.random() * 0.55), H * (0.18 + Math.random() * 0.3), JM_COLS);
    }, 2600);
    void fw;
    st.autoEnd = c.later(() => { if (alive()) c.finish(); }, 14000);
  }

  function look(card) {
    if (!st || st.busy || card.open || st.ended) return;
    card.open = true;
    card.el.classList.add('open');
    sfxPlay('flip', 0.65);

    if (card.animal === st.target) {
      // Found the target!
      st.busy = true;
      clearInterval(st.hintIv);
      card.el.classList.add('hit');
      const my = st.token, alive = () => st && st.token === my;
      c.record(card.it, true);
      if (JM_HAS_SOUNDS) {
        sfxPlay('ani-' + card.animal);
        c.later(() => { if (alive()) sfxPlay('caught'); }, 320);
      } else {
        c.sfx('correct');
      }
      setKeeper('cheer');
      setMsg('Yes! You found ' + JM_NAMES[st.target] + '!');
      if (T) T.add(T.turn, 1);
      const [cx, cy] = spotIn(card.el, st.stageEl);
      if (st.particles) {
        st.particles.burst({ x: cx, y: cy, n: 26, cols: JM_COLS, sp: Math.min(st.stageEl.clientWidth, st.stageEl.clientHeight) * 0.45, size: 11, life: 1.0, g: 240, shape: 'star', drag: 1.8 });
      }
      const caughtAnimal = st.target;
      const slotIdx = st.ti;
      st.caught.push(caughtAnimal);
      st.ti++;
      c.later(async () => {
        if (!alive()) return;
        await walkToCage(card, caughtAnimal, alive);
        if (!alive()) return;
        st.sil.src = JM_ART[caughtAnimal];
        st.sil.hidden = false;
        st.sil.classList.remove('in');
        st.sil.classList.add('caught');
        fillSlot(slotIdx, caughtAnimal);
        await wait(1500);
        if (!alive()) return;
        if (st.ti >= st.n) {
          breakoutEnding();
        } else {
          await nextRound();
        }
      }, 950);
    } else if (card.animal) {
      // Wrong animal — cycle funny pose and stay alive on the card!
      const pick = nextSilly(card.animal);
      const aniImg = card.back.querySelector('.jm-ani');
      if (aniImg) aniImg.src = JM_ART[pick.key] || JM_ART[card.animal];
      card.el.classList.add('other-hit');
      if (JM_HAS_SOUNDS) sfxPlay(JM_HAS_ACT_SOUNDS && pick.act ? pick.act : 'ani-' + card.animal);
      else c.sfx('wrong');
      flashKeeper('oops', 'look', 1100);
      setMsg('That’s ' + JM_NAMES[card.animal] + '! Keep looking for ' + JM_NAMES[st.target] + '!');
      if (T) T.nextTurn();
    } else {
      // Funny left-behind symbol from a previously caught animal
      card.el.classList.add('sym-miss');
      if (JM_HAS_SOUNDS) sfxPlay('wrong-animal'); else c.sfx('wrong');
      flashKeeper('oops', 'look', 1100);
      setMsg(JM_SYMS[card.sym] + ' Try another card!');
      if (T) T.nextTurn();
    }
  }

  function resetPlay() {
    if (!st) return;
    st.token++;
    clearInterval(st.hintIv);
    st.fxLayer.replaceChildren();
    st.endBar.hidden = true;
    st.endBar.style.left = '';
    st.keeperImg.style.visibility = '';
    st.grid.classList.remove('intro-dim');
    st.area.style.opacity = '';
    st.cageImg.src = JM_ART.cage;
    st.ti = 0; st.caught = []; st.ended = false; st.busy = true;
    const n = st.n;
    const chosen = shuffle(c.items.slice()).slice(0, n);
    st.animals = shuffle(JM_ANIMALS.slice()).slice(0, n);
    st.order = shuffle(st.animals.slice());
    st.grid.replaceChildren();
    st.cards = chosen.map(it => {
      const front = h('div', { class: 'jm-face jm-front' }, wordCard(it, c.word(it), c.g.labels !== 'off'));
      const back = h('div', { class: 'jm-face jm-back' });
      const inner = h('div', { class: 'jm-inner' }, front, back);
      const card = { it, animal: null, sym: null, open: false, back, el: null };
      card.el = h('button', { class: 'jm-card', type: 'button', onclick: () => look(card) }, inner);
      st.grid.append(card.el);
      return card;
    });
    buildSlots();
    assignPool();
    layout();
    openingShow();
  }

  return {
    id: 'hide',
    name: 'Jungle Madness',
    icon: '',
    minItems: 4,
    allItems: true,
    noScore: true,
    blurb: 'Animals hide behind the pictures! Say the word and flip a card to find who the zookeeper wants.',
    options: [
      { key: 'count', label: 'Cards', choices: [[4, '4'], [6, '6'], [8, '8'], [9, '9'], [12, '12']], def: 6 },
      { key: 'how', label: 'Hiding', choices: [['eyes', 'Kerfuffle'], ['watch', 'Watch carefully']], def: 'eyes' },
      { key: 'labels', label: 'Words', choices: [['on', 'Show words'], ['off', 'Pictures only']], def: 'on' },
      { key: 'teams', label: 'Teams', choices: [['off', 'Whole class'], ['on', 'Teams']], def: 'off' },
      { key: 'speed', label: 'Shuffle', choices: [['slow', 'Slow'], ['medium', 'Medium'], ['fast', 'Fast']], def: 'medium', more: true, show: g => g.how === 'watch' },
      { key: 'hints', label: 'Hints', choices: [['on', 'Peek out'], ['off', 'No hints']], def: 'on', more: true },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx;
      T = c.g.teams === 'on' ? c.teams() : null;
      const n = clamp(+c.g.count || 6, 4, Math.min(12, c.items.length, JM_ANIMALS.length));
      st = {
        n, ti: 0, animals: [], order: [], caught: [], target: null, cards: [],
        token: 0, busy: true, ended: false, cs: 100, hintIv: null, particles: null, autoEnd: null
      };
      st.msg = h('div', { class: 'jm-msg' }, 'Get ready!');
      st.grid = h('div', { class: 'jm-grid' });
      st.area = h('div', { class: 'jm-area' }, st.grid);
      st.left = h('div', { class: 'jm-left' }, st.msg, st.area);

      st.cageImg = h('img', { class: 'jm-cage-img', src: JM_ART.cage, alt: '' });
      st.sil = h('img', { class: 'jm-sil', src: JM_ART.monkey, alt: '', hidden: true });
      st.cageWrap = h('div', { class: 'jm-cage-wrap' }, st.sil, st.cageImg);
      st.keeperImg = h('img', { class: 'jm-keeper wave', src: JM_ART['keeper-wave'], alt: '' });
      st.keeperWrap = h('div', { class: 'jm-keeper-wrap' }, st.keeperImg);
      st.caughtBox = h('div', { class: 'jm-caught' });
      st.side = h('div', { class: 'jm-side' },
        h('div', { class: 'jm-want-tag' }, 'Wanted!'),
        st.cageWrap,
        st.keeperWrap,
        st.caughtBox
      );

      st.body = h('div', { class: 'jm-body' }, st.side, st.left);
      st.fxLayer = h('div', { class: 'jm-fx' });
      st.endBar = h('div', { class: 'jm-end-bar', hidden: true },
        h('button', { class: 'btn primary', type: 'button', onclick: () => resetPlay() }, 'Play again'),
        h('button', { class: 'btn', type: 'button', onclick: () => c && c.finish() }, 'Scores')
      );
      st.stageEl = h('div', { class: 'jm-stage' },
        h('div', { class: 'tm-wrap' }, T && T.el, st.body),
        st.fxLayer,
        st.endBar
      );
      c.stage.append(st.stageEl);
      st.particles = makeParticles(st.stageEl);
      c.loop(dt => { if (st && st.particles) st.particles.frame(dt); });
      if (T) T.setTurn(0);
      if (JM_HAS_SOUNDS) {
        JmAudio.open(c.g.music !== 'off', JM_SOUNDS);
        if (c.g.music !== 'off') JmAudio.music('jungle');
      }
      c.onResize(layout);
    },
    start() { resetPlay(); },
    destroy() {
      if (st) clearInterval(st.hintIv);
      JmAudio.close();
      c = null; st = null; T = null;
    }
  };
})());

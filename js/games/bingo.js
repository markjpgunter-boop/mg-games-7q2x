'use strict';
/* ===================== BINGO (Dec 2026) =====================
   Idea from Baamboozle's Bingo (usual rules). Print the cards from the hub panel
   ("Print bingo cards": pictures for the youngest, words for readers, or blank grids
   the children fill in from the board). Each printed card has a number. On the TV the
   iPad calls the words one by one (picture + recorded voice). When a child shouts
   "Bingo!", tap Bingo!, then the card's number: the card comes up with the called
   squares marked, and the iPad says whether it has a line.
   The cards come from a saved seed (O.game.bingo.seed / .setId), so the iPad can
   rebuild card n later; printing again makes a new seed. */
Games.register((() => {
  let c = null, st = null;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const sizeOf = g => g.grid === '4' ? 4 : 3;
  /** Card k for a pool: size×size different items, chosen by the seed. */
  function card(pool, seed, k, size) {
    const r = rng(seed * 1000 + k), a = pool.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, size * size);
  }
  const poolOf = set => validItems(set).filter(hasVisual);
  function lines(size) {
    const L = [];
    for (let i = 0; i < size; i++) { L.push(Array.from({ length: size }, (_, k) => i * size + k)); L.push(Array.from({ length: size }, (_, k) => k * size + i)); }
    L.push(Array.from({ length: size }, (_, k) => k * size + k)); L.push(Array.from({ length: size }, (_, k) => k * size + size - 1 - k));
    return L;
  }

  /* ----- caller ----- */
  const WCOL = ['#e85d3a', '#f2a81d', '#3bb273', '#2b6fe8', '#8a4fff', '#e64980', '#1aa3b8', '#7cb342'];
  function layout() {
    if (!st) return;
    if (st.big) fitBox(st.big, st.cardBox, 1.05);
    if (st.wheelBox && st.wheel) {
      const s = Math.floor(Math.min(st.wheelBox.clientWidth, st.wheelBox.clientHeight) * 0.94);
      if (s > 0) {
        st.wheel.style.width = s + 'px';
        st.wheel.style.height = s + 'px';
        st.ptr.style.top = Math.max(0, (st.wheelBox.clientHeight - s) / 2 - s * 0.02) + 'px';  /* pointer sits on the wheel's top edge */
        drawWheel();
      }
    }
  }
  function makeCard(it) {
    const mode = c.g.call;
    if (mode === 'word') {
      return h('div', { class: 'bc-card bg-wordonly' }, h('span', { class: 'bg-wtext' }, c.word(it)));
    }
    return bigCard(it, c.word(it), mode !== 'pic');
  }
  function loadPics(items) {
    if (!st.pics) st.pics = new Map();
    items.forEach(it => {
      if (!hasPic(it) || st.pics.has(it)) return;
      const el = pic(it);
      const src = el && (el.src || (el.querySelector && el.querySelector('img') && el.querySelector('img').src));
      if (!src) { st.pics.set(it, null); return; }
      const img = new Image();
      img.onload = () => { if (st) drawWheel(); };
      img.src = src;
      st.pics.set(it, img);
    });
  }
  function drawWheel() {
    if (!st || !st.wheel) return;
    const cv = st.wheel, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssSize = parseInt(cv.style.width, 10) || 300;
    if (cv.width !== cssSize * dpr) { cv.width = cssSize * dpr; cv.height = cssSize * dpr; }
    const ctx = cv.getContext('2d'), R = cv.width / 2, cx = R, cy = R;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const items = st.deck, n = items.length;
    ctx.save();
    ctx.translate(cx, cy);
    if (!n) {
      ctx.fillStyle = '#e9eef6';
      ctx.beginPath(); ctx.arc(0, 0, R * 0.94, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = Math.max(4, R * 0.03); ctx.strokeStyle = '#1b2a4e'; ctx.stroke();
      ctx.fillStyle = '#1b2a4e';
      ctx.font = '400 ' + Math.round(R * 0.16) + 'px "Lilita One", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('All called!', 0, 0);
      ctx.restore();
      return;
    }
    const arc = (Math.PI * 2) / n, mode = c.g.call, rad = R * 0.94;
    for (let i = 0; i < n; i++) {
      const a0 = st.angle + i * arc, a1 = a0 + arc, mid = a0 + arc / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rad, a0, a1); ctx.closePath();
      ctx.fillStyle = WCOL[i % WCOL.length]; ctx.fill();
      ctx.lineWidth = Math.max(2, R * 0.012); ctx.strokeStyle = '#ffffff'; ctx.stroke();

      ctx.save();
      ctx.rotate(mid);
      const it = items[i];
      /* Listen only: blank segments, so the wheel doesn't give the word away. Emoji items (no image file) show the word. */
      if (mode === 'listen') { ctx.restore(); continue; }
      const showPic = (mode === 'both' || mode === 'pic') && hasPic(it) && !!(st.pics && st.pics.get(it));
      const showWord = mode === 'both' || mode === 'word' || !showPic;
      const img = showPic && st.pics ? st.pics.get(it) : null;
      const imgReady = img && img.complete && img.naturalWidth > 0;
      const chord = 2 * rad * 0.62 * Math.sin(Math.min(arc, Math.PI * 0.8) / 2);

      if (showPic && showWord) {
        const pSize = Math.min(rad * 0.28, chord * 0.55);
        if (imgReady) ctx.drawImage(img, rad * 0.56 - pSize / 2, -pSize / 2, pSize, pSize);
        ctx.fillStyle = '#ffffff';
        const fs = Math.max(10, Math.min(rad * 0.11, chord * 0.24));
        ctx.font = '700 ' + Math.round(fs) + 'px "Andika", sans-serif';
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(c.word(it), rad * 0.9, 0, rad * 0.34);
      } else if (showPic) {
        const pSize = Math.min(rad * 0.38, chord * 0.72);
        if (imgReady) ctx.drawImage(img, rad * 0.62 - pSize / 2, -pSize / 2, pSize, pSize);
      } else {
        ctx.fillStyle = '#ffffff';
        const fs = Math.max(11, Math.min(rad * 0.14, chord * 0.32));
        ctx.font = '700 ' + Math.round(fs) + 'px "Andika", sans-serif';
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(c.word(it), rad * 0.88, 0, rad * 0.62);
      }
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(4, R * 0.025); ctx.strokeStyle = '#1b2a4e'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#1b2a4e'; ctx.fill();
    ctx.lineWidth = Math.max(3, R * 0.015); ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.restore();
  }
  function finishCall(idx) {
    const it = st.deck.splice(idx, 1)[0];
    st.called.push(it);
    st.big.replaceChildren(makeCard(it));
    if (c.g.call === 'listen') st.big.classList.add('hide'); else st.big.classList.remove('hide');
    st.big.classList.remove('pop'); void st.big.offsetWidth; st.big.classList.add('pop');
    c.say(it); c.sfx('ding');
    st.msg.textContent = 'Number ' + st.called.length;
    st.strip.prepend(h('div', { class: 'bg-mini' }, hasPic(it) ? pic(it, 'pfill') : h('span', null, c.word(it))));
    c.progress(st.called.length, st.pool.length);
    drawWheel();
    buttons();
  }
  function spin() {
    if (!st || st.spinning) return;
    if (!st.deck.length) { st.msg.textContent = 'All the words are called!'; return; }
    st.spinning = true;
    buttons();
    c.sfx('select');
    const n = st.deck.length, arc = (Math.PI * 2) / n;
    const pick = Math.floor(Math.random() * n);
    const targetMod = ((-Math.PI / 2) - (pick + 0.5) * arc) % (Math.PI * 2);
    const curMod = st.angle % (Math.PI * 2);
    let delta = (targetMod - curMod + Math.PI * 4) % (Math.PI * 2);
    delta += (4 + Math.floor(Math.random() * 2)) * Math.PI * 2;
    const startAngle = st.angle, dur = 2400, t0 = performance.now();
    let lastTick = -1, lastTickT = 0;
    function step(now) {
      if (!st) return;
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      st.angle = startAngle + delta * ease;
      const tick = Math.floor(((st.angle + Math.PI / 2) / arc));
      /* soft wheel click (the dice one), at most one every 70 ms so a fast spin doesn't buzz */
      if (tick !== lastTick) { lastTick = tick; if (now - lastTickT > 70) { lastTickT = now; c.sfx('wtick'); } }
      drawWheel();
      if (p < 1) { requestAnimationFrame(step); return; }
      st.spinning = false;
      finishCall(pick);
    }
    requestAnimationFrame(step);
  }
  function buttons() {
    st.set(gbtn('Finish', () => c.finish()), c.g.call === 'listen' && st.called.length && gbtn('Show', () => st.big.classList.remove('hide')),
      st.called.length && gbtn('Again', () => c.say(st.called[st.called.length - 1])),
      gbtn('Bingo!', bingo), !st.spinning && gbtn(st.deck.length ? 'Spin' : 'Done', spin, true));
  }
  /** "Bingo!": choose the card number, then see it with the called squares marked. */
  async function bingo() {
    const b = O.game.bingo || {}, n = +b.cards || 0;
    if (!b.seed || b.setId !== c.set.id || !n) return showCalled();
    c.sfx('select');
    const k = await modal({ title: 'Which card?', body: 'Tap the number on the child\'s card.', wide: true,
      buttons: Array.from({ length: n }, (_, k) => ({ label: String(k + 1), value: k + 1 })).concat([{ label: 'Cancel', value: null }]) });
    if (k && st) check(k - 1);
  }
  function check(k) {
    const b = O.game.bingo, size = +b.size || 3, items = card(poolOf(c.set), b.seed, k, size), got = new Set(st.called);
    const hit = items.map(it => got.has(it)), line = lines(size).find(l => l.every(i => hit[i]));
    const grid = h('div', { class: 'bg-check', style: 'grid-template-columns:repeat(' + size + ',1fr)' }, items.map((it, i) =>
      h('div', { class: 'bg-cell' + (hit[i] ? ' hit' : '') + (line && line.includes(i) ? ' line' : '') }, hasPic(it) ? pic(it, 'pfill') : h('span', null, c.word(it)))));
    st.big.classList.remove('hide');
    st.big.replaceChildren(h('div', { class: 'bg-checkbox' }, h('div', { class: 'bg-ct' }, 'Card ' + (k + 1)), grid));
    if (line) { st.msg.textContent = 'Bingo! Card ' + (k + 1); c.sfx('fanfare'); }
    else { st.msg.textContent = 'Not yet! Keep going.'; c.sfx('aww'); }
  }
  function showCalled() {
    st.big.classList.remove('hide');
    st.big.replaceChildren(h('div', { class: 'bg-checkbox' }, h('div', { class: 'bg-ct' }, 'Called so far'),
      h('div', { class: 'bg-check', style: 'grid-template-columns:repeat(' + Math.max(3, Math.ceil(Math.sqrt(st.called.length))) + ',1fr)' },
        st.called.map(it => h('div', { class: 'bg-cell hit' }, hasPic(it) ? pic(it, 'pfill') : h('span', null, c.word(it)))))));
    st.msg.textContent = 'Check the card!';
  }

  return {
    id: 'bingo', teamTricks: false, name: 'Bingo', icon: '🎱', minItems: 9, noScore: true, noTimer: true, allItems: true, usable: hasVisual,
    blurb: 'Print the cards first. The iPad calls the words; the children cover them. A line wins!',
    printLabel: 'Print bingo cards',
    options: [
      { key: 'grid', label: 'Card size', choices: [['3', '3 × 3'], ['4', '4 × 4']], def: '3' },
      { key: 'face', label: 'Printed squares', choices: [['pic', 'Pictures'], ['word', 'Words'], ['both', 'Pictures + words'], ['blank', 'Blank (children write)']], def: 'pic' },
      { key: 'cards', label: 'Cards to print', choices: [['8', '8'], ['12', '12'], ['16', '16'], ['24', '24']], def: '12' },
      { key: 'call', label: 'Calling', choices: [['both', 'Picture + word'], ['pic', 'Picture'], ['word', 'Word only'], ['listen', 'Listen only']], def: 'both' }
    ],
    init(ctx) {
      c = ctx;
      st = { pool: poolOf(c.set), called: [], angle: 0, spinning: false };
      st.deck = shuffle(st.pool.slice());
      loadPics(st.deck);
      st.msg = h('div', { class: 'mm-msg bg-msg' }, 'Ready?');
      st.wheel = h('canvas', { class: 'bg-wheel' });
      st.wheel.onclick = spin;
      st.ptr = h('div', { class: 'bg-ptr' });
      st.wheelBox = h('div', { class: 'bg-wheelbox' }, st.ptr, st.wheel);
      st.big = h('div', { class: 'bg-big' });
      st.cardBox = h('div', { class: 'bg-cardbox' }, st.big);
      st.strip = h('div', { class: 'bg-strip' });
      st.area = h('div', { class: 'bc-area bg-main' }, st.wheelBox, st.cardBox, st.strip);
      st.btns = h('div', { class: 'wc-btns' });
      st.set = (...b) => { st.btns.innerHTML = ''; st.btns.append(...b.filter(Boolean)); };
      c.stage.append(h('div', { class: 'wc-wrap' }, st.msg, st.area, st.btns));
      c.onResize(layout);
      const b = O.game.bingo || {};
      if (b.setId !== c.set.id) toast('Tip: print the cards first (Print bingo cards in this game\'s options).');
    },
    start() { layout(); buttons(); },
    destroy() { c = null; st = null; },
    print(p) {
      const size = sizeOf(p.g), n = +p.g.cards || 12, pool = p.items;
      if (pool.length < size * size) return { sheet: h('p', null, 'This set needs at least ' + size * size + ' words for ' + size + ' × ' + size + ' cards.'), key: h('div'), instruction: '' };
      const seed = 1 + Math.floor(Math.random() * 1e6);
      const g = O.game.bingo = O.game.bingo || {}; Object.assign(g, { seed, setId: p.set.id, cards: n, size }); saveOpts();
      const sheet = h('div', { class: 'pr-bingo' }), key = h('div');
      for (let k = 0; k < n; k++) {
        const items = card(poolOf(p.set), seed, k, size);
        sheet.append(h('div', { class: 'pr-bcard' + (k && k % 2 === 0 ? ' pr-break' : '') },
          h('div', { class: 'pr-bhead' }, h('b', null, 'BINGO'), h('span', null, 'Card ' + (k + 1))),
          h('div', { class: 'pr-bgrid s' + size }, items.map(it => h('div', { class: 'pr-bcell' },
            p.g.face === 'blank' ? null : (p.g.face !== 'word' && hasPic(it)) ? pic(it) : null,
            p.g.face === 'word' || p.g.face === 'both' || (p.g.face !== 'blank' && !hasPic(it)) ? h('span', null, p.word(it)) : null)))));
      }
      if (p.g.face === 'blank') key.append(h('p', null, 'Words to write on the board: ' + poolOf(p.set).map(p.word).join(', ')));
      return { sheet, key, instruction: p.g.face === 'blank' ? 'Write ' + size * size + ' words from the board in your card.' : 'Listen. Cover the picture you hear. Shout "Bingo!" for a line.' };
    }
  };
})());

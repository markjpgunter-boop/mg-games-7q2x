'use strict';
/* ===================== POP DING GO: home, choose words, choose a game, start =====================
   Step 1 of the new look (24 Dec 2026). Only new.html loads this file, just before js/core/boot.js.
   Pop = words, Ding = game, Go = start. The screens are drawn into #scr-pdg; the games, the sets and the options are the
   ones from js/core/ and js/games/. Where the old code opens its own menus (Library.show, Hub.show), this file opens
   these screens instead. Still the old look: inside the games, the end screens, the editor and the Eiken section.
   The design is drawn for 1180 x 820; fit() scales it to the screen and lets the content spread to the edges. */
const PDG = (() => {
  const W = 1180, H = 820, BLUE = '#6BA2FF', YELLOW = '#FFD430', GREEN = '#5BC763';
  const R = ['22px 17px 24px 16px', '18px 24px 16px 22px', '24px 16px 22px 18px', '17px 22px 24px 16px', '22px 18px 17px 24px', '16px 24px 18px 21px'];
  const RC = ['26px 20px 28px 18px', '20px 28px 18px 26px', '28px 18px 26px 20px', '18px 26px 28px 20px'];
  const RG = ['30px 38px 26px 36px', '38px 26px 36px 28px', '28px 36px 38px 26px', '36px 28px 30px 38px', '26px 38px 28px 34px', '38px 30px 34px 26px'];
  const WG = [3, 7, 6, 5, 8, 2];   // which wobbly shape each big card gets: never the same one side by side
  const S = Object.assign({ book: 'GrapeSEED', unit: 1, kind: 'topic', tab: 'fav', game: '' }, LS.get('pdg.state', {}));
  let view = 'home', q = '', finding = false, own = null, started = false, panel = null, pickIv = 0;
  const keep = () => LS.set('pdg.state', { book: S.book, unit: S.unit, kind: S.kind, tab: S.tab, game: S.game });
  const img = (src, cls, alt) => h('img', { src: 'pics/pdg/' + src + '.webp', class: cls || '', alt: alt || '', draggable: 'false' });
  const ICON = {
    timer: ['M12.2 5.2c4.6-.1 7.9 3.4 7.8 7.9-.1 4.400-3.500 7.700-8 7.700-4.400 0-7.900-3.400-7.900-7.800 0-4.500 3.500-7.700 8.100-7.800z', 'M12 8.900v4.300l2.900 1.900M9.300 2.300l5.300-.1'],
    sound: ['M3.500 9.400l3.700-.2 5.100-4.300.2 14.300-5.200-4-3.700-.1z', 'M16 9.200c1.300 1.700 1.300 4 .1 5.700M18.900 6.800c2.500 3.100 2.500 7.400.1 10.500'],
    mute: ['M3.500 9.400l3.700-.2 5.100-4.300.2 14.300-5.200-4-3.700-.1z', 'M16.300 9.400l5.100 5.300M21.500 9.300l-5.300 5.500'],
    find: ['M10.600 3.800c3.900 0 6.900 2.900 6.900 6.700 0 3.900-3.100 6.900-6.900 6.900-3.900 0-6.800-3-6.800-6.800 0-3.900 3-6.800 6.800-6.800z', 'M15.900 15.700l4.700 4.700'],
    shut: ['M5.600 5.300l12.900 13.200M18.700 5.500L5.300 18.700'], back: ['M14.800 4.700l-7.300 7.500 7.600 7.200']
  };
  function icon(name, size, w) {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
    Object.entries({ viewBox: '0 0 24 24', width: size || 34, height: size || 34, fill: 'none', stroke: '#000', 'stroke-width': w || 3.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }).forEach(([k, v]) => s.setAttribute(k, v));
    ICON[name].forEach(d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); });
    return s;
  }

  /* ---------- the page the screens are drawn on ---------- */
  const fitBox = h('div', { class: 'pdg-fit' }), stage = h('div', { class: 'pdg-stage' });
  fitBox.append(stage); $('#scr-pdg').append(fitBox);
  function fit() {
    const r = fitBox.getBoundingClientRect(); if (!r.width || !r.height) return;
    const s = Math.min(r.width / W, r.height / H);
    stage.style.width = r.width / s + 'px'; stage.style.height = r.height / s + 'px'; stage.style.transform = 'scale(' + s + ')'; if (view === 'photo') pose();
  }
  window.addEventListener('resize', fit);
  if (window.visualViewport) visualViewport.addEventListener('resize', fit);

  /* ---------- word sets: books, units, kinds ---------- */
  const KINDS = { topic: 'Topics', song: 'Songs', chant: 'Chants', action: 'Actions', poster: 'Posters', poem: 'Poems', book: 'Big books', story: 'Stories', writer: 'Writing' };
  const LAST = 'Last used', MINE = 'My sets', ORDER = ['GrapeSEED', 'Shine On 3', 'Shine On 4', 'English Time 2', 'English Time 4', 'English Code 2'];
  /** Where a set lives: {book, unit, kind, name}. Everything not from a course book is in "My sets", grouped by its folder. */
  function place(s, packs) {
    const f = folderOf(s), t = shortTitle(s), gs = /^Unit (\d+)$/.exec(f), c = componentOf(s);
    if (gs) return { book: 'GrapeSEED', unit: +gs[1], kind: c ? c.kind : 'topic', name: c ? c.name : t };
    if (f === 'Christmas') return { book: 'Christmas', unit: 0, kind: '', name: t };
    if (f === 'Elementary Christmas Vocabulary') return { book: 'Christmas', unit: 0, kind: '', name: 'Elementary: ' + t.toLowerCase() };
    if (f && !['PEA Topics', 'Eiken 2'].includes(f) && (packs[s.id] || /^(Shine On|English Time|English Code) \d/.test(f))) {
      const u = /^Unit (\d+)\s+(.+)$/.exec(t); return { book: f, unit: u ? +u[1] : 0, kind: '', name: u ? u[2] : t };
    }
    return { book: MINE, unit: 0, kind: f || 'Other sets', name: f ? t : s.title };
  }
  function shelf() {
    const packs = LS.get('wg.packOf', {});
    return APP.sets.slice().sort(bySetOrder).map(s => Object.assign({ s }, place(s, packs)));
  }
  const books = all => { const have = [...new Set(all.map(x => x.book))], at = b => { const i = ORDER.indexOf(b); return i >= 0 ? i : b === 'Christmas' ? 98 : b === MINE ? 99 : 50; };
    if (!have.includes(MINE)) have.push(MINE);
    return [LAST].concat(have.sort((a, b) => at(a) - at(b) || a.localeCompare(b, undefined, { numeric: true }))); };
  /** Words and Phrases of the same song or story share one card. */
  function cards(list) {
    const out = [], at = new Map();
    list.forEach(x => {
      const c = componentOf(x.s), slot = c && c.part === 'Phrases' ? 'p' : 'w', key = c ? folderOf(x.s) + c.key : x.s.id;
      let card = at.get(key); if (!card || card[slot]) { card = { name: x.name, x }; out.push(card); at.set(key, card); }
      card[slot] = x.s;
    });
    return out;
  }
  const picked = () => Lesson.order();
  /** The words to play with: one set as it is, Words + Phrases of one song or story together, or a mix (as in Today's lesson). */
  let deckKey = '', deckNow = null;
  function deck() {
    const list = picked(); if (!list.length) return own;
    const key = list.map(s => s.id + s.updated + s.items.length).join('|'); if (key === deckKey) return deckNow;
    const comps = list.map(componentOf), same = list.length > 1 && comps.every((c, i) => c && c.key === comps[0].key && folderOf(list[i]) === folderOf(list[0]));
    deckKey = key; return deckNow = list.length === 1 ? list[0] : same ? Library.mix({ sets: list }) : Lesson.deck();
  }
  const nameOf = s => { const p = place(s, LS.get('wg.packOf', {})); return /^all words$/i.test(p.name) ? (p.unit ? 'Unit ' + p.unit : p.book) + ', all words' : p.name; };
  /** Chosen sets by name: Words and Phrases of one song count as one. */
  function groups() { const m = new Map(); picked().forEach(s => { const n = nameOf(s); if (!m.has(n)) m.set(n, []); m.get(n).push(s); }); if (!m.size && own) m.set(own.title, [own]); return m; }
  const wordsName = () => { const g = [...groups().keys()]; return g.length ? g[0] + (g.length > 1 ? ' + ' + (g.length - 1) : '') : ''; };
  function toggle(sets) {
    own = null; const all = sets.every(s => Lesson.picked.has(s.id));
    sets.forEach(s => all ? Lesson.picked.delete(s.id) : Lesson.picked.add(s.id)); Lesson.keep();
  }

  /* ---------- games ---------- */
  const look = id => PDG_LOOK[id] || [YELLOW, 'blob'];
  const gamePic = id => PDG_LOOK[id] ? img('games/' + id) : h('img', { src: GAME_ART[id] || '', alt: '', draggable: 'false' });
  const total = () => new Set(PDG_GROUPS.flatMap(g => g[3].filter(id => Games.get(id)))).size;
  /** Why this game can't be used with these words ('' = it can). */
  function why(g, set) {
    if (!set) return '';
    if (g.onlyFor && !g.onlyFor.test(set.title || '')) return 'English Code 2 Unit 5 only';
    if (g.gsFrom && gsUnit(set) < g.gsFrom) return 'GrapeSEED Unit ' + g.gsFrom + (g.gsFrom < 8 ? ' or later' : ' only');
    const valid = validItems(set);
    if (valid.length < (g.minItems || 1)) return 'Needs ' + plural(g.minItems, 'word') + ' or more';
    if (g.needs && valid.filter(g.usable).length < g.needs) return PDG_NEEDS[g.id];   // needs = how many words must fit (Shadow match)
    return g.usable && !valid.some(g.usable) ? PDG_NEEDS[g.id] || 'Needs words with pictures' : '';
  }
  function favourites(set) {
    const plays = O.plays || {}, ids = PDG_GROUPS.flatMap(g => g[3]);
    const most = ids.filter(id => plays[id] && Games.get(id)).sort((a, b) => plays[b] - plays[a]);
    return [...new Set(most.concat(PDG_FAV))].filter(id => Games.get(id) && !why(Games.get(id), set)).slice(0, 6);
  }

  /* ---------- parts used on several screens ---------- */
  function head(on) {
    const g = Games.get(S.game), wn = wordsName();
    const step = (key, pic, word, label, n, col, i) => h('button', { type: 'button', class: 'pdg-step pdg-b pdg-s-' + pic + (on === key ? ' pdg-w pdg-w' + n : ''), 'aria-current': on === key ? 'step' : null,
      style: 'border-radius:' + R[[1, 2, 3][i]] + (on === key ? ';--c:' + col : ''), onclick: () => go(key) }, img(pic), h('span', null, h('b', null, word), h('span', { class: 'pdg-step-l' }, label)));
    const sound = h('button', { type: 'button', class: 'pdg-ico pdg-b', style: 'border-radius:' + R[2], 'aria-label': 'Sound on or off', 'aria-pressed': O.sound ? 'true' : 'false', onclick: () => { O.sound = !O.sound; saveOpts(); draw(); Sfx.play('place'); } }, icon(O.sound ? 'sound' : 'mute'));
    return h('header', { class: 'pdg-head' },
      h('button', { type: 'button', class: 'pdg-logo', 'aria-label': 'Pop Ding Go home page', onclick: () => go('home') }, img('logo')),
      h('nav', { class: 'pdg-steps', 'aria-label': 'Three steps' },
        step('words', 'pop', 'Pop!', on === 'words' ? 'Choose words' : wn || 'Choose words', 6, BLUE, 0), img('arrow', 'pdg-arrow'),
        step('games', 'ding', 'Ding!', on === 'games' || !g ? 'Choose a game' : g.name, 6, YELLOW, 1), img('arrow', 'pdg-arrow'),
        step('start', 'go', 'Go!', 'Start', 3, GREEN, 2)),
      h('div', { class: 'pdg-tools' }, h('button', { type: 'button', class: 'pdg-ico pdg-b', style: 'border-radius:' + R[0], 'aria-label': 'Timer', onclick: () => ClassTimer.open() }, icon('timer')), sound));
  }
  /** Three (or four) of a set's pictures in a strip; words when it has none. */
  function strip(s, n) {
    const pics = s.items.filter(hasPic).slice(0, n);
    if (pics.length) return h('span', { class: 'pdg-strip', style: '--n:' + n }, pics.map(i => pic(i)));
    const w = validItems(s).slice(0, 3).map(i => norm(i.word));
    return h('span', { class: 'pdg-strip pdg-strip-w' }, w.length && w[0].split(' ').length > 3 ? w[0] : w.join(', ') || 'No words yet');
  }
  /* No time limits by themselves (Mark, 24 Dec). A limit is chosen under "More choices" for the game that is about to start;
     choosing a game again (here or in the switch menu), or opening the page, takes it off. */
  const noLimit = () => { if (O.timer !== 'none') { O.timer = 'none'; saveOpts(); } };
  noLimit(); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.gsw-g')) noLimit(); }, true);
  if (!O.bubbles48) { O.bubbles48 = 1; if (O.game.imagequiz) delete O.game.imagequiz.grid; saveOpts(); }   // once: Image quiz starts on 48 bubbles now
  const LIMITS = [['none', 'None'], [60, '1 min'], [180, '3 min'], [300, '5 min'], [600, '10 min']], limit = () => O.timer === 'down' ? +O.seconds : 'none';
  const pick = id => { S.game = id; keep(); noLimit(); go('start'); };
  function peek(who, x, up, tall) { const e = img('cast/' + who, 'pdg-peek'); e.style.cssText = 'left:' + x + '%;top:-' + up + 'px;height:' + tall + 'px'; return e; }
  /** A big game card with a creature peeking over it. */
  function bigCard(id, i, text, set) {
    const g = Games.get(id), [col, who] = look(id), [x, up, tall] = PDG_PEEK[who] || PDG_PEEK.blob, no = why(g, set);
    return h('button', { type: 'button', class: 'pdg-g' + (no ? ' off' : ''), 'data-game': id, onclick: () => pick(id) },
      peek(who, x, up, tall), h('span', { class: 'pdg-f pdg-w pdg-w' + WG[i % 6], style: 'border-radius:' + RG[i % 6] + ';--c:' + (no ? 'transparent' : col) },
        h('span', { class: 'pdg-f-pic' }, no ? h('span', { class: 'pdg-no' }, no) : gamePic(id)),
        h('span', { class: 'pdg-f-t' }, g.name, text && h('small', null, text))));
  }
  /** A small game card: no colour and a reason when it can't be used with these words. */
  function tile(id, i, set) {
    const g = Games.get(id), no = why(g, set);
    return h('button', { type: 'button', class: 'pdg-tile pdg-w pdg-wv pdg-b' + (no ? ' off' : ''), style: 'border-radius:' + R[i % 6] + ';--c:' + (no ? 'transparent' : look(id)[0]), 'data-game': id, onclick: () => pick(id) },
      h('span', { class: 'pdg-tile-pic' }, no ? h('span', { class: 'pdg-no' }, no) : gamePic(id)), h('span', { class: 'pdg-tile-t' }, g.name));
  }
  /* ---------- the magnifier (Mark, 24 Dec: "like a ball magnifier", and the games may not cover each other) ----------
     The "Cartesian fisheye" (Sarkar and Brown, 1992; well known from Mike Bostock's page bost.ocks.org/mike/fisheye), written new for these cards.
     Every column and every row is stretched near the mouse and squeezed a little towards the edges, as under a glass ball. Order and edges stay, so a
     game always keeps a place of its own: nothing overlaps, nothing is cut off, and the point under the mouse stays where it is.
     STRONG = how much it bulges, for the small cards and for the big ones. No effect with a finger (the iPad). */
  const LENS = false;   // OFF: Mark tried it and didn't like it (24 Dec, 22:49). Kept for later: true = on again
  if (LENS) { const STRONG = { small: .68, big: .4 }, HEAD = 74, M = { x: 0, y: 0, tx: 0, ty: 0, k: 0, on: false, raf: 0, last: 0, cards: [], heads: [], root: null };   // HEAD = the creature that looks over a big card
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const spot = e => { let x = 0, y = 0; for (let p = e; p && p !== stage; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; } return { e, l: x, t: y, r: x + e.offsetWidth, b: y + e.offsetHeight }; };   // where it is without the lens, before scrolling
    function measure() {
      M.root = stage.firstElementChild; const all = [...stage.querySelectorAll('[data-game]')]; M.cards = all.map(spot); M.heads = []; if (!all.length) return;
      M.scroll = all[0].closest('.pdg-scroll'); M.big = all[0].classList.contains('pdg-g'); const list = M.scroll && M.scroll.classList.contains('pdg-every'), area = spot(list ? M.scroll : all[0].parentNode);
      M.fixed = !!list; M.home = !list && !!M.scroll;
      M.area = M.home ? { l: area.l - 28, r: area.r + 28, t: area.t - HEAD - 22, b: area.b + 26 } : { l: area.l + 4, r: area.r - 4, t: area.t, b: area.b };   // the list: what you see of it; else the block with the big cards
      if (list) M.heads = [...M.scroll.querySelectorAll('.pdg-every-h')].map(spot);
      const g = getComputedStyle(all[0].parentNode); M.gx = parseFloat(g.columnGap) / 2; M.gy = (M.big ? 8 : parseFloat(g.rowGap)) / 2; M.end = Math.max(...M.cards.map(c => c.b));
    }
    /** One direction: stretched around p, squeezed towards lo and hi; p, lo and hi stay in place. */
    const fish = (p, lo, hi, k) => v => { const m = v < p ? p - lo : hi - p, d = Math.abs(v - p); return v <= lo || v >= hi || m <= 0 ? v : p + (v < p ? -1 : 1) * m * (k + 1) * d / (k * d + m); };
    function frame(now) {
      M.raf = 0; const dt = Math.min(.05, (now - M.last) / 1000 || .016); M.last = now; if (M.root !== stage.firstElementChild || !M.cards.length || !M.cards[0].e.isConnected) measure(); if (!M.cards.length) { M.k = 0; return; }
      const sc = M.scroll ? M.scroll.scrollTop : 0, off = M.fixed ? 0 : sc, A = { l: M.area.l, r: M.area.r, t: M.area.t - off, b: M.area.b - off };
      const near = M.on && !panel && M.tx > A.l && M.tx < A.r && M.ty > A.t && M.ty < Math.min(A.b, M.end - sc + 40);
      if (M.k < .02) { M.x = M.tx; M.y = M.ty; } const slow = v => still.matches ? 1 : 1 - Math.exp(-dt * v), goal = near ? 1 : 0;
      if (near) { M.x += (M.tx - M.x) * slow(18); M.y += (M.ty - M.y) * slow(18); } M.k += (goal - M.k) * slow(9); if (!near && M.k < .004) M.k = 0;
      const px0 = clamp(M.x, A.l, A.r), py0 = clamp(M.y, A.t, A.b), k = (M.big ? STRONG.big : STRONG.small) * M.k, X = fish(px0, A.l, A.r, k), Y = fish(py0, A.t, A.b, k), head = M.big ? HEAD : 0;
      if (!M.k) { M.cards.concat(M.heads).forEach(c => { c.e.style.transform = c.e.style.transformOrigin = ''; }); M.heads.forEach(c => c.e.style.removeProperty('--hz')); return; }
      M.cards.forEach(c => {
        const x0 = c.l - M.gx, x1 = c.r + M.gx, y0 = c.t - sc - head - M.gy, y1 = c.b - sc + M.gy, a = X(x0), b = X(x1), u = Y(y0), v = Y(y1), z = Math.min((b - a) / (x1 - x0), (v - u) / (y1 - y0));
        // the card fills its place as far as its shape allows, and leans towards the mouse with what is left over
        const left = a + clamp((px0 - a) / (b - a), 0, 1) * (b - a - (x1 - x0) * z) + M.gx * z, top = u + clamp((py0 - u) / (v - u), 0, 1) * (v - u - (y1 - y0) * z) + (M.gy + head) * z;
        c.e.style.transformOrigin = '0 0'; c.e.style.transform = 'translate(' + (left - c.l).toFixed(2) + 'px,' + (top - c.t + sc).toFixed(2) + 'px) scale(' + z.toFixed(4) + ')';
      });
      M.heads.forEach(c => { const t = c.t - sc - 12, b = c.b - sc; c.e.style.transform = 'translateY(' + (Y(b) - b).toFixed(2) + 'px)'; c.e.style.setProperty('--hz', Math.min(1, (Y(b) - Y(t)) / (b - t)).toFixed(4)); });
      if (Math.abs(M.tx - M.x) + Math.abs(M.ty - M.y) > .1 && near || Math.abs(goal - M.k) > .001) go1();
    }
    const go1 = () => { if (!M.raf) { if (performance.now() - M.last > 100) M.last = performance.now() - 16; M.raf = requestAnimationFrame(frame); } };
    stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') { M.on = false; go1(); return; } const b = stage.getBoundingClientRect(), s = b.width / stage.offsetWidth; M.tx = (e.clientX - b.left) / s; M.ty = (e.clientY - b.top) / s; M.on = true; go1(); });
    stage.addEventListener('pointerleave', () => { M.on = false; go1(); }); stage.addEventListener('scroll', () => { if (M.on) go1(); }, true); window.addEventListener('resize', () => { M.root = null; }); window.addEventListener('load', () => { M.root = null; });
  }
  const btn = (label, cls, style, onclick, extra) => h('button', Object.assign({ type: 'button', class: 'pdg-btn pdg-b ' + cls, style, onclick }, extra || {}), label);

  /* ---------- 1. home ---------- */
  function home() {
    const set = deck(), g = Games.get(S.game) || Games.get(favourites(set)[0]), pics = set ? set.items.filter(hasPic).slice(0, 4) : [];
    const box = (n, r, col, ...kids) => h('span', { class: 'pdg-box pdg-f pdg-w pdg-w' + n, style: 'border-radius:' + r + ';--c:' + col }, kids);
    const step = (pic, cls, on, b) => h('button', { type: 'button', class: 'pdg-g pdg-hstep ' + cls, onclick: () => { PdgShow.voice(pic); on(); } }, img(pic), b);
    const words = Object.keys(PDG_HOME).filter(id => Games.get(id));
    return h('div', { class: 'pdg-home pdg-scroll' },
      h('header', { class: 'pdg-top' },
        h('nav', null, h('button', { type: 'button', class: 'pdg-link', onclick: () => go('words') }, 'Word sets'), h('button', { type: 'button', class: 'pdg-link', onclick: () => go('games') }, 'Games')),
        img('badge', 'pdg-badge', 'Pop Ding Go'),
        h('nav', { class: 'end' }, h('button', { type: 'button', class: 'pdg-link', onclick: () => ClassTimer.open() }, 'Timer'), h('a', { class: 'pdg-link', href: 'index.html' }, 'Normal page'))),
      h('section', { class: 'pdg-hero' }, img('cast/bean', 'pdg-side l'), img('cast/tall', 'pdg-side r'),
        h('h1', null, 'English games for the whole class'), h('p', null, 'Pick your words, pick a game and play it together on the big screen.'),
        h('div', { class: 'pdg-three' },
          step('pop', 'pop', () => go('words'), box(8, '44px 34px 50px 32px', BLUE, h('span', { class: 'pdg-box-h' }, h('b', null, 'Pop!'), h('span', null, 'Words')), h('span', { class: 'pdg-box-n' }, wordsName() || 'Choose your words'),
            pics.length ? h('span', { class: 'pdg-box-pics', style: 'border-radius:22px 17px 24px 16px' }, pics.map(i => pic(i))) : h('span', { class: 'pdg-box-pics pdg-box-empty', style: 'border-radius:22px 17px 24px 16px' }, set ? 'No pictures in this set' : 'Tap Pop to start'))),
          img('arrow', 'pdg-harrow'),
          step('ding', 'ding', () => go('games'), box(1, '34px 48px 36px 46px', YELLOW, h('span', { class: 'pdg-box-h' }, h('b', null, 'Ding!'), h('span', null, 'Game')), h('span', { class: 'pdg-box-n' }, g ? g.name : 'Choose a game'),
            h('span', { class: 'pdg-box-pics one', style: 'border-radius:18px 24px 16px 22px' }, g && gamePic(g.id)))),
          img('arrow', 'pdg-harrow'),
          step('go', 'go', () => { if (g && !S.game) { S.game = g.id; keep(); } go('start'); }, box(2, '50px 36px 44px 34px', GREEN, h('b', { class: 'pdg-box-go' }, 'Go!'))))),
      h('section', { class: 'pdg-play' }, h('h2', null, 'What shall we play?'), h('div', { class: 'pdg-cards' }, words.map((id, i) => bigCard(id, i, PDG_HOME[id], null))),
        h('div', { class: 'pdg-mid' }, btn('See all ' + total() + ' games', 'pdg-w pdg-w2 pdg-all', '--c:' + YELLOW, () => { S.tab = 'all'; keep(); go('games'); }))),
      h('section', { class: 'pdg-notes' }, [['One big screen', 'Put it on the TV and play.', 'The children need no tablets.'], ['Your words', 'Use the words your class is learning. You can mix sets too.', ''], ['Your pace', 'You decide what is right.', 'You decide when to go on.']]
        .map(([t, a, b]) => h('div', null, h('h2', null, t), h('p', null, a, b && h('br'), b)))),
      h('footer', { class: 'pdg-crowd' }, [['blob', 252, 20], ['potato', 168, 34], ['shaggy', 224, 30], ['cloud', 214, 24], ['bigeye', 240, 22]].map(([n, tall, top]) => { const e = img('cast/' + n); e.style.cssText = 'height:' + tall + 'px;margin-top:' + top + 'px'; return e; })));
  }

  /* ---------- 2. choose words ---------- */
  function wordsScreen() {
    const all = shelf(), bk = books(all); if (!bk.includes(S.book)) S.book = bk[1];
    const text = q.trim().toLowerCase(), inBook = all.filter(x => x.book === S.book);
    const units = [...new Set(inBook.map(x => x.unit))].filter(u => u > 0).sort((a, b) => a - b), unit = units.includes(S.unit) ? S.unit : units[0] || 0;
    const here = inBook.filter(x => !units.length || x.unit === unit || (x.unit === 0 && unit === units[0]));
    const kinds = S.book === 'GrapeSEED' ? Object.keys(KINDS).filter(k => here.some(x => x.kind === k)) : [...new Set(here.map(x => x.kind))].filter(Boolean);
    const kind = kinds.includes(S.kind) ? S.kind : kinds[0], recent = LS.get('pdg.recent', []);
    const list = text ? all.filter(x => x.s.title.toLowerCase().includes(text) || x.name.toLowerCase().includes(text) || x.s.items.some(i => i.word.toLowerCase().includes(text))).slice(0, 60)
      : S.book === LAST ? recent.map(id => all.find(x => x.s.id === id)).filter(Boolean) : here.filter(x => kinds.length < 2 || x.kind === kind);
    const showKinds = !text && S.book !== LAST && kinds.length > 1, few = APP.sets.length < 2;
    const tab = (label, on, col, r, cls, onclick) => h('button', { type: 'button', class: cls + ' pdg-wv pdg-b' + (on ? ' on pdg-w' : ''), 'aria-pressed': on ? 'true' : 'false', style: 'border-radius:' + r + (on ? ';--c:' + col : ''), onclick }, label);
    const card = (c, i) => {
      const w = c.w && Lesson.picked.has(c.w.id), p = c.p && Lesson.picked.has(c.p.id), two = c.w && c.p, s = c.w || c.p, tap = sets => () => { toggle(sets); draw(); };
      const where = text || S.book === LAST ? (c.x.book === MINE ? c.x.kind : c.x.book + (c.x.unit ? ' ' + c.x.unit : '')) : '';
      return h('div', { class: 'pdg-card pdg-w pdg-wv' + (two ? ' two' : ''), style: 'border-radius:' + RC[i % 4] + ';--c:' + (w || p ? BLUE : 'transparent') },
        h('button', { type: 'button', class: 'pdg-card-m', 'aria-pressed': w || p ? 'true' : 'false', onclick: tap([s]) }, strip(s, 3), h('span', { class: 'pdg-card-n' }, c.name),
          !two && h('span', { class: 'pdg-card-c' }, setCount(s)), where && h('span', { class: 'pdg-card-c' }, where)),
        two && h('span', { class: 'pdg-two' }, h('button', { type: 'button', class: w ? 'on' : '', 'aria-pressed': w ? 'true' : 'false', onclick: tap([c.w]) }, 'Words ' + validItems(c.w).length),
          h('button', { type: 'button', class: p ? 'on' : '', 'aria-pressed': p ? 'true' : 'false', onclick: tap([c.p]) }, 'Phrases ' + validItems(c.p).length)),
        (w || p) && img('star', 'pdg-star', 'chosen'));
    };
    const cs = cards(list), chosen = groups(), set = deck(), count = set ? validItems(set).length : 0;
    const find = h('input', { class: 'pdg-find', type: 'search', placeholder: 'Find a set or a word', autocomplete: 'off', value: q, 'aria-label': 'Find a set or a word', oninput: e => { q = e.target.value; draw(true); } });
    return h('div', { class: 'pdg-page' }, head('words'),
      h('div', { class: 'pdg-body' },
        h('nav', { class: 'pdg-tabs pdg-scroll', 'aria-label': 'Books' }, bk.map((b, i) => tab(b, b === S.book && !text, BLUE, R[i % 6], 'pdg-tab', () => { S.book = b; S.kind = b === 'GrapeSEED' ? 'topic' : ''; q = ''; finding = false; keep(); draw(); }))),
        h('main', { class: 'pdg-main' },
          h('div', { class: 'pdg-units' },
            finding ? find : units.length ? [h('span', { class: 'pdg-unit-l' }, 'Unit'), units.map((u, i) => tab(u, u === unit, BLUE, R[(i + 2) % 6], 'pdg-unit', () => { S.unit = u; keep(); draw(); }))] : h('h1', null, S.book),
            h('button', { type: 'button', class: 'pdg-ico pdg-b pdg-findb' + (finding ? ' pdg-w pdg-w4' : ''), style: 'border-radius:' + R[3] + ';--c:' + BLUE, 'aria-label': finding ? 'Close the search' : 'Find a set', onclick: () => { finding = !finding; q = ''; draw(); if (finding) stage.querySelector('.pdg-find').focus(); } }, icon(finding ? 'shut' : 'find'))),
          showKinds && h('div', { class: 'pdg-kinds pdg-scrollx' }, kinds.map((k, i) => tab(KINDS[k] && S.book === 'GrapeSEED' ? KINDS[k] : k, k === kind, BLUE, R[(i + 4) % 6], 'pdg-kind', () => { S.kind = k; keep(); draw(); }))),
          h('div', { class: 'pdg-scroll pdg-shelf', 'data-keep': 'shelf' + S.book + unit + kind },
            cs.length ? h('div', { class: 'pdg-grid' }, cs.map(card)) : h('p', { class: 'pdg-empty' }, few ? 'Your word sets are loading. The first time takes a little while.' : text ? 'No sets match.' : S.book === LAST ? 'The sets you play with will show up here.' : 'No sets here yet.'),
            S.book === MINE && !text && h('p', { class: 'pdg-later' }, 'To make, change or import a set, use the ', h('a', { href: 'index.html' }, 'normal page'), ' for now.')))),
      h('div', { class: 'pdg-foot' },
        h('div', { class: 'pdg-pop' }, img('pop', '', 'Pop, with your words in his mouth'), h('span', null, count || '')),
        h('section', { class: 'pdg-chosen', 'aria-label': 'Your words' }, h('div', { class: 'pdg-chips pdg-scrollx' }, [...chosen].map(([n, sets]) =>
          h('button', { type: 'button', class: 'pdg-chip pdg-b', 'aria-label': 'Take out ' + n, onclick: () => { own = null; sets.forEach(s => Lesson.picked.delete(s.id)); Lesson.keep(); draw(); } }, h('span', null, n), icon('shut', 22, 4.6))),
          chosen.size < 2 && h('span', { class: 'pdg-hint' }, chosen.size ? 'Tap another set to mix them.' : 'Tap a set. Pop holds your words.')),
          chosen.size > 2 && h('button', { type: 'button', class: 'pdg-clear', onclick: () => { own = null; Lesson.picked.clear(); Lesson.keep(); draw(); } }, 'Clear')),
        h('button', { type: 'button', class: 'pdg-next pdg-b' + (count ? ' pdg-w pdg-w2' : ' off'), 'aria-disabled': count ? null : 'true', style: '--c:' + YELLOW, onclick: () => count ? go('games') : toast('Tap a set first.') }, img('ding'), 'Choose a game')));
  }

  /* ---------- 3. choose a game ---------- */
  function gamesScreen() {
    const set = deck(), tabs = [['fav', 'Favourites', ''], ['all', 'All games', total()]].concat(PDG_GROUPS.map(g => [g[0], g[1], g[3].filter(id => Games.get(id)).length]));
    const cur = PDG_GROUPS.find(g => g[0] === S.tab), W7 = [7, 1, 4, 3, 2, 7, 5, 1, 6, 8];
    let main;
    const big = (ids, cols) => h('main', { class: 'pdg-cards pdg-fill c' + cols }, ids.map((id, i) => bigCard(id, i, '', set)));
    if (S.tab === 'all') main = h('main', { class: 'pdg-scroll pdg-every', 'data-keep': 'every' }, PDG_GROUPS.map(([k, name, who, ids]) => { const l = ids.filter(id => Games.get(id)); return l.length && h('section', null,
      h('div', { class: 'pdg-every-h' }, img('cast/' + who), h('h2', null, name), h('span', null, l.length)), h('div', { class: 'pdg-tiles' }, l.map((id, i) => tile(id, i, set)))); }));
    else if (cur) { const l = cur[3].filter(id => Games.get(id)); main = l.length <= 6 ? big(l, l.length === 3 || l.length > 4 ? 3 : 2) : h('main', { class: 'pdg-scroll pdg-every', 'data-keep': S.tab }, h('div', { class: 'pdg-tiles' }, l.map((id, i) => tile(id, i, set)))); }
    else main = big(favourites(set), 3);
    return h('div', { class: 'pdg-page' }, head('games'),
      h('div', { class: 'pdg-body pdg-body-g' },
        h('div', { class: 'pdg-left' },
          h('nav', { class: 'pdg-tabs pdg-scroll', 'aria-label': 'Kinds of game' }, tabs.map(([k, name, n], i) => { const on = k === (cur || S.tab === 'all' ? S.tab : 'fav'); return h('button', { type: 'button', class: 'pdg-tab pdg-gtab pdg-b' + (on ? ' on pdg-w pdg-w' + W7[i % 10] : ''), 'aria-pressed': on ? 'true' : 'false',
            style: 'border-radius:' + R[i % 6] + ';--c:' + YELLOW, onclick: () => { S.tab = k; keep(); draw(); } }, name, h('span', null, n)); })),
          h('div', { class: 'pdg-surprise' }, img('ding'), btn('Surprise me!', 'pdg-w pdg-w1', '--c:' + YELLOW, surprise))),
        main));
  }
  /** Ding spins through the games that work with these words and stops on one. */
  function surprise() {
    const set = deck(), can = [...new Set(PDG_GROUPS.flatMap(g => g[3]))].filter(id => Games.get(id) && !why(Games.get(id), set)); if (!can.length) return;
    clearInterval(pickIv); closePanel();
    const pics = h('div', { class: 'pdg-sur-pic' }), name = h('h1', null); let id = '', n = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 12;
    const turn = () => { let p; do { p = can[Math.floor(Math.random() * can.length)]; } while (p === id && can.length > 1); id = p; pics.replaceChildren(gamePic(id)); name.textContent = Games.get(id).name; Sfx.play('tile'); if (--n <= 0) { clearInterval(pickIv); Sfx.play('correct'); } };
    panel = h('section', { class: 'pdg-sur', 'aria-label': 'Surprise game' }, h('div', { class: 'pdg-sur-l' }, h('span', null, 'Ding!'), img('ding')),
      h('div', { class: 'pdg-sur-r' }, h('div', { class: 'pdg-sur-card pdg-w pdg-w3', style: '--c:' + YELLOW }, pics, name),
        h('div', { class: 'pdg-sur-b' }, h('button', { type: 'button', class: 'pdg-btn pdg-b pdg-sur-x', 'aria-label': 'Back to the games', onclick: () => { clearInterval(pickIv); closePanel(); } }, icon('back', 46)),
          btn('Another one', '', '', surprise), btn('Play it', 'pdg-w pdg-w1 pdg-sur-go', '--c:' + GREEN, () => { clearInterval(pickIv); pick(id); }))));
    stage.append(panel); turn(); if (n > 0) pickIv = setInterval(turn, 95);
  }

  /* ---------- 4. start ---------- */
  const setOpt = (g, key, v) => { (O.game[g.id] = O.game[g.id] || {})[key] = v; saveOpts(); };
  /** "Who is playing?" for this game: {off, on, is, nums, num, …}, or null when there is nothing to choose. */
  function who(g, go) {
    const opt = k => (g.options || []).find(o => o.key === k && (!o.show || o.show(go))), count = { nums: [2, 3, 4], num: +O.teamCount || 2, setNum: n => { O.teamCount = n; saveOpts(); } };
    if (PDG_TEAMS[g.id]) return Object.assign({ always: true }, count, { nums: PDG_TEAMS[g.id] });
    const t = opt('teams'); if (t) {
      const vals = t.choices.map(c => String(c[0])), nums = vals.map(Number).filter(n => n > 1);
      if (vals.includes('on')) return Object.assign({ is: go.teams === 'on', off: () => setOpt(g, 'teams', 'off'), on: () => setOpt(g, 'teams', 'on') }, count);
      const as = n => t.choices.find(c => +c[0] === n)[0];
      return { always: !vals.includes('off'), is: String(go.teams) !== 'off', nums, num: +go.teams || nums[0], off: () => setOpt(g, 'teams', 'off'), on: () => setOpt(g, 'teams', as(nums[0])), setNum: n => setOpt(g, 'teams', as(n)) };
    }
    for (const [k, a, b] of [['mode', 'class', 'teams'], ['players', 'solo', 'teams'], ['mode', 'look', 'keep']]) {
      const o = opt(k); if (o && o.choices.some(c => c[0] === a) && o.choices.some(c => c[0] === b)) return Object.assign({ is: go[k] === b, off: () => setOpt(g, k, a), on: () => setOpt(g, k, b) }, count);
    }
    return null;
  }
  /** "How long?": the game's own number of rounds or turns, if it has one, or what PDG_ASK says. (The time limit is under "More choices".) */
  function long(g, go) {
    const opt = k => (g.options || []).find(o => o.key === k && (!o.show || o.show(go))), first = ['rounds', 'turns', 'drops', 'qs', 'len', 'length', 'goal', 'layers', 'need'].map(opt).find(Boolean), list = PDG_ASK[g.id] ? PDG_ASK[g.id].map(opt).filter(Boolean) : first ? [first] : [];
    return list.map(o => ({ short: o.short, label: /^length|^race$/i.test(o.label) ? 'How long?' : o.label, choices: o.choices, value: go[o.key], set: v => setOpt(g, o.key, v) }));
  }
  /** The game's themes, maps or characters as small pictures: {label, list: [{v, name, pic, on}], big = the picture for the card}, or null. */
  function themes(g, go) {
    const Z = PDG_THEMES[g.id], o = Z && (g.options || []).find(o => o.key === Z.key && (!o.show || o.show(go))); if (!o) return null;
    const now = String(go[o.key]), real = v => v === 'auto' && Z.today ? String(Z.today()) : v, has = v => !['mix', 'auto', 'off'].includes(v);
    return { label: Z.label, big: has(real(now)) && !['missing', 'gameshow'].includes(g.id) ? 'themes/' + g.id + '-' + real(now) : '', set: v => setOpt(g, o.key, v), list: o.choices.map(([v, l]) => ({ v, name: Z.short[v] || l, on: String(v) === now, pic: has(real(String(v))) ? 'themes/' + g.id + '-' + real(String(v)) + '-s' : '', sign: v === 'off' ? '–' : '?' })) };
  }
  function startScreen() {
    const g = Games.get(S.game), set = deck(), opts = gopt(g), no = why(g, set), halt = set && !no && g.stop ? g.stop(set) : '', mix = set && !no && g.mix ? g.mix(set) : [], note = set && !no && g.note ? g.note(set) : '',   // halt = what is still missing before Go! (Odd one out: a second set), mix = sets that go well with this one
       [col, friend] = look(g.id), P = who(g, opts), T = long(g, opts), Z = themes(g, opts), [x] = PDG_PEEK[friend] || [55], small = mix.length > 0 || !!(g.stop && note) || T.length > 3 || Z && T.length + (P ? 1 : 0) > 2;
    const choice = (label, on, i, onclick, cls) => h('button', { type: 'button', class: 'pdg-choice pdg-b pdg-wv' + (on ? ' pdg-w' : '') + (cls || ''), 'aria-pressed': on ? 'true' : 'false', style: 'border-radius:' + R[(i + 3) % 6] + ';--c:' + GREEN, onclick: () => { onclick(); draw(); } }, label);
    return h('div', { class: 'pdg-page' }, head('start'),
      h('div', { class: 'pdg-start' + (Z ? ' z' : '') },
        h('div', { class: 'pdg-show' }, peek(friend, x, 84, 160), h('div', { class: 'pdg-show-f pdg-w pdg-w8', style: '--c:' + (no ? 'transparent' : col) }, h('div', { class: 'pdg-show-p' }, Z && Z.big ? img(Z.big) : gamePic(g.id)),
          h('div', { class: 'pdg-show-t' }, h('h1', null, g.name), h('p', null, PDG_TEXT[g.id] || g.blurb)))),
        h('section', { class: 'pdg-choices', 'aria-label': 'Choices' },
          mix.length > 0 && h('div', { class: 'pdg-mix' }, h('h2', null, 'Mix it with'), h('div', { class: 'pdg-row' }, mix.map((s, i) => choice(nameOf(s), false, i + 2, () => toggle([s]))))),
          P && !(P.always && P.nums.length < 2) && h('div', Z && small ? { class: 'pdg-ask' } : null, h('h2', null, P.always ? 'How many teams?' : Z && small ? 'Who plays?' : 'Who is playing?'),
            !P.always && h('div', { class: 'pdg-row' }, choice('Whole class', !P.is, 0, P.off, ' wide'), choice('Teams', P.is, 1, P.on)),
            (P.always || P.is) && P.nums.length > 1 && h('div', { class: 'pdg-row' }, P.nums.map((n, i) => choice(n, n === P.num, i, () => P.setNum(n))))),
          T.map(t => h('div', small ? { class: 'pdg-ask' } : null, h('h2', null, small && t.short || t.label), h('div', { class: 'pdg-row ' + (t.choices.length === 4 || t.choices.length > 4 && t.choices.length < 8 && t.choices.every(x => String(x[1]).length < 3) ? 'four' : 'wrap') }, t.choices.map(([v, l], i) => choice(l, String(v) === String(t.value), i + 1, () => t.set(v)))))),
          note && h('p', { class: 'pdg-note' }, note),
          h('div', { class: 'pdg-more' }, h('button', { type: 'button', class: 'pdg-under pdg-b', onclick: () => choices(g) }, 'More choices'),
            !g.noTimer && limit() !== 'none' && h('span', { class: 'pdg-lim' }, 'Time limit: ' + LIMITS.find(l => l[0] === limit())[1]),
            g.print && set && !no && h('button', { type: 'button', class: 'pdg-under pdg-b', onclick: () => Print.open(g, set) }, g.printLabel || 'Print worksheet')),
          Z ? h('div', { class: 'pdg-themes' }, h('h2', null, Z.label), h('div', { class: 'pdg-tiles', style: '--cols:' + (Z.list.length < 4 ? 3 : Z.list.length > 8 && (P || T.length) ? 5 : 4) + ';--rows:' + Math.ceil(Z.list.length / (Z.list.length < 4 ? 3 : Z.list.length > 8 && (P || T.length) ? 5 : 4)) },
            Z.list.map((q, i) => h('button', { type: 'button', class: 'pdg-tile pdg-b pdg-wv' + (q.on ? ' pdg-w' : ''), 'aria-pressed': q.on ? 'true' : 'false', style: '--c:' + GREEN + ';border-radius:' + R[(i + 2) % 6], onclick: () => { Z.set(q.v); draw(); } }, h('span', { class: 'pdg-tile-p' }, q.pic ? img(q.pic) : h('b', null, q.sign)), h('span', { class: 'pdg-tile-n' }, q.name))))) : h('div', { class: 'pdg-gap' }),
          no || !set || halt ? h('button', { type: 'button', class: 'pdg-go off pdg-b', onclick: () => go(set && !halt ? 'games' : 'words') }, h('span', { class: 'pdg-go-no' }, h('b', null, no || halt || 'Pop needs some words'), h('span', null, halt ? 'Tap one at the top, or tap here for all the words.' : set ? 'Choose another game, or tap Pop for other words.' : 'Tap here to choose them.')))
            : h('button', { type: 'button', class: 'pdg-go pdg-b pdg-w pdg-w1', style: '--c:' + GREEN, onclick: () => { PdgShow.voice('go'); play(); } }, img('go'), 'Go!'))));
  }
  /** The normal page's settings for every game, without the timer (a limit belongs to one game here). */
  function everyGame(redraw) { const p = Hub.settings(redraw); [...p.children].forEach(e => { const l = e.querySelector('.opt-l'); if (l && /^(Timer|Count down from)$/.test(l.textContent)) e.remove(); }); return p; }
  /** Every option this game has, and the settings for every game. */
  function choices(g) {
    closePanel(); let tab = 'game', more = false; const set = deck() || newSet('');
    const body = h('div', { class: 'pdg-scroll pdg-pan-b' }), tabs = h('div', { class: 'pdg-pan-t' });
    const redraw = () => {
      const top = body.scrollTop, go = gopt(g), hasMore = (g.options || []).some(d => d.more && (!d.show || d.show(go)));
      tabs.replaceChildren(...[['game', g.name], ['every', 'Every game']].map(([k, l], i) => h('button', { type: 'button', class: 'pdg-choice pdg-b' + (tab === k ? ' pdg-w pdg-w' + (i ? 5 : 2) : ''), 'aria-pressed': tab === k ? 'true' : 'false', style: 'border-radius:' + R[i + 1] + ';--c:' + GREEN, onclick: () => { tab = k; body.scrollTop = 0; redraw(); } }, l)));
      body.replaceChildren(...(tab === 'game' ? [
        h('p', { class: 'pdg-pan-i' }, g.blurb),
        ...(g.options || []).filter(d => (more || !d.more) && (!d.show || d.show(go))).map(d => (d.multi ? segMulti : seg)(d.label, d.choices, go[d.key], v => { setOpt(g, d.key, v); if (g.options.some(x => x.show)) redraw(); })),
        !g.noTimer && seg('Time limit', LIMITS, limit(), v => { if (v === 'none') O.timer = 'none'; else { O.timer = 'down'; O.seconds = +v; } saveOpts(); }),
        g.noTimer && !(g.options || []).length && h('p', null, 'This game has no extra choices.'),
        g.hubExtra && g.hubExtra(set, redraw, more),
        hasMore && h('button', { type: 'button', class: 'pdg-under pdg-b', onclick: () => { more = !more; redraw(); } }, more ? 'Fewer choices' : 'Even more choices')]
        : [everyGame(redraw), seg('Theme', [['classroom', 'Classroom'], ['space', 'Space'], ['jungle', 'Jungle'], ['christmas', 'Christmas']], O.theme, v => { O.theme = v; saveOpts(); applyTheme(); themeArt(); }),
          h('p', { class: 'pdg-pan-v' }, 'Version ' + BUILD + ' · new look ' + PDG_BUILD + ' ', h('button', { type: 'button', class: 'btn sm', onclick: () => location.replace(location.pathname + '?v=' + Date.now()) }, 'Get the newest version'))]).filter(Boolean));
      body.scrollTop = top;
    };
    redraw();
    const shut = () => { closePanel(); draw(); };
    panel = h('div', { class: 'pdg-back', onclick: e => { if (e.target === panel) shut(); } }, h('section', { class: 'pdg-pan', 'aria-label': 'More choices' },
      h('div', { class: 'pdg-pan-h' }, tabs, h('button', { type: 'button', class: 'pdg-ico pdg-b', style: 'border-radius:' + R[0], 'aria-label': 'Close', onclick: shut }, icon('shut'))), body,
      h('div', { class: 'pdg-pan-f' }, btn('Done', 'pdg-w pdg-w6', '--c:' + GREEN, shut))));
    stage.append(panel);
  }
  function closePanel() { if (panel) { panel.remove(); panel = null; } }
  function play() {
    const set = deck(), g = Games.get(S.game); if (!set || !g || why(g, set)) return draw();
    if (!set.temp || picked().length) LS.set('pdg.recent', [...new Set([...picked().map(s => s.id), ...LS.get('pdg.recent', [])])].slice(0, 16));
    Hub.set = set; Runner.start(g.id, set);
  }

  /* ---------- 5. the class photo: the end of a new-look game ---------- */
  let shot = null;
  function photoScreen() {
    const { run, friends, reason } = shot, T = run.teams, list = T || run.game.noScore ? [] : run.items.filter(i => run.results.has(i.id)), right = list.filter(i => run.results.get(i.id).correct).length;
    const to = (label, pic, w, col, on) => h('button', { type: 'button', class: 'pdg-b pdg-w pdg-w' + w, style: '--c:' + col, onclick: () => { PdgShow.voice(pic); on(); } }, img(pic), label);
    // who won (teams), or the score (games with points): on the photo's top line
    const best = T ? Math.max(...T.scores) : 0, won = T ? T.names.filter((x, i) => T.winner != null ? T.winner === i : T.scores[i] === best) : [], late = reason === 'time';
    const title = run.title ? run.title : T ? (won.length === 1 ? won[0] + (/s$/i.test(won[0]) ? ' win!' : ' wins!') : 'It’s a draw!') : late ? 'Time’s up!' : 'You did it!';
    const pill = (col, a, b) => h('div', { class: 'pdg-photo-s', style: '--tc:' + col }, a, h('b', null, b));
    return h('div', { class: 'pdg-photo' }, h('div', { class: 'pdg-photo-h' + (title.length > 14 || !T && (run.score > 999 || list.length > 9 && run.score > 99) ? ' long' : '') }, h('h1', null, title), !T && !list.length && img('star'),
      list.length > 0 && [h('div', { class: 'pdg-photo-s' }, img('star'), h('b', null, run.score)), h('button', { type: 'button', class: 'pdg-photo-s', onclick: () => results(run, list) }, 'Right', h('b', null, right + ' / ' + list.length))]),
      h('div', { class: 'pdg-photo-c pdg-w pdg-w5', style: '--c:' + YELLOW }, T && h('div', { class: 'pdg-photo-t' }, T.names.map((x, i) => pill(T.cols[i], h('span', null, x), T.scores[i]))), h('div', { class: 'pdg-photo-in' }, [4, 3, 2, 1].map(k => h('i', { class: 'pdg-riser', 'data-step': k })), img('pop'), img('ding'), img('go'), friends.map(n => img('cast/' + n)))),
      h('div', { class: 'pdg-photo-b' }, to('Play again', 'go', 1, GREEN, () => Runner.start(run.game.id, run.set)), to('New game', 'ding', 5, YELLOW, () => go('games')), to('New words', 'pop', 8, BLUE, () => go('words'))));
  }
  /** Everybody gets a place of their own in the photo: Pop, Ding and Go in the middle of the front row, the friends beside them
      and on steps behind them. It tries every way to share them out and takes the one where they are biggest. */
  function pose() {
    const box = stage.querySelector('.pdg-photo-in'); if (!box || !box.clientWidth) return; const all = [...box.querySelectorAll('img')], top = shot.run.teams ? 104 : 22, HH = box.clientHeight - top, WW = box.clientWidth, BIG = 1.22, GAP = 16;
    const who = e => /([a-z]+)\.webp/.exec(e.getAttribute('src'))[1], one = (e, k) => { const a = PDG_WIDE[who(e)] || 1, q = k * Math.min(1, Math.pow(1.05 / a, .45)); return { e, q, w: a * q }; };   // the wide ones a little smaller
    const stars = all.slice(0, 3).map(e => one(e, BIG)), rest = all.slice(3).map(e => one(e, 1)), sum = l => l.reduce((n, x) => n + x.w, 0), size = (l, pad) => (WW - pad * 2 - GAP * (l.length - 1)) / sum(l); let best = null;
    for (let R = 0; R <= 4; R++) for (let f = R ? 0 : rest.length; f <= rest.length; f += 2) {   // an even number beside them, so Ding stays in the middle
      if (R && rest.length - f < R) break; const behind = rest.slice(f), rows = Array.from({ length: R }, (_, r) => behind.filter((x, i) => Math.floor(i * R / behind.length) === r)), half = Math.ceil(f / 2), front = [...rest.slice(0, half), ...stars, ...rest.slice(half, f)], over = R > 1 ? .84 : .93;
      const tall = R ? BIG * over + (R - 1) * over + 1 : BIG, s = Math.min(290, HH / tall, size(front, 44), ...rows.map(l => size(l, 34))); if (!best || s > best.s + .5) best = { s, rows: [front, ...rows], over };
    }
    let floor = -4; box.querySelectorAll('.pdg-riser').forEach(e => { e.hidden = true; });
    best.rows.forEach((l, r) => {
      const s = best.s, free = WW - sum(l) * s, g = Math.min(free / (l.length + .6), s * .55); let x = (WW - sum(l) * s - g * (l.length - 1)) / 2;
      if (r) { const st = box.querySelector('[data-step="' + r + '"]'); st.hidden = false; st.style.height = floor + 4 + 'px'; }
      l.forEach(o => { o.e.style.cssText = 'left:' + x.toFixed(1) + 'px;bottom:' + floor.toFixed(1) + 'px;height:' + (o.q * s).toFixed(1) + 'px;z-index:' + (10 - r * 2); x += o.w * s + g; });
      floor += (r ? 1 : BIG) * s * best.over;
    });
    box.querySelectorAll('.pdg-riser').forEach(e => { e.style.zIndex = 9 - e.dataset.step * 2; });
  }
  /** They hop into the photo one after another, and then they jump for joy while the class cheers. */
  function joy() {
    const all = [...stage.querySelectorAll('.pdg-photo-in img')]; if (!all.length || !all[0].animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    all.forEach((e, i) => {
      const d = i * Math.min(70, 900 / all.length); e.animate([{ transform: 'translateY(40%) scale(.2)', opacity: 0, easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'translateY(-9%) scale(1.04,.98)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 380, delay: d, fill: 'backwards' });
      const up = 9 + Math.random() * 8, r = (Math.random() * 2 - 1) * 5; e.animate([{ transform: 'none' }, { transform: 'scale(1.06,.92)', offset: .18 }, { transform: 'translateY(-' + up + '%) rotate(' + r + 'deg) scale(.97,1.05)', offset: .55, easing: 'ease-in' }, { transform: 'scale(1.05,.95)', offset: .88 }, { transform: 'none' }], { duration: 460, delay: 1350 + Math.random() * 260, iterations: 6, easing: 'ease-out' });
    });
  }
  /** Every word of the game: right or wrong, and what the class answered. */
  function results(run, list) {
    closePanel(); const x = h('button', { type: 'button', class: 'btn', onclick: closePanel }, 'Close');
    panel = h('div', { class: 'pdg-back', onclick: e => { if (e.target === panel) closePanel(); } }, h('section', { class: 'pdg-pan', 'aria-label': 'The words' }, h('div', { class: 'pdg-pan-h' }, h('h2', null, 'The words'), x),
      h('div', { class: 'pdg-pan-b pdg-res' }, list.map(it => { const r = run.results.get(it.id); return h('div', { class: r.correct ? 'y' : 'n' }, hasPic(it) && pic(it), h('div', null, h('b', null, caseWord(norm(it.word))), h('small', null, r.correct ? 'Right' : r.note || 'Wrong'))); }))));
    stage.append(panel);
  }
  function photo(run, friends, reason) { shot = { run, friends, reason }; go('photo'); Sfx.play('cheer'); joy(); }

  /* ---------- moving between screens ---------- */
  const SCREENS = { home, words: wordsScreen, games: gamesScreen, start: startScreen, photo: photoScreen };
  /** Pictures that are already on the screen are moved into the new drawing, so nothing blinks when you tap. */
  function reuse(page) {
    const have = new Map(); stage.querySelectorAll('.pdg-page img,.pdg-home img').forEach(e => { const k = e.getAttribute('src'); if (!have.has(k)) have.set(k, []); have.get(k).push(e); });
    page.querySelectorAll('img').forEach(e => { const old = (have.get(e.getAttribute('src')) || []).shift(); if (!old) return; old.className = e.className; old.style.cssText = e.style.cssText; old.alt = e.alt; e.replaceWith(old); });
  }
  /** Draw the screen again. typing = only the lists change, so the search box is never touched (the iPad's keyboard stays up). */
  let drawn = '';
  function draw(typing) {
    const same = drawn === view, page = SCREENS[view](), one = q => stage.querySelector(q); drawn = view;
    if (typing && one('.pdg-find')) {
      reuse(page); if (one('.pdg-kinds')) one('.pdg-kinds').remove();
      const k = page.querySelector('.pdg-kinds'); if (k) one('.pdg-shelf').before(k);
      ['.pdg-shelf', '.pdg-tabs'].forEach(q => one(q).replaceWith(page.querySelector(q))); return;
    }
    const lists = () => [...stage.querySelectorAll('.pdg-scrollx,.pdg-tabs,[data-keep],.pdg-home')], was = same ? lists().map(e => [e.className, e.dataset.keep, e.scrollLeft, e.scrollTop]) : [], old = panel;
    reuse(page); stage.replaceChildren(page); if (old) stage.append(old);
    fit();
    lists().forEach(e => { const w = was.find(x => x[0] === e.className && x[1] === e.dataset.keep); if (w) { e.scrollLeft = w[2]; e.scrollTop = w[3]; } });
  }
  const tops = {};   // how far down each list was, so you come back to the same place
  function go(name) {
    const lists = () => stage.querySelectorAll('[data-keep]'); lists().forEach(e => { if (e.clientHeight) tops[e.dataset.keep] = e.scrollTop; });
    if (name === 'start' && !Games.get(S.game)) name = 'games';
    clearInterval(pickIv); closePanel();
    view = name; q = ''; finding = false; show('pdg'); draw(); lists().forEach(e => { e.scrollTop = tops[e.dataset.keep] || 0; });
  }

  /* ---------- take the place of the old menus ---------- */
  const show0 = show, hub0 = Hub.show, toast0 = toast;
  toast = msg => toast0(/^Class sets loaded/.test(msg) ? 'Your word sets are ready.' : msg);   // not the long list of packs
  show = name => { show0(name); document.body.classList.toggle('pdg-on', name === 'pdg'); };
  Library.show = () => { if (started) return go('words'); started = true; go('home'); };
  Library.render = () => { if (document.body.classList.contains('pdg-on') && !panel) draw(); };
  /** Back from a game: the games to choose from, with the same words. */
  Hub.show = function (set) {
    if (!set || set.eiken) return hub0.call(this, set);
    Hub.set = set;
    if (APP.sets.includes(set) && !(Lesson.picked.size === 1 && Lesson.picked.has(set.id))) { Lesson.picked.clear(); Lesson.picked.add(set.id); Lesson.keep(); }
    else if (!APP.sets.includes(set) && !picked().length) own = set;
    go('games');
  };
  return { go, draw, photo, get view() { return view; } };
})();

/* The new page has its own number, so it can change without the normal page offering an update.
   tools/bump_build.py --new changes PDG_BUILD (new.html), its ?p= links and js/pdg/version.json. */
{
  const check = () => { if (Updater.shown || document.querySelector('.upd-bar')) return; fetch('js/pdg/version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(v => { if (v && v.build && v.build !== PDG_BUILD) Updater.bar(v.build); }).catch(() => { /* offline: ignore */ }); };
  setTimeout(check, 4000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
}

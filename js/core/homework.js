'use strict';
/* ===================== 12z. HOMEWORK LINKS (QR) + PUPIL PRACTICE MODE =====================
   Teacher: Hub → "Homework link" makes a link + QR code for a set.
     A set from a website pack:  ?hw=p&f=<pack file>&s=<set id>   (pictures included)
     Any other set:              ?hw=w&t=<title>&w=word|word|...  (words only, no pictures)
   Pupil: opening the link skips the library and goes to a simple start screen. Each finished
   round switches game: Anagram → Spelling test → Anagram … (remembered on that device).
   Pupil settings are fixed in memory and never saved. Uses the qrcode() library above. */
const HOMEWORK_BASE_URL = 'https://mg-hw-4k9p.mark-jp-gunter.workers.dev/';
const HW = {
  active: false, set: null, key: '', extra: false, step: 0, eikenCfg: null, GAMES: ['anagram', 'spell', 'hwgap', 'hwbridge'],
  DEF_OPTS: { a: true, s: true, g: false, b: false, order: 't', h: true, k: true, p: true, m: true },
  opts: { a: true, s: true, g: false, b: false, order: 't', h: true, k: true, p: true, m: true },
  web: () => /^https?:$/.test(location.protocol),
  loadOpts() {
    const sv = LS.get('wg.hwOpts', null);
    if (!sv || typeof sv !== 'object') return { a: true, s: true, g: true, b: true, order: 't', h: true, k: true, p: true, m: true };
    const o = {
      a: sv.a !== false, s: sv.s !== false,
      g: sv.g !== false, b: sv.b !== false,
      order: sv.order === 'f' ? 'f' : 't',
      h: sv.h !== false, k: sv.k !== false, p: sv.p !== false, m: sv.m !== false
    };
    if (!o.a && !o.s && !o.g && !o.b) o.a = true;
    return o;
  },
  loadEikenOpts() {
    const sv = LS.get('wg.hwEikenOpts', null);
    const def = { grade: 5, k: ['g', 'b', 'v', 'r', 'l', 'd', 'i'], n: 8, h: true, kskip: true, m: true };
    if (!sv || typeof sv !== 'object') return def;
    return {
      grade: [5, 4, 3].includes(+sv.grade) ? +sv.grade : 5,
      k: Array.isArray(sv.k) && sv.k.length ? sv.k.slice() : def.k.slice(),
      n: [5, 8, 10].includes(+sv.n) ? +sv.n : 8,
      h: sv.h !== false, kskip: sv.kskip !== false, m: sv.m !== false
    };
  },
  encodeOpts(o, caps) {
    caps = typeof caps === 'object' && caps ? caps : { pics: !!caps, gap: false, bridge: false };
    let a = !!o.a, s = !!o.s, g = !!caps.gap && !!o.g, b = !!caps.bridge && !!o.b;
    if (!a && !s && !g && !b) a = true;
    const gCount = (a ? 1 : 0) + (s ? 1 : 0) + (g ? 1 : 0) + (b ? 1 : 0);
    const order = (gCount > 1 && o.order === 'f') ? 'f' : 't';
    const h = !!o.h, k = !!o.k, p = caps.pics ? !!o.p : false, m = !!o.m;
    if (a && s && !g && !b && order === 't' && h && k && (!caps.pics || p) && m) return '';
    return [
      (a ? 'a' : '') + (s ? 's' : '') + (g ? 'g' : '') + (b ? 'b' : ''),
      gCount > 1 ? order : '',
      (h ? 'h' : '') + (k ? 'k' : ''),
      p ? 'p' : '',
      m ? 'm' : ''
    ].filter(Boolean).join('.');
  },
  parseOpts(raw) {
    if (!raw || typeof raw !== 'string') return Object.assign({}, this.DEF_OPTS);
    if (!/^[asgbtfhkpm.]+$/.test(raw)) return Object.assign({}, this.DEF_OPTS);
    const a = raw.includes('a'), s = raw.includes('s'), g = raw.includes('g'), b = raw.includes('b');
    const hasT = raw.includes('t'), hasF = raw.includes('f');
    if ((!a && !s && !g && !b) || (hasT && hasF)) return Object.assign({}, this.DEF_OPTS);
    return {
      a, s, g, b, order: hasF ? 'f' : 't',
      h: raw.includes('h'), k: raw.includes('k'),
      p: raw.includes('p'), m: raw.includes('m')
    };
  },
  games() {
    if (this.eikenCfg) return ['hweiken'];
    const want = [this.opts.a && 'anagram', this.opts.s && 'spell', this.opts.g && 'hwgap', this.opts.b && 'hwbridge'].filter(Boolean);
    if (!this.set) return want.length ? want : ['anagram'];
    const ok = want.filter(id => {
      const gm = Games.get(id);
      if (!gm) return false;
      const vs = validItems(this.set), us = vs.filter(i => !gm.usable || gm.usable(i));
      return vs.length >= (gm.minItems || 1) && us.length > 0;
    });
    return ok.length ? ok : ['anagram'];
  },
  /* ---------- teacher side ---------- */
  /** Which pack file on the website holds this set? Remembered in wg.packOf (also filled by ClassSets.sync). */
  async findPack(set) {
    const map = LS.get('wg.packOf', {});
    if (map[set.id]) return map[set.id];
    let list;
    try { const r = await fetch('packs.json', { cache: 'no-store' }); if (!r.ok) return null; list = (await r.json()).packs || []; } catch (e) { return null; }
    const seen = new Set(Object.values(map));
    for (const p of list) {
      if (!p || !p.file || seen.has(p.file)) continue;
      try {
        const r = await fetch(p.file); if (!r.ok) continue;
        ((await r.json()).sets || []).forEach(s => { if (s && s.id) map[s.id] = p.file; });
        LS.set('wg.packOf', map);
        if (map[set.id]) return map[set.id];
      } catch (e) { /* skip this pack */ }
    }
    return null;
  },
  async hwSets() {
    try {
      const r = await fetch('homework-sets.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return [];
      const list = await r.json();
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  },
  linkFor(set, file, base, opts, caps) {
    const u = new URL(base || (location.origin + location.pathname));
    if (file) { u.searchParams.set('hw', 'p'); u.searchParams.set('f', file); u.searchParams.set('s', set.id); }
    else {
      u.searchParams.set('hw', 'w'); u.searchParams.set('t', norm(set.title).slice(0, 60));
      u.searchParams.set('w', validItems(set).map(i => norm(i.word).replace(/\|/g, ' ')).join('|'));
    }
    const oStr = opts ? this.encodeOpts(opts, caps) : '';
    if (oStr) u.searchParams.set('o', oStr);
    return u.toString();
  },
  linkForEiken(eo, base) {
    const u = new URL(base || (location.origin + location.pathname));
    const types = (typeof HwEiken !== 'undefined' ? HwEiken.EIKEN_TYPES : []).filter(d => d.grades.includes(eo.grade));
    let ks = types.filter(d => eo.k.includes(d.key)).map(d => d.key);
    if (!ks.length && types.length) ks = [types[0].key];
    u.searchParams.set('hw', 'e');
    u.searchParams.set('g', String(eo.grade));
    u.searchParams.set('k', ks.join(''));
    if (eo.n !== 8) u.searchParams.set('n', String(eo.n));
    if (!eo.h || !eo.kskip || !eo.m) {
      const f = (eo.h ? 'h' : '') + (eo.kskip ? 'k' : '') + (eo.m ? 'm' : '');
      u.searchParams.set('o', f || '0');
    }
    return u.toString();
  },
  /** QR code as a PNG data URL (black on white, with the standard quiet border). */
  qrPNG(text, px) {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), quiet = 4, sc = Math.max(4, Math.floor(px / (n + quiet * 2)));
    const cv = document.createElement('canvas'); cv.width = cv.height = (n + quiet * 2) * sc;
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + quiet) * sc, (r + quiet) * sc, sc, sc);
    return cv.toDataURL('image/png');
  },
  async openEiken() {
    const body = h('div', { class: 'hw-modal' });
    modal({ title: 'Homework link: Eiken', body, wide: true, buttons: [{ label: 'Close', value: null, kind: 'primary' }] });
    if (!this.web()) { body.replaceChildren(h('p', null, 'Homework links only work when Word Games is opened from the website, not from a file on this device.')); return; }
    const hwBase = norm(HOMEWORK_BASE_URL), eo = this.loadEikenOpts();
    let curUrl = '';
    const qrImg = h('img', { alt: 'QR code for the Eiken homework link' });
    const inp = h('input', { class: 'inp', type: 'text', readonly: true, onfocus: e => e.target.select() });
    const dlLink = h('a', { class: 'btn', style: 'text-decoration:none' }, 'Download QR');
    const tryLink = h('a', { class: 'btn', target: '_blank', rel: 'noopener', style: 'text-decoration:none' }, 'Try it');
    const copy = async () => {
      try { await navigator.clipboard.writeText(curUrl); toast('Link copied'); }
      catch (e) { inp.focus(); inp.select(); try { document.execCommand('copy'); toast('Link copied'); } catch (e2) { toast('Select the link and copy it'); } }
    };

    const gBtns = [5, 4, 3].map(g => h('button', { type: 'button', class: 'seg-b', onclick: () => { eo.grade = g; renderGames(); update(); } }, g + '級'));
    const nBtns = [5, 8, 10].map(n => h('button', { type: 'button', class: 'seg-b', onclick: () => { eo.n = n; update(); } }, String(n)));
    const gamesWrap = h('div', { class: 'hw-chks' });
    const cH = (() => { const b = h('input', { type: 'checkbox', checked: eo.h, onchange: () => { eo.h = b.checked; update(); } }); return h('label', { class: 'hw-chk' }, b, h('span', null, 'Hint')); })();
    const cK = (() => { const b = h('input', { type: 'checkbox', checked: eo.kskip, onchange: () => { eo.kskip = b.checked; update(); } }); return h('label', { class: 'hw-chk' }, b, h('span', null, 'Skip')); })();
    const cM = (() => { const b = h('input', { type: 'checkbox', checked: eo.m, onchange: () => { eo.m = b.checked; update(); } }); return h('label', { class: 'hw-chk' }, b, h('span', null, 'Practise missed questions on end screen')); })();

    let gameBoxes = [];
    function renderGames() {
      const avail = (typeof HwEiken !== 'undefined' ? HwEiken.EIKEN_TYPES : []).filter(d => d.grades.includes(eo.grade));
      if (!avail.some(d => eo.k.includes(d.key)) && avail.length) eo.k.push(avail[0].key);
      gameBoxes = avail.map(d => {
        const box = h('input', { type: 'checkbox', checked: eo.k.includes(d.key), onchange: () => {
          const on = avail.filter(x => x.key === d.key ? box.checked : eo.k.includes(x.key));
          if (!on.length) { box.checked = true; return; }
          if (box.checked) { if (!eo.k.includes(d.key)) eo.k.push(d.key); }
          else eo.k = eo.k.filter(x => x !== d.key);
          update();
        } });
        return { key: d.key, box, el: h('label', { class: 'hw-chk' }, box, h('span', null, d.label)) };
      });
      gamesWrap.replaceChildren(...gameBoxes.map(x => x.el));
    }

    const update = () => {
      LS.set('wg.hwEikenOpts', eo);
      [5, 4, 3].forEach((g, idx) => gBtns[idx].classList.toggle('on', eo.grade === g));
      [5, 8, 10].forEach((n, idx) => nBtns[idx].classList.toggle('on', eo.n === n));
      const checkedCount = gameBoxes.filter(x => x.box.checked).length;
      gameBoxes.forEach(x => { x.box.disabled = checkedCount <= 1 && x.box.checked; });
      curUrl = this.linkForEiken(eo, hwBase);
      const png = this.qrPNG(curUrl, 720);
      qrImg.src = png;
      dlLink.href = png;
      dlLink.download = 'QR-Eiken-' + eo.grade + '.png';
      tryLink.href = curUrl;
      inp.value = curUrl;
    };

    const optsBox = h('div', { class: 'hw-opts' },
      h('h3', { class: 'hw-sub' }, 'What they do'),
      h('div', { class: 'hw-row hw-order' }, h('span', { class: 'hw-lbl' }, 'Grade'), h('div', { class: 'seg' }, gBtns)),
      h('div', { class: 'hw-row' }, h('span', { class: 'hw-lbl' }, 'Games'), gamesWrap),
      h('div', { class: 'hw-row hw-order' }, h('span', { class: 'hw-lbl' }, 'Length'), h('div', { class: 'seg' }, nBtns)),
      h('div', { class: 'hw-row' }, h('span', { class: 'hw-lbl' }, 'Help'), h('div', { class: 'hw-chks' }, cH, cK)),
      h('div', { class: 'hw-row' }, cM));

    body.replaceChildren(
      h('p', { class: 'hw-note' }, 'Pupils practise Eiken questions on their phone or tablet, with a fresh mix every round.'),
      h('div', { class: 'hw-grid' },
        optsBox,
        h('div', { class: 'hw-qr-col' },
          h('div', { class: 'hw-qr' }, qrImg),
          h('p', { class: 'hint hw-qr-tip' }, 'Press and hold the QR code on the iPad to copy or save.'))),
      inp,
      h('div', { class: 'modal-btns hw-acts' },
        h('button', { class: 'btn', onclick: copy }, 'Copy link'),
        dlLink,
        tryLink));
    renderGames();
    update();
  },
  async open(set) {
    if (set && set.eiken) return this.openEiken();
    const body = h('div', { class: 'hw-modal' }, h('p', null, 'Making the link…'));
    modal({ title: 'Homework link: ' + set.title, body, wide: true, buttons: [{ label: 'Close', value: null, kind: 'primary' }] });
    if (!this.web()) { body.replaceChildren(h('p', null, 'Homework links only work when Word Games is opened from the website, not from a file on this device.')); return; }
    if (!validItems(set).length) { body.replaceChildren(h('p', null, 'This set has no words yet.')); return; }
    body.replaceChildren(h('p', null, 'Finding this set on the website… (the first time can take a few seconds)'));
    const packFile = set.temp ? null : await this.findPack(set);
    const hwBase = norm(HOMEWORK_BASE_URL);
    let file = packFile, noHwPics = false;
    if (hwBase) {
      const list = set.temp ? [] : await this.hwSets();
      const onHw = !set.temp && list.some(x => x && x.set === set.id && (!packFile || !x.pack || x.pack === packFile));
      if (onHw) file = 'packs/homework.json';
      else { file = null; if (packFile) noHwPics = true; }
    }
    const canShowPics = !!file && validItems(set).some(hasPic);
    const canGap = !!file && typeof HwEiken !== 'undefined' && HwEiken.canGap(set);
    const canBridge = typeof HwEiken !== 'undefined' && (file ? HwEiken.canBridge(set) : validItems(set).some(i => norm(i.word).split(' ').length >= 3));
    const caps = { pics: canShowPics, gap: canGap, bridge: canBridge };
    const opts = this.loadOpts();
    const fname = norm(set.title).replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-').slice(0, 50) || 'homework';
    let curUrl = '';

    const qrImg = h('img', { alt: 'QR code for the homework link' });
    const warnEl = h('p', { class: 'hint hw-warn', hidden: true }, 'This is a long list, so the QR code is very detailed. Print it big, or split the words into two sets.');
    const inp = h('input', { class: 'inp', type: 'text', readonly: true, onfocus: e => e.target.select() });
    const dlLink = h('a', { class: 'btn', download: 'QR-' + fname + '.png', style: 'text-decoration:none' }, 'Download QR');
    const tryLink = h('a', { class: 'btn', target: '_blank', rel: 'noopener', style: 'text-decoration:none' }, 'Try it');
    const copy = async () => {
      try { await navigator.clipboard.writeText(curUrl); toast('Link copied'); }
      catch (e) { inp.focus(); inp.select(); try { document.execCommand('copy'); toast('Link copied'); } catch (e2) { toast('Select the link and copy it'); } }
    };

    const activeGameKeys = () => ['a', 's', canGap && 'g', canBridge && 'b'].filter(Boolean);
    const ensureOneGame = () => {
      const ks = activeGameKeys();
      if (!ks.some(k => opts[k])) opts[ks[0]] = true;
    };
    ensureOneGame();

    const chk = (label, key, onChange) => {
      const box = h('input', { type: 'checkbox', checked: !!opts[key], onchange: () => onChange(box) });
      return { key, el: h('label', { class: 'hw-chk' }, box, h('span', null, label)), box };
    };
    const gameToggle = key => b => {
      const others = activeGameKeys().filter(k => k !== key && opts[k]);
      if (!b.checked && !others.length) { b.checked = true; return; }
      opts[key] = b.checked; update();
    };
    const gameChks = [
      chk('Anagram', 'a', gameToggle('a')),
      chk('Spelling test', 's', gameToggle('s')),
      canGap ? chk('Missing word', 'g', gameToggle('g')) : null,
      canBridge ? chk('Rope bridge', 'b', gameToggle('b')) : null
    ].filter(Boolean);

    const ordT = h('button', { type: 'button', class: 'seg-b', onclick: () => { opts.order = 't'; update(); } }, 'Take turns');
    const ordF = h('button', { type: 'button', class: 'seg-b', onclick: () => { opts.order = 'f'; update(); } }, 'In order');
    const ordRow = h('div', { class: 'hw-row hw-order' }, h('span', { class: 'hw-lbl' }, 'Order'), h('div', { class: 'seg' }, ordT, ordF));
    const cH = chk('Letter hint', 'h', b => { opts.h = b.checked; update(); });
    const cK = chk('Skip', 'k', b => { opts.k = b.checked; update(); });
    const cP = canShowPics ? chk('Show pictures', 'p', b => { opts.p = b.checked; update(); }) : null;
    const cM = chk('Practise missed words on end screen', 'm', b => { opts.m = b.checked; update(); });

    const optsBox = h('div', { class: 'hw-opts' },
      h('h3', { class: 'hw-sub' }, 'What they do'),
      h('div', { class: 'hw-row' }, h('span', { class: 'hw-lbl' }, 'Games'), h('div', { class: 'hw-chks' }, gameChks.map(x => x.el))),
      ordRow,
      h('div', { class: 'hw-row' }, h('span', { class: 'hw-lbl' }, 'Help'), h('div', { class: 'hw-chks' }, cH.el, cK.el)),
      cP ? h('div', { class: 'hw-row' }, cP.el) : null,
      h('div', { class: 'hw-row' }, cM.el));

    const update = () => {
      LS.set('wg.hwOpts', opts);
      const onGames = gameChks.filter(x => opts[x.key]);
      gameChks.forEach(x => { x.box.checked = !!opts[x.key]; x.box.disabled = onGames.length <= 1 && !!opts[x.key]; });
      ordRow.hidden = onGames.length < 2;
      ordF.textContent = (onGames.length === 2 && opts.a && opts.s) ? 'Anagram, then Spelling' : 'In order';
      ordT.classList.toggle('on', opts.order !== 'f');
      ordF.classList.toggle('on', opts.order === 'f');
      curUrl = this.linkFor(set, file, hwBase, opts, caps);
      const png = this.qrPNG(curUrl, 720);
      qrImg.src = png;
      dlLink.href = png;
      tryLink.href = curUrl;
      inp.value = curUrl;
      warnEl.hidden = curUrl.length <= 1500;
    };

    const note = file ? (canShowPics ? 'Pupils practise “' + set.title + '” with its pictures, straight from the website.'
      : 'Pupils practise “' + set.title + '” straight from the website.')
      : noHwPics ? 'No pictures on the homework site for this set yet. Ask Claude to add it.'
      : 'This set is not in a pack on the website, so the words go inside the link. Pupils see and hear the words, but there are no pictures.';

    body.replaceChildren(
      h('p', { class: 'hw-note' }, note),
      h('div', { class: 'hw-grid' },
        optsBox,
        h('div', { class: 'hw-qr-col' },
          h('div', { class: 'hw-qr' }, qrImg),
          h('p', { class: 'hint hw-qr-tip' }, 'Press and hold the QR code on the iPad to copy or save.'))),
      warnEl,
      inp,
      h('div', { class: 'modal-btns hw-acts' },
        h('button', { class: 'btn', onclick: copy }, 'Copy link'),
        dlLink,
        tryLink));
    update();
  },
  /* ---------- pupil side ---------- */
  hash(s) { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); },
  nextGame() {
    const gs = this.games();
    if (gs.length === 1) return gs[0];
    if (this.opts.order === 'f') return gs[this.step % gs.length];
    return gs[(+LS.get(this.key, 0) || 0) % gs.length];
  },
  async boot(params) {
    this.active = true; this.step = 0; this.eikenCfg = null; document.body.classList.add('student');
    const kind = params.get('hw');
    if (kind === 'e') {
      const oRaw = params.get('o');
      const okFlag = oRaw && /^[hkm0]+$/.test(oRaw);
      this.opts = {
        a: false, s: false, g: false, b: false, order: 't',
        h: !okFlag || oRaw.includes('h'),
        k: !okFlag || oRaw.includes('k'),
        p: true,
        m: !okFlag || oRaw.includes('m')
      };
    } else {
      this.opts = this.parseOpts(params.get('o'));
    }
    // simple fixed settings for pupils (kept in memory only, never saved on the device)
    Object.assign(O, { timer: 'none', count: 'all', shuffle: true, advance: 'auto', letterCase: 'typed' });
    O.game = Object.assign({}, O.game, {
      anagram: { picture: this.opts.p ? 'on' : 'off', hints: this.opts.h ? 'on' : 'off', phrases: 'within' },
      spell: { speak: 'on', picture: this.opts.p ? 'on' : 'off', blanks: 'help' }
    });
    if (O.speak === 'off') O.speak = 'en-GB';
    show('hw'); $('#hw-box').replaceChildren(h('p', { class: 'hw-msg' }, 'Loading…'));
    try { this.set = await this.load(params); } catch (e) { this.set = null; }
    if (!this.set || !validItems(this.set).length) {
      $('#hw-box').replaceChildren(h('p', { class: 'hw-msg' }, 'Sorry, this practice link could not be opened. Check the internet connection and scan the QR code again.'));
      return;
    }
    if (!this.eikenCfg && !this.opts.p) this.set.items.forEach(it => { it.image = ''; it.emoji = ''; });
    const oRaw = params.get('o');
    const parts = kind === 'e' ? [kind, params.get('g'), params.get('k')] : [kind, params.get('f'), params.get('s'), params.get('w')];
    if (oRaw) parts.push(oRaw);
    this.key = 'wg.hw.' + this.hash(parts.join('~'));
    this.render();
  },
  async load(p) {
    const kind = p.get('hw');
    if (kind === 'w') {
      const s = newSet(norm(p.get('t')) || 'Spelling practice');
      s.items = (p.get('w') || '').split('|').map(norm).filter(Boolean).slice(0, 80).map(w => newItem(w.slice(0, 60)));
      return s;
    }
    if (kind === 'p') {
      const f = p.get('f') || '', id = p.get('s') || '';
      if (!/^(?:packs\/)?[\w.-]+\.json$/.test(f) || f.includes('..')) return null;
      const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) return null;
      const raw = ((await r.json()).sets || []).find(s => s && s.id === id);
      return raw ? cleanSet(raw) : null;
    }
    if (kind === 'e' && typeof HwEiken !== 'undefined') {
      const grade = [5, 4, 3].includes(+p.get('g')) ? +p.get('g') : 5;
      const kRaw = p.get('k') || '';
      const avail = HwEiken.EIKEN_TYPES.filter(d => d.grades.includes(grade));
      let keys = avail.filter(d => kRaw.includes(d.key)).map(d => d.key);
      if (!keys.length) keys = avail.map(d => d.key);
      const n = clamp(+p.get('n') || 8, 1, 20);
      this.eikenCfg = { grade, keys, n, labels: avail.filter(d => keys.includes(d.key)).map(d => d.label) };
      return await HwEiken.buildEikenSet(grade, keys, n);
    }
    return null;
  },
  render() {
    Runner.stop(); show('hw');
    const set = this.set, gs = this.games(), g = Games.get(this.nextGame());
    const idx = gs.indexOf(g.id), nextG = gs.length > 1 ? Games.get(gs[(idx + 1) % gs.length]) : null;
    const items = validItems(set), withPic = (!this.eikenCfg && this.opts.p) ? items.filter(hasPic).slice(0, 8) : [];
    const kicker = this.eikenCfg ? 'Eiken ' + this.eikenCfg.grade + '級 homework' : 'Spelling practice';
    const countLine = this.eikenCfg ? plural(items.length, 'question') + ' · ' + this.eikenCfg.labels.join(', ') : plural(items.length, 'word');
    const nextHint = !nextG ? 'Turn the sound on to hear the words.'
      : (this.opts.order === 'f' && this.step < gs.length - 1 ? 'Then: ' : 'Next time: ') + nextG.name + '. Turn the sound on to hear the words.';
    $('#hw-box').replaceChildren(
      h('div', { class: 'hw-kicker' }, kicker),
      h('h1', { class: 'hw-title' }, set.title),
      withPic.length ? h('div', { class: 'hw-pics' }, withPic.map(it => pic(it))) : '',   // '' not null: replaceChildren would print "null"
      h('p', { class: 'hw-n' }, countLine),
      h('div', { class: 'hw-game' }, h('span', { class: 'hw-gi' }, art(g.id, '', g.icon)), h('div', null, h('small', null, 'Today’s game'), h('b', null, g.name))),
      h('button', { class: 'btn primary big hw-go', onclick: () => this.play() }, 'Start'),
      h('p', { class: 'hint' }, nextHint));
  },
  async play(fresh) {
    this.extra = false;
    if (this.eikenCfg && fresh && typeof HwEiken !== 'undefined') {
      const s = await HwEiken.buildEikenSet(this.eikenCfg.grade, this.eikenCfg.keys, this.eikenCfg.n);
      if (s) this.set = s;
    }
    Runner.start(this.nextGame(), this.set);
  },
  /** Extra practice of the words/questions they missed, without changing whose turn is next. */
  practise(items, fromId) {
    this.extra = true;
    const id = this.eikenCfg ? 'hweiken' : (fromId === 'hwgap' || fromId === 'hwbridge') ? fromId : (this.opts.s ? 'spell' : this.games()[0]);
    Runner.start(id, Object.assign({}, this.set, { items }));
  },
  finished(run) {
    if (this.extra || this.eikenCfg) return;
    const gs = this.games();
    if (gs.length < 2) return;
    if (this.opts.order === 'f') this.step = (this.step + 1) % gs.length;
    else LS.set(this.key, (+LS.get(this.key, 0) || 0) + 1);
  },
  endButtons(run) {
    const missed = run.items.filter(i => !(run.results.get(i.id) || {}).correct), gs = this.games(), next = Games.get(this.nextGame());
    const goLbl = this.eikenCfg ? 'Play again (new questions)'
      : (gs.length > 1 && this.opts.order === 'f' && this.step > 0 ? 'Next: ' : 'Play again: ') + next.name;
    const missUnit = this.eikenCfg ? 'question' : 'word';
    return [h('div', { class: 'end-btns' },
      h('button', { class: 'btn big primary', onclick: () => this.play(true) }, goLbl),
      this.opts.m && missed.length ? h('button', { class: 'btn big', onclick: () => this.practise(missed, run.game.id) }, 'Practise the ' + plural(missed.length, missUnit) + ' I missed') : null,
      h('button', { class: 'btn big', onclick: () => this.render() }, 'Start screen'))];
  }
};

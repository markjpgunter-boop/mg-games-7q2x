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
  active: false, set: null, key: '', extra: false, step: 0, GAMES: ['anagram', 'spell'],
  DEF_OPTS: { a: true, s: true, order: 't', h: true, k: true, p: true, m: true },
  opts: { a: true, s: true, order: 't', h: true, k: true, p: true, m: true },
  web: () => /^https?:$/.test(location.protocol),
  loadOpts() {
    const d = this.DEF_OPTS, sv = LS.get('wg.hwOpts', null);
    if (!sv || typeof sv !== 'object') return Object.assign({}, d);
    const o = {
      a: sv.a !== false, s: sv.s !== false,
      order: sv.order === 'f' ? 'f' : 't',
      h: sv.h !== false, k: sv.k !== false, p: sv.p !== false, m: sv.m !== false
    };
    if (!o.a && !o.s) o.a = true;
    return o;
  },
  encodeOpts(o, hasPics) {
    const a = !!o.a, s = !!o.s || !a;
    const order = (a && s && o.order === 'f') ? 'f' : 't';
    const h = !!o.h, k = !!o.k, p = hasPics ? !!o.p : false, m = !!o.m;
    if (a && s && order === 't' && h && k && (!hasPics || p) && m) return '';
    return [
      (a ? 'a' : '') + (s ? 's' : ''),
      (a && s) ? order : '',
      (h ? 'h' : '') + (k ? 'k' : ''),
      p ? 'p' : '',
      m ? 'm' : ''
    ].filter(Boolean).join('.');
  },
  parseOpts(raw) {
    if (!raw || typeof raw !== 'string') return Object.assign({}, this.DEF_OPTS);
    if (!/^[astfhkpm.]+$/.test(raw)) return Object.assign({}, this.DEF_OPTS);
    const a = raw.includes('a'), s = raw.includes('s');
    const hasT = raw.includes('t'), hasF = raw.includes('f');
    if ((!a && !s) || (hasT && hasF)) return Object.assign({}, this.DEF_OPTS);
    return {
      a, s, order: hasF ? 'f' : 't',
      h: raw.includes('h'), k: raw.includes('k'),
      p: raw.includes('p'), m: raw.includes('m')
    };
  },
  games() { return [this.opts.a && 'anagram', this.opts.s && 'spell'].filter(Boolean); },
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
  linkFor(set, file, base, opts, hasPics) {
    const u = new URL(base || (location.origin + location.pathname));
    if (file) { u.searchParams.set('hw', 'p'); u.searchParams.set('f', file); u.searchParams.set('s', set.id); }
    else {
      u.searchParams.set('hw', 'w'); u.searchParams.set('t', norm(set.title).slice(0, 60));
      u.searchParams.set('w', validItems(set).map(i => norm(i.word).replace(/\|/g, ' ')).join('|'));
    }
    const oStr = opts ? this.encodeOpts(opts, hasPics) : '';
    if (oStr) u.searchParams.set('o', oStr);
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
  async open(set) {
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

    const chk = (label, key, onChange) => {
      const box = h('input', { type: 'checkbox', checked: !!opts[key], onchange: () => onChange(box) });
      return { el: h('label', { class: 'hw-chk' }, box, h('span', null, label)), box };
    };
    const cA = chk('Anagram', 'a', b => { if (!b.checked && !opts.s) { b.checked = true; return; } opts.a = b.checked; update(); });
    const cS = chk('Spelling test', 's', b => { if (!b.checked && !opts.a) { b.checked = true; return; } opts.s = b.checked; update(); });
    const ordT = h('button', { type: 'button', class: 'seg-b', onclick: () => { opts.order = 't'; update(); } }, 'Take turns');
    const ordF = h('button', { type: 'button', class: 'seg-b', onclick: () => { opts.order = 'f'; update(); } }, 'Anagram, then Spelling');
    const ordRow = h('div', { class: 'hw-row hw-order' }, h('span', { class: 'hw-lbl' }, 'Order'), h('div', { class: 'seg' }, ordT, ordF));
    const cH = chk('Letter hint', 'h', b => { opts.h = b.checked; update(); });
    const cK = chk('Skip', 'k', b => { opts.k = b.checked; update(); });
    const cP = canShowPics ? chk('Show pictures', 'p', b => { opts.p = b.checked; update(); }) : null;
    const cM = chk('Practise missed words on end screen', 'm', b => { opts.m = b.checked; update(); });

    const optsBox = h('div', { class: 'hw-opts' },
      h('h3', { class: 'hw-sub' }, 'What they do'),
      h('div', { class: 'hw-row' }, h('span', { class: 'hw-lbl' }, 'Games'), h('div', { class: 'hw-chks' }, cA.el, cS.el)),
      ordRow,
      h('div', { class: 'hw-row' }, h('span', { class: 'hw-lbl' }, 'Help'), h('div', { class: 'hw-chks' }, cH.el, cK.el)),
      cP ? h('div', { class: 'hw-row' }, cP.el) : null,
      h('div', { class: 'hw-row' }, cM.el));

    const update = () => {
      LS.set('wg.hwOpts', opts);
      cA.box.disabled = opts.a && !opts.s;
      cS.box.disabled = opts.s && !opts.a;
      ordRow.hidden = !(opts.a && opts.s);
      ordT.classList.toggle('on', opts.order !== 'f');
      ordF.classList.toggle('on', opts.order === 'f');
      curUrl = this.linkFor(set, file, hwBase, opts, canShowPics);
      const png = this.qrPNG(curUrl, 720);
      qrImg.src = png;
      dlLink.href = png;
      tryLink.href = curUrl;
      inp.value = curUrl;
      warnEl.hidden = curUrl.length <= 1500;
    };

    const note = file ? 'Pupils practise “' + set.title + '” with its pictures, straight from the website.'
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
    this.active = true; this.step = 0; document.body.classList.add('student');
    this.opts = this.parseOpts(params.get('o'));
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
    if (!this.opts.p) this.set.items.forEach(it => { it.image = ''; it.emoji = ''; });
    const oRaw = params.get('o');
    const parts = [params.get('hw'), params.get('f'), params.get('s'), params.get('w')];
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
    return null;
  },
  render() {
    Runner.stop(); show('hw');
    const set = this.set, gs = this.games(), g = Games.get(this.nextGame());
    const other = gs.length > 1 ? Games.get(gs.find(x => x !== g.id)) : null;
    const items = validItems(set), withPic = this.opts.p ? items.filter(hasPic).slice(0, 8) : [];
    const nextHint = !other ? 'Turn the sound on to hear the words.'
      : (this.opts.order === 'f' && this.step === 0 ? 'Then: ' : 'Next time: ') + other.name + '. Turn the sound on to hear the words.';
    $('#hw-box').replaceChildren(
      h('div', { class: 'hw-kicker' }, 'Spelling practice'),
      h('h1', { class: 'hw-title' }, set.title),
      withPic.length ? h('div', { class: 'hw-pics' }, withPic.map(it => pic(it))) : '',   // '' not null: replaceChildren would print "null"
      h('p', { class: 'hw-n' }, plural(items.length, 'word')),
      h('div', { class: 'hw-game' }, h('span', { class: 'hw-gi' }, art(g.id, '', g.icon)), h('div', null, h('small', null, 'Today’s game'), h('b', null, g.name))),
      h('button', { class: 'btn primary big hw-go', onclick: () => this.play() }, 'Start'),
      h('p', { class: 'hint' }, nextHint));
  },
  play() { this.extra = false; Runner.start(this.nextGame(), this.set); },
  /** Extra practice of the words they missed: Spelling test if enabled (else Anagram), without changing whose turn is next. */
  practise(items) { this.extra = true; Runner.start(this.opts.s ? 'spell' : 'anagram', Object.assign({}, this.set, { items })); },
  finished(run) {
    if (this.extra) return;
    const gs = this.games();
    if (gs.length < 2) return;
    if (this.opts.order === 'f') this.step = (this.step + 1) % gs.length;
    else LS.set(this.key, (+LS.get(this.key, 0) || 0) + 1);
  },
  endButtons(run) {
    const missed = run.items.filter(i => !(run.results.get(i.id) || {}).correct), gs = this.games(), next = Games.get(this.nextGame());
    const goLbl = (gs.length > 1 && this.opts.order === 'f' && this.step === 1 ? 'Next: ' : 'Play again: ') + next.name;
    return [h('div', { class: 'end-btns' },
      h('button', { class: 'btn big primary', onclick: () => this.play() }, goLbl),
      this.opts.m && missed.length ? h('button', { class: 'btn big', onclick: () => this.practise(missed) }, 'Practise the ' + plural(missed.length, 'word') + ' I missed') : null,
      h('button', { class: 'btn big', onclick: () => this.render() }, 'Start screen'))];
  }
};

'use strict';
/* ===================== HOMEWORK EIKEN GAMES (pupil self-practice) =====================
   Self-marked pupil versions of the Eiken challenges for the homework site and pupil mode:
   - hwgap     Missing word from a class set's example sentences (4 crumbling stones)
   - hwbridge  Rope bridge from a class set's sentences / example sentences (canyon + planks)
   - hweiken   All Eiken bank challenges (5級/4級/3級): gap, talk, order, read, reply, over, pic
   Hidden from the classroom hub via HUB_HIDDEN (js/core/hub.js). */
const HwEiken = (() => {
  const ART = {
    girl: 'pics/eiken/girl.webp', girl2: 'pics/eiken/girl2.webp', boy: 'pics/eiken/boy.webp', boy2: 'pics/eiken/boy2.webp',
    woman: 'pics/eiken/woman.webp', woman2: 'pics/eiken/woman2.webp', man: 'pics/eiken/man.webp', man2: 'pics/eiken/man2.webp',
    teacher: 'pics/eiken/teacher.webp', canyon: 'pics/eiken/canyon.webp', plank: 'pics/eiken/plank.webp', stone: 'pics/eiken/stone.webp', sign: 'pics/eiken/sign.webp',
    walker: 'pics/snakes/lion.webp',
    tent: 'pics/eiken-listen/tent.webp',
    red: { still: 'pics/eiken-listen/parrot-red-still.webp', talk: 'pics/eiken-listen/parrot-red-talk.webp', fly: 'pics/eiken-listen/parrot-red-fly.webp' },
    blue: { still: 'pics/eiken-listen/parrot-blue-still.webp', talk: 'pics/eiken-listen/parrot-blue-talk.webp', fly: 'pics/eiken-listen/parrot-blue-fly.webp' },
    green: { still: 'pics/eiken-listen/parrot-green-still.webp', talk: 'pics/eiken-listen/parrot-green-talk.webp', fly: 'pics/eiken-listen/parrot-green-fly.webp' }
  };

  /** Eiken bank challenge types in teacher-facing order. */
  const EIKEN_TYPES = [
    { key: 'g', t: 'gap',   label: 'Missing word',   grades: [5, 4, 3] },
    { key: 'b', t: 'order', label: 'Rope bridge',    grades: [5, 4] },
    { key: 'v', t: 'talk',  label: 'Talk bubbles',   grades: [5, 4, 3] },
    { key: 'r', t: 'read',  label: 'Reading',        grades: [4, 3] },
    { key: 'l', t: 'reply', label: 'Parrot talk',    grades: [5] },
    { key: 'd', t: 'over',  label: 'Overheard',      grades: [5] },
    { key: 'i', t: 'pic',   label: 'Which picture?', grades: [5] }
  ];

  const banks = {};
  async function loadBank(grade) {
    const g = [5, 4, 3].includes(+grade) ? +grade : 5;
    if (banks[g]) return banks[g];
    try {
      const r = await fetch('eiken/eiken-' + g + '.json', { cache: 'no-cache' });
      if (!r.ok) return [];
      const d = await r.json();
      banks[g] = Array.isArray(d.items) ? d.items : [];
      return banks[g];
    } catch (e) { return []; }
  }

  /* ----- sentence helpers (class sets + Eiken 2 sets) ----- */
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wc = s => s.split(' ').filter(Boolean).length;

  /** Example sentence (clue) with the target word blanked out as "( )". */
  function gapSentence(it) {
    const w = norm(it && it.word), c = norm(it && it.clue);
    if (!w || !c) return '';
    const re = new RegExp('\\b' + escRe(w) + '\\b', 'i');
    if (!re.test(c)) return '';
    const s = c.replace(re, '( )');
    return wc(s) >= 2 ? s : '';
  }

  /** Pick the best single sentence for Rope bridge (3–20 words): a sentence item, or the sentence in clue containing word. */
  function bridgeSentence(it) {
    const w = norm(it && it.word), c = norm(it && it.clue);
    if (w && wc(w) >= 3 && wc(w) <= 20) return w;
    if (!c || !w || !c.toLowerCase().includes(w.toLowerCase())) return '';
    // Multi-sentence clues (e.g. "He's late every day. In other words, he's not very reliable."): pick the sentence with the word.
    const parts = c.match(/[^.?!]+[.?!]*/g) || [c];
    const hit = parts.map(norm).find(p => p.toLowerCase().includes(w.toLowerCase()) && wc(p) >= 3 && wc(p) <= 20);
    if (hit) return hit;
    return wc(c) >= 3 && wc(c) <= 20 ? c : '';
  }

  /** Split a sentence into 3–5 phrase planks (merging shortest adjacent pairs), keeping end punctuation separate. */
  function pieces(s) {
    const m = /^(.*?)([.?!]+)?$/.exec(s.trim()), end = (m && m[2]) || '';
    let p = ((m && m[1]) || s).split(' ').filter(Boolean);
    while (p.length > 5) {
      let best = 0, bl = 1e9;
      for (let i = 0; i < p.length - 1; i++) {
        const l = p[i].length + p[i + 1].length;
        if (l < bl) { bl = l; best = i; }
      }
      p.splice(best, 2, p[best] + ' ' + p[best + 1]);
    }
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        if (p[i].toLowerCase() === p[j].toLowerCase() && p.length > 3) {
          const k = j < p.length - 1 ? j : j - 1;
          p.splice(k, 2, p[k] + ' ' + p[k + 1]);
          i = -1;
          break;
        }
      }
    }
    if (p.length && !/^I('|$|\s)/.test(p[0]) && p[0] !== p[0].toUpperCase()) {
      // Only lowercase common sentence-initial words (keep proper nouns like "Yui" or "Ken" if not first word? Keep same rule as eiken-kit.js)
      p[0] = p[0][0].toLowerCase() + p[0].slice(1);
    }
    return { p, end };
  }

  function pickOthers(item, pool, n) {
    const seen = new Set([norm(item.word).toLowerCase()]), out = [];
    for (const it of shuffle(pool.slice())) {
      if (out.length >= n) break;
      const k = norm(it.word).toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k); out.push(it);
    }
    return out;
  }

  const canGap = set => {
    const vs = validItems(set);
    const uniq = new Set(vs.map(i => norm(i.word).toLowerCase()));
    return uniq.size >= 4 && vs.some(i => !!gapSentence(i));
  };
  const canBridge = set => validItems(set).some(i => !!bridgeSentence(i));

  /* ----- shared UI & audio helpers ----- */
  const ord = n => n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n] || 'th');
  const num = (n, cls) => h('span', { class: 'ek-n' + (cls ? ' ' + cls : '') }, String(n));
  const shuffled = (texts, right) => shuffle(texts.map(t => ({ text: t, ok: t === right })));
  const rightOf = i => i.o[clamp((+i.a || 1) - 1, 0, i.o.length - 1)];
  const fillGap = (text, word) => String(text).replace(/\(\s*\)/, word).replace(/\s+([?.,!])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  const joinWords = parts => parts.filter(Boolean).join(' ').replace(/\s+([?.,!])/g, '$1').replace(/\s{2,}/g, ' ').trim();

  function splitSpeaker(line) {
    const m = /^([A-Z][\w .']{0,14}?)\s*:\s*(.*)$/.exec(line);
    return m ? [m[1], m[2]] : ['', line];
  }

  function lineEl(text, who) {
    const parts = String(text).split(/\(\s*\)/), el = h('div', { class: 'ek-line' }, who && h('b', { class: 'ek-who' }, who));
    parts.forEach((p, i) => { if (i) el.append(h('span', { class: 'ek-gap' }, '?')); if (p) el.append(document.createTextNode(p)); });
    return el;
  }

  function crumble(b) {
    if (b.classList.contains('crumble')) return;
    const r = b.getBoundingClientRect(), host = b.offsetParent || b.parentNode;
    if (!r.width || !host) { b.classList.add('crumble', 'gone'); return; }
    const hr = host.getBoundingClientRect();
    ['l', 'r'].forEach(side => {
      const piece = b.cloneNode(true); piece.className = b.className + ' ek-piece ' + side; piece.disabled = true;
      piece.style.cssText = 'position:absolute;left:' + (r.left - hr.left + host.scrollLeft) + 'px;top:' + (r.top - hr.top + host.scrollTop) + 'px;width:' + r.width + 'px;height:' + r.height + 'px;margin:0';
      host.append(piece);
      setTimeout(() => piece.remove(), 1100);
    });
    b.classList.add('crumble');
  }

  function castFor(names) {
    const kind = nm => /girl|daughter|sister/i.test(nm) ? 'girl' : /boy|\bson\b|brother/i.test(nm) ? 'boy'
      : /teacher/i.test(nm) ? 'teacher' : /grand(ma|mother)/i.test(nm) ? 'woman2' : /clerk|waiter|shop/i.test(nm) ? 'man2'
      : /woman|mother|mom|wife|aunt|ms\.|mrs\./i.test(nm) ? 'woman'
      : /man|father|dad|husband|grand(pa|father)|uncle|mr\./i.test(nm) ? 'man' : 'kid';
    const got = {}, used = new Set();
    names.forEach(nm => {
      let k = kind(nm);
      if (k === 'kid') k = used.has('boy') ? 'girl' : used.has('girl') ? 'boy' : (Math.random() < 0.5 ? 'girl' : 'boy');
      if (used.has(k)) k = k === 'teacher' ? 'woman' : /2$/.test(k) ? k.slice(0, -1) : k + '2';
      if (used.has(k)) k = ['girl', 'boy', 'woman', 'man'].find(x => !used.has(x)) || k;
      used.add(k); got[nm] = k;
    });
    return got;
  }

  function castOfListen(names) {
    const got = castFor(names.map(n => /teacher \(man\)/i.test(n) ? 'Man' : n));
    const o = {}; names.forEach(n => { o[n] = got[/teacher \(man\)/i.test(n) ? 'Man' : n]; }); return o;
  }

  function person(k, side) {
    const src = ART[k] || ART[k.replace(/2$/, '')];
    const d = h('div', { class: 'ek-person ' + side });
    if (src) { const im = h('img', { src, alt: '', draggable: 'false' }); im.onerror = () => { im.remove(); d.classList.add('none'); }; d.append(im); }
    else d.classList.add('none');
    return d;
  }

  let sayTok = 0;
  function stopLines() { sayTok++; Speech.stop(); if (typeof ChunkVoice !== 'undefined') ChunkVoice.stop(); }
  function sayLines(lines, onLine) {
    const tok = ++sayTok; let i = 0;
    const next = () => {
      if (tok !== sayTok) return;
      if (onLine) onLine(i);
      if (i >= lines.length) return;
      const L = lines[i++];
      if (!Speech.ok || O.speak === 'off' || !L.text) return setTimeout(next, 700);
      try {
        const u = new SpeechSynthesisUtterance(L.text); u.lang = O.speak; u.rate = 0.88; u.pitch = L.pitch || 1;
        const v = Speech.voice(O.speak); if (v) u.voice = v;
        let gone = false; const go = () => { if (gone) return; gone = true; setTimeout(next, 260); };
        u.onend = go; u.onerror = go; setTimeout(go, 1500 + L.text.length * 105);
        Speech.speak(u);
      } catch (e) { setTimeout(next, 700); }
    };
    next();
  }

  const voiceOf = who => /girl|daughter|sister/i.test(who) ? 'ekgirl' : /boy|\bson\b|brother/i.test(who) ? 'ekboy'
    : /woman|mother|mom|aunt|grandma/i.test(who) ? 'ekwoman' : 'ekman';
  const nameOf = who => who.replace(/\s*\(.*\)/, '');
  const waves = () => h('span', { class: 'el-waves', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
  function hiddenWords(text, cls) {
    const t = h('span', { class: 'el-words' }, text), el = h('span', { class: 'el-hide ' + (cls || '') }, waves(), t);
    el.show = () => el.classList.add('on'); return el;
  }
  function markedText(text, ev) {
    const i = ev ? text.indexOf(ev) : -1;
    return i < 0 ? [text] : [text.slice(0, i), h('mark', { class: 'ek-hl' }, ev), text.slice(i + ev.length)];
  }

  /* ----- Reading document helpers ----- */
  const READ_KIND = { notice: 'Notice', email: 'Email', story: 'Story' };
  function docLine(t) {
    const m = /^([A-Z][A-Za-z ]{1,16}):\s+(.+)$/.exec(t);
    return m ? h('p', null, h('b', null, m[1] + ': '), m[2]) : h('p', null, t);
  }
  function docEl(it) {
    const kind = READ_KIND[it.kind] ? it.kind : 'story';
    const d = h('div', { class: 'ek-doc ' + kind });
    if (kind === 'email') {
      (it.mails || []).forEach(m => {
        const lines = String(m.text || '').split('\n');
        d.append(h('div', { class: 'ek-mail' },
          h('div', { class: 'ek-mhead' }, [['From', m.from], ['To', m.to], ['Date', m.date], ['Subject', m.subject]].filter(r => r[1]).map(([k, v]) => h('div', null, h('b', null, k + ':'), ' ' + v))),
          h('div', { class: 'ek-mbody' }, lines.map(l => h('p', null, l)))));
      });
    } else {
      if (kind === 'notice') d.append(h('i', { class: 'ek-pin' }));
      if (it.title) d.append(h('h3', null, it.title));
      String(it.text || '').split(/\n\n+/).forEach(par => d.append(h('div', { class: 'ek-par' }, par.split('\n').map(docLine))));
    }
    return d;
  }
  function highlightEv(doc, ev) {
    if (!ev) return null;
    const had = [...doc.querySelectorAll('.ek-hl')].find(e => e.textContent === ev || (e.tagName === 'P' && e.textContent.includes(ev)));
    if (had) return had;
    const tw = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const i = n.nodeValue.indexOf(ev);
      if (i < 0 || n.parentNode.closest('mark')) continue;
      const after = n.splitText(i); after.splitText(ev.length);
      const m = h('mark', { class: 'ek-hl' }); after.replaceWith(m); m.append(after);
      return m;
    }
    const p = [...doc.querySelectorAll('p')].find(e => e.textContent.includes(ev));
    if (p) p.classList.add('ek-hl');
    return p || null;
  }

  /* ----- Reusable challenge renderers (used by hwgap, hwbridge, and hweiken) ----- */
  const canHint = () => typeof HW === 'undefined' || !HW.active || HW.opts.h;
  const canSkip = () => typeof HW === 'undefined' || !HW.active || HW.opts.k;

  /** Missing word renderer: sentence lines + 4 crumbling stones. */
  function renderGap(c, opts) {
    const { item, lines, choices, picEl, badgeText, autoNext, onDone } = opts;
    let misses = 0, hints = 0, done = false;
    const right = choices.find(o => o.ok).text;
    const sent = h('div', { class: 'ek-sent' + (lines.length > 1 ? ' two' : '') }, lines.map(([who, t]) => lineEl(t, who)));
    const long = choices.some(o => o.text.length > 7);
    const top = picEl ? h('div', { class: 'ek-gtop' }, picEl, sent) : sent;
    const btns = choices.map((o, i) => {
      const b = h('button', { class: 'ek-opt ek-stone', onclick: () => {
        if (done || b.disabled) return;
        if (o.ok) finish(false);
        else { misses++; crumble(b); b.disabled = true; c.sfx('wrong'); }
      } }, num(i + 1), h('span', { class: 'ek-t' }, o.text));
      b._ok = o.ok; return b;
    });
    const nextBtn = h('button', { class: 'btn primary hwe-next', hidden: true, onclick: () => { stopLines(); onDone(); } }, 'Next');
    const hintBtn = canHint() && h('button', { class: 'an-btn', onclick: () => {
      if (done) return;
      const wrong = btns.filter(b => !b._ok && !b.disabled);
      if (wrong.length <= 1) return;
      const pick = wrong[Math.floor(Math.random() * wrong.length)];
      crumble(pick); pick.disabled = true; hints++; c.sfx('back');
      if (wrong.length <= 2) hintBtn.disabled = true;
    } }, 'Hint');
    const skipBtn = canSkip() && h('button', { class: 'an-btn', onclick: () => { if (!done) finish(true); } }, 'Skip');
    const ctrl = h('div', { class: 'an-ctrl hwe-ctrl' }, hintBtn, skipBtn, nextBtn);

    function finish(skipped) {
      done = true;
      if (hintBtn) hintBtn.disabled = true;
      if (skipBtn) skipBtn.disabled = true;
      sent.querySelectorAll('.ek-gap').forEach(g => { g.textContent = right; g.classList.add('filled'); });
      btns.forEach(b => {
        if (b._ok) { b.classList.add('good'); b.disabled = true; }
        else if (!b.classList.contains('crumble')) { crumble(b); b.disabled = true; }
      });
      const ok = !skipped && !misses && !hints;
      if (!skipped) c.addScore(Math.max(10, 100 - 25 * misses - 20 * hints));
      const note = skipped ? 'skipped' : [misses && plural(misses, 'mistake'), hints && plural(hints, 'hint')].filter(Boolean).join(', ');
      c.record(item, ok, note);
      c.sfx(skipped ? 'wrong' : 'correct');
      const pitch = [1.12, 0.9, 1.12];
      sayLines(lines.map(([, t], i) => ({ text: fillGap(t, right), pitch: lines.length > 1 ? pitch[i] : 1 })));
      nextBtn.hidden = false;
      if (autoNext) c.later(() => { if (nextBtn.isConnected) { stopLines(); onDone(); } }, skipped ? 2600 : 2300);
    }

    const head = badgeText ? h('div', { class: 'hwe-head' }, h('span', { class: 'ek-badge' }, h('b', null, badgeText)), h('span', { class: 'hwe-task' }, 'Missing word')) : null;
    c.stage.append(h('div', { class: 'hwe-wrap hwe-gap' }, head, h('div', { class: 'hwe-main' }, top, h('div', { class: 'ek-stones' + (long ? ' two' : '') }, btns)), ctrl));
  }

  /** Rope bridge renderer: canyon + dashed bridge slots + wooden planks + lion walker. */
  function renderBridge(c, opts) {
    const { item, right, before, after, hintEl, ask, badgeText, autoNext, onDone } = opts;
    const n = right.length;
    let next = 0, misses = 0, hints = 0, done = false;
    const lab = shuffle(Array.from({ length: n }, (_, i) => i + 1));
    const byLab = Array.from({ length: n }, (_, k) => lab.indexOf(k + 1));
    const slots = right.map((_, i) => h('div', { class: 'ek-slot' + (ask && ask.includes(i + 1) ? ' ask' : '') }, h('small', null, ord(i + 1))));
    const planks = byLab.map(pi => {
      const b = h('button', { class: 'ek-plank', onclick: () => {
        if (done || b.disabled) return;
        if (pi === next) {
          place(pi, b);
          if (next >= n) finish(false);
          else c.sfx('place');
        } else {
          misses++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); c.sfx('wrong');
        }
      } }, num(lab[pi]), h('span', { class: 'ek-t' }, right[pi]));
      b._pi = pi; return b;
    });
    const place = (pi, b) => {
      const s = slots[pi]; s.innerHTML = ''; s.classList.add('on');
      s.append(h('span', { class: 'ek-plank in' }, num(lab[pi]), h('span', { class: 'ek-t' }, right[pi])));
      b.disabled = true; b.classList.add('used'); next = pi + 1;
    };
    const walker = h('div', { class: 'ek-walker' }, h('img', { src: ART.walker, alt: '', draggable: 'false' }));
    const deck = h('div', { class: 'ek-deck' },
      before ? h('span', { class: 'ek-fix' }, before) : null,
      slots,
      after ? h('span', { class: 'ek-fix' + (/^[?.!,]+$/.test(after) ? ' mark' : '') }, after) : null);
    const scene = h('div', { class: 'ek-scene pic', style: 'background-image:url(' + ART.canyon + ')' },
      h('div', { class: 'ek-span' }, h('i', { class: 'ek-rope t' }), deck, h('i', { class: 'ek-rope b' })), walker);

    const nextBtn = h('button', { class: 'btn primary hwe-next', hidden: true, onclick: () => { stopLines(); onDone(); } }, 'Next');
    const hintBtn = canHint() && h('button', { class: 'an-btn', onclick: () => {
      if (done || next >= n) return;
      const b = planks.find(x => x._pi === next);
      if (!b) return;
      hints++; place(next, b);
      if (next >= n) finish(false);
      else c.sfx('place');
    } }, 'Hint');
    const skipBtn = canSkip() && h('button', { class: 'an-btn', onclick: () => { if (!done) finish(true); } }, 'Skip');
    const ctrl = h('div', { class: 'an-ctrl hwe-ctrl' }, hintBtn, skipBtn, nextBtn);

    function finish(skipped) {
      done = true;
      if (hintBtn) hintBtn.disabled = true;
      if (skipBtn) skipBtn.disabled = true;
      right.forEach((_, pi) => { if (!slots[pi].classList.contains('on')) place(pi, planks.find(b => b._pi === pi)); });
      scene.classList.add('done');
      c.later(() => { walker.classList.add('go'); if (!skipped) c.sfx('magic'); }, 250);
      const ok = !skipped && !misses && !hints;
      if (!skipped) c.addScore(Math.max(10, 100 - 20 * misses - 20 * hints));
      const note = skipped ? 'skipped' : [misses && plural(misses, 'mistake'), hints && plural(hints, 'hint')].filter(Boolean).join(', ');
      c.record(item, ok, note);
      c.sfx(skipped ? 'wrong' : 'correct');
      sayLines([{ text: joinWords([before, ...right, after]), pitch: 1 }]);
      nextBtn.hidden = false;
      if (autoNext) c.later(() => { if (nextBtn.isConnected) { stopLines(); onDone(); } }, 3400);
    }

    const head = badgeText ? h('div', { class: 'hwe-head' }, h('span', { class: 'ek-badge' }, h('b', null, badgeText)), h('span', { class: 'hwe-task' }, 'Rope bridge')) : null;
    c.stage.append(h('div', { class: 'hwe-wrap hwe-bridge' }, head, h('div', { class: 'hwe-main' }, hintEl, scene, h('div', { class: 'ek-planks' }, planks)), ctrl));
  }

  /** Talk bubbles renderer (Eiken 5級/4級/3級). */
  function renderTalk(c, item, it, grade, onDone) {
    let misses = 0, done = false;
    const names = [...new Set(it.lines.map(l => l[0]))], cast = castFor(names), sideOf = nm => names.indexOf(nm) % 2 ? 'r' : 'l';
    const bubs = it.lines.map(([who, t]) => h('div', { class: 'ek-bub ' + sideOf(who) }, lineEl(t, who)));
    const right = rightOf(it), opts = shuffled(it.o, right);
    const btns = opts.map((o, i) => {
      const b = h('button', { class: 'ek-opt ek-say', onclick: () => {
        if (done || b.disabled) return;
        if (o.ok) finish(false);
        else { misses++; crumble(b); b.disabled = true; c.sfx('wrong'); }
      } }, num(i + 1), h('span', { class: 'ek-t' }, o.text));
      b._ok = o.ok; return b;
    });
    const play = () => sayLines(it.lines.map(([who, t]) => ({ text: fillGap(t, right), pitch: sideOf(who) === 'l' ? 1.15 : 0.88 })),
      i => bubs.forEach((b, k) => b.classList.toggle('talking', k === i)));
    const listenBtn = h('button', { class: 'an-btn', hidden: true, onclick: play }, art('sound', 'bi'), 'Listen');
    const skipBtn = canSkip() && h('button', { class: 'an-btn', onclick: () => { if (!done) finish(true); } }, 'Skip');
    const nextBtn = h('button', { class: 'btn primary hwe-next', hidden: true, onclick: () => { stopLines(); onDone(); } }, 'Next');

    function finish(skipped) {
      done = true; if (skipBtn) skipBtn.disabled = true;
      bubs.forEach(el => el.querySelectorAll('.ek-gap').forEach(g => { g.textContent = right; g.classList.add('filled'); }));
      btns.forEach(b => {
        if (b._ok) { b.classList.add('good'); b.disabled = true; }
        else if (!b.classList.contains('crumble')) { crumble(b); b.disabled = true; }
      });
      if (!skipped) c.addScore(Math.max(10, 100 - 25 * misses));
      c.record(item, !skipped && !misses, skipped ? 'skipped' : misses ? plural(misses, 'mistake') : '');
      c.sfx(skipped ? 'wrong' : 'correct');
      play();
      listenBtn.hidden = false; nextBtn.hidden = false;
    }

    const head = h('div', { class: 'hwe-head' }, h('span', { class: 'ek-badge' }, h('b', null, grade + '級')), h('span', { class: 'hwe-task' }, 'Talk bubbles'));
    c.stage.append(h('div', { class: 'hwe-wrap hwe-talk' }, head,
      h('div', { class: 'hwe-main' },
        h('div', { class: 'ek-talk' }, person(cast[names[0]], 'l'), h('div', { class: 'ek-bubs' }, bubs), person(cast[names[1]] || 'boy', 'r')),
        h('div', { class: 'ek-says' }, btns)),
      h('div', { class: 'an-ctrl hwe-ctrl' }, listenBtn, skipBtn, nextBtn)));
  }

  /** Reading renderer (Eiken 4級/3級): document + one question at a time + evidence highlighting. */
  function renderRead(c, item, it, grade, onDone) {
    const kind = READ_KIND[it.kind] ? it.kind : 'story';
    const doc = docEl(it), pane = h('div', { class: 'ek-qpane' });
    const qs = it.qs || [];
    let qi = 0, firstTryOk = 0, done = false;
    const skipBtn = canSkip() && h('button', { class: 'an-btn', onclick: () => {
      if (done) return;
      done = true; stopLines();
      c.record(item, false, 'skipped'); c.sfx('wrong'); onDone();
    } }, 'Skip');

    function showQ(i) {
      qi = i; pane.innerHTML = '';
      const x = qs[i], right = x.o[clamp((+x.a || 1) - 1, 0, x.o.length - 1)];
      let missed = false, answered = false;
      const btns = shuffled(x.o, right).map((o, k) => {
        const b = h('button', { class: 'ek-opt ek-say ek-ans', onclick: () => {
          if (answered || b.disabled) return;
          if (!o.ok) { missed = true; crumble(b); b.disabled = true; c.sfx('wrong'); return; }
          answered = true; c.sfx('correct');
          if (!missed) { firstTryOk++; c.addScore(50); }
          btns.forEach(b2 => {
            if (b2._ok) { b2.classList.add('good'); b2.disabled = true; }
            else if (!b2.classList.contains('crumble')) { crumble(b2); b2.disabled = true; }
          });
          const m = highlightEv(doc, x.ev);
          if (m && m.scrollIntoView) m.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          const isLast = i >= qs.length - 1;
          if (isLast) {
            done = true; if (skipBtn) skipBtn.disabled = true;
            c.record(item, firstTryOk === qs.length, firstTryOk + ' of ' + qs.length + ' first try');
          }
          pane.append(h('button', { class: 'btn primary ek-next', onclick: () => {
            stopLines();
            if (isLast) onDone(); else showQ(i + 1);
          } }, isLast ? 'Next' : 'Next question'));
        } }, num(k + 1), h('span', { class: 'ek-t' }, o.text));
        b._ok = o.ok; return b;
      });
      pane.append(
        h('div', { class: 'ek-qnum' }, 'Question ' + (i + 1), h('small', null, ' of ' + qs.length)),
        h('div', { class: 'ek-qtext' }, /\?$/.test(x.q) ? x.q : x.q + ' …'),
        h('div', { class: 'ek-anss' }, btns));
    }

    const title = kind === 'notice' ? 'Notice board' : kind === 'email' ? 'New email' : 'Story time';
    const head = h('div', { class: 'hwe-head' }, h('span', { class: 'ek-badge' }, h('b', null, grade + '級')), h('span', { class: 'hwe-task' }, title));
    c.stage.append(h('div', { class: 'hwe-wrap hwe-read' }, head, h('div', { class: 'hwe-main ek-read' }, doc, pane), h('div', { class: 'an-ctrl hwe-ctrl' }, skipBtn)));
    showQ(0);
  }

  /** Grade 5 listening renderer (Parrot talk, Overheard, Which picture?) using ChunkVoice. */
  const NUM = ['One.', 'Two.', 'Three.'];
  const BIRDS = ['red', 'blue', 'green'];
  function renderListen(c, item, it, grade, onDone) {
    let tok = 0, misses = 0, done = false;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const quiet = () => c.stage.querySelectorAll('.talking').forEach(e => e.classList.remove('talking'));
    const stop = () => { tok++; stopLines(); quiet(); };
    const pips = h('div', { class: 'el-pips' }, h('i', null, '1'), h('i', null, '2'));
    const nextBtn = h('button', { class: 'btn primary hwe-next', hidden: true, onclick: () => { stop(); onDone(); } }, 'Next');
    const skipBtn = canSkip() && h('button', { class: 'an-btn', onclick: () => { if (!done) finish(true); } }, 'Skip');

    let scene, stepsFn, revealFn, taskLabel;

    if (it.t === 'reply') {
      taskLabel = 'Parrot talk';
      const right = rightOf(it), opts = shuffled(it.o, right), cast = castOfListen([it.who]), v = voiceOf(it.by);
      const line = hiddenWords(it.line), bub = h('div', { class: 'ek-bub l el-bub' }, h('b', { class: 'ek-who' }, nameOf(it.who)), line);
      const says = opts.map(o => hiddenWords(o.text));
      const fly = b => { if (b.classList.contains('gone')) return; b.classList.add('gone'); b.disabled = true; };
      const btns = opts.map((o, i) => {
        const a = ART[BIRDS[i]];
        const b = h('button', { class: 'el-bird', 'aria-label': 'Parrot ' + (i + 1), onclick: () => {
          if (done || b.disabled) return;
          if (o.ok) finish(false); else { misses++; c.sfx('wrong'); fly(b); }
        } }, h('span', { class: 'el-birdpic' }, ['still', 'talk', 'fly'].map(p => h('img', { class: p, src: a[p], alt: '', draggable: 'false' }))),
        h('span', { class: 'el-say' + (o.text.length > 22 ? ' long' : '') }, num(i + 1), says[i]));
        b._ok = o.ok; return b;
      });
      scene = h('div', { class: 'el-parrots' }, person(cast[it.who], 'l'), h('div', { class: 'el-top' }, bub), h('div', { class: 'el-perch' }, btns));
      stepsFn = () => [{ who: voiceOf(it.who), text: it.line, el: bub, gap: 650 },
        ...opts.flatMap((o, i) => [{ who: v, text: NUM[i], el: btns[i], gap: 120 }, { who: v, text: o.text, el: btns[i], gap: 500 }])
          .filter(s => !done || s.el._ok).filter(s => !done || !NUM.includes(s.text))];
      revealFn = () => btns.forEach(b => { if (b._ok) { b.classList.add('good'); b.disabled = true; } else fly(b); });
    } else if (it.t === 'over') {
      taskLabel = 'Overheard';
      const right = rightOf(it), opts = shuffled(it.o, right), names = it.lines.map(l => l[0]), cast = castOfListen(names);
      const lines = it.lines.map(([, t]) => hiddenWords(markedText(t, it.ev)));
      const bubs = it.lines.map(([who], i) => h('div', { class: 'ek-bub el-bub ' + (i ? 'r' : 'l') }, h('b', { class: 'ek-who' }, nameOf(who)), lines[i]));
      const people = () => [person(cast[names[0]], 'l'), person(cast[names[1]], 'r')];
      const ask = hiddenWords(it.q), askEl = h('div', { class: 'el-ask' }, h('b', null, 'Question'), ask);
      const tent = h('div', { class: 'el-tent', style: 'background-image:url(' + ART.tent + ')' },
        h('div', { class: 'el-in' }, people()),
        ['l', 'r'].map(s => h('div', { class: 'el-flap ' + s }, h('div', { class: 'el-cloth' }, h('i', { class: 'el-bg', style: 'background-image:url(' + ART.tent + ')' }), h('div', { class: 'el-shadows' }, people())))),
        h('div', { class: 'el-bubs' }, bubs));
      const btns = opts.map((o, i) => {
        const b = h('button', { class: 'ek-opt ek-say ek-ans', onclick: () => {
          if (done || b.disabled) return;
          if (o.ok) finish(false); else { misses++; crumble(b); b.disabled = true; c.sfx('wrong'); }
        } }, num(i + 1), h('span', { class: 'ek-t' }, o.text));
        b._ok = o.ok; return b;
      });
      scene = h('div', { class: 'el-over2' }, tent, h('div', { class: 'el-side' }, askEl, h('div', { class: 'ek-anss' }, btns)));
      stepsFn = () => [...it.lines.map(([who, t], i) => ({ who: voiceOf(who), text: t, el: bubs[i], gap: i ? 750 : 400 })),
        ...(done ? [] : [{ who: 'ekq', text: 'Question.', el: askEl, gap: 280 }]),
        { who: 'ekq', text: it.q, el: askEl, gap: 450 }];
      revealFn = () => {
        btns.forEach(b => { if (b._ok) { b.classList.add('good'); b.disabled = true; } else if (!b.classList.contains('crumble')) { crumble(b); b.disabled = true; } });
        tent.classList.add('open'); c.sfx('magic');
      };
    } else {
      taskLabel = 'Which picture?';
      const right = rightOf(it), opts = shuffled(it.o, right), v = voiceOf(it.by), says = opts.map(o => hiddenWords(o.text));
      const btns = opts.map((o, i) => {
        const b = h('button', { class: 'ek-opt ek-ans el-sent', onclick: () => {
          if (done || b.disabled) return;
          if (o.ok) finish(false); else { misses++; crumble(b); b.disabled = true; c.sfx('wrong'); }
        } }, num(i + 1), h('span', { class: 'ek-t' }, says[i]));
        b._ok = o.ok; return b;
      });
      scene = h('div', { class: 'el-pic2' }, h('div', { class: 'el-frame' }, h('img', { src: it.pic, alt: '', draggable: 'false' })), h('div', { class: 'ek-anss' }, btns));
      stepsFn = () => opts.flatMap((o, i) => done ? (o.ok ? [{ who: v, text: o.text, el: btns[i] }] : [])
        : [{ who: v, text: NUM[i], el: btns[i], gap: 120 }, { who: v, text: o.text, el: btns[i], gap: 600 }]);
      revealFn = () => btns.forEach(b => { if (b._ok) { b.classList.add('good'); b.disabled = true; } else if (!b.classList.contains('crumble')) { crumble(b); b.disabled = true; } });
    }

    async function play(n) {
      stop(); const my = tok;
      const sayStep = typeof ChunkVoice !== 'undefined' ? (w, t) => ChunkVoice.say(w, t) : (_, t) => new Promise(res => { sayLines([{ text: t }], i => { if (i >= 1) res(); }); });
      for (let k = 0; k < n; k++) {
        if (n > 1) [...pips.children].forEach((p, i) => p.classList.toggle('on', i <= k));
        for (const s of stepsFn()) {
          if (my !== tok || !scene.isConnected) return;
          quiet(); if (s.el) s.el.classList.add('talking');
          await sayStep(s.who, s.text);
          if (my !== tok || !scene.isConnected) return;
          quiet(); await wait(s.gap || 320);
        }
        if (k < n - 1) { await wait(1000); if (my !== tok || !scene.isConnected) return; }
      }
    }

    function finish(skipped) {
      done = true; stop(); if (skipBtn) skipBtn.disabled = true;
      c.stage.querySelectorAll('.el-hide').forEach(e => e.classList.add('on'));
      revealFn();
      if (!skipped) c.addScore(Math.max(10, 100 - 30 * misses));
      c.record(item, !skipped && !misses, skipped ? 'skipped' : misses ? plural(misses, 'mistake') : '');
      c.sfx(skipped ? 'wrong' : 'correct');
      nextBtn.hidden = false;
      c.later(() => { if (scene.isConnected) play(1); }, 650);
    }

    const listenBtn = h('button', { class: 'an-btn', onclick: () => play(1) }, art('sound', 'bi'), 'Listen');
    const head = h('div', { class: 'hwe-head' }, h('span', { class: 'ek-badge' }, h('b', null, grade + '級')), h('span', { class: 'hwe-task' }, taskLabel), pips);
    c.stage.append(h('div', { class: 'hwe-wrap hwe-listen elc-' + it.t }, head, h('div', { class: 'hwe-main el-main' }, scene), h('div', { class: 'an-ctrl hwe-ctrl' }, listenBtn, skipBtn, nextBtn)));
    c.later(() => { if (scene.isConnected && !done) play(2); }, 250);
  }

  /* ----- Register 1: Missing word (class word/sentence sets) ----- */
  Games.register((() => {
    let c = null, i = 0;
    function round() {
      stopLines();
      if (!c || i >= c.items.length) return c && c.finish();
      const item = c.items[i]; c.progress(i + 1, c.items.length); c.stage.innerHTML = '';
      const sent = gapSentence(item), w = c.word(item);
      const others = pickOthers(item, c.pool, 3);
      renderGap(c, {
        item, lines: [['', sent]], choices: shuffled([w, ...others.map(c.word)], w),
        picEl: hasPic(item) ? pic(item, 'pfill ek-gpic') : null,
        autoNext: true, onDone: () => { i++; round(); }
      });
    }
    return {
      id: 'hwgap', name: 'Missing word', icon: '', minItems: 4,
      blurb: 'Choose the right word to fill the gap in the sentence.',
      usable: it => !!gapSentence(it),
      init(ctx) { c = ctx; i = 0; },
      start() { round(); },
      destroy() { stopLines(); c = null; }
    };
  })());

  /* ----- Register 2: Rope bridge (class word/sentence sets) ----- */
  Games.register((() => {
    let c = null, i = 0;
    function round() {
      stopLines();
      if (!c || i >= c.items.length) return c && c.finish();
      const item = c.items[i]; c.progress(i + 1, c.items.length); c.stage.innerHTML = '';
      const { p, end } = pieces(bridgeSentence(item));
      renderBridge(c, {
        item, right: p, before: '', after: end,
        hintEl: hasPic(item) ? h('div', { class: 'ek-hintpic' }, pic(item, 'pfill')) : null,
        ask: null, autoNext: true, onDone: () => { i++; round(); }
      });
    }
    return {
      id: 'hwbridge', name: 'Rope bridge', icon: '', minItems: 1,
      blurb: 'Tap the planks in order to build the sentence across the bridge.',
      usable: it => !!bridgeSentence(it),
      init(ctx) { c = ctx; i = 0; },
      start() { round(); },
      destroy() { stopLines(); c = null; }
    };
  })());

  /* ----- Register 3: Eiken practice (5級 / 4級 / 3級 bank items) ----- */
  Games.register((() => {
    let c = null, i = 0;
    function round() {
      stopLines();
      if (!c || i >= c.items.length) return c && c.finish();
      const item = c.items[i], it = item.ek, grade = item.level || 5;
      c.progress(i + 1, c.items.length); c.stage.innerHTML = '';
      const next = () => { i++; round(); };
      if (it.t === 'gap') {
        renderGap(c, { item, lines: String(it.text).split('\n').map(splitSpeaker), choices: shuffled(it.o, rightOf(it)), badgeText: grade + '級', autoNext: false, onDone: next });
      } else if (it.t === 'order') {
        const n = it.c.length, ask = Array.isArray(it.ask) && it.ask.length === 2 ? it.ask : n === 4 ? [1, 3] : n === 5 ? [2, 4] : null;
        renderBridge(c, { item, right: it.c, before: it.before, after: it.after, hintEl: it.ja ? h('div', { class: 'ek-ja' }, it.ja) : null, ask, badgeText: grade + '級', autoNext: false, onDone: next });
      } else if (it.t === 'talk') {
        renderTalk(c, item, it, grade, next);
      } else if (it.t === 'read') {
        renderRead(c, item, it, grade, next);
      } else {
        renderListen(c, item, it, grade, next);
      }
    }
    return {
      id: 'hweiken', name: 'Eiken practice', icon: '', minItems: 1,
      blurb: 'Practise Eiken questions on your phone or tablet.',
      usable: it => !!(it && it.ek),
      init(ctx) { c = ctx; i = 0; },
      start() { round(); },
      destroy() { stopLines(); c = null; }
    };
  })());

  /** Build a Runner set from Eiken bank items for grade + type keys + count. */
  async function buildEikenSet(grade, typeKeys, count) {
    const g = [5, 4, 3].includes(+grade) ? +grade : 5;
    const bank = await loadBank(g);
    const wantedTypes = new Set(EIKEN_TYPES.filter(d => typeKeys.includes(d.key) && d.grades.includes(g)).map(d => d.t));
    let pool = bank.filter(it => wantedTypes.has(it.t));
    if (!pool.length) pool = bank.slice();
    if (!pool.length) return null;
    const n = clamp(+count || 8, 1, 20);
    // Balance across ticked types so every ticked game gets a fair turn
    const byType = [...wantedTypes].map(t => shuffle(pool.filter(it => it.t === t))).filter(a => a.length);
    const picked = [];
    while (picked.length < n && byType.some(a => a.length)) {
      for (const a of byType) {
        if (picked.length >= n) break;
        if (a.length) picked.push(a.pop());
      }
    }
    const labelOf = it => {
      if (it.t === 'gap') return fillGap(String(it.text).replace(/\n/g, ' '), rightOf(it));
      if (it.t === 'order') return joinWords([it.before, ...it.c, it.after]);
      if (it.t === 'talk') return it.lines.map(l => fillGap(l[1], rightOf(it))).join(' ');
      if (it.t === 'read') return it.title || (it.mails && it.mails[0] && it.mails[0].subject) || 'Reading';
      if (it.t === 'reply') return it.line + ' → ' + rightOf(it);
      if (it.t === 'over') return it.q + ' → ' + rightOf(it);
      if (it.t === 'pic') return rightOf(it);
      return it.id;
    };
    const set = newSet('Eiken ' + g + '級 practice');
    set.eikenHw = true;
    set.items = picked.map(it => ({ id: it.id, word: labelOf(it), clue: '', emoji: '', image: it.t === 'pic' ? it.pic : '', ek: it, level: g }));
    return set;
  }

  return { EIKEN_TYPES, ART, gapSentence, bridgeSentence, canGap, canBridge, loadBank, buildEikenSet };
})();

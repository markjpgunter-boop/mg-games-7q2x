#!/usr/bin/env node
/**
 * Build the public homework-only site into ./dist-homework/.
 *
 * Output contains ONLY:
 *   - Pupil start screen, Anagram, Spelling test, End screen (index.html)
 *   - Minified CSS & JS those screens actually use (no hub, library, editor, or other games)
 *   - Self-hosted fonts & the 4 UI icons homework uses
 *   - Homework-only word pack (packs/homework.json) built from homework-sets.json
 *   - Word recordings (voices/words/...) ONLY for words in homework-sets.json
 *   - robots.txt (Disallow: /) and <meta name="robots" content="noindex">
 *
 * Usage: node tools/build-homework.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist-homework');

const ALLOWED_GAMES = new Set(['anagram.js', 'spelling.js', 'hw-eiken.js']);

const JS_SOURCES = [
  'js/core/utilities.js',
  'js/core/options.js',
  'js/core/sound-speech.js',
  '__SHIM__',
  'js/core/runner.js',
  'js/core/end-screens.js',
  'js/games/anagram.js',
  'js/games/spelling.js',
  'js/games/hw-eiken.js',
  'js/core/homework.js',
  '__BOOT__'
];

const CSS_SOURCES = [
  'css/base.css',
  'css/anagram.css',
  '__AN_PEEK__',
  'css/spelling-test.css',
  'css/end-modal-shared.css',
  'css/homework.css',
  'css/design-pass.css',
  'css/eiken-challenges.css',
  'css/eiken-listen.css',
  'css/hw-eiken.css'
];

const HOMEWORK_ART_KEYS = ['anagram', 'spell', 'sound', 'mute', 'hwgap', 'hwbridge', 'hweiken'];

const FONT_FILES = [
  'fonts/lilita-one-400.woff2',
  'fonts/andika-400.woff2',
  'fonts/andika-700.woff2',
  'fonts/LICENSE-Andika.txt',
  'fonts/LICENSE-LilitaOne.txt'
];

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function writeOut(relPath, content) {
  const dest = path.join(OUT, relPath);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}

function copyOut(srcRel, destRel = srcRel) {
  const src = path.join(ROOT, srcRel);
  if (!fs.existsSync(src)) throw new Error(`Missing required asset: ${srcRel}`);
  const dest = path.join(OUT, destRel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

/** Matches WordAudio.key() in js/core/sound-speech.js exactly. */
function wordAudioKey(t) {
  return String(t || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
}

/** Extract only the 4 icon paths homework needs from js/core/art.js. */
function extractHomeworkArt() {
  const artSrc = readText('js/core/art.js');
  const m = artSrc.match(/const\s+GAME_ART\s*=\s*(\{[\s\S]*?\});/);
  if (!m) throw new Error('Could not parse GAME_ART from js/core/art.js');
  const allArt = JSON.parse(m[1]);
  const picked = {};
  for (const k of HOMEWORK_ART_KEYS) {
    if (!allArt[k]) throw new Error(`Missing GAME_ART["${k}"] in js/core/art.js`);
    picked[k] = allArt[k];
  }
  return picked;
}

/** Extract the .an-peek rule (used by Anagram Peek button) without pulling in colour-classroom.css. */
function extractAnPeekCss() {
  const src = readText('css/colour-classroom.css');
  const m = src.match(/\.an-peek\{[^}]*\}/);
  if (!m) throw new Error('Could not find .an-peek rule in css/colour-classroom.css');
  return m[0];
}

/** Try esbuild (local install, or npx in CI/Cloudflare). Returns null if unavailable. */
function tryEsbuild(code, loader) {
  const args = [`--loader=${loader}`, '--minify', '--target=es2020'];
  const localBin = path.join(ROOT, 'node_modules', '.bin', 'esbuild');
  const attempts = [];
  if (fs.existsSync(localBin)) attempts.push([localBin, args]);
  attempts.push(['esbuild', args]);
  if (process.env.CI || process.env.CF_PAGES || process.env.WORKERS_CI) {
    attempts.push(['npx', ['--yes', 'esbuild', ...args]]);
  }
  for (const [cmd, cmdArgs] of attempts) {
    try {
      return execFileSync(cmd, cmdArgs, {
        input: code,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore'],
        timeout: 30000
      });
    } catch {
      // fall through
    }
  }
  return null;
}

/** Safe built-in CSS minifier (preserves calc() spaces and pseudo-selectors). */
function fallbackMinifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

/**
 * Safe lexer-based built-in JS minifier.
 * Preserves strings, template literals (including nested ${...}), regex literals,
 * and statement newlines (ASI-safe), while stripping comments and excess whitespace.
 */
function fallbackMinifyJs(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  let lastSig = ''; // last non-whitespace char or keyword hint for regex detection
  let lastWord = '';
  const regexPrevKeywords = new Set([
    'return', 'case', 'throw', 'in', 'instanceof', 'typeof', 'void', 'delete', 'new', 'do', 'else', 'of'
  ]);
  const regexPrevPunct = new Set([
    '', '(', '[', '{', ',', ';', ':', '=', '!', '?', '&', '|', '^', '~', '+', '-', '*', '%', '<', '>', '\n'
  ]);

  const canStartRegex = () => {
    if (regexPrevKeywords.has(lastWord)) return true;
    return regexPrevPunct.has(lastSig);
  };

  function readTemplate() {
    let buf = '`';
    i++; // skip opening `
    while (i < n) {
      const ch = code[i];
      if (ch === '\\') {
        buf += code.slice(i, i + 2);
        i += 2;
      } else if (ch === '`') {
        buf += '`';
        i++;
        break;
      } else if (ch === '$' && code[i + 1] === '{') {
        buf += '${';
        i += 2;
        let depth = 1;
        while (i < n && depth > 0) {
          const c = code[i];
          if (c === "'" || c === '"') {
            buf += readString(c);
          } else if (c === '`') {
            buf += readTemplate();
          } else if (c === '{') {
            depth++;
            buf += c;
            i++;
          } else if (c === '}') {
            depth--;
            buf += c;
            i++;
          } else {
            buf += c;
            i++;
          }
        }
      } else {
        buf += ch;
        i++;
      }
    }
    return buf;
  }

  function readString(quote) {
    let buf = quote;
    i++;
    while (i < n) {
      const ch = code[i];
      if (ch === '\\') {
        buf += code.slice(i, i + 2);
        i += 2;
      } else if (ch === quote) {
        buf += quote;
        i++;
        break;
      } else {
        buf += ch;
        i++;
      }
    }
    return buf;
  }

  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    // String literals
    if (ch === "'" || ch === '"') {
      const s = readString(ch);
      out += s;
      lastSig = ch;
      lastWord = '';
      continue;
    }

    // Template literals
    if (ch === '`') {
      const t = readTemplate();
      out += t;
      lastSig = '`';
      lastWord = '';
      continue;
    }

    // Single-line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < n && code[i] !== '\n') i++;
      continue;
    }

    // Multi-line comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      if (out && !/[\s(\[{,;:=!&|?+\-*%<>~^]/.test(out[out.length - 1])) out += ' ';
      continue;
    }

    // Regex literal
    if (ch === '/' && canStartRegex()) {
      let buf = '/';
      i++;
      let inClass = false;
      while (i < n) {
        const c = code[i];
        if (c === '\\') {
          buf += code.slice(i, i + 2);
          i += 2;
        } else if (c === '[') {
          inClass = true;
          buf += c;
          i++;
        } else if (c === ']') {
          inClass = false;
          buf += c;
          i++;
        } else if (c === '/' && !inClass) {
          buf += '/';
          i++;
          while (i < n && /[a-z]/i.test(code[i])) { buf += code[i++]; }
          break;
        } else {
          buf += c;
          i++;
        }
      }
      out += buf;
      lastSig = 'R';
      lastWord = '';
      continue;
    }

    // Newlines: collapse runs of blank lines, trim trailing spaces
    if (ch === '\r' || ch === '\n') {
      while (out.endsWith(' ') || out.endsWith('\t')) out = out.slice(0, -1);
      if (out && !out.endsWith('\n')) {
        out += '\n';
        lastSig = '\n';
        lastWord = '';
      }
      while (i < n && (code[i] === '\r' || code[i] === '\n' || code[i] === ' ' || code[i] === '\t')) i++;
      continue;
    }

    // Horizontal whitespace
    if (ch === ' ' || ch === '\t') {
      while (i < n && (code[i] === ' ' || code[i] === '\t')) i++;
      if (!out || out.endsWith('\n') || out.endsWith(' ')) continue;
      const prev = out[out.length - 1];
      const peek = code[i] || '';
      if (peek === '\n' || peek === '\r' || !peek) continue;
      // Avoid merging + + into ++ or - - into -- or / * into /*
      if ((prev === '+' && peek === '+') || (prev === '-' && peek === '-') || (prev === '/' && peek === '*')) {
        out += ' ';
      } else if (/[\w$)]/.test(prev) && /[\w$(]/.test(peek)) {
        // Keep space between identifier/keyword/number tokens (and `else (` / `if (` safe)
        if (/[\w$]/.test(prev) && /[\w$]/.test(peek)) out += ' ';
      } else if (prev === '/' && peek === '/') {
        out += ' ';
      }
      continue;
    }

    // Identifier / keyword
    if (/[A-Za-z_$]/.test(ch)) {
      let word = '';
      while (i < n && /[\w$]/.test(code[i])) word += code[i++];
      out += word;
      lastSig = 'I';
      lastWord = word;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < n && /[\w.]/.test(code[i])) num += code[i++];
      out += num;
      lastSig = 'N';
      lastWord = '';
      continue;
    }

    out += ch;
    lastSig = ch;
    lastWord = '';
    i++;
  }

  return out.trim() + '\n';
}

function minifyCss(css) {
  const esb = tryEsbuild(css, 'css');
  return { code: esb ?? fallbackMinifyCss(css), engine: esb ? 'esbuild' : 'built-in' };
}

function minifyJs(js) {
  const esb = tryEsbuild(js, 'js');
  const code = esb ?? fallbackMinifyJs(js);
  // Syntax check: fail the build immediately if minification broke anything.
  new vm.Script(code, { filename: 'dist-homework/js/hw.js' });
  return { code, engine: esb ? 'esbuild' : 'built-in' };
}

function buildRuntimeShim(hwArt) {
  return `
const GAME_ART = ${JSON.stringify(hwArt)};
const newSet = title => ({ id: uid(), title: title || 'New set', created: Date.now(), updated: Date.now(), items: [] });
const newItem = (word, extra) => Object.assign({ id: uid(), word: word || '', clue: '', emoji: '', image: '' }, extra || {});
const validItems = set => set.items.filter(i => norm(i.word));
function cleanSet(r) {
  if (!r || typeof r !== 'object' || !Array.isArray(r.items)) return null;
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);
  return {
    id: typeof r.id === 'string' && r.id ? r.id.slice(0, 40) : uid(),
    title: norm(str(r.title, 120)) || 'Untitled set',
    created: +r.created || Date.now(), updated: +r.updated || Date.now(),
    items: r.items.filter(i => i && typeof i === 'object').slice(0, 500).map(i => ({
      id: typeof i.id === 'string' && i.id ? i.id.slice(0, 40) : uid(),
      word: str(i.word, 200), clue: str(i.clue, 400), emoji: str(i.emoji, 16), group: norm(str(i.group, 40)),
      image: typeof i.image === 'string' && (/^data:image\\/(jpeg|png|gif|webp);base64,/.test(i.image) || /^pics\\/[\\w\\/-]+\\.(jpe?g|png|gif|webp)$/.test(i.image)) ? i.image : ''
    }))
  };
}
function show(name) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'scr-' + name)); }
function modal({ title, body, buttons, wide }) {
  return new Promise(res => {
    const close = v => { back.remove(); res(v); };
    const back = h('div', { class: 'modal-back', onpointerdown: e => { if (e.target === back) close(null); } },
      h('div', { class: 'modal' + (wide ? ' wide' : '') },
        title && h('h2', null, title),
        h('div', null, typeof body === 'string' ? h('p', null, body) : body),
        h('div', { class: 'modal-btns' }, (buttons || [{ label: 'OK', value: true, kind: 'primary' }]).map(b =>
          h('button', { class: 'btn ' + (b.kind || ''), onclick: () => close(b.value) }, b.label)))));
    $('#modal-root').append(back);
  });
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
function add(el, ...kids) { el.append(...kids.flat(Infinity).filter(k => k != null && k !== false && k !== '')); return el; }
function art(key, cls, fallback) {
  const u = GAME_ART[key];
  return u ? h('img', { class: 'gi ' + (cls || ''), src: u, alt: '', draggable: 'false' }) : h('span', { class: cls || '' }, fallback || '');
}
const CK_VOICE_IDX = {};
fetch('voices/lines.json?v=' + (typeof BUILD !== 'undefined' ? BUILD : Date.now()), { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(m => Object.assign(CK_VOICE_IDX, m || {})).catch(() => {});
const ChunkVoice = (() => {
  const cache = {}, missing = new Set();
  const PV = { ekgirl: [1.3, 0.88], ekboy: [1.05, 0.88], ekwoman: [1.1, 0.88], ekman: [0.7, 0.88], ekq: [1, 0.85] };
  let src = null, n = 0;
  function load(f) {
    const a = Sfx.ac;
    if (!a || missing.has(f)) return Promise.reject(new Error('no clip'));
    if (!cache[f]) cache[f] = fetch('voices/' + f + '.mp3' + (typeof BUILD !== 'undefined' ? '?v=' + BUILD : ''))
      .then(r => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .then(buf => new Promise((res, rej) => a.decodeAudioData(buf, res, rej)))
      .catch(e => { delete cache[f]; missing.add(f); throw e; });
    return cache[f];
  }
  function stop() { n++; if (src) { try { src.stop(); } catch (e) { /* ignore */ } src = null; } Speech.stop(); }
  function say(who, text) {
    stop();
    const my = n, f = CK_VOICE_IDX[who + '|' + text], est = 900 + text.length * 75;
    return new Promise(res => {
      let done = false;
      const fin = () => { if (!done) { done = true; clearTimeout(guard); res(); } };
      const guard = setTimeout(fin, est + 3000);
      const tts = () => {
        if (my !== n) return fin();
        if (!Speech.ok) return void setTimeout(fin, est * 0.6);
        try {
          const lang = O.speak === 'off' ? 'en-GB' : O.speak, pv = PV[who] || [1, 0.9];
          const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.pitch = pv[0]; u.rate = pv[1];
          const v = Speech.voice(lang); if (v) u.voice = v;
          u.onend = fin; u.onerror = fin; Speech.speak(u);
        } catch (e) { fin(); }
      };
      const play = buf => {
        if (my !== n) return fin();
        const a = Sfx.ac; if (a.state === 'suspended') a.resume();
        const s = a.createBufferSource(), g = a.createGain(); g.gain.value = 1.4;
        s.buffer = buf; s.connect(g); g.connect(Sfx.out || a.destination); s.onended = fin; s.start(); src = s;
      };
      if (f && O.sound && Sfx.ac) load(f).then(play, tts); else tts();
    });
  }
  return { say, stop };
})();
`;
}

function buildBootGlue() {
  return `
(() => {
  $('#g-exit').onclick = () => HW.render();
  $('#g-sound').onclick = e => { O.sound = !O.sound; e.currentTarget.replaceChildren(art(O.sound ? 'sound' : 'mute', 'gb-i')); };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, () => Sfx.unlock(), { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Sfx.ac && Sfx.ac.state !== 'running') Sfx.ac.resume().catch(() => {}); });
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if ($('#scr-game').classList.contains('active')) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });
  if (Speech.ok) { try { speechSynthesis.getVoices(); } catch (e) { /* ignore */ } }
  document.body.setAttribute('data-theme', 'classroom');
  const q = new URLSearchParams(location.search);
  if (q.get('hw')) { HW.boot(q); return; }
  document.body.classList.add('student');
  show('hw');
  $('#hw-box').replaceChildren(
    h('div', { class: 'hw-kicker' }, 'Spelling practice'),
    h('p', { class: 'hw-msg' }, 'Scan your homework QR code to start.')
  );
})();
`;
}

function buildIndexHtml(buildId) {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Spelling Practice">
<meta name="format-detection" content="telephone=no">
<title>Spelling Practice</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="css/hw.css?v=${buildId}">
</head>
<body data-theme="classroom" class="student">
<div id="app">
  <section id="scr-hw" class="screen active">
    <div class="scroll"><div id="hw-box" class="panel hw-start"></div></div>
  </section>
  <section id="scr-game" class="screen">
    <div class="gbar">
      <button class="gbtn" id="g-exit" aria-label="Back to start">✕</button>
      <div class="gtitle"><b id="g-name"></b><small id="g-set"></small></div>
      <div class="gstat" id="g-progress"></div>
      <div class="gstat" id="g-timer" hidden></div>
      <div class="gstat" id="g-score">★ 0</div>
      <div class="gswitch" id="g-switch"></div>
      <button class="gbtn" id="g-sound" aria-label="Sound on or off"></button>
      <button class="gbtn" id="g-full" aria-label="Full screen" hidden></button>
    </div>
    <div id="stage" class="stage"></div>
  </section>
  <section id="scr-end" class="screen">
    <div class="scroll"><div id="end-box" class="panel end-box"></div></div>
    <div id="confetti"></div>
  </section>
</div>
<div id="modal-root"></div>
<div id="toast"></div>
<script>const BUILD=${JSON.stringify(buildId)};</script>
<script src="js/hw.js?v=${buildId}"></script>
</body>
</html>
`;
}

function buildHomeworkPackAndVoices() {
  const listPath = path.join(ROOT, 'homework-sets.json');
  if (!fs.existsSync(listPath)) throw new Error('Missing homework-sets.json in repo root');
  const entries = JSON.parse(fs.readFileSync(listPath, 'utf8'));
  if (!Array.isArray(entries)) throw new Error('homework-sets.json must be a JSON array');

  const packCache = new Map();
  const seenSetIds = new Set();
  const selectedSets = [];
  const wordKeys = new Set();
  const picRefs = new Set();

  for (const entry of entries) {
    if (!entry || typeof entry.pack !== 'string' || typeof entry.set !== 'string') {
      throw new Error(`Invalid entry in homework-sets.json: ${JSON.stringify(entry)}`);
    }
    if (!/^[\w.-]+\.json$/.test(entry.pack)) {
      throw new Error(`Unsafe pack filename in homework-sets.json: ${entry.pack}`);
    }
    if (!packCache.has(entry.pack)) {
      const pFile = path.join(ROOT, entry.pack);
      if (!fs.existsSync(pFile)) throw new Error(`Pack file not found: ${entry.pack}`);
      packCache.set(entry.pack, JSON.parse(fs.readFileSync(pFile, 'utf8')));
    }
    const packData = packCache.get(entry.pack);
    const found = (packData.sets || []).find(s => s && s.id === entry.set);
    if (!found) throw new Error(`Set "${entry.set}" not found in ${entry.pack}`);
    if (seenSetIds.has(found.id)) continue;
    seenSetIds.add(found.id);
    selectedSets.push(found);

    for (const item of found.items || []) {
      if (!item || typeof item !== 'object') continue;
      const k = wordAudioKey(item.word);
      if (k) wordKeys.add(k);
      if (typeof item.image === 'string' && /^pics\/[\w/-]+\.(jpe?g|png|gif|webp)$/.test(item.image)) {
        picRefs.add(item.image);
      }
    }
  }

  writeOut('packs/homework.json', JSON.stringify({ app: 'word-games', version: 1, sets: selectedSets }));

  for (const picRel of picRefs) copyOut(picRel);

  // Filter voices/words/index.json to ONLY words present in the homework sets.
  const voiceIdxPath = path.join(ROOT, 'voices/words/index.json');
  const fullVoices = fs.existsSync(voiceIdxPath) ? JSON.parse(fs.readFileSync(voiceIdxPath, 'utf8')) : {};
  const hwVoices = {};
  const copiedAudio = new Set();

  for (const k of wordKeys) {
    const mp3Rel = fullVoices[k];
    if (!mp3Rel || typeof mp3Rel !== 'string') continue;
    if (!/^voices\/words\/[\w./-]+\.(mp3|m4a|ogg|wav)$/.test(mp3Rel) || mp3Rel.includes('..')) continue;
    const abs = path.join(ROOT, mp3Rel);
    if (!fs.existsSync(abs)) continue;
    hwVoices[k] = mp3Rel;
    if (!copiedAudio.has(mp3Rel)) {
      copyOut(mp3Rel);
      copiedAudio.add(mp3Rel);
    }
  }

  writeOut('voices/words/index.json', JSON.stringify(hwVoices));

  return { setCount: selectedSets.length, voiceCount: copiedAudio.size, picRefCount: picRefs.size };
}

function copyDirFiles(relDir) {
  const absDir = path.join(ROOT, relDir);
  if (!fs.existsSync(absDir)) return 0;
  let count = 0;
  for (const ent of fs.readdirSync(absDir, { withFileTypes: true })) {
    if (!ent.isFile() || ent.name.startsWith('.')) continue;
    copyOut(`${relDir}/${ent.name}`);
    count++;
  }
  return count;
}

function buildEikenHomeworkAssets() {
  // 1. Eiken question banks (5級, 4級, 3級 only — no words-* or pics.json)
  for (const g of [5, 4, 3]) copyOut(`eiken/eiken-${g}.json`);
  // 2. Eiken challenge & listening art + Rope bridge walker
  const picCount = copyDirFiles('pics/eiken') + copyDirFiles('pics/eiken-listen') + 1;
  copyOut('pics/snakes/lion.webp');
  // 3. Eiken Grade 5 listening voice lines (ONLY ek* keys) + their MP3 clips
  const linesPath = path.join(ROOT, 'voices/lines.json');
  const allLines = fs.existsSync(linesPath) ? JSON.parse(fs.readFileSync(linesPath, 'utf8')) : {};
  const ekLines = {};
  const copied = new Set();
  for (const [k, clip] of Object.entries(allLines)) {
    if (!/^(ekgirl|ekboy|ekwoman|ekman|ekq)\|/.test(k)) continue;
    if (typeof clip !== 'string' || !/^[\w-]+$/.test(clip)) continue;
    const mp3Rel = `voices/${clip}.mp3`;
    if (!fs.existsSync(path.join(ROOT, mp3Rel))) continue;
    ekLines[k] = clip;
    if (!copied.has(mp3Rel)) {
      copyOut(mp3Rel);
      copied.add(mp3Rel);
    }
  }
  writeOut('voices/lines.json', JSON.stringify(ekLines));
  return { picCount, ekVoiceCount: copied.size };
}

function walkFiles(dir, base = dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full, base));
    else out.push({ rel: path.relative(base, full).replace(/\\/g, '/'), size: fs.statSync(full).size });
  }
  return out.sort((a, b) => a.rel.localeCompare(b.rel));
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function auditBuild(jsSourcesUsed, outFiles) {
  // 1. Source guard: fail if any js/games/ file other than anagram.js & spelling.js was bundled.
  for (const src of jsSourcesUsed) {
    if (src.startsWith('js/games/')) {
      const base = path.basename(src);
      if (!ALLOWED_GAMES.has(base)) {
        throw new Error(`Forbidden game file included in homework build: ${src}`);
      }
    }
  }

  // 2. Output guard: fail if unexpected files, source maps, docs, or other games appear in dist-homework/.
  const forbiddenPatterns = [
    /\.map$/i,
    /CODEMAP\.md/i,
    /\.git/i,
    /^packs\.json$/i,
    /^eiken\.html$/i,
    /^eiken\/(?!eiken-[345]\.json$)/i,
    /^js\/games\/(?!anagram\.js$|spelling\.js$|hw-eiken\.js$)/i
  ];
  for (const f of outFiles) {
    for (const re of forbiddenPatterns) {
      if (re.test(f.rel)) {
        throw new Error(`Forbidden file in dist-homework/: ${f.rel}`);
      }
    }
  }

  // 3. Verify robots.txt and noindex meta tag.
  const html = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
  if (!html.includes('<meta name="robots" content="noindex">')) {
    throw new Error('dist-homework/index.html is missing noindex meta tag');
  }
  for (const badId of ['scr-library', 'scr-editor', 'scr-hub', 'scr-lesson']) {
    if (html.includes(badId)) {
      throw new Error(`Teacher screen "${badId}" leaked into dist-homework/index.html`);
    }
  }
  const robots = fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8');
  if (!robots.includes('Disallow: /')) {
    throw new Error('dist-homework/robots.txt does not disallow /');
  }
}

function main() {
  const ver = JSON.parse(readText('version.json'));
  const buildId = ver.build || new Date().toISOString().slice(0, 10);

  // Guard before reading anything
  for (const src of JS_SOURCES) {
    if (src.startsWith('js/games/') && !ALLOWED_GAMES.has(path.basename(src))) {
      throw new Error(`Forbidden game in JS_SOURCES: ${src}`);
    }
  }

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  // 1. UI art icons (only the 4 icons homework uses)
  const hwArt = extractHomeworkArt();
  for (const rel of Object.values(hwArt)) copyOut(rel);

  // 2. Self-hosted fonts
  for (const rel of FONT_FILES) copyOut(rel);

  // 3. CSS bundle (minified)
  const rawCss = CSS_SOURCES.map(src => (src === '__AN_PEEK__' ? extractAnPeekCss() : readText(src))).join('\n');
  const cssRes = minifyCss(rawCss);
  writeOut('css/hw.css', cssRes.code);

  // 4. JS bundle (minified)
  const rawJs = "'use strict';\n" + JS_SOURCES.map(src => {
    if (src === '__SHIM__') return buildRuntimeShim(hwArt);
    if (src === '__BOOT__') return buildBootGlue();
    return readText(src).replace(/^\s*['"]use strict['"];\s*/, '');
  }).join('\n');
  const jsRes = minifyJs(rawJs);
  writeOut('js/hw.js', jsRes.code);

  // 5. HTML & robots.txt
  writeOut('index.html', buildIndexHtml(buildId));
  writeOut('robots.txt', 'User-agent: *\nDisallow: /\n');

  // 6. Homework word pack & filtered word voices
  const packStats = buildHomeworkPackAndVoices();

  // 7. Eiken homework banks, art & Grade 5 listening voices
  const eikenStats = buildEikenHomeworkAssets();

  // 8. Audit output & report
  const outFiles = walkFiles(OUT);
  auditBuild(JS_SOURCES, outFiles);

  const totalBytes = outFiles.reduce((sum, f) => sum + f.size, 0);
  console.log(`Homework build complete (build ${buildId}, JS: ${jsRes.engine}, CSS: ${cssRes.engine})`);
  console.log(`Homework sets: ${packStats.setCount}, word audio: ${packStats.voiceCount}, Eiken art: ${eikenStats.picCount}, Eiken listening clips: ${eikenStats.ekVoiceCount}`);
  console.log('');
  const summaryFiles = outFiles.filter(f => !f.rel.startsWith('voices/ek'));
  for (const f of summaryFiles) {
    console.log(`  ${formatBytes(f.size).padStart(9)}  ${f.rel}`);
  }
  if (eikenStats.ekVoiceCount) {
    const ekBytes = outFiles.filter(f => f.rel.startsWith('voices/ek')).reduce((s, f) => s + f.size, 0);
    console.log(`  ${formatBytes(ekBytes).padStart(9)}  voices/ek*.mp3 (${eikenStats.ekVoiceCount} files)`);
  }
  console.log('');
  console.log(`Total: ${outFiles.length} files, ${formatBytes(totalBytes)} (${totalBytes} bytes)`);
}

main();

'use strict';
/* ===================== 12n–12q. MORE GAMES FOR THE YOUNGEST (4–6) =====================
   Stop the squares (was Peek-a-boo door), Mystery box, Shadow match and Lucky dip. Teacher-paced like
   batch 1 (the class shouts, the teacher taps to reveal), so no star score. */

/** One big picture card that fills its area (used by all four games). */
function bigCard(it, word, showWord) {
  const p = hasPic(it);
  return h('div', { class: 'bc-card' }, p ? pic(it, 'pfill bc-pic') : h('div', { class: 'bc-word solo' }, word), p && showWord && h('div', { class: 'bc-word' }, word));
}
/** Shared shell: message, square-ish stage area, button row. */
function shell(c, cls) {
  const s = { msg: h('div', { class: 'mm-msg' }), area: h('div', { class: 'bc-area ' + (cls || '') }), btns: h('div', { class: 'wc-btns' }) };
  s.set = (...b) => { s.btns.innerHTML = ''; s.btns.append(...b.filter(Boolean)); };
  c.stage.append(h('div', { class: 'wc-wrap' }, s.msg, s.area, s.btns));
  return s;
}
const gbtn = (label, fn, pri) => h('button', { class: 'g-btn' + (pri ? ' pri' : ''), onclick: fn }, label);

/* ---------- 12n. STOP THE SQUARES (Magic Theatre upgrade, 22 Dec 2026) ---------- */
/* 10 Dec 2026 (Mark's idea; replaces Peek-a-boo door, same id 'peek'). 22 Dec 2026: Magic Theatre stage,
   patterned mosaic tiles that dissolve into pixel sparkles, friendly magician presenter with 4 poses,
   cheerful music + recorded SFX (Music On/Off behind More options), and a Curtain Call gallery ending.
   Drop Mark's Gemini art into pics/peek/ and flip SQ_HAS_BG / SQ_HAS_MAG to true to swap in his art. */
const SQ_HAS_BG = true;       // Gemini Magic Theatre stage backdrop live in pics/peek/stage-bg.webp
const SQ_HAS_MAG = true;      // 4 transparent Gemini magician poses live in pics/peek/
const SQ_HAS_MUSIC = true;    // ElevenLabs Magic Theatre loop live in sounds/peek/music-stage.mp3
const SQ_HAS_SOUNDS = false;  // true if custom sounds/peek/*.mp3 SFX files are added
const SQ_ART = {
  bg: 'pics/peek/stage-bg.webp',
  wait: 'pics/peek/mag-wait.webp',
  zap: 'pics/peek/mag-zap.webp',
  peek: 'pics/peek/mag-peek.webp',
  cheer: 'pics/peek/mag-cheer.webp'
};
// Only preload files that already exist in pics/peek/ (zero 404s before Gemini art arrives)
const SQ_PRELOAD = Object.assign(
  {},
  SQ_HAS_BG ? { bg: SQ_ART.bg } : {},
  SQ_HAS_MAG ? { wait: SQ_ART.wait, zap: SQ_ART.zap, peek: SQ_ART.peek, cheer: SQ_ART.cheer } : {}
);

/* Moving pictures (22 Dec 2026, Mark's Gemini GIFs as silent looping WebPs): only this game and Blurry picture use them; every other
   game and the Curtain Call keep the still picture. pics/words/<still> -> pics/moving/<moving>. */
const SQ_MOVING = {
  '788b8fded79a5378.jpg': 'mouse-in-the-box.webp',
  '1de85d7995204e75.jpg': 'mouse-out-of-the-box.webp',
  '515659e362ce5924.jpg': 'mouse-through-the-hole.webp',
  '56644872b1cc594a.jpg': 'mouse-down-the-tree.webp',
  '310091f2592325d7.jpg': 'mouse-around-the-rock.webp',
  'fc6d8995790027cc.jpg': 'mouse-around-the-snake.webp',
  '901dcc454a3c4c3a.jpg': 'mouse-through-the-grass.webp',
  '953c30d00c8d85aa.jpg': 'mouse-to-the-door.webp',
  '2eec3980b3582b42.jpg': 'mouse-at-the-door.webp',
  '2c135a432b30f2e3.jpg': 'mouse-under-the-door.webp',
  '2b88d95689a00559.jpg': 'mouse-over-the-toys.webp',
  '416d8a347a88e9b8.jpg': 'mouse-up-the-chair.webp',
  '7afc1d65f0b9f066.jpg': 'mouse-on-the-table.webp',
  '3064439b24fe3b68.jpg': 'mouse-off-the-table.webp',
  'b0d709e0c62088a8.jpg': 'mouse-off-the-chair.webp',
  'd26e1b69c5bb81d4.jpg': 'mouse-on-the-floor.webp',
  '557ae5e217935945.jpg': 'mouse-down-the-steps.webp'
};
const sqMoving = it => { const f = SQ_MOVING[String((it && it.image) || '').replace('pics/words/', '')]; return f ? 'pics/moving/' + f : ''; };
/** The picture behind the squares: the moving one if there is one (the still one if it can't load). */
function sqPic(it) {
  const d = pic(it, 'pfill'), m = sqMoving(it), im = m && d.querySelector('img');
  if (im) { im.onerror = () => { im.onerror = null; im.src = it.image; }; im.src = m; }
  return d;
}

// Jewel-tone mosaic tile palettes: [base, light bevel, dark bevel, motif]
const SQ_TILES = [
  ['#d92d46', '#f26a7e', '#981b2e', '#ffd23f'],
  ['#2969d6', '#5c97f2', '#194596', '#ffe45c'],
  ['#2c9b52', '#5cc77d', '#1c6b37', '#fff1a8'],
  ['#e8871e', '#ffb347', '#a85b0d', '#fff6c9'],
  ['#8645d6', '#b07ef0', '#582499', '#ffd23f'],
  ['#0d9488', '#3ec7ba', '#08635b', '#ffe45c']
];

// Flat-cartoon temporary theatre backdrop until pics/peek/stage-bg.webp arrives
const SQ_BG_SVG = '<svg class="sq-bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">'
  + '<rect width="1600" height="900" fill="#1f1b4d"/>'
  // Subtle calm stars on the midnight theatre wall
  + '<g fill="#39337a">'
  + '<polygon points="240,170 247,188 265,195 247,202 240,220 233,202 215,195 233,188"/>'
  + '<polygon points="480,115 485,128 498,133 485,138 480,151 475,138 462,133 475,128"/>'
  + '<polygon points="1130,130 1136,146 1152,152 1136,158 1130,174 1124,158 1108,152 1124,146"/>'
  + '<polygon points="1350,230 1356,244 1370,250 1356,256 1350,270 1344,256 1330,250 1344,244"/>'
  + '<circle cx="340" cy="310" r="6"/><circle cx="1260" cy="410" r="7"/><circle cx="960" cy="110" r="5"/>'
  + '<circle cx="670" cy="140" r="5"/><circle cx="1410" cy="490" r="6"/><circle cx="205" cy="540" r="6"/>'
  + '</g>'
  // Warm wooden stage floor
  + '<rect x="0" y="812" width="1600" height="88" fill="#8b4f28" stroke="#16213f" stroke-width="6"/>'
  + '<rect x="0" y="812" width="1600" height="16" fill="#b86d3b" stroke="#16213f" stroke-width="4"/>'
  + '<g stroke="#5e3216" stroke-width="4">'
  + '<line x1="220" y1="828" x2="180" y2="900"/><line x1="460" y1="828" x2="435" y2="900"/>'
  + '<line x1="720" y1="828" x2="710" y2="900"/><line x1="960" y1="828" x2="970" y2="900"/>'
  + '<line x1="1220" y1="828" x2="1245" y2="900"/><line x1="1420" y1="828" x2="1460" y2="900"/>'
  + '</g>'
  // Left velvet curtain + fold + gold tie-back
  + '<path d="M0,0 L155,0 C145,230 120,390 88,520 C122,645 142,760 132,900 L0,900 Z" fill="#b51931" stroke="#16213f" stroke-width="6"/>'
  + '<path d="M48,0 C44,220 34,390 22,520 C42,645 50,760 44,900 L0,900 L0,0 Z" fill="#8a1023"/>'
  + '<path d="M98,0 C94,210 78,390 58,520 C84,650 96,760 90,900" fill="none" stroke="#16213f" stroke-width="4"/>'
  + '<rect x="0" y="504" width="96" height="28" rx="12" fill="#ffd23f" stroke="#16213f" stroke-width="5"/>'
  // Right velvet curtain + fold + gold tie-back
  + '<path d="M1600,0 L1445,0 C1455,230 1480,390 1512,520 C1478,645 1458,760 1468,900 L1600,900 Z" fill="#b51931" stroke="#16213f" stroke-width="6"/>'
  + '<path d="M1552,0 C1556,220 1566,390 1578,520 C1558,645 1550,760 1556,900 L1600,900 L1600,0 Z" fill="#8a1023"/>'
  + '<path d="M1502,0 C1506,210 1522,390 1542,520 C1516,650 1504,760 1510,900" fill="none" stroke="#16213f" stroke-width="4"/>'
  + '<rect x="1504" y="504" width="96" height="28" rx="12" fill="#ffd23f" stroke="#16213f" stroke-width="5"/>'
  // Scalloped crimson & gold top valance
  + '<path d="M0,0 L1600,0 L1600,48 Q1500,96 1400,48 Q1300,96 1200,48 Q1100,96 1000,48 Q900,96 800,48 Q700,96 600,48 Q500,96 400,48 Q300,96 200,48 Q100,96 0,48 Z" fill="#c91e38" stroke="#16213f" stroke-width="6"/>'
  + '<path d="M0,44 Q100,90 200,44 Q300,90 400,44 Q500,90 600,44 Q700,90 800,44 Q900,90 1000,44 Q1100,90 1200,44 Q1300,90 1400,44 Q1500,90 1600,44" fill="none" stroke="#ffd23f" stroke-width="8"/>'
  + '<g fill="#ffd23f" stroke="#16213f" stroke-width="3">'
  + '<circle cx="100" cy="70" r="8"/><circle cx="300" cy="70" r="8"/><circle cx="500" cy="70" r="8"/><circle cx="700" cy="70" r="8"/>'
  + '<circle cx="900" cy="70" r="8"/><circle cx="1100" cy="70" r="8"/><circle cx="1300" cy="70" r="8"/><circle cx="1500" cy="70" r="8"/>'
  + '</g></svg>';

// Flat-cartoon temporary magician poses until pics/peek/mag-{wait,zap,peek,cheer}.webp arrive
const SQ_MAG_SVG = (() => {
  const head = (eyes, mouth, tilt) =>
    `<g transform="${tilt || ''}">`
    // Ears + face
    + '<circle cx="72" cy="144" r="12" fill="#ffd4b0" stroke="#16213f" stroke-width="5"/>'
    + '<circle cx="188" cy="144" r="12" fill="#ffd4b0" stroke="#16213f" stroke-width="5"/>'
    + '<ellipse cx="130" cy="144" rx="56" ry="50" fill="#ffd4b0" stroke="#16213f" stroke-width="5"/>'
    // Hair fringe under hat
    + '<path d="M78,122 Q98,100 130,104 Q162,100 182,122 Q162,114 146,122 Q130,112 114,122 Q96,114 78,122 Z" fill="#5e3419" stroke="#16213f" stroke-width="4"/>'
    // Rosy cheeks
    + '<ellipse cx="94" cy="158" rx="10" ry="6" fill="#ff8fab"/>'
    + '<ellipse cx="166" cy="158" rx="10" ry="6" fill="#ff8fab"/>'
    + eyes + mouth
    // Magician top hat
    + '<path d="M84,96 L96,24 L164,24 L176,96 Z" fill="#5a32a8" stroke="#16213f" stroke-width="5" stroke-linejoin="round"/>'
    + '<path d="M87,78 L173,78 L175,94 L85,94 Z" fill="#ffd23f" stroke="#16213f" stroke-width="4"/>'
    + '<ellipse cx="130" cy="98" rx="68" ry="15" fill="#432385" stroke="#16213f" stroke-width="5"/>'
    + '<polygon points="130,36 135,48 148,49 138,57 141,70 130,63 119,70 122,57 112,49 125,48" fill="#ffd23f" stroke="#16213f" stroke-width="3" stroke-linejoin="round"/>'
    + '</g>';
  const body = '<path d="M62,286 Q72,208 130,204 Q188,208 198,286 Z" fill="#432385" stroke="#16213f" stroke-width="5" stroke-linejoin="round"/>'
    + '<path d="M82,286 L92,206 L168,206 L178,286 Z" fill="#1e2d5c" stroke="#16213f" stroke-width="5"/>'
    + '<polygon points="110,206 130,248 150,206" fill="#ffffff" stroke="#16213f" stroke-width="4" stroke-linejoin="round"/>'
    // Red bow tie
    + '<polygon points="130,214 106,204 106,226" fill="#e02d3c" stroke="#16213f" stroke-width="4" stroke-linejoin="round"/>'
    + '<polygon points="130,214 154,204 154,226" fill="#e02d3c" stroke="#16213f" stroke-width="4" stroke-linejoin="round"/>'
    + '<circle cx="130" cy="215" r="7" fill="#ffd23f" stroke="#16213f" stroke-width="4"/>'
    + '<circle cx="130" cy="256" r="5" fill="#ffd23f" stroke="#16213f" stroke-width="3"/>'
    + '<circle cx="130" cy="274" r="5" fill="#ffd23f" stroke="#16213f" stroke-width="3"/>';
  const wrap = s => '<svg viewBox="0 0 260 296" aria-hidden="true">' + s + '</svg>';
  const wand = (x1, y1, x2, y2, star) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#16213f" stroke-width="11" stroke-linecap="round"/>`
    + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffffff" stroke-width="5" stroke-dasharray="16 28" stroke-linecap="round"/>`
    + (star ? `<polygon points="${x2},${y2 - 22} ${x2 + 6},${y2 - 7} ${x2 + 22},${y2 - 6} ${x2 + 9},${y2 + 4} ${x2 + 14},${y2 + 19} ${x2},${y2 + 10} ${x2 - 14},${y2 + 19} ${x2 - 9},${y2 + 4} ${x2 - 22},${y2 - 6} ${x2 - 6},${y2 - 7}" fill="#ffd23f" stroke="#16213f" stroke-width="4" stroke-linejoin="round"/>` : '');

  return {
    wait: wrap(
      body
      + '<path d="M84,226 L44,196" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + '<path d="M84,226 L44,196" stroke="#16213f" stroke-width="5" stroke-linecap="round" fill="none"/>'
      + '<circle cx="42" cy="194" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + '<path d="M176,226 L216,188" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + wand(216, 186, 232, 114, true)
      + '<circle cx="216" cy="186" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + head(
        '<circle cx="108" cy="142" r="8" fill="#16213f"/><circle cx="111" cy="139" r="3" fill="#fff"/>'
        + '<circle cx="152" cy="142" r="8" fill="#16213f"/><circle cx="155" cy="139" r="3" fill="#fff"/>',
        '<path d="M112,166 Q130,182 148,166" fill="none" stroke="#16213f" stroke-width="5" stroke-linecap="round"/>'
      )
    ),
    zap: wrap(
      body
      + '<path d="M86,228 L34,174" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + wand(34, 172, 26, 98, true)
      + '<polygon points="62,78 66,88 76,90 68,97 70,107 62,102 54,107 56,97 48,90 58,88" fill="#70d6ff" stroke="#16213f" stroke-width="3"/>'
      + '<circle cx="34" cy="172" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + '<path d="M176,228 L216,208" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + '<circle cx="216" cy="208" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + head(
        '<circle cx="108" cy="142" r="9" fill="#16213f"/><circle cx="111" cy="138" r="3.5" fill="#fff"/>'
        + '<circle cx="152" cy="142" r="9" fill="#16213f"/><circle cx="155" cy="138" r="3.5" fill="#fff"/>',
        '<ellipse cx="130" cy="170" rx="13" ry="11" fill="#e02d3c" stroke="#16213f" stroke-width="4"/>',
        'rotate(-4 130 150)'
      )
    ),
    peek: wrap(
      body
      + '<path d="M84,228 L52,188" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + '<circle cx="52" cy="186" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + '<path d="M176,228 L208,214" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + wand(208, 214, 232, 160, true)
      + '<circle cx="208" cy="214" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + head(
        '<circle cx="104" cy="142" r="8" fill="#16213f"/><circle cx="102" cy="139" r="3" fill="#fff"/>'
        + '<circle cx="148" cy="142" r="8" fill="#16213f"/><circle cx="146" cy="139" r="3" fill="#fff"/>'
        + '<path d="M94,126 Q106,120 118,126" fill="none" stroke="#16213f" stroke-width="4" stroke-linecap="round"/>'
        + '<path d="M140,122 Q152,116 164,124" fill="none" stroke="#16213f" stroke-width="4" stroke-linecap="round"/>',
        '<circle cx="128" cy="170" r="8" fill="#e02d3c" stroke="#16213f" stroke-width="4"/>',
        'rotate(-7 130 160)'
      )
    ),
    cheer: wrap(
      body
      + '<path d="M84,224 L38,154" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + '<circle cx="38" cy="152" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + '<path d="M176,224 L222,154" stroke="#1e2d5c" stroke-width="24" stroke-linecap="round"/>'
      + wand(222, 152, 238, 86, true)
      + '<circle cx="222" cy="152" r="15" fill="#ffffff" stroke="#16213f" stroke-width="5"/>'
      + '<polygon points="44,86 49,98 62,100 52,108 55,120 44,114 33,120 36,108 26,100 39,98" fill="#ffd23f" stroke="#16213f" stroke-width="3"/>'
      + head(
        '<path d="M98,144 Q108,132 118,144" fill="none" stroke="#16213f" stroke-width="5" stroke-linecap="round"/>'
        + '<path d="M142,144 Q152,132 162,144" fill="none" stroke="#16213f" stroke-width="5" stroke-linecap="round"/>',
        '<path d="M106,160 Q130,188 154,160 Z" fill="#e02d3c" stroke="#16213f" stroke-width="4" stroke-linejoin="round"/>'
      )
    )
  };
})();

const PeekCustomAudio = makeGameAudio('peek', { stage: [0, 29.98] });

/** Magic Theatre audio: plays custom sounds/peek/ MP3s when SQ_HAS_SOUNDS is true; otherwise combines
    peak-capped recorded ElevenLabs effects already in sounds/ with a gentle pizzicato theatre loop and soft hops. */
const SqAudio = (() => {
  const CLIPS = {
    stop: 'sounds/pegdrop/pop1.mp3',
    melt: 'sounds/party/sparkle.mp3',
    whoosh: 'sounds/party/snowwhoosh.mp3',
    reveal: 'sounds/tower/perfect.mp3',
    cheer: 'sounds/party/kidscheer.mp3',
    firework: 'sounds/marble/firework.mp3'
  };
  const cache = {}, peaks = {};
  let musOn = true, mode = 'soft', timer = 0, master = null, next = 0, step = 0, fin = false, btn = null;
  const MIX = { full: .22, soft: .11, low: .05 };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  // Playful Magic Theatre melody in G major (gentle pizzicato / music-box bounce)
  const MEL = [79, 0, 83, 86, 91, 0, 86, 83, 84, 0, 86, 84, 83, 0, 79, 0, 81, 0, 84, 86, 88, 0, 86, 84, 83, 81, 79, 81, 79, 0, 74, 0];
  const FIN = [83, 86, 91, 86, 93, 91, 88, 86, 88, 91, 95, 91, 93, 91, 89, 86, 84, 88, 91, 96, 95, 93, 91, 88, 86, 88, 91, 95, 91, 0, 91, 0];
  const BASS = [55, 62, 55, 62, 60, 64, 55, 59, 57, 60, 62, 66, 55, 59, 55, 50];
  const HOP_NOTES = [74, 76, 79, 81, 83, 86];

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
    if (SQ_HAS_SOUNDS) return PeekCustomAudio.play(k, v, rate);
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
  /** Soft wooden marimba tick as the spotlight hops between squares (never harsh). */
  function hop(idx) {
    if (!O.sound) return;
    if (SQ_HAS_SOUNDS) return PeekCustomAudio.play('hop', .22, .92 + (idx % 5) * .04);
    const a = Sfx.ac; if (!a || a.state !== 'running') return;
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(N(HOP_NOTES[idx % HOP_NOTES.length]), t);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.11, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + .065);
    o.connect(g); g.connect(Sfx.out || a.destination);
    o.start(t); o.stop(t + .08);
  }
  function note(f, t, d, type, v) {
    const a = Sfx.ac; if (!a || !master) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .04);
  }
  function sched() {
    const a = Sfx.ac; if (!a || !master) return;
    const E = 60 / (fin ? 142 : 118) / 2, seq = fin ? FIN : MEL;
    while (next < a.currentTime + .32) {
      const i = step % 32, m = seq[i];
      if (m) {
        note(N(m), next, E * .75, 'triangle', .16);
        if (i % 4 === 0) note(N(m + 12), next, E * .4, 'sine', .05);
      }
      if (i % 2 === 0) note(N(BASS[i / 2]), next, E * 1.4, 'sine', .19);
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
    if (SQ_HAS_MUSIC || SQ_HAS_SOUNDS) { if (musOn) PeekCustomAudio.music('stage'); return; }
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
    if (SQ_HAS_MUSIC || SQ_HAS_SOUNDS) return PeekCustomAudio.mix(mode);
    if (!master && musOn && O.sound) startSynth();
    if (master && Sfx.ac) {
      try { master.gain.setTargetAtTime(level(), Sfx.ac.currentTime, .12); } catch (e) { /* ignore */ }
    }
  }
  const onSoundBtn = () => setTimeout(() => mix(mode), 30);
  const onWake = () => { if (!SQ_HAS_MUSIC && !SQ_HAS_SOUNDS && !master && musOn && O.sound && btn) startSynth(); };
  return {
    play, hop, mix,
    start() { fin = false; startSynth(); },
    finale() { fin = true; step = 0; mix('full'); play('cheer', .32); },
    open(on) {
      musOn = on; mode = 'soft'; fin = false; btn = $('#g-sound');
      if (btn) btn.addEventListener('click', onSoundBtn);
      window.addEventListener('pointerdown', onWake, { passive: true });
      if (SQ_HAS_SOUNDS) PeekCustomAudio.open(on, ['hop', 'stop', 'melt', 'whoosh', 'reveal', 'cheer', 'firework', 'music-stage']);
      else {
        if (SQ_HAS_MUSIC) PeekCustomAudio.open(on, ['music-stage']);
        if (Sfx.ac && O.sound) Object.keys(CLIPS).forEach(k => loadClip(k).catch(() => {}));
      }
    },
    close() {
      stopSynth();
      if (SQ_HAS_MUSIC || SQ_HAS_SOUNDS) PeekCustomAudio.close();
      if (btn) btn.removeEventListener('click', onSoundBtn);
      window.removeEventListener('pointerdown', onWake);
      btn = null;
    }
  };
})();

Games.register((() => {
  let c = null, st = null;
  const SQ_PX = 16, STEP = { slow: .5, normal: .3, fast: .17 };

  function layout() {
    if (!st || !st.box) return;
    const W = st.stageEl.clientWidth, H = st.stageEl.clientHeight;
    if (W && H) st.fx.size(W, H);
    const aw = st.boardArea.clientWidth, ah = st.boardArea.clientHeight;
    if (!aw || !ah) return;
    const su = parseFloat(getComputedStyle(c.stage).getPropertyValue('--su')) || 40;
    const padX = su * .48 + 16, padY = su * .72 + 16;
    const side = Math.max(120, Math.floor(Math.min(aw - padX, ah - padY) * .98));
    st.box.style.width = side + 'px';
    st.box.style.height = side + 'px';
  }

  /** Paint a jewel-tone mosaic tile with bevel + crisp centre emblem onto its 16x16 canvas. */
  function square(i, n) {
    const cv = h('canvas', { width: SQ_PX, height: SQ_PX }), g = cv.getContext('2d'), row = Math.floor(i / n);
    const [base, light, dark, motif] = SQ_TILES[(i % n + row * 2) % SQ_TILES.length];
    g.fillStyle = base; g.fillRect(0, 0, SQ_PX, SQ_PX);
    // Crisp flat pixel bevel
    g.fillStyle = light; g.fillRect(0, 0, SQ_PX, 1); g.fillRect(0, 0, 1, SQ_PX);
    g.fillStyle = dark; g.fillRect(0, SQ_PX - 1, SQ_PX, 1); g.fillRect(SQ_PX - 1, 0, 1, SQ_PX);
    // Rotating geometric mosaic emblem
    const kind = (i + row) % 4;
    g.fillStyle = motif;
    if (kind === 0) { // diamond
      g.fillRect(7, 4, 2, 8); g.fillRect(6, 5, 4, 6); g.fillRect(5, 6, 6, 4); g.fillRect(4, 7, 8, 2);
    } else if (kind === 1) { // 4-point star
      g.fillRect(7, 3, 2, 10); g.fillRect(3, 7, 10, 2); g.fillRect(6, 6, 4, 4);
    } else if (kind === 2) { // hollow square ring
      g.fillRect(4, 4, 8, 1); g.fillRect(4, 11, 8, 1); g.fillRect(4, 4, 1, 8); g.fillRect(11, 4, 1, 8);
      g.fillRect(7, 7, 2, 2);
    } else { // four corner sparkles + centre dot
      g.fillRect(4, 4, 2, 2); g.fillRect(10, 4, 2, 2); g.fillRect(4, 10, 2, 2); g.fillRect(10, 10, 2, 2);
      g.fillRect(7, 7, 2, 2);
    }
    const el = h('div', { class: 'sq-cell' }, cv, h('i'));
    return { el, g, col: base, motif, gone: false, blocks: null, k: 0 };
  }

  function setMag(pose, bubble) {
    if (!st) return;
    if (st.pose !== pose) {
      st.pose = pose;
      st.mag.className = 'sq-mag p-' + pose;
      if (SQ_HAS_MAG) st.mag.replaceChildren(h('img', { src: SQ_ART[pose], alt: '', draggable: 'false' }));
      else st.mag.innerHTML = SQ_MAG_SVG[pose] || SQ_MAG_SVG.wait;
    }
    if (bubble != null) {
      st.bub.textContent = bubble;
      st.bub.style.animation = 'none';
      void st.bub.offsetWidth;
      st.bub.style.animation = '';
    }
  }

  function setPlaque(top, main, asWord) {
    st.plaque.classList.toggle('word', !!asWord);
    st.plaqueTop.textContent = top;
    st.plaqueMain.textContent = main;
    if (asWord) {
      const longest = Math.max(4, ...main.split(/\s+/).map(x => x.length));
      st.plaque.style.setProperty('--len', longest);
    }
  }

  function tileBurst(q, big) {
    if (!st || !q || !q.el) return;
    const sr = st.stageEl.getBoundingClientRect(), cr = q.el.getBoundingClientRect();
    const x = cr.left - sr.left + cr.width / 2, y = cr.top - sr.top + cr.height / 2;
    const u = Math.min(sr.width, sr.height) || 600;
    st.fx.burst({
      x, y, n: big ? 22 : 12, cols: [q.col, q.motif, '#ffffff'],
      sp: u * (big ? .36 : .24), up: u * .12, size: u * .018, life: .85, shape: 'star', drag: 2.2
    });
  }

  function dissolve(q, secs, withSparks) {
    q.gone = true; q.el.classList.add('going'); q.k = 0; q.secs = secs;
    q.blocks = shuffle(Array.from({ length: SQ_PX * SQ_PX }, (_, i) => i));
    if (withSparks) tileBurst(q, true);
  }

  function light(i) { st.cells.forEach((q, k) => q.el.classList.toggle('on', k === i)); st.at = i; }

  function hop() {
    const left = st.cells.map((q, i) => i).filter(i => !st.cells[i].gone); if (!left.length) return;
    st.hops = (st.hops || 0) + 1;
    SqAudio.hop(st.hops);
    if (c.g.order === 'order') return light(left.find(i => i > st.at) ?? left[0]);
    const pool = left.length > 1 ? left.filter(i => i !== st.at) : left;
    light(pool[rnd(pool.length)]);
  }

  function frame(dt) {
    if (!st) return;
    st.fx.frame(dt);
    if (!st.cells) return;
    if (st.mode === 'flash' && (st.t += dt) >= st.step) { st.t = 0; hop(); }
    st.cells.forEach(q => {
      if (!q.blocks) return;
      q.k = Math.min(1, q.k + dt / q.secs);
      const keep = Math.floor((1 - q.k) * SQ_PX * SQ_PX);
      while (q.blocks.length > keep) { const b = q.blocks.pop(); q.g.clearRect(b % SQ_PX, Math.floor(b / SQ_PX), 1, 1); }
      if (q.k === 1) {
        q.blocks = null; q.el.classList.add('gone');
        if (st.mode === 'melt' && q === st.cells[st.at]) look();
      }
    });
  }

  const mkBtn = (label, fn, cls) => h('button', { class: 'sq-btn ' + cls, onclick: fn }, label);
  const setBtns = (...b) => { st.btns.replaceChildren(...b.filter(Boolean)); };

  function go() {
    st.mode = 'flash'; st.t = 0;
    st.frame.classList.add('live'); st.frame.classList.remove('won');
    SqAudio.mix('full');
    hop();
    setMag('wait', 'Shout “Stop!”');
    setPlaque('Picture ' + (st.i + 1) + ' of ' + c.items.length, st.opened + ' of ' + st.cells.length + ' opened', false);
    setBtns(mkBtn('Stop!', stopIt, 'main stop'), mkBtn('Show it', reveal, 'sec'));
  }

  function stopIt() {
    if (st.mode !== 'flash') return;
    st.mode = 'melt'; st.opened++;
    st.frame.classList.remove('live');
    SqAudio.mix('soft');
    SqAudio.play('stop', .3);
    setMag('zap', 'Abracadabra!');
    setPlaque('Opening square…', st.opened + ' of ' + st.cells.length + ' opened', false);
    const b = mkBtn('Stop!', () => {}, 'main stop'); b.disabled = true;
    setBtns(b, mkBtn('Show it', reveal, 'sec'));
    c.later(() => {
      if (st && st.mode === 'melt') {
        dissolve(st.cells[st.at], 1.5, true);
        SqAudio.play('melt', .32);
      }
    }, 360);
  }

  function look() {
    st.cells[st.at].el.classList.remove('on');
    if (st.cells.every(q => q.gone)) return reveal();
    st.mode = 'look';
    setMag('peek', 'What is it?');
    setPlaque('Have a guess!', st.opened + ' of ' + st.cells.length + ' opened', false);
    setBtns(mkBtn('Go!', go, 'main go'), mkBtn('Show it', reveal, 'sec'));
  }

  function reveal() {
    if (st.mode === 'done' || st.fin) return;
    st.mode = 'done';
    st.frame.classList.remove('live'); st.frame.classList.add('won');
    st.box.classList.add('clickable');
    let cleared = 0;
    st.cells.forEach(q => {
      q.el.classList.remove('on');
      if (!q.gone) { dissolve(q, .42 + Math.random() * .48, false); cleared++; }
      else if (q.blocks) q.secs = .42;
    });
    if (cleared) SqAudio.play('whoosh', .24);
    SqAudio.play('reveal', .3);
    SqAudio.mix('low');
    c.say(st.it);
    c.later(() => { if (st && !st.fin && st.mode === 'done') SqAudio.mix('soft'); }, 1700);
    c.record(st.it, true, plural(st.opened, 'square') + ' opened');
    st.shown.push({ it: st.it, opened: st.opened });

    // Confetti & sparkle celebration over the mosaic frame
    const sr = st.stageEl.getBoundingClientRect(), br = st.box.getBoundingClientRect();
    const u = Math.min(sr.width, sr.height) || 600;
    st.fx.burst({
      x: br.left - sr.left + br.width / 2, y: br.top - sr.top + br.height * .42,
      n: 42, cols: ['#ffd23f', '#ff8fab', '#70d6ff', '#7ae582', '#ffffff'],
      sp: u * .52, up: u * .18, size: u * .02, life: 1.35, shape: 'paper', drag: 1.8
    });

    const word = c.word(st.it);
    setMag('cheer', 'Ta-da!');
    setPlaque(plural(st.opened, 'square') + ' opened', word, true);
    st.i++;
    const last = st.i >= c.items.length;
    setBtns(
      mkBtn(last ? 'Curtain call' : 'Next', next, 'main go'),
      mkBtn('Hear it', () => { SqAudio.mix('low'); c.say(st.it); c.later(() => { if (st && !st.fin) SqAudio.mix('soft'); }, 1500); }, 'sec')
    );
  }

  function curtainCall() {
    if (st.fin) return;
    st.fin = true; st.mode = 'fin';
    st.stageEl.classList.add('fin');
    c.stopClock();
    SqAudio.finale();

    const list = st.shown.slice(0, 12);
    const cols = list.length <= 3 ? list.length : list.length <= 4 ? 2 : list.length <= 6 ? 3 : 4;
    const gal = h('div', { class: 'sq-gallery', style: '--cols:' + cols });
    list.forEach((entry, idx) => {
      const w = c.word(entry.it);
      const card = h('div', {
        class: 'sq-mini',
        style: '--d:' + (idx * .1).toFixed(2) + 's',
        onclick: () => { c.say(entry.it); card.style.animation = 'none'; void card.offsetWidth; card.style.animation = 'popin .28s'; }
      },
        pic(entry.it, 'pfill'),
        h('div', { class: 'sq-mini-w' }, w),
        h('span', { class: 'sq-mini-b' }, entry.opened + ' sq'));
      gal.append(card);
      if (idx < 6) c.later(() => { if (st) SqAudio.play('stop', .16, .95 + idx * .06); }, 180 + idx * 110);
    });

    const magIcon = h('div', { class: 'sq-show-mag' });
    if (SQ_HAS_MAG) magIcon.append(h('img', { src: SQ_ART.cheer, alt: '', draggable: 'false' }));
    else magIcon.innerHTML = SQ_MAG_SVG.cheer;

    const foot = h('div', { class: 'sq-show-foot' });
    st.show.replaceChildren(
      h('div', { class: 'sq-show-card' },
        h('div', { class: 'sq-show-head' },
          magIcon,
          h('div', { class: 'sq-show-titles' },
            h('h2', null, 'Curtain Call!'),
            h('div', { class: 'sq-show-sub' }, 'You found ' + plural(st.shown.length, 'picture') + '!'))),
        gal,
        foot)
    );
    st.show.classList.add('on');
    layout();

    const fireCols = [['#ffd23f', '#ff8fab', '#ffffff'], ['#70d6ff', '#7ae582', '#ffd23f'], ['#e23d4f', '#ffd23f', '#ffffff']];
    for (let k = 0; k < 7; k++) {
      c.later(() => {
        if (!st) return;
        const W = st.stageEl.clientWidth, H = st.stageEl.clientHeight;
        st.fx.firework(W * (.15 + .7 * ((k * .37 + .16) % 1)), H * (.16 + .28 * (k % 2)), fireCols[k % fireCols.length]);
        if (k < 3) SqAudio.play('firework', .2);
      }, 280 + k * 950);
    }

    c.later(() => {
      if (!st) return;
      foot.replaceChildren(mkBtn('Finish', () => c.finish(), 'main go'));
    }, 1500);
    c.later(() => { if (st) c.finish(); }, 14000);
  }

  function next() {
    if (st.fin) return;
    if (st.i >= c.items.length) return curtainCall();
    const it = c.items[st.i], n = +c.g.grid || 4;
    st.it = it; st.at = -1; st.opened = 0; st.hops = 0;
    c.progress(st.i + 1, c.items.length);
    st.box.classList.remove('clickable');
    // the squares go up BEFORE the new picture goes behind them, so the answer is never seen
    st.cells = Array.from({ length: n * n }, (_, i) => square(i, n));
    st.grid.style.gridTemplate = 'repeat(' + n + ',1fr)/repeat(' + n + ',1fr)';
    st.grid.replaceChildren(...st.cells.map(q => q.el));
    st.inside.replaceChildren(sqPic(it));
    const soon = sqMoving(c.items[st.i + 1]);
    if (soon) new Image().src = soon;   // fetch the next moving picture early
    go(); layout();
  }

  return {
    id: 'peek', name: 'Stop the squares', icon: '', minItems: 1, noScore: true, listAnswered: true, usable: hasPic,
    blurb: 'A picture hides behind magical mosaic squares. Shout “Stop!” and that square melts away. What is it?',
    options: [
      { key: 'grid', label: 'Squares', choices: [[3, '9'], [4, '16'], [5, '25']], def: 4 },
      { key: 'order', label: 'The light moves', choices: [['random', 'Anywhere'], ['order', 'In order']], def: 'random' },
      { key: 'speed', label: 'Speed', choices: [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']], def: 'normal' },
      { key: 'music', label: 'Music', choices: [['on', 'On'], ['off', 'Off']], def: 'on', more: true }
    ],
    init(ctx) {
      c = ctx;
      st = { i: 0, mode: 'idle', step: STEP[c.g.speed] || STEP.normal, shown: [], fin: false, pose: '' };

      // Background stage layer (Gemini backdrop or flat-cartoon theatre SVG)
      const bg = h('div', { class: 'sq-bg' });
      if (SQ_HAS_BG) bg.append(h('div', { class: 'sq-bg-pic', style: 'background-image:url(' + SQ_ART.bg + ')' }));
      else bg.innerHTML = SQ_BG_SVG;

      // Mystery Mosaic frame + marquee bulbs
      st.inside = h('div', { class: 'sq-inside' });
      st.grid = h('div', { class: 'sq-grid' });
      st.box = h('div', {
        class: 'sq-box',
        onclick: () => { if (st && st.mode === 'done' && st.it) c.say(st.it); }
      }, st.inside, st.grid);
      const mkBulbs = cls => h('div', { class: 'sq-bulbs ' + cls, 'aria-hidden': 'true' },
        ...Array.from({ length: 11 }, (_, i) => h('i', { class: i % 2 ? 'odd' : 'ev' })));
      st.frame = h('div', { class: 'sq-frame' }, mkBulbs('top'), st.box, mkBulbs('bot'));
      st.boardArea = h('div', { class: 'sq-board-area' }, st.frame);

      // Right-hand Magician + speech bubble + plaque + buttons
      st.bub = h('div', { class: 'sq-bub' }, 'Shout “Stop!”');
      st.mag = h('div', { class: 'sq-mag' });
      const cast = h('div', { class: 'sq-cast' }, st.bub, h('div', { class: 'sq-mag-wrap' }, st.mag));

      st.plaqueTop = h('div', { class: 'sq-plaque-top' });
      st.plaqueMain = h('div', { class: 'sq-plaque-main' });
      st.plaque = h('div', {
        class: 'sq-plaque',
        onclick: () => { if (st && st.mode === 'done' && st.it) c.say(st.it); }
      }, st.plaqueTop, st.plaqueMain);

      st.btns = h('div', { class: 'sq-btns' });
      const side = h('div', { class: 'sq-side' }, cast, st.plaque, st.btns);

      st.main = h('div', { class: 'sq-main' }, st.boardArea, side);
      st.show = h('div', { class: 'sq-show' });
      st.stageEl = h('div', { class: 'sq-stage' }, bg, st.main, st.show);
      st.fx = makeParticles(st.stageEl);
      c.stage.append(st.stageEl);

      c.onResize(layout);
      if (window.ResizeObserver) { st.ro = new ResizeObserver(() => layout()); st.ro.observe(st.stageEl); }
      SqAudio.open(c.g.music !== 'off');
    },
    start() { layout(); SqAudio.start(); next(); c.loop(frame); },
    destroy() { if (st && st.ro) st.ro.disconnect(); SqAudio.close(); c = null; st = null; }
  };
})());

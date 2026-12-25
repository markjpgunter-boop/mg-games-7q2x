'use strict';
/* ===================== POP DING GO: the sound effects (24 Dec 2026) =====================
   Only new.html loads this file (before show.js). Every sound effect on the test page is new (ElevenLabs): the old ones
   (js/core/sound-speech.js makes them with Web Audio) are not used here, because Sfx.play is replaced below. All games
   keep calling the same names. Files: sounds/pdg/fx/<file>.mp3.
   To change one: add the new file under a new name (iPads keep the old one) and change its line in FX.
   Sounds and music that a game used to make by itself (weather, wind, Speed race's tunes …) are replaced at the end of
   this file, or with a small change that tools/pdg_patches.py makes to the test page's copy of that game.
   FX = name in the games: [file, how loud (the most is .44), speed: 1 = as recorded, how much the speed may vary]. */
const PdgSounds = (() => {
  const Snd = makeGameAudio('pdg', {});
  const FX = {
    // taps and cards
    place: ['tap', .4, 1, .05], select: ['tap', .4, 1.25, .04], back: ['back', .34, 1, .03], pass: ['pass', .42, 1, .05], flip: ['flip', .44, 1, .06], deal: ['deal', .44, 1, .1], flash: ['flash', .44],
    stamp: ['land', .42, 1, .05], bounce: ['bounce', .4, 1, .05], swish: ['swish', .26, 1, .05], lock: ['lock', .44], reelstop: ['reelstop', .44], pop: ['../pop-4', .3, 1, .1], drop: ['../pop-4', .13, 1.9, .25],
    // the characters inside the games: only sounds, no voices (Mark, 24 Dec). zip = Go jumps, run = Go runs, bubble = Pop blows bubbles, thump = Pop lands and the cards rattle
    zip: ['../go-3', .3, 1, .06], run: ['../go-2', .3, 1, .04], bubble: ['../pop-1', .32, 1, .08], thump: ['thump', .4, 1, .05],
    // a marimba note: every right letter in Anagram and Spelling test plays the next note (PdgShow.note)
    note: ['note', .24],
    // What's missing?: the naughty monkey, and the wind cloud who breathes in and blows
    monkey: ['monkey-1', .4, 1, .05], breath: ['breath-1', .4], blow: ['blow-1', .44],
    // the other thieves (js/pdg/thieves.js)
    burp: ['burp-1', .4], fall: ['fall-1', .28], tickle: ['tickle-1', .36, 1, .05], tongue: ['tongue-1', .4], ribbit: ['ribbit-1', .34, 1, .06], ufo: ['ufo-1', .26], ghost: ['ghost-1', .32, 1, .04],
    // Blurry picture: Grandma wipes her glasses, can't find them, and sees everything at last
    wipe: ['wipe-1', .34, 1, .06], hmm: ['hmm-1', .34, 1, .05], oooh: ['oooh-1', .4, 1, .03],
    // Speed race: what the rides sound like, and how they brake
    tractor: ['tractor-1', .34, 1, .05], pig: ['pig-1', .36, 1, .06], plane: ['plane-1', .3, 1, .05], flap: ['flap-1', .34, 1, .05], broom: ['broom-1', .32, 1, .05], skid: ['skid-1', .26, 1, .06], slide: ['slide-1', .32, 1, .05], rocket: ['rocket-1', .32, 1, .05], star: ['star-1', .28, 1, .05], sub: ['sub-1', .3, 1, .04], octo: ['octo-1', .32, 1, .06], swim: ['swim-1', .32, 1, .05],
    // Claw machine: the crane goes up and down, grabs a creature, a light comes on, the prize tumbles down to Pop
    crane: ['crane-1', .22, 1, .04], clamp: ['clamp-1', .38, 1, .06], lamp: ['lamp-1', .34], chute: ['chute-1', .4, 1, .05],
    // Stop the squares: a square blows up like a balloon, melts, cracks in two
    inflate: ['inflate-1', .34, 1, .05], melt: ['melt-1', .4, 1, .06], crack: ['crack-1', .44, 1, .06],
    // Magic cards: the giant hands, the bomb's fuse (one second of it), Pop swallows it, the cloud snores, somebody freezes, the robot suit falls, round and round
    clap: ['clap-1', .44, 1, .03], fuse: ['fuse-1', .3, 1, .04], gulp: ['gulp-1', .44, 1, .04], snore: ['snore-1', .36, 1, .04], ice: ['ice-1', .4, 1, .04], clank: ['clank-1', .4, 1, .04], whirl: ['whirl-1', .36, 1, .03],
    // the eight cards of 25 Dec: the tape runs back, tiny Pop, slow motion, the big wave
    rewind: ['rewind-1', .4], squeak: ['squeak-1', .4, 1, .06], slow: ['slow-1', .44], wave: ['wave-1', .5],
    // Lava tower: something hits Go on the head, steam, the rubber duck in the hot bath (recorded for Boss battle)
    bonk: ['../../boss/bonk', .34, 1, .05], steam: ['../../boss/steam1', .24], quack: ['../../boss/duck', .3],
    // Team letters: a balloon bursts, or flies away; the basket goes up; into the mud. And four of the cute gang (cute-gang-bios.md): Tada's trumpet, Clip gallops, Clop doesn't hurry, Zonk snores
    bang: ['bang-1', .4, 1, .07], pfft: ['pfft-1', .34, 1, .05], lift: ['lift-1', .26, 1, .06], splat: ['splat-1', .42, 1, .05], tada: ['tada-1', .22, 1, .02], clip: ['clip-1', .3, 1, .04], clop: ['clop-1', .4], zonk: ['zonk-1', .2],
    // clocks and wheels
    tick: ['tick', .4], btick: ['tick', .44, .7], softtick: ['tick', .26, .85], tile: ['tick', .12, 1.4, .1], wtick: ['wtick', .32, 1, .08], chime: ['chime', .26],
    // right, wrong, winner (cheer = only for the class photo: a brass band, then the whole class cheers)
    ding: ['ding-13', .2], correct: ['correct', .26], wrong: ['wrong-1', .27], aww: ['aww', .3], buzz: ['buzz', .4], fanfare: ['win-1', .42], win: ['win-1', .36], cheer: ['cheer-1', .43], done: ['done', .24], jackpot: ['jackpot', .44], open: ['open', .34], magic: ['magic', .24], life: ['magic', .16, 1.15],
    // funny ones
    boing: ['boing', .25], chomp: ['chomp', .34], yawn: ['yawn', .24], whistle: ['whistle', .18], robot: ['robot', .3], bees: ['bees', .26], pull: ['pull', .44], rip: ['rip', .44], shutter: ['shutter', .4], boom: ['boom', .4],
    // for one or two games: the weather, the villain, fireworks, the carrot, the hopping spotlight, sleigh bells
    rain: ['rain', .32], wind: ['wind', .32], birds: ['birds', .3], snow: ['snow', .28], breeze: ['breeze', .3], grump: ['grump', .34, 1, .06], ooh: ['ooh', .32], squirm: ['squirm', .32], beaten: ['beaten', .34],
    firework: ['firework', .2, 1, .2], splash: ['splash', .36], strain: ['strain', .3], uproot: ['uproot', .42], hop: ['hop', .14], sleigh: ['sleigh', .2]
  };
  const file = f => f.startsWith('../') ? f.slice(3) : 'fx/' + f;
  /** v = a different loudness, r = a different speed. */
  function play(name, v, r) {
    const f = FX[name]; if (!f || !O.sound) return; if (!Sfx.ac || Sfx.ac.state !== 'running') Sfx.unlock();
    Snd.play(file(f[0]), v || f[1], (r || f[2] || 1) * (1 + (f[3] || 0) * (Math.random() * 2 - 1)));
  }
  let more = [];   // files that other parts want ready (the voices)
  const ready = add => { if (add) more = add; Snd.open(false, [...new Set(Object.values(FX).map(f => file(f[0])))].concat(more)); };
  Sfx.play = name => play(name);
  return { play, ready, voice: Snd.play, FX };
})();

/* ===================== The music (24 Dec 2026) =====================
   Speed race (a tune for each theme), Claw machine, Stop the squares and Pass the parcel used to play tunes made by code. These are recorded
   (ElevenLabs): sounds/pdg/music/music-<name>.mp3. LOOP = where the tune goes round, in seconds; VOL = how loud. */
const PdgMusic = (() => {
  const LOOP = { claw: [8.661, 41.21304], farm: [10.7044, 34.71136], halloween: [3.855, 31.28357], ocean: [7.46519, 33.95098], party: [10.0078, 39.1315], space: [4.0171, 32.45934], squares: [9.4273, 35.0375], winter: [3.0302, 30.45467], xmas: [8.41721, 34.03492] };
  const VOL = { claw: .4, party: .42 }, MIX = { full: 1, soft: .5, low: .3, off: .0001 };
  let bufs = {}, cur = null, want = '', mode = 'full';
  const load = k => bufs[k] || (bufs[k] = fetch('sounds/pdg/music/music-' + k + '.mp3').then(r => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
    .then(b => new Promise((ok, no) => Sfx.ac.decodeAudioData(b, ok, no))).catch(e => { delete bufs[k]; throw e; }));
  const level = () => O.sound ? (VOL[want] || .36) * MIX[mode] : .0001;
  /** Get a tune ready, so it starts at once. Only one is kept. */
  function ready(k) { if (!Sfx.ac) return; Object.keys(bufs).forEach(x => { if (x !== k) delete bufs[x]; }); load(k).catch(() => { /* no music */ }); }
  function start(k, m) {
    if (want === k) return; stop(.3); if (!Sfx.ac) Sfx.unlock(); if (!Sfx.ac) return; want = k; mode = MIX[m] ? m : 'full'; ready(k);
    const mine = cur = {}; load(k).then(b => {
      if (cur !== mine) return; const a = Sfx.ac, s = a.createBufferSource(), g = a.createGain(); if (a.state !== 'running') a.resume();
      s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = LOOP[k]; g.gain.value = level(); s.connect(g); g.connect(Sfx.out || a.destination); s.start(); Object.assign(mine, { s, g });
    }).catch(() => { /* no music: the game goes on */ });
  }
  function stop(fade) {
    const m = cur; cur = null; want = ''; if (!m || !m.s) return;
    try { const t = Sfx.ac.currentTime, f = fade || .3; m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(.0001, t, f / 3); m.s.stop(t + f + .1); } catch (e) { /* ignore */ }
  }
  /** off = silent, but the tune goes on (Stop the squares). secs = how quickly. */
  function mix(m, secs) { if (MIX[m]) mode = m; if (cur && cur.g) try { cur.g.gain.setTargetAtTime(level(), Sfx.ac.currentTime, secs || .15); } catch (e) { /* ignore */ } }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#g-sound')) setTimeout(mix, 40); });
  return { start, stop, mix, ready, get playing() { return want; } };
})();

/* ---------- the games that made their own sounds ---------- */
{
  const fx = PdgSounds.play;
  // Weather window: the sound of the weather behind the curtains
  wwSound = kind => { if (!O.sound) return; fx('open'); setTimeout(() => fx({ rainy: 'rain', windy: 'wind', sunny: 'birds', snowy: 'snow' }[kind] || 'breeze'), 160); };
  // Pass the parcel, and the dance break in Treasure hunt
  PartyMusic.start = () => PdgMusic.start('party'); PartyMusic.stop = () => PdgMusic.stop(.06);
  { const g = Games.get('bday'), init = g.init; g.init = function (ctx) { if (ctx.g.mode !== 'table') PdgMusic.ready('party'); return init.call(this, ctx); }; }
  // Speed race: one tune for each theme. Treasure hunt's Christmas ending uses the Christmas one.
  SR_MUSIC.halloween = 'halloween';   // only on this page: the normal page has no Halloween theme
  XmasMusic.start = tunes => { XmasMusic.on = true; PdgMusic.start(Object.keys(SR_MUSIC).find(k => SR_MUSIC[k] === tunes) || 'xmas'); };
  XmasMusic.stop = () => { if (XmasMusic.on) { XmasMusic.on = false; PdgMusic.stop(.5); } };
  XmasMusic.jingle = () => fx('sleigh');
  // Mr Frost's karaoke needs single notes, in time with the words: a marimba and sleigh bells instead of the old beeps
  const smp = {}, get = f => { if (!smp[f] && Sfx.ac) { smp[f] = { b: null }; fetch('sounds/pdg/fx/' + f + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => Sfx.ac.decodeAudioData(b, ok, no))).then(b => { smp[f].b = b; }).catch(() => { delete smp[f]; }); } return smp[f] && smp[f].b; };
  const hit = (f, t, rate, v, to) => { const b = get(f); if (!b) return; const a = Sfx.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(to); s.start(t); };
  const at = m => Math.pow(2, (m - 60.14) / 12);   // the recorded marimba note is a middle C
  XmasMusic.note = function (m, t) { hit('note', t, at(m), .3, this.gain); hit('note', t, at(m - 12), .16, this.gain); };
  XmasMusic.bass = function (m, t) { hit('note', t, at(m), .3, this.gain); };
  XmasMusic.bells = function (t, v) { hit('shake', t, 1, v * 2.4, this.gain); };
  { const g = Games.get('treasure'), init = g.init; g.init = function (ctx) { get('note'); get('shake'); return init.call(this, ctx); }; }
  // Claw machine: its own tune is off, the new one follows the same loud and soft moments
  { const C = Object.assign({}, CwAudio); let on = true;
    Object.assign(CwAudio, { open: m => { on = m; C.open(false); }, start: () => { if (on) PdgMusic.start('claw', 'soft'); }, mix: k => PdgMusic.mix(k), finale: () => { C.finale(); PdgMusic.mix('full'); }, close: () => { PdgMusic.stop(.3); C.close(); } }); }
  // Stop the squares: the little knock when the light hops
  SqAudio.hop = i => fx('hop', .14, at([74, 76, 79, 81, 83, 86][i % 6]));
}

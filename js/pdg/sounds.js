'use strict';
/* ===================== POP DING GO: the sound effects (24 Dec 2026) =====================
   Only new.html loads this file (before show.js). Every sound effect on the test page is new (ElevenLabs): the old ones
   (js/core/sound-speech.js makes them with Web Audio) are not used here, because Sfx.play is replaced below. All games
   keep calling the same names. Files: sounds/pdg/fx/<file>.mp3.
   To change one: add the new file under a new name (iPads keep the old one) and change its line in FX.
   FX = name in the games: [file, how loud (the most is .44), speed: 1 = as recorded, how much the speed may vary]. */
const PdgSounds = (() => {
  const Snd = makeGameAudio('pdg', {});
  const FX = {
    // taps and cards
    place: ['tap', .4, 1, .05], select: ['tap', .4, 1.25, .04], back: ['back', .34, 1, .03], pass: ['pass', .42, 1, .05], flip: ['flip', .44, 1, .06], deal: ['deal', .44, 1, .1], flash: ['flash', .44],
    stamp: ['land', .42, 1, .05], bounce: ['bounce', .4, 1, .05], swish: ['swish', .26, 1, .05], lock: ['lock', .44], reelstop: ['reelstop', .44], pop: ['../pop-4', .3, 1, .1], drop: ['../pop-4', .13, 1.9, .25],
    // clocks and wheels
    tick: ['tick', .4], btick: ['tick', .44, .7], softtick: ['tick', .26, .85], tile: ['tick', .12, 1.4, .1], wtick: ['wtick', .32, 1, .08], chime: ['chime', .26],
    // right, wrong, winner
    ding: ['ding-13', .2], correct: ['correct', .26], wrong: ['wrong-1', .27], aww: ['aww', .3], buzz: ['buzz', .4], fanfare: ['win-1', .42], win: ['finish', .33], done: ['done', .24], jackpot: ['jackpot', .44], open: ['open', .34], magic: ['magic', .24], life: ['magic', .16, 1.15],
    // funny ones
    boing: ['boing', .25], chomp: ['chomp', .34], yawn: ['yawn', .24], whistle: ['whistle', .18], robot: ['robot', .3], bees: ['bees', .26], pull: ['pull', .44], rip: ['rip', .44], shutter: ['shutter', .4], boom: ['boom', .4]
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

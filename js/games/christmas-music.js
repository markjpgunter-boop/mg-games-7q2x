'use strict';
/* ---------- 12l3. CHRISTMAS MUSIC (Web Audio, no files) ----------
   Two public-domain tunes played with simple bell sounds, a bass line and sleigh bells:
   "Jingle Bells" (chorus, J. Pierpont 1857) and "We Wish You a Merry Christmas" (traditional).
   Notes are [midi, beats]; bass is one root note per bar. */
const XMAS_TUNES = [
  { bpm: 150, beats: 4, mel: [
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]],
    bass: [48, 48, 48, 48, 53, 48, 50, 43, 48, 48, 48, 48, 53, 48, 43, 48] },
  { bpm: 168, beats: 3, pickup: [74, 1], mel: [
      [79, 1], [79, .5], [81, .5], [79, .5], [78, .5], [76, 1], [76, 1], [76, 1],
      [81, 1], [81, .5], [83, .5], [81, .5], [79, .5], [78, 1], [74, 1], [74, 1],
      [83, 1], [83, .5], [84, .5], [83, .5], [81, .5], [79, 1], [76, 1], [74, .5], [74, .5], [76, 1], [81, 1], [78, 1], [79, 2], [74, 1]],
    bass: [43, 48, 45, 50, 47, 52, 48, 43] }
];
/* Speed race's other themes (24 Dec 2026): public-domain tunes, same format. `bells: false` = no sleigh bells, a soft tap on the beat instead. */
const SR_MUSIC = {
  xmas: XMAS_TUNES,
  winter: [   // "Jingle Bells" verse, then the chorus
    { bpm: 150, beats: 4, mel: [
        [67, 1], [76, 1], [74, 1], [72, 1], [67, 3], [67, .5], [67, .5], [67, 1], [76, 1], [74, 1], [72, 1], [69, 4],
        [69, 1], [77, 1], [76, 1], [74, 1], [71, 4], [79, 1], [79, 1], [77, 1], [74, 1], [76, 4],
        [67, 1], [76, 1], [74, 1], [72, 1], [67, 4], [67, 1], [76, 1], [74, 1], [72, 1], [69, 3], [69, 1],
        [69, 1], [77, 1], [76, 1], [74, 1], [79, 1], [79, 1], [79, 1], [79, 1], [81, 1], [79, 1], [77, 1], [74, 1], [72, 4]],
      bass: [48, 48, 48, 53, 53, 43, 43, 48, 48, 48, 48, 53, 53, 43, 43, 48] },
    XMAS_TUNES[0]],
  farm: [   // "Old MacDonald" and "Mary Had a Little Lamb"
    { bpm: 160, beats: 4, bells: false, mel: [
        [67, 1], [67, 1], [67, 1], [62, 1], [64, 1], [64, 1], [62, 2], [71, 1], [71, 1], [69, 1], [69, 1], [67, 3], [62, 1],
        [67, 1], [67, 1], [67, 1], [62, 1], [64, 1], [64, 1], [62, 2], [71, 1], [71, 1], [69, 1], [69, 1], [67, 3], [62, .5], [62, .5],
        [67, 1], [67, 1], [67, 1], [62, .5], [62, .5], [67, 1], [67, 1], [67, 2],
        [67, .5], [67, .5], [67, 1], [67, .5], [67, .5], [67, 1], [67, .5], [67, .5], [67, .5], [67, .5], [67, 1], [67, 1],
        [67, 1], [67, 1], [67, 1], [62, 1], [64, 1], [64, 1], [62, 2], [71, 1], [71, 1], [69, 1], [69, 1], [67, 4]],
      bass: [43, 48, 50, 43, 43, 48, 50, 43, 43, 43, 43, 43, 43, 48, 50, 43] },
    { bpm: 150, beats: 4, bells: false, mel: [
        [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [76, 1], [76, 2], [74, 1], [74, 1], [74, 2], [76, 1], [79, 1], [79, 2],
        [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [76, 1], [76, 1], [76, 1], [74, 1], [74, 1], [76, 1], [74, 1], [72, 4]],
      bass: [48, 48, 43, 48, 48, 48, 43, 48] }],
  space: [   // "Twinkle, Twinkle, Little Star"
    { bpm: 116, beats: 4, bells: false, mel: [
        [72, 1], [72, 1], [79, 1], [79, 1], [81, 1], [81, 1], [79, 2], [77, 1], [77, 1], [76, 1], [76, 1], [74, 1], [74, 1], [72, 2],
        [79, 1], [79, 1], [77, 1], [77, 1], [76, 1], [76, 1], [74, 2], [79, 1], [79, 1], [77, 1], [77, 1], [76, 1], [76, 1], [74, 2],
        [72, 1], [72, 1], [79, 1], [79, 1], [81, 1], [81, 1], [79, 2], [77, 1], [77, 1], [76, 1], [76, 1], [74, 1], [74, 1], [72, 2]],
      bass: [48, 53, 53, 43, 48, 43, 48, 43, 48, 53, 53, 43] }],
  ocean: [   // "Row, Row, Row Your Boat" (counted in quavers) and "My Bonnie Lies over the Ocean"
    { bpm: 290, beats: 6, bells: false, mel: [
        [72, 3], [72, 3], [72, 2], [74, 1], [76, 3], [76, 2], [74, 1], [76, 2], [77, 1], [79, 6],
        [84, 1], [84, 1], [84, 1], [79, 1], [79, 1], [79, 1], [76, 1], [76, 1], [76, 1], [72, 1], [72, 1], [72, 1],
        [79, 2], [77, 1], [76, 2], [74, 1], [72, 6]],
      bass: [48, 48, 48, 48, 48, 48, 43, 48] },
    { bpm: 160, beats: 3, bells: false, pickup: [67, 1], mel: [
        [76, 1], [74, 1], [72, 1], [74, 1], [72, 1], [69, 1], [67, 1], [64, 4], [67, 1],
        [76, 1], [74, 1], [72, 1], [72, 1], [71, 1], [72, 1], [74, 5], [67, 1],
        [76, 1], [74, 1], [72, 1], [74, 1], [72, 1], [69, 1], [67, 1], [64, 4], [67, 1],
        [69, 1], [74, 1], [72, 1], [71, 1], [69, 1], [71, 1], [72, 5]],
      bass: [48, 53, 48, 48, 48, 50, 43, 43, 48, 53, 48, 48, 53, 43, 48, 48] }]
};
const XmasMusic = {
  tunes: XMAS_TUNES, on: false, iv: 0, t: 0, tune: 0, i: -1, bar: 0, beatT: 0, gain: null,
  hz: m => 440 * Math.pow(2, (m - 69) / 12),
  start(tunes) {
    if (this.on || !O.sound) return;
    const a = Sfx.ac; if (!a) return;
    tunes = tunes || XMAS_TUNES; if (tunes !== this.tunes) { this.tunes = tunes; this.tune = 0; }
    this.on = true;
    this.gain = a.createGain(); this.gain.gain.value = 0.55; this.gain.connect(Sfx.out || a.destination);
    this.t = a.currentTime + 0.15; this.newTune(this.tune);
    this.iv = setInterval(() => this.pump(), 90);
  },
  stop() {
    if (!this.on) return;
    this.on = false; clearInterval(this.iv);
    try { const g = this.gain, a = Sfx.ac; g.gain.setTargetAtTime(0.0001, a.currentTime, 0.15); setTimeout(() => { try { g.disconnect(); } catch (e) { /* ignore */ } }, 900); } catch (e) { /* ignore */ }
  },
  newTune(k) { this.tune = k; this.i = -1; this.bar = 0; this.barT = this.t; const tn = this.tunes[k]; if (tn.pickup) { this.note(tn.pickup[0], this.t, tn.pickup[1] * 60 / tn.bpm); this.t += tn.pickup[1] * 60 / tn.bpm; this.barT = this.t; } },
  /** Schedule notes a little ahead of time so the music stays smooth. */
  pump() {
    const a = Sfx.ac; if (!a || !this.on) return;
    if (!O.sound) return this.stop();
    const tn = this.tunes[this.tune], sec = 60 / tn.bpm;
    while (this.t < a.currentTime + 0.4) {
      // bass and sleigh bells at the start of each bar
      while (this.barT <= this.t + 0.001 && this.bar < tn.bass.length) {
        this.bass(tn.bass[this.bar], this.barT, tn.beats * sec * 0.9);
        if (tn.bells === false) for (let b = 0; b < tn.beats; b++) this.bells(this.barT + b * sec, b ? 0.018 : 0.035);
        else for (let b = 0; b < tn.beats * 2; b++) this.bells(this.barT + b * sec / 2, b % 2 ? 0.05 : 0.09);
        this.bar++; this.barT += tn.beats * sec;
      }
      this.i++;
      if (this.i >= tn.mel.length) { this.t += sec * 2; this.newTune((this.tune + 1) % this.tunes.length); return; }
      const [m, d] = tn.mel[this.i];
      this.note(m, this.t, d * sec);
      this.t += d * sec;
    }
  },
  note(m, t, dur) {
    const a = Sfx.ac, f = this.hz(m);
    [[1, 'triangle', 0.13], [2, 'sine', 0.035], [3.01, 'sine', 0.02]].forEach(([mul, type, vol]) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.25, dur * 0.95));
      o.connect(g); g.connect(this.gain); o.start(t); o.stop(t + dur + 0.1);
    });
  },
  bass(m, t, dur) {
    const a = Sfx.ac, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.value = this.hz(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.gain); o.start(t); o.stop(t + dur + 0.05);
  },
  bells(t, vol) {
    const a = Sfx.ac;
    if (!this.noise) { const n = Math.floor(a.sampleRate * 0.12), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); this.noise = b; }
    const s = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noise; hp.type = 'highpass'; hp.frequency.value = 7000; g.gain.value = vol;
    s.connect(hp); hp.connect(g); g.connect(this.gain); s.start(t);
  },
  /** A quick jingle when the sleigh flies past. */
  jingle() {
    if (!O.sound || !Sfx.ac) return;
    const a = Sfx.ac, t = a.currentTime;
    if (!this.gain || !this.on) { this.gain = this.gain || a.createGain(); this.gain.gain.value = 0.55; try { this.gain.connect(Sfx.out || a.destination); } catch (e) { /* ignore */ } }
    for (let k = 0; k < 6; k++) this.bells(t + k * 0.07, 0.12);
  }
};

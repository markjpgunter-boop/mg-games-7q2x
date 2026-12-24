'use strict';
/* ===================== POP DING GO: the characters inside the games =====================
   Only new.html loads this file (after data.js, before boot.js). The shared game files are not changed: every game's
   init is wrapped here.
   - The top bar gets a line of friends. Every right answer (ctx.record(item, true), which most games already call)
     makes Ding pop down from the bar, and a new friend joins the line.
   - Games with pdg: true (Spin the wheel, Bingo, Memory pairs, Quick flash, Image quiz, Noughts & Crosses, Anagram,
     Spelling test) are drawn in the new look and end with the class photo (who won and the scores are on it).
   Parts for the new-look games: PdgShow.go() (Go, with legs that run), PdgShow.wheel() (the wheel he runs on),
   PdgShow.host() (Pop on his own, with a speech bubble), PdgShow.asker(c) (Pop, the word's picture and the small buttons
   on top of a spelling game), PdgShow.teams(T) (the team chips in the new colours). */
const PdgShow = (() => {
  const CAST = ['arms', 'bean', 'bigeye', 'blob', 'cloud', 'cyclops', 'flip', 'hotdog', 'kidney', 'lolly', 'pear', 'plank', 'potato', 'red', 'runner', 'shaggy', 'sun', 'tall', 'teeth', 'three', 'waver', 'worm'];
  const COLS = ['#FFD430', '#6BA2FF', '#FF74B4', '#5BC763', '#FF9130', '#FF7A72'];
  const BELL = new Set(['boss']);   // games where Ding also rings (the others have their own right-answer sound)
  const img = (src, cls) => h('img', { src: 'pics/pdg/' + src + '.webp', class: cls || '', alt: '', draggable: 'false' });
  document.body.classList.add('pdg-site');
  Object.assign(GAME_ART, { sound: 'pics/pdg/icons/sound.svg', mute: 'pics/pdg/icons/mute.svg', full: 'pics/pdg/icons/full.svg', switch: 'pics/pdg/icons/switch.svg' });

  /* ---------- the line of friends in the top bar ---------- */
  const line = h('div', { class: 'pg-line', 'aria-hidden': 'true' }), nod = h('div', { class: 'pg-nod', 'aria-hidden': 'true' });
  $('.gbar .gtitle').after(line); $('#scr-game .gbar').after(nod);
  let queue = [], here = [], last = 0, nodT = 0;
  /* They say their names (ElevenLabs, 24 Dec): sounds/pdg/. FILE = the take in use, with its number on the listening page (a new take needs a new file name, or iPads keep the old one).
     LOUD = how loud; the most is .44. The voices are ONLY for the menus, the start screen and the class photo. Inside a game nobody says his name, because it
     comes too often (Mark, 24 Dec): Go is 'zip' or 'run', Pop is 'pop' or 'bubble', Ding is the soft 'ding' (sounds.js). AFTER = the recorded word waits this long after the pop. */
  const FILE = { pop: 'pop-9', ding: 'ding-9', go: 'go-9' }, LOUD = { pop: .44, ding: .44, go: .42 }, AFTER = 300, fx = PdgSounds.play, ready = () => PdgSounds.ready(Object.values(FILE));
  const voice = (who, v) => PdgSounds.voice(FILE[who], LOUD[who] * (v || 1)), bell = v => fx('ding', v || .2), cork = (v, r) => fx('pop', v || .2, r);   // cork = a small pop
  ready(); window.addEventListener('pointerup', () => setTimeout(ready, 60), { once: true });   // sounds can only be fetched after the first tap
  /** A new friend jumps into the line, from an element on the screen (or from under the bar). one = this creature (else a new one). */
  function friend(from, one) {
    if (!queue.length) queue = shuffle(CAST.slice()); const who = one || queue.pop(), e = h('span', { class: 'pg-friend' }, img('cast/' + who));
    queue = queue.filter(x => x !== who); here.push(who); line.append(e);
    const to = e.getBoundingClientRect(), f = (from || line).getBoundingClientRect(), dx = f.left + f.width / 2 - to.left - to.width / 2, dy = (from ? f.top + f.height / 2 : to.bottom + 60) - to.top - to.height / 2;
    if (e.animate) e.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (from ? 2.4 : 1.2) + ')', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translate(' + dx * .25 + 'px,-14px) scale(1.25) rotate(-14deg)', offset: .7, easing: 'ease-in' }, { transform: 'scale(1.12,.8)', offset: .86 }, { transform: 'none' }], { duration: from ? 750 : 520 });
  }
  /** Undo: the friend who came last goes home again. */
  function unfriend() { if (!here.length) return; queue.push(here.pop()); line.lastChild.remove(); }
  /** The little nod for games with their own world: Ding pops down from the bar for a second. */
  function ding(ring) {
    const now = performance.now(); if (now - last < 350) return; last = now;   // several answers at once (a list at the end) = one nod
    friend(); if (ring) bell(.13);
    const at = line.lastChild.getBoundingClientRect(), box = nod.parentNode.getBoundingClientRect();
    clearTimeout(nodT); nod.replaceChildren(img('ding'), h('b', null, 'Ding!'));
    nod.style.left = clamp(at.left - box.left - 20, 8, box.width - 290) + 'px';
    nod.classList.remove('on'); void nod.offsetWidth; nod.classList.add('on'); nodT = setTimeout(() => nod.classList.remove('on'), 1500);
  }
  function begin(g, ctx) {
    ready(); queue = []; here = []; line.innerHTML = ''; nod.classList.remove('on');
    line.hidden = !!(typeof HW !== 'undefined' && HW.active); if (line.hidden) return;
    ctx.stage.style.setProperty('--gk', ctx.size().su / 74); ctx.onResize(() => ctx.stage.style.setProperty('--gk', ctx.size().su / 74));
    if (g.pdg) { ctx.stage.classList.add('pdg-new'); return; }   // these games call friend() themselves
    const rec = ctx.record; ctx.record = (item, ok, note) => { rec(item, ok, note); if (ok) ding(BELL.has(g.id)); };
  }
  const wrap = g => { const init = g.init; g.init = function (ctx) { begin(g, ctx); return init.call(this, ctx); }; };
  /** Put a new-look version in the place of a game: same id, name and options; the old one stays on the normal page. */
  function remake(id, make) { const i = Games.list.findIndex(g => g.id === id); if (i >= 0) Games.list[i] = Object.assign({}, Games.list[i], { pdg: true }, make(Games.list[i])); }
  ['show', 'showPlain', 'showTeams'].forEach(k => { const old = End[k]; End[k] = function (run, reason, t) { if (!run.game.pdg || line.hidden) return old.call(this, run, reason, t); PDG.photo(run, here.slice(), reason); }; });

  /* ---------- Go: one picture cut into a body and two legs ---------- */
  /* Everybody who can run: how big the picture is, where his feet are (the middle), and the outlines of the two legs and the body, each with the point it turns on. */
  const RUNS = {
    go: { w: 641, h: 675, foot: 310, back: [[[0, 500], [78, 500], [140, 590], [204, 512], [262, 540], [250, 590], [160, 675], [0, 675]], 232, 545], front: [[[296, 505], [345, 520], [450, 505], [480, 520], [570, 590], [570, 675], [400, 675], [372, 588], [300, 566]], 380, 540],
      body: [[[0, 0], [641, 0], [641, 505], [470, 505], [452, 540], [372, 566], [306, 556], [250, 582], [222, 552], [204, 527], [130, 540], [100, 500], [0, 500]], 300, 400] },
    monkey: { w: 683, h: 760, foot: 350, back: [[[0, 600], [120, 598], [170, 612], [236, 600], [250, 585], [285, 560], [330, 590], [335, 640], [240, 715], [150, 760], [0, 760]], 290, 595], front: [[[395, 575], [430, 545], [470, 550], [683, 620], [683, 760], [530, 760], [480, 665], [400, 628]], 430, 585],
      body: [[[0, 0], [683, 0], [683, 540], [462, 540], [456, 558], [440, 580], [418, 600], [416, 622], [326, 632], [305, 612], [262, 596], [236, 600], [170, 600], [120, 596], [0, 596]], 340, 450] }
  };
  /** who = 'go', or 'monkey' (the thief in What's missing?): the same moves for both. */
  function go(who) {
    const R = RUNS[who = who || 'go'], P = p => 'polygon(' + p.map(([x, y]) => (x / R.w * 100).toFixed(1) + '% ' + (y / R.h * 100).toFixed(1) + '%').join(',') + ')', fx0 = R.foot / R.h * 200;
    const part = ([clip, x, y]) => { const e = img(who); e.style.webkitClipPath = e.style.clipPath = P(clip); e.style.transformOrigin = x / R.w * 100 + '% ' + y / R.h * 100 + '%'; return e; };
    const back = part(R.back), front = part(R.front), body = part(R.body);
    const el = h('div', { class: 'pg-go', style: 'width:' + (R.w / R.h * 200).toFixed(1) + 'px;margin-left:' + (-fx0).toFixed(1) + 'px;transform-origin:' + fx0.toFixed(1) + 'px 200px' }, back, front, body), A = { el, mode: 'home', home: { x: 0, y: 0, h: 100 }, top: () => A.home, speed: 0 };
    let t = 0, leg = 0, from = null, then = null, wob = 0;
    const legs = s => { back.style.transform = 'rotate(' + (-58 * s) + 'deg)'; front.style.transform = 'rotate(' + (46 * s) + 'deg)'; };
    const put = (p, r, sx, sy) => { const k = p.h / 200; A.pos = p; el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (k * (sx || 1) * (p.face || 1)).toFixed(3) + ',' + (k * (sy || 1)).toFixed(3) + ')'; };
    /** Jump to the top of the wheel ('up') or back to the button ('home'); cb when he lands. */
    A.jump = (where, cb) => { from = Object.assign({}, A.mode === 'home' ? A.home : A.top()); A.to = where; A.mode = 'crouch'; t = 0; then = cb; };
    A.stop = () => { wob = 1; };
    /** Crouch, then hop on the spot and swing his arm, as if he hits something next to him (he is highest after .36 s). */
    A.hop = () => { from = Object.assign({}, A.home); A.mode = 'hop'; A.down = 0; t = 0; then = null; };
    /** He swings back (the card goes over again) and only then comes down. */
    A.drop = () => { if (A.mode === 'hop' && !A.down) A.down = Math.max(.34, t); };
    /** Run in a straight line from a to b ({x, y, h}, his feet), also uphill or down a wall; cb at the end. He stays at b. */
    A.dash = (a, b, secs, cb) => { from = a; A.home = b; A.secs = secs; A.mode = 'dash'; t = 0; leg = 0; then = cb; };
    /** One leap from where he is now to {x, y, h}: secs long, arc = how high (pixels), spin = how many times he turns over; cb when he lands. He stays there. */
    A.leap = (to, secs, arc, cb, spin) => { from = Object.assign({}, A.pos || A.home); A.home = to; A.secs = secs; A.arc = arc; A.spin = spin || 0; A.mode = 'leap'; t = 0; then = cb; };
    /** For a game that moves him itself: his feet at p ({x, y, h}), turned r degrees, legs apart (0 to 1). */
    A.pose = (p, r, leg) => { put(p, r); legs(leg || 0); };
    A.frame = dt => {
      t += dt;
      if (A.mode === 'leap') {
        const u = Math.min(1, t / A.secs), to = A.home, face = to.x < from.x - 1 ? -1 : 1, up = Math.sin(u * Math.PI);
        put({ x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u - 4 * A.arc * u * (1 - u), h: from.h + (to.h - from.h) * u, face }, face * (A.spin * 360 * u * u * (3 - 2 * u) + 9 * up * (1 - 2 * u)), 1 - .05 * up, 1 + .08 * up); legs(.8 * up);
        if (u >= 1) { A.mode = 'home'; wob = .55; if (then) { const f = then; then = null; f(); } } return;
      }
      if (A.mode === 'crouch') { const u = Math.min(1, t / .16); put(from, 0, 1 + .16 * u, 1 - .3 * u); legs(0); if (u >= 1) { A.mode = 'jump'; t = 0; if (A.to === 'up') fx('zip'); } return; }
      if (A.mode === 'hop') {
        const u = Math.min(1, t / .14), q = clamp((t - .14) / .2, 0, 1); if (q <= 0) { put(from, -9 * u, 1 + .14 * u, 1 - .26 * u); legs(0); return; }
        const up = Math.sin(q * Math.PI / 2), hang = Math.max(0, t - .34), swing = A.down ? clamp((t - A.down) / .11, 0, 1) : 0, f = A.down ? clamp((t - A.down - .09) / .23, 0, 1) : 0;   // up, stay in the air with running legs, swing back, down
        leg = hang * 24; const air = up * (1 - f * f), kick = hang ? (1 - Math.cos(leg)) / 2 : up;
        put({ x: from.x + air * from.h * .1, y: from.y - air * from.h * .5 + (hang && !A.down ? Math.sin(hang * 9) * from.h * .012 : 0), h: from.h }, -9 + 31 * up - 44 * swing + 22 * f, .97, 1.06); legs(.75 * kick * (1 - f));
        if (f >= 1) { A.mode = 'home'; wob = .6; c0('bounce'); } return;
      }
      if (A.mode === 'dash') {
        const u = Math.min(1, t / A.secs), dx = A.home.x - from.x, dy = A.home.y - from.y, face = dx < -1 ? -1 : 1, an = Math.atan2(dy * face, Math.abs(dx)), hh = from.h + (A.home.h - from.h) * u;
        leg += dt * 27; legs((1 - Math.cos(leg)) / 2); const up = Math.abs(Math.sin(leg / 2 + 1.57)) * hh * .07;
        put({ x: from.x + dx * u + Math.sin(an) * up * face, y: from.y + dy * u - Math.cos(an) * up, h: hh, face }, an * 57.3 * (A.tilt == null ? 1 : A.tilt) + face * (5 + Math.sin(leg) * 3));
        if (u >= 1) { A.mode = 'home'; wob = .5; if (then) { const f = then; then = null; f(); } } return;
      }
      if (A.mode === 'jump') {
        const up = A.to === 'up', u = Math.min(1, t / (up ? .52 : .46)), to = up ? A.top() : A.home, dy = Math.abs(from.y - to.y), hop = up ? dy * .31 : dy * .1 + 60;
        put({ x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u - 4 * hop * u * (1 - u), h: from.h + (to.h - from.h) * u }, (up ? -360 : 360) * u * u * (3 - 2 * u), .94, 1.1); legs(.55);
        if (u >= 1) { A.mode = up ? 'ride' : 'home'; t = 0; leg = 0; wob = up ? 0 : .6; c0('bounce'); if (then) { const f = then; then = null; f(); } }
        return;
      }
      if (A.mode === 'ride') {
        const v = Math.min(1, A.speed); leg += dt * (v > .01 ? 5 + 21 * v : 0); if (v <= .01) wob = Math.max(0, wob - dt * .9);
        const s = (1 - Math.cos(leg)) / 2, p = Object.assign({}, A.top()); p.y -= Math.abs(Math.sin(leg / 2 + 1.57)) * p.h * .07 * Math.min(1, v * 4);
        legs(v > .01 ? s : 0); put(p, v > .01 ? 5 * v + Math.sin(leg) * 3 : Math.sin(t * 17) * 13 * wob); return;
      }
      wob = Math.max(0, wob - dt * 2.4); const jg = A.jog ? Math.min(1, t * 2) : 0; legs(jg * (1 - Math.cos(t * 13)) * .22); put(A.home, jg * Math.sin(t * 13) * 3, 1 + wob * .25 * Math.cos(t * 26), 1 - wob * .25 * Math.cos(t * 26) + Math.sin(t * 2.6) * .012);
    };
    return A;
  }
  const c0 = name => Sfx.play(name);

  /* ---------- the wheel: black lines, colour that slips, Pop holding the pointer ---------- */
  const rand = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233 + 4.1) * 43758.5453; return x - Math.floor(x); };
  /** o: { items: () => list, show: item => ({pic, text}), word: item => text }. All sizes are pixels on the stage. */
  function wheel(o) {
    const cv = h('canvas'), hub = h('div', { class: 'pg-hub' }, img('star')), disc = h('div', { class: 'pg-disc' }, cv, hub);
    const ptr = h('div', { class: 'pg-ptr' }), pop = h('div', { class: 'pg-pop' }, img('pop'));
    ptr.innerHTML = '<svg viewBox="0 0 120 100"><path d="M26 54L112 14l2 74z" fill="#F03E40"/><path d="M12 48L104 8l-2 76z" fill="none" stroke="#000" stroke-width="12" stroke-linejoin="round"/></svg>';
    const Wh = { disc, ptr, pop, ang: 0, D: 300, right: 0, bottom: 0, k: 1, kT: 1, kRide: .84, spinning: false, speed: 0, flick: 0 }, pics = new Map();
    let vk = 0, a0 = 0, a1 = 0, t = 0, dur = 5, done = null, lastIdx = 0, lastTick = 0, gulp = 0, need = true;
    // how far round after a share u of the time: quick to get going, then a long slow-down
    const N = 240, way = [0]; for (let i = 1; i <= N; i++) { const u = i / N; way.push(way[i - 1] + Math.min(1, u / .09) * Math.pow(1 - u, 2.7)); }
    const ease = u => { const x = u * N, i = Math.min(N - 1, Math.floor(x)); return (way[i] + (way[i + 1] - way[i]) * (x - i)) / way[N]; };
    const th = () => Math.PI * 2 / Math.max(1, o.items().length), at = () => { const n = o.items().length; return n ? mod(Math.round(-Wh.ang / th()), n) : 0; };
    Wh.load = list => list.forEach(it => { if (it.image && !pics.has(it.id)) { const im = new Image(); im.onload = () => { need = true; }; im.src = it.image; pics.set(it.id, im); } });
    Wh.colour = i => { const n = o.items().length; return COLS[n % 6 === 1 && i === n - 1 && n > 1 ? 2 : i % 6]; };
    Wh.draw = () => { need = true; };
    function paint() {
      need = false; const D = Wh.D, dpr = Math.min(2, window.devicePixelRatio || 1), list = o.items(), n = list.length, T = th(), lw = Math.max(4, D * .0105), R = D / 2 - lw * 1.4;
      cv.width = cv.height = Math.round(D * dpr); cv.style.width = cv.style.height = D + 'px';
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.translate(D / 2, D / 2); x.lineJoin = x.lineCap = 'round';
      const rim = r => { x.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, q = r * (1 + .006 * Math.sin(3 * a + 1) + .004 * Math.sin(7 * a)); x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
      rim(R); x.fillStyle = '#fff'; x.fill();
      const room = r => T >= Math.PI ? r * 2 : 2 * Math.sin(T / 2) * r;
      list.forEach((it, i) => {   // the colour starts late and stops short, a different amount each time
        const d = Math.min(T * .12, .055) * (.55 + .9 * rand(i, 1)), b = (i - .5) * T; x.beginPath(); x.moveTo(0, 0);
        x.arc(0, 0, R * (.945 + .05 * rand(i, 2)), b + d, b + T + (n > 1 ? d * .2 : 0)); x.closePath(); x.fillStyle = Wh.colour(i); x.fill();
      });
      x.strokeStyle = '#000'; x.lineWidth = lw;
      if (n > 1) list.forEach((it, i) => { const b = (i - .5) * T, w = (rand(i, 3) - .5) * R * .03; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(b) * R * .55 - Math.sin(b) * w, Math.sin(b) * R * .55 + Math.cos(b) * w, Math.cos(b) * R, Math.sin(b) * R); x.stroke(); });
      list.forEach((it, i) => {
        const m = o.show(it); let outer = R * .93; x.save(); x.rotate(i * T);
        if (m.pic) {
          const rp = m.text ? R * .75 : R * .64, s = Math.min(m.text ? R * .33 : R * .5, room(rp) * .74), im = pics.get(it.id); outer = rp - s / 2 - R * .035;
          if (im && im.complete && im.naturalWidth) { const q = s * 1.06; x.beginPath(); if (x.roundRect) x.roundRect(rp - q / 2, -q / 2, q, q, q * .16); else x.rect(rp - q / 2, -q / 2, q, q); x.fillStyle = '#fff'; x.fill(); x.save(); x.clip(); const z = Math.min(s / im.naturalWidth, s / im.naturalHeight); x.drawImage(im, rp - im.naturalWidth * z / 2, -im.naturalHeight * z / 2, im.naturalWidth * z, im.naturalHeight * z); x.restore(); x.lineWidth = Math.max(2.5, lw * .55); x.stroke(); }
          else if (it.emoji) { x.font = s * .8 + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(it.emoji, rp, s * .05); }
        }
        if (m.text) {
          const w = o.word(it), len = Math.max(10, outer - R * .24); let fs = Math.min(R * .135, room(R * .46) * .6); const F = z => '700 ' + z + 'px Fredoka, "Arial Rounded MT Bold", sans-serif';
          x.font = F(fs); const tw = x.measureText(w).width; if (tw > len) fs *= len / tw; x.font = F(Math.max(7, fs)); x.fillStyle = '#000'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(w, outer, 0, len);
        }
        x.restore();
      });
      rim(R); x.lineWidth = lw * 1.75; x.stroke();
    }
    /** right = x of the wheel's right edge, bottom = y of its lowest point, head = room for Go on top. */
    Wh.layout = (D, right, bottom, head, popH) => { Object.assign(Wh, { D: Math.max(120, Math.floor(D)), right, bottom, popH }); Wh.kRide = Math.min(1, (bottom - head) / Wh.D); disc.style.width = disc.style.height = Wh.D + 'px'; pop.style.height = popH + 'px'; ptr.style.width = popH * .27 + 'px'; need = true; place(); };
    Wh.r = () => Wh.D * Wh.k / 2; Wh.cx = () => Wh.right - Wh.r(); Wh.cy = () => Wh.bottom - Wh.r();
    Wh.crown = h0 => ({ x: Wh.cx(), y: Wh.cy() - Wh.r() + 3, h: h0 });
    /** Where Pop's mouth is, for things that come out of it. */
    Wh.mouth = () => ({ x: Wh.right + Wh.popH * .62, y: Wh.cy() - Wh.popH * .08 });
    function place() {
      const pw = Wh.popH * .27, cy = Wh.cy();
      disc.style.transform = 'translate(' + (Wh.right - Wh.D) + 'px,' + (Wh.bottom - Wh.D) + 'px) scale(' + Wh.k.toFixed(4) + ')';
      ptr.style.transform = 'translate(' + (Wh.right - pw * .2) + 'px,' + (cy - pw * .4) + 'px) rotate(' + (Wh.flick * 17) + 'deg)';
      const g = gulp > 0 ? Math.sin(gulp * 9) * gulp * .16 : 0;
      pop.style.transform = 'translate(' + (Wh.right + pw * .55) + 'px,' + (cy - Wh.popH * .655) + 'px) rotate(' + (Wh.flick * 2.2) + 'deg) scale(' + (1 + g) + ',' + (1 - g) + ')';
    }
    Wh.gulp = () => { gulp = 1; };
    Wh.spin = (i, secs, cb) => { const n = o.items().length, T = th(), end = (Math.random() - .5) * .7 * T - i * T; a0 = Wh.ang; a1 = end - Math.ceil((end - (a0 - secs * 1.25 * Math.PI * 2)) / (Math.PI * 2)) * Math.PI * 2; t = 0; dur = secs; done = cb; lastIdx = at(); Wh.spinning = true; if (!n) Wh.spinning = false; };
    Wh.squash = () => { vk -= 1.15; };
    Wh.frame = dt => {
      if (need) paint();
      vk += ((Wh.kT - Wh.k) * 210 - vk * 15) * dt; Wh.k += vk * dt;
      if (Wh.spinning) {
        const was = Wh.ang; t += dt; const u = Math.min(1, t / dur); Wh.ang = a0 + (a1 - a0) * ease(u); cv.style.transform = 'rotate(' + Wh.ang + 'rad)';
        Wh.speed = Math.min(1, Math.abs(Wh.ang - was) / Math.max(dt, .001) / 9);
        const i = at(); if (i !== lastIdx) { lastIdx = i; Wh.flick = -1; const now = performance.now(); if (now - lastTick > 55) { lastTick = now; Sfx.play('wtick'); } }
        if (u >= 1) { Wh.spinning = false; Wh.speed = 0; const f = done; done = null; if (f) f(); }
      }
      if (Wh.flick < 0) Wh.flick = Math.min(0, Wh.flick + dt * 7); if (gulp > 0) gulp = Math.max(0, gulp - dt * 1.7);
      place();
    };
    if (document.fonts && document.fonts.load) document.fonts.load('700 40px Fredoka').then(() => { need = true; }).catch(() => {});
    return Wh;
  }
  /** Pop on his own, with a speech bubble. at(x, foot, height) = his left edge and his feet, in pixels on the stage. */
  function host() {
    const el = h('div', { class: 'pg-pop pg-host' }, img('pop')), txt = h('span'), bub = h('div', { class: 'pg-bub', 'aria-live': 'polite' }), A = { el, bub, x: 0, foot: 0, popH: 100 }; let g = 0, t = 0, chew = 0;
    bub.innerHTML = '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 14 34 6 48C30 42 46 26 52 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>'; bub.prepend(txt); let j = -1, land = null;
    A.at = (x, foot, hh) => { Object.assign(A, { x, foot, popH: hh }); el.style.height = hh + 'px'; A.frame(0); };
    /** He jumps, h = how high (a share of his height); cb when he lands. */
    A.jump = (cb, hh) => { j = 0; land = cb; A.jh = hh || .3; };
    A.gulp = () => { g = 1; }; A.chew = on => { chew = on ? 1 : 0; };
    A.mouth = () => ({ x: A.x + A.popH * .5, y: A.foot - A.popH * .46 });
    /** The words as big as they can be in the bubble, never split in the middle. Call it again after a change of size. */
    A.fit = () => { if (bub.hidden) return; txt.style.fontSize = ''; const w = bub.clientWidth * .9, hh = bub.clientHeight * .9; let f = parseFloat(getComputedStyle(bub).fontSize); for (let i = 0; i < 26 && w > 9 && (txt.scrollWidth > Math.min(w, txt.clientWidth + 1) || txt.offsetHeight > hh); i++) txt.style.fontSize = (f *= .93) + 'px'; };
    /** Say something in the bubble; '' = no bubble. */
    A.say = (s, col) => { txt.textContent = s; bub.hidden = !s; bub.classList.toggle('short', String(s).length < 14); A.fit(); bub.style.setProperty('--bc', col || '#fff'); bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in'); };
    A.air = 0;
    function squash(dt) {
      if (j < 0) return 0; j += dt; A.air = 0; if (j < .15) return .2 * j / .15;   // down …
      const u = (j - .15) / .42; if (u < 1) { A.air = 4 * u * (1 - u) * A.jh; return .2 * Math.max(0, 1 - u * 5) - .08 * Math.sin(u * Math.PI); }   // up …
      if (land) { const f = land; land = null; f(); } const d = j - .57; if (d > .5) j = -1; return Math.exp(-d * 9) * Math.cos(d * 26) * .22;   // and bump
    }
    A.frame = dt => { t += dt; if (g > 0) g = Math.max(0, g - dt * 1.7); const q = (g > 0 ? Math.sin(g * 9) * g * .16 : 0) + (chew ? Math.sin(t * 11) * .035 : Math.sin(t * 2.3) * .008) + squash(dt); el.style.transform = 'translate(' + A.x.toFixed(1) + 'px,' + (A.foot - A.popH - A.air * A.popH).toFixed(1) + 'px) scale(' + (1 + q).toFixed(3) + ',' + (1 - q).toFixed(3) + ')'; };
    return A;
  }
  /* ---------- the top of a spelling game (Anagram, Spelling test) ---------- */
  const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];   // every right letter plays the next note
  const note = i => fx('note', .24, Math.pow(2, TUNE[i % TUNE.length] / 12));
  /** Pop on the left: his speech bubble is the Listen button. The word's picture comes out of his mouth (tap it to hide or show it). On the right the small
      buttons (more = extra ones). set(item) = a new word, at(x, y, w, h) = the place for it all, show() = the picture can always be seen now (the word is done). */
  function asker(c, on, more) {
    const A = { pop: host(), pics: on, wide: 0 }, ear = h('button', { type: 'button', class: 'pg-ear', 'aria-label': 'Listen', onclick: () => { if (A.item) { A.pop.gulp(); c.say(A.item); } } }, h('img', { src: GAME_ART.sound, alt: '' }));
    const flip = () => { if (A.open) return; A.pics = !A.pics; fx('flip'); A.frame.classList.toggle('shut', !A.pics); }, tap = small('Picture', flip);
    A.frame = h('button', { type: 'button', class: 'pg-qf', 'aria-label': 'Picture', onclick: flip }); A.tools = h('div', { class: 'pg-tools' }, tap, more);
    ear.innerHTML += '<svg viewBox="0 0 60 50"><path d="M52 4C30 8 16 18 6 34C22 34 40 32 54 26" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>'; ear.hidden = !c.canSpeak;
    A.els = [A.pop.el, ear, A.frame, A.tools];
    A.set = item => { A.item = item; A.open = false; const see = hasVisual(item); tap.hidden = !see; tap.textContent = hasPic(item) || !see ? 'Picture' : 'Clue'; A.frame.hidden = !see; A.frame.className = 'pg-qf' + (A.pics ? '' : ' shut'); A.frame.replaceChildren(hasPic(item) ? pic(item) : h('div', { class: 'pg-qc' }, clueText(item)), h('b', { class: 'pg-qv' }, '?')); };
    A.show = () => { A.open = true; A.frame.classList.remove('shut'); };
    A.at = (x, y, w, hh, u) => {
      const ph = Math.min(hh, u * 3.7), pw = ph * .845, p = n => n.toFixed(1) + 'px', f = Math.min(hh, u * 4.6), ex = x + pw * 1.03, ew = Math.min(u * 2, w * .13); A.pop.at(x, y + hh, ph); A.mid = x + w / 2 - A.wide / 2;
      Object.assign(ear.style, { left: p(ex), top: p(y + hh - ph * .98), width: p(ew), height: p(Math.min(ew * .84, hh * .6)) });
      const fx0 = Math.max(ex + (ear.hidden ? 0 : ew + u * .35), A.mid - f / 2); Object.assign(A.frame.style, { left: p(fx0), top: p(y + hh - f), width: p(f), height: p(f) }); A.right = fx0 + f; A.foot = y + hh;
      Object.assign(A.tools.style, { right: p(u * .45), top: p(y) });
      const cl = A.frame.querySelector('.pg-qc'); if (cl) { let z = u * .62; cl.style.fontSize = z + 'px'; for (let i = 0; i < 24 && cl.scrollHeight > f * .86; i++) cl.style.fontSize = (z *= .93) + 'px'; }
    };
    return A;
  }
  /** The team chips in the colours of this look (the shared scoreboard, T.el). */
  const TCOL = ['#FF7A72', '#6BA2FF', '#5BC763', '#FF74B4'];
  function teams(T) {
    T.cols = TCOL.slice(0, T.n); [...T.el.children].forEach((e, i) => e.style.setProperty('--tc', T.cols[i]));
    /** Long team names get smaller letters: call it at the end of the game's layout. */
    T.fit = () => T.el.querySelectorAll('.tm-name').forEach(e => { e.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize); for (let i = 0; i < 9 && e.clientWidth && e.scrollWidth > e.clientWidth; i++) e.style.fontSize = (f *= .92) + 'px'; });
    return T;
  }
  /** Cards fly out of Pop's mouth to their places, one after another; cb when the last one is down. quiet = no pop before the first one. */
  function deal(els, who, root, ctx, gap, cb, quiet) {
    const b = root.getBoundingClientRect(); if (!quiet) cork(.34); els.forEach(e => { e.style.visibility = 'hidden'; });
    els.forEach((e, i) => ctx.later(() => {
      const m = who.mouth(), r = e.getBoundingClientRect(), dx = b.left + m.x - r.left - r.width / 2, dy = b.top + m.y - r.top - r.height / 2; e.style.visibility = ''; who.gulp(); fx('deal');
      if (e.animate) e.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.05) rotate(-60deg)', zIndex: 7, easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'translate(0,-8px) scale(1.06) rotate(2deg)', offset: .78, zIndex: 7 }, { transform: 'none', zIndex: 7 }], { duration: 430 });
    }, 200 + i * gap)); ctx.later(cb, 200 + (els.length - 1) * gap + 440);
  }
  /** Something comes out of Pop's mouth and grows to its place. */
  function outOfPop(el, wh, root) {
    wh.gulp(); fx('pop', .42); const m = wh.mouth(), r = el.getBoundingClientRect(), b = root.getBoundingClientRect(), dx = b.left + m.x - r.left - r.width / 2, dy = b.top + m.y - r.top - r.height / 2;
    if (el.animate) el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.04)', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'translate(0,-10px) scale(1.05) rotate(-1.5deg)', offset: .72 }, { transform: 'none' }], { duration: 480 });
    const w = h('b', { class: 'pg-word', style: 'left:' + m.x + 'px;top:' + Math.max(m.y - wh.popH * .5, b.height * .125) + 'px' }, 'Pop!'); root.append(w); setTimeout(() => w.remove(), 1100);
  }
  /** Mixed-up letters must never spell a rude word on the classroom TV ("this" can). Used by every game on this page that mixes letters. */
  const RUDE = /shit|fuck|cunt|cock|dick|prick|piss|arse|ass|tits|twat|wank|slut|whore|fag|cum|crap|poo|porn|sex|anus|turd|damn|hell|rape|nazi|nig|spic|dyke|homo|puss|boob|bum|kill|die/i, rude = s => RUDE.test(s);
  { const mix = scrambleParts; scrambleParts = words => { let r = mix(words); for (let i = 0; i < 80 && r.some(w => rude(w.map(x => x.ch).join(''))); i++) r = mix(words); return r; }; }   // Jeopardy board and Treasure hunt
  const long = w => String(w).length > 18;   // a sentence, not a word
  /** Make the word on a card small enough: never split in the middle, two lines at most. */
  function fit(card) {
    const e = card.querySelector('.pg-w'); if (!e || !e.clientWidth) return; e.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize); if (long(e.textContent)) e.style.fontSize = (f *= .72) + 'px';
    const max = e.classList.contains('solo') ? e.clientHeight + 2 : f * 2.3, tall = () => e.classList.contains('solo') ? e.scrollHeight : e.offsetHeight;
    for (let i = 0; i < 24 && (e.scrollWidth > e.clientWidth + 1 || tall() > max); i++) e.style.fontSize = (f *= .93) + 'px';
  }
  /** The big Go! / Ding! buttons, with the character standing on them. */
  const button = (label, col, n, onclick, who) => h('button', { type: 'button', class: 'pg-btn pdg-w pdg-w' + n + (who ? ' d' : ''), style: '--c:' + col, onpointerdown: e => { e.preventDefault(); onclick(e); } }, who && img(who), h('span', null, label));
  const small = (label, onclick, cls) => h('button', { type: 'button', class: 'pg-small ' + (cls || ''), onclick }, label);
  const speaker = onclick => h('button', { type: 'button', class: 'pg-small pg-say', 'aria-label': 'Listen', onclick }, h('img', { src: GAME_ART.sound, alt: '' }));
  return { AFTER, rude, host, asker, note, teams, deal, cork, wrap, remake, friend, unfriend, ding, bell, fx, voice, go, wheel, outOfPop, fit, long, button, small, speaker, img, friends: () => here.slice(), CAST, COLS };
})();

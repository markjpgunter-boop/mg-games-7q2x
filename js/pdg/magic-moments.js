'use strict';
/* ===================== THE MAGIC MOMENTS (25 Dec 2026) =====================
   What happens when a magic card comes out of the hat in Magic cards (js/pdg/magic-cards.js). Each card opens into a scene as big as the screen,
   and the characters do it first, so the class can copy them.
   A new magic card = one more entry in MOMENTS:
     sign   = its small picture (pics/pdg/magic/<sign>.svg, or 'dir/name' for another folder of pics/pdg)
     say    = the big words at the top           bg, floor = the two colours
     voice  = only for a card that changes how the class says the next word: the words on the banner
     play(K) = the scene. It ends with K.end(). K.ready('Jump!', fn) = the green button says Jump!, and fn starts when the teacher taps it.
   Only the bomb counts by itself (Mark's rule: no other automatic time limits). Sounds only, nobody says a name.
   K = the toolkit, made by stage(): everything is in pixels of the stage, u = one unit, F = where the floor begins.
     K.who(name, height in units, {x, y, ...}) = somebody on the stage: 'pop', 'cast/sun', 'go!' and 'monkey!' (with legs that run), a list of pictures, or an element.
       He has x, y (his feet), r (leans, from his feet), rr (turns round his middle), sx, sy, face (1 or -1), lift (above the floor); .to({...}, secs, ease, cb, arc),
       .hop(high, secs, cb), .run(x, secs, cb), .flat(1 or -1), .bump(k), .bye().
     K.at(secs, fn), K.tween(secs, fn(e, v), cb, ease), K.each(fn(t, dt)) run on the scene's own clock, so nothing is left over when it closes.
     K.title, K.count, K.say (a speech bubble), K.bits (things that fly apart), K.flash, K.shake, K.dizzy.
   Drawings: tools/draw_magic.py. */
const PdgMoments = (() => {
  const S = PdgShow, px = v => v.toFixed(1) + 'px', lerp = (a, b, e) => a + (b - a) * e, TAU = Math.PI * 2, any = l => l[Math.floor(Math.random() * l.length)];
  const YEL = '#FFD430', SKY = '#6BA2FF', PINK = '#FF74B4', GRN = '#5BC763', ORG = '#FF9130', RED = '#FF7A72', VIO = '#9B7BE0';
  const EASE = { lin: v => v, io: v => v * v * (3 - 2 * v), in: v => v * v, out: v => 1 - (1 - v) * (1 - v), back: v => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2) };
  const svg = n => h('img', { src: 'pics/pdg/' + (n.includes('/') ? n : 'magic/' + n) + '.svg', alt: '', draggable: 'false' });
  /** The next one of a list, all of them before one comes back, never the same twice in a row. */
  const bags = {}, next = (key, list) => { const b = bags[key] || (bags[key] = { l: [] }); if (!b.l.length) { b.l = shuffle(list.slice()); if (list.length > 1 && b.l[b.l.length - 1] === b.last) b.l.unshift(b.l.pop()); } return b.last = b.l.pop(); };

  /* ==================== the stage ==================== */
  /** o: kind, W, H, u, friends (names of the class's friends), button(label, on) = the green button, done() = the scene has ended. */
  function stage(o) {
    const M = MOMENTS[o.kind], { W, H } = o, u = Math.min(o.u, H / 10), box =   // on a low, wide TV everything is a little smaller, so nobody jumps into the big words
      h('div', { class: 'mg-in', style: 'width:' + px(W) + ';height:' + px(H) }), title = h('div', { class: 'mg-title' }), num = h('div', { class: 'mg-num' }), tag = h('b', { class: 'pf-tag' }), el = h('div', { class: 'mg-scene mg-' + o.kind, style: '--su:' + px(u) + ';--bg:' + M.bg + ';--fl:' + M.floor }, h('i', { class: 'mg-rays' }), box, tag);
    const K = { el, tag, W, H, u, t: 0, F: H - Math.max(u * 2.5, o.u * 2.4), mid: W / 2, fx: S.fx, friends: o.friends || [] }; let timers = [], tweens = [], eachs = [], cast = [], act = null;
    box.append(h('i', { class: 'mg-floor', style: 'top:' + px(K.F) }), title, num);
    K.at = (s, fn) => { timers.push({ t: K.t + s, fn }); }; K.tween = (s, fn, cb, ease) => { tweens.push({ t: 0, s, fn, cb, e: EASE[ease] || EASE.io }); }; K.each = fn => { eachs.push(fn); return () => { eachs = eachs.filter(x => x !== fn); }; };
    K.frame = dt => {
      K.t += dt; const due = timers.filter(x => x.t <= K.t); if (due.length) { timers = timers.filter(x => x.t > K.t); due.sort((a, b) => a.t - b.t).forEach(x => x.fn()); }
      tweens.slice().forEach(w => { w.t += dt; const v = Math.min(1, w.t / w.s); w.fn(w.e(v), v); if (v >= 1) { tweens = tweens.filter(x => x !== w); if (w.cb) w.cb(); } }); eachs.slice().forEach(f => f(K.t, dt)); cast.forEach(a => a.draw());
    };
    K.add = (e, z) => { if (z != null) e.style.zIndex = z; box.append(e); return e; };
    /* the big words, and the number that takes their place */
    K.title = s => { num.textContent = ''; title.hidden = false; title.textContent = s; const room = W - u * 5.6; let one = u * 1.5; title.style.whiteSpace = 'nowrap'; title.style.fontSize = px(one); const w = title.scrollWidth; if (w > room) one *= room / w; if (one < u * .95) { title.style.whiteSpace = ''; one = u * 1.12; title.style.fontSize = px(one); for (let i = 0; i < 20 && title.scrollHeight > one * 2.3; i++) title.style.fontSize = px(one *= .94); } else title.style.fontSize = px(one); pop(title, 1.18); };
    K.count = n => { title.hidden = true; num.textContent = n; pop(num, 1.7); };
    const pop = (e, k) => { if (e.animate) e.animate([{ transform: 'scale(.3) rotate(-8deg)' }, { transform: 'scale(' + k + ') rotate(3deg)', offset: .45 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' }); };

    /* ---------- somebody on the stage ---------- */
    K.who = (who, size, set) => {
      const runner = typeof who === 'string' && who.endsWith('!') ? S.go(who.slice(0, -1)) : null, body = h('div', { class: 'mg-body' }), e = h('div', { class: 'mg-who' }, body), hh = size * u;
      const A = Object.assign({ el: e, body, x: W / 2, y: K.F, h: hh, r: 0, rr: 0, sx: 1, sy: 1, face: 1, leg: 0, lift: 0, q: 0, qt: 0, z: 3, idle: true }, set); let was = '', z = null;
      if (runner) body.append(runner.el); else { body.style.height = px(hh); [].concat(who).forEach((p, i) => { const im = typeof p === 'string' ? S.img(p) : p; im.style.setProperty('--d', -(cast.length * 7 % 12) / 10 + 's'); if (i) im.style.visibility = 'hidden'; body.append(im); }); }
      A.pic = i => [...body.children].forEach((c, k) => { c.style.visibility = k === i ? '' : 'hidden'; });
      A.draw = () => {
        if (A.gone) return; const s = K.t - A.qt, q = A.q ? A.q * Math.exp(-s * 8) * Math.cos(s * 25) : 0; if (A.q && s > .7) A.q = 0; if (runner) runner.pose({ x: 0, y: 0, h: hh }, 0, A.running ? (1 - Math.cos(K.t * 27)) / 2 : A.leg); else e.classList.toggle('idle', !!A.idle);
        const n = 'translate(' + px(A.x) + ',' + px(A.y - A.lift) + ') rotate(' + A.r.toFixed(1) + 'deg) scale(' + (A.sx * A.face * (1 + q)).toFixed(3) + ',' + (A.sy * (1 - q)).toFixed(3) + ')' + (A.rr ? ' translate(0,' + px(-hh / 2) + ') rotate(' + A.rr.toFixed(1) + 'deg) translate(0,' + px(hh / 2) + ')' : ''); if (n !== was) e.style.transform = was = n; if (A.z !== z) e.style.zIndex = z = A.z;
      };
      A.to = (to, s, ease, cb, arc) => { const f = {}; Object.keys(to).forEach(k => { f[k] = A[k]; }); K.tween(s, (g, v) => { Object.keys(to).forEach(k => { A[k] = lerp(f[k], to[k], g); }); if (arc) A.lift = 4 * arc * u * v * (1 - v); }, cb, ease); return A; };
      A.bump = k => { A.q = k; A.qt = K.t; };
      /** Down, up in the air (high = units), and a bump when he lands. */
      A.hop = (high, s, cb) => { K.tween(.11, g => { A.sy = 1 - .2 * g; A.sx = 1 + .12 * g; }, () => { K.tween(s, (g, v) => { A.lift = 4 * high * u * v * (1 - v); A.sy = 1 + .1 * Math.sin(v * Math.PI); A.sx = 2 - A.sy; A.leg = Math.sin(v * Math.PI) * .8; }, () => { A.lift = 0; A.sx = A.sy = 1; A.leg = 0; A.bump(.2); if (cb) cb(); }, 'lin'); }, 'out'); return A; };
      /** To x: with legs he runs, the others waddle. */
      A.run = (x, s, cb, ease) => { const x0 = A.x; if (x !== x0) A.face = x < x0 ? -1 : 1; if (runner) A.running = true; K.tween(s, (g, v) => { A.x = lerp(x0, x, g); if (!runner) { const w = Math.sin(v * Math.PI * Math.max(2, Math.round(s * 7))); A.r = w * 7; A.lift = Math.abs(w) * u * .22; } }, () => { A.running = false; if (!runner) { A.r = 0; A.lift = 0; } if (cb) cb(); }, ease || 'lin'); return A; };
      /** Flat on the floor, his head to the right (1) or to the left (-1). */
      A.flat = (dir, s, arc, cb) => A.to({ r: 90 * dir, x: A.x - dir * hh * .48, y: K.F - hh * .3, rr: 0, sx: 1, sy: 1 }, s || .4, 'in', () => { A.lift = 0; A.bump(.14); if (cb) cb(); }, arc);
      A.up = (x, s) => A.to({ r: 0, rr: 0, x, y: K.F }, s || .3, 'back', () => A.bump(.16));
      A.at = (fx, fy) => ({ x: A.x + fx * hh * A.sx * A.face, y: A.y - A.lift - fy * hh * A.sy }); A.bye = () => { A.gone = true; e.remove(); cast = cast.filter(x => x !== A); };
      cast.push(A); box.append(e); A.draw(); return A;
    };
    K.say = (at, text, s, k, cls) => { const p = at.at ? at.at(.1, 1.02) : at, e = h('div', { class: 'mg-say ' + (cls || ''), style: 'left:' + px(clamp(p.x, u * 1.6, W - u * 1.6)) + ';top:' + px(Math.max(u * 1.2, p.y)) + ';font-size:' + px(u * (k || .7)) }, text); e.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 50"><path d="M4 2C12 18 14 34 6 48C30 42 46 26 52 2" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round"/></svg>'); box.append(e); if (s) K.at(s, () => e.remove()); return e; };
    /** Things that fly apart from a point. kind: dot, puff, star, drop, flake. dx, dy = which way (units), far = how far, s = how big. */
    K.bits = (x, y, n, b) => {
      b = Object.assign({ kind: 'dot', far: 2, s: .32, dx: 0, dy: -.8, ms: 650, fall: 1.4, cols: [YEL, SKY, PINK, GRN, ORG], z: 7 }, b); for (let i = 0; i < n; i++) {
        const a = i / n * TAU + Math.random() * .7, f = b.far * (.55 + Math.random() * .6), w = u * b.s * (.7 + Math.random() * .7), e = b.kind === 'star' ? S.img('star', 'mg-bit') : b.kind === 'puff' ? Object.assign(svg('race/dust'), { className: 'mg-bit' }) : b.kind === 'flake' ? Object.assign(svg('flake'), { className: 'mg-bit' }) : h('i', { class: 'mg-bit ' + b.kind, style: '--c:' + any(b.cols) });
        e.style.cssText += ';left:' + px(x - w / 2) + ';top:' + px(y - w / 2) + ';width:' + px(w) + (b.kind === 'dot' || b.kind === 'drop' ? ';height:' + px(w) : '') + ';z-index:' + b.z; box.append(e); const X = (Math.cos(a) * f + b.dx * (.5 + Math.random())) * u, Y = (Math.sin(a) * f * .8 + b.dy * (.5 + Math.random())) * u, r = Math.random() * 500 - 250;
        if (!e.animate) { e.remove(); continue; } const an = e.animate([{ transform: 'scale(.2)', easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: 'translate(' + px(X) + ',' + px(Y) + ') scale(1) rotate(' + r + 'deg)', offset: .5, easing: 'ease-in' }, { transform: 'translate(' + px(X * 1.25) + ',' + px(Y + b.fall * u) + ') scale(.1) rotate(' + r * 1.7 + 'deg)' }], { duration: b.ms * (.8 + Math.random() * .4), delay: (b.gap || 0) * i, fill: 'both' }); an.onfinish = () => e.remove();
      }
    };
    K.flash = col => { const e = h('i', { class: 'mg-flash', style: 'background:' + col }); el.append(e); setTimeout(() => e.remove(), 750); };
    K.shake = k => { if (!box.animate) return; const d = u * .22 * (k || 1); box.animate([[0, 0], [-1, .7], [.9, -.8], [-.7, -.5], [.6, .6], [-.3, .3], [0, 0]].map(p => ({ transform: 'translate(' + px(p[0] * d) + ',' + px(p[1] * d) + ')' })), { duration: 300 + 160 * (k || 1) }); };
    /** Little stars go round over his head. */
    K.dizzy = (A, s) => { const l = [0, 1, 2].map(() => K.who('star', .62, { idle: false, z: 7 })), t0 = K.t, off = K.each(t => { const w = A.r * Math.PI / 180, x = A.x + Math.sin(w) * A.h * .82, y = A.y - A.lift - Math.cos(w) * A.h * .95 - Math.abs(Math.sin(w)) * A.h * .5; l.forEach((e, i) => { const a = (t - t0) * 7 + i * TAU / 3; e.x = x + Math.cos(a) * u * .95; e.y = y + Math.sin(a) * u * .26; e.sx = e.sy = 1 + Math.sin(a) * .25; }); }); if (s) K.at(s, () => { off(); l.forEach(e => e.bye()); }); };
    /** A big star of fire. */
    K.boom = (x, y, w) => { const b = K.who(svg('boom'), w * .86, { x, y: y + w * .43 * u, sx: .05, sy: .05, z: 5, idle: false }); b.to({ sx: 1.12, sy: 1.12, rr: 12 }, .16, 'out', () => b.to({ sx: 1, sy: 1, rr: 0 }, .2, 'io', () => K.at(.22, () => b.to({ sx: .02, sy: .02, rr: -30 }, .26, 'in', b.bye)))); };
    /* the button */
    K.ready = (label, fn) => { act = () => { act = null; o.button(label, false); fn(); }; o.button(label, true); };
    /** The teacher taps the button, or the scene itself. */
    K.press = () => { if (!act) return false; act(); return true; };
    K.end = () => { act = null; o.done(); };
    K.waiting = () => !!act;
    K.play = () => { K.title(M.say); M.play(K); K.frame(0); };
    return K;
  }

  /* ==================== the photos of the camera ==================== */
  /* What is wrong with the photo. l = the four friends; each picture: [src, x %, how high %, bottom %, turned, flipped, in front]. */
  const row = (l, hh, b) => l.map((n, i) => ['cast/' + n, [14, 38, 63, 87][i], hh || 52, b == null ? 6 : b, [-9, 6, -5, 10][i], i % 2, 0]);
  const PHOTOS = {
    monkey: l => [...row(l), ['monkey', 27, 128, -46, 17, 0, 1]],                                        // the monkey jumps in front
    mouth: l => [...row(l, 44, 44), ['pop', 47, 175, -72, -6, 0, 1]],                                      // Pop is much too close
    ghost: l => [['ghost', 50, 104, 8, 0, 0, 0], ...row(l, 40, 2)],                                       // who is that behind you?
    upside: l => [...row(l.slice(0, 3), 56, 42).map(p => [p[0], p[1] + 2, p[2], p[3], 180 + p[4], p[5], 0]), ['cast/' + l[3], 85, 56, 4, 0, 0, 1]],   // everybody upside down but one
    ufo: l => [['ufo', 60, 34, 66, -7, 0, 1], ['BEAM', 60, 0, 0, 0, 0, 0], ...row(l, 48).filter((p, i) => i !== 2), ['cast/' + l[2], 60, 34, 28, 24, 0, 0]],   // one of them is leaving
    gran: l => [['cast/' + l[0], 12, 50, 4, -8, 0, 0], ['cast/' + l[1], 88, 50, 4, 8, 0, 0], ['gran-yes', 50, 108, -12, -4, 0, 1]]   // Grandma!
  };
  function photo(friends) {
    const l = [...new Set(shuffle(friends.slice()))].slice(0, 4); shuffle(S.CAST.slice()).forEach(n => { if (l.length < 4 && !l.includes(n)) l.push(n); }); shuffle(l); const col = any([SKY, GRN, ORG, '#A9CBFF']);
    return h('div', { class: 'mg-photo' }, h('div', { class: 'mg-shot', style: '--p:' + col }, h('i', { class: 'mg-shot-f' }), PHOTOS[next('photo', Object.keys(PHOTOS))](l).map(([n, x, hh, b, r, f, z]) => n === 'BEAM' ? h('i', { class: 'mg-beam' }) : h('img', { src: 'pics/pdg/' + n + '.webp', alt: '', draggable: 'false', style: 'left:' + x + '%;height:' + hh + '%;bottom:' + b + '%;z-index:' + (1 + z) + ';transform:translateX(-50%) rotate(' + r + 'deg) scaleX(' + (f ? -1 : 1) + ')' })), h('i', { class: 'mg-dark' })));
  }

  /* ==================== the ways the bomb goes off ==================== */
  /** Everybody is thrown into the air and lies flat on the floor. */
  function down(K, list) { list.forEach((A, i) => { A.running = false; A.idle = false; const d = A.x < K.mid ? 1 : -1; K.at(i * .05, () => { A.flat(d, .55, 2.1, () => { K.fx('thump', .26); K.dizzy(A); }); }); }); }
  function bang(K, x, y, w) { K.count(''); K.flash(YEL); K.fx('boom'); K.shake(2.4); K.boom(x, y, w || 7); K.bits(x, y, 12, { kind: 'puff', far: 4, s: 1, ms: 1100, fall: -.6, z: 6 }); K.at(.12, () => K.title('BOOM! Get down!')); K.at(2, K.end); }
  const BOMBS = {
    /** They throw it to each other, and Pop swallows it. */
    eat(K, B, C, step) {
      const { u, F } = K, { go, ding, pop } = C, over = A => ({ x: A.x, y: A.y - A.h * .93 }); const toss = (A, s) => { const p = over(A); B.hold = null; K.fx('swish'); B.to({ x: p.x, y: p.y, rr: B.rr + (A.x > B.x ? 360 : -360) }, s, 'lin', () => { B.hold = A; A.bump(.24); K.fx('place'); }, 1.1); };
      step[5] = () => { go.running = true; K.at(.42, () => { go.running = false; toss(pop, .5); }); }; step[4] = () => K.at(.36, () => toss(go, .5)); step[3] = () => { go.running = true; K.at(.38, () => { go.running = false; B.hold = null; K.fx('zip'); go.hop(.5, .3); B.to({ x: pop.x + pop.h * .08, y: -u * 1.2, rr: B.rr + 540 }, .55, 'out'); [ding, go].forEach(a => a.to({ r: a.x < pop.x ? -10 : 10 }, .3)); }); };
      step[2] = () => { K.fx('fall', .24, 1.3); const m = pop.at(.08, .3); B.z = 6; B.to({ y: m.y - u * .4 }, .4, 'in', () => { B.to({ sx: .12, sy: .12, y: m.y }, .12, 'in', B.bye); K.at(.06, () => { K.fx('gulp'); pop.to({ sx: 1.22, sy: .82 }, .1, 'out', () => pop.to({ sx: 1.16, sy: 1.04 }, .2, 'back')); }); }); };
      step[1] = () => { pop.idle = false; [go, ding].forEach(a => a.to({ r: 13, x: a.x + u * .5 }, .25)); K.say(pop, '…', .9, 1); K.tween(.95, (e, v) => { pop.sx = 1.16 + .07 * Math.sin(v * 40) + .18 * v; pop.sy = 1.04 + .05 * Math.cos(v * 40) + .08 * v; }, null, 'lin'); };
      step[0] = () => {
        const m = pop.at(.08, .45); bang(K, m.x, m.y - u * .2, 6.5); pop.z = 6; pop.to({ sx: 1.62, sy: 1.34 }, .12, 'out', () => { K.tween(1, (e, v) => { pop.sx = lerp(1.62, 1, e) + .1 * Math.sin(v * 30) * (1 - v); pop.sy = lerp(1.34, 1, e) - .08 * Math.sin(v * 30) * (1 - v); }, () => { K.fx('burp'); const p = pop.at(.1, .5); K.bits(p.x, p.y, 7, { kind: 'puff', far: .8, dx: 1.6, dy: -.9, s: .8, ms: 900, fall: -.5 }); K.at(.35, () => pop.flat(-1, .35, .3, () => { K.fx('thump', .3); K.dizzy(pop); })); }); }); down(K, [go, ding]);
      };
    },
    /** Go kicks it far away. It comes back. */
    kick(K, B, C, step) {
      const { u, W, F, mid } = K, { go, ding, pop } = C;
      step[5] = () => { go.running = true; }; step[4] = () => { go.running = false; B.hold = null; B.to({ x: go.x + u * 1.5, y: F, rr: 0 }, .22, 'in', () => { K.fx('place'); go.to({ x: go.x - u * .7, r: -14, leg: .2 }, .2, 'out', () => go.to({ x: go.x + u * .9, r: 16, leg: 1 }, .1, 'in', () => { K.fx('boing', .32); K.bits(B.x, F - u, 5, { kind: 'star', far: 1.2 }); B.to({ x: W + u * 3, y: F - u * 3.4, rr: 900 }, .5, 'out'); go.to({ r: 0, leg: 0 }, .3); })); }); };
      step[3] = () => { [go, ding, pop].forEach((a, i) => K.at(i * .08, () => a.hop(.9, .4, () => a.hop(.5, .3)))); K.say({ x: ding.x + u * 2.5, y: F - u * 2.5 }, 'Phew!', .95, .85); };
      step[2] = () => { K.fx('fall', .24, 1.2); B.x = -u * 3; B.y = F - u * 4; const p = ding.at(0, .9); B.to({ x: p.x, y: p.y, rr: 1440 }, .62, 'lin', () => { B.rr = 0; B.hold = ding; ding.bump(.34); K.fx('boing'); }, 1); };
      step[1] = () => { ding.idle = false; K.say(ding.at(.5, .75), 'Uh-oh!', .9, .85); go.run(u * 2.1, .5); pop.run(W - u * 2.1, .5); K.tween(.95, (e, v) => { ding.r = Math.sin(v * 34) * 6; }, null, 'lin'); };
      step[0] = () => { B.bye(); bang(K, mid, F - u * 2.2, 8); ding.r = 0; ding.to({ y: -u * 3, rr: 720 }, .4, 'out', () => { ding.rr = 0; ding.r = 0; K.fx('fall', .2, 1.4); ding.to({ y: F }, .42, 'in', () => { K.fx('thump'); ding.bump(.3); ding.flat(1, .3, .2, () => K.dizzy(ding)); }); }); down(K, [go, pop]); };
    },
    /** The wind cloud blows out the spark. Nearly. */
    blow(K, B, C, step) {
      const { u, F, mid } = K, { go, ding, pop } = C, puff = K.who(['puff', 'puff-blow'], 2.6, { x: -u * 4, y: F - u * .6, z: 5, idle: false });
      step[5] = () => { go.running = true; K.at(.4, () => { go.running = false; B.hold = null; const x = mid + u * .5; B.to({ x, y: F, rr: 360 }, .45, 'lin', () => { B.rr = 0; B.bump(.2); K.fx('thump', .28); }, 1.4); ding.run(mid + u * 3.3, .4); pop.run(mid + u * 6, .4, () => { pop.face = -1; }); go.to({ x: u * 1.75 }, .4); }); };
      step[4] = () => { K.fx('swish'); puff.to({ x: mid - u * 3.1 }, .6, 'out'); }; step[3] = () => { K.fx('breath'); puff.to({ sx: 1.2, sy: 1.2, r: -5 }, .8, 'io'); };
      step[2] = () => { puff.pic(1); K.fx('blow', .36); puff.to({ sx: 1.02, sy: 1.02, r: 6, x: puff.x + u * .5 }, .16, 'back'); const off = K.each(() => { if (Math.random() < .5) K.bits(puff.x + u * 1.5, F - u * 2 + Math.random() * u, 1, { kind: 'puff', far: .1, dx: 3, dy: 0, s: .5, ms: 450, fall: 0 }); B.r = Math.sin(K.t * 30) * 3; }); K.tween(.85, e => { B.fire(1 - e * .8); }); K.at(.95, off); };
      step[1] = () => { puff.pic(0); B.r = 0; B.fire(0); K.fx('chime'); const t = B.tip(); K.bits(t.x, t.y, 3, { kind: 'puff', far: .3, dy: -1, s: .5, fall: -.6 }); K.say(ding, 'Phew!', .75, .85); [go, ding, pop].forEach((a, i) => K.at(i * .06, () => a.hop(.7, .34))); K.at(.78, () => { K.fx('fuse', .44); B.fire(1.5); }); };
      step[0] = () => { const x = B.x; B.bye(); bang(K, x, F - u * 1.6, 7.6); puff.to({ x: -u * 5, y: -u, rr: -540 }, .8, 'out', puff.bye); down(K, [go, ding, pop]); };
    }
  };

  /* ==================== the magic cards ==================== */
  const trio = (K, xs, size) => { const [a, b, c] = xs || [.2, .5, .8]; return { go: K.who('go!', size || 3.1, { x: K.W * a }), ding: K.who('ding', size || 3.1, { x: K.W * b }), pop: K.who('pop', (size || 3.1) * 1.06, { x: K.W * c }) }; };
  const MOMENTS = {
    /* Go runs in with a big camera and points it at the class. Click! = 3, 2, 1, and the photo comes out: that's you! */
    camera: {
      sign: 'camera', say: 'Strike a pose!', bg: PINK, floor: YEL,
      play(K) {
        const { u, W, F, mid } = K, go = K.who('go!', 3, { x: -u * 3, z: 4 }), eye = svg('lens'), body = h('div', { class: 'mg-cam' }, svg('camera'), eye), cam = K.who(body, 2.85, { x: go.x, y: F - u * 2.9, z: 5, idle: false }), legs = K.who(svg('tripod'), 2.2, { x: mid, y: F + u * .15, sy: .02, z: 4, idle: false }), pop = K.who('pop', 3.2, { x: W + u * 2 }), ding = K.who('ding', 3, { x: -u * 2 });
        legs.el.style.visibility = 'hidden'; let held = true; K.each(t => { if (held) { cam.x = go.x; cam.y = F - go.h * .9 - Math.abs(Math.sin(t * 13)) * u * .15; cam.r = Math.sin(t * 13) * 4; } eye.style.transform = zoom; }); let zoom = 'none', mode = 0;
        K.fx('run'); go.run(mid, .75, () => { held = false; go.leg = 0; cam.r = 0; K.fx('zip', .24); go.hop(.3, .3); cam.to({ y: F - u * 1.45 }, .3, 'in', () => { K.fx('clamp'); cam.bump(.16); K.shake(.5); }, .7); legs.el.style.visibility = ''; legs.to({ sy: 1 }, .2, 'out'); K.at(.3, () => { go.face = -1; go.run(mid + u * 3, .3, () => { go.face = -1; go.to({ r: -6 }, .15); }); }); });
        K.at(.75, () => { pop.run(W * .15 > u * 2.1 ? W * .15 : u * 2.1, .001); pop.x = -u * 2; pop.run(u * 2.2, .5, () => { pop.face = 1; }); ding.x = W + u * 2; ding.run(W - u * 2.1, .5, () => { ding.face = 1; }); });
        // they show the class how it is done: a new pose every second
        const POSES = [{ r: -15, sy: 1.06 }, { rr: 180 }, { r: 14, sx: 1.12, sy: .9 }, { r: 0, sy: 1.16, sx: .88 }, { r: -20, sx: 1.05 }, { rr: 180, sx: .92 }]; let k = 0; const strike = () => { if (mode) return; [pop, ding].forEach((a, i) => { const p = POSES[(k + i * 2) % 6]; a.idle = false; a.to(Object.assign({ r: 0, rr: 0, sx: 1, sy: 1 }, p), .14, 'back'); if (i !== k % 2) a.face = -a.face; }); k++; K.at(1, strike); }; K.at(1.45, strike);
        const look = i => { if (mode) return; zoom = 'translate(' + [-7, 8, 0, 5][i % 4] + '%,' + [3, -5, 6, 0][i % 4] + '%) scale(' + [1, 1.13, .9, 1.06][i % 4] + ')'; K.at(.7, () => look(i + 1)); }; K.at(1.4, () => look(0));
        K.at(1.25, () => K.ready('Click!', () => {
          mode = 1; zoom = 'scale(1.1)'; [3, 2, 1].forEach((n, i) => K.at(i * .72, () => { K.count(n); K.fx('tick'); go.bump(.12); zoom = 'scale(' + [.92, 1.02, 1.16][i] + ')'; }));
          K.at(2.16, () => {
            K.fx('shutter'); K.flash('#fff'); K.title('Click!'); cam.bump(.2); go.flat(-1, .3, .6, () => K.fx('thump', .24)); const P = photo(K.friends), big = Math.min(u * 6.1, K.H - u * 2.5), p = K.who(P, big / u, { x: mid - u * .9, y: F, sx: .1, sy: .1, z: 8, idle: false });
            K.at(.4, () => { K.fx('crane', .24, 1.4); p.to({ y: K.H - u * .3, sx: 1, sy: 1, r: -4 }, .55, 'back', () => { K.fx('land'); P.classList.add('see'); K.at(.85, () => { K.fx('ooh', .3); K.bits(mid - u * .9, K.H * .45, 9, { kind: 'star', far: 4.6, s: .6, ms: 900 }); go.up(mid + u * 3.9, .3); pop.to({ x: u * 1.8 }, .2); ding.to({ x: Math.max(W - u * 2, mid + u * 6.4) }, .2); pop.to({ r: 0, rr: 0, sx: 1, sy: 1 }, .2); ding.to({ r: 0, rr: 0, sx: 1, sy: 1 }, .2); [pop, ding].forEach(a => { a.idle = true; K.at(.25, () => a.hop(.7, .35, () => a.hop(.7, .35))); }); K.end(); }); }); });
          });
        }));
      }
    },
    /* 5, 4, 3, 2, 1 and BOOM. The only card that counts by itself. */
    bomb: {
      sign: 'bomb', say: 'Bomb!', bg: ORG, floor: RED,
      play(K) {
        const { u, W, F } = K, C = trio(K), fire = svg('spark'), B = K.who(h('div', { class: 'mg-bomb' }, svg('bomb'), fire), 2, { x: C.go.x, y: -u, z: 5, idle: false }), step = {}; fire.className = 'mg-spark'; B.fire = v => { fire.style.scale = Math.max(0, v).toFixed(2); }; B.tip = () => B.at(.35, .86);
        K.each(t => { const A = B.hold; if (A && !B.gone) { B.x = A.x; B.y = A.y - A.lift - A.h * .93 * A.sy - Math.abs(Math.sin(t * 14)) * u * .1; B.r = Math.sin(t * 14) * 5 + A.r; } }); K.fx('fall', .22, 1.3); B.to({ y: F - C.go.h * .93 }, .42, 'in', () => { B.hold = C.go; C.go.bump(.3); K.fx('place'); K.fx('fuse', .4); });
        BOMBS[next('bomb', Object.keys(BOMBS))](K, B, C, step); [5, 4, 3, 2, 1, 0].forEach((n, i) => K.at(1.1 + i, () => { if (n) { K.count(n); K.fx('btick'); if (n > 1 || B.gone !== true) K.fx('fuse', .34); } if (step[n]) step[n](); }));
      }
    },
    /* The wind cloud freezes everybody. The monkey tries to make them laugh. Melt! = the sun comes. */
    freeze: {
      sign: 'flake', say: 'Freeze! Don’t move!', bg: '#A9CBFF', floor: '#fff',
      play(K) {
        const { u, W, F } = K, pop = K.who('pop', 3.2, { x: W * .36 }), go = K.who('go!', 3.1, { x: W * .59, running: true }), ding = K.who('ding', 3, { x: W * .82 }), all = [pop, go, ding], puff = K.who(['puff', 'puff-blow'], 3, { x: -u * 4, y: F - u * .5, z: 5, idle: false }), blocks = []; let cold = false, mode = 0;
        K.each(t => { if (!cold) { pop.r = Math.sin(t * 9) * 9; ding.r = Math.sin(t * 9 + 2) * 9; go.lift = Math.abs(Math.sin(t * 9)) * u * .3; } });
        const freeze = (A, i) => { const b = K.who(svg('ice'), A.h / u * 1.16, { x: A.x, y: A.y + u * .12, sx: 1.04, sy: .05, z: A.z + 1, idle: false }); A.running = false; A.idle = false; K.fx('ice', .44, 1 + i * .12); b.to({ sy: 1, sx: 1 }, .14, 'back', () => b.bump(.08)); K.bits(A.x, F - u * 1.6, 5, { kind: 'flake', far: 1.8, s: .6, ms: 800 }); blocks.push({ A, b }); return b; };
        K.fx('swish'); puff.to({ x: u * 2.35 }, .5, 'out', () => { K.fx('breath', .34, 1.3); puff.to({ sx: 1.18, sy: 1.18, r: -5 }, .55, 'io', () => {
          puff.pic(1); K.fx('blow'); puff.to({ sx: 1.02, sy: 1.02, r: 5, x: u * 2.8 }, .14, 'back'); const off = K.each(() => { if (Math.random() < .6) K.bits(u * 4.2, F - u * (1 + Math.random() * 2.4), 1, { kind: any(['flake', 'puff']), far: .2, dx: 5, dy: 0, s: .55, ms: 620, fall: .3 }); });
          K.at(.16, () => { cold = true; pop.r = -13; freeze(pop, 0); }); K.at(.36, () => { go.lift = u * .35; go.leg = .85; go.r = 10; freeze(go, 1); }); K.at(.56, () => { ding.r = 15; freeze(ding, 2); }); K.at(.8, () => { off(); puff.pic(0); K.fx('swish', .2); puff.to({ x: -u * 5, y: F - u * 2, r: 0 }, .5, 'in'); });
          K.at(1.1, () => { K.ready('Melt!', melt); tease(); });
        }); });
        /* the monkey dances in front of them, knocks on the ice, stands on his hands and slips, again and again until the teacher taps Melt! */
        const M = K.who('monkey!', 2.7, { x: -u * 2, y: F + u * 1.75, z: 8 }), GAGS = [
          cb => M.run(pop.x + u * 1.9, .7, () => { M.face = -1; const knock = n => { if (mode) return; if (!n) return cb(); M.to({ r: -13 }, .1, 'in', () => { K.fx('place'); blocks[0].b.bump(.05); M.to({ r: 0 }, .14, 'out', () => K.at(.12, () => knock(n - 1))); }); }; knock(3); }),
          cb => M.run(go.x - u * .1, .5, () => { K.tween(1.5, (e, v) => { M.r = Math.sin(v * 38) * 15; M.lift = Math.abs(Math.sin(v * 19)) * u * .45; M.leg = .5 + .5 * Math.sin(v * 38); }, () => { M.r = M.lift = 0; cb(); }, 'lin'); }),
          cb => { M.leap = 1; M.to({ rr: 180 }, .3, 'out', () => K.tween(1.1, (e, v) => { M.leg = .5 + .5 * Math.sin(v * 30); M.r = Math.sin(v * 15) * 7; }, () => M.to({ rr: 360 }, .3, 'in', () => { M.rr = 0; M.r = 0; cb(); }), 'lin'), 1); },
          cb => M.run(go.x + u * 1.2, .35, () => { K.fx('slide', .26); M.leg = 1; M.to({ r: -82, x: pop.x - u * .2 }, .7, 'out', () => { K.fx('thump', .24); M.bump(.2); K.at(.7, () => M.to({ r: 0 }, .25, 'back', () => { M.leg = 0; cb(); })); }); })
        ];
        const tease = () => { let i = 0; K.fx('monkey', .3); const go1 = () => { if (mode) return; GAGS[i++ % 4](() => K.at(.45, go1)); }; go1(); };
        const melt = () => {
          mode = 1; K.fx('magic'); const sun = K.who('cast/sun', 3, { x: -u * 2, y: F - u * .5, z: 7, idle: false }); K.each((t, dt) => { sun.rr += dt * 70; }); sun.to({ x: u * 2.2 }, .5, 'back'); K.at(.35, () => { K.fx('melt'); blocks.forEach(({ A, b }, i) => { const pud = K.who(svg('puddle'), .85, { x: b.x, y: F + u * .5, sx: .1, sy: .1, z: 2, idle: false }); pud.to({ sx: 1, sy: 1 }, .8, 'out'); K.at(i * .1, () => { b.to({ sy: .02, sx: 1.18 }, .75, 'in', b.bye); K.bits(b.x, F - u * 1.5, 7, { kind: 'drop', far: 1.5, s: .24, ms: 700, gap: 70 }); }); }); });
          K.at(1.3, () => { K.title('OK, you can move!'); all.forEach((A, i) => { A.idle = true; A.to({ r: 0, lift: 0, leg: 0 }, .18, 'in', () => { A.bump(.24); K.tween(.45, (e, v) => { A.r = Math.sin(v * 45) * 10 * (1 - v); }, () => A.hop(1, .42, () => A.hop(.7, .36)), 'lin'); K.bits(A.x, F - u * 1.8, 6, { kind: 'drop', far: 2, s: .22 }); }); }); K.fx('wipe'); K.end(); });
          // … and who is frozen now?
          K.at(2.35, () => { sun.to({ x: -u * 3 }, .35, 'in'); M.r = M.rr = 0; M.to({ x: pop.x + u * 1.6 }, .2); puff.y = F + u * .9; puff.z = 9; puff.x = -u * 4; K.fx('swish'); puff.to({ x: u * 2 }, .35, 'out', () => { puff.pic(1); K.fx('blow', .36); puff.to({ r: 6 }, .12, 'back'); K.at(.2, () => { M.leg = 1; M.r = -12; M.lift = u * .2; freeze(M, 3).z = 9; K.fx('ooh', .28); K.at(.5, () => { puff.pic(0); puff.to({ x: -u * 5 }, .5, 'in'); }); }); }); });
        };
      }
    },
    /* 1, 2, 3 all together. The third time Pop jumps much too high. */
    jump: {
      sign: 'climb/spring', say: 'Jump 3 times!', bg: '#A9E3AC', floor: ORG,
      play(K) {
        const { u, W, F, mid } = K, { go, ding, pop } = trio(K, [.2, .8, .5], 3), all = [go, pop, ding]; all.forEach((a, i) => { a.y = -u; a.to({ y: F }, .35 + i * .08, 'in', () => { a.bump(.26); K.fx('place'); }); });
        let mode = 0; const warm = () => { if (mode) return; all.forEach(a => K.tween(.5, (e, v) => { if (!mode) { const s = Math.sin(v * Math.PI); a.sy = 1 - .16 * s; a.sx = 1 + .1 * s; } })); K.at(.75, warm); }; K.at(.8, warm);
        const land = k => { K.fx('thump'); K.shake(k); all.forEach(a => K.bits(a.x, F, 4, { kind: 'puff', far: 1, dy: -.2, s: .5, ms: 480, fall: 0, z: 4 })); };
        K.at(.75, () => K.ready('Jump!', () => {
          mode = 1; all.forEach(a => { a.sx = a.sy = 1; }); const up = (n, high, cb) => { K.count(n); K.fx('zip', .3, .85 + n * .15); all.forEach(a => a.hop(high * (a === pop ? 1.1 : 1), .62)); K.at(.74, () => { land(.5 + n * .2); if (cb) K.at(.32, cb); }); };
          up(1, 1, () => up(2, 1.5, () => {
            K.count(3); K.fx('zip', .34, 1.35); [go, ding].forEach(a => a.hop(1.7, .66, () => a.to({ r: a === go ? 9 : -9 }, .2))); K.tween(.11, e => { pop.sy = 1 - .3 * e; pop.sx = 1 + .2 * e; }, () => { pop.sy = 1.15; pop.sx = .9; pop.to({ y: -u * 1.5 }, .42, 'out'); });
            const shade = K.who(h('i', { class: 'mg-shade' }), .5, { x: mid, y: F + u * .9, sx: .001, sy: .1, z: 2, idle: false }); K.at(.8, () => { K.fx('fall', .3); shade.to({ sx: 1, sy: 1 }, .75, 'in'); });
            K.at(1.45, () => {   // down he comes, right through the floor
              const pit = h('div', { class: 'mg-pit', style: 'height:' + px(F + u * .98) }), hole = K.who(svg('hole'), 1.5, { x: mid, y: F + u * 1.62, sx: .1, sy: .1, z: 3, idle: false }); K.add(pit, 4); pit.append(pop.el); shade.bye(); pop.sy = 1.12; pop.sx = .94; pop.idle = false;
              pop.to({ y: F + u * 1.75 }, .14, 'lin', () => {
                pop.sx = pop.sy = 1; pop.bump(.34); hole.sx = hole.sy = 1; hole.bump(.2); K.fx('boom', .34); K.shake(2.4); K.title('BUMP!'); K.end(); K.bits(mid, F + u * .5, 12, { kind: 'puff', far: 3.2, dy: -1, s: .9, ms: 900, fall: 0 }); K.bits(mid, F, 8, { cols: [ORG], far: 3, dy: -2, s: .4 }); pop.idle = true;
                go.r = ding.r = 0; ding.to({ rr: 720 }, .85, 'lin', () => { ding.rr = 0; ding.bump(.3); K.fx('thump'); }, 2.4); const head = F + u * 1.75 - pop.h * .84; go.to({ x: mid - u * .1, y: head, rr: 360 }, .8, 'lin', () => { go.rr = 0; go.bump(.24); K.fx('boing'); K.tween(1.4, (e, v) => { go.r = Math.sin(v * 22) * 9 * (1 - v * .6); }, () => { go.r = 0; K.bits(mid, F - u * 3, 7, { kind: 'star', far: 2.6, s: .55 }); K.fx('chime'); }, 'lin'); }, 2.1);
              });
            });
          }));
        }));
      }
    },
    /* One turn for the class. Then they can't stop, and the wind mixes up their colours. */
    spin: {
      sign: 'turn', say: 'Turn around!', bg: '#D9C8FF', floor: VIO,
      play(K) {
        const { u, W, F, mid } = K, C = trio(K, [.2, .5, .8], 3), all = [C.go, C.ding, C.pop], home = all.map(a => a.x); all.forEach((a, i) => { a.x = i === 1 ? mid : i ? W + u * 2 : -u * 2; if (i === 1) { a.y = -u; a.to({ y: F }, .4, 'in', () => { a.bump(.26); K.fx('thump', .24); }); } else a.run(home[i], .45, () => { a.face = 1; }); });
        K.at(.75, () => K.ready('Spin!', () => {
          let p = 0, v = 3.6, on = true; K.fx('swish', .32); K.each((t, dt) => { if (!on) return; p += v * dt; const s = Math.cos(p); all.forEach((a, i) => { a.sx = Math.sign(s || 1) * Math.max(.1, Math.abs(s)); a.lift = Math.abs(Math.sin(p)) * u * .12; }); });
          const T = K.who(twister(u), 5.1, { x: mid, y: F + u * .4, sx: .001, sy: .05, z: 6, idle: false });
          K.at(1.75, () => { K.fx('whirl', .4); K.tween(1.1, e => { v = lerp(3.6, 34, e); }); all.forEach((a, i) => K.at(.3, () => a.to({ x: mid + (i - 1) * u * .5 }, .8, 'in'))); K.at(.75, () => T.to({ sx: 1, sy: 1 }, .35, 'back')); });
          K.at(2.95, () => { all.forEach(a => { a.el.style.visibility = 'hidden'; }); K.fx('wind', .3, 1.3); K.shake(1); let k = 0; K.tween(1.05, (e, q) => { T.x = mid + Math.sin(q * TAU) * u * 2.6; T.r = Math.cos(q * TAU) * 5; T.sx = 1 + .06 * Math.sin(q * 40); if (q > k * .22) { k++; K.bits(T.x, F - u * 3.6, 3, { kind: any(['star', 'dot']), far: 2, s: .5 }); } }, null, 'lin'); });
          K.at(4.05, () => {   // out they fly, in the wrong colours and the wrong places
            on = false; K.end(); K.fx('boing', .32); T.to({ sx: .03, sy: .03 }, .2, 'in', T.bye); const HUE = ['hue-rotate(-75deg) saturate(1.5) brightness(1.25)', 'hue-rotate(285deg) saturate(1.3)', 'hue-rotate(118deg) saturate(1.1)'], to = [home[1], home[2], home[0]];
            all.forEach((a, i) => { Object.assign(a, { sx: 1, lift: 0, x: mid, y: F, idle: false }); a.body.style.filter = HUE[i]; a.el.style.visibility = ''; a.to({ x: to[i], rr: i ? 360 : -360 }, .45, 'lin', () => { a.rr = 0; a.bump(.26); K.fx('thump', .26); K.dizzy(a, 1.9 + i * .3); K.tween(1.1, (e, q) => { a.r = Math.sin(q * 13 + i) * 13 * (1 - q * .4); }, () => a.flat(i === 0 ? 1 : i === 1 ? -1 : 1, .24, 0, () => K.fx('thump', .24)), 'lin'); }, 1.6); });
            K.at(2.9, () => { all.forEach((a, i) => a.up(to[i], .25)); K.at(.45, () => { K.fx('oooh'); K.title('Who are you?'); all.forEach((a, i) => { a.idle = true; a.hop(.8, .4); K.at(.55, () => K.say(a, any(['?!', '!?']), 1.2, .8)); }); K.at(2.2, () => all.forEach((a, i) => K.at(i * .22, () => { a.body.style.filter = ''; a.bump(.26); K.fx('pop', .3, 1 + i * .15); K.bits(a.x, F - u * 1.5, 5, { far: 1.6, s: .26 }); }))); }); });
          });
        }));
      }
    },
    /* Two giant hands try to catch a fly. The third time it sits on Go's head. */
    clap: {
      sign: 'hand', say: 'Clap 3 times!', bg: '#FFD7A6', floor: GRN,
      play(K) {
        const { u, W, F, mid } = K, go = K.who('go!', 2.9, { x: mid }), pop = K.who('pop', 2.7, { x: W + u * 2 }), ding = K.who('ding', 2.6, { x: -u * 2 }), fly = K.who(svg('fly'), 1.05, { x: W + u, y: u * 3, z: 7, idle: false }), hands = [-1, 1].map(d => K.who(svg('hand'), 4, { x: mid + d * (W / 2 + u * 2.4), y: F + u * .6, face: -d, r: d * 8, z: 6, idle: false })); let tx = mid - u * 3, ty = F - u * 3.2, free = true;
        ding.run(u * 1.7, .5, () => { ding.face = 1; }); pop.run(W - u * 1.8, .5, () => { pop.face = 1; }); K.fx('bees', .3, 1.35);
        K.each((t, dt) => { if (!free) return; const k = 1 - Math.exp(-dt * 5); fly.x += (tx + Math.sin(t * 5.3) * u * 1.1 - fly.x) * k; fly.y += (ty + Math.sin(t * 7.1) * u * .5 - fly.y) * k; fly.r = Math.sin(t * 40) * 6; fly.face = Math.cos(t * 5.3) > 0 ? -1 : 1; go.r = clamp((fly.x - go.x) / u * 2.4, -14, 14); }); K.each(t => { fly.el.classList.toggle('buzz', free); });
        const wait = d => d * u * 5.4, open = (x, s, cb) => hands.forEach((a, i) => { const d = i ? 1 : -1; a.to({ x: clamp(x + wait(d) * .62, u * 1.3, W - u * 1.3), sx: 1, r: d * 8 }, s, 'out', i ? cb : null); });
        const clap = (n, x, y, cb) => { K.count(n); hands.forEach((a, i) => { const d = i ? 1 : -1; a.to({ x: x + d * u * (x === mid ? 3.5 : 2.6), y: y + u * 1.7, r: d * 12, sx: 1 }, .16, 'out', () => a.to({ x: x + d * u * .42, sx: .5, r: d * 3 }, .1, 'in', i ? () => { K.fx('clap', .44, 1.04 - n * .04); K.shake(.7); K.bits(x, y - u * .3, 7, { kind: 'star', far: 2, s: .5, ms: 500 }); cb(); } : null)); }); };
        K.at(.85, () => { open(mid, .4); }); K.at(1.15, () => K.ready('Clap!', () => {
          const away = (x, y) => { tx = x; ty = y; K.fx('bees', .24, 1.7); };
          tx = mid - u * 3.6; ty = F - u * 3.4; clap(1, mid - u * 3.6, F - u * 2.6, () => { away(mid + u * 3.6, F - u * 3.6); K.at(.16, () => open(mid, .25)); });
          K.at(.95, () => clap(2, mid + u * 3.6, F - u * 2.6, () => { away(mid, F - u * 5); K.at(.16, () => open(mid, .25)); }));
          K.at(1.62, () => { free = false; go.to({ r: 0 }, .1); fly.r = 0; fly.to({ x: mid, y: F - go.h * .97 }, .28, 'in'); });
          K.at(2.05, () => clap(3, mid, F - u * 1.9, () => {   // splat!
            go.sx = .09; go.running = false; fly.y -= u * .2; K.fx('squirm', .3); K.flash('#fff'); free = true; tx = mid + u * 2.6; ty = F - u * 3.6;
            K.at(.3, () => { open(mid, .3); K.title('Oops!'); K.end(); }); K.at(.6, () => { hands.forEach((a, i) => a.to({ x: mid + (i ? 1 : -1) * (W / 2 + u * 3) }, .5, 'in')); });
            K.at(.75, () => { K.fx('slide', .22, .8); go.to({ y: F - u * 1.2 }, .25, 'out', () => K.tween(1.35, (e, v) => { go.y = lerp(F - u * 1.2, F, v); go.x = mid + Math.sin(v * 9) * u * 1.2 * (1 - v); go.r = Math.cos(v * 9) * 24 * (1 - v); go.sx = lerp(.09, 1.25, v) * (Math.cos(v * 14) < 0 ? -1 : 1); go.sy = lerp(1, .1, EASE.in(v)); }, () => {
              Object.assign(go, { sx: 1.3, sy: .1, r: 0 }); K.fx('land', .24); free = false; fly.to({ x: go.x, y: F - u * .24, r: 0 }, .4, 'io', () => { fly.r = 0; fly.face = 1; K.fx('tickle', .34, 1.45); K.tween(.9, (e, v) => { fly.lift = Math.abs(Math.sin(v * 16)) * u * .28; }, () => { fly.lift = 0; K.at(.5, () => { free = true; tx = W + u * 3; ty = u * 2; K.fx('pop', .4); go.to({ sx: 1, sy: 1 }, .18, 'back', () => { go.hop(.9, .4); }); K.bits(go.x, F - u, 6, { far: 1.8, s: .28 }); }); }, 'lin'); });
            }, 'lin')); });
          }));
        }));
      }
    },
    /* Shhh! The cloud is asleep. Go and Ding carry the next card past it on tiptoe. Ding is a bell. */
    whisper: {
      sign: 'zzz', say: 'Whisper the next word!', voice: 'Whisper it!', bg: SKY, floor: '#2D78F6',
      play(K) {
        K.end(); const { u, W, F, mid } = K, moon = K.who(svg('climb/moon'), 1.9, { x: u * 1.9, y: u * 4.1, z: 1, idle: false }), big = K.who('cast/cloud', 3.7, { x: mid + u * 1.7, idle: false }), go = K.who('go!', 2.6, { x: -u * 1.5, y: F + u * 1.85, z: 8 }), ding = K.who('ding', 2.3, { x: -u * 4, y: F + u * 1.95, z: 8, idle: false }), card = K.who(h('div', { class: 'mg-mini' }, '?'), 1.5, { z: 9, idle: false }); let sleep = 1, tip = true, zt = .2; [[.24, 2.9], [.9, 3.1], [.83, 4.6]].forEach(([x, y]) => K.who('star', .7, { x: W * x, y: y * u, z: 1 }));
        K.each((t, dt) => { if (sleep) { const b = Math.sin(t * 2.5); big.sy = 1 + .055 * b; big.sx = 1 - .035 * b; } if ((zt -= dt) < 0 && sleep) { zt = 1.1; const z = K.who(svg('zzz'), 1.6, { x: big.x + u * 1.5, y: F - u * 3, sx: .2, sy: .2, z: 4, idle: false }); z.to({ x: big.x + u * (3 + Math.random()), y: F - u * 4.2, sx: 1, sy: 1, r: 14 }, 1.3, 'out', () => z.to({ sx: .02, sy: .02 }, .2, 'in', z.bye)); } card.x = go.x + u * .1; card.y = go.y - go.lift - go.h * .92; card.r = Math.sin(t * 6) * 5; }); K.fx('snore', .4); K.at(2.6, () => { if (sleep) K.fx('snore', .34); });
        // on tiptoe: a step, a stop, a step …
        const step = (A, n, s, cb) => { let k = 0; const one = () => { if (k++ >= n) { if (cb) cb(); return; } const x = A.x; K.fx('hop', .12, A === go ? 1.5 : 1.2); K.tween(.24, (e, v) => { A.x = x + s * u * e; A.lift = Math.sin(v * Math.PI) * u * .42; A.leg = Math.sin(v * Math.PI) * .9; A.sy = 1 + .07 * Math.sin(v * Math.PI); }, () => { A.lift = A.leg = 0; A.sy = 1; K.at(.12, one); }); }; one(); };
        step(go, 6, 1.22); K.at(.2, () => step(ding, 6, 1.22, () => K.at(.25, () => {   // … and then
          K.say({ x: ding.x - u * 1.3, y: ding.y - ding.h - u * .3 }, 'DING!', 1, 1.1); K.fx('ding', .3); ding.hop(.6, .3); K.tween(.7, (e, v) => { ding.r = Math.sin(v * 38) * 17 * (1 - v); }); sleep = 0; go.leg = .9; go.lift = u * .2; K.at(.12, () => { K.fx('grump', .3); big.hop(.5, .3); K.shake(.4); });
          K.at(1, () => { go.face = -1; K.say({ x: go.x - u * .2, y: go.y - go.h - u * 1.5 }, 'Shhh!', 1.3, .85); go.lift = 0; go.leg = 0; }); K.at(1.5, () => { big.face = -1; big.bump(.12); K.fx('yawn', .22); }); K.at(2.1, () => { sleep = 1; K.fx('snore', .4); });
          K.at(2.5, () => { go.face = 1; K.fx('run', .16); go.run(W + u * 2, 1); K.at(.12, () => ding.run(W + u * 2, 1.1)); });
        })));
      }
    },
    /* Grandma can't hear them. So Go gets the megaphone. */
    shout: {
      sign: 'megaphone', say: 'Shout the next word!', voice: 'Shout it!', bg: RED, floor: YEL,
      play(K) {
        K.end(); const { u, W, F } = K, go = K.who('go!', 2.8, { x: -u * 2 }), pop = K.who('pop', 2.8, { x: -u * 4 }), gran = K.who(['gran', 'gran-yes'], 3.9, { x: W + u * 2, idle: false }), specs = K.who(svg('glasses'), .72, { z: 5, idle: false }), mega = K.who(svg('megaphone'), 2.5, { x: u * 6.5, y: F - u * .25, z: 6, sx: .02, sy: .02, idle: false }); let on = true, eye = [-.06, .705];
        K.each(() => { if (on) { const p = gran.at(eye[0], eye[1]); specs.x = p.x; specs.y = p.y + specs.h * .52; specs.r = gran.r; specs.sx = gran.sx; } }); go.run(u * 4.1, .45); K.at(.1, () => pop.run(u * 1.6, .45)); gran.run(W * .76, .6, () => { gran.face = 1; });
        const what = (s, k) => { K.say(gran.at(-.2, .98), s, .7, k); K.fx('hmm', .3, k > .9 ? 1.1 : 1); gran.to({ r: -9 }, .15, 'out', () => K.at(.35, () => gran.to({ r: 0 }, .15))); };
        K.at(.85, () => { K.say(go, 'hello', .6, .42); go.bump(.06); K.fx('hop', .1, 1.5); }); K.at(1.5, () => what('What?', .75)); K.at(2.3, () => { K.say(go, 'Hello!', .7, .8); [go, pop].forEach(a => a.hop(.35, .28)); K.fx('hop', .2, 1.1); }); K.at(3.05, () => what('What?!', 1));
        K.at(3.8, () => { K.fx('open'); go.to({ x: u * 3.8 }, .15); mega.to({ sx: 1, sy: 1 }, .22, 'back'); }); K.at(4.15, () => { K.fx('breath', .36, 1.4); go.idle = false; go.to({ sx: 1.25, sy: 1.14, r: -8 }, .55, 'io'); mega.to({ x: mega.x - u * .4, r: -4 }, .55); pop.to({ sx: .9, sy: .9, r: -8 }, .5); });
        K.at(4.75, () => {
          go.to({ sx: 1, sy: 1, r: 6 }, .1, 'out'); const off = K.each(t => { mega.bump(.09); mega.r = Math.sin(t * 60) * 2.5; go.bump(.05); }); K.fx('blow', .44, 1.1); K.fx('boom', .2, 1.5); K.shake(2); K.flash('#fff'); const big = K.add(h('div', { class: 'mg-hello', style: 'left:' + px(u * 8.3) + ';top:' + px(F - u * 3.3) + ';font-size:' + px(Math.min(u * 2.1, (W - u * 9) / 4.7)) }, 'HELLO!!!'), 6);
          [0, 1, 2, 3].forEach(i => K.at(i * .11, () => { const w = K.who(h('i', { class: 'mg-wave' }), 3, { x: u * 7.8, y: F - u * .7, sx: .55, sy: .55, z: 5, idle: false }); w.to({ x: W + u * 2, sx: 1.8, sy: 1.8, y: F + u * 1.2 }, .6, 'in', w.bye); }));
          on = false; gran.z = 7; specs.z = 8; K.fx('fall', .24, 1.5); gran.to({ x: W - u * 1.9, y: F - u * 2, rr: 760, sx: .8, sy: .8 }, .75, 'out'); specs.to({ x: W * .6, y: u * 3.3, rr: -900 }, .75, 'out'); K.at(.9, () => { off(); mega.r = 0; big.remove(); });
          K.at(1.15, () => { gran.to({ y: F, rr: 1080, sx: 1, sy: 1, x: W * .77 }, .4, 'in', () => { gran.rr = 0; gran.pic(1); gran.bump(.26); K.fx('thump'); eye = [-.012, .717]; const p = gran.at(eye[0], eye[1]); specs.to({ x: p.x, y: p.y + specs.h * .52, rr: -1080 }, .28, 'in', () => { specs.rr = 0; on = true; K.fx('place'); K.fx('oooh'); K.say(gran.at(-1.05, .8), 'Oh! Hello!', 2.4, .85); gran.hop(.6, .4, () => gran.hop(.4, .32)); [go, pop].forEach(a => { a.idle = true; a.to({ r: 0, sx: 1, sy: 1 }, .1); K.at(.15, () => a.hop(.7, .36)); }); }); }); });
        });
      }
    },
    /* A robot suit falls on Go, piece by piece. Then a screw comes loose. */
    robot: {
      sign: 'robot-head', say: 'Say the next word like a robot!', voice: 'Robot voice!', bg: YEL, floor: SKY,
      play(K) {
        K.end(); const { u, W, F, mid } = K, go = K.who('go!', 2.9, { x: -u * 2 }), pop = K.who('pop', 2.8, { x: W * .15 }), ding = K.who('ding', 2.7, { x: W * .86 }), k = u * 3.95, part = (n, w, l, t, o, cls) => { const e = cls === 'head' ? h('div', null, h('span', { class: 'mg-face' }, S.img('go')), svg(n)) : svg(n); e.className = 'mg-part ' + (cls || ''); e.style.cssText = 'width:' + w + '%;left:' + l + '%;top:' + t + '%;transform-origin:' + o + ';visibility:hidden'; return e; };
        const legL = part('robot-leg', 15, 32, 77.5, '50% 5%'), legR = part('robot-leg', 15, 53, 77.5, '50% 5%'), armL = part('robot-arm', 15, 16, 45, '50% 9%'), armR = part('robot-arm', 15, 69, 45, '50% 9%'), body = part('robot-body', 49, 25.5, 43, '50% 100%'), coil = svg('climb/spring'), head = part('robot-head', 54, 23, -4, '50% 100%', 'head'); coil.className = 'mg-part coil'; coil.style.visibility = 'hidden';
        const suit = h('div', { class: 'mg-suit' }, legL, legR, armL, armR, body, coil, head), R = K.who(suit, k / u, { x: mid, z: 4, idle: false }), A = { al: 0, ar: 0, ll: 0, lr: 0, hy: 0, hr: 0, hx: 1, spring: 0 }; let live = false;
        K.each(() => { armL.style.transform = 'rotate(' + A.al + 'deg)'; armR.style.transform = 'rotate(' + A.ar + 'deg) scaleX(-1)'; legL.style.transform = 'rotate(' + A.ll + 'deg)'; legR.style.transform = 'rotate(' + A.lr + 'deg)'; head.style.transform = 'translateY(' + px(A.hy * u) + ') rotate(' + A.hr + 'deg) scaleX(' + A.hx + ')'; coil.style.transform = 'scaleY(' + A.spring + ')'; });
        const fall = (e, from, n) => { e.style.visibility = ''; if (e.animate) e.animate([{ translate: '0 ' + px(-u * from), easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: '0 0' }], { duration: 230 }); K.at(.23, () => { K.fx('clank', .44, n); R.bump(.12); K.shake(.4); }); };
        K.fx('run', .24); go.run(mid, .5, () => { go.face = 1; go.hop(.4, .3); }); K.at(1, () => { fall(body, 7, .9); K.at(.24, () => go.to({ sy: .5 }, .06, 'lin', () => { go.el.style.visibility = 'hidden'; [legL, legR].forEach(e => { e.style.visibility = ''; }); })); }); K.at(1.5, () => fall(head, 6, 1.1)); K.at(1.95, () => { [armL, armR].forEach(e => { e.style.visibility = ''; }); K.fx('clank', .4, 1.5); A.al = 70; A.ar = -70; R.bump(.14); });
        // stiff steps, and the others copy him
        const POSE = [[-90, 0, 14, -10], [0, 90, -10, 14], [90, 90, 12, -6], [-90, -90, -6, 12]]; const beat = i => { const p = POSE[i % 4], d = i % 2 ? 1 : -1; if (live) { A.al = p[0]; A.ar = p[1]; A.ll = p[2]; A.lr = p[3]; R.r = d * 5; R.x += (i % 8 < 4 ? 1 : -1) * u * .42; } A.hr = -d * 6; [pop, ding].forEach(a => { a.idle = false; a.r = d * 9; a.lift = i % 2 ? u * .16 : 0; }); K.fx('hop', .14, d > 0 ? .7 : .85); };
        K.at(2.3, () => { live = true; K.fx('robot'); K.say(R.at(.95, .74), 'BEEP! BOP!', 1.5, .75); }); for (let i = 0; i < 9; i++) K.at(2.4 + i * .34, () => beat(i));
        K.at(5.45, () => { live = false; A.al = A.ar = A.ll = A.lr = 0; R.r = 0; K.fx('whirl', .3, 1.3); K.tween(1, (e, v) => { A.hx = Math.cos(e * TAU * 4); A.hr = Math.sin(v * 50) * 5; }, () => { A.hx = 1; }, 'in'); });
        K.at(6.5, () => { K.fx('boing', .34); coil.style.visibility = ''; K.title('Beep…?'); K.tween(.28, e => { A.hy = -1.05 * e; A.spring = e; }, () => K.tween(2.6, (e, v) => { const q = Math.exp(-v * 3.2); A.hy = -1.05 - .42 * Math.sin(v * 46) * q; A.spring = -A.hy / 1.05; A.hr = Math.sin(v * 24) * 18 * q; }, null, 'lin'), 'out'); const p = R.at(0, .55); K.bits(p.x, p.y, 7, { kind: 'puff', far: 1.4, s: .8, ms: 1000, fall: -.6 }); K.bits(p.x, p.y, 6, { cols: ['#C5CCD6', RED], far: 2.4, s: .3 }); [pop, ding].forEach(a => { a.idle = true; a.r = 0; a.lift = 0; a.hop(.7, .4); }); K.at(.4, () => K.fx('ooh', .28)); });
      }
    },
    /* Not a card: the end of a round without a bomb. */
    curtain: {
      sign: '', say: 'Well done!', bg: PINK, floor: YEL,
      play(K) { const { u, F, mid } = K, C = trio(K, [.24, .5, .76], 3.3), all = [C.go, C.ding, C.pop]; K.fx('open'); all.forEach((a, i) => { a.y = -u; a.to({ y: F }, .32 + i * .12, 'in', () => { a.bump(.26); K.fx('place'); }); }); K.at(.8, () => { K.fx('ooh'); all.forEach((a, i) => K.at(i * .1, () => a.hop(1, .42, () => a.to({ r: [12, -12, 12][i] }, .2, 'out', () => K.at(.5, () => a.to({ r: 0 }, .2)))))); K.bits(mid, F - u * 2, 12, { kind: 'star', far: 5, s: .6, ms: 1000 }); }); K.at(1, K.end); }
    }
  };
  /** A whirlwind: white with black lines that run round. */
  function twister(u) { const n = 7, l = Array.from({ length: n }, (_, i) => { const w = 60 + 128 * Math.pow(1 - i / (n - 1), 1.25), y = 40 + i * 62; return '<ellipse cx="' + (200 + Math.sin(i * 1.7) * 9) + '" cy="' + y + '" rx="' + w.toFixed(0) + '" ry="' + (w * .23).toFixed(0) + '" pathLength="100" style="--n:' + i + '"/>'; }).reverse(), e = h('div', { class: 'mg-twist' }); e.innerHTML = '<svg viewBox="0 0 400 460"><path d="M12 40C10 120 150 300 142 412Q200 438 262 412C250 300 392 120 388 40Q200 -4 12 40Z" fill="#fff" stroke="#000" stroke-width="13" stroke-linejoin="round"/>' + l.join('') + '</svg>'; return e; }

  /* pictures that must be there before a card opens */
  const PICS = { camera: ['camera', 'lens', 'tripod'], bomb: ['bomb', 'spark', 'boom'], freeze: ['ice', 'flake', 'puddle'], jump: ['climb/spring', 'hole'], spin: ['turn'], clap: ['hand', 'fly'], whisper: ['zzz', 'climb/moon'], shout: ['megaphone', 'glasses'], robot: ['robot-head', 'robot-body', 'robot-arm', 'robot-leg', 'climb/spring'] };
  const WEBP = { camera: ['monkey', 'ghost', 'ufo', 'gran-yes'], bomb: ['puff', 'puff-blow'], freeze: ['puff', 'puff-blow', 'monkey', 'cast/sun'], whisper: ['cast/cloud'], shout: ['gran', 'gran-yes'] }, kept = {};
  /** Load the pictures of these cards (and keep them, so nothing blinks). */
  const ready = kinds => kinds.concat('any').forEach(k => { (PICS[k] || (k === 'any' ? ['race/dust'] : [])).map(n => 'pics/pdg/' + (n.includes('/') ? n : 'magic/' + n) + '.svg').concat((WEBP[k] || (k === 'any' ? ['pop', 'ding', 'go', 'star'] : [])).map(n => 'pics/pdg/' + n + '.webp')).forEach(f => { if (!kept[f]) { kept[f] = new Image(); kept[f].src = f; } }); });
  return { stage, ready, MOMENTS, svg, next, PHOTOS, BOMBS };
})();

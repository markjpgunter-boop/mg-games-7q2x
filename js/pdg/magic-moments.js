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
     K.wear(somebody, drawing, height, x, y) = a hat, glasses ... K.words = the last words, newest first; K.coming = the word after this card; K.face(word) = its card.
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
    const K = { el, tag, W, H, u, t: 0, F: H - Math.max(u * 2.5, o.u * 2.4), mid: W / 2, fx: S.fx, friends: o.friends || [], words: o.words || [], coming: o.coming || null, face }; let timers = [], tweens = [], eachs = [], cast = [], act = null;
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
    /** Something he wears: the middle of it stays at the same place of his picture (fx, fy = parts of his height, from his feet), whatever he does. .off() = he loses it. */
    K.wear = (A, e, size, fx, fy, set) => { const P = K.who(e, size, Object.assign({ idle: false, z: A.z + 1 }, set)), R = Math.PI / 180, on = () => { if (P.gone || A.gone) return; const a = A.rr * R, x = fx * A.h, y = (.5 - fy) * A.h, X = (x * Math.cos(a) - y * Math.sin(a)) * A.sx * A.face, Y = (x * Math.sin(a) + y * Math.cos(a) - A.h / 2) * A.sy, r = A.r * R, t = (A.r + A.rr * A.face) * R, k = P.h * A.sy / 2; Object.assign(P, { face: A.face, sx: A.sx, sy: A.sy, r: t / R, x: A.x + X * Math.cos(r) - Y * Math.sin(r) - Math.sin(t) * k, y: A.y - A.lift + X * Math.sin(r) + Y * Math.cos(r) + Math.cos(t) * k }); }; P.off = K.each(on); on(); return P; };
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
      sign: 'zzz', say: 'Whisper the next word!', voice: 'Whisper it!', hat: 'Shhh!', bg: SKY, floor: '#2D78F6',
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
    /* Go shouts into a cave. Smaller and smaller Gos shout back. And then somebody else does. */
    echo: {
      sign: 'echo', say: 'Make an echo!', voice: 'Loud, soft, whisper!', hat: 'Hello…', bg: '#D9C8FF', floor: GRN,
      play(K) {
        K.end(); const { u, W, F } = K, cx = W - u * 4.3, cave = K.who(svg('cave'), 6.1, { x: cx, y: F + u * .55, z: 1, idle: false }), pop = K.who('pop', 2.5, { x: -u * 4 }), go = K.who('go!', 3, { x: -u * 2, z: 5 }), deep = [], eyes = K.who(h('div', { class: 'mg-eyes' }, h('i'), h('i')), .8, { x: cx + u * .1, y: F - u * 1.9, z: 2, sy: .02, idle: false }); eyes.el.style.visibility = 'hidden';
        K.fx('run'); go.run(u * 4.6, .55); K.at(.12, () => pop.run(u * 1.7, .5)); const wave = (x, y, k, d) => { const w = K.who(h('i', { class: 'mg-wave' }), 1.7 * k, { x, y, sx: .5, sy: .5, face: d, z: 5, idle: false }); w.to({ x: x + d * u * 3, sx: 1.3, sy: 1.3, y: y + u * .4 }, .4, 'out', w.bye); };
        K.at(.8, () => { K.fx('breath', .26, 1.5); go.to({ r: -12, sx: 1.08, sy: 1.08 }, .35, 'io'); });
        K.at(1.25, () => { go.to({ r: 9, sx: 1, sy: 1 }, .1, 'out'); K.fx('quack', .5); K.shake(.9); K.say(go, 'HELLO!', .95, 1.2); wave(go.x + u * 1.6, F - u * .9, 1.2, 1); K.at(.12, () => wave(go.x + u * 1.6, F - u * .9, 1.2, 1)); K.at(.4, () => go.to({ r: 0 }, .2)); });
        [[-.95, .25, 1.9, 'Hello!', .72, .26, 1.2], [.75, -.35, 1.25, 'hello!', .5, .13, 1.45], [-.1, -.95, .75, 'hello…', .36, .06, 1.7]].forEach(([dx, dy, s, t, big, loud, fast], i) => K.at(2.35 + i * .95, () => { const g = K.who('go!', s, { x: cx + dx * u, y: F + dy * u, sx: .05, sy: .05, face: -1, z: 4 - i }); deep.push(g); g.to({ sx: 1, sy: 1 }, .16, 'back', () => g.hop(.3 * s / 2, .24)); K.fx('quack', loud, fast); K.say({ x: g.x - u * .1, y: g.y - s * u - u * .1 }, t, .85, big); [go, pop].forEach(a => a.to({ r: 7 }, .2)); }));
        // two eyes in the dark
        K.at(5.5, () => { eyes.el.style.visibility = ''; eyes.to({ sy: 1 }, .12, 'out'); K.fx('hmm', .24, .7); K.at(.55, () => eyes.to({ sy: .06 }, .07, 'lin', () => eyes.to({ sy: 1 }, .1))); K.at(.35, () => deep.forEach(g => { g.face = 1; g.bump(.1); })); });
        K.at(6.75, () => {
          eyes.bye(); const gh = K.who('ghost', 4.4, { x: cx, y: F + u * .3, sx: .3, sy: .3, z: 6 }); gh.to({ sx: 1, sy: 1 }, .18, 'back'); K.fx('ghost', .4, .8); K.fx('boom', .3, 1.2); K.shake(2.2); K.flash('#fff'); const big = K.add(h('div', { class: 'mg-hello', style: 'left:' + px(u * .7) + ';top:' + px(F - u * 4.3) + ';font-size:' + px(Math.min(u * 1.9, (W - u * 8.8) / 4.9)) }, 'HELLO!!!'), 8);
          deep.forEach((g, i) => g.to({ x: -u * 3, y: -u * (1 + i), rr: -900 }, .7, 'out', g.bye)); K.fx('fall', .2, 1.5); pop.to({ r: -14 }, .1); const p = pop.at(0, .84); go.face = -1; go.to({ x: p.x, y: p.y, rr: -360, r: 0 }, .5, 'lin', () => { go.rr = 0; K.fx('boing', .3); pop.bump(.2); K.tween(1, (e, v) => { pop.r = Math.sin(v * 44) * 3; go.r = Math.sin(v * 44 + 1) * 5; }, () => { pop.r = go.r = 0; go.face = 1; }, 'lin'); }, 1.4);
          K.at(1.35, () => big.remove()); K.at(1.7, () => { K.fx('ooh', .2); gh.to({ sx: .5, sy: .5 }, .3, 'io', () => { K.say({ x: gh.x - u * .4, y: gh.y - u * 2.5 }, 'hello…', 2.6, .42); K.fx('quack', .05, 1.9); K.tween(1.6, (e, v) => { gh.r = Math.sin(v * 16) * 9 * (1 - v); }, null, 'lin'); }); });
        });
      }
    },
    /* Pop grows up to the ceiling and shouts. Then the air comes out, and he is as small as a dot. */
    giant: {
      sign: 'grow', say: 'Giant! Then mouse!', voice: 'Giant! Then mouse!', hat: 'BIG!', bg: '#FFC2BB', floor: VIO,
      play(K) {
        K.end(); const { u, W, F, mid } = K, pop = K.who('pop', 2.4, { x: mid, idle: false }), go = K.who('go!', 2.5, { x: mid - u * 2.8 }), ding = K.who('ding', 2.4, { x: mid + u * 2.8 }), top = (F - u * .15) / (2.4 * u * .87); [go, ding, pop].forEach((a, i) => { a.y = -u; a.to({ y: F }, .32 + i * .07, 'in', () => { a.bump(.24); K.fx('place'); }); });
        [.25, .52, .78, 1].forEach((v, i) => K.at(.75 + i * .5, () => { if (i === 1) K.title(''); const s = lerp(1, top, v), d = lerp(2.8, W / 2 / u - 1.7, v) * u; K.fx('inflate', .26, 1.2 - i * .16); pop.to({ sx: s * (i === 3 ? 1.12 : 1), sy: s }, .24, 'back', () => { K.fx('thump', .3 + i * .06, .9 - i * .14); K.shake(.5 + i * .5); [go, ding].forEach(a => a.hop(.4 + i * .25, .26)); }); [[go, -1], [ding, 1]].forEach(([a, k]) => a.to({ x: mid + k * d }, .24)); }));
        K.at(2.95, () => { K.fx('burp', .5, .5); K.fx('boom', .22, .8); K.shake(2.6); const s = pop.sx; K.tween(.95, (e, v) => { pop.sx = s * (1 + .05 * Math.sin(v * 60)); }, null, 'lin'); const big = K.add(h('div', { class: 'mg-hello', style: 'left:0;right:0;text-align:center;top:' + px(F - u * .2) + ';font-size:' + px(u * 2.5) }, 'HELLO!'), 8); K.at(1.05, () => big.remove()); [[go, -1], [ding, 1]].forEach(([a, k]) => { a.to({ x: a.x + k * u * .5, r: k * 24 }, .15, 'out', () => K.tween(.75, (e, v) => { a.r = k * (24 + Math.sin(v * 50) * 5); }, () => a.to({ r: 0, x: a.x - k * u * .5 }, .2), 'lin')); }); });
        // the air comes out
        K.at(4.2, () => {
          K.fx('pfft', .46); const s = pop.sy; let k = 0; K.title(MOMENTS.giant.say); pop.z = 6; K.tween(1.5, (e, v) => { const q = lerp(s, .15, Math.pow(v, .8)); pop.sx = pop.sy = q; pop.x = mid + Math.sin(v * 15) * W * .33 * (1 - v * v); pop.y = F - Math.abs(Math.sin(v * 11)) * u * 3.6 * (1 - v * v); pop.rr = v * 1440; if (v > k * .09) { k++; const p = pop.at(0, .3); K.bits(p.x, p.y, 2, { kind: 'puff', far: .7, s: .5, ms: 500, fall: 0 }); } }, () => { Object.assign(pop, { sx: .17, sy: .17, x: mid, y: F, rr: 0 }); K.fx('hop', .2, 1.7); K.tween(.3, (e, v) => { pop.lift = Math.sin(v * Math.PI) * u * .5; }); }, 'lin');
        });
        K.at(6, () => { [go, ding].forEach((a, i) => { const k = i ? 1 : -1; a.run(mid + k * u * 2.7, .45, () => { a.face = i ? 1 : 1; a.to({ r: -k * 11 }, .2); K.fx('hmm', .24, 1 + i * .2); }); }); K.at(.6, () => K.say(go, '?', .8, .9)); });
        K.at(7, () => {   // what is that? the magnifying glass
          const L = K.who(h('div', { class: 'mg-loupe' }, h('i', null, S.img('pop')), svg('loupe')), 5.2, { x: mid + u * 1.5, y: F + u * 9, z: 8, r: 14, idle: false }); K.fx('swish', .26); L.to({ x: mid, y: F - u * .25 + u * 5.2 * .672, r: 0 }, .4, 'back'); const peep = () => { K.fx('squeak', .44); pop.bump(.2); L.bump(.04); K.say({ x: mid + u * 1.5, y: F - u * 1.5 }, 'hello!', 1.1, .42); [go, ding].forEach(a => a.hop(.25, .22)); }; K.at(.65, peep); K.at(2.1, peep); K.at(3.4, () => { L.to({ y: F + u * 9, r: 14 }, .35, 'in', L.bye); K.at(.4, () => { K.fx('pop', .4); K.bits(mid, F - u, 8, { kind: 'star', far: 2, s: .45 }); pop.to({ sx: 1, sy: 1 }, .2, 'back', () => pop.bump(.2)); [go, ding].forEach(a => a.to({ r: 0, x: a === go ? mid - u * 3.4 : mid + u * 3.4 }, .15)); }); });
        });
      }
    },
    /* Go is the fastest. Then everything goes into slow motion, only the turtle does not. */
    slow: {
      sign: 'race/turtle', say: 'Slow motion!', voice: 'Say it slowly!', hat: 'Sloooow…', bg: '#A9CBFF', floor: GRN,
      play(K) {
        K.end(); const { u, W, F } = K, end = W - u * 5.4, flag = K.who(svg('flag'), 3.6, { x: end + u * .55, y: F + u * .3, z: 2, idle: false }), feet = [svg('foot'), svg('foot')], T = K.who(h('div', { class: 'mg-turtle' }, feet, svg('race/turtle')), 2.05, { x: u * 2.4, y: F + u * 1.85, z: 8, idle: false }), go = K.who('go!', 3, { x: u * 2.2, z: 4 }), veil = h('i', { class: 'mg-veil' }); K.el.insertBefore(veil, K.tag); let slow = 1, ph = 0, on = false, crawl = 0, say = null, letters = 0;
        K.each((t, dt) => { feet.forEach((f, i) => { f.style.transform = 'rotate(' + Math.sin(t * 9 * (crawl ? 1 : 0) + i * Math.PI) * 24 + 'deg)'; }); if (crawl) { T.x += crawl * dt; T.r = Math.sin(t * 9) * 1.6; } if (on) { ph += 27 * dt * slow; go.x += u * 11 * dt * slow; go.leg = (1 - Math.cos(ph)) / 2; const up = Math.abs(Math.sin(ph / 2)); go.lift = up * u * (slow < 1 ? 1.5 : .25); go.r = 6 + Math.sin(ph) * (slow < 1 ? 9 : 3); } });
        K.at(.35, () => { K.fx('whistle', .3); K.at(.35, () => { on = true; crawl = (end - u * 1.2 - T.x) / 5.6; K.fx('run', .36); K.bits(go.x - u, F, 6, { kind: 'puff', far: 1, dx: -1, s: .7, ms: 500, fall: 0, z: 3 }); }); });
        K.at(1.1, () => { slow = .045; K.el.classList.add('slo'); K.fx('slow', .5); K.fx('clop', .22); go.idle = false; K.at(.4, () => K.bits(go.x + u * .3, F - u * 3.4, 5, { kind: 'drop', far: 1.6, dx: -1, s: .34, ms: 3200, fall: 2.4 })); });
        K.at(3, () => { K.fx('clop', .26); say = K.say({ x: go.x + u * .4, y: F - u * 4 }, 'N', 0, .85); const t0 = say.firstChild; const more = () => { if (++letters > 6) return; t0.data = 'N' + 'o'.repeat(letters) + (letters > 5 ? '!' : ''); K.fx('hop', .14, 1.1 - letters * .1); K.at(.36, more); }; K.at(.36, more); });
        K.at(4.6, () => { K.fx('clop', .26); K.say({ x: T.x + u * 1.7, y: T.y - u * 1.9 }, 'Hi!', .9, .6); });
        K.at(6.3, () => { crawl = 0; T.r = 0; if (say) say.remove(); K.fx('tada', .36); K.title('The turtle wins!'); T.hop(.7, .4, () => T.hop(.5, .32)); K.bits(end, F - u * 2.4, 12, { kind: 'star', far: 3.4, s: .55, ms: 1000 }); flag.bump(.08); });
        K.at(7.5, () => {   // and at last Go is fast again. Too fast.
          slow = 1; K.el.classList.remove('slo'); K.fx('skid', .34); T.to({ x: end - u * 3.4 }, .3); on = false; go.running = true; go.lift = 0; go.r = 14; go.to({ x: end + u * .2 }, .3, 'in', () => { go.running = false; K.fx('boing', .4); K.shake(1.6); K.tween(1.1, (e, v) => { flag.r = Math.sin(v * 34) * 15 * (1 - v); }, () => { flag.r = 0; }, 'lin'); go.r = 0; go.leg = 0; go.flat(-1, .4, 1, () => { K.fx('thump'); K.dizzy(go, 2.4); }); });
        });
      }
    },
    /* Ding holds up a picture, and the friends squeeze together until they are that picture. Without a word. */
    act: {
      sign: 'lips', say: 'Be it! No talking!', voice: 'Be it! No talking!', hat: 'Shhh!', bg: '#FFD0E6', floor: SKY,
      play(K) {
        K.end(); const { u, W, F, mid } = K, cx = Math.max(mid + u * 1.4, W * .6), S2 = SHAPES[next('act', Object.keys(SHAPES))], ding = K.who('ding', 2.4, { x: -u * 2 }), card = K.who(h('div', { class: 'mg-pic' }, svg(S2.pic)), 2.5, { z: 5, idle: false }); let held = true; K.each(t => { if (held) { card.x = ding.x; card.y = F - ding.lift - ding.h * .92; card.r = Math.sin(t * 4) * 4; } }); ding.run(u * 2.3, .55, () => { ding.face = 1; ding.hop(.35, .28); K.fx('pop', .3); });
        const l = S2.who.map(([n, s, x, y, r], i) => ({ s, x: cx + x * u, y: F - y * u, r: r || 0, A: K.who('cast/' + n, s, { x: W + u * (1.6 + i * 1.5), idle: false, z: S2.z ? S2.z(i) : 4 }) }));
        K.at(.75, () => { K.fx('run', .3); l.forEach((m, i) => m.A.run(cx + (i - (l.length - 1) / 2) * Math.min(2.3, 8 / l.length) * u, .55 + i * .05, () => { m.A.idle = true; })); }); const props = (S2.wear || []);
        // one after another they jump into place
        const t0 = 1.75; l.forEach((m, i) => K.at(t0 + i * .2, () => { const A = m.A; A.idle = false; K.fx('hop', .2, .8 + i * .1); A.to({ x: m.x, y: m.y, rr: m.r }, .36, 'lin', () => { A.bump(.16); K.fx('place'); }, 1.1); })); const t1 = t0 + l.length * .2 + .45; let worn = [];
        K.at(t1, () => { if (S2.back) { const [n, s, x, y] = S2.back, b = K.who(svg(n), s, { x: cx + x * u, y: F - y * u, sy: .02, z: 2, idle: false }); b.to({ sy: 1 }, .2, 'back'); worn.push(b); } worn = worn.concat(props.map(([i, n, s, x, y]) => { const P = K.wear(l[i].A, svg(n), s, x, y); return P; })); K.fx('clamp', .3); K.at(.25, () => { K.fx('chime', .4); K.bits(cx, F - u * 2.6, 12, { kind: 'star', far: 4.2, s: .55, ms: 950 }); ding.hop(.6, .34); }); });
        if (S2.live) K.at(t1 + .5, () => { const s = K.t, off = K.each(t => { if (t - s > 2.3) return off(); l.forEach((m, i) => S2.live(m, i, t - s, u)); }); });
        K.at(t1 + 3, () => K.tween(.7, (e, v) => { l.forEach((m, i) => { m.A.r = Math.sin(v * 26 + i) * 5 * v; }); }, () => {   // too heavy!
          K.fx('fall', .24, 1.5); worn.forEach((p, i) => { if (p.off) p.off(); p.to({ y: F + u * .5, x: p.x + (i % 2 ? 1 : -1) * u * 1.8, r: (i % 2 ? 1 : -1) * 80 }, .5, 'in', () => p.to({ sx: .02, sy: .02 }, .3, 'in', p.bye)); });
          l.forEach((m, i) => { const A = m.A, d = i % 2 ? 1 : -1; A.rr = 0; K.at(i * .07, () => { A.x = lerp(A.x, cx + (i - (l.length - 1) / 2) * Math.min(3, 8 / l.length) * u, .8); A.flat(d, .4, .5, () => { K.fx('thump', .24, 1 + i * .06); if (i < 2) K.dizzy(A, 1.8); }); }); });
          K.at(.75, () => K.say(l[0].A.at(.2, .4), 'Ouch!', .8, .7)); K.at(1.4, () => { K.say(ding.at(.8, .72), 'Shhh!', 1.5, .8); ding.bump(.12); K.fx('hmm', .22, 1.3); }); K.at(2.6, () => l.forEach((m, i) => K.at(i * .08, () => { m.A.up(m.A.x, .24); m.A.idle = true; })));
        }));
      }
    },
    /* Everything runs backwards, and Pop spits the last cards out again. */
    rewind: {
      sign: 'rewind', say: 'Rewind!', bg: '#FFE27A', floor: PINK,
      play(K) {
        const { u, W, H, F } = K, L = K.words.slice(0, 3), n = L.length, left = u * 4, w = Math.min(u * 4, (W - left - u * .6) / Math.max(1, n) - u * .3), hh = Math.min(w / .84, F - u * 2.9) / u, go = K.who('go!', 2.8, { x: W + u * 2, face: 1, z: 6 }), pop = K.who('pop', 3.1, { x: u * 2.05, sx: 1.25, sy: 1.08, z: 5 }), ding = K.who('ding', 2.4, { x: W * .7, r: 90, idle: false }); ding.x = W * .66; ding.y = F - ding.h * .3;
        if (n > 1) K.title('Rewind! The last ' + n + ' words, backwards!'); const strip = K.add(h('i', { class: 'mg-tape' }), 8), sign = K.who(svg('rewind'), 2.6, { x: W * .5, y: F - u * 2, z: 7, idle: false }); K.el.classList.add('rew'); K.fx('rewind', .42);
        // Go runs backwards, Ding falls up
        go.running = true; go.to({ x: -u * 3 }, 1.05, 'lin', go.bye); K.at(.3, () => ding.to({ r: 0, x: W * .72, y: F }, .25, 'out', () => { K.tween(.45, (e, v) => { ding.lift = Math.sin(v * Math.PI / 2) * u * 9; ding.rr = -v * 360; }, ding.bye, 'lin'); })); K.each(t => { if (!sign.gone) sign.sx = sign.sy = 1 + .09 * Math.sin(t * 16); });
        K.at(1.05, () => { K.el.classList.remove('rew'); strip.remove(); sign.to({ sx: .02, sy: .02 }, .15, 'in', sign.bye); });
        const cards = L.map((c, i) => { const f = K.face(c), e = h('div', { class: 'mg-flip', style: '--c:' + c.col }, h('b', null, i + 1), f), A = K.who(e, hh, { x: pop.x, y: F - u, sx: .05, sy: .05, z: 4, idle: false }); A.e = e; fitFace(f); A.el.style.visibility = 'hidden'; return A; }), span = n * w + (n - 1) * u * .3, x0 = left + (W - u * .4 - left - span) / 2 + w / 2;
        cards.forEach((A, i) => K.at(1.15 + i * .55, () => { pop.to({ sx: .92, sy: 1.16 }, .08, 'out', () => pop.to({ sx: 1.25 - .08 * (i + 1), sy: 1.08 - .03 * (i + 1) }, .2, 'back')); K.fx('burp', .3, 1.25 - i * .12); A.el.style.visibility = ''; const m = pop.at(.1, .45); Object.assign(A, { x: m.x, y: m.y + u * .1, rr: 540 }); A.z = 6; A.to({ x: x0 + i * (w + u * .3), y: F + u * .1, sx: 1, sy: 1, rr: 0, r: [-2, 1.5, -1][i] }, .5, 'out', () => { A.z = 4; A.bump(.08); K.fx('place'); }); }));
        // the class says a word, and the teacher turns the card round
        const show = i => K.ready('Show ' + (i + 1) + '!', () => { const A = cards[i]; K.fx('flip', .4); A.to({ sx: .02 }, .12, 'in', () => { A.e.classList.add('on'); A.to({ sx: 1.06, sy: 1.06 }, .14, 'out', () => A.to({ sx: 1, sy: 1 }, .12)); K.fx('note', .3, 1 + i * .15); }); pop.hop(.35, .26); if (i < n - 1) show(i + 1); else K.at(.4, () => { K.fx('chime', .36); K.bits(W * .58, F - u * 2, 12, { kind: 'star', far: 5, s: .5, ms: 950, z: 3 }); pop.hop(.8, .4); K.end(); }); });
        K.at(1.35 + n * .55, () => { if (n) show(0); else K.end(); });
      }
    },
    /* The friends do the wave. And then a real one comes. */
    wave: {
      sign: 'surge', say: 'Do the wave!', voice: 'Do the wave!', hat: 'Up!', bg: '#BFE0FF', floor: YEL,
      play(K) {
        K.end(); const { u, W, F, H } = K, n = clamp(Math.floor((W - u * .8) / (u * 1.72)), 6, 10), names = [...new Set(K.friends.concat(shuffle(['eek', 'teehee', 'tada'])))].slice(0, n), sw = 11.5, sh = 7.65, base = H + u * .3; shuffle(S.CAST.slice()).forEach(x => { if (names.length < n && !names.includes(x)) names.push(x); }); shuffle(names);
        const l = names.map((x, i) => K.who('cast/' + x, Math.min(2.3, 2 / (PDG_WIDE[x] || 1)), { x: W / n * (i + .5), y: -u, z: 3 })); l.forEach((A, i) => A.to({ y: F }, .3 + (i * 37 % 5) * .05, 'in', () => { A.bump(.22); if (i % 3 === 0) K.fx('place'); }));
        const up = (list, high, t) => list.forEach((A, i) => K.at(t + i * .13, () => { K.fx('hop', .2, .75 + i * .09); K.tween(.44, (e, v) => { const s = Math.sin(v * Math.PI); A.lift = s * high * u; A.sy = 1 + .22 * s; A.sx = 1 - .1 * s; }, () => { A.lift = 0; A.sx = A.sy = 1; A.bump(.14); }, 'lin'); }));
        up(l, 1.3, .85); up(l.slice().reverse(), 1.9, 2.5);
        K.at(4.25, () => { K.fx('boom', .16, .6); K.shake(.7); l.forEach(A => { A.face = -1; A.to({ r: -6 }, .2); }); K.say(l[1], '?!', .8, .9); });
        K.at(4.75, () => {
          const sea = K.who(svg('sea'), sh, { x: -u * 6.5, y: base, z: 5, idle: false }), surf = K.who(svg('surf'), .8, { z: 6, idle: false }), go = K.who('go!', 2.7, { z: 7 }), cool = K.wear(go, svg('climb/shades'), .52, .05, .655), TOP = [[-.5, .08], [-.44, .16], [-.34, .3], [-.24, .5], [-.13, .7], [0, .83], [.14, .87], [.25, .82], [.32, .7], [.36, .3], [.44, .17], [.5, .08]], high = q => { for (let i = 1; i < TOP.length; i++) if (q <= TOP[i][0]) { const [a, b] = TOP[i - 1], [c, d] = TOP[i]; return lerp(b, d, (q - a) / (c - a)); } return 0; };
          K.fx('wave', .55); K.at(.5, () => K.shake(1)); const wet = new Set(), gone = () => { off(); [sea, surf, go, cool].forEach(a => a.bye()); }; sea.to({ x: W + u * 8 }, 2.9, 'lin', () => { gone(); after(); });
          const off = K.each(t => {
            const X = sea.x - u * .9, Y = base - .765 * sh * u; surf.x = X; surf.y = Y + u * .55 + Math.sin(t * 9) * u * .08; surf.r = -24 + Math.sin(t * 9) * 5; go.x = X; go.y = surf.y - u * .42; go.r = -10 + Math.sin(t * 9) * 9; go.leg = .35 + .25 * Math.sin(t * 9);
            l.forEach((A, i) => { const q = (A.x - sea.x) / (sw * u); if (q < -.5 || q > .5) { if (q < -.5 && !wet.has(i)) { wet.add(i); A.y = F; A.r = 0; A.rr = 0; A.bump(.3); K.fx('hop', .14, .7); K.bits(A.x, F - u * 1.4, 5, { kind: 'drop', far: 1.7, s: .26 }); } return; } A.y = Math.min(F, base - high(q) * sh * u + A.h * .34); A.rr = clamp((F - A.y) / u * 14, 0, 62) * (i % 2 ? 1 : -1) * (q > .3 ? -.4 : 1); });
          });
        });
        const after = () => { K.fx('splash', .4); const fish = K.who(svg('race/fish'), 1, { x: l[2].x, y: -u, r: 90, z: 6, idle: false }), A = l[2]; K.fx('fall', .2, 1.6); fish.to({ y: A.y - A.h * .98 + u * .1 }, .5, 'in', () => { K.fx('slide', .2, 1.5); A.bump(.3); let k = 0; K.tween(2.2, (e, v) => { fish.sx = 1 + .1 * Math.sin(v * 60); fish.r = 90 + Math.sin(v * 40) * 26; fish.x = A.x; fish.y = A.y - A.lift - A.h * .98 + u * .1; }, () => fish.to({ x: A.x + u * 3, y: H + u, r: 400 }, .5, 'lin', fish.bye, 1.6), 'lin'); }); l.forEach((B, i) => { B.face = 1; K.at(.3 + i * .05, () => { K.tween(.5, (e, v) => { B.r = Math.sin(v * 45) * 9 * (1 - v); }, () => { B.r = 0; }, 'lin'); K.bits(B.x, B.y - u * 1.3, 4, { kind: 'drop', far: 1.8, s: .22 }); }); }); up(l, 1.3, 1.1); };
      }
    },
    /* The class is the teacher. Ding has the glasses and the hat, and he gets everything wrong. */
    teacher: {
      sign: 'board', say: 'Tell your teacher what to do!', bg: '#FFE8A3', floor: ORG,
      play(K) {
        const { u, W, F, mid } = K, words = ['Jump', 'Spin', 'Dance', 'Sleep', 'Fly', 'Swim'], bx = Math.max(u * 3.9, W * .27), B = K.who(h('div', { class: 'mg-board' }, svg('board'), h('div', null, words.map(w => h('b', null, w + '!')))), 5, { x: bx, y: F + u * .15, z: 1, idle: false }), rows = [...B.el.querySelectorAll('b')], home = Math.max(mid + u * .9, bx + u * 4.7), ding = K.who('ding', 3, { x: W + u * 2, idle: false }), specs = K.wear(ding, svg('glasses'), .62, -.045, .675, { z: 6 }), cap = K.wear(ding, svg('cap'), 1.05, -.07, 1.0, { z: 6 }), go = K.who('go!', 1.95, { x: -u * 2, y: F + u * 2.15, z: 8 }), pop = K.who('pop', 1.9, { x: -u * 4, y: F + u * 2.15, z: 8 }); let mode = 0, turn = 0;
        B.y = -u; B.to({ y: F + u * .15 }, .4, 'in', () => { B.bump(.1); K.fx('thump', .3); K.shake(.6); }); K.fx('run', .24); ding.run(home, .6, () => { ding.face = 1; ding.bump(.15); K.fx('ding', .24); }); K.at(.2, () => { go.run(bx + u * .9, .6); pop.run(bx - u * 1.9, .7); });
        const rest = cb => { Object.assign(ding, { rr: 0, sx: 1, sy: 1, lift: 0, z: 3 }); ding.face = 1; ding.to({ r: 0, x: home, y: F }, .25, 'back', () => { ding.bump(.12); K.at(.5, cb); }); }, shake = (s, k, cb) => K.tween(s, (e, v) => { ding.r = Math.sin(v * 9 * s * 3) * k; }, cb, 'lin');
        const DO = {
          Jump: cb => { ding.to({ sy: .8, sx: 1.12 }, .25, 'io', () => { K.fx('zip', .3); ding.to({ sy: 1.1, sx: .94, y: u * 1.4 }, .3, 'out', () => { K.fx('bonk', .4); K.shake(1); ding.to({ rr: 180, y: F + u * .85, sx: 1, sy: 1 }, .4, 'in', () => { K.fx('thump'); K.shake(1); K.bits(ding.x, F, 6, { kind: 'puff', far: 1.6, s: .7, ms: 600, fall: 0 }); shake(1.1, 10, () => { K.fx('pop', .4); ding.to({ rr: 360, y: F }, .35, 'lin', () => rest(cb), 1.2); }); }); }); }); },
          Spin: cb => { K.fx('whirl', .34, 1.1); K.tween(1.5, (e, v) => { const s = Math.cos(e * TAU * 5); ding.sx = Math.sign(s || 1) * Math.max(.1, Math.abs(s)); ding.x = home + Math.sin(v * 6) * u * .9; }, () => { ding.sx = 1; K.dizzy(ding, 1.7); K.tween(.9, (e, v) => { ding.r = Math.sin(v * 12) * 16; }, () => ding.flat(-1, .25, 0, () => { K.fx('thump'); K.at(.7, () => rest(cb)); }), 'lin'); }); },
          Dance: cb => { [0, 1, 2, 3, 4, 5].forEach(i => K.at(i * .24, () => { K.fx('hop', .18, i % 2 ? 1.2 : .9); ding.to({ r: i % 2 ? 16 : -16, x: home + (i % 2 ? .4 : -.4) * u }, .14, 'back'); ding.face = i % 4 < 2 ? 1 : -1; })); K.at(1.5, () => { K.fx('skid', .28); ding.to({ x: home - u * .4 }, .15); ding.flat(-1, .32, .8, () => { K.fx('thump'); K.shake(.7); K.dizzy(ding, .9); K.at(.9, () => rest(cb)); }); }); },
          Sleep: cb => { ding.flat(1, .3, 0, () => { K.fx('thump', .3); K.fx('snore', .4); const z = K.who(svg('zzz'), 1.5, { x: ding.x + u * 1.2, y: F - u * 1.6, sx: .2, sy: .2, z: 6, idle: false }); z.to({ x: ding.x + u * 2.2, y: F - u * 3, sx: 1, sy: 1, r: 12 }, 1.3, 'out', z.bye); K.at(1.5, () => { K.say(pop, 'Wake up!', .9, .75); pop.hop(.5, .3); K.at(.35, () => { K.fx('ding', .34); ding.to({ r: 0, y: F }, .15, 'out', () => { ding.hop(1.1, .4, () => rest(cb)); }); }); }); }); },
          Fly: cb => { K.tween(.7, (e, v) => { ding.r = Math.sin(v * 40) * 9; ding.lift = Math.abs(Math.sin(v * 20)) * u * .35; }, () => { ding.lift = 0; K.fx('flap', .34); ding.to({ r: 75, x: home + u * .4, y: F - u * 2.6 }, .35, 'out', () => K.at(.3, () => { K.fx('fall', .26, 1.4); K.say({ x: ding.x + u * .4, y: ding.y - u * 1.4 }, 'Uh-oh!', .5, .6); K.at(.4, () => ding.to({ r: 90, y: F - ding.h * .3 }, .2, 'in', () => { K.fx('splat', .3); K.shake(1.2); ding.bump(.3); K.bits(ding.x + u, F, 6, { kind: 'puff', far: 1.6, s: .7, ms: 600, fall: 0 }); K.at(.7, () => rest(cb)); })); })); }, 'lin'); },
          Swim: cb => { ding.flat(1, .3, .3, () => { K.fx('splash', .24); const x = ding.x; K.tween(1.8, (e, v) => { ding.x = x + Math.sin(v * TAU) * u * 1.3; ding.r = 90 + Math.sin(v * 34) * 9; ding.lift = Math.abs(Math.sin(v * 17)) * u * .22; }, () => { ding.lift = 0; rest(cb); }, 'lin'); [0, 1, 2, 3].forEach(i => K.at(.2 + i * .4, () => { K.fx('hop', .14, 1.3); K.bits(ding.x + u, F, 5, { kind: 'drop', far: 1.4, s: .28 }); })); }); }
        };
        const order = shuffle(words.slice()), go1 = () => { if (mode) return bow(); const w = order[turn++ % words.length], who = turn % 2 ? go : pop; rows.forEach(r => r.classList.toggle('on', r.textContent === w + '!')); K.say({ x: who.x, y: who.y - who.h - u * .02 }, w + '!', 1, .85); who.hop(.4, .3); K.fx('hop', .16, 1.3); K.at(.75, () => DO[w](go1)); };
        const bow = () => { rows.forEach(r => r.classList.remove('on')); ding.face = -1; ding.to({ r: -34 }, .3, 'io', () => { K.fx('zip', .2); [specs, cap].forEach((p, i) => { p.off(); p.to({ y: F + u * .1, x: ding.x - u * (2.3 + i * .9), rr: -360 }, .4, 'in', () => { p.rr = 0; p.r = i ? 0 : 8; K.fx('place'); }); }); K.at(.6, () => ding.to({ r: 0 }, .25, 'back', () => { ding.hop(.6, .36); })); }); };
        K.at(1.35, () => { go1(); K.ready('Well done!', () => { mode = 1; K.title('Thank you, teacher!'); K.fx('clap', .4); [.18, .36, .54].forEach(t => K.at(t, () => K.fx('clap', .36, 1.1))); [go, pop].forEach(a => a.hop(.9, .4, () => a.hop(.9, .4))); K.bits(home, F - u * 2.6, 12, { kind: 'star', far: 4.4, s: .55, ms: 950 }); K.end(); }); });
      }
    },
    /* The monkey runs off with the next card. Behind the hedge you only see a bit of it. */
    thief: {
      sign: 'mask', say: 'Stop! My card!', bg: '#BFE8FF', floor: '#FFD9A8',
      play(K) {
        const { u, W, H, F, mid } = K, C = K.coming, s = 4.2, front = C && K.face(C, true), sheet = h('div', { class: 'mg-flip', style: '--c:' + VIO }, h('b', null, '?'), front), card = K.who(sheet, s, { x: mid, y: -u, z: 5, idle: false }), M = K.who('monkey!', 2.9, { x: -u * 3, z: 6 }), mask = K.wear(M, svg('mask'), .5, .085, .672, { z: 7 }), go = K.who('go!', 2.8, { x: mid - u * 4, z: 4 }), hk = 620 / 2600, hh = Math.max((W + u * 2.5) * hk, u * 4.6), top = H - hh + u * .75, hedge = K.who(svg('hedge'), hh / u, { x: mid, y: H + hh, z: 8, idle: false }); if (C) fitFace(front); let held = false, level = 0, mode = 0, gen = 0;
        K.each(t => { if (held) { card.x = M.x + M.face * u * .15; card.y = M.y - M.lift - M.h * .9; card.r = Math.sin(t * 22) * 7; } });
        // he takes it and runs, there and back
        K.fx('fall', .2, 1.4); card.to({ y: F + u * .3 }, .4, 'in', () => { card.bump(.14); K.fx('place'); }); K.at(.75, () => { K.fx('monkey', .34); M.run(mid - u * .3, .5, () => { held = true; card.sx = card.sy = .72; go.hop(.7, .3); K.say(go, 'Stop!', .8, .95); K.fx('run', .3); M.run(W + u * 4, .5, () => { M.x = W + u * 5; K.at(.35, () => { K.fx('run', .3); M.run(-u * 5, .75); K.at(.3, () => go.run(-u * 4, .75)); }); }); K.at(.2, () => go.run(W + u * 3, .55)); }); });
        K.at(3.1, () => { K.fx('lift', .3); if (C) sheet.classList.add('on'); hedge.to({ y: H + u * .75 }, .4, 'back', () => { K.fx('thump', .2); }); K.title(C ? 'What is it?' : 'Where is he?'); });
        /* he looks out and shows a bit of the card, here and there. More! = a little more of it. */
        const SPOT = [.24, .5, .77], SHOW = [.3, .5, .74], STAY = [1.5, 1.9, 2.6], flip = C && C.pic; let last = -1;
        const peek = () => {
          if (mode) return; const my = ++gen, k = card.h / u; let i; do i = Math.floor(Math.random() * 3); while (i === last); last = i; const x = W * SPOT[i], side = i === 2 ? -1 : i ? any([-1, 1]) : 1, f = SHOW[level]; held = false; Object.assign(card, { x, y: H + s * u, sx: 1, sy: 1, r: 0, rr: (flip && Math.random() < .3 ? 180 : 0) + any([-9, 7, 11]), z: 6 }); M.running = false; Object.assign(M, { x: x + side * u * 3, y: H + u * 3, face: -side, r: 0, rr: 0, lift: 0, leg: 0, z: 7 }); mask.z = 7;
          K.fx('hop', .2, 1 + level * .15); hedge.bump(.02); K.bits(x, top + u * .4, 5, { cols: [GRN, '#2F8F3C'], far: 1.8, s: .3, z: 9 }); card.to({ y: top + (1 - f) * s * u + u * .3 }, .22, 'back'); K.at(.15, () => { if (my === gen) M.to({ y: top + u * 1.55 }, .2, 'back'); }); K.at(.7, () => { if (my === gen && Math.random() < .5) K.fx('monkey', .14, 1.15); });
          K.at(STAY[level], () => { if (my !== gen) return; [card, M].forEach(a => a.to({ y: H + u * 5 }, .18, 'in')); K.fx('swish', .12); K.at(.45, () => { if (my === gen) peek(); }); });
        };
        const tap = () => { if (level < 2) { level++; gen++; [card, M].forEach(a => a.to({ y: H + u * 5 }, .12, 'in')); K.at(.2, peek); ask(); } else grab(); }, ask = () => K.ready(level < 2 ? 'More!' : 'Catch him!', tap);
        const grab = () => {
          mode = 1; gen++; const x = card.x; Object.assign(go, { x: -u * 2, y: F, z: 9 }); K.fx('run', .36); go.run(Math.max(u * 2, x - u * 3.4), .4, () => { K.fx('zip', .34); go.to({ x, y: top + u * .6, rr: 360 }, .38, 'lin', () => {
            go.rr = 0; go.z = 6; go.y = H + u * 3; [card, M].forEach(a => a.to({ y: H + u * 5 }, .1, 'in')); K.fx('bang', .26); K.shake(1.4); hedge.bump(.06); K.bits(x, top, 12, { cols: [GRN, '#2F8F3C', RED, YEL], far: 3, dy: -1.6, s: .34, z: 9 }); [0, .16, .32, .48].forEach((t, i) => K.at(t, () => { K.fx(i % 2 ? 'thump' : 'bonk', .24, 1 + i * .1); hedge.bump(.035); K.bits(x + (i % 2 ? 1 : -1) * u, top + u * .2, 4, { kind: 'puff', far: 1.4, s: .8, ms: 500, fall: -.4, z: 9 }); }));
            K.at(.62, () => {   // out he flies, and here is the card
              K.fx('monkey', .4, 1.2); M.z = 9; mask.z = 10; Object.assign(M, { x, y: top + u * 2, rr: 0 }); M.to({ x: x < mid ? W + u * 3 : -u * 3, y: -u * 2, rr: 1080 }, .8, 'lin', null, 1); card.z = 9; Object.assign(card, { y: H + u * 3, r: 0, rr: 0 }); K.fx('swish'); K.at(.15, () => { card.to({ x: mid, y: F + u * 1.35, sx: 1.42, sy: 1.42, rr: 360 }, .5, 'back', () => { card.rr = 0; K.fx('chime', .4); K.title('Got it!'); K.bits(mid, F - u * 1.6, 12, { kind: 'star', far: 5.2, s: .6, ms: 950, z: 8 }); K.end(); Object.assign(go, { x: mid - u * 5.2 }); go.to({ y: top + u * 1.9 }, .25, 'back', () => go.bump(.1)); }); });
            });
          }, 1.3); });
        };
        K.at(3.6, () => { ask(); peek(); });
      }
    },
    /* Not a card: the end of a round without a bomb. */
    curtain: {
      sign: '', say: 'Well done!', bg: PINK, floor: YEL,
      play(K) { const { u, F, mid } = K, C = trio(K, [.24, .5, .76], 3.3), all = [C.go, C.ding, C.pop]; K.fx('open'); all.forEach((a, i) => { a.y = -u; a.to({ y: F }, .32 + i * .12, 'in', () => { a.bump(.26); K.fx('place'); }); }); K.at(.8, () => { K.fx('ooh'); all.forEach((a, i) => K.at(i * .1, () => a.hop(1, .42, () => a.to({ r: [12, -12, 12][i] }, .2, 'out', () => K.at(.5, () => a.to({ r: 0 }, .2)))))); K.bits(mid, F - u * 2, 12, { kind: 'star', far: 5, s: .6, ms: 1000 }); }); K.at(1, K.end); }
    }
  };
  /* Be it! What the friends make. who: [name, height, x, how high above the floor, turned]; wear: [which friend, drawing, height, x, y on his picture]; back = a drawing behind them. */
  const SHAPES = {
    snowman: { pic: 'race/snowman', who: [['three', 2.3, 0, -.1], ['red', 1.95, 0, 1.75], ['cyclops', 1.5, 0, 3.3]], wear: [[2, 'top-hat', .95, 0, 1.12], [2, 'carrot', .42, .3, .5]], z: i => 6 - i },
    flower: { pic: 'flower', who: [['sun', 1.9, 0, 2.45], ...['eek', 'teehee', 'cloud', 'red', 'blob', 'shaggy'].map((n, i) => { const a = (i * 60 - 60) * Math.PI / 180, s = n === 'cloud' ? 1.2 : 1.45; return [n, s, Math.sin(a) * 1.5, 3.4 + Math.cos(a) * 1.42 - s / 2, i * 60 - 60]; })], back: ['stem', 3.1, 0, -.3], z: i => i ? 4 : 5, live: (m, i, t, u) => { m.A.r = Math.sin(t * 5) * 3; } },
    bug: { pic: 'bug', who: [['red', 2, 3.1, 0], ['three', 1.65, 1.35, 0], ['cloud', 1.6, -.4, 0], ['potato', 1.6, -2.1, 0], ['blob', 1.9, -3.7, 0]], wear: [[0, 'feelers', .95, 0, 1.13]], z: i => 6 - i, live: (m, i, t, u) => { m.A.lift = Math.max(0, Math.sin(t * 7 + i * 1.5)) * u * .5; m.A.x = m.x + Math.sin(t * 1.4) * u * .8; } }
  };
  /** The front of a word card: its picture and its word. (Word only, or no picture: the word.) */
  function face(w, noWord) { const p = w.pic; return h('div', { class: 'mg-front' + (p ? '' : ' solo'), style: '--c:' + w.col }, p && pic(w.it, 'mg-fp'), (!p || !noWord) && h('span', null, w.text)); }
  /** Its word as big as it can be (when the card is on the stage). */
  function fitFace(e) { const s = e.querySelector('span'); if (!s) return; const W = e.clientWidth, H = e.clientHeight, solo = e.classList.contains('solo'); let f = H * (solo ? .3 : .15); s.style.fontSize = px(f); for (let i = 0; i < 40 && (s.scrollWidth > W * .92 || s.offsetWidth > W * .92 || s.offsetHeight > H * (solo ? .82 : .27)); i++) s.style.fontSize = px(f *= .93); }
  /** A whirlwind: white with black lines that run round. */
  function twister(u) { const n = 7, l = Array.from({ length: n }, (_, i) => { const w = 60 + 128 * Math.pow(1 - i / (n - 1), 1.25), y = 40 + i * 62; return '<ellipse cx="' + (200 + Math.sin(i * 1.7) * 9) + '" cy="' + y + '" rx="' + w.toFixed(0) + '" ry="' + (w * .23).toFixed(0) + '" pathLength="100" style="--n:' + i + '"/>'; }).reverse(), e = h('div', { class: 'mg-twist' }); e.innerHTML = '<svg viewBox="0 0 400 460"><path d="M12 40C10 120 150 300 142 412Q200 438 262 412C250 300 392 120 388 40Q200 -4 12 40Z" fill="#fff" stroke="#000" stroke-width="13" stroke-linejoin="round"/>' + l.join('') + '</svg>'; return e; }

  /* pictures that must be there before a card opens */
  const PICS = { camera: ['camera', 'lens', 'tripod'], bomb: ['bomb', 'spark', 'boom'], freeze: ['ice', 'flake', 'puddle'], jump: ['climb/spring', 'hole'], spin: ['turn'], clap: ['hand', 'fly'], whisper: ['zzz', 'climb/moon'], shout: ['megaphone', 'glasses'], robot: ['robot-head', 'robot-body', 'robot-arm', 'robot-leg', 'climb/spring'],
    echo: ['echo', 'cave'], giant: ['grow', 'loupe'], slow: ['race/turtle', 'foot', 'flag'], act: ['lips', 'race/snowman', 'top-hat', 'carrot', 'flower', 'stem', 'bug', 'feelers'], rewind: ['rewind'], wave: ['surge', 'sea', 'surf', 'climb/shades', 'race/fish'], teacher: ['board', 'glasses', 'cap', 'zzz'], thief: ['mask', 'hedge'] };
  const WEBP = { camera: ['monkey', 'ghost', 'ufo', 'gran-yes'], bomb: ['puff', 'puff-blow'], freeze: ['puff', 'puff-blow', 'monkey', 'cast/sun'], whisper: ['cast/cloud'], shout: ['gran', 'gran-yes'], echo: ['ghost'], act: ['three', 'red', 'cyclops', 'sun', 'eek', 'teehee', 'cloud', 'blob', 'shaggy', 'potato'].map(n => 'cast/' + n), wave: ['cast/eek', 'cast/teehee', 'cast/tada'], thief: ['monkey'] }, kept = {};
  /** Load the pictures of these cards (and keep them, so nothing blinks). */
  const ready = kinds => kinds.concat('any').forEach(k => { (PICS[k] || (k === 'any' ? ['race/dust'] : [])).map(n => 'pics/pdg/' + (n.includes('/') ? n : 'magic/' + n) + '.svg').concat((WEBP[k] || (k === 'any' ? ['pop', 'ding', 'go', 'star'] : [])).map(n => 'pics/pdg/' + n + '.webp')).forEach(f => { if (!kept[f]) { kept[f] = new Image(); kept[f].src = f; } }); });
  return { stage, ready, MOMENTS, svg, next, PHOTOS, BOMBS, SHAPES };
})();

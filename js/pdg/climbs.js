'use strict';
/* ===================== THE MONKEY AND THE BELL TOWER in Presentation (25 Dec 2026; Mark, after the rocket: "upgrade them both too") =====================
   Two more tall windows, next to the rocket (flight.js). In all three the world moves, so one right answer always goes the same long way (STEP), and
   there is somebody new at every stop.
   monkey: he swings on his vine, lets go, flies up and catches the next one. Halfway two somersaults. At the top hangs a giant bunch of bananas: they rain down.
   tower:  Go runs up two flights of stairs to the next floor; the stairs behind him get their colour, and somebody pops up in the window. Halfway a spring
           throws him up. At the top he jumps against Ding, who hangs there as the bell.
   PdgClimbs.monkey(fx) and PdgClimbs.tower(fx) = { el, layout(box), begin(total), go(known, half), back(known), frame(dt) }, the same as PdgFlight.
   In the world 0 = the ground and up is minus. Everything is in units (u). Drawings: tools/draw_climb.py. */
const PdgClimbs = (() => {
  const S = PdgShow, px = v => v.toFixed(1) + 'px', STEP = 2.9, soft = p => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p, RAD = Math.PI / 180;
  const svg = (n, cls) => h('img', { src: 'pics/pdg/climb/' + n + '.svg', class: cls || '', alt: '', draggable: 'false' }), race = n => h('img', { src: 'pics/pdg/race/' + n + '.svg', alt: '', draggable: 'false' });

  /** The window: far = the picture far away (a tile that moves at the share `slow` of the world), world = all the rest, cam = how far the world is pushed down. */
  function room(cls, w, colour, slow) {
    const far = h('div', { class: 'pf-far' }), world = h('div', { class: 'pf-world' }), top = h('div', { class: 'pf-rain' }), view = h('div', { class: 'pf-view' }, far, world, top), R = { el: h('div', { class: 'pf-win pdg-w pdg-w' + w + ' ' + cls, style: '--c:' + colour }, view), world, top, u: 70, W: 200, H: 500, cam: 0, tile: 6, key: '', near: [] };
    R.box = (b, n) => { const key = [b.x, b.y, b.w, b.h, b.u, n].map(Math.round).join(); if (key === R.key) return false; Object.assign(R, { key, u: b.u, W: b.w, H: b.h }); Object.assign(R.el.style, { left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h) }); far.style.height = px(b.h + b.u * R.tile); far.style.backgroundSize = px(b.u * R.tile); return true; };
    /** Put a picture in the world: w units wide, its middle at x, its top at y (pixels). */
    R.at = (e, wide, x, y) => { e.style.width = px(wide * R.u); e.style.left = px(x - wide * R.u / 2); e.style.top = px(y); };
    R.look = (want, dt, rate) => { R.cam = dt ? R.cam + (want - R.cam) * (1 - Math.exp(-dt * rate)) : want; world.style.transform = 'translate3d(0,' + px(R.cam) + ',0)'; const t = R.u * R.tile; far.style.transform = 'translate3d(0,' + px((((R.cam * slow) % t) + t) % t - t) + ',0)'; R.near.forEach(x => { const on = x.y + R.cam > -R.u * 3.4 && x.y + R.cam < R.H + R.u * 3.4; if (on !== x.on) { x.on = on; x.el.style.visibility = on ? '' : 'hidden'; } }); };   // what can't be seen isn't drawn
    R.puff = (x, y, k, dx) => { const e = race('dust'); e.className = 'pf-dust'; e.style.cssText = 'left:' + px(x) + ';top:' + px(y) + ';width:' + px(R.u * k); world.append(e); if (e.animate) e.animate([{ transform: 'translate(-50%,-60%) scale(.3)' }, { transform: 'translate(calc(-50% + ' + px(dx * R.u) + '),-90%) scale(1)', offset: .6 }, { transform: 'translate(calc(-50% + ' + px(dx * R.u * 1.3) + '),-110%) scale(.05)' }], { duration: 460, easing: 'ease-out' }); setTimeout(() => e.remove(), 460); };
    /** Things fall from the sky: names = pictures of climb/, k = how big. */
    R.rain = (names, many, k) => { for (let i = 0; i < many; i++) { const e = names[i % names.length](), x = R.W * (.04 + .92 * ((i * 7 % many) / Math.max(1, many - 1))), a = i * 97 % 360; e.style.cssText = 'left:' + px(x - R.u * .3) + ';top:' + px(-R.u * .9) + ';width:' + px(R.u * k * (.85 + i % 3 * .15)); top.append(e); if (e.animate) e.animate([{ transform: 'translateY(0) rotate(' + a + 'deg)', easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: 'translateY(' + px(R.H + R.u * 2) + ') rotate(' + (a + (i % 2 ? 420 : -420)) + 'deg)' }], { duration: 1050, delay: i * 95, fill: 'both' }); } };
    return R;
  }
  /** Somebody at a stop: hi() = he sees them coming. */
  const guest = (cls, w, pic, d) => ({ w, el: h('div', { class: cls, style: '--d:' + -(d * 53 % 20) / 10 + 's' }, h('div', null, pic)) });

  /* ==================== the monkey ==================== */
  function monkey(fx) {
    const VINE = 1.45, TALL = 1.62, R = room('pj', 6, '#5BC763', .45), A = S.go('monkey');   // VINE = from the branch to his hands
    const WHO = () => [...shuffle([['toucan', 1.35], ['sloth', 1.4], ['snake', 1.45], ['nest', 1.45], ['owl', 1.15]]).map(([n, w]) => [w, () => svg(n)]), ...shuffle([[1.25, () => S.img('frog')], [1.5, () => race('turtle')], [1.45, () => race('pig')], ...['bean', 'worm', 'sun', 'kidney', 'red', 'cyclops', 'shaggy'].map(n => [1.25, () => S.img('cast/' + n)])])];
    const sky = h('div', { class: 'pj-sky' }), canopy = svg('canopy', 'pf-abs'), floor = svg('jungle-floor', 'pf-abs'), trunk = h('div', { class: 'pj-trunk' }), crown = svg('palm', 'pf-abs pj-crown'), bunch = h('div', { class: 'pj-bunch' }, svg('bananas')), clouds = [svg('cloud', 'pf-abs pj-cloud'), svg('cloud', 'pf-abs pj-cloud')];
    let n = 1, k = 0, want = 0, half = 0, stops = [], mode = 'hang', t = 0, t2 = 0, amp = 0, amp2 = 0, phi = 0, from = null, to = null, dir = 1, fast = 1, spin = 0, dur = .4, face = 1, hand = { x: 0, y: 0 }, look = 0, shown = false; const side = i => i % 2 ? 1 : -1;
    const ax = i => i >= n ? R.W / 2 : R.W / 2 + side(i) * Math.min(R.W * .215, R.u * .98), ay = i => -(i * STEP + VINE + TALL + .3) * R.u;   // where vine i is tied to its branch
    const hang = (i, a) => ({ x: ax(i) + Math.sin(a * RAD) * VINE * R.u, y: ay(i) + Math.cos(a * RAD) * VINE * R.u });
    const eye = i => i <= 0 ? R.H - R.u * 1.05 : i >= n ? R.u * 1.75 - ay(n) : R.H - R.u * 1.75 + (i * STEP + .3) * R.u;   // where the window looks at stop i
    const turn = (i, a) => { const e = i >= n ? bunch : stops[i] && stops[i].vine; if (e) e.style.transform = 'rotate(' + (-a).toFixed(1) + 'deg)'; };
    const inside = (i, a) => i < n && Math.sign(a) === side(i) ? a * .3 : a;   // less far on the side where the window ends
    /** The monkey hangs by his hands at p; a = which way his feet swing (degrees). mid = he turns round his middle instead (somersaults). */
    function pose(p, a, leg, mid) {
      const hh = TALL * R.u, s = Math.sin(a * RAD), q = Math.cos(a * RAD), up = hh * .07; hand = p;
      if (mid) A.pose({ x: p.x + s * hh / 2, y: p.y - up + hh / 2 + q * hh / 2, h: hh, face }, -a * face * (face < 0 ? -1 : 1), leg); else A.pose({ x: p.x + s * (hh - up), y: p.y + q * (hh - up), h: hh, face }, -a, leg);
    }
    function layout(b) {
      if (!R.box(b, n)) return; const { u, W, H } = R, tw = .82, edge = -Math.max(.9, (n - 1.25) * STEP + 1.6) * u;
      Object.assign(sky.style, { top: px(ay(n) - H * 1.2), height: px(edge - ay(n) + H * 1.2) }); R.at(canopy, W / u * 1.1, W / 2, edge - W * .2); R.at(floor, Math.max(W / u * 1.04, 3.2), W / 2, -Math.max(W * 1.04, 3.2 * u) * .128); clouds.forEach((e, i) => R.at(e, 1.25, i ? W * .84 : W * .1, ay(n) - u * (i ? 1.15 : -.5)));
      Object.assign(trunk.style, { width: px(tw * u), left: px(W / 2 - tw * u / 2), top: px(ay(n)), height: px(-ay(n) + u * .1), backgroundSize: px(tw * u) }); R.at(crown, Math.min(W / u * 1.12, 3.9), W / 2, ay(n) - Math.min(W * 1.12, 3.9 * u) * .3); R.at(bunch, 1.75, W / 2, ay(n) - u * .12);
      stops.forEach((q, i) => {
        const bw = W / 2 * 1.04, x = ax(i), s = side(i); q.branch.style.width = px(bw); q.branch.style.left = px(W / 2 - (s < 0 ? bw : 0)); q.branch.style.top = px(ay(i) - bw * .205); R.at(q.vine, (VINE + .55) * 120 / 700, x, ay(i) - u * .06); R.near.push({ el: q.branch, y: ay(i) }, { el: q.vine, y: ay(i) });
        if (q.who) { q.who.el.style.width = px(q.who.w * u); q.who.el.style.left = px(clamp(W / 2 + s * Math.min(W * .28, u * 1.12) - q.who.w * u / 2, u * .06, W - q.who.w * u - u * .06)); q.who.el.style.bottom = px(-ay(i) + bw * .035); R.near.push({ el: q.who.el, y: ay(i) }); }
      });
      mode = 'hang'; t = 0; amp = 0; want = k; pose(hang(k, 0), 0, 0); look = eye(k); R.look(look); guests();
    }
    function begin(total) {
      n = Math.max(1, total); k = want = 0; R.key = ''; mode = 'hang'; t = 0; amp = 0; shown = false; let who = []; R.near = [];
      stops = Array.from({ length: n }, (_, i) => { if (!who.length) who = WHO(); const w = i < n - 1 ? who.shift() : null; return { branch: svg('branch', 'pf-abs' + (i % 2 ? '' : ' pf-flip')), vine: svg('vine', 'pf-abs pj-vine'), who: w && guest('pj-who', w[0], w[1](), i) }; });   // who sits on branch i is next to him at stop i + 1
      R.world.replaceChildren(sky, ...clouds, canopy, ...stops.map(q => q.branch), trunk, crown, floor, bunch, ...stops.map(q => q.vine), ...stops.filter(q => q.who).map(q => q.who.el), A.el); R.top.replaceChildren();
    }
    const guests = () => stops.forEach((q, i) => { if (q.who) q.who.el.classList.toggle('hi', mode === 'hang' && i === k - 1); });
    function go(i, isHalf) { want = i; if (isHalf) half = i; if (mode === 'hang') wind(); }
    function wind() { mode = 'wind'; t2 = 0; from = phi; dir = Math.sign(ax(k + 1) - ax(k)) || 1; fast = want - k > 1 ? 1.5 : 1; guests(); }
    function back(i) { want = i; const far = Math.abs(k - i); k = i; mode = 'fly'; t2 = 0; from = Object.assign({ a: phi }, hand); dir = Math.sign(ax(i) - hand.x) || 1; amp2 = dir * 14; to = Object.assign({ a: inside(i, amp2) }, hang(i, inside(i, amp2))); dur = Math.min(1.2, .36 + far * .05); spin = far > 1 ? -720 : 0; half = 0; fast = 1; look = eye(i); shown = false; R.top.replaceChildren(); guests(); stops.forEach((q, j) => turn(j, 0)); turn(n, 0); }
    function rain() {
      shown = true; fx('monkey', .36); R.rain([() => svg('banana')], 16, .6);
    }
    function frame(dt) {
      t += dt; t2 += dt * fast; const { u } = R;
      if (mode === 'hang') { const w = Math.min(1, t); phi = inside(k, 6 * Math.sin(t * 1.75) * w + amp * Math.exp(-t * 1.9) * Math.cos(t * 4.7)); turn(k, phi); pose(hang(k, phi), phi * 1.3, .32 + .3 * Math.sin(t * 2.6)); }
      else if (mode === 'wind') { const p = Math.min(1, t2 / .2); phi = mix(from, inside(k, -dir * 34), soft(p)); turn(k, phi); pose(hang(k, phi), phi * 1.35, .2 + .5 * p); if (p >= 1) { mode = 'swing'; t2 = 0; fx('swish', .2); } }
      else if (mode === 'swing') {
        const p = Math.min(1, t2 / .25); phi = mix(inside(k, -dir * 34), dir * 48, p * p * (2.2 - 1.2 * p)); turn(k, phi); pose(hang(k, phi), phi * 1.25, .7 * (1 - p) + .1);
        if (p >= 1) { mode = 'fly'; t2 = 0; from = Object.assign({ a: phi * 1.25 }, hand); k++; amp2 = dir * (k >= n ? 12 : 34); const g = inside(k, amp2); to = Object.assign({ a: g }, hang(k, g)); spin = k === half ? dir * 720 : 0; dur = spin ? .72 : .4; look = eye(k); fx(spin ? 'boing' : 'zip', .2); t = 0; amp = phi; }
      } else {   // through the air
        const p = Math.min(1, t2 / dur), e = 1 - (1 - p) * (1 - p), g = Object.assign({}, { x: mix(from.x, to.x, p), y: mix(from.y, to.y, e) - Math.sin(p * Math.PI) * u * (spin ? .85 : .4) }); pose(g, mix(from.a, to.a * 1.2, soft(p)) + spin * soft(p), .35 + .65 * Math.sin(p * Math.PI), !!spin); turn(k, to.a * soft(clamp((p - .5) * 2, 0, 1)));
        if (k > 0 && k <= n && stops[k - 1] && spin >= 0) turn(k - 1, amp * Math.exp(-t * 1.5) * Math.cos(t * 4.4));   // the vine he let go
        if (p >= 1) { if (k > 0) turn(k - 1, 0); mode = 'hang'; t = 0; amp = amp2; phi = to.a; fx('bounce', .2); if (want > k) wind(); else { guests(); if (k >= n && !shown) rain(); } }
      }
      if (mode === 'fly' && spin < 0 && !(k === half && k > 0)) R.look(look - (hand.y - to.y), dt, 60); else R.look(look, dt, 5.2);   // a long fall: the window goes with him
    }
    A.el.classList.add('pj-me'); return { el: R.el, layout, begin, go, back, frame };
  }

  /* ==================== the bell tower ==================== */
  function tower(fx) {
    const TALL = 1.6, LAND = .98, R = room('pt', 3, '#FF9130', 1), A = S.go(); A.tilt = .45; A.jog = true;   // LAND = how wide a landing is
    /* Who looks out of the windows: [1 = only the top half, picture]. The funny ones come first. */
    const WHO = () => { const p = (n, b) => [b || 0, () => S.img(n)], a = (n, b) => [b || 0, () => race(n)], d = n => [0, () => svg(n)]; return [...shuffle([p('gran', 1), p('ghost'), a('pig'), d('sloth'), p('monkey', 1), d('owl')]), ...shuffle([p('frog'), p('ufo'), a('octopus'), a('snowman', 1), d('toucan'), d('nest'), ...['bean', 'worm', 'sun', 'kidney', 'red', 'cyclops', 'shaggy', 'teeth', 'lolly'].map(x => p('cast/' + x))])]; };
    const sky = h('div', { class: 'pj-sky' }), clouds = [svg('cloud', 'pf-abs pj-cloud'), svg('cloud', 'pf-abs pj-cloud')], ground = svg('lobby', 'pf-abs'), door = svg('door', 'pf-abs'), roof = svg('roof', 'pf-abs'), posts = [h('i', { class: 'pt-post' }), h('i', { class: 'pt-post' })], ding = h('div', { class: 'pt-ding' }, h('i'), S.img('ding')), coil = svg('spring', 'pf-abs pt-spring'), slab = h('i', { class: 'pt-slab' });
    let n = 1, k = 0, want = 0, half = 0, floors = [], busy = false, fall = false;
    const L = () => R.u * LAND * .62, Q = () => R.W - R.u * LAND * .62, y = i => -i * STEP * R.u, at = (x, yy) => ({ x, y: yy, h: TALL * R.u }), rest = i => at(L(), y(i)), eye = i => R.H - R.u * (i <= 0 ? 1.05 : i >= n ? 1.6 : 2.05);
    /** One flight of stairs with the landing at its top, as one shape. a = where it starts, up to the other side. */
    function flight(i, left) {
      const { u, W } = R, x0 = left ? LAND * u : W - LAND * u, x1 = left ? W - LAND * u : LAND * u, end = left ? W + u * .3 : -u * .3, y0 = (left ? STEP : STEP / 2) * u, rise = STEP / 2 * u, m = 6, th = u * .3; let d = 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1);
      for (let j = 0; j < m; j++) { const a = x0 + (x1 - x0) * j / m, b = x0 + (x1 - x0) * (j + 1) / m, top = y0 - rise * (j + 1) / m, w = ((i * 7 + j * 5) % 5 - 2) * u * .008; d += 'L' + (a + w).toFixed(1) + ' ' + (top - w).toFixed(1) + 'L' + b.toFixed(1) + ' ' + (top + w).toFixed(1); }
      const yt = y0 - rise; d += 'L' + end.toFixed(1) + ' ' + (yt - u * .015).toFixed(1) + 'L' + end.toFixed(1) + ' ' + (yt + th).toFixed(1) + 'L' + (x1 + (x1 - x0) * .02).toFixed(1) + ' ' + (yt + th * 1.05).toFixed(1) + 'L' + (x0 + (x1 - x0) * .02).toFixed(1) + ' ' + (y0 + th * .9).toFixed(1) + 'Z';
      return '<g class="pf-step" style="--c:' + S.COLS[(i * 2 + (left ? 0 : 1)) % 6] + '"><path d="' + d + '" fill="#fff"/><path class="pf-col" transform="translate(' + (u * .05).toFixed(1) + ' ' + (u * .045).toFixed(1) + ')" d="' + d + '"/><path d="' + d + '" fill="none" stroke="#000" stroke-width="' + (u * .1).toFixed(1) + '" stroke-linejoin="round"/></g>';
    }
    function layout(b) {
      if (!R.box(b, n)) return; const { u, W, H } = R; R.near = [];
      floors.forEach((f, i) => { const hh = STEP * u + u * .5; f.stairs.innerHTML = '<svg viewBox="0 0 ' + W.toFixed(1) + ' ' + hh.toFixed(1) + '">' + flight(i, true) + flight(i, false) + '</svg>'; Object.assign(f.stairs.style, { top: px(y(i + 1)), width: px(W), height: px(hh) }); f.steps = [...f.stairs.querySelectorAll('.pf-step')]; R.near.push({ el: f.stairs, y: y(i + 1) }); if (f.who) { const w = Math.min(1.36, W / u * .44); R.at(f.who.el, w, W - w * u / 2 - u * .1, y(i + 1) - w * u * .42); f.who.el.style.setProperty('--w', px(w * u)); R.near.push({ el: f.who.el, y: y(i + 1) }); } });
      R.at(ground, Math.max(W / u * 1.02, 3), W / 2, -Math.max(W * 1.02, 3 * u) * .046); R.at(door, .84, W - u * .72, -u * .84 * 1.29); const top = y(n), beam = top - u * 3.15, rw = W * 1.08; Object.assign(sky.style, { top: px(top - H * 1.3), height: px(H * 1.3 + u * .15) }); R.at(roof, rw / u, W / 2, beam - rw * .425); posts.forEach((e, i) => Object.assign(e.style, { left: px(i ? W - u * .4 : -u * .02), top: px(beam - u * .1), width: px(u * .42), height: px(u * 3.25) })); clouds.forEach((e, i) => R.at(e, 1.2, i ? W * .8 : W * .3, top - u * (i ? 1.3 : 2.5)));
      Object.assign(slab.style, { left: px(LAND * u * .9), top: px(top), width: px(W), height: px(u * .3) }); const dw = Math.min(1.75, W / u * .52) * u; Object.assign(ding.style, { left: px(W * .62 - dw / 2), top: px(beam - u * .06), width: px(dw) }); coil.style.display = 'none';
      busy = fall = false; want = k; A.mode = 'home'; A.home = rest(k); A.pos = null; A.frame(0); paint(); R.look(eye(k) - y(k));
    }
    function begin(total) {
      n = Math.max(1, total); k = want = 0; half = 0; R.key = ''; busy = false; let who = [];
      floors = Array.from({ length: n }, (_, i) => { if (!who.length) who = WHO(); const w = i < n - 1 ? who.shift() : null; return { stairs: h('div', { class: 'pt-stairs' }), who: w && { el: h('div', { class: 'pt-win' }, h('span', null, h('div', { class: w[0] ? 'bust' : '', style: '--d:' + -(i * 53 % 20) / 10 + 's' }, w[1]())), svg('arch')) } }; });
      R.world.replaceChildren(sky, ...clouds, ...floors.filter(f => f.who).map(f => f.who.el), door, ground, ...floors.map(f => f.stairs), slab, ...posts, ding, roof, coil, A.el); R.top.replaceChildren(); ding.classList.remove('ring');
    }
    /** The stairs he has climbed have their colour, and the friends on the floors he has reached look out. */
    function paint() { floors.forEach((f, i) => { f.steps.forEach(e => e.classList.toggle('on', i < k)); if (f.who) f.who.el.classList.toggle('up', i + 1 <= k); }); }
    const colour = (i, j) => { const e = floors[i].steps[j]; if (e) e.classList.add('on'); };
    function go(i, isHalf) { want = i; if (isHalf) half = i; if (!busy) run(); }
    function run() {
      if (k >= want) { busy = false; return; } busy = true; const i = k, { u } = R, secs = want - k > 1 ? .27 : .4, mid = at(Q(), y(i + .5)), up = i + 1 === half; fx('run', .2); R.puff(L() - u * .2, y(i) - u * .1, .5, -.5);
      if (up) { Object.assign(coil.style, { display: '', width: px(u * .8), left: px(Q() - u * .4), top: px(y(i + .5) - u * .7) }); mid.y -= u * .5; }
      A.dash(rest(i), mid, secs, () => {
        colour(i, 0); const there = () => { colour(i, 1); k = i + 1; if (floors[i].who) floors[i].who.el.classList.add('up'); if (k >= n) return strike(); fx('bounce', .16); run(); };
        if (up) { fx('boing', .3); coil.classList.remove('go'); void coil.offsetWidth; coil.classList.add('go'); A.leap(rest(i + 1), .72, u * .9, there, -2); } else { R.puff(Q() + u * .2, y(i + .5) - u * .1, .4, .4); A.dash(mid, rest(i + 1), secs, there); }
      });
    }
    /** The top: he jumps against the bell. */
    function strike() {
      const { u, W } = R, floor = y(n); fx('zip', .22); A.leap(at(W * .62 - u * .8, floor - u * .75), .3, u * .5, () => {
        S.bell(.22); [.42, .84, 1.3].forEach((s, i) => setTimeout(() => { if (R.el.isConnected && k >= n) S.bell(.16 - i * .04); }, s * 1000)); ding.classList.remove('ring'); void ding.offsetWidth; ding.classList.add('ring');
        const w = h('b', { class: 'pt-word' }, 'Ding!'); w.style.cssText = 'left:' + px(W * .5) + ';top:' + px(eye(n) - u * 3.5); R.top.append(w); setTimeout(() => w.remove(), 1500); A.leap(rest(n), .4, u * .5, () => { busy = false; fx('bounce', .2); });
      });
    }
    function back(i) {
      const d = k - i; k = want = i; busy = true; ding.classList.remove('ring'); R.top.replaceChildren(); coil.style.display = 'none'; paint(); fall = d > 1; const done = () => { busy = fall = false; if (want > k) run(); };
      if (d === 1) { const m = at(Q(), y(i + .5)); A.dash(Object.assign({}, A.pos), m, .24, () => A.dash(m, rest(i), .24, done)); } else A.leap(rest(i), Math.min(1.3, .4 + d * .05), R.u, done, 2);
    }
    function frame(dt) { A.frame(dt); R.look(eye(busy ? Math.min(n, k + (want > k ? 1 : 0)) : k) - (k >= n && want >= n ? y(n) : A.pos.y), dt, fall ? 60 : 5.5); }
    return { el: R.el, layout, begin, go, back, frame };
  }
  return { monkey, tower, room, svg, race, guest, STEP, soft, mix, px };   // the last eight are for climbs-more.js
})();

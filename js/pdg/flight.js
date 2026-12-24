'use strict';
/* ===================== THE ROCKET in Presentation (25 Dec 2026; Mark on the first one: "It doesn't really move", "very weak") =====================
   A tall window. Go sits in a rocket on the launch pad. Every right answer = the engine fires and the rocket shoots up a long way (STEP), always
   the same distance however many words there are, because the world moves past it. At every stop there is something new: clouds and a plane first, then
   through the clouds into space: planets, a UFO, a satellite, and friends floating in bubbles. Halfway it loops the loop. The last word: it flies over
   the planet where Ding is waiting and lands next to him. Between the answers it hovers: the flame flickers, the stars go by.
   PdgFlight(fx) = { el, layout(box), begin(total), go(known, half), back(known), frame(dt) }. Drawings: tools/draw_climb.py. All sizes in units (u = the stage's --su). */
const PdgFlight = fx => {
  const STEP = 2.9, SHIP = 1.95, S = PdgShow, px = v => v.toFixed(1) + 'px', svg = (n, cls) => h('img', { src: 'pics/pdg/climb/' + n + '.svg', class: cls || '', alt: '', draggable: 'false' });
  const bubble = who => ['pf-bubble', 1.4, [S.img('cast/' + who), svg('bubble')]], one = (n, w) => ['pf-thing', w, [svg(n)]];
  /* What it flies past: [class, width in units, pictures]. No blue friends: they would get lost in the blue sky. SKY = before the clouds, SPACE = after them (shuffled, a new order every time). */
  const SKY = () => [one('cloud', 1.45), ['pf-thing', 1.55, [h('img', { src: 'pics/pdg/race/plane.svg', alt: '' })]], one('cloud', 1.3)];
  const SPACE = () => shuffle([one('moon', 1.3), one('jupiter', 1.35), one('earth', 1.3), one('satellite', 1.55), ['pf-thing', 1.6, [S.img('ufo')]], ['pf-bubble pig', 1.5, [h('img', { src: 'pics/pdg/race/pig.svg', alt: '' }), svg('bubble')]], ...shuffle(['bean', 'worm', 'hotdog', 'waver', 'red', 'lolly', 'kidney', 'cloud', 'sun', 'teeth', 'cyclops']).slice(0, 5).map(bubble)]);
  const fire = svg('fire', 'pf-fire2'), ship = h('div', { class: 'pf-ship' }, fire, svg('ship'), h('span', null, S.img('go'))), far = h('div', { class: 'pf-far' }), air = h('div', { class: 'pf-air' }), bank = svg('clouds', 'pf-bank'), land = svg('ground', 'pf-ground'), home = h('div', { class: 'pf-home' }, svg('home'), S.img('ding')), world = h('div', { class: 'pf-world' }), streaks = h('div', { class: 'pf-streaks' }, [0, 1, 2, 3, 4, 5].map(i => h('i', { style: '--n:' + i }))), smoke = h('div', { class: 'pf-smoke' });
  const view = h('div', { class: 'pf-view' }, far, world, streaks, smoke, ship), el = h('div', { class: 'pf-win pdg-w pdg-w6', style: '--c:#FF74B4' }, view);
  let u = 70, W = 200, H = 500, n = 1, things = [], cam = 0, drift = 0, t = 0, mode = 'idle', from = null, to = null, dur = 1, spin = 0, lit = false, puffT = 0, steam = 0;
  const P = { x: 0, y: 0, r: 0, sx: 1, sy: 1 };   // the rocket: x from the middle, y of its feet, turned, squashed
  const ease = p => 1 - Math.pow(1 - p, 2.7), soft = p => p * p * (3 - 2 * p), side = k => k % 2 ? 1 : -1, floor = () => H - u * 1.02;
  /** Where the rocket waits at stop k: on the pad, or beside the thing at that stop, or on Ding's planet. */
  const rest = k => k <= 0 ? { x: 0, y: floor() } : k >= n ? { x: Math.min(u * .62, W * .19), y: homeY() - u * .98 } : { x: -side(k) * Math.min(u * .52, W * .15), y: floor() - u * .35 };
  const homeY = () => H * .72;   // the middle of Ding's planet, at the end
  function layout(b) {
    const key = [b.x, b.y, b.w, b.h, b.u, n].map(Math.round).join(); if (key === st.key) return; st.key = key;   // nothing changed: don't stop a flight
    ({ u } = b); W = b.w; H = b.h; Object.assign(el.style, { left: px(b.x), top: px(b.y), width: px(W), height: px(H) }); place(); Object.assign(P, rest(st.k), { r: 0, sx: 1, sy: 1 }); cam = st.k * STEP; mode = 'idle'; draw();
  }
  const st = { k: 0 };
  /** Put everything in the world where it belongs. In the world, 0 = the ground and up is minus. */
  function place() {
    const at = (e, w, x, y) => { e.style.width = px(w * u); e.style.left = px(W / 2 + x - w * u / 2); e.style.top = px(y); };
    ship.style.width = px(SHIP * u * 420 / 640); ship.style.height = px(SHIP * u);
    const airTop = st.edge * STEP * u, bw = W * 1.08; Object.assign(air.style, { top: px(-airTop), height: px(airTop + H) }); bank.style.width = px(bw); bank.style.left = px(-W * .04); bank.style.top = px(-airTop - bw * .2);
    const gw = Math.max(W * 1.04, u * 3.3); land.style.width = px(gw); land.style.left = px((W - gw) / 2); land.style.top = px(-gw * .058);
    things.forEach((x, i) => { const k = i + 1, w = Math.min(x.w, W / u * .5), room = W / 2 - w * u / 2 - u * .08; at(x.el, w, side(k) * room, -(k * STEP + 2.95 + x.up) * u); });
    const hw = Math.min(3.05 * u, W * .96); home.style.width = px(hw); home.style.left = px((W - hw) / 2); home.style.top = px(-(n * STEP * u) + homeY() - floor() - hw * .36); far.style.height = px(H + u * 6); far.style.backgroundSize = px(u * 6);
  }
  function begin(total) {
    n = Math.max(1, total); st.k = 0; st.key = ''; cam = 0; mode = 'idle'; lit = false; const airN = n > 5 ? 2 : n > 2 ? 1 : 0, sky = SKY(); st.edge = airN ? airN + 1.2 : .55; let space = [];
    things = Array.from({ length: n - 1 }, (_, i) => { if (i >= airN && !space.length) space = SPACE(); const [cls, w, pics] = i < airN ? sky[i] : space.pop(); return { w, up: (i * 37 % 10) / 25 - .2, el: h('div', { class: cls, style: '--d:' + -(i * 53 % 20) / 10 + 's' }, h('div', null, pics)) }; });
    world.replaceChildren(air, land, ...things.map(x => x.el), home, bank); home.classList.remove('yay'); ship.classList.remove('on', 'big');
  }
  const puff = (x, y, k, dx) => {
    const e = h('img', { src: 'pics/pdg/race/dust.svg', alt: '', style: 'left:' + px(W / 2 + x) + ';top:' + px(y - floor() - cam * u) + ';width:' + px(u * k) }); smoke.append(e); if (!e.animate) return e.remove();
    e.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + px(dx * u) + '),calc(-50% + ' + px(u * .35) + ')) scale(1.1) rotate(' + dx * 60 + 'deg)', opacity: 1, offset: .7 }, { transform: 'translate(calc(-50% + ' + px(dx * u * 1.3) + '),calc(-50% + ' + px(u * .5) + ')) scale(.1)', opacity: 1 }], { duration: 620, easing: 'ease-out' }).onfinish = () => e.remove(); setTimeout(() => e.remove(), 900);
  };
  /** A right answer: off we go. half = with a loop. If the last flight isn't over yet, it simply goes on from there. */
  function go(k, half) {
    const moving = mode === 'up'; st.k = k; from = { cam, x: P.x, y: P.y, r: moving ? P.r % 360 : 0 }; to = Object.assign({ cam: k * STEP }, rest(k)); spin = half ? 360 : 0; t = moving ? .16 : 0; lit = moving; mode = k >= n ? 'land' : 'up'; dur = mode === 'land' ? 1.75 : k === 1 || half ? 1.3 : 1.05; home.classList.remove('yay'); if (moving) blast();
  }
  function blast() { lit = true; ship.classList.add('on', 'big'); fx('rocket', .2, 1); const y = P.y + u * .12; [-.75, -.35, .35, .75].forEach((d, i) => puff(P.x + d * u * .3, y, .62 + (i % 2) * .16, d)); if (st.k === 1) [-1.05, 1.05].forEach(d => puff(d * u * .45, y + u * .05, .85, d)); }
  function back(k) { st.k = k; from = { cam, x: P.x, y: P.y, r: 0 }; to = Object.assign({ cam: k * STEP }, rest(k)); t = 0; dur = Math.min(1.1, .45 + Math.abs(cam - to.cam) * .03); mode = 'back'; ship.classList.remove('big'); home.classList.remove('yay'); }
  const mix = (a, b, p) => a + (b - a) * p;
  function frame(dt) {
    t += dt; drift += dt * (st.k && mode !== 'back' ? .32 : 0); let rush = 0;
    if (mode === 'up' || mode === 'land') {
      const T = Math.min(1, t / dur), a = .15 / dur, land1 = mode === 'land';
      if (T < a) { const q = T / a; P.sx = 1 + .13 * q; P.sy = 1 - .17 * q; P.y = from.y; P.x = from.x + Math.sin(t * 90) * u * .02; }   // down …
      else {
        if (!lit) blast(); const p = (T - a) / (1 - a);   // … and up!
        if (!land1) {
          const e = ease(p), hump = Math.sin(Math.PI * Math.pow(p, .55)); cam = mix(from.cam, to.cam, e); rush = Math.max(0, 1 - p * 1.35); const sway = soft(Math.min(1, p * 1.25)), dx = to.x - from.x;
          P.x = from.x + dx * sway + (spin ? Math.sin(clamp((p - .12) / .6, 0, 1) * Math.PI * 2) * W * .12 : 0); P.y = mix(from.y, to.y, soft(p)) - hump * Math.min(u * 1.75, H * .24); P.r = from.r * (1 - sway) + clamp(dx / u, -1, 1) * 24 * Math.sin(Math.PI * Math.min(1, p * 1.25)) + spin * soft(clamp((p - .1) / .7, 0, 1)); P.sx = 1 - .09 * hump * (1 - p); P.sy = 1 + .16 * hump * (1 - p); if (p > .62) ship.classList.remove('big');
        } else {   // over Ding's planet, turn, and down onto it
          const b = .58, q = Math.min(1, p / b), d = clamp((p - b) / (1 - b), 0, 1), high = to.y - u * 1.55, out = W * .27; cam = mix(from.cam, to.cam, ease(q)); rush = Math.max(0, 1 - q * 1.3);
          P.x = d ? mix(out * .8 + to.x * .2, to.x, soft(d)) : mix(from.x, out * .8 + to.x * .2, soft(q)); P.y = d ? mix(high, to.y, d * d) : mix(from.y, high, soft(q)); P.r = d ? 14 * d - 12 * Math.sin(d * Math.PI) : 16 * Math.sin(q * Math.PI); P.sx = P.sy = 1; if (d) ship.classList.remove('big');
        }
        if (rush > .35 && (puffT -= dt) < 0) { puffT = .09; puff(P.x, P.y + u * .3, .42, (Math.random() - .5) * .8); }
      }
      if (T >= 1) { if (land1) { ship.classList.remove('on', 'big'); fx('stamp', .36); [-1, -.5, .5, 1].forEach(d => puff(P.x + d * u * .3, P.y, .55, d)); home.classList.add('yay'); } mode = 'idle'; t = 0; cam = to.cam; spin = 0; }
    } else if (mode === 'back') { const p = Math.min(1, t / dur), e = soft(p); cam = mix(from.cam, to.cam, e); P.x = mix(from.x, to.x, e); P.y = mix(from.y, to.y, e) + Math.sin(p * Math.PI) * u * .3; P.r = Math.sin(p * Math.PI * 3) * 7 * (1 - p); P.sx = P.sy = 1; if (p >= 1) { mode = 'idle'; t = 0; ship.classList.toggle('on', st.k > 0 && st.k < n); if (st.k <= 0) fx('stamp', .25); } }
    else {   // waiting: it is never quite still
      const r = rest(st.k), flying = st.k > 0 && st.k < n, w = Math.min(1, t * 1.6); P.sx = 1; P.sy = 1;
      if (flying) { P.x = r.x + Math.sin(t * 1.25) * u * .13 * w; P.y = r.y + Math.sin(t * 2.3) * u * .13 * w; P.r = Math.sin(t * 1.25 + 1) * 4.5 * w; }
      else if (st.k <= 0) { const shake = Math.max(0, Math.sin(t * 1.9)); P.x = Math.sin(t * 55) * u * .014 * shake; P.y = r.y; P.r = 0; P.sy = 1 + Math.sin(t * 38) * .008 * shake; if ((steam -= dt) < 0) { steam = 1.1; puff(-u * .42, P.y - u * .02, .36, -.55); puff(u * .42, P.y - u * .02, .36, .55); } }
      else { const j = Math.exp(-t * 6) * Math.cos(t * 24) * .13; P.x = r.x; P.y = r.y; P.r = 14; P.sx = 1 + j; P.sy = 1 - j; }
    }
    draw(rush);
  }
  function draw(rush) {
    const y = floor() + cam * u; world.style.transform = smoke.style.transform = 'translate3d(0,' + px(y) + ',0)'; const tile = u * 6; far.style.transform = 'translate3d(0,' + px(((cam * .5 + drift) * u) % tile - tile) + ',0)';
    const mid = SHIP * u * .5, a = spin ? P.r * Math.PI / 180 : 0;   // in the loop it turns round its middle, not round its feet
    ship.style.transform = 'translate(' + px(W / 2 + P.x - Math.sin(a) * mid) + ',' + px(P.y - mid * (1 - Math.cos(a))) + ') translate(-50%,-100%) rotate(' + P.r.toFixed(1) + 'deg) scale(' + P.sx.toFixed(3) + ',' + P.sy.toFixed(3) + ')';
    streaks.style.opacity = rush ? Math.min(1, rush * 1.6) : 0; streaks.classList.toggle('on', rush > 0); const c = cam; things.forEach((x, i) => { const near = Math.abs(i + 1 - c / STEP + .5) < 2.6; if (near !== x.near) { x.near = near; x.el.style.visibility = near ? '' : 'hidden'; } });
    things.forEach((x, i) => { const here = mode === 'idle' && i + 1 === st.k; if (here !== x.here) { x.here = here; x.el.classList.toggle('hi', here); } });
  }
  return { el, layout, begin, go, back, frame };
};

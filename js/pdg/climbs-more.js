'use strict';
/* ===================== FIVE MORE WINDOWS in Presentation (25 Dec 2026; Mark: "a Halloween theme and a Christmas theme … a summer theme, and anything else") =====================
   Each one goes up in its own way, so no two feel the same:
   witch   (Halloween)      she flies once right round the haunted tower, behind it and in front of it; the monsters look out of the windows. The top: a giant pumpkin and sweets.
   santa   (Christmas)      he is stuck in a very tall chimney. A friend shoots up from below and pushes him to the next stop. Halfway he sneezes (no soot on his face, ever). The top: POP, into his sleigh.
   ice     (summer)         a new scoop flies in, he jumps, SPLAT, the whole tower wobbles. Halfway a rainbow scoop. The top: a cherry.
   octopus (under the sea)  he folds his legs and shoots up like a real one. Halfway a cloud of ink. The top: out of the water, into a swimming ring.
   sheep   (New Year)       it bounces from drum to drum, up into the morning. The top: Mount Fuji and the first sun of the year.
   ride(R, D) is the engine they share. D = { build(n), place(), eye(i), secs(i, half), start(i, half), fly(i, p, half), land(i), wait(i, t), fall(a, b, p), show(k), top() }:
   fly = on the way to stop i (p from 0 to 1), wait = standing still at stop i, eye = where the window looks. R = the window (room() in climbs.js). */
Object.assign(PdgClimbs, (() => {
  const { room, svg, race, STEP, soft, mix, px } = PdgClimbs, S = PdgShow, cl = (v) => clamp(v, 0, 1), side = i => i % 2 ? 1 : -1, abs = (n, c) => svg(n, 'pf-abs ' + (c || ''));
  const cast = n => S.img('cast/' + n), pdg = n => S.img(n);

  function ride(R, D) {
    let n = 1, k = 0, want = 0, half = 0, mode = 'idle', t = 0, dur = 1, a = 0, done = false; D.n = () => n;
    function next() { mode = 'up'; t = 0; const i = k + 1, h2 = i === half; dur = D.secs(i, h2) * (want - k > 1 ? .62 : 1); D.start(i, h2); }
    return {
      el: R.el,
      layout(b) { if (!R.box(b, n)) return; R.near = []; D.place(); mode = 'idle'; t = 0; want = k; D.show(k); D.wait(k, 0, 0); R.look(D.eye(k)); },
      begin(total) { n = Math.max(1, total); k = want = half = 0; mode = 'idle'; t = 0; done = false; R.key = ''; R.near = []; R.top.replaceChildren(); R.world.replaceChildren(...D.build(n).flat().filter(Boolean)); },
      go(i, isHalf) { want = i; if (isHalf) half = i; if (mode === 'idle') next(); },
      back(i) { a = k; if (mode === 'up') D.land(k + 1, true); k = want = i; half = 0; mode = 'back'; t = 0; done = false; dur = Math.min(1.25, .42 + (a - i) * .05); R.top.replaceChildren(); D.show(i); },
      frame(dt) {
        t += dt; const p = Math.min(1, t / dur);
        if (mode === 'up') { const i = k + 1, h2 = i === half; D.fly(i, p, h2, dt); R.look(mix(D.eye(k), D.eye(i), soft(cl((p - .1) / .8)))); if (p >= 1) { k = i; mode = 'idle'; t = 0; D.land(k); D.show(k); if (want > k) next(); else if (k >= n && !done) { done = true; D.top(); } } }
        else if (mode === 'back') { D.fall(a, k, soft(p)); R.look(mix(D.eye(a), D.eye(k), soft(p))); if (p >= 1) { mode = 'idle'; t = 0; } }
        else { D.wait(k, t, dt); R.look(D.eye(k)); }
      }
    };
  }
  /** Something flies off and is gone: a spark, a bubble, a cloud of soot. x, y in the world (pixels). */
  function bit(R, e, x, y, k, dx, dy, ms) { e.className = 'pf-dust'; e.style.cssText = 'left:' + px(x) + ';top:' + px(y) + ';width:' + px(R.u * k); R.world.append(e); if (e.animate) e.animate([{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: 'translate(calc(-50% + ' + px(dx * R.u * .7) + '),calc(-50% + ' + px(dy * R.u * .7) + ')) scale(1) rotate(60deg)', offset: .5 }, { transform: 'translate(calc(-50% + ' + px(dx * R.u) + '),calc(-50% + ' + px(dy * R.u) + ')) scale(.05) rotate(120deg)' }], { duration: ms || 520, easing: 'ease-out' }); setTimeout(() => e.remove(), ms || 520); }
  const word = (R, text, y) => { const w = h('div', { class: 'pt-say', style: 'top:' + px(y) + ';font-size:' + px(Math.min(R.u * .95, R.W * 1.55 / text.length)) }, h('b', null, text)); R.top.append(w); setTimeout(() => w.remove(), 1400); };
  /** Put it somewhere: its middle at x, its feet at y, turned r degrees. mid = for a somersault: it turns round its middle, not round its feet. */
  const put = (R, e, x, y, r, sx, sy, mid) => { if (mid) { const hh = e.offsetHeight / 2, a = r * Math.PI / 180; x -= Math.sin(a) * hh; y -= hh * (1 - Math.cos(a)); } e.style.transform = 'translate(' + px(x) + ',' + px(y) + ') translate(-50%,-100%) rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (sx == null ? 1 : sx).toFixed(3) + ',' + (sy == null ? 1 : sy).toFixed(3) + ')'; };
  /** Everybody in the list has a turn before anybody comes back. first = these come first. */
  const queue = (first, rest) => { let q = []; return () => { if (!q.length) q = [...shuffle(first.slice()), ...shuffle(rest.slice())]; return q.shift(); }; };
  const near = (R, e, y) => R.near.push({ el: e, y });

  /* ==================== Halloween: the witch ==================== */
  function witch(fx) {
    const R = room('pw', 6, '#7B4FC9', .3), REST = .5, el = h('div', { class: 'pw-me' }, race('broom'), cast('teeth'), race('witch-hat')), ground = abs('graves'), door = abs('door'), tower = h('div', { class: 'pw-tower' }), moon = abs('full-moon'), big = h('div', { class: 'pw-big' }, race('pumpkin')), bats = [0, 1, 2, 3, 4, 5].map(i => h('div', { class: 'pf-thing pw-bat', style: '--d:' + -i * .7 + 's' }, h('div', null, race('bat')))); let stops = [], n = 1, spark = 0;
    const next = queue([() => svg('cat'), () => svg('bones'), () => svg('mummy'), () => pdg('ghost'), () => race('pumpkin'), () => svg('spider')], [() => svg('owl'), () => race('bat'), () => cast('bigeye'), () => cast('shaggy'), () => cast('three'), () => pdg('frog')]);
    const y = i => i >= n ? -(n * STEP + 1.86) * R.u : -(i * STEP + 1.5) * R.u, wide = () => Math.max(R.u * .62, R.W / 2 - R.u * .72);
    /** Her place at angle a round the tower: 0 = right, a quarter turn = in front, half = left, three quarters = behind. */
    function at(a, yy, tilt) { const s = Math.sin(a); el.style.zIndex = s < 0 ? 1 : 5; const k = 1 + .15 * s; put(R, el, R.W / 2 + Math.cos(a) * wide(), yy, tilt, clamp(-s * 2.8, -1, 1) * k, k); }
    return ride(R, {
      build(m) { n = m; stops = Array.from({ length: n - 1 }, (_, i) => ({ el: h('div', { class: 'pt-win pw-win' }, h('span', null, h('div', { style: '--d:' + -(i * 53 % 20) / 10 + 's' }, next()())), svg('arch-night')) })); return [moon, ...bats, tower, door, ground, ...stops.map(q => q.el), big, el]; },
      place() {
        const { u, W, H } = R, tw = 1.5, top = -(n * STEP - .05) * u; Object.assign(tower.style, { width: px(tw * u), left: px(W / 2 - tw * u / 2), top: px(top), height: px(-top + u * .2), backgroundSize: px(tw * u) }); R.at(ground, Math.max(W / u * 1.03, 3.1), W / 2, -Math.max(W * 1.03, 3.1 * u) * .125); R.at(door, .74, W / 2, -u * .9); R.at(moon, Math.min(3, W / u * .96), W / 2, top - u * 3.1); R.at(big, 2.1, W / 2, top - u * 1.72);
        stops.forEach((q, i) => { const yy = -((i + 1) * STEP + 1.28) * u; R.at(q.el, 1.12, W / 2, yy); near(R, q.el, yy); }); bats.forEach((e, i) => { const yy = -((i + .55) * n / 6 * STEP + 1.4) * u; R.at(e, .72, i % 2 ? W - u * .42 : u * .42, yy); near(R, e, yy); }); el.style.width = px(u * 1.75);
      },
      eye: i => i <= 0 ? R.H - R.u * 1.0 : i >= n ? R.H - R.u * 1.25 + n * STEP * R.u : R.H - R.u * 1.75 + i * STEP * R.u,
      secs: (i, h2) => h2 ? 1.55 : 1.12, start(i, h2) { fx('broom', .22); if (h2) fx('ghost', .22); },
      fly(i, p, h2, dt) { const e = soft(p), a = REST + (h2 ? 4 : 2) * Math.PI * e, yy = mix(y(i - 1), y(i), e), last = i >= n ? soft(cl((p - .72) / .28)) : 0; at(last ? mix(a, REST + 2 * Math.PI + .9, last) : a, yy - (i >= n ? Math.sin(p * Math.PI) * R.u * .8 : 0), -13 * Math.sin(p * Math.PI)); if ((spark -= dt) < 0) { spark = .055; const s = pdg('star'); bit(R, s, R.W / 2 + Math.cos(a) * wide(), yy - R.u * .3, .34, (Math.random() - .5) * .5, .35, 480); } },
      land() { }, wait(i, t) { const w = Math.min(1, t * 1.5); at(i >= n ? REST + .9 + Math.sin(t * 1.2) * .08 * w : REST + Math.sin(t * .9) * .13 * w, y(i) + Math.sin(t * 2.1) * R.u * .09 * w, Math.sin(t * 1.4) * 4 * w); },
      fall(a, b, p) { at(REST - (a - b > 1 ? 4 : 2) * Math.PI * p, mix(y(a), y(b), p), 0); }, show(k) { stops.forEach((q, i) => q.el.classList.toggle('up', i + 1 <= k)); big.classList.toggle('on', k >= n); },
      top() { fx('jackpot', .3); R.rain([() => svg('candy'), () => svg('candy-2')], 18, .62); }
    });
  }

  /* ==================== Christmas: Santa in the chimney ==================== */
  function santa(fx) {
    const R = room('ps', 1, '#5BC763', 1), legs = [svg('santa-leg'), svg('santa-leg')], el = h('div', { class: 'ps-me' }, legs, svg('santa')), walls = [h('i', { class: 'ps-wall' }), h('i', { class: 'ps-wall r' })], floor = abs('hearth'), rim = abs('chimney-top'), sky = h('div', { class: 'ps-sky' }), moon = abs('full-moon'), slay = h('div', { class: 'ps-sleigh' }, race('sleigh'), h('div', { class: 'ps-deer' }, race('deer-leg'), race('deer-leg'), race('deer-leg'), race('deer-leg'), race('reindeer'))); let pals = [], n = 1, hole = 100;
    const next = queue([() => race('snowman'), () => race('ginger'), () => race('reindeer'), () => pdg('gran'), () => pdg('monkey')], [() => svg('bones'), () => svg('sloth'), () => pdg('frog'), () => svg('owl'), ...['bean', 'worm', 'red', 'kidney', 'cyclops', 'shaggy', 'sun', 'arms'].map(x => () => cast(x))]);
    const y = i => i <= 0 ? -.16 * R.u : i >= n ? -(n * STEP + 1.62) * R.u : -(i * STEP + 1.12) * R.u, low = i => { const e = pals[i], hh = e ? e.offsetHeight : 0; return i >= n ? rimY() + R.u * .9 : y(i) + (hh || R.u * 1.2) * .94; },   // his head is just under Santa's boots
      rimY = () => -(n * STEP - .35) * R.u;
    const seat = () => y(n) + R.u * .62, pal = (i, x, yy, r, sx, sy) => { const e = pals[i]; if (e) put(R, e, x, yy, r, sx, sy); };
    return ride(R, {
      build(m) { n = m; pals = Array.from({ length: n + 1 }, (_, i) => i ? h('div', { class: 'ps-pal' }, next()()) : null); return [sky, moon, floor, ...walls, rim, ...pals, el, slay]; },
      place() {
        const { u, W, H } = R; hole = Math.min(W - u * 1.1, u * 2.05); const ww = (W - hole) / 2, tile = u * 1.05; walls.forEach((e, i) => Object.assign(e.style, { width: px(ww), left: px(i ? W - ww : 0), top: px(rimY() + u * .2), height: px(-rimY() + u * .4), backgroundSize: px(tile) })); R.at(floor, Math.max(W / u * 1.02, 3), W / 2, -Math.max(W * 1.02, 3 * u) * .06);
        const rw = hole / .378; rim.style.width = px(rw); rim.style.left = px((W - rw) / 2); rim.style.top = px(rimY() - rw * .12); Object.assign(sky.style, { top: px(rimY() - H * 1.4), height: px(H * 1.4 + u * .3), backgroundSize: px(u * 5) }); R.at(moon, 1.2, W - u * .55, rimY() - u * 4.7); R.at(slay, Math.min(3, W / u * .97), W / 2, y(n) - u * .86); el.style.width = px(u * 1.95); pals.forEach((e, i) => { if (e) { e.style.width = px(u * 1.2); e.style.visibility = 'hidden'; } });
      },
      eye: i => i <= 0 ? R.H - R.u * 1.05 : i >= n ? R.H - R.u * 1.2 - rimY() : R.H - R.u * .55 + i * STEP * R.u, secs: (i, h2) => h2 ? 1.55 : i >= n ? 1.45 : 1.15,
      start(i, h2) { if (pals[i]) pals[i].style.visibility = ''; this.hit = false; },
      fly(i, p, h2, dt) {
        const { u, W } = R, x = W / 2, HIT = h2 ? .34 : .24, last = i >= n; pal(i - 1, x + side(i) * cl((p - HIT) * 3) * u * .5, low(i - 1) + cl((p - HIT) / .5) ** 2 * u * 7, side(i) * cl(p - HIT) * 300);   // the friend from the last stop falls off
        if (p < HIT) { const q = p / HIT, s = Math.sin(p * 90); put(R, el, x + s * u * .025, y(i - 1), s * 3, 1.1 + .05 * q, .94 - .06 * q); pal(i, x, mix(y(i - 1) + u * 6, y(i - 1) + low(i) - y(i), q * q), 0, .9, 1.15); if (h2 && !this.ah && q > .15) { this.ah = true; word(R, 'Ah…', R.H * .3); } return; }
        if (!this.hit) {
          this.hit = true; this.ah = false; fx('thump', .3); fx(last ? 'pop' : 'squirm', last ? .4 : .2); for (let j = 0; j < (h2 ? 9 : 4); j++) bit(R, svg('soot'), x + (j % 2 ? 1 : -1) * hole * .4, y(i - 1) - u * (1 + j * .12), h2 ? .5 : .32, (j % 2 ? .5 : -.5) * (h2 ? 1.6 : .8), .4 - j * .16, h2 ? 900 : 560);
          if (h2) { R.top.replaceChildren(); word(R, 'Achoo!', R.H * .28); fx('boom', .22); }
        }
        const q = (p - HIT) / (1 - HIT);
        if (last) { const e = 1 - Math.pow(1 - q, 2.2), up = Math.sin(Math.PI * Math.pow(q, .8)); const z = 1 - .24 * soft(cl((q - .5) / .5)); put(R, el, x + (W * .29 - x) * soft(cl((q - .35) / .65)), mix(y(i - 1), seat(), e) - up * u * 1.7, 360 * soft(cl((q - .25) / .6)), (1 - .16 * up * (1 - q)) * z, (1 + .22 * up * (1 - q)) * z, true); pal(i, x, mix(y(i - 1) + u * 1.1, low(i), soft(cl(q * 1.8))), 0); }
        else { const e = 1 - Math.pow(1 - q, 2.4), b = q > .62 ? Math.exp(-(q - .62) * 9) * Math.cos((q - .62) * 34) : 0, push = Math.sin(Math.PI * cl(q / .7)), yy = mix(y(i - 1), y(i), e), j = Math.sin(q * 80) * (1 - q) * u * .03; put(R, el, x + j, yy, (h2 ? 360 * soft(cl(q / .75)) : j * .6), 1.07 - .22 * push + .12 * b, .96 + .22 * push - .12 * b, h2); pal(i, x, yy + low(i) - y(i), 0, 1 + .08 * b, 1 - .12 * b); }
      },
      land(i, cut) { if (!cut) this.hit = false; },
      wait(i, t) { const { u, W } = R, s = Math.sin(t * 3.1), w = Math.min(1, t * 2); if (i >= n) { pal(i, W / 2, low(i), 0); return put(R, el, W * .29, seat() + Math.sin(t * 2) * u * .05, Math.sin(t * 3) * 3, .76, .76); } put(R, el, W / 2 + Math.sin(t * 1.5) * u * .03 * w, y(i), s * 3.2 * w, 1.07 + .035 * Math.sin(t * 5.2) * w, .96 - .035 * Math.sin(t * 5.2) * w); pal(i, W / 2, low(i), 0, 1 + .03 * Math.sin(t * 9), 1 - .04 * Math.sin(t * 9)); },
      fall(a, b, p) { const x = R.W / 2; put(R, el, a >= n ? mix(R.W * .29, x, p) : x, mix(a >= n ? seat() : y(a), y(b), p), Math.sin(p * 20) * 8 * (1 - p), .95, 1.08); },
      show(k) { pals.forEach((e, i) => { if (e) { e.style.visibility = i === k ? '' : 'hidden'; if (i === k) pal(i, R.W / 2, low(i), 0); } }); el.classList.toggle('in', k >= n); slay.classList.toggle('on', k >= n); },
      top() { fx('sleigh', .3); R.rain([() => svg('candy'), () => race('presents'), () => race('presents')], 14, .85); }
    });
  }

  /* ==================== summer: the ice cream ==================== */
  function ice(fx) {
    const UP = 1.16, R = room('pi', 6, '#FF9130', .4), el = h('div', { class: 'pi-me' }), base = abs('beach'), cone = abs('cone'), sun = abs('sun', 'pi-sun'), cherry = abs('cherry', 'pi-cherry'), WIDE = 1.95; let list = [], air = [], n = 1, hit = 9, k0 = 0, halfAt = 0, wind = 0;
    const next = queue([() => pdg('gran'), () => svg('toucan'), () => pdg('frog'), () => svg('sloth'), () => pdg('monkey')], ['bean', 'worm', 'kidney', 'red', 'cyclops', 'sun', 'potato'].map(x => () => cast(x))), foot = i => i <= 0 ? -1.86 : -(1.66 + (i - 1) * UP + 1.2), floor = i => -(1.66 + (i - 1) * UP);   // where he stands on scoop i, and where scoop i ends
    /** How far scoop i leans: the whole tower swings like jelly, most just after a splat. */
    const lean = i => i <= 0 ? 0 : Math.sin(wind * 2.1 - i * .5) * Math.min(1, i / 3) * R.u * (.05 + .13 * Math.exp(-hit * 1.6));
    function tower(k, skip) { list.forEach((e, j) => { const i = j + 1; if (i > k || i < k - 7) return; if (i === skip) return; const s = Math.exp(-hit * 4.5) * Math.cos(hit * 20) * .2 * Math.max(0, 1 - (k - i) / 4); put(R, e, R.W / 2 + lean(i), floor(i) * R.u, lean(i) / R.u * 22, 1 + s, 1 - s); }); }
    return ride(R, {
      build(m) { n = m; hit = 9; halfAt = 0; list = Array.from({ length: n }, (_, i) => svg('scoop-' + (i % 6 + 1), 'pi-scoop')); el.replaceChildren(next()()); cherry.style.visibility = 'hidden'; const f = queue([() => svg('gull'), () => svg('kite'), () => svg('hot-balloon'), () => svg('cloud')], [() => race('plane'), () => svg('cloud'), () => pdg('ufo')]); air = Array.from({ length: Math.ceil(n / 1.7) }, (_, i) => h('div', { class: 'pf-thing pi-air', style: '--d:' + -(i * 53 % 20) / 10 + 's' }, h('div', null, f()()))); return [sun, ...air, base, cone, ...list, cherry, el]; },
      place() { const { u, W } = R; R.at(base, Math.max(W / u * 1.03, 3.2), W / 2, -u * .62); R.at(cone, 1.72, W / 2, -u * 2.02); R.at(sun, 1.5, W - u * .6, -u * 6.3); list.forEach(e => { e.style.width = px(u * WIDE); }); air.forEach((e, i) => { const yy = -(5.6 + i * UP * 1.9) * u; R.at(e, 1.05, i % 2 ? W - u * .5 : u * .5, yy); near(R, e, yy); }); el.style.width = px(u * 1.15); cherry.style.width = px(u * .95); },
      eye: i => Math.max(R.H - R.u * .95, R.H - R.u * 3.2 - foot(i) * R.u), secs: (i, h2) => h2 ? 1.5 : 1.08,
      start(i, h2) { const e = list[i - 1]; if (h2) { e.src = 'pics/pdg/climb/scoop-rainbow.svg'; halfAt = i; } e.style.visibility = ''; fx('boing', .15); this.s = false; },
      fly(i, p, h2, dt) {
        wind += dt; hit += dt; const { u, W } = R, IN = .5, from = side(i) * W * .95, e = list[i - 1], q = cl((p - .08) / (IN - .08)); tower(i - 1 + (p >= IN ? 1 : 0), p < IN ? i : 0);
        if (p < IN) put(R, e, W / 2 + from * (1 - q) * (1 - q * .2), floor(i) * u - (1 - q) * (1 - q) * u * 1.6 - Math.sin(q * Math.PI) * u * .5, (1 - q) * side(i) * 60, 1, 1); else if (!this.s) { this.s = true; hit = 0; fx('stamp', .34); if (h2) fx('magic', .3); [-1, -.5, .5, 1].forEach((d, j) => bit(R, svg('bubble'), W / 2 + d * u * .7, floor(i) * u - u * .2, .3, d * .8, -.5 - j % 2 * .3, 520)); }
        const a = cl((p - .1) / .74), up = 4 * a * (1 - a), squash = p < .1 ? p / .1 : p > .84 ? Math.sin((p - .84) / .16 * Math.PI) : 0; put(R, el, W / 2 + lean(p < .5 ? i - 1 : i), mix(foot(i - 1), foot(i), a) * u - up * u * (h2 ? 2.1 : 1.5), h2 ? 720 * soft(a) : 14 * up * side(i), 1 + .2 * squash - .08 * up, 1 - .24 * squash + .1 * up, h2);
      },
      land() { this.s = false; }, wait(i, t, dt) { wind += dt; hit += dt; tower(i); const b = Math.abs(Math.sin(t * 2.6)) * Math.min(1, t); put(R, el, R.W / 2 + lean(i) + (i >= n ? R.u * .3 : 0), foot(i) * R.u, lean(i) / R.u * 30, 1.03 - .05 * b, .97 + .07 * b); if (i >= n) put(R, cherry, R.W / 2 + lean(i) - R.u * .42, foot(n) * R.u + R.u * .14 - Math.max(0, 1 - t / .3) * R.u * 6, -8, 1, 1); },
      fall(a, b, p) { wind += .016; tower(b); list.forEach((e, j) => { const i = j + 1; if (i > b && i <= a) put(R, e, R.W / 2 + side(i) * p * R.W * 1.5, floor(i) * R.u + p * p * R.u * 4, side(i) * p * 220); }); put(R, el, R.W / 2, mix(foot(a), foot(b), p) * R.u, Math.sin(p * 14) * 14 * (1 - p)); },
      show(k) { list.forEach((e, j) => { e.style.visibility = j < k && j >= k - 9 ? '' : 'hidden'; }); cherry.style.visibility = k >= n ? '' : 'hidden'; if (k < halfAt) { const e = list[halfAt - 1]; e.src = 'pics/pdg/climb/scoop-' + ((halfAt - 1) % 6 + 1) + '.svg'; halfAt = 0; } tower(k); },
      top() { setTimeout(() => { if (R.el.isConnected) { hit = 0; fx('stamp', .3); fx('oooh', .3); } }, 290); R.rain([() => svg('cherry')], 12, .5); }
    });
  }

  /* ==================== under the sea: the octopus ==================== */
  function octopus(fx) {
    const R = room('po', 3, '#FFD430', .45), arms = [0, 1, 2, 3].map(i => race('tentacle')), el = h('div', { class: 'po-me' }, arms, race('octopus')), base = abs('seabed'), weed = [race('seaweed'), race('seaweed')], sky = h('div', { class: 'pj-sky' }), top = abs('surface'), sun = abs('sun', 'pi-sun'), clouds = [abs('cloud', 'pj-cloud'), abs('cloud', 'pj-cloud')], ringA = abs('ring', 'po-ring a'), ringB = abs('ring', 'po-ring b'); let who = [], n = 1; weed.forEach(e => { e.className = 'pf-abs po-weed'; });
    const next = queue([[1.5, () => race('turtle')], [1.6, () => svg('shark')], [1.1, () => svg('puffer')], [1.05, () => svg('jelly')], [.8, () => svg('seahorse')], [1.2, () => svg('crab')]], [[1.25, () => race('fish')], [1.6, () => race('submarine')], [1.1, () => pdg('frog')], [1.2, () => race('fish')], [1.2, () => cast('worm')], [1.2, () => race('chest')]]);
    const off = () => Math.min(R.u * .5, R.W * .15), sea = () => -((n - 1) * STEP + 3.3) * R.u, at = i => i <= 0 ? { x: R.W / 2, y: -R.u * .1 } : i >= n ? { x: R.W / 2, y: sea() + R.u * .16 } : { x: R.W / 2 - side(i) * off(), y: -(i * STEP + .55) * R.u };
    const legs = s => arms.forEach((e, i) => { e.style.transform = 'rotate(' + ((i - 1.5) * -s * 26).toFixed(1) + 'deg) scaleY(' + (1 - Math.abs(s) * .12).toFixed(2) + ')'; });   // s: 1 = wide open, 0 = straight down
    return ride(R, {
      build(m) { n = m; who = Array.from({ length: n - 1 }, (_, i) => { const [w, f] = next(); return { w, el: h('div', { class: 'pf-thing po-who', style: '--d:' + -(i * 53 % 20) / 10 + 's' }, h('div', null, f())) }; }); return [sky, sun, ...clouds, top, base, ...weed, ...who.map(q => q.el), ringA, el, ringB]; },
      place() {
        const { u, W, H } = R, sy = sea(), sw = Math.max(W * 1.04, u * 3.2); R.at(base, Math.max(W / u * 1.03, 3.2), W / 2, -Math.max(W * 1.03, 3.2 * u) * .125); weed.forEach((e, i) => R.at(e, .62, i ? W - u * .32 : u * .34, -u * 1.35)); Object.assign(sky.style, { top: px(sy - H * 1.3), height: px(H * 1.3) }); R.at(top, sw / u, W / 2, sy - sw * .1); R.at(sun, 1.6, W - u * .62, sy - u * 4.3); clouds.forEach((e, i) => R.at(e, 1.1, i ? W * .72 : W * .2, sy - u * (i ? 2.1 : 3.1))); [ringA, ringB].forEach(e => R.at(e, 2.3, W / 2, sy - u * .62)); el.style.width = px(u * 1.5);
        who.forEach((q, i) => { const k = i + 1, w = Math.min(q.w, W / u * .5), yy = -(k * STEP + 2.75) * u; R.at(q.el, w, W / 2 + side(k) * (W / 2 - w * u / 2 - u * .08), yy); near(R, q.el, yy); });
      },
      eye: i => i <= 0 ? R.H - R.u * 1.05 : i >= n ? R.H - R.u * 2.1 - sea() : R.H - R.u * 1.2 + i * STEP * R.u, secs: (i, h2) => h2 ? 1.5 : i >= n ? 1.35 : 1.12, start() { this.s = false; },
      fly(i, p, h2) {
        const { u } = R, a = at(i - 1), b = at(i), G = .24, last = i >= n; if (p < G) { const q = soft(p / G); legs(q * 1.25); return put(R, el, a.x, a.y + q * u * .14, 0, 1 + .24 * q, 1 - .24 * q); }
        if (!this.s) { this.s = true; fx('octo', .24); [-.9, -.5, 0, .5, .9].forEach((d, j) => bit(R, svg('bubble'), a.x + d * u * .3, a.y, .3 + j % 3 * .1, d * .7, .5 + j % 2 * .4, 700)); if (h2) { fx('splash', .22); for (let j = 0; j < 7; j++) bit(R, svg('soot'), a.x + (j - 3) * u * .22, a.y - u * .4, .95, (j - 3) * .3, .3 + j % 3 * .2, 1100); } }
        const q = (p - G) / (1 - G), e = 1 - Math.pow(1 - q, 2.8), s = Math.sin(Math.PI * Math.pow(q, .5)); legs(-.55 * s + .3 * soft(cl((q - .6) / .4))); const arc = last ? Math.sin(Math.PI * cl((q - .12) / .88)) * u * 2.2 : 0;
        if (last && !this.w && q > .3) { this.w = true; fx('splash', .34); [-1, -.6, -.2, .2, .6, 1].forEach((d, j) => bit(R, svg('bubble'), b.x + d * u * .4, sea(), .42, d * 1.1, -1.2 - j % 2 * .5, 800)); }
        put(R, el, mix(a.x, b.x, soft(q)), mix(a.y, b.y, e) - arc, (last ? 360 : h2 ? 720 : 0) * soft(q) + (b.x - a.x) / u * 20 * Math.sin(q * Math.PI), 1 - .2 * s * (1 - q), 1 + .28 * s * (1 - q), last || h2);
      },
      land() { this.s = this.w = false; }, wait(i, t) { const a = at(i), w = Math.min(1, t * 1.6), b = Math.sin(t * 2.4); legs(.3 + .35 * b * w); put(R, el, a.x + Math.sin(t * 1.1) * R.u * .1 * w, a.y - (1 + b) * R.u * .06 * w, Math.sin(t * 1.3) * 5 * w, 1 - .05 * b * w, 1 + .06 * b * w); },
      fall(a, b, p) { const A = at(a), B = at(b); legs(.6); put(R, el, mix(A.x, B.x, p), mix(A.y, B.y, p), (a - b > 1 ? -720 : -20 * Math.sin(p * Math.PI)) * (a - b > 1 ? p : 1), 1, 1, a - b > 1); }, show(k) { who.forEach((q, i) => q.el.classList.toggle('hi', i + 1 === k)); [ringA, ringB].forEach(e => e.classList.toggle('on', k >= n)); },
      top() { fx('splash', .3); for (let i = 0; i < 6; i++) { const e = race('fish'), x = R.W * (.12 + i * .15), up = R.H * (.42 + i % 3 * .1), s = i % 2 ? 1 : -1; e.style.cssText = 'left:' + px(x) + ';top:' + px(R.H - R.u * 1.6) + ';width:' + px(R.u * .7); R.top.append(e); if (e.animate) e.animate([{ transform: 'scaleX(' + s + ') rotate(-60deg)', opacity: 0 }, { transform: 'scaleX(' + s + ') rotate(-50deg)', opacity: 1, offset: .05 }, { transform: 'translateY(' + px(-up) + ') scaleX(' + s + ') rotate(0deg)', offset: .5, easing: 'ease-in' }, { transform: 'scaleX(' + s + ') rotate(60deg)', opacity: 1, offset: .95 }, { transform: 'scaleX(' + s + ') rotate(60deg)', opacity: 0 }], { duration: 1000, delay: i * 190, iterations: 2, easing: 'ease-out', fill: 'both' }); } }
    });
  }

  /* ==================== New Year: the sheep ==================== */
  function sheep(fx) {
    const R = room('pn', 1, '#F03E40', .4), el = h('div', { class: 'pn-me' }, svg('sheep')), base = abs('hill'), gate = abs('torii'), fuji = abs('fuji'), sun = abs('sun', 'pn-sun'), bands = ['#FFB3D1', '#FFE3A8'].map(c => h('div', { class: 'pj-sky', style: 'background:' + c })), banks = [abs('clouds'), abs('clouds')], foot = abs('clouds'); let drums = [], n = 1, beat = 0;
    const next = queue([[1.1, () => svg('daruma')], [1.15, () => svg('mochi')], [1.05, () => svg('lucky-cat')], [1.1, () => svg('koma'), 'spin'], [1, () => svg('kite'), 'fly']], [[1, () => svg('owl')], [1.15, () => pdg('frog')], [1.15, () => pdg('gran')], [1.1, () => svg('toucan')], [1.1, () => svg('sloth')], [1.1, () => cast('kidney')], [1.1, () => cast('red')]]);
    const x = i => i >= n ? R.W / 2 : R.W / 2 + side(i) * Math.min(R.u * .74, R.W * .235), y = i => i <= 0 ? -R.u * 1.02 : -(i * STEP + (i >= n ? .1 : 0)) * R.u;
    const hit = (i, s) => { const d = drums[i]; if (d) d.drum.style.transform = 'scale(' + (1 + s * .5).toFixed(3) + ',' + (1 - s).toFixed(3) + ')'; };
    return ride(R, {
      build(m) { n = m; drums = Array.from({ length: n }, (_, i) => { const w = i ? next() : null; return { drum: svg('taiko', 'pf-abs pn-drum'), cloud: i ? abs('cloud') : null, w: w && w[0], who: w && h('div', { class: 'pn-who ' + (w[2] || ''), style: '--d:' + -(i * 53 % 20) / 10 + 's' }, h('div', null, w[1]())) }; }); return [...bands, ...banks, sun, fuji, foot, base, gate, ...drums.map(d => d.cloud), ...drums.map(d => d.who), ...drums.map(d => d.drum), el]; },
      place() {
        const { u, W, H } = R, top = y(n), edge = [-(Math.max(.9, n * .36) * STEP + 1.4) * u, -(Math.max(1.5, n * .72) * STEP + 1.2) * u], bw = Math.max(W * 1.1, u * 3.2); bands.forEach((e, i) => Object.assign(e.style, { top: px((i ? top - H * 1.4 : edge[1])), height: px(i ? edge[1] - top + H * 1.4 : edge[0] - edge[1]) })); banks.forEach((e, i) => R.at(e, bw / u, W / 2, edge[i] - bw * .2));
        R.at(base, Math.max(W / u * 1.03, 3.2), W / 2, -Math.max(W * 1.03, 3.2 * u) * .125); R.at(gate, Math.min(2.9, W / u * .92), W / 2, -Math.min(2.9 * u, W * .92) * .66); const fw = Math.max(W * 1.5, u * 4.8); R.at(fuji, fw / u, W / 2, top - fw * .108); R.at(foot, bw / u, W / 2, top + fw * .514 - bw * .3); R.at(sun, 2.7, W / 2, top - u * 2.6);
        drums.forEach((d, i) => { const yy = y(i); R.at(d.drum, 1.42, x(i), yy - u * .2); near(R, d.drum, yy); if (d.cloud) { R.at(d.cloud, 1.75, x(i), yy + u * .52); near(R, d.cloud, yy); } if (d.who) { const w = Math.min(d.w, W / u * .37); d.who.style.width = px(w * u); d.who.style.left = px(W / 2 - side(i) * (W / 2 - w * u / 2 - u * .08) - w * u / 2); d.who.style.bottom = px(-yy + u * .1); near(R, d.who, yy); } }); el.style.width = px(u * 1.5);
      },
      eye: i => i <= 0 ? R.H - R.u * .85 : i >= n ? R.H - R.u * 2.3 - y(n) : R.H - R.u * 2.25 + i * STEP * R.u, secs: (i, h2) => h2 ? 1.6 : 1.12, start() { this.s = false; },
      fly(i, p, h2) {
        const { u } = R, C = .17; if (p < C) { const q = Math.sin(p / C * Math.PI / 2); hit(i - 1, .22 * q); return put(R, el, x(i - 1), y(i - 1) + q * u * .1, 0, 1 + .2 * q, 1 - .24 * q); }
        if (!this.s) { this.s = true; fx(h2 ? 'boom' : 'thump', .26); fx('boing', h2 ? .26 : .12); hit(i - 1, 0); } const q = (p - C) / (1 - C), over = h2 ? 2.3 : .95, dx = x(i) - x(i - 1), up = Math.sin(q * Math.PI); hit(i - 1, .2 * Math.exp(-q * 7) * Math.cos(q * 40));
        put(R, el, x(i - 1) + dx * soft(q), mix(y(i - 1), y(i), 1 - Math.pow(1 - q, 1.8)) - Math.sin(Math.PI * Math.pow(q, 1.25)) * over * u, (h2 ? Math.sign(dx || 1) * 720 * soft(q) : Math.sign(dx) * 16 * Math.sin(q * Math.PI * 2)), 1 - .1 * up * (1 - q), 1 + .16 * up * (1 - q), h2);
      },
      land(i, cut) { this.s = false; beat = 0; if (!cut) { fx('thump', .3); hit(i, 0); if (i < n) [-1, 1].forEach(d => bit(R, pdg('star'), x(i) + d * R.u * .5, y(i) - R.u * .1, .4, d * .7, -.5, 520)); } },
      wait(i, t) { const a = Math.exp(-t * 4.5) * Math.cos(t * 19) * .22, c = t % 1.5, hop = t > .9 && c < .5 ? Math.sin(c / .5 * Math.PI) : 0, sq = t > .9 && c >= .5 && c < .74 ? Math.sin((c - .5) / .24 * Math.PI) * .1 : 0; hit(i, a + sq); put(R, el, x(i), y(i) - hop * R.u * .3 + (a + sq) * R.u * .3, 0, 1 + a * .7 + sq, 1 - a - sq + hop * .05); },
      fall(a, b, p) { put(R, el, mix(x(a), x(b), p), mix(y(a), y(b), p), a - b > 1 ? -720 * p : 0, 1, 1, a - b > 1); }, show(k) { drums.forEach((d, i) => { if (d.who) d.who.classList.toggle('hi', i === k); if (i !== k) hit(i, 0); }); sun.classList.toggle('on', k >= n); },
      top() { fx('fanfare', .3); R.rain([() => svg('daruma'), () => svg('mochi'), () => svg('koma')], 15, .62); }
    });
  }
  return { witch, santa, ice, octopus, sheep };
})());

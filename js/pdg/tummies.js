'use strict';
/* ===================== THE ROUND CREATURES of Spot it (25 Dec 2026) =====================
   PdgTummy.make('yellow') = a creature whose big white tummy is a round card. Drawings: tools/draw_spot.py (1300 x 1380 units, the tummy's middle at 650, 750, radius 500).
   LOOK = where his eyes are, in those units (a new creature: draw it, add it here with its colour and its name).
   A = { el, size(R) = how big (R = the tummy's radius in pixels), at(x, foot), set(list, words) = the pictures (or the written words) in the tummy, paint(), hit(x, y) = which one is
   under this point of the stage (-1 = none, null = not on him), look(x, y) = he looks there, face('grin' | 'oh' | 'sad'), shirt(style, k) = k buttons gone, act(secs, fn, cb) = one
   movement (fn gets 0 to 1 and changes A.p: dx, dy, r, sx, sy), frame(dt) }.
   The pictures are painted on one canvas: a picture on white loses its white edge and is as big as its place allows (measure()), a photo or a scene gets round corners and a line.
   They never overlap: PACK = the biggest equal circles in a circle. There is always a little room at the top for his mouth. */
const PdgTummy = (() => {
  const LOOK = {
    yellow: ['#FFD430', 'Yellow', [[650, 158, 122]]], blue: ['#6BA2FF', 'Blue', [[552, 158, 94], [748, 152, 102]]], pink: ['#FF74B4', 'Pink', [[462, 196, 78], [650, 142, 92], [838, 196, 78]]],
    green: ['#5BC763', 'Green', [[424, 108, 86], [876, 108, 86]]], orange: ['#FF9130', 'Orange', [[520, 196, 92], [780, 196, 92]]], red: ['#FF7A72', 'Red', [[560, 150, 118], [786, 178, 74]]],
    purple: ['#B08CFF', 'Purple', [[556, 176, 84], [744, 176, 84]]], mint: ['#A9E3AC', 'Mint', [[410, 236, 64], [562, 160, 84], [742, 150, 92], [896, 236, 64]]]
  };
  const turn = (n, d, a0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [Math.sin(a) * d, -Math.cos(a) * d]; });   // n places round the middle, a0 = the first one (0 = the top)
  const PACK = { 1: [.8, [[0, .08]]], 2: [.5, [[-.49, 0], [.49, 0]]], 3: [.464, turn(3, .53, Math.PI)], 4: [.414, turn(4, .58, Math.PI / 4)], 5: [.37, turn(5, .625, Math.PI)], 6: [.333, [[0, 0], ...turn(5, .66, Math.PI)]], 7: [.333, [[0, 0], ...turn(6, .66, Math.PI / 6)]], 8: [.302, [[0, 0], ...turn(7, .69, Math.PI)]] };
  const px = v => v.toFixed(1) + 'px', cache = new Map(), FONT = 'Fredoka, "Arial Rounded MT Bold", "Hiragino Maru Gothic ProN", sans-serif';

  /** The picture, and what is in it: { im, full } or { im, box: [x, y, w, h] } = the part that isn't white (shares of the picture). */
  function picture(it, then) {
    let m = cache.get(it.image); if (!m) { m = { im: new Image(), wait: [] }; cache.set(it.image, m); m.im.onload = () => { measure(m); m.ok = true; m.wait.splice(0).forEach(f => f()); }; m.im.src = it.image; } if (!m.ok && then) m.wait.push(then); return m;
  }
  function measure(m) {
    const N = 64, cv = document.createElement('canvas'), w = m.im.naturalWidth || 1, hh = m.im.naturalHeight || 1; cv.width = cv.height = N; m.full = true; m.box = [0, 0, 1, 1]; m.ratio = w / hh;
    try {
      const x = cv.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.drawImage(m.im, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data, dark = (a, b) => { const i = (b * N + a) * 4; return Math.min(d[i], d[i + 1], d[i + 2]) < 238; };
      let edge = 0, x0 = N, x1 = -1, y0 = N, y1 = -1; for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) if (dark(a, b)) { if (a < 1 || b < 1 || a > N - 2 || b > N - 2) edge++; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
      if (edge < N * 4 * .3 && x1 > x0 && y1 > y0) { m.full = false; m.box = [x0 / N, y0 / N, (x1 - x0 + 1) / N, (y1 - y0 + 1) / N]; }
    } catch (e) { /* it stays a photo */ }
  }
  /** Break a text into lines as big as they fit in w x hh: { f, lines }. */
  function wrap(x, text, w, hh, max) {
    const words = String(text).split(' '); for (let f = max; f > 7; f *= .94) { x.font = '700 ' + f + 'px ' + FONT; const lines = []; let cur = ''; words.forEach(q => { const t = cur ? cur + ' ' + q : q; if (cur && x.measureText(t).width > w) { lines.push(cur); cur = q; } else cur = t; }); lines.push(cur); if (lines.length * f * 1.02 <= hh && lines.every(l => x.measureText(l).width <= w)) return { f, lines }; } return { f: 7, lines: [text] };
  }

  function make(look) {
    const [col, name, EYES] = LOOK[look], cv = h('canvas', { class: 'tu-cv' }), art = (n, cls) => h('img', { src: 'pics/pdg/' + n + '.svg', class: cls, alt: '', draggable: 'false' });
    const mouths = ['grin', 'oh', 'sad'].map(m => { const e = art('penalty/mouth-' + m, 'tu-mouth ' + m); e.dataset.m = m; return e; }), pupils = EYES.map(() => h('i', { class: 'tu-pupil' })), wear = h('div', { class: 'tu-wear' });
    const el = h('div', { class: 'tu' }, art('spot/' + look, 'tu-body'), cv, wear, mouths, pupils), A = { el, look, col, name, R: 100, k: .2, x: 0, foot: 0, cells: [], words: false, grow: 1, p: { dx: 0, dy: 0, r: 0, sx: 1, sy: 1 }, buttons: [] };
    let mv = null, t = Math.random() * 9, eye = null, blink = 2 + Math.random() * 3, was = '', moods = 0;
    A.size = R => {
      const k = A.k = R / 500, D = 2 * R; A.R = R; el.style.width = px(1300 * k); el.style.height = px(1380 * k); el.style.transformOrigin = px(650 * k) + ' ' + px(1366 * k); cv.style.left = px(650 * k - R); cv.style.top = px(750 * k - R); cv.style.width = cv.style.height = px(D);
      Object.assign(wear.style, { left: px(120 * k), top: px(220 * k), width: px(1060 * k), height: px(1060 * k) }); pupils.forEach((e, i) => { const r = EYES[i][2] * .5 * k; Object.assign(e.style, { width: px(2 * r), height: px(2.1 * r), left: px(EYES[i][0] * k - r), top: px(EYES[i][1] * k - r) }); });
      const mw = { grin: 184, oh: 80, sad: 164 }; mouths.forEach(e => { const w = mw[e.dataset.m] * k; e.style.width = px(w); e.style.left = px(650 * k - w / 2); e.style.top = px((e.dataset.m === 'grin' ? 264 : 272) * k); }); A.buttons.forEach((b, i) => b && place(b, i)); A.paint();
    };
    A.at = (x, foot) => { A.x = x; A.foot = foot; was = ''; }; A.mid = () => ({ x: A.x + A.p.dx, y: A.foot + A.p.dy - 616 * A.k }); A.head = () => ({ x: A.x + A.p.dx, y: A.foot + A.p.dy - 1210 * A.k });
    /** What is in the tummy. words = the written words, else the pictures. core = one of them is in the middle, also when there are five (behind the first button of the shirt). */
    A.set = (list, words, core) => {
      A.words = !!words; const n = list.length;
      if (words) {   // one word in each row, the long ones where the tummy is wide
        const top = -.72, hh = 1.62 / n, rows = list.map((_, i) => { const y = top + hh * (i + .5), far = Math.min(.985, Math.max(Math.abs(y - hh * .42), Math.abs(y + hh * .42))); return { y, w: 2 * Math.sqrt(1 - far * far) * .95 }; }).sort((a, b) => b.w - a.w), long = list.slice().sort((a, b) => norm(b.word).length - norm(a.word).length);
        A.cells = long.map((it, i) => ({ it, x: 0, y: rows[i].y, w: rows[i].w, h: hh, r: hh / 2, a: (Math.random() - .5) * 7 }));
      } else { const five = core && n === 5, [r, at] = five ? [PACK[6][0], [PACK[6][1][0], ...shuffle(PACK[6][1].slice(1)).slice(0, 4)]] : PACK[Math.min(8, Math.max(1, n))], q = (Math.random() - .5) * (n > 2 ? .3 : .12); A.cells = list.map((it, i) => ({ it, x: at[i][0] * Math.cos(q) - at[i][1] * Math.sin(q), y: at[i][0] * Math.sin(q) + at[i][1] * Math.cos(q), r, s: .88 + Math.random() * .12, a: (Math.random() - .5) * 44 })); }
      A.paint();
    };
    A.paint = () => {
      const R = A.R, dpr = Math.min(2, window.devicePixelRatio || 1), n = Math.round(2 * R * dpr); if (cv.width !== n) cv.width = cv.height = n; const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, n, n); x.setTransform(R * dpr, 0, 0, R * dpr, n / 2, n / 2); if (A.grow <= 0) return; x.beginPath(); x.arc(0, 0, .99, 0, 7); x.clip(); x.fillStyle = '#fff'; x.fill();   // a white floor: the white of a picture disappears on it
      A.cells.forEach(o => {
        const g = A.grow * (o.g == null ? 1 : o.g); if (g <= 0) return; x.save(); x.translate(o.x, o.y); x.scale(g, g); x.globalAlpha = o.dim ? .13 : 1;
        if (A.words) {
          if (!o.fit || o.fit.R !== R) { const u = R; x.save(); x.scale(1 / u, 1 / u); o.fit = Object.assign(wrap(x, caseWord(norm(o.it.word)), o.w * u * .93, o.h * u * .9, Math.min(u * .3, o.h * u * .8)), { R }); x.restore(); }
          x.rotate(o.a * Math.PI / 180); if (o.hit) { x.beginPath(); const hh = o.h * .47, ww = o.w * .49, q = hh * .7; if (x.roundRect) x.roundRect(-ww, -hh, 2 * ww, 2 * hh, q); else x.rect(-ww, -hh, 2 * ww, 2 * hh); x.fillStyle = o.hit; x.fill(); x.lineWidth = .03; x.strokeStyle = '#000'; x.stroke(); }
          x.scale(1 / R, 1 / R); x.font = '700 ' + o.fit.f + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; o.fit.lines.forEach((l, i) => x.fillText(l, 0, (i - (o.fit.lines.length - 1) / 2) * o.fit.f * 1.02 + o.fit.f * .04));
        } else {
          if (o.hit) { x.beginPath(); x.arc(0, 0, o.r * .97, 0, 7); x.lineWidth = .1; x.strokeStyle = '#000'; x.stroke(); x.lineWidth = .06; x.strokeStyle = o.hit; x.stroke(); }
          x.rotate(o.a * Math.PI / 180); const D = 2 * o.r * o.s * (o.hit ? .93 : 1);
          if (o.it.image) {
            const m = picture(o.it, () => A.paint()); if (!m.ok) { x.restore(); return; } const w1 = m.ratio > 1 ? 1 : m.ratio, h1 = m.ratio > 1 ? 1 / m.ratio : 1;
            if (m.full) { const a = D * .85, w = a * w1, hh = a * h1, q = Math.min(w, hh) * .3; x.beginPath(); if (x.roundRect) x.roundRect(-w / 2, -hh / 2, w, hh, q); else x.rect(-w / 2, -hh / 2, w, hh); x.save(); x.clip(); x.drawImage(m.im, -w / 2, -hh / 2, w, hh); x.restore(); x.lineWidth = .02; x.strokeStyle = '#000'; x.stroke(); }
            else { const [bx, by, bw, bh] = m.box, cw = bw * w1, ch = bh * h1, S = Math.min(D * .97 / Math.max(cw, ch), D * 1.13 / Math.hypot(cw, ch)); x.globalCompositeOperation = 'multiply'; x.drawImage(m.im, -(bx + bw / 2) * w1 * S, -(by + bh / 2) * h1 * S, w1 * S, h1 * S); x.globalCompositeOperation = 'source-over'; }
          } else if (o.it.emoji) { x.scale(1 / R, 1 / R); x.font = D * R * .72 + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(o.it.emoji, 0, D * R * .04); }
        }
        x.restore();
      });
    };
    /** Which picture is at this point of the stage? -1 = his tummy, but no picture; null = not on him. */
    A.hit = (x, y) => { const m = A.mid(), a = (x - m.x) / A.R, b = (y - m.y) / A.R; if (Math.hypot(a, b) > 1.13) return null; let best = -1, d0 = 9; A.cells.forEach((o, i) => { const d = A.words ? Math.abs(b - o.y) / (o.h * .52) : Math.hypot(a - o.x, b - o.y) / (o.r * 1.12); if (d < 1 && d < d0) { d0 = d; best = i; } }); return best; };
    A.where = i => { const m = A.mid(), o = A.cells[i]; return { x: m.x + o.x * A.R, y: m.y + o.y * A.R, r: o.r * A.R }; };
    A.lookAt = (x, y) => { eye = x == null ? null : { x, y }; }; A.face = (m, secs) => { A.mood = m; mouths.forEach(e => { e.style.visibility = e.dataset.m === m ? '' : 'hidden'; }); moods = secs || 0; }; A.face('grin');

    /* ---------- the shirt: three buttons, from the top; the middle one goes first ---------- */
    const BY = [-248, 0, 262], place = (b, i) => { const s = 132 * A.k; Object.assign(b.style, { width: px(s), height: px(s), left: px(530 * A.k - s / 2), top: px((530 + BY[i]) * A.k - s / 2) }); };
    A.shirt = (style, k) => { if (!style) { wear.replaceChildren(); A.buttons = []; A.style = ''; return; } if (A.style !== style) { A.style = style; A.shirts = [0, 1, 2].map(i => art('spot/shirt-' + style + '-' + i, 'tu-shirt')); A.buttons = BY.map(() => art('spot/button', 'tu-b')); wear.replaceChildren(...A.shirts, ...A.buttons); A.buttons.forEach(place); } A.shirts.forEach((e, i) => { e.style.visibility = i === k ? '' : 'hidden'; }); };
    /** Button i leaves the shirt: where it was, in pixels of the stage. */
    A.lose = i => { const m = A.mid(), b = A.buttons[i]; if (b) b.style.visibility = 'hidden'; return { x: m.x, y: m.y + BY[i] * A.k, s: 132 * A.k }; };
    A.wear = wear;

    /* ---------- how he moves ---------- */
    A.act = (secs, fn, cb) => { const old = mv; mv = { t: 0, s: secs, fn, cb }; if (old && old.cb) old.cb(); }; A.stop = () => { mv = null; Object.assign(A.p, { dx: 0, dy: 0, r: 0, sx: 1, sy: 1 }); was = ''; };
    A.busy = () => !!mv;
    A.frame = dt => {
      t += dt; if (mv) { const m = mv; m.t += dt; const v = Math.min(1, m.t / m.s); m.fn(v, A.p); if (v >= 1 && mv === m) { mv = null; if (m.cb) m.cb(); } } if (moods && (moods -= dt) <= 0) A.face('grin');
      const p = A.p, s = 'translate(' + px(A.x + p.dx - 650 * A.k) + ',' + px(A.foot + p.dy - 1366 * A.k) + ') rotate(' + p.r.toFixed(2) + 'deg) scale(' + p.sx.toFixed(3) + ',' + p.sy.toFixed(3) + ')'; if (s !== was) el.style.transform = was = s;
      blink -= dt; if (blink < -.13) blink = 2.4 + Math.random() * 4; pupils.forEach((e, i) => { const [ex, ey, er] = EYES[i], X = A.x + p.dx + (ex - 650) * A.k, Yy = A.foot + p.dy + (ey - 1366) * A.k, q = eye || { x: X + Math.sin(t * .6) * 300, y: Yy + 160 + Math.cos(t * .9) * 60 }, an = Math.atan2(q.y - Yy, q.x - X), d = er * .4 * A.k; e.style.transform = 'translate(' + px(Math.cos(an) * d) + ',' + px(Math.sin(an) * d) + ')' + (blink < 0 ? ' scale(1.1,.12)' : ''); });
    };
    return A;
  }
  return { make, LOOK, picture, wrap, PACK, names: Object.keys(LOOK) };
})();

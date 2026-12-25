'use strict';
/* ===================== MAGIC EYES: who takes the cards, and how (25 Dec 2026; Mark: "I want characters in this game") =====================
   The game itself is js/pdg/magic-eyes.js. Each one here: face = his picture for the end of the round, one = his name in the cast (he joins the line of friends),
   take(K) = he makes the card K.d go away, about 1.5 to 2 s, then K.done(); give(K) = after the class has said the word he brings it back the same way, then K.found().
   He may still be on his way out after that: what he left behind is cleared up by itself (K.over()). A new entry joins the mix by itself. Drawings: tools/draw_eyes.py.
   K = kit() in magic-eyes.js: x, y = the middle of the card's place, w, h = its size, top / foot = its upper and lower edge, u = a unit, W, H = the stage, side = 1 when there is more room on
   the right of it (else -1); card(x, y, k, r, kx, ky) = the card with its middle there, k = its size, kx / ky = only its width / height; z(n) = how far in front it is; hide();
   actor(pictures, width / height, height, z) = somebody (x, y = his feet; to, hop, gone); go(h, z) = Go; tween(secs, fn(e, v), then), later(fn, secs); layer(z) = an empty drawing as big as the stage.
   PdgOops = what comes out first now and then, before the real card ("No!"). */
const PdgOops = [
  ['case/sock', .79, 'squirm', 'case/stink'], ['case/pants', 1.3, 'swish'], ['lava/duck', 1.17, 'quack'], ['case/teeth', 1.4, 'clank'], ['sky/cactus', .69, 'boing'], ['croc/snackfish', 2.1, 'splat'], ['croc/brush', 3.6, 'wipe']
];
const PdgTricks = (() => {
  const lerp = (a, b, e) => a + (b - a) * e, sin = Math.sin, PI = Math.PI, svg = n => h('img', { src: 'pics/pdg/' + n + '.svg', alt: '', draggable: 'false' });
  /** A little spring at the end: goes past 1 and comes back. */
  const back = v => 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2);
  /** The card is there: it settles with a small bump. */
  const land = (K, then) => { K.fx('place'); K.tween(.24, (e, v) => K.card(K.x, K.y, 1 + .07 * sin(v * PI), 3 * sin(v * PI * 2) * (1 - v)), then || K.found); };
  /** Small stars that fly apart from the place of the card. */
  const stars = (K, x, y, far, n) => {
    const l = K.layer(9), S = Array.from({ length: n || 9 }, (_, i) => ({ a: (i + Math.random() * .6) / (n || 9) * PI * 2, d: far * (.7 + Math.random() * .5), s: K.u * (.2 + Math.random() * .2), c: K.S.COLS[i % 6] })), P = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .45 : 1, a = i * PI / 5 - PI / 2; return (Math.cos(a) * r).toFixed(2) + ' ' + (sin(a) * r).toFixed(2); }).join('L');
    K.tween(.55, (e, v) => { l.innerHTML = S.map(o => { const q = 1 - (1 - v) * (1 - v), s = o.s * (v < .2 ? v * 5 : 1.25 * (1 - v)); return '<path d="M' + P + 'Z" transform="translate(' + (x + Math.cos(o.a) * o.d * q).toFixed(1) + ' ' + (y + sin(o.a) * o.d * q).toFixed(1) + ') rotate(' + (v * 200).toFixed(0) + ') scale(' + Math.max(.01, s).toFixed(1) + ')" fill="' + o.c + '" stroke="#000" stroke-width=".32" stroke-linejoin="round"/>'; }).join(''); }, () => { l.innerHTML = ''; });
  };
  /** Somebody jumps in from below and lands at x, foot. */
  const inn = (K, a, x, foot, then, spin) => { a.x = x; a.y = K.H + a.h * 1.1; K.fx('zip'); a.hop(x, foot, .42, K.u * 1.1, () => { K.fx('hop'); a.bump(); if (then) then(); }, spin); };
  /** … and out again, off the lower edge. */
  const out = (K, a, spin) => a.hop(a.x + K.side * K.u * .8, K.H + a.h * 1.3, .5, K.u * 1.4, () => { a.bye(); K.over(); }, spin);

  /* ---------- Go folds the card into a paper plane and flies away on it ---------- */
  const seat = (p, G, gh, r) => { const a = (r || 0) * PI / 180, k = p.h * .56 * p.sy; G.pose({ x: p.x + sin(a) * k, y: p.y - Math.cos(a) * k, h: gh }, r || 0, .55 + .3 * sin(p.t * 14)); };
  const plane = { face: 'go', take(K) {
    const { x, y, w, h, u } = K, gh = Math.min(u * 2.5, h * .62), G = K.go(gh, 9), pw = Math.min(w * 1.15, u * 5), p = K.actor([svg('eyes/plane')], 560 / 300, pw * 300 / 560, 8); p.y = -999; p.t = 0; G.start(x, K.H + gh); K.fx('zip');
    G.leap({ x, y: y + h * .3, h: gh }, .42, u * 1.2, () => { K.fx('thump'); K.z(7);
      K.tween(.34, (e, v) => { K.card(x, y + h * .3 * e, 1, sin(v * 30) * 4, lerp(1, .8, e), lerp(1, .08, e)); G.lift(sin(v * PI) * u * .8); }, () => { K.hide(); K.fx('flip'); p.x = x; p.y = y + h * .3 + p.h * .5; const y0 = p.y, low = Math.min(y0, gh + p.h * .5);
        K.tween(.3, (e, v) => { p.sx = p.sy = back(v); p.r = -6 * sin(v * PI); p.x = x - u * .35 * e; p.t += .02; seat(p, G, gh, p.r); }, () => { K.fx('swish'); K.done(); const x0 = p.x;
          K.tween(.95, (_, v) => { const g = v * v * (1.5 - .5 * v), d = K.W + u * 5 - x0; p.t += .016; p.x = x0 + d * g; p.y = Math.max(low, y0 - sin(v * PI * 1.1) * u * 1.1 - g * y0 * .35); p.r = -17 * sin(Math.min(1, v * 1.6) * PI * .5) + 6 * sin(v * 9); seat(p, G, gh, p.r); }, () => { p.bye(); K.over(); }); }); }); });
  }, give(K) {
    const { x, y, w, h, u } = K, gh = Math.min(u * 2.5, h * .62), G = K.go(gh, 9), pw = Math.min(w * 1.15, u * 5), p = K.actor([svg('eyes/plane')], 560 / 300, pw * 300 / 560, 8), y1 = y + h * .3 + p.h * .5; p.t = 0; K.fx('swish');
    K.tween(.8, (e, v) => { const q = 1 - (1 - v) * (1 - v); p.t += .016; p.x = lerp(-u * 4, x, q); p.y = Math.max(Math.min(y1, gh + p.h * .5), lerp(y1 * .7, y1, e) - sin(v * PI) * u * .7); p.r = lerp(9, 0, e); seat(p, G, gh, p.r); }, () => { K.fx('flip');
      G.leap({ x: x + K.side * u, y: K.H + gh * 1.2, h: gh }, .6, u * 1.7, K.over, 1); K.z(8); K.tween(.32, (e, v) => { p.sy = 1 - e; p.sx = 1 - .5 * e; K.card(x, lerp(y + h * .3, y, e), 1, 0, lerp(.8, 1, e), Math.max(.05, back(v))); }, () => { p.bye(); land(K); }); });
  } };

  /* ---------- a zip in the air: Teehee is behind it, and pulls the card in ---------- */
  /** a = how far it is open (the slider's place, 0 to 1), k = how wide, up = how far Teehee is out. */
  const zip = K => {
    const { x, w, h, u } = K, l = K.layer(8), id = 'zp' + Math.random().toString(36).slice(2, 8), T = K.top + h * .03, L = h * .94, src = K.S.img('cast/teehee').src, th = h * .66, tw = th * 392 / 460;
    l.innerHTML = '<defs><clipPath id="' + id + '"><path/></clipPath></defs><path class="in"/><g clip-path="url(#' + id + ')"><image href="' + src + '" width="' + tw + '" height="' + th + '"/></g><path class="a" fill="none" stroke="#000" stroke-linejoin="round" stroke-width="' + u * .34 + '"/><path class="b" fill="none" stroke="#FFD430" stroke-width="' + u * .2 + '" stroke-dasharray="' + u * .13 + ' ' + u * .1 + '"/><g class="s"><rect x="' + -u * .2 + '" y="' + -u * .22 + '" width="' + u * .4 + '" height="' + u * .4 + '" rx="' + u * .1 + '" fill="#F03E40" stroke="#000" stroke-width="' + u * .1 + '"/><path d="M' + -u * .12 + ' ' + u * .2 + 'h' + u * .24 + 'v' + u * .5 + 'h' + -u * .24 + 'Z" fill="#fff" stroke="#000" stroke-width="' + u * .1 + '" stroke-linejoin="round"/></g>';
    const [cp, inn, im, A, B, S] = ['clipPath path', '.in', 'image', '.a', '.b', '.s'].map(q => l.querySelector(q));
    return { l, set(a, k, up, shake) { const y1 = T + L * a, m = w * .5 * k, c = (s, t) => 'C' + (x + s * m * 1.25) + ' ' + (T + L * a * .28) + ' ' + (x + s * m * 1.25) + ' ' + (T + L * a * .72) + ' ' + x + ' ' + (t ? y1 : T), d = a < .02 ? 'M' + x + ' ' + T : 'M' + x + ' ' + T + c(1, 1) + 'C' + (x - m * 1.25) + ' ' + (T + L * a * .72) + ' ' + (x - m * 1.25) + ' ' + (T + L * a * .28) + ' ' + x + ' ' + T + 'Z';
      [cp, inn, A, B].forEach(e => e.setAttribute('d', d)); im.setAttribute('x', x - tw / 2 + (shake || 0)); im.setAttribute('y', T + L * .98 - th * up * 1.2); S.setAttribute('transform', 'translate(' + x + ' ' + y1 + ')'); } };
  };
  const zipper = { face: 'cast/teehee', one: 'teehee', take(K) {
    const { x, y, u } = K, Z = zip(K); K.z(7); K.fx('rip'); Z.set(0, 0, 0);
    K.tween(.36, e => Z.set(e, .7 * e, .2), () => { K.fx('tickle'); K.tween(.5, (e, v) => Z.set(1, .7 + .05 * sin(v * 20), .2 + .75 * back(Math.min(1, v * 2)), sin(v * 40) * u * .05), () => { K.fx('swish');
      K.tween(.36, (e, v) => { K.card(x, y, 1, sin(v * 9) * 3, lerp(1, .03, e * e), lerp(1, .84, e)); Z.set(1, .7 + .22 * sin(v * PI), .95 - .1 * e); }, () => { K.hide(); K.fx('gulp'); K.done(); K.tween(.16, (e, v) => Z.set(1, .7 + .1 * sin(v * PI), .85), () => { K.fx('rip', .3, 1.25); K.tween(.3, e => Z.set(1 - e, .7 * (1 - e * .8), .85 - .85 * e), () => { Z.l.innerHTML = ''; K.over(); }); }); }); }); });
  }, give(K) {
    const { x, y, u } = K, Z = zip(K); K.fx('rip'); K.tween(.32, e => Z.set(e, .7 * e, .2), () => { K.fx('tickle'); K.tween(.4, (e, v) => Z.set(1, .7, .2 + .75 * back(Math.min(1, v * 1.8)), sin(v * 40) * u * .05), () => { K.fx('boing'); K.z(9);
      K.tween(.32, (e, v) => { K.card(x, y, 1, 0, Math.max(.03, back(v)), lerp(.84, 1, e)); Z.set(1, .7 * (1 - e * .4), .95 - e); }, () => { Z.l.innerHTML = ''; K.over(); land(K); }); }); });
  } };

  /* ---------- Grandma tidies up with her hoover ---------- */
  /** She looks to the left, so d = 1 when she stands on the right of the card. The hoover is as long as 1.05 of her height. */
  const granny = K => {
    const { u, h } = K, hh = Math.min(u * 4.7, h * 1.12), far = Math.min(K.w * .5, u * 1.9) + hh * .42, d = K.x + far + hh * .4 < K.W ? 1 : -1, a = K.actor([K.S.img('gran'), K.S.img('gran-look'), K.S.img('gran-yes')], 659 / 800, hh, 8), v = K.actor([svg('eyes/hoover')], 540 / 300, hh * .5, 9), b = K.actor([svg('eyes/bag')], 300 / 260, hh * .3, 9), G = { a, v, b, fat: 1, dx: 0, tilt: 0 };
    a.face = v.face = b.face = d; G.d = d; G.out = d > 0 ? K.W + hh : -hh; G.at = K.x + d * far; G.secs = clamp(Math.abs(G.out - G.at) / K.W * .9, .45, .8);
    G.set = x => { a.x = x + d * G.dx; v.x = a.x - d * hh * .3; v.y = a.y - hh * .2 + a.dy; v.r = d * (4 + G.tilt); b.x = a.x - d * hh * .2; b.y = a.y - hh * .19 + a.dy; b.sx = G.fat; b.sy = G.fat; };
    G.mouth = () => ({ x: v.x - d * v.w * .46, y: v.y - v.h * .42 }); a.dy = 0; a.y = Math.min(K.H - u * .1, K.foot + u * .3);
    G.walk = (x, s, then) => { const x0 = a.x - d * G.dx; if (x0 !== x) { const f = x > x0 ? -1 : 1; if (then && Math.abs(x - G.out) < 1) a.face = v.face = b.face = f; } K.tween(s, (e, q) => { a.dy = -Math.abs(sin(q * PI * 3)) * u * .22; G.set(lerp(x0, x, e)); a.lift = a.dy; a.r = sin(q * PI * 6) * 3; }, () => { a.lift = a.dy = a.r = 0; if (then) then(); }); };
    a.x = G.out; G.set(G.out); G.bye = () => { [a, v, b].forEach(o => o.bye()); K.over(); }; return G;
  };
  const hoover = { face: 'gran-yes', take(K) {
    const { x, y, u } = K, G = granny(K); K.fx('hop'); G.walk(G.at, G.secs, () => { K.z(7); K.fx('breath');
      K.tween(.4, (e, v) => { G.tilt = sin(v * 60) * 2; G.set(G.at); const m = G.mouth(); K.card(lerp(x, m.x, .07 * e), y, 1, sin(v * 46) * 2.5 * e, 1 + .04 * e, 1 - .05 * e); }, () => { K.fx('slide');
        K.tween(.42, (e, v) => { const g = v * v, m = G.mouth(); G.tilt = sin(v * 60) * 3; G.fat = 1 + .1 * v; G.set(G.at); K.card(lerp(x, m.x, g), lerp(y, m.y, g), 1, G.d * -20 * g + sin(v * 40) * 3, lerp(1, .06, g), lerp(1, .22, Math.pow(v, 1.4))); }, () => { K.hide(); K.fx('gulp'); K.done();
          K.tween(.3, (e, v) => { G.fat = 1 + .55 * back(v); G.tilt = 5 * sin(v * 20) * (1 - v); G.a.pic(v > .3 ? 2 : 0); G.a.lift = -sin(v * PI) * u * .5; G.set(G.at); }, () => { K.later(() => { G.a.pic(0); G.walk(G.out, G.secs, G.bye); }, .12); }); }); }); });
  }, give(K) {
    const { x, y, u } = K, G = granny(K); G.fat = 1.55; G.set(G.out); K.fx('hop'); G.walk(G.at, G.secs, () => { K.fx('hmm');
      K.tween(.5, (e, v) => { G.a.pic(1); G.fat = 1.55 + .22 * sin(v * 26) * v; G.tilt = sin(v * 34) * 4 * v; G.set(G.at); }, () => { K.fx('burp'); K.z(9);
        K.tween(.34, (e, v) => { const m = G.mouth(); G.fat = lerp(1.7, 1, back(v)); G.dx = u * .55 * sin(v * PI * .5); G.tilt = -8 * (1 - v); G.set(G.at); K.card(lerp(m.x, x, e), lerp(m.y, y, e) - sin(v * PI) * u * .4, lerp(.1, 1, back(v)), G.d * 200 * (1 - e)); }, () => { land(K); G.a.pic(2); K.later(() => { G.a.pic(0); G.dx = 0; G.walk(G.out, G.secs, G.bye); }, .4); }); }); });
  } };

  /* ---------- Tada, the magician: a cloth over it … ta-da! ---------- */
  const cloth = { face: 'cast/tada', one: 'tada', take(K) {
    const { x, y, w, h, u, side } = K, hh = Math.min(u * 3.3, h * .8), a = K.actor([K.S.img('cast/tada')], 447 / 460, hh, 9), ch = h * 1.13, cl = K.actor([svg('eyes/cloth')], w * 1.13 / ch, ch, 8), X = x + side * w * .44; cl.x = x; cl.y = -99;
    inn(K, a, X, K.foot + u * .15, () => { K.z(7); K.fx('swish');
      K.tween(.36, (e, v) => { cl.y = lerp(K.top - h * .35, K.top + ch * .955, e); cl.sy = lerp(.35, 1, e); cl.r = 9 * sin(v * PI) * side; a.lift = -sin(v * PI) * u * .5; }, () => { K.hide(); K.fx('softtick');
        K.tween(.42, (e, v) => { cl.sx = 1 + .02 * sin(v * 24); a.r = sin(v * 20) * 6; }, () => { a.r = 0; K.fx('magic'); const cy = cl.y;
          K.tween(.24, (e, v) => { cl.x = lerp(x, X + side * hh * .3, e); cl.y = lerp(cy, a.y - hh * .55, e); cl.sx = lerp(1, .2, e); cl.sy = lerp(1, .3, e); cl.r = side * 60 * e; }, () => { stars(K, x, y, w * .62); K.done(); K.tween(.34, (e, v) => { a.sy = 1 + .1 * sin(v * PI * 2); a.lift = -sin(v * PI) * u * .7; cl.y = a.y - hh * .55 + a.lift; }, () => { cl.bye(); out(K, a, 1); }); }); }); }); });
  }, give(K) {
    const { x, y, w, h, u, side } = K, hh = Math.min(u * 3.3, h * .8), a = K.actor([K.S.img('cast/tada')], 447 / 460, hh, 9), ch = h * 1.13, cl = K.actor([svg('eyes/cloth')], w * 1.13 / ch, ch, 8), X = x + side * w * .44, foot = K.top + ch * .955; cl.x = x; cl.y = -99;
    inn(K, a, X, K.foot + u * .15, () => { K.fx('swish');
      K.tween(.32, (e, v) => { cl.y = lerp(K.top - h * .35, foot, e); cl.sy = lerp(.6, .3, e); cl.sx = 1.05; a.lift = -sin(v * PI) * u * .4; }, () => { K.fx('boing');
        K.tween(.4, (e, v) => { cl.sy = lerp(.3, 1, back(v)); cl.sx = 1; a.r = sin(v * 18) * 6; }, () => { a.r = 0; K.fx('magic'); K.z(7); K.card(x, y, 1, 0);
          K.tween(.26, (e, v) => { cl.x = lerp(x, X + side * hh * .3, e); cl.y = lerp(foot, a.y - hh * .55, e); cl.sx = lerp(1, .2, e); cl.sy = lerp(1, .3, e); cl.r = side * 60 * e; }, () => { stars(K, x, y, w * .62); cl.bye(); land(K); out(K, a, 1); }); }); }); });
  } };

  /* ---------- a giant rubber with the red one on it: the card is rubbed out. He draws it again with a giant pencil ---------- */
  const ROWS = 5, zig = (K, v) => { const { x, y, w, h } = K, n = ROWS * 2 - 1, q = Math.min(n - .0001, v * n), i = Math.floor(q), f = q - i, row = Math.floor(i / 2), dir = row % 2 ? -1 : 1, yy = r => y - h * .5 + h * (r + .5) / ROWS; return i % 2 ? { x: x + dir * w * .47, y: lerp(yy(row), yy(row + 1), f) } : { x: x + dir * lerp(-w * .47, w * .47, f), y: yy(row) }; };
  /** The white that lies over the card: everything the rubber has passed (a = from, b = to). It stays inside the card's place. */
  const white = K => { const { x, y, w, h, u } = K, l = K.layer(8), id = 'rb' + Math.random().toString(36).slice(2, 8), m = u * .17, N = 90, P = Array.from({ length: N + 1 }, (_, i) => zig(K, i / N)); l.innerHTML = '<defs><clipPath id="' + id + '"><rect x="' + (x - w / 2 - m) + '" y="' + (y - h / 2 - m) + '" width="' + (w + m * 2) + '" height="' + (h + m * 2) + '"/></clipPath></defs><path clip-path="url(#' + id + ')" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + h / ROWS * 1.5 + '"/>'; const e = l.querySelector('path[stroke]'); return { l, set(a, b) { const p = P.slice(Math.round(a * N), Math.round(b * N) + 1); e.setAttribute('d', p.length > 1 ? 'M' + p.map(o => o.x.toFixed(1) + ' ' + o.y.toFixed(1)).join('L') : ''); } }; };
  const rubber = { face: 'cast/red', one: 'red', take(K) {
    const { u, h, w } = K, hh = Math.min(u * 2.1, h * .5), a = K.actor([K.S.img('cast/red')], 340 / 303, hh, 9), r = K.actor([svg('eyes/rubber')], 300 / 230, Math.min(u * 2, h * .46), 9), W = white(K), p0 = zig(K, 0), bits = K.layer(8), dots = []; K.z(7); r.x = p0.x; r.y = K.H + r.h * 2; K.fx('zip');
    const on = () => { a.x = r.x; a.y = r.y - r.h * .86; }; r.hop(p0.x, p0.y + r.h * .5, .45, u * 1.2, () => { K.fx('thump'); r.bump(); K.fx('wipe');
      K.tween(1.05, (e, v) => { const p = zig(K, v), d = p.x - r.x; W.set(0, v); r.x = p.x; r.y = p.y + r.h * .5; r.r = clamp(d * .5, -12, 12); on(); a.r = clamp(-d * .8, -18, 18); if (Math.random() < .5) dots.push({ x: p.x, y: p.y + r.h * .3, vx: (Math.random() - .5) * u * 5, t: v });
        bits.innerHTML = dots.map(o => { const t = (v - o.t) * 1.05; return t > .4 ? '' : '<circle cx="' + (o.x + o.vx * t).toFixed(1) + '" cy="' + (o.y + 16 * u * t * t).toFixed(1) + '" r="' + u * .1 + '" fill="#FF74B4" stroke="#000" stroke-width="' + u * .05 + '"/>'; }).join(''); }, () => { K.hide(); W.l.innerHTML = bits.innerHTML = ''; K.done(); r.r = 0; K.tween(.2, (e, v) => { a.lift = -sin(v * PI) * u * .5; }, () => { r.hop(r.x + K.side * u, K.H + r.h * 4, .5, u * 1.5, () => { r.bye(); a.bye(); K.over(); }, 0, on); }); }); }, 0, on);
  }, give(K) {
    const { u, h } = K, hh = Math.min(u * 2, h * .46), a = K.actor([K.S.img('cast/red')], 340 / 303, hh, 9), s = Math.min(u * 3, h * .7), r = K.actor([svg('eyes/pencil')], 1, s, 9), W = white(K), at = p => { r.x = p.x + s * .43; r.y = p.y + s * .07; a.x = r.x + s * .33; a.y = r.y - s * .8; }, p0 = zig(K, 0); at({ x: p0.x, y: K.H + s }); K.fx('zip');
    K.tween(.36, (e, v) => at({ x: p0.x, y: lerp(K.H + s, p0.y, e) - sin(v * PI) * u }), () => { W.set(0, 1); K.z(7); K.card(K.x, K.y, 1, 0); K.fx('wipe', .3, 1.2); K.tween(1.05, (e, v) => { const p = zig(K, v); W.set(v, 1); a.r = sin(v * 60) * 7; at(p); }, () => { W.l.innerHTML = ''; land(K); a.r = 0; const p1 = zig(K, 1); K.tween(.45, (e, v) => at({ x: p1.x + u * 1.2 * v, y: p1.y + (K.H + s * 1.8 - p1.y) * v * v - sin(v * PI) * u * .8 }), () => { r.bye(); a.bye(); K.over(); }); }); });
  } };

  /* ---------- Clop kicks it up to the stars. Then he comes back with it on his back ---------- */
  const kick = { face: 'cast/clop', one: 'clop', take(K) {
    const { x, y, w, h, u } = K, hh = Math.min(u * 3.5, h * .85), a = K.actor([K.S.img('cast/clop')], 503 / 460, hh, 9), room = x - w * .5 > a.w * .75, d = room ? 1 : -1, X = x - d * (w * .36 + a.w * .5), foot = K.foot + u * .1; a.face = d; K.z(8);
    inn(K, a, X, foot, () => { K.fx('clop'); K.tween(.38, (e, v) => { a.r = 5 * d * sin(v * PI); a.sy = 1 - .06 * sin(v * PI); }, () => {
      K.tween(.16, e => { a.r = -d * 30 * e; a.dx = -d * a.w * .12 * e; a.lift = -u * .35 * e; }, () => { K.fx('thump'); const tx = x + d * Math.min(d > 0 ? K.W - x - u : x - u, u * 9), ty = u * 1.1; K.fx('fall', .24, 1.5);
        K.tween(.62, (e, v) => { const q = 1 - (1 - v) * (1 - v), s = lerp(1, .04, q); K.card(lerp(x, tx, q), lerp(y, ty, q) - sin(v * PI) * u * .8, s, d * 760 * q); a.r = -d * 30 * (1 - Math.min(1, v * 2.6)); a.lift = -u * .35 * (1 - Math.min(1, v * 2.6)); a.dx = -d * a.w * .12 * (1 - Math.min(1, v * 2.6)); }, () => { K.hide(); K.fx('star'); stars(K, tx, ty, u * .9, 5); K.done(); out(K, a); }); }); }); });
  }, give(K) {
    const { x, y, w, h, u } = K, hh = Math.min(u * 3.6, h * .85), a = K.actor([K.S.img('clop-run')], 502 / 460, hh, 9), k = Math.min(.62, u * 2.6 / Math.max(w, h)), foot = K.foot + u * .15, run = (v, n) => { a.lift = -Math.abs(sin(v * PI * n)) * u * .35; a.r = sin(v * PI * n * 2) * 5; }, hold = () => K.card(a.x + a.w * .16, a.y + a.lift - hh * .62 - h * k * .5, k, a.r - 6); a.x = K.W + a.w; a.y = foot; K.z(8); hold(); K.fx('clip');
    K.tween(.75, (e, v) => { a.x = lerp(K.W + a.w, x + a.w * .1, 1 - (1 - v) * (1 - v)); run(v, 5); hold(); }, () => { K.fx('skid'); const cx = a.x + a.w * .16, cy = a.y - hh * .62 - h * k * .5;
      K.tween(.4, (e, v) => { a.lift = 0; a.r = -14 * sin(v * PI); K.card(lerp(cx, x, e), lerp(cy, y, e) - sin(v * PI) * u * .9, lerp(k, 1, e), -6 + 366 * e); }, () => { land(K); K.fx('clip'); const x0 = a.x; K.tween(.6, (e, v) => { a.x = lerp(x0, -a.w, v * v); run(v, 4); }, () => { a.bye(); K.over(); }); }); });
  } };

  /* ---------- Ding swings in on a rope and knocks it away ---------- */
  const FROM = 62, swing = K => {   // FROM = how far to the side he starts, in degrees
    const { x, u, h } = K, hh = Math.min(u * 3.2, h * .8), d = K.side, l = K.layer(8), a = K.actor([K.S.img('ding')], 800 / 756, hh, 9), P = { x, y: -u * 4 }, L = K.y + hh * .5 - P.y;
    a.at = (deg, up) => { const q = deg * PI / 180, len = L - (up || 0), hx = P.x + sin(q) * (len - hh), hy = P.y + Math.cos(q) * (len - hh), fx = P.x + sin(q) * len, fy = P.y + Math.cos(q) * len; a.x = fx; a.y = fy; a.r = -deg; l.innerHTML = '<path d="M' + P.x + ' ' + P.y + 'L' + (hx + sin(q) * hh * .08) + ' ' + (hy + Math.cos(q) * hh * .08) + '" stroke="#000" stroke-width="' + u * .3 + '"/><path d="M' + P.x + ' ' + P.y + 'L' + hx + ' ' + hy + '" stroke="#FF9130" stroke-width="' + u * .12 + '"/>'; a.mid = { x: (hx + fx) / 2, y: (hy + fy) / 2 }; };
    a.d = d; a.off = () => { l.innerHTML = ''; a.bye(); K.over(); }; return a;
  };
  const ding = { face: 'ding', take(K) {
    const { x, y, u, W } = K, a = swing(K), d = a.d; K.z(7); K.fx('swish'); a.at(-d * FROM);
    K.tween(.58, (_, v) => a.at(-d * FROM * Math.cos(v * PI * .5) * (1 - .1 * v)), () => { K.fx('ding'); K.fx('thump', .3); const tx = d > 0 ? W + u * 5 : -u * 5;
      K.tween(.6, (e, v) => { K.card(lerp(x, tx, Math.pow(v, 1.25)), y - sin(v * PI * .8) * u * 2.2, 1 - .35 * v, d * 520 * v); }, () => { K.hide(); K.done(); });
      K.tween(.3, (_, v) => a.at(d * 24 * sin(v * PI * .5)), () => K.tween(.42, (e, v) => a.at(d * 24 * Math.cos(v * PI) * (1 - .4 * v)), () => K.tween(.42, (e, v) => a.at(-d * 14 * (1 - v), K.H * 1.1 * v * v), a.off))); });
  }, give(K) {
    const { x, y, w, h, u } = K, a = swing(K), d = a.d, k = .72, hold = () => K.card(a.mid.x, a.mid.y + a.h * .1, k, a.r * .6); K.z(8); K.fx('swish'); a.at(-d * FROM); hold(); a.el.style.zIndex = 7;
    K.tween(.7, (_, v) => { a.at(-d * FROM * Math.cos(v * PI * .5)); hold(); }, () => { K.fx('ding'); const x0 = a.mid.x, y0 = a.mid.y + a.h * .1; K.tween(.3, (e, v) => K.card(lerp(x0, x, e), lerp(y0, y, e), lerp(k, 1, back(v)), sin(v * PI) * 6 * d), () => land(K));
      K.tween(.3, (_, v) => a.at(d * 26 * sin(v * PI * .5)), () => K.tween(.5, (e, v) => a.at(d * 26 * (1 - v), K.H * 1.1 * v * v), a.off)); });
  } };

  /* ---------- Pop blows a bubble round it, and it floats away ---------- */
  const pops = (K, x, y, r) => { const l = K.layer(9), { u } = K; K.fx('pop'); K.tween(.26, (e, v) => { l.innerHTML = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * PI * 2, p = r * (.9 + .25 * e), q = r * (1.06 + .34 * e); return '<path d="M' + (x + Math.cos(a) * p) + ' ' + (y + sin(a) * p) + 'L' + (x + Math.cos(a) * q) + ' ' + (y + sin(a) * q) + '" stroke="#000" stroke-width="' + u * .14 * (1 - v * .7) + '" stroke-linecap="round"/>'; }).join(''); }, () => { l.innerHTML = ''; }); };
  const FILM = 'radial-gradient(closest-side, rgba(107,162,255,.1) 60%, rgba(107,162,255,.4) 90%, transparent 91%)', bubble = { take(K) {   // no face: Pop stands on the right all the time, and he jumps at the end anyway
   
    const { x, y, w, h, u, pop } = K, B = Math.max(w, h) * 1.02, b = K.actor([svg('climb/bubble')], 1, B, 8), k = .6, put = (X, Y, s, r) => { b.x = X; b.y = Y + B / 2; b.sx = s * (1 + .03 * sin(r)); b.sy = s * (1 - .03 * sin(r)); }; b.y = -9999; b.el.style.background = FILM; pop.chew(true); K.fx('breath', .24, 1.3);
    K.later(() => { pop.chew(false); pop.gulp(); K.fx('bubble'); const m = pop.mouth(); K.z(7);
      K.tween(.62, (e, v) => put(lerp(m.x, x, e), lerp(m.y, y, e) - sin(v * PI) * u * .9, lerp(.12, 1, v), v * 14), () => K.tween(.34, (e, v) => { K.card(x, y, lerp(1, k, back(v)), sin(v * 12) * 5); put(x, y, 1 + .05 * sin(v * PI), v * 16); }, () => { K.fx('lift'); K.done();
        K.tween(1.05, (_, v) => { const g = v * v * (1.4 - .4 * v), X = x + sin(v * 7) * u * .45, Y = y - (y + B) * g; put(X, Y, 1, v * 22); K.card(X, Y, k, sin(v * 7) * 12); }, () => { b.bye(); K.hide(); K.over(); }); })); }, .16);
  }, give(K) {
    const { x, y, w, h, u } = K, B = Math.max(w, h) * 1.02, b = K.actor([svg('climb/bubble')], 1, B, 8), k = .6; b.el.style.background = FILM; K.z(7); K.fx('bubble');
    K.tween(1, (e, v) => { const q = 1 - (1 - v) * (1 - v), X = x + sin(v * 7) * u * .5 * (1 - v), Y = lerp(-B, y, q); b.x = X; b.y = Y + B / 2; b.sx = 1 + .03 * sin(v * 20); b.sy = 1 - .03 * sin(v * 20); K.card(X, Y, k, sin(v * 7) * 12 * (1 - v)); }, () => { b.bye(); pops(K, x, y, B / 2); K.tween(.24, (e, v) => K.card(x, y, lerp(k, 1, back(v)), 0), () => { land(K); K.over(); }); });
  } };

  /* ---------- the one with the magic eye: he stares at the card until it is dizzy, and it flies into his eye ---------- */
  const EYE = { x: .512, y: .37, r: .118 }, stare = K => {   // where his eye is in the picture, and how big
    const { u, h, w, side } = K, hh = Math.min(u * 4.2, h * 1.02), e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', '0 0 406 450'); const cx = 406 * EYE.x, cy = 450 * EYE.y, R = 450 * EYE.r;
    e.innerHTML = '<g class="sp" style="visibility:hidden"><circle cx="' + cx + '" cy="' + cy + '" r="' + R * 1.25 + '" fill="#fff" stroke="#000" stroke-width="13"/><path fill="none" stroke="#000" stroke-width="11" stroke-linecap="round" d="M' + Array.from({ length: 44 }, (_, i) => { const a = i / 7, r = i / 43 * R * 1.02; return (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + sin(a) * r).toFixed(1); }).join('L') + '"/></g><g class="lid" style="visibility:hidden"><circle cx="' + cx + '" cy="' + cy + '" r="' + R * 1.32 + '" fill="#FF9130"/><path d="M' + (cx - R * 1.2) + ' ' + cy + 'Q' + cx + ' ' + (cy + R * 1.1) + ' ' + (cx + R * 1.2) + ' ' + cy + '" fill="none" stroke="#000" stroke-width="14" stroke-linecap="round"/></g>';
    const a = K.actor([K.S.img('cast/cyclops')], 406 / 450, hh, 9), sp = e.querySelector('.sp'), lid = e.querySelector('.lid'); e.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible'; a.el.append(e); a.X = K.x + side * (w * .5 + a.w * .3); if (a.X > K.W - a.w * .5 || a.X < a.w * .5) a.X = clamp(a.X, a.w * .5, K.W - a.w * .5);
    a.spin = t => { sp.style.visibility = t == null ? 'hidden' : 'visible'; if (t != null) { sp.style.transformOrigin = cx + 'px ' + cy + 'px'; sp.style.transform = 'rotate(' + (t * 57.3).toFixed(0) + 'deg)'; } }; a.wink = on => { lid.style.visibility = on ? 'visible' : 'hidden'; }; a.eye = () => ({ x: a.x + (EYE.x - .5) * a.w, y: a.y + (a.lift || 0) - a.h * (1 - EYE.y) }); return a;
  };
  /** Rings that travel from a to b. */
  const rings = (l, u, p, q, v, inwards) => { l.innerHTML = [0, 1, 2, 3].map(i => { const t = (v * 2.2 + i / 4) % 1, s = inwards ? 1 - t : t; return '<circle cx="' + lerp(p.x, q.x, s).toFixed(1) + '" cy="' + lerp(p.y, q.y, s).toFixed(1) + '" r="' + (u * (.35 + 1.25 * s)).toFixed(1) + '" fill="none" stroke="#000" stroke-width="' + u * .1 + '" opacity="' + (sin(Math.min(1, t * 1.05) * PI)).toFixed(2) + '"/>'; }).join(''); };
  const eye = { face: 'cast/cyclops', one: 'cyclops', take(K) {
    const { x, y, u } = K, a = stare(K), l = K.layer(8); K.z(7); inn(K, a, a.X, Math.min(K.H - u * .1, K.foot + u * .2), () => { K.fx('whirl');
      K.tween(.62, (e, v) => { a.spin(-v * 9); rings(l, u, a.eye(), K, v); K.card(x, y, 1 - .06 * e, sin(v * 13) * 13 * e); }, () => { const p = a.eye();
        K.tween(.5, (e, v) => { const g = v * v, d = Math.hypot(x - p.x, y - p.y) * (1 - g), a0 = Math.atan2(y - p.y, x - p.x) + g * 3.4; a.spin(-9 - v * 9); rings(l, u, p, K, .6 + v * .6, true); K.card(p.x + Math.cos(a0) * d, p.y + sin(a0) * d, lerp(.94, .03, g), 700 * g); }, () => { l.innerHTML = ''; K.hide(); K.fx('gulp'); K.done(); a.spin(null); a.wink(true); a.bump(); K.later(() => { a.wink(false); K.later(() => out(K, a, 1), .16); }, .28); }); }); });
  }, give(K) {
    const { x, y, u } = K, a = stare(K), l = K.layer(8); a.wink(true); inn(K, a, a.X, Math.min(K.H - u * .1, K.foot + u * .2), () => K.later(() => { a.wink(false); K.fx('whirl'); const p = a.eye(); K.z(10);
      K.tween(.4, (e, v) => { a.spin(v * 9); rings(l, u, p, K, v); }, () => K.tween(.45, (e, v) => { const g = e, d = Math.hypot(x - p.x, y - p.y) * g, a0 = Math.atan2(y - p.y, x - p.x) + (1 - g) * 3; a.spin(9 + v * 6); K.card(p.x + Math.cos(a0) * d, p.y + sin(a0) * d, lerp(.03, 1, g), -600 * (1 - g)); }, () => { l.innerHTML = ''; a.spin(null); land(K); out(K, a, 1); })); }, .15));
  } };

  /* ---------- Eek is very small and the card is very big ---------- */
  const eek = { face: 'cast/eek', one: 'eek', take(K) {
    const { x, y, w, h, u } = K, hh = Math.min(u * 2.1, h * .5), a = K.actor([K.S.img('cast/eek')], 383 / 460, hh, 9), foot = K.foot, k = .62, d = x < K.W * .4 ? -1 : 1, cy = foot - hh * .9 - h * k * .5; K.z(8);
    inn(K, a, x, foot, () => { K.fx('squeak'); K.tween(.3, (e, v) => { a.sy = 1 - .22 * sin(v * PI); K.card(x, lerp(y, cy, e), lerp(1, k, e), sin(v * 20) * 4); }, () => {
      K.tween(.62, (e, v) => { const s = sin(v * 11); a.x = x + s * u * .5; a.r = -s * 9; a.lift = -Math.abs(sin(v * 24)) * u * .12; K.card(a.x + s * u * .35, cy + a.lift, k, s * 15); }, () => { K.fx('run'); K.done(); const x0 = a.x, x1 = d > 0 ? K.W + w : -w; a.face = d;
        K.tween(.85, (_, v) => { a.x = lerp(x0, x1, Math.pow(v, 1.5)); a.lift = -Math.abs(sin(v * 26)) * u * .2; a.r = d * 8; K.card(a.x - d * u * .25, cy + a.lift, k, -d * 9 + sin(v * 26) * 5); }, () => { a.bye(); K.hide(); K.over(); }); }); }); });
  }, give(K) {
    const { x, y, w, h, u } = K, hh = Math.min(u * 2.1, h * .5), a = K.actor([K.S.img('cast/eek')], 383 / 460, hh, 9), foot = K.foot, k = .62, d = x < K.W * .4 ? 1 : -1, x0 = d > 0 ? -w : K.W + w, cy = foot - hh * .9 - h * k * .5; a.face = d; a.y = foot; K.z(8); K.fx('run');
    K.tween(.8, (_, v) => { a.x = lerp(x0, x, 1 - (1 - v) * (1 - v)); a.lift = -Math.abs(sin(v * 26)) * u * .2; a.r = d * 7 * (1 - v); K.card(a.x - d * u * .2, cy + a.lift, k, -d * 8 + sin(v * 26) * 5); }, () => { K.fx('squeak'); a.lift = a.r = 0;
      K.tween(.36, (e, v) => { a.sy = 1 - .2 * sin(v * PI); K.card(lerp(x - d * u * .2, x, e), lerp(cy, y, e) - sin(v * PI) * u * .5, lerp(k, 1, e), -d * 8 * (1 - e)); }, () => { land(K); K.tween(.4, (e, v) => { a.lift = -Math.abs(sin(v * PI * 2)) * u * .5; }, () => out(K, a)); }); });
  } };

  /* ---------- Zonk falls asleep on it, and he is much too heavy ---------- */
  const zonk = { face: 'cast/zonk', one: 'zonk', take(K) {
    const { x, y, w, h, u } = K, hh = Math.min(u * 3, h * .68), a = K.actor([K.S.img('cast/zonk')], 483 / 460, hh, 9), z = K.actor([svg('magic/zzz')], 1.1, hh * .5, 9), at = y + hh * .52; a.x = x; a.y = -hh * .2; z.y = -999; K.z(7); K.fx('fall', .2, 1.3);
    K.tween(.36, (_, v) => { a.y = lerp(-hh * .2, at, v * v); a.r = -50 * (1 - v); }, () => { K.fx('thump'); a.bump();
      K.tween(.7, (e, v) => { const b = sin(Math.min(1, v * 3) * PI) * u * .3; K.card(x, y + b + u * .25 * e, 1, sin(v * 16) * 3 * e); a.y = at + b + u * .25 * e; a.r = sin(v * 16) * 3 * e; z.x = x + hh * .5; z.y = a.y - hh * .8 - u * .5 * v; z.sx = z.sy = Math.min(1, v * 3); }, () => { z.bye(); K.fx('fall'); const d = K.H + h - y;
        K.tween(.5, (_, v) => { K.card(x, y + u * .25 + d * v * v, 1, 14 * v); a.y = at + u * .25 + d * v * v; a.r = 14 * v; }, () => { a.bye(); K.hide(); K.done(); K.fx('bonk'); K.over(); }); }); });
  }, give(K) {
    const { x, y, w, h, u, side } = K, hh = Math.min(u * 3, h * .68), a = K.actor([K.S.img('cast/zonk')], 483 / 460, hh, 9), at = y + hh * .52, d = K.H + h - y; a.x = x; K.z(7); K.fx('lift');
    K.tween(.85, (e, v) => { const q = (1 - e) * d; K.card(x, y + q, 1, sin(v * 20) * 2); a.y = at + q; a.r = sin(v * 20) * 2; }, () => { K.fx('zonk'); K.tween(.35, (e, v) => { a.sy = 1 + .05 * sin(v * PI * 2); }, () => { K.fx('slide'); land(K); a.hop(x + side * w * .5, K.H + hh * 1.5, .6, u * .5, () => { a.bye(); K.over(); }, side * .4); }); });
  } };
  return { plane, zipper, hoover, cloth, rubber, kick, ding, bubble, eye, eek, zonk };
})();

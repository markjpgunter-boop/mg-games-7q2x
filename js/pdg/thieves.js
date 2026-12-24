'use strict';
/* ===================== WHAT'S MISSING?: the other thieves (24 Dec 2026; Mark: "use other ideas of things that take the flashcard") =====================
   The monkey and the wind are in whats-missing.js. Each one here: name (More choices), take(K) = he comes and takes the card K.d, then
   K.done(); give(K) = after Go! the card comes back, then K.found(). Each takes 3 seconds or less. K = kit() in whats-missing.js. */
const PdgThieves = (() => {
  const NS = 'http://www.w3.org/2000/svg', svg = (html, vb) => { const e = document.createElementNS(NS, 'svg'); if (vb) e.setAttribute('viewBox', vb); e.innerHTML = html; return e; };
  const layer = (K, z) => { const e = svg(''); e.setAttribute('class', 'pg-over2'); e.setAttribute('width', K.W); e.setAttribute('height', K.H); e.style.zIndex = z; const a = { el: e, draw() {} }; K.root(a); return e; };
  const lerp = (a, b, e) => a + (b - a) * e, HOLE = () => svg('<path d="M50 6C78 4 97 22 96 49C97 78 76 95 49 95C20 96 3 76 4 50C3 22 22 7 50 6Z" fill="#000"/><path d="M14 40C22 20 40 14 56 15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>', '0 0 100 100');

  /* The hungry one: his picture is cut along his teeth, so his head opens like a lid. He sucks the card in front of his mouth, takes three big bites
     (crumbs fly), gulps, and runs off with a fat tummy. Go jumps on his head, and he burps it out. */
  const CUT = '83 200L105 221L123 210L141 235L157 218L176 240L194 220L213 235L231 207L250 216L263 196L285 184L372 190', EATER = K => {
    const id = 'eat' + Math.random().toString(36).slice(2, 8), src = K.S.img('cast/teeth').src, im = c => '<image href="' + src + '" width="365" height="450" clip-path="url(#' + id + c + ')"/>';
    const e = svg('<defs><clipPath id="' + id + 'a"><path d="M-8 206L' + CUT + 'V-20H-8Z"/></clipPath><clipPath id="' + id + 'b"><path d="M-8 206L' + CUT + 'V470H-8Z"/></clipPath></defs><path class="in"/><path class="tg" fill="#FF74B4" stroke="#000" stroke-width="9"/>' + im('b') + '<g>' + im('a') + '</g>', '0 0 365 450');
    const a = K.actor([e], 365 / 450, K.u * 4.4), inn = e.querySelector('.in'), tg = e.querySelector('.tg'), lid = e.querySelector('g');
    a.jaw = v => { a.open = v; const t = v * .66, x = 6 + 348 * Math.cos(t), y = 205 - 348 * Math.sin(t) - 14 * v; lid.setAttribute('transform', 'translate(0 ' + (-14 * v).toFixed(1) + ') rotate(' + (-t * 57.3).toFixed(1) + ' 8 205)'); inn.setAttribute('d', v < .01 ? '' : 'M15 222L15 ' + (200 - 14 * v) + 'L' + x.toFixed(0) + ' ' + y.toFixed(0) + 'Q' + (300 - 60 * v).toFixed(0) + ' ' + ((y + 215) / 2).toFixed(0) + ' 356 196L345 226Z'); tg.setAttribute('d', v < .3 ? '' : 'M110 232C130 ' + (225 - 75 * v) + ' 235 ' + (215 - 70 * v) + ' 262 232Z'); }; a.jaw(0); return a;
  };
  /** The card with its left part bitten off (f = how much, 0 to 1), with a black line along the bite. */
  const bitten = (d, f) => { let l = d.el.querySelector('.pg-bite'); if (!f) { if (l) l.remove(); d.el.style.clipPath = ''; return; } const pts = []; for (let y = -12; y <= 112; y += 2) pts.push([f * 100 + 9 * Math.abs(Math.sin((y + 12) / 124 * Math.PI * 4)) - 5, y]); d.el.style.clipPath = 'polygon(' + pts.map(p => p[0].toFixed(1) + '% ' + p[1] + '%').join(',') + ',130% 112%,130% -12%)'; if (!l) { l = svg('', '0 0 100 100'); l.setAttribute('class', 'pg-bite'); l.setAttribute('preserveAspectRatio', 'none'); d.el.append(l); } l.innerHTML = '<path d="M' + pts.filter(p => p[1] >= 0 && p[1] <= 100).map(p => p[0].toFixed(1) + ' ' + p[1]).join('L') + '" fill="none" stroke="#000" stroke-width="10" vector-effect="non-scaling-stroke"/>'; };
  const crumbs = (K, x, y, n) => { const { u } = K, e = layer(K, 9), l = Array.from({ length: n }, () => ({ vx: (Math.random() * 1.2 + .05) * u * 6, vy: -(2 + Math.random() * 6) * u, s: u * (.13 + Math.random() * .17), r: Math.random() * 90 })); K.tween(.6, (_, v) => { const t = v * .6; e.innerHTML = l.map(o => '<rect x="' + -o.s + '" y="' + -o.s + '" width="' + o.s * 2 + '" height="' + o.s * 1.7 + '" rx="' + o.s * .5 + '" transform="translate(' + (x + o.vx * t) + ' ' + (y + o.vy * t + 15 * u * t * t) + ') rotate(' + (o.r + 500 * t) + ')" fill="#FFD430" stroke="#000" stroke-width="' + u * .07 + '"/>').join(''); }, () => { e.innerHTML = ''; }); };
  const hungry = { name: 'The hungry one', take(K) {
    const { u, S, d } = K, a = EATER(K), h = K.home(d), size = K.size(3), wide = d.w * size, X = K.mid + u * 1.5, Y = K.floor - u * 3.35, left = X - wide / 2, front = a.w * .46, dim = o => K.rest.forEach(c => { c.el.style.opacity = o; }); a.x = -u * 2.5; S.fx('thump', .22); d.el.style.zIndex = 6;
    a.walk(left - front - u * .25, .5, 3, u * .5, () => {
      S.fx('swish'); K.tween(.16, e => a.jaw(e)); K.tween(.42, (e, v) => { a.r = -3 * e; dim((1 - .75 * e).toFixed(2)); K.card(d, lerp(h.x, X, e), lerp(h.y, Y, e) - Math.sin(e * Math.PI) * u * .5, lerp(1, size, e), Math.sin(v * 26) * 9, 6); }, () => bite(1));
    });
    const bite = n => { const x0 = a.x, x1 = left + wide * n / 3 - front + u * .1;
      K.tween(.15, e => { a.x = lerp(x0, x1, e); a.jaw(n === 1 ? 1 : e); a.sy = 1 + .06 * e; a.sx = 1 - .04 * e; if (n < 4) K.card(d, X, Y, size, Math.sin(e * 9) * 4, 6); }, () => K.tween(.09, e => a.jaw(1 - e), () => {
        S.fx('chomp', .4, 1.12 - n * .1); crumbs(K, left + wide * (n - .4) / 3, Y + u * .3, 8); if (n < 3) bitten(d, n / 3); else { bitten(d, 0); K.hide(d); }
        K.tween(.13, (e, v) => { const k = Math.sin(v * Math.PI); a.sy = 1 - .13 * k; a.sx = 1 + .1 * k; }, () => n < 3 ? bite(n + 1) : gulp());
      })); };
    const gulp = () => { a.r = 0; K.tween(.36, (e, v) => { a.sy = 1 + .1 * Math.sin(v * Math.PI * 4) * (1 - v); a.sx = 1 - .08 * Math.sin(v * Math.PI * 4) * (1 - v) + .24 * e; dim(v < 1 ? (.25 + .75 * e).toFixed(2) : ''); }, () => { S.fx('swish', .2); a.walk(-u * 3.5, .6, 3, u * .3, K.done); }); };
  }, give(K) {
    const { u, S, d, go: G } = K, a = EATER(K); a.x = -u * 2.5; a.sx = 1.24; S.fx('thump', .22); a.walk(K.mid, .5, 3, u * .3);
    K.later(() => { S.fx('zip'); G.leap({ x: K.mid, y: K.floor - u * 4.2, h: u * 2.3 }, .4, u * 1.2, () => { a.to({ sy: .64, sx: 1.42 }, .1, () => { S.fx('burp'); G.leap({ x: K.mid - u * 3.4, y: K.floor, h: u * 2.3 }, .4, u * 1.2, null, 1); a.to({ sy: 1.08, sx: 1 }, .14); K.tween(.1, e => a.jaw(e)); crumbs(K, K.mid + u, K.floor - u * 3, 7); K.tween(.3, e => { const m = a.at(.75, .4); K.card(d, m.x + e * u * 1.1, m.y - e * u * .9, lerp(.12, K.size(2.2), e), -200 * (1 - e), 9); }, K.found); }); G.leap({ x: K.mid, y: K.floor - u * 2.7, h: u * 2.3 }, .1, 0); }); }, .2);
  } };

  /* The juggler (the blue one with all the arms) throws them round and round, and keeps one behind his back. Go tickles him. */
  const juggler = { name: 'The juggler', take(K) {
    const { u, S, d, cards } = K, a = K.actor(['cast/arms'], 604 / 512, u * 3.2), k = K.size(1.35), n = cards.length; a.x = -u * 2.5; a.el.style.zIndex = 7; S.fx('swish');
    const ring = (i, t) => { const p = i / n * Math.PI * 2 + t * 7.4; return { x: a.x - Math.cos(p) * u * 2.9, y: K.floor - u * 4.7 - Math.sin(p) * u * 1.75, r: Math.sin(p * 2) * 16 }; };
    a.walk(K.mid, .45, 3, u * .4, () => {
      for (let i = 0; i < 5; i++) K.later(() => S.fx('hop', .2, 1 + (i % 3) * .2), .1 + i * .17);
      K.tween(.95, (e, v) => { const g = Math.min(1, v / .24), s = g * g * (3 - 2 * g); a.r = Math.sin(v * 24) * 4; a.sy = 1 + Math.sin(v * 48) * .03; cards.forEach((c, i) => { const h = K.home(c), p = ring(i, v * 1.15); K.card(c, lerp(h.x, p.x, s), lerp(h.y, p.y, s), lerp(1, k, s), p.r * s, 8); }); }, () => {
        a.r = 0; const from = cards.map((c, i) => ring(i, 1.15)), back = () => ({ x: a.x + u * 1.2, y: K.floor - u * 1.75 }); S.fx('swish');
        K.tween(.34, e => cards.forEach((c, i) => { const h = c === d ? back() : K.home(c), f = from[i]; K.card(c, lerp(f.x, h.x, e), lerp(f.y, h.y, e), lerp(k, c === d ? K.size(1.7) : 1, e), c === d ? lerp(f.r, 14, e) : f.r * (1 - e), c === d ? 6 : 5); }), () => { S.fx('whistle', .24); a.walk(-u * 3, .65, 4, u * .15, K.done, () => { const b = back(); K.card(d, b.x, b.y, K.size(1.7), 14, 6); }); });
      });
    });
  }, give(K) {
    const { u, S, d, go: G } = K, a = K.actor(['cast/arms'], 604 / 512, u * 3.2), hold = () => K.card(d, a.x - u * 1.2, K.floor - u * 1.75, K.size(1.7), -14, 6); a.x = -u * 2.5; hold(); S.fx('zip'); G.leap({ x: K.mid + u * 2.5, y: K.floor, h: u * 2.5 }, .45, u);
    a.walk(K.mid, .45, 3, u * .2, () => { S.fx('tickle'); K.tween(.55, (e, v) => { a.r = Math.sin(v * 44) * 9; a.sy = 1 + Math.sin(v * 60) * .05; G.home.x = K.mid + u * (2.1 + .25 * Math.sin(v * 44)); hold(); }, () => { a.r = 0; S.fx('swish'); K.tween(.24, e => K.card(d, a.x - u * 1.2 * (1 - e), K.floor - u * (1.75 + 3 * e), lerp(K.size(1.7), K.size(2), e), -14 + 374 * e, 9), K.found); }); }, hold);
  } };

  /** White puffs of dust that fly apart. */
  const dust = (K, x, y, w) => { const { u } = K, e = layer(K, 8), l = Array.from({ length: 8 }, (_, i) => ({ a: i / 8 * Math.PI * 2 + Math.random() * .5, s: .26 + Math.random() * .2 })); K.tween(.42, (q, v) => { e.innerHTML = l.map(o => '<circle cx="' + (x + Math.cos(o.a) * w * (.55 + .6 * q)) + '" cy="' + (y + Math.sin(o.a) * w * (.5 + .45 * q)) + '" r="' + Math.max(0, o.s * u * Math.sin(Math.min(1, v * 1.1 + .15) * Math.PI)) + '" fill="#fff" stroke="#000" stroke-width="' + u * .08 + '"/>').join(''); }, () => { e.innerHTML = ''; }); };
  /** Two big eyes on a card. down = how far they look down, 0 to 1. */
  const eyes = d => { const e = svg('', '0 0 100 100'); e.setAttribute('class', 'pg-bite'); const q = d.el.querySelector('b'); q.style.visibility = 'hidden'; d.el.append(e); e.bye = () => { e.remove(); q.style.visibility = ''; }; e.look = down => { e.innerHTML = [31, 69].map(x => '<circle cx="' + x + '" cy="30" r="17" fill="#fff" stroke="#000" stroke-width="5"/><circle cx="' + x + '" cy="' + (26 + 13 * down) + '" r="7.5"/>').join('') + '<ellipse cx="50" cy="70" rx="' + (7 + 4 * down) + '" ry="' + (3 + 11 * down) + '"/>'; }; e.look(0); return e; };

  /* The trapdoor: two cards wobble, then a hole opens under the third. It hangs in the air for a moment, looks down, and falls. The hole
     slams shut and all the cards jump. Go jumps in after it. */
  const trap = { name: 'The trapdoor', take(K) {
    const { u, S, d } = K, two = K.rest.slice().sort(() => Math.random() - .5).slice(0, 2), h = K.home(d); let i = 0;
    const next = () => { if (i < 2) { const x = two[i++], p = K.home(x); S.fx('tick'); return K.tween(.22, (e, v) => K.card(x, p.x, p.y, 1 + .04 * Math.sin(v * Math.PI), Math.sin(v * 19) * 7 * (1 - v)), next); }
      S.fx('open'); const a = K.actor([HOLE()], d.w / d.h * 1.2, d.h * 1.25); a.el.style.zIndex = 5; d.el.style.zIndex = 6; a.x = h.x; const size = v => { a.sx = a.sy = v; a.y = h.y + a.h * v / 2; }; size(.01);
      const ey = eyes(d), up = u * .55; K.tween(.18, e => { size(Math.max(.01, e)); K.card(d, h.x, h.y - up * e, lerp(1, .8, e), 0, 6); }, () => {
        K.tween(.62, (e, v) => { ey.look(v < .4 ? 0 : Math.min(1, (v - .4) * 7)); K.card(d, h.x, h.y - up, .8, v < .6 ? 0 : Math.sin(v * 60) * 6, 6); }, () => { S.fx('fall');
          K.tween(.5, (e, v) => K.card(d, h.x, h.y - up + (up + u * .1) * Math.min(1, v * 2), lerp(.8, .02, v * v), 260 * v * v, 6), () => { K.hide(d); ey.bye();
            K.tween(.1, e => size(Math.max(.01, 1 - e)), () => { S.fx('thump'); dust(K, h.x, h.y, d.w * .5); const at = K.rest.map(K.home); K.tween(.34, (e, v) => K.rest.forEach((c, n) => K.card(c, at[n].x, at[n].y - Math.sin(v * Math.PI) * u * .4, 1, Math.sin(v * Math.PI * 2) * (n % 2 ? 4 : -4))), K.done); }); }); }); }); };
    next();
  }, give(K) {
    const { u, S, d, go: G } = K, p = K.place, a = K.actor([HOLE()], 1.1, u * 2.7), size = v => { a.sx = a.sy = v; a.y = p.y + a.h * v / 2; }; a.el.style.zIndex = 5; a.x = p.x; size(.01); S.fx('open'); K.tween(.16, e => size(Math.max(.01, e))); S.fx('zip');
    G.leap({ x: p.x, y: p.y + u * .3, h: u * .12 }, .55, u * 1.5, () => { G.el.hidden = true; S.fx('fall', .2, 1.5); K.later(() => { G.el.hidden = false; S.fx('boing'); G.leap({ x: p.x, y: p.y + u * 1.3, h: u * 2.4 }, .42, u * 1.3, K.found); K.tween(.41, () => { const g = G.pos, k = g.h / (u * 2.4); K.card(d, g.x, g.y - g.h - u * .8 * k, K.size(2) * k, Math.sin(k * 9) * 8, 9); }); }, .3); }, 1);
  } };

  /* The frog's tongue snaps it up. */
  const TONGUE = (e, m, p, u) => { const l = w => 'M' + m.x + ' ' + m.y + 'L' + p.x + ' ' + p.y + '" stroke-width="' + w; e.innerHTML = '<path fill="none" stroke-linecap="round" stroke="#000" d="' + l(u * .62) + '"/><path fill="none" stroke-linecap="round" stroke="#FF74B4" d="' + l(u * .38) + '"/><circle cx="' + p.x + '" cy="' + p.y + '" r="' + u * .5 + '" fill="#FF74B4" stroke="#000" stroke-width="' + u * .12 + '"/>'; };
  const FROG = { ar: .975, x: .66, y: .42 };   // the picture's shape, and where his mouth is
  const frog = { name: 'The frog', take(K) {
    const { u, S, d } = K, h = K.home(d), left = h.x < K.tx + K.tw * .4, a = K.actor(['frog', 'frog-open'], FROG.ar, u * 3.6), t = layer(K, 8); a.x = -u * 2.5; S.fx('ribbit');
    a.walk(left ? K.tx + K.tw * .8 : K.tx + u * 1.3, left ? .65 : .5, left ? 3 : 2, u * 1.1, () => { a.face = left ? -1 : 1; a.pic(1); S.fx('tongue'); const m = a.at(FROG.x, FROG.y), k = K.size(1.1);
      K.tween(.13, e => TONGUE(t, m, { x: lerp(m.x, h.x, e), y: lerp(m.y, h.y, e) }, u), () => { S.fx('place'); K.tween(.36, (e, v) => { const q = Math.sin(v * Math.PI * 3) * (v < 1 ? 1 : 0), p = { x: lerp(h.x, m.x, .07 * Math.abs(q)), y: lerp(h.y, m.y, .07 * Math.abs(q)) }; a.sx = 1 - .08 * Math.abs(q); TONGUE(t, m, p, u); K.card(d, p.x, p.y, 1, q * 9, 7); }, () => K.tween(.22, e => { a.sx = 1; const p = { x: lerp(h.x, m.x, e), y: lerp(h.y, m.y, e) }; TONGUE(t, m, p, u); K.card(d, p.x, p.y, lerp(1, k, e), 60 * e, 7); }, () => { t.innerHTML = ''; K.hide(d); a.pic(0); S.fx('chomp', .24); K.tween(.42, (e, v) => { const w = Math.sin(v * Math.PI * 4) * (1 - v); a.sx = 1 + .32 * Math.min(1, v * 4) + .12 * w; a.sy = 1 - .1 * w; }, () => { S.fx('ribbit'); a.walk(-u * 3.5, left ? .7 : .5, left ? 3 : 2, u, K.done); }); })); }); });
  }, give(K) {
    const { u, S, d } = K, a = K.actor(['frog', 'frog-open'], FROG.ar, u * 3.6), t = layer(K, 8); a.x = -u * 2.5; a.sx = 1.32; S.fx('ribbit'); a.walk(K.tx + u * 1.5, .45, 2, u, () => { a.pic(1); a.sx = 1; S.fx('tongue'); const m = a.at(FROG.x, FROG.y); K.tween(.24, e => { const p = { x: lerp(m.x, K.mid, e), y: lerp(m.y, K.cy, e) }; TONGUE(t, m, p, u); K.card(d, p.x, p.y, lerp(.1, K.size(2.4), e), 40 * (1 - e), 9); }, () => { t.innerHTML = ''; K.found(); }); });
  } };

  /* The UFO beams it up and flies off with the card hanging in its beam (Mark, 24 Dec, 16:18). */
  const UFO = { ar: 1.42 }, BEAM = (e, a, x, y, w) => { const t = a.w * .16, y0 = a.y - a.h * .1; e.innerHTML = '<path d="M' + (a.x - t) + ' ' + y0 + 'L' + (a.x + t) + ' ' + y0 + 'L' + (x + w) + ' ' + y + 'L' + (x - w) + ' ' + y + 'Z" fill="#FFF1A8" stroke="#000" stroke-width="' + a.h * .035 + '" stroke-linejoin="round"/>'; };
  /** The card hangs in the beam under the UFO, and swings behind when it flies. lag = how far behind. */
  const hang = (K, a, b, t, lag) => { const { u, d } = K, x = a.x - lag * u; BEAM(b, a, x - lag * u * .35, a.y + u * 2.65, u * 1.55); K.card(d, x + Math.sin(t * 9) * u * .12, a.y + u * 1.25, K.size(1.9), Math.sin(t * 9) * 8 + lag * 12, 7); };
  const ufo = { name: 'The UFO', take(K) {
    const { u, S, d } = K, h = K.home(d), a = K.actor(['ufo'], UFO.ar, u * 2.9), b = layer(K, 6), y = Math.max(u * 3, d.y - u * .5), k = K.size(1.9); a.x = -u * 4; a.y = u * 2.4; S.fx('ufo');
    a.to({ x: h.x, y }, .6, () => { K.tween(.12, e => BEAM(b, a, h.x, lerp(a.y, d.y + d.h, e), d.w * .6 * e), () => { const y1 = Math.min(y, K.H * .5); K.tween(.6, (e, v) => { a.r = Math.sin(v * 18) * 3 * (1 - v); a.y = lerp(y, y1, e); BEAM(b, a, h.x, lerp(d.y + d.h, a.y + u * 2.65, e), lerp(d.w * .6, u * 1.55, e)); K.card(d, h.x + Math.sin(v * 16) * u * .12 * (1 - v), lerp(h.y, a.y + u * 1.25, e), lerp(1, k, e), Math.sin(v * 14) * 14 * (1 - v), 7); }, () => {
      S.fx('swish'); const x0 = a.x, x1 = K.W + u * 4.5; K.tween(1.05, (_, v) => { const g = v * v * (1.6 - .6 * v); a.x = lerp(x0, x1, g) - Math.sin(Math.min(1, v / .25) * Math.PI) * u * .35; a.y = y1 - g * u * .5; a.r = 11 * Math.min(1, v * 3); hang(K, a, b, v * 1.05, Math.min(1, v * 2)); }, () => { K.hide(d); K.done(); }); }); }); }, (e, v) => { a.r = 10 * Math.sin(v * Math.PI); });
  }, give(K) {
    const { u, S, d } = K, a = K.actor(['ufo'], UFO.ar, u * 2.9), b = layer(K, 6), y1 = K.floor - u * 1.8; a.x = -u * 4; a.y = u * 2.9; S.fx('ufo'); hang(K, a, b, 0, 1);
    a.to({ x: K.mid, y: u * 3.1 }, .7, () => K.tween(.3, e => { BEAM(b, a, K.mid, lerp(a.y + u * 2.65, K.floor, e), lerp(u * 1.55, u * 1.9, e)); K.card(d, K.mid, lerp(a.y + u * 1.25, y1, e), lerp(K.size(1.9), K.size(2.4), e), 360 * e, 9); }, () => { b.innerHTML = ''; K.found(); }), (e, v) => { a.r = 9 * Math.sin(v * Math.PI); hang(K, a, b, v * .7, 1 - e); });
  } };

  /* The ghost says boo and dives into the card. It shakes, the others are afraid, and then it's haunted: his arms and his eyes come out, and it
     flies a loop and away. After Go! the haunted card comes back, and he jumps out of it. */
  const GHOST = { ar: .86 }, HAUNT = (K, a, x, y, t) => { const { u, d } = K, r = Math.sin(t * 8) * 9; a.x = x; a.y = y + a.h * .3; a.r = r; K.card(d, x, y, K.size(1.75), r, 8); };
  const ghost = { name: 'The ghost', take(K) {
    const { u, S, d } = K, h = K.home(d), a = K.actor(['ghost'], GHOST.ar, u * 3.9), side = h.x > K.tx + K.tw * .4 ? -1 : 1, x = h.x + side * u * 2.4, y = Math.min(K.floor, Math.max(u * 4, h.y + u * 1.8)), at = K.rest.map(K.home), afraid = v => K.rest.forEach((c, n) => K.card(c, at[n].x + Math.sin(v * 70 + n) * u * .09, at[n].y, 1, Math.sin(v * 60 + n * 2) * 3)); a.x = -u * 3; a.y = y; S.fx('ghost');
    K.tween(.65, (e, v) => { a.x = lerp(-u * 3, x, e); a.y = y + Math.sin(v * 9) * u * .3; a.r = Math.sin(v * 9) * 7; }, () => { a.face = -side; a.r = 0;
      K.tween(.24, (e, v) => { const k = Math.sin(v * Math.PI); a.sx = a.sy = 1 + .28 * k; K.card(d, h.x, h.y - k * u * .7, 1, k * 8, 6); }, () => { S.fx('swish'); d.el.style.zIndex = 6;
        K.tween(.24, (e, v) => { a.x = lerp(x, h.x, e); a.y = lerp(y, h.y, e) - Math.sin(v * Math.PI) * u * .8; a.sx = a.sy = lerp(1, .08, e); a.r = 200 * e; }, () => { a.el.style.visibility = 'hidden';
          K.tween(.42, (e, v) => { K.card(d, h.x + Math.sin(v * 62) * u * .14, h.y, 1 + .14 * e, Math.sin(v * 55) * 9, 8); afraid(v); }, () => { a.el.style.visibility = ''; a.el.style.zIndex = 7; a.face = 1; S.fx('magic'); const c = Math.max(u * 4.2, h.y - u * .4);
            K.tween(.2, e => { a.sx = a.sy = lerp(.3, 1, e); HAUNT(K, a, h.x, lerp(h.y, c, e), 0); K.card(d, h.x, lerp(h.y, c, e), lerp(1.14, K.size(1.75), e), 0, 8); }, () => { S.fx('ghost', .26, 1.12);
              K.tween(1.15, (_, v) => { const g = v * v * (3 - 2 * v), w = v * Math.PI * 2, x1 = lerp(h.x, -u * 3.5, Math.pow(v, 2.2)), y1 = lerp(c, u * 4, g); HAUNT(K, a, x1 + Math.sin(w) * u * 1.7 * (1 - v * .5), y1 - (1 - Math.cos(w)) * u * .5, v * 1.15); if (v < 1) afraid(v); else K.rest.forEach((q, n) => K.card(q, at[n].x, at[n].y, 1, 0)); }, () => { K.hide(d); K.done(); });
            }); }); }); }); });
  }, give(K) {
    const { u, S, d } = K, a = K.actor(['ghost'], GHOST.ar, u * 3.9), y = Math.max(u * 3.2, K.cy); S.fx('ghost'); HAUNT(K, a, -u * 3, y, 0);
    K.tween(.7, (e, v) => HAUNT(K, a, lerp(-u * 3, K.mid, e), y - Math.sin(v * Math.PI * 2) * u * .7, v * .7), () => { S.fx('magic'); const y0 = a.y; K.tween(.32, (e, v) => { a.x = K.mid - u * 2.6 * e; a.y = y0 - Math.sin(v * Math.PI) * u * 1.6; a.r = -14 * e; a.sx = a.sy = 1 + .2 * e; K.card(d, K.mid, y, lerp(K.size(1.75), K.size(2.4), e), 360 * e, 8); }, K.found); });
  } };
  return { hungry, juggler, trap, frog, ufo, ghost };
})();

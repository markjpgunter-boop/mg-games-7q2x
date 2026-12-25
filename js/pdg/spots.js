'use strict';
/* ===================== WHERE THE TORCH SHINES in Spotlight (25 Dec 2026) =====================
   PdgSpots.of(item) → { spots: [first, second, third], box, zoom, ink }: three places on the picture, from tricky to easy:
     1. low down or at the side, something to see but not much (a foot, a tail, the edge of a plate),
     2. near it, well filled (the body), 3. where the most is going on, usually high up (the face); this circle is bigger.
   What belongs to the animal or thing and what is only background: js/pdg/shadows.js knows (trace(), and the shadows cut out beforehand).
   A picture without a clear shape (a room, a street): two quiet corners, then the busiest place near the middle.
   All numbers are shares of the picture's square (0 to 1). zoom = how much bigger the picture can be, so that the thing fills its card (white edges go).
   R = how big the circle of light is on the card (Medium). A little luck is in it, so the same picture isn't always the same. */
const PdgSpots = (() => {
  const N = 150, R = .15, BIG = [1, 1.08, 1.42], base = new Map();
  const load = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  /** The picture as N x N pixels: m = the shape (1 = it belongs to it), e = how much is going on (0 to 255), kind = 'shape', 'cut' (a busy picture whose shape is known) or 'scene'. */
  async function read(it) {
    const cv = document.createElement('canvas'), S = N; cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }), m = new Uint8Array(S * S); x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); let kind = 'scene', X0 = 0, Y0 = 0, W = S, H = S;
    if (!it.image) { x.font = S * .74 + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(it.emoji, S / 2, S * .54); }
    else { const im = await load(it.image), k = S / Math.max(im.naturalWidth, im.naturalHeight); W = Math.round(im.naturalWidth * k); H = Math.round(im.naturalHeight * k); X0 = (S - W) >> 1; Y0 = (S - H) >> 1; x.drawImage(im, X0, Y0, W, H); }
    const p = x.getImageData(0, 0, S, S).data, q = x.getImageData(X0, Y0, W, H).data, key = PdgShadow.key(it.image);
    if (it.image && PdgShadow.CUT.has(key)) { const im = await load('pics/pdg/shadows/' + key + '.webp').catch(() => null); if (im) { x.clearRect(0, 0, S, S); x.drawImage(im, X0, Y0, W, H); const a = x.getImageData(0, 0, S, S).data; for (let i = 0; i < S * S; i++) m[i] = a[i * 4 + 3] > 120 ? 1 : 0; kind = 'cut'; } }
    if (kind === 'scene') { const t = PdgShadow.trace(q, W, H); if (t.same > .5 && t.f.fill > .02 && t.f.fill < .86 && !(t.f.full > .94 && t.f.fill > .4)) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) m[(j + Y0) * S + i + X0] = t.m[j * W + i]; kind = 'shape'; } else for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) m[(j + Y0) * S + i + X0] = 1; }
    const e = new Uint8Array(S * S); for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) { const a = (j * S + i) * 4, d = (u, v) => Math.abs(p[u] - p[v]) + Math.abs(p[u + 1] - p[v + 1]) + Math.abs(p[u + 2] - p[v + 2]); if (i > X0 + 1 && j > Y0 + 1 && i < X0 + W - 2 && j < Y0 + H - 2) e[j * S + i] = Math.min(255, (d(a - 4, a + 4) + d(a - S * 4, a + S * 4)) / 3); }
    // v = what can really be seen: not (almost) the colour of the background, such as a white plate on white
    const E = [[], [], []]; for (let i = X0; i < X0 + W; i++) for (const j of [Y0 + 1, Y0 + H - 2]) for (let k = 0; k < 3; k++) E[k].push(p[(j * S + i) * 4 + k]); const g = E.map(a => a.sort((a, b) => a - b)[a.length >> 1]), v = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) v[i] = m[i] && Math.max(Math.abs(p[i * 4] - g[0]), Math.abs(p[i * 4 + 1] - g[1]), Math.abs(p[i * 4 + 2] - g[2])) > 34 ? 1 : 0;
    const any = i => m[i] || Math.max(Math.abs(p[i * 4] - g[0]), Math.abs(p[i * 4 + 1] - g[1]), Math.abs(p[i * 4 + 2] - g[2])) > 20;   // nothing of the picture is ever cut off
    let x0 = S, y0 = S, x1 = 0, y1 = 0; for (let j = Y0; j < Y0 + H; j++) for (let i = X0; i < X0 + W; i++) if (any(j * S + i)) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } if (x1 <= x0) { x0 = y0 = 0; x1 = y1 = S - 1; }
    // in a busy picture the whole scene stays on the card; a thing on white may fill it
    const box = [x0 / S, y0 / S, (x1 + 1) / S, (y1 + 1) / S], zoom = kind === 'shape' ? Math.max(1, Math.min(1.5, .97 / Math.max(box[2] - box[0], box[3] - box[1]))) : 1;
    return { m, e, v, kind, box, zoom, frame: [X0 / S, Y0 / S, (X0 + W) / S, (Y0 + H) / S] };
  }
  /** Sums over a circle of radius r (pixels) at every third pixel: fill = how much of the circle is the thing, v = how much of it can be seen well, busy = how much is going on in it. */
  function look(b, r) {
    const S = N, rows = []; for (let y = -Math.floor(r); y <= r; y++) rows.push([y, Math.floor(Math.sqrt(r * r - y * y))]); const area = rows.reduce((a, [, w]) => a + 2 * w + 1, 0);
    const A = new Uint32Array((S + 1) * S), B = new Uint32Array((S + 1) * S), C = new Uint32Array((S + 1) * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * (S + 1) + i; A[k + 1] = A[k] + b.m[j * S + i]; C[k + 1] = C[k] + b.v[j * S + i]; B[k + 1] = B[k] + (b.m[j * S + i] || b.kind !== 'shape' ? b.e[j * S + i] : 0); }
    const out = [], [X0, Y0, X1, Y1] = b.frame.map(v => v * S), e = Math.min(r * .62, (X1 - X0) * .4, (Y1 - Y0) * .4);
    for (let y = Math.ceil(Y0 + e); y <= Y1 - e; y += 3) for (let x = Math.ceil(X0 + e); x <= X1 - e; x += 3) { let f = 0, d = 0, v = 0; for (const [q, w] of rows) { const j = y + q; if (j < 0 || j >= S) continue; const l = j * (S + 1) + Math.max(0, x - w), h2 = j * (S + 1) + Math.min(S, x + w + 1); f += A[h2] - A[l]; d += B[h2] - B[l]; v += C[h2] - C[l]; } out.push({ x, y, f: f / area, d: d / area, v: v / area }); }
    const top = Math.max(1, ...out.map(o => o.d)); out.forEach(o => { o.d /= top; }); return out;
  }
  const best = (l, ok, score) => { let top = null, v = -1e9; for (const o of l) { if (!ok(o)) continue; const s = score(o); if (s > v) { v = s; top = o; } } return top; };
  /** size = 1 for Medium. */
  function choose(b, size) {
    const r = R * size / b.zoom * N, a = look(b, r), c = look(b, r * BIG[2]), [x0, y0, x1, y1] = b.box.map(v => v * N), cx = (x0 + x1) / 2, w = Math.max(1, (x1 - x0) / 2), ny = o => Math.max(0, Math.min(1, (o.y - y0) / Math.max(1, y1 - y0))), side = Math.random() < .5 ? 1 : -1, nx = o => Math.max(-1, Math.min(1, (o.x - cx) / w)) * side, far = (o, p) => Math.hypot(o.x - p.x, o.y - p.y) / r, luck = () => Math.random() * .12; let s1, s2, s3;
    if (b.kind === 'scene') {
      s1 = best(a, o => o.d > .18, o => .55 * ny(o) + .4 * nx(o) - .5 * o.d + luck()) || best(a, () => true, o => o.d);
      s2 = best(a, o => far(o, s1) > 1.7, o => .55 * o.d - .25 * Math.abs(nx(o)) + luck()) || s1;
      s3 = best(c, o => far(o, s2) > .8, o => o.d - .45 * Math.hypot(nx(o), ny(o) * 2 - 1)) || s2;
    } else {
      const tight = (lo, hi) => o => o.f > lo && o.f < hi && o.d > .14, pale = o => Math.max(0, .3 - o.v) * 3.2, one = o => .85 * ny(o) + .42 * nx(o) - .42 * o.d - pale(o) + luck();
      s1 = best(a, tight(.42, .86), one) || best(a, tight(.26, .97), one) || best(a, o => o.f > .1, one) || best(a, () => true, o => o.f);
      s2 = best(a, o => o.f > .55 && far(o, s1) > .95 && far(o, s1) < 2.8, o => .5 * o.d + .25 * o.f - .5 * Math.abs(ny(o) - .58) - pale(o) + luck()) || best(a, o => far(o, s1) > .7, o => o.f + o.d) || s1;
      s3 = b.kind === 'cut' ? best(c, o => far(o, s2) > .5, o => .8 * o.d + .5 * o.f - .5 * Math.abs(ny(o) - .38) - .2 * Math.abs(nx(o))) : best(c, o => far(o, s2) > .7, o => o.d + .35 * o.f - .5 * ny(o) - pale(o)); s3 = s3 || s2;
    }
    return [s1, s2, s3].map((o, i) => ({ x: (o.x + .5) / N, y: (o.y + .5) / N, k: BIG[i], f: o.f, d: o.d }));
  }
  const cached = it => { const k = it.image || it.emoji; if (!base.has(k)) base.set(k, read(it).catch(() => null)); return base.get(k); };
  async function of(it, size) { const b = await cached(it); return b ? { spots: choose(b, size || 1), box: b.box, zoom: b.zoom, kind: b.kind, b } : null; }
  /** Somewhere on the thing (never on nothing), away from {x, y}: for the torch that moves all the time. */
  function anywhere(b, from) { for (let n = 0; n < 60; n++) { const i = Math.floor(Math.random() * N * N); if (!b.m[i]) continue; const o = { x: (i % N + .5) / N, y: (Math.floor(i / N) + .5) / N }; if (Math.hypot(o.x - from.x, o.y - from.y) > .28 || n > 40) return o; } return { x: .5, y: .5 }; }
  return { of, soon: cached, anywhere, R, BIG };
})();

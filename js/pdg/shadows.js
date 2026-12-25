'use strict';
/* ===================== THE SHADOWS of Shadow match (25 Dec 2026) =====================
   The old shadowOf() (js/games/shadow-match.js) only takes white away, so a drawing on pale blue or a photo became a solid black box. Here:
   1. The background is the colour round the edge of the picture (white, pale blue, cream …). Small gaps are closed (white bowls on white), holes are filled,
      specks go. A coloured square with a white rim: the same again inside the square.
   2. A busy picture with one clear animal, person or thing: its shadow is cut out beforehand by tools/cut_shadows.py: pics/pdg/shadows/<name>.webp, and
      its name is in PDG_SHADOWS.cut (js/pdg/shadow-list.js).
   3. No shadow to see (rooms, places, faces, plain squares and circles): its name is in PDG_SHADOWS.none, and the word is left out of this game.
   A new picture that is in neither list is tested here when the game starts (good()). */
const PdgShadow = (() => {
  const S = 480, cache = new Map();
  const key = src => String(src || '').split('/').pop().replace(/\.\w+$/, ''), list = s => new Set(String(s || '').split(' ').filter(Boolean));
  const L = typeof PDG_SHADOWS === 'undefined' ? {} : PDG_SHADOWS, CUT = list(L.cut), NONE = list(L.none);

  /** Everything the mask m (1 = could be background) has that is joined to the edge. */
  function flood(m, w, hh) {
    const out = new Uint8Array(w * hh), q = new Int32Array(w * hh); let n = 0; const push = i => { if (m[i] && !out[i]) { out[i] = 1; q[n++] = i; } };
    for (let i = 0; i < w; i++) { push(i); push((hh - 1) * w + i); } for (let j = 0; j < hh; j++) { push(j * w); push(j * w + w - 1); }
    while (n) { const i = q[--n], a = i % w; if (a) push(i - 1); if (a < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (hh - 1)) push(i + w); }
    return out;
  }
  /** v = 1: the shape gets thicker by r pixels, v = 0: thinner (outside the picture doesn't count). */
  function grow(m, w, hh, r, v) {
    const D = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + .5) D.push([x, y]);
    const out = m.slice(); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (m[i] !== v) continue; if ((x && m[i - 1] !== v) || (x < w - 1 && m[i + 1] !== v) || (y && m[i - w] !== v) || (y < hh - 1 && m[i + w] !== v)) for (const [a, b] of D) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < hh) out[Y * w + X] = v; } }
    return out;
  }
  /** Specks go: parts much smaller than the biggest one. */
  function clean(m, w, hh) {
    const lab = new Int32Array(w * hh), q = new Int32Array(w * hh), size = [0]; let k = 0;
    for (let s = 0; s < w * hh; s++) { if (!m[s] || lab[s]) continue; let n = 0, c = 0; lab[s] = ++k; q[n++] = s; while (n) { const i = q[--n], x = i % w, y = (i - x) / w; c++; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b, j = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < hh && m[j] && !lab[j]) { lab[j] = k; q[n++] = j; } } } size.push(c); }
    const big = Math.max(0, ...size); for (let i = 0; i < w * hh; i++) if (m[i] && size[lab[i]] <= Math.max(30, big * .004)) m[i] = 0; return m;
  }
  const inside = (m, w, hh) => { const no = new Uint8Array(w * hh); for (let i = 0; i < w * hh; i++) no[i] = m[i] ? 0 : 1; const f = flood(no, w, hh); for (let i = 0; i < w * hh; i++) m[i] = f[i] ? 0 : 1; return m; };
  /** p = the pixels of one part of the picture (x0, y0, w, h of a W wide picture) → {m, same}: the shape, and how much of the edge has one colour. */
  function shape(p, W, x0, y0, w, hh) {
    const at = (x, y) => ((y + y0) * W + x + x0) * 4, E = [[], [], []], edge = []; for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (x < 5 || y < 5 || x >= w - 5 || y >= hh - 5) { const i = at(x, y); edge.push(i); for (let k = 0; k < 3; k++) E[k].push(p[i + k]); }
    const mid = E.map(a => a.sort((x, y) => x - y)[a.length >> 1]), far = i => Math.max(Math.abs(p[i] - mid[0]), Math.abs(p[i + 1] - mid[1]), Math.abs(p[i + 2] - mid[2])), tol = Math.min(...mid) > 244 ? 11 : 20;
    let m = new Uint8Array(w * hh); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) m[y * w + x] = far(at(x, y)) <= tol ? 1 : 0;
    const bg = flood(m, w, hh); for (let i = 0; i < w * hh; i++) m[i] = bg[i] ? 0 : 1;
    m = grow(m, w, hh, 1, 0); m = grow(m, w, hh, 1, 1); m = grow(m, w, hh, 2, 1); m = grow(m, w, hh, 2, 0); return { m: inside(clean(m, w, hh), w, hh), same: edge.filter(i => far(i) < 16).length / edge.length };
  }
  /** Where the shape is and how much of the picture it fills (all from 0 to 1). edge = how much of the picture's edge it touches, full = how much of its own box it fills. */
  function facts(m, w, hh) {
    let x0 = w, y0 = hh, x1 = -1, y1 = -1, n = 0, e = 0; for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (!x || !y || x === w - 1 || y === hh - 1) e++; }
    return { fill: n / (w * hh), edge: e / (2 * (w + hh)), full: n ? n / ((x1 - x0 + 1) * (y1 - y0 + 1)) : 0, px: [x0, y0, x1 + 1, y1 + 1] };
  }
  function trace(p, w, hh) {
    let { m, same } = shape(p, w, 0, 0, w, hh), f = facts(m, w, hh); const [a, b, c, d] = f.px;
    if (f.full > .965 && (c - a) * (d - b) > .4 * w * hh) {   // a coloured square with a white rim: look inside it
      const r = Math.round(.035 * Math.max(w, hh)), x0 = a + r, y0 = b + r, W2 = c - a - 2 * r, H2 = d - b - 2 * r;
      if (Math.min(W2, H2) > 60) { const s = shape(p, w, x0, y0, W2, H2), g = facts(s.m, W2, H2); if (s.same > .55 && g.fill > .03 && g.fill < .75 && g.edge < .35) { m = new Uint8Array(w * hh); for (let y = 0; y < H2; y++) m.set(s.m.subarray(y * W2, y * W2 + W2), (y + y0) * w + x0); same = s.same; f = facts(m, w, hh); } }
    }
    return { m, w, hh, same, f };
  }
  const good = t => t.f.fill > .02 && t.f.fill < .75 && t.f.edge < .3 && t.same > .55 && !(t.f.full > .93 && t.f.fill > .3);
  /** The shape as a black picture; its edge is smoothed (blurred a little, then made sharp again). */
  function ink(t) {
    const { m, w, hh } = t, cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const x = cv.getContext('2d'), d = x.createImageData(w, hh), p = d.data, a = new Uint16Array(w * hh), at = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v;
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const r = j * w; a[r + i] = m[r + at(i - 2, w)] + 4 * m[r + at(i - 1, w)] + 6 * m[r + i] + 4 * m[r + at(i + 1, w)] + m[r + at(i + 2, w)]; }
    for (let j = 0; j < hh; j++) { const r0 = at(j - 2, hh) * w, r1 = at(j - 1, hh) * w, r2 = j * w, r3 = at(j + 1, hh) * w, r4 = at(j + 2, hh) * w; for (let i = 0; i < w; i++) { const v = (a[r0 + i] + 4 * a[r1 + i] + 6 * a[r2 + i] + 4 * a[r3 + i] + a[r4 + i]) / 256; p[(r2 + i) * 4 + 3] = clamp(((v - .5) * 2.2 + .5) * 255, 0, 255); } }
    x.putImageData(d, 0, 0); return cv.toDataURL('image/png');
  }
  const load = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  /** The whole picture in a square (as the game shows it), read as pixels. */
  function read(im) { const k = S / Math.max(im.naturalWidth, im.naturalHeight), w = Math.round(im.naturalWidth * k), hh = Math.round(im.naturalHeight * k), cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const x = cv.getContext('2d', { willReadFrequently: true }); return { x, w, hh, cv, k }; }
  async function work(it) {
    if (!it.image) {   // a word with an emoji only (until its picture comes)
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }); x.font = S * .74 + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(it.emoji, S / 2, S * .54);
      const p = x.getImageData(0, 0, S, S).data, m = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) m[i] = p[i * 4 + 3] > 60 ? 1 : 0; const t = { m, w: S, hh: S, same: 1, f: facts(m, S, S) }; return out(t, ink(t), cv.toDataURL('image/png'));
    }
    const k = key(it.image), cut = CUT.has(k), im = await load(cut ? 'pics/pdg/shadows/' + k + '.webp' : it.image), r = read(im);
    if (!cut) { r.x.fillStyle = '#fff'; r.x.fillRect(0, 0, r.w, r.hh); } r.x.drawImage(im, 0, 0, r.w, r.hh); const p = r.x.getImageData(0, 0, r.w, r.hh).data;
    if (cut) { const m = new Uint8Array(r.w * r.hh); for (let i = 0; i < m.length; i++) m[i] = p[i * 4 + 3] > 127 ? 1 : 0; const t = { m, w: r.w, hh: r.hh, same: 1, f: facts(m, r.w, r.hh) }; return out(t, im.src, it.image, true); }
    const t = trace(p, r.w, r.hh); return out(t, good(t) ? ink(t) : '', it.image);
  }
  /** What the game gets: url = the shadow, pic = the picture, box = where the shadow is in the square [left, top, right, bottom], ok = it can be used. */
  function out(t, url, pic, sure) { const q = Math.max(t.w, t.hh), a = (q - t.w) / 2, b = (q - t.hh) / 2, [x0, y0, x1, y1] = t.f.px; return { url, pic, ok: !!url && (sure || good(t)), box: [(x0 + a) / q, (y0 + b) / q, (x1 + a) / q, (y1 + b) / q], ar: t.w / t.hh, f: t.f, same: t.same }; }
  const of = it => { const k = it.image || it.emoji; if (!cache.has(k)) cache.set(k, work(it).catch(() => ({ ok: false }))); return cache.get(k); };
  /** Can this word have a shadow? (What the lists say; a new picture is tested when the game starts.) */
  const can = it => it.image ? !NONE.has(key(it.image)) : !!it.emoji;
  return { of, can, key, trace, good, CUT, NONE };
})();

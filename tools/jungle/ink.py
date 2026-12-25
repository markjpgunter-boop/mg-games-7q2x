"""Pop Ding Go drawings from code: thick wobbly black lines, one flat colour that slips off the lines, white gaps.

Like tools/draw_race.py, but parts can grow out of each other: an arm and a body of the same colour melt together
(their lines meet at the joint, as in Mark's own monkey), so a figure can be put together from parts and posed.
"""
import math, random
from contextlib import contextmanager
from shapely.geometry import Polygon, LineString, Point, MultiPolygon
from shapely.ops import unary_union, linemerge
from shapely import affinity

BLUE, SKY, YEL, GRN, LEAF, RED, PINK, ORG = '#2D78F6', '#6BA2FF', '#FFD430', '#5BC763', '#A9E3AC', '#F03E40', '#FF74B4', '#FF9130'
LILAC, BROWN, SAND, ROSE, GREY = '#B58BF2', '#C77B3A', '#FFC670', '#FF9AA8', '#C9CDD8'
WHITE, BLACK = '#fff', '#000'


# ---------- shapes: lists of points ----------
def ell(cx, cy, rx, ry=None, rot=0, a0=0, a1=360, n=44):
    ry = rx if ry is None else ry; r = math.radians(rot); out = []
    for i in range(n + (0 if a1 - a0 == 360 else 1)):
        a = math.radians(a0 + (a1 - a0) * i / n); x, y = math.cos(a) * rx, math.sin(a) * ry
        out.append((cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)))
    return out


def curve(pts, closed=True, n=12):
    out, m = [], len(pts); g = (lambda i: pts[i % m]) if closed else (lambda i: pts[max(0, min(m - 1, i))])
    for i in range(m if closed else m - 1):
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3) for d in (0, 1)))
    if not closed: out.append(tuple(pts[-1]))
    return out


class Tube(list):
    """A line with a width at every point: an arm, a leg, a tail."""


def soft(P, times=10):
    """Rounds off a line (the ends stay where they are)."""
    P = [tuple(p) for p in P]
    for _ in range(times): P = [P[0]] + [((a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4) for a, b, c in zip(P, P[1:], P[2:])] + [P[-1]]
    return P


def tube(pts, w, n=12, soften=14):
    """pts = the middle of the limb, w = one width, or one for every point."""
    w = [w] * len(pts) if isinstance(w, (int, float)) else list(w)
    c = soft(curve(pts, False, n), soften); m = len(pts) - 1; out = Tube()
    for i, p in enumerate(c):
        u = min(m, i / n); k = min(m - 1, int(u)); f = u - k; f = f * f * (3 - 2 * f)
        out.append((p[0], p[1], w[k] + (w[k + 1] - w[k]) * f))
    return out


def box(x, y, w, h, lean=0): return [(x + lean, y), (x + w + lean, y), (x + w, y + h), (x, y + h)]


class Ink:
    def __init__(self, w=900, h=1000, seed=1, lw=20, slip=(16, 12), wob=5):
        self.w, self.h, self.lw, self.slip = w, h, lw, slip
        self.r = random.Random(seed); self.under, self.over, self.boxes = [], [], []; self.m = (1, 0, 0, 1, 0, 0); self.k = 1
        R = self.r.uniform
        self.waves = [[(R(.6, 1) * wob * .55, R(-1, 1) / 95, R(-1, 1) / 95, R(0, 6.3)) for _ in range(3)] for _ in range(2)]
        self.waves2 = [[(R(.6, 1) * 1.7, R(-1, 1) / 60, R(-1, 1) / 60, R(0, 6.3)) for _ in range(3)] for _ in range(2)]

    # ---------- where things are ----------
    @contextmanager
    def at(self, x=0, y=0, rot=0, k=1, flip=False, ky=None):
        """Everything drawn inside is moved to (x, y), turned and made bigger or smaller. The lines stay as thick as they are."""
        old, ok = self.m, self.k; r = math.radians(rot); c, s = math.cos(r), math.sin(r); kx = -k if flip else k; ky = k if ky is None else ky
        a, b, cc, d, e, f = c * kx, s * kx, -s * ky, c * ky, x, y
        A, B, C, D, E, F = old
        self.m = (A * a + C * b, B * a + D * b, A * cc + C * d, B * cc + D * d, A * e + C * f + E, B * e + D * f + F); self.k = ok * k
        try: yield self
        finally: self.m, self.k = old, ok

    def pt(self, p):
        a, b, c, d, e, f = self.m; return (a * p[0] + c * p[1] + e, b * p[0] + d * p[1] + f)

    def poly(self, s):
        """Points (or a tube) as a shape on the page."""
        if isinstance(s, (Polygon, MultiPolygon)): return s
        if isinstance(s, Tube):
            q = [(*self.pt(p[:2]), p[2] * self.k / 2) for p in s]; parts = [Point(x, y).buffer(r, 12) for x, y, r in (q[0], q[-1])]
            for (x0, y0, r0), (x1, y1, r1) in zip(q, q[1:]):
                if math.dist((x0, y0), (x1, y1)) < .01: continue
                parts.append(unary_union([Point(x0, y0).buffer(r0, 10), Point(x1, y1).buffer(r1, 10)]).convex_hull)
            return unary_union(parts)
        g = Polygon([self.pt(p) for p in s]); return g if g.is_valid else g.buffer(0)

    def shape(self, *s): return unary_union([self.poly(x) for x in s])

    # ---------- how it is drawn ----------
    def _warp(self, x, y, two=False):
        w = self.waves; d = [sum(a * math.sin(x * u + y * v + o) for a, u, v, o in w[k]) for k in (0, 1)]
        if two: d = [d[k] + sum(a * math.sin(x * u + y * v + o) for a, u, v, o in self.waves2[k]) for k in (0, 1)]
        return x + d[0], y + d[1]

    def _path(self, pts, closed, amp=0, step=9, two=False):
        P = [tuple(p[:2]) for p in pts]
        if closed and P[0] != P[-1]: P.append(P[0])
        d = [0]
        for a, b in zip(P, P[1:]): d.append(d[-1] + math.dist(a, b))
        L = d[-1] or 1; n = max(5, round(L / step)); q, j = [], 0
        c = max(1, round(L / 130)); W = [[(self.r.uniform(.5, 1), max(1, c + self.r.randint(-1, 2)), self.r.uniform(0, 6.3)) for _ in range(2)] for _ in range(2)]
        for i in range(n if closed else n + 1):
            s = L * i / n
            while j < len(d) - 2 and d[j + 1] < s: j += 1
            t = (s - d[j]) / ((d[j + 1] - d[j]) or 1); x, y = (P[j][k] + (P[j + 1][k] - P[j][k]) * t for k in (0, 1)); x, y = self._warp(x, y, two)
            if amp: x, y = (v + amp * .7 * sum(a * math.sin(f * 2 * math.pi * s / L + o) for a, f, o in W[k]) for k, v in enumerate((x, y)))
            q.append((x, y))
        f = lambda p: f'{p[0]:.1f} {p[1]:.1f}'; mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if closed: return 'M' + f(mid(q[-1], q[0])) + ''.join('Q' + f(q[i]) + ' ' + f(mid(q[i], q[(i + 1) % n])) for i in range(n)) + 'Z'
        return 'M' + f(q[0]) + ''.join('Q' + f(q[i]) + ' ' + f(mid(q[i], q[i + 1])) for i in range(1, n)) + 'L' + f(q[-1])

    def box(self):
        """How far the drawing reaches: x0, y0, x1, y1 (with the lines)."""
        import re
        x0 = y0 = 1e9; x1 = y1 = -1e9
        for e in self.under + self.over:
            if not e or e.startswith('<g'): continue                       # another drawing inside this one
            m = re.search(r'stroke-width="([\d.]+)"', e); w = float(m[1]) / 2 if m else 0
            n = [float(v) for v in re.findall(r'-?\d+\.?\d*', re.search(r' d="([^"]*)"', e)[1])]
            x0 = min(x0, min(n[0::2]) - w); x1 = max(x1, max(n[0::2]) + w); y0 = min(y0, min(n[1::2]) - w); y1 = max(y1, max(n[1::2]) + w)
        for a, b, c, d in self.boxes: x0 = min(x0, a); y0 = min(y0, b); x1 = max(x1, c); y1 = max(y1, d)
        return x0, y0, x1, y1

    @contextmanager
    def above(self, y):
        """Only what is higher than y (on the page) can be seen of what is drawn inside: somebody in a puddle or a hole."""
        u, o, b = self.under, self.over, self.boxes; self.under, self.over, self.boxes = [], [], []
        try: yield self
        finally:
            x0, y0, x1, y1 = self.box(); i = f'c{len(u) + len(o)}'; g = lambda l: f'<g clip-path="url(#{i})">' + ''.join(l) + '</g>'
            o.append(f'<g><clipPath id="{i}"><rect x="{x0:.0f}" y="{y0:.0f}" width="{x1 - x0:.0f}" height="{y - y0:.0f}"/></clipPath></g>' + g(self.under) + g(self.over)); self.under, self.over, self.boxes = u, o, b + [(x0, y0, x1, min(y, y1))]

    def _rings(self, g):
        for p in (g.geoms if hasattr(g, 'geoms') else [g]):
            if p.is_empty or p.geom_type != 'Polygon' or p.area < 6: continue
            yield [p.exterior.coords] + [r.coords for r in p.interiors]

    def _fill(self, g, col, two=False):
        d = ''.join(self._path(r, True, two=two) for rings in self._rings(g) for r in rings)
        return f'<path d="{d}" fill="{col}" fill-rule="evenodd"/>' if d else ''

    def _stroke(self, pts, closed, lw, col=BLACK, amp=2.2):
        s = ''
        for k, a in ((1, 0), (.86, amp)): s += f'<path d="{self._path(pts, closed, a)}" fill="none" stroke="{col}" stroke-width="{lw * k:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
        return s

    def part(self, *shapes, col=None, lw=None, slip=None, join=(), base=WHITE, marks=(), cut=None):
        """One part (several shapes melt together): white, the colour that slips, the black line.
        join = [(x, y, r)]: no line there, because it grows out of what is behind it. marks = [(shapes, colour)] = spots, stripes, a tummy."""
        lw = self.lw if lw is None else lw; sx, sy = self.slip if slip is None else slip; S = self.shape(*shapes)
        if cut is not None: S = S.difference(self.shape(*cut))
        J = unary_union([Point(*self.pt((x, y))).buffer(r * self.k) for x, y, r in join]) if join else None
        if base: self.over.append(self._fill(S if J is None else S.difference(J), base))
        if col and col != base:
            C = affinity.translate(S, sx, sy)
            self.under.append(self._fill(C, col, True)); inner = C.intersection(S)
            if J is not None: inner = unary_union([inner, S.intersection(J)])
            self.over.append(self._fill(inner.buffer(.01), col, True))
            if J is not None: self.over.append(self._fill(S.intersection(J.buffer(9 * self.k)).buffer(1.5), col))
        for ms, mc in marks:
            M = affinity.translate(self.shape(*ms), sx * .8, sy * .8).intersection(S)
            self.over.append(self._fill(M, mc, True))
        if lw:
            for rings in self._rings(S):
                for r in rings:
                    if J is None: self.over.append(self._stroke(r, True, lw)); continue
                    L = LineString(r).difference(J)
                    if L.is_empty: continue
                    L = linemerge(L) if L.geom_type == 'MultiLineString' else L
                    for l in (L.geoms if hasattr(L, 'geoms') else [L]):
                        if l.length > lw * .6: self.over.append(self._stroke(list(l.coords), False, lw))
        return self

    def line(self, pts, lw=None, smooth=True, col=BLACK, closed=False):
        lw = self.lw * .8 if lw is None else lw; P = curve(pts, closed) if smooth and len(pts) > 2 else pts
        self.over.append(self._stroke([self.pt(p) for p in P], closed, lw, col)); return self

    def blot(self, *shapes, col=BLACK):
        """A flat shape without a line."""
        self.over.append(self._fill(self.shape(*shapes), col)); return self

    def eye(self, x, y, rx, ry=None, look=(0, 0), pup=.46, lw=None, lid=None, lidcol=None):
        """look = where the pupil is, from -1 to 1. lid = how far the eyelid is down (0 to 1)."""
        ry = ry or rx * 1.06; lw = lw or self.lw * .78
        self.over.append(self._fill(self.shape(ell(x, y, rx, ry)), WHITE)); r = min(rx, ry) * pup; m = lw * .5 / self.k
        px, py = x + look[0] * (rx - r), y + look[1] * (ry - r)
        pu = self.shape(ell(px, py, r, r * 1.05)).intersection(self.shape(ell(x, y, rx, ry))); self.over.append(self._fill(pu, BLACK))
        if lid:
            L = self.shape(ell(x, y, rx, ry)).intersection(self.shape(box(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * (.2 + 2 * lid)))); self.over.append(self._fill(L, lidcol or WHITE))
            yy = y - ry + 2 * ry * lid; hw = rx * math.sqrt(max(0, 1 - ((yy - y) / ry) ** 2)); self.line([(x - hw, yy), (x + hw, yy)], lw * .9, False)
        self.over.append(self._stroke([self.pt(p) for p in ell(x, y, rx, ry)], True, lw)); return self

    def svg(self, pad=6):
        x0, y0, x1, y1 = self.box(); x, y, w, h = x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.0f} {y:.0f} {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}">' + ''.join(self.under) + ''.join(self.over) + '</svg>\n'


def turn(pts, end=True):
    """Which way a limb points at its end (degrees; 0 = up)."""
    a, b = (pts[-2], pts[-1]) if end else (pts[1], pts[0]); return math.degrees(math.atan2(b[0] - a[0], -(b[1] - a[1])))


def hand(p, x, y, rot=0, side=1, k=1, kind='open'):
    """A mitten at the end of an arm: the wrist at (x, y), fingers up when rot = 0, the thumb on side 1 (right) or -1 (left)."""
    with p.at(x, y, rot, k):
        if kind == 'fist': return p.shape(curve([(-24, 8), (-36, -20), (-28, -50), (0, -62), (28, -50), (36, -22), (24, 8)]))
        palm = curve([(-19, 8), (-33, -26), (-34, -62), (-12, -88), (14, -84), (30, -54), (27, -20), (19, 8)]); th = tube([(side * 4, -12), (side * 32, -26), (side * 50, -58)], [30, 30, 27], soften=4)
        return p.shape(palm, th)


def limb(p, pts, w, side=1, k=1, kind='open', bend=0):
    """An arm with its hand, as one shape."""
    x, y = pts[-1]; return p.shape(tube(pts, w), hand(p, x, y, turn(pts) + bend, side, k, kind))

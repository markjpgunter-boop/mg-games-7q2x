"""The bodies of the twelve animals. One body for everybody who stands on two legs (all the jokes) and one for four legs (standing and running).

An animal = a dictionary (animals.py): col = its colour, sw / bw = half as wide as its shoulders / its belly, bh = how long its body is, al / aw = its arms, ll / lw = its legs,
limb = another colour for the arms and legs (panda), stripes = black bands, spots, belly = a light tummy, foot = foot, paw, hoof or round, tail, head(p, ...), hk = how big the head is, neck.
Everything is drawn round the hips: (0, 0) = the middle of the hips, up is negative, the ground is at GROUND."""
from ink import *

GROUND = 178


def ik(a, b, L1, L2, bend=1):
    """The elbow or the knee between a and b: two bones, bend = to which side."""
    dx, dy = b[0] - a[0], b[1] - a[1]; d = max(1, math.hypot(dx, dy)); d2 = min(d, (L1 + L2) * .985); ux, uy = dx / d, dy / d
    e = (a[0] + ux * d2, a[1] + uy * d2); t = (L1 * L1 - L2 * L2 + d2 * d2) / (2 * d2); hh = math.sqrt(max(0, L1 * L1 - t * t))
    return (a[0] + ux * t - uy * hh * bend, a[1] + uy * t + ux * hh * bend), e


def bands(pts, w, at, width=17):
    """Stripes across a limb: at = how far along (0 to 1)."""
    c = soft(curve(pts, False, 12), 14); n = len(c) - 1; out = []
    for t in at:
        i = min(n - 1, max(1, int(t * n))); a, b = c[i - 1], c[i + 1]; d = math.dist(a, b) or 1; ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d; x, y = c[i]; h = w * .75
        out.append([(x - uy * h - ux * width * .2, y + ux * h - uy * width * .2), (x - uy * h + ux * width * .8, y + ux * h + uy * width * .8), (x + uy * h * .1 + ux * width * .5, y - ux * h * .1 + uy * width * .5)])
        out.append([(x + uy * h - ux * width * .2, y - ux * h - uy * width * .2), (x + uy * h + ux * width * .8, y - ux * h + uy * width * .8), (x - uy * h * .1 + ux * width * .5, y + ux * h * .1 + uy * width * .5)])
    return out


# ---------- feet ----------
def foot_shape(p, A, x, y, rot=0, flip=False, k=1):
    kind = A.get('foot', 'paw'); k *= A.get('fk', 1)
    with p.at(x, y, rot, k, flip):
        if kind == 'foot': return p.shape(tube([(-12, 0), (30, 14), (84, 10)], [44, 52, 50], soften=4))
        if kind == 'hoof': return p.shape([(-24, -14), (24, -14), (38, 34), (-32, 34)])
        if kind == 'round': return p.shape(curve([(-44, -20), (44, -20), (58, 28), (40, 40), (-42, 40), (-52, 26)]))
        if kind == 'long': return p.shape(tube([(-14, 4), (40, 18), (112, 14)], [48, 54, 50], soften=4))
        return p.shape(tube([(-14, 6), (22, 14), (56, 12)], [50, 58, 56], soften=4))


def foot_lines(p, A, x, y, rot=0, flip=False, k=1):
    kind = A.get('foot', 'paw'); k *= A.get('fk', 1)
    with p.at(x, y, rot, k, flip):
        if kind == 'foot':
            for a in (-1, 15): p.line([(84, a), (101, a - 1)], 11, False)
        elif kind == 'hoof': p.part([(-28, 2), (30, 2), (39, 34), (-34, 34)], col='#4A4D5E', lw=15, slip=(4, 3))
        elif kind == 'round':
            for a in (-26, 4, 34): p.part(curve([(a - 13, 40), (a - 11, 20), (a + 11, 20), (a + 13, 40)]), col=WHITE, lw=11)
        elif kind == 'long':
            for a in (4, 19): p.line([(112, a), (132, a - 1)], 11, False)
        else:
            for a in (4, 18): p.line([(58, a), (78, a - 1)], 11, False)


# ---------- on two legs ----------
def hips(A, s): return (s * A['bw'] * .5, -14)
def shoulder(A, s): return (s * (A['sw'] - 10), -A['bh'] + 40)


def leg(p, A, s, to, bend=None, rot=None, flip=None, join=True, k=1):
    """One leg from the hip to the ankle at to."""
    a = hips(A, s); L = A.get('ll', 96); w = A.get('lw', 52); kn, e = ik(a, to, L, L, -s if bend is None else bend); pts = [a, kn, e]; flip = (s < 0) if flip is None else flip; rot = 0 if rot is None else rot
    col = A.get('limb', A['col']); ws = [w * 1.22, w, w * .92]; f = foot_shape(p, A, e[0], e[1] + 4, rot, flip, k); m = []
    if A.get('stripes'): m = [(bands(pts, w, (.34, .56, .78)), BLACK)]
    if A.get('spots'): m = [([ell(a[0] * .3 + kn[0] * .7, a[1] * .3 + kn[1] * .7, 15, 12), ell(kn[0] * .5 + e[0] * .5 + 8, kn[1] * .5 + e[1] * .5, 12, 10)], A['spots'])]
    p.part(tube(pts, ws), f, col=col, marks=m, join=[(a[0], a[1], w * .62)] if join and col == A['col'] else ())
    if A.get('stripes'): p.blot(*[x for x in m[0][0]]) if False else None
    foot_lines(p, A, e[0], e[1] + 4, rot, flip, k); return e


def trunk(p, A, squash=0, marks=(), lean=0):
    """The body (no arms, legs or head)."""
    sw, bw, bh = A['sw'], A['bw'] * (1 + squash), A['bh'] * (1 - squash * .5); c = curve([(-sw + lean, -bh), (-bw * .97 + lean * .5, -bh * .5), (-bw, -30), (-bw * .45, 20), (bw * .45, 20), (bw, -30), (bw * .97 + lean * .5, -bh * .5), (sw + lean, -bh), (lean, -bh - 22)])
    m = []
    if A.get('belly'): m.append(([ell(4 + lean * .4, -bh * .42, bw * .62, bh * .42)], A['belly']))
    if A.get('stripes'): m.append((sides(bw, bh, lean), BLACK))
    if A.get('spots'): m.append(([ell(-bw * .55, -bh * .72, 22, 17), ell(bw * .4, -bh * .85, 20, 16), ell(-bw * .1, -bh * .5, 23, 18), ell(bw * .62, -bh * .42, 22, 18), ell(-bw * .62, -bh * .22, 22, 17), ell(bw * .1, -bh * .1, 22, 16)], A['spots']))
    if A.get('dark'): m.append(([[(-sw - 60, -bh - 60), (sw + 60, -bh - 60), (bw + 60, -bh * .62), (-bw - 60, -bh * .62)]], A['dark']))
    p.part(c, col=A['col'], marks=m + list(marks))


def sides(bw, bh, lean=0):
    """Stripes that come in from both sides of the body."""
    out = []
    for i, y in enumerate((-.82, -.58, -.34, -.1)):
        for s in (-1, 1):
            q = y + (.05 if s > 0 else 0); out.append([(s * bw * 1.3 + lean, bh * q - 14), (s * bw * 1.3 + lean, bh * q + 14), (s * bw * (.34 + .1 * (i % 2)) + lean, bh * q + 2)])
    return out


def arm(p, A, s, to, bend=None, kind='open', side=None, rot=None, k=None, join=True, hk=1.0, back=False):
    """One arm from the shoulder to the wrist at to. bend = to which side the elbow goes, side = where the thumb is, rot = the hand turned another way."""
    a = shoulder(A, s); L = A.get('al', 122); w = A.get('aw', 48); el_, e = ik(a, to, L, L * .94, (-s if bend is None else bend)); pts = [a, el_, e]
    col = A.get('limb', A['col']); ws = [w * 1.08, w, w * .9]; ha = turn(pts) if rot is None else rot; side = -s if side is None else side; hk *= A.get('handk', max(.86, min(1.25, w / 48)))
    h = hand(p, e[0], e[1], ha, side, hk, kind); m = []
    if A.get('stripes'): m = [(bands(pts, w, (.32, .54, .76), 15), BLACK)]
    if A.get('spots'): m = [([ell(el_[0], el_[1], 14, 12), ell((el_[0] + e[0]) / 2, (el_[1] + e[1]) / 2, 11, 9)], A['spots'])]
    p.part(tube(pts, ws), h, col=col, marks=m, join=[(a[0] + s * -4, a[1], w * .72)] if join and (col == A['col']) else ())
    if kind == 'fist':
        with p.at(e[0], e[1], ha, hk): p.line([(-10, -44), (-8, -24)], 11, False); p.line([(9, -46), (9, -26)], 11, False)
    return e


def neck_top(A):
    """Where the head goes: (x, y) of its middle, and how big."""
    return A.get('nx', 0), -A['bh'] - A.get('hy', 130), A.get('hk', 1)


def head(p, A, dx=0, dy=0, rot=0, **kw):
    x, y, k = neck_top(A)
    if A.get('neck'):
        n = A['neck']; pts = [(0, -A['bh'] + 30), (x * .35 + dx * .3, -A['bh'] - n * .5 + dy * .4), (x + dx, y + dy + 40)]; m = []
        if A.get('stripes'): m = [(bands(pts, A['nw'], (.3, .5, .7), 18), BLACK)]
        if A.get('spots'): m = [([ell(pts[1][0] - 16, pts[1][1] + 30, 17, 15), ell(pts[1][0] + 18, pts[1][1] - 24, 16, 15), ell(pts[1][0] - 12, pts[1][1] - 78, 14, 12), ell(pts[1][0] + 20, pts[1][1] + 78, 17, 14)], A['spots'])]
        if A.get('mane'): A['mane'](p, pts)
        p.part(tube(pts, [A['nw'] * 1.25, A['nw'], A['nw'] * .95]), col=A['col'], marks=m, join=[(0, -A['bh'] + 26, A['nw'] * .62)])
    with p.at(x + dx, y + dy, rot, k): A['head'](p, **kw)


def tail(p, A, pts=None, sway=0):
    t = A.get('tail')
    if t: t(p, pts, sway)


def stand2(p, A, look=(1, .1), mouth='grin', arms=None, legs=None, **kw):
    """Standing on two legs, waving."""
    if A.get('tailback', True): tail(p, A)
    gx = A['bw'] * .55
    arm(p, A, 1, (A['sw'] + 142, -A['bh'] - 104), bend=1, kind='open', side=-1)
    trunk(p, A)
    for s in (-1, 1): leg(p, A, s, (s * gx, GROUND - 40))
    arm(p, A, -1, (-A['bw'] * .62, -60), bend=1, kind='fist'); head(p, A, look=look, mouth=mouth, **kw)


def run2(p, A, ph, shout='shout'):
    """Running on two legs: ph = 0 to 1, arms in the air."""
    a = ph * 2 * math.pi; up = -abs(math.sin(a)) * 26; w = A['bw']
    with p.at(0, up, 7):
        tail(p, A, sway=math.sin(a) * 10); s = math.sin(a); c = math.cos(a)
        arm(p, A, 1, (A['sw'] + 128 + 16 * s, -A['bh'] - 128 + 26 * c), bend=1, kind='open', side=-1)
        def step(t):   # where a foot is: forward in the air, back on the ground
            x = math.cos(t); y = math.sin(t); return (x * 128, GROUND - 44 - max(0, y) * 92)
        f = step(a + math.pi); ar = -50 if f[0] < -40 else (18 if f[0] > 60 else 0)
        leg(p, A, 1, f, bend=-1, rot=60 if f[0] < -30 else -18, flip=False); trunk(p, A)
        f = step(a); leg(p, A, -1, f, bend=-1, rot=60 if f[0] < -30 else -18, flip=False)
        head(p, A, look=(-.8, .1), mouth=shout, dy=-6 * c)
        arm(p, A, -1, (-A['sw'] - 128 + 16 * s, -A['bh'] - 128 - 26 * c), bend=-1, kind='open', side=1)


# ---------- on four legs ----------
def quad(p, A, ph=None, **kw):
    """On four legs, looking to the right. ph = None: he stands; 0 to 1 = he gallops. Q = the sizes: L = half as long, H = how high the body is, leg = how long the legs are, lw = how thick."""
    Q = A['quad']; L, H, G, w = Q['L'], Q['H'], Q['leg'], Q['lw']; run = ph is not None; a = 0 if not run else ph * 2 * math.pi
    rise = 0 if not run else -14 - 24 * math.sin(a) ** 2; tilt = 0 if not run else 5 * math.sin(a + .8); y0 = -G - H / 2
    legc = A.get('limb', A['col']); m0 = A.get('stripes'); fk = Q.get('fk', w / 62)
    AF = dict(A, foot=Q.get('foot', A.get('foot')), fk=fk)
    def lg(x, far, front):
        hx, hy = x, y0 + H * .22
        if not run: fx, fy, kn = x + (Q.get('sp', 26) if far else 0) * (1 if front else 1), -30 * fk, 0
        else:
            s = math.sin(a + (0 if front else math.pi) + (.55 if far else 0)); cc = math.cos(a + (0 if front else math.pi) + (.55 if far else 0)); an = s * (62 if (s > 0) == front else 30); R = (G + H * .28) * (1 - .22 * max(0, cc)); fx, fy = hx + math.sin(math.radians(an)) * R, hy + math.cos(math.radians(an)) * R
        LL = (G + H * .28) * .54; kn, e = ik((hx, hy), (fx, fy), LL, LL, (1 if front else -1) * (1 if run else .0)); 
        if not run: kn = ((hx + fx) / 2, (hy + fy) / 2)
        pts = [(hx, hy), kn, e]; rot = 0 if not run else max(-50, min(70, -turn2((hx, hy), e))); f = foot_shape(p, AF, e[0], e[1], rot, False)
        mk = []
        if m0: mk = [(bands(pts, w, (.55, .75), 15), BLACK)]
        if A.get('spots'): mk = [([ell(kn[0] + 2, kn[1], w * .24, w * .2)], A['spots'])]
        return pts, f, e, rot, mk
    def turn2(q, e): return math.degrees(math.atan2(e[0] - q[0], e[1] - q[1]))
    with p.at(0, rise, tilt if run else 0):
        t = Q.get('tail')
        if t: t(p, (-L + 14, y0 - H * .22), 0 if not run else 34)
        elif A.get('tail'):
            with p.at(-L + 20, y0 - H * .05, -20 if not run else 24, .8): A['tail'](p, None, 0)
        parts = [lg(-L * .6 + 34, True, False), lg(L * .56 + 34, True, True)]
        for pts, f, e, rot, mk in parts:
            p.part(tube(pts, [w * 1.05, w, w * .92]), f, col=legc, marks=mk); foot_lines(p, AF, e[0], e[1], rot, False)
        near = [lg(-L * .66, False, False), lg(L * .5, False, True)]
        body = curve([(-L, y0 - H * .1), (-L * .82, y0 - H * .42), (-L * .3, y0 - H * .52), (L * .3, y0 - H * .5), (L * .82, y0 - H * .44), (L, y0 - H * .06), (L * .86, y0 + H * .34), (L * .3, y0 + H * .48 + Q.get('sag', 0)), (-L * .3, y0 + H * .5 + Q.get('sag', 0)), (-L * .85, y0 + H * .38)])
        marks = []
        if m0:
            for i in range(5):
                x = -L * .74 + i * L * .33; marks.append(([[(x - 13, y0 - H), (x + 17, y0 - H), (x + 6 + 10 * (i % 2), y0 + H * (.02 + .12 * (i % 2)))], [(x + 14, y0 + H), (x + 40, y0 + H), (x + 30, y0 + H * .24)]], BLACK))
        if A.get('spots'): marks.append(([ell(-L * .6, y0 - H * .1, 28, 22), ell(-L * .2, y0 - H * .3, 27, 21), ell(-L * .16, y0 + H * .16, 25, 20), ell(L * .25, y0 - H * .08, 28, 23), ell(L * .62, y0 - H * .3, 24, 20), ell(L * .66, y0 + H * .16, 22, 18)], A['spots']))
        if A.get('dark'): marks.append(([[(L * .1, y0 - H), (L * .62, y0 - H), (L * .62, y0 + H), (L * .1, y0 + H)]], A['dark']))
        if legc == A['col']: p.part(body, *[x for q in near for x in (tube(q[0], [w * 1.15, w, w * .92]), q[1])], col=A['col'], marks=marks + [m for q in near for m in q[4]])
        else:
            p.part(body, col=A['col'], marks=marks)
            for q in near: p.part(tube(q[0], [w * 1.05, w, w * .92]), q[1], col=legc)
        for pts, f, e, rot, mk in near: foot_lines(p, AF, e[0], e[1], rot, False)
        if Q.get('back'): Q['back'](p, L, H, y0)
        hx, hy = Q['head']
        bob = 0 if not run else math.sin(a + 1) * 10
        if Q.get('neck'):
            nw = Q['nw']; q = [(L * .62, y0 - H * .16), ((L * .7 + hx) / 2 + Q.get('nb', 0), (y0 - H * .3 + hy) / 2 + bob * .5), (hx - 6, hy + 30 + bob)]; mk = []
            if m0: mk = [(bands(q, nw, (.42, .6, .78), 18), BLACK)]
            if A.get('spots'):
                c = soft(curve(q, False, 12), 14); mk = [([ell(c[int(len(c) * t)][0] + d, c[int(len(c) * t)][1], 17, 15) for t, d in ((.36, 12), (.5, -16), (.64, 14), (.78, -12))], A['spots'])]
            if A.get('mane'): A['mane'](p, q)
            p.part(tube(q, [nw * 1.35, nw * 1.05, nw * .95]), col=A['col'], marks=mk, join=[(L * .6, y0 - H * .1, nw * .74)])
        with p.at(hx, hy + bob, Q.get('hr', 0) - (0 if not run else tilt * .6), Q.get('hk', A.get('hk', 1))): A['head'](p, **kw)

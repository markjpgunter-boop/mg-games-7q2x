"""The twelve silly things. Every animal can do all of them: joke(p, A, t), t = 0 to 1 = where we are in the movement (it goes round and round).
JOKES = name: (function, how many pictures, seconds for each picture)."""
from animals import *

# where the eyes, the top of the head and the mouth are, in the head's own numbers (for glasses, hats and brushes)
SPOT = {
    'giraffe': ((-38, -20, 46, -28), (0, -84), (74, 146)), 'tiger': ((-42, -30, 44, -36), (2, -122), (6, 112)), 'lion': ((-42, -26, 42, -32), (0, -146), (6, 106)),
    'hippo': ((-88, -28, 4, -40), (-44, -76), (104, 156)), 'monkey': ((-38, -40, 78, -48), (14, -142), (24, 112)), 'panda': ((-46, -26, 52, -32), (2, -128), (8, 106)),
    'alligator': ((-76, -70, 12, -84), (-34, -112), (170, 96)), 'zebra': ((-38, -20, 46, -28), (4, -92), (74, 144)), 'gorilla': ((-38, -26, 46, -32), (4, -166), (6, 100)),
    'elephant': ((-46, -40, 46, -46), (0, -130), (-36, 106)), 'bear': ((-44, -38, 46, -44), (4, -126), (8, 96)), 'rabbit': ((-42, -26, 44, -32), (0, -104), (6, 100))}
for n, a in ANIMALS.items(): a['name'] = n; a['eyes'], a['top'], a['mouth'] = SPOT[n]

SIN = lambda t, o=0: math.sin((t + o) * 2 * math.pi)
W2 = lambda A, v: max(v, A['bw'] + 14)


@contextmanager
def on_head(p, A, dx=0, dy=0, rot=0):
    x, y, k = neck_top(A)
    with p.at(x + dx, y + dy, rot, k): yield


def spot_of(A, q, dx=0, dy=0):
    """A place on the head (glasses, mouth) in the numbers of the body."""
    x, y, k = neck_top(A); return x + dx + q[0] * k, y + dy + q[1] * k


def star(p, x, y, r=22, col=YEL):
    p.part([(x + math.cos(math.radians(i * 36 - 90)) * r * (1 if i % 2 == 0 else .46), y + math.sin(math.radians(i * 36 - 90)) * r * (1 if i % 2 == 0 else .46)) for i in range(10)], col=col, lw=10, slip=(5, 4))


def drop(p, x, y, k=1, col=SKY): p.part(curve([(x, y - 24 * k), (x + 13 * k, y + 4 * k), (x, y + 16 * k), (x - 13 * k, y + 4 * k)]), col=col, lw=10, slip=(4, 3))
def bubble(p, x, y, r): p.part(ell(x, y, r), col=WHITE, lw=10); p.line(ell(x, y, r * .55, r * .55, 0, 190, 250, 5), 7)
def note(p, x, y, k=1):
    with p.at(x, y, 10, k): p.blot(ell(0, 0, 17, 13, -20)); p.line([(14, -4), (16, -58), (42, -44)], 11, False)


def loo(p, A, t):
    s = SIN(t); w = W2(A, 150); n = A['name']
    p.part(curve([(-172, -280), (-166, -70), (-116, -30), (116, -30), (166, -70), (174, -280)], False, 6), col=SKY); p.part([(-198, -318), (-198, -270), (200, -270), (198, -318)], col=SKY)
    if n not in ('hippo', 'elephant', 'bear', 'panda', 'alligator'): tail(p, A)
    p.part(curve([(-160, 30), (-128, 120), (-72, 150), (-96, 190), (96, 190), (74, 150), (130, 120), (160, 30), (0, 4)]), col=SKY); p.part(ell(0, 12, max(190, A['bw'] + 22), 46), col=WHITE); trunk(p, A)
    for q in (-1, 1): leg(p, A, q, (q * (w + 18), 138 - max(0, s * q) * 34), bend=-q, rot=q * 8, flip=q < 0)
    head(p, A, dy=s * 3, look=(s * .9, .25), mouth='o'); y = s * 5 - (18 if A['bh'] < 215 else 24)
    for q in (-1, 1): arm(p, A, q, (q * 206, -112 + y), bend=-q, kind='fist')
    a = [(-196, -188 + y), (-98, -170 + y), (0, -188 + y), (4, -22 + y), (-96, -4 + y), (-200, -20 + y)]; b = [(0, -188 + y), (100, -172 + y), (200, -190 + y), (204, -22 + y), (100, -4 + y), (4, -22 + y)]; p.part(a, col=WHITE); p.part(b, col=WHITE)
    for i in range(4): yy = -142 + y + i * 32; p.line([(-164, yy - 6), (-98, yy + 6), (-34, yy - 4)], 10)
    with p.at(102, -100 + y, -14, .42): p.part(curve([(-120, -56), (-78, 16), (0, 44), (84, 14), (126, -50), (150, -44), (134, 48), (70, 112), (-12, 126), (-96, 80), (-142, -40)]), col=YEL, lw=14, slip=(6, 5))
    lc = A.get('limb', A['col'])
    for q in (-1, 1):
        with p.at(q * 206, -120 + y, q * 12, .84 * max(1, A['aw'] / 58), q < 0): p.part(curve([(-34, -8), (-28, -42), (2, -54), (32, -42), (40, -6), (32, 32), (2, 44), (-28, 32)]), col=lc); p.line([(-30, -16), (-6, -14)], 11, False); p.line([(-32, 6), (-6, 6)], 11, False)
    x = max(262, A['bw'] + 84); p.part(tube([(x + 8, 150), (x + 66, 176), (x + 104, 172)], 26), col=WHITE, lw=15); p.part(box(x - 40, 88, 80, 92), col=WHITE, lw=16); p.part(ell(x, 90, 40, 16), col=WHITE, lw=15); p.blot(ell(x, 90, 13, 6))


def shower(p, A, t):
    s = SIN(t); top = spot_of(A, A['top'])[1] - 70; x0 = W2(A, 130) + 100
    p.part(tube([(x0, 176), (x0, top - 40), (x0 - 60, top - 96), (60, top - 92)], 30, soften=5), col=GREY, lw=16, slip=(6, 5)); p.part([(26, top - 96), (94, top - 96), (150, top - 36), (-30, top - 36)], col=GREY, lw=18)
    if A['name'] not in ('hippo', 'elephant', 'bear', 'panda'): tail(p, A)
    for q in (-1, 1): leg(p, A, q, (q * A['bw'] * .55, GROUND - 40))
    trunk(p, A)
    for x, y, r in ((-.5, -.8, 30), (.1, -.2, 36), (-.3, -.35, 26), (.55, -.5, 28)): bubble(p, x * A['bw'], y * A['bh'], r)
    head(p, A, rot=s * 4, eyes='shut', mouth='grin', look=(0, 0))
    with on_head(p, A, rot=s * 4):
        tx, ty = A['top']; w = 1.25 if A['name'] == 'lion' else 1
        with p.at(tx, ty, 0, w): p.part(curve([(-128, 44), (-132, -28), (-84, -92), (0, -112), (86, -92), (134, -28), (128, 44)]), col=PINK); p.part(curve([(-146, 34), (-100, 60), (-50, 42), (0, 62), (50, 42), (100, 60), (146, 34), (120, 14), (0, 26), (-120, 14)]), col=PINK, lw=17); [p.blot(ell(a, b, 12, 12), col=WHITE) for a, b in ((-60, -40), (10, -66), (66, -30), (-6, -8))]
    arm(p, A, -1, (-A['sw'] - 104, -A['bh'] * .52), bend=1, kind='open', side=1)
    e = arm(p, A, 1, (A['bw'] * .35 + s * 22, -A['bh'] * .5 - s * 40), bend=-1, kind='fist'); 
    with p.at(e[0] - 26, e[1] - 26, -40 + s * 10): p.part(ell(0, 0, 60, 34), col=YEL, lw=16); [p.line([(a, 26), (a, 48)], 10, False) for a in (-36, -12, 12, 36)]
    for i in range(11):
        x = -176 + (i * 83) % 400; v = ((i * .37 + t) % 1); y = top + v * (168 - top); drop(p, x, y, 1.55)
    for x, r in ((-196, 26), (-150, 18), (150, 24), (198, 17)): bubble(p, x, 164 - (10 if x * s > 0 else 0), r)


def glasses(p, A, col=BLACK, dark=False):
    x1, y1, x2, y2 = A['eyes']
    if dark:
        for x, y, r in ((x1, y1, 52), (x2, y2, 48)): p.part(curve([(x - r, y - 26), (x + r, y - 28), (x + r * .86, y + 24), (x, y + 42), (x - r * .86, y + 24)]), col=BLACK, base=BLACK, lw=14); p.line([(x - r * .5, y + 6), (x - r * .1, y - 16)], 9, False, WHITE)
        p.line([(x1 + 46, y1 - 14), (x2 - 42, y2 - 14)], 16, False); return
    for x, y, r in ((x1 - 6, y1, 56), (x2 + 6, y2, 51)): p.line(ell(x, y, r, r), 24, False, BLACK, True)
    for x, y, r in ((x1 - 6, y1, 56), (x2 + 6, y2, 51)): p.line(ell(x, y, r, r), 10, False, RED, True)


def read(p, A, t):
    s = SIN(t); w = W2(A, 150)
    p.part(curve([(-w - 26, -40), (-w - 22, -290), (-w * .5, -352), (w * .5, -352), (w + 26, -290), (w + 28, -40)]), box(-w - 26, -80, 2 * w + 54, 230), col=RED)
    trunk(p, A)
    for q in (-1, 1): p.part(curve([(q * (w - 6), -96), (q * (w + 44), -124), (q * (w + 84), -92), (q * (w + 80), 150), (q * (w - 4), 150)], n=7), col=RED)
    p.part(box(-w - 14, 62, 2 * w + 28, 90), col=RED)
    for q in (-1, 1): leg(p, A, q, (q * 62, 140 - max(0, s * q) * 26), bend=-q, rot=q * 6, flip=q < 0, join=False)
    head(p, A, look=(SIN(t, .1) * .9, .9), mouth='smile', dy=6)
    with on_head(p, A, dy=6): glasses(p, A)
    for q in (-1, 1): arm(p, A, q, (q * 152, -84), bend=-q, kind='fist')
    p.part([(-178, -162), (0, -128), (178, -162), (184, 8), (0, 40), (-184, 8)], col=BLUE)
    p.part(curve([(-160, -176), (-80, -182), (0, -146)], False) + curve([(0, 18), (-80, -14), (-164, -8)], False), col=WHITE, lw=15); p.part(curve([(0, -146), (80, -182), (160, -176)], False) + curve([(164, -8), (80, -14), (0, 18)], False), col=WHITE, lw=15)
    k = math.cos(t * 2 * math.pi) if t else 1; a = 2 * math.pi * t; tipx = math.cos(a / 2) * 140; lift = math.sin(a / 2) * 70
    if 0 < t: p.part([(0, -146), (tipx, -176 - lift), (tipx * 1.02, -10 - lift), (0, 18)], col=WHITE, lw=13)
    for q in (-1, 1):
        for i in range(3): p.line([(q * 34, -112 + i * 34), (q * 128, -132 + i * 36)], 9, False)
        with p.at(q * 178, -62, q * 10, .8 * max(1, A['aw'] / 58), q < 0): p.part(curve([(-34, -8), (-28, -42), (2, -54), (32, -42), (40, -6), (32, 32), (2, 44), (-28, 32)]), col=A.get('limb', A['col'])); p.line([(-30, -16), (-6, -14)], 11, False); p.line([(-32, 6), (-6, 6)], 11, False)


def dance(p, A, t):
    i = int(round(t * 4)) % 4; q = 1 if i < 2 else -1; out = i in (0, 2); bw, bh = A['bw'], A['bh']
    with p.at(0, 0 if out else -46, 0, 1, q < 0):
        if A['name'] not in ('hippo', 'elephant', 'bear', 'panda'): tail(p, A)
        if out: leg(p, A, 1, (bw * .5 + 178, 58), bend=-1, rot=-58, flip=False); leg(p, A, -1, (-bw * .18, GROUND - 40), bend=0)
        else: leg(p, A, 1, (30, 128), bend=-1, rot=40, flip=False); leg(p, A, -1, (-30, 128), bend=1, rot=-40, flip=True)
        yy = -A['bh'] - (150 if out else 40); xx = A['sw'] + (112 if out else 128)
        arm(p, A, 1, (xx, yy), bend=1, side=-1); trunk(p, A); arm(p, A, -1, (-xx, yy), bend=-1, side=1)
        n = 13; R = bw * 1.0 + 130; rim = [(-R + 2 * R * k / n, 22 + 50 * math.sin(math.pi * k / n) + (24 if k % 2 else -8) - (0 if out else 26 * math.sin(math.pi * k / n))) for k in range(n + 1)]; waist = curve([(-bw * 1.04, -66), (-bw * .4, -30), (bw * .4, -30), (bw * 1.04, -68)], False)
        p.part(waist + rim[::-1], col=PINK)
        for k in range(2, n, 2): u = k / n; p.line([(-R + 2 * R * u, -4 + 48 * math.sin(math.pi * u)), (-bw + 2 * bw * u, -20 + 14 * math.sin(math.pi * u))], 12, False)
        head(p, A, rot=-7 if out else 0, eyes='shut', mouth='sweet', look=(0, 0))


def drink(p, A, t):
    s = SIN(t); w = W2(A, 146)
    # the deck chair
    for q in (-1, 1): p.part(tube([(q * (w + 6), -330), (q * (w + 40), 176)], 26, soften=0), col=BROWN, lw=16)
    p.part([(-w - 4, -306), (w + 4, -306), (w + 22, 30), (-w - 22, 30)], col=WHITE, marks=[([[(x, -400), (x + 44, -400), (x + 50, 100), (x + 2, 100)] for x in range(-280, 280, 92)], SKY)])
    trunk(p, A)
    for q in (-1, 1): leg(p, A, q, (q * 92, 146 - max(0, q * s) * 22), bend=-q, rot=q * 26 - 10 * s, flip=q < 0)
    mx, my = spot_of(A, A['mouth']); cx, cy = max(mx + 76, A['sw'] + 96), my + 104 + s * 6; ele = A['name'] == 'elephant'; kw = {}
    if ele: hx, hy, hk = neck_top(A); cx, cy = A['sw'] + 104, -A['bh'] + 104 + s * 6; e = ((cx - hx - 8) / hk, (cy - 26 - hy) / hk); kw = dict(trunk=[(26, 20), (46, 92), (104, 128), (e[0] - 6, e[1] - 78), e])
    head(p, A, mouth='smile', look=(0, 0), rot=0 if ele else 2 * s, **kw)
    with on_head(p, A, rot=0 if ele else 2 * s): glasses(p, A, dark=True)
    arm(p, A, -1, (-A['sw'] - 96, -A['bh'] - 40 - 8 * s), bend=-1, side=1)
    a = shoulder(A, 1); arm(p, A, 1, (cx + 16, cy + 92), bend=1 if cy + 74 < a[1] else -1, kind='open', side=-1, rot=-14); ele or (p.line([(cx + 4, cy - 34), (cx - 6, cy - 84), (mx + 14, my + 4)], 20), p.line([(cx + 4, cy - 34), (cx - 6, cy - 84), (mx + 14, my + 4)], 9, col=PINK))
    with p.at(cx + 34, cy - 52, 24): p.line([(0, 20), (0, -58)], 11, False); u = 6 * s; p.part([(-62, -44), (-34 + u, -84), (0, -98), (34 + u, -84), (62, -44), (30, -56), (0, -44), (-30, -56)], col=YEL, lw=14, marks=[([[(-22, -120), (22, -120), (14, -30), (-14, -30)]], RED)])
    p.part(curve([(cx - 74, cy - 34), (cx + 74, cy - 38), (cx + 70, cy + 26), (cx + 30, cy + 62), (cx - 30, cy + 62), (cx - 70, cy + 26)]), col=BROWN); p.part(ell(cx, cy - 36, 72, 22), col=WHITE, lw=16, cut=[tube([(cx - 8, cy - 140), (cx - 8, cy - 30)], 44, soften=0)] if ele else None)
    p.part(tube([(cx + 38, cy + 44), (cx + 58, cy + 12)], 26), col=A.get('limb', A['col']), lw=15); p.part(tube([(cx + 8, cy + 56), (cx + 24, cy + 26)], 26), col=A.get('limb', A['col']), lw=15)


def cap(p, A, dx=0, sway=0):
    tx, ty = A['top']
    with p.at(tx, ty): p.part(curve([(-112, 34), (-92, -60), (-20, -120), (90, -116), (170, -60 + sway), (190, 20 + sway), (150, 4 + sway), (110, -30), (112, 34)]), col=SKY, marks=[([[(-140, -34), (200, -60), (200, -34), (-140, -8)], [(-140, -100), (200, -120), (200, -94), (-140, -74)]], WHITE)]); p.part(curve([(-128, 22), (0, 6), (128, 22), (126, 62), (0, 48), (-126, 62)]), col=WHITE, lw=17); p.part(ell(176, 42 + sway, 30, 28), col=WHITE, lw=16)


def sleep(p, A, t):
    s = SIN(t); x, y, k = neck_top(A); w = max(200, A['bw'] + 46); by = y - 60
    p.part(curve([(-w - 20, 100), (-w - 20, by - 70), (-w * .5, by - 130), (w * .5, by - 130), (w + 20, by - 70), (w + 20, 100)], n=7), col=BROWN)
    p.part(curve([(-w + 24, by - 10), (-w * .5, by - 60), (w * .5, by - 60), (w - 24, by - 10), (w - 14, by + 120), (w * .5, by + 176), (-w * .5, by + 176), (-w + 14, by + 120)]), col=WHITE)
    head(p, A, eyes='shut', mouth='o' if s > -.2 else 'smile', look=(0, 0))
    with on_head(p, A): cap(p, A, sway=-8 * s)
    top = -A['bh'] + 58 - 12 * s; h = 176
    p.part(curve([(-w - 6, top + 10), (-w * .4, top - 12 - 10 * s), (w * .4, top - 12 - 10 * s), (w + 6, top + 10), (w + 16, h - 20), (w * .6, h), (-w * .6, h), (-w - 16, h - 20)], n=8), col=BLUE, marks=[([ell(a * w, top + b, 26, 26) for a, b in ((-.6, 150), (-.1, 220), (.5, 160), (.7, 290), (-.45, 310), (.2, 330))], YEL)])
    p.part(curve([(-w - 14, top - 14), (0, top - 30 - 10 * s), (w + 14, top - 14), (w + 12, top + 46), (0, top + 32 - 10 * s), (-w - 12, top + 46)], n=8), col=WHITE)
    for q in (-1, 1):
        with p.at(q * w * .42, top + 26 - 5 * s, q * 160, .95 * max(1, A['aw'] / 56)): p.part(hand(p, 0, 0, 0, q), col=A.get('limb', A['col']))
    nx, ny = spot_of(A, (A['mouth'][0] + 26, A['mouth'][1] - 40)); r = 30 + 22 * (s + 1) / 2; p.part(ell(nx + r * .7, ny + r * .4, r, r), col='#CFE4FF', lw=11)
    for i, (a, b, z) in enumerate(((w * 1.12, by - 90, .8), (w * 1.3, by - 176, 1.15), (w * 1.1, by - 280, 1.5))):
        with p.at(a, b - 12 * SIN(t, i * .3), 8, z): p.line([(-20, -24), (22, -26), (-20, 24), (24, 22)], 15, False)


def brush(p, A, t):
    s = SIN(t); mx, my = spot_of(A, A['mouth'])
    if A['name'] not in ('hippo', 'elephant', 'bear', 'panda'): tail(p, A)
    for q in (-1, 1): leg(p, A, q, (q * A['bw'] * .55, GROUND - 40))
    trunk(p, A); head(p, A, rot=2 * s, mouth='teeth', look=(.2 + .3 * s, .9)); wide = 46 if A['name'] == 'alligator' else 28; bx = mx + s * wide
    for a, b, r in ((-54, 8, 20), (-30, 28, 24), (4, 34, 22), (38, 26, 22), (58, 6, 17), (-8, 52, 16)): p.part(ell(mx + a, my + b, r * 1.1, r), col=WHITE, lw=11)
    hx, hy = max(bx + 150, A['sw'] + 96 + s * wide * .6), my + 66
    ux, uy = hx - bx, hy - my; d = math.hypot(ux, uy); ux, uy = ux / d, uy / d
    p.part(tube([(bx - 20 * ux, my - 6 - 20 * uy), (hx + 60 * ux, hy + 60 * uy)], 30, soften=0), col=RED, lw=16)
    with p.at(bx, my - 8, math.degrees(math.atan2(uy, ux))): p.part([(-34, -36), (46, -36), (46, -8), (-34, -8)], col=WHITE, lw=14); [p.line([(a, -34), (a, -12)], 7, False) for a in (-14, 6, 26)]; p.part(curve([(-34, -40), (-10, -62), (20, -58), (44, -40)]), col='#BFF0E0', lw=12)
    a = shoulder(A, 1); arm(p, A, 1, (hx, hy + 30), bend=1 if hy < a[1] + 30 else -1, kind='fist', rot=-20)
    e = arm(p, A, -1, (-A['sw'] - 74, -A['bh'] * .62), bend=1, kind='fist', rot=6); p.part([(e[0] - 40, e[1] - 86), (e[0] + 36, e[1] - 86), (e[0] + 28, e[1] - 4), (e[0] - 32, e[1] - 4)], col=SKY, lw=17); p.line([(e[0] - 26, e[1] - 34), (e[0] + 4, e[1] - 36)], 11, False)


def paint(p, A, t):
    s = SIN(t); bw, bh = A['bw'], A['bh']; R = min(bw * .72, 104); cy = -bh * .22
    if A['name'] not in ('hippo', 'elephant', 'bear', 'panda'): tail(p, A)
    for q in (-1, 1): leg(p, A, q, (q * bw * .55, GROUND - 40))
    trunk(p, dict(A, belly=None, spots=None if A.get('spots') else None, stripes=None))
    cols = [RED, ORG, YEL, GRN, BLUE]; w = R / 5.6
    for i, c in enumerate(cols):
        r = R - i * w * 1.02; p.blot(ell(0, cy, r, r * 1.12, 0, 180, 360, 24) + ell(0, cy, r - w, (r - w) * 1.12, 0, 180, 360, 24)[::-1], col=c)
    p.line(ell(0, cy, R + 4, (R + 4) * 1.12, 0, 180, 360, 24), 11, False)
    head(p, A, look=(.1 + .3 * s, 1), mouth='smile', rot=2 * s)
    e = arm(p, A, -1, (-A['sw'] - 76, -bh * .44), bend=1, kind='fist', rot=176); x, y = e[0], e[1] + 66; p.part([(x - 50, y - 6), (x + 48, y - 6), (x + 40, y + 84), (x - 42, y + 84)], col=WHITE, lw=18); p.part(ell(x, y - 6, 49, 16), col=PINK, lw=16); p.part(curve([(x - 34, y - 4), (x - 10, y - 2), (x - 14, y + 34), (x - 24, y + 48), (x - 34, y + 30)]), col=PINK, lw=13)
    a = math.radians(-90 + 54 * s); tx, ty = math.cos(a) * (R - 6), cy + math.sin(a) * (R - 6) * 1.1; hx, hy = tx + 78, ty - 26 - 6 * s
    p.part(tube([(tx, ty), (hx + 58, hy - 20)], 20, soften=0), col=BROWN, lw=14); p.part(tube([(tx - 14, ty + 5), (tx + 12, ty - 4)], [14, 32], soften=0), col=PINK, lw=13)
    sh = shoulder(A, 1); arm(p, A, 1, (hx + 26, hy + 22), bend=-1, kind='fist', rot=-30)


def guitar(p, A, t):
    s = SIN(t); c = math.cos(t * 2 * math.pi); mx = 0; bh = A['bh']
    if A['name'] not in ('hippo', 'elephant', 'bear', 'panda'): tail(p, A)
    leg(p, A, -1, (-A['bw'] * .55, GROUND - 40)); leg(p, A, 1, (A['bw'] * .6, GROUND - 40 - max(0, s) * 30), rot=-16 * max(0, s)); trunk(p, A)
    head(p, A, rot=6 * s, mouth='shout' if c > -.1 else 'grin', look=(.6 * s, -.4), eyes='open')
    with p.at(-14, -bh * .34, -26, 1.16):
        p.part(tube([(60, 0), (252, 0)], 34, soften=0), col=BROWN, lw=17); p.part([(246, -26), (312, -22), (318, 20), (246, 26)], col=PINK, lw=16); [p.blot(ell(a, b, 7, 7)) for a, b in ((266, -36), (292, -34), (266, 36), (292, 34))]
        p.part(curve([(-128, 0), (-104, -66), (-46, -76), (-8, -50), (44, -58), (82, -30), (86, 28), (46, 58), (-8, 50), (-46, 78), (-106, 66)]), col=PINK); p.part(ell(18, 0, 26, 26), col=BLACK, base=BLACK, lw=10); p.part([(-80, -26), (-66, -26), (-66, 26), (-80, 26)], col=BLACK, base=BLACK, lw=8)
        for a in (-9, 0, 9): p.line([(-72, a), (250, a * .8)], 5, False, WHITE if False else BLACK)
    arm(p, A, 1, (A['sw'] + 62 + 16 * s, -bh * .34 - 128 - 8 * s), bend=1, kind='fist', side=-1, rot=-30)
    arm(p, A, -1, (-26, -bh * .34 + 10 + 30 * s), bend=1, kind='open', side=-1, rot=74)
    for i, (x, y, k) in enumerate(((-230, -bh - 130, 1), (-268, -bh - 10, .8), (A['sw'] + 170, -bh - 190, .95))): note(p, x + 10 * SIN(t, i * .4), y + 16 * SIN(t, i * .3 + .2), k)


def bike(p, A, t):
    a = t * 2 * math.pi; up = 86; r = 80; wx = 160; gy = GROUND - r - 4; px, py = 14, gy - 4; f = lambda o: (px + math.cos(a + o) * 34, py + math.sin(a + o) * 34); bw = A['bw']; hx = -34
    def wheel(x):
        p.part(ell(x, gy, r, r), col=WHITE, lw=22); [p.line([(x, gy), (x + math.cos(a + i * math.pi / 2.5) * (r - 10), gy + math.sin(a + i * math.pi / 2.5) * (r - 10))], 8, False) for i in range(5)]; p.part(ell(x, gy, 13, 13), col=YEL, lw=11)
    B = dict(A, ll=A.get('ll', 96) * 1.0)
    def lg(q):
        x, y = f(0 if q > 0 else math.pi); leg(p, B, q, (x - hx - 8, y + up - 26), bend=-1, rot=0, flip=False, k=.9, join=True)
    with p.at(hx, -up): lg(1) if False else None
    wheel(-wx); wheel(wx)
    with p.at(hx, -up, 0):
        if A['name'] not in ('hippo', 'elephant', 'bear', 'panda'): tail(p, A)
        lg(1)
    for q in ([(-wx, gy), (px, py), (-46, -14), (-wx, gy)], [(px, py), (100, -10), (-46, -14)], [(wx, gy), (100, -30)]): p.line(q, 30, False); 
    for q in ([(-wx, gy), (px, py), (-46, -14), (-wx, gy)], [(px, py), (100, -10), (-46, -14)], [(wx, gy), (100, -30)]): p.line(q, 13, False, RED)
    p.part(ell(px, py, 20, 20), col=YEL, lw=14)
    x, y = f(0); 
    p.line([(100, -30), (92, -76), (132, -96)], 26); p.line([(100, -30), (92, -76), (132, -96)], 10, col=GREY)
    p.part(tube([(-100, -24), (8, -20)], 34, soften=0), col=BLACK, base=BLACK, lw=14)
    with p.at(hx, -up, 5):
        s2 = math.sin(a * 2) * 4; trunk(p, A); lg(-1); x, y = f(math.pi)
        arm(p, A, 1, (122 - hx, -98 + up), bend=-1, kind='fist'); head(p, A, dy=s2, rot=-2, look=(1, .1), mouth='grin'); arm(p, A, -1, (112 - hx, -92 + up), bend=1, kind='fist')
    for y, w in ((-250, 90), (-150, 120), (-40, 80)): p.line([(-wx - 190 - (20 if t in (.25, .75) else 0), y), (-wx - 190 + w, y - 3)], 15, False)


def cook(p, A, t):
    bw, bh = A['bw'], A['bh']; u = t; hop = math.sin(math.pi * u) if u < .99 else 0; dip = 20 if u == 0 else -14 * (1 - abs(u - .3) / .7)
    if A['name'] not in ('hippo', 'elephant', 'bear', 'panda'): tail(p, A)
    for q in (-1, 1): leg(p, A, q, (q * bw * .55, GROUND - 40))
    trunk(p, A); p.part(curve([(-bw * .7, -bh * .7), (bw * .7, -bh * .72), (bw * .92, -40), (bw * .7, 70), (-bw * .7, 72), (-bw * .92, -40)], n=8), col=WHITE); p.line([(-bw * .34, -6), (0, 8), (bw * .34, -8)], 12); 
    head(p, A, look=(.9, -.9 * hop), mouth='grin' if hop < .8 else 'shout')
    with on_head(p, A):
        tx, ty = A['top']
        with p.at(tx, ty - 6): p.part(curve([(-96, -30), (-150, -92), (-110, -160), (-40, -156), (10, -190), (70, -156), (134, -154), (152, -90), (100, -30)]), col=WHITE); p.part([(-98, -44), (100, -46), (96, 34), (-94, 34)], col=WHITE)
    arm(p, A, -1, (-bw * .7, -54), bend=1, kind='fist')
    hx, hy = A['sw'] + 78, -bh * .52 + dip; cx = hx + 170; p.part(tube([(hx - 16, hy), (cx - 60, hy - 6)], 26, soften=0), col=BROWN, lw=15); p.part(curve([(cx - 92, hy - 32), (cx + 92, hy - 34), (cx + 74, hy + 22), (cx - 74, hy + 24)], n=6), col=DARK); 
    y = hy - 44 - hop * 250; rot = u * 360 if u else 0
    with p.at(cx, y, rot): p.part(curve([(-76, 0), (-60, -20), (0, -24), (62, -18), (78, 2), (58, 18), (0, 20), (-62, 18)]), col='#FFC670', lw=17); 
    if u and hop < .95: [p.line([(cx + a, hy - 70), (cx + a, hy - 100)], 12, False) for a in (-50, 0, 50)]
    arm(p, A, 1, (hx, hy + 14), bend=-1, kind='fist', rot=70)


def magic(p, A, t):
    u = [0, .1, .4, 1, .4, .08][int(round(t * 6)) % 6]; bw, bh = A['bw'], A['bh']; w = max(190, bw + 44); dy = 24 + u * (bh + A.get('hy', 130) - 122); cr = 178
    p.part(ell(0, -44, w + 70, 46), col=BLACK, base=BLACK, lw=16)
    with p.at(0, dy):
        A2 = dict(A); wave = 26 if int(round(t * 6)) % 2 else 0
        e = arm(p, A2, 1, (A['sw'] + 130, -bh - 86 - wave * .6), bend=1, kind='fist', rot=10) if u < .9 else None
        if A['name'] in ('monkey', 'tiger') and u < .4: pass
        (trunk(p, A2) if dy < 148 else None); head(p, A2, look=(1, -.3) if u < .9 else (0, 1), mouth='grin' if u < .9 else 'none')
        if u < .9: arm(p, A2, -1, (-A['sw'] - 116, -bh - 30 + wave * .5), bend=-1, side=1)
        if e:
            a = math.radians(-60 - wave * .7); q = (e[0] + 6 + math.cos(a) * 150, e[1] - 26 + math.sin(a) * 150); b = (e[0] + 6 - math.cos(a) * 34, e[1] - 26 - math.sin(a) * 34); p.part(tube([b, q], 24, soften=0), col=BLACK, base=BLACK, lw=10); p.part(tube([(q[0] - math.cos(a) * 26, q[1] - math.sin(a) * 26), q], 22, soften=0), col=WHITE, lw=12)
            for i, (x, y, r) in enumerate(((44, -30, 26), (78, 30, 18), (-4, -66, 19))): star(p, q[0] + x, q[1] + y, r * (1.2 if (i + int(round(t * 6))) % 2 else .8))
            with p.at(e[0] + 2, e[1], 12, max(1, A['aw'] / 54)): p.part(curve([(-28, -10), (-22, -44), (4, -54), (30, -42), (34, -8), (0, 6)]), col=A.get('limb', A['col']))
    rim = ell(0, -44, w + 70, 46, 0, 0, 180, 30)
    p.part([(-w, -34)] + ell(0, -40, w, 40, 0, 180, 0, 20)[1:-1] + [(w, -34), (w - 22, cr), (-w + 22, cr)], col=DARK, slip=(12, 8)); p.part(ell(0, -42, w - 2, 42, 0, 176, 4, 24) + ell(0, 30, w - 8, 42, 0, 4, 176, 24), col=RED, lw=17)
    p.part(ell(0, -44, w + 72, 48, 0, -4, 184, 34) + ell(0, -52, w + 6, 34, 0, 186, -6, 34), col=DARK, slip=(12, 8))


JOKES = {'toilet': (loo, 4, .2), 'shower': (shower, 4, .12), 'read': (read, 4, .26), 'dance': (dance, 4, .26), 'drink': (drink, 4, .24), 'sleep': (sleep, 4, .34), 'brush': (brush, 4, .09), 'paint': (paint, 4, .14), 'guitar': (guitar, 4, .13), 'bike': (bike, 6, .09), 'cook': (cook, 6, .12), 'magic': (magic, 6, .22)}

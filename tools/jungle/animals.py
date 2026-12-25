"""The twelve animals: how each one looks. head(p, look, mouth, eyes) is drawn round the point between the eyes; it looks a little to the right."""
from rig import *
import monkey as M, hippo as H

TIG, LIO, MANE, GIR, PAT, CREAM, GOR, GORL, ELE, BEAR, BEARL, DARK, RAB, GATOR, ZEB = '#FF9A2E', '#FFD430', '#E8742A', '#FFE066', '#D98A3D', '#FFF1CC', '#8790B8', '#D3D8E8', '#8DB4FF', '#B9733F', '#EBC08F', '#4B4F66', '#FFB9D8', '#5BC763', '#fff'


def mouth(p, kind, x, y, w=70, col=BLACK):
    """A mouth: its middle at (x, y), w = half as wide."""
    with p.at(x, y, 0, w / 70):
        if kind == 'grin':
            p.blot(curve([(-70, -16), (-30, 6), (30, 8), (72, -18), (60, 30), (10, 56), (-46, 36)])); p.line([(-78, -12), (-30, 8), (30, 10), (80, -16)], 15); p.blot(curve([(-26, 36), (6, 22), (38, 30), (12, 50)]), col=RED)
        elif kind == 'shout':
            p.blot(curve([(-66, -22), (0, -8), (68, -24), (74, 40), (34, 86), (-30, 86), (-72, 42)])); p.blot(curve([(-36, 62), (4, 38), (44, 60), (6, 82)]), col=RED); p.blot(curve([(-52, -12), (0, 0), (54, -13), (46, 8), (0, 15), (-44, 8)]), col=WHITE)
        elif kind in ('smile', 'sweet'):
            p.line([(-60, -14), (-24, 10), (26, 12), (62, -14)], 16); p.line([(-74, -8), (-60, -18), (-46, -20)], 13)
        elif kind == 'o': p.blot(ell(4, 6, 18, 22))
        elif kind == 'teeth':
            p.part(curve([(-72, -18), (0, -8), (74, -20), (70, 24), (20, 46), (-24, 46), (-70, 24)]), col=WHITE, lw=14); p.line([(-70, 8), (0, 18), (72, 8)], 8)
            for a in (-36, 0, 36): p.line([(a, -10), (a, 40)], 8, False)
        elif kind == 'worry': p.line([(-50, 14), (-24, -6), (0, 10), (24, -6), (52, 10)], 15)


def shut(p, x, y, r, lash=True):
    """A shut eye."""
    p.line([(x - r * .8, y - r * .05), (x - r * .3, y + r * .34), (x + r * .3, y + r * .34), (x + r * .8, y - r * .05)], 15)
    if lash:
        for a, b, c, d in ((-.42, .32, -.6, .72), (.1, .42, .1, .86), (.5, .26, .72, .62)): p.line([(x + a * r, y + b * r), (x + c * r, y + d * r)], 9, False)


def eyes2(p, eyes, look, l, r, lash=True):
    """Two eyes: (x, y, size) each."""
    for x, y, s in (l, r):
        if eyes == 'shut': shut(p, x, y, s, lash)
        else: p.eye(x, y, s, s * 1.08, look, .5, lid=.42 if eyes == 'half' else None, lidcol=p.lidcol if hasattr(p, 'lidcol') else WHITE)


def monkey_head(p, look=(1, .1), mouth='grin', eyes='open'):
    m = {'grin': 'grin', 'shout': 'shout', 'smile': 'smile', 'sweet': 'smile', 'o': 'whistle', 'teeth': 'none', 'worry': 'none', 'none': 'none'}[mouth]
    if eyes == 'open': M.head(p, look, m)
    else:
        e = p.eye; p.eye = lambda *a, **k: None
        try: M.head(p, look, m)
        finally: p.eye = e
        shut(p, -38, -36, 42); shut(p, 78, -42, 36)
    if mouth in ('teeth', 'worry'): globals()['mouth'](p, mouth, 24, 98, 84)


def hippo_head(p, look=(.7, .3), mouth='smile', eyes='open'):
    with p.at(-26, 58):
        if mouth in ('teeth', 'worry', 'o', 'none'):
            H.head(p, look, 'none', eyes)
            if mouth != 'none': globals()['mouth'](p, mouth, 126, 96, 88 if mouth == 'teeth' else 70)
        else: H.head(p, look, {'grin': 'smile', 'shout': 'open', 'smile': 'smile', 'sweet': 'sweet'}[mouth], eyes)


def cat_ears(p, col, inside, y=-116, x=104, r=44):
    for s in (-1, 1): p.part(ell(s * x, y, r, r * 1.04), col=col); p.blot(ell(s * x + 4, y + 6, r * .46, r * .5), col=inside)


def muzzle(p, col=WHITE, y=62, w=54, nose=PINK, nx=4, whisk=True):
    """Two soft cheeks and a nose."""
    p.part(ell(nx - w * .72, y, w, w * .76), ell(nx + w * .72, y - 2, w, w * .76), col=col, lw=16)
    p.part(curve([(nx - 28, y - w * .74), (nx + 28, y - w * .78), (nx + 14, y - w * .28), (nx, y - w * .16), (nx - 14, y - w * .28)]), col=nose, lw=15, slip=(6, 5))
    if whisk:
        for s in (-1, 1):
            for a in (-6, 14): p.blot(ell(nx + s * w * .9, y + a - 2, 5, 5))


def tiger_head(p, look=(1, .1), mouth='grin', eyes='open'):
    cat_ears(p, TIG, WHITE)
    sk = curve([(-150, 34), (-136, -62), (-78, -124), (0, -138), (80, -126), (140, -64), (156, 32), (124, 104), (60, 146), (0, 154), (-56, 148), (-118, 108)])
    st = [[(-14, -170), (18, -170), (4, -88)], [(-62, -160), (-34, -164), (-30, -98)], [(42, -164), (70, -160), (40, -98)], [(-190, -20), (-190, 14), (-104, 4)], [(-190, 44), (-190, 78), (-96, 52)], [(196, -22), (196, 12), (112, 2)], [(196, 42), (196, 76), (104, 50)]]
    p.part(sk, col=TIG, marks=[(st, BLACK)])
    eyes2(p, eyes, look, (-42, -30, 45), (44, -36, 40)); 
    globals()['mouth'](p, mouth, 6, 104, 56); muzzle(p, WHITE, 60, 50)


def lion_head(p, look=(1, .1), mouth='grin', eyes='open'):
    n = 11; r = []
    for i in range(n * 2): a = math.radians(i * 180 / n - 90); q = 1.0 if i % 2 else 1.17; r.append((math.cos(a) * 178 * q, math.sin(a) * 172 * q + 6))
    p.part(curve(r, n=8), col=MANE)
    for s in (-1, 1): p.part(ell(s * 116, -104, 36, 36), col=LIO, lw=17); p.blot(ell(s * 116 + 3, -100, 15, 16), col=CREAM)
    p.part(curve([(-126, 26), (-116, -58), (-66, -108), (0, -120), (70, -110), (120, -60), (130, 24), (104, 96), (54, 132), (0, 138), (-50, 132), (-98, 96)]), col=LIO)
    eyes2(p, eyes, look, (-42, -26, 44), (42, -32, 39)); globals()['mouth'](p, mouth, 6, 98, 54); muzzle(p, CREAM, 56, 48, BROWN)


def giraffe_head(p, look=(1, .1), mouth='grin', eyes='open'):
    for x, r in ((-40, -10), (34, 12)):
        with p.at(x, -86, r): p.part(tube([(0, 10), (0, -62)], 26, soften=0), col=GIR, lw=17); p.part(ell(0, -76, 25, 23), col=PAT, lw=17)
    for s, r in ((-1, -64), (1, 58)):
        with p.at(s * 96, -52, r): p.part(curve([(-24, 26), (-32, -20), (0, -78), (32, -20), (24, 26)]), col=GIR, lw=18); p.blot(curve([(-9, 10), (-13, -14), (0, -46), (13, -14), (9, 10)]), col=PINK)
    p.part(curve([(-96, -30), (-78, -86), (0, -104), (80, -92), (104, -34), (110, 30), (150, 84), (158, 142), (110, 178), (30, 184), (-32, 166), (-62, 106), (-88, 40)]), col=GIR, marks=[([ell(-70, -66, 24, 18), ell(28, -92, 24, 16), ell(-66, 40, 20, 24)], PAT)])
    p.part(curve([(-34, 118), (30, 88), (104, 78), (156, 104), (160, 150), (110, 182), (30, 186), (-30, 166)]), col=CREAM, lw=17)
    p.blot(ell(66, 108, 10, 14, -14)); p.blot(ell(118, 106, 10, 14, 10)); eyes2(p, eyes, look, (-38, -20, 44), (46, -28, 39)); globals()['mouth'](p, mouth, 74, 142, 52)


def zebra_head(p, look=(1, .1), mouth='grin', eyes='open'):
    for s, r in ((-1, -30), (1, 28)):
        with p.at(s * 70, -98, r): p.part(curve([(-28, 26), (-36, -24), (0, -90), (36, -24), (28, 26)]), col='#DCE4FF', lw=18); p.blot(curve([(-10, 10), (-15, -18), (0, -52), (15, -18), (10, 10)]), col=PINK)
    p.part(curve([(-38, -86), (-52, -150), (-22, -140), (-12, -188), (14, -146), (44, -180), (44, -138), (62, -138), (46, -80)], n=5), col=DARK, lw=18)
    st = [[(-140, -70), (-140, -40), (-70, -50)], [(-140, -8), (-140, 24), (-66, 4)], [(-130, 52), (-120, 84), (-40, 50)], [(-30, -130), (-4, -130), (-12, -74)], [(24, -130), (50, -126), (26, -78)], [(150, -40), (150, -10), (88, -24)], [(160, 26), (160, 54), (92, 28)]]
    p.part(curve([(-96, -30), (-80, -84), (0, -102), (82, -90), (104, -34), (112, 30), (150, 82), (158, 142), (110, 180), (30, 186), (-34, 166), (-64, 106), (-90, 40)]), col='#DCE4FF', marks=[(st, BLACK)])
    p.part(curve([(-40, 112), (30, 80), (104, 70), (158, 100), (162, 150), (110, 184), (30, 188), (-32, 168)]), col='#9AA3C7', lw=17)
    p.blot(ell(66, 102, 10, 14, -14)); p.blot(ell(118, 100, 10, 14, 10)); eyes2(p, eyes, look, (-38, -20, 44), (46, -28, 39)); globals()['mouth'](p, mouth, 74, 138, 52)


def gorilla_head(p, look=(1, .1), mouth='grin', eyes='open'):
    for s in (-1, 1): p.part(ell(s * 134, 4, 28, 34), col=GOR, lw=18)
    p.part(curve([(-132, 70), (-134, -24), (-106, -96), (-54, -156), (4, -188), (66, -158), (114, -96), (142, -24), (140, 70), (92, 142), (4, 160), (-86, 142)]), col=GOR)
    p.part(curve([(-104, -30), (-78, -76), (-28, -78), (4, -62), (38, -80), (92, -78), (114, -30), (104, 26), (128, 78), (104, 134), (4, 152), (-96, 134), (-118, 78), (-94, 26)]), col=GORL, lw=18)
    eyes2(p, eyes, look, (-38, -26, 40), (46, -32, 36)); p.line([(-92, -74), (-50, -84), (-4, -58)], 22); p.line([(14, -60), (56, -88), (104, -78)], 22)
    for s in (-1, 1): p.blot(ell(6 + s * 24, 36, 17, 14, s * 30))
    p.line([(-30, 14), (6, 8), (42, 12)], 12); globals()['mouth'](p, mouth, 6, 92, 74)


def elephant_ear(p, s, flap=0):
    with p.at(s * 96, 6, s * flap):
        p.part(curve([(-s * 20, -90), (s * 60, -140), (s * 158, -112), (s * 186, -10), (s * 140, 100), (s * 62, 118), (-s * 10, 70)]), col=ELE)
        p.blot(curve([(s * 30, -70), (s * 84, -98), (s * 134, -70), (s * 146, -4), (s * 108, 66), (s * 56, 76), (s * 24, 30)]), col='#FFA9CF')


def elephant_head(p, look=(1, .1), mouth='grin', eyes='open', trunk=None, flap=0):
    for s in (-1, 1): elephant_ear(p, s, flap)
    p.part(curve([(-116, 40), (-122, -54), (-74, -124), (0, -144), (78, -126), (126, -58), (124, 38), (84, 116), (0, 136), (-78, 112)]), col=ELE)
    if mouth in ('grin', 'shout', 'teeth'): globals()['mouth'](p, mouth, -34, 104, 54)
    elif mouth != 'none': globals()['mouth'](p, mouth, -40, 96, 48)
    t = trunk or [(26, 20), (44, 96), (62, 176), (132, 214), (192, 168), (178, 110)]
    w = [84, 72, 60, 52, 46, 42][:len(t)] if len(t) <= 6 else [84] + [60] * (len(t) - 2) + [42]; p.part(tube(t, w), col=ELE, join=[(26, 14, 46)])
    c = soft(curve(t, False, 12), 10)
    for i in (.3, .42, .54): 
        j = int(len(c) * i); a, b = c[j - 1], c[j + 1]; d = math.dist(a, b) or 1; nx, ny = -(b[1] - a[1]) / d, (b[0] - a[0]) / d; q = 24; p.line([(c[j][0] - nx * q, c[j][1] - ny * q), (c[j][0] + nx * q * .1, c[j][1] + ny * q * .1)], 11, False)
    eyes2(p, eyes, look, (-46, -40, 43), (46, -46, 38))


def bear_head(p, look=(1, .1), mouth='grin', eyes='open'):
    cat_ears(p, BEAR, BEARL, -112, 108, 46)
    p.part(curve([(-146, 32), (-134, -64), (-76, -126), (2, -140), (82, -128), (142, -66), (154, 30), (120, 108), (56, 146), (0, 152), (-54, 146), (-114, 110)]), col=BEAR)
    p.part(curve([(-78, 66), (-48, 18), (6, 4), (62, 16), (92, 62), (74, 118), (8, 140), (-60, 120)]), col=BEARL, lw=17); eyes2(p, eyes, look, (-44, -38, 44), (46, -44, 39))
    p.blot(curve([(-32, 26), (6, 14), (46, 24), (30, 52), (6, 60), (-18, 52)])); p.blot(ell(-6, 28, 9, 5), col=WHITE); globals()['mouth'](p, mouth, 8, 88, 50)


def panda_head(p, look=(1, .1), mouth='grin', eyes='open'):
    for s in (-1, 1): p.part(ell(s * 112, -110, 46, 46), col=DARK)
    p.part(curve([(-154, 36), (-142, -62), (-82, -126), (0, -142), (86, -128), (150, -64), (162, 34), (126, 110), (58, 148), (0, 154), (-56, 148), (-120, 112)]), col='#E4E9F7')
    p.part(ell(-54, -20, 58, 68, 24), col=DARK, lw=15); p.part(ell(62, -26, 54, 64, -24), col=DARK, lw=15)
    if eyes == 'shut':
        for x, y in ((-50, -16), (58, -22)): p.line([(x - 28, y - 4), (x, y + 12), (x + 28, y - 4)], 13, col=WHITE)
    else: eyes2(p, eyes, look, (-46, -26, 37), (52, -32, 33))
    p.blot(curve([(-28, 44), (6, 34), (42, 42), (26, 68), (6, 74), (-14, 68)])); p.blot(ell(-4, 46, 8, 5), col=WHITE); globals()['mouth'](p, mouth, 8, 98, 48)


def rabbit_ear(p, s, bent=0):
    with p.at(s * 48, -104, s * 10):
        if bent: P = [(0, 20), (s * 4, -80), (s * 30, -150), (s * 96, -120)]; w = [58, 68, 62, 44]
        else: P = [(0, 20), (-s * 2, -80), (s * 4, -190)]; w = [58, 74, 50]
        p.part(tube(P, w, soften=10), col=RAB); p.blot(tube([(P[0][0], -16)] + [q for q in P[1:-1]] + [((P[-1][0] + P[-2][0]) / 2, (P[-1][1] + P[-2][1]) / 2)], [14, 28, 24, 12][:len(P)] if bent else [14, 30, 14]), col=WHITE)


def rabbit_head(p, look=(1, .1), mouth='grin', eyes='open', bent=True):
    rabbit_ear(p, -1); rabbit_ear(p, 1, bent)
    p.part(curve([(-138, 42), (-126, -48), (-72, -108), (0, -122), (76, -110), (132, -50), (146, 40), (112, 112), (54, 144), (0, 150), (-52, 144), (-108, 114)]), col=RAB)
    eyes2(p, eyes, look, (-42, -26, 45), (44, -32, 40)); 
    if mouth in ('grin', 'smile', 'sweet', 'teeth'):
        globals()['mouth'](p, 'grin' if mouth == 'teeth' else mouth, 6, 92, 50); p.part([(-14, 88), (28, 88), (26, 130), (-10, 130)], col=WHITE, lw=12); p.line([(7, 92), (8, 126)], 8, False)
    else: globals()['mouth'](p, mouth, 6, 90, 50)
    p.part(ell(-26, 62, 34, 26), ell(38, 60, 34, 26), col=WHITE, lw=14); p.part(curve([(-20, 32), (32, 30), (18, 54), (6, 60), (-6, 54)]), col=PINK, lw=14, slip=(6, 5))


def gator_head(p, look=(.8, .2), mouth='grin', eyes='open'):
    """A long nose to the right, full of teeth."""
    op = {'shout': 78, 'grin': 26, 'teeth': 16}.get(mouth, 0)
    def teeth(pts, up, n):
        c = curve(pts, False, 12)
        for i in range(n):
            q = c[int((i + .5) / n * (len(c) - 1))]; s = -1 if up else 1; p.part([(q[0] - 13, q[1]), (q[0] + 13, q[1]), (q[0] + 1, q[1] + s * 27)], col=WHITE, lw=10)
    jaw = curve([(-96, 60), (20, 74 + op * .3), (150, 76 + op * .8), (268, 74 + op), (292, 96 + op), (264, 122 + op), (120, 136 + op * .8), (-30, 136 + op * .2), (-104, 116)])
    p.part(jaw, col=GATOR)
    if op: p.blot(curve([(-60, 58), (120, 52), (262, 62), (266, 72 + op), (140, 82 + op * .8), (10, 84 + op * .3)])); teeth([(40, 88 + op * .35), (140, 90 + op * .8), (250, 86 + op)], True, 5)
    p.part(curve([(-132, 62), (-136, -18), (-96, -66), (-30, -76), (46, -60), (110, -14), (190, -18), (258, -34), (300, -8), (306, 46), (270, 76), (130, 72), (0, 78), (-90, 100)]), col=GATOR)
    teeth([(50, 74), (150, 70), (268, 72)], False, 6)
    p.line([(-104, 58), (-70, 70), (-30, 72)], 15)
    for x, y, r in ((222, -22, 11), (264, -24, 10)): p.blot(ell(x, y, r, r * .8, -20))
    for x, y, r in ((-76, -70, 45), (12, -84, 40)):
        if eyes == 'shut': p.part(ell(x, y, r * 1.1, r), col=GATOR, join=[(x, y + r * 1.3, r * .95)]); p.line([(x - r * .7, y), (x, y + r * .4), (x + r * .7, y)], 14)
        else: p.eye(x, y, r, r * 1.05, look, .5)


# ---------- tails ----------
def t_monkey(p, pts=None, sway=0): p.part(tube(pts or [(-50, -34), (-150, 0), (-250, -46), (-280, -146), (-240, -236), (-262, -330 + sway), (-340, -330 + sway), (-352, -262 + sway), (-306, -240 + sway)], 35), col=ORG)
def t_tiger(p, pts=None, sway=0):
    P = pts or [(-60, -20), (-160, 14), (-250, -30), (-276, -130), (-236, -220 + sway), (-270, -300 + sway)]; w = 42; p.part(tube(P, [w] * (len(P) - 1) + [w * .9]), col=TIG, marks=[(bands(P, w, (.3, .45, .6, .75), 18), BLACK)])
    a = P[-1]; b = P[-2]; d = math.dist(a, b); p.blot(tube([a, (a[0] + (b[0] - a[0]) * 22 / d, a[1] + (b[1] - a[1]) * 22 / d)], w * .9))
def tuft(col, tip, w=26):
    def f(p, pts=None, sway=0):
        P = pts or [(-50, -24), (-150, 10), (-230, -40), (-246, -140 + sway)]; p.part(tube(P, w), col=col, lw=18); a, b = P[-1], P[-2]
        with p.at(a[0], a[1], turn([b, a])): p.part(curve([(-20, 10), (-34, -30), (-8, -86), (30, -34), (20, 10)]), col=tip, lw=17)
    return f
def t_stub(col, r=34):
    def f(p, pts=None, sway=0): p.part(ell(-104, -20, r, r * .95), col=col)
    return f
def t_gator(p, pts=None, sway=0):
    P = pts or [(-20, -60), (-140, 60), (-260, 100), (-360, 40), (-410, -50 + sway)]; w = [130, 100, 70, 42, 20][:len(P)]; c = soft(curve(P, False, 12), 14); s = []
    for i in range(6):
        j = int(len(c) * (.24 + i * .12)); a, b = c[j - 2], c[j + 2]; d = math.dist(a, b) or 1; nx, ny = (b[1] - a[1]) / d, -(b[0] - a[0]) / d; nx, ny = (-nx, -ny) if ny > 0 else (nx, ny); ww = 58 - i * 8; ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d; q = c[j]; s.append([(q[0] - ux * 22 + nx * ww * .3, q[1] - uy * 22 + ny * ww * .3), (q[0] + ux * 22 + nx * ww * .3, q[1] + uy * 22 + ny * ww * .3), (q[0] + nx * (ww + 26), q[1] + ny * (ww + 26))])
    for x in s: p.part(x, col='#2E9E4B', lw=16)
    p.part(tube(P, w), col=GATOR)
def t_elephant(p, pts=None, sway=0):
    p.part(tube(pts or [(-90, -40), (-150, -10), (-176, 60)], 22), col=ELE, lw=17); p.blot(curve([(-170, 44), (-196, 84), (-176, 104), (-158, 84), (-150, 108), (-146, 60)]))


def mane(col):
    def f(p, pts):
        c = soft(curve(pts, False, 12), 14); s = []
        for i in range(6):
            j = int(len(c) * (.2 + .14 * i)); j = min(len(c) - 3, max(2, j)); a, b = c[j - 2], c[j + 2]; d = math.dist(a, b) or 1; ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d; nx, ny = uy, -ux
            if nx > 0: nx, ny = -nx, -ny
            q = c[j]; s.append([(q[0] - ux * 30 + nx * 6, q[1] - uy * 30 + ny * 6), (q[0] + ux * 30 + nx * 6, q[1] + uy * 30 + ny * 6), (q[0] + ux * 16 + nx * 74, q[1] + uy * 16 + ny * 74), (q[0] - ux * 10 + nx * 70, q[1] - uy * 10 + ny * 70)])
        p.part(*s, col=col, lw=16)
    return f


def croc_back(p, L, H, y0):
    for i in range(6):
        x = -L * .72 + i * L * .26; y = y0 - H * .5 + (6 if i in (0, 5) else 0); p.part([(x - 24, y + 12), (x + 24, y + 12), (x + 2, y - 34)], col='#2E9E4B', lw=16)


ANIMALS = {
    'giraffe': dict(col=GIR, spots=PAT, sw=56, bw=82, bh=206, al=128, aw=40, ll=102, lw=40, foot='hoof', head=giraffe_head, hk=.84, neck=180, nw=60, nx=16, hy=258, tail=tuft(GIR, PAT), mane=mane(PAT),
                    quad=dict(L=172, H=176, leg=196, lw=42, neck=1, nw=60, head=(214, -640), hk=.86, sp=22)),
    'tiger': dict(col=TIG, stripes=1, belly=WHITE, sw=80, bw=106, bh=222, aw=50, lw=56, foot='paw', head=tiger_head, hy=136, tail=t_tiger,
                  quad=dict(L=206, H=184, leg=98, lw=66, head=(236, -330), tail=lambda p, q, r: t_tiger(p, [q, (q[0] - 96, q[1] + 24), (q[0] - 150, q[1] - 70), (q[0] - 116 - r, q[1] - 170), (q[0] - 160 - r, q[1] - 236)]))),
    'lion': dict(col=LIO, belly=CREAM, sw=80, bw=106, bh=222, aw=50, lw=56, foot='paw', head=lion_head, hy=136, tail=tuft(LIO, MANE, 30),
                 quad=dict(L=206, H=184, leg=98, lw=66, head=(226, -330), tail=lambda p, q, r: tuft(LIO, MANE, 32)(p, [q, (q[0] - 90, q[1] + 30), (q[0] - 150, q[1] - 60), (q[0] - 120 - r, q[1] - 160)]))),
    'hippo': dict(col=LILAC, belly='#D9C3FA', sw=128, bw=188, bh=246, al=122, aw=74, ll=88, lw=100, foot='round', fk=1.0, head=hippo_head, hy=150, tail=t_stub(LILAC, 26), tailback=False, handk=1.15,
                  quad=dict(L=292, H=360, leg=104, lw=124, foot='round', fk=1.3, head=(250, -440), hk=1.0, sag=0, sp=40, tail=lambda p, q, r: H.tail(p, q[0] - 6, q[1] + 20, r))),
    'monkey': dict(col=ORG, sw=82, bw=104, bh=236, aw=46, lw=48, foot='foot', head=monkey_head, hy=148, tail=t_monkey),
    'panda': dict(col='#E4E9F7', dark=DARK, limb=DARK, sw=96, bw=142, bh=226, al=118, aw=64, ll=88, lw=74, foot='paw', head=panda_head, hy=136, tail=t_stub('#E4E9F7', 30), tailback=False),
    'alligator': dict(col=GATOR, belly='#E9F5A0', sw=84, bw=112, bh=236, aw=46, ll=92, lw=60, foot='paw', head=gator_head, hy=112, hk=.92, nx=-14, tail=t_gator,
                      quad=dict(L=276, H=128, leg=42, lw=60, head=(290, -196), hk=1.0, back=croc_back, sp=30, tail=lambda p, q, r: t_gator(p, [(q[0] + 40, q[1] + 40), (q[0] - 90, q[1] + 64), (q[0] - 190, q[1] + 50), (q[0] - 280, q[1] + 10 - r), (q[0] - 340, q[1] - 60 - r * 2)]))),
    'zebra': dict(col='#DCE4FF', stripes=1, sw=66, bw=92, bh=214, al=124, aw=42, ll=100, lw=44, foot='hoof', head=zebra_head, hk=.86, hy=190, neck=100, nw=74, nx=6, tail=tuft('#DCE4FF', DARK), mane=mane(DARK),
                  quad=dict(L=208, H=196, leg=164, lw=48, neck=1, nw=84, head=(282, -500), hk=.86, sp=24)),
    'gorilla': dict(col=GOR, belly=GORL, sw=132, bw=134, bh=244, al=146, aw=78, ll=84, lw=74, foot='foot', fk=1.12, head=gorilla_head, hy=120, handk=1.3),
    'elephant': dict(col=ELE, belly='#B9D1FF', sw=118, bw=172, bh=238, al=120, aw=72, ll=88, lw=98, foot='round', head=elephant_head, hy=146, tail=t_elephant, handk=1.12,
                     quad=dict(L=276, H=320, leg=128, lw=112, foot='round', fk=1.2, head=(226, -452), hk=1.06, sp=40, tail=lambda p, q, r: (p.part(tube([q, (q[0] - 40, q[1] + 20 - r), (q[0] - 62, q[1] + 100 - r * 3)], 24), col=ELE, lw=17), p.blot(curve([(q[0] - 58, q[1] + 84 - r * 3), (q[0] - 86, q[1] + 126 - r * 3), (q[0] - 62, q[1] + 146 - r * 3), (q[0] - 48, q[1] + 124 - r * 3), (q[0] - 34, q[1] + 146 - r * 3), (q[0] - 38, q[1] + 96 - r * 3)]))))),
    'bear': dict(col=BEAR, belly=BEARL, sw=98, bw=142, bh=232, al=120, aw=66, ll=88, lw=76, foot='paw', head=bear_head, hy=136, tail=t_stub(BEAR, 30), tailback=False, handk=1.08),
    'rabbit': dict(col=RAB, belly=WHITE, sw=70, bw=104, bh=206, al=112, aw=42, ll=84, lw=54, foot='long', head=rabbit_head, hy=128, tail=t_stub(WHITE, 36)),
}


def stand(p, n):
    """How each one stands: the picture on the cage's black shadow too, so each has a shape of its own."""
    A = ANIMALS[n]
    if n in ('monkey', 'rabbit', 'bear'): stand2(p, A)
    elif n == 'gorilla':
        for s in (-1, 1): leg(p, A, s, (s * 96, GROUND - 40)) if s > 0 else None
        trunk(p, A); leg(p, A, -1, (-96, GROUND - 40)); head(p, A, mouth='smile')
        for s in (-1, 1): arm(p, dict(A, al=168), s, (s * 218, GROUND - 60), bend=s * -1, kind='fist')
    elif n == 'panda':
        import things as T
        gx = 120; trunk(p, A); 
        for s in (-1, 1): leg(p, A, s, (s * 176, 66), bend=s, rot=s * -62, k=1.1)
        T.bamboo(p, 128, -150, 14, 1.0); arm(p, A, -1, (-60, -92), bend=1, kind='open'); arm(p, A, 1, (112, -146), bend=1, kind='fist'); head(p, A)
    else: quad(p, A, None, mouth='shout' if n == 'alligator' else 'grin')


def run(p, n, ph):
    A = ANIMALS[n]
    if A.get('quad'): quad(p, A, ph, mouth='shout', look=(-.8, .1))
    else: run2(p, A, ph)

"""Draws every picture of Odd one out (Who's inside?) and writes pics/pdg/odd/*.webp and js/pdg/odd-art.js (how big each picture is, how many steps, where the feet are).
Run from anywhere:  python3 tools/draw_odd.py [names …]     (needs: pip install shapely resvg-py pillow). No names = all of them, about two minutes.

FOLK = the four costumes: everybody in a row wears the same one. A new costume = one more entry (its colour, eyes, mouth and what is on its head) and its name in FOLK in js/pdg/odd-one-out.js.
Everything is drawn round the middle of the feet: (0, 0) = the ground between the feet, up is negative. The card isn't in the pictures: the game puts it in front (CARD below = where it is).
The same ink and the same limbs as Jungle Madness (tools/jungle/ink.py, rig.py)."""
import io, json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import resvg_py
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE / 'jungle'))
from ink import *
from rig import foot_shape, foot_lines

ROOT = HERE.parent; OUT, JS = ROOT / 'pics/pdg/odd', ROOT / 'js/pdg/odd-art.js'
CARD = (220, -596, -96)   # half as wide, its top, its bottom
T = CARD[1]               # everything on the head is counted from the top of the card
S = lambda t: math.sin(t * 2 * math.pi)


# ---------- the four costumes ----------
def horns(p, c, w=0):
    for s in (-1, 1): p.part(tube([(s * 70, T - 186), (s * (96 + w * s * 5), T - 226), (s * (80 + w * s * 9), T - 262)], [42, 33, 21]), col=ORG, lw=17)


def feelers(p, c, w=0):
    for s in (-1, 1):
        x, y = s * 74 + w * 12, T - 250 + abs(w) * 4; p.part(tube([(s * 34, T - 184), (s * 44, T - 222), (x, y)], [24, 20, 18]), col=c, lw=15); p.part(ell(x, y, 23, 22), col=PINK, lw=15)


def ears(p, c, w=0):
    for s in (-1, 1): p.part(curve([(s * 58, T - 190), (s * 70, T - 244), (s * 112, T - 262), (s * (168 + w * s * 6), T - 210), (s * (176 + w * s * 14), T - 128), (s * 146, T - 116), (s * 124, T - 172), (s * 100, T - 178)]), col=c); p.blot(curve([(s * 104, T - 226), (s * 136, T - 216), (s * (156 + w * s * 8), T - 150), (s * 138, T - 170)]), col='#FFD0E4')


def tuft(p, c, w=0):
    for a, b in ((-46, 40), (0, 56), (46, 40)): p.part(tube([(a * .7, T - 188), (a + w * 6, T - 206 - b * .5), (a * 1.5 + w * 14, T - 204 - b)], [36, 27, 16]), col=RED, lw=16)


FOLK = {
    'horns': dict(col=YEL, top=horns, eyes=[(-51, 45), (51, 45)], teeth='grin'),
    'feelers': dict(col=SKY, top=feelers, eyes=[(0, 64)], teeth='one'),
    'ears': dict(col=PINK, top=ears, eyes=[(-49, 40), (49, 44)], teeth='two'),
    'tuft': dict(col=GRN, top=tuft, eyes=[(-72, 34), (0, 42), (72, 34)], teeth='grin'),
}
EY, MY = T - 116, T - 30


def feet(p, c, step=None, spread=62, knock=0):
    """step = 0 to 1: he walks on the spot (one foot after the other goes up). knock: his knees go in and out."""
    A = dict(foot='paw', fk=.95)
    for s in (-1, 1):
        up = 0 if step is None else max(0, S(step + (0 if s < 0 else .5))) * 46; x, y = s * (spread + 4) + (0 if step is None else 20 * math.cos((step + (0 if s < 0 else .5)) * 2 * math.pi)), -44 - up; k = s * (spread - knock * 34)
        p.part(tube([(s * spread * .92, -104), (k, -72 - up * .7), (x, y - 8)], 50), foot_shape(p, A, x, y, -s * up * .3, s < 0), col=c); foot_lines(p, A, x, y, -s * up * .3, s < 0)


def trunk(p, c, top=T - 206, w=138, lean=0, marks=()):
    p.part(curve([(-w, -92), (-w - 6, -260), (-w + 4 + lean * .6, T + 20), (-w + 28 + lean, top + 44), (lean, top), (w - 28 + lean, top + 44), (w - 4 + lean * .6, T + 20), (w + 6, -260), (w, -92), (0, -72)]), col=c, marks=marks)


def face(p, D, look=(0, .7), mood='calm', dx=0, dy=0):
    with p.at(dx, dy):
        n = len(D['eyes'])
        for i, (x, r) in enumerate(D['eyes']):
            if mood in ('blink', 'laugh', 'cross') and mood != 'cross':
                if mood == 'blink': p.line([(x - r * .8, EY + 4), (x, EY + r * .3), (x + r * .8, EY + 4)], 16)
                else: p.line([(x - r * .8, EY + r * .35), (x, EY - r * .45), (x + r * .8, EY + r * .35)], 17)
            else: p.eye(x, EY, r, r * 1.06, look, .5 if mood != 'shout' else .38)
            if mood == 'cross' and (n < 3 or i != 1): s = 1 if x > 0 else -1; p.line([(x + s * r * .72, EY - r * 1.34), (x - s * r * .92, EY - r * .8)] if n > 1 else [(x - r, EY - r * .8), (x + r, EY - r * .8)], 19, False)
        if mood in ('calm', 'blink'): p.line([(-42, MY - 8), (0, MY + 4), (44, MY - 10)], 17)
        elif mood == 'grin': smile(p, D, 60, 40, -16)
        elif mood == 'shout': p.part(ell(0, MY - 8, 38, 32), col=BLACK, base=BLACK, lw=14); p.blot(ell(3, MY + 8, 21, 12), col=PINK)
        elif mood == 'laugh':
            p.part(curve([(-64, MY - 38), (0, MY - 30), (64, MY - 40), (46, MY + 16), (0, MY + 30), (-46, MY + 18)]), col=BLACK, base=BLACK, lw=14); p.blot(curve([(-28, MY + 14), (0, MY + 2), (30, MY + 12), (0, MY + 24)]), col=PINK); bite(p, D, MY - 34)
        elif mood == 'cross': p.line([(-40, MY + 4), (0, MY - 12), (42, MY + 4)], 18)
        elif mood == 'worry': p.line([(-48, MY - 2), (-24, MY - 18), (0, MY), (24, MY - 18), (50, MY)], 17)
        elif mood == 'chatter': p.part(curve([(-52, MY - 26), (0, MY - 22), (52, MY - 28), (50, MY + 6), (0, MY + 10), (-50, MY + 8)]), col=WHITE, lw=15); [p.line([(x, MY - 22), (x, MY + 6)], 9, False) for x in (-24, 0, 24)]; p.line([(-48, MY - 8), (48, MY - 9)], 9, False)


def bite(p, D, y):
    k = D['teeth']
    for x in {'one': (14,), 'two': (-17, 17), 'grin': ()}[k]: p.part([(x - 15, y - 4), (x + 15, y - 5), (x + 14, y + 25), (x - 14, y + 26)], col=WHITE, lw=11, slip=(3, 2))


def smile(p, D, w, hh, dy):
    p.part(curve([(-w, MY + dy - hh * .4), (0, MY + dy), (w, MY + dy - hh * .45), (w * .7, MY + dy + hh * .5), (0, MY + dy + hh), (-w * .7, MY + dy + hh * .5)]), col=WHITE, lw=15); [p.line([(x, MY + dy - 2), (x, MY + dy + hh * .7)], 10, False) for x in (-22, 20)]


def arms(p, c, up=0):
    """Behind the card. up = 0: he holds it in front of his tummy, 1: over his head."""
    for s in (-1, 1):
        a = (s * 122, T + 34); h0, h1 = (s * (CARD[0] + 16), T + 236), (s * (CARD[0] * .84 + 16), T - 26); e0, e1 = (s * (CARD[0] + 14), T + 90), (s * (CARD[0] + 14), T + 104)
        f = lambda q, r: (q[0] + (r[0] - q[0]) * up, q[1] + (r[1] - q[1]) * up); p.part(tube([a, f(e0, e1), f(h0, h1)], [48, 46, 46]), col=c, join=[(s * 112, T + 34, 32)])


def hands(p, c, up=0):
    """In front of the card: three fingers on each side."""
    for s in (-1, 1):
        for i in range(3): p.part(tube([(s * (CARD[0] + 16), T + 222 + i * 34), (s * (CARD[0] - 32), T + 226 + i * 34)], [34, 32]), col=c, lw=14, slip=(6, 5))


def drop(p, x, y, k=1): p.part(curve([(x, y - 34 * k), (x + 20 * k, y + 6 * k), (x, y + 28 * k), (x - 20 * k, y + 6 * k)]), col=SKY, lw=12, slip=(5, 4))


def holder(p, D, look=(0, .7), mood='calm', step=None, wag=0, lean=0, knock=0, dx=0):
    c = D['col']
    with p.at(0, 0, lean): D['top'](p, c, wag); feet(p, c, step, knock=knock); trunk(p, c); arms(p, c); face(p, D, look, mood, dx)


LOOKS = [((0, .75), 'calm'), ((0, .75), 'blink'), ((-.85, .1), 'calm'), ((.85, .1), 'calm'), ((0, 0), 'calm'), ((0, -.2), 'grin')]


def stand(p, D, i): holder(p, D, *LOOKS[i])
def walk(p, D, i): t = i / 6; holder(p, D, (.7, .1), 'grin' if i % 6 < 3 else 'calm', step=t, wag=S(t), lean=S(t) * 1.6)
def gasp(p, D, i): holder(p, D, ((-.95, 0), (.95, 0))[i], 'shout', wag=(-1, 1)[i])
def no(p, D, i): d = (-1, 0, 1, 0)[i]; holder(p, D, (d * .8, 0), 'cross', wag=-d, dx=d * 20)
def laugh(p, D, i): t = i / 4; holder(p, D, (0, 0), 'laugh', wag=S(t), step=None, lean=S(t) * 1.5, knock=.3 + .3 * S(t))


def nervous(p, D, i):
    d = (-1, 1)[i % 2]; c = D['col']; holder(p, D, ((-.9, -.2), (-.9, 0), (.9, -.2), (.9, 0))[i], 'chatter' if i % 2 else 'worry', wag=d, knock=(1, -.3)[i % 2])
    for x, y, k in (((168, T - 176, 1), (-164, T - 120, .8)), ((174, T - 140, 1), (-170, T - 84, .8)), ((170, T - 170, .9), (-162, T - 150, 1)), ((178, T - 134, .9), (-170, T - 114, 1)))[i]: drop(p, x, y, k)


def raised(p, D, i):
    """The card goes up over his head (it is in front of his face then): his tummy with the zip."""
    c = D['col']; D['top'](p, c, (0, 1, 0)[i]); feet(p, c); trunk(p, c); arms(p, c, (.5, .9, 1)[i]); face(p, D, (0, -.9), 'shout' if i else 'calm')
    if i: zipline(p, 0)


ZT, ZB = T + 34, -104


def zipline(p, open_=0, eyes=None):
    """The zip on his tummy. open_ = 0 to 1; eyes = where they look (somebody is in there)."""
    n = 11; hh = ZB - ZT; end = ZT + hh * min(1, open_ * 1.15)
    if open_:
        w = 104 * min(1, open_ * 1.1); g = [(0, ZT - 14)] + [(w * math.sin(math.pi * min(1, .2 + .8 * t)) ** .8 * (1 if t < .95 else .2), ZT + (end - ZT) * t) for t in (.12, .35, .6, .85, 1)]; L = [(-x, y) for x, y in g[::-1]]
        p.part(curve(g + L), col='#1B1D29', base='#1B1D29', lw=15)
        if eyes is not None:
            for s in (-1, 1): p.eye(s * 34, ZT + (end - ZT) * .46, 24, 26, eyes, .5, 9)
        for q in (g, L):
            for a, b in zip(q, q[1:]):
                m = max(1, int(math.dist(a, b) / 24))
                for j in range(m): x, y = a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m; p.part([(x - 8, y - 6), (x + 8, y - 6), (x + 8, y + 7), (x - 8, y + 7)], col=GREY, lw=8, slip=(2, 2))
    if end < ZB:
        p.line([(0, end), (0, ZB)], 13, False)
        for j in range(int((ZB - end) / 24)): y = end + 14 + j * 24; p.line([(-13, y), (13, y)], 9, False)
    p.part(curve([(-15, end - 6), (15, end - 6), (13, end + 32), (0, end + 42), (-13, end + 32)]), col=GREY, lw=11, slip=(3, 3))


def unzip(p, D, i):
    """0 to 3: the zip comes down; 3, 4 and 5: eyes in the dark (left, right, shut)."""
    c = D['col']; D['top'](p, c, S(i / 5)); feet(p, c, knock=.3 * S(i / 4)); trunk(p, c); arms(p, c, 1); face(p, D, (0, -.9), 'shout'); q = (.3, .62, 1, 1, 1, 1)[i]; zipline(p, q, None if i < 2 else ((0, -.2), (-.8, 0), (.8, 0), (0, .8))[i - 2])


def pile(p, D, i):
    """The empty costume falls down. 0 = halfway, 1 and 2 = flat on the floor."""
    c = D['col']; k = (0, 1, .9)[i]
    if i == 0:
        with p.at(0, 0): feet(p, c); p.part(curve([(-150, -94), (-170, -190), (-140, -286), (-60, -250), (0, -262), (70, -246), (146, -290), (172, -186), (150, -94), (0, -74)]), col=c); empty(p, D, -70, -330, -16, .9); [p.part(tube([(s * 146, -230), (s * 214, -170), (s * 208, -90)], [44, 40, 40]), col=c) for s in (-1, 1)]; return
    for s in (-1, 1): p.part(tube([(s * 120, -44), (s * 200, -30), (s * 252, -26)], [46, 42, 40]), col=c); foot_part(p, c, s)
    p.part(curve([(-190, -14), (-204, -58), (-150, -100 * k), (-80, -78), (-10, -112 * k), (70, -84), (140, -106 * k), (204, -60), (190, -12), (0, -4)]), col=c); [p.line([(x, y), (x + 26, y - 10), (x + 52, y + 2)], 13) for x, y in ((-140, -40), (-20, -56), (84, -40))]
    for x in range(-60, 70, 26): p.part([(x - 8, -96 * k - 8), (x + 8, -96 * k - 8), (x + 8, -96 * k + 8), (x - 8, -96 * k + 8)], col=GREY, lw=8, slip=(2, 2))
    empty(p, D, 96, -76, 72, .56)


def foot_part(p, c, s): A = dict(foot='paw', fk=.8); p.part(foot_shape(p, A, s * 168, -34, 0, s < 0), col=c); foot_lines(p, A, s * 168, -34, 0, s < 0)


def empty(p, D, x, y, rot, k):
    """The empty head of the costume, with crosses for eyes."""
    c = D['col']
    with p.at(x, y, rot, k):
        with p.at(0, -T + 60): D['top'](p, c)
        p.part(curve([(-128, 60), (-134, -40), (-100, -118), (0, -146), (100, -118), (134, -40), (128, 60), (0, 78)]), col=c)
        for ex, r in D['eyes']:
            p.part(ell(ex, -46, r * .9, r * .94), col=WHITE, lw=15); q = r * .42; p.line([(ex - q, -46 - q), (ex + q, -46 + q)], 13, False); p.line([(ex + q, -46 - q), (ex - q, -46 + q)], 13, False)
        p.line([(-40, 34), (0, 22), (42, 36)], 16)


# ---------- somebody who is inside ----------
def gran(p, i):
    """Grandma dances: hips to the left and to the right, one arm up to the ceiling, then the other."""
    t = i / 8; s = S(t); c2 = S(t * 2); side = 1 if i < 4 else -1; hip = s * 26; up = -abs(c2) * 14
    with p.at(0, up):
        for q in (-1, 1):   # her legs and slippers
            lift = max(0, S(t + (0 if q > 0 else .5))) * 34; x = q * 48 + hip * .3
            p.part(tube([(q * 40 + hip, -150), (x + q * 8, -92 - lift), (x, -34 - lift - up)], [36, 34, 32]), col=WHITE); p.part(curve([(x - 26 * 1, -44 - lift - up), (x + q * 20, -50 - lift - up), (x + q * 66, -26 - lift - up), (x + q * 62, -2 - lift - up), (x - q * 26, -2 - lift - up)]), col=YEL, lw=17)
        arm_(p, -side, hip, [(-side * 92, -430), (-side * 190, -372), (-side * (150 + 14 * c2), -262)], 'fist'); arm_(p, side, hip, [(side * 88, -440), (side * 176, -500), (side * (214 + 10 * c2), -626 - 18 * abs(c2))], 'point')
        p.part(curve([(-104 - hip * .2, -462), (-116 + hip * .5, -330), (-150 + hip, -150), (-60 + hip, -128), (60 + hip, -128), (150 + hip, -150), (116 + hip * .5, -330), (104 - hip * .2, -462), (0, -486)]), col=PINK); p.line([(-50, -372), (-10, -354), (44, -374)], 14); [p.line([(x + hip, -150), (x + hip * .8, -190)], 12, False) for x in (-70, 0, 70)]
        with p.at(-hip * .5, -474, -s * 9): gran_head(p, i)


def arm_(p, s, hip, pts, kind): r = turn(pts); p.part(tube(pts, [52, 48, 44]), col=PINK); e = pts[-1]; p.part(hand(p, e[0], e[1], r, -s, 1, 'open' if kind == 'point' else 'fist'), col=WHITE, lw=17)


def gran_head(p, i):
    b = 6 * S(i / 4)
    p.part(curve([(30, -196 - b), (56, -246 - b), (104, -262 - b), (146, -236 - b), (150, -190), (110, -160), (60, -160)]), col=BLUE); p.part(ell(118, -70, 28, 32), col=WHITE, lw=16); p.line([(112, -80), (124, -72), (116, -58)], 11)
    p.part(curve([(-116, -40), (-124, -110), (-70, -176), (10, -190), (88, -166), (116, -90), (96, -14), (10, 18), (-78, 6)]), col=WHITE)
    p.part(curve([(-114, -104), (-128, -146), (-96, -180), (-52, -186), (-16, -214), (40, -210), (90, -186), (128, -150), (124, -104), (98, -118), (76, -150), (34, -148), (6, -166), (-34, -146), (-70, -140)]), col=BLUE)
    for x in (-66, 34): p.line([(x - 22, -78), (x, -98), (x + 22, -80)], 16)
    p.part(curve([(-60, -30), (0, -20), (62, -36), (44, 4), (0, 14), (-44, 2)]), col=BLACK, base=BLACK, lw=13); p.blot(ell(4, 0, 24, 9), col=PINK); p.part(curve([(-34, -84), (-10, -92), (12, -70), (4, -42), (-26, -40), (-44, -60)]), col=WHITE, lw=15, join=[(-16, -96, 14)])


CK = '#FFDE59'


def chick(p, i, fly=False):
    """Eek runs and flaps: legs and wings go round. fly = he is on somebody's head, wings out (0 and 1)."""
    t = i / 4; s = S(t + .125)
    with p.at(0, 0 if fly else -abs(s) * 16):
        for q in (-1, 1):
            up = 0 if fly else max(0, q * s) * 34; x = q * 44
            p.line([(x, -70), (x + (0 if fly else q * s * 16), -14 - up)], 17, False); [p.line([(x + (0 if fly else q * s * 16), -14 - up), (x + d + (0 if fly else q * s * 16), -2 - up)], 15, False) for d in (-24, 0, 24)]
        for q in (-1, 1): a = (-46 if i % 2 else 30) * q; p.part(turned([(q * 112, -186), (q * 168, -196), (q * 224, -160), (q * 210, -132), (q * 184, -142), (q * 160, -118), (q * 118, -130)], q * 116, -160, a), col=CK, lw=17)
        p.part(curve([(-126, -130), (-120, -240), (-84, -320), (0, -346), (84, -322), (120, -240), (126, -130), (76, -60), (-76, -60)]), col=CK)
        p.part([(-112, -286), (-92, -356), (-40, -400), (22, -408), (82, -376), (118, -300), (76, -318), (50, -274), (14, -314), (-26, -270), (-62, -312)], col=WHITE); p.line([(52, -396), (40, -366), (64, -350)], 11, False)
        for x, r in ((-44, 36), (46, 28)): p.eye(x, -238, r, r * 1.05, (.5 if i % 2 else -.5, -.2), .4)
        p.part(curve([(-24, -196), (6, -214), (36, -194), (16, -178), (-8, -178)]), col=ORG, lw=14); p.part(curve([(-14, -178), (22, -180), (10, -146), (-2, -148)]), col=BLACK, base=BLACK, lw=12)


def turned(pts, x, y, a): r = math.radians(a); return curve([(x + (u - x) * math.cos(r) - (v - y) * math.sin(r), y + (u - x) * math.sin(r) + (v - y) * math.cos(r)) for u, v in pts])


def bubble(p, i): p.part(ell(0, 0, 60, 58), col='#CFE6FF', lw=13, slip=(6, 5)); p.line([(-30, -16), (-16, -34)], 11, False)


def ghosty(p, i):
    """A ghost floats and waves both arms, the bottom of the sheet ripples."""
    t = i / 6; s = S(t); G = PINK
    for q in (-1, 1): e = (q * (222 + 16 * S(t + .2)), -470 - 34 * S(t + (0 if q > 0 else .5))); p.part(tube([(q * 110, -330), (q * 186, -372), e], [58, 50, 44]), hand(p, e[0], e[1], q * 16, -q, 1.05), col=G, join=[(q * 104, -326, 34)])
    hem = [(150 - j * 50, -34 + (30 if j % 2 else -10) * (1 if j % 2 else 1) + 10 * S(t + j * .17)) for j in range(7)]; p.part(curve([(-140, -330), (-96, -470), (0, -516), (96, -470), (140, -330), (156, -160)] + hem + [(-156, -160)]), col=G)
    for x in (-42, 44): p.eye(x, -390, 32, 38, (.3 * s, -.1), .5)
    p.part(curve([(-56, -318), (0, -308), (58, -320), (42, -248), (0, -226), (-42, -248)]), col=BLACK, base=BLACK, lw=14); p.blot(ell(2, -248, 26, 14), col=PINK)


PICS = {}


def add(name, f, n=1, s=0, px=.62, foot=(0, 0), box=None, seed=7): PICS[name] = (f, n, s, px, foot, box, seed)


BOX = (-300, -876, 600, 892)   # the same for every costume and every movement, so nothing jumps when one picture follows another
for k, D in FOLK.items():
    for m, f, n, s in (('stand', stand, 6, 0), ('walk', walk, 6, .085), ('gasp', gasp, 2, 0), ('no', no, 4, .085), ('laugh', laugh, 4, .11), ('nervous', nervous, 4, .1), ('up', raised, 3, 0), ('zip', unzip, 6, 0), ('pile', pile, 3, 0)): add(f'{k}-{m}', lambda p, i, D=D, f=f: f(p, D, i), n, s, .72, box=BOX)
    add(f'{k}-hands', lambda p, i, D=D: hands(p, D['col']), px=.72, box=(-264, T + 190, 528, 150))
add('gran', gran, 8, .11, .62); add('chick', chick, 4, .085, .5); add('chick-up', lambda p, i: chick(p, i, True), 2, .11, .5); add('ghost', ghosty, 6, .12, .62); add('snot', bubble, 1, 0, .8)


def draw(name):
    f, n, s, px, foot, box, seed = PICS[name]; P = []
    for i in range(n): p = Ink(1000, 1000, seed); f(p, i); P.append(p)
    if box: x, y, w, h = box
    else:
        B = [p.box() for p in P]; pad = 5; x, y = min(b[0] for b in B) - pad, min(b[1] for b in B) - pad; w, h = max(b[2] for b in B) + pad - x, max(b[3] for b in B) + pad - y
    W, H = round(w * px), round(h * px); im = Image.new('RGBA', (W * n, H))
    for i, p in enumerate(P):
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.1f} {y:.1f} {w:.1f} {h:.1f}" width="{W}" height="{H}">' + ''.join(p.under) + ''.join(p.over) + '</svg>'
        im.paste(Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg, width=W, height=H)))).convert('RGBA').resize((W, H)), (W * i, 0))
    im.save(OUT / f'{name}.webp', quality=74, alpha_quality=78, method=6); return name, [round(w), round(h), n, round(s * 1000), round(foot[0] - x), round(foot[1] - y)]


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); names = [n for n in PICS if not sys.argv[1:] or any(re.fullmatch(a.replace('*', '.*'), n) for a in sys.argv[1:])]
    old = json.loads(re.search(r'= (\{.*\});', JS.read_text(), re.S)[1]) if JS.exists() else {}
    with ProcessPoolExecutor(2) as ex: old.update(dict(ex.map(draw, names, chunksize=4)))
    old = {k: old[k] for k in PICS if k in old}
    JS.write_text("'use strict';\n/* Made by tools/draw_odd.py: do not edit by hand. Every picture of Odd one out (pics/pdg/odd/<name>.webp):\n   [width, height, how many steps side by side, milliseconds for each step, where the feet are: x, y]. All in the units of the drawings. */\nconst PdgOddArt = {\n" + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in old.items()) + '\n};\n')
    print(len(names), 'pictures,', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'KB')

"""Draws the round creatures of Spot it on the Pop Ding Go test page: pics/pdg/spot/*.svg.

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_spot.py
Then: python3 tools/build_new.py --bump. js/pdg/tummies.js says where the eyes and the mouth of each creature are (LOOK), in the same units.
A creature is 1300 x 1380. His tummy is the white circle: middle (650, 750), radius 500. The pictures of the game go in there, so nothing is drawn in it.
No pupils and no mouth here: the game draws them. The shirt lies exactly over the tummy: shirt-<style>-0 is shut, 1 = the middle button is gone, 2 = the lowest one too.
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, pic, YEL, GRN, LEAF, RED, ORG, PINK, SKY, WHITE, BLACK

D.OUT = D.OUT.parent / 'spot'
D.DRAW.clear()
CX, CY, R, PURPLE, CORAL = 650, 750, 500, '#B08CFF', '#FF7A72'


def ring(f, n=72):
    """The outline round the tummy: f(angle, clockwise from the top) = how far from the middle."""
    return [(CX + math.sin(math.radians(a)) * f(a), CY - math.cos(math.radians(a)) * f(a)) for a in (i * 360 / n for i in range(n))]


def head(a, up=60, wide=46):
    """More room at the top for the face."""
    d = min(a, 360 - a); return up * math.exp(-(d / wide) ** 2)


def feet(p, col, xs=(470, 830), k=1):
    for x in xs:
        d = -1 if x < CX else 1
        p.shape(curve([(x - 52, 1240), (x + 52, 1240), (x + 50 + 26 * (d > 0), 1318), (x + 34 + 78 * k * (d > 0), 1352), (x, 1366), (x - 34 - 78 * k * (d < 0), 1352), (x - 50 - 26 * (d < 0), 1318)]), col, 24, (9, 7), 3, step=22)


def tummy(p, out, col, slip=(17, 14)):
    p.shape(out, col, 27, slip, 5)
    p.shape(ell(CX, CY, R + 6, R + 6, n=60), WHITE, 21, (0, 0), 3)


def eye(p, x, y, r): p.shape(ell(x, y, r, r * 1.06), WHITE, 24, (0, 0), 2, step=20)


@pic(1300, 1380, 31)
def yellow(p):
    for x, d in ((470, -1), (830, 1)): p.line(curve([(x, 250), (x + d * 24, 140), (x + d * 92, 84)], False), 24, amp=3); p.shape(ell(x + d * 104, 76, 38), CORAL, 21, (6, 5), 2, step=16)
    feet(p, YEL); tummy(p, ring(lambda a: 556 + head(a, 62)), YEL); eye(p, 650, 158, 122)


@pic(1300, 1380, 32)
def blue(p):
    for d in (-1, 1): p.shape(curve([(CX + d * 290, 290), (CX + d * 330, 160), (CX + d * 290, 66), (CX + d * 400, 120), (CX + d * 440, 230), (CX + d * 410, 350)]), WHITE, 23, (0, 0), 3, step=20); p.line([(CX + d * 334, 196), (CX + d * 412, 168)], 15, amp=2)
    feet(p, SKY); tummy(p, ring(lambda a: 556 + head(a, 60)), SKY); eye(p, 552, 158, 94); eye(p, 748, 152, 102)


@pic(1300, 1380, 33)
def pink(p):
    """Fluffy, like a sheep; three eyes."""
    feet(p, PINK, (440, 860), .7); tummy(p, ring(lambda a: 566 + head(a, 40) + 19 * abs(math.sin(math.radians(a * 9))) - 6, 216), PINK)
    eye(p, 462, 196, 78); eye(p, 650, 142, 92); eye(p, 838, 196, 78)


@pic(1300, 1380, 34)
def green(p):
    """Eyes on stalks."""
    for x, y, d in ((420, 90, -1), (880, 90, 1)): p.shape([(CX + d * 128, 300), (CX + d * 200, 130), (CX + d * 262, 150), (CX + d * 214, 330)], GRN, 23, (8, 7), 3, step=22)
    feet(p, GRN, (500, 800), 1.3); tummy(p, ring(lambda a: 556 + head(a, 50)), GRN); eye(p, 424, 108, 86); eye(p, 876, 108, 86)


@pic(1300, 1380, 35)
def orange(p):
    """A tuft of leaves, like a carrot."""
    for a, b, c in ((560, 470, 30), (650, 650, 4), (740, 830, 30)): p.shape(curve([(a - 34, 180), (b - 48, c + 66), (b, c), (b + 48, c + 66), (a + 34, 180)]), GRN, 21, (7, 6), 3, step=20)
    feet(p, ORG); tummy(p, ring(lambda a: 556 + head(a, 66)), ORG); eye(p, 520, 196, 92); eye(p, 780, 196, 92)


@pic(1300, 1380, 36)
def red(p):
    """Spiky all round; one big eye and one small one."""
    feet(p, CORAL, (450, 850))
    out = []
    for i in range(44): a = i * 360 / 44; q = (610 if i % 2 else 548) + head(a, 38); out.append((CX + math.sin(math.radians(a)) * q, CY - math.cos(math.radians(a)) * q))
    p.shape(out, CORAL, 25, (15, 12), 2, step=14); p.shape(ell(CX, CY, R + 6, R + 6, n=60), WHITE, 21, (0, 0), 3); eye(p, 560, 150, 118); eye(p, 786, 178, 74)


@pic(1300, 1380, 37)
def purple(p):
    """Cat's ears."""
    for d in (-1, 1): p.shape([(CX + d * 150, 230), (CX + d * 330, 34), (CX + d * 452, 340)], PURPLE, 25, (9, 7), 5, step=24); p.fill([(CX + d * 250, 214), (CX + d * 322, 112), (CX + d * 372, 262)], PINK, 4)
    feet(p, PURPLE, (470, 830), .8); tummy(p, ring(lambda a: 556 + head(a, 50, 60)), PURPLE); eye(p, 556, 176, 84); eye(p, 744, 176, 84)


@pic(1300, 1380, 38)
def mint(p):
    """Four eyes, one of them higher, and lots of little feet."""
    feet(p, LEAF, (330, 540, 760, 970), .3); tummy(p, ring(lambda a: 558 + head(a, 50, 70)), LEAF)
    eye(p, 410, 236, 64); eye(p, 562, 160, 84); eye(p, 742, 150, 92); eye(p, 896, 236, 64)


# ---------- the shirt: 1060 x 1060, its middle is the middle of the tummy ----------
M = 530
GAP = {1: (-215, 215, 150), 2: (-215, 470, 190)}   # the hole between the buttons: from, to, half as wide as


def gap(k, n=26):
    a, b, w = GAP[k]; right = [(M + w * max(0, math.sin(math.pi * i / n)) ** .8, M + a + (b - a) * i / n) for i in range(n + 1)]
    return right + [(2 * M - x, y) for x, y in right[-2:0:-1]]


def shirt(p, k, col, kind):
    out = [(M + math.sin(math.radians(a)) * (R + 13), M - math.cos(math.radians(a)) * (R + 13)) for a in range(19, 342, 6)] + [(M - 80, M - 396), (M, M - 312), (M + 80, M - 396)]; d = p.path(out, True, 3) + (p.path(gap(k), True, 5, 18) if k else ''); cid = f'c{kind}{k}'
    p.e.append(f'<clipPath id="{cid}"><path clip-rule="evenodd" d="{d}"/></clipPath><g clip-path="url(#{cid})">')
    p.e.append(f'<path d="{p.path(out, True, 3)}" fill="{WHITE}"/>')
    if kind == 'stripes':
        for i in range(-5, 6): x = M + i * 104; w = 30; p.fill([(x - w, 0), (x + w, 0), (x + w + i * 7, 1060), (x - w + i * 7, 1060)], col, 5)
    else:
        p.e.append(f'<path transform="translate(16 13)" d="{p.path(out, True, 6)}" fill="{col}"/>')
        for i in range(-4, 5):
            for j in range(-4, 5):
                x, y = M + i * 128 + (64 if j % 2 else 0), M + j * 112
                if kind == 'dots': p.fill(ell(x, y, 29, 27, n=14), WHITE, 3)
                elif abs(i) + abs(j) < 9 and (i + j) % 2 == 0: p.fill([(x, y - 44), (x + 13, y - 13), (x + 46, y - 11), (x + 19, y + 9), (x + 29, y + 42), (x, y + 21), (x - 29, y + 42), (x - 19, y + 9), (x - 46, y - 11), (x - 13, y - 13)], YEL, 2)
    p.e.append('</g>')
    # the line down the front, only where it is still shut
    a, b = (GAP[k][0], GAP[k][1]) if k else (0, 0)
    for y0, y1 in ([(M - 316, M + 512)] if not k else [(M - 316, M + a), (M + b, M + 512)]):
        if y1 - y0 > 20: p.line([(M + 3, y0), (M, (y0 + y1) / 2), (M + 3, y1)], 20, amp=3, step=30)
    if k: p.line(gap(k), 21, True, amp=4, step=18)
    p.line(out, 24, True, amp=3)
    for d in (-1, 1): p.shape([(M + d * 2, M - 318), (M + d * 162, M - 500), (M + d * 236, M - 420), (M + d * 92, M - 262)], WHITE, 21, (0, 0), 3, step=24)   # the collar; his mouth is in the middle of it


for kind, col in (('stripes', GRN), ('dots', PINK), ('stars', SKY)):
    for k in (0, 1, 2):
        def make(p, k=k, col=col, kind=kind): shirt(p, k, col, kind)
        make.__name__ = f'shirt_{kind}_{k}'; pic(1060, 1060, 50 + k)(make)


@pic(150, 150, 61)
def button(p):
    p.shape(ell(74, 74, 56, 55), YEL, 19, (6, 5), 2, step=16)
    for x, y in ((58, 60), (90, 60), (58, 90), (90, 90)): p.fill(ell(x, y, 8.5, n=10), BLACK, 1)


@pic(420, 150, 62)
def specs(p):
    """Glasses made of two buttons."""
    for x in (100, 320): p.shape(ell(x, 75, 62, 60), YEL, 20, (6, 5), 2, step=16); [p.fill(ell(x + a, 75 + b, 9, n=10), BLACK, 1) for a in (-17, 17) for b in (-15, 15)]
    p.line([(160, 70), (260, 70)], 18, amp=2)


if __name__ == '__main__':
    todo = sys.argv[1:] or list(D.DRAW)
    print('  '.join(f'{n} {D.DRAW[n]() // 1000}k' for n in todo))

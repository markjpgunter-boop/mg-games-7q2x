"""Draws the Speed race pictures of the Pop Ding Go test page: pics/pdg/race/*.svg.

Everything is drawn the way Mark's characters are: wonky shapes, a thick black line that is a little uneven, and a flat bright
colour that slips off the line and leaves a white gap. Change a drawing here, then run (from the repo folder):
  python3 tools/draw_race.py            all of them
  python3 tools/draw_race.py farm pig   only these
Then: python3 tools/build_new.py --bump. js/pdg/speed-race.js says where each part goes on a ride and in a scene.
"""
import math, random, sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'pics/pdg/race'
EARTH = '#FFB877'
BLUE, SKY, YEL, GRN, LEAF, RED, PINK, ORG = '#2D78F6', '#6BA2FF', '#FFD430', '#5BC763', '#A9E3AC', '#F03E40', '#FF74B4', '#FF9130'
WHITE, BLACK = '#fff', '#000'


# ---------- shapes: every one is a list of points ----------
def ell(cx, cy, rx, ry=None, rot=0, a0=0, a1=360, n=40):
    ry = rx if ry is None else ry; r = math.radians(rot); out = []
    for i in range(n + (0 if a1 - a0 == 360 else 1)):
        a = math.radians(a0 + (a1 - a0) * i / n); x, y = math.cos(a) * rx, math.sin(a) * ry
        out.append((cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)))
    return out


def curve(pts, closed=True, n=10):
    """A smooth line through the points."""
    out, m = [], len(pts); g = (lambda i: pts[i % m]) if closed else (lambda i: pts[max(0, min(m - 1, i))])
    for i in range(m if closed else m - 1):
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3) for d in (0, 1)))
    if not closed: out.append(pts[-1])
    return out


def box(x, y, w, h, lean=0):
    return [(x + lean, y), (x + w + lean, y), (x + w, y + h), (x, y + h)]


class Pic:
    def __init__(self, w, h, seed=1):
        self.w, self.h, self.r, self.e = w, h, random.Random(seed), []

    def path(self, pts, closed=True, amp=5, step=26, wave=170):
        """The points as a wonky line: long, slow waves, never the same twice."""
        P = list(pts) + ([pts[0]] if closed else []); d = [0]
        for a, b in zip(P, P[1:]): d.append(d[-1] + math.dist(a, b))
        L = d[-1] or 1; n = max(6, round(L / step)); q, j = [], 0
        c = max(1, round(L / wave)); w = [[(self.r.uniform(.4, 1), max(1, c + self.r.randint(-1, 2)), self.r.uniform(0, 6.3)) for _ in range(3)] for _ in range(2)]
        for i in range(n if closed else n + 1):
            s = L * i / n
            while j < len(d) - 2 and d[j + 1] < s: j += 1
            t = (s - d[j]) / ((d[j + 1] - d[j]) or 1); p = [P[j][k] + (P[j + 1][k] - P[j][k]) * t for k in (0, 1)]
            for k in (0, 1): p[k] += amp / 1.6 * sum(a * math.sin(f * 2 * math.pi * s / L + o) for a, f, o in w[k])
            q.append(p)
        f = lambda p: f'{p[0]:.0f} {p[1]:.0f}'; mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if closed: return 'M' + f(mid(q[-1], q[0])) + ''.join('Q' + f(q[i]) + ' ' + f(mid(q[i], q[(i + 1) % n])) for i in range(n)) + 'Z'
        return 'M' + f(q[0]) + ''.join('Q' + f(q[i]) + ' ' + f(mid(q[i], q[i + 1])) for i in range(1, n)) + 'L' + f(q[-1])

    def fill(self, pts, col, amp=5): self.e.append(f'<path d="{self.path(pts, True, amp)}" fill="{col}"/>'); return self

    def line(self, pts, lw=15, closed=False, amp=4, col=BLACK, step=26):
        """Drawn twice, not quite in the same place: that makes the line thick and thin."""
        for k in (1, .8): self.e.append(f'<path d="{self.path(pts, closed, amp, step)}" fill="none" stroke="{col}" stroke-width="{lw * k:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
        return self

    def shape(self, pts, col, lw=15, slip=(11, 9), amp=4, base=WHITE, step=26):
        if base: self.e.append(f'<path d="{self.path(pts, True, amp, step)}" fill="{base}"/>')
        if col and col != base: self.e.append(f'<path transform="translate({slip[0]} {slip[1]})" d="{self.path(pts, True, amp * 1.5, step)}" fill="{col}"/>')
        return self.line(pts, lw, True, amp, step=step) if lw else self

    def save(self, name):
        s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}">' + ''.join(self.e) + '</svg>\n'
        OUT.mkdir(parents=True, exist_ok=True); (OUT / (name + '.svg')).write_text(s); return len(s)


DRAW = {}
def pic(w, h, seed=1):
    def deco(fn):
        def run():
            p = Pic(w, h, seed); fn(p); return p.save(fn.__name__.replace('_', '-'))
        DRAW[fn.__name__.replace('_', '-')] = run; return fn
    return deco


# ---------- the farm ----------
@pic(2400, 1500, 5)
def farm(p):
    # sun and clouds
    cx, cy = 2060, 500; ray = []
    for i in range(24): a = math.radians(i * 15); r = 178 if i % 2 else 118; ray.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    p.shape(ray, YEL, 15, (12, 10), 3)
    for x, y, k in ((430, 440, 1.05), (1260, 385, .8), (1690, 590, .55)):
        puffs = [(-150, 6, 62, 100, 268), (-72, -52, 72, 176, 330), (48, -66, 84, 200, 342), (150, 2, 66, 268, 440)]
        p.shape(sum((ell(x + a * k, y + b * k, r * k, r * k, 0, u, v, 9) for a, b, r, u, v in puffs), []), SKY, 15, (-13, 10), 3, step=20)
    # hills far away
    p.shape(curve([(-120, 1000), (180, 800), (560, 730), (980, 850), (1330, 1000)], False) + [(1330, 1300), (-120, 1300)], LEAF, 15, (10, 18))
    p.shape(curve([(980, 1000), (1330, 860), (1800, 770), (2220, 810), (2560, 960)], False) + [(2560, 1300), (980, 1300)], LEAF, 15, (-12, 18))
    # ploughed lines on the right hill
    for i in range(5): x = 1560 + i * 150; p.line(curve([(x, 850 + abs(i - 2) * 14), (x - 30 + i * 14, 930), (x - 80 + i * 34, 1030)], False), 9)
    # barn
    p.shape([(330, 640), (330, 1010), (820, 1010), (820, 640)], RED, 16, (13, 8))
    p.shape([(275, 665), (385, 480), (575, 385), (765, 480), (875, 665)], RED, 16, (13, 8))
    p.line([(275, 665), (385, 480), (575, 385), (765, 480), (875, 665)], 27)
    p.shape(box(470, 740, 210, 270), WHITE, 14); p.line([(475, 745), (675, 1005)], 12); p.line([(675, 745), (475, 1005)], 12); p.shape(ell(575, 560, 52, 56), YEL, 13, (8, 6)); p.line([(575, 508), (575, 612)], 10); p.line([(525, 560), (626, 560)], 10)
    # silo
    p.shape(box(925, 560, 165, 440), WHITE, 16); p.shape(ell(1008, 565, 86, 96, 0, 180, 360) + [(1094, 568), (922, 568)], BLUE, 16, (10, 8)); [p.line([(930, y), (1086, y + 6)], 10) for y in (690, 800, 905)]
    # trees
    for x, y, k, c in ((170, 1000, 1, GRN), (1440, 950, .8, GRN), (2290, 960, 1.05, GRN)):
        p.shape(box(x - 20 * k, y - 90 * k, 42 * k, 130 * k, 5), ORG, 13, (6, 5)); p.shape(curve([(x - 100 * k, y - 120 * k), (x - 120 * k, y - 210 * k), (x - 50 * k, y - 280 * k), (x + 40 * k, y - 290 * k), (x + 110 * k, y - 215 * k), (x + 105 * k, y - 125 * k), (x + 5 * k, y - 85 * k)]), c, 15, (11, 9)); [p.shape(ell(x + dx * k, y + dy * k, 15 * k), RED, 9, (4, 3), 1.5, step=12) for dx, dy in ((-52, -205), (38, -160), (12, -238), (-30, -138))]
    # the field in front, the road
    p.shape(curve([(-120, 1040), (400, 985), (1100, 1020), (1800, 980), (2520, 1030)], False) + [(2520, 1640), (-120, 1640)], GRN, 16, (0, 21))
    p.shape(curve([(-120, 1215), (500, 1190), (1250, 1225), (1900, 1195), (2520, 1220)], False) + [(2520, 1640), (-120, 1640)], EARTH, 16, (0, 24))
    for x, y, w in ((180, 1330, 150), (620, 1400, 190), (1130, 1320, 130), (1500, 1410, 210), (1960, 1330, 150), (2280, 1420, 120), (330, 1450, 110)): p.line([(x, y), (x + w, y - 6)], 10)
    # fence
    p.line(curve([(-60, 1092), (600, 1068), (1250, 1090), (1850, 1062), (2460, 1090)], False), 13); p.line(curve([(-60, 1150), (600, 1128), (1250, 1150), (1850, 1122), (2460, 1150)], False), 13)
    for i in range(13): x = 30 + i * 198 + p.r.uniform(-16, 16); p.shape([(x - 19, 1035), (x, 1008), (x + 20, 1038), (x + 17, 1200), (x - 17, 1200)], WHITE, 13)
    # tufts, flowers
    for x, y in ((250, 1255), (840, 1262), (1390, 1258), (1770, 1250), (2140, 1256)): [p.line([(x, y), (x + d, y - 34 - abs(d) * -.4)], 9, amp=2) for d in (-24, 0, 25)]


@pic(420, 420, 8)
def farm_blades(p):
    for i in range(4):
        a = i * 90 + 12; f = lambda r, d: (210 + math.cos(math.radians(a + d)) * r, 210 + math.sin(math.radians(a + d)) * r)
        p.shape([f(22, 0), f(188, -3), f(196, 23), f(50, 40)], RED if i % 2 else YEL, 13, (7, 6), 3, step=20)
    p.shape(ell(210, 210, 26), WHITE, 13, amp=1.5, step=16)


@pic(260, 560, 9)
def farm_mill(p):
    p.shape([(100, 40), (160, 40), (215, 540), (45, 540)], SKY, 14, (9, 7)); p.line([(88, 170), (172, 175)], 11); p.line([(72, 330), (190, 325)], 11); p.shape(curve([(105, 540), (105, 440), (130, 412), (156, 440), (158, 540)], False), WHITE, 12, amp=2)


# ---------- the tractor with its trailer (the card stands on the trailer) ----------
@pic(760, 600, 11)
def tractor(p):
    p.shape(curve([(585, 262), (585, 60), (560, 40), (600, 20), (640, 42), (622, 66), (625, 262)], False), WHITE, 14, amp=2)          # chimney
    p.shape([(300, 250), (690, 268), (722, 330), (716, 470), (300, 470)], RED, 18, (14, 10))                                              # bonnet
    p.shape(curve([(30, 470), (30, 330), (95, 235), (210, 205), (320, 235), (372, 330), (372, 470)], False), RED, 18, (14, 10))           # mudguard
    [p.line([(x, 318), (x + 4, 412)], 12) for x in (560, 602, 644)]
    p.shape(ell(705, 330, 26, 30), YEL, 13, (7, 5), 2)
    p.line([(372, 262), (398, 150)], 15); p.line(ell(400, 148, 46, 13, -18), 14, True, 2, step=16)                                         # steering wheel


@pic(420, 420, 12)
def wheel(p):
    p.shape(ell(210, 210, 176), BLACK, 26, (0, 0), 7, BLACK)
    for i in range(12): a = math.radians(i * 30 + 6); p.line([(210 + math.cos(a) * 178, 210 + math.sin(a) * 178), (210 + math.cos(a + .1) * 199, 210 + math.sin(a + .1) * 199)], 25, amp=1)
    p.shape(ell(210, 210, 112), YEL, 0, (9, 7), 4)
    for i in range(5): a = math.radians(i * 72 + 10); p.line([(210 + math.cos(a) * 28, 210 + math.sin(a) * 28), (210 + math.cos(a) * 104, 210 + math.sin(a) * 104)], 15, amp=2)
    p.shape(ell(210, 210, 30), WHITE, 14, (0, 0), 2)


@pic(1100, 250, 13)
def trailer(p):
    p.line(curve([(960, 135), (1030, 150), (1085, 132)], False), 20)
    p.shape([(30, 45), (985, 60), (965, 160), (55, 152)], ORG, 18, (12, 10)); p.line([(70, 104), (950, 112)], 11); [p.line([(x, 60), (x + 3, 148)], 10) for x in (260, 510, 745)]


@pic(300, 150, 14)
def straw_hat(p):
    p.shape(curve([(18, 108), (70, 84), (150, 78), (232, 84), (284, 106), (232, 128), (150, 134), (66, 128)]), YEL, 14, (8, 6), 3); p.shape(curve([(82, 96), (92, 34), (150, 18), (208, 36), (220, 96), (150, 108)]), YEL, 14, (8, 6), 3); p.line(curve([(90, 74), (150, 86), (214, 74)], False), 13, col=RED); p.line(curve([(86, 90), (150, 102), (218, 90)], False), 9)


# ---------- the pig (the card stands on its back) ----------
@pic(1000, 560, 21)
def pig(p):
    p.line(curve([(95, 250), (40, 220), (30, 165), (70, 150), (88, 185), (55, 215), (20, 262)], False), 15)                                # tail
    p.shape(curve([(95, 300), (110, 170), (230, 85), (450, 60), (660, 80), (790, 160), (800, 310), (700, 420), (470, 462), (240, 440), (125, 390)]), PINK, 19, (16, 12), 6)
    p.shape([(690, 128), (668, 20), (770, 72)], PINK, 16, (9, 7), 3); p.shape([(808, 104), (848, 6), (898, 98)], PINK, 16, (9, 7), 3)          # ears
    p.shape(curve([(640, 245), (665, 130), (780, 78), (900, 110), (950, 215), (915, 330), (790, 372), (680, 335)]), PINK, 18, (14, 10), 4)  # head
    p.shape(curve([(838, 235), (900, 212), (972, 230), (982, 292), (925, 324), (846, 305)]), WHITE, 16, amp=3); p.fill(curve([(850, 250), (905, 226), (985, 240), (992, 300), (930, 330), (856, 312)]), PINK, 3)
    p.line(curve([(838, 235), (900, 212), (972, 230), (982, 292), (925, 324), (846, 305)]), 16, True, 3); [p.shape(ell(x, 268, 9, 17), BLACK, 8, (0, 0), 1, step=12) for x in (893, 940)]
    for x, y, r in ((765, 178, 37), (862, 166, 31)): p.shape(ell(x, y, r), WHITE, 14, amp=2, step=16); p.fill(ell(x + 11, y + 4, r * .46), BLACK, 1)
    p.line(curve([(735, 300), (775, 336), (830, 338)], False), 14)
    [p.line(ell(x, y, 26, 18, 0, 20, 150, 8), 10) for x, y in ((250, 220), (370, 330), (520, 360), (210, 330))]


@pic(130, 250, 22)
def pig_leg(p):
    p.shape(curve([(26, 20), (22, 120), (30, 205), (98, 205), (104, 120), (106, 20)], False), PINK, 17, (10, 5), 3); p.shape([(26, 188), (102, 188), (112, 232), (20, 232)], BLACK, 12, (0, 0), 2, BLACK)


# ---------- the little plane (it pulls the card on two ropes) ----------
@pic(960, 600, 31)
def plane(p):
    p.shape([(50, 130), (150, 120), (228, 250), (90, 290)], YEL, 17, (11, 9), 4)                                                           # tail
    p.shape(curve([(62, 285), (180, 250), (420, 218), (680, 215), (820, 250), (862, 325), (815, 400), (640, 428), (380, 405), (180, 350)]), YEL, 19, (14, 11), 5)
    p.shape(curve([(792, 232), (860, 250), (884, 325), (858, 400), (786, 416)]), RED, 17, (9, 7), 3)                                       # nose
    p.line(curve([(110, 312), (380, 340), (770, 335)], False), 13, col=RED)
    p.shape([(395, 372), (640, 380), (560, 540), (345, 528)], RED, 18, (12, 10), 4)                                                       # wing
    p.line([(620, 425), (640, 500)], 15); p.shape(ell(645, 530, 40), BLACK, 14, (0, 0), 2, BLACK, 16); p.shape(ell(645, 530, 15), WHITE, 0, amp=1, step=12)


@pic(110, 460, 32)
def propeller(p):
    p.shape(curve([(55, 230), (22, 150), (28, 40), (62, 12), (86, 60), (84, 150)]), WHITE, 15, amp=3); p.shape(curve([(55, 230), (88, 310), (82, 420), (48, 448), (24, 400), (26, 310)]), WHITE, 15, amp=3); p.shape(ell(55, 230, 24), RED, 14, (4, 3), 1.5, step=14)


@pic(200, 460, 34)
def ropes(p):
    p.line(curve([(12, 20), (90, 130), (190, 225)], False), 12); p.line(curve([(12, 440), (95, 330), (190, 235)], False), 12)


# ---------- Halloween ----------
@pic(2400, 1500, 41)
def halloween(p):
    p.fill([(-60, -60), (2460, -60), (2460, 1560), (-60, 1560)], ORG, 0)
    p.shape(ell(1700, 610, 335, 330), YEL, 17, (20, 16), 8); [p.line(ell(x, y, r, r * .8, 0, 200, 420, 14), 11) for x, y, r in ((1600, 500, 52), (1830, 660, 66), (1640, 760, 34), (1800, 460, 26))]
    # stars
    for x, y, r in ((180, 420, 34), (820, 370, 28), (1230, 520, 32), (2200, 390, 36)):
        p.shape([(x + math.cos(math.radians(i * 36 - 90)) * (r if i % 2 == 0 else r * .45), y + math.sin(math.radians(i * 36 - 90)) * (r if i % 2 == 0 else r * .45)) for i in range(10)], WHITE, 9, amp=1.5, step=14)
    # hill
    p.shape(curve([(-120, 1080), (250, 930), (620, 850), (980, 930), (1350, 1090), (1700, 1130), (2100, 1060), (2520, 960)], False) + [(2520, 1640), (-120, 1640)], GRN, 17, (0, 22), 5)
    # the crooked house
    p.shape([(395, 935), (372, 610), (500, 590), (505, 480), (735, 470), (752, 600), (865, 618), (842, 940)], BLUE, 17, (14, 9))
    p.shape([(330, 625), (440, 470), (545, 600)], RED, 17, (10, 8)); p.shape([(445, 500), (640, 250), (800, 488)], RED, 17, (12, 9)); p.shape([(722, 622), (822, 505), (915, 632)], RED, 17, (10, 8))
    p.shape(box(690, 300, 58, 110, 8), BLUE, 14, (7, 5))
    p.shape(curve([(560, 938), (556, 800), (612, 742), (672, 796), (678, 938)], False), BLACK, 15, (0, 0), 3, BLACK)
    for x, y, w, h, l in ((425, 690, 76, 96, 6), (745, 692, 74, 96, -8), (585, 545, 84, 92, 4)): p.shape(box(x, y, w, h, l), YEL, 14, (7, 5), 3, step=18); p.line([(x + w / 2 + l / 2, y), (x + w / 2, y + h)], 9, amp=2); p.line([(x, y + h / 2), (x + w, y + h / 2 + 3)], 9, amp=2)
    # bare trees
    for x, y, k, f in ((1180, 1105, 1, 1), (2230, 1035, 1.25, -1)):
        q = lambda *a: [(x + dx * k * f, y - dy * k) for dx, dy in a]
        p.shape(curve(q((-42, 0), (-20, 90), (-26, 210), (-12, 300), (14, 300), (20, 200), (22, 90), (48, 0)), False), BLACK, 14, (0, 0), 3, BLACK)
        for b, w in ((((-2, 280), (-60, 350), (-130, 380), (-160, 440)), 24), (((-60, 350), (-66, 420)), 15), (((4, 285), (50, 370), (110, 400), (130, 470)), 24), (((70, 382), (60, 455)), 15), (((110, 400), (170, 404)), 15), (((0, 290), (-4, 390), (12, 460)), 22), (((-20, 190), (-86, 220), (-120, 268)), 18), (((18, 170), (84, 210), (130, 214)), 18)): p.line(curve(q(*b), False), w * k, amp=3)
    # ground in front, a fence, the pumpkins
    p.shape(curve([(-120, 1235), (500, 1200), (1250, 1240), (1900, 1205), (2520, 1235)], False) + [(2520, 1640), (-120, 1640)], PINK, 17, (0, 24))
    for i in range(15):
        x = 30 + i * 170 + p.r.uniform(-12, 12); t = p.r.uniform(-8, 8)
        if 330 < x < 420: continue
        p.line([(x, 1225), (x + t, 1075)], 14); p.shape([(x + t - 20, 1088), (x + t, 1040), (x + t + 20, 1088)], BLACK, 8, (0, 0), 1, BLACK, 14)
    p.line(curve([(-60, 1135), (600, 1122), (1300, 1140), (1900, 1120), (2460, 1136)], False), 13); p.line(curve([(-60, 1192), (600, 1176), (1300, 1196), (1900, 1174), (2460, 1192)], False), 13)
    for x, y, w in ((260, 1330, 130), (700, 1410, 170), (1190, 1340, 150), (1560, 1430, 180), (2010, 1350, 140), (2270, 1440, 100)): p.line([(x, y), (x + w, y - 6)], 10)


@pic(420, 380, 42)
def pumpkin(p):
    p.shape(curve([(196, 78), (182, 38), (214, 14), (246, 24), (232, 44), (240, 80)], False), GRN, 14, (6, 5), 2)
    p.shape(curve([(210, 76), (300, 62), (384, 122), (398, 225), (340, 326), (212, 352), (84, 330), (24, 228), (38, 122), (118, 64)]), ORG, 19, (13, 10), 4)
    [p.line(curve(c, False), 9) for c in (((150, 72), (112, 120), (104, 160)), ((276, 70), (312, 118), (322, 158)))]
    p.shape([(112, 202), (150, 138), (184, 200)], BLACK, 8, (0, 0), 2, BLACK, 16); p.shape([(240, 200), (276, 138), (314, 202)], BLACK, 8, (0, 0), 2, BLACK, 16)
    p.shape([(88, 236), (140, 250), (158, 278), (182, 254), (242, 256), (262, 280), (286, 250), (338, 234), (300, 304), (212, 326), (126, 306)], BLACK, 8, (0, 0), 2, BLACK, 18)


# ---------- the bats, the broom, the hat ----------
@pic(300, 260, 51)
def bat(p):
    p.shape(curve([(96, 118), (120, 62), (150, 82), (180, 62), (206, 118), (212, 180), (150, 232), (90, 180)]), BLUE, 15, (8, 7), 3); p.shape([(100, 96), (102, 26), (146, 74)], BLUE, 14, (6, 5), 2); p.shape([(156, 74), (200, 26), (204, 96)], BLUE, 14, (6, 5), 2)
    for x in (126, 176): p.shape(ell(x, 126, 23), WHITE, 11, amp=1.5, step=14); p.fill(ell(x + 5, 128, 10), BLACK, 1)
    p.line(curve([(122, 172), (150, 188), (180, 172)], False), 11); p.shape([(132, 178), (140, 200), (148, 182)], WHITE, 6, amp=1, step=10); p.shape([(156, 182), (164, 200), (172, 176)], WHITE, 6, amp=1, step=10)


@pic(330, 240, 52)
def bat_wing(p):
    p.shape(curve([(318, 120), (240, 40), (120, 14), (14, 60)], False) + curve([(40, 130), (90, 118), (110, 168)], False) + curve([(150, 150), (190, 156), (204, 204)], False) + curve([(236, 178), (280, 170), (318, 190)], False), BLUE, 16, (8, 7), 2, step=20); p.line(curve([(240, 60), (180, 90), (110, 168)], False), 9); p.line(curve([(264, 90), (230, 130), (204, 204)], False), 9)


@pic(1900, 330, 53)
def broom(p):
    p.shape([(420, 150), (1860, 118), (1866, 160), (420, 196)], ORG, 16, (8, 7), 3)
    p.shape(curve([(440, 110), (330, 88), (180, 40), (30, 22)], False) + [(52, 92), (14, 120), (46, 172), (10, 206), (44, 250), (20, 316)] + curve([(180, 296), (330, 252), (440, 232)], False), YEL, 18, (12, 9), 4, step=22)
    [p.line(curve(c, False), 11) for c in (((400, 140), (260, 118), (120, 88)), ((400, 172), (260, 172), (110, 170)), ((400, 204), (260, 226), (120, 258)))]; p.shape([(418, 98), (478, 104), (478, 240), (418, 244)], RED, 14, (7, 5), 2, step=18)


@pic(420, 400, 54)
def witch_hat(p):
    p.shape(curve([(14, 318), (110, 286), (210, 280), (310, 286), (404, 314), (310, 356), (210, 366), (104, 354)]), BLUE, 17, (10, 7), 3); p.shape(curve([(104, 310), (150, 190), (176, 90), (120, 40), (150, 18), (232, 60), (268, 180), (318, 306), (210, 330)]), BLUE, 17, (11, 8), 3)
    p.shape([(116, 262), (296, 256), (318, 306), (210, 326), (102, 310)], ORG, 13, (0, 0), 2, ORG); p.shape(box(184, 262, 58, 48, 3), YEL, 12, (5, 4), 2, step=16)


# ---------- the card with the picture on it (four colours), dust, speed lines ----------
def card(name, col, slip, seed):
    def run():
        p = Pic(600, 600, seed); p.shape([(62, 34), (300, 26), (540, 38), (570, 70), (574, 300), (566, 540), (536, 570), (300, 574), (58, 566), (28, 536), (26, 300), (34, 62)], col, 14, slip, 3.5, step=22)
        p.fill([(70, 62), (530, 66), (538, 534), (64, 538)], WHITE, 5); return p.save(name)
    DRAW[name] = run
for i, (c, sl) in enumerate(((YEL, (15, 12)), (SKY, (-14, 13)), (PINK, (14, -11)), (GRN, (-13, -12)))): card(f'card-{i + 1}', c, sl, 70 + i)


@pic(300, 260, 61)
def dust(p):
    p.shape(curve([(40, 200), (20, 150), (60, 110), (90, 60), (160, 50), (220, 84), (280, 130), (262, 190), (190, 218), (110, 222)]), WHITE, 15, amp=5); p.line(ell(140, 150, 40, 32, 0, 160, 400, 14), 10)


@pic(420, 420, 62)
def whoosh(p):
    for y, a, b in ((60, 120, 400), (140, 20, 380), (220, 90, 405), (300, 10, 370), (372, 150, 395)): p.line([(a, y), (b, y + 5)], 17, amp=3)


if __name__ == '__main__':
    for n in sys.argv[1:] or DRAW: print(f'{n}.svg', DRAW[n](), 'bytes')

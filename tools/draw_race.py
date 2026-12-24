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


# ---------- Christmas ----------
PALE, LILAC, SAND = '#CFE0FF', '#D8C9FF', '#FFE9A8'
def star(cx, cy, r, k=.45, n=5): return [(cx + math.cos(math.radians(i * 180 / n - 90)) * (r if i % 2 == 0 else r * k), cy + math.sin(math.radians(i * 180 / n - 90)) * (r if i % 2 == 0 else r * k)) for i in range(n * 2)]


def tube(p, pts, w, col, lw=13, slip=(5, 4)):
    """A thick coloured line with a black edge: coral, tentacles, candy canes."""
    c = curve(pts, False); d = p.path(c, False, 3)
    for sw, cl, t in ((w + lw * 2, BLACK, (0, 0)), (w, WHITE, (0, 0)), (w * .86, col, slip)): p.e.append(f'<path d="{d}" transform="translate({t[0]} {t[1]})" fill="none" stroke="{cl}" stroke-width="{sw:.0f}" stroke-linecap="round" stroke-linejoin="round"/>')


def fir(p, x, foot, h, balls=False):
    p.shape(box(x - h * .045, foot - h * .16, h * .09, h * .17, 3), ORG, 13, (6, 5), 2)
    for t, b, w in ((.56, .1, .3), (.76, .34, .235), (.96, .57, .165)):
        y0, y1, ww = foot - h * t, foot - h * b, h * w; p.shape([(x, y0), (x + ww * .55, y0 + (y1 - y0) * .62), (x + ww, y1), (x + ww * .5, y1 - h * .02), (x + ww * .2, y1 + h * .012), (x - ww * .25, y1 - h * .02), (x - ww * .55, y1 + h * .012), (x - ww, y1), (x - ww * .55, y0 + (y1 - y0) * .62)], GRN, 15, (10, 8), 3)
    if balls:
        p.line(curve([(x - h * .2, foot - h * .2), (x - h * .02, foot - h * .235), (x + h * .2, foot - h * .3)], False), 9); p.line(curve([(x - h * .15, foot - h * .44), (x, foot - h * .47), (x + h * .14, foot - h * .53)], False), 9)
        for dx, dy, c in ((-.17, .17, YEL), (-.02, .19, PINK), (.14, .15, SKY), (-.1, .32, RED), (.1, .355, YEL), (-.07, .53, SKY), (.075, .6, PINK), (0, .42, ORG), (0, .74, YEL)): p.shape(ell(x + dx * h, foot - dy * h, h * .025), c, 10, (4, 3), 1.5, step=13)
        p.shape(star(x, foot - h * 1.0, h * .088), YEL, 14, (8, 6), 2, step=18)


def house(p, x, foot, w, h, col, door, k=1):
    p.shape(box(x + w * .68, foot - h * 1.72, w * .13, h * .5, 3), ORG, 14, (6, 5), 2); p.shape([(x, foot - h), (x + w, foot - h * .97), (x + w * .98, foot), (x + w * .02, foot + 4)], col, 16, (11, 8))
    p.shape(curve([(x - w * .14, foot - h * .9), (x + w * .12, foot - h * 1.32), (x + w * .46, foot - h * 1.72), (x + w * .8, foot - h * 1.34), (x + w * 1.13, foot - h * .92), (x + w * .98, foot - h * .8), (x + w * .8, foot - h * .92), (x + w * .6, foot - h * .78), (x + w * .4, foot - h * .92), (x + w * .2, foot - h * .78), (x + w * .02, foot - h * .9)], n=6), PALE, 16, (9, 12), 3)
    p.shape(curve([(x + w * .58, foot), (x + w * .58, foot - h * .42), (x + w * .7, foot - h * .56), (x + w * .82, foot - h * .42), (x + w * .82, foot)], False), door, 14, (6, 5), 2); p.shape(box(x + w * .14, foot - h * .58, w * .28, h * .3, 2), YEL, 14, (6, 5), 2, step=18); p.line([(x + w * .28, foot - h * .58), (x + w * .28, foot - h * .28)], 9, amp=2); p.line([(x + w * .14, foot - h * .43), (x + w * .42, foot - h * .43)], 9, amp=2)


@pic(2400, 1500, 81)
def xmas(p):
    p.fill([(-60, -60), (2460, -60), (2460, 1560), (-60, 1560)], RED, 0)
    p.shape(ell(2205, 475, 112), YEL, 16, (12, 10), 5); p.line(ell(2230, 505, 34, 27, 0, 200, 420, 14), 10)
    for x, y, r in ((150, 400, 32), (720, 372, 26), (960, 520, 30), (1530, 400, 30), (1790, 560, 24), (2040, 420, 26), (90, 690, 22)): p.shape(star(x, y, r), WHITE, 9, (0, 0), 1.5, step=14)
    p.shape(curve([(-120, 1010), (260, 890), (700, 850), (1100, 930), (1500, 900), (1980, 840), (2520, 950)], False) + [(2520, 1640), (-120, 1640)], PALE, 17, (0, 24), 5)
    fir(p, 110, 1010, 330); fir(p, 2290, 1000, 350); fir(p, 905, 960, 250)
    house(p, 370, 1010, 400, 270, SKY, RED); house(p, 1680, 1000, 390, 260, PINK, BLUE)
    fir(p, 1240, 1075, 650, True)
    p.shape(curve([(-120, 1160), (500, 1120), (1250, 1165), (1900, 1125), (2520, 1160)], False) + [(2520, 1640), (-120, 1640)], PALE, 17, (0, 26), 5)
    for x, y, w in ((230, 1290, 140), (690, 1400, 180), (1450, 1300, 150), (1620, 1430, 180), (2060, 1320, 140), (2280, 1430, 100), (1000, 1440, 120)): p.line(curve([(x, y), (x + w / 2, y - 14), (x + w, y)], False), 10)


@pic(560, 420, 82)
def presents(p):
    p.shape(box(40, 190, 210, 200, 4), YEL, 16, (9, 7)); p.shape(box(120, 192, 46, 198, 2), RED, 11, (3, 2), 2); p.shape(curve([(145, 188), (70, 150), (60, 100), (110, 104), (145, 184), (180, 100), (232, 96), (222, 150)]), RED, 13, (5, 4), 2, step=18)
    p.shape(box(285, 110, 225, 282, -4), SKY, 16, (9, 7)); p.shape(box(285, 210, 224, 48, 0), PINK, 11, (3, 2), 2); p.shape(box(370, 112, 46, 280, -2), PINK, 11, (3, 2), 2); p.shape(curve([(392, 108), (318, 72), (308, 22), (360, 26), (392, 104), (428, 22), (482, 20), (470, 74)]), PINK, 13, (5, 4), 2, step=18)


@pic(300, 260, 83)
def santa_hat(p):
    p.shape(curve([(40, 196), (70, 100), (140, 30), (212, 26), (268, 84), (272, 136), (240, 128), (206, 96), (232, 196)]), RED, 15, (8, 6), 3); p.shape(curve([(20, 196), (40, 172), (140, 164), (236, 172), (256, 198), (236, 226), (140, 234), (36, 224)]), WHITE, 15, amp=3); p.shape(ell(262, 142, 26), WHITE, 13, amp=2, step=14)


@pic(1160, 480, 84)
def sleigh(p):
    p.line(curve([(120, 440), (600, 452), (1000, 440), (1110, 390), (1130, 320), (1080, 280), (1040, 312), (1064, 346)], False), 24); [p.line([(x, 350), (x + d, 442)], 20) for x, d in ((290, -20), (830, 16))]
    p.shape(curve([(60, 40), (120, 30), (150, 90), (250, 138), (520, 142), (800, 136), (890, 90), (920, 34), (990, 22), (1030, 70), (1010, 200), (940, 330), (780, 376), (300, 376), (140, 320), (70, 190)]), GRN, 20, (14, 11), 4); p.line(curve([(100, 180), (180, 262), (500, 282), (800, 270), (930, 170)], False), 14); [p.shape(star(x, y, 34), YEL, 10, (4, 3), 1.5, step=13) for x, y in ((290, 208), (520, 218), (750, 206))]


@pic(960, 660, 85)
def reindeer(p):
    for f in (((560, 170), (520, 90), (530, 20)), ((524, 100), (460, 80), (440, 30)), ((690, 150), (730, 80), (720, 14)), ((728, 90), (790, 80), (812, 34))): p.line(curve(f, False), 25, amp=2)
    p.shape(curve([(128, 380), (84, 330), (70, 390), (110, 430)]), WHITE, 14, amp=2)
    p.shape(curve([(130, 470), (120, 360), (220, 300), (420, 310), (520, 260), (620, 300), (640, 440), (560, 560), (360, 590), (190, 570)]), EARTH, 20, (14, 11), 5)
    p.shape(curve([(520, 230), (430, 196), (420, 150), (490, 150), (548, 190)]), EARTH, 15, (7, 5), 2)
    p.shape(curve([(520, 250), (550, 168), (650, 138), (740, 170), (800, 230), (860, 262), (856, 330), (780, 362), (640, 370), (550, 330)]), EARTH, 19, (13, 10), 4)
    p.shape(ell(858, 268, 50), RED, 16, (8, 6), 2, step=16); [(p.shape(ell(x, y, r), WHITE, 13, amp=1.5, step=14), p.fill(ell(x + 9, y + 4, r * .46), BLACK, 1)) for x, y, r in ((650, 214, 34), (738, 212, 30))]
    p.line(curve([(720, 318), (764, 332), (806, 314)], False), 12); p.shape(curve([(520, 336), (620, 400), (680, 386), (676, 436), (590, 452), (500, 392)]), BLUE, 15, (7, 6), 3); p.shape(curve([(520, 400), (580, 430), (560, 540), (490, 530)]), BLUE, 14, (7, 6), 3)


@pic(300, 160, 91)
def rein(p): p.line(curve([(16, 120), (110, 136), (210, 96), (284, 24)], False), 15)


@pic(130, 300, 86)
def deer_leg(p):
    p.shape(curve([(34, 20), (36, 130), (40, 240), (92, 240), (96, 130), (102, 20)], False), EARTH, 17, (9, 5), 3); p.shape([(34, 226), (96, 226), (106, 280), (26, 280)], BLACK, 12, (0, 0), 2, BLACK)


@pic(620, 1000, 87)
def snowman(p):
    p.line(curve([(150, 540), (70, 480), (-10, 470)], False), 22); p.line(curve([(70, 482), (40, 430)], False), 15); p.line(curve([(460, 530), (550, 450), (590, 370)], False), 22); p.line(curve([(566, 430), (610, 420)], False), 15)
    p.shape(ell(310, 800, 215, 180), PALE, 20, (13, 13), 6); p.shape(ell(310, 545, 165, 150), PALE, 20, (12, 12), 5); p.shape(ell(320, 330, 132, 124), PALE, 20, (11, 11), 5)
    p.shape(curve([(200, 424), (320, 462), (440, 424), (452, 476), (320, 516), (190, 476)]), GRN, 15, (8, 6), 3); p.shape(curve([(236, 480), (300, 498), (270, 630), (196, 612)]), GRN, 15, (8, 6), 3)
    [p.shape(ell(330, y, 17), BLACK, 6, (0, 0), 1.5, BLACK, 12) for y in (574, 640)]
    for x, r in ((300, 30), (386, 27)): p.shape(ell(x, 300, r), WHITE, 13, amp=1.5, step=14); p.fill(ell(x + 9, 303, r * .46), BLACK, 1)
    p.shape([(338, 336), (500, 366), (342, 380)], ORG, 14, (7, 5), 2, step=20); p.line(curve([(262, 384), (318, 418), (376, 408)], False), 13)
    p.shape([(212, 200), (222, 40), (420, 36), (436, 196)], BLUE, 18, (11, 8), 4); p.shape(curve([(150, 212), (320, 176), (492, 206), (484, 240), (320, 226), (160, 246)]), BLUE, 17, (9, 7), 3); p.line(curve([(222, 166), (320, 160), (428, 162)], False), 22, col=RED)


@pic(1800, 170, 88)
def snowboard(p):
    p.shape(curve([(40, 30), (90, 90), (240, 116), (900, 122), (1560, 116), (1700, 84), (1760, 20), (1790, 50), (1730, 130), (1560, 154), (900, 158), (240, 154), (70, 130), (10, 60)]), PINK, 18, (9, 7), 3)


@pic(760, 660, 89)
def ginger(p):
    p.shape(curve([(250, 420), (130, 260), (30, 110), (44, 30), (116, 22), (180, 110), (268, 260), (250, 150), (300, 76), (380, 54), (460, 76), (510, 150), (492, 260), (580, 110), (644, 22), (716, 30), (730, 110), (630, 260), (510, 420), (500, 640), (260, 640)], n=7), EARTH, 20, (13, 11), 3)
    for x in (322, 438): p.shape(ell(x, 176, 32), WHITE, 13, amp=1.5, step=14); p.fill(ell(x + 7, 180, 14), BLACK, 1)
    p.line(curve([(310, 252), (380, 296), (450, 252)], False), 15); [p.shape(ell(380, y, 23), c, 11, (4, 3), 1.5, step=13) for y, c in ((410, RED), (490, GRN), (570, YEL))]
    [p.line([(x + i * 20, y + (i % 2) * 20) for i in range(5)], 12, col=WHITE, amp=1, step=9) for x, y in ((62, 86), (612, 86))]


@pic(200, 330, 90)
def ginger_leg(p):
    p.shape(curve([(46, 24), (40, 150), (24, 250), (60, 304), (140, 304), (176, 250), (158, 150), (154, 24)], False), EARTH, 20, (12, 7), 3); p.line([(52 + i * 24, 232 + (i % 2) * 20) for i in range(5)], 12, col=WHITE, amp=1, step=9)


# ---------- space ----------
@pic(2400, 1500, 101)
def space(p):
    p.fill([(-60, -60), (2460, -60), (2460, 1560), (-60, 1560)], BLUE, 0)
    for i in range(46): x, y = p.r.uniform(20, 2380), p.r.uniform(40, 1020); p.fill(ell(x, y, p.r.uniform(5, 10), n=10), WHITE, 1)
    for x, y, r in ((170, 420, 40), (930, 400, 34), (1180, 720, 30), (1640, 380, 34), (2260, 720, 38), (820, 800, 26), (1700, 860, 26)): p.shape(star(x, y, r, .32, 4), WHITE, 9, (0, 0), 1.5, step=14)
    p.shape(ell(1985, 520, 135), ORG, 17, (14, 11), 6); [p.line(curve([(1985 - w, 520 + d), (1985, 536 + d), (1985 + w, 512 + d)], False), 13) for d, w in ((-62, 112), (0, 128), (60, 114))]
    p.shape(ell(1385, 560, 82), LEAF, 15, (9, 8), 4); p.shape(curve([(1330, 520), (1372, 500), (1404, 530), (1372, 566), (1336, 566)]), GRN, 10, (4, 3), 2, step=16); p.shape(curve([(1400, 590), (1440, 570), (1452, 600), (1412, 626)]), GRN, 10, (4, 3), 2, step=16)
    # the moon we stand on, with craters, a flag and a glass house
    p.shape(curve([(-120, 1120), (300, 1010), (800, 985), (1300, 1040), (1800, 1000), (2520, 1090)], False) + [(2520, 1640), (-120, 1640)], LILAC, 17, (0, 24), 6)
    for x, y, w in ((760, 1085, 74), (1540, 1105, 84), (2230, 1140, 66), (300, 1230, 96), (900, 1340, 110), (1460, 1310, 90), (1820, 1420, 110), (2180, 1330, 80), (560, 1430, 80)): p.shape(ell(x, y, w, w * .3), WHITE, 13, amp=3); p.line(ell(x, y + 6, w * .72, w * .16, 0, 190, 350, 10), 8)
    p.shape(ell(390, 1010, 225, 235, 0, 180, 360) + [(615, 1030), (165, 1030)], SKY, 17, (12, 9)); p.line(curve([(250, 1010), (300, 860), (390, 780)], False), 10); p.line(curve([(535, 1010), (480, 860), (390, 780)], False), 10); p.line([(205, 900), (575, 900)], 10); p.shape(box(130, 1005, 520, 62), YEL, 16, (9, 7)); p.shape(curve([(335, 1062), (335, 960), (390, 915), (446, 960), (446, 1062)], False), PINK, 15, (7, 5), 3)
    p.line([(390, 775), (394, 690)], 13); p.shape(ell(394, 676, 20), RED, 12, (4, 3), 1.5, step=12)
    p.line([(1690, 1035), (1684, 780)], 16); p.shape(curve([(1690, 782), (1760, 762), (1830, 796), (1900, 776), (1896, 890), (1830, 908), (1760, 878), (1690, 898)], n=6), YEL, 15, (8, 6), 3); p.shape(star(1794, 836, 36), RED, 10, (4, 3), 1.5, step=13)


@pic(620, 420, 102)
def planet(p):
    p.shape(ell(310, 210, 140), YEL, 17, (13, 11), 5); [p.line(curve([(310 - w, 210 + d), (310, 226 + d), (310 + w, 202 + d)], False), 11) for d, w in ((-78, 92), (74, 100))]
    p.line(ell(310, 210, 272, 78, -16, -28, 208, 40), 42); p.line(ell(310, 210, 272, 78, -16, -28, 208, 40), 20, col=PINK)


@pic(2280, 920, 103)
def rocket(p):
    for a, b in ((1, 0), (-1, 920)): f = lambda x, y: (x, b + a * y); p.shape([f(120, 40), f(320, 20), f(640, 220), f(620, 330), f(220, 330)], RED, 22, (14, 10), 4)
    p.shape(curve([(150, 460), (190, 260), (420, 190), (900, 170), (1500, 180), (1860, 250), (1860, 670), (1500, 740), (900, 750), (420, 730), (190, 660)]), WHITE, 23, amp=6); p.fill(curve([(200, 540), (700, 600), (1500, 600), (1850, 560), (1870, 690), (1500, 760), (900, 770), (420, 750), (210, 680)]), PALE, 5); p.line(curve([(150, 460), (190, 260), (420, 190), (900, 170), (1500, 180), (1860, 250), (1860, 670), (1500, 740), (900, 750), (420, 730), (190, 660)]), 23, True, 6)
    p.shape(curve([(1800, 236), (1960, 290), (2130, 370), (2240, 460), (2130, 556), (1960, 636), (1800, 690), (1830, 460)], n=7), RED, 23, (15, 11), 4); p.shape([(100, 370), (180, 350), (180, 570), (100, 552)], YEL, 19, (8, 6), 3)


@pic(420, 300, 104)
def flame(p):
    p.shape(curve([(400, 60), (250, 40), (120, 70), (150, 110), (20, 150), (150, 190), (110, 236), (250, 262), (400, 240)], n=6), ORG, 19, (-10, 7), 3); p.shape(curve([(400, 110), (290, 104), (190, 150), (290, 196), (400, 190)], n=6), YEL, 12, (-5, 4), 2)


@pic(340, 340, 105)
def porthole(p):
    p.shape(ell(170, 170, 138), SKY, 32, (0, 0), 3); p.line(ell(170, 170, 138), 12, True, 3, col=YEL)


@pic(1520, 1100, 106)
def beam(p):
    p.shape([(520, 20), (1000, 20), (1490, 1070), (30, 1070)], YEL, 0, (0, 0), 3, YEL); [p.line([(a, 90), (b, 1020)], 16, col=WHITE) for a, b in ((620, 330), (760, 760), (900, 1190))]


@pic(760, 760, 107)
def comet(p):
    for i, c in enumerate((RED, ORG, YEL, GRN, PINK)): y = 80 + i * 140; tube(p, [(740, y + 20), (520, y - 14), (300, y + 24), (60 + (i % 2) * 90, y)], 78, c, 13, (4, 5))


@pic(400, 400, 108)
def helmet(p):
    p.e.append(f'<path d="{p.path(ell(200, 200, 170), True, 4)}" fill="#fff" fill-opacity=".28"/>'); p.line(ell(200, 200, 170), 19, True, 4); p.line(ell(200, 200, 126, 126, 0, 200, 250, 8), 17, col=WHITE)


# ---------- under the ocean ----------
@pic(2400, 1500, 121)
def ocean(p):
    p.fill([(-60, -60), (2460, -60), (2460, 1560), (-60, 1560)], SKY, 0)
    for x, y, w in ((120, 420, 220), (720, 360, 260), (1420, 430, 240), (1980, 350, 230), (1080, 610, 180), (260, 640, 160), (2160, 590, 170)): p.line(curve([(x + w * i / 6, y + (14 if i % 2 else -14)) for i in range(7)], False), 11, col=WHITE)
    p.shape(curve([(-120, 860), (120, 740), (330, 790), (520, 960), (760, 1010), (980, 930), (1180, 960), (1380, 1050), (1700, 1010), (1880, 800), (2080, 700), (2280, 760), (2520, 900)], False) + [(2520, 1640), (-120, 1640)], BLUE, 17, (0, 22), 6)
    # rock arch on the right, coral
    p.shape(curve([(1720, 1130), (1740, 900), (1830, 760), (1990, 720), (2130, 790), (2190, 930), (2200, 1130), (2070, 1130), (2060, 980), (1970, 890), (1880, 960), (1860, 1130)], n=7), ORG, 18, (13, 10), 5); [p.line([(x, y), (x + a, y + b)], 10) for x, y, a, b in ((1775, 960, 48, 10), (1870, 800, 30, 34), (1990, 775, 4, 44), (2110, 850, -34, 30), (2100, 1000, 52, -6), (1770, 1060, 40, -8))]
    for b in (((330, 1130), (330, 960), (300, 800)), ((330, 1010), (430, 930), (440, 820)), ((326, 960), (220, 900), (190, 790)), ((432, 900), (510, 870), (530, 810))): tube(p, b, 44, PINK)
    for b in (((1545, 1130), (1540, 1000), (1560, 900)), ((1542, 1040), (1460, 990), (1440, 910)), ((1546, 1010), (1630, 960), (1650, 890))): tube(p, b, 36, RED)
    for x, h, w in ((690, 190, 50), (770, 250, 56), (850, 160, 48)): p.shape([(x - w * .75, 1130), (x - w, 1130 - h), (x + w, 1130 - h), (x + w * .75, 1130)], YEL, 16, (9, 7)); p.shape(ell(x, 1130 - h, w, 19), BLACK, 14, (0, 0), 2, BLACK)
    p.shape(curve([(-120, 1130), (500, 1090), (1250, 1135), (1900, 1095), (2520, 1130)], False) + [(2520, 1640), (-120, 1640)], SAND, 17, (0, 24), 5)
    p.shape(star(1445, 1260, 74, .42), RED, 15, (9, 7), 4, step=18); p.shape(star(690, 1340, 60, .42), ORG, 14, (8, 6), 4, step=18)
    p.shape(curve([(1600, 1330), (1560, 1270), (1610, 1210), (1680, 1200), (1740, 1240), (1746, 1300), (1690, 1334)], n=7), PINK, 15, (9, 7), 3); [p.line([(1652, 1326), (x, y)], 9) for x, y in ((1600, 1250), (1650, 1222), (1706, 1246))]
    for x, y in ((180, 1260), (320, 1400), (520, 1250), (880, 1430), (1330, 1420), (1880, 1260), (1980, 1420), (2240, 1290), (2320, 1420), (1160, 1370)): p.fill(ell(x, y, 11, 8, n=12), BLACK, 1); p.fill(ell(x + 44, y + 22, 7, 5, n=10), BLACK, 1)


@pic(220, 560, 122)
def seaweed(p):
    for pts in (((110, 550), (70, 440), (130, 330), (84, 210), (124, 60)), ((110, 550), (160, 470), (176, 370), (150, 280)), ((110, 550), (46, 480), (30, 380), (60, 310))): tube(p, pts, 30, GRN, 12)


@pic(560, 420, 123)
def chest(p):
    p.shape(curve([(70, 210), (40, 110), (110, 40), (290, 14), (460, 40), (520, 110), (490, 210)], False), ORG, 18, (11, 8), 4); p.shape(curve([(80, 214), (150, 160), (220, 190), (290, 140), (360, 186), (430, 158), (484, 214)], False), YEL, 14, (6, 5), 3); [p.shape(ell(x, y, 27, 25), YEL, 11, (5, 4), 1.5, step=14) for x, y in ((170, 200), (250, 192), (330, 198), (410, 204))]
    p.shape([(66, 214), (494, 214), (476, 396), (84, 396)], ORG, 18, (11, 8), 4); p.line([(74, 270), (486, 272)], 13); p.shape(box(248, 236, 66, 78), YEL, 13, (5, 4), 2, step=16); p.fill(ell(281, 268, 10), BLACK, 1); p.line([(281, 268), (281, 294)], 10, amp=1)


@pic(320, 220, 124)
def fish(p):
    p.shape([(96, 110), (20, 40), (34, 110), (20, 182)], ORG, 14, (7, 5), 3, step=20); p.shape(curve([(80, 110), (140, 46), (220, 40), (296, 104), (226, 172), (140, 172)]), ORG, 16, (9, 7), 3); p.line(curve([(196, 58), (176, 108), (198, 158)], False), 11); p.shape(ell(244, 92, 19), WHITE, 10, amp=1, step=12); p.fill(ell(249, 94, 9), BLACK, 1)


@pic(2300, 1330, 125)
def submarine(p):
    p.shape([(230, 520), (90, 380), (240, 360), (420, 480)], RED, 21, (12, 9), 4); p.shape([(230, 980), (90, 1130), (240, 1150), (420, 1030)], RED, 21, (12, 9), 4)
    p.line(curve([(1420, 180), (1420, 40), (1540, 34)], False), 30); p.shape([(1160, 330), (1190, 160), (1480, 160), (1520, 330)], RED, 21, (13, 10), 4)
    p.shape(curve([(170, 760), (260, 500), (560, 340), (1100, 280), (1650, 330), (2050, 500), (2220, 770), (2050, 1050), (1650, 1240), (1100, 1290), (560, 1220), (260, 1030)]), YEL, 25, (18, 14), 7); p.line(curve([(200, 860), (700, 960), (1500, 970), (2190, 850)], False), 15)


@pic(900, 760, 126)
def octopus(p):
    for pts in (((330, 430), (230, 400), (120, 340), (72, 250)), ((330, 540), (220, 580), (110, 566), (62, 490))): tube(p, pts, 58, PINK, 15, (6, 6))
    p.shape(curve([(300, 620), (290, 440), (260, 270), (340, 100), (540, 24), (730, 90), (820, 260), (790, 440), (780, 620), (660, 660), (540, 640), (420, 664)]), PINK, 21, (16, 12), 5)
    for x, y, r in ((500, 280, 66), (672, 272, 58)): p.shape(ell(x, y, r), WHITE, 17, amp=2, step=18); p.fill(ell(x - 14, y + 8, r * .45), BLACK, 1.5)
    p.shape(ell(590, 430, 60, 44), BLACK, 14, (0, 0), 3, BLACK); [p.line(ell(x, y, 26, 18, 0, 20, 150, 8), 10) for x, y in ((360, 220), (440, 120), (760, 380))]


@pic(200, 420, 127)
def tentacle(p): tube(p, [(100, 20), (112, 140), (62, 250), (92, 340), (138, 366)], 56, PINK, 15, (7, 5))


@pic(1420, 640, 128)
def turtle(p):
    p.shape(curve([(120, 440), (30, 470), (20, 420), (110, 380)]), LEAF, 16, (6, 5), 2)
    p.shape(curve([(1080, 400), (1130, 280), (1240, 220), (1350, 260), (1390, 360), (1330, 450), (1200, 480), (1090, 470)]), LEAF, 19, (13, 10), 4)
    for x, y, r in ((1250, 316, 34), (1332, 312, 29)): p.shape(ell(x, y, r), WHITE, 13, amp=1.5, step=14); p.fill(ell(x + 9, y + 3, r * .46), BLACK, 1)
    p.line(curve([(1230, 396), (1290, 420), (1350, 396)], False), 13)
    p.shape(curve([(90, 440), (130, 260), (320, 110), (600, 60), (860, 100), (1050, 240), (1110, 440), (900, 500), (600, 516), (280, 500)]), GRN, 21, (15, 12), 6)
    for pts in ([(420, 180), (590, 140), (760, 190), (780, 330), (600, 390), (400, 330)], [(220, 260), (330, 220), (320, 380), (180, 390)], [(860, 230), (970, 290), (1010, 400), (870, 390)]): p.shape(pts, YEL, 14, (8, 6), 5)
    p.shape(curve([(70, 440), (300, 500), (600, 520), (900, 502), (1130, 440), (1120, 506), (900, 566), (600, 584), (300, 566), (80, 506)]), LEAF, 17, (9, 8), 4)


@pic(300, 440, 129)
def flipper(p): p.shape(curve([(180, 20), (260, 60), (250, 200), (170, 340), (70, 420), (30, 380), (70, 220), (110, 80)]), LEAF, 19, (10, 8), 4)


@pic(260, 420, 130)
def snorkel(p):
    p.line(curve([(196, 250), (236, 200), (228, 90), (236, 20)], False), 34); p.line(curve([(196, 250), (236, 200), (228, 90), (236, 20)], False), 14, col=RED); p.e.append(f'<path d="{p.path(ell(110, 200, 92, 78), True, 4)}" fill="#fff" fill-opacity=".3"/>'); p.line(ell(110, 200, 92, 78), 30, True, 3); p.line(ell(110, 200, 92, 78), 11, True, 3, col=YEL)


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

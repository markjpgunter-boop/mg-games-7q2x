"""Draws the climbs of Presentation on the Pop Ding Go test page: pics/pdg/climb/*.svg (everything in the windows of the rocket, the monkey and the bell tower).

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_climb.py
Then: python3 tools/build_new.py --bump. The rocket is js/pdg/flight.js, the monkey and the bell tower are js/pdg/climbs.js (which draws the stairs itself, because they must fit the window).
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, star, pic, YEL, GRN, LEAF, RED, ORG, PINK, BLUE, SKY, LILAC, WHITE, BLACK

D.OUT = D.OUT.parent / 'climb'
D.DRAW.clear()


def leaf(p, x, y, tip, bend, w, col=GRN):
    """One big leaf from (x, y) to its tip; bend = how high it arches, w = how wide it is. Two notches make it a banana leaf."""
    tx, ty = tip; mx, my = (x + tx) / 2, (y + ty) / 2 - bend; dx, dy = tx - x, ty - y; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    if ny > 0: nx, ny = -nx, -ny
    q = lambda t, s: ((1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * tx + nx * s * w * math.sin(math.pi * min(1, t * 1.05)) ** .7, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * ty + ny * s * w * math.sin(math.pi * min(1, t * 1.05)) ** .7)
    up = [q(t / 10, 1) for t in range(0, 10)]; low = [q(.93, -.55), q(.8, -1), q(.72, -.35), q(.62, -1.05), q(.5, -1.1), q(.42, -.4), q(.32, -1), q(.15, -.8)]
    p.shape(up + [tip] + low, col, 15, (9, 8), 2, step=18); p.line([q(t / 10, -.05) for t in range(1, 9)], 9, amp=2)


@pic(720, 420, 12)
def palm(p):
    leaf(p, 360, 200, (90, 60), 70, 40); leaf(p, 360, 200, (640, 70), 70, 40)
    leaf(p, 360, 200, (300, 25), 10, 38)
    leaf(p, 360, 205, (30, 250), 120, 46); leaf(p, 360, 205, (690, 255), 120, 46)
    leaf(p, 360, 205, (445, 40), 5, 36)
    p.shape(ell(360, 215, 46, 40), GRN, 15, (8, 7), 3)


@pic(300, 300, 14)
def bananas(p):
    for a, k in ((-34, 1), (34, 1), (-12, 1.08), (13, 1.05)):
        r = math.radians(a); f = lambda x, y: (150 + (x * math.cos(r) - y * math.sin(r)) * k, 40 + (x * math.sin(r) + y * math.cos(r)) * k); m = -1 if a < 0 else 1
        p.shape(curve([f(-16, 10), f(-34 * 1 + m * 8, 90), f(-22 + m * 22, 160), f(m * 34 - 6, 204), f(m * 34 + 12, 200), f(24 + m * 24, 150), f(24 + m * 8, 80), f(16, 8)]), YEL, 14, (8, 7), 2, step=16); p.fill(ell(*f(m * 34 + 3, 202), 11), BLACK, 1)
    p.shape(ell(150, 38, 34, 24), GRN, 13, (6, 5), 2, step=14)


# ---------- the rocket and what it flies past ----------
@pic(420, 640, 21)
def ship(p):
    for m in (1, -1):
        f = lambda x, y: (210 + m * (x - 210), y); p.shape([f(98, 372), f(34, 450), f(14, 596), f(70, 566), f(132, 536)], RED, 18, (10 * m if m > 0 else 9, 8), 3)
    p.shape(box(152, 536, 116, 42), BLACK, 14, (0, 0), 2, BLACK)
    body = [(210, 18), (290, 92), (340, 212), (350, 360), (318, 480), (290, 548), (130, 548), (102, 480), (70, 360), (80, 212), (130, 92)]
    p.shape(curve(body), WHITE, 20, amp=3); p.fill(curve([(108, 452), (210, 470), (312, 452), (286, 540), (134, 540)]), YEL, 2); p.line(curve([(96, 444), (210, 466), (324, 444)], False), 14, amp=2)
    p.shape(curve([(210, 18), (276, 78), (318, 158), (210, 180), (102, 158), (144, 78)]), RED, 20, (9, 8), 3)
    p.shape(ell(210, 312, 94), SKY, 20, (0, 0), 3)
    p.shape([(192, 470), (228, 470), (238, 606), (182, 606)], RED, 16, (7, 6), 2)


@pic(220, 340, 22)
def fire(p):
    p.shape(curve([(46, 16), (30, 110), (12, 190), (52, 180), (72, 262), (110, 326), (146, 262), (168, 182), (208, 192), (190, 110), (174, 16)], n=6), ORG, 18, (7, 6), 3); p.fill(curve([(78, 14), (70, 110), (92, 176), (112, 224), (132, 172), (150, 108), (142, 14)], n=6), YEL, 2); p.line(curve([(78, 14), (70, 110), (92, 176), (112, 224), (132, 172), (150, 108), (142, 14)], False, n=6), 11, amp=2)


@pic(900, 420, 23)
def ground(p):
    p.shape(curve([(-60, 96), (180, 70), (450, 84), (720, 66), (960, 92)], False) + [(960, 480), (-60, 480)], GRN, 20, (0, 20), 4)
    p.shape([(262, 40), (638, 40), (676, 104), (224, 104)], ORG, 19, (10, 8), 3); [p.line([(x, 48), (x - 26, 98)], 13, amp=2) for x in (330, 410, 490, 570)]
    for x, y in ((90, 190), (270, 250), (640, 230), (800, 180), (470, 200)): [p.line([(x, y), (x + d, y - 36 - abs(d) * -.4)], 10, amp=2) for d in (-24, 0, 25)]
    for x, y, c in ((170, 270, PINK), (390, 300, YEL), (730, 290, WHITE), (560, 330, PINK), (860, 280, YEL)): p.shape(ell(x, y, 24), c, 11, (4, 4), 2, step=12); p.fill(ell(x, y, 7), BLACK, 1)


@pic(900, 360, 24)
def clouds(p):
    """The clouds at the end of the sky: above them space begins."""
    top = [(-70, 170, 120), (90, 120, 118), (270, 140, 112), (430, 96, 124), (610, 130, 116), (780, 104, 120), (950, 160, 120)]
    p.fill([(-40, 150), (940, 150), (940, 260), (-40, 260)], WHITE, 0)
    for x, y, r in top: p.shape(ell(x, y + 30, r * .92, r * .8), WHITE, 18, amp=4)
    for x, y, r in ((10, 262, 90), (190, 270, 96), (360, 258, 90), (530, 272, 98), (700, 262, 90), (880, 268, 96)): p.shape(ell(x, y, r, r * .72), WHITE, 18, amp=4)
    p.fill(curve([(-60, 214), (150, 176), (430, 170), (700, 176), (960, 206), (960, 250), (700, 262), (430, 262), (150, 262), (-60, 262)]), WHITE, 4)
    for x, y in ((120, 200), (330, 226), (560, 196), (760, 228)): p.line(ell(x, y, 44, 30, 0, 190, 320, 10), 11, amp=1, col='#9DB8E8')


@pic(460, 280, 25)
def cloud(p):
    puffs = [(96, 180, 74, 90, 262), (176, 104, 82, 178, 318), (292, 112, 84, 220, 358), (366, 186, 70, 280, 450)]
    p.shape(sum((ell(x, y, r, r, 0, a, b, 9) for x, y, r, a, b in puffs), []), WHITE, 18, amp=3, step=20); p.line(ell(230, 176, 50, 36, 0, 190, 330, 10), 11, amp=1, col='#9DB8E8')


@pic(460, 360, 26)
def satellite(p):
    for m in (1, -1): f = lambda x, y: (230 + m * (x - 230), y); p.line([f(230, 180), f(120, 180)], 16); p.shape([f(18, 112), f(140, 118), f(140, 246), f(18, 240)], SKY, 17, (8, 7), 3); p.line([f(80, 116), f(80, 243)], 11, amp=2); p.line([f(20, 178), f(138, 182)], 11, amp=2)
    p.shape(curve([(172, 110), (230, 98), (288, 110), (296, 180), (288, 262), (230, 274), (172, 262), (164, 180)]), YEL, 19, (10, 8), 3); p.line([(230, 100), (230, 44)], 14); p.shape(ell(230, 34, 20), RED, 13, (4, 3), 1.5, step=12)
    for x in (206, 254): p.shape(ell(x, 172, 20, 23), WHITE, 11, amp=1.5, step=12); p.fill(ell(x + 3, 178, 9), BLACK, 1)
    p.line(ell(230, 212, 24, 16, 0, 20, 160, 8), 11, amp=1)


@pic(360, 360, 27)
def moon(p):
    p.shape(ell(180, 180, 150), LILAC, 19, (12, 10), 5); [p.shape(ell(x, y, r, r * .8), WHITE, 11, (4, 3), 2, step=14) for x, y, r in ((130, 120, 34), (228, 170, 26), (150, 236, 30), (246, 254, 18), (212, 84, 15))]


@pic(360, 360, 28)
def jupiter(p):
    p.shape(ell(180, 180, 150), ORG, 19, (12, 10), 5); [p.line(curve([(180 - w, 180 + d), (180, 200 + d), (180 + w, 172 + d)], False), 13) for d, w in ((-74, 124), (-6, 146), (62, 128))]; p.shape(ell(228, 226, 32, 20), RED, 11, (4, 3), 2, step=12)


@pic(360, 360, 29)
def earth(p):
    p.shape(ell(180, 180, 150), SKY, 19, (12, 10), 5); p.shape(curve([(86, 104), (150, 66), (206, 104), (176, 160), (118, 176), (72, 150)]), GRN, 12, (5, 4), 3, step=16); p.shape(curve([(212, 196), (278, 176), (306, 214), (262, 278), (214, 262)]), GRN, 12, (5, 4), 3, step=16); p.shape(curve([(110, 236), (150, 232), (164, 272), (130, 290)]), GRN, 11, (4, 3), 2, step=14)


@pic(640, 460, 30)
def home(p):
    """The planet where Ding is waiting."""
    p.shape(ell(320, 230, 196), YEL, 21, (14, 12), 5); [p.shape(ell(x, y, r, r * .7), ORG, 11, (4, 3), 2, step=14) for x, y, r in ((230, 150, 32), (400, 128, 24), (300, 372, 28), (420, 350, 20))]
    ring = ell(320, 236, 296, 92, -9, -22, 202, 44); p.line(ring, 54); p.line(ring, 28, col=PINK)


@pic(420, 420, 31)
def stars(p):
    """A tile: it repeats, so nothing may touch its edge."""
    for x, y, r in ((40, 52, 8), (138, 22, 6), (232, 74, 9), (342, 40, 7), (392, 128, 8), (88, 142, 7), (184, 170, 6), (300, 190, 8), (36, 232, 7), (130, 262, 9), (226, 290, 6), (380, 262, 6), (70, 340, 8), (176, 372, 7), (286, 352, 8), (370, 378, 9)): p.fill(ell(x, y, r, n=10), WHITE, 1)
    for x, y, r in ((276, 116, 30), (92, 298, 26), (336, 312, 34), (150, 96, 24)): p.shape(star(x, y, r, .3, 4), WHITE, 0, (0, 0), .6, step=5)


@pic(400, 400, 32)
def bubble(p):
    p.line(ell(200, 200, 178), 17, True, 4); p.line(ell(200, 200, 142, 142, 0, 196, 252, 8), 17, col=WHITE); p.fill(ell(262, 74, 13), WHITE, 1)


# ---------- the monkey's jungle ----------
BARK, DEEP = '#FFB877', '#3FA84B'


def blade(p, x, y, tip, w, col=GRN, lw=11):
    """A small plain leaf from (x, y) to its tip."""
    tx, ty = tip; dx, dy = tx - x, ty - y; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L * w, dx / L * w; f = lambda t, s: (x + dx * t + nx * s, y + dy * t + ny * s)
    p.shape(curve([(x, y), f(.3, .8), f(.62, .75), tip, f(.62, -.75), f(.3, -.8)]), col, lw, (5, 5), 1.5, step=13)


@pic(260, 600, 40)
def trunk(p):
    """A tile: the top and the bottom fit together, so every wave goes round a whole number of times."""
    w = lambda y, x, a, f, o: x + a * math.sin(2 * math.pi * f * y / 600 + o); ys = [i * 20 - 40 for i in range(35)]; L = [(w(y, 34, 9, 2, .4), y) for y in ys]; R = [(w(y, 226, 9, 2, 2.1), y) for y in ys]
    p.e.append('<path d="M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in L + R[::-1]) + 'Z" fill="' + BARK + '"/>'); p.e.append('<path d="M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in [(x + 16, y) for x, y in L] + [(x - 2, y) for x, y in L][::-1]) + 'Z" fill="#fff"/>')
    for q in (L, R): p.e.append('<path d="M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in q) + '" fill="none" stroke="#000" stroke-width="19" stroke-linejoin="round"/>')
    for x, y, l in ((92, 70, 70), (160, 150, 90), (110, 262, 80), (176, 352, 60), (84, 420, 80), (150, 500, 60)): p.line(curve([(x, y), (x + 8, y + l / 2), (x - 2, y + l)], False), 11, amp=2)
    p.line(ell(130, 214, 22, 14), 10, True, 1)


@pic(620, 260, 41)
def branch(p):
    """It grows out of the trunk on the left."""
    p.shape(curve([(-30, 120), (120, 96), (320, 92), (520, 66), (596, 54), (590, 78), (480, 116), (320, 142), (120, 160), (-30, 190)]), BARK, 18, (6, 8), 3); p.line(curve([(60, 142), (180, 128), (300, 122)], False), 10, amp=2)
    for x, y, tip in ((556, 84, (598, 222)), (486, 104, (462, 232)), (440, 84, (386, 14)), (548, 60, (530, 6))): blade(p, x, y, tip, 34, GRN, 13); p.line([(x + (tip[0] - x) * t, y + (tip[1] - y) * t) for t in (.2, .72)], 8, amp=1)


@pic(120, 700, 42)
def vine(p):
    c = curve([(60, -10), (72, 120), (48, 250), (68, 380), (52, 520), (62, 660)], False); p.line(c, 34, amp=2); p.line(c, 15, amp=2, col=GRN)
    for x, y, m in ((74, 90, 1), (46, 210, -1), (70, 330, 1), (50, 450, -1), (58, 600, 1)): p.shape(curve([(x, y), (x + 26 * m, y - 22), (x + 46 * m, y + 4), (x + 26 * m, y + 22)]), GRN, 11, (3 * m, 4), 1.5, step=12)


@pic(900, 460, 43)
def jungle_floor(p):
    p.shape(curve([(-60, 130), (180, 96), (450, 120), (720, 92), (960, 126)], False) + [(960, 520), (-60, 520)], BARK, 20, (0, 20), 4)
    for x, y, k in ((70, 170, 1), (820, 160, 1.05), (640, 330, .7), (250, 340, .75)):
        for tip in ((-104, -70), (104, -74), (-52, -132), (54, -134), (0, -160)): blade(p, x, y, (x + tip[0] * k, y + tip[1] * k), 24 * k, GRN if abs(tip[0]) > 60 else LEAF, 12)
    for x, y, c in ((300, 210, RED), (560, 230, PINK), (470, 340, YEL), (120, 350, RED)):
        [p.shape(ell(x + math.cos(a) * 25, y + math.sin(a) * 25, 17), c, 10, (3, 3), 1.5, step=10) for a in [i * math.pi * 2 / 5 for i in range(5)]]; p.shape(ell(x, y, 15), WHITE, 9, amp=1, step=9)


@pic(900, 420, 44)
def canopy(p):
    """The top of the jungle: above it there is only sky."""
    for x, y, r in ((40, 240, 130), (230, 180, 140), (450, 226, 136), (660, 172, 142), (860, 236, 132)): p.shape(curve([(x + math.cos(math.radians(a)) * r * (1 if i % 2 else .86), y + math.sin(math.radians(a)) * r * (.86 if i % 2 else .74)) for i, a in enumerate(range(0, 360, 30))]), GRN, 18, (10, 9), 3)
    p.fill(curve([(-60, 230), (150, 196), (450, 214), (700, 196), (960, 226), (960, 340), (700, 352), (450, 340), (150, 356), (-60, 336)]), GRN, 6)
    for x, y in ((120, 250), (330, 280), (540, 246), (760, 276), (430, 200), (650, 200), (220, 190)): p.line(ell(x, y, 34, 24, 0, 190, 330, 9), 11, amp=1, col=DEEP)
    p.line(curve([(-60, 336), (60, 366), (160, 340), (280, 374), (400, 342), (520, 376), (640, 344), (760, 374), (960, 338)], False), 18)


@pic(500, 500, 45)
def jungle(p):
    """A tile of big flat leaves far away, no lines: nothing may touch its edge."""
    for x, y, a, k in ((100, 110, -30, 1), (350, 90, 40, .9), (230, 260, 10, 1.1), (90, 390, 55, .85), (400, 340, -50, 1), (270, 440, 80, .6)):
        r = math.radians(a); f = lambda u, v: (x + (u * math.cos(r) - v * math.sin(r)) * k, y + (u * math.sin(r) + v * math.cos(r)) * k)
        p.fill(curve([f(-80, 0), f(-30, -34), f(30, -30), f(84, 0), f(30, 30), f(-30, 34)]), '#8FD894', 2); p.line([f(-60, 0), f(60, 0)], 7, amp=1, col='#A9E3AC')


@pic(420, 420, 46)
def toucan(p):
    p.shape([(150, 330), (120, 410), (170, 404), (200, 340)], BLACK, 14, (0, 0), 2, BLACK); p.shape(curve([(120, 200), (150, 90), (230, 70), (290, 130), (286, 260), (230, 350), (150, 346), (110, 280)]), BLACK, 16, (0, 0), 3, '#333'); p.shape(curve([(210, 190), (276, 170), (272, 270), (222, 310), (190, 250)]), WHITE, 11, amp=2)
    p.shape(curve([(262, 96), (340, 84), (402, 130), (408, 200), (380, 190), (340, 172), (270, 168)]), ORG, 16, (7, 7), 2.5); p.fill(curve([(384, 128), (406, 160), (408, 200), (384, 188)]), BLACK, 1); p.line(curve([(272, 132), (330, 130), (392, 158)], False), 9, amp=1)
    p.shape(ell(222, 122, 30), WHITE, 12, amp=1.5, step=12); p.fill(ell(230, 126, 12), BLACK, 1); [p.line([(x, 344), (x + 4, 378)], 13, amp=1, col=ORG) for x in (196, 232)]


@pic(460, 400, 47)
def snake(p):
    """He lies over the branch and looks up."""
    for a, b in (((60, 330), (400, 330)), ((90, 268), (370, 268))): p.line([a, b], 84); p.line([a, b], 52, col=YEL); [p.line([(x, a[1] - 24), (x + 20, a[1] + 24)], 15, amp=1, col=RED) for x in range(int(a[0]) + 10, int(b[0]) - 10, 62)]
    n = curve([(300, 262), (330, 200), (270, 160), (262, 110)], False); p.line(n, 76); p.line(n, 46, col=YEL)
    p.shape(curve([(196, 100), (230, 40), (310, 34), (350, 90), (320, 140), (240, 146)]), YEL, 17, (8, 7), 3); [p.shape(ell(x, 74, 21), WHITE, 11, amp=1, step=10) for x in (252, 304)]; [p.fill(ell(x, 78, 9), BLACK, 1) for x in (258, 308)]; p.line(curve([(240, 112), (274, 124), (312, 110)], False), 10, amp=1)
    p.line([(274, 126), (270, 158)], 9, amp=1, col=RED); p.line([(270, 158), (256, 174)], 9, amp=1, col=RED); p.line([(270, 158), (284, 174)], 9, amp=1, col=RED)


@pic(420, 400, 48)
def sloth(p):
    """Sitting, very slow, very happy."""
    p.shape(curve([(110, 250), (130, 150), (210, 120), (292, 150), (312, 250), (290, 350), (210, 376), (130, 350)]), '#C99B6B', 18, (8, 7), 4)
    for m in (1, -1): f = lambda x, y: (210 + m * (x - 210), y); p.shape(curve([f(292, 200), f(352, 150), f(384, 76), f(352, 62), f(312, 116), f(268, 168)]), '#C99B6B', 16, (5 * m, 6), 3); [p.line([f(372 - i * 13, 70 - i * 3), f(380 - i * 14, 36 - i * 3)], 11, amp=1) for i in range(3)]; p.shape(ell(*f(272, 362), 40, 22), '#C99B6B', 14, (4, 4), 2)
    p.shape(curve([(120, 130), (140, 54), (210, 28), (282, 54), (300, 130), (262, 190), (210, 202), (158, 190)]), '#FFE6C7', 18, (0, 0), 3)
    for x in (172, 248): p.fill(ell(x, 118, 34, 22, -24 if x < 200 else 24), '#8A5E38', 1); p.line(ell(x, 118, 16, 10, 0, 180, 360, 8), 10, amp=1)
    p.shape(ell(210, 146, 19, 14), BLACK, 6, (0, 0), 1, BLACK, 9); p.line(ell(210, 152, 44, 26, 0, 20, 160, 10), 11, amp=1)


@pic(460, 340, 49)
def nest(p):
    for x, y, c in ((130, 130, YEL), (330, 126, PINK), (230, 100, SKY)):
        p.shape(ell(x, y, 58, 62), c, 16, (7, 6), 2.5); [p.shape(ell(x + d, y - 12, 15), WHITE, 9, amp=1, step=9) for d in (-20, 20)]; [p.fill(ell(x + d + 2, y - 10, 6), BLACK, .5) for d in (-20, 20)]; p.shape([(x - 20, y + 10), (x, y - 2), (x + 20, y + 10), (x, y + 42)], ORG, 10, (3, 3), 1, step=12)
    p.shape(curve([(40, 170), (150, 190), (310, 190), (420, 168), (390, 268), (300, 316), (160, 318), (70, 270)]), BARK, 18, (8, 7), 4); [p.line([(x, y), (x + 74, y + d)], 10, amp=2) for x, y, d in ((80, 214, 12), (170, 236, -14), (270, 220, 16), (120, 266, -8), (240, 278, 10), (330, 256, -18))]


@pic(360, 400, 50)
def owl(p):
    p.shape(curve([(70, 130), (60, 40), (120, 66), (180, 56), (240, 66), (300, 40), (290, 130), (300, 260), (250, 350), (180, 366), (110, 350), (60, 260)]), LILAC, 18, (9, 8), 3); [p.shape(ell(x, 142, 48), WHITE, 14, amp=2, step=14) for x in (128, 232)]; [p.fill(ell(x, 146, 20), BLACK, 1) for x in (138, 222)]; [p.fill(ell(x, 139, 7), WHITE, .5) for x in (144, 228)]
    p.shape([(160, 170), (200, 170), (180, 214)], ORG, 12, (3, 3), 1.5, step=12); [p.line(ell(x, y, 20, 14, 0, 20, 160, 7), 10, amp=1) for x, y in ((140, 250), (180, 244), (220, 250), (160, 286), (200, 286))]; [p.line([(x, 360), (x, 388)], 14, amp=1, col=ORG) for x in (146, 214)]


@pic(240, 200, 51)
def banana(p): p.shape(curve([(24, 62), (60, 118), (124, 140), (190, 112), (222, 60), (206, 46), (168, 82), (120, 90), (72, 72), (42, 44)]), YEL, 15, (7, 6), 2, step=14); [p.fill(ell(x, y, 11), BLACK, 1) for x, y in ((32, 52), (214, 52))]


# ---------- the bell tower ----------
@pic(600, 600, 60)
def bricks(p):
    """A tile of a few bricks on the wall: nothing may touch its edge."""
    for x, y, w in ((40, 60, 120), (330, 40, 130), (180, 170, 110), (440, 210, 120), (50, 300, 130), (300, 340, 120), (150, 460, 120), (430, 480, 120)): p.line([(x, y), (x + w, y)], 9, amp=2, col='#A98FE8'); p.line([(x + w, y), (x + w, y + 54)], 9, amp=2, col='#A98FE8'); p.line([(x + w, y + 54), (x + w * .35, y + 54)], 9, amp=2, col='#A98FE8')


@pic(400, 440, 61)
def arch(p):
    """The frame of a window: the friend stands behind it."""
    o = [(52, 396), (48, 210), (76, 104), (200, 44), (324, 104), (352, 210), (348, 396)]; c = curve(o, False); p.line(c, 66, amp=3); p.line(c, 34, amp=3, col=YEL)
    p.shape(box(12, 376, 376, 50), ORG, 17, (8, 7), 3)


@pic(900, 420, 62)
def lobby(p):
    p.shape([(-60, 40), (960, 40), (960, 480), (-60, 480)], ORG, 20, (0, 18), 4)
    for r, y in enumerate((130, 230, 330)): p.line([(-60, y), (960, y + 4)], 13, amp=3); [p.line([(x, y - 92), (x - 6, y)], 12, amp=2) for x in range(90 + r % 2 * 90, 900, 180)]


@pic(400, 520, 63)
def door(p):
    p.shape(curve([(50, 520), (46, 220), (90, 90), (200, 40), (310, 90), (354, 220), (350, 520)], False), RED, 22, (12, 8), 4); p.line([(200, 46), (200, 516)], 14, amp=3)
    for x in (128, 272): p.shape(ell(x, 200, 34, 44), SKY, 14, (5, 5), 2, step=16)
    for x in (172, 228): p.shape(ell(x, 330, 15), YEL, 11, (3, 3), 1.5, step=10)


@pic(900, 520, 64)
def roof(p):
    """The roof over Ding, with the beam he hangs from."""
    p.shape(curve([(450, 30), (560, 120), (720, 210), (880, 270)], False) + [(880, 330), (20, 330), (20, 270)] + curve([(20, 270), (180, 210), (340, 120), (450, 30)], False), RED, 21, (12, 10), 4)
    for y, a, b in ((130, 350, 552), (200, 220, 684), (264, 90, 812)): p.line(curve([(a + (b - a) * i / 8, y + (14 if i % 2 else -8)) for i in range(9)], False), 12, amp=2)
    p.shape(box(60, 330, 780, 54), ORG, 18, (9, 8), 3); p.shape(ell(450, 26, 22), YEL, 13, (4, 4), 2, step=12)


@pic(240, 220, 65)
def spring(p):
    p.line([(60, 190), (180, 176), (62, 150), (178, 134), (64, 108), (176, 92), (80, 70)], 24, amp=2); p.line([(60, 190), (180, 176), (62, 150), (178, 134), (64, 108), (176, 92), (80, 70)], 9, amp=2, col=WHITE); p.shape(box(28, 34, 184, 34), RED, 16, (7, 6), 2.5); p.shape(box(36, 184, 168, 26), BLACK, 12, (0, 0), 2, BLACK)


if __name__ == '__main__':
    for k in (sys.argv[1:] or D.DRAW): print(k, D.DRAW[k]())

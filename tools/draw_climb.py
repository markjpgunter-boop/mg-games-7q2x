"""Draws the climbs of Presentation on the Pop Ding Go test page: pics/pdg/climb/*.svg (the top of the banana tree, and everything in the rocket's window).

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_climb.py
Then: python3 tools/build_new.py --bump. The trunk and the ladder are drawn by js/pdg/presentation.js, because they need as many steps as there are words. The rocket is js/pdg/flight.js.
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


if __name__ == '__main__':
    for k in (sys.argv[1:] or D.DRAW): print(k, D.DRAW[k]())

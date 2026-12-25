"""Draws Lava tower on the Pop Ding Go test page: pics/pdg/lava/*.svg (the lava monster, the lava, the inside of the volcano, the hot bath, the island at the end).

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_lava.py
Then: python3 tools/build_new.py --bump. js/pdg/lava-tower.js puts the parts together: the monster's eyes and mouth are drawn there, because they move.
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, star, pic, YEL, GRN, LEAF, RED, ORG, PINK, BLUE, SKY, LILAC, WHITE, BLACK

D.OUT = D.OUT.parent / 'lava'
D.DRAW.clear()
ROCK, DARK, SAND = '#7B5CC9', '#5A3FA3', '#FFD430'   # the wall, its shadows, the beach


def poly(p, pts, col): p.e.append('<path d="M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + f'Z" fill="{col}"/>')


# ---------- the lava monster: eyes and mouth come from the game ----------
@pic(900, 900, 3)
def monster(p):
    """A head like a flame that grows out of the lava. The lava hides everything below 640."""
    p.shape(curve([(70, 940), (58, 700), (96, 500), (84, 390), (150, 420), (176, 300), (150, 170), (250, 236), (300, 120), (330, 16), (430, 150), (520, 90), (560, 200), (668, 110), (672, 260), (748, 330), (836, 300), (806, 440), (846, 640), (834, 940)], n=8), ORG, 25, (17, 14), 5)
    for pts in ([(116, 560), (150, 520), (178, 570), (172, 660), (140, 690), (112, 640)], [(740, 470), (782, 500), (786, 590), (758, 640), (728, 590)], [(312, 150), (346, 84), (392, 176), (366, 214), (324, 204)], [(600, 226), (642, 176), (650, 250), (622, 274)]): p.fill(curve(pts), YEL, 4)
    for x, y in ((210, 700), (690, 706), (232, 330), (716, 392)): p.line(ell(x, y, 26, 18, 0, 200, 340, 8), 13, amp=1)


@pic(360, 620, 4)
def arm(p):
    """His arm with an open hand. The shoulder is at the bottom."""
    p.shape(curve([(120, 660), (116, 480), (128, 330), (92, 270), (24, 226), (30, 178), (86, 184), (118, 200), (96, 110), (104, 40), (152, 42), (170, 130), (182, 160), (206, 76), (228, 26), (274, 46), (262, 130), (244, 188), (290, 160), (338, 172), (334, 220), (276, 270), (244, 330), (248, 480), (256, 660)], n=7), ORG, 23, (13, 11), 4)
    p.fill(curve([(150, 470), (176, 440), (190, 500), (178, 580), (152, 570)]), YEL, 3)


# ---------- the lava ----------
def wave(p, humps, y0, col, more):
    """One tile: the last hump ends exactly where the first one starts."""
    def path(dy):
        x, d = 0, f'M-40 {y0 + dy}L0 {y0 + dy}'
        for w, h in humps: d += f'C{x + w * .18:.0f} {y0 + dy - h:.0f} {x + w * .8:.0f} {y0 + dy - h * 1.12:.0f} {x + w:.0f} {y0 + dy}'; x += w
        return d + f'L{x + 40} {y0 + dy}', x + 40   # a bit further than the tile, so there is no seam
    d, x = path(17); p.e.append(f'<path d="{path(0)[0]}V{p.h + 9}H-40Z" fill="#fff"/><path d="{d}V{p.h + 9}H-40Z" fill="{col}"/>')
    more(); d = path(0)[0]
    for k in (1, .78): p.e.append(f'<path d="{d}" fill="none" stroke="#000" stroke-width="{24 * k:.0f}" stroke-linejoin="round" stroke-linecap="round"/>')


@pic(900, 300, 5)
def lava(p):
    """In front. A tile from left to right."""
    def more():
        for x, y, rx, ry, c in ((130, 128, 70, 22, ORG), (420, 160, 92, 26, ORG), (720, 124, 74, 22, ORG), (270, 226, 56, 18, YEL), (600, 236, 70, 20, YEL), (820, 212, 34, 13, YEL), (90, 238, 40, 14, YEL)): p.fill(ell(x, y, rx, ry), c, 5)
    wave(p, ((190, 62), (130, 44), (210, 66), (150, 48), (220, 60)), 76, RED, more)


@pic(900, 300, 6)
def lava_back(p):
    """Behind the tower."""
    wave(p, ((150, 50), (220, 64), (170, 46), (200, 66), (160, 50)), 76, ORG, lambda: [p.fill(ell(x, 150, 60, 16), YEL, 4) for x in (150, 460, 760)])


@pic(600, 600, 7)
def lava_deep(p):
    """A tile of hot spots further down: nothing may touch its edge."""
    for x, y, rx, ry, c in ((110, 90, 74, 24, ORG), (380, 70, 60, 20, YEL), (500, 210, 70, 24, ORG), (230, 220, 90, 28, ORG), (90, 340, 50, 18, YEL), (360, 370, 92, 28, ORG), (520, 460, 52, 18, YEL), (170, 490, 90, 28, ORG), (390, 540, 50, 17, YEL)): p.fill(ell(x, y, rx, ry), c, 5)


@pic(240, 240, 8)
def bubble(p): p.shape(ell(120, 120, 92), ORG, 19, (9, 8), 3); p.line(ell(120, 120, 58, 58, 0, 196, 262, 7), 15, amp=1, col=YEL)


@pic(640, 420, 9)
def splash(p):
    p.shape(curve([(30, 410), (70, 250), (30, 130), (140, 220), (170, 70), (250, 200), (322, 20), (384, 200), (470, 60), (496, 220), (612, 126), (566, 260), (612, 410)], n=7), RED, 21, (12, 10), 4); p.fill(curve([(150, 400), (190, 280), (260, 330), (324, 180), (380, 330), (456, 270), (490, 400)], n=6), YEL, 4)


@pic(200, 200, 10)
def drop(p): p.shape(curve([(100, 18), (150, 92), (164, 140), (100, 184), (36, 140), (50, 92)], n=6), RED, 18, (8, 7), 2, step=16); p.fill(ell(84, 134, 14, 20), YEL, 1)


# ---------- the inside of the volcano ----------
@pic(700, 700, 11)
def cave(p):
    """Far away: a tile of rocks without lines."""
    for x, y, a, k in ((130, 110, 10, 1), (430, 150, -20, 1.2), (600, 360, 30, .85), (250, 350, -8, 1.25), (110, 560, 24, 1), (440, 560, 4, 1.15)):
        r = math.radians(a); f = lambda u, v: (x + (u * math.cos(r) - v * math.sin(r)) * k, y + (u * math.sin(r) + v * math.cos(r)) * k); p.fill([f(-84, 30), f(-62, -44), f(0, -62), f(72, -36), f(88, 34), f(20, 56)], '#9478DB', 5); p.line([f(-40, -20), f(-4, -34)], 12, amp=1, col='#B49CEB')


@pic(300, 900, 12)
def wall(p):
    """The wall on the left: a tile from top to bottom, so every wave goes round a whole number of times."""
    edge = lambda y: 196 + 26 * math.sin(2 * math.pi * 2 * y / 900 + .5) + 13 * math.sin(2 * math.pi * 5 * y / 900 + 2); ys = [i * 15 - 45 for i in range(67)]
    poly(p, [(-20, -45), *[(edge(y), y) for y in ys], (-20, 945)], WHITE); poly(p, [(-20, -45), *[(edge(y) - 17, y) for y in ys], (-20, 945)], DARK)
    for x, y, k in ((74, 130, 1), (110, 330, .8), (62, 520, 1.1), (116, 720, .9)): p.fill([(x - 50 * k, y + 22 * k), (x - 36 * k, y - 34 * k), (x + 22 * k, y - 38 * k), (x + 50 * k, y + 8 * k), (x + 6 * k, y + 38 * k)], ROCK, 3)
    for k in (1, .78): p.e.append('<path d="M' + 'L'.join(f'{edge(y):.0f} {y}' for y in ys) + f'" fill="none" stroke="#000" stroke-width="{25 * k:.0f}" stroke-linejoin="round"/>')
    for x, y, l in ((150, 220, 46), (60, 420, 60), (140, 620, 50), (70, 830, 40)): p.line(curve([(x, y), (x + 12, y + l / 2), (x - 6, y + l)], False), 13, amp=1)


@pic(1080, 120, 24)
def lip(p):
    """The edge of the crater on the other side, behind everything: a tile from left to right, in the colour of the cave."""
    y = lambda x: 44 + 13 * math.sin(2 * math.pi * 2 * x / 1080 + .6) + 7 * math.sin(2 * math.pi * 5 * x / 1080); xs = range(-30, 1111, 15)
    poly(p, [(-30, 121), *[(x, y(x)) for x in xs], (1110, 121)], ROCK)
    for k in (1, .78): p.e.append('<path d="M' + 'L'.join(f'{x} {y(x):.0f}' for x in xs) + f'" fill="none" stroke="#000" stroke-width="{21 * k:.0f}" stroke-linejoin="round"/>')


@pic(620, 260, 13)
def ledge(p):
    """A shelf of rock on the left wall: somebody waits on it."""
    p.shape(curve([(-60, 58), (150, 44), (380, 54), (560, 40), (592, 78), (520, 128), (380, 144), (250, 200), (90, 214), (-60, 250)], n=7), DARK, 23, (0, 14), 4); p.line(curve([(130, 100), (210, 112), (280, 98)], False), 14, amp=2); p.line(curve([(380, 90), (440, 98)], False), 13, amp=2)


@pic(1000, 360, 14)
def mound(p):
    """The rock that the tower stands on."""
    p.shape(curve([(40, 420), (90, 190), (210, 80), (420, 44), (620, 50), (800, 90), (910, 200), (960, 420)]), DARK, 23, (12, 12), 5); [p.line(curve([(x, y), (x + 14, y + 40), (x - 4, y + 84)], False), 14, amp=2) for x, y in ((290, 120), (520, 150), (740, 130))]


@pic(900, 640, 15)
def rim(p):
    """The edge of the crater on the right, where Ding waits (for the left side it is turned over)."""
    p.shape(curve([(70, 78), (250, 56), (560, 70), (960, 52)], False) + [(960, 700), (790, 700)] + curve([(764, 600), (690, 470), (610, 350), (430, 280), (250, 214), (96, 168)], False), DARK, 25, (12, 14), 5)
    p.shape(curve([(40, 60), (240, 34), (560, 48), (960, 30)], False) + [(960, 120)] + [(960 - i * 62, 116 + (34 if i % 2 else 0)) for i in range(1, 15)] + [(48, 112)], GRN, 23, (0, 13), 4)
    for x, y, l in ((470, 180, 56), (650, 230, 70), (800, 330, 80), (840, 190, 60)): p.line(curve([(x, y), (x + 14, y + l / 2), (x - 4, y + l)], False), 15, amp=2)


# ---------- the hot bath ----------
@pic(420, 210, 16)
def towel(p):
    """Folded, on somebody's head."""
    p.shape(curve([(36, 176), (30, 96), (60, 44), (210, 30), (362, 44), (392, 96), (386, 176), (210, 190)]), WHITE, 22, amp=4); p.fill(curve([(290, 44), (340, 48), (346, 176), (294, 182)]), SKY, 3); p.line(curve([(40, 112), (210, 122), (384, 108)], False), 15, amp=3)


@pic(420, 380, 17)
def duck(p):
    p.shape(curve([(30, 216), (70, 330), (200, 360), (330, 330), (384, 226), (400, 150), (330, 196), (262, 206), (240, 150), (250, 90), (190, 34), (110, 50), (84, 120), (104, 178)]), YEL, 22, (12, 10), 4); p.shape(curve([(92, 100), (34, 104), (14, 132), (50, 150), (98, 142)]), ORG, 16, (6, 5), 2, step=16)
    p.fill(ell(146, 98, 15, 19), BLACK, 1); p.line(curve([(200, 250), (250, 296), (320, 254)], False), 17, amp=2)


@pic(520, 440, 18)
def sign(p):
    """The sign of a hot spring: every child in Japan knows it. The words under it come from the game."""
    p.line([(120, -10), (126, 90)], 17); p.line([(400, -10), (394, 90)], 17); p.shape(curve([(40, 100), (120, 82), (260, 90), (400, 80), (484, 104), (474, 250), (486, 400), (260, 416), (36, 402), (46, 250)], n=6), WHITE, 23, amp=4)
    p.line(curve([(160, 206), (172, 260), (260, 288), (348, 260), (360, 206)], False), 27, amp=2, col=RED); [p.line(curve([(x, 246), (x - 16, 214), (x + 13, 176), (x, 132 if x != 260 else 116)], False), 23, amp=1, col=RED) for x in (208, 260, 312)]


@pic(200, 340, 19)
def steam(p): c = curve([(96, 296), (64, 244), (130, 180), (74, 112), (112, 44)], False); p.line(c, 62, amp=2); p.line(c, 32, amp=2, col=WHITE)


# ---------- the escape ----------
def palm(p, x, y, k, m):
    f = lambda u, v: (x + u * m * k, y + v * k)
    p.shape(curve([f(-18, 0), f(6, -120), f(40, -250), f(66, -250), f(44, -120), f(26, 0)], n=6), '#FFB877', 15, (6, 5), 3); [p.line([f(a, b), f(a + 30, b - 6)], 10, amp=1) for a, b in ((-4, -60), (8, -120), (26, -180))]
    for tip, bend in (((-120, -200), 60), ((-60, -330), 30), ((80, -380), 10), ((200, -300), 40), ((190, -170), 80)):
        a, b = f(54, -252), f(*tip); mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - bend * k; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); nx, ny = -dy / L * 27 * k, dx / L * 27 * k
        p.shape(curve([a, (mx + nx, my + ny), b, (mx - nx, my - ny)]), GRN, 14, (6, 6), 2, step=18)


# Three layers of the same size (3200 x 1500, the middle always shows): the sky and the sea, the volcano, the beach.
@pic(3200, 1500, 20)
def island(p):
    for x, y, k in ((760, 260, 1.05), (1180, 170, .7), (2230, 190, .9), (2700, 370, 1.1), (330, 420, .9)):
        puffs = [(-150, 6, 62, 100, 268), (-72, -52, 72, 176, 330), (48, -66, 84, 200, 342), (150, 2, 66, 268, 440)]; p.shape(sum((ell(x + a * k, y + b * k, r * k, r * k, 0, u, v, 9) for a, b, r, u, v in puffs), []), WHITE, 16, amp=3, step=20)
    p.shape([(-80, 860), (3280, 852), (3280, 1200), (-80, 1200)], BLUE, 17, (0, 16), 3)
    for x, y in ((90, 930), (480, 980), (760, 930), (2560, 920), (2830, 980), (2440, 1000), (3010, 920), (300, 1020)): p.line(curve([(x, y), (x + 34, y - 20), (x + 70, y), (x + 104, y - 20), (x + 140, y)], False), 13, amp=1, col=WHITE)


@pic(3200, 1500, 22)
def volcano(p):
    """The volcano from outside. Its mouth is at (1600, 330). The lava that shoots out and everybody on the beach come from the game."""
    o = lambda pts: [(x + 717, y) for x, y in pts]
    p.shape(o(curve([(190, 1120), (400, 860), (560, 620), (650, 420), (700, 330)], False) + curve([(1064, 330), (1130, 450), (1290, 660), (1500, 860), (1760, 1120)], False)), ROCK, 22, (17, 14), 6)
    p.shape(o(curve([(700, 326), (790, 300), (890, 296), (990, 302), (1066, 326), (990, 362), (880, 370), (770, 360)], n=6)), BLACK, 20, (0, 0), 3, '#3A2570')
    # lava runs down its sides
    p.shape(o(curve([(720, 348), (800, 366), (846, 368), (838, 460), (858, 560), (816, 610), (780, 556), (776, 470), (742, 520), (712, 470)], n=6)), RED, 17, (9, 8), 3); p.shape(o(curve([(946, 366), (1010, 356), (1052, 340), (1090, 440), (1110, 540), (1070, 566), (1046, 500), (1022, 440), (1016, 560), (1000, 700), (960, 704), (950, 560)], n=6)), RED, 17, (9, 8), 3); p.fill(o(curve([(800, 400), (820, 400), (818, 520), (796, 520)])), YEL, 2); p.fill(o(curve([(976, 400), (996, 400), (988, 600), (970, 600)])), YEL, 2)
    for x, y, k in ((560, 800, 1), (1240, 820, 1.1), (900, 860, .9), (680, 700, .7), (1390, 960, .9), (420, 960, .9)): p.line(o(ell(x, y, 46 * k, 30 * k, 0, 195, 340, 9)), 14, amp=1); p.fill(o(ell(x + 90, y + 40, 40 * k, 22 * k)), DARK, 4)


@pic(3200, 1500, 23)
def beach(p):
    p.shape(curve([(-80, 1070), (400, 1040), (1100, 1064), (1900, 1036), (2600, 1058), (3280, 1030)], False) + [(3280, 1640), (-80, 1640)], SAND, 20, (0, 20), 4)
    palm(p, 610, 1110, 1.25, 1); palm(p, 2650, 1100, 1.4, -1)
    for x, y in ((420, 1180), (900, 1380), (1500, 1200), (2030, 1330), (1240, 1440), (300, 1400), (1820, 1440), (2460, 1240), (2860, 1390)): p.line(curve([(x, y), (x + 40, y + 12), (x + 86, y)], False), 12, amp=2)


@pic(900, 1000, 21)
def fountain(p):
    """The lava that shoots out of the volcano. It starts at the bottom, in the middle."""
    p.shape(curve([(352, 1040), (370, 800), (380, 560), (330, 430), (210, 450), (150, 580), (96, 560), (90, 420), (170, 290), (120, 220), (220, 190), (330, 210), (360, 60), (450, 130), (560, 40), (580, 200), (700, 170), (790, 230), (730, 310), (812, 430), (800, 580), (746, 590), (690, 460), (580, 430), (530, 560), (536, 800), (552, 1040)], n=7), RED, 25, (15, 12), 6)
    p.fill(curve([(420, 1040), (424, 780), (430, 520), (360, 370), (440, 290), (540, 370), (486, 520), (486, 780), (490, 1040)], n=7), YEL, 5)
    for x, y, r in ((60, 330, 30), (852, 330, 34), (250, 90, 26), (690, 70, 30)): p.shape(ell(x, y, r, r * 1.15), RED, 16, (6, 5), 2, step=14)


if __name__ == '__main__':
    for n in sys.argv[1:] or D.DRAW: print(f'{n}.svg', D.DRAW[n](), 'bytes')

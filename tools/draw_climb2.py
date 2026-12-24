"""Draws five more climbs of Presentation on the Pop Ding Go test page: Halloween, Christmas, summer, under the sea, New Year. pics/pdg/climb/*.svg.

Same hand as tools/draw_race.py and tools/draw_climb.py. Change a drawing here, then run (from the repo folder):
  python3 tools/draw_climb2.py             all of them
  python3 tools/draw_climb2.py santa cat   only these
Then: python3 tools/build_new.py --bump. js/pdg/climbs-more.js says where everything goes.
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, star, pic, tube, YEL, GRN, LEAF, RED, ORG, PINK, BLUE, SKY, LILAC, EARTH, WHITE, BLACK
import draw_climb as C
from draw_climb import blade

D.OUT = D.OUT.parent / 'climb'
D.DRAW.clear()
SKIN, ICE, SAND, BRICK = '#FFD9BF', '#CFE0FF', '#FFE9A8', '#FF7A72'


def eyes(p, x, y, gap, r, look=(3, 4), pupil=.42):
    for d in (-gap, gap): p.shape(ell(x + d, y, r, r * 1.08), WHITE, max(9, r * .42), amp=1, step=max(9, r * .5)); p.fill(ell(x + d + look[0], y + look[1], r * pupil), BLACK, .6)


def smile(p, x, y, w, h=None, lw=11): p.line(ell(x, y, w, h or w * .6, 0, 20, 160, 10), lw, amp=1)


def tile(p, W, H, col, rows, edge, line=11):
    """A wall of bricks that fits on top of itself. edge = the inner side, where the thick black line is (or None)."""
    p.e.append(f'<rect x="-10" y="-10" width="{W + 20}" height="{H + 20}" fill="{col}"/>'); h = H / rows
    for r in range(rows):
        y = r * h; p.e.append('<path d="M' + 'L'.join(f'{x} {y + 3 * math.sin(x / 31 + r * 2):.0f}' for x in range(-10, W + 20, 20)) + f'" fill="none" stroke="#000" stroke-width="{line}"/>')
        for x in range(int(W * (.28 if r % 2 else .72)), W, W): p.e.append(f'<path d="M{x} {y:.0f}L{x + (4 if r % 3 else -4)} {y + h:.0f}" stroke="#000" stroke-width="{line}"/>')
    if edge is not None: p.e.append('<path d="M' + 'L'.join(f'{edge + 5 * math.sin(2 * math.pi * y / H * 2):.0f} {y}' for y in range(-20, H + 40, 20)) + '" fill="none" stroke="#000" stroke-width="24"/>')


def frame(name, ring, sill, seed):
    def run():
        p = D.Pic(400, 440, seed); c = curve([(52, 396), (48, 210), (76, 104), (200, 44), (324, 104), (352, 210), (348, 396)], False); p.line(c, 66, amp=3); p.line(c, 34, amp=3, col=ring); p.shape(box(12, 376, 376, 50), sill, 17, (8, 7), 3); return p.save(name)
    D.DRAW[name] = run
frame('arch-night', PINK, RED, 71); frame('arch-snow', GRN, WHITE, 72)


# ---------- Halloween ----------
@pic(420, 560, 80)
def haunt(p):
    """A tile of the haunted tower."""
    H = 560; w = lambda y, x, a, o: x + a * math.sin(2 * math.pi * y / H * 2 + o); ys = list(range(-20, H + 40, 20)); L = [(w(y, 40, 8, 0), y) for y in ys]; R = [(w(y, 380, 8, 1.4), y) for y in ys]
    p.e.append('<path d="M' + 'L'.join(f'{x:.0f} {y}' for x, y in L + R[::-1]) + f'Z" fill="{BLUE}"/>'); p.e.append('<path d="M' + 'L'.join(f'{x:.0f} {y}' for x, y in [(x + 16, y) for x, y in L] + L[::-1]) + 'Z" fill="#fff"/>')
    for q in (L, R): p.e.append('<path d="M' + 'L'.join(f'{x:.0f} {y}' for x, y in q) + '" fill="none" stroke="#000" stroke-width="21"/>')
    for x, y, l in ((70, 80, 80), (270, 40, 70), (90, 260, 60), (290, 300, 70), (74, 440, 80), (250, 490, 80)): p.line([(x, y), (x + l, y), (x + l, y + 36)], 11, amp=2)


@pic(700, 520, 81)
def haunt_roof(p):
    p.shape([(60, 470), (110, 380), (250, 200), (352, 24), (450, 200), (590, 380), (640, 470)], RED, 22, (12, 10), 5); [p.line(curve([(a + (b - a) * i / 6, y + (12 if i % 2 else -8)) for i in range(7)], False), 12, amp=2) for y, a, b in ((180, 280, 424), (290, 200, 506), (390, 130, 572))]; p.shape(box(40, 456, 620, 46), BLACK, 14, (0, 0), 3, BLACK)


@pic(900, 460, 82)
def graves(p):
    p.shape(curve([(-60, 130), (200, 96), (450, 118), (700, 92), (960, 128)], False) + [(960, 520), (-60, 520)], GRN, 20, (0, 20), 4)
    for x, y, k in ((120, 130, 1), (790, 126, .95)): f = lambda a, b: (x + a * k, y + b * k); p.shape(curve([f(-52, 30), f(-54, -70), f(-34, -112), f(0, -122), f(34, -112), f(54, -70), f(52, 30)], False), LILAC, 17, (8, 7), 3); p.line([f(-20, -96), f(-4, -70), f(-18, -50), f(0, -26)], 11, amp=1); p.fill(ell(*f(-16, -66), 5), BLACK, .5)
    for x, y in ((280, 230), (520, 260), (700, 230), (180, 300), (600, 340), (390, 330)): [p.line([(x, y), (x + d, y - 36 - abs(d) * -.4)], 10, amp=2) for d in (-24, 0, 25)]


@pic(560, 560, 83)
def full_moon(p): p.shape(ell(280, 280, 244), YEL, 20, (14, 12), 6); [p.shape(ell(x, y, r, r * .8), SAND, 12, (4, 3), 2, step=14) for x, y, r in ((150, 210, 36), (350, 160, 24), (400, 300, 50), (210, 390, 42), (270, 260, 18))]   # craters, no face


@pic(400, 440, 84)
def cat(p):
    p.line(curve([(300, 380), (372, 340), (350, 250), (386, 190)], False), 44, amp=2); p.shape(curve([(120, 420), (100, 300), (150, 220), (250, 220), (300, 300), (290, 420)]), BLACK, 12, (0, 0), 3, '#262626')
    p.shape(curve([(92, 66), (104, 20), (150, 56), (200, 50), (250, 56), (296, 20), (308, 66), (318, 150), (270, 214), (200, 226), (130, 214), (82, 150)], n=8), BLACK, 12, (0, 0), 2, '#262626')
    for x in (148, 252): p.shape(ell(x, 128, 32, 34), YEL, 8, (0, 0), 1, YEL, 12); p.fill(ell(x, 130, 9, 25), BLACK, .6)
    p.shape([(186, 164), (214, 164), (200, 180)], PINK, 7, (0, 0), .8, PINK, 8); [p.line([(200 + d * 34, 178), (200 + d * 104, 166 + k)], 7, amp=1, col=WHITE) for d in (-1, 1) for k in (0, 26)]; p.line(ell(184, 184, 16, 12, 0, 10, 170, 7), 7, amp=.6, col=WHITE); p.line(ell(216, 184, 16, 12, 0, 10, 170, 7), 7, amp=.6, col=WHITE)


@pic(400, 460, 85)
def bones(p):
    """A happy skeleton, waving."""
    p.shape(curve([(196, 250), (250, 262), (262, 340), (236, 420), (164, 420), (138, 340), (150, 262)]), WHITE, 16, amp=3); [p.line([(158, y), (244, y + 2)], 13, amp=2) for y in (296, 330, 364)]; p.line([(200, 262), (200, 410)], 11, amp=1)
    for m, pts in ((1, [(256, 280), (330, 240), (346, 150)]), (-1, [(144, 280), (74, 300), (66, 384)])): p.line(pts, 38, amp=2); p.line(pts, 15, amp=2, col=WHITE); e = pts[-1]; [p.line([e, (e[0] + d, e[1] + (-38 if m > 0 else 38))], 13, amp=1) for d in (-20, 0, 20)]
    p.shape(curve([(200, 24), (300, 60), (318, 140), (274, 196), (264, 246), (136, 246), (126, 196), (82, 140), (100, 60)]), WHITE, 19, amp=3)
    for x in (154, 246): p.fill(ell(x, 132, 31, 34), BLACK, 1.5); p.fill(ell(x + 9, 122, 8), WHITE, .5)
    p.fill([(200, 158), (184, 188), (216, 188)], BLACK, 1); p.line([(146, 214), (254, 214)], 10, amp=1); [p.line([(x, 202), (x, 228)], 9, amp=.8) for x in (164, 188, 212, 236)]


@pic(380, 460, 86)
def mummy(p):
    b = curve([(190, 26), (282, 60), (306, 160), (300, 300), (322, 440), (58, 440), (80, 300), (74, 160), (98, 60)]); p.shape(b, WHITE, 19, amp=4)
    for i, y in enumerate((66, 206, 250, 296, 340, 388)): p.line(curve([(92 - i * 3, y), (190, y + (26 if i % 2 else -10)), (292 + i * 3, y + 6)], False), 11, amp=2)
    p.shape(curve([(96, 104), (190, 92), (286, 104), (284, 170), (190, 182), (94, 170)]), BLACK, 9, (0, 0), 1.5, '#333'); eyes(p, 190, 136, 44, 27); p.line([(60, 420), (24, 452)], 15, amp=2); p.line([(306, 214), (352, 190), (340, 232)], 13, amp=2)


@pic(400, 400, 87)
def spider(p):
    p.line([(200, -10), (200, 130)], 10, amp=1)
    for m in (1, -1):
        for a, b, c in (((60, 170), (150, 110), (182, 190)), ((66, 206), (164, 190), (190, 280)), ((60, 240), (148, 262), (164, 350)), ((40, 262), (92, 316), (92, 384))): p.line([(200 + m * x, y) for x, y in (a, b, c)], 17, amp=2)
    p.shape(ell(200, 212, 98, 92), '#7B4FC9', 19, (8, 7), 4); eyes(p, 200, 196, 38, 30); smile(p, 200, 238, 34); [p.fill([(200 + d, 254), (200 + d + 14, 252), (200 + d + 7, 272)], WHITE, .5) for d in (-22, 8)]


@pic(260, 180, 88)
def candy(p):
    for m in (1, -1): f = lambda x, y: (130 + m * (x - 130), y); p.shape([f(180, 90), f(240, 40), f(232, 90), f(244, 138)], PINK, 14, (5, 5), 2, step=16)
    p.shape(ell(130, 90, 60, 52), PINK, 16, (7, 6), 2.5); p.line(ell(130, 90, 34, 28, 0, 0, 300, 14), 12, amp=1.5, col=WHITE)


@pic(260, 180, 89)
def candy_2(p):
    for m in (1, -1): f = lambda x, y: (130 + m * (x - 130), y); p.shape([f(180, 90), f(240, 40), f(232, 90), f(244, 138)], GRN, 14, (5, 5), 2, step=16)
    p.shape(ell(130, 90, 60, 52), YEL, 16, (7, 6), 2.5); [p.line([(x, 50), (x - 16, 130)], 12, amp=1.5, col=GRN) for x in (108, 142, 172)]


# ---------- Christmas ----------
@pic(460, 470, 90)
def santa(p):
    for m in (1, -1): f = lambda x, y: (230 + m * (x - 230), y); p.shape(curve([f(330, 300), f(398, 220), f(424, 120), f(376, 104), f(344, 180), f(294, 250)]), RED, 18, (6 * m, 7), 3); p.line([f(364, 128), f(430, 142)], 40, amp=1); p.line([f(368, 128), f(426, 141)], 18, amp=1, col=WHITE); p.shape(ell(*f(404, 82), 38, 40), GRN, 17, (5, 6), 2.5, step=18)
    p.shape(curve([(230, 200), (330, 232), (392, 330), (360, 430), (230, 456), (100, 430), (68, 330), (130, 232)]), RED, 21, (12, 10), 4); p.line(curve([(74, 372), (230, 398), (386, 372)], False), 42, amp=2); p.shape(box(196, 362, 68, 62), YEL, 15, (5, 5), 2, step=18); p.fill(box(216, 380, 28, 26), BLACK, 1)
    p.shape(ell(230, 172, 100, 84), SKIN, 17, (0, 0), 3)
    p.shape(curve([(126, 176), (156, 196), (230, 190), (304, 196), (334, 176), (342, 250), (300, 316), (230, 346), (160, 316), (118, 250)]), WHITE, 19, amp=4)
    p.shape(curve([(112, 130), (140, 50), (222, 6), (330, 18), (396, 84), (384, 112), (330, 86), (344, 132)]), RED, 19, (9, 8), 3); p.shape(ell(398, 104, 30), WHITE, 16, amp=2, step=16); p.shape(curve([(96, 118), (230, 98), (364, 118), (370, 152), (230, 142), (90, 152)]), WHITE, 17, amp=3)
    p.shape(curve([(230, 208), (280, 196), (326, 216), (290, 236), (230, 228), (170, 236), (134, 216), (180, 196)]), WHITE, 14, amp=2); p.shape(ell(230, 200, 23, 19), BRICK, 12, (0, 0), 1.5, step=11); eyes(p, 230, 168, 38, 21, (0, -5)); p.shape(ell(230, 256, 24, 20), BLACK, 8, (0, 0), 1, BLACK, 10)


@pic(130, 210, 91)
def santa_leg(p): p.shape(box(30, -20, 66, 130), RED, 16, (6, 5), 2); p.shape(curve([(26, 104), (100, 104), (104, 160), (122, 186), (110, 202), (24, 202)], n=6), BLACK, 12, (0, 0), 2, BLACK); p.line([(26, 108), (102, 108)], 34, amp=1); p.line([(32, 108), (96, 108)], 15, amp=1, col=WHITE)


@pic(240, 600, 92)
def chimney(p): tile(p, 240, 600, ORG, 8, 226)


@pic(900, 460, 93)
def hearth(p):
    p.shape([(-60, 60), (960, 60), (960, 520), (-60, 520)], PINK, 20, (0, 18), 4); [p.line([(-60, y), (960, y + 4)], 12, amp=3) for y in (170, 290)]; [p.line([(x, y), (x - 6, y + 110)], 12, amp=2) for x, y in ((160, 66), (520, 66), (800, 66), (330, 174), (690, 174), (120, 294), (560, 294))]
    for x, y, r in ((330, 24, -8), (560, 26, 7), (446, -2, 0)): a = math.radians(r); q = [(x - math.cos(a) * 110, y - math.sin(a) * 110), (x + math.cos(a) * 110, y + math.sin(a) * 110)]; p.line(q, 64, amp=1); p.line(q, 34, amp=1, col=EARTH); p.shape(ell(q[1][0] + 4, q[1][1], 20, 26), SAND, 12, amp=1.5, step=12)


@pic(900, 300, 94)
def chimney_top(p):
    p.shape(box(30, 130, 250, 90), ORG, 20, (9, 8), 3); p.shape(box(620, 130, 250, 90), ORG, 20, (9, 8), 3)
    for x0, x1 in ((14, 296), (604, 886)): n = 5; w = (x1 - x0) / n; p.shape(curve([(x0, 120)] + [(x0 + w * (i + .5), 64 if i % 2 else 78) for i in range(n)] + [(x1, 120)] + [(x1 - w * (i + .5), 176 if i % 2 else 146) for i in range(n)]), WHITE, 18, amp=3)


@pic(300, 300, 95)
def soot(p): p.shape(curve([(40, 150), (70, 60), (150, 90), (220, 40), (262, 130), (230, 200), (250, 262), (140, 236), (60, 258)]), BLACK, 6, (0, 0), 4, '#2b2b2b')


# ---------- summer ----------
@pic(440, 620, 100)
def cone(p):
    q = [(34, 60), (406, 60), (232, 608), (208, 608)]; p.shape(q, EARTH, 21, (12, 9), 4); p.e.append('<clipPath id="c"><path d="M50 60L390 60L226 590L214 590Z"/></clipPath><g clip-path="url(#c)">'); [p.line([(x, 60), (x + 230 * m, 620)], 11, amp=1) for m, a in ((1, -150), (-1, 130)) for x in range(a, a + 420, 84)]; p.e.append('</g>'); p.shape(curve([(18, 40), (220, 28), (422, 40), (418, 92), (220, 104), (22, 92)]), EARTH, 19, (8, 7), 3)


SCOOPS = [(PINK, 'sprinkles'), (LEAF, 'chips'), (YEL, 'sauce'), (SKY, 'stars'), ('#C98A5A', 'cream'), (LILAC, 'berries')]
def scoop(i, col, top):
    def run():
        p = D.Pic(480, 350, 101 + i)
        p.shape(curve([(240, 18), (370, 56), (440, 160), (452, 236), (418, 290), (372, 262), (330, 318), (282, 272), (236, 326), (190, 272), (146, 314), (104, 264), (56, 288), (28, 236), (42, 160), (112, 56)]), col, 21, (12, 10), 4)
        p.line(ell(170, 120, 60, 46, 0, 180, 260, 9), 16, amp=1, col=WHITE); spots = ((160, 90), (250, 66), (330, 110), (120, 160), (220, 140), (300, 180), (384, 180), (180, 210), (350, 236), (96, 220))
        for j, (x, y) in enumerate(spots):
            if top == 'sprinkles': p.line([(x, y), (x + 20 * math.cos(j * 2), y + 20 * math.sin(j * 2))], 15, amp=.5, col=(YEL, BLUE, WHITE, GRN)[j % 4])
            elif top == 'chips': p.fill([(x, y), (x + 26, y + 6), (x + 10, y + 24)], '#5E3A22', 1)
            elif top == 'stars' and j % 2 == 0: p.shape(star(x + 8, y + 8, 21, .45, 5), WHITE, 8, (0, 0), .8, step=8)
            elif top == 'berries' and j % 2: p.shape(ell(x, y, 17), RED, 9, (3, 3), 1, step=9)
        if top == 'sauce': p.shape(curve([(240, 10), (340, 36), (388, 96), (376, 160), (344, 130), (318, 192), (284, 128), (238, 170), (204, 124), (164, 188), (134, 128), (104, 146), (96, 90), (146, 36)]), '#8A4B2A', 16, (0, 0), 3, '#8A4B2A')
        if top == 'cream': p.shape(curve([(240, 4), (320, 30), (372, 84), (340, 118), (290, 96), (240, 124), (190, 96), (140, 118), (108, 84), (160, 30)]), WHITE, 16, amp=3)
        return p.save(f'scoop-{i + 1}')
    D.DRAW[f'scoop-{i + 1}'] = run
for i, (c, t) in enumerate(SCOOPS): scoop(i, c, t)


@pic(480, 350, 109)
def scoop_rainbow(p):
    out = curve([(240, 18), (370, 56), (440, 160), (452, 236), (418, 290), (372, 262), (330, 318), (282, 272), (236, 326), (190, 272), (146, 314), (104, 264), (56, 288), (28, 236), (42, 160), (112, 56)])
    p.e.append(f'<clipPath id="r"><path d="{p.path(out, True, 2)}"/></clipPath><g clip-path="url(#r)">'); [p.e.append('<path d="M0 {0}Q120 {1} 240 {0}T480 {0}V{2}H0Z" fill="{3}"/>'.format(y, y - 26, y + 90, c)) for y, c in ((10, RED), (72, ORG), (122, YEL), (172, GRN), (222, SKY), (272, '#A24BD6'))]; p.e.append('</g>'); p.line(out, 21, True, 2); p.line(ell(170, 120, 60, 46, 0, 180, 260, 9), 16, amp=1, col=WHITE)


@pic(240, 300, 110)
def cherry(p): p.line(curve([(118, 130), (130, 70), (190, 24)], False), 17, amp=2); p.shape(ell(118, 200, 84), RED, 20, (9, 8), 4); p.line(ell(118, 200, 50, 50, 0, 190, 250, 7), 15, amp=1, col=WHITE); blade(p, 178, 32, (112, 18), 22, GRN, 11)


@pic(900, 480, 111)
def beach(p):
    p.fill([(-60, 40), (960, 40), (960, 300), (-60, 300)], BLUE, 0); p.line(curve([(-60, 44), (150, 34), (450, 46), (750, 34), (960, 44)], False), 18); [p.line(curve([(x + w * i / 4, y + (9 if i % 2 else -9)) for i in range(5)], False), 11, amp=1, col=WHITE) for x, y, w in ((60, 86, 130), (640, 80, 150), (380, 104, 110))]
    p.shape(curve([(-60, 150), (160, 124), (450, 142), (740, 120), (960, 146)], False) + [(960, 540), (-60, 540)], SAND, 20, (0, 18), 4)
    p.shape(ell(130, 230, 72), WHITE, 17, amp=3); [p.fill([(130, 230)] + ell(130, 230, 64, None, 0, a, a + 50, 8), c, 1) for a, c in ((10, RED), (130, BLUE), (250, YEL))]; p.line(ell(130, 230, 72), 17, True, 3)
    p.shape(star(770, 250, 66, .5, 5), ORG, 16, (7, 6), 3); eyes(p, 770, 244, 16, 13, (1, 2)); [p.fill(ell(x, y, 6), BLACK, .5) for x, y in ((300, 260), (560, 300), (420, 350), (650, 220), (250, 350), (860, 340))]


@pic(420, 260, 112)
def gull(p):
    p.shape(curve([(150, 130), (90, 40), (20, 20), (60, 100), (110, 160)]), WHITE, 16, amp=3); p.shape(curve([(250, 130), (300, 36), (372, 10), (340, 96), (290, 160)]), WHITE, 16, amp=3)
    p.shape(curve([(60, 176), (140, 130), (260, 116), (340, 130), (356, 176), (300, 214), (180, 220)]), WHITE, 18, amp=3); eyes(p, 318, 154, 0, 15); p.shape([(352, 156), (406, 172), (350, 188)], ORG, 13, (4, 4), 1.5, step=13)


@pic(320, 460, 113)
def kite(p):
    p.line(curve([(160, 300), (190, 350), (130, 390), (170, 450)], False), 10, amp=2); [p.shape([(x - 24, y - 14), (x + 24, y + 14), (x + 24, y - 14), (x - 24, y + 14)], c, 11, (3, 3), 1, step=12) for x, y, c in ((184, 346, YEL), (138, 394, PINK))]
    p.shape([(160, 14), (290, 140), (160, 304), (30, 140)], PINK, 19, (10, 8), 3); p.shape([(160, 14), (290, 140), (160, 140)], YEL, 14, (0, 0), 2); p.shape([(30, 140), (160, 140), (160, 304)], SKY, 14, (0, 0), 2); eyes(p, 160, 120, 34, 21); smile(p, 160, 164, 34)


@pic(340, 460, 114)
def hot_balloon(p):
    [p.line([(x, 286), (x2, 370)], 10, amp=1) for x, x2 in ((112, 130), (228, 210))]; p.shape(box(120, 366, 100, 74), EARTH, 17, (7, 6), 3); p.line([(122, 398), (218, 400)], 10, amp=1)
    b = curve([(170, 16), (290, 66), (324, 170), (266, 270), (206, 300), (134, 300), (74, 270), (16, 170), (50, 66)]); p.shape(b, RED, 20, (10, 9), 4); p.shape(curve([(170, 18), (224, 90), (230, 190), (190, 298), (150, 298), (110, 190), (116, 90)]), YEL, 13, (0, 0), 2)


@pic(480, 480, 115)
def sun(p):
    """No face: Mark doesn't want faces on suns."""
    p.shape([(240 + math.cos(math.radians(i * 15)) * (226 if i % 2 else 158), 240 + math.sin(math.radians(i * 15)) * (226 if i % 2 else 158)) for i in range(24)], ORG, 17, (10, 8), 3); p.shape(ell(240, 240, 122), YEL, 18, (9, 8), 4)


@pic(260, 110, 116)
def shades(p): p.line([(20, 34), (240, 34)], 17, amp=1); [p.shape(curve([(x - 48, 28), (x + 48, 28), (x + 40, 80), (x, 96), (x - 40, 80)]), BLACK, 12, (0, 0), 1.5, BLACK, 14) for x in (76, 184)]; [p.line([(x - 22, 66), (x + 4, 40)], 11, amp=.5, col=WHITE) for x in (74, 182)]


# ---------- under the sea ----------
@pic(900, 460, 120)
def seabed(p):
    p.shape(curve([(-60, 130), (180, 96), (430, 126), (700, 90), (960, 124)], False) + [(960, 520), (-60, 520)], SAND, 20, (0, 20), 4)
    for x, y, c in ((110, 120, PINK), (800, 110, RED)): [tube(p, [(x, y + 20), (x + dx * .4, y - 50), (x + dx, y - 110 - abs(dx) * -.3)], 34, c, 14, (5, 5)) for dx in (-58, 0, 56)]
    p.shape(star(280, 260, 52, .5, 5), RED, 15, (6, 5), 2.5); p.shape(star(650, 300, 44, .5, 5), ORG, 14, (6, 5), 2.5); [p.fill(ell(x, y, 6), BLACK, .5) for x, y in ((400, 220), (520, 320), (180, 340), (760, 240), (440, 360))]


@pic(900, 260, 121)
def surface(p):
    """The top of the sea."""
    a = [(-60, 92)] + [(i * 75, 60 if i % 2 else 104) for i in range(13)] + [(960, 80)]; c = curve(a, False); p.fill(c + [(960, 260), (-60, 260)], SKY, 0); p.line(c, 20, amp=1); p.line([(x, y + 26) for x, y in c], 12, amp=1, col=WHITE)


@pic(400, 340, 122)
def puffer(p):
    p.shape([(200 + math.cos(math.radians(i * 15)) * (158 if i % 2 else 122), 170 + math.sin(math.radians(i * 15)) * (150 if i % 2 else 116)) for i in range(24)], YEL, 16, (8, 7), 2.5); p.shape(ell(200, 214, 78, 48), WHITE, 0, base=WHITE); p.shape([(40, 150), (6, 116), (10, 210), (44, 188)], ORG, 14, (5, 5), 2); eyes(p, 210, 140, 44, 32); p.shape(ell(214, 206, 21, 15), PINK, 12, (0, 0), 1, step=10)


@pic(560, 330, 123)
def shark(p):
    p.shape([(270, 90), (330, 10), (356, 104)], SKY, 18, (6, 6), 3); p.shape([(90, 170), (14, 70), (40, 176), (10, 270)], SKY, 18, (6, 6), 3)
    p.shape(curve([(60, 176), (180, 104), (340, 78), (480, 110), (546, 170), (470, 244), (320, 264), (170, 236)]), SKY, 20, (10, 9), 4); p.fill(curve([(150, 214), (320, 214), (500, 206), (462, 244), (320, 258), (180, 238)]), WHITE, 2); p.shape([(250, 220), (220, 304), (310, 236)], SKY, 16, (5, 5), 3)
    eyes(p, 430, 142, 0, 23); p.line(curve([(388, 204), (440, 216), (516, 186)], False), 13, amp=1); [p.shape([(x, 206), (x + 24, 208 - i * 4), (x + 12, 228 - i * 3)], WHITE, 7, amp=.6, step=9) for i, x in enumerate((404, 436, 468))]; [p.line([(x, 150), (x - 8, 190)], 10, amp=1) for x in (330, 352)]


@pic(340, 420, 124)
def jelly(p):
    for i, x in enumerate((90, 140, 200, 250)): p.line(curve([(x, 180), (x + 18, 240), (x - 16, 310), (x + 10, 396)], False), 34, amp=2); p.line(curve([(x, 180), (x + 18, 240), (x - 16, 310), (x + 10, 396)], False), 14, amp=2, col=PINK if i % 2 else LILAC)
    p.shape(curve([(170, 20), (280, 60), (320, 170), (290, 212), (250, 186), (210, 216), (170, 188), (130, 216), (90, 186), (50, 212), (20, 170), (60, 60)]), PINK, 19, (9, 8), 3); eyes(p, 170, 112, 36, 24); smile(p, 170, 146, 26)


@pic(280, 460, 125)
def seahorse(p):
    c = curve([(150, 170), (176, 250), (130, 330), (160, 400), (110, 424), (92, 390)], False); p.line(c, 72, amp=2); p.line(c, 42, amp=2, col=ORG); p.shape([(180, 230), (244, 200), (232, 280)], YEL, 14, (5, 5), 2)
    p.shape(curve([(130, 40), (200, 50), (216, 120), (180, 184), (120, 180), (90, 130), (20, 136), (18, 104), (84, 90)]), ORG, 18, (8, 7), 3); [p.shape([(x, 48), (x + 14, 14), (x + 28, 50)], YEL, 11, (3, 3), 1, step=11) for x in (120, 150, 180)]; eyes(p, 146, 104, 0, 22)


@pic(400, 300, 126)
def crab(p):
    for m in (1, -1): f = lambda x, y: (200 + m * (x - 200), y); [p.line([f(290, 210 + i * 12), f(344 - i * 6, 226 + i * 22)], 17, amp=1.5) for i in range(3)]; p.line([f(290, 160), f(336, 110)], 20, amp=1.5); p.shape(curve([f(330, 118), f(312, 50), f(352, 20), f(350, 62), f(388, 40), f(384, 100)]), RED, 16, (5 * m, 6), 2)
    p.shape(curve([(90, 200), (120, 136), (200, 116), (280, 136), (310, 200), (270, 256), (200, 268), (130, 256)]), RED, 19, (9, 8), 3); eyes(p, 200, 122, 42, 28); smile(p, 200, 196, 38)


@pic(420, 420, 127)
def bubbles(p):
    for x, y, r in ((60, 70, 15), (190, 40, 9), (320, 90, 18), (120, 190, 10), (250, 230, 15), (380, 220, 9), (50, 330, 17), (200, 360, 10), (320, 340, 14)): p.line(ell(x, y, r), 6, True, .8, WHITE, 8)


@pic(520, 260, 128)
def ring(p):
    c = ell(260, 130, 190, 72); p.line(c, 104, True, 3); p.line(c, 68, True, 3, col=WHITE); [p.line(ell(260, 130, 190, 72, 0, a, a + 32, 8), 66, amp=1, col=RED) for a in (20, 95, 170, 245, 320)]; p.line(ell(260, 130, 224, 106), 13, True, 2); p.line(ell(260, 130, 156, 38), 13, True, 1.5)


# ---------- New Year ----------
@pic(560, 440, 130)
def sheep(p):
    for x, y in ((170, 360), (236, 372), (360, 372), (420, 356)): p.shape(box(x, y, 34, 66), SKIN, 14, (0, 0), 1.5); p.fill(box(x - 2, y + 42, 38, 26), BLACK, 1)
    p.shape(curve([(120, 130), (170, 70), (240, 86), (300, 50), (370, 80), (440, 74), (478, 140), (520, 190), (490, 250), (500, 320), (430, 350), (370, 392), (300, 366), (230, 396), (170, 352), (100, 340), (96, 270), (60, 210), (96, 170)]), WHITE, 21, amp=5); [p.line(ell(x, y, 30, 22, 0, 170, 380, 10), 12, amp=1) for x, y in ((250, 180), (340, 150), (420, 200), (300, 270), (400, 290), (210, 290))]
    p.shape(curve([(92, 170), (150, 140), (206, 168), (216, 250), (184, 316), (150, 332), (112, 316), (84, 250)]), SKIN, 18, (0, 0), 3); p.shape(curve([(92, 160), (110, 104), (160, 92), (206, 112), (214, 164), (180, 178), (150, 160), (118, 180)]), WHITE, 15, amp=3)
    for m in (1, -1): f = lambda x, y: (150 + m * (x - 150), y); c = curve([f(206, 150), f(262, 140), f(272, 200), f(232, 214), f(226, 184)], False); p.line(c, 42, amp=1); p.line(c, 20, amp=1, col=EARTH)
    eyes(p, 150, 222, 28, 20); p.fill(ell(150, 268, 13, 9), BLACK, .6); smile(p, 150, 278, 22, 14, 9); [p.fill(ell(x, 262, 14, 9), PINK, .6) for x in (108, 192)]


@pic(480, 340, 131)
def taiko(p):
    for x in (70, 372): p.shape([(x, 190), (x + 40, 190), (x + (64 if x > 200 else 20), 328), (x + (20 if x > 200 else -24), 328)], EARTH, 16, (6, 5), 2)
    p.shape(curve([(66, 84), (30, 170), (70, 262), (240, 284), (410, 262), (450, 170), (414, 84)], False), RED, 21, (10, 9), 3); p.shape(ell(240, 82, 178, 52), SAND, 20, (0, 0), 3); [p.shape(ell(x, y, 11), YEL, 8, (0, 0), .8, step=8) for x, y in ((90, 142), (150, 162), (210, 170), (270, 170), (330, 162), (390, 142))]
    for a in (0, 120, 240): r = math.radians(a - 90); p.shape(ell(240 + math.cos(r) * 27, 224 + math.sin(r) * 24, 19), BLACK, 5, (0, 0), 1, BLACK, 9)


@pic(360, 380, 132)
def daruma(p):
    p.shape(curve([(180, 20), (290, 60), (334, 180), (306, 310), (180, 358), (54, 310), (26, 180), (70, 60)]), RED, 21, (11, 9), 4); p.shape(curve([(180, 74), (262, 90), (282, 156), (246, 212), (180, 222), (114, 212), (78, 156), (98, 90)]), SKIN, 16, (0, 0), 3)
    [p.line(ell(x, 116, 34, 18, 0, 190, 350, 9), 17, amp=1) for x in (132, 228)]; p.shape(ell(134, 150, 27), WHITE, 11, amp=1, step=11); p.fill(ell(136, 152, 12), BLACK, .6); p.shape(ell(226, 150, 27), WHITE, 11, amp=1, step=11); p.fill(ell(228, 152, 12), BLACK, .6); smile(p, 180, 178, 26, 15)
    [p.line(curve([(x, 250), (x + d, 290), (x + d * .4, 326)], False), 13, amp=1, col=YEL) for x, d in ((110, -16), (144, -6), (216, 6), (250, 16))]; p.shape(ell(180, 286, 25, 29), YEL, 11, (0, 0), 1.5, step=11)


@pic(400, 380, 133)
def mochi(p):
    p.shape([(60, 290), (340, 290), (322, 362), (78, 362)], EARTH, 18, (7, 6), 3); p.shape(ell(200, 238, 156, 62), WHITE, 20, amp=3); p.shape(ell(200, 156, 112, 50), WHITE, 20, amp=3); p.shape(ell(200, 78, 46, 42), ORG, 17, (6, 6), 2.5); blade(p, 204, 42, (272, 26), 20, GRN, 11); eyes(p, 200, 150, 32, 17); smile(p, 200, 166, 20, 11, 9); [p.shape([(x, 292), (x + 26, 292), (x + 26 * m, 344), (x + 12, 330)], WHITE, 10, amp=1, step=12) for x, m in ((100, 0), (276, 1))]


@pic(380, 440, 134)
def lucky_cat(p):
    p.shape(curve([(110, 420), (80, 330), (120, 230), (190, 210), (262, 230), (300, 330), (270, 420)]), WHITE, 20, amp=4); p.shape(curve([(272, 260), (330, 220), (334, 110), (300, 84), (266, 110), (264, 200)]), WHITE, 17, amp=3); [p.line([(x, 92), (x, 120)], 9, amp=.6) for x in (290, 308)]
    p.shape(curve([(74, 90), (78, 24), (130, 56), (190, 48), (250, 56), (300, 24), (306, 90), (300, 170), (250, 220), (190, 230), (130, 220), (82, 170)], n=8), WHITE, 20, amp=3); [p.fill([(x, 52), (x + 26 * m, 82), (x + 2 * m, 90)], PINK, 1) for x, m in ((94, 1), (286, -1))]
    [p.line(ell(x, 134, 24, 20, 0, 190, 350, 9), 13, amp=1) for x in (140, 240)]; p.fill([(178, 156), (202, 156), (190, 170)], PINK, .6); smile(p, 176, 170, 15, 11, 9); smile(p, 204, 170, 15, 11, 9); p.line(curve([(122, 236), (190, 254), (258, 236)], False), 34, amp=1); p.line(curve([(122, 236), (190, 254), (258, 236)], False), 14, amp=1, col=RED); p.shape(ell(190, 272, 22), YEL, 12, (3, 3), 1, step=10); p.shape(ell(190, 350, 42, 54), YEL, 15, (5, 5), 2); p.line([(190, 322), (190, 378)], 11, amp=1)


@pic(340, 360, 135)
def koma(p):
    p.line([(170, 20), (170, 110)], 40, amp=1); p.line([(170, 24), (170, 110)], 17, amp=1, col=EARTH); p.shape(curve([(20, 150), (170, 100), (320, 150), (270, 240), (186, 340), (154, 340), (70, 240)]), RED, 20, (9, 8), 3); p.shape(ell(170, 146, 144, 42), YEL, 17, (0, 0), 3); p.line(ell(170, 146, 96, 26), 14, True, 1.5, RED); eyes(p, 170, 218, 32, 19); smile(p, 170, 250, 22, 13, 10)


@pic(900, 560, 136)
def fuji(p):
    p.shape([(-80, 600), (120, 400), (300, 170), (372, 96), (450, 112), (528, 92), (604, 170), (790, 400), (980, 600)], BLUE, 21, (0, 14), 5); p.shape([(236, 250), (300, 170), (372, 96), (450, 112), (528, 92), (604, 170), (670, 252), (600, 236), (560, 300), (500, 240), (450, 310), (396, 240), (340, 296), (300, 232)], WHITE, 17, amp=3)


@pic(900, 620, 137)
def torii(p):
    for x in (170, 660): p.shape([(x + 10, 170), (x + 66, 170), (x + 76, 640), (x, 640)], RED, 20, (10, 8), 3); p.shape(box(x - 6, 560, 88, 90), BLACK, 14, (0, 0), 2, BLACK)
    p.shape(box(110, 236, 680, 52), RED, 19, (8, 8), 3); p.shape(curve([(30, 60), (250, 104), (450, 112), (650, 104), (870, 60), (850, 150), (650, 172), (450, 178), (250, 172), (50, 150)]), RED, 21, (10, 9), 3); p.line(curve([(26, 56), (250, 98), (450, 106), (650, 98), (874, 56)], False), 32, amp=2); p.shape(box(414, 172, 72, 70), YEL, 14, (5, 5), 2)


@pic(900, 460, 138)
def hill(p):
    p.shape(curve([(-60, 130), (200, 96), (450, 110), (700, 92), (960, 128)], False) + [(960, 520), (-60, 520)], LEAF, 20, (0, 20), 4); [[p.line([(x, y), (x + d, y - 36 - abs(d) * -.4)], 10, amp=2) for d in (-24, 0, 25)] for x, y in ((130, 220), (350, 260), (600, 230), (800, 250), (240, 340), (480, 360), (720, 340))]


@pic(460, 460, 139)
def mist(p):
    """A tile of long flat clouds, no lines."""
    for x, y, w in ((60, 80, 150), (260, 170, 160), (40, 290, 140), (250, 390, 150)): p.e.append(f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="13" fill="#fff" opacity=".6"/><rect x="{x + 34}" y="{y + 20}" width="{w * .7:.0f}" height="22" rx="11" fill="#fff" opacity=".6"/>')


if __name__ == '__main__':
    for k in (sys.argv[1:] or D.DRAW): print(k, D.DRAW[k]())

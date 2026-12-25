"""Draws the things of Penalty shootout on the Pop Ding Go test page: pics/pdg/penalty/*.svg.

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_penalty.py
Then: python3 tools/build_new.py --bump. js/pdg/penalty.js says where each part goes (its world is counted in the same units):
the pitch starts at (-500, -60) of that world, the goal at (380, 190). The octopus has no pupils, no mouth and no arms here: the game draws them.
The glove's wrist is at (100, 226), the middle of the cap's edge at (150, 150).
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, pic, YEL, GRN, LEAF, RED, ORG, PINK, BLUE, SKY, WHITE, BLACK

D.OUT = D.OUT.parent / 'penalty'
D.DRAW.clear()
GREY, PURPLE = '#C9CDD8', '#9B5DE5'


@pic(3400, 1400, 11)
def pitch(p):
    for x, y, k in ((330, 240, .55), (3070, 230, .55)):
        puffs = [(-150, 6, 62, 100, 268), (-72, -52, 72, 176, 330), (48, -66, 84, 200, 342), (150, 2, 66, 268, 440)]
        p.shape(sum((ell(x + a * k, y + b * k, r * k, r * k, 0, u, v, 9) for a, b, r, u, v in puffs), []), SKY, 14, (-12, 9), 3, step=20)
    # the stand: three steps, pale, so everybody in it is easy to see
    for y, c in ((400, '#CFE0FF'), (610, '#FFEBA6'), (820, '#CFE0FF')): p.shape([(-60, y), (3460, y), (3460, y + 230), (-60, y + 230)], c, 15, (0, 18), 4)
    # the boards round the pitch
    x, i = -70, 0
    while x < 3450:
        w = 250 + p.r.uniform(-26, 34); p.shape(box(x, 1000, w, 116), [RED, WHITE, BLUE, ORG, WHITE, GRN][i % 6], 15, (8, 9), 3); i += 1; x += w
    # the grass, with stripes and the white lines
    p.shape(curve([(-120, 1112), (700, 1096), (1700, 1108), (2700, 1094), (3520, 1110)], False) + [(3520, 1500), (-120, 1500)], GRN, 16, (0, 20), 4)
    for a, b, c, d in ((40, 300, -420, -80), (560, 840, 300, 660), (1220, 1480, 1100, 1450), (1920, 2180, 1950, 2300), (2560, 2860, 2750, 3140), (3130, 3380, 3480, 3800)): p.fill([(a, 1136), (b, 1136), (d, 1420), (c, 1420)], '#7BD583', 4)
    p.line([(-60, 1158), (3460, 1152)], 15, amp=3, col=WHITE); p.line([(960, 1156), (870, 1336), (2530, 1336), (2440, 1156)], 13, amp=3, col=WHITE)
    p.fill(ell(1700, 1298, 62, 17), WHITE, 2)
    for x, y in ((180, 1330), (550, 1220), (730, 1330), (1100, 1240), (1400, 1382), (2060, 1240), (2300, 1384), (2730, 1330), (2880, 1230), (3250, 1340)): [p.line([(x, y), (x + d, y - 28 - abs(d) * -.4)], 8, amp=2) for d in (-20, 0, 21)]


@pic(1640, 900, 12)
def goal(p):
    """White inside with a net, and the three posts."""
    p.fill([(40, 40), (1600, 40), (1600, 862), (40, 862)], WHITE, 1)
    for i in range(-9, 21): x = i * 92; p.line([(max(44, x), 44 + max(0, 44 - x)), (min(1596, x + 816), 860 - max(0, x + 816 - 1596))], 6, amp=2, col=GREY) if x < 1590 and x + 816 > 60 else None
    for i in range(0, 28): x = i * 92; p.line([(min(1596, x), 44 + max(0, x - 1596)), (max(44, x - 816), 860 - max(0, 44 - (x - 816)))], 6, amp=2, col=GREY) if x > 60 and x - 816 < 1590 else None
    for pts in ([(20, 872), (18, 20), (62, 22), (64, 872)], [(1576, 872), (1580, 22), (1622, 20), (1620, 872)], [(16, 18), (1626, 16), (1624, 66), (18, 66)]): p.shape(pts, WHITE, 17, (0, 0), 3)


@pic(460, 520, 13)
def octo(p):
    """The goalkeeper without his arms, eyes (white only) and mouth. He stands on four short legs."""
    for pts in ([(120, 360), (70, 430), (30, 446), (22, 496), (80, 506), (140, 470), (190, 400)], [(190, 390), (166, 470), (132, 498), (190, 512), (226, 480), (236, 400)], [(240, 400), (246, 480), (276, 512), (330, 500), (302, 470), (286, 390)], [(280, 400), (326, 470), (384, 508), (440, 496), (432, 446), (394, 430), (344, 360)]): p.shape(curve(pts), PINK, 17, (6, 5), 2, step=20)
    p.shape(curve([(88, 330), (52, 220), (74, 96), (168, 26), (296, 28), (386, 100), (408, 222), (372, 332), (330, 402), (232, 424), (130, 402)]), PINK, 20, (15, 11), 4)
    for x, y, r in ((160, 196, 62), (302, 194, 56)): p.shape(ell(x, y, r, r * 1.08), WHITE, 16, (0, 0), 2, step=18)
    for x, y in ((92, 128), (366, 300), (108, 306)): p.line(ell(x, y, 20, 14, 0, 20, 150, 8), 9, amp=1)


@pic(400, 420, 21)
def face(p):
    """His head for the scoreboard, with pupils and a grin."""
    p.shape(curve([(48, 330), (22, 210), (50, 90), (136, 24), (262, 26), (350, 96), (376, 214), (344, 330), (290, 392), (196, 404), (100, 392)]), PINK, 26, (15, 11), 4)
    for x, y, r in ((128, 186, 62), (272, 184, 56)): p.shape(ell(x, y, r, r * 1.08), WHITE, 20, (0, 0), 2, step=18); p.fill(ell(x + 8, y + 6, r * .46), BLACK, 1)
    p.shape(curve([(118, 296), (160, 308), (200, 311), (242, 307), (284, 294), (264, 348), (202, 372), (142, 352)]), BLACK, 14, (0, 0), 2, BLACK, step=16); p.fill([(142, 310), (200, 318), (260, 309), (254, 330), (200, 338), (148, 331)], WHITE, 1)


@pic(200, 110, 14)
def mouth_grin(p):
    p.shape(curve([(18, 22), (60, 34), (100, 37), (142, 33), (184, 20), (164, 74), (102, 98), (42, 78)]), BLACK, 12, (0, 0), 2, BLACK, step=16)
    p.fill([(40, 34), (100, 42), (162, 33), (156, 54), (100, 62), (46, 55)], WHITE, 1)


@pic(120, 130, 15)
def mouth_oh(p): p.shape(ell(60, 65, 36, 45), BLACK, 12, (0, 0), 2, BLACK, step=16); p.fill(ell(62, 88, 22, 14), RED, 1)


@pic(200, 100, 16)
def mouth_sad(p): p.line(curve([(26, 78), (58, 38), (100, 26), (144, 38), (176, 76)], False), 17, amp=3)


@pic(200, 240, 17)
def glove(p):
    """A goalkeeper's glove, the palm to us, the fingers up. The thumb is on the right."""
    hand = [(52, 172), (34, 128), (20, 76), (30, 56), (48, 62), (60, 96), (58, 44), (66, 18), (88, 18), (94, 44), (96, 90), (104, 40), (116, 20), (136, 28), (138, 52), (132, 100), (150, 84), (174, 76), (188, 92), (174, 118), (152, 150), (142, 176)]
    p.shape(curve(hand, n=6), YEL, 16, (6, 5), 2, step=15)
    p.fill(curve([(66, 118), (96, 108), (126, 120), (120, 152), (92, 160), (68, 148)]), ORG, 2)
    p.shape([(48, 168), (146, 170), (150, 218), (46, 216)], BLUE, 15, (4, 4), 2, step=18)


@pic(180, 180, 18)
def ball(p):
    p.fill(ell(90, 90, 78), WHITE, 2)
    f = lambda r, a: (90 + math.cos(math.radians(a)) * r, 90 + math.sin(math.radians(a)) * r)
    p.fill([f(30, -90 + 72 * i) for i in range(5)], BLACK, 1.5)
    for i in range(5):
        a = -90 + 72 * i; p.line([f(30, a), f(56, a)], 8, amp=1, step=12); p.fill([f(54, a - 14), f(54, a + 14), f(79, a + 21), f(82, a), f(79, a - 21)], BLACK, 1.5)
    p.line(ell(90, 90, 78), 15, True, amp=2.5, step=18)


@pic(300, 170, 19)
def cap(p):
    p.shape(curve([(34, 132), (42, 60), (104, 20), (184, 20), (240, 62), (252, 130), (150, 146)]), RED, 17, (9, 7), 3)
    p.shape(curve([(140, 122), (230, 112), (290, 132), (276, 158), (180, 156), (132, 148)]), YEL, 14, (4, 4), 2, step=16)
    p.shape(ell(144, 20, 15, 11), YEL, 10, (2, 2), 1, step=10)


@pic(320, 250, 20)
def slate(p):
    """A mini whiteboard with a secret number on it."""
    p.shape([(18, 18), (302, 14), (306, 200), (14, 204)], WHITE, 19, (0, 0), 3); p.line([(30, 30), (290, 27), (293, 188), (28, 192), (30, 30)], 8, amp=2, col=BLUE)
    p.line(curve([(126, 84), (150, 52), (188, 66), (180, 102), (156, 122), (156, 136)], False), 17, amp=2); p.fill(ell(157, 166, 11), BLACK, 1)
    p.shape([(66, 212), (196, 208), (198, 234), (68, 238)], RED, 13, (4, 3), 2, step=16); p.shape([(192, 206), (232, 212), (232, 230), (196, 236)], BLACK, 11, (0, 0), 1, BLACK, step=14)


if __name__ == '__main__':
    todo = sys.argv[1:] or list(D.DRAW)
    print('  '.join(f'{n} {D.DRAW[n]() // 1000}k' for n in todo))

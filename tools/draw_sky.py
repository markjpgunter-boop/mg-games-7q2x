"""Draws the Team letters pictures of the Pop Ding Go test page: pics/pdg/sky/*.svg.

Same hand as tools/draw_race.py (wonky black lines, flat colour that slips off them). Change a drawing here, then run (from the repo folder):
  python3 tools/draw_sky.py              all of them
  python3 tools/draw_sky.py cactus hay   only these
Then: python3 tools/build_new.py --bump. js/pdg/team-letters.js says where everything goes.
balloon-1 … balloon-6 are the same balloon in six colours (the four team colours are 6, 2, 4 and 3). The basket has two parts: the creatures stand between them.
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, star, tube, pic, YEL, GRN, LEAF, RED, ORG, PINK, BLUE, SKY, WHITE, BLACK

D.OUT = D.OUT.parent / 'sky'
D.DRAW.clear()
WICKER, STRAW, MUD, CARAMEL, CORAL, LILAC = '#FFB04A', '#FFD65C', '#A9713F', '#A8551E', '#FF7A72', '#B58CF0'


# ---------- the balloons ----------
def balloon(i, col):
    def run():
        p = D.Pic(300, 390, 20 + i)
        p.shape([(150, 326), (124, 366), (150, 356), (178, 368)], col, 15, (6, 5), 2, step=14)
        p.shape(curve([(150, 22), (62, 54), (22, 150), (52, 250), (118, 314), (150, 332), (184, 314), (250, 248), (280, 148), (238, 54)]), col, 19, (12, 10), 4)
        p.line(curve([(70, 140), (78, 104), (104, 76)], False), 17, amp=1, col=WHITE); p.fill(ell(66, 172, 8, 10), WHITE, 1)
        return p.save(f'balloon-{i}')
    D.DRAW[f'balloon-{i}'] = run
for i, col in enumerate((YEL, SKY, PINK, GRN, ORG, CORAL), 1): balloon(i, col)


# ---------- the basket: back = the inside, front = what hides the creatures' legs ----------
@pic(560, 360, 31)
def basket_back(p):
    p.shape(ell(280, 74, 252, 50), '#C97A2B', 19, (0, 6), 3)


@pic(560, 360, 32)
def basket(p):
    p.shape([(36, 84), (150, 116), (280, 124), (410, 116), (524, 84), (488, 310), (440, 342), (280, 350), (120, 342), (72, 310)], WICKER, 20, (13, 9), 4)
    for r, y in enumerate((176, 232, 288)): p.line(curve([(56 + r * 7, y - 14), (160, y + 4), (280, y + 9), (400, y + 4), (506 - r * 7, y - 14)], False), 12, amp=2)
    for r, y in enumerate((128, 186, 242, 296)):
        for k in range(-2 + r % 2, 3): x = 280 + k * 88 - (44 if r % 2 else 0); p.line([(x, y + 6 - abs(x - 280) * .05), (x * .985 + 4, y + 46 - abs(x - 280) * .05)], 11, amp=1)
    p.line(curve([(30, 78), (150, 114), (280, 124), (410, 114), (530, 78)], False), 40, amp=3); p.line(curve([(30, 78), (150, 114), (280, 124), (410, 114), (530, 78)], False), 17, amp=3, col=YEL)


# ---------- who comes past ----------
@pic(420, 560, 33)
def cactus(p):
    """He only wants a hug."""
    p.shape(curve([(118, 330), (60, 322), (34, 262), (40, 196), (74, 184), (92, 214), (94, 256), (126, 268)]), GRN, 18, (10, 8), 3); p.shape(curve([(302, 330), (360, 322), (386, 262), (380, 196), (346, 184), (328, 214), (326, 256), (294, 268)]), GRN, 18, (10, 8), 3)
    p.shape(curve([(112, 430), (106, 260), (118, 120), (160, 50), (212, 34), (264, 52), (302, 122), (314, 260), (308, 430)]), GRN, 20, (12, 9), 4)
    for x, y in ((150, 110), (268, 116), (212, 84), (142, 330), (278, 336), (210, 372), (56, 232), (364, 232), (136, 200), (288, 204)): p.line([(x - 11, y + 7), (x, y - 11), (x + 11, y + 7)], 9, amp=1, step=12)
    for x in (172, 248): p.shape(ell(x, 214, 27, 30), WHITE, 12, amp=1, step=14); p.fill(ell(x + (6 if x < 200 else -6), 222, 12, 13), BLACK, .6)
    p.line(curve([(178, 282), (210, 304), (242, 282)], False), 13, amp=1); [p.fill(ell(x, 272, 19, 13), PINK, 1) for x in (140, 282)]
    p.shape(curve([(168, 40), (142, 16), (178, 8), (208, 24), (238, 2), (272, 18), (250, 42), (210, 50)]), PINK, 13, (6, 4), 2, step=16)
    p.shape([(88, 404), (332, 404), (326, 450), (94, 450)], ORG, 18, (9, 7), 3); p.shape([(108, 450), (312, 450), (288, 542), (132, 542)], ORG, 18, (9, 7), 3)


# ---------- where they land ----------
@pic(1000, 560, 34)
def hay(p):
    p.shape(curve([(28, 540), (60, 400), (130, 330), (190, 210), (330, 130), (480, 44), (640, 110), (780, 200), (850, 320), (930, 400), (972, 540), (500, 552)]), STRAW, 23, (14, 10), 9)
    for x, y, a, l in ((250, 270, -50, 70), (380, 190, 30, 76), (520, 140, -40, 70), (650, 230, 40, 76), (760, 330, -30, 74), (160, 430, 34, 72), (330, 370, -36, 80), (480, 300, 44, 74), (580, 410, -38, 80), (720, 460, 26, 70), (860, 460, -44, 66), (430, 480, 20, 76), (270, 490, -30, 62)):
        r = math.radians(a); p.line([(x, y), (x + math.cos(r) * l, y + math.sin(r) * l)], 12, amp=2)
    for x, y, a in ((196, 214, 215), (330, 128, 250), (642, 108, 300), (786, 200, 330), (66, 398, 200), (932, 398, 340)):
        for d in (-20, 14): r = math.radians(a + d); p.line([(x, y), (x + math.cos(r) * 46, y + math.sin(r) * 46)], 13, amp=2)


@pic(300, 120, 35)
def straw(p): p.shape(curve([(14, 72), (150, 44), (286, 34), (284, 56), (150, 70), (18, 96)]), STRAW, 13, (4, 3), 2, step=18)


@pic(1000, 330, 36)
def mud(p):
    p.shape(curve([(30, 190), (90, 100), (230, 84), (330, 40), (520, 62), (700, 34), (820, 90), (940, 110), (974, 200), (900, 280), (740, 272), (600, 306), (400, 288), (240, 306), (90, 280)]), MUD, 22, (12, 10), 7)
    for x, y, r in ((200, 160, 24), (330, 220, 17), (760, 150, 26), (640, 210, 16), (860, 210, 19), (500, 130, 15)): p.shape(ell(x, y, r, r * .8), WHITE, 10, amp=1, step=13); p.fill(ell(x + 3, y + 3, r * .66, r * .5), MUD, .6)


@pic(320, 230, 37)
def mud_hat(p): p.shape(curve([(16, 150), (40, 80), (100, 34), (170, 20), (240, 44), (288, 96), (304, 156), (280, 190), (262, 150), (226, 156), (214, 210), (184, 206), (178, 158), (128, 156), (112, 190), (84, 180), (76, 148), (40, 190)]), MUD, 16, (8, 6), 3, step=18)


@pic(900, 640, 38)
def pudding(p):
    """A giant caramel pudding on a plate."""
    p.shape(ell(450, 566, 430, 58), WHITE, 20, amp=3); p.line(ell(450, 556, 340, 34, 0, 10, 170, 12), 10, col='#9BB8E8')
    p.shape(curve([(130, 530), (176, 330), (232, 130), (290, 96), (450, 86), (610, 96), (668, 130), (724, 330), (770, 530), (620, 572), (450, 580), (280, 572)]), YEL, 23, (14, 10), 5)
    p.shape(curve([(232, 128), (290, 88), (450, 74), (610, 88), (668, 128), (692, 210), (664, 262), (626, 222), (590, 214), (560, 300), (512, 296), (498, 226), (420, 220), (396, 260), (352, 256), (340, 214), (292, 226), (262, 320), (216, 300), (208, 214)]), CARAMEL, 20, (9, 7), 3)
    p.line(curve([(300, 134), (380, 118), (440, 116)], False), 15, amp=1, col=WHITE)


@pic(1000, 330, 39)
def pond(p):
    p.shape(curve([(26, 176), (120, 78), (330, 44), (520, 60), (720, 40), (900, 96), (976, 180), (880, 270), (660, 302), (420, 292), (180, 292), (70, 250)]), SKY, 22, (0, 13), 6)
    for x, y, w in ((210, 150, 90), (560, 120, 100), (720, 230, 90), (330, 240, 100)): p.line(curve([(x, y), (x + w * .25, y - 13), (x + w * .5, y), (x + w * .75, y + 11), (x + w, y)], False), 11, amp=1)
    for x, y in ((160, 224), (830, 160)): p.shape(ell(x, y, 58, 25, 0, 20, 340, 20) + [(x, y)], GRN, 14, (6, 5), 2, step=18)


# ---------- the top of the sky ----------
@pic(1000, 540, 40)
def rainbow(p):
    for k, col in enumerate((RED, ORG, YEL, GRN, SKY, LILAC)):
        r0, r1 = 470 - k * 44, 470 - (k + 1) * 44; p.fill(ell(500, 520, r0, r0, 0, 180, 360) + ell(500, 520, r1, r1, 0, 180, 360)[::-1], col, 3)
    for r in (472, 206): p.line(ell(500, 520, r, r, 0, 180, 360), 22, amp=4)


def rag(i, col):
    """What is left of a balloon."""
    def run():
        p = D.Pic(300, 200, 41); p.shape(curve([(20, 90), (70, 30), (150, 52), (230, 20), (284, 80), (230, 110), (252, 170), (160, 140), (84, 180), (96, 118)]), col, 16, (7, 6), 3, step=18); return p.save(f'rag-{i}')
    D.DRAW[f'rag-{i}'] = run
for i, col in enumerate((YEL, SKY, PINK, GRN, ORG, CORAL), 1): rag(i, col)


if __name__ == '__main__':
    for n in sys.argv[1:] or D.DRAW: print(n, D.DRAW[n]())

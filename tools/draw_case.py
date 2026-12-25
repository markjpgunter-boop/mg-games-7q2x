"""Draws the things of Watch and memorise on the Pop Ding Go test page: pics/pdg/case/*.svg (Go's suitcase and what jumps out of it).

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_case.py
Then: python3 tools/build_new.py --bump. js/pdg/watch-and-memorise.js puts the parts together: back, front and lid are drawn on the same 640 x 420
(the suitcase stands on line 410, the lid turns on the point 604, 168).
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, star, pic, YEL, GRN, LEAF, RED, ORG, PINK, BLUE, SKY, WHITE, BLACK

D.OUT = D.OUT.parent / 'case'
D.DRAW.clear()


def heart(cx, cy, s):
    return curve([(cx, cy + s), (cx - s * .8, cy + s * .2), (cx - s, cy - s * .45), (cx - s * .5, cy - s * .85), (cx, cy - s * .35), (cx + s * .5, cy - s * .85), (cx + s, cy - s * .45), (cx + s * .8, cy + s * .2)], n=6)


# ---------- the suitcase: it lies flat, so Go can stand on the lid ----------
@pic(640, 420, 3)
def back(p):
    p.shape(curve([(48, 190), (54, 132), (120, 118), (320, 112), (520, 118), (586, 132), (594, 190), (560, 214), (320, 222), (84, 214)]), BLACK, 18, (0, 0), 3, BLACK)
    p.fill(curve([(84, 184), (96, 146), (320, 134), (544, 146), (558, 184), (320, 196)]), '#1F2F63', 3)


@pic(640, 420, 4)
def front(p):
    body = curve([(38, 178), (180, 186), (320, 188), (460, 186), (604, 178), (612, 280), (598, 392), (560, 408), (320, 412), (82, 408), (44, 392), (30, 280)])
    p.shape(body, SKY, 21, (13, 10), 4)
    for x in (142, 498): p.shape([(x - 27, 188), (x + 27, 188), (x + 24, 406), (x - 25, 406)], YEL, 14, (6, 5), 3); p.shape(box(x - 19, 262, 38, 44), WHITE, 11, (0, 0), 2, step=14)
    # the handle, and a star that somebody stuck on
    p.line(curve([(250, 264), (256, 316), (320, 326), (384, 316), (390, 264)], False), 38, amp=2); p.line(curve([(250, 266), (256, 314), (320, 324), (384, 314), (390, 266)], False), 14, amp=2, col=ORG)
    for x in (250, 390): p.shape(ell(x, 252, 24, 19), WHITE, 12, (0, 0), 2, step=12)
    p.shape(star(562, 340, 36, .5, 5), PINK, 10, (4, 4), 2, step=12)
    p.shape(heart(76, 328, 27), RED, 10, (4, 4), 1.5, step=12)


@pic(640, 420, 5)
def lid(p):
    p.shape(curve([(24, 170), (26, 108), (70, 76), (200, 66), (320, 63), (440, 66), (572, 76), (614, 108), (618, 170), (590, 184), (320, 190), (52, 184)]), SKY, 21, (12, 9), 4)
    for x in (142, 498): p.shape([(x - 26, 72), (x + 26, 72), (x + 27, 184), (x - 27, 184)], YEL, 14, (6, 5), 3)
    for x in (246, 392): p.shape(box(x - 27, 150, 54, 46), WHITE, 13, (0, 0), 2, step=14)


@pic(170, 230, 6)
def tag(p):
    """A luggage tag: the game writes the number on it."""
    p.line(curve([(86, 60), (70, 28), (92, 4)], False), 9, amp=2)
    p.shape([(18, 88), (52, 44), (118, 44), (152, 88), (152, 216), (18, 216)], YEL, 14, (7, 6), 3); p.fill(ell(85, 72, 11), BLACK, 1)


# ---------- what jumps out when the word isn't in there ----------
@pic(330, 420, 7)
def sock(p):
    p.shape(curve([(108, 34), (218, 30), (222, 150), (226, 232), (300, 296), (296, 366), (238, 392), (142, 356), (106, 280), (102, 150)]), WHITE, 19, (0, 0), 4)
    for y, c in ((66, RED), (128, RED), (190, RED)): p.fill([(114, y), (214, y - 3), (216, y + 28), (113, y + 31)], c, 3)
    p.shape(curve([(296, 300), (300, 362), (244, 390), (226, 344), (250, 304)]), RED, 13, (4, 4), 3); p.shape(ell(118, 306, 30, 24, 30), YEL, 10, (4, 4), 2, step=12); p.line([(100, 292), (136, 322)], 7, amp=1)


@pic(260, 260, 8)
def stink(p):
    for x, k in ((46, 0), (130, -24), (214, 6)): p.line(curve([(x, 236 + k * .3), (x - 24, 188), (x + 22, 140), (x - 22, 92), (x + 14, 44 + k)], False), 19, amp=2, col=BLACK); p.line(curve([(x, 236 + k * .3), (x - 24, 188), (x + 22, 140), (x - 22, 92), (x + 14, 44 + k)], False), 8, amp=2, col=GRN)


@pic(560, 430, 9)
def pants(p):
    p.shape(curve([(46, 44), (280, 58), (514, 44), (532, 130), (520, 262), (438, 296), (356, 330), (322, 396), (280, 406), (238, 396), (204, 330), (122, 296), (40, 262), (28, 130)], n=8), WHITE, 21, (0, 0), 4)
    for x, y, s in ((126, 170, 32), (280, 206, 35), (436, 168, 32), (206, 288, 24), (354, 286, 24)): p.fill(heart(x, y, s), PINK, 2)
    p.line(curve([(38, 98), (280, 114), (522, 98)], False), 14, amp=3); p.line(curve([(128, 294), (106, 246), (52, 238)], False), 12, amp=2); p.line(curve([(432, 294), (454, 246), (508, 238)], False), 12, amp=2)


@pic(420, 400, 10)
def shirt(p):
    p.shape([(140, 34), (182, 66), (238, 66), (280, 34), (398, 104), (352, 194), (306, 170), (310, 376), (110, 376), (114, 170), (68, 194), (22, 104)], ORG, 19, (10, 8), 4)
    for y in (206, 274, 340): p.line([(120, y), (302, y - 3)], 11, amp=3)


@pic(300, 420, 11)
def leg(p):
    """One of Go's legs, when he is stuck in the suitcase and it runs away with him."""
    p.shape([(96, 6), (196, 6), (184, 96), (214, 130), (178, 176), (196, 236), (164, 300), (228, 296), (288, 352), (276, 402), (76, 402), (60, 340), (92, 262), (66, 204), (104, 152), (78, 94)], GRN, 19, (10, 8), 3)


@pic(200, 320, 12)
def spring(p):
    pts = [(100, 316)]
    for i in range(7): pts += [(26, 288 - i * 42), (174, 268 - i * 42)]
    p.line(curve(pts, False, 5), 26, amp=2); p.line(curve(pts, False, 5), 9, amp=2, col='#C5CCD6')


@pic(420, 400, 13)
def glove(p):
    p.shape(curve([(120, 300), (52, 220), (60, 100), (160, 32), (290, 40), (366, 128), (352, 236), (290, 300)]), RED, 21, (13, 10), 4)
    p.shape(curve([(74, 238), (22, 200), (24, 128), (74, 108), (124, 140), (132, 206)]), RED, 18, (8, 7), 3)
    p.shape(box(124, 296, 168, 78), WHITE, 18, (0, 0), 3); p.line([(168, 300), (166, 370)], 9, amp=1); p.line([(210, 300), (210, 370)], 9, amp=1); p.line([(250, 300), (252, 370)], 9, amp=1)
    p.line(curve([(226, 78), (290, 96), (318, 148)], False), 19, amp=2, col=WHITE)


if __name__ == '__main__':
    todo = sys.argv[1:] or list(D.DRAW)
    print('  '.join(f'{n} {D.DRAW[n]() // 1000}k' for n in todo))

"""Draws the things of Magic eyes on the Pop Ding Go test page: pics/pdg/eyes/*.svg (what the characters use to make a card go away).

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_eyes.py
Then: python3 tools/build_new.py --bump. js/pdg/eye-tricks.js puts the parts together. The plane flies to the right and Go stands on it. The hoover
points to the left: its mouth is at (22, 176), Grandma's hand at (470, 92); bag = the same picture's bag alone, so it can grow. The tip of the pencil is at (28, 372),
the middle of the rubber's lower side at (150, 206).
"""
import sys
import draw_race as D
from draw_race import curve, ell, box, star, pic, YEL, GRN, RED, ORG, PINK, BLUE, SKY, WHITE, BLACK

D.OUT = D.OUT.parent / 'eyes'
D.DRAW.clear()
PURPLE = '#9B5DE5'


@pic(560, 300, 3)
def plane(p):
    """A paper plane, folded from a card."""
    p.shape([(26, 70), (540, 132), (214, 176)], WHITE, 17, (0, 0), 3)
    p.shape([(214, 176), (540, 132), (250, 278)], SKY, 17, (6, 5), 3)
    p.shape([(26, 70), (540, 132), (120, 206)], WHITE, 17, (0, 0), 3)


@pic(540, 300, 4)
def hoover(p):
    # the pipe, the handle, and the wide mouth
    p.line([(120, 150), (486, 88)], 47, amp=2); p.line([(120, 150), (486, 88)], 21, amp=2, col=WHITE)
    p.shape(curve([(452, 68), (508, 56), (526, 84), (512, 112), (462, 122)]), RED, 14, (4, 4), 2, step=14)
    p.shape([(20, 78), (66, 66), (150, 116), (158, 178), (84, 250), (36, 262)], RED, 18, (8, 6), 3)
    p.fill([(24, 98), (46, 92), (56, 238), (36, 244)], BLACK, 2)


@pic(300, 260, 5)
def bag(p):
    p.shape(curve([(150, 20), (228, 40), (276, 116), (250, 206), (152, 240), (54, 210), (24, 118), (74, 40)]), YEL, 18, (9, 8), 4)
    p.shape([(98, 104), (164, 96), (172, 160), (106, 168)], PINK, 10, (4, 4), 2, step=14)
    for a, b in (((92, 116), (112, 112)), ((158, 90), (156, 110)), ((164, 150), (184, 148)), ((112, 158), (114, 178))): p.line([a, b], 8, amp=1)


@pic(440, 480, 6)
def cloth(p):
    """A magician's cloth, as big as a card. Its lower edge hangs in waves."""
    edge = curve([(30, 32), (220, 22), (408, 32), (412, 250), (408, 430), (366, 456), (320, 428), (270, 458), (220, 430), (170, 458), (120, 428), (74, 456), (32, 430), (26, 250)], n=8)
    p.shape(edge, PURPLE, 19, (10, 8), 4)
    for x, y, s, k in ((110, 110, 40, 0), (318, 96, 30, 14), (222, 214, 50, 6), (86, 312, 30, 20), (344, 322, 42, 9)): p.shape(star(x, y, s, .45, 5), YEL, 0, (0, 0), 1, YEL, step=7)
    for a, b in (((118, 432), (126, 350)), ((220, 434), (216, 330)), ((322, 432), (314, 356))): p.line([a, b], 11, amp=3)


@pic(300, 230, 7)
def rubber(p):
    p.shape([(30, 60), (240, 26), (276, 130), (264, 196), (62, 212), (24, 160)], PINK, 18, (0, 0), 3, PINK)
    p.shape([(128, 44), (240, 26), (276, 130), (264, 196), (158, 205)], WHITE, 16, (0, 0), 3)
    p.fill([(168, 62), (232, 52), (258, 128), (182, 142)], BLUE, 3); p.line([(158, 204), (150, 142), (128, 46)], 12, amp=2)
    p.line([(54, 84), (100, 76)], 10, amp=1, col=WHITE)


@pic(400, 400, 8)
def pencil(p):
    # the tip at the lower left, the pink end at the upper right
    p.shape([(28, 372), (62, 268), (134, 336)], WHITE, 16, (0, 0), 2); p.fill([(28, 372), (40, 334), (66, 360)], BLACK, 1)
    p.shape([(62, 268), (284, 46), (356, 114), (134, 336)], YEL, 18, (7, 6), 3); p.line([(98, 302), (320, 80)], 11, amp=2)
    p.shape([(284, 46), (312, 20), (382, 86), (356, 114)], PINK, 16, (4, 4), 2)


if __name__ == '__main__':
    todo = sys.argv[1:] or list(D.DRAW)
    print('  '.join(f'{n} {D.DRAW[n]() // 1000}k' for n in todo))

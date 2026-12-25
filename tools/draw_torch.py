"""Draws the things of Spotlight on the Pop Ding Go test page: pics/pdg/torch/*.svg.

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_torch.py
Then: python3 tools/build_new.py --bump. js/pdg/spotlight.js holds the torch, js/pdg/night-jokes.js uses the rest.
The torch shines to the left: the middle of its glass is at (34, 130), Go's hand at (434, 130). The mirror ball hangs on a string (its middle at (150, 300)).
The tub: the water line is at y = 92. The lampshade is as wide as a head.
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, star, pic, YEL, GRN, RED, ORG, PINK, BLUE, SKY, WHITE, BLACK

D.OUT = D.OUT.parent / 'torch'
D.DRAW.clear()
PURPLE, GREY = '#9B5DE5', '#C9CDD8'


@pic(520, 260, 3)
def torch(p):
    p.shape([(196, 88), (470, 82), (494, 100), (496, 160), (472, 178), (196, 172)], RED, 18, (6, 6), 3)
    p.shape([(436, 80), (476, 80), (500, 100), (502, 162), (478, 180), (436, 178)], BLUE, 16, (3, 3), 2)
    p.shape([(40, 26), (92, 24), (206, 82), (208, 180), (92, 238), (40, 234)], ORG, 19, (8, 6), 3)
    p.shape(curve([(36, 20), (62, 60), (66, 130), (62, 200), (36, 240), (18, 196), (14, 130), (18, 62)]), '#FFF1A8', 17, (0, 0), 2, '#FFF1A8')
    p.shape(ell(292, 112, 27, 15), YEL, 11, (2, 2), 1, step=14)
    for x in (352, 380, 408): p.line([(x, 102), (x + 3, 160)], 10, amp=1)


@pic(150, 250, 4)
def battery(p):
    p.shape([(52, 16), (98, 14), (100, 46), (50, 48)], GREY, 15, (3, 3), 2, step=14)
    p.shape([(20, 44), (130, 42), (134, 232), (18, 236)], GRN, 18, (0, 0), 3, WHITE)
    p.fill([(28, 146), (126, 140), (126, 226), (26, 228)], BLACK, 2)
    p.line([(76, 70), (76, 122)], 14, amp=1); p.line([(51, 96), (102, 95)], 14, amp=1); p.line([(52, 188), (102, 187)], 14, amp=1, col=WHITE)


@pic(300, 470, 5)
def ball(p):
    """The mirror ball."""
    p.line([(148, 0), (150, 176)], 12, amp=2); p.shape(box(122, 160, 56, 32), GREY, 13, (3, 3), 2, step=14)
    cols = [PINK, SKY, YEL, WHITE, PURPLE, GRN]; R = 124; cx, cy = 150, 312
    p.fill(ell(cx, cy, R), SKY, 2)
    for j in range(5):
        a0, a1 = -90 + j * 36, -54 + j * 36; ya, yb = cy + R * math.sin(math.radians(a0)), cy + R * math.sin(math.radians(a1)); wa, wb = R * math.cos(math.radians(a0)), R * math.cos(math.radians(a1))
        for i in range(5):
            u, v = math.sin(math.radians(-90 + i * 36)), math.sin(math.radians(-54 + i * 36))
            p.fill([(cx + u * wa, ya), (cx + v * wa, ya), (cx + v * wb, yb), (cx + u * wb, yb)], cols[(i * 2 + j * 3) % 6], 2)
        if j: p.line([(cx - wa * .97, ya), (cx, ya + 9), (cx + wa * .97, ya)], 8, amp=2)
    for k in (-.58, 0, .58): p.line(curve([(cx, cy - R), (cx + k * R, cy), (cx, cy + R)], False), 8, amp=2)
    p.line(ell(cx, cy, R), 19, True, amp=4)


@pic(620, 330, 6)
def tub(p):
    for x, k in ((118, -1), (498, 1)): p.shape(curve([(x - 26, 262), (x + 26, 262), (x + 24 * k + 14, 300), (x + 20 * k, 322), (x + 20 * k - 26, 316)]), YEL, 14, (3, 3), 2, step=14)
    p.shape([(40, 92), (580, 88), (556, 210), (490, 276), (130, 280), (66, 214)], SKY, 20, (9, 8), 4)
    p.shape([(16, 70), (604, 62), (608, 106), (18, 112)], WHITE, 18, (0, 0), 3)
    p.line([(150, 224), (236, 240)], 11, amp=2, col=WHITE)


@pic(620, 220, 7)
def foam(p):
    """Bubbles in front of the one in the tub: they stand on the edge."""
    B = [(70, 168, 46), (146, 128, 56), (236, 150, 52), (322, 112, 60), (410, 146, 54), (492, 124, 54), (560, 166, 44)]
    for x, y, r in B: p.shape(ell(x, y, r), WHITE, 17, (0, 0), 4)
    p.fill([(50, 150), (580, 146), (584, 214), (46, 216)], WHITE, 3)
    for x, y, r in B: p.line(ell(x - r * .1, y - r * .1, r * .52, r * .52, 0, 195, 265, 8), 8, amp=1, col=SKY)


@pic(420, 300, 8)
def shade(p):
    p.shape([(120, 30), (300, 26), (398, 268), (24, 274)], YEL, 20, (10, 8), 4)
    for a, b in (((166, 50), (112, 252)), ((212, 48), (212, 254)), ((258, 48), (314, 250))): p.line([a, b], 9, amp=2, col=ORG)
    p.line([(120, 30), (300, 26), (398, 268), (24, 274)], 20, True, amp=4); p.shape(ell(210, 16, 17, 13), RED, 10, (2, 2), 1, step=12)


@pic(360, 270, 9)
def pillow(p):
    p.shape(curve([(26, 26), (110, 52), (180, 44), (256, 50), (334, 24), (318, 100), (322, 172), (336, 244), (250, 226), (180, 232), (104, 224), (24, 246), (44, 170), (40, 96)]), PINK, 19, (8, 7), 4)
    for x, y in ((116, 104), (236, 98), (176, 158), (96, 178), (264, 172)): p.fill(ell(x, y, 14, 12), WHITE, 2)


@pic(150, 110, 10)
def down(p):
    """One small white feather."""
    p.shape(curve([(12, 88), (34, 40), (84, 14), (138, 16), (122, 58), (76, 88)]), WHITE, 13, (0, 0), 3, step=14); p.line([(12, 96), (60, 62), (108, 34)], 8, amp=2)


if __name__ == '__main__':
    todo = sys.argv[1:] or list(D.DRAW)
    print('  '.join(f'{n} {D.DRAW[n]() // 1000}k' for n in todo))

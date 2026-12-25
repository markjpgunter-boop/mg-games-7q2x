"""Draws the things of Magic cards on the Pop Ding Go test page: pics/pdg/magic/*.svg (the hat, the camera, the bomb, the giant hands ...).

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_magic.py
Then: python3 tools/build_new.py --bump. js/pdg/magic-moments.js puts them in the scenes, js/pdg/magic-cards.js uses the hat and the small signs.
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, box, star, pic, YEL, GRN, LEAF, RED, ORG, PINK, BLUE, SKY, WHITE, BLACK

D.OUT = D.OUT.parent / 'magic'
D.DRAW.clear()
VIO, ICE, TIN = '#9B7BE0', '#CFE4FF', '#C5CCD6'


# ---------- the hat: upside down, the cards fly out at the top. Go stands between the two pictures ----------
@pic(560, 460, 3)
def hat_back(p):
    p.shape(ell(280, 112, 238, 62), BLACK, 20, (0, 0), 3, BLACK)
    p.fill(ell(280, 124, 196, 42), '#3B2A66', 3)


@pic(560, 460, 4)
def hat_front(p):
    rim = ell(280, 112, 238, 62, 0, 180, 0, 26)   # the front half of the opening, from left to right
    p.shape(curve([(92, 168), (112, 260), (106, 350), (126, 416), (280, 438), (434, 416), (454, 350), (448, 260), (468, 168)], False) + ell(280, 128, 188, 50, 0, 0, 180, 16), VIO, 20, (12, 9), 4)
    band = [(108, 338), (190, 356), (280, 362), (370, 356), (452, 338), (440, 410), (366, 424), (280, 430), (194, 424), (120, 410)]
    p.shape(curve(band), YEL, 15, (6, 5), 3)
    p.shape(rim + ell(280, 132, 252, 82, 0, 0, 180, 26), VIO, 20, (9, 8), 4)
    p.line(curve([(150, 224), (156, 262), (154, 300)], False), 14, col=WHITE, amp=1)


# ---------- strike a pose ----------
@pic(560, 460, 6)
def camera(p):
    p.shape(box(176, 34, 152, 92), YEL, 19, (9, 8), 4)
    p.shape(box(196, 54, 112, 50), WHITE, 13, (0, 0), 3)
    p.shape(box(400, 66, 74, 50), RED, 17, (7, 6), 3)
    p.shape(curve([(52, 112), (280, 100), (508, 112), (524, 260), (508, 416), (280, 430), (52, 416), (36, 260)]), SKY, 22, (13, 11), 4)
    p.line([(56, 334), (504, 340)], 15, amp=3)
    p.shape(ell(280, 262, 146), WHITE, 21, (0, 0), 4)
    p.shape(ell(280, 262, 104), BLACK, 14, (0, 0), 3, BLACK)
    p.shape(ell(456, 178, 22), YEL, 13, (4, 4), 2, step=12)


@pic(300, 300, 7)
def lens(p):
    p.shape(ell(150, 150, 122), '#3B2A66', 20, (0, 0), 3)
    p.line(ell(150, 150, 82), 10, True, 3, VIO)
    p.shape(ell(150, 150, 46), BLACK, 10, (0, 0), 2, BLACK)
    p.fill(ell(108, 104, 27, 20, -40), WHITE, 2); p.fill(ell(190, 196, 11), WHITE, 1)


@pic(420, 420, 8)
def tripod(p):
    for a, b in (((200, 40), (60, 394)), ((220, 40), (360, 394)), ((210, 40), (212, 404))): p.line([a, b], 44, amp=3); p.line([a, b], 17, amp=2, col=ORG)
    p.shape(box(140, 16, 140, 48), RED, 17, (7, 6), 3)


# ---------- the bomb ----------
@pic(460, 520, 9)
def bomb(p):
    p.line(curve([(292, 124), (318, 62), (372, 44), (408, 72)], False), 34, amp=3); p.line(curve([(292, 124), (318, 62), (372, 44), (408, 72)], False), 13, amp=2, col=ORG)
    p.shape(ell(214, 316, 182, 178), BLACK, 20, (0, 0), 4, BLACK)
    p.shape([(224, 106), (330, 150), (306, 210), (198, 164)], BLACK, 18, (0, 0), 3, BLACK)
    p.line(curve([(92, 326), (98, 262), (136, 212), (180, 192)], False), 22, amp=2, col=WHITE); p.fill(ell(94, 366, 11, 14), WHITE, 1)


@pic(240, 240, 10)
def spark(p):
    p.shape(star(120, 120, 104, .5, 9), YEL, 15, (6, 5), 3); p.fill(star(120, 120, 62, .5, 8), ORG, 2); p.fill(ell(120, 120, 20), WHITE, 1)


@pic(1000, 860, 11)
def boom(p):
    out = [(500 + math.cos(a) * r * 1.14, 430 + math.sin(a) * r) for i in range(26) for a, r in [(math.radians(i * 360 / 26 - 90), 400 - (i * 37 % 50) if i % 2 == 0 else 268 + (i * 23 % 40))]]
    p.shape(out, RED, 25, (15, 13), 5); inn = [(500 + math.cos(a) * r * 1.14, 432 + math.sin(a) * r) for i in range(22) for a, r in [(math.radians(i * 360 / 22 - 82), 285 - (i * 31 % 40) if i % 2 == 0 else 190)]]
    p.shape(inn, YEL, 19, (9, 8), 4, YEL); p.fill([(500 + (x - 500) * .52, 432 + (y - 432) * .52) for x, y in inn], WHITE, 4)


# ---------- freeze ----------
@pic(420, 480, 12)
def ice(p):
    """A block of ice in front of somebody: you can look through it."""
    e = curve([(40, 60), (120, 34), (300, 30), (384, 62), (392, 250), (380, 436), (290, 456), (120, 458), (34, 432), (26, 250)])
    p.e.append(f'<path d="{p.path(e, True, 3)}" fill="{SKY}" fill-opacity=".42"/>'); p.line(e, 19, True, 3)
    p.line([(78, 190), (78, 118), (112, 84)], 20, amp=2, col=WHITE); p.line([(80, 238), (80, 262)], 20, amp=1, col=WHITE); p.line([(292, 398), (330, 398), (342, 352)], 15, amp=2, col=WHITE)
    p.line([(384, 66), (336, 104), (340, 210)], 9, amp=2); p.line([(336, 104), (236, 98)], 9, amp=2)


@pic(300, 300, 13)
def flake(p):
    L = []
    for i in range(6):
        a = math.radians(i * 60 + 4); f = lambda r, t=0: (150 + math.cos(a + t) * r, 150 + math.sin(a + t) * r); L += [[(150, 150), f(126)], [f(70), f(104, .36)], [f(70), f(104, -.36)]]
    for s in L: p.line(s, 44, amp=2)
    for s in L: p.line(s, 23, amp=1, col='#CFE4FF')


@pic(520, 150, 14)
def puddle(p):
    p.shape(curve([(30, 90), (110, 44), (230, 54), (330, 30), (450, 52), (494, 92), (400, 124), (260, 116), (130, 130)]), SKY, 16, (7, 5), 4); p.line(curve([(150, 78), (200, 70), (250, 76)], False), 10, amp=1, col=WHITE)


# ---------- clap: the giant left hand (the right one is the same, turned round) and the fly ----------
@pic(520, 700, 15)
def hand(p):
    p.shape(box(176, 566, 196, 118), RED, 20, (10, 8), 4)
    p.shape(curve([(130, 590), (96, 480), (92, 380), (40, 330), (18, 262), (52, 232), (98, 262), (128, 300), (124, 170), (134, 76), (166, 46), (198, 76), (206, 190), (212, 60), (244, 20), (280, 52), (284, 190), (300, 78), (334, 48), (364, 84), (358, 220), (378, 148), (410, 132), (434, 170), (430, 330), (420, 470), (402, 590)], n=8), WHITE, 24, (0, 0), 3)
    for x, y in ((206, 190), (284, 190), (358, 222)): p.line([(x, y - 6), (x + 2, y + 84)], 16, amp=2)
    p.line(curve([(140, 420), (196, 446), (220, 510)], False), 14, amp=2)
    p.shape(curve([(118, 566), (260, 586), (418, 566), (424, 616), (260, 634), (112, 616)]), WHITE, 20, (0, 0), 3)


@pic(300, 260, 16)
def fly(p):
    for x, y, r in ((106, 82, -34), (190, 74, 30)): p.shape(ell(x, y, 40, 66, r), '#CFE4FF', 13, (4, 4), 2, step=16)
    for x in (112, 148, 184): p.line([(x, 196), (x - 8, 236)], 13, amp=1)
    p.shape(ell(148, 158, 92, 60), GRN, 17, (8, 6), 3); p.line([(182, 110), (188, 206)], 12, amp=2)
    for x in (78, 122): p.shape(ell(x, 134, 27, 30), WHITE, 13, (0, 0), 1.5, step=12); p.fill(ell(x - 4, 139, 11), BLACK, 1)
    p.line(curve([(84, 180), (104, 192), (128, 184)], False), 10, amp=1)


# ---------- jump: the hole that Pop makes ----------
@pic(700, 220, 17)
def hole(p):
    p.shape(curve([(60, 116), (120, 52), (250, 66), (350, 34), (470, 60), (590, 48), (648, 112), (580, 164), (460, 158), (340, 188), (220, 160), (110, 172)]), BLACK, 16, (0, 0), 5, BLACK)
    for a in (((60, 116), (24, 98), (8, 120)), ((648, 112), (676, 92), (694, 106)), ((220, 166), (196, 196), (206, 214)), ((470, 164), (496, 188), (486, 210)), ((350, 34), (362, 14), (350, 4))): p.line(list(a), 13, amp=2)


# ---------- shout: a megaphone, and Grandma's glasses ----------
@pic(560, 440, 18)
def megaphone(p):
    p.shape(curve([(196, 268), (178, 330), (196, 396), (246, 392), (256, 330), (262, 276)]), ORG, 19, (8, 7), 3)
    p.shape([(60, 164), (150, 150), (430, 36), (440, 210), (430, 384), (150, 282), (60, 270)], RED, 22, (12, 10), 4)
    p.shape(ell(436, 210, 58, 178), WHITE, 21, (0, 0), 4); p.fill(ell(442, 212, 26, 104), BLACK, 3)
    p.shape(box(30, 156, 48, 122), YEL, 18, (6, 5), 3); p.line([(150, 154), (156, 280)], 14, amp=2)


@pic(360, 170, 19)
def glasses(p):
    p.line([(120, 76), (240, 76)], 16, amp=1)
    for x in (86, 274): p.shape(ell(x, 86, 66), WHITE, 27, (0, 0), 2); p.line(ell(x, 86, 66), 9, True, 1.5, ORG); p.fill(ell(x - 8, 90, 22), BLACK, 1); p.fill(ell(x - 1, 82, 7), WHITE, 1)


# ---------- the robot suit: Go's face looks out of the round window in the head ----------
@pic(440, 400, 20)
def robot_head(p):
    p.line([(220, 84), (220, 34)], 17, amp=2); p.shape(ell(220, 28, 21), RED, 14, (4, 3), 1.5, step=12)
    for x in (24, 372): p.shape(box(x, 186, 44, 84), YEL, 17, (6, 5), 3)
    e = curve([(68, 92), (220, 80), (372, 92), (386, 220), (372, 366), (220, 378), (68, 366), (54, 220)])
    h = ell(220, 214, 112, 104)[::-1]
    p.e.append(f'<path fill-rule="evenodd" d="{p.path(e, True, 3)}{p.path(h, True, 2)}" fill="{TIN}"/>'); p.line(e, 21, True, 3); p.line(h, 18, True, 2)
    p.shape(box(150, 334, 140, 26), WHITE, 11, (0, 0), 2, step=14); [p.line([(x, 336), (x, 358)], 8, amp=1) for x in (185, 220, 255)]


@pic(400, 340, 21)
def robot_body(p):
    p.shape(curve([(44, 34), (200, 22), (356, 34), (370, 170), (356, 308), (200, 322), (44, 308), (30, 170)]), TIN, 21, (12, 10), 3)
    p.shape(box(92, 78, 128, 100), WHITE, 15, (0, 0), 3); p.line([(104, 140), (132, 140), (146, 100), (168, 160), (182, 128), (208, 128)], 11, amp=1, col=RED)
    for x, y, c in ((270, 96, RED), (322, 96, YEL), (270, 152, GRN), (322, 152, SKY)): p.shape(ell(x, y, 19), c, 12, (3, 3), 1.5, step=11)
    p.shape(box(92, 222, 216, 48), YEL, 15, (6, 5), 3); [p.line([(x, 226), (x - 10, 266)], 10, amp=1) for x in (146, 200, 254)]


@pic(130, 260, 22)
def robot_arm(p):
    p.line([(64, 30), (64, 170)], 46, amp=2); p.line([(64, 30), (64, 170)], 20, amp=1, col=TIN); [p.line([(46, y), (84, y - 4)], 9, amp=1) for y in (62, 96, 130)]
    p.shape(curve([(32, 170), (98, 170), (118, 214), (100, 248), (84, 220), (64, 210), (46, 220), (30, 248), (12, 214)]), RED, 16, (6, 5), 2, step=16)


@pic(150, 200, 23)
def robot_leg(p):
    p.line([(66, 20), (66, 130)], 50, amp=2); p.line([(66, 20), (66, 130)], 23, amp=1, col=TIN); [p.line([(44, y), (88, y - 4)], 9, amp=1) for y in (50, 86)]
    p.shape(curve([(30, 180), (32, 134), (76, 118), (132, 146), (138, 182)]), RED, 17, (6, 5), 2, step=16)


# ---------- the small signs that are not in a scene ----------
@pic(300, 300, 24)
def turn(p):
    a = ell(150, 156, 94, 94, 0, -50, 232, 30); p.line(a, 62, amp=3); p.line(a, 31, amp=2, col=VIO); p.shape([(150, 26), (264, 66), (176, 146)], VIO, 17, (0, 0), 3, VIO)


@pic(300, 300, 25)
def zzz(p):
    for x, y, s in ((28, 128, 1), (138, 74, .78), (214, 26, .6)):
        z = [(x, y), (x + 104 * s, y - 6), (x + 8 * s, y + 118 * s), (x + 112 * s, y + 112 * s)]; p.line(z, 54 * s, amp=2); p.line(z, 27 * s, amp=1, col=WHITE)


if __name__ == '__main__':
    D.OUT.mkdir(parents=True, exist_ok=True)
    for k in (sys.argv[1:] or D.DRAW): print(k, D.DRAW[k]())

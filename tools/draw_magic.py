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


# ---------- the eight new cards (25 Dec, evening) ----------
@pic(300, 300, 30)
def echo(p):
    """Sign: an open mouth, and the sound gets smaller and smaller."""
    p.shape(curve([(14, 150), (52, 92), (82, 104), (114, 90), (146, 150), (112, 214), (80, 224), (48, 214)]), RED, 15, (5, 4), 2, step=16); p.shape(curve([(44, 150), (80, 122), (116, 150), (80, 190)]), BLACK, 8, (0, 0), 1, BLACK, step=14)
    for x, r, w in ((166, 92, 38), (206, 62, 32), (240, 36, 26)): p.line(ell(x - r * .5, 150, r * .72, r, 0, -56, 56, 14), w, amp=1); p.line(ell(x - r * .5, 150, r * .72, r, 0, -56, 56, 14), w * .46, amp=1, col=SKY)


@pic(1000, 800, 31)
def cave(p):
    p.shape(curve([(30, 800), (44, 610), (120, 480), (140, 300), (270, 200), (380, 70), (560, 40), (700, 120), (790, 250), (900, 330), (950, 520), (985, 800)], False) + [(985, 900), (30, 900)], '#A98BE8', 25, (14, 12), 5)
    for a in (((214, 330), (262, 290), (312, 296)), ((640, 160), (690, 190), (704, 240)), ((840, 420), (880, 470), (884, 530)), ((108, 610), (140, 590), (170, 606))): p.line(curve(list(a), False), 17, amp=2)
    p.shape(curve([(214, 800), (222, 600), (290, 440), (410, 340), (560, 330), (690, 410), (770, 560), (790, 800)], False) + [(790, 900), (214, 900)], '#2A1C4F', 22, (0, 0), 5, '#2A1C4F')
    for x, y, h in ((372, 372, 84), (470, 338, 128), (590, 344, 96)): p.shape([(x - 26, y - 6), (x + 30, y - 12), (x + 6, y + h)], '#A98BE8', 14, (0, 0), 2, '#A98BE8')


@pic(300, 300, 32)
def grow(p):
    """Sign: big, then small."""
    p.shape([(100, 16), (190, 122), (138, 126), (142, 280), (58, 280), (62, 126), (10, 122)], RED, 19, (6, 5), 2); p.shape([(206, 196), (260, 196), (258, 236), (286, 238), (234, 288), (182, 238), (208, 236)], YEL, 15, (4, 4), 1, step=16)


@pic(420, 640, 33)
def loupe(p):
    """The magnifying glass: a ring with a handle. What it shows stands behind it."""
    p.shape([(180, 398), (240, 398), (250, 610), (170, 610)], ORG, 21, (8, 7), 3); p.line([(176, 452), (244, 450)], 14, amp=1)
    p.line(ell(210, 210, 176), 56, True, 3); p.line(ell(210, 210, 176), 23, True, 2, YEL); p.line(ell(210, 210, 126, 126, 0, 196, 248, 8), 18, amp=1, col=WHITE)


@pic(300, 300, 34)
def lips(p):
    """Sign: no talking. A mouth with a zip."""
    p.shape(curve([(12, 146), (74, 74), (124, 60), (150, 78), (176, 60), (226, 74), (288, 146), (222, 224), (150, 242), (78, 224)]), RED, 19, (7, 6), 2); p.line([(34, 150), (268, 150)], 40, amp=1); p.line([(38, 150), (262, 150)], 17, amp=1, col='#C5CCD6')
    for x in range(56, 236, 26): p.line([(x, 132), (x, 168)], 8, amp=0)
    p.shape(box(222, 128, 36, 78), YEL, 13, (3, 3), 1.5, step=14)


@pic(300, 300, 35)
def rewind(p):
    for x in (18, 146): p.shape([(x, 150), (x + 128, 48), (x + 126, 252)], YEL, 20, (6, 6), 2)


@pic(300, 300, 36)
def surge(p):
    """Sign: a big wave."""
    p.shape(curve([(10, 262), (40, 160), (120, 70), (216, 62), (276, 122), (268, 170), (232, 134), (190, 140), (180, 196), (226, 244), (290, 262)], False) + [(290, 292), (10, 292)], SKY, 20, (7, 6), 2, step=20); p.line(curve([(70, 236), (90, 168), (140, 116)], False), 16, amp=1, col=WHITE)


@pic(1500, 1000, 37)
def sea(p):
    """The wave that rolls over the stage, to the right."""
    top = curve([(-60, 940), (90, 840), (240, 700), (390, 500), (560, 300), (760, 170), (960, 130), (1130, 180), (1230, 290), (1236, 380), (1150, 320), (1040, 316), (960, 390), (940, 520), (990, 670), (1120, 800), (1320, 890), (1560, 940)], False)
    p.shape(top + [(1560, 1100), (-60, 1100)], SKY, 27, (14, 14), 5)
    for a in (((300, 780), (440, 580), (620, 410), (800, 310)), ((520, 820), (640, 640), (780, 500)), ((790, 860), (850, 760), (880, 640))): p.line(curve(list(a), False), 24, amp=3, col=WHITE)
    for x, y, r in ((1228, 392, 44), (1170, 300, 50), (1064, 196, 62), (930, 146, 56), (790, 176, 48)): p.shape(ell(x, y, r, r * .86), WHITE, 17, (0, 0), 3)


@pic(620, 120, 38)
def surf(p):
    p.shape(curve([(14, 34), (120, 56), (330, 60), (520, 48), (608, 12), (580, 66), (420, 98), (190, 98), (60, 78)]), PINK, 17, (6, 5), 2); p.line(curve([(80, 66), (300, 80), (520, 64)], False), 9, amp=1, col=YEL)


@pic(900, 700, 39)
def board(p):
    for a, b in (((120, 520), (70, 690)), ((780, 520), (830, 690))): p.line([a, b], 44, amp=2); p.line([a, b], 18, amp=1, col=ORG)
    p.shape(box(24, 24, 852, 520), ORG, 22, (9, 8), 4); p.shape(box(74, 72, 752, 424), '#1F5C46', 18, (0, 0), 4, '#1F5C46'); p.shape(box(560, 520, 130, 38), WHITE, 13, (0, 0), 2, step=16)


@pic(420, 250, 40)
def cap(p):
    """The teacher's hat."""
    p.shape(curve([(108, 120), (116, 206), (210, 236), (304, 206), (312, 120)]), VIO, 18, (6, 6), 2); p.shape([(210, 14), (406, 92), (210, 172), (14, 92)], VIO, 20, (7, 6), 3); p.line(curve([(210, 92), (340, 108), (356, 176)], False), 17, amp=1); p.line(curve([(210, 92), (340, 108), (356, 176)], False), 7, amp=1, col=YEL); p.shape(box(338, 172, 38, 58), YEL, 13, (3, 3), 1.5, step=14)


@pic(460, 200, 41)
def mask(p):
    """The thief's mask: you can look through the eyes."""
    e = curve([(14, 74), (120, 28), (230, 54), (340, 28), (446, 74), (426, 156), (330, 186), (230, 140), (130, 186), (34, 156)]); holes = ''.join(p.path(ell(x, 100, 52, 44)[::-1], True, 1.5) for x in (128, 332))
    p.e.append(f'<path fill-rule="evenodd" d="{p.path(e, True, 2)}{holes}" fill="#000" stroke="#000" stroke-width="12"/>'); [p.line(ell(x, 100, 54, 46), 7, True, 1, WHITE) for x in (128, 332)]


@pic(2600, 620, 42)
def hedge(p):
    top = [(-60, 260), (60, 120), (190, 70), (330, 130), (420, 60), (600, 40), (720, 130), (840, 60), (1020, 30), (1160, 120), (1290, 50), (1470, 40), (1590, 130), (1720, 60), (1900, 36), (2030, 126), (2160, 60), (2330, 60), (2460, 140), (2570, 110), (2680, 240)]
    p.shape(curve(top, False) + [(2680, 760), (-60, 760)], GRN, 27, (12, 14), 7)
    for i in range(15): x, y = 90 + i * 178, 250 + (i * 137 % 230); p.line(curve([(x - 40, y + 10), (x, y - 24), (x + 40, y + 10)], False), 20, amp=2, col='#2F8F3C')
    for i, c in enumerate((RED, YEL, PINK, RED, YEL, PINK, RED)): p.shape(ell(200 + i * 372, 330 + (i * 97 % 170), 26), c, 13, (3, 3), 2, step=14)


# act it out: the pictures on Ding's card, and what the friends put on
@pic(400, 400, 43)
def flower(p):
    p.line([(200, 220), (204, 386)], 30, amp=2); p.line([(200, 220), (204, 386)], 12, amp=1, col=GRN); p.shape(curve([(206, 340), (252, 288), (316, 290), (270, 344)]), GRN, 15, (5, 4), 2, step=16)
    for i in range(6): a = math.radians(i * 60 + 30); p.shape(ell(200 + math.cos(a) * 82, 150 + math.sin(a) * 82, 52), PINK, 17, (6, 5), 2)
    p.shape(ell(200, 150, 56), YEL, 17, (5, 5), 2); p.fill(ell(180, 142, 9), BLACK, 1); p.fill(ell(220, 142, 9), BLACK, 1); p.line(curve([(178, 168), (200, 182), (222, 168)], False), 10, amp=1)


@pic(480, 300, 44)
def bug(p):
    for i, (x, y) in enumerate(((70, 200), (146, 168), (222, 200), (298, 168))):
        for d in (-18, 20): p.line([(x + d, y + 44), (x + d - 4, y + 84)], 15, amp=1)
        p.shape(ell(x, y, 58), (GRN, YEL)[i % 2], 17, (6, 5), 2)
    for a, b in (((376, 110), (352, 34)), ((408, 108), (440, 36))): p.line([a, b], 14, amp=2); p.shape(ell(b[0], b[1], 14), RED, 11, (2, 2), 1, step=12)
    p.shape(ell(390, 166, 70), RED, 18, (6, 5), 2)
    for x in (370, 416): p.shape(ell(x, 152, 20), WHITE, 10, (0, 0), 1, step=12); p.fill(ell(x + 4, 154, 8), BLACK, 1)
    p.line(curve([(364, 194), (392, 208), (422, 192)], False), 11, amp=1)


@pic(300, 760, 45)
def stem(p):
    p.line(curve([(150, 20), (140, 260), (158, 500), (150, 750)], False), 62, amp=3); p.line(curve([(150, 20), (140, 260), (158, 500), (150, 750)], False), 27, amp=2, col=GRN)
    p.shape(curve([(160, 560), (196, 440), (290, 400), (270, 520)]), GRN, 20, (6, 6), 3); p.shape(curve([(146, 640), (110, 530), (14, 500), (40, 610)]), GRN, 20, (6, 6), 3)


@pic(360, 270, 46)
def top_hat(p):
    p.shape(curve([(90, 30), (270, 26), (262, 120), (272, 206), (88, 206), (98, 120)]), BLUE, 20, (8, 7), 3); p.shape(box(94, 152, 174, 40), RED, 13, (0, 0), 2, RED); p.shape(ell(180, 216, 164, 34), BLUE, 20, (6, 6), 3)


@pic(260, 110, 47)
def carrot(p): p.shape(curve([(18, 26), (110, 30), (246, 66), (112, 88), (20, 90), (6, 58)]), ORG, 16, (6, 5), 2, step=18); [p.line([(x, 34), (x + 6, 56)], 9, amp=1) for x in (66, 118)]


@pic(320, 260, 48)
def feelers(p):
    for a in (((130, 250), (120, 140), (56, 60)), ((190, 250), (204, 140), (264, 58))): p.line(curve(list(a), False), 22, amp=2)
    for x, y in ((52, 48), (268, 46)): p.shape(ell(x, y, 32), RED, 17, (5, 4), 2, step=16)


@pic(420, 640, 49)
def flag(p):
    """The finish of the slow race."""
    p.line([(60, 40), (60, 626)], 40, amp=2); p.line([(60, 40), (60, 626)], 16, amp=1, col=YEL); w, h = 84, 74
    p.shape(box(66, 44, w * 4, h * 4), WHITE, 20, (0, 0), 3)
    for i in range(4):
        for j in range(4):
            if (i + j) % 2 == 0: p.fill(box(66 + i * w, 44 + j * h, w, h), BLACK, 1.5)


@pic(240, 220, 50)
def foot(p): p.shape(curve([(60, 14), (150, 10), (166, 96), (226, 134), (224, 190), (120, 204), (40, 196), (44, 100)]), '#A9E3AC', 20, (7, 6), 2, step=18); [p.line([(x, 168), (x + 2, 194)], 11, amp=1) for x in (150, 186)]


if __name__ == '__main__':
    D.OUT.mkdir(parents=True, exist_ok=True)
    for k in (sys.argv[1:] or D.DRAW): print(k, D.DRAW[k]())

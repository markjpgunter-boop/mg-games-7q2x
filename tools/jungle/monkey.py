"""The monkey's head (after Mark's own naughty monkey) and the first poses of the sample."""
from ink import *

MK = ORG

def foot(p, x, y, rot=0, flip=False, k=1):
    """A foot: the ankle at (x, y), the toes to the right (flip: to the left)."""
    with p.at(x, y, rot, k, flip): return p.shape(tube([(-12, 0), (30, 14), (84, 10)], [44, 52, 50], soften=4))

def toes(p, x, y, rot=0, flip=False, k=1):
    with p.at(x, y, rot, k, flip):
        for a in (-1, 15): p.line([(84, a), (101, a - 1)], 11, False)

def head(p, look=(1, .1), mouth='grin', look2=None):
    for s, x, y in ((-1, -166, -10), (1, 168, -24)):
        p.part(ell(x, y, 47, 60, 8 * s), col=MK)
        q = lambda a, b: (x + s * a, y + b)
        p.line([q(-16, -14), q(4, -27), q(18, -6)], 15); p.line([q(-14, 26), q(2, 10), q(-8, -2)], 15)
    skull = curve([(-122, 84), (-150, 4), (-132, -82), (-72, -140), (12, -154), (94, -130), (142, -66), (148, 14), (110, 90), (0, 120)])
    mask = curve([(24, -74), (66, -108), (124, -94), (150, -38), (138, 16), (172, 60), (172, 118), (116, 164), (22, 176), (-68, 156), (-108, 106), (-100, 54), (-76, 28), (-112, -20), (-108, -80), (-58, -112), (-6, -102)])
    hair = curve([(-60, -134), (-28, -176), (6, -200), (12, -180), (2, -164), (38, -190), (58, -180), (36, -150), (22, -128), (-20, -118)])
    p.part(skull, mask, hair, col=MK)
    p.over.append(p._stroke([p.pt(q) for q in mask], True, p.lw * .95))
    p.eye(-38, -40, 45, 49, look, .5); p.eye(78, -48, 38, 41, look2 or look, .5)
    p.blot(ell(32, 32, 16, 10, 38)); p.blot(ell(66, 27, 15, 10, -42))
    if mouth == 'grin':
        p.blot(curve([(-64, 70), (-20, 92), (30, 100), (74, 94), (58, 132), (20, 152), (-24, 142), (-52, 108)])); p.line([(-64, 70), (-10, 96), (50, 100), (122, 68)], 18); p.line([(-84, 78), (-66, 62), (-48, 60)], 16)
        p.blot(curve([(-20, 130), (4, 118), (32, 126), (24, 142), (-4, 146)]), col=RED)
    elif mouth == 'shout':
        p.blot(curve([(-72, 62), (-10, 76), (60, 74), (122, 54), (116, 112), (66, 158), (6, 162), (-46, 134)])); p.blot(curve([(-26, 142), (20, 122), (72, 134), (42, 154), (4, 157)]), col=RED)
        p.blot(curve([(-54, 74), (-10, 84), (60, 83), (106, 68), (100, 84), (54, 97), (-8, 97), (-46, 88)]), col=WHITE)
    elif mouth == 'smile':
        p.line([(-62, 74), (-10, 104), (50, 106), (112, 76)], 18); p.line([(-80, 82), (-64, 66), (-48, 64)], 16)
    elif mouth == 'whistle':
        p.blot(ell(74, 100, 20, 24)); p.line([(98, 74), (110, 80)], 13, False)

def tail(p, pts, w=37): p.part(tube(pts, w), col=MK)

def standing():
    p = Ink(900, 1000, 3)
    tail(p, [(390, 770), (290, 806), (190, 760), (160, 660), (200, 570), (180, 470), (100, 440), (60, 510), (110, 556)])
    p.part(limb(p, [(550, 560), (668, 546), (742, 450), (748, 330)], [52, 48, 44, 40], -1, 1.05, bend=6), col=MK, join=[(560, 556, 30)])
    body = curve([(376, 520), (350, 620), (346, 720), (390, 800), (470, 822), (552, 800), (590, 716), (576, 610), (552, 520), (460, 500)])
    legL, legR = tube([(410, 760), (366, 846), (394, 926)], [62, 48, 46]), tube([(524, 760), (572, 842), (540, 926)], [62, 48, 46])
    p.part(body, legL, legR, foot(p, 394, 934, 0, True), foot(p, 540, 934), col=MK); toes(p, 394, 934, 0, True); toes(p, 540, 934)
    p.part(limb(p, [(392, 556), (286, 606), (256, 700), (352, 752)], [52, 48, 44, 40], -1, .8, 'fist'), col=MK, join=[(398, 552, 34)])
    p.line([(448, 716), (464, 728), (484, 716)], 13)
    with p.at(458, 330): head(p)
    return p


def dust(p, x, y, k=1, col='#E9DDC4'):
    """A little cloud of dust behind somebody who runs."""
    for a, b, r in ((0, 0, 34), (46, -22, 26), (40, 22, 20)): p.part(ell(x + a * k, y + b * k, r * k, r * .86 * k), col=None, lw=p.lw * .7)

def speed(p, lines, lw=15):
    for x, y, w in lines: p.line([(x, y), (x + w, y - 3)], lw, False)

def running():
    p = Ink(1000, 1000, 5)
    tail(p, [(400, 690), (300, 730), (214, 690), (206, 590), (246, 500), (214, 410), (130, 396), (100, 470), (150, 506)])
    p.part(limb(p, [(560, 520), (640, 430), (690, 330), (700, 216)], [52, 47, 43, 40], -1, 1.1), col=MK, join=[(556, 524, 30)])
    with p.at(478, 610, 8):
        body = p.shape(curve([(-92, -100), (-104, 0), (-88, 96), (-10, 128), (78, 100), (100, 0), (84, -100), (0, -124)]))
    back = tube([(420, 690), (392, 770), (300, 800), (212, 780)], [66, 54, 48, 44]); front = tube([(530, 690), (640, 706), (716, 784), (760, 858)], [66, 54, 48, 44])
    p.part(body, back, front, foot(p, 206, 776, 116, False), foot(p, 762, 862, -34), col=MK); toes(p, 206, 776, 116); toes(p, 762, 862, -34)
    with p.at(520, 356, 5): head(p, mouth='shout', look=(-.9, .1))
    p.part(limb(p, [(408, 540), (350, 440), (312, 330), (300, 214)], [54, 47, 43, 40], 1, 1.1), col=MK, join=[(420, 552, 44)])
    speed(p, [(20, 560, 90), (-30, 650, 120), (10, 880, 80)])
    return p

def toilet(p, x, y):
    """What is behind the monkey: the tank. x, y = the middle of the seat."""
    p.part(curve([(x - 186, y - 296), (x - 178, y - 70), (x - 120, y - 40), (x + 120, y - 40), (x + 178, y - 70), (x + 188, y - 296)], False, 6), col=SKY)
    p.part([(x - 212, y - 336), (x - 212, y - 286), (x + 214, y - 286), (x + 212, y - 336)], col=SKY)

def loo():
    p = Ink(1000, 1000, 8)
    x, y = 440, 690
    # the tail holds the toilet roll
    toilet(p, x, y)
    tail(p, [(x + 60, y - 30), (x + 210, y + 20), (x + 300, y - 40), (x + 300, y - 150), (x + 350, y - 214), (x + 410, y - 190)])
    roll = (x + 372, y - 176)
    # bowl and seat
    p.part(curve([(x - 160, y + 20), (x - 128, y + 120), (x - 70, y + 180), (x - 96, y + 252), (x + 96, y + 252), (x + 72, y + 180), (x + 130, y + 120), (x + 160, y + 20), (x, y - 6)]), col=SKY)
    p.part(ell(x, y, 196, 50), col=WHITE)
    body = curve([(x - 86, y - 220), (x - 108, y - 110), (x - 110, y - 20), (x - 40, y + 18), (x + 40, y + 18), (x + 112, y - 20), (x + 106, y - 110), (x + 86, y - 220), (x, y - 244)])
    p.part(body, col=MK)
    for s in (-1, 1):
        leg = tube([(x + s * 62, y - 30), (x + s * 150, y - 6), (x + s * 168, y + 90), (x + s * 160, y + 170)], [72, 62, 50, 46])
        p.part(leg, foot(p, x + s * 160, y + 176, s * 10, s < 0, .95), col=MK, join=[(x + s * 62, y - 30, 44)]); toes(p, x + s * 160, y + 176, s * 10, s < 0, .95)
    with p.at(x + 8, y - 392): head(p, mouth='whistle', look=(1, .15))
    for s in (-1, 1): p.part(tube([(x + s * 74, y - 200), (x + s * 176, y - 240), (x + s * 220, y - 140)], [56, 50, 44]), col=MK, join=[(x + s * 70, y - 196, 34)])
    # the newspaper
    a = [(x - 200, y - 210), (x - 98, y - 192), (x, y - 210), (x + 4, y - 34), (x - 96, y - 14), (x - 204, y - 32)]; b = [(x, y - 210), (x + 100, y - 194), (x + 204, y - 212), (x + 208, y - 34), (x + 100, y - 14), (x + 4, y - 34)]
    p.part(a, col=WHITE); p.part(b, col=WHITE)
    for i in range(4): yy = y - 160 + i * 34; p.line([(x - 166, yy - 6), (x - 98, yy + 6), (x - 34, yy - 4)], 10)
    with p.at(x + 104, y - 118, -14, .44): p.part(curve([(-120, -56), (-78, 16), (0, 44), (84, 14), (126, -50), (150, -44), (134, 48), (70, 112), (-12, 126), (-96, 80), (-142, -40)]), col=YEL, lw=14, slip=(6, 5))
    for s in (-1, 1):                                                     # the fists hold it from outside
        with p.at(x + s * 212, y - 150, s * 12, .86, s < 0): p.part(curve([(-34, -8), (-28, -42), (2, -54), (32, -42), (40, -6), (32, 32), (2, 44), (-28, 32)]), col=MK); p.line([(-30, -16), (-6, -14)], 11, False); p.line([(-32, 6), (-6, 6)], 11, False)
    # the roll and its paper
    rx, ry = roll
    p.part(tube([(rx + 36, ry + 10), (rx + 40, ry + 120), (rx + 16, ry + 220), (rx + 50, ry + 330), (rx - 10, ry + 400), (rx - 90, ry + 404)], 64, soften=10), col=WHITE)
    p.part(ell(rx, ry, 74, 66), col=WHITE); p.part(ell(rx, ry, 24, 22), col=ORG, lw=16)
    for a, b, c, d in ((rx + 12, ry + 138, rx + 66, ry + 134), (rx - 14, ry + 238, rx + 44, ry + 226), (rx + 22, ry + 330, rx + 76, ry + 342)): p.line([(a, b), (c, d)], 8, False)
    return p

def banana(p):
    p.part(curve([(-96, -46), (-70, 16), (0, 52), (72, 30), (108, -34), (124, -30), (112, 44), (62, 96), (-12, 108), (-84, 66), (-116, -34)]), col=YEL, lw=15, slip=(9, 7))

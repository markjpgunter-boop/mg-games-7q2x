"""The zookeeper's head, hat, moustache, net and clothes. His poses in the game: man.py."""
from ink import *
from monkey import speed

SUIT, HATC, BAND, STACHE, NOSE, BOOT = '#FFC580', '#FFC580', RED, ORG, ROSE, BROWN
THIN = dict(lw=16, slip=(8, 6))

def hat(p):
    """His helmet: 0,0 = the middle of the brim."""
    p.part(curve([(-122, 6), (-124, -70), (-84, -138), (4, -164), (88, -134), (126, -66), (122, 6)]), ell(4, -166, 22, 17), col=HATC)
    p.part(curve([(-126, -76), (-62, -60), (0, -58), (64, -60), (127, -76), (124, 8), (0, 14), (-124, 8)]), col=BAND, lw=16)
    p.part(curve([(-206, 30), (-140, -8), (-60, -24), (0, -27), (62, -24), (142, -8), (210, 26), (150, 44), (70, 28), (0, 25), (-70, 28), (-150, 48)]), col=HATC)

def moustache(p, up=0, wind=0):
    """up = the ends go up (happy) or down (sad); wind = blown to the left."""
    if wind:
        p.part(curve([(40, -18), (-50, -40), (-150, -44), (-262, -96), (-236, -32), (-286, -6), (-170, 40), (-60, 48), (36, 40), (66, 8)]), col=STACHE)
        p.line([(-80, 4), (-150, -4), (-206, -22)], 14); return
    L = curve([(6, -24), (-60, -40), (-120, -14), (-160, -26 - up), (-166, -74 - up * 1.3), (-208, -44 - up), (-200, 18 - up * .5), (-142, 54), (-62, 50), (2, 24)])
    p.part(L, [(-x + 8, y - 6) for x, y in L], col=STACHE)
    p.line([(-70, 4), (-110, 18), (-142, 6)], 13); p.line([(78, 0), (118, 12), (150, 0)], 13)

def droop(p):
    """The moustache when everything has gone wrong."""
    L = curve([(4, -22), (-52, -36), (-116, -10), (-152, 60), (-164, 134), (-140, 150), (-110, 92), (-60, 52), (2, 26)])
    p.part(L, [(-x + 8, y - 6) for x, y in L], col=STACHE); p.line([(-60, 2), (-100, 26), (-122, 74)], 13); p.line([(70, -4), (110, 20), (132, 66)], 13)

def face(p, look=(.8, .1), mouth='proud', hatted=True, up=0, wind=0, lid=None, pup=.46, stache=True):
    """His head: 0,0 = between his eyes."""
    p.part(curve([(-96, -70), (-104, 30), (-92, 130), (-50, 200), (0, 214), (54, 198), (96, 130), (106, 30), (98, -70), (56, -118), (0, -130), (-54, -118)]), col=WHITE)
    if not hatted: p.line([(6, -128), (-10, -174), (28, -204), (54, -172), (28, -152)], 15)
    if mouth == 'proud': p.line([(-34, 170), (2, 180), (38, 166)], 17)
    elif mouth == 'shout': p.blot(curve([(-52, 128), (56, 128), (56, 176), (4, 200), (-50, 178)])); p.blot(curve([(-28, 180), (4, 164), (36, 178), (4, 192)]), col=RED)
    elif mouth == 'worry': p.line([(-40, 172), (-20, 158), (2, 172), (24, 158), (44, 172)], 16)
    elif mouth == 'big': p.blot(curve([(-60, 120), (62, 120), (72, 176), (40, 222), (-34, 226), (-70, 180)])); p.blot(curve([(-36, 204), (2, 176), (44, 200), (4, 218)]), col=RED)
    if hatted:
        with p.at(4, -80, hatted if hatted is not True else 3): hat(p)
    if stache:
        with p.at(4, 112): moustache(p, up, wind)
    p.eye(-46, -32, 51, 56, look, pup, lid=lid); p.eye(50, -40, 46, 51, look, pup, lid=lid)
    p.part(curve([(-34, 40), (-24, 2), (14, -4), (42, 32), (54, 78), (14, 108), (-36, 88)]), col=NOSE, slip=(12, 9))

def boot(p, x, y, rot=0, flip=False, k=1):
    """The ankle at (x, y), the toes to the right."""
    with p.at(x, y, rot, k, flip):
        p.part(curve([(-40, -30), (36, -32), (42, 10), (98, 22), (124, 56), (110, 76), (-40, 78), (-48, 30)]), col=BOOT); p.line([(-40, 52), (114, 54)], 13, False)

def leg(p, pts, w=46): p.part(tube(pts, w), col=WHITE)

def net(p, x, y, rot, L=560, sway=0, k=1):
    """The net: the end of the stick at (x, y), pointing up when rot = 0."""
    with p.at(x, y, rot, k):
        p.part(tube([(0, 0), (0, -L)], 38), col=BROWN, **THIN)
        cy = -L - 84
        B = p.shape(curve([(-112, cy - 8), (-84 + sway * .3, cy + 74), (-34 + sway * .8, cy + 160), (18 + sway, cy + 206), (64 + sway * .8, cy + 152), (98 + sway * .3, cy + 68), (112, cy - 8), (0, cy - 70)])); p.part(B, col=WHITE)
        for i in range(-6, 8):
            a = i * 46
            for s in (1, -1):
                l = LineString([p.pt((a - s * 150, cy - 110)), p.pt((a + s * 150 + sway, cy + 240))]).intersection(B.buffer(-9))
                for g in (l.geoms if hasattr(l, 'geoms') else [l]):
                    if g.length > 14: p.over.append(p._stroke(list(g.coords), False, 7, '#8B90A0', 1))
        R = [p.pt(q) for q in ell(0, cy, 116, 84)]; p.over.append(p._stroke(R, True, 40)); p.over.append(p._stroke(R, True, 13, BROWN, 0))

def key(p, x, y, rot=0, k=1):
    with p.at(x, y, rot, k):
        p.part(tube([(0, 40), (0, 172)], 40, soften=0), [(6, 104), (64, 104), (64, 134), (6, 134)], [(6, 146), (54, 146), (54, 176), (6, 176)], ell(0, 0, 52, 50), col=YEL, **THIN); p.part(ell(0, 0, 19, 18), col=WHITE, lw=15)

def torso(p, cx, y, thighs=None):
    """Shirt, belt and shorts; y = his shoulders. 340 high. thighs = [points on the page] for legs that don't hang straight down."""
    shirt = curve([(cx - 74, y + 4), (cx - 98, y + 110), (cx - 100, y + 200)], False)
    if thighs:
        S = p.shape(shirt + [(cx - 112, y + 262), (cx - 60, y + 306), (cx + 60, y + 306), (cx + 114, y + 258)] + curve([(cx + 102, y + 200), (cx + 100, y + 110), (cx + 78, y + 2)], False) + [(cx, y - 16)])
        old, p.m = p.m, (1, 0, 0, 1, 0, 0); T = [p.shape(tube(t, [128, 122], soften=0)).difference(p.shape(cut)) for t, cut in thighs]; p.part(S, *T, col=SUIT); p.m = old
    else:
        p.part(shirt + [(cx - 134, y + 336), (cx - 20, y + 350), (cx + 2, y + 272), (cx + 22, y + 350), (cx + 138, y + 332)] + curve([(cx + 102, y + 200), (cx + 100, y + 110), (cx + 78, y + 2)], False) + [(cx, y - 16)], col=SUIT)
    p.part([(cx - 104, y + 182), (cx + 104, y + 180), (cx + 108, y + 226), (cx - 108, y + 228)], col=BLACK, base=BLACK, lw=14); p.part([(cx - 30, y + 176), (cx + 34, y + 176), (cx + 34, y + 232), (cx - 30, y + 232)], col=WHITE, lw=15)
    p.line([(cx + 2, y + 40), (cx + 6, y + 110), (cx + 2, y + 170)], 14); p.blot(ell(cx + 32, y + 90, 9, 9)); p.blot(ell(cx + 32, y + 140, 9, 9))

def thigh(a, b):
    """From the hip a towards the knee b: the leg of the shorts, cut off straight. Returns the tube and what is cut away."""
    d = math.dist(a, b); u = ((b[0] - a[0]) / d, (b[1] - a[1]) / d); e = (a[0] + u[0] * d, a[1] + u[1] * d); n = (-u[1], u[0]); q = lambda s, t: (e[0] + n[0] * s + u[0] * t, e[1] + n[1] * s + u[1] * t)
    return [a, (a[0] + u[0] * (d + 60), a[1] + u[1] * (d + 60))], [q(-140, 0), q(140, 0), q(140, 260), q(-140, 260)]

def scarf(p, cx, y): p.part([(cx - 78, y - 6), (cx + 82, y - 8), (cx + 20, y + 74), (cx - 12, y + 76)], col=RED, lw=17)

def standing():
    p = Ink(1000, 1240, 31); cx, y = 540, 640
    for s in (-1, 1):
        leg(p, [(cx + s * 66, 960), (cx + s * 58, 1050), (cx + s * 68, 1130)]); p.line([(cx + s * 60 - 12, 1034), (cx + s * 60 + 2, 1046), (cx + s * 60 + 14, 1032)], 12)
        boot(p, cx + s * 70, 1146, 0, s < 0)
    # the arm on his hip
    p.part(tube([(cx + 100, 712), (cx + 226, 770), (cx + 122, 856)], [44, 42, 42]), col=WHITE); p.part(tube([(cx + 74, 672), (cx + 164, 730)], [78, 74]), col=SUIT, join=[(cx + 56, 660, 36)])
    torso(p, cx, y)
    key(p, cx + 150, 880, -10, .8)
    net(p, cx - 330, 1216, -2, 760)
    p.part(tube([(cx - 110, 712), (cx - 214, 800), (cx - 310, 756)], [44, 42, 42]), col=WHITE); fist(p, cx - 334, 742, -4)
    p.part(tube([(cx - 70, 672), (cx - 152, 748)], [78, 74]), col=SUIT, join=[(cx - 52, 658, 38)])
    scarf(p, cx, y + 6)
    with p.at(cx, 420): face(p, up=16)
    return p

def fist(p, x, y, rot=0, k=1):
    """A hand closed round a stick."""
    with p.at(x, y, rot, k):
        p.part(curve([(-40, -6), (-36, -36), (0, -44), (38, -36), (44, -4), (36, 32), (0, 42), (-36, 32)]), col=WHITE)
        for a in (-14, 10): p.line([(4, a), (32, a - 2)], 11, False)

def running():
    p = Ink(1300, 1200, 32); hip = (572, 838)
    leg(p, [hip, (478, 960), (340, 936)]); boot(p, 318, 928, 82)                                  # the back leg
    leg(p, [hip, (748, 896), (878, 984)]); boot(p, 898, 996, -38)                                 # the front leg
    with p.at(640, 540, 12): torso(p, 0, 0, [thigh((556, 826), (502, 916)), thigh((596, 820), (716, 878))])
    key(p, 452, 780, 70, .8)
    p.part(tube([(740, 620), (846, 652), (892, 580)], [44, 42, 42]), col=WHITE); p.part(tube([(712, 580), (806, 632)], [78, 74]), col=SUIT, join=[(690, 574, 38)])
    net(p, 800, 716, 27, 486, -46)
    fist(p, 886, 552, 27)
    p.part(tube([(622, 650), (720, 748), (822, 680)], [44, 42, 42]), col=WHITE); fist(p, 830, 662, 27)
    p.part(tube([(590, 590), (650, 690)], [80, 76]), col=SUIT, join=[(584, 574, 42)])
    with p.at(640, 540, 12): scarf(p, 0, 6)
    with p.at(690, 330, 7): face(p, look=(1, 0), mouth='shout', hatted=False, wind=1)
    with p.at(456, 96, -26): hat(p)
    speed(p, [(130, 420, 110), (90, 520, 130), (160, 640, 90)], 17)
    for a, b, c, d in ((590, 160, 620, 188), (548, 196, 574, 226)): p.line([(a, b), (c, d)], 14, False)
    return p

def skin(p, x, y, rot=0, k=1):
    """A banana skin."""
    with p.at(x, y, rot, k):
        p.part(tube([(0, -20), (-70, 26), (-130, 20)], [50, 48, 26]), tube([(0, -20), (74, 30), (134, 14)], [50, 48, 26]), tube([(0, -30), (6, 40), (-10, 92)], [54, 50, 28]), tube([(0, -10), (2, -70), (14, -104)], [66, 44, 26]), col=YEL)
        p.line([(-6, -60), (-30, -14), (-70, 4)], 13); p.line([(12, -60), (34, -12), (74, 4)], 13); p.blot(ell(15, -108, 13, 9))

def slip():
    p = Ink(1300, 1160, 33); ox, oy, r = 520, 560, -50; h1, h2 = (764, 764), (742, 800)
    leg(p, [h1, (930, 650), (1026, 480)]); boot(p, 1036, 458, -154)
    p.part(limb(p, [(600, 560), (690, 470), (676, 340)], [44, 42, 42], 1, 1.1), col=WHITE); p.part(tube([(560, 570), (650, 516)], [80, 74]), col=SUIT, join=[(545, 575, 40)])
    leg(p, [h2, (950, 800), (1106, 706)]); boot(p, 1126, 692, -126)
    with p.at(ox, oy, r): torso(p, 0, 0, [thigh((752, 756), (872, 688)), thigh((736, 790), (884, 796))])
    p.part(limb(p, [(452, 660), (400, 790), (280, 846)], [44, 42, 42], -1, 1.1), col=WHITE); p.part(tube([(490, 610), (432, 716)], [80, 74]), col=SUIT, join=[(500, 596, 42)])
    with p.at(ox, oy, r): scarf(p, 0, 6)
    with p.at(352, 380, -30): face(p, look=(.9, .1), mouth='big', hatted=False, up=46, pup=.3)
    with p.at(176, 96, -40): hat(p)
    skin(p, 1010, 976, 12, 1.05)
    for a in ([(850, 946), (820, 916), (806, 876)], [(1180, 946), (1206, 906), (1212, 862)]): p.line(a, 16)
    for a, b, c, d in ((290, 176, 320, 202), (324, 130, 360, 146)): p.line([(a, b), (c, d)], 14, False)
    return p

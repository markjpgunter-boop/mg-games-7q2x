"""The twelve things that the animals leave behind, and what else the accidents need. Each one: (0, 0) = its middle, except where it says so."""
from ink import *


def bamboo(p, x, y, rot=0, k=1, L=250):
    with p.at(x, y, rot, k):
        p.part(tube([(0, L * .5 / 1), (0, -L * .5)], 34, soften=0), col='#5BC763', lw=16, slip=(8, 5)); n = max(2, round(L / 110))
        for i in range(1, n): a = -L * .5 + L * i / n; p.line([(-17, a), (17, a - 3)], 12, False)
        for s, a in ((1, -.34), (-1, -.12), (1, .06)) if L < 400 else ((1, -.42), (-1, -.3)):
            with p.at(s * 14, L * a, s * 58): p.part(curve([(-13, 0), (-15, -34), (0, -84), (15, -34), (13, 0)]), col='#A9E3AC', lw=13)


def skin(p, x=0, y=0, rot=0, k=1):
    with p.at(x, y, rot, k):
        p.part(tube([(0, -20), (-70, 26), (-130, 20)], [50, 48, 26]), tube([(0, -20), (74, 30), (134, 14)], [50, 48, 26]), tube([(0, -30), (6, 40), (-10, 92)], [54, 50, 28]), tube([(0, -10), (2, -70), (14, -104)], [66, 44, 26]), col=YEL)
        p.line([(-6, -60), (-30, -14), (-70, 4)], 13); p.line([(12, -60), (34, -12), (74, 4)], 13); p.blot(ell(15, -108, 13, 9))


def twig(p, x=0, y=0, rot=0, k=1):
    with p.at(x, y, rot, k):
        p.part(tube([(0, 130), (10, 30), (-6, -60)], [26, 22, 18]), tube([(6, 40), (56, -10)], [18, 14]), col=BROWN, lw=15)
        for a, b, r, z in ((-6, -56, 0, 1.15), (-4, -20, -58, 1), (60, -14, 40, 1), (2, 12, -76, .8), (36, 14, 84, .8)):
            with p.at(a, b, r, z): p.part(curve([(-8, 4), (-34, -40), (0, -104), (34, -40), (8, 4)]), col=GRN, lw=15); p.line([(0, -8), (0, -66)], 8, False)


def crown(p, x=0, y=0, rot=0, k=1):
    with p.at(x, y, rot, k):
        p.part([(-104, 58), (-122, -52), (-62, 0), (0, -86), (60, -4), (122, -54), (104, 58)], ell(-122, -58, 15), ell(0, -92, 16), ell(122, -60, 15), col=YEL); p.line([(-104, 34), (104, 34)], 13)
        for a, c in ((-54, RED), (0, BLUE), (54, RED)): p.part(ell(a, 10, 13, 15), col=c, lw=9, slip=(3, 2))


def puddle(p, x=0, y=0, k=1):
    with p.at(x, y, 0, k):
        p.part(curve([(-150, 6), (-110, -34), (-30, -30), (40, -46), (124, -28), (156, 10), (104, 44), (20, 36), (-60, 50), (-130, 36)]), col=SKY); p.line([(-80, -4), (-30, -12), (10, -8)], 11); p.line([(40, 12), (80, 8)], 11, False)
        for a, b, q in ((-70, -78, 1.5), (0, -100, 1.9), (74, -80, 1.4)): p.part(curve([(a, b - 24 * q), (a + 13 * q, b + 4 * q), (a, b + 16 * q), (a - 13 * q, b + 4 * q)]), col=SKY, lw=12, slip=(6, 4))


def pot(p, x=0, y=0, rot=0, k=1, empty=False):
    with p.at(x, y, rot, k):
        p.part(curve([(-84, -66), (-116, 0), (-104, 74), (-58, 104), (58, 104), (104, 74), (116, 0), (84, -66)]), col=BROWN); p.part(ell(0, -70, 92, 26), col=BROWN)
        if not empty: p.part(curve([(-74, -74), (0, -100), (76, -74), (80, -40), (64, -10), (44, -44), (26, 14), (4, -40), (-20, -20), (-44, -46), (-66, -20), (-84, -48)]), col=YEL, lw=16)
        p.part(curve([(-48, 10), (48, 6), (52, 62), (-50, 64)], n=5), col=WHITE, lw=14)
        with p.at(0, 36, rot * -1 if rot else 0): p.part(ell(0, 0, 18, 13), col=YEL, lw=9); p.line([(-6, -10), (-6, 10)], 7, False); p.line([(6, -10), (6, 10)], 7, False)


def coconut(p, x=0, y=0, rot=0, k=1, half=False):
    with p.at(x, y, rot, k):
        if half:
            p.part(curve([(-96, -20), (96, -30), (90, 36), (46, 84), (-36, 88), (-86, 44)]), col=BROWN); p.part(ell(0, -24, 96, 34), col=WHITE); p.part(ell(4, -20, 58, 18), col='#CFE4FF', lw=12); p.line([(-50, 40), (-34, 56)], 10, False); p.line([(20, 46), (36, 60)], 10, False)
        else:
            p.part(ell(0, 0, 84, 80), col=BROWN)
            for a, b in ((-20, -26), (16, -30), (0, 4)): p.blot(ell(a, b, 10, 12))
            for a in ((-60, 20, -44, 36), (44, 30, 58, 14), (-10, 52, 10, 54)): p.line([a[:2], a[2:]], 10, False)


def print_(p, x=0, y=0, rot=0, k=1, col=BLACK):
    """An elephant's giant footprint."""
    with p.at(x, y, rot, k):
        p.part(curve([(-120, 40), (-124, -40), (-70, -90), (0, -100), (74, -90), (124, -36), (118, 46), (60, 96), (-60, 96)]), col='#D8B48A'); p.part(curve([(-86, 40), (-90, -24), (-46, -56), (0, -62), (50, -56), (90, -20), (84, 44), (40, 68), (-42, 68)]), col='#B98A5A', lw=12, slip=(5, 4))
        for a, b, r in ((-78, -110, -28), (-28, -130, -8), (30, -130, 10), (82, -106, 32)): p.part(ell(a, b, 26, 20, r), col='#D8B48A', lw=15)


def paw(p, x=0, y=0, rot=0, k=1):
    """A striped paw print."""
    with p.at(x, y, rot, k):
        S = [ell(0, 40, 84, 66), ell(-84, -28, 32, 40, -20), ell(-32, -76, 32, 42, -6), ell(34, -76, 32, 42, 6), ell(86, -26, 32, 40, 20)]
        for i, s in enumerate(S): p.part(s, col=ORG, marks=[([[(q, -140), (q + 18, -140), (q + 6, 140), (q - 12, 140)] for q in range(-110, 130, 46)], BLACK)] if i == 0 else [([[(q, -140), (q + 13, -140), (q + 9, 60), (q - 4, 60)] for q in range(-116, 130, 32)], BLACK)])


def carrot(p, x=0, y=0, rot=0, k=1):
    with p.at(x, y, rot, k):
        for r in (-32, 0, 30):
            with p.at(0, -58, r): p.part(curve([(-12, 10), (-26, -50), (0, -112), (26, -50), (12, 10)]), col=GRN, lw=15)
        p.part([(-58, -50), (-40, -70), (0, -78), (44, -70), (60, -48), (46, 40), (26, 28), (14, 62), (-4, 38), (-22, 70), (-34, 30), (-50, 26)], col=ORG)
        for a in ((-54, -20, -26, -16), (54, -6, 28, -2), (-44, 8, -24, 10)): p.line([a[:2], a[2:]], 11, False)


def zebra_tail(p, x=0, y=0, rot=0, k=1):
    from rig import bands
    with p.at(x, y, rot, k):
        P = [(-120, 40), (-60, -40), (20, -30), (70, 30)]; w = 46; p.part(tube(P, w), col='#DCE4FF', marks=[(bands(P, w, (.16, .34, .52, .7, .86), 17), BLACK)]); 
        with p.at(70, 30, 132): p.part(curve([(-22, 10), (-44, -34), (-20, -80), (0, -112), (24, -78), (46, -34), (22, 10)]), col='#4B4F66', lw=17)


def teeth(p, x=0, y=0, rot=0, k=1, open_=.5):
    """An alligator's false teeth: they snap by themselves."""
    with p.at(x, y, rot, k):
        def half(s, a):
            with p.at(-110, 0, -s * a, 1):
                g = [(0, -s * 4), (30, -s * 58), (120, -s * 74), (214, -s * 56), (240, -s * 10)]; p.part(curve([(-10, 0), (0, -s * 40), (50, -s * 72), (130, -s * 78), (214, -s * 62), (246, -s * 14), (236, 0), (120, -s * 6)]), col=PINK)
                for i in range(6): q = 30 + i * 37; p.part([(q - 18, -s * 14), (q + 18, -s * 14), (q + 1, s * 34)], col=WHITE, lw=12)
        half(-1, 34 * open_); half(1, 34 * open_)


THINGS = {'giraffe': twig, 'tiger': paw, 'lion': crown, 'hippo': puddle, 'monkey': skin, 'panda': lambda p: (bamboo(p, 0, 0, 62, 1.0, 330), p.blot(ell(152, -88, 1, 1))), 'alligator': lambda p: teeth(p, 0, 0, 0, 1, .6), 'zebra': zebra_tail,
          'gorilla': lambda p: (coconut(p, -70, 6, -16, 1, True), coconut(p, 92, 20, 24, .86, True)), 'elephant': print_, 'bear': pot, 'rabbit': lambda p: carrot(p, 0, 0, 24, 1.1)}


def big_foot(p):
    """The elephant's foot that comes from above: 0,0 = its sole."""
    p.part([(-190, -1100), (190, -1100), (200, -150), (236, -40), (210, 0), (-210, 0), (-236, -40), (-200, -150)], col='#8DB4FF')
    for a in (-138, -46, 46, 138): p.part(curve([(a - 38, 0), (a - 34, -56), (a + 34, -56), (a + 38, 0)]), col=WHITE, lw=17)
    p.line([(-150, -190), (-40, -170), (70, -186)], 14)


def tiger_arm(p):
    """The tiger's paw that comes out of the card: it reaches to the left, 0,0 = the end of the paw."""
    from rig import bands
    P = [(3600, 60), (2400, 20), (1200, 50), (90, 0)]; w = 130; p.part(tube(P, [190, 170, 150, 120]), ell(60, 0, 92, 88), col='#FF9A2E', marks=[(bands(P, 160, [i / 30 for i in range(1, 29)], 40), BLACK)])
    for b in (-34, 4, 42): p.line([(-26, b), (24, b)], 14, False)


def kick(p, t):
    """The zebra's back legs come out of the card: 0,0 = where they hit."""
    from rig import bands
    for dy in (-70, 60):
        P = [(3600, 40 + dy * .4), (1500, dy), (700, -20 + dy * .8 + (70 if not t else 0)), (60, dy)]; w = 86; p.part(tube(P, [150, 130, 100, 78]), col='#DCE4FF', marks=[(bands(P, 116, [i / 26 for i in range(1, 25)], 30), BLACK)])
        with p.at(34, dy, -90): p.part([(-52, 20), (52, 20), (66, -56), (-66, -56)], col='#4B4F66', lw=18)

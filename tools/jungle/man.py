"""The zookeeper in every pose, and his twelve accidents. (0, 0) = the middle of his shoulders, his eyes are 220 higher, the ground is 584 lower.
POSES = name: function(p) that draws him; the ground under his feet is at y = 584 (or where the function says)."""
from keeper import *
from rig import ik, bands
import things as T

G = 584


def arm(p, s, to, bend=1, kind='open', side=None, rot=None, hk=1.05):
    """s = -1 (left) or 1, to = the wrist."""
    a = (s * 84, 44); el, e = ik(a, to, 122, 116, bend); ha = turn([a, el, e]) if rot is None else rot
    p.part(tube([a, el, e], [44, 42, 42]), hand(p, e[0], e[1], ha, -s if side is None else side, hk, kind), col=WHITE)
    if kind == 'fist':
        with p.at(e[0], e[1], ha, hk): p.line([(-10, -44), (-8, -24)], 11, False); p.line([(9, -46), (9, -26)], 11, False)
    m = (a[0] + (el[0] - a[0]) * .82, a[1] + (el[1] - a[1]) * .82); p.part(tube([(s * 66, 30), m], [80, 74], soften=0), col=SUIT, join=[(s * 50, 20, 38)]); return e


def legs(p, L, k=1):
    """L = two feet: (x, y, bend, turn of the boot, toes to the left)."""
    for s, (x, y, b, rot, fl) in zip((-1, 1), L):
        a = (s * 58, 286); kn, e = ik(a, (x, y), 118, 112, b); p.part(tube([a, kn, e], 46), col=WHITE); boot(p, e[0], e[1] + 14, rot, fl)
    return


def shorts(p, L):
    """The points for shorts that follow bent legs."""
    out = []
    for s, (x, y, b, rot, fl) in zip((-1, 1), L):
        a = (s * 56, 262); kn, e = ik((s * 58, 286), (x, y), 118, 112, b); d = math.dist(a, kn); u = ((kn[0] - a[0]) / d, (kn[1] - a[1]) / d); q = (a[0] + u[0] * min(d, 96), a[1] + u[1] * min(d, 96)); pts, cut = thigh(a, q); out.append(([p.pt(v) for v in pts], [p.pt(v) for v in cut]))
    return out


STAND = ((-70, 506, .01, 0, True), (70, 506, -.01, 0, False))


def body(p, L=STAND, bent=False, key_=True, scarf_=True):
    legs(p, L); torso(p, 0, 0, shorts(p, L) if bent else None)
    if key_: key(p, 132, 236, -10, .8)
    if scarf_: scarf(p, 0, 6)


def head(p, dx=0, dy=0, rot=0, **kw):
    with p.at(dx, -220 + dy, rot): face(p, **kw)


# ---------- everyday ----------
def stand(p):
    net(p, -330, 576, -2, 760); body(p); arm(p, 1, (122, 216), bend=-1, kind='fist'); arm(p, -1, (-296, 130), bend=1, kind='fist', rot=-60); fist(p, -334, 102, -4); head(p, up=16)


def look(p, t=0):
    """On the look-out, with binoculars."""
    body(p); head(p, look=(0, 0), mouth='proud', up=6); d = -4 + 8 * t
    for x, r in ((-60, 76), (66, 70)):
        p.part(curve([(x - r, -258 + d), (x - r * .8, -300 + d), (x, -316 + d), (x + r * .8, -300 + d), (x + r, -258 + d), (x + r * .8, -214 + d), (x, -200 + d), (x - r * .8, -214 + d)]), col=DARKG, lw=18); p.part(ell(x, -258 + d, r * .66, r * .68), col='#CFE4FF', lw=13)
        q = r * .3; p.blot(ell(x + (10 if t else -10), -258 + d, q, q * 1.1)); p.blot(ell(x + (10 if t else -10) - q * .3, -258 + d - q * .4, q * .3, q * .3), col=WHITE)
    p.part([(-6, -272 + d), (14, -272 + d), (14, -244 + d), (-6, -244 + d)], col=DARKG, lw=12)
    arm(p, -1, (-150, -178 + d), bend=-1, kind='fist', rot=22); arm(p, 1, (156, -178 + d), bend=1, kind='fist', rot=-22)


def cheer(p):
    L = ((-150, 420, 1, 40, True), (150, 420, -1, -40, False)); legs(p, L); torso(p, 0, 0, shorts(p, L)); scarf(p, 0, 6); head(p, look=(.2, -.3), mouth='big', up=34, hatted=False)
    with p.at(10, -418, 14): hat(p)
    for s in (-1, 1): arm(p, s, (s * 214, -150), bend=s, side=-s)


def oops(p):
    body(p); head(p, look=(0, 0), mouth='big', up=-10, pup=.26); arm(p, -1, (-126, -90), bend=-1, side=1, rot=14); arm(p, 1, (134, -90), bend=1, side=-1, rot=-14)


def walk(p, t):
    """He walks with his nose in the air and sees nothing: t = 0 to 1."""
    a = t * 2 * math.pi
    def step(o): x, y = math.cos(a + o), math.sin(a + o); return (x * 118, 506 - max(0, y) * 62, -1, (28 if y > .1 and x < 0 else (-16 if x > .5 else 0)), False)
    L = (step(0), step(math.pi)); up = -10 * abs(math.sin(a))
    with p.at(0, up, 4):
        arm(p, 1, (150 - 60 * math.cos(a), 218), bend=-1, kind='fist'); legs(p, L); torso(p, 0, 0, shorts(p, L)); key(p, -96, 236, 14 + 12 * math.cos(a), .8); scarf(p, 0, 6)
        head(p, rot=-14, look=(.7, -1), mouth='none', up=14, lid=.5); arm(p, -1, (-36 + 90 * math.cos(a), 226), bend=1, kind='fist', side=1)
    with p.at(152, -300 + up, 10, .9): p.blot(ell(0, 0, 14, 11, -20)); p.line([(12, -4), (14, -48), (36, -36)], 10, False)


def chase(p, t):
    """After the animals with his net."""
    a = t * 2 * math.pi
    def step(o): x, y = math.cos(a + o), math.sin(a + o); return (x * 172, 500 - max(0, y) * 130, -1, (74 if x < -.3 else (-26 if x > .4 else 10)), False)
    L = (step(0), step(math.pi)); up = -26 * abs(math.sin(a)); sw = -40 - 16 * math.cos(a)
    with p.at(0, up, 11):
        arm(p, 1, (196, 70), bend=1, kind='fist'); legs(p, L); torso(p, 0, 0, shorts(p, L)); key(p, -110, 210, 60 + 16 * math.cos(a), .8)
        net(p, 120, 210, 24, 520, sw); fist(p, 206, 44, 24); scarf(p, 0, 6)
        head(p, 26, 0, 4, look=(1, 0), mouth='shout', hatted=False, wind=1); arm(p, -1, (128, 152), bend=1, kind='fist', side=1); fist(p, 146, 158, 24)
    with p.at(-140, -420 + up * 1.8, -26 + 6 * math.cos(a)): hat(p)


# ---------- the accidents ----------
def dizzy_stars(p, x, y, t=0, r=150):
    for i in range(4):
        a = i * math.pi / 2 + t; star(p, x + math.cos(a) * r, y + math.sin(a) * r * .3, 30 if math.sin(a) > 0 else 24)


def star(p, x, y, r=26, col=YEL):
    p.part([(x + math.cos(math.radians(i * 36 - 90)) * r * (1 if i % 2 == 0 else .46), y + math.sin(math.radians(i * 36 - 90)) * r * (1 if i % 2 == 0 else .46)) for i in range(10)], col=col, lw=11, slip=(6, 5))


def slip(p):
    """In the air, his feet first."""
    L = ((186, 330, -1, -60, False), (196, 236, -1, -80, False))
    with p.at(-60, 150, -58):
        arm(p, 1, (196, -70), bend=1, side=-1); legs(p, L); torso(p, 0, 0, shorts(p, L)); scarf(p, 0, 6); head(p, look=(.9, .1), mouth='big', hatted=False, up=46, pup=.3); arm(p, -1, (-190, 90), bend=-1, side=1)
    with p.at(-420, -240, -36): hat(p)


def sit(p, t=0):
    """He sits on the ground and sees stars."""
    d = 306; L = ((-190, 498 - d + 30, 1, -18, True), (190, 498 - d + 30, -1, 18, False))
    with p.at(0, d):
        legs(p, L); torso(p, 0, 0, shorts(p, L)); scarf(p, 0, 6); head(p, rot=-6 + 12 * t, mouth='worry', hatted=False, up=-30, stache=True, look=(0, 0), pup=.001)
        with p.at(0, -220, -6 + 12 * t):
            for x, y, r in ((-46, -32, 30), (50, -40, 27)): p.line([(x + math.cos(a / 3) * r * a / 16, y + math.sin(a / 3) * r * a / 16) for a in range(0, 17)], 9)
        with p.at(-30 + 10 * t, -330, -24): hat(p)
        for s in (-1, 1): arm(p, s, (s * 170, 214), bend=-s, kind='open', rot=s * 120)
        dizzy_stars(p, 0, -478, t * .8, 250)


def splash_head(p, t):
    """In the puddle: only his hat, then his head, then a fountain. y = 584 is the water."""
    y = G - 40
    p.part(curve([(-330, y + 6), (-250, y - 44), (0, y - 60), (260, y - 42), (334, y + 8), (240, y + 58), (-20, y + 70), (-260, y + 54)]), col=SKY, slip=(12, 8))
    with p.above(y + 26):
        if t > 0:
            with p.at(0, y - 116 if t > .5 else y - 76): face(p, look=(0, -.6) if t > .5 else (-.8, .2), mouth='none', hatted=5, up=-44, pup=.4)
        else:
            with p.at(0, y - 22, 8): hat(p)
    p.part(curve([(-300, y + 20), (-150, y - 6), (0, y + 8), (150, y - 6), (310, y + 20), (240, y + 62), (-20, y + 74), (-260, y + 58)]), col=SKY, slip=(12, 8))
    if t > .5:
        for q in (-1, 1): p.part(tube([(6, y - 26), (q * 40, y - 190), (q * 130, y - 230), (q * 190, y - 120)], [16, 26, 28, 34]), col=SKY, lw=14)
    else:
        for x, r in ((-120, 16), (110, 20), (150, 12)): p.part(ell(x, y - 40 - r * 2 * (1 if t else .4), r, r), col=WHITE, lw=10)


def honey(p, t):
    """His boot sticks in the honey; he pulls."""
    gx = 170; L = ((-120, 506, 1, 0, True), (gx, 440 - 40 * t, -1, -10, False))
    p.part(curve([(gx - 130, G - 6), (gx - 60, G - 40), (gx + 60, G - 42), (gx + 190, G - 8), (gx + 120, G + 26), (gx - 80, G + 26)]), col=YEL)
    for x in (-24, 24, 70): p.part(tube([(gx + x, 520 - 40 * t), (gx + x * 1.1, 560 - 20 * t), (gx + x * 1.3, G)], [34, 14, 36]), col=YEL, lw=14)
    with p.at(0, 6, -14 - 8 * t): torso(p, 0, 0, shorts(p, L)); scarf(p, 0, 6)
    with p.at(0, 0, 0): legs(p, L)
    with p.at(0, 6, -14 - 8 * t): torso(p, 0, 0, None if False else shorts(p, L)); scarf(p, 0, 6); head(p, look=(.4, 1), mouth='shout', up=-10); arm(p, -1, (120, 240), bend=1, kind='fist'); arm(p, 1, (170, 236), bend=-1, kind='fist')


def pot_head(p, t=0):
    """The honey pot on his head."""
    body(p, bent=False); T.pot(p, 0, -196, 180 + 5 - 10 * t, 1.36, True); 
    p.part(curve([(-60, -96), (0, -110), (64, -96), (70, -40), (44, -20), (30, -56), (8, 20), (-14, -50), (-40, -14), (-66, -44)]), col=YEL, lw=17)
    arm(p, -1, (-190, -10), bend=-1, side=1); arm(p, 1, (190, -10), bend=1, side=-1)


def bump(p, t):
    """A coconut has hit him: the lump lifts his hat."""
    body(p); hh = 60 + 90 * t
    head(p, hatted=False, look=(0, 0), mouth='worry', up=-34, stache=True, pup=.3)
    with p.at(0, -220):
        p.eye(-46, -32, 51, 56, (.9, 0), .4); p.eye(50, -40, 46, 51, (-.9, 0), .4); p.part(curve([(-34, 40), (-24, 2), (14, -4), (42, 32), (54, 78), (14, 108), (-36, 88)]), col=NOSE, slip=(12, 9))
        p.part(curve([(-52, -108), (-46, -120 - hh * .7), (0, -130 - hh), (48, -120 - hh * .7), (56, -108)], False), col=PINK, lw=18)
        with p.at(4, -110 - hh, 10 - 16 * t, .96): hat(p)
    arm(p, -1, (-150, 210), bend=1, kind='open', rot=190); arm(p, 1, (156, 210), bend=-1, kind='open', rot=170)
    if t: dizzy_stars(p, 0, -330, .5, 210)


def bitten(p, t=0):
    """The teeth have got him: he jumps up."""
    L = ((-40, 470, -1, 30, False), (90, 430, -1, 8, False))
    with p.at(0, -40, 22):
        arm(p, 1, (210, -130), bend=1, side=-1); legs(p, L); torso(p, 0, 0, shorts(p, L)); scarf(p, 0, 6); head(p, 10, 0, -20, look=(.2, -.9), mouth='big', up=44, pup=.26, hatted=False); arm(p, -1, (-214, -60), bend=-1, side=1)
        T.teeth(p, -186, 250, 96, .92, .35 + .6 * t)
    with p.at(60, -480, 20): hat(p)
    for x, y, a, b in ((-250, 170, -300, 130), (-286, 236, -346, 226), (-262, 312, -314, 340)): p.line([(x, y), (a, b)], 15, False)


def bunny(p, t=0):
    """He has eaten the carrot, and now …"""
    import animals as AN
    L = ((-96, 506 - 46 * t, .4, 10, True), (96, 506 - 46 * t, -.4, -10, False))
    for s, b in ((-1, 0), (1, 1)):
        with p.at(0, -330 - 10 * t, 0, 1.05): AN.rabbit_ear(p, s, b)
    legs(p, L); torso(p, 0, 0); scarf(p, 0, 6); head(p, look=(0, 0), mouth='none', up=20, hatted=False, pup=.36)
    with p.at(4, -220): p.part([(-24, 150), (26, 150), (24, 204), (-20, 204)], col=WHITE, lw=14); p.line([(2, 154), (3, 198)], 9, False)
    p.part(ell(0, 330, 1, 1), col=WHITE, lw=0)
    for s in (-1, 1): arm(p, s, (s * 74, 96), bend=-s, kind='fist', rot=s * 160)


def thwack(p, t=0):
    """He stepped on the bamboo."""
    L = ((-80, 506, .01, 0, True), (110, 500, -1, -8, False)); 
    with p.at(0, 0, -8): body(p, L, True); head(p, look=(0, 0), mouth='none', up=-20, pup=.2, stache=False); arm(p, -1, (-214, 40), bend=1, side=1); arm(p, 1, (200, 90), bend=-1, side=-1)
    T.bamboo(p, 74, -60, 6, 1.5, 860); 
    with p.at(40, -120, 0): moustache(p, 40)
    for i, (x, y) in enumerate(((190, -300), (236, -190), (-150, -380), (180, -420))): star(p, x, y, 34 - 6 * (i % 2))


def sniff(p, t=0):
    body(p); head(p, look=(.4, .8), mouth='none', up=20 + 20 * t, rot=-6 - 12 * t, lid=.3 * t if t else None)
    e = arm(p, 1, (120, -70 - 14 * t), bend=1, kind='fist', rot=-30); T.twig(p, 92, -96 - 26 * t, -52, .8); arm(p, -1, (-150, 210), bend=1, kind='open', rot=190)


def sneeze(p, t=0):
    """No moustache any more."""
    L = ((-150, 500, 1, 0, True), (60, 506, -.2, 0, False))
    with p.at(0, 16, 20 if not t else 0): body(p, L if not t else STAND, not t); head(p, 20 if not t else 0, 20 if not t else 0, 10 if not t else 0, look=(1, .2) if not t else (0, 1), mouth='big' if not t else 'none', hatted=4, stache=False, lid=.7 if not t else None, pup=.46 if not t else .26)
    if t:
        p.part(ell(6, -58, 17, 20), col=BLACK, base=BLACK, lw=6); arm(p, -1, (-116, -78), bend=-1, side=1, rot=20); arm(p, 1, (124, -78), bend=1, side=-1, rot=-20)
    else:
        arm(p, -1, (-190, 130), bend=1, side=1); arm(p, 1, (190, 180), bend=-1, side=-1)
        for a in range(-2, 3): r = math.radians(a * 15 + 8); p.line([(150 + math.cos(r) * 60, -60 + math.sin(r) * 60), (150 + math.cos(r) * (150 + 30 * (a % 2)), -60 + math.sin(r) * (150 + 30 * (a % 2)))], 15, False)


def lion(p, t=0):
    """The crown makes him a lion."""
    n = 11; r = []
    for i in range(n * 2): a = math.radians(i * 180 / n - 90); q = 1.0 if i % 2 else 1.18; r.append((math.cos(a) * 214 * q, math.sin(a) * 220 * q - 176))
    body(p, scarf_=False); p.part(curve(r, n=8), col='#E8742A'); head(p, hatted=False, look=(0, -.2), mouth='big' if t else 'none', up=44, pup=.4); T.crown(p, 6, -350, 4, 1.0)
    for s in (-1, 1): arm(p, s, (s * 262, 6 - 30 * t), bend=s, side=-s)


def spin(p, t=0):
    L = ((-110, 490, 1, 0, True), (40, 506, -.1, 0, False)); body(p, L, True); head(p, look=(-1, 0) if t else (1, 0), mouth='big', up=30, pup=.3, rot=8)
    arm(p, -1, (-300, 20), bend=1, side=1); arm(p, 1, (300, 20), bend=-1, side=-1)


def fly(p, t=0):
    """Kicked: he flies through the air, his bottom first."""
    L = ((210, 250, -1, -74, False), (190, 330, -1, -50, False))
    with p.at(0, 200, -26):
        arm(p, 1, (226, 40), bend=-1, side=-1); legs(p, L); torso(p, 0, 0, shorts(p, L)); scarf(p, 0, 6); head(p, 20, 10, 14, look=(1, .2), mouth='big', hatted=False, up=30, pup=.26); arm(p, -1, (150, -30), bend=-1, side=1)
    with p.at(120, -250, 30): hat(p)


def tangled(p, t=0):
    """In his own net."""
    d = 306; L = ((-170, 220, 1, -10, True), (180, 224, -1, 10, False)); y0 = d
    with p.at(0, d):
        legs(p, L); torso(p, 0, 0, shorts(p, L)); scarf(p, 0, 6); head(p, look=(-.7 + 1.4 * t, .3), mouth='worry', hatted=6, up=-40, rot=-5 + 10 * t); arm(p, -1, (-150, 120), bend=1, kind='open', rot=-20); arm(p, 1, (150, 120), bend=-1, kind='open', rot=20)
        B = p.shape(curve([(-214, -170), (-238, 60), (-262, 236), (-120, 268), (0, 258), (130, 270), (262, 236), (240, 60), (218, -170), (150, -400), (0, -460), (-150, -400)]))
        for i in range(-9, 11):
            a = i * 66
            for s in (1, -1):
                l = LineString([p.pt((a - s * 330, -480)), p.pt((a + s * 330, 300))]).intersection(B.buffer(-6))
                for g in (l.geoms if hasattr(l, 'geoms') else [l]):
                    if g.length > 14: p.over.append(p._stroke(list(g.coords), False, 9, '#8B90A0', 1))
        p.over.append(p._stroke(list(B.exterior.coords), True, 15, '#8B90A0', 1)); p.part(ell(0, 262, 270, 30), col=BROWN, lw=17, cut=[ell(0, 262, 238, 14)])
    p.part(tube([(262, d + 262), (470, d + 214)], 40, soften=0), col=BROWN, lw=17)


DARKG = '#4B4F66'

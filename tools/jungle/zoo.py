"""The cage with two decks, the dust cloud and everything else in the scene. The cage: 0,0 = the left end of its roof; 720 wide, 940 high.
Upstairs (74 to 560) = the black shadow of the animal the zookeeper wants, behind a gate that goes up; downstairs (612 to 880) = the ones he has caught."""
from jokes import *
import man as K, things as T
import keeper as KP

W, UP, MID, LOW, END = 720, 74, 560, 612, 880
BOX = (-52, -34, 840, 1010)          # x, y, width, height of every layer of the cage


def bar(p, x, y0, y1, w=36): p.part(tube([(x, y0), (x + 2, (y0 + y1) / 2), (x, y1)], w, soften=0), col=SKY, lw=15, slip=(9, 5))


def cage_back(p):
    p.part([(34, 50), (W - 34, 50), (W - 34, END + 20), (34, END + 20)], col=WHITE, lw=16)
    for x in (150, 255, 360, 465, 570): p.line([(x, UP + 14), (x, MID - 6)], 10, False, '#C4D6F6'); p.line([(x, LOW + 10), (x, END - 6)], 10, False, '#C4D6F6')


def cage_gate(p):
    for x in (96, W - 96): bar(p, x, UP - 20, MID - 14)
    p.part([(70, MID - 34), (W - 70, MID - 36), (W - 70, MID - 6), (70, MID - 4)], col=SKY, lw=15, slip=(8, 5))


def cage_low(p):
    for x in (132, 246, 360, 474, 588): bar(p, x, LOW - 8, END + 8, 28)


def cage_frame(p):
    for x in (8, W - 64): p.part([(x, 34), (x + 56, 34), (x + 54, END + 20), (x + 2, END + 20)], col=BLUE, lw=18)
    p.part([(4, MID), (W - 4, MID - 2), (W - 6, LOW), (6, LOW + 2)], col=BLUE)
    p.part([(-22, END), (W + 20, END + 2), (W + 18, END + 66), (-20, END + 66)], col=BLUE); p.part([(-34, 12), (W / 2, -10), (W + 34, 10), (W + 30, 72), (-32, 74)], col=BLUE)
    import cage as C
    C.padlock(p, W - 34, 300, 0)


def cage_legs(p, t):
    """The legs of the animals inside carry the cage: under its floor."""
    a = t * 2 * math.pi; y0 = END + 40
    for i, (x, n) in enumerate(((80, 'hippo'), (230, 'monkey'), (380, 'alligator'), (520, 'tiger'), (650, 'elephant'))):
        A = ANIMALS[n]; o = a + i * 2.1; w = min(A.get('lw', 50), 88); fx, fy = x + math.cos(o) * 92, y0 + 176 - max(0, math.sin(o)) * 74; kn, e = ik((x, y0), (fx, fy), 104, 100, -1); pts = [(x, y0), kn, e]; rot = 60 if math.cos(o) < -.4 and math.sin(o) > 0 else (-18 if math.cos(o) > .5 else 0)
        mk = [(bands(pts, w, (.4, .6, .8)), BLACK)] if A.get('stripes') else []; p.part(tube(pts, [w * 1.05, w, w * .92]), foot_shape(p, A, e[0], e[1], rot, False, .9), col=A['col'], marks=mk); foot_lines(p, A, e[0], e[1], rot, False, .9)


def caged_back(p):
    """The zookeeper in his own cage: what is behind the bars …"""
    with p.at(W / 2 - 4, 352, 0, 1.02):
        p.part(curve([(-104, 190), (-118, 210), (0, 214), (118, 210), (106, 190), (0, 150)]), col=K.SUIT); KP.face(p, look=(.5, -1), mouth='none', hatted=False, stache=False)


def caged_front(p):
    """… and what sticks out in front of them."""
    with p.at(W / 2 - 4, 352, 0, 1.02):
        with p.at(4, 116, 0, 1.08): KP.droop(p)
        p.part(curve([(-34, 40), (-24, 2), (14, -4), (42, 32), (54, 78), (14, 108), (-36, 88)]), col=KP.NOSE, slip=(12, 9))
    for x, y in ((120, 470), (W - 120, 464)): p.part(curve([(x - 44, y + 6), (x - 38, y - 36), (x, y - 46), (x + 40, y - 36), (x + 46, y + 6), (x + 38, y + 40), (x, y + 48), (x - 40, y + 40)]), col=WHITE); [p.line([(x + a, y - 28), (x + a, y + 10)], 12, False) for a in (-16, 12)]


def roof(p, A):
    """On the roof of the cage, with the zookeeper's hat and his key. y = 0 is the roof."""
    with p.at(0, -16):
        if A['name'] not in ('hippo', 'elephant', 'bear', 'panda', 'alligator'): tail(p, A)
        e = arm(p, A, 1, (A['sw'] + 132, -A['bh'] - 100), bend=1, kind='open', side=-1); trunk(p, A)
        for s in (-1, 1): leg(p, A, s, (s * (A['bw'] * .5 + 104), 74), bend=-s, rot=s * 24, flip=s < 0)
        arm(p, A, -1, (-A['bw'] * .7, -56), bend=1, kind='fist'); KP.key(p, e[0] + 20, e[1] - 46, -14, .95); head(p, A, look=(-.6, .9), mouth='grin')
        with on_head(p, A):
            tx, ty = A['top']
            with p.at(tx + 4, ty + 14, 9, .94 if A['name'] != 'lion' else 1.1): KP.hat(p)


def head_only(p, A, t):
    q = dict(A, neck=0)
    if t < .3: A['head'](p, look=(.8, .1), mouth='grin')
    elif t < .6: A['head'](p, look=(-.9, .1), mouth='smile')
    else: A['head'](p, look=(0, 0), mouth='smile', eyes='shut')


def cloud(p, t):
    """A cartoon fight: only dust, and things that fly out of it."""
    n = 13; rr = random.Random(int(t * 10) + 3); pts = []
    for i in range(n): a = math.radians(i * 360 / n + t * 14); r = rr.uniform(.88, 1.06); pts.append(ell(math.cos(a) * 390 * r, math.sin(a) * 268 * r, rr.uniform(104, 150), rr.uniform(96, 132)))
    p.part(ell(0, 0, 400, 270), *pts, col='#F1E4CB', lw=22)
    for i in range(7):
        a = math.radians(i * 51 + t * 60 + 20); x, y = math.cos(a) * 250, math.sin(a) * 160; r = 40 + 16 * (i % 3); p.line([(x + math.cos(b / 3) * r * (1 - b / 20), y + math.sin(b / 3) * r * (1 - b / 20)) for b in range(0, 15)], 14)
    for i in range(6): a = math.radians(i * 60 + t * 100 + 10); star(p, math.cos(a) * 560, math.sin(a) * 410, 44 if (i + int(t * 3)) % 2 else 30, (YEL, RED, SKY)[i % 3])


def puff(p, t):
    with p.at(0, 0, 0, 1.8): p.part(ell(0, 0, 60, 50), ell(52, -30, 42, 38), ell(62, 24, 36, 30), ell(-46, 20, 34, 28), col='#F1E4CB', lw=17)
def grass(p):
    for x, k, c in ((-90, .9, GRN), (0, 1.25, GRN), (96, .85, GRN)):
        for a in (-44, -20, 0, 20, 44):
            with p.at(x * 1.9, 0, a, k * 1.9): p.part(curve([(-13, 10), (-19, -50), (0, -118), (19, -50), (13, 10)]), col=c if a % 40 else LEAF, lw=15)
def small_net(p): KP.net(p, 0, 0, 0, 330)
def hat(p): KP.hat(p)
def key(p): KP.key(p, 0, 0, 0)
def stache(p, t): KP.moustache(p, 20 if t else -26)
def teeth(p, t): T.teeth(p, 0, 0, 0, 1.0, t)

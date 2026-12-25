"""The first cage of the sample; its padlock is still used. The cage in the game: zoo.py."""
import re
from ink import *
import monkey as M, hippo as H, keeper as K

W, HH = 720, 640          # the cage: 0,0 = the top left corner of the roof; 720 wide, 640 high
WOOD, BAR = BLUE, SKY

def back(p):
    p.part([(34, 50), (W - 34, 50), (W - 34, HH - 50), (34, HH - 50)], col=WHITE, lw=16)

def bar(p, x, y0=40, y1=HH - 40): p.part(tube([(x, y0), (x + 2, (y0 + y1) / 2), (x, y1)], 38, soften=0), col=BAR, lw=15, slip=(9, 5))

def frame(p, bars=(112, 190, 452, 530), floor=True, lock=0, roof=True):
    for x in bars: bar(p, x)
    for x in (8, W - 64): p.part([(x, 34), (x + 56, 34), (x + 54, HH - 34), (x + 2, HH - 34)], col=WOOD, lw=18)
    if floor: p.part([(-22, HH - 66), (W + 20, HH - 64), (W + 18, HH), (-20, HH)], col=WOOD)
    if roof: p.part([(-34, 12), (W / 2, -10), (W + 34, 10), (W + 30, 72), (-32, 74)], col=WOOD)
    if lock is not None: padlock(p, W - 34, 262, lock)

def padlock(p, x, y, rot=0):
    with p.at(x, y, rot):
        p.over.append(p._stroke([p.pt(q) for q in curve([(-30, 20), (-30, -22), (0, -52), (30, -22), (30, 20)], False)], False, 34)); p.over.append(p._stroke([p.pt(q) for q in curve([(-30, 20), (-30, -22), (0, -52), (30, -22), (30, 20)], False)], False, 9, WHITE, 0))
        p.part(curve([(-52, 4), (0, -2), (54, 4), (56, 60), (46, 100), (0, 106), (-48, 100), (-56, 58)], n=6), col=YEL, lw=17); p.blot(ell(0, 40, 13, 13)); p.blot([(-7, 44), (7, 44), (10, 78), (-10, 78)])

def black(q):
    """Somebody as a black shadow."""
    return [re.sub(r'(fill|stroke)="#[0-9A-Fa-f]{3,6}"', r'\1="#000"', e) for e in q.over]

def inside(p, q, x, y, k):
    """Another drawing, moved and made smaller (its lines get thinner too)."""
    x0, y0, x1, y1 = q.box(); return f'<g transform="translate({x - (x0 + x1) / 2 * k:.1f} {y - y1 * k:.1f}) scale({k})">', '</g>'

def standing():
    p = Ink(800, 700, 41)
    back(p)
    for x in (150, 255, 360, 465, 570): p.line([(x, 92), (x, HH - 82)], 10, False, '#C4D6F6')
    q = M.standing(); a, b = inside(p, q, W / 2 + 2, HH - 68, .575); p.over.append(a + ''.join(black(q)) + b)
    frame(p, bars=(118, W - 118))
    return p

def running():
    p = Ink(1000, 1100, 42)
    # the legs that carry it
    leg = lambda pts, w, col, foot=None: p.part(tube(pts, w), *([foot] if foot is not None else []), col=col)
    leg([(10, 560), (-50, 706), (-168, 752)], 108, LILAC); H.nails(p, -182, 776, 3, 32, 24)
    leg([(190, 580), (184, 730), (92, 778)], 50, ORG, M.foot(p, 86, 778, 112)); M.toes(p, 86, 778, 112)
    leg([(318, 600), (352, 752), (436, 806)], 50, ORG, M.foot(p, 442, 808, -24)); M.toes(p, 442, 808, -24)
    leg([(540, 620), (640, 770), (760, 818)], 108, LILAC); H.nails(p, 780, 836, 3, 32, -44)
    with p.at(0, -20, 7):
        back(p)
        with p.at(196, 346, -5, .74): M.head(p, look=(-1, .1), mouth='grin')
        with p.at(464, 372, 4, .74): H.head(p, look=(-1, .1))
        frame(p, bars=(338,), lock=26)
    M.speed(p, [(-260, 160, 130), (-320, 300, 150), (-280, 440, 110)], 17)
    return p

def locked():
    p = Ink(1000, 1200, 43); fx, fy = 262, 262
    back(p)
    with p.at(fx, fy, 0, .9):                                            # the zookeeper: too tall for it
        p.part(curve([(-90, 250), (-108, 360), (0, 376), (108, 360), (96, 250), (0, 214)]), col=K.SUIT)
        p.part([(-78, 214), (82, 212), (20, 300), (-12, 302)], col=RED, lw=17)
        K.face(p, look=(.75, -1), mouth='none', hatted=False, stache=False)
    frame(p, bars=(118, 414, 534), lock=0)
    with p.at(fx, fy, 0, .9):                                            # his moustache and his nose stick out
        with p.at(4, 116, 0, 1.04): K.droop(p)
        p.part(curve([(-34, 40), (-24, 2), (14, -4), (42, 32), (54, 78), (14, 108), (-36, 88)]), col=K.NOSE, slip=(12, 9))
    for x, y in ((118, 470), (414, 462)):                                # his hands round the bars
        p.part(curve([(x - 44, y + 6), (x - 38, y - 36), (x, y - 46), (x + 40, y - 36), (x + 46, y + 6), (x + 38, y + 46), (x, y + 56), (x - 40, y + 46)]), col=WHITE); [p.line([(x + a, y - 28), (x + a, y + 10)], 12, False) for a in (-16, 12)]
    # the monkey on the roof with the hat and the key
    mx, my = 470, -6
    M.tail(p, [(mx - 60, my - 40), (mx - 210, my - 20), (mx - 320, my - 70), (mx - 330, my - 190), (mx - 250, my - 220), (mx - 214, my - 160), (mx - 262, my - 138)])
    p.part(limb(p, [(mx + 84, my - 200), (mx + 210, my - 176), (mx + 262, my - 290)], [52, 47, 42], -1, 1.05), col=ORG, join=[(mx + 78, my - 200, 32)])
    p.part(curve([(mx - 84, my - 230), (mx - 106, my - 110), (mx - 104, my - 20), (mx, my + 14), (mx + 106, my - 20), (mx + 104, my - 110), (mx + 86, my - 230), (mx, my - 250)]), col=ORG)
    for s in (-1, 1):
        p.part(tube([(mx + s * 56, my - 30), (mx + s * 130, my - 34), (mx + s * 150, my + 40)], [70, 62, 48]), M.foot(p, mx + s * 150, my + 46, s * 16, s < 0, .9), col=ORG, join=[(mx + s * 56, my - 30, 44)]); M.toes(p, mx + s * 150, my + 46, s * 16, s < 0, .9)
    p.part(limb(p, [(mx - 82, my - 200), (mx - 180, my - 140), (mx - 116, my - 70)], [52, 47, 42], 1, .85, 'fist'), col=ORG, join=[(mx - 74, my - 200, 32)])
    K.key(p, mx + 276, my - 316, -14, .95)
    with p.at(mx + 6, my - 392): M.head(p, look=(-.6, 1), mouth='grin')
    with p.at(mx + 14, my - 504, 10, 1.02): K.hat(p)
    return p

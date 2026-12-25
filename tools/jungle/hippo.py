"""The hippo's head and the first poses of the sample."""
from ink import *
from monkey import speed

HP = LILAC

def nails(p, x, y, n=3, w=36, rot=0):
    with p.at(x, y, rot):
        for i in range(n):
            a = (i - (n - 1) / 2) * w; p.part(curve([(a - 15, 4), (a - 13, -18), (a + 13, -18), (a + 15, 4)]), col=WHITE, lw=12)

def head(p, look=(.7, .3), mouth='smile', eyes='open', ears=0):
    # ears
    for x, y, r in ((-150, -62, -56), (98, -116, 24)):
        with p.at(x, y, r + ears * (1 if x > 0 else -1), .92):
            p.part(curve([(-26, 26), (-38, -14), (-22, -50), (6, -58), (30, -36), (32, 4), (20, 30)]), col=HP); p.blot(curve([(-10, 12), (-16, -12), (-4, -32), (12, -22), (14, 4)]), col=PINK)
    # the skull with two bumps for the eyes, and the huge nose
    skull = curve([(-128, 86), (-140, 10), (-118, -58), (-60, -84), (20, -90), (78, -62), (112, -26), (60, 120), (-60, 140)])
    if mouth == 'open':
        jaw = curve([(-90, 80), (-30, 170), (60, 238), (170, 252), (240, 218), (246, 178), (150, 150), (40, 60)])
        nose = curve([(-30, 40), (10, -10), (70, -44), (140, -66), (206, -62), (256, -20), (270, 36), (238, 74), (150, 66), (60, 78), (0, 88)])
        p.part(skull, nose, jaw, col=HP)
        p.part(curve([(-34, 70), (20, 88), (80, 76), (150, 66), (228, 76), (240, 120), (228, 180), (164, 208), (76, 196), (10, 144)]), col=BLACK, base=BLACK, lw=16)
        p.blot(curve([(50, 172), (100, 140), (170, 148), (206, 178), (160, 202), (90, 198)]), col=PINK)
        for x, y in ((92, 186), (188, 198)): p.part([(x - 17, y + 4), (x - 14, y - 44), (x + 14, y - 42), (x + 17, y + 6)], col=WHITE, lw=13)
        p.line([(-56, 84), (-40, 70), (-18, 62)], 15)
    else:
        nose = curve([(-10, 60), (40, -22), (96, -50), (150, -66), (212, -58), (262, -10), (276, 60), (240, 124), (160, 156), (50, 158), (-40, 146), (-90, 110)])
        p.part(skull, nose, col=HP)
    for x, y, r in ((174, -18, -14), (228, -8, 10)): p.blot(ell(x, y, 13, 19, r))
    if mouth in ('smile', 'sweet'):
        up = 0 if mouth == 'smile' else 14
        for x, y in ((126, 98), (196, 88)): p.part([(x - 17, y + 6), (x - 15, y - 34), (x + 14, y - 34), (x + 17, y + 2)], col=WHITE, lw=13)
        p.line([(-40, 50 - up), (0, 86), (70, 106), (160, 104), (232, 78), (262, 44 - up)], 18); p.line([(-60, 58 - up), (-42, 48 - up), (-22, 40 - up)], 15)
    # eyes on top of the head
    for x, y, r in ((-62, -86, 45), (30, -98, 40)):
        if eyes == 'open': p.eye(x, y, r, r * 1.05, look, .5)
        else:
            x += 8 if x > 0 else -6; r *= 1.16; p.part(ell(x, y, r, r * 1.04), col=HP, join=[(x, y + r * 1.34, r * .94)]); p.line([(x - r * .72, y - r * .02), (x - r * .3, y + r * .34), (x + r * .14, y + r * .38), (x + r * .66, y + r * .08)], 15)
            for a, b, c, d in ((-.42, .32, -.6, .72), (.14, .42, .14, .86)): p.line([(x + a * r, y + b * r), (x + c * r, y + d * r)], 10, False)

def tail(p, x, y, rot=0):
    with p.at(x, y, rot): p.part(tube([(20, 10), (-24, -6), (-50, -46)], [34, 28, 24]), col=HP); p.blot(curve([(-40, -40), (-74, -62), (-70, -92), (-46, -78), (-30, -100), (-28, -50)]))

def standing():
    p = Ink(1040, 900, 21)
    tail(p, 118, 430)
    p.part(tube([(290, 680), (300, 796)], 116), col=HP); p.part(tube([(630, 690), (644, 796)], 116), col=HP)
    body = curve([(96, 470), (120, 340), (230, 262), (380, 240), (540, 262), (660, 340), (710, 480), (690, 620), (600, 712), (420, 742), (230, 720), (120, 620)])
    p.part(body, tube([(196, 670), (180, 816)], [130, 124]), tube([(530, 690), (520, 822)], [130, 124]), col=HP)
    nails(p, 180, 872); nails(p, 520, 878); nails(p, 316, 848, 2, 34); nails(p, 660, 848, 2, 34)
    for a, b in ((250, 420), (330, 340), (180, 560)): p.line(ell(a, b, 26, 18, 0, 20, 160, 8), 13)
    with p.at(690, 400): head(p)
    return p

def running():
    p = Ink(1100, 900, 22)
    tail(p, 130, 360, 30)
    p.part(tube([(320, 580), (190, 620), (66, 600)], [112, 104, 96]), col=HP); p.part(tube([(650, 590), (780, 640), (872, 712)], [112, 104, 96]), col=HP)
    body = curve([(110, 420), (150, 300), (270, 222), (420, 196), (580, 214), (700, 290), (744, 420), (720, 560), (620, 660), (440, 720), (260, 690), (140, 560)])
    p.part(body, tube([(240, 610), (170, 730), (70, 790)], [130, 116, 104]), tube([(580, 620), (680, 740), (774, 816)], [130, 116, 104]), col=HP)
    nails(p, 62, 812, 3, 32, 206 - 180); nails(p, 796, 822, 3, 32, -44)
    for a, b in ((280, 380), (350, 290), (420, 640), (500, 620)): p.line(ell(a, b, 26, 18, 0, 20, 160, 8), 13)
    with p.at(734, 330, -6): head(p, mouth='open', look=(-.8, .3), ears=16)
    speed(p, [(-30, 520, 100), (-60, 430, 110), (-20, 250, 90)])
    return p

def ballet():
    p = Ink(1100, 1100, 23)
    cx = 480
    def shoe(x, y, rot, k=1):
        with p.at(x, y, rot, k):
            p.part(curve([(-44, -44), (48, -44), (46, 20), (20, 78), (2, 90), (-18, 78), (-44, 20)]), col=PINK); p.line([(-44, -24), (42, 2)], 12, False); p.line([(44, -28), (-40, 4)], 12, False)
    p.part(tube([(cx + 60, 780), (cx + 240, 830), (cx + 398, 742)], [140, 118, 90]), col=HP)
    shoe(cx + 432, 704, -138)
    p.part(tube([(cx - 20, 780), (cx - 6, 900), (cx - 10, 984)], [150, 112, 88]), col=HP)
    shoe(cx - 10, 1002, 0, 1.05)
    p.part(limb(p, [(cx + 130, 500), (cx + 296, 450), (cx + 318, 280), (cx + 210, 150)], [100, 90, 80, 70], -1, 1.15), col=HP, join=[(cx + 120, 510, 60)])
    body = curve([(cx - 150, 470), (cx - 226, 610), (cx - 214, 750), (cx - 90, 838), (cx + 90, 838), (cx + 220, 750), (cx + 226, 610), (cx + 150, 470), (cx, 420)])
    p.part(body, col=HP)
    p.part(limb(p, [(cx - 140, 500), (cx - 310, 460), (cx - 336, 290), (cx - 226, 146)], [100, 90, 80, 70], 1, 1.15), col=HP, join=[(cx - 132, 506, 62)])
    # the tutu sticks out like a plate
    n = 15; rim = []
    for i in range(n + 1): u = i / n; rim.append((cx - 372 + 746 * u, 722 + 66 * math.sin(math.pi * u) + (26 if i % 2 else -8)))
    waist = curve([(cx - 232, 650), (cx - 90, 700), (cx + 90, 700), (cx + 234, 646)], False)
    p.part(waist + rim[::-1], col=PINK)
    for i in range(2, n, 2): u = i / n; p.line([(cx - 372 + 746 * u, 690 + 62 * math.sin(math.pi * u)), (cx - 222 + 450 * u, 682 + 36 * math.sin(math.pi * u))], 13, False)
    with p.at(cx - 44, 376, -9, 1): head(p, eyes='shut', mouth='sweet')
    return p

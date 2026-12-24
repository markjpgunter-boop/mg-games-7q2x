"""Draws the Claw machine pictures of the Pop Ding Go test page: pics/pdg/crane/*.svg.

Same hand as tools/draw_race.py (wonky black lines, flat colour that slips off them). Change a drawing here, then run (from the repo folder):
  python3 tools/draw_crane.py              all of them
  python3 tools/draw_crane.py front hub    only these
Then: python3 tools/build_new.py --bump. The machine is drawn 2440 x 2000; js/pdg/claw-machine.js counts in halves of that (1220 x 1000).
back = what is behind the creatures (wall, floor, rail, the hole), front = what is in front of them (sign, posts, panel); the glass box between them is empty.
"""
import math, sys
import draw_race as D
from draw_race import ell, curve, box, pic, tube, BLUE, SKY, YEL, GRN, RED, PINK, ORG, WHITE, BLACK

D.OUT = D.OUT.parent / 'crane'
D.DRAW.clear()
ICE = '#CFE0FF'


def shade(p, pts, w=11): p.line(pts, w, amp=3)


@pic(2440, 2000, 5)
def back(p):
    p.fill([(100, 270), (2340, 270), (2340, 1420), (100, 1420)], ICE, 2)
    # the back wall and the floor: a box you can look into
    p.fill([(290, 1215), (2150, 1215), (2340, 1420), (100, 1420)], YEL, 3)
    p.line([(285, 1212), (2155, 1212)], 15); p.line([(290, 1215), (110, 1410)], 15); p.line([(2150, 1215), (2330, 1410)], 15); p.line([(287, 1212), (287, 640)], 13); p.line([(2153, 1212), (2153, 640)], 13)
    # stars on the wall
    for x, y, r in ((520, 800, 34), (860, 1010, 26), (1180, 760, 36), (1500, 980, 28), (1830, 790, 34), (2020, 1060, 24)):
        s = [(x + math.cos(math.radians(-90 + i * 36)) * (r if i % 2 == 0 else r * .45), y + math.sin(math.radians(-90 + i * 36)) * (r if i % 2 == 0 else r * .45)) for i in range(10)]
        p.shape(s, WHITE, 9, amp=1, step=9)
    # the rail that Go runs on
    p.shape(box(120, 556, 2200, 34), SKY, 14, (0, 9), 2)
    for x in range(230, 2300, 190): p.line([(x, 560), (x - 26, 588)], 8, amp=1)
    # the hole
    p.shape([(196, 1236), (520, 1236), (560, 1400), (150, 1400)], BLACK, 16, (0, 0), 3, BLACK)


@pic(2440, 2000, 21)
def front(p):
    # feet and plinth
    for x in (170, 2090): p.shape([(x, 1900), (x + 180, 1900), (x + 160, 1980), (x + 20, 1980)], BLACK, 16, (0, 0), 3, BLACK)
    p.shape([(70, 1838), (2370, 1838), (2350, 1938), (90, 1938)], BLUE, 21, (14, 10), 4)
    # posts, and the shine on the glass
    for x in (62, 2298): p.shape(box(x, 262, 80, 1150), PINK, 20, (11, 6), 3)
    for x, y, l in ((1990, 690, 210), (2056, 716, 130), (214, 900, 150)): p.line([(x, y + l), (x + l * .62, y)], 13, amp=2, col=WHITE)
    # roof and sign
    p.shape([(40, 212), (2400, 212), (2400, 302), (40, 302)], PINK, 21, (12, 9), 4)
    p.shape(curve([(330, 30), (820, 22), (1220, 34), (1650, 20), (2110, 32), (2176, 130), (2112, 236), (1640, 244), (1220, 236), (800, 246), (328, 234), (264, 128)]), YEL, 22, (15, 11), 5)
    # the low wall in front of the hole, with an arrow
    p.shape(box(146, 1286, 420, 128), YEL, 19, (11, 8), 3); p.shape([(326, 1306), (388, 1306), (388, 1346), (424, 1346), (357, 1396), (290, 1346), (326, 1346)], RED, 10, (5, 4), 1.5, step=14)
    # the front panel: a shelf edge, then the desk with the buttons
    p.shape([(46, 1440), (2394, 1440), (2394, 1850), (46, 1850)], PINK, 21, (13, 10), 4)
    p.shape([(20, 1378), (2420, 1378), (2424, 1448), (16, 1448)], YEL, 21, (13, 9), 4)
    # the prize door (Pop stands in front of it)
    p.shape(curve([(120, 1830), (112, 1600), (150, 1500), (290, 1478), (440, 1500), (478, 1600), (474, 1830)], False), BLACK, 18, (0, 0), 3, BLACK)
    # the box for the three lights
    p.shape(curve([(560, 1492), (800, 1482), (1060, 1492), (1098, 1530), (1102, 1648), (1096, 1768), (1056, 1806), (800, 1812), (562, 1804), (524, 1766), (518, 1648), (526, 1528)]), BLACK, 18, (0, 0), 4, BLACK)
    for x in (2290, 2338): p.shape(ell(x, 1482, 13), WHITE, 8, amp=1, step=9)


def lamp(name, r, on, off, seed):
    def lit(): p = D.Pic(260, 260, seed); p.shape(ell(130, 130, r), on, 15, (7, 6), 3, step=20); p.line(ell(130, 130, r * .66, None, 0, 190, 250, 8), 13, amp=1, col=WHITE); return p.save(name + '-on')
    def dark(): p = D.Pic(260, 260, seed); p.shape(ell(130, 130, r), None, 13, amp=3, base=off, step=20); p.line(ell(130, 130, r * .66, None, 0, 195, 240, 8), 9, amp=1, col='#8a8a8a'); return p.save(name)
    D.DRAW[name + '-on'] = lit; D.DRAW[name] = dark
lamp('lamp-1', 106, RED, '#5E2524', 31); lamp('lamp-2', 106, YEL, '#5D4E17', 32); lamp('lamp-3', 106, GRN, '#204A25', 33)


@pic(260, 150, 41)
def trolley(p):
    p.shape(box(28, 24, 204, 74), RED, 17, (9, 7), 3)
    for x in (74, 186): p.shape(ell(x, 100, 34), WHITE, 15, amp=2, step=14); p.fill(ell(x, 100, 9), BLACK, 1)


@pic(280, 240, 42)
def hub(p):
    p.shape(box(112, 10, 56, 60), WHITE, 15, (6, 5), 2, step=16)
    p.shape(curve([(40, 150), (60, 86), (140, 56), (220, 86), (240, 150), (222, 206), (140, 222), (58, 206)]), YEL, 19, (11, 9), 4)
    for x in (106, 174): p.shape(ell(x, 134, 27, 30), WHITE, 12, amp=1.5, step=12); p.fill(ell(x + 3, 146, 11), BLACK, 1)
    p.line(ell(140, 172, 30, 16, 0, 20, 160, 8), 11, amp=1)


@pic(260, 400, 43)
def finger(p):
    c = [(196, 44), (110, 92), (58, 190), (70, 290), (150, 366)]
    tube(p, c, 40, SKY, 16, (6, 5)); p.shape(ell(196, 46, 26), WHITE, 13, amp=1.5, step=12)


@pic(120, 340, 44)
def finger_mid(p): tube(p, [(60, 34), (64, 150), (58, 290)], 40, SKY, 16, (5, 5))


@pic(200, 400, 45)
def stick(p):
    p.line([(100, 120), (100, 372)], 46); p.line([(100, 130), (100, 366)], 18, col=WHITE); p.shape(ell(100, 88, 66), RED, 18, (9, 7), 3, step=18); p.line(ell(100, 88, 42, None, 0, 190, 250, 7), 12, amp=1, col=WHITE)


@pic(320, 150, 46)
def stick_base(p): p.shape(curve([(24, 132), (40, 74), (110, 40), (210, 40), (280, 74), (298, 132), (160, 142)]), BLACK, 14, (0, 0), 2, BLACK); p.line([(100, 72), (220, 72)], 10, amp=2, col=WHITE)


@pic(1000, 1000, 47)
def burst(p):
    s = []
    for i in range(32): a = math.radians(i * 11.25); r = (470 if i % 4 == 0 else 430) if i % 2 == 0 else 318; s.append((490 + math.cos(a) * r, 490 + math.sin(a) * r))
    p.shape(s, YEL, 20, (16, 13), 4, step=24)


if __name__ == '__main__':
    for n in sys.argv[1:] or D.DRAW: print(f'{n}.svg', D.DRAW[n](), 'bytes')

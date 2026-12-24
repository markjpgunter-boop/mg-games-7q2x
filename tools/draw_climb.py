"""Draws the top of the banana tree in Presentation on the Pop Ding Go test page: pics/pdg/climb/*.svg.

Same hand as tools/draw_race.py. Change a drawing here, then run (from the repo folder): python3 tools/draw_climb.py
Then: python3 tools/build_new.py --bump. The trunk, the ladder and the stars are drawn by js/pdg/presentation.js, because they need as many steps as there are words.
"""
import math, sys
import draw_race as D
from draw_race import curve, ell, pic, YEL, GRN, WHITE, BLACK

D.OUT = D.OUT.parent / 'climb'
D.DRAW.clear()


def leaf(p, x, y, tip, bend, w, col=GRN):
    """One big leaf from (x, y) to its tip; bend = how high it arches, w = how wide it is. Two notches make it a banana leaf."""
    tx, ty = tip; mx, my = (x + tx) / 2, (y + ty) / 2 - bend; dx, dy = tx - x, ty - y; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    if ny > 0: nx, ny = -nx, -ny
    q = lambda t, s: ((1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * tx + nx * s * w * math.sin(math.pi * min(1, t * 1.05)) ** .7, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * ty + ny * s * w * math.sin(math.pi * min(1, t * 1.05)) ** .7)
    up = [q(t / 10, 1) for t in range(0, 10)]; low = [q(.93, -.55), q(.8, -1), q(.72, -.35), q(.62, -1.05), q(.5, -1.1), q(.42, -.4), q(.32, -1), q(.15, -.8)]
    p.shape(up + [tip] + low, col, 15, (9, 8), 2, step=18); p.line([q(t / 10, -.05) for t in range(1, 9)], 9, amp=2)


@pic(720, 420, 12)
def palm(p):
    leaf(p, 360, 200, (90, 60), 70, 40); leaf(p, 360, 200, (640, 70), 70, 40)
    leaf(p, 360, 200, (300, 25), 10, 38)
    leaf(p, 360, 205, (30, 250), 120, 46); leaf(p, 360, 205, (690, 255), 120, 46)
    leaf(p, 360, 205, (445, 40), 5, 36)
    p.shape(ell(360, 215, 46, 40), GRN, 15, (8, 7), 3)


@pic(300, 300, 14)
def bananas(p):
    for a, k in ((-34, 1), (34, 1), (-12, 1.08), (13, 1.05)):
        r = math.radians(a); f = lambda x, y: (150 + (x * math.cos(r) - y * math.sin(r)) * k, 40 + (x * math.sin(r) + y * math.cos(r)) * k); m = -1 if a < 0 else 1
        p.shape(curve([f(-16, 10), f(-34 * 1 + m * 8, 90), f(-22 + m * 22, 160), f(m * 34 - 6, 204), f(m * 34 + 12, 200), f(24 + m * 24, 150), f(24 + m * 8, 80), f(16, 8)]), YEL, 14, (8, 7), 2, step=16); p.fill(ell(*f(m * 34 + 3, 202), 11), BLACK, 1)
    p.shape(ell(150, 38, 34, 24), GRN, 13, (6, 5), 2, step=14)


if __name__ == '__main__':
    for k in (sys.argv[1:] or D.DRAW): print(k, D.DRAW[k]())

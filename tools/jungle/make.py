"""Draws every picture of Jungle Madness and writes pics/pdg/jungle/*.webp and js/pdg/jungle-art.js (how big each picture is, how many steps it has, where its feet are).
Run from anywhere:  python3 tools/jungle/make.py [names …]     (needs: pip install shapely resvg-py pillow). No names = all of them, about four minutes."""
import io, json, os, sys, re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import resvg_py
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ink import Ink
import animals as AN, jokes as J, man as K, things as T, zoo as Z

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1] if (HERE.parents[1] / 'index.html').exists() else HERE / 'site'
OUT, JS = ROOT / 'pics/pdg/jungle', ROOT / 'js/pdg/jungle-art.js'
J_ = {}          # name: (function for step i, how many steps, seconds for each step, pixels for one unit, (foot x, foot y) or None, box or None, seed)


def add(name, f, n=1, s=0, px=.62, foot=None, box=None, seed=7): J_[name] = (f, n, s, px, foot, box, seed)


for n, A in AN.ANIMALS.items():
    add(f'{n}', lambda p, i, n=n: AN.stand(p, n), foot=(0, AN.GROUND if not A.get('quad') else 0))
    k = 6 if A.get('quad') else 6
    add(f'{n}-run', lambda p, i, n=n: AN.run(p, n, i / 6), 6, .085, .56, (0, AN.GROUND if not A.get('quad') else 0))
    add(f'{n}-head', lambda p, i, A=A: Z.head_only(p, A, (0, .4, .8)[i]), 3, .5, .5)
    add(f'{n}-roof', lambda p, i, A=A: Z.roof(p, A), px=.5, foot=(0, 0))
    for j, (f, q, s) in J.JOKES.items(): add(f'{n}-{j}', lambda p, i, f=f, A=A, q=q: f(p, A, i / q), q, s, .62, (0, AN.GROUND))
G = (0, K.G)
def man(name, f, n=1, s=0, **kw): add('man-' + name, f, n, s, kw.pop('px', .6), kw.pop('foot', G), None, 31)
man('stand', lambda p, i: K.stand(p)); man('look', lambda p, i: K.look(p, i), 2, 1.1); man('cheer', lambda p, i: K.cheer(p)); man('oops', lambda p, i: K.oops(p))
man('walk', lambda p, i: K.walk(p, i / 6), 6, .1); man('chase', lambda p, i: K.chase(p, i / 6), 6, .08); man('slip', lambda p, i: K.slip(p)); man('sit', lambda p, i: K.sit(p, i), 2, .22)
man('puddle', lambda p, i: K.splash_head(p, (0, .4, 1)[i]), 3); man('honey', lambda p, i: K.honey(p, i), 2, .14); man('pot', lambda p, i: K.pot_head(p, i), 2, .2); man('bump', lambda p, i: K.bump(p, i / 2), 3)
man('bitten', lambda p, i: K.bitten(p, i), 2, .1); man('bunny', lambda p, i: K.bunny(p, i), 2, .18); man('thwack', lambda p, i: K.thwack(p)); man('sniff', lambda p, i: K.sniff(p, i / 2), 3); man('sneeze', lambda p, i: K.sneeze(p, 0)); man('bare', lambda p, i: K.sneeze(p, 1))
man('lion', lambda p, i: K.lion(p, i), 2, .2); man('spin', lambda p, i: K.spin(p, i), 2, .1); man('fly', lambda p, i: K.fly(p)); man('tangled', lambda p, i: K.tangled(p, i), 2, .5)
for n, f in T.THINGS.items():
    def big(p, i, f=f):
        with p.at(0, 0, 0, 1.7): f(p)
    add('left-' + n, big, px=.62, seed=5)
add('foot', lambda p, i: T.big_foot(p), px=.6, foot=(0, 0)); add('paw', lambda p, i: T.tiger_arm(p), px=.5, foot=(0, 0)); add('kick', lambda p, i: T.kick(p, i), 2, px=.42, foot=(0, 0)); add('coconut', lambda p, i: T.coconut(p), px=.6)
add('teeth', lambda p, i: Z.teeth(p, (.9, .1)[i]), 2, .12, .6); add('hat', lambda p, i: Z.hat(p), px=.6, seed=31); add('key', lambda p, i: Z.key(p), px=.6, seed=31); add('stache', lambda p, i: Z.stache(p, i), 2, .1, .6, seed=31); add('net', lambda p, i: Z.small_net(p), px=.5, foot=(0, 0), seed=31)
for n in ('back', 'gate', 'low', 'frame'): add('cage-' + n, lambda p, i, f=getattr(Z, 'cage_' + n): f(p), px=.8, box=Z.BOX, seed=41)
add('caged-back', lambda p, i: Z.caged_back(p), px=.8, box=Z.BOX, seed=41); add('caged-front', lambda p, i: Z.caged_front(p), px=.8, box=Z.BOX, seed=41); add('cage-legs', lambda p, i: Z.cage_legs(p, i / 6), 6, .08, .6, box=(-140, 900, 1000, 270), seed=41)
add('cloud', lambda p, i: Z.cloud(p, i / 3), 3, .11, .62, seed=9); add('puff', lambda p, i: Z.puff(p, 0), px=.5); add('grass', lambda p, i: Z.grass(p), px=.5, foot=(0, 0))


def draw(name):
    f, n, s, px, foot, box, seed = J_[name]; P = []
    for i in range(n): p = Ink(1000, 1000, seed); f(p, i); P.append(p)
    if box: x, y, w, h = box
    else:
        B = [p.box() for p in P]; pad = 5; x, y = min(b[0] for b in B) - pad, min(b[1] for b in B) - pad; w, h = max(b[2] for b in B) + pad - x, max(b[3] for b in B) + pad - y
    W, H = round(w * px), round(h * px); im = Image.new('RGBA', (W * n, H))
    for i, p in enumerate(P):
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.1f} {y:.1f} {w:.1f} {h:.1f}" width="{W}" height="{H}">' + ''.join(p.under) + ''.join(p.over) + '</svg>'
        im.paste(Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg, width=W, height=H)))).convert('RGBA').resize((W, H)), (W * i, 0))
    im.save(OUT / f'{name}.webp', quality=74, alpha_quality=78, method=6); fx, fy = foot if foot else (x + w / 2, y + h)
    return name, [round(w), round(h), n, round(s * 1000), round(fx - x), round(fy - y)]


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); JS.parent.mkdir(parents=True, exist_ok=True); names = [n for n in J_ if not sys.argv[1:] or any(re.fullmatch(a.replace('*', '.*'), n) for a in sys.argv[1:])]
    old = json.loads(re.search(r'= (\{.*\});', JS.read_text(), re.S)[1]) if JS.exists() else {}
    with ProcessPoolExecutor(2) as ex: old.update(dict(ex.map(draw, names, chunksize=4)))
    old = {k: old[k] for k in J_ if k in old}
    JS.write_text("'use strict';\n/* Made by tools/jungle/make.py: do not edit by hand. Every picture of Jungle Madness (pics/pdg/jungle/<name>.webp):\n   [width, height, how many steps side by side, milliseconds for each step, where the feet are: x, y]. All in the units of the drawings. */\nconst PdgJungleArt = {\n" + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in old.items()) + '\n};\n')
    print(len(names), 'pictures,', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'KB')

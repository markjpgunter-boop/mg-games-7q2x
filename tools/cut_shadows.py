"""Cuts out shadows for Shadow match on the Pop Ding Go test page: pics/pdg/shadows/<picture's name>.webp.

Only for BUSY pictures with one clear animal, person or thing (a cow in a field). Drawings on white or on one plain colour need nothing: js/pdg/shadows.js
makes their shadow by itself. A room, a place or a face has no shadow: put its name in `none` in js/pdg/shadow-list.js, and the word is left out of the game.

Once: pip install rembg onnxruntime, and the model isnet-general-use.onnx from github.com/danielgatis/rembg (release v0.0.0) in ~/.u2net/
Then (from the repo folder):
  python3 tools/cut_shadows.py pics/words/cow.jpg pics/words/owl.jpg          makes the files and adds the names to `cut` in the list
  python3 tools/cut_shadows.py --open pics/words/bike.jpg                     the same, but holes stay open (wheels, a net, letters)
LOOK AT EVERY ONE before you publish: some come out in pieces. A bad one: delete the file, move its name from `cut` to `none`.
Then: python3 tools/build_new.py --bump
"""
import re, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent.parent
OUT, LIST, S = root / 'pics/pdg/shadows', root / 'js/pdg/shadow-list.js', 480


def finish(mask, fill=True, small=.02):
    """A clean shape from the soft mask (0 to 255): small bits go, holes are filled (fill), soft edges."""
    m = (mask > 127).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n > 1:
        big = st[1:, 4].max(); m = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= big * small]).astype(np.uint8)
    if fill:
        c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(m, c, -1, 1, -1)
    return cv2.GaussianBlur(m * 255, (0, 0), 1)


def save(name, mask):
    """mask: 0 to 255, the size of the picture (longest side S)."""
    OUT.mkdir(parents=True, exist_ok=True); o = np.zeros((*mask.shape, 4), np.uint8); o[..., 3] = mask; Image.fromarray(o).save(OUT / f'{name}.webp', lossless=True, method=6)


def lists():
    t = LIST.read_text(encoding='utf-8') if LIST.exists() else ''; g = lambda k: set((re.search(k + r": '([^']*)'", t) or [0, ''])[1].split()); return g('cut'), g('none')


def write(cut, none):
    LIST.write_text("'use strict';\n/* Shadow match: which pictures have a shadow cut out beforehand (cut: pics/pdg/shadows/<name>.webp, made by tools/cut_shadows.py), and which have\n   no shadow to see, so the word is left out of the game (none). Everything else: js/pdg/shadows.js makes the shadow by itself. */\n"
                    f"const PDG_SHADOWS = {{\n  cut: '{' '.join(sorted(cut))}',\n  none: '{' '.join(sorted(none - cut))}'\n}};\n", encoding='utf-8')


if __name__ == '__main__':
    from rembg import new_session, remove
    args = [a for a in sys.argv[1:] if a != '--open']; model = new_session('isnet-general-use'); cut, none = lists()
    for a in args:
        im = Image.open(root / a).convert('RGB'); k = S / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.BILINEAR)
        name = Path(a).stem; save(name, finish(np.array(remove(im, session=model, only_mask=True)), '--open' not in sys.argv)); cut.add(name); none.discard(name); print('made', name)
    write(cut, none)

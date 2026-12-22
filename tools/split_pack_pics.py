"""Move the word pictures out of the pack files and into pics/words/.

For every item in every pack listed in packs.json whose "image" is a data:image/... text:
  - the picture's bytes are saved, unchanged, to pics/words/<first 16 letters of their SHA-1>.<jpg|png|gif|webp>
  - "image" becomes that path (identical pictures share one file)
Nothing else in the pack changes. Safe to run again: packs with nothing to move are left alone.
Afterwards, bump the "version" of each pack it names in packs.json.

Usage (from the repo folder):
  python3 tools/split_pack_pics.py
"""
import base64, hashlib, json, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / 'pics' / 'words'
EXT = {'jpeg': 'jpg', 'png': 'png', 'gif': 'gif', 'webp': 'webp'}
DATA = re.compile(r'data:image/(jpeg|png|gif|webp);base64,(.+)', re.S)


def save(image):
    m = DATA.fullmatch(image)
    if not m:
        raise SystemExit('Unknown picture format: ' + image[:60])
    data = base64.b64decode(m.group(2), validate=True)
    name = hashlib.sha1(data).hexdigest()[:16] + '.' + EXT[m.group(1)]
    path = out / name
    if not path.exists():
        path.write_bytes(data)
    elif path.read_bytes() != data:
        raise SystemExit('Two different pictures want the name ' + name)
    return 'pics/words/' + name


out.mkdir(parents=True, exist_ok=True)
total = 0
for pack in json.loads((root / 'packs.json').read_text(encoding='utf-8'))['packs']:
    path = root / pack['file']
    raw = path.read_text(encoding='utf-8')
    data = json.loads(raw)
    n = 0
    for s in data['sets']:
        for it in s['items']:
            if str(it.get('image') or '').startswith('data:image/'):
                it['image'] = save(it['image'])
                n += 1
    if n:
        # one line per value if the file was laid out that way, otherwise all on one line, as before
        text = json.dumps(data, ensure_ascii=False, indent=1 if raw.startswith('{\n') else None)
        path.write_text(text + ('\n' if raw.endswith('\n') else ''), encoding='utf-8')
        total += n
        print(f"{pack['file']}: {n} pictures moved, {len(raw) / 1e6:.1f} MB -> {len(text) / 1e6:.2f} MB")
print(f'{total} pictures moved, {len(list(out.iterdir()))} files in pics/words/')

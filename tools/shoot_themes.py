"""Takes the pictures of the themes on the Pop Ding Go start screen: pics/pdg/themes/<game>-<theme>.webp (the big card, 600 x 375) and
<game>-<theme>-s.webp (the small button next to it, 264 x 198). They are real photos of the games, so take new ones when a theme changes.

  python3 tools/shoot_themes.py                      everything
  python3 tools/shoot_themes.py present speed-farm   one game, or one theme
Needs Playwright (python3 -m pip install playwright). Then: python3 tools/build_new.py --bump. The games and their themes: PDG_THEMES in js/pdg/data.js.
"""
import functools, http.server, io, sys, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'pics/pdg/themes'; PORT = 8766; SET = 'U1 · Zoo animals'
STEPS = {'space': 4, 'summer': 4}   # Presentation: how many words are done in the photo (the others: 2)
# What's missing?: [colour behind him, his picture, how high]
WHO = {'monkey': ('#FFD430', 'monkey.webp', 88), 'wind': ('#6BA2FF', 'puff-blow.webp', 78), 'hungry': ('#A9E3AC', 'cast/teeth.webp', 88), 'juggler': ('#FFD430', 'cast/arms.webp', 88), 'trap': ('#FF74B4', '', 0), 'frog': ('#FFD7A6', 'frog.webp', 82), 'ufo': ('#2D78F6', 'ufo.webp', 78), 'ghost': ('#FF9130', 'ghost.webp', 88)}
TRAP = '<svg viewBox="0 0 264 198" style="position:absolute;inset:0"><path d="M30 118Q132 74 236 120Q214 176 132 178Q46 172 30 118Z" stroke="#000" stroke-width="9"/><g fill="#fff"><circle cx="104" cy="128" r="19"/><circle cx="156" cy="126" r="19"/></g><circle cx="108" cy="124" r="8"/><circle cx="160" cy="122" r="8"/></svg>'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def main(want):
    OUT.mkdir(parents=True, exist_ok=True); srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_context(viewport={'width': 1200, 'height': 826}, device_scale_factor=2).new_page(); pg.goto(f'http://127.0.0.1:{PORT}/new.html'); pg.wait_for_function("typeof APP!=='undefined' && APP.sets && APP.sets.length>20", timeout=60000); pg.wait_for_timeout(3000)
        shot = lambda: Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
        def save(im, name, box, size): im.crop([round(v * 2) for v in box]).resize(size, Image.LANCZOS).save(OUT / (name + '.webp'), quality=82, method=6)
        for g, key in pg.evaluate('Object.entries(PDG_THEMES).map(([g, t]) => [g, t.key])'):
            for v in pg.evaluate('([g, k]) => Games.get(g).options.find(o => o.key === k).choices.map(c => String(c[0]))', [g, key]):
                name = f'{g}-{v}'
                if v in ('auto', 'mix', 'off') or (want and g not in want and name not in want): continue
                if g == 'missing':
                    col, pic, high = WHO[v]; pg.set_viewport_size({'width': 264, 'height': 198}); q = b.new_page(viewport={'width': 264, 'height': 198}, device_scale_factor=2); q.goto(f'http://127.0.0.1:{PORT}/CODEMAP.md'); q.set_content(f'<body style="margin:0;background:{col}">' + (f'<img src="/pics/pdg/{pic}" style="position:absolute;left:0;right:0;bottom:4%;margin:auto;height:{high}%;max-width:94%;object-fit:contain">' if pic else TRAP)); q.wait_for_timeout(300)
                    Image.open(io.BytesIO(q.screenshot())).convert('RGB').resize((264, 198), Image.LANCZOS).save(OUT / (name + '-s.webp'), quality=84, method=6); q.close(); pg.set_viewport_size({'width': 1200, 'height': 826}); print(name); continue
                pg.evaluate("([g, k, v, s]) => { O.game[g] = { [k]: v, story: 'off', music: 'off', teams: 'off', start: 800 }; Runner.start(g, APP.sets.find(x => x.title === s)); }", [g, key, v, SET])
                if g == 'present':
                    pg.wait_for_timeout(1000)
                    for _ in range(STEPS.get(v, 2)): pg.evaluate("[...document.querySelectorAll('.pg-btn')].find(b => b.textContent === 'Got it!').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))"); pg.wait_for_timeout(1900)
                    r = pg.evaluate("(() => { const r = document.querySelector('.pf-win').getBoundingClientRect(); return [r.left + 9, r.top, r.width - 18, r.height]; })()"); hh = r[2] * .75; c = pg.evaluate("(() => { const r = document.querySelector('.pf-win :is(.pw-me,.ps-me,.pi-me,.po-me,.pn-me,.pg-go,.pf-ship)').getBoundingClientRect(); return r.top + r.height / 2; })()"); y = min(r[1] + r[3] - hh - 8, max(r[1] + 8, c - hh / 2 + hh * {'summer': .16, 'newyear': .12, 'tree': -.06}.get(v, 0))); small = (r[0], y, r[0] + r[2], y + hh)
                elif g == 'memory':   # two pictures are in, the third one is on the card
                    go = "(() => { const b = document.querySelector('.wk-b'), ok = b && !b.hidden && !b.classList.contains('off') && document.querySelector('.wk-big'); if (ok) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return !!ok; })()"
                    for _ in range(2): pg.wait_for_function(go, timeout=20000); pg.wait_for_timeout(1900)
                    pg.wait_for_function("document.querySelector('.wk-big') && !document.querySelector('.wk-b').classList.contains('off')", timeout=20000); pg.wait_for_timeout(700)
                    r = pg.evaluate("(() => { const a = [...document.querySelectorAll('.wk-case, .wk-body, .wk-go')].filter(e => e.offsetParent && !e.hidden).map(e => e.getBoundingClientRect()); return [Math.min(...a.map(r => r.left)), Math.min(...a.map(r => r.top)), Math.max(...a.map(r => r.right)), Math.max(...a.map(r => r.bottom))]; })()"); w = max(r[2] - r[0], (r[3] - r[1]) / .75) * 1.3; x, y = min((r[0] + r[2] - w) / 2, 1200 - w), (r[1] + r[3] - w * .75) / 2; small = None
                    see = "document.querySelectorAll('.wk-big, .wk-b, .wk-bub').forEach(e => { e.style.visibility = '%s'; })"; pg.evaluate(see % 'hidden'); save(shot(), name + '-s', (x, y, x + w, y + w * .75), (264, 198)); pg.evaluate(see % '')
                elif g == 'speed':
                    for _ in range(300):
                        x = pg.evaluate("(() => { const e = document.querySelector('.pr-body'), r = e && e.getBoundingClientRect(); return r && r.width ? (r.left + r.width / 2) / innerWidth : -1; })()")
                        if .4 < x < .62: break
                        pg.wait_for_timeout(15)
                    small = (120, 86, 1100, 821)
                elif g == 'spotit':   # each: two have found theirs; shirt: one button is gone; race: ready to look
                    tap = "([n, i]) => { const q = [...document.querySelectorAll('.tu-cv')][n].getBoundingClientRect(), a = [[0, .53], [.46, -.27], [-.46, -.27]][i]; document.querySelector('.si-root').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: q.x + q.width / 2 * (1 + a[0]), clientY: q.y + q.height / 2 * (1 + a[1]) })); }"
                    go = "document.querySelectorAll('.si-root .pg-btn').forEach(b => { if (!b.hidden && b.textContent === 'Go!') b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); })"; pg.wait_for_timeout(2600)
                    if v == 'each':
                        first = pg.evaluate("[...document.querySelectorAll('.tu')].findIndex(e => e.querySelector('.si-sign'))")
                        for n in (0, 3):
                            for i in range(3): pg.evaluate(tap, [first + n, i]); pg.wait_for_timeout(120)
                        pg.wait_for_timeout(1500); part = (50, 82, 820, 826)
                    elif v == 'shirt':
                        for _ in range(9):   # until the answer was "No!" once
                            a = pg.evaluate("[...document.querySelectorAll('.tu')].findIndex(e => !e.querySelector('.tu-shirt'))"); pg.evaluate(tap, [a, 1]); pg.wait_for_timeout(1350)
                            if 'No' in pg.evaluate("document.querySelector('.si-say').textContent"): break
                            pg.evaluate("([g, k, v, s]) => { Runner.start(g, APP.sets.find(x => x.title === s)); }", [g, key, v, SET]); pg.wait_for_timeout(2600)
                        pg.wait_for_timeout(700); part = (640, 82, 1190, 700)
                    else: pg.evaluate(go); pg.wait_for_timeout(900); part = (30, 82, 1170, 700)
                    see = "document.querySelectorAll('.si-say, .si-act, .si-loose').forEach(e => { e.style.visibility = '%s'; })"; pg.evaluate(see % 'hidden'); q = shot().crop([v2 * 2 for v2 in part]); pg.evaluate(see % ''); q.thumbnail((256, 192), Image.LANCZOS); z = Image.new('RGB', (264, 198), 'white'); z.paste(q, ((264 - q.width) // 2, (198 - q.height) // 2)); z.save(OUT / (name + '-s.webp'), quality=84, method=6); small = None
                elif g == 'odd':   # inside: two eyes in the dark (small), then Grandma (big); why: everybody is open. Two sets together: the odd one is the food
                    pg.evaluate("([v]) => { localStorage.setItem('wg.oddCostume', v === 'why' ? '[\"feelers\"]' : '[\"horns\"]'); localStorage.setItem('wg.oddInside2', '[\"gran\",\"keeper\",\"chicks\",\"ghost\"]'); Lesson.picked = new Set(APP.sets.filter(s => ['U1 · Zoo animals', 'U5 · Fruits'].includes(s.title)).map(s => s.id)); Runner.start('odd', Lesson.deck()); Lesson.picked.clear(); Lesson.keep(); }", [v]); pg.wait_for_timeout(2300)
                    tap = "(i) => document.querySelectorAll('.od-tap')[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))"; spot = lambda i, m: pg.evaluate("([i, m]) => { const r = document.querySelectorAll('.od-tap')[i].getBoundingClientRect(), h = r.height * m, w = h / .75, x = r.left + r.width / 2; return [x - w / 2, r.bottom - h + 6, x + w / 2, r.bottom + 6]; }", [i, m])
                    if v == 'why':
                        for i in (0, 1, 2): pg.evaluate(tap, i); pg.wait_for_timeout(350)
                        pg.wait_for_timeout(2300); r = spot(1, 1.02); save(shot(), name + '-s', r, (264, 198))
                    else: fruit = pg.evaluate("(() => { const F = new Set(APP.sets.find(s => s.title === 'U5 · Fruits').items.map(i => i.word.toLowerCase())); const a = [...document.querySelectorAll('.od-tap')].map(e => F.has(e.getAttribute('aria-label').toLowerCase())), n = a.filter(Boolean).length; return a.indexOf(n === 1); })()"); pg.evaluate(tap, fruit); pg.wait_for_timeout(1230); r = spot(fruit, .66); r[0], r[2] = (r[0] - min(0, r[0]) - max(0, r[2] - 1200), r[2] - min(0, r[0]) - max(0, r[2] - 1200)); save(shot(), name + '-s', r, (264, 198)); pg.wait_for_timeout(2100)
                    pg.evaluate("document.querySelectorAll('.od-word, .od-root .pg-btn').forEach(e => { e.style.visibility = 'hidden'; })"); small = None
                else: pg.wait_for_timeout(2600); small = {'boss': (800, 335, 1200, 635), 'treasure': (112, 96, 872, 666), 'gameshow': (940, 590, 1200, 785)}[g]
                im = shot()
                if small: save(im, name + '-s', small, (264, 198))
                if g != 'gameshow': save(im, name, (0, 76, 1200, 826), (600, 375))
                pg.evaluate('Runner.stop()'); print(name)
        b.close()


if __name__ == '__main__': main(sys.argv[1:])

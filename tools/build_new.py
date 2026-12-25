"""Build new.html, the Pop Ding Go test page, from index.html.

new.html = index.html + the new look (css/pdg/, js/pdg/). It is made from index.html every time, so a game added to
index.html is on the test page too. Don't edit new.html by hand: change this file, css/pdg/ or js/pdg/.

Usage (from the repo folder):
  python3 tools/build_new.py          make new.html again with the same new-look number
  python3 tools/build_new.py --bump   a new number too: run this after every change to css/pdg/ or js/pdg/
                                      (the test page then offers "Update now"; the normal page is not touched)
tools/bump_build.py runs this file by itself after it has changed index.html.
"""
import datetime, json, sys
from pathlib import Path
from zoneinfo import ZoneInfo
import pdg_patches

root = Path(__file__).resolve().parent.parent
VER = root / 'js/pdg/version.json'


def build(bump=False):
    ver = json.loads(VER.read_text())['build'] if VER.exists() else ''
    if bump or not ver:
        today = datetime.datetime.now(ZoneInfo('Asia/Tokyo')).strftime('%Y-%m-%d')
        n = int(ver.split('.')[1]) + 1 if ver.startswith(today + '.') else 1
        ver = f'{today}.{n}'
        VER.write_text(json.dumps({'build': ver}) + '\n')
    html = (root / 'index.html').read_text(encoding='utf-8')

    def put(old, new):
        nonlocal html
        if html.count(old) != 1:
            sys.exit(f'build_new.py: expected once in index.html, found {html.count(old)} times: {old!r}')
        html = html.replace(old, new)

    css = lambda f: f'<link rel="stylesheet" href="css/pdg/{f}?p={ver}">\n'
    js = lambda f: f'<script src="js/pdg/{f}?p={ver}"></script>\n'
    put('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Made by tools/build_new.py from index.html: do not edit by hand. -->\n')
    put('<title>Word Games</title>', '<title>Pop Ding Go</title>\n<meta name="robots" content="noindex">')
    put('name="apple-mobile-web-app-title" content="Word Games"', 'name="apple-mobile-web-app-title" content="Pop Ding Go"')
    put('</head>', css('shapes.css') + css('pdg.css') + css('games.css') + '</head>')
    put('<section id="scr-library" class="screen active">', '<section id="scr-library" class="screen">')
    put('<div id="app">\n', '<div id="app">\n  <!-- POP DING GO: home, choose words, choose a game, start (js/pdg/screens.js) -->\n  <section id="scr-pdg" class="screen active pdg"></section>\n\n')
    build_no = html.split("const BUILD = '")[1].split("'")[0]
    put(f"const BUILD = '{build_no}';", f"const BUILD = '{build_no}', PDG_BUILD = '{ver}';")
    first = f'<script src="js/core/options.js?v={build_no}"></script>\n'
    put(first, js('keep-apart.js') + first)
    last = f'<script src="js/core/boot.js?v={build_no}"></script>\n'
    put(last, js('data.js') + js('screens.js') + js('sounds.js') + js('show.js') + js('spin-the-wheel.js') + js('memory-pairs.js') + js('quick-flash.js') +
        js('image-quiz.js') + js('noughts-crosses.js') + js('anagram.js') + js('spelling-test.js') + js('thieves.js') + js('whats-missing.js') + js('blurry-picture.js') + js('speed-race.js') + js('claw-machine.js') + js('flight.js') + js('climbs.js') + js('climbs-more.js') + js('presentation.js') + js('magic-moments.js') + js('magic-cards.js') + js('jeopardy.js') + js('stop-the-squares.js') + js('sentences.js') + js('shadow-list.js') + js('shadows.js') + js('shadow-match.js') + js('spots.js') + js('night-jokes.js') + js('spotlight.js') + js('croc-endings.js') + js('hungry-crocodile.js') + js('lava-tower.js') + js('sky-jokes.js') + js('team-letters.js') + js('memory-case.js') + js('memory-pop.js') + js('memory-bus.js') + js('watch-and-memorise.js') + js('eye-tricks.js') + js('magic-eyes.js') + js('penalty-jokes.js') + js('penalty.js') + js('tummies.js') + js('tummy-jokes.js') + js('spot-it.js') + js('jungle-art.js') + js('jungle-jokes.js') + js('jungle.js') + js('odd-art.js') + js('who-inside.js') + js('odd-one-out.js') + js('bingo.js') + last)
    html = pdg_patches.make(root, html, build_no, ver)   # the test page's own copies of a few games (js/pdg/games/)
    (root / 'new.html').write_text(html, encoding='utf-8')
    return ver, build_no


if __name__ == '__main__':
    v, b = build('--bump' in sys.argv)
    print(f'new.html made: new look {v}, on top of BUILD {b}')

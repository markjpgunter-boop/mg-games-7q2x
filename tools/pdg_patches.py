"""The small changes the Pop Ding Go test page needs INSIDE some shared games.

The files in js/games/ are not touched: tools/build_new.py makes a changed copy in js/pdg/games/ every time, and only
new.html loads it. So a fix in js/games/ reaches the test page by itself. Never edit js/pdg/games/ by hand.
Each line is (find, replace) or (find, replace, how many times it must be there). If a text isn't found any more
(because the game was changed), build_new.py prints a warning and leaves that one change out.

Two reasons for changes (Mark, 24 Dec 2026):
  1. no old sound effects: sounds a game made by itself now come from js/pdg/sounds.js
  2. no automatic time limits: every limit starts as "None" and is a choice under "More choices"
"""
SUPER = [   # the super star in Boss battle and Christmas party: three words, no clock unless chosen
    ("slice(0, 3), SECS = 12;", "slice(0, 3), SECS = +c.g.limit || 0;"),
    ("h('div', { class: 'bb-clock' }, bar)", "h('div', { class: 'bb-clock' + (SECS ? '' : ' none') }, bar)"),
    ("'Everyone! Say three words in ' + SECS + ' seconds.'", "SECS ? 'Everyone! Say three words in ' + SECS + ' seconds.' : 'Everyone! Say three words!'"),
    ("bar.style.transition = 'width ' + SECS + 's linear'; requestAnimationFrame(() => { bar.style.width = '0%'; }); c.later(end, SECS * 1000); show();",
     "if (SECS) { bar.style.transition = 'width ' + SECS + 's linear'; requestAnimationFrame(() => { bar.style.width = '0%'; }); c.later(end, SECS * 1000); } show();"),
    ("step(); c.later(stop, 4000);", "step(); if (+c.g.limit) c.later(stop, 4000);"),
]
LIMIT12 = "      { key: 'limit', label: 'Time limit (super star)', choices: [['off', 'None'], ['12', '12 seconds'], ['20', '20 seconds'], ['30', '30 seconds']], def: 'off' },\n"

PATCHES = {
    'treasure-hunt.js': [
        ("  function wind() {\n", "  function wind() { return PdgSounds.play('wind');\n"),
        ("    const pop = () => {\n      const a = Sfx.ac;", "    const pop = () => { return PdgSounds.play('firework');\n      const a = Sfx.ac;"),
        ("  function groan(kind) {\n", "  function groan(kind) { return PdgSounds.play({ ears: 'ooh', squirm: 'squirm', beaten: 'beaten' }[kind] || 'grump');\n"),
        ("label: 'Game squares (60-second games)'", "label: 'Game squares (small games)'", 2),
        ("      { key: 'brk', label: 'Breaks',", "      { key: 'limit', label: 'Time limit in the small games and Charades', choices: [['off', 'None'], ['60', '60 seconds'], ['90', '90 seconds'], ['120', '2 minutes']], def: 'off', more: true },\n      { key: 'brk', label: 'Breaks',", 2),
    ],
    'th-minis.js': [
        ("const secs = o.secs || 60, n = o.target;", "const lim = +c.g.limit || 0, secs = lim || 60, n = o.target;"),
        ("{ class: 'gm-clock', 'aria-label'", "{ class: 'gm-clock' + (lim ? '' : ' none'), 'aria-label'"),
        ("add(q.body, h('div', { class: 'gm-top' }, pips, clock), stage);", "add(q.body, h('div', { class: 'gm-top' }, pips, clock, lim ? null : h('button', { class: 'g-btn gm-stop', onclick: () => { if (started && !over) g.end(false, 'Good try!'); } }, 'Stop')), stage);"),
        ("ChunkVoice.say('narrator', ok ? 'You did it!' : 'Time\\'s up!');", "if (ok || lim) ChunkVoice.say('narrator', ok ? 'You did it!' : 'Time\\'s up!');"),
        ("if (held || paused) return;", "if (held || paused || !lim) return;"),
        ("    gate(q, o, () => { started = true;", "    gate(q, Object.assign({}, o, { sub: (o.sub || '').replace(' in 60 seconds', lim ? ' in ' + lim + ' seconds' : '') }), () => { started = true;"),
    ],
    'th-breaks.js': [
        ("let n = 0, left = 60, it = null, busy = false;", "const lim = +c.g.limit || 0; let n = 0, left = lim || 60, it = null, busy = false;"),
        ("clock = h('b', null, '60');", "clock = h('b', null, String(left));"),
        ("count, h('small', null, 'Time'), clock), word);", "count, lim ? [h('small', null, 'Time'), clock] : null), word);"),
        ("const iv = setInterval(() => { if (!b.alive()) return clearInterval(iv); clock.textContent = --left;", "const iv = setInterval(() => { if (!b.alive()) return clearInterval(iv); if (!lim) return; clock.textContent = --left;"),
    ],
    'boss-battle.js': SUPER + [("      { key: 'music', label: 'Battle music',", LIMIT12 + "      { key: 'music', label: 'Battle music',")],
    'frost-party.js': SUPER + [("      { key: 'music', label: 'Music',", LIMIT12 + "      { key: 'music', label: 'Music',")],
    'game-show.js': [
        ("total = +c.g.time || 15,", "total = +c.g.limit || 0,"),
        ("cur.ring = h('div', { class: 'gs-ring' }, h('b', null, total));", "cur.ring = h('div', { class: 'gs-ring' + (total ? '' : ' none') }, h('b', null, total));"),
        ("if (!cur || cur.phase !== 'ask' || cur.hold || cur.pick) return;", "if (!cur || cur.phase !== 'ask' || cur.hold || cur.pick || !cur.total) return;"),
        ("{ key: 'time', label: 'Time each', choices: [[10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s']], def: 15 }", "{ key: 'limit', label: 'Time limit for each question', choices: [['off', 'None'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s']], def: 'off' }"),
    ],
    'robot-run.js': [
        ("    let k = +c.g.time || 5;\n", "    if (!+c.g.limit) return c.later(() => { if (st) st.set(gbtn('Robot!', () => { st.set(); go(); }, true)); }, 900);   // no limit: the robot waits for a tap\n    let k = +c.g.limit;\n"),
        ("{ key: 'time', label: 'Countdown', choices: [['3', '3 seconds'], ['5', '5 seconds'], ['8', '8 seconds']], def: '5' }", "{ key: 'limit', label: 'Time limit (countdown)', choices: [['off', 'None: I tap'], ['3', '3 seconds'], ['5', '5 seconds'], ['8', '8 seconds']], def: 'off' }"),
    ],
    'lost-property.js': [("  function splashSound() {\n", "  function splashSound() { return PdgSounds.play('splash');\n")],
    'pull-the-carrot.js': [
        ("  function tension(k) {\n", "  function tension(k) { return PdgSounds.play('strain', .3, .9 + k * .04);\n"),
        ("  function stretch(k, n) {\n", "  function stretch(k, n) { return PdgSounds.play('pull', .4, .9 + k * .05 + n * .08);\n"),
        ("  function popSound() {\n", "  function popSound() { return PdgSounds.play('uproot');\n"),
    ],
}


def make(root, html, build_no, ver):
    """Write js/pdg/games/<file> for each game above and let new.html load it. Returns the new html."""
    out = root / 'js/pdg/games'
    out.mkdir(exist_ok=True)
    for f in out.glob('*.js'):
        if f.name not in PATCHES:
            f.unlink()
    for name, changes in PATCHES.items():
        src = root / 'js/games' / name
        link = f'<script src="js/games/{name}?v={build_no}"></script>'
        if not src.exists() or html.count(link) != 1:
            print(f'WARNING pdg_patches.py: js/games/{name} is not in index.html any more; its changes are left out')
            continue
        text = src.read_text(encoding='utf-8')
        for c in changes:
            find, new, n = c[0], c[1], c[2] if len(c) > 2 else 1
            if text.count(find) != n:
                print(f'WARNING pdg_patches.py: {name}: expected {n}, found {text.count(find)}, so this change is left out: {find.strip()[:90]!r}')
                continue
            text = text.replace(find, new)
        (out / name).write_text(f'/* Made by tools/build_new.py from js/games/{name}: do not edit by hand (tools/pdg_patches.py). */\n' + text, encoding='utf-8')
        html = html.replace(link, f'<script src="js/pdg/games/{name}?v={build_no}&amp;p={ver}"></script>')
    return html

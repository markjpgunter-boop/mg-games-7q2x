'use strict';
/* ===================== NOUGHTS & CROSSES, new look (24 Dec 2026) =====================
   Two creatures instead of X and O. Pop spits the nine pictures onto the board. A team picks a square and says the word.
   Ding! = right: their creature jumps into the square. Not yet = the turn passes. Three in a row: Go runs along the line
   and the three creatures dance. Same id and options as js/games/noughts-crosses.js, which the normal page still uses. */
PdgShow.remake('noughts', old => {
  let c = null, st = null, T = null; const S = PdgShow, px = x => x.toFixed(1) + 'px';
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], WHO = [['red', 'teeth', 'shaggy', 'runner'], ['blob', 'three', 'bigeye', 'arms']];
  function layout() {
    const { W, H, su: u } = c.size(), bh = H - u * .95, bw = Math.min(W - u * 6.9, bh * 1.2), x0 = u * .5 + bw + u * .6, cw = W - x0 - u * .5, by = H - u * .45 - u * 2, ph = Math.min(u * 3, H * .3), ty = u * .4, th = by - ph - u * .55 - ty; st.u = u;
    Object.assign(st.grid.style, { left: px(u * .5), top: px(u * .45), width: px(bw), height: px(bh) });
    Object.assign(T.el.style, { left: px(x0), top: px(ty), width: px(cw), height: px(th) });
    [st.dingBtn, st.newBtn].forEach(b => { Object.assign(b.style, { left: px(x0), top: px(by), width: px(cw), height: px(u * 2) }); });
    st.pop.at(x0 - u * .15, by - u * .02, ph); const bx = x0 + ph * .83; Object.assign(st.pop.bub.style, { left: px(bx), top: px(by - ph), width: px(W - u * .4 - bx), height: px(ph * .56) });
    Object.assign(st.row.style, { left: px(bx), top: px(by - u * 1.05), width: px(W - u * .4 - bx) });
    st.pop.fit(); T.fit(); st.cells.forEach(fitCell); if (st.line) drawLine(1);
  }
  function fitCell(b) { b.querySelectorAll('[data-f]').forEach(e => { let f = +e.dataset.f * st.u; e.style.fontSize = f + 'px'; for (let i = 0; i < 26 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > b.clientHeight * (e.dataset.h || .8)); i++) e.style.fontSize = (f *= .92) + 'px'; }); }
  /** Nine items for a board: unused ones first, repeats only when the set is small. */
  function boardItems() {
    let fresh = shuffle(c.pool.filter(it => hasVisual(it) && !st.used.has(it))); const all = c.pool.filter(hasVisual);
    if (fresh.length < 9) { st.used.clear(); fresh = fresh.concat(shuffle(all.filter(it => !fresh.includes(it)))); } while (fresh.length < 9) fresh = fresh.concat(shuffle(all.slice()));
    const out = fresh.slice(0, 9); out.forEach(it => st.used.add(it)); return out;
  }
  function face(it) {
    if (c.g.show === 'letter') { const w = c.word(it), first = [...w].find(isLetterCh) || w[0], clue = clueText(it); return h('div', { class: 'pg-nf lt' }, h('b', null, first), clue ? h('span', { 'data-f': .42, 'data-h': .5 }, clue) : hasPic(it) ? pic(it) : null); }
    return h('div', { class: 'pg-nf' }, hasPic(it) ? pic(it) : h('span', { 'data-f': .5 }, clueText(it) || c.word(it)));
  }
  const say = (s, i) => st.pop.say(s, i == null ? '#fff' : T.cols[i]);
  function newBoard() {
    if (!st || st.busy) return; Object.assign(st, { board: Array(9).fill(-1), sel: -1, over: false, busy: true, line: null }); st.n++; st.svg.replaceChildren(); st.items = boardItems(); [...T.el.children].forEach(e => e.classList.remove('party')); st.grid.classList.remove('won'); st.svg.classList.remove('bye');
    st.cells = st.items.map((it, i) => h('button', { type: 'button', class: 'pg-nc pdg-w pdg-w' + (i * 3 % 8 + 1), onclick: () => pick(i) }, face(it))); st.grid.replaceChildren(...st.cells);
    $('#g-progress').textContent = 'Board ' + st.n; st.newBtn.hidden = true; st.finish.hidden = true; st.no.hidden = false; st.dingBtn.hidden = false; buttons(false); say(''); layout(); T.setTurn(-1);
    S.deal(st.cells, st.pop, st.root, c, 85, () => { st.busy = false; turn(st.first); st.first = 1 - st.first; });   // the other team starts the next board
  }
  function buttons(on) { st.dingBtn.classList.toggle('off', !on); st.dingBtn.classList.remove('ring'); st.no.classList.toggle('off', !on); st.row.hidden = !on && !st.over; }
  function turn(i) { T.setTurn(i); st.sel = -1; st.cells.forEach(b => b.classList.remove('pg-on')); buttons(false); say(T.names[i] + ': pick a square!', i); }
  function pick(i) {
    if (!st || st.busy || st.over || st.board[i] !== -1 || T.turn < 0) return; Sfx.unlock(); st.sel = i; c.sfx('select'); st.cells.forEach((b, j) => b.classList.toggle('pg-on', j === i)); buttons(true); say('What is it?', T.turn);
  }
  function wrong() { if (!st || st.sel < 0 || st.busy) return; c.sfx('pass'); c.record(st.items[st.sel], false); turn(1 - T.turn); }
  function right() {
    if (!st || st.sel < 0 || st.busy) return; const i = st.sel, t = T.turn, it = st.items[i], b = st.cells[i]; st.busy = true; st.board[i] = t; st.sel = -1; c.record(it, true); buttons(false); st.dingBtn.classList.add('ring'); S.bell(.2); S.friend(st.dingBtn.querySelector('img')); say(c.word(it) + '!', t);
    const me = S.img('cast/' + st.who[t], 'pg-nm'); b.classList.remove('pg-on'); b.classList.add('taken'); b.disabled = true; b.style.setProperty('--c', T.cols[t]); b.append(me, h('span', { class: 'pg-nw', 'data-f': .52, 'data-h': .3 }, c.word(it))); fitCell(b);
    const from = T.el.children[t].querySelector('.pg-nt').getBoundingClientRect(), to = me.getBoundingClientRect(), dx = from.left + from.width / 2 - to.left - to.width / 2, dy = from.top + from.height / 2 - to.top - to.height / 2, s = from.height / Math.max(1, to.height); b.classList.add('jump');
    if (me.animate) me.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', easing: 'cubic-bezier(.3,.6,.5,1)' }, { transform: 'translate(' + dx * .45 + 'px,' + (Math.min(0, dy) - st.u * 2) + 'px) scale(1.25) rotate(-200deg)', offset: .5, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: 'rotate(-360deg)', offset: .84 }, { transform: 'rotate(-360deg) scale(1.16,.74)', offset: .91 }, { transform: 'rotate(-360deg)' }], { duration: 640 });
    c.later(() => c.sfx('stamp'), 540); c.later(() => c.say(it), 760);
    c.later(() => { b.classList.remove('jump'); st.busy = false; const line = LINES.find(l => l.every(k => st.board[k] === t)); if (line) return win(t, line); if (st.board.every(v => v !== -1)) { st.over = true; c.sfx('done'); say('It’s a draw!'); return ends(); } turn(1 - t); }, 1350);
  }
  /** The winning line: Go runs along it, and the line grows behind him. */
  function drawLine(q) {
    const g = st.root.getBoundingClientRect(), mid = k => { const r = st.cells[k].getBoundingClientRect(); return [r.left - g.left + r.width / 2, r.top - g.top + r.height / 2]; }, a = mid(st.line[0]), b = mid(st.line[2]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ex = dx / L * st.u * .95, ey = dy / L * st.u * .95;
    const p = { x: a[0] - ex, y: a[1] - ey }, e = { x: b[0] + ex, y: b[1] + ey }, z = { x: p.x + (e.x - p.x) * q, y: p.y + (e.y - p.y) * q }, d = 'M' + p.x + ' ' + p.y + 'L' + z.x + ' ' + z.y; st.svg.innerHTML = q > 0 ? '<path d="' + d + '" stroke="#000" stroke-width="' + st.u * .46 + '"/><path d="' + d + '" stroke="#FFD430" stroke-width="' + st.u * .22 + '"/>' : ''; return [p, e];
  }
  function win(t, line) {
    buttons(false); st.over = true; st.line = line; st.busy = true; T.add(t, 1); T.setTurn(-1); say(T.names[t] + (/s$/i.test(T.names[t]) ? ' win!' : ' wins!'), t); const [p, e] = drawLine(0), hh = st.u * 2.1, secs = .95;
    S.fx('run', .28); st.go.el.hidden = false; st.run = { t: 0, secs }; st.go.dash(Object.assign({ h: hh }, p), Object.assign({ h: hh }, e), secs, () => {
      st.run = null; drawLine(1); c.sfx('fanfare'); line.forEach((k, i) => { st.cells[k].style.setProperty('--n', i); st.cells[k].classList.add('line'); }); st.grid.classList.add('won'); T.el.children[t].classList.add('party'); c.later(() => { st.go.el.hidden = true; st.svg.classList.add('bye'); }, 900);   // then the line goes, so everybody can see them dance
      c.later(() => { st.busy = false; ends(); }, 700);
    });
  }
  function ends() { T.setTurn(-1); st.dingBtn.hidden = true; st.no.hidden = true; st.newBtn.hidden = false; st.newBtn.classList.remove('in'); void st.newBtn.offsetWidth; st.newBtn.classList.add('in'); st.finish.hidden = false; st.row.hidden = false; }
  return {
    blurb: 'Two teams, two creatures. Pick a square and say the word: your creature jumps in. Three in a row wins!',
    init(ctx) {
      c = ctx; T = S.teams(c.teams(2)); st = { used: new Set(), n: 0, first: 0, cells: [], pop: S.host(), go: S.go(), who: WHO.map(l => l[rnd(l.length)]), grid: h('div', { class: 'pg-ng' }), svg: document.createElementNS('http://www.w3.org/2000/svg', 'svg') }; st.go.el.hidden = true; st.svg.setAttribute('class', 'pg-nl');
      T.el.classList.add('pg-nteams'); [...T.el.children].forEach((e, i) => e.append(S.img('cast/' + st.who[i], 'pg-nt')));
      st.dingBtn = S.button('Ding!', '#FFD430', 5, right, 'ding'); st.newBtn = S.button('New board', '#5BC763', 1, newBoard); st.newBtn.classList.add('n', 's'); st.no = S.small('Not yet', wrong); st.finish = S.small('Finish', () => c.finish()); st.row = h('div', { class: 'pg-nrow' }, st.no, st.finish);
      c.stage.append(st.root = h('div', { class: 'pg-root' }, st.grid, T.el, st.pop.el, st.pop.bub, st.dingBtn, st.newBtn, st.row, st.svg, st.go.el)); c.onResize(layout);
    },
    start() { newBoard(); c.loop(dt => { if (!st) return; st.pop.frame(dt); if (!st.go.el.hidden) st.go.frame(dt); if (st.run) { st.run.t += dt; drawLine(Math.min(1, st.run.t / st.run.secs)); } }); },
    destroy() { c = null; st = null; T = null; }
  };
});

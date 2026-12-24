'use strict';
/* ===================== POP DING GO: keep the test page's choices apart =====================
   Only new.html loads this file, straight after js/core/utilities.js. The word sets, pictures and class lists are the
   same ones as on the normal page. The choices (timer, teams, each game's options, theme, most-played games, ticked
   sets) are kept under their own names here, so trying things on this page never changes the normal page.
   The first time, the test page starts from a copy of the normal page's choices.
   When the new page becomes index.html, this file stays: 'pdg.opts' is then simply where the choices live. */
(() => {
  const get = LS.get, set = LS.set, SHARED = ['pickNames', 'pickDone', 'teamNames'], seen = {};
  const js = v => JSON.stringify(v), START = { teamNames: js(['Team A', 'Team B', 'Team C', 'Team D']) };
  LS.get = (k, d) => {
    if (k === 'wg.lesson') return get('pdg.lesson', d);
    if (k !== 'wg.opts') return get(k, d);
    const old = get('wg.opts', {}), o = Object.assign({}, get('pdg.opts', null) || old);
    SHARED.forEach(x => { if (old[x] !== undefined) o[x] = old[x]; seen[x] = o[x] === undefined ? START[x] : js(o[x]); });
    return o;
  };
  LS.set = (k, v) => {
    if (k === 'wg.lesson') return set('pdg.lesson', v);
    if (k !== 'wg.opts') return set(k, v);
    set('pdg.opts', v);
    // class lists and team names belong to both pages: pass on a change made here
    const changed = SHARED.filter(x => v[x] !== undefined && js(v[x]) !== seen[x]);
    if (!changed.length) return;
    const old = get('wg.opts', {}); changed.forEach(x => { old[x] = v[x]; seen[x] = js(v[x]); }); set('wg.opts', old);
  };
})();

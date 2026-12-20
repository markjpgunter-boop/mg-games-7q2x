'use strict';
/* ===================== CLASSROOM TIMER + STOPWATCH =====================
   A TV-friendly countdown timer and stopwatch accessible from the Library,
   Hub and in-game top bars. Can shrink to a live corner pill while running. */
const ClassTimer = (() => {
  const SAVE_KEY = 'wg.classTimer';
  const PRESETS = [[30, '30s'], [60, '1m'], [120, '2m'], [180, '3m'], [300, '5m'], [600, '10m']];
  const MIN_IDLE = 5000, MIN_RUN = 1000, MAX_MS = (99 * 60 + 59) * 1000;
  const COLS = ['#ffd23f', '#2563eb', '#15933f', '#ff8c1a', '#ef476f', '#ffffff'];

  const prefs = Object.assign({ mode: 'down', preset: 120, ticks: true }, LS.get(SAVE_KEY, {}));
  if (prefs.mode !== 'down' && prefs.mode !== 'sw') prefs.mode = 'down';
  if (!Number.isFinite(prefs.preset) || prefs.preset < 5) prefs.preset = 120;
  prefs.ticks = prefs.ticks !== false;

  // Countdown state
  let cdTotal = prefs.preset * 1000;
  let cdRem = cdTotal;
  let cdEnd = 0;
  let cdRun = false;
  let cdDone = false;
  let lastTick = 0;

  // Stopwatch state
  let swAcc = 0;
  let swStart = 0;
  let swRun = false;
  let laps = [];

  // UI state
  let isOpen = false;
  let isPill = false;
  let customOpen = false;
  let tickIv = 0;
  let fx = null;
  let fxRaf = 0;
  let fxLast = 0;
  let fxTimers = [];
  let fxUntil = 0;

  // DOM refs
  let back, box, tabDown, tabSw, pDown, pSw;
  let faceDown, barFill, presetRow, btnCustom, btnTicks, customBox, inMin, inSec;
  let actDownRun, actDownReset, actDownRestart, actDownClose;
  let faceSw, actSwRun, actSwLap, actSwReset, lapList;
  let pill, pillTime, pillToggle, pillClose;
  let triggerBtns = [];

  function savePrefs() {
    LS.set(SAVE_KEY, { mode: prefs.mode, preset: prefs.preset, ticks: prefs.ticks });
  }

  function clockSvg(cls) {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', cls || 'ct-ic');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2.4');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', '12'); c.setAttribute('cy', '13'); c.setAttribute('r', '8');
    const p1 = document.createElementNS(NS, 'path');
    p1.setAttribute('d', 'M12 9v4l2.8 2');
    const p2 = document.createElementNS(NS, 'path');
    p2.setAttribute('d', 'M9 2.5h6M12 2.5V5');
    s.append(c, p1, p2);
    return s;
  }

  function fmtDown(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60), r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function fmtSw(ms) {
    const totalTenths = Math.max(0, Math.floor(ms / 100));
    const d = totalTenths % 10;
    const totalS = Math.floor(totalTenths / 10);
    const s = totalS % 60;
    const totalM = Math.floor(totalS / 60);
    const m = totalM % 60;
    const hr = Math.floor(totalM / 60);
    if (hr > 0) return hr + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + d;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + d;
  }

  const getCdRem = () => cdRun ? Math.max(0, cdEnd - performance.now()) : cdRem;
  const getSwElapsed = () => swRun ? swAcc + (performance.now() - swStart) : swAcc;
  const anyRunning = () => cdRun || swRun;

  function ensureTicker() {
    if (anyRunning() && !tickIv) tickIv = setInterval(tick, 100);
    else if (!anyRunning() && tickIv) { clearInterval(tickIv); tickIv = 0; }
  }

  function clearFx() {
    fxTimers.forEach(clearTimeout);
    fxTimers = [];
    if (fxRaf) { cancelAnimationFrame(fxRaf); fxRaf = 0; }
    fxUntil = 0;
  }

  function sizeFx() {
    if (!fx || !box || !isOpen) return;
    const r = box.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) fx.size(r.width, r.height);
  }

  function celebrate() {
    clearFx();
    if (!fx || !box || !isOpen) return;
    sizeFx();
    const fire = (fxX, fxY, count) => {
      if (!isOpen || !box) return;
      const r = box.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      fx.size(r.width, r.height);
      const x = r.width * fxX, y = r.height * fxY, u = Math.min(r.width, r.height);
      fx.burst({ x, y, n: count, cols: COLS, sp: u * .75, up: u * .35, size: u * .026, life: 1.5, g: u * .85, shape: 'paper', drag: 1.3 });
      fx.burst({ x, y, n: Math.round(count * .45), cols: ['#ffd23f', '#ffffff', '#ff8c1a'], sp: u * .55, up: u * .25, size: u * .032, life: 1.25, g: u * .45, shape: 'star', drag: 1.6 });
    };
    fire(.5, .36, 36);
    fxTimers.push(setTimeout(() => fire(.2, .42, 28), 280));
    fxTimers.push(setTimeout(() => fire(.8, .42, 28), 600));
    fxUntil = performance.now() + 2900;
    fxLast = performance.now();
    const step = now => {
      if (!isOpen) { clearFx(); return; }
      const dt = Math.min(0.05, Math.max(0.001, (now - fxLast) / 1000));
      fxLast = now;
      fx.frame(dt);
      if (now < fxUntil) fxRaf = requestAnimationFrame(step);
      else { fx.frame(0.05); fxRaf = 0; }
    };
    fxRaf = requestAnimationFrame(step);
  }

  function renderLaps() {
    lapList.replaceChildren(...laps.map(l =>
      h('div', { class: 'ct-lap' },
        h('span', { class: 'ct-lap-n' }, 'Lap ' + l.n),
        h('span', { class: 'ct-lap-s' }, '+' + fmtSw(l.split)),
        h('span', { class: 'ct-lap-t' }, fmtSw(l.total)))
    ));
  }

  function syncTriggers() {
    const on = anyRunning();
    triggerBtns.forEach(b => { if (b) b.classList.toggle('on', on); });
  }

  function render() {
    const down = prefs.mode === 'down';
    tabDown.classList.toggle('on', down);
    tabSw.classList.toggle('on', !down);
    pDown.hidden = !down;
    pSw.hidden = down;

    // Countdown display
    const rem = getCdRem();
    const secLeft = rem / 1000;
    const frac = cdTotal > 0 ? clamp(rem / cdTotal, 0, 1) : 0;
    const isLow = !cdDone && rem > 0 && secLeft <= 10;
    const isWarn = !cdDone && !isLow && rem > 0 && (secLeft <= 30 || frac <= 0.25);

    faceDown.classList.toggle('done', cdDone);
    faceDown.classList.toggle('low', isLow);
    faceDown.classList.toggle('warn', isWarn);
    if (cdDone) {
      if (!faceDown.firstElementChild) faceDown.replaceChildren(h('span', { class: 'ct-up' }, "Time's up!"));
    } else {
      faceDown.textContent = fmtDown(rem);
    }
    barFill.style.width = (cdDone ? 0 : frac * 100) + '%';
    barFill.classList.toggle('low', cdDone || isLow);
    barFill.classList.toggle('warn', isWarn);

    const activePreset = Math.round(cdTotal / 1000);
    presetRow.querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', +b.dataset.sec === activePreset);
    });
    btnTicks.classList.toggle('on', prefs.ticks);
    btnTicks.textContent = '5s ticks: ' + (prefs.ticks ? 'On' : 'Off');
    btnCustom.classList.toggle('on', customOpen);
    customBox.hidden = !customOpen || cdDone;

    actDownRun.hidden = cdDone;
    actDownReset.hidden = cdDone;
    actDownRestart.hidden = !cdDone;
    actDownClose.hidden = !cdDone;
    actDownRun.textContent = cdRun ? 'Pause' : (rem < cdTotal && rem > 0 ? 'Resume' : 'Start');
    actDownRun.classList.toggle('primary', !cdRun);

    // Stopwatch display
    const swMs = getSwElapsed();
    faceSw.textContent = fmtSw(swMs);
    actSwRun.textContent = swRun ? 'Pause' : (swMs > 0 ? 'Resume' : 'Start');
    actSwRun.classList.toggle('primary', !swRun);
    actSwLap.disabled = swMs === 0 && !swRun;
    actSwReset.disabled = swMs === 0 && !swRun && !laps.length;

    // Corner pill
    if (pill) {
      pill.hidden = !isPill;
      const showDown = cdRun || (prefs.mode === 'down' && !swRun);
      pillTime.textContent = showDown ? fmtDown(rem) : fmtSw(swMs);
      const pillWarn = showDown && isWarn;
      const pillLow = showDown && (isLow || cdDone);
      pill.classList.toggle('warn', pillWarn);
      pill.classList.toggle('low', pillLow);
      const running = showDown ? cdRun : swRun;
      pillToggle.textContent = running ? 'Pause' : 'Go';
    }

    syncTriggers();
  }

  function finishCountdown() {
    cdRun = false;
    cdRem = 0;
    cdDone = true;
    lastTick = 0;
    ensureTicker();
    prefs.mode = 'down';
    if (!isOpen) {
      isPill = false;
      isOpen = true;
      back.hidden = false;
    }
    render();
    Sfx.play('chime');
    celebrate();
  }

  function tick() {
    if (cdRun) {
      const rem = cdEnd - performance.now();
      if (rem <= 0) {
        finishCountdown();
        return;
      }
      const s = Math.ceil(rem / 1000);
      if (prefs.ticks && s <= 5 && s > 0 && s !== lastTick) {
        lastTick = s;
        Sfx.play('softtick');
      }
    }
    render();
  }

  function setMode(m) {
    prefs.mode = m;
    savePrefs();
    render();
  }

  function setPreset(sec) {
    clearFx();
    cdRun = false;
    cdDone = false;
    lastTick = 0;
    const clamped = clamp(Math.round(sec), MIN_IDLE / 1000, MAX_MS / 1000);
    cdTotal = clamped * 1000;
    cdRem = cdTotal;
    if (PRESETS.some(([s]) => s === clamped)) prefs.preset = clamped;
    savePrefs();
    syncCustomInputs();
    ensureTicker();
    render();
  }

  function adjustCountdown(deltaMs) {
    clearFx();
    if (cdDone) {
      cdDone = false;
      cdRem = clamp(cdTotal + deltaMs, MIN_IDLE, MAX_MS);
      cdTotal = cdRem;
      syncCustomInputs();
      render();
      return;
    }
    if (cdRun) {
      const rem = Math.max(0, cdEnd - performance.now());
      const next = clamp(rem + deltaMs, MIN_RUN, MAX_MS);
      cdEnd = performance.now() + next;
      cdRem = next;
      if (next > cdTotal) cdTotal = next;
      lastTick = next > 5000 ? 0 : Math.ceil(next / 1000);
    } else {
      const next = clamp(cdRem + deltaMs, MIN_IDLE, MAX_MS);
      cdRem = next;
      cdTotal = next;
      lastTick = 0;
    }
    syncCustomInputs();
    render();
  }

  function syncCustomInputs() {
    if (!inMin || !inSec) return;
    const s = Math.max(0, Math.ceil((cdRun ? cdRem : cdTotal) / 1000));
    inMin.value = Math.floor(s / 60);
    inSec.value = s % 60;
  }

  function applyCustom() {
    const m = clamp(parseInt(inMin.value, 10) || 0, 0, 99);
    const s = clamp(parseInt(inSec.value, 10) || 0, 0, 59);
    let total = m * 60 + s;
    if (total < 5) total = 5;
    inMin.value = Math.floor(total / 60);
    inSec.value = total % 60;
    customOpen = false;
    setPreset(total);
  }

  function toggleCountdown() {
    Sfx.unlock();
    if (cdDone) {
      restartCountdown();
      return;
    }
    if (cdRun) {
      cdRem = Math.max(0, cdEnd - performance.now());
      cdRun = false;
    } else {
      if (cdRem <= 0) cdRem = cdTotal;
      cdEnd = performance.now() + cdRem;
      cdRun = true;
      lastTick = cdRem <= 5000 ? Math.ceil(cdRem / 1000) : 0;
    }
    ensureTicker();
    render();
  }

  function resetCountdown() {
    clearFx();
    cdRun = false;
    cdDone = false;
    cdRem = cdTotal;
    lastTick = 0;
    ensureTicker();
    render();
  }

  function restartCountdown() {
    clearFx();
    Sfx.unlock();
    cdDone = false;
    cdRem = cdTotal;
    cdEnd = performance.now() + cdTotal;
    cdRun = true;
    lastTick = cdRem <= 5000 ? Math.ceil(cdRem / 1000) : 0;
    ensureTicker();
    render();
  }

  function toggleStopwatch() {
    Sfx.unlock();
    if (swRun) {
      swAcc += performance.now() - swStart;
      swRun = false;
    } else {
      swStart = performance.now();
      swRun = true;
    }
    ensureTicker();
    render();
  }

  function lapStopwatch() {
    const total = getSwElapsed();
    if (total <= 0) return;
    const prev = laps.length ? laps[0].total : 0;
    laps.unshift({ n: laps.length + 1, split: Math.max(0, total - prev), total });
    renderLaps();
    render();
  }

  function resetStopwatch() {
    swRun = false;
    swAcc = 0;
    swStart = 0;
    laps = [];
    renderLaps();
    ensureTicker();
    render();
  }

  function open() {
    build();
    Sfx.unlock();
    isPill = false;
    isOpen = true;
    back.hidden = false;
    render();
    if (cdDone) sizeFx();
  }

  function shrink() {
    if (!back) return;
    clearFx();
    isOpen = false;
    back.hidden = true;
    isPill = true;
    render();
  }

  function close() {
    if (!back) return;
    clearFx();
    if (cdRun) { cdRem = Math.max(0, cdEnd - performance.now()); cdRun = false; }
    if (swRun) { swAcc += performance.now() - swStart; swRun = false; }
    ensureTicker();
    isOpen = false;
    isPill = false;
    back.hidden = true;
    render();
  }

  function stepInput(inp, delta, min, max) {
    inp.value = clamp((parseInt(inp.value, 10) || 0) + delta, min, max);
  }

  function build() {
    if (back) return;

    tabDown = h('button', { class: 'seg-b', type: 'button', onclick: () => setMode('down') }, 'Countdown');
    tabSw = h('button', { class: 'seg-b', type: 'button', onclick: () => setMode('sw') }, 'Stopwatch');

    faceDown = h('div', { class: 'ct-face' }, fmtDown(cdRem));
    barFill = h('div', { class: 'ct-fill' });

    presetRow = h('div', { class: 'ct-presets' },
      PRESETS.map(([sec, lbl]) => h('button', {
        class: 'btn', type: 'button', 'data-sec': sec, onclick: () => setPreset(sec)
      }, lbl))
    );

    btnCustom = h('button', {
      class: 'btn sm', type: 'button',
      onclick: () => { customOpen = !customOpen; if (customOpen) syncCustomInputs(); render(); }
    }, 'Custom');

    btnTicks = h('button', {
      class: 'btn sm', type: 'button',
      onclick: () => { prefs.ticks = !prefs.ticks; savePrefs(); render(); }
    }, '5s ticks: On');

    inMin = h('input', { class: 'inp', type: 'number', min: '0', max: '99', inputmode: 'numeric', 'aria-label': 'Minutes', value: Math.floor(cdTotal / 60000) });
    inSec = h('input', { class: 'inp', type: 'number', min: '0', max: '59', inputmode: 'numeric', 'aria-label': 'Seconds', value: Math.floor((cdTotal % 60000) / 1000) });
    const onEnter = e => { if (e.key === 'Enter') applyCustom(); };
    inMin.addEventListener('keydown', onEnter);
    inSec.addEventListener('keydown', onEnter);

    customBox = h('div', { class: 'ct-custom', hidden: true },
      h('div', { class: 'ct-field' },
        h('button', { class: 'btn sm ct-step', type: 'button', 'aria-label': 'Minus 1 minute', onclick: () => stepInput(inMin, -1, 0, 99) }, '−'),
        inMin,
        h('span', null, 'min'),
        h('button', { class: 'btn sm ct-step', type: 'button', 'aria-label': 'Plus 1 minute', onclick: () => stepInput(inMin, 1, 0, 99) }, '+')),
      h('div', { class: 'ct-field' },
        h('button', { class: 'btn sm ct-step', type: 'button', 'aria-label': 'Minus 5 seconds', onclick: () => stepInput(inSec, -5, 0, 59) }, '−'),
        inSec,
        h('span', null, 'sec'),
        h('button', { class: 'btn sm ct-step', type: 'button', 'aria-label': 'Plus 5 seconds', onclick: () => stepInput(inSec, 5, 0, 59) }, '+')),
      h('button', { class: 'btn primary sm', type: 'button', onclick: applyCustom }, 'Set')
    );

    actDownRun = h('button', { class: 'btn primary big', type: 'button', onclick: toggleCountdown }, 'Start');
    actDownReset = h('button', { class: 'btn big', type: 'button', onclick: resetCountdown }, 'Reset');
    actDownRestart = h('button', { class: 'btn good big', type: 'button', hidden: true, onclick: restartCountdown }, 'Restart');
    actDownClose = h('button', { class: 'btn big', type: 'button', hidden: true, onclick: close }, 'Close');

    pDown = h('div', { class: 'ct-panel' },
      faceDown,
      h('div', { class: 'ct-bar' }, barFill),
      presetRow,
      h('div', { class: 'ct-adj' },
        h('button', { class: 'btn sm', type: 'button', onclick: () => adjustCountdown(-60000) }, '−1m'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => adjustCountdown(-10000) }, '−10s'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => adjustCountdown(10000) }, '+10s'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => adjustCountdown(60000) }, '+1m'),
        btnCustom,
        btnTicks),
      customBox,
      h('div', { class: 'ct-acts' }, actDownRun, actDownReset, actDownRestart, actDownClose)
    );

    faceSw = h('div', { class: 'ct-face' }, '00:00.0');
    actSwRun = h('button', { class: 'btn primary big', type: 'button', onclick: toggleStopwatch }, 'Start');
    actSwLap = h('button', { class: 'btn big', type: 'button', onclick: lapStopwatch }, 'Lap');
    actSwReset = h('button', { class: 'btn big', type: 'button', onclick: resetStopwatch }, 'Reset');
    lapList = h('div', { class: 'ct-laps' });

    pSw = h('div', { class: 'ct-panel', hidden: true },
      faceSw,
      h('div', { class: 'ct-acts' }, actSwRun, actSwLap, actSwReset),
      lapList
    );

    box = h('div', { class: 'ct-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Timer and stopwatch' },
      h('div', { class: 'ct-head' },
        h('div', { class: 'seg ct-tabs' }, tabDown, tabSw),
        h('span', { class: 'ct-head-gap' }),
        h('button', { class: 'btn sm', type: 'button', onclick: shrink }, 'Shrink'),
        h('button', { class: 'btn sm', type: 'button', 'aria-label': 'Close timer', onclick: close }, '✕')),
      pDown,
      pSw
    );

    fx = makeParticles(box);

    back = h('div', {
      class: 'ct-back', hidden: true,
      onpointerdown: e => { if (e.target === back) { if (anyRunning()) shrink(); else close(); } }
    }, box);

    pillTime = h('span', null, fmtDown(cdRem));
    pillToggle = h('button', {
      class: 'btn sm ct-pill-b', type: 'button',
      onclick: () => { if (cdRun || (prefs.mode === 'down' && !swRun)) toggleCountdown(); else toggleStopwatch(); }
    }, 'Pause');
    pillClose = h('button', {
      class: 'btn sm ct-pill-b', type: 'button', 'aria-label': 'Stop and close timer', onclick: close
    }, '✕');
    pill = h('div', { class: 'ct-pill', hidden: true },
      h('button', { class: 'ct-pill-open', type: 'button', 'aria-label': 'Open timer', onclick: open },
        clockSvg('ct-ic'), pillTime),
      pillToggle,
      pillClose
    );

    document.body.append(back, pill);

    window.addEventListener('resize', sizeFx);
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen) {
        if (anyRunning()) shrink();
        else close();
      }
    });
  }

  function init() {
    const libBtn = $('#btn-timer');
    const hubBtn = $('#hub-timer');
    const gameBtn = $('#g-clock');
    triggerBtns = [libBtn, hubBtn, gameBtn].filter(Boolean);
    if (libBtn) { libBtn.replaceChildren(clockSvg('ct-ic'), 'Timer'); libBtn.onclick = open; }
    if (hubBtn) { hubBtn.replaceChildren(clockSvg('ct-ic'), 'Timer'); hubBtn.onclick = open; }
    if (gameBtn) { gameBtn.replaceChildren(clockSvg('gb-i')); gameBtn.onclick = open; }
    syncTriggers();
  }

  return { init, open, shrink, close };
})();

/* Made by tools/build_new.py from js/games/treasure-hunt.js: do not edit by hand (tools/pdg_patches.py). */
'use strict';
const TH_ART = {"island": "pics/treasure-island/island.jpg", "chest": "pics/treasure-island/chest.png", "crown": "pics/treasure-island/crown.png", "gem": "pics/treasure-island/gem.png", "coins": "pics/treasure-island/coins.png", "key": "pics/treasure-island/key.png", "map": "pics/treasure-island/map.png"};
const TH_LAND = ["0000000000000000000000000000", "0000000000000000000000000000", "0000000000000111111000000000", "0000000111111111111111100000", "0000011111111111111111110000", "0000111111111111111111111000", "0000111111101111111111111000", "0000111111110111111111110000", "0000111111111011111111110000", "0000111111111001111111110000", "0001111111111011111111111000", "0011111111111001111111111100", "0011111111111110001111111100", "0001111111111111110111111100", "0000111111111111110111111000", "0000111000111111111011100000", "0000000001101111111100000000", "0000000011001111111000000000", "0000000000001111110000110100", "0000000000011111110001111100", "0000000000011111100000111100", "0000000000011110000000011000", "0000000000000000000000000000", "0000000000000000000000000000"];
/* Snowy village pictures (Gemini, Dec 2026; source files in Desktop → Word Games → Snowy village) */
const TH_SNOW = {"sleigh": "pics/snowy-village/sleigh.webp", "map": "pics/snowy-village/map.jpg", "bg": "pics/snowy-village/bg-village.webp", "mugHot": "pics/snowy-village/mug-hot.webp", "mugWarm": "pics/snowy-village/mug-warm.webp", "mugCold": "pics/snowy-village/mug-cold.webp", "baubleA": "pics/snowy-village/bauble-red.webp", "baubleB": "pics/snowy-village/bauble-green.webp", "baubleC": "pics/snowy-village/bauble-blue.webp", "baubleD": "pics/snowy-village/bauble-gold.webp", "holly": "pics/snowy-village/holly.webp", "woodSign": "pics/snowy-village/wood-sign.webp", "present": "pics/snowy-village/present.webp", "stocking": "pics/snowy-village/stocking.webp", "bell": "pics/snowy-village/bell.webp", "star": "pics/snowy-village/star.webp", "key": "pics/snowy-village/key.webp", "letter": "pics/snowy-village/letter.webp", "santa": "pics/snowy-village/santa.webp", "elf": "pics/snowy-village/elf.webp", "frost": "pics/snowy-village/frost.webp", "dig1": "pics/snowy-village/dig1.webp", "dig2": "pics/snowy-village/dig2.webp", "dig3": "pics/snowy-village/dig3.webp", "dig4": "pics/snowy-village/dig4.webp", "laugh": "pics/snowy-village/laugh.webp", "annoyed": "pics/snowy-village/annoyed.webp", "ears": "pics/snowy-village/ears.webp", "squirm": "pics/snowy-village/squirm.webp", "beaten": "pics/snowy-village/beaten.webp"};
/* New Year hill pictures (Gemini, 15 Dec 2026: map, treasures and Lucky the sheep in the chat "Japanese New Year Grid", Mr Wobble's new poses
   in "Mr Wobble Grid"; his other poses are Boss battle's pics/boss/w-…) */
const TH_HILL = {"map": "pics/new-year-hill/map.jpg", "bg": "pics/boss/bg-shrine.webp", "bag": "pics/new-year-hill/bag.webp", "envelope": "pics/new-year-hill/envelope.webp", "coin": "pics/new-year-hill/coin.webp", "arrow": "pics/new-year-hill/arrow.webp", "charm": "pics/new-year-hill/charm.webp", "cat": "pics/new-year-hill/cat.webp", "brush": "pics/new-year-hill/brush.webp", "omikuji": "pics/new-year-hill/omikuji.webp", "fortune": "pics/new-year-hill/fortune.webp", "sheep": "pics/new-year-hill/sheep.webp", "cheer": "pics/new-year-hill/cheer.webp", "dig1": "pics/new-year-hill/dig1.webp", "dig2": "pics/new-year-hill/dig2.webp", "dig3": "pics/new-year-hill/dig3.webp", "dig4": "pics/new-year-hill/dig4.webp", "back": "pics/new-year-hill/w-back.webp", "peek": "pics/new-year-hill/w-peek.webp", "fallen": "pics/new-year-hill/w-fallen.webp", "roll": "pics/new-year-hill/w-roll.webp", "bags": "pics/new-year-hill/w-bags.webp", "proud": "pics/new-year-hill/w-proud.webp", "laugh": "pics/boss/w-laugh.webp", "annoyed": "pics/boss/w-annoyed.webp", "ears": "pics/boss/w-ears.webp", "squirm": "pics/boss/w-squirm.webp", "beaten": "pics/boss/w-beaten.webp", "happy": "pics/boss/w-happy.webp", "sneaky": "pics/boss/w-sneaky.webp", "point": "pics/boss/w-point.webp", "shock": "pics/boss/w-shock.webp", "wobble": "pics/boss/w-laugh.webp", "cry": "pics/boss/w-cry.webp"};
const TH_HILL_LAND = ["0000000000000000000000000000", "0000000000000001111110000000", "0000000000000001111110000000", "0000000000110111111111011000", "0000000000011111111111011000", "0000100000011111111111111000", "0011110000111111111111111101", "1111111011111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111100000", "1111111111111111111111100000", "1111111111111111111111100000", "1111111111111111111111100000", "1111111111111111111111100000", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111"];
const TH_SNOW_LAND = ["0000000000000000000000000111", "0000000000000000000000001111", "0011111111111111111111111111", "1111011111111111111111111111", "1000000011111111111111111111", "1100000111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111111111111", "1111111111111111111001111111", "1111111111111111000011111111", "1111111111111111111111111111", "1111111111110011111111111111", "1111111110000111111111111111", "1111110000111111111111111111", "1111100011111111111111111111", "1100001111111111111111111111", "0000011111111111111111111111", "0000011111111111111111111111", "0000111111111111111111111111", "0001111111111111111111111111", "0011111111111111111111111111"];
/* ---------- 12t. TREASURE HUNT (pirate island or snowy village) ----------
   A grid over a map picture. Columns are categories (one set split up, or the teacher's
   chosen sets, like Jeopardy). Tap a square: a question card opens. Everyone answers
   (whiteboards), then the teacher taps Right or Wrong.
   Right: dig the square. It shows Hot (1 square away), Warm (2) or Cold, or a treasure.
   Wrong: the danger comes one step closer (the tide on the island, the snowstorm in the village).
   Treasures hide only on land squares (a 28 x 24 land map of each picture).
   Extra treasures are offered one at a time after the first ones are found.
   Teams option: teams take turns choosing a square; a dig is +1, a treasure +5.
   Options added Dec 2026 (see the project spec "treasure-hunt-snowy-village-spec"):
   - Map: pirate island or snowy village (Gemini pictures, TH_ART / TH_SNOW).
   - Map size: auto (from the number of words) or a fixed grid.
   - Landmark clues: a dug square also gives an English clue ("Go east!", "It's near the bridge.").
   - Traps and bonuses hidden in some squares.
   - Easy question types: Quick flash, Blur reveal (A–D), Speed race, Memory order.
   - Digging elf (snowy village) when the answer is right.
   - Story intro (snowy village): Mr Frost stole Santa's presents.
   - Workout break after 10 or 15 minutes (the teacher's YouTube link, or built-in moves).
   - Karaoke square (snowy village): sing "We Wish You a Merry Christmas" to beat Mr Frost
     (the microphone measures how loud the class sings). Since Phase 3 (10 Dec 2026) any song from a list of YouTube
     karaoke links too, and Captain Grumble on the island (TH_VILLAINS in th-breaks.js).
   - Game squares (th-minis.js) and breaks every few squares (th-breaks.js): placeGames(), runBreak(), finishOwn(). */
const TH_MAPS = {
  island: {
    art: () => TH_ART, bg: 'island', land: () => TH_LAND, cls: '',
    treasures: [
      { k: 'chest', name: 'treasure chest' }, { k: 'crown', name: 'crown' }, { k: 'gem', name: 'diamond' },
      { k: 'coins', name: 'bag of gold' }, { k: 'key', name: 'golden key', extra: true }, { k: 'map', name: 'old map', extra: true }],
    find: 'Find the treasure!', danger: { name: 'The tide', head: '🌊 The tide is coming in…', until: 'until the tide comes in', full: 'The tide is in!', loseT: '🌊 The tide came in!', loseP: 'The treasure is under the water. Try again!' },
    win: { t: '🏴‍☠️ You found all the treasure!', img: 'chest', p: 'The pirates are rich! ', more: 'One more treasure! 🗝️' },
    landmarks: [
      { n: 'the volcano', e: '🌋', x: .32, y: .25 }, { n: 'Skull Rock', e: '💀', x: .17, y: .47 }, { n: 'the waterfall', e: '💦', x: .46, y: .34 },
      { n: 'the shipwreck', e: '⚓', x: .82, y: .56 }, { n: 'the jetty', e: '🪵', x: .33, y: .7 }, { n: 'the river', e: '🏞️', x: .62, y: .55 },
      { n: 'the pirate ship', e: '🏴‍☠️', x: .84, y: .8 }, { n: 'the palm trees', e: '🌴', x: .75, y: .25 }],
    traps: [{ e: '🦈', t: 'Shark!', p: 'A shark! The tide comes in 2 steps!' }, { e: '🦀', t: 'Crab attack!', p: 'Snap snap! The tide comes in 2 steps!' }],
    bonus: { free: ['🦜', 'A parrot!', 'The parrot helps you. Dig any square – no question!'], back: ['☀️', 'Sunshine!', 'The sun is out. The tide goes back 2 steps!'], map: ['🗺️', 'A map piece!', ''] }
  },
  snow: {
    art: () => TH_SNOW, bg: 'map', land: () => TH_SNOW_LAND, cls: 'th-snowmap',
    treasures: [
      { k: 'present', name: 'present' }, { k: 'stocking', name: 'stocking' }, { k: 'bell', name: 'jingle bell' },
      { k: 'star', name: 'star' }, { k: 'key', name: 'golden key', extra: true }, { k: 'letter', name: 'Santa\'s letter', extra: true }],
    find: 'Find the presents!', danger: { name: 'The snowstorm', plural: true, head: '❄️ The snowstorm is coming…', until: 'until the snowstorm comes', full: 'The snowstorm is here!', loseT: '❄️ The snowstorm came!', loseP: 'The presents are under the snow. Try again!' },
    win: { t: '🎅 You found all the presents!', img: 'present', p: 'Santa is so happy! Christmas is saved! ', more: 'One more present! 🗝️' },
    landmarks: [
      { n: 'the frozen pond', e: '🧊', x: .17, y: .2 }, { n: 'the Christmas tree', e: '🎄', x: .49, y: .18 }, { n: 'the clock tower', e: '🕰️', x: .67, y: .25 },
      { n: 'the bakery', e: '🥨', x: .17, y: .52 }, { n: 'the bridge', e: '🌉', x: .52, y: .55 }, { n: 'the forest', e: '🌲', x: .88, y: .5 },
      { n: 'the snowman', e: '⛄', x: .36, y: .78 }, { n: 'the sledge hill', e: '🛷', x: .84, y: .17 }, { n: 'Santa\'s workshop', e: '🎁', x: .83, y: .78 }],
    traps: [{ e: '☃️', t: 'Snowball!', p: 'Splat! A big snowball! The snowstorm comes 2 steps closer!' }, { e: '🧊', t: 'Thin ice!', p: 'Crack! The ice breaks! The snowstorm comes 2 steps closer!' }],
    bonus: { free: ['☕', 'Hot cocoa!', 'Yum! You feel strong. Dig any square – no question!'], back: ['🚜', 'Snowplough!', 'The snowplough clears the snow. The snowstorm goes back 2 steps!'], map: ['🗺️', 'A map piece!', ''] }
  },
  /* New Year hill (15 Dec 2026): a shrine and a temple bell tower on one hill. Mr Wobble (Boss battle's daruma) took the lucky bags.
     Danger = the New Year bell: 108 bongs at midnight. Helper = Lucky the sheep (2027 is the Year of the Sheep), who digs.
     The ink brush is always the last treasure (hidden only when the others are found): with it the class can paint his other eye. */
  shrine: {
    art: () => TH_HILL, bg: 'map', land: () => TH_HILL_LAND, cls: 'th-hillmap', dig: true, voiced: true,
    treasures: [
      { k: 'bag', name: 'lucky bag' }, { k: 'envelope', name: 'red envelope' }, { k: 'coin', name: 'lucky coin' }, { k: 'brush', name: 'ink brush', last: true },
      { k: 'arrow', name: 'lucky arrow', extra: true }, { k: 'charm', name: 'lucky charm', extra: true }, { k: 'cat', name: 'lucky cat', extra: true }],
    find: 'Find the New Year treasures!',
    danger: { name: 'The bell', plural: true, bell: true, head: '🔔 The New Year bell…', until: 'until midnight', full: 'Bong! It\'s midnight!', loseT: '🔔 Bong! 108! It\'s midnight!', loseP: 'Mr Wobble took the lucky bags! Try again!' },
    win: { t: '🎍 You found the New Year treasures!', img: 'bag', p: 'Lucky the sheep is so happy! Now you can paint Mr Wobble\'s other eye! ', more: 'One more treasure! 🏹' },
    landmarks: [
      { n: 'the big red gate', e: '⛩️', x: .16, y: .74 }, { n: 'the bell tower', e: '🔔', x: .13, y: .34 }, { n: 'the shrine', e: '🎍', x: .63, y: .19 },
      { n: 'the long steps', e: '🪜', x: .48, y: .41 }, { n: 'the stone lanterns', e: '🏮', x: .25, y: .57 }, { n: 'the fortune tree', e: '🌳', x: .59, y: .57 },
      { n: 'the red bridge', e: '🌉', x: .87, y: .49 }, { n: 'the koi pond', e: '🐟', x: .93, y: .62 }, { n: 'the food stalls', e: '🍡', x: .71, y: .86 }],
    traps: [
      { e: '🔴', t: 'Mr Wobble!', p: 'Mr Wobble rolls across the hill! The bell comes 2 steps closer to midnight!', fx: 'roll', snd: 'h-roll', say: ['wobble', 'Coming through! Wibble wobble!'] },
      { e: '🍡', t: 'Sticky mochi!', p: 'Your feet are stuck in mochi! The bell comes 2 steps closer to midnight!', fx: 'mochi', snd: 'w-mochi' },
      { e: '🌬️', t: 'New Year wind!', p: 'Whoosh! The wind blows the clue away! The bell comes 2 steps closer to midnight!', fx: 'wind', clearClue: true }],
    bonusKinds: ['free', 'back', 'map', 'fortune'],
    bonus: { free: ['🦁', 'Lion dance!', 'The lion bit your head! That\'s good luck! Dig any square – no question!', 'w-lion', ['sheep', 'The lion bit your head! That\'s good luck!']],
      back: ['🐑', 'Lucky the sheep!', 'Lucky holds the bell rope. The bell goes back 2 steps!', 'w-sheep'],
      map: ['💌', 'A New Year card!', ''], fortune: ['📜', 'Fortune paper!', '', 'w-fortune'] }
  }
};
/** Grid sizes for the Map size option (columns x rows). */
/** Mark's default videos (used until a different link is saved in "YouTube videos"; type none for no video). */
const TH_LINKS = { w: 'https://www.youtube.com/watch?v=LLXGMDf7fS4', k: 'https://www.youtube.com/watch?v=hNkvV4PR-q0' };
const TH_SIZES = { s: [4, 4], m: [5, 5], l: [7, 6] };
const TH_STORY = [
  ['elf', 'Oh no! Santa\'s presents are gone!'],
  ['frost', 'Ha ha ha! I am Mr Frost. I took the presents! I hid them in the snow!'],
  ['santa', 'Oh dear! And a big snowstorm is coming!'],
  ['santa', 'Please help me! Find the presents before the snow covers the village!'],
  ['elf', 'Answer the questions, and we can dig. Let\'s go!']
];
const TH_MOVES = [
  ['🦌', 'Jump like a reindeer!'], ['⛄', 'Stomp like a snowman!'], ['🔔', 'Shake like a jingle bell!'],
  ['🎅', 'Ho ho ho! Hold your tummy and laugh!'], ['⭐', 'Stretch up like a star!'], ['🛷', 'Run on the spot!'],
  ['❄️', 'Spin like a snowflake!'], ['🎁', 'Squat down small, then jump up big!']];
/* "We Wish You a Merry Christmas" (traditional): one syllable for each note of XMAS_TUNES[1]
   (the pickup "We" and then the melody). */
const TH_SONG = ['We', 'wish', 'you', 'a', 'mer-', 'ry', 'Christ-', 'mas,', 'we', 'wish', 'you', 'a', 'mer-', 'ry', 'Christ-', 'mas,',
  'we', 'wish', 'you', 'a', 'mer-', 'ry', 'Christ-', 'mas', 'and', 'a', 'hap-', 'py', 'new', 'year!'];   // "-": the word goes on
const TH_SONG_LINES = [[0, 8], [8, 16], [16, 24], [24, 30]];   // syllable ranges for the four lines on screen

/* Two games share this engine (Mark, 10 Dec 2026: Eiken completely separate, so Treasure hunt's options stay simple):
   'treasure' = the word-set game in every set's menu; 'eikenhunt' = the Eiken treasure hunt, only in the Eiken section (js/core/eiken-section.js). */
const makeTreasureHunt = EK => {
  let c = null, st = null, T = null;
  const COLS = 'ABCDEFG';
  const cfg = () => (O.game.treasure = O.game.treasure || {});
  const link = k => { const v = cfg()[k + 'link']; return v === undefined || v === '' ? TH_LINKS[k] : v; };
  const chosenSets = () => (cfg().sets || []).map(id => APP.sets.find(s => s.id === id)).filter(s => s && validItems(s).length >= 2).slice(0, 7);
  const same = (a, b) => c.word(a).toLowerCase() === c.word(b).toLowerCase();
  const M = () => st.map0;            // the chosen map (TH_MAPS entry)
  const ART = k => M().art()[k] || '';
  const snow = () => st && st.mapKey === 'snow';
  const hill = () => st && st.mapKey === 'shrine';
  const gateVoice = () => snow() ? 'elf' : hill() ? 'sheep' : 'lily';
  const DNG = () => M().danger.name;          // 'The tide' / 'The snowstorm' / 'The bell'
  /** A character line: the New Year hill uses voices/lines.json (who|text, ChunkVoice); the snowy village its own clips. */
  function talk(who, text) { if (M().voiced) { stopVoice(); return ChunkVoice.say(who, text); } voice(who, text); return Promise.resolve(); }
  /** New Year hill: how many times the bell has rung (108 = midnight). */
  const bongs = () => Math.round(108 * Math.min(st.tide, st.tideMax) / st.tideMax);
  /** Eiken grade (5, 4 or 3) for a team, or for the whole class (team -1). */
  const levels = () => { const l = cfg().levels; return Array.isArray(l) ? l : []; };
  function levelOf(team) {
    if (!EK || team < 0 || !T) return +(c && c.g.level) || 5;
    const v = +levels()[team]; return [5, 4, 3].includes(v) ? v : (+(c && c.g.level) || 5);
  }
  function setLevel(team, v) { const l = levels().slice(); while (l.length < 4) l.push(+(c && c.g.level) || 5); l[team] = v; cfg().levels = l; saveOpts(); }
  /** The map's villain (karaoke, rock-paper-scissors) and his voice. */
  const VIL = () => TH_VILLAINS[st.mapKey];
  function vsay(text) { if (VIL().who === 'frost') { voice('frost', text); return Promise.resolve(); } stopVoice(); return ChunkVoice.say(VIL().who, text); }
  /** Karaoke songs: Mark's list (name + YouTube link), then the built-in Christmas song. */
  const songs = () => {
    const l = (cfg().songs || []).map(s => ({ n: norm(s.n) || 'Song', id: ytId(s.u) })).filter(s => s.id);
    return cfg().songXmas === false ? l : l.concat([{ n: 'We Wish You a Merry Christmas', xmas: true }]);
  };
  const eikenOn = () => EK;
  /** The Eiken question types that are ticked (reading and listening together). */
  const eikenKinds = g => [].concat(g.ekinds || []);
  const listenOn = g => EK && eikenKinds(g).some(k => ['reply', 'over', 'pic'].includes(k));
  const gamesOn = g => ['few', 'some', 'lots'].includes(g.gsq), breaksOn = g => +g.brk > 0;

  /** Question type for one square: a random one of the ticked types that suits this word.
      Star squares (Dec 2026) take a harder type: rank 2 for one star, rank 3 for two or three. */
  function kindFor(it, kinds, speak, stars) {
    const env = { speak, pool: c ? c.pool : [] };
    const can = Object.values(TH_CHALLENGES).filter(ch => ch.word && ch.can(it, env)).map(ch => ch.id);
    if (!can.length) return 'read';
    let want = (Array.isArray(kinds) ? kinds : [kinds]).filter(k => can.includes(k));
    if (stars) {
      const need = stars >= 2 ? 3 : 2, rk = k => TH_CHALLENGES[k].rank || 1;
      const hard = want.filter(k => rk(k) >= need), hard2 = can.filter(k => rk(k) >= need);
      if (hard.length) want = hard; else if (hard2.length) want = hard2;
      else { const top = Math.max(...can.map(rk)); want = can.filter(k => rk(k) === top); }
    }
    if (want.length) return want[rnd(want.length)];
    return can.includes('say') ? 'say' : can[0];   // none of the ticked types suits this word
  }
  /** Columns x rows, and the words for each column. */
  function buildGrid(set, g) {
    const sets = g.cats === 'sets' ? chosenSets() : [];
    const fixed = TH_SIZES[g.size];
    const cats = [];
    if (sets.length >= 2) {
      const R = fixed ? fixed[1] : clamp(Math.max(...sets.map(s => validItems(s).length)), 4, 6);
      sets.forEach(s => { const v = shuffle(validItems(s)); cats.push({ name: s.title.replace(/^.*·\s*/, ''), items: Array.from({ length: R }, (_, r) => v[r % v.length]), pool: v }); });
    } else {
      const v = shuffle(validItems(set)), n = v.length;
      const C = fixed ? fixed[0] : clamp(Math.round(Math.sqrt(n * 7 / 6)), 3, 7), R = fixed ? fixed[1] : clamp(Math.ceil(n / C), 4, 6);
      for (let ci = 0; ci < C; ci++) cats.push({ name: '', items: Array.from({ length: R }, (_, r) => v[(ci * R + r) % n]), pool: v });
    }
    return cats;
  }
  async function pickSets() {
    const chosen = new Set(cfg().sets || []);
    const rows = APP.sets.slice().sort((a, b) => a.title.localeCompare(b.title)).map(s => {
      const n = validItems(s).length, ok = n >= 2, cb = h('input', { type: 'checkbox', checked: ok && chosen.has(s.id), disabled: !ok });
      return { id: s.id, ok, cb, el: h('label', { class: 'chk' }, cb, s.title + ' (' + plural(n, 'word') + ')') };
    });
    const limit = () => { const full = rows.filter(r => r.cb.checked).length >= 7; rows.forEach(r => { if (r.ok && !r.cb.checked) r.cb.disabled = full; }); };
    rows.forEach(r => r.cb.addEventListener('change', limit)); limit();
    const ok = await modal({
      title: 'Choose 2 to 7 column sets', wide: true,
      body: h('div', null, h('p', null, 'Each word set you tick becomes one column on the map (for example Unit 7, Unit 8 and Unit 9).'), rows.map(r => r.el)),
      buttons: [{ label: 'Cancel', value: null }, { label: 'Save', value: 1, kind: 'primary' }]
    });
    if (!ok) return;
    cfg().sets = rows.filter(r => r.cb.checked).map(r => r.id);
    cfg().cats = cfg().sets.length >= 2 ? 'sets' : 'auto';
    if (cfg().sets.length === 1) toast('Tick at least 2 sets to use them as columns.');
    saveOpts();
  }
  /** Each team's Eiken grade (also changeable in the game by tapping it on the scoreboard). */
  async function gradesDialog() {
    const n = clamp(+O.teamCount || 2, 2, 4), def = +(gopt(Games.get('eikenhunt')).level) || 5, cur = levels();
    const rows = Array.from({ length: n }, (_, i) => {
      const sel = h('select', { class: 'sel' }, [5, 4, 3].map(v => h('option', { value: v }, v + '級')));
      sel.value = String([5, 4, 3].includes(+cur[i]) ? +cur[i] : def);
      return { sel, el: h('label', { class: 'chk' }, h('b', { style: 'min-width:7em;display:inline-block' }, norm((O.teamNames || [])[i]) || TEAM_DEFAULT[i]), sel) };
    });
    const ok = await modal({ title: 'Eiken grade for each team', body: h('div', null, h('p', null, 'Each team gets questions from its own grade. You can also tap a team\'s grade on the scoreboard during the game.'), rows.map(r => r.el)),
      buttons: [{ label: 'Cancel', value: null }, { label: 'Save', value: 1, kind: 'primary' }] });
    if (!ok) return;
    const l = levels().slice(); rows.forEach((r, i) => { l[i] = +r.sel.value; }); cfg().levels = l; saveOpts();
  }
  /** YouTube links for the workout break and the karaoke "listen first" video. */
  async function pickLinks() {
    const w = h('input', { type: 'url', class: 'inp', placeholder: 'https://www.youtube.com/watch?v=…', value: link('w'), style: 'width:100%' });
    const k = h('input', { type: 'url', class: 'inp', placeholder: 'https://www.youtube.com/watch?v=…', value: link('k'), style: 'width:100%' });
    const ok = await modal({
      title: 'YouTube videos', wide: true,
      body: h('div', null,
        h('p', null, h('b', null, '🏃 Workout video'), h('br'), 'Plays in the workout break (Workout break option). Type none to use the built-in Christmas moves instead.'), w,
        h('p', null, h('b', null, '🎤 Song video (listen first)'), h('br'), 'Plays before the karaoke, so the class can listen first (snowy village, Karaoke option).'), k,
        h('p', null, h('small', null, 'Tip: sign in to YouTube Premium on the iPad for no adverts. Some videos can\'t play inside other sites: then use "Open on YouTube".'))),
      buttons: [{ label: 'Cancel', value: null }, { label: 'Save', value: 1, kind: 'primary' }]
    });
    if (!ok) return;
    cfg().wlink = w.value.trim(); cfg().klink = k.value.trim(); saveOpts();
  }
  /** Karaoke songs (Phase 3): a name and a YouTube karaoke link each; the words come from the video. */
  async function pickSongs() {
    const rows = [], list = h('div', { class: 'th-songs' });
    const row = s => {
      const n = h('input', { type: 'text', class: 'inp', placeholder: 'Song name', value: s.n || '' }), u = h('input', { type: 'url', class: 'inp', placeholder: 'https://www.youtube.com/watch?v=…', value: s.u || '' });
      const x = { n, u, el: h('div', { class: 'th-song' }, n, u, h('button', { class: 'btn sm', 'aria-label': 'Remove this song', onclick: () => { x.el.remove(); rows.splice(rows.indexOf(x), 1); } }, 'Remove')) };
      rows.push(x); list.append(x.el);
    };
    (cfg().songs || []).forEach(row); if (!rows.length) row({});
    const xmas = h('input', { type: 'checkbox', checked: cfg().songXmas !== false });
    const ok = await modal({ title: 'Karaoke songs', wide: true,
      body: h('div', null, h('p', null, 'Add karaoke videos with the words on screen. The class picks a song when the karaoke starts.'), list,
        h('button', { class: 'btn sm', onclick: () => row({}) }, 'Add a song'), h('label', { class: 'chk' }, xmas, 'We Wish You a Merry Christmas (built in)')),
      buttons: [{ label: 'Cancel', value: null }, { label: 'Save', value: 1, kind: 'primary' }] });
    if (!ok) return;
    const all = rows.map(x => ({ n: x.n.value.trim(), u: x.u.value.trim() })).filter(s => s.u), good = all.filter(s => ytId(s.u));
    if (good.length < all.length) toast(plural(all.length - good.length, 'link') + ' not saved: not a YouTube link.');
    cfg().songs = good; cfg().songXmas = xmas.checked; saveOpts();
  }
  /** The video id from a YouTube link (watch, youtu.be, shorts or embed). */
  function ytId(url) {
    const m = String(url || '').match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : '';
  }

  /* ----- land, treasures and clues ----- */
  function landFrac(col, row) {   // share of a grid square that is land, from the 28 x 24 land map
    const C = st.C, R = st.R, L = M().land(), x0 = Math.floor(col * 28 / C), x1 = Math.ceil((col + 1) * 28 / C), y0 = Math.floor(row * 24 / R), y1 = Math.ceil((row + 1) * 24 / R);
    let n = 0, l = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { n++; if (L[y][x] === '1') l++; }
    return n ? l / n : 0;
  }
  const MAIN = () => M().treasures.filter(t => !t.extra), EXTRA = () => M().treasures.filter(t => t.extra);
  /** The treasures in play. A map's 'last' treasure (the ink brush) is always one of them and always the last one found. */
  const active = () => { const main = MAIN(), last = main.find(t => t.last), rest = main.filter(t => !t.last);
    return (last ? rest.slice(0, Math.max(1, st.main - 1)).concat([last]) : rest.slice(0, st.main)).concat(EXTRA().slice(0, st.extras)); };
  const left = () => active().filter(t => !st.found[t.k]);
  const hid = () => left().filter(t => st.hidden[t.k]);   // still to find and already hidden (the 'last' one hides when the others are found)
  const usedIds = () => new Set([...Object.values(st.hidden), ...Object.keys(st.special)]);
  function freeSquare(landOnly) {
    const taken = usedIds();
    const pool = (landOnly ? st.land : st.cells.map(x => x.id)).filter(id => !st.dug[id] && !taken.has(id));
    return shuffle(pool)[0] || shuffle(st.cells.map(x => x.id).filter(id => !st.dug[id] && !taken.has(id)))[0];
  }
  function hideTreasure(t) { st.hidden[t.k] = freeSquare(true); }
  function nearest(id) {   // the closest treasure still hidden, and how far (in squares)
    const [c0, r0] = st.pos[id]; let best = 99, bt = null;
    left().forEach(t => { const p = st.pos[st.hidden[t.k]]; if (!p) return; const d = Math.max(Math.abs(p[0] - c0), Math.abs(p[1] - r0)); if (d < best) { best = d; bt = t; } });
    return { d: best, t: bt };
  }
  function clue(id) {
    const { d } = nearest(id);
    return d === 99 ? '' : d <= 1 ? 'hot' : d === 2 ? 'warm' : 'cold';
  }
  /** An English clue for a dug square: a direction, or the landmark nearest the treasure. */
  function wordClue(id) {
    const { d, t } = nearest(id); if (!t) return null;
    if (d <= 1) return { e: '🔥', s: 'It\'s very close! Look next to ' + id + '!' };
    const [c0, r0] = st.pos[id], [c1, r1] = st.pos[st.hidden[t.k]], dx = c1 - c0, dy = r1 - r0;
    st.clueN = (st.clueN || 0) + 1;
    const lms = M().landmarks;
    if (st.clueN % 2 === 0 && lms.length) {   // every other clue: a landmark near the treasure
      const tx = (c1 + 0.5) / st.C, ty = (r1 + 0.5) / st.R;
      const lm = lms.slice().sort((a, b) => Math.hypot(a.x - tx, (a.y - ty) * 0.86) - Math.hypot(b.x - tx, (b.y - ty) * 0.86))[0];
      return { e: lm.e, s: 'It\'s near ' + lm.n + '!' };
    }
    const ns = dy < 0 ? 'north' : 'south', ew = dx < 0 ? 'west' : 'east';
    const dir = Math.abs(dy) >= 2 * Math.abs(dx) ? ns : Math.abs(dx) >= 2 * Math.abs(dy) ? ew : ns + '-' + ew;
    const arrow = { north: '⬆️', south: '⬇️', east: '➡️', west: '⬅️', 'north-east': '↗️', 'north-west': '↖️', 'south-east': '↘️', 'south-west': '↙️' }[dir];
    return { e: arrow, s: 'Go ' + dir + '!' };
  }
  /** Traps, bonuses and Mr Frost's karaoke square, hidden in squares with no treasure. */
  function hideSpecials() {
    const g = c.g, n = st.cells.length;
    if (g.traps === 'on') {
      const k = n <= 16 ? 1 : n <= 30 ? 2 : 3, bk = M().bonusKinds;   // New Year hill: always a fortune paper, then the others
      const kinds = bk ? ['fortune'].concat(shuffle(bk.filter(x => x !== 'fortune'))) : shuffle(['free', 'back', 'map']);
      for (let i = 0; i < k; i++) { const id = freeSquare(false); if (id) st.special[id] = { type: 'trap', v: M().traps[i % M().traps.length] }; }
      for (let i = 0; i < k; i++) { const id = freeSquare(false); if (id) st.special[id] = { type: kinds[i % kinds.length] }; }
    }
  }

  /** Star squares (Dec 2026): about a quarter of the squares, never a trap or bonus square. */
  function placeStars() {
    if (c.g.stars !== 'on') return;
    const free = shuffle(st.cells.map(x => x.id).filter(id => !st.special[id])), N = st.cells.length;
    [[1, 0.12], [2, 0.08], [3, 0.05]].forEach(([n, f]) => { for (let i = 0; i < Math.max(1, Math.round(N * f)) && free.length; i++) st.stars[free.pop()] = n; });
  }
  /** Game squares (Phase 3): a gold token on 1 in 10, 6 or 4 squares, never a star, trap or bonus square. */
  function placeGames() {
    const f = { few: 0.1, some: 1 / 6, lots: 0.25 }[c.g.gsq]; if (!f) return;
    const lv = T ? [...new Set(T.names.map((_, i) => levelOf(i)))] : [levelOf(-1)];
    if (!lv.some(l => ThMini.any(c, l))) return toast('Game squares need a set with at least 5 pictures.');
    ThMini.prep(c, lv);
    const free = shuffle(st.cells.map(x => x.id).filter(id => !st.special[id] && !st.stars[id]));
    for (let i = 0; i < Math.max(1, Math.round(st.cells.length * f)) && free.length; i++) st.games[free.pop()] = true;
  }
  /** Each team's Eiken grade on its scoreboard chip: tap to change (5 → 4 → 3). */
  function levelBadges() {
    [...T.el.children].forEach((chip, i) => {
      const b = h('button', { class: 'th-lvl', 'aria-label': 'Eiken grade for ' + T.names[i], onpointerdown: e => e.stopPropagation(), onclick: () => {
        const v = { 5: 4, 4: 3, 3: 5 }[levelOf(i)]; setLevel(i, v); b.textContent = v + '級'; c.sfx('select'); toast(T.names[i] + ': Eiken grade ' + v);
      } }, levelOf(i) + '級');
      const nm = chip.querySelector('.tm-name'); if (nm) nm.after(b); else chip.append(b);
    });
  }
  /* ----- drawing ----- */
  function layout() {
    if (!st) return;
    const W = st.area.clientWidth, H = st.area.clientHeight, tall = W / H < 1, su = c.size().su;
    const head = st.colHead.offsetHeight || 30, rowW = su * 0.7;
    let mw = W - rowW - su * 0.4 - (tall ? 0 : st.side.offsetWidth + su * 0.2), mh = H - head - su * 0.3 - (tall ? st.side.offsetHeight + su * 0.3 : 0);
    const ratio = 7 / 6;   // keep the map's own shape; squares stretch to fit
    if (mw / mh > ratio) mw = mh * ratio; else mh = mw / ratio;
    st.map.style.width = mw + 'px'; st.map.style.height = mh + 'px';
    st.rowHead.style.height = mh + 'px'; st.colHead.style.width = (mw + rowW) + 'px';
    st.board.style.setProperty('--cw', (mw / st.C) + 'px');
  }
  function paint() {
    st.cells.forEach(x => {
      const el = x.el, t = M().treasures.find(t => st.found[t.k] === x.id), sp = st.special[x.id];
      el.className = 'th-cell'; el.innerHTML = '';
      if (t) { el.classList.add('found'); el.append(h('img', { src: ART(t.k), alt: t.name, draggable: 'false' })); }
      else if (st.dug[x.id]) {
        const k = clue(x.id); el.classList.add('dug'); if (k) el.classList.add(k);
        const mark = sp && sp.shown && sp.type ? (sp.type === 'trap' ? sp.v.e : M().bonus[sp.type][0]) : (sp && sp.frostHere ? '🎤' : (st.wclue[x.id] || ''));
        el.append(h('span', { class: 'th-lab' }, x.id), mark && h('span', { class: 'th-mark' }, mark),
          k && h('div', { class: 'th-clue' },
            h('img', { class: 'th-clue-img', src: snow() ? TH_SNOW[k === 'hot' ? 'mugHot' : k === 'warm' ? 'mugWarm' : 'mugCold'] : hill() ? 'pics/new-year-hill/mochi-' + k + '.webp' : 'pics/treasure-island/compass-' + k + '.webp', alt: '', draggable: 'false' }),
            k === 'hot' ? 'Hot' : k === 'warm' ? 'Warm' : 'Cold'));
      }
      else {
        el.append(h('span', { class: 'th-lab' }, x.id));
        const n = st.stars[x.id]; if (n) el.append(EikenKit.stars(n, 'th-stars'));
        if (st.games[x.id]) el.append(h('img', { class: 'th-token', src: TH_BREAK_ART.token, alt: 'Game square', draggable: 'false' }));
      }
    });
    st.colHead.querySelectorAll('[data-col]').forEach(d => d.classList.toggle('hint', st.hintCols.includes(+d.dataset.col)));
    [...st.rowHead.children].forEach((d, r) => d.classList.toggle('hint', st.hintRows.includes(r)));
    st.list.innerHTML = '';
    active().forEach(t => st.list.append(h('div', { class: 'th-item' + (st.found[t.k] ? ' got' : '') }, h('img', { src: ART(t.k), alt: '', draggable: 'false' }), h('span', null, t.name))));
    const pct = Math.min(st.tide, st.tideMax) / st.tideMax;
    st.water.style.width = (pct * 100) + '%';
    st.tideTxt.textContent = st.tide >= st.tideMax ? M().danger.full : plural(st.tideMax - st.tide, 'wrong answer') + ' ' + M().danger.until;
    if (M().danger.bell) {   // New Year hill: the bell counter, and the sky gets darker towards midnight
      const b = bongs(); st.bellNum.textContent = 'Bong! ' + b + ' / 108';
      st.map.style.setProperty('--night', pct.toFixed(3));
      if (st.lastBong != null && b > st.lastBong) ringBell(st.lastBong, b);
      st.lastBong = b;
    }
    if (st.clueBox) { st.clueBox.hidden = !st.lastClue; st.clueTxt.textContent = st.lastClue || ''; }
    if (st.freeBtn) st.freeBtn.hidden = !st.free;
    c.progress(Object.keys(st.found).length, active().length);
  }

  /* ----- one question: the map engine opens a square, a challenge (th-challenges.js) fills it ----- */
  function makeQ(x) {
    const it = x.item, body = h('div', { class: 'jp-body' }), answer = h('div', { class: 'jp-answer' });
    const team = T ? T.turn : -1;
    const q = {
      c, x, it, w: c.word(it), pool: x.cat.pool.length > 3 ? x.cat.pool : c.pool, body, answer, task: '', opts: [], extra: [], revealed: false,
      team, level: levelOf(team), stars: st.stars[x.id] || 0, mem: st.mem, eiken: false, mapClue, mapHint: null,
      live: () => !!st && st.open === x,
      timer(fn, ms) { if (st.qT) clearTimeout(st.qT); st.qT = fn ? c.later(fn, ms) : 0; },
      setTask(t) { q.task = t; const e = q.head && q.head.querySelector('.jp-task'); if (e) e.textContent = t; },
      gate: (kind, go) => thStartGate(c, body, kind, go, gateVoice()),
      env: { villain: VIL(), vsay, teams: T, snow: snow(), hill: hill(), songs, danger: DNG(), workout, karaoke: () => villainIntro(x, () => q.finish('skip')) }
    };
    q.finish = (kind, extra) => { if (q.over) return; q.over = true; finishOwn(x, q, kind, extra || {}); };
    q.reveal = () => {
      if (q.revealed) return; q.revealed = true;
      if (q.stop) { const f = q.stop; q.stop = null; f(); }
      if (q.onReveal) q.onReveal();
      else {
        answer.textContent = q.w; q.opts.forEach(b => b.classList.add(b._ok ? 'good' : 'dim')); c.say(it);
        body.querySelectorAll('.th-hide').forEach(e => e.classList.remove('th-hide'));
        body.querySelectorAll('.th-blur').forEach(e => e.classList.add('clear'));
      }
      if (q.showBtn) q.showBtn.remove();
      if (q.eiken && T) alsoRight(q);
    };
    q.done = text => { if (text != null) answer.textContent = text; q.revealed = true; if (q.showBtn) q.showBtn.remove(); if (q.eiken && T) alsoRight(q); };
    return q;
  }
  /** For a clue hidden in an Eiken reading text (Phase 2, Dec 2026): a treasure still hidden, its column and row,
      and the landmark nearest it. The challenge sets q.mapHint; it lights up when the answer is right. */
  function mapClue() {
    const t = shuffle(hid())[0]; if (!t) return null;
    const [ci, ri] = st.pos[st.hidden[t.k]], tx = (ci + 0.5) / st.C, ty = (ri + 0.5) / st.R;
    const lm = M().landmarks.slice().sort((a, b) => Math.hypot(a.x - tx, (a.y - ty) * 0.86) - Math.hypot(b.x - tx, (b.y - ty) * 0.86))[0];
    return { k: t.k, name: t.name, img: ART(t.k), ci, ri, col: COLS[ci], row: ri + 1, near: lm ? lm.n : '' };
  }
  function useHint(hn) {
    if (hn.ci != null && !st.hintCols.includes(hn.ci)) st.hintCols.push(hn.ci);
    if (hn.ri != null && !st.hintRows.includes(hn.ri)) st.hintRows.push(hn.ri);
    st.lastClue = hn.text; toast('Reading clue: ' + hn.text); if (c.canSpeak) Speech.say(hn.text);
  }
  /** Eiken questions with teams: every team shows a number card, so other teams that were right get +1 too. */
  function alsoRight(q) {
    if (!q.foot || q.foot.querySelector('.th-also')) return;
    const others = T.names.map((nm, i) => i).filter(i => i !== q.team);
    if (!others.length) return;
    q.foot.prepend(h('span', { class: 'th-also' }, h('small', null, 'Also right?'),
      others.map(i => { const b = h('button', { class: 'g-btn sm th-also-b', style: '--tc:' + T.cols[i], onclick: () => { if (b.disabled) return; b.disabled = true; b.classList.add('on'); T.add(i, 1); } }, T.names[i] + ' +1'); return b; })));
  }
  /** The end of a game square or a break (Phase 3). dig = the square is dug; miss = time up: no dig, the danger stays,
      the turn passes and the square becomes an ordinary question; skip = a break is skipped: the ordinary question. */
  function finishOwn(x, q, kind, extra) {
    if (!st) return;
    if (q.shut) q.shut(); st.open = null;
    if (kind === 'skip') return open(x);
    if (st.games[x.id] && kind === 'dig') st.since++;
    if (kind === 'miss') { snap(); delete st.games[x.id]; st.since++; paint(); if (T) T.nextTurn(); return; }
    snap();
    if (extra.back) st.tide = Math.max(0, st.tide - extra.back);
    if (extra.team && T) T.add(extra.team[0], extra.team[1]);
    answer_(x, true); st.hist.splice(-1, 1);   // one undo step for the whole square
    if (extra.toast) toast(extra.toast);
  }
  /** A break is due and this is an ordinary square: start one. False if none of the ticked breaks works here. */
  function runBreak(x) {
    const q = makeQ(x), ch = ThBreak.pick(q); st.since = 0;
    if (!ch) return false;
    st.open = x; c.sfx('open');
    if (ch.run) ch.run(q); else { ch.build(q); openOwn(x, q, true); }
    return true;
  }
  /** Wrap a question overlay in the active map's skin (Snowy village, Pirate island, New Year hill). */
  function wrapQ(cls, kids) {
    const skin = snow() ? 'snow' : hill() ? 'shrine' : 'island';
    const decor = skin === 'snow'
      ? [
          h('div', { class: 'qskin-snow', 'aria-hidden': 'true' }),
          h('img', { class: 'qskin-holly l', src: TH_SNOW.holly, alt: '', draggable: 'false' }),
          h('img', { class: 'qskin-holly r', src: TH_SNOW.holly, alt: '', draggable: 'false' })
        ]
      : [h('div', { class: 'qskin-trim', 'aria-hidden': 'true' })];
    return h('div', { class: 'jp-q th-q' + (cls ? ' ' + cls : ''), 'data-skin': skin },
      h('div', { class: 'qskin-board' }, decor, h('div', { class: 'qskin-inner' }, kids)));
  }
  /** The card for a game square or a break: its own buttons, no Show / Wrong / Right. */
  function openOwn(x, q, brk) {
    const leave = () => { if (brk) return q.finish('skip'); q.over = true; q.shut(); st.open = null; };
    q.head = h('div', { class: 'jp-head' }, h('button', { class: 'g-btn sm', onclick: leave }, brk ? 'Skip' : 'Back'), h('span', null, x.id),
      h('div', { class: 'jp-task' }, q.task), T && h('b', { class: 'th-who', style: 'background:' + T.cols[T.turn] }, T.names[T.turn]));
    q.foot = h('div', { class: 'jp-foot' }, q.extra);
    const over = wrapQ(q.cls, [q.head, q.body, q.foot]);
    q.shut = () => { if (st && st.qT) { clearTimeout(st.qT); st.qT = 0; } over.remove(); if (q.close) { const f = q.close; q.close = null; f(); } if (st) st.own = null; };
    st.own = q; st.area.append(over); if (q.shown) q.shown();
  }
  function open(x) {
    if (!st || st.open || st.over || st.busy || st.dug[x.id]) return;
    // workout break: the first square opened after the chosen time
    const wk = c.g.workout, nFound = Object.keys(st.found).length;
    const wkDue = wk === 'p1' ? nFound >= 1 : wk === 'p2' ? nFound >= 2 : (+wk && performance.now() - st.t0 >= +wk * 60000);
    if (wk && wk !== 'off' && !st.workoutDone && wkDue) { st.workoutDone = true; return workout(() => open(x)); }
    // Mr Frost's karaoke: the first square opened after the first present is found
    if (snow() && c.g.karaoke === 'on' && !st.frostDone && nFound >= 1 && songs().length) { st.frostDone = true; st.special[x.id] = Object.assign({}, st.special[x.id] || {}, { frostHere: true }); return villainIntro(x, () => { st.frostDone = false; }); }
    // Mr Wobble's freeze game (New Year hill): the first square opened after the first treasure
    if (hill() && c.g.freeze !== 'off' && !st.freezeDone && nFound >= 1) { st.freezeDone = true; return freezeGame(x); }
    if (st.free) { st.free = false; c.sfx('open'); return answer_(x, true); }   // bonus: dig with no question
    if (+c.g.brk && st.since >= +c.g.brk && !st.games[x.id] && !st.stars[x.id] && runBreak(x)) return;
    st.open = x; c.sfx('open');
    const q = makeQ(x);
    if (st.games[x.id]) { const ch = ThMini.pick(q); if (ch) { ch.build(q); return openOwn(x, q); } }
    let k = x.kind;
    if (k === 'eiken') k = (typeof EikenKit !== 'undefined' && EikenKit.typeFor(q, eikenKinds(c.g))) || x.wkind;   // bank not there: the word's own type
    (TH_CHALLENGES[k] || TH_CHALLENGES.read).build(q);
    const showBtn = q.showBtn = h('button', { class: 'g-btn pri', onclick: q.reveal }, 'Show the answer');
    const who = T ? T.names[T.turn] : null;
    q.head = h('div', { class: 'jp-head' }, h('button', { class: 'g-btn sm', onclick: () => close_(false) }, '↩ Back'), h('span', null, x.cat.name ? x.id + ' · ' + x.cat.name : x.id),
      q.badge, h('div', { class: 'jp-task' }, q.task), who && h('b', { class: 'th-who', style: 'background:' + T.cols[T.turn] }, who));
    q.foot = h('div', { class: 'jp-foot' },
      q.extra, q.revealed ? null : showBtn,
      h('button', { class: 'g-btn th-no', onclick: () => close_(true, false) }, '✗ Wrong'),
      h('button', { class: 'g-btn th-yes', onclick: () => close_(true, true) }, '✓ Right – dig!'));
    const over = wrapQ(q.cls, [q.head, q.body, !q.opts.length && !q.noAnswer && q.answer, q.foot]);
    const close_ = (answered, ok) => { if (st.qT) clearTimeout(st.qT); st.qT = 0; if (q.close) q.close(); over.remove(); st.open = null; if (answered) { st.since++; answer_(x, ok, q.mapHint); } };
    st.area.append(over);
    if (q.shown) q.shown();
  }
  function snap() { st.hist.push(JSON.stringify({ dug: st.dug, found: st.found, hidden: st.hidden, tide: st.tide, extras: st.extras, special: st.special, wclue: st.wclue, games: st.games, hintCols: st.hintCols, hintRows: st.hintRows, free: st.free, lastClue: st.lastClue, scores: T ? T.scores.slice() : null, turn: T ? T.turn : 0 })); if (st.hist.length > 80) st.hist.shift(); }
  function undo() {
    if (!st || st.open || st.busy || !st.hist.length) return;
    const s = JSON.parse(st.hist.pop());
    Object.assign(st, { dug: s.dug, found: s.found, hidden: s.hidden, tide: s.tide, extras: s.extras, special: s.special, wclue: s.wclue, games: s.games || {}, hintCols: s.hintCols, hintRows: s.hintRows || [], free: s.free, lastClue: s.lastClue, over: false });
    if (T) { T.scores = s.scores; T.setTurn(s.turn); }
    close(); c.sfx('back'); paint();
  }
  /** The digging elf on the square (snowy village), then fn. */
  function dig(x, fn) {
    const A = M().art();
    if (!M().dig && !snow() || c.g.elf === 'off' || !A.dig1) return fn();
    st.busy = true;
    const r = x.el.getBoundingClientRect(), a = st.area.getBoundingClientRect();
    const sz = Math.max(r.height * 1.5, c.size().su * 1.6);
    const img = h('img', { src: A.dig1, alt: '', draggable: 'false' });
    const el = h('div', { class: 'th-digger', style: 'left:' + (r.left - a.left + r.width / 2 - sz * 0.45) + 'px;top:' + (r.top - a.top + r.height - sz) + 'px;width:' + sz + 'px;height:' + sz + 'px' }, img);
    if (hill()) el.classList.add('dirt');
    for (let i = 0; i < 9; i++) el.append(h('i', { class: 'th-flake', style: '--dx:' + (rnd(160) - 40) + '%;--dy:' + (-40 - rnd(80)) + '%;animation-delay:' + (0.35 + i * 0.07) + 's' }));
    st.area.append(el);
    const frames = ['dig1', 'dig2', 'dig3', 'dig2', 'dig3', 'dig4'];
    frames.forEach((f, i) => c.later(() => { img.src = A[f] || A.dig1; if (f === 'dig3') c.sfx('place'); }, i * 230));
    c.later(() => { el.remove(); st.busy = false; fn(); }, frames.length * 230 + 250);
  }
  function answer_(x, ok, hint) {
    snap();
    if (ok && hint) useHint(hint);
    if (ok) dig(x, () => afterDig(x));
    else {
      st.tide += (st.stars[x.id] || 0) >= 3 ? 2 : 1; c.sfx('wrong'); paint();
      if (st.tide >= st.tideMax) return lateLose(600);
      if (T) T.nextTurn();
    }
  }
  function afterDig(x) {
    if (!st) return;
    st.dug[x.id] = true;
    const t = left().find(t => st.hidden[t.k] === x.id), sp = st.special[x.id], ns = st.stars[x.id] || 0;
    if (t) {
      st.found[t.k] = x.id; c.sfx('win'); if (T) T.add(T.turn, 5 + ns);
      st.lastClue = ''; const bonus = ns && left().length ? starBonus(ns) : ''; paint(); flash(x);
      if (T) T.nextTurn();
      if (!left().length) return c.later(win, 700);
      const pend = left().filter(o => !st.hidden[o.k]);   // the 'last' treasure (ink brush): hide it now that the others are found
      if (pend.length && !hid().length) {
        pend.forEach(hideTreasure); paint();
        return c.later(() => { msg('You found the ' + t.name + '!', ART(pend[0].k), [['Keep digging! ⛏️', 'pri', close]], ['One more! Find the ' + pend[0].name + '! Then you can paint Mr Wobble\'s other eye.', bonus ? ' ' + bonus : '']);
          talk('sheep', 'One more! The ink brush! Then we can paint Mr Wobble\'s other eye!'); }, 600);
      }
      return c.later(() => msg('You found the ' + t.name + '!', ART(t.k), [['Keep digging! ⛏️', 'pri', close]], bonus && [EikenKit.starText(ns), ' ', bonus]), 600);
    }
    if (T) T.add(T.turn, 1 + ns);
    if (ns) {
      const bonus = starBonus(ns); c.sfx('win'); paint(); flash(x);
      if (T) T.nextTurn();
      Speech.say(bonus);
      return msg([EikenKit.starText(ns), ' Star bonus!'], null, [['Great!', 'pri', close]], bonus);
    }
    if (sp && sp.type && !sp.shown) { sp.shown = true; paint(); flash(x); if (T) T.nextTurn(); return special(sp); }
    c.sfx('correct');
    if (c.g.landmarks === 'on') {
      const wc = wordClue(x.id);
      if (wc) { if (wc.e !== '🔥') st.wclue[x.id] = wc.e; st.lastClue = wc.e + ' ' + wc.s; Speech.say(wc.s); }
    }
    paint(); flash(x);
    if (T) T.nextTurn();
  }
  /** The reward for a star square (Dec 2026): 1 star = which row a treasure is in, 2 stars = a free dig,
      3 stars = the danger goes back 2 steps and a free dig. Returns the sentence to show. */
  function starBonus(n) {
    if (n >= 3) { st.tide = Math.max(0, st.tide - 2); st.free = true; return DNG() + ' goes back 2 steps, and you get a free dig!'; }
    if (n === 2) { st.free = true; return 'Free dig! Tap any square, no question.'; }
    const lt = shuffle(hid())[0];
    if (!lt) return 'Well done!';
    const row = st.pos[st.hidden[lt.k]][1];
    if (!st.hintRows.includes(row)) st.hintRows.push(row);
    return 'The ' + lt.name + ' is in row ' + (row + 1) + '!';
  }
  /** A trap or a bonus was dug up. */
  function special(sp) {
    if (sp.type === 'trap') {
      st.tide = Math.min(st.tideMax, st.tide + 2);
      if (sp.v.snd) BossAudio.play(sp.v.snd); else c.sfx('buzz');
      if (sp.v.say) talk(...sp.v.say); else Speech.say(sp.v.t);
      if (sp.v.clearClue) st.lastClue = '';
      return blizzard(() => {
        st.quietBong = hill(); paint(); st.quietBong = false;   // New Year hill: the bell number goes on the card instead
        if (st.tide >= st.tideMax) return lateLose(300);
        msg(sp.v.e + ' ' + sp.v.t, null, [['OK', 'pri', close]], hill() ? [sp.v.p, h('br'), h('b', { class: 'th-cardbong' }, '🔔 Bong! ' + bongs() + ' / 108')] : sp.v.p);
      }, sp.v);
    }
    const [e, t, p, snd, say] = M().bonus[sp.type];
    if (snd) BossAudio.play(snd); else c.sfx('win');
    if (sp.type === 'fortune') return fortune(e, t);
    if (sp.type === 'back') { st.tide = Math.max(0, st.tide - 2); paint(); }
    if (sp.type === 'free') { st.free = true; paint(); }
    let text = p;
    if (sp.type === 'map') {
      const lt = shuffle(hid())[0];
      if (lt) { const col = st.pos[st.hidden[lt.k]][0]; if (!st.hintCols.includes(col)) st.hintCols.push(col); text = 'The ' + lt.name + ' is in column ' + COLS[col] + '!'; paint();
        if (hill()) { const near = nearOf(lt); text = 'Happy New Year! The ' + lt.name + ' is in column ' + COLS[col] + (near ? ', near ' + near : '') + '.'; } }
      else text = 'Hmm… the map is empty!';
    }
    if (say) talk(...say); else Speech.say(t + ' ' + text);
    msg(e + ' ' + t, null, [['Great!', 'pri', close]], text);
  }
  /** A quick blizzard (snowy village) or wave (island) that blows across the screen when a trap is dug up. */
  function blizzard(done, v) {
    if (hill() && v && v.fx) return hillFx(v.fx, done);
    st.busy = true;
    const isSnow = snow(), el = h('div', { class: 'th-blizzard' + (isSnow ? '' : ' wave') });
    if (isSnow) for (let i = 0; i < 70; i++) el.append(h('i', { style: 'top:' + rnd(100) + '%;animation-delay:' + (Math.random() * 0.9).toFixed(2) + 's;animation-duration:' + (0.5 + Math.random() * 0.6).toFixed(2) + 's;--s:' + (0.4 + Math.random() * 1.2).toFixed(2) }));
    st.area.append(el); wind();
    c.later(() => { el.classList.add('out'); }, 1500);
    c.later(() => { el.remove(); st.busy = false; done(); }, 1900);
  }
  /** Whoosh of wind (Web Audio noise, no files). */
  function wind() { return PdgSounds.play('wind');
    const a = Sfx.ac; if (!a || !O.sound) return;
    try {
      const n = Math.floor(a.sampleRate * 1.8), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
      src.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.7); f.frequency.exponentialRampToValueAtTime(400, t + 1.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.75);
      src.connect(f); f.connect(g); g.connect(Sfx.out || a.destination); src.start(t); src.stop(t + 1.8);
    } catch (e) { /* ignore */ }
  }
  function flash(x) { x.el.classList.remove('flash'); void x.el.offsetWidth; x.el.classList.add('flash'); }
  const close = () => { const m = st && st.area.querySelector('.th-msg'); if (m) m.remove(); };
  function msg(title, img, btns, text) {
    close();
    st.area.append(h('div', { class: 'th-msg' }, h('div', { class: 'th-card' },
      h('h2', null, title), img && h('img', { src: img, alt: '', draggable: 'false' }), text && h('p', null, text),
      h('div', { class: 'jp-foot' }, btns.map(([l, cls, fn]) => h('button', { class: 'g-btn ' + cls, onclick: fn }, l))))));
  }
  function win() {
    st.over = true; c.sfx('win');
    const room = st.cells.some(x => !st.dug[x.id] && !Object.values(st.hidden).includes(x.id));
    const nextExtra = room ? EXTRA()[st.extras] : null;   // only if there is still an undug square to hide it in
    const W = M().win;
    const card = () => msg(W.t, ART(W.img),
      [(snow() || hill()) && ['🎆 Watch the ending again', '', () => (hill() ? hillFinale : finale)(() => {})],
        nextExtra && [W.more, 'th-more', () => { snap(); st.extras++; hideTreasure(nextExtra); st.over = false; close(); paint(); toast('Find the ' + nextExtra.name + '!'); }],
        ['Finish', EK ? 'pri' : '', () => c.finish()], !EK && ['Fight ' + VIL().name + '!', 'pri', bossFinale]].filter(Boolean),
      W.p + (nextExtra ? 'Want to look for the ' + nextExtra.name + ' too?' : ''));
    if (hill() && c.g.story !== 'off') hillCelebrate(card);
    else if (snow() && c.g.story !== 'off') celebrate(card);
    else { if (snow()) Speech.say('Hooray! You found all the presents! Thank you!'); if (hill()) talk('sheep', 'Baa! You found all the lucky bags! Thank you!'); card(); }
  }
  /** Snowy village ending: Santa and the elf celebrate with the presents, Mr Frost melts away. */
  const WHO = { santa: '🎅 Santa', elf: '🧝 Elf', frost: '🥶 Mr Frost', none: '' };
  /** Show a speech bubble with the speaker's name, and light up that character (others dim). */
  function speak(bub, chars, k, line) {
    bub.className = 'th-bubble ' + k; bub.innerHTML = '';
    if (WHO[k]) bub.append(h('b', { class: 'th-name' }, WHO[k]));
    bub.append(h('span', null, line));
    Object.entries(chars).forEach(([n, el]) => { el.classList.toggle('talking', n === k); el.classList.toggle('quiet', n !== k); });
    voice(k, line);
  }
  /** Snowy village ending, part 1: Santa, the elf and Mr Frost talk (whoever talks is lit up). */
  function celebrate(done) {
    const found = active().filter(t => st.found[t.k]);
    const chars = {
      santa: h('div', { class: 'th-end-char santa' }, h('img', { src: TH_SNOW.santa, alt: '', draggable: 'false' })),
      elf: h('div', { class: 'th-end-char elf' }, h('img', { src: TH_SNOW.dig4 || TH_SNOW.elf, alt: '', draggable: 'false' })),
      frost: h('div', { class: 'th-end-char frost' }, h('img', { src: TH_SNOW.ears || TH_SNOW.frost, alt: '', draggable: 'false' }))
    };
    const gifts = h('div', { class: 'th-end-gifts' }, found.map((t, i) => h('img', { src: ART(t.k), alt: '', draggable: 'false', style: 'animation-delay:' + (0.6 + i * 0.25) + 's' })));
    const bub = h('div', { class: 'th-bubble santa' });
    const conf = h('div', { class: 'th-confetti' }, Array.from({ length: 40 }, (_, i) => h('i', { style: 'left:' + rnd(100) + '%;animation-delay:' + (Math.random() * 2.5).toFixed(2) + 's;background:' + ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#fff', '#ec4899'][i % 6] })));
    const next = h('button', { class: 'g-btn pri', onclick: () => step() }, 'Next ▶');
    const end = () => { scene.remove(); stopVoice(); finale(done); };
    const scene = h('div', { class: 'th-story th-ending', style: 'background-image:url(' + TH_SNOW.map + ')' },
      conf, chars.santa, chars.elf, chars.frost, gifts, bub,
      h('div', { class: 'th-story-foot' }, h('button', { class: 'g-btn', onclick: () => { scene.remove(); stopVoice(); done(); } }, 'Skip'), next));
    const lines = [
      ['santa', 'Ho ho ho! You found all the presents! Thank you!'],
      ['frost', 'Noooo! My plan is ruined! I\'m melting!'],
      ['elf', 'Hooray! Christmas is saved!']];
    let i = -1;
    const step = () => {
      i++;
      if (i >= lines.length) return end();
      const [k, line] = lines[i];
      speak(bub, chars, k, line);
      if (k === 'frost') { groan('beaten'); c.later(() => chars.frost.classList.add('melt'), 2200); } else c.sfx('win');
      next.textContent = i === lines.length - 1 ? '🎆 Fireworks!' : 'Next ▶';
    };
    st.area.append(scene);
    c.later(step, 300);
  }
  /** Ending, part 2 (about 15 s, then it stays): Santa's sleigh flies over the village, Mr Frost slips on
      the ice and slides away, the elf waves, fireworks, then "Merry Christmas!" stays on screen. */
  function finale(done) {
    const cv = h('canvas', { class: 'th-fw' });
    const sleigh = h('div', { class: 'th-fin-sleigh' }, h('img', { src: TH_SNOW.sleigh || TH_SNOW.santa, alt: '', draggable: 'false' }));
    const frost = h('div', { class: 'th-fin-frost' }, h('img', { src: TH_SNOW.ears || TH_SNOW.frost, alt: '', draggable: 'false' }));
    const elf = h('div', { class: 'th-fin-elf' }, h('img', { src: TH_SNOW.elf, alt: '', draggable: 'false' }));
    const title = h('div', { class: 'th-fin-title' }, 'Merry Christmas!');
    const foot = h('div', { class: 'th-story-foot th-fin-foot' },
      h('button', { class: 'g-btn', onclick: () => { close_(); finale(done); } }, '🔁 Watch again'),
      h('button', { class: 'g-btn pri', onclick: () => { close_(); done(); } }, 'Continue ▶'));
    const scene = h('div', { class: 'th-finale', style: 'background-image:url(' + TH_SNOW.map + ')' },
      h('div', { class: 'th-snowfall' }), cv, sleigh, frost, elf, title, foot,
      h('button', { class: 'g-btn sm th-fin-skip', onclick: () => { close_(); done(); } }, 'Skip'));
    st.area.append(scene);
    let alive = true, raf = 0, rockets = [], sparks = [], fwOn = false, nextRocket = 0;
    const close_ = () => { alive = false; cancelAnimationFrame(raf); XmasMusic.stop(); stopVoice(); scene.remove(); };
    if (O.sound) XmasMusic.start();
    const at = (ms, fn) => c.later(() => { if (alive) fn(); }, ms);
    // 0.5 s: sleigh across the sky with sleigh bells
    // 0.5 s: the sleigh flies in, stops in the sky, Santa says "Ho ho ho! Merry Christmas!", then flies off (7 s)
    at(500, () => { sleigh.classList.add('go'); XmasMusic.jingle(); });
    at(2700, () => voice('santa', 'Ho ho ho! Merry Christmas!'));
    at(6000, () => XmasMusic.jingle());
    // 8 s: Mr Frost slides in on the ice, slips onto his bottom and slides off
    at(8000, () => { frost.classList.add('in'); groan('annoyed'); });
    at(8700, () => groan('ears'));
    at(9300, () => { frost.classList.add('slip'); frost.firstChild.src = TH_SNOW.squirm || TH_SNOW.frost; voice('frost', 'Nooooo! I can\'t take it!'); groan('squirm'); });
    at(10200, () => { wind(); groan('squirm'); });
    // 11 s: fireworks; the elf cheers
    at(11000, () => { fwOn = true; elf.classList.add('cheer'); elf.firstChild.src = TH_SNOW.dig4 || TH_SNOW.elf; });
    // 14 s: Merry Christmas! (stays), then the buttons
    at(14000, () => { title.classList.add('on'); elf.classList.add('talking'); voice('elf', 'Merry Christmas, everyone!'); c.sfx('win'); });
    at(18000, () => { foot.classList.add('on'); });
    // fireworks on a canvas
    const ctx = cv.getContext('2d'), COLS = ['#ff4d4d', '#ffd23f', '#4ade80', '#60a5fa', '#f472b6', '#ffffff', '#fb923c'];
    const pop = () => { return PdgSounds.play('firework');
      const a = Sfx.ac; if (!a || !O.sound) return;
      try {
        const n = Math.floor(a.sampleRate * 0.5), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
        const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.35;
        s.connect(f); f.connect(g); g.connect(Sfx.out || a.destination); s.start();
      } catch (e) { /* ignore */ }
    };
    let last = performance.now();
    const frame = now => {
      if (!alive) return;
      const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, W, H);
      if (fwOn && now > nextRocket) { rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -H * (0.9 + Math.random() * 0.35), ty: H * (0.12 + Math.random() * 0.3), col: COLS[rnd(COLS.length)] }); nextRocket = now + 250 + Math.random() * 350; }
      rockets = rockets.filter(r => {
        r.y += r.vy * dt; ctx.fillStyle = '#fff8d0'; ctx.fillRect(r.x - 2, r.y, 4, 10);
        if (r.y <= r.ty) { pop(); const n = 70 + rnd(40); for (let i = 0; i < n; i++) { const an = Math.random() * 6.283, sp = (0.2 + Math.random() * 0.3) * H; sparks.push({ x: r.x, y: r.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 1.4 + Math.random() * 0.6, col: Math.random() < 0.8 ? r.col : '#fff' }); } return false; }
        return true;
      });
      sparks = sparks.filter(p => {
        p.life -= dt; if (p.life <= 0) return false;
        p.vy += H * 0.25 * dt; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2.5, W / 260) * (0.6 + 0.4 * Math.min(1, p.life)), 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
        return true;
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    st.finStop = close_;
  }
  /** The danger is full: lose after a moment (New Year hill: after the 108th bong, and no tapping meanwhile). */
  function lateLose(ms) { if (!hill()) return c.later(lose, ms); st.busy = true; c.later(() => { if (!st) return; st.busy = false; lose(); }, 2700); }
  function lose() {
    st.over = true; c.sfx('buzz');
    if (hill()) c.later(() => talk('wobble', 'Wibble wobble! The lucky bags are mine! Happy New Year to me!'), 1200);
    msg(M().danger.loseT, hill() ? ART('bags') : null, [['↶ Undo last answer', '', undo], ['Finish', EK ? 'pri' : '', () => c.finish()], !EK && ['Fight ' + VIL().name + '!', 'pri', bossFinale]].filter(Boolean),
      EK ? M().danger.loseP : M().danger.loseP.replace('Try again!', '') + 'Beat ' + VIL().name + ' to win ' + (M().danger.plural ? 'them' : 'it') + ' back!');
  }
  /** The finale (10 Dec 2026): a short Boss battle (boss-battle.js) with the same words, question types and team scores. */
  function bossFinale() {
    BossBattle.finale({ set: c.set, boss: st.mapKey, kinds: c.g.kinds, orderN: c.g.orderN, items: [...new Set(st.cats.flatMap(x => x.pool))], scores: T ? T.scores.slice() : null, turn: T ? T.turn : -1 });
  }

  /* ----- story intro (snowy village) ----- */
  /* Character voices: ElevenLabs recordings in voices/ on the website (Dec 2026: Santa = "Mr. Claus",
     elf = "Minty", Mr Frost = "Monty"). Any line without a recording, or if a file can't play,
     uses the iPad voice with a different pitch for each character. */
  const VOICE_FILES = {
    'Oh dear! And a big snowstorm is coming!': 'santa-1-snowstorm',
    'Please help me! Find the presents before the snow covers the village!': 'santa-2-help-me',
    'Ho ho ho! You found all the presents! Thank you!': 'santa-3-thank-you',
    'Merry Christmas, everyone!': 'santa-4-merry-christmas',
    'Ho ho ho! Merry Christmas!': 'santa-5-sleigh-merry-christmas',
    'elf|Merry Christmas, everyone!': 'elf-4-merry-christmas',
    'Oh no! Santa\'s presents are gone!': 'elf-1-presents-gone',
    'Answer the questions, and we can dig. Let\'s go!': 'elf-2-lets-go',
    'Hooray! Christmas is saved!': 'elf-3-christmas-saved',
    'Ha ha ha! I am Mr Frost. I took the presents! I hid them in the snow!': 'frost-1-i-took-them',
    'Ha ha! This square is mine! You can\'t dig here! Unless… you sing!': 'frost-2-this-square',
    'Ha ha ha! Go on then. Sing!': 'frost-3-go-on-sing',
    'Oh no! The singing is too jolly! I give up!': 'frost-4-give-up',
    'Ha ha! Is that all? I can\'t hear you!': 'frost-5-cant-hear-you',
    'Noooo! My plan is ruined! I\'m melting!': 'frost-6-melting',
    'Ha ha ha! You can\'t sing!': 'frost-mood-1-cant-sing',
    'Hey! Stop that!': 'frost-mood-2-stop-that',
    'Too jolly! My ears!': 'frost-mood-3-my-ears',
    'Nooooo! I can\'t take it!': 'frost-mood-4-cant-take-it',
    'Oh no! You win!': 'frost-mood-5-you-win'
  };
  let clip = null, clipN = 0;
  const clipCache = {};
  /* Clips play through Web Audio (the same audio the game music uses), because the iPad blocks
     <audio> that starts later than a few seconds after a tap (that is why some lines were silent). */
  function loadClip(f) {
    const a = Sfx.ac;
    if (!a) return Promise.reject(new Error('no audio'));
    if (!clipCache[f]) clipCache[f] = fetch('voices/' + f + '.mp3').then(r => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .then(buf => new Promise((res, rej) => a.decodeAudioData(buf, res, rej)))
      .catch(e => { delete clipCache[f]; throw e; });
    return clipCache[f];
  }
  function stopVoice() { clipN++; if (clip) { try { clip.stop(); } catch (e) { /* ignore */ } clip = null; } Speech.stop(); }
  function voice(who, text) {
    if (!text) return;
    stopVoice();
    const f = VOICE_FILES[who + '|' + text] || VOICE_FILES[text], n = clipN;
    if (f && O.sound && Sfx.ac) {
      loadClip(f).then(buf => {
        if (n !== clipN) return;
        const a = Sfx.ac; if (a.state === 'suspended') a.resume();
        const src = a.createBufferSource(), g = a.createGain(); g.gain.value = 1.4;
        src.buffer = buf; src.connect(g); g.connect(Sfx.out || a.destination); src.start();
        clip = src;
      }).catch(() => { if (n === clipN) ttsVoice(who, text); });
      return;
    }
    ttsVoice(who, text);
  }
  /** Load all the character clips at the start, so they play straight away later. */
  function preloadVoices() { if (!Sfx.ac || !O.sound) return; [...new Set(Object.values(VOICE_FILES))].forEach(f => loadClip(f).catch(() => {})); }
  function ttsVoice(who, text) {
    if (!Speech.ok || !text) return;
    try {
      const lang = O.speak === 'off' ? 'en-GB' : O.speak;
      const u = new SpeechSynthesisUtterance(text); u.lang = lang;
      const pv = { santa: [0.6, 0.85], elf: [1.6, 1.0], frost: [0.35, 0.8], none: [1, 0.9] }[who] || [1, 0.9];
      u.pitch = pv[0]; u.rate = pv[1];
      const v = Speech.voice(lang); if (v) u.voice = v;
      Speech.speak(u);
    } catch (e) { /* ignore */ }
  }
  function story(done) {
    const scene = h('div', { class: 'th-story', style: 'background-image:url(' + TH_SNOW.map + ')' });
    const snowFx = h('div', { class: 'th-snowfall' });
    const who = h('div', { class: 'th-who-img' }), bub = h('div', { class: 'th-bubble' });
    let i = -1;
    const next = () => {
      i++;
      if (i >= TH_STORY.length) { scene.remove(); stopVoice(); return done(); }
      const [k, line] = TH_STORY[i];
      who.innerHTML = ''; who.className = 'th-who-img ' + k; who.append(h('img', { src: TH_SNOW[k], alt: '', draggable: 'false' }));
      bub.className = 'th-bubble ' + k; bub.innerHTML = ''; bub.append(h('b', { class: 'th-name' }, WHO[k] || ''), h('span', null, line));
      c.sfx(k === 'frost' ? 'buzz' : 'open'); voice(k, line);
      nextBtn.textContent = i === TH_STORY.length - 1 ? '⛏️ Start digging!' : 'Next ▶';
    };
    const nextBtn = h('button', { class: 'g-btn pri', onclick: next }, '▶ Start the story');
    scene.append(snowFx, who, bub, h('div', { class: 'th-story-foot' }, h('button', { class: 'g-btn', onclick: () => { i = TH_STORY.length; next(); } }, 'Skip'), nextBtn));
    bub.textContent = 'Christmas Eve, in the snowy village…'; bub.className = 'th-bubble none';
    st.area.append(scene);
  }

  /* ----- New Year hill (15 Dec 2026): the bell, trap effects, fortune papers, story, endings and Mr Wobble's freeze game ----- */
  /** The landmark nearest a hidden treasure. */
  function nearOf(t) {
    const p = st.pos[st.hidden[t.k]]; if (!p) return '';
    const tx = (p[0] + 0.5) / st.C, ty = (p[1] + 0.5) / st.R;
    const lm = M().landmarks.slice().sort((a, b) => Math.hypot(a.x - tx, (a.y - ty) * 0.86) - Math.hypot(b.x - tx, (b.y - ty) * 0.86))[0];
    return lm ? lm.n : '';
  }
  /** The bell rings: a soft bong, and the number counts up in the middle of the map, so the class can read it out. */
  function ringBell(from, to) {
    if (!st) return;
    BossAudio.play('h-bong', 1.2);
    if (st.quietBong) return;
    const n = h('b', null, String(from)), el = h('div', { class: 'th-bong' }, h('span', null, '🔔 Bong!'), n);
    const old = st.area.querySelector('.th-bong'); if (old) old.remove();
    st.area.append(el);
    const t0 = performance.now(), dur = 1100;
    const step = now => { if (!el.isConnected) return; const k = Math.min(1, (now - t0) / dur); n.textContent = String(Math.round(from + (to - from) * k)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    c.later(() => el.classList.add('out'), 2300); c.later(() => el.remove(), 2800);
  }
  /** Trap effects: Mr Wobble rolls across, sticky mochi splats, or the New Year wind blows paper across. */
  function hillFx(fx, done) {
    st.busy = true;
    let el, len = 1900;
    if (fx === 'roll') { el = h('div', { class: 'th-hillfx roll' }, h('img', { src: TH_HILL.roll, alt: '', draggable: 'false' })); len = 2300; }
    else if (fx === 'mochi') el = h('div', { class: 'th-hillfx mochi' }, Array.from({ length: 9 }, () => h('i', { style: 'left:' + (8 + rnd(80)) + '%;top:' + (10 + rnd(70)) + '%;--s:' + (0.6 + Math.random() * 0.9).toFixed(2) + ';animation-delay:' + (Math.random() * 0.5).toFixed(2) + 's' })));
    else { el = h('div', { class: 'th-blizzard paper' }); for (let i = 0; i < 40; i++) el.append(h('i', { style: 'top:' + rnd(100) + '%;animation-delay:' + (Math.random() * 0.9).toFixed(2) + 's;animation-duration:' + (0.6 + Math.random() * 0.6).toFixed(2) + 's;--s:' + (0.5 + Math.random()).toFixed(2) })); wind(); }
    st.area.append(el);
    c.later(() => el.classList.add('out'), len - 400);
    c.later(() => { el.remove(); st.busy = false; done(); }, len);
  }
  /** Fortune paper (omikuji): Great luck = the bell goes back 2 and a free dig; Good luck = back 1; Small luck = a row; Bad luck = tie it on the tree. */
  function fortune(e, t) {
    const roll = Math.random(), k = roll < 0.2 ? 0 : roll < 0.55 ? 1 : roll < 0.85 ? 2 : 3;
    const F = [['大吉', 'Great luck!'], ['吉', 'Good luck!'], ['小吉', 'Small luck!'], ['凶', 'Bad luck!']][k];
    let text = '';
    if (k === 0) { st.tide = Math.max(0, st.tide - 2); st.free = true; text = 'The bell goes back 2 steps, and you get a free dig!'; }
    else if (k === 1) { st.tide = Math.max(0, st.tide - 1); text = 'The bell goes back 1 step!'; }
    else if (k === 2) { const lt = shuffle(hid())[0]; if (lt) { const row = st.pos[st.hidden[lt.k]][1]; if (!st.hintRows.includes(row)) st.hintRows.push(row); text = 'The ' + lt.name + ' is in row ' + (row + 1) + '!'; } else text = 'Well done!'; }
    else text = 'Never mind! Tie it on the fortune tree. Nothing bad happens.';
    paint();
    talk('sheep', k === 3 ? 'Oh! Bad luck! Let\'s tie it on the tree.' : F[1]);
    close();
    st.area.append(h('div', { class: 'th-msg' }, h('div', { class: 'th-card th-omikuji' + (k === 3 ? ' bad' : '') },
      h('h2', null, e + ' ' + t), h('div', { class: 'th-fortune' }, h('img', { src: ART('fortune'), alt: '', draggable: 'false' }), h('div', null, h('b', null, F[0]), h('span', null, F[1]))),
      h('p', null, text), h('div', { class: 'jp-foot' }, h('button', { class: 'g-btn pri', onclick: close }, k === 3 ? 'Tie it on the tree 🌳' : 'Great!')))));
  }
  const HWHO = { sheep: '🐑 Lucky', wobble: '🔴 Mr Wobble', none: '' };
  const HSTORY = [
    ['sheep', 'Oh no! The lucky bags are gone!', 'sheep'],
    ['wobble', 'Wibble wobble! I\'m Mr Wobble. I took the lucky bags! I hid them all around the shrine!', 'laugh'],
    ['sheep', 'Oh dear! Listen! The big bell is ringing.', 'sheep'],
    ['sheep', 'Please help me! Find the lucky bags before the bell rings one hundred and eight times!', 'sheep'],
    ['sheep', 'Answer the questions, and I can dig. Let\'s go!', 'cheer']];
  /** Story at the start: Lucky and Mr Wobble at the shrine on New Year's Eve. */
  function hillStory(done) {
    const scene = h('div', { class: 'th-story th-hillstory', style: 'background-image:url(' + TH_HILL.bg + ')' });
    const who = h('div', { class: 'th-who-img' }), bub = h('div', { class: 'th-bubble' });
    let i = -1;
    const next = () => {
      i++;
      if (i >= HSTORY.length) { scene.remove(); stopVoice(); ChunkVoice.stop(); return done(); }
      const [k, line, pic] = HSTORY[i];
      if (i === 2) BossAudio.play('h-bong', 1);
      who.innerHTML = ''; who.className = 'th-who-img ' + k; who.append(h('img', { src: TH_HILL[pic], alt: '', draggable: 'false' }));
      bub.className = 'th-bubble ' + k; bub.innerHTML = ''; bub.append(h('b', { class: 'th-name' }, HWHO[k]), h('span', null, line));
      c.sfx('open'); talk(k, line);
      nextBtn.textContent = i === HSTORY.length - 1 ? '⛏️ Start digging!' : 'Next ▶';
    };
    const nextBtn = h('button', { class: 'g-btn pri', onclick: next }, '▶ Start the story');
    scene.append(h('div', { class: 'th-moon' }), who, bub, h('div', { class: 'th-story-foot' }, h('button', { class: 'g-btn', onclick: () => { i = HSTORY.length; next(); } }, 'Skip'), nextBtn));
    bub.textContent = 'New Year\'s Eve, at the shrine on the hill…'; bub.className = 'th-bubble none';
    st.area.append(scene);
  }
  /** Ending, part 1: Lucky with the treasures, Mr Wobble grumbles (whoever talks is lit up). */
  function hillCelebrate(done) {
    const found = active().filter(t => st.found[t.k]);
    const chars = {
      sheep: h('div', { class: 'th-end-char sheep' }, h('img', { src: TH_HILL.cheer, alt: '', draggable: 'false' })),
      wobble: h('div', { class: 'th-end-char wobble' }, h('img', { src: TH_HILL.annoyed, alt: '', draggable: 'false' }))
    };
    const gifts = h('div', { class: 'th-end-gifts' }, found.map((t, i) => h('img', { src: ART(t.k), alt: '', draggable: 'false', style: 'animation-delay:' + (0.6 + i * 0.25) + 's' })));
    const bub = h('div', { class: 'th-bubble sheep' });
    const conf = h('div', { class: 'th-confetti' }, Array.from({ length: 40 }, (_, i) => h('i', { style: 'left:' + rnd(100) + '%;animation-delay:' + (Math.random() * 2.5).toFixed(2) + 's;background:' + ['#ef4444', '#facc15', '#f9a8d4', '#fff', '#22c55e', '#f59e0b'][i % 6] })));
    const next = h('button', { class: 'g-btn pri', onclick: () => step() }, 'Next ▶');
    const scene = h('div', { class: 'th-story th-ending th-hillstory', style: 'background-image:url(' + TH_HILL.bg + ')' },
      conf, chars.sheep, chars.wobble, gifts, bub,
      h('div', { class: 'th-story-foot' }, h('button', { class: 'g-btn', onclick: () => { scene.remove(); stopVoice(); ChunkVoice.stop(); done(); } }, 'Skip'), next));
    const lines = [['sheep', 'Baa! You found all the lucky bags! Thank you!'], ['wobble', 'Wibble wobble! Oh no! My plan is ruined!'], ['sheep', 'Hooray! Now we can have a happy New Year!']];
    let i = -1;
    const step = () => {
      i++;
      if (i >= lines.length) { scene.remove(); stopVoice(); ChunkVoice.stop(); return hillFinale(done); }
      const [k, line] = lines[i];
      bub.className = 'th-bubble ' + k; bub.innerHTML = ''; bub.append(h('b', { class: 'th-name' }, HWHO[k]), h('span', null, line));
      Object.entries(chars).forEach(([n, el]) => { el.classList.toggle('talking', n === k); el.classList.toggle('quiet', n !== k); });
      talk(k, line);
      if (k === 'wobble') { chars.wobble.firstChild.src = TH_HILL.cry; groan('annoyed'); } else c.sfx('win');
      next.textContent = i === lines.length - 1 ? '🌅 Midnight!' : 'Next ▶';
    };
    st.area.append(scene);
    c.later(step, 300);
  }
  /** Ending, part 2 (about 15 s, then it stays): the last bong at midnight, the first sunrise, "Happy New Year!",
      Mr Wobble rolls in, falls over, bounces back up ("I never fall over!") and rolls away; Lucky cheers. */
  function hillFinale(done) {
    const A = TH_HILL;
    const sun = h('div', { class: 'th-sun' }), sky = h('div', { class: 'th-dawn' });
    const wob = h('div', { class: 'th-fin-wob' }, h('img', { src: A.roll, alt: '', draggable: 'false' }));
    const sheep = h('div', { class: 'th-fin-elf th-fin-sheep' }, h('img', { src: A.sheep, alt: '', draggable: 'false' }));
    const big = h('div', { class: 'th-bong big' }, h('span', null, '🔔 Bong!'), h('b', null, '108'));
    const title = h('div', { class: 'th-fin-title' }, 'Happy New Year!');
    const conf = h('div', { class: 'th-confetti' });
    const foot = h('div', { class: 'th-story-foot th-fin-foot' },
      h('button', { class: 'g-btn', onclick: () => { close_(); hillFinale(done); } }, '🔁 Watch again'),
      h('button', { class: 'g-btn pri', onclick: () => { close_(); done(); } }, 'Continue ▶'));
    const scene = h('div', { class: 'th-finale th-hillfin', style: 'background-image:url(' + A.bg + ')' },
      sky, sun, conf, wob, sheep, big, title, foot, h('button', { class: 'g-btn sm th-fin-skip', onclick: () => { close_(); done(); } }, 'Skip'));
    st.area.append(scene);
    let alive = true; st.music = true;
    const close_ = () => { alive = false; BossAudio.stopMusic(.4); st && (st.music = false); stopVoice(); ChunkVoice.stop(); scene.remove(); };
    const at = (ms, fn) => c.later(() => { if (alive) fn(); }, ms);
    const pose = k => { wob.firstChild.src = A[k] || A.laugh; };
    at(400, () => { big.classList.add('on'); BossAudio.play('h-bong', 1.3); });
    at(2600, () => { big.classList.add('out'); scene.classList.add('dawn'); BossAudio.music('shrine-end'); });
    at(4200, () => { title.classList.add('on'); c.sfx('win'); });
    at(5600, () => { wob.classList.add('in'); BossAudio.play('h-roll'); });
    at(7000, () => { pose('fallen'); wob.classList.add('tip'); talk('wobble', 'Whoa! Whoa! Wibble wobble!'); });
    at(9600, () => { pose('proud'); wob.classList.remove('tip'); wob.classList.add('up'); talk('wobble', 'Ha ha! I never fall over!'); });
    at(12400, () => { pose('roll'); wob.classList.remove('up'); wob.classList.add('away'); BossAudio.play('h-roll'); });
    at(13600, () => { sheep.classList.add('cheer'); sheep.firstChild.src = A.cheer; talk('sheep', 'Happy New Year, everyone!');
      conf.append(...Array.from({ length: 40 }, (_, i) => h('i', { style: 'left:' + rnd(100) + '%;animation-delay:' + (Math.random() * 2.5).toFixed(2) + 's;background:' + ['#ef4444', '#facc15', '#f9a8d4', '#fff', '#22c55e'][i % 5] }))); });
    at(17000, () => foot.classList.add('on'));
    st.finStop = close_;
  }
  /** Mr Wobble's freeze game (Daruma-san ga koronda): he turns his back, music, the class dances; he turns round, everyone freezes.
      3 rounds, nobody is out. The class wins 2 of 3: the bell goes back 1 step. Either way the square is dug. */
  function freezeGame(x) {
    st.open = x; c.sfx('open');
    const A = TH_HILL, N = 3;
    const face = h('img', { class: 'th-frost', src: A.happy, alt: '', draggable: 'false' }), say = h('div', { class: 'th-frost-say' });
    const status = h('div', { class: 'th-k-status' }), foot = h('div', { class: 'jp-foot' });
    const pips = h('div', { class: 'gm-pips th-fz-pips' }, Array.from({ length: N }, () => h('i')));
    const big = h('div', { class: 'th-fz-big' });
    const box = h('div', { class: 'th-kara th-freeze' }, h('div', { class: 'th-k-left' }, face, say, h('small', null, 'Mr Wobble')), h('div', { class: 'th-k-right' }, status, big, pips, foot));
    let r = 0, wins = 0, tok = 0, alive = true;
    const set = (...b) => foot.replaceChildren(...b.filter(Boolean));
    const btn = (l, fn, cls) => h('button', { class: 'g-btn ' + (cls || ''), onclick: fn }, l);
    const line = (t, pic) => { say.textContent = t; if (pic) face.src = A[pic]; return talk('wobble', t); };
    const stopMus = () => { BossAudio.stopMusic(.15); st.music = false; };
    const leave = () => { alive = false; tok++; stopMus(); box.remove(); ChunkVoice.stop(); st.kStop2 = null; };
    st.kStop2 = leave;
    const skip = () => { leave(); st.open = null; open(x); };   // the square's ordinary question instead
    const start = () => {
      const my = ++tok; face.src = A.back; face.classList.add('wob'); say.textContent = '♪ ♪ ♪';
      status.textContent = 'Dance! 💃🕺'; big.textContent = ''; big.className = 'th-fz-big';
      st.music = true; BossAudio.music('shrine'); BossAudio.mix('full');
      set(btn('Turn around!', () => turn(my), 'pri'));
      c.later(() => { if (alive && my === tok) turn(my); }, 4000 + rnd(5000));
    };
    const turn = my => {
      if (!alive || my !== tok) return; tok++;
      stopMus(); face.src = A.peek; face.classList.remove('wob'); void face.offsetWidth; face.classList.add('wob');
      big.textContent = 'FREEZE!'; big.className = 'th-fz-big on'; status.textContent = 'Did anyone move?';
      line('Wibble wobble... stop!');
      set(btn('Someone moved', () => result(false)), btn('Nobody moved!', () => result(true), 'th-yes'));
    };
    const result = ok => {
      if (r >= N || !pips.children[r]) return;
      pips.children[r].classList.add(ok ? 'on' : 'off'); r++; if (ok) wins++;
      big.className = 'th-fz-big';
      if (ok) { big.textContent = '😀'; line('Hmm... Nobody moved. Very good!', 'shock'); c.sfx('correct'); }
      else { big.textContent = '😆'; line('Hey! You moved! That\'s not fair!', 'point'); c.sfx('boing'); }
      if (r < N) { status.textContent = 'Round ' + (r + 1) + ' of ' + N; set(btn('Next round ▶', start, 'pri')); }
      else { set(); c.later(() => { if (alive) end(); }, 1600); }
    };
    const end = () => {
      const won = wins * 2 > N;
      status.textContent = won ? 'You win! The bell goes back 1 step!' : 'Mr Wobble wins! Never mind.';
      big.textContent = wins + ' / ' + N;
      if (won) { line('You\'re too good at this! Go on, dig your square!', 'beaten'); c.sfx('fanfare'); }
      else line('Ha ha! I saw you! Never mind. Dig your square!', 'laugh');
      set(btn('Dig! ⛏️', () => { leave(); st.open = null; snap(); if (won) st.tide = Math.max(0, st.tide - 1); answer_(x, true); st.hist.splice(-1, 1); }, 'th-yes'));
    };
    status.textContent = 'Freeze game!';
    big.textContent = 'Everybody stand up!';
    set(btn('Not now', skip), btn('▶ Play!', start, 'pri'));
    st.area.append(box);
    line('Let\'s play a game! Dance when the music plays. When I turn around, freeze!', 'happy');
  }

  /* ----- workout break ----- */
  function workout(done) {
    Speech.say('Workout time! Everybody stand up!');
    const box = h('div', { class: 'th-msg th-wk' });
    // first a "get ready" card, so the teacher can get everyone standing before the video starts
    box.append(h('div', { class: 'th-card' }, h('h2', null, '🏃 Workout time!'), h('div', { class: 'th-move' }, h('i', null, '🧍'), h('b', null, 'Everybody stand up!')),
      h('p', null, 'Make some space. Ready?'),
      h('div', { class: 'jp-foot' }, h('button', { class: 'g-btn pri', onclick: () => { box.innerHTML = ''; go(); } }, '▶ Start the workout'))));
    st.area.append(box);
    const back = () => { box.remove(); if (st.wkT) clearTimeout(st.wkT); Speech.say('Well done! Sit down, please.'); done(); };
    const go = () => {
      const id = ytId(link('w'));
      let inner;
      if (id) {
        inner = h('div', { class: 'th-card wide' }, h('h2', null, '🏃 Workout time!'),
          h('iframe', { class: 'th-yt', src: 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: '' }),
          h('div', { class: 'jp-foot' }, h('button', { class: 'g-btn', onclick: () => window.open('https://www.youtube.com/watch?v=' + id, '_blank') }, '▶ Open on YouTube'), h('button', { class: 'g-btn pri', onclick: back }, '✓ Back to the hunt')));
      } else {
        // built-in moves: 6 moves, 15 seconds each, read out by the iPad
        const moves = shuffle(TH_MOVES.slice()).slice(0, 6), big = h('div', { class: 'th-move' }), timer = h('div', { class: 'th-wkbar' }, h('i'));
        let m = -1;
        const step = () => {
          m++; if (m >= moves.length) { big.innerHTML = ''; big.append(h('i', null, '🙌'), h('b', null, 'Well done! Sit down.')); return; }
          big.innerHTML = ''; big.append(h('i', null, moves[m][0]), h('b', null, moves[m][1])); Speech.say(moves[m][1]); c.sfx('open');
          const bar = timer.firstChild; bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth; bar.style.transition = 'width 15s linear'; bar.style.width = '0%';
          st.wkT = setTimeout(step, 15000);
        };
        inner = h('div', { class: 'th-card wide' }, h('h2', null, '🏃 Workout time!'), big, timer,
          h('div', { class: 'jp-foot' }, h('button', { class: 'g-btn', onclick: () => { clearTimeout(st.wkT); step(); } }, 'Next move ▶'), h('button', { class: 'g-btn pri', onclick: back }, '✓ Back to the hunt')));
        setTimeout(step, 600);
      }
      box.append(inner);
    };
  }

  /* ----- karaoke: Mr Frost (snowy village) or Captain Grumble (island) blocks the square until the class sings ----- */
  function villainIntro(x, onNo) {
    const V = VIL(), list = songs(), id = ytId(link('k')); st.open = x; c.sfx('buzz'); vsay(V.intro);
    const card = h('div', { class: 'th-card' }), box = h('div', { class: 'th-msg' }, card);
    const no = () => { box.remove(); stopVoice(); ChunkVoice.stop(); st.open = null; onNo(); };
    const xmas = () => card.replaceChildren(h('h2', null, 'We Wish You a Merry Christmas'), h('img', { src: V.pic('laugh'), alt: '', draggable: 'false' }),
      h('p', null, 'The louder you sing, the more he hates it!'),
      h('div', { class: 'jp-foot' }, h('button', { class: 'g-btn', onclick: no }, 'Not now'), id && h('button', { class: 'g-btn', onclick: () => listen(id) }, 'Listen first'),
        h('button', { class: 'g-btn pri', onclick: () => { box.remove(); karaoke(x, onNo); } }, 'Sing!')));
    const pick = s => {
      if (s.xmas) return xmas();
      box.remove(); st.kv = ThBreak.video({ area: st.area, villain: V, vsay, song: s, sens: c.g.mic, sfx: c.sfx, no: () => { st.kv = null; st.open = null; onNo(); }, win: soft => { st.kv = null; beaten(x, soft); } });
    };
    card.append(h('h2', null, V.name + ' blocks ' + x.id + '!'), h('img', { src: V.pic('laugh'), alt: '', draggable: 'false' }),
      h('p', null, list.length > 1 ? 'Pick a song and sing to beat him!' : 'Sing "' + (list[0] || { n: '' }).n + '" to beat him!'),
      h('div', { class: 'jp-foot th-songpick' }, h('button', { class: 'g-btn', onclick: no }, 'Not now'), list.map(s => h('button', { class: 'g-btn pri', onclick: () => pick(s) }, list.length > 1 ? s.n : 'OK'))));
    st.area.append(box);
  }
  /** The class sang well: the danger goes back 2 steps and the square is dug (one undo step). soft = "Dig anyway": just the dig. */
  function beaten(x, soft) {
    st.open = null; snap(); if (!soft) { st.tide = Math.max(0, st.tide - 2); c.sfx('win'); }
    answer_(x, true); st.hist.splice(-1, 1);
    if (!soft) toast(VIL().name + ' ran away! ' + DNG() + ' goes back 2 steps!');
  }
  function listen(id) {
    const box = h('div', { class: 'th-msg th-wk' }, h('div', { class: 'th-card wide' }, h('h2', null, '🎧 Listen!'),
      h('iframe', { class: 'th-yt', src: 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: '' }),
      h('div', { class: 'jp-foot' }, h('button', { class: 'g-btn', onclick: () => window.open('https://www.youtube.com/watch?v=' + id, '_blank') }, '▶ Open on YouTube'), h('button', { class: 'g-btn pri', onclick: () => box.remove() }, '✓ Done'))));
    st.area.append(box);
  }
  /** Frost's silly sounds (Web Audio, no files). */
  function groan(kind) { return PdgSounds.play({ ears: 'ooh', squirm: 'squirm', beaten: 'beaten' }[kind] || 'grump');
    const a = Sfx.ac; if (!a || !O.sound) return;
    try {
      const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
      o.type = 'sawtooth'; lfo.frequency.value = kind === 'squirm' ? 11 : 6; lg.gain.value = kind === 'squirm' ? 40 : 18;
      lfo.connect(lg); lg.connect(o.frequency);
      const f0 = { laugh: 260, annoyed: 200, ears: 330, squirm: 420, beaten: 300 }[kind] || 250, len = kind === 'beaten' ? 1.8 : 1.0;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(kind === 'laugh' ? f0 * 1.3 : f0 * 0.35, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      o.connect(f); f.connect(g); g.connect(Sfx.out || a.destination);
      o.start(t); lfo.start(t); o.stop(t + len + 0.05); lfo.stop(t + len + 0.05);
    } catch (e) { /* ignore */ }
  }
  async function karaoke(x, onNo) {
    const a = Sfx.ac, V = VIL(), MOODS = V.moods;
    const face = h('img', { class: 'th-frost', src: V.pic('laugh'), alt: '', draggable: 'false' });
    const meter = h('i'), sylls = [];
    const lines = TH_SONG_LINES.map(([s, e]) => {
      const d = h('div', { class: 'th-line' }); let wd = null;
      TH_SONG.slice(s, e).forEach(w => { if (!wd) { wd = h('b', { class: 'w' }); d.append(wd); } const sp = h('span', null, w.replace(/-$/, '')); sylls.push(sp); wd.append(sp); if (!w.endsWith('-')) wd = null; });
      return d;
    });
    const say = h('div', { class: 'th-frost-say' }), status = h('div', { class: 'th-k-status' });
    const lyr = h('div', { class: 'th-lyrics' }, lines);
    const foot = h('div', { class: 'jp-foot' });
    const box = h('div', { class: 'th-kara' }, h('div', { class: 'th-k-left' }, face, say, h('div', { class: 'th-k-meter' }, meter), h('small', null, V.name)), h('div', { class: 'th-k-right' }, status, lyr, foot));
    st.area.append(box);
    let stream = null, an = null, buf = null, power = 0, base = 0, mood = 0, raf = 0, ended = false, timers = [], noMic = false, gain = null;
    const setMood = p => {
      let m = 0; MOODS.forEach(([lim], i) => { if (p >= lim) m = i; });
      if (m === MOODS.length - 1 && !ended) m = MOODS.length - 2;
      if (m !== mood) { mood = m; const [, img, line] = MOODS[m]; face.src = V.pic(img); face.classList.remove('wob'); void face.offsetWidth; face.classList.add('wob'); say.textContent = line; if (m > 0) vsay(line); else groan(img); }
    };
    let stopAll = () => {
      ended = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = [];
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (gain) { try { gain.gain.setTargetAtTime(0.0001, a.currentTime, 0.1); } catch (e) { /* ignore */ } }
    };
    const level = () => { if (!an) return 0; an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); };
    const finishSong = () => {
      if (ended) return; stopAll();
      lyr.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
      foot.innerHTML = '';
      if (power >= 60) {
        face.src = V.pic('beaten'); say.textContent = MOODS[4][2]; groan('beaten'); meter.style.width = '100%';
        vsay(V.win);
        status.textContent = 'You beat ' + V.name + '!';
        foot.append(h('button', { class: 'g-btn pri', onclick: () => {
          box.remove(); beaten(x);
        } }, 'Dig the square!'));
      } else {
        vsay(V.lose);
        status.textContent = V.name + ' is still laughing! Sing louder!';
        foot.append(h('button', { class: 'g-btn', onclick: () => { box.remove(); st.open = null; onNo(); } }, 'Not now'),
          h('button', { class: 'g-btn pri', onclick: () => { box.remove(); karaoke(x, onNo); } }, 'Sing again!'));
      }
    };
    // microphone (the iPad asks the first time). On the iPad the microphone gets its own audio context,
    // made on a tap after permission, at the microphone's own sample rate: a mic connected to the game's
    // sound context (a different rate) gave silence on iPad Safari, so the meter never moved.
    let micCtx = null, zeroT = 0;
    const micBar = h('i'), micShow = h('div', { class: 'th-k-mic', title: 'Microphone' }, '🎤', h('span', null, micBar));
    box.querySelector('.th-k-left').append(micShow);
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { /* ignore */ }
    try {
      if (!navigator.mediaDevices || !a) throw new Error('no mic');
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) { noMic = true; }
    if (!st || !box.isConnected) return stopAll();
    const clapMode = () => {
      noMic = true; micShow.hidden = true;
      status.textContent = 'Tap 👏 every time the class sings loudly!';
      if (!foot.querySelector('.th-clap')) foot.prepend(h('button', { class: 'g-btn pri th-clap', onclick: () => { power = Math.min(100, power + 6); meter.style.width = power + '%'; setMood(power); } }, '👏 Loud!'));
    };
    const openMic = () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext, tr = stream.getAudioTracks()[0], rate = tr && tr.getSettings ? tr.getSettings().sampleRate : 0;
        try { micCtx = rate ? new AC({ sampleRate: rate }) : new AC(); } catch (e) { micCtx = new AC(); }
        if (micCtx.state !== 'running') micCtx.resume();
        const src = micCtx.createMediaStreamSource(stream); an = micCtx.createAnalyser(); an.fftSize = 2048; buf = new Float32Array(an.fftSize); src.connect(an);
      } catch (e) { clapMode(); }
      if (a && a.state !== 'running') a.resume();
    };
    const stopMic = () => { try { if (micCtx && micCtx.state !== 'closed') micCtx.close(); } catch (e) { /* ignore */ } try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) { /* ignore */ } };
    const stopAll0 = stopAll; stopAll = () => { stopAll0(); stopMic(); };
    foot.append(h('button', { class: 'g-btn', onclick: () => { stopAll(); box.remove(); st.open = null; onNo(); } }, 'Stop'));
    if (noMic) { clapMode(); begin(); }
    else {
      status.textContent = '🎤 Microphone ready!';
      const go = h('button', { class: 'g-btn pri', onclick: () => { go.remove(); openMic(); begin(); } }, '▶ Start the song');
      foot.prepend(go);
    }
    // live microphone level (so the teacher can see the iPad is hearing the class)
    const micLoop = () => {
      if (ended || !box.isConnected) return;
      if (an) {
        const l = level(); micBar.style.width = Math.min(100, Math.max(0, (Math.log10(l + 1e-5) + 3.2) * 45)) + '%';
        if (l === 0) { zeroT += 1; if (zeroT > 240 && !noMic) clapMode(); } else zeroT = 0;   // ~4 s of pure silence: the mic isn't working
      }
      requestAnimationFrame(micLoop);
    };
    requestAnimationFrame(micLoop);
    function begin() {
    // the music: two bars of bells and bass (count-in), then the tune twice
    const tn = XMAS_TUNES[1], sec = 60 / tn.bpm;
    if (!a) { status.textContent = 'No sound on this device.'; return; }
    gain = a.createGain(); gain.gain.value = 0.6; gain.connect(Sfx.out || a.destination);
    const mus = { gain, hz: XmasMusic.hz, noise: XmasMusic.noise };
    const note = (m, t, d) => XmasMusic.note.call(mus, m, t, d), bass = (m, t, d) => XmasMusic.bass.call(mus, m, t, d), bells = (t, v) => { XmasMusic.bells.call(mus, t, v); XmasMusic.noise = mus.noise; };
    let t = a.currentTime + 2.8;   // Mr Frost speaks first, then the music starts
    const at = (when, fn) => timers.push(setTimeout(fn, Math.max(0, (when - a.currentTime) * 1000)));
    const t0 = t, bar = tn.beats * sec;
    // intro: the last line ("and a happy new year") played, while the class listens quietly.
    // The microphone measures the room with the music playing: that is the starting level.
    const intro = tn.mel.slice(23, 29), introLen = intro.reduce((n, [, d]) => n + d, 0) * sec;
    intro.forEach(([m, d]) => { note(m, t, d * sec); t += d * sec; });
    [tn.bass[6], tn.bass[7]].forEach((m, b) => { bass(m, t0 + b * bar, bar * 0.9); for (let k = 0; k < tn.beats * 2; k++) bells(t0 + b * bar + k * sec / 2, k % 2 ? 0.05 : 0.09); });
    const singT = t0 + introLen;
    at(t0, () => { status.textContent = noMic ? status.textContent : '🎧 Listen… (quiet, please!)'; });
    ['3', '2', '1'].forEach((n, i) => at(singT - (3 - i) * sec, () => { status.textContent = n + '…'; }));
    let samples = [];
    const measure = () => { if (ended) return; if (an && a.currentTime > t0 + 0.3 && a.currentTime < singT - 0.1) samples.push(level()); raf = requestAnimationFrame(measure); };
    measure();
    const notes = [];
    for (let pass = 0; pass < 2; pass++) {
      const mel = [pass === 0 ? tn.pickup : tn.mel[tn.mel.length - 1], ...tn.mel.slice(0, tn.mel.length - 1)];
      let barT = t + mel[0][1] * sec, bi = 0;
      mel.forEach(([m, d], i) => {
        note(m, t, d * sec); notes.push({ t, i });
        if (i > 0) { while (barT <= t + 0.001 && bi < tn.bass.length) { bass(tn.bass[bi], barT, bar * 0.9); for (let k = 0; k < tn.beats * 2; k++) bells(barT + k * sec / 2, k % 2 ? 0.05 : 0.09); bi++; barT += bar; } }
        t += d * sec;
      });
      t += sec;   // a short breath between the two times
    }
    const songEnd = t;
    notes.forEach(({ t: nt, i }) => at(nt, () => { sylls.forEach(s => s.classList.remove('on')); if (sylls[i]) sylls[i].classList.add('on'); }));
    at(songEnd + 0.4, finishSong);
    // listen while the class sings
    let lastT = 0;
    const listenLoop = now => {
      if (ended) return;
      if (an && a.currentTime >= singT) {
        if (!base) { samples.sort((p, q) => p - q); base = Math.max(0.008, samples[Math.floor(samples.length * 0.75)] || 0.01); status.textContent = '🎤 Sing! Louder, louder!'; }
        const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0;
        const r = level() / base;          // how much louder than the music alone
        const sens = { low: 1.2, mid: 1.6, high: 2.2 }[c.g.mic] || 1.6;
        if (r > 1.35) power = Math.min(100, power + dt * 7 * Math.min(3, (r - 1) * sens));
        meter.style.width = power + '%'; setMood(power);
        box.style.setProperty('--shake', Math.min(1, Math.max(0, (r - 1) / 3)).toFixed(2));
      }
      lastT = now; raf = requestAnimationFrame(listenLoop);
    };
    at(singT, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(listenLoop); });
    vsay(V.go);
    say.textContent = MOODS[0][2];
    }
    st.kStop = () => { stopAll(); };
  }

  return {
    id: EK ? 'eikenhunt' : 'treasure', teamTricks: false, name: EK ? 'Eiken treasure hunt' : 'Treasure hunt', icon: '🏴‍☠️', minItems: 4, allItems: true, noScore: true,
    blurb: EK ? 'The treasure map with Eiken questions: reading, word order and listening. Each team can play at its own grade.' : 'Pick a square on the map and answer its question. Right: dig for treasure (hot, warm or cold?). Wrong: the tide (or the snowstorm, or the midnight bell) comes closer!',
    // more: true = under "More options" in the panel, so the first view stays short
    options: EK ? [
      { key: 'map', label: 'Map', choices: [['island', 'Pirate island'], ['snow', 'Snowy village'], ['shrine', 'New Year hill']], def: 'island' },
      { key: 'level', label: 'Grade', choices: [['5', '5級'], ['4', '4級'], ['3', '3級']], def: '5' },
      { key: 'teams', label: 'Play as', choices: [['off', 'Whole class'], ['on', 'Teams']], def: 'off' },
      { key: 'ekinds', label: 'Questions', multi: true, choices: [['gap', 'Missing word'], ['talk', 'Talk bubbles'], ['order', 'Rope bridge (5級, 4級)'], ['read', 'Reading (4級, 3級)'], ['reply', 'Parrot talk (5級)'], ['over', 'Overheard (5級)'], ['pic', 'Which picture? (5級)']], def: ['gap', 'talk', 'order', 'read', 'reply', 'over', 'pic'] },
      { key: 'think', label: 'Thinking time, then "3, 2, 1, show!"', choices: [['off', 'Off'], ['15', '15 s'], ['30', '30 s'], ['45', '45 s']], def: 'off', more: true },
      { key: 'lwords', label: 'Listening: show the words', choices: [['after', 'After the answer (like the test)'], ['while', 'While listening (easier)']], def: 'after', show: g => listenOn(g), more: true },
      { key: 'readQs', label: 'Reading: questions for each text', choices: [['2', '2'], ['3', '3'], ['all', 'All (like the test)']], def: '3', show: g => eikenKinds(g).includes('read'), more: true },
      { key: 'size', label: 'Map size', choices: [['auto', 'Auto'], ['s', 'Small 4×4'], ['m', 'Medium 5×5'], ['l', 'Large 7×6']], def: 'm', more: true },
      { key: 'stars', label: 'Star squares (harder question, bigger reward)', choices: [['off', 'Off'], ['on', 'On']], def: 'off', more: true },
      { key: 'gsq', label: 'Game squares (small games)', choices: [['off', 'Off'], ['few', 'A few (1 in 10)'], ['some', 'Some (1 in 6)'], ['lots', 'Lots (1 in 4)']], def: 'off', more: true },
      { key: 'gkinds', label: 'Games', multi: true, choices: [['gflash', 'Quick flash'], ['gshadow', 'Shadow match'], ['gmiss', 'What’s missing'], ['gpairs', 'Memory pairs'], ['gpen', 'Penalty shootout'], ['gcroc', 'Hungry Crocodile']], def: ['gflash', 'gshadow', 'gmiss', 'gpairs', 'gpen', 'gcroc'], show: g => gamesOn(g), more: true },
      { key: 'limit', label: 'Time limit in the small games and Charades', choices: [['off', 'None'], ['60', '60 seconds'], ['90', '90 seconds'], ['120', '2 minutes']], def: 'off', more: true },
      { key: 'brk', label: 'Breaks', choices: [['off', 'Off'], ['5', 'Every 5 squares'], ['8', 'Every 8'], ['12', 'Every 12']], def: 'off', more: true },
      { key: 'bkinds', label: 'Which breaks', multi: true, choices: [['bcharades', 'Charades'], ['bsimon', 'Simon says'], ['bdance', 'Dance break'], ['btwist', 'Tongue twister'], ['brps', 'Rock, paper, scissors'], ['bkaraoke', 'Karaoke'], ['bworkout', 'Workout']], def: ['bcharades', 'bsimon', 'bdance', 'btwist', 'brps', 'bkaraoke'], show: g => breaksOn(g), more: true },
      { key: 'treasure', label: 'Treasures', choices: [['2', '2'], ['3', '3'], ['4', '4']], def: '3', more: true },
      { key: 'tide', label: 'Wrong answers before the tide, snowstorm or midnight bell', choices: [['8', '8'], ['10', '10'], ['12', '12'], ['15', '15']], def: '10', more: true },
      { key: 'landmarks', label: 'Landmark clues', choices: [['off', 'Off'], ['on', 'On']], def: 'off', more: true },
      { key: 'traps', label: 'Traps and bonuses', choices: [['off', 'Off'], ['on', 'On']], def: 'off', more: true },
      { key: 'workout', label: 'Workout break', choices: [['off', 'Off'], ['p1', 'After 1st present'], ['p2', 'After 2nd present'], ['5', 'After 5 min'], ['10', 'After 10 min']], def: 'off', more: true },
      { key: 'story', label: 'Story at the start (snowy village, New Year hill)', choices: [['on', 'On'], ['off', 'Off']], def: 'on', show: g => g.map === 'snow' || g.map === 'shrine', more: true },
      { key: 'elf', label: 'Digging helper (elf or sheep)', choices: [['on', 'On'], ['off', 'Off']], def: 'on', show: g => g.map === 'snow' || g.map === 'shrine', more: true },
      { key: 'freeze', label: 'Mr Wobble freeze game (New Year hill, comes after the 1st treasure)', choices: [['on', 'On'], ['off', 'Off']], def: 'on', show: g => g.map === 'shrine', more: true },
      { key: 'karaoke', label: 'Mr Frost karaoke (snowy village, comes after the 1st present)', choices: [['off', 'Off'], ['on', 'On']], def: 'off', show: g => g.map === 'snow', more: true },
      { key: 'mic', label: 'Karaoke: how easy to beat Mr Frost', choices: [['low', 'Hard'], ['mid', 'Normal'], ['high', 'Easy']], def: 'mid', show: g => breaksOn(g) || g.map === 'snow' && g.karaoke === 'on', more: true },
      { key: 'picker', label: 'Name picker (who picks the next square)', choices: [['small', 'Small, bottom right'], ['big', 'Big pop-up'], ['off', 'Off']], def: 'small', more: true },
      { key: 'pickSkin', label: 'Name picker on the island (snowy village = Santa\'s list, New Year hill = fortune box)', choices: [['chest', 'Treasure chest'], ['map', 'Treasure map']], def: 'chest', show: g => g.map === 'island' && g.picker !== 'off', more: true }
    ] : [
      { key: 'map', label: 'Map', choices: [['island', 'Pirate island'], ['snow', 'Snowy village'], ['shrine', 'New Year hill']], def: 'island' },
      { key: 'size', label: 'Map size', choices: [['auto', 'Auto'], ['s', 'Small 4×4'], ['m', 'Medium 5×5'], ['l', 'Large 7×6']], def: 'auto' },
      { key: 'teams', label: 'Play as', choices: [['off', 'Whole class'], ['on', 'Teams']], def: 'off' },
      { key: 'kinds', label: 'Question types', multi: true, choices: [['flash', 'Quick flash'], ['blur', 'Blur reveal'], ['speed', 'Speed race'], ['order', 'Memory order'], ['say', 'Say it'], ['choose', 'Choose A–D'], ['spell', 'Write it'], ['unscramble', 'Unscramble'], ['sgap', 'Missing word'], ['sbridge', 'Rope bridge']], def: ['flash', 'blur', 'speed', 'order', 'say', 'choose'] },
      { key: 'cats', label: 'Columns', choices: [['auto', 'Split this set'], ['sets', 'My chosen sets']], def: 'auto', more: true },
      { key: 'orderN', label: 'Memory order: cards', choices: [['3', '3'], ['4', '4'], ['5', '5']], def: '3', show: g => [].concat(g.kinds).includes('order'), more: true },
      { key: 'think', label: 'Thinking time, then "3, 2, 1, show!"', choices: [['off', 'Off'], ['15', '15 s'], ['30', '30 s'], ['45', '45 s']], def: 'off', show: g => [].concat(g.kinds).some(k => k === 'sgap' || k === 'sbridge'), more: true },
      { key: 'stars', label: 'Star squares (harder question, bigger reward)', choices: [['off', 'Off'], ['on', 'On']], def: 'off', more: true },
      { key: 'gsq', label: 'Game squares (small games)', choices: [['off', 'Off'], ['few', 'A few (1 in 10)'], ['some', 'Some (1 in 6)'], ['lots', 'Lots (1 in 4)']], def: 'off', more: true },
      { key: 'gkinds', label: 'Games', multi: true, choices: [['gflash', 'Quick flash'], ['gshadow', 'Shadow match'], ['gmiss', 'What’s missing'], ['gpairs', 'Memory pairs'], ['gpen', 'Penalty shootout'], ['gcroc', 'Hungry Crocodile']], def: ['gflash', 'gshadow', 'gmiss', 'gpairs', 'gpen', 'gcroc'], show: g => gamesOn(g), more: true },
      { key: 'limit', label: 'Time limit in the small games and Charades', choices: [['off', 'None'], ['60', '60 seconds'], ['90', '90 seconds'], ['120', '2 minutes']], def: 'off', more: true },
      { key: 'brk', label: 'Breaks', choices: [['off', 'Off'], ['5', 'Every 5 squares'], ['8', 'Every 8'], ['12', 'Every 12']], def: 'off', more: true },
      { key: 'bkinds', label: 'Which breaks', multi: true, choices: [['bcharades', 'Charades'], ['bsimon', 'Simon says'], ['bdance', 'Dance break'], ['btwist', 'Tongue twister'], ['brps', 'Rock, paper, scissors'], ['bkaraoke', 'Karaoke'], ['bworkout', 'Workout']], def: ['bcharades', 'bsimon', 'bdance', 'btwist', 'brps', 'bkaraoke'], show: g => breaksOn(g), more: true },
      { key: 'level', label: 'Breaks: how hard', choices: [['5', 'Easy'], ['4', 'Medium'], ['3', 'Hard']], def: '5', show: g => breaksOn(g), more: true },
      { key: 'treasure', label: 'Treasures', choices: [['2', '2'], ['3', '3'], ['4', '4']], def: '3', more: true },
      { key: 'tide', label: 'Wrong answers before the tide, snowstorm or midnight bell', choices: [['8', '8'], ['10', '10'], ['12', '12'], ['15', '15']], def: '10', more: true },
      { key: 'landmarks', label: 'Landmark clues', choices: [['off', 'Off'], ['on', 'On']], def: 'off', more: true },
      { key: 'traps', label: 'Traps and bonuses', choices: [['off', 'Off'], ['on', 'On']], def: 'off', more: true },
      { key: 'workout', label: 'Workout break', choices: [['off', 'Off'], ['p1', 'After 1st present'], ['p2', 'After 2nd present'], ['5', 'After 5 min'], ['10', 'After 10 min']], def: 'off', more: true },
      { key: 'story', label: 'Story at the start (snowy village, New Year hill)', choices: [['on', 'On'], ['off', 'Off']], def: 'on', show: g => g.map === 'snow' || g.map === 'shrine', more: true },
      { key: 'elf', label: 'Digging helper (elf or sheep)', choices: [['on', 'On'], ['off', 'Off']], def: 'on', show: g => g.map === 'snow' || g.map === 'shrine', more: true },
      { key: 'freeze', label: 'Mr Wobble freeze game (New Year hill, comes after the 1st treasure)', choices: [['on', 'On'], ['off', 'Off']], def: 'on', show: g => g.map === 'shrine', more: true },
      { key: 'karaoke', label: 'Mr Frost karaoke (snowy village, comes after the 1st present)', choices: [['off', 'Off'], ['on', 'On']], def: 'off', show: g => g.map === 'snow', more: true },
      { key: 'mic', label: 'Karaoke: how easy to beat Mr Frost', choices: [['low', 'Hard'], ['mid', 'Normal'], ['high', 'Easy']], def: 'mid', show: g => breaksOn(g) || g.map === 'snow' && g.karaoke === 'on', more: true },
      { key: 'picker', label: 'Name picker (who picks the next square)', choices: [['small', 'Small, bottom right'], ['big', 'Big pop-up'], ['off', 'Off']], def: 'small', more: true },
      { key: 'pickSkin', label: 'Name picker on the island (snowy village = Santa\'s list, New Year hill = fortune box)', choices: [['chest', 'Treasure chest'], ['map', 'Treasure map']], def: 'chest', show: g => g.map === 'island' && g.picker !== 'off', more: true }
    ],
    hubExtra(set, rerender, more) {
      const g = gopt(this), n = chosenSets().length, v = (ytId(link('w')) ? 1 : 0) + (ytId(link('k')) ? 1 : 0);
      const b = (label, fn) => h('button', { class: 'btn sm', onclick: async () => { await fn(); rerender(); } }, label);
      const list = [
        EK && g.teams === 'on' && b('Grade for each team', gradesDialog),
        EK && b('Print number cards 1–4', EikenKit.printCards), EK && b('Print Eiken reading', EikenKit.printReading),
        !EK && (more || g.cats === 'sets') && b('Choose column sets (' + (n ? n + ' chosen' : 'none yet') + ')', pickSets),
        more && b('YouTube videos (' + (v ? v + ' set' : 'none yet') + ')', pickLinks),
        more && b('Karaoke songs (' + songs().length + ')', pickSongs),
        more && b('Names for the name picker (' + (NamePicker.names().length || 'none yet') + ')', NamePicker.edit.bind(NamePicker)),
        !EK && more && [].concat(g.kinds).some(k => k === 'sgap' || k === 'sbridge') && b('Print number cards 1–4', EikenKit.printCards)].filter(Boolean);
      return list.length ? h('span', { class: 'th-extra' }, list.flatMap(x => [x, ' '])) : null;
    },
    init(ctx) {
      c = ctx; c.g.eiken = EK ? 'only' : 'off'; c.g.gwords = EK ? 'eiken' : 'set'; if (EK) c.g.cats = 'auto';
      T = c.g.teams === 'on' ? c.teams(0, { step: 1 }) : null;
      if (c.g.cats === 'sets' && chosenSets().length < 2) toast('Choose 2 to 7 column sets first. Using this set for now.');
      const mapKey = TH_MAPS[c.g.map] ? c.g.map : 'island', map0 = TH_MAPS[mapKey];
      const cats = buildGrid(c.set, c.g), C = cats.length, R = cats[0].items.length;
      st = { mapKey, map0, C, R, cats, cells: [], pos: {}, dug: {}, found: {}, hidden: {}, special: {}, wclue: {}, hintCols: [], free: false, lastClue: '', hintRows: [], stars: {}, games: {}, since: 0, own: null, kv: null, mem: { used: {} }, tide: 0, tideMax: +c.g.tide || 10, main: +c.g.treasure || 3, extras: 0, hist: [], open: null, over: false, busy: false, t0: performance.now() };
      st.colHead = h('div', { class: 'th-colhead', style: 'grid-template-columns:var(--rw) repeat(' + C + ',minmax(0,1fr))' }, h('div'), cats.map((cat, i) => h('div', { 'data-col': i }, h('b', null, COLS[i]), cat.name || null)));
      st.rowHead = h('div', { class: 'th-rowhead', style: 'grid-template-rows:repeat(' + R + ',minmax(0,1fr))' }, Array.from({ length: R }, (_, r) => h('div', null, r + 1)));
      st.map = h('div', { class: 'th-map', style: 'background-image:url(' + ART(map0.bg) + ');grid-template-columns:repeat(' + C + ',minmax(0,1fr));grid-template-rows:repeat(' + R + ',minmax(0,1fr))' });
      for (let r = 0; r < R; r++) for (let ci = 0; ci < C; ci++) {
        const id = COLS[ci] + (r + 1), cat = cats[ci], item = cat.items[r];
        const x = { id, cat, item };
        x.el = h('button', { class: 'th-cell', 'aria-label': id, onclick: () => open(x) });
        st.cells.push(x); st.pos[id] = [ci, r]; st.map.append(x.el);
      }
      st.land = st.cells.filter(x => landFrac(...st.pos[x.id]) > 0.5).map(x => x.id);
      if (st.land.length < 6) st.land = st.cells.map(x => x.id);
      active().filter(t => !t.last).forEach(hideTreasure);   // a 'last' treasure (the ink brush) hides when the others are found
      hideSpecials();
      placeStars();
      placeGames();
      st.cells.forEach(x => {   // each square's question type (Eiken squares choose theirs when opened, from the team's grade)
        const n = st.stars[x.id] || 0;
        x.wkind = kindFor(x.item, c.g.kinds, c.canSpeak, n);
        x.kind = c.g.eiken === 'only' || (c.g.eiken === 'mix' && (n > 0 || Math.random() < 0.5)) ? 'eiken' : x.wkind;
      });
      ChunkVoice.preload(gateVoice() + '-gate-');
      if (gamesOn(c.g) || breaksOn(c.g)) { ThMini.load(); ChunkVoice.preload('th-'); }
      if (eikenOn(c.g) || [].concat(c.g.kinds).some(k => k === 'sgap' || k === 'sbridge')) EikenKit.loadAll();
      if (listenOn(c.g)) EikenListen.preload();
      st.list = h('div', { class: 'th-list' });
      st.water = h('i'); st.tideTxt = h('small');
      st.clueTxt = h('div', { class: 'th-cluetxt' });
      st.clueBox = c.g.landmarks === 'on' ? h('div', { class: 'th-box th-cluebox' }, h('b', null, '📜 Clue'), st.clueTxt) : null;
      st.freeBtn = h('div', { class: 'th-free' }, '⛏️ Free dig! Tap any square.');
      st.side = h('div', { class: 'th-side' },
        h('div', { class: 'th-box' }, h('b', null, map0.find), st.list),
        h('div', { class: 'th-box' }, h('b', null, map0.danger.head), map0.danger.bell && (st.bellNum = h('div', { class: 'th-bellnum' })), h('div', { class: 'th-tide' }, st.water), st.tideTxt),
        st.clueBox, st.freeBtn,
        h('div', { class: 'th-key' },
          [['hot', 'Hot', '1 away', 'mugHot'], ['warm', 'Warm', '2 away', 'mugWarm'], ['cold', 'Cold', 'far', 'mugCold']].map(([k, lbl, sub, img]) =>
            h('span', { class: k },
              h('img', { class: 'th-key-img', src: snow() ? TH_SNOW[img] : hill() ? 'pics/new-year-hill/mochi-' + k + '.webp' : 'pics/treasure-island/compass-' + k + '.webp', alt: '', draggable: 'false' }),
              h('b', null, lbl),
              h('small', null, sub)))),
        c.g.picker !== 'off' && NamePicker.make({ c, mode: c.g.picker === 'big' ? 'big' : 'small', skin: snow() ? 'santa' : hill() ? 'omikuji' : (c.g.pickSkin === 'map' ? 'map' : 'chest') }).el,
        h('button', { class: 'g-btn th-undo', onclick: undo }, '↶ Undo'));
      st.board = h('div', { class: 'th-board ' + map0.cls }, h('div', { class: 'th-mapwrap' }, st.colHead, h('div', { class: 'th-maprow' }, st.rowHead, st.map)), st.side);
      st.area = h('div', { class: 'tm-area' + (snow() ? ' th-snowy' : hill() ? ' th-hilly' : ' th-islandy') }, st.board);
      c.stage.append(h('div', { class: 'tm-wrap' }, T && T.el, st.area));
      if (T) T.setTurn(0);
      if (T && EK) levelBadges();
      paint(); c.onResize(layout); requestAnimationFrame(layout); layout();
      if (snow()) preloadVoices();
      if (snow() && c.g.story !== 'off') story(() => { st.t0 = performance.now(); });
      if (hill()) {
        ChunkVoice.preload('nyh-');
        BossAudio.preload(['h-bong', 'h-roll', 'w-mochi', 'w-lion', 'w-sheep', 'w-fortune'].concat(c.g.freeze !== 'off' ? ['music-shrine'] : []));
        if (c.g.story !== 'off') hillStory(() => { st.t0 = performance.now(); });
      }
    },
    start() {},
    destroy() { if (st && st.kStop2) st.kStop2(); if (st && st.music) BossAudio.stopMusic(.2); if (st && st.own && st.own.close) st.own.close(); if (st && st.kv) st.kv.stop(); PartyMusic.stop(); if (st && st.finStop) st.finStop(); stopVoice(); ChunkVoice.stop(); if (st && st.kStop) st.kStop(); if (st && st.wkT) clearTimeout(st.wkT); Speech.stop(); c = null; st = null; T = null; }
  };
};
Games.register(makeTreasureHunt(false));
Games.register(makeTreasureHunt(true));

# Word Games: map of the code

Read this first in any chat that changes the site. It replaces the old "HOW TO ADD A NEW GAME"
comment at the top of the single-file version (split up on 6 Dec 2026).

## How the site works
- Plain HTML, CSS and JavaScript on GitHub Pages (`markjpgunter-boop.github.io/word-games`). No build step:
  the files in this repo are exactly what the iPad loads.
- Mark plays it on the school iPad (Home Screen shortcut), shown on the classroom TV. He judges; the iPad never listens.
- `index.html` = the page's HTML, the list of style files, the `BUILD` line and the list of script files.

## Folders
| Path | What |
|---|---|
| `index.html` | HTML of every screen, `<link>` list (css), `BUILD`, `<script>` list (js) |
| `css/` | one file per part of the site (table below) |
| `js/lib/` | third-party code (QR codes) |
| `js/core/` | the shared app: library, editor, hub, runner, sound, storage, homework, start-up |
| `js/games/` | one file per game (or per small family of games) |
| `pics/<game>/` | pictures used by the code (menu art, maps, scenes, characters). Never put base64 pictures in the code. |
| `voices/` | ElevenLabs MP3s (`CK_VOICE_FILES`, `VOICE_FILES`) |
| `sounds/tug/`, `sounds/balloon/` | Tug of war's and Balloon pop's ElevenLabs effects and music, played by `TugAudio` / `BalAudio` (`makeGameAudio`) |
| `sounds/pegdrop/`, `sounds/marble/` | Peg drop's and Marble race's ElevenLabs effects and music, played by `PegAudio` / `RaceAudio` (`makeGameAudio`) |
| `sounds/quiz/` | Game show quiz's sounds and music (`QuizAudio`); the host's lines are `quizhost|…` in voices/lines.json |
| `sounds/party/` | Christmas party (Mr Frost) effects and music (`XPAudio`); its lines are `voices/xp-…` (frost, santa, narrator) |
| `sounds/boss/` | Boss battle's ElevenLabs sound effects and music (`music-….mp3`), played by `BossAudio`. Mr Wobble's (15 Dec 2026) start with `w-` and his music is `music-shrine…`; his pictures in `pics/boss/` are `w-…` (poses) and `n-…` (New Year things) |
| `sounds/jungle/` | Jungle Madness's ElevenLabs effects (`chase`, `kerfuffle`, `flip`, `wrong-animal`, `caught`, `breakout`), 12 animal reveal sounds (`ani-<animal>.mp3`), 12 funny action sounds (`act-*.mp3`), and music (`music-jungle.mp3`), played by `JmAudio` (`makeGameAudio`) |
| `sounds/peek/` | Stop the squares' ElevenLabs Magic Theatre background loop (`music-stage.mp3`, 30 s, played by `PeekCustomAudio` via `SqAudio`) |
| `fonts/` | self-hosted fonts (Lilita One, Andika) |
| `*.json` + `packs.json` | word-set packs (small: words, clues and a picture path for each item) |
| `pics/words/` | the packs' word pictures, named after their own contents (first 16 letters of the SHA-1). A changed picture gets a new name, so point the item's `image` at the new file. New sets with pictures inside the JSON: run `split_pack_pics.py` before pushing |
| `eiken.html` | separate Eiken page (older Eiken Quiz, its own question files) |
| `eiken/` | Eiken question banks for Treasure hunt: `eiken-5.json`, `eiken-4.json`, `eiken-3.json` (original questions in the Eiken format, reading texts too; format in `js/games/eiken-kit.js`), and Claude's own word lists `words-5.json`, `words-4.json`, `words-3.json` (topics → words new at each grade; not used by a game yet). `pics.json` = Eiken words that have a clear picture in a class set (grade → [Eiken word, topic, set title, word in that set]), used by the game squares and breaks. No BUILD needed to change them: the game fetches them fresh (and keeps a copy in localStorage) |
| `version.json` | newest BUILD, read by the update bar |
| `tools/bump_build.py` | sets a new BUILD everywhere (see Publishing) |
| `tools/split_pack_pics.py` | moves any `data:image/…` pictures in the packs into `pics/words/` (safe to run again); then bump those packs' `version` in `packs.json` |
| `tools/build-homework.mjs` | builds the public homework-only site into `dist-homework/` (git-ignored): only homework code, the sets in `homework-sets.json`, Eiken banks and the voices they need; the audit fails the build if teacher screens, other games or full packs get in. Run `node tools/build-homework.mjs` |
| `homework-sets.json` | which sets go on the homework site: one `{ "pack": "<file.json>", "set": "<set id>" }` per set; add a line and push, no code change |
| `wrangler.homework.jsonc` | Cloudflare Worker `mg-hw-4k9p` (homework site, `https://mg-hw-4k9p.mark-jp-gunter.workers.dev/`), serves `./dist-homework` |

## The Pop Ding Go test page (`new.html`, 24 Dec 2026)
Mark's own site in the new look, beside the normal page. Same sets, pictures and class lists; its choices (timer, teams, game options, ticked
sets) are kept apart, so it never changes the normal page. The games are the shared files. Rules for the look: the project's `rebrand-plan.md`.
| File | What |
|---|---|
| `new.html` | made from `index.html` by `tools/build_new.py`: never edit it by hand |
| `js/pdg/keep-apart.js` | keeps this page's choices under `pdg.…` names in the browser's storage |
| `js/pdg/data.js` | the game groups, each game's colour, creature and short text (a new game: add its id to a group and to `PDG_LOOK`, and its picture as `pics/pdg/games/<id>.webp`). `PDG_THEMES` = the games with themes, maps or characters: the start screen shows them as pictures next to the card. A new game with themes: add a line there, then `python3 tools/shoot_themes.py <id>` takes the pictures (`pics/pdg/themes/`) |
| `js/pdg/screens.js` | the screens (home, choose words, choose a game, start, the class photo: `pose()` gives everybody a place of their own on steps, `joy()` = they hop in and jump), More choices (with the time limit: always "None" when a game is chosen), Surprise me, the magnifier (switched OFF with `LENS = false`, kept for later; with a mouse, a fisheye over the cards with `data-game`: `STRONG` = how much it bulges); takes over `Library.show` and `Hub.show` |
| `css/pdg/shapes.css`, `css/pdg/pdg.css` | the eight wobbly colour shapes; all the styles, inside `.pdg` |
| `pics/pdg/` | Pop, Ding, Go, the monkey and the wind cloud (`monkey`, `puff`, `puff-blow`: Mark's Gemini pictures, 24 Dec, cut out with thicker lines), `frog`, `frog-open`, `ufo`, `ghost` (the thieves, made with Mark's Gemini), `gran`, `gran-push`, `gran-look`, `gran-yes` (Grandma without glasses, the same way; all four on one canvas, feet in the same place), logos, the creatures (`cast/`) and what each game looks like (`games/`) |
| `js/pdg/show.js` | the characters inside the games (`PdgShow`): the line of friends in the top bar, Ding's nod on a right answer (from `ctx.record(item, true)`), their voices, Go who runs (`go()`: `jump`, `dash`, `leap`, `hop`, `drop` and `pose`; `tilt` = how far he leans on a slope, `jog` = he runs on the spot; `go('monkey')` = the monkey, `RUNS` = how a picture is cut into a body and two legs), the wheel, Pop with a speech bubble (`host()`, also `jump`), cards flying out of his mouth (`deal()`), the top of a spelling game (`asker()`: Pop with the Listen button, the picture, the small buttons) and `note(i)`, the marimba note for the i-th right letter, the team chips (`teams(T)`), the big buttons |
| `js/pdg/thieves.js` | six more thieves for What's missing? (`PdgThieves`: hungry, juggler, trap, frog, ufo, ghost), each `{ name, take(K), give(K) }`; `take` ends with `K.done()`, `give` with `K.found()`. `K` is the toolkit `kit(q)` in `whats-missing.js`. A new entry here joins the surprise mix and "Who takes it?" by itself |
| `js/pdg/spin-the-wheel.js`, `memory-pairs.js`, `quick-flash.js`, `image-quiz.js`, `noughts-crosses.js`, `anagram.js`, `spelling-test.js`, `whats-missing.js`, `blurry-picture.js`, `speed-race.js`, `claw-machine.js`, `flight.js`, `climbs.js`, `climbs-more.js` (witch, Santa, ice cream, octopus, sheep: a new climb = one more entry there and in `CLIMBS` in `presentation.js`), `presentation.js`, `jeopardy.js`, `stop-the-squares.js`, `hungry-crocodile.js`, `magic-cards.js`, `lava-tower.js`, `team-letters.js`, `watch-and-memorise.js`, `magic-eyes.js`, `bingo.js` | new-look versions of those games (homework links keep the old Anagram and Spelling test), for this page only (`PdgShow.remake`). `bingo.js`: `rng`, `card` and `lines` must stay the same as in `js/games/bingo.js`, and its last line must stay last of the new-look games. `blurry-picture.js`: Grandma; `POSE` = where her eyes, nose and hand are in each picture, `lens()` / `specs()` draw the glasses, `MOVES` = what she does when Go! is pressed, `JOKES` = the two jokes (a new entry in `MOVES` joins the mix by itself). `speed-race.js`: `RIDES` = who brings the card (its parts and how they move), `SCENES` = the six themes and who watches (a new theme: also add it to the list in `options`). `claw-machine.js`: the crane machine, counted in units (1220 x 1000); `BOX` = how big the creatures are, `LAMP` = where the three lights are, `step()` = the crane and Go, `shelves()` = the prize cabinets (class or teams). `presentation.js`: `CLIMBS` = who climbs on the right and what it looks like (a new entry joins the surprise mix and "Who climbs up?" by itself), `SIDE` = how wide the side columns are, `grid()` = all the words together at the end. `flight.js` = the rocket's window (`PdgFlight`: `STEP` = how far one right answer goes, `SKY` and `SPACE` = what it flies past, `rest()` = where it waits, `go()` / `back()` / `frame()` = how it flies). `climbs.js` = the other two windows (`PdgClimbs.monkey`, `PdgClimbs.tower`; `room()` = the window and its camera, `WHO` = who sits on the branches or looks out of the windows). A new climb: the same six functions, then a line in `CLIMBS`. `jeopardy.js`: the number towers; `TOWERS` = the five colours and who can stand on each, `kindFor()` = which question a block gets (the same as in the old game), `GAMES` = the picture games of the 300 blocks (`start`, `more` = the yellow button, `all` = the answer; a new one also needs its line in the `pics` option), `layQ()` = where everything stands in a question, `carry()` = Go takes the points to the score, `eat()` = Pop eats the block. `stop-the-squares.js` (id `peek`): `FACES` = the square creatures' faces (eyes and mouth, drawn in the code; a new one joins the mix by itself), `EXITS` = the ten ways a square leaves (a new entry joins the mix by itself: it gets `K` from `kit(q)` and returns how many seconds it takes), `answer()` = Pop sucks in the rest. The moving pictures still come from `sqPic` / `SQ_MOVING` in `js/games/peek-a-boo.js` |
| `tools/draw_race.py`, `pics/pdg/race/` | every Speed race drawing (SVG), made by the script: wonky black lines and colour that slips off them. Change a drawing in the script, run it, never edit the SVGs |
| `tools/draw_crane.py`, `pics/pdg/crane/` | every drawing of the Claw machine (SVG), made by the script in the same way: `back` = behind the creatures, `front` = in front of them |
| `tools/draw_climb.py`, `pics/pdg/climb/` | everything in the three windows of Presentation: the rocket, the monkey, the bell tower (SVG), made by the script in the same way |
| `tools/draw_climb2.py` | the same for the five more windows (Halloween, Christmas, summer, sea, New Year) |
| `js/pdg/hungry-crocodile.js`, `js/pdg/croc-endings.js` | Hungry Crocodile: `crocodile()` = he is put together from parts on one canvas (1300 x 1000), so his mouth opens (`C.mouth`, `C.chomp`, `C.eyes`, `C.look`, `C.move`; `C.P(x, y)` = a point on the drawing), `eat()` = the slurp, `run` / `at` = its own clock (emptied for each word, so nothing is left over). `PdgCrocEnds` = the 13 endings, each `{ key, name, play(K) }`; a new one also needs its key in `HC_ENDS` (`js/games/hungry-crocodile.js`) and joins "The ending" under More choices by itself |
| `js/pdg/magic-cards.js`, `js/pdg/magic-moments.js` | Magic cards, the sister of Presentation (same card, same swipes, `.pf` styles). `magic-cards.js` = the deck and the rounds (`build()`: the same rules as `js/games/presentation-magic.js`), the hat with Go in it (`toss()`), the magic cards still hidden (`shelf()`), the green button (`label()`, `main()`). `magic-moments.js` = the scene of every magic card: `MOMENTS` (a new magic card = one more entry, and its key in `EXTRAS` in `magic-cards.js` and its pictures in `PICS`), `BOMBS` = the three ways the bomb goes off, `SHAPES` = what the friends make in Be it! (snowman, flower, caterpillar), `K.words` / `K.coming` / `K.face()` = the last words (Rewind) and the next one (the monkey thief), `K.wear()` = hats and glasses that stay on, `PHOTOS` = the six photos of the camera, `stage()` = the toolkit `K` (explained at the top of the file). Every scene runs on its own clock, so nothing is left over when the teacher swipes on |
| `tools/draw_magic.py`, `pics/pdg/magic/` | every drawing of Magic cards (SVG), made by the script in the same way: hat, camera, bomb, ice, hands, fly, megaphone, robot suit, cave, magnifying glass, sea, blackboard, hedge, the thief's mask |
| `tools/draw_croc.py`, `pics/pdg/croc/` | every drawing of Hungry Crocodile (SVG), made by the script in the same way: the crocodile's parts, Mummy Crocodile, the hippo, the pelican, the snacks |
| `js/pdg/lava-tower.js` | Lava tower (id `lava`): inside a volcano. `BH` / `BW` / `TALL` = how big a block and Go are, `LOW` = how much lower the ledges are, `lookAt()` = where the window looks (`st.view`: go, lava, top, bath), `monster()` = the lava monster (`M.want` = how far he comes out, `M.open` = his mouth, `M.face()`), `right()` / `wrong()` / `rise()` = one question, `SNACKS` = what Pop burps up, `escape()` → `outside()` = the class wins, `caught()` → `bath()` = the lava wins, `wide()` = the window opens over the whole screen (`st.open`). `run` / `at` = its own clock (emptied for each round) |
| `tools/draw_lava.py`, `pics/pdg/lava/` | every drawing of Lava tower (SVG), made by the script in the same way: the monster (his eyes and mouth are drawn in the game), the lava, the cave, the hot bath, the island in three layers |
| `js/pdg/team-letters.js`, `js/pdg/sky-jokes.js` | Team letters, the balloon ride. `team-letters.js`: `basket()` = one basket with its balloons (`BUNCH` = where n balloons hang), its creatures and the wrong letters under it; the sky moves, not the basket (`st.alt` = how high, `STOP(n)` = where they are after n + 1 right letters, `guests()` = who they meet); `solved()` = up to Ding, `nobody()` = down to the farm. `sky-jokes.js` (`PdgSky`): `POP` = the eight ways a balloon goes, `LAND` = the six landings; a new entry joins the surprise mix and its list under More choices by itself (what it gets in `K` is explained at the top of the file) |
| `tools/draw_sky.py`, `pics/pdg/sky/` | every new drawing of Team letters (SVG), made by the script in the same way: balloons, basket, cactus, hay, mud, pudding, pond, rainbow |
| `js/pdg/watch-and-memorise.js`, `js/pdg/memory-case.js`, `js/pdg/memory-pop.js`, `js/pdg/memory-bus.js` | Watch and memorise (id `memory`): pictures go into Go's suitcase, into Pop's tummy or onto the bus (option `way`; `mix` = Surprise, another one every round, see `nextWay()`). `watch-and-memorise.js` = the game: `look()` / `pack()` = the pictures go in, `ask()` = the numbers (from memory), `choose()` = the cards, `tap()` (a tap during a joke waits its turn), `peek()`, `open()` = the forgotten ones, `MOST` = never more cards than this, `fit()` = words are never cut off. `PdgMemoryWays` = one entry for each way to play: `case`, `pop`, `bus`, each in its own file (the functions a way needs are listed at the top of `memory-case.js`; a new way also needs a line in the `way` option and a theme picture). `PdgMemoryKit` in `memory-case.js` = what they share (speech bubble, bag, leap). In each: `JOKES` = what comes out for a wrong word, `TRIPS` = what happens before the question, `ENDS` = the end when all are found (a new entry in one of these joins the mix by itself), `C` = how it looks now (lid angle, squash, how fat). The speech bubble must stay in front of everything (`.wk-root .wk-bub`). The start screen asks for two numbers: `PDG_ASK` in `data.js` |
| `tools/draw_case.py`, `pics/pdg/case/` | every drawing of Watch and memorise (SVG), made by the script in the same way: the suitcase in three layers (back, front, lid), the luggage tag, sock, pants, shirt, boxing glove, Go's leg; Pop's shut mouth, false teeth, green gas; the bus, its door, wheel and steering wheel. `pop.webp` itself is cut into parts with clip-paths in `memory-pop.js` |
| `js/pdg/magic-eyes.js`, `js/pdg/eye-tricks.js` | Magic eyes (id `magiceyes`): somebody takes each card away, the class says them all, then says them back and the same friend brings each card home. `magic-eyes.js` = the game: `st.phase` (deal, look, gone, swap, back, party, end), each card's `state` (in, going, gone, coming), `grid()` = the biggest pictures, `next()` = the place with the "?", `silly()` = something silly comes out first, `swap()` = the empty places change places, `peek()`, `all()` = the end of a round, `kit()` = the toolkit `K` the characters work with (everything moves on the game's own clock: `tween`, `later`). `eye-tricks.js`: `PdgTricks` = the eleven ways a card goes (`take(K)`, ends with `K.done()`) and comes back (`give(K)`, ends with `K.found()`), both also call `K.over()` when the character is off the screen; a new entry joins the mix by itself. `PdgOops` = the silly things. Sound is Off at the start (`fx()`) |
| `tools/draw_eyes.py`, `pics/pdg/eyes/` | every new drawing of Magic eyes (SVG), made by the script in the same way: paper plane, hoover and its bag, magician's cloth, rubber, pencil |
| the cute gang | Eek (chick), Teehee (leaf blob), Zonk (sleeping bean), Tada (star), Clip (pink unicorn), Clop (blue unicorn): `pics/pdg/cast/eek.webp` … `clop.webp`, and galloping `pics/pdg/clip-run.webp`, `clop-run.webp` (the unicorns look left). They are in `CAST` (`show.js`) and `PDG_WIDE` (`data.js`), so they turn up in every new-look game and the class photo. Their sounds in `FX`: `tada`, `clip`, `clop`, `zonk` (his snore) |
| `js/pdg/shadow-match.js`, `js/pdg/shadows.js`, `js/pdg/shadow-list.js` | Shadow match: a sheet on a rail with a lamp behind it. `shadow-match.js`: `PEEKS` = the first look, `TRICKS` = what is wrong with the shadow (`in` = it comes, `right` = it is put right), `EXITS` = the eight ways the sheet goes (a new entry in one of the three joins the surprise mix by itself), `FAKES` = somebody else's shadow first, `pair()` / `pull()` = two at once, `shade()` = somebody behind the sheet (black), `actor()` = in front of it (colour), `home()` = the shadow exactly over its picture. `shadows.js` (`PdgShadow`): `of(item)` = the shadow (`url`, `box`, `ok`), `can(item)`. `shadow-list.js` = which pictures have a shadow cut out beforehand (`cut`: `pics/pdg/shadows/`) and which have none (`none`: left out). New pictures: run `tools/cut_shadows.py` (how: at the top of the file) |
| `js/pdg/spotlight.js`, `js/pdg/night-jokes.js`, `js/pdg/spots.js` | Spotlight: night, Go with a torch. `spots.js` (`PdgSpots.of(item, size)`) = where the light shines: a tricky bit, a better one, the best one, found from the picture itself (`R` = how big the light is, `BIG` = how much bigger each look; what belongs to the thing comes from `shadows.js`). `spotlight.js` = the game: `draw()` = the dark (four plain sheets round a square with a hole, so only transforms change), the cone, Go and the torch; `wander()` = the light moves by itself; `finger()` = a child moves it; `eyes()` / `found()` = who hides in the dark; `scene()` = who is caught. `night-jokes.js` (`PdgNight`): `MORE` = what happens to the torch at More!, `FOUND` = who the light finds by mistake, `CAUGHT` = who is caught when the light goes on; a new entry in one of the three joins the surprise mix by itself (what it gets in `K` is explained at the top of the file) |
| `tools/draw_torch.py`, `pics/pdg/torch/` | every new drawing of Spotlight (SVG), made by the script in the same way: torch, battery, mirror ball, bathtub, foam, lampshade, pillow, feather |
| `js/pdg/penalty.js`, `js/pdg/penalty-jokes.js` | Penalty shootout: words first (a right word = the octopus loses a glove), then the kick. `penalty.js` = the game: a pitch counted in units (`TOP` to `BOT`, `CELL[z]` = the six squares, `UP` = the octopus behind the crossbar, `st.front` = in front of the goal), `turn()` / `ask()` / `answer()` = the words, `toGoal()` / `tap()` = where they shoot (`st.phase`: ask, told, aim, guard, fly, done, end), `shoot()` = the kick, `reach()` = an arm goes to a square, `fill()` = which pictures are in the goal, `undo()`, `settle()` = every joke stops and everybody is in his place, `KIT` = what the jokes work with. `penalty-jokes.js` (`PdgPenalty`): `GLOVE` = the eight ways he loses a glove, `GOAL` = seven, `SAVE` = six (a new entry in one of the three joins the mix by itself; what it gets in `K` is explained at the top of the file), `keep()` = a wrong word, `end()` = full time. `S.title('…')` (`show.js`) = what the class photo says at the top |
| `tools/draw_penalty.py`, `pics/pdg/penalty/` | every new drawing of Penalty shootout (SVG), made by the script in the same way: pitch, goal, octopus (his arms, pupils and mouth are drawn in the game), glove, ball, cap, whiteboard |
| `js/pdg/sentences.js` | `PdgSay`: correct little sentences for a word: `it('tiger')` = "It's a tiger!", `see([['tiger'], ['cookies']])` = "I can see a tiger and cookies!", `np('egg')` = "an egg". It never guesses: a word that is in none of its lists stays a word |
| `css/pdg/games.css` | the top bar, the nod, the new-look games (shared parts, then a block for each game), the class photo |
| `js/pdg/sounds.js`, `sounds/pdg/fx/`, `sounds/pdg/music/` | every sound effect of the test page (ElevenLabs). It replaces `Sfx.play`, so all games get the new sounds and none of the old Web Audio ones. To change one: add the new file under a new name and change its line in `FX`. `PdgMusic` = the tunes of Speed race (one for each theme), Claw machine, Stop the squares and Pass the parcel (`LOOP` = where they go round; `mix('off')` = silent, but the tune goes on) |
| `tools/pdg_patches.py`, `js/pdg/games/` | small changes inside nine shared games, for this page only: their own old sounds, and **no automatic time limits** (each has a `limit` option, "None" at the start). `build_new.py` makes the copies in `js/pdg/games/` from `js/games/` every time: never edit the copies. A "WARNING pdg_patches.py" line means the game changed and that one change was left out |
| `sounds/pdg/` | `pop-9`, `ding-9`, `go-9`: Pop, Ding and Go say their names (the number is the one on Mark's listening page). **Only on the menus, the start screen and the class photo**; inside a game they only make sounds (`zip`, `run`, `pop`, `bubble`, `ding` in `FX`). To change a voice: a new file name, then `FILE` in `js/pdg/show.js` |
| `js/pdg/version.json` | the new look's own number, so the normal page isn't offered an update |

After a change to `css/pdg/` or `js/pdg/`: `python3 tools/build_new.py --bump` (not `bump_build.py`), commit, push.
`bump_build.py` makes `new.html` again by itself. Still the old look: inside every game except the twenty-four above, their end screens, the timer, the editor, Eiken.
On the start screen (`js/pdg/screens.js`): `PDG_ASK` (`data.js`) = which options of a game are shown there too (four or more = small rows with the option's `short` name), `needs: n` = how many words must fit (else the game is grey, reason in `PDG_NEEDS`), `note(set)` = a line of text about the chosen words.
To redo another game: `PdgShow.remake('<id>', old => ({ init, start, destroy }))` in its own file, listed in `tools/build_new.py` before `bingo.js`.

## The two rules about order
1. **Scripts run in the order listed in `index.html`**, as classic scripts sharing one global scope, the same order
   as the old single file. A file may use anything declared in the files above it. Code that runs *while a file
   loads* (top-level code, `(() => { … })()`, `Games.register(...)` arguments, `forEach` at top level) must not use
   a name declared only in a later file: functions are not hoisted across files. Code inside functions that run
   later (game `init`/`start`, event handlers) can use anything.
2. **Styles apply in the order listed**: a later file wins over an earlier one with the same selector.
   `design-pass.css` deliberately overrides the older styles; put new styles after it.

## Adding a game
1. New file `js/games/<name>.js` starting with `'use strict';` that calls `Games.register({...})`, usually as
   `Games.register((() => { let c, st; … return { id, name, … }; })());`
2. Add `<script src="js/games/<name>.js?v=BUILD">` just before `js/core/art.js` in `index.html`.
3. Styles: new file `css/<name>.css`, linked after `presentation-magic.css`.
4. Put its id in a hub group in `HUB_GROUPS` (`js/core/hub.js`). GrapeSEED unit games use `gsFrom: n`.
5. Menu picture: file in `pics/game-art/<id>.webp`, entry in `GAME_ART` (`js/core/art.js`).

`Games.register` fields: `id, name, icon, blurb` (hub text) · `minItems` · `usable(item)` · `options: [{key, label,
choices: [[value, label], …], def, show}]` (optional `show(go)`: the option appears in the hub panel only when it
returns true, e.g. options for one game mode; the panel redraws when any option changes; `more: true` = the option waits behind "More options") · `allItems` · `teamTricks: false` (no double points or secret scores: for games whose score is a board, a race or a rope; the tricks live in `makeTeams().round(i, n)`, called by `ctx.progress`, settings `O.teamDouble` / `O.teamHide`) · `noTimer` · `noScore` · `listAnswered` · `gsFrom` ·
`hubExtra(set, rerender)` · `init(ctx)` (build the DOM in `ctx.stage`) · `start()` · `destroy()` · `print(p)`
(optional, returns `{sheet, key, instruction}`).

`ctx` helpers: `ctx.set`, `ctx.items` (filtered, shuffled, limited), `ctx.pool` (all valid items),
`ctx.g` (this game's options), `ctx.stage`, `ctx.word(item)`, `ctx.size()` → `{W, H, su}`, `ctx.onResize(fn)`,
`ctx.later(fn, ms)`, `ctx.loop(fn(dt))` (both cancelled for you), `ctx.addScore(n)`, `ctx.progress(i, n)`,
`ctx.record(item, correct, note)`, `ctx.sfx(name)`, `ctx.say(item)`, `ctx.canSpeak`, `ctx.advance(fn)`,
`ctx.stopClock()` (the last answer is in: an ending animation doesn't count and can't be cut off by the timer), `ctx.finish()`, `ctx.teams(n, opt)` (shared team scoreboard; ends on the team winner screen).
Shared helpers: `makeQuestion`, `pickItems`, `questionPrompt`, `fitBox` (`js/core/team-quiz-helpers.js`),
`pickOptions` (`js/core/pick-options.js`), `h()` DOM builder and `$()` (`js/core/utilities.js`).

## Publishing a change
1. Edit the files. Test locally if it's more than a small change: `python3 -m http.server` in the repo, then a
   headless browser; `Runner.start('<game id>', APP.sets.find(s => s.title === '…'))` starts a game directly.
2. `python3 tools/bump_build.py` (new BUILD in `index.html`, every `?v=`, and `version.json`). Without it, the iPad
   isn't offered the update and may keep old copies of the files.
3. Commit and push to `main`. GitHub Pages publishes in a minute or two; check `version.json` on the live site.
A pack-only change (word sets) needs no BUILD: bump the pack's `version` in `packs.json` instead.

## Where everything is
### Styles (`css/`, in load order)
| File | What |
|---|---|
| `css/base.css` | themes, base, buttons, library, today's lesson, editor, hub, game shell |
| `css/image-quiz.css` | Image quiz |
| `css/anagram.css` | Anagram |
| `css/sentence-builder.css` | Sentence builder |
| `css/scene-games.css` | Cafe counter, This or that, A or some, Ch or sh |
| `css/chunk-kit.css` | GrapeSEED chunk games: corner buttons, hand-over |
| `css/pull-the-carrot.css` | Pull the carrot |
| `css/lost-property.css` | Lost property |
| `css/robot-birthday.css` | Silly robot, Birthday table |
| `css/weather-window.css` | Weather window |
| `css/wheres-the-ant.css` | Where's the ant? |
| `css/colour-classroom.css` | Colour the classroom |
| `css/balloon-pop.css` | Balloon pop |
| `css/end-modal-shared.css` | end screen, modal and toast, shared team/question parts |
| `css/spin-the-wheel.css` | Spin the wheel |
| `css/game-show.css` | Game show quiz |
| `css/open-the-box.css` | Open the box |
| `css/tug-of-war.css` | Tug of war |
| `css/jeopardy.css` | Jeopardy board |
| `css/treasure-hunt.css` | Treasure hunt |
| `css/watch-and-memorise.css` | Watch and memorise |
| `css/print.css` | A4 worksheets |
| `css/missing-flash-pairs.css` | What's missing, Quick flash, Memory pairs |
| `css/peek-mystery-shadow-dip.css` | Stop the squares (`sq-…`, id `peek`), Mystery box, Shadow match, Lucky dip |
| `css/hide-and-seek-listen.css` | Hide and seek, Listen and tap |
| `css/sorting-odd-one-out.css` | Sorting, Odd one out |
| `css/spelling-test.css` | Spelling test |
| `css/homework.css` | Homework link and pupil start screen |
| `css/hw-eiken.css` | homework-only games: Missing word, Rope bridge, Eiken practice |
| `css/design-pass.css` | Design pass (Dec 2026): fonts, buttons, drawer; overrides the older styles |
| `css/presentation-magic.css` | Presentation and Magic cards |
| `css/spotlight.css` | Spotlight |
| `css/noughts-crosses.css` | Noughts & Crosses |
| `css/hungry-crocodile.css` | Hungry Crocodile |
| `css/spinner-snap.css` | Spinner Snap |
| `css/blurry-picture.css` | Blurry picture |
| `css/name-picker.css` | Name picker (Treasure hunt) |
| `css/secret-guess.css` | Secret guess + The owl |
| `css/beehive-count.css` | Beehive count |
| `css/race-day.css` | Race day |
| `css/guess-blur.css` | Guess who + Sound clue |
| `css/why-because.css` | Why? Because! |
| `css/magic-eyes.css` | Magic eyes |
| `css/peg-drop.css` | Peg drop, the hamster podium (`.ham-…`), the scene and pill that Marble race shares (`.pd-box`, `.pd-msg`), and the question card `.pd-q` / `.pd-card` that many team games use |
| `css/spot-it.css` | Spot it |
| `css/story-dice.css` | Story dice |
| `css/penalty.css` | Penalty shootout |
| `css/baseball.css` | Baseball |
| `css/snakes-ladders.css` | Snakes and ladders |
| `css/bingo.css` | Bingo (wheel + card + called strip caller screen, card check, printed cards in @media print) |
| `css/snow-dig.css` | Snow dig |
| `css/team-letters.css` | Team letters (balloons, word slots; keys reuse `.hc-key`) |
| `css/hoops.css` | Shot choice court + Hoops |
| `css/boxes.css` | Boxes (dots and boxes) |
| `css/marble-race.css` | Marble race |
| `css/claw-machine.css` | Claw machine |
| `css/lava-tower.css` | Lava tower |
| `css/pyramid-climb.css` | Pyramid climb |
| `css/kingdoms.css` | Kingdoms |
| `css/tower-stack.css` | Tallest tower |
| `css/robot-run.css` | Robot run |
| `css/secret-card.css` | Secret card (screen + printed cards) |
| `css/four-in-a-row.css` | Four in a row (question card uses .pd-q from peg-drop.css) |
| `css/eiken-challenges.css` | Treasure hunt's Eiken challenges (Missing word stones, Talk bubbles, Rope bridge, Reading: notice/email/story frames, highlights, printed reading sheets), countdown, star squares, team grade badges, printed number cards |
| `css/eiken-listen.css` | Eiken listening: parrots on the perch, the tent, the picture frame, sound waves (`el-…`, card classes `elc-…`) |
| `css/th-breaks.css` | Treasure hunt's game squares and breaks (`gm-…` classes), the gold token on the map, karaoke song list |
| `css/boss-battle.css` | Boss battle (`bb-…` classes; `bb-tm` = team games, less height) |
| `css/question-skins.css` | Shared question pop-up & map-surround skins (18 Dec 2026): `.jp-q[data-skin="…"]` hook (`snow` live; `island` and `shrine` to come), styled over `wrapQ(cls, kids)` (`open()`/`openOwn()`); `.th-snowy` Snowy village frosted-birch sign, Gemini baubles, wooden signs, map surround and hot-cocoa clues |
| `css/jungle-madness.css` | Jungle Madness (20 Dec 2026, replaces Hide and seek: `.jm-…` clearing, dim-and-reveal cards, left cage/zookeeper sidebar, kerfuffle & breakout) |
| `css/timer-tool.css` | Classroom countdown timer and stopwatch pop-up + corner pill (`.ct-…`) |
| `css/sound-train.css` | Sound Train (21 Dec 2026: `.st-…` countryside railway station, clickable phonics letter carriages with UK sound buttons, shunt-to-blend animation, sky reveal flashcard, station parade ending) |
| `css/stop-the-squares.css` | Stop the squares (22 Dec 2026: `.stage.g-peek` Magic Theatre stage, brass marquee frame, magician presenter, theatre buttons, Curtain Call gallery finale) |
| `css/frost-party.css` | Christmas party: Mr Frost (`xp-…`, on top of Boss battle's `bb-…`); loads last |

### Scripts (`js/`, in load order)
| File | What |
|---|---|
| `js/lib/qrcode.js` | QR code library (MIT) |
| `js/core/utilities.js` | utilities, item and set helpers; `rudeMix(letters)` = mixed-up letters must not spell a rude word (Anagram, `scrambleParts`, the homework site): use it in every game that mixes letters |
| `js/core/options.js` | settings (`O`, saved in localStorage), `gopt()` game options, `applyTheme()` |
| `js/core/sound-speech.js` | sound effects, iPad voice |
| `js/core/game-fx.js` | (10 Dec 2026) `makeGameAudio(dir, loops)` = recorded effects + looping music for a game (`play`, `music`, `mix` full/soft/low, `open`, `close`); `makeParticles(box)` = confetti, scraps, mud, stars, fireworks on a canvas. Use both for the next games that get a new look |
| `js/core/hamsters.js` | (10 Dec 2026; loaded just before peg-drop.js) the four team hamsters (`HAM_ART`, `pics/hamster/<colour>-<pose>.webp`): `hamBall()` draws one in its ball on a canvas, `hamPodium()` = the podium ending, `hamFit(card)` = words fit the question card, `canvasPics(table)` = picture loader for canvas games |
| `js/core/storage.js` | IndexedDB (`DB`), `cleanSet()`, `SAMPLE` set |
| `js/core/modal-files.js` | modal, toast, import/export |
| `js/core/library.js` | library of word sets; inside a GrapeSEED unit: Components / Topics, then Words / Phrases / both (`componentOf` reads the set title) |
| `js/core/editor.js` | set editor |
| `js/core/hub.js` | hub: choose a game + options, `HUB_GROUPS`, `HUB_FEATURED`; `HUB_HIDDEN` = games kept in the code but left off the menu (dip, robotrun, snowdig since 9 Dec 2026)) |
| `js/core/runner.js` | `Games` registry, `Runner` (shared game shell) |
| `js/core/end-screens.js` | end screens |
| `js/core/print.js` | printing |
| `js/core/pick-options.js` | pickOptions (answer choices) |
| `js/games/image-quiz.js` | Image quiz |
| `js/games/anagram.js` | Anagram |
| `js/games/spelling.js` | Spelling |
| `js/games/sentence-builder.js` | Sentence builder |
| `js/games/scene-kit.js` | scene games: `SCENES` (cafe, shop, people), shared scene code, A or some |
| `js/games/cafe-counter.js` | Cafe counter |
| `js/games/this-or-that.js` | This one or that one? |
| `js/games/ch-or-sh.js` | Ch or sh? |
| `js/games/balloon-pop.js` | Balloon pop = the Balloon Express (new look 10 Dec 2026; plays as before): `BAL_ART` (`pics/balloon/`), wagon frames as CSS `border-image`, the engine has its own place in the loop, `fitWord()` finds the biggest lettering for a balloon, `ending()` = the funfair where every word rolls past. Voices `bal-…` |
| `js/games/grapeseed-grammar-kit.js` | GrapeSEED grammar games: unlocking (`gsFrom`), `robotSay`, `gsBtn` |
| `js/games/silly-robot.js` | Silly robot (U3) (+ `ROBOT_SVG`) |
| `js/games/birthday-table.js` | Birthday table (U7): option Game = Pass the parcel (default; Marvin Monkey, `PP_ART` in `pics/parcel/`, `PartyMusic` Web Audio tune, voices `u7-pp-*`) or the first Birthday table |
| `js/games/weather-window.js` | Weather window (U7): option "Before the curtains open" = Listen and guess (sound clue + team guesses with the U7 weather pictures) or Just open them; voices `u7-ww-*` |
| `js/games/wheres-the-ant.js` | Where's the ant? (U3) (+ `SCENES.room` pictures); option Answers: the other team answers after a ✓/✗ (`sgSign`) |
| `js/games/colour-the-classroom.js` | Colour the classroom (U3): option Game = Guess the colour (key behind a curtain, default) / Copy the colours / Our colours; voices `u3-cl-*` |
| `js/games/chunk-kit.js` | GrapeSEED chunk games kit: `ChunkVoice` (tries the `CK_VOICE_FILES` name, then voices/lines.json, then a word recording, then the iPad voice), `ckCtl`, `ckHandOver`, `CK_ART` |
| `js/games/pull-the-carrot.js` | Pull the carrot (U4): the story set's pictures cut out (`PC_PICS`, `sgCutout`; `pcUpright` stands the carrot up) on the owl's farm; option Pulling = class taps Pull! / farmer says it |
| `js/games/lost-property.js` | Lost property (U8) |
| `js/core/todays-lesson.js` | Today's lesson (mix several sets) |
| `js/core/team-quiz-helpers.js` | teams (`makeTeams`), `makeQuestion`, `pickItems`, `fitBox`, `art()` |
| `js/games/spin-the-wheel.js` | Spin the wheel |
| `js/games/game-show.js` | Game show quiz, id `gameshow` (TV studio `QUIZ_ART` + animated cartoon host with 8 outfits `host-*.webp`, `host-xmas/newyear/spring/easter/summer/sports/halloween-*.webp` in `pics/quiz/`, option `host` behind More options; speech bubble, streaks, talking bounce, confetti; prize ladder in steps of 1,000; tap = pick, Final answer! = lock, drum roll, reveal; lifelines 50:50, Ask a friend, ×2; `scores()` runs the numbers up; no team tricks) |
| `js/games/open-the-box.js` | Open the box |
| `js/games/tug-of-war.js` | Tug of war = the Muddy Pull (new look 10 Dec 2026; plays as before): `TUG_TEAMS` (animals front to back, size), `TUG_POSE` (size, feet and fist positions of every pose), `TUG_ART` (`pics/tug/<animal>-<pose>.webp`), one canvas for mud, rope and animals; `rope()` = score → pull, `win()` = the mud ending. Voices `tug-…` |
| `js/games/jeopardy.js` | Jeopardy board |
| `js/games/th-challenges.js` | Treasure hunt's challenges (Dec 2026): `TH_CHALLENGES` registry, `thChallenge(def)`, the word challenges (say, choose, blur, flash, speed, order, unscramble, spell, read), `TH_GATES` + `thStartGate`. How a challenge works is in the comment at the top. A new mini-game for the squares = one new `thChallenge({...})` |
| `js/games/eiken-kit.js` | `EikenKit` + `EK_ART` (`pics/eiken/`): loads the Eiken banks, picks a question for the team's grade and the square's stars (`typeFor`), the Eiken challenges `ekgap` (Missing word), `ektalk` (Talk bubbles), `ekorder` (Rope bridge), `ekread` (Reading: a notice, emails or a story with 2–5 questions one at a time, the words that give each answer highlighted, a map clue in the text via `q.mapClue()` / `q.mapHint`) and the set-sentence ones `sgap`, `sbridge`; countdown "3, 2, 1, show!", thinking time, card fitting (`--k`), `printCards()` (number cards 1–4 in team colours), `printReading()` (each reading text + questions on an A4 page, answer key) |
| `js/games/eiken-listen.js` | Eiken listening in Treasure hunt (Phase 4, 10 Dec 2026; Grade 5): `EKL_ART` (`pics/eiken-listen/`: parrots, tent, w01–w27), `EikenListen`, the challenges `ekreply` (Parrot talk), `ekover` (Overheard), `ekpic` (Which picture?); bank types `reply`, `over`, `pic` in `eiken/eiken-5.json`. `card()` = round label, played twice, then thinking time (`q.late` / `q.startThink` in eiken-kit.js), Listen button, hidden words. Voices through `ChunkVoice`: `ekgirl`, `ekboy`, `ekwoman`, `ekman`, `ekq` in voices/lines.json (files `ek5-…`, numbers `ek-n-…`). **A changed or new line needs a recording** (until then the iPad voice says it). Another grade = the same item types in its bank + recordings |
| `js/games/th-minis.js` | Treasure hunt's game squares (Phase 3, 10 Dec 2026): `TH_BREAK_ART` (`pics/th-breaks/`), `ThMini` (`words()` = the set's words or Eiken words with pictures, `deck()`, `play(q, {label, pic, sub, secs, target, start(g)})` = round label, clock, pips, result; `pick()`), and the challenges `gflash`, `gshadow`, `gmiss`, `gpairs`, `gpen`, `gcroc` (`game: true`). A new 60-second game = one `thChallenge({ game: true, can(q, W), build(q) })` + its id in the `gkinds` option. `gcroc` runs the real Hungry Crocodile with its own small ctx |
| `js/games/th-breaks.js` | Treasure hunt's breaks: `TH_VILLAINS` (Mr Frost, Captain Grumble: pictures and lines), `TH_SIMON`, `TH_TWISTERS`, `TH_POSE`, `ThBreak` (`card()`, `video()` = karaoke with a YouTube video and the microphone meter), and the challenges `bkaraoke`, `bworkout`, `bcharades`, `bsimon`, `bdance`, `btwist`, `brps` (`brk: true`). They end with `q.finish('dig' / 'skip', {back, team, toast})`. Voices `th-…` in voices/lines.json (`simon|…`, `pirate|…`, `narrator|…`) |
| `js/games/treasure-hunt.js` | `makeTreasureHunt(EK)` registers two games (10 Dec 2026): `treasure` (word sets, no Eiken) and `eikenhunt` (Eiken questions only, all types in one option `ekinds`). Each has its own options list. Treasure hunt = the map engine: `TH_ART`, `TH_SNOW`, pirate island, snowy village, squares, digging, clues, danger, teams, star squares (`placeStars`, `starBonus`), each team's Eiken grade (`levelOf`, badges on the scoreboard), karaoke (`villainIntro`, songs in `O.game.treasure.songs`), workout, game squares (`placeGames`, `st.games`), breaks (`runBreak`, `st.since` = squares since the last one), `openOwn` / `finishOwn` = cards with their own buttons. New Year hill (15 Dec 2026, map key `shrine`, `TH_HILL` / `TH_HILL_LAND`): the bell danger (`bongs()`, `ringBell()`, night sky `--night`), the ink brush as the `last` treasure (`active()`, `hid()`), traps with `fx` (`hillFx`: roll, mochi, wind), the fortune-paper bonus (`fortune()`), `hillStory`, `hillCelebrate`, `hillFinale`, Mr Wobble's freeze game (`freezeGame`, option `freeze`); character lines through `talk()` (voices/lines.json `sheep|…`, `wobble|…`, files `nyh-…`), sounds `sounds/boss/h-bong`, `h-roll` and Boss battle's `w-…`. `makeQ(x)` makes the question object and `open(x)` hands it to a challenge; `mapClue()` gives a reading text a hidden treasure's column/row, `useHint()` lights it up after a right answer. Question skins (18 Dec 2026): `wrapQ(cls, kids)` wraps `open()` and `openOwn()` in `.jp-q.th-q[data-skin="…"] > .qskin-board > .qskin-inner` (`snow` live; `island` and `shrine` to come; other maps stay unwrapped), styled by `css/question-skins.css`; Snowy village art in `TH_SNOW` (`pics/snowy-village/`: `bg-village.webp`, `mug-hot/warm/cold.webp`, `bauble-red/green/blue/gold.webp`, `holly.webp`, `wood-sign.webp`, preloaded by `PreloadPics`) |
| `js/games/boss-battle.js` | Boss battle, id `boss` (10 Dec 2026): a way to play Treasure hunt with a word set, on its own or as the finale (`BossBattle.finale({...})`, called by `bossFinale()` in treasure-hunt.js from the win and lose cards: short battle, same words and question types, team scores carried over). `BOSSES` = each boss's poses, attacks, throws and lines; `BOSS_ART` (`pics/boss/`); `BossAudio` + `BOSS_LOOPS` (music loop points in seconds). A turn: `choose()` → `ask()` (the `thChallenge` word questions with its own small `q` object) → `strike()` then `anger()` (one step angrier), or straight to `attack()` after a wrong answer → `phases()`, `superMove()`. Upgrade (10 Dec 2026): 15 attacks for each boss (5 of each kind, one of each on the table; `deal()` / `draw1()` = a shuffled pile for each kind, unused ones first), the anger meter (`st.anger` 0–3, `RAGE`; poses `cross1/2`, `red1/2`, `mad1/2`, `cool`, animated puffs = `steam(n)`), `attack()` = boil over, `fightBack()` once (twice in the last third), cool down; a dodged thing bounces back for 1 damage (never the last hit); a perfect super move gives a heart back; `st.used` = the weapon shelf on the party screen. A new attack = one line in `BOSSES[…].attacks` (an `fx` from `launch()`), its picture, his reaction pose, a sound and a recorded line. Balance: `HP` (20 / 36 / 54), damage 2 / 3 / 1–5, super hit 1 in 6, 5 hearts. Voices: `pirate|…`, `frost|…`, `narrator|…` (files `bb-…`). Captain Grumble's 48 lines were rewritten and recorded again on 10 Dec (files `bb-pirate2-…`, `th-pirate2-…`; ElevenLabs "Pirate Marshal", model eleven_v4 with tags like `[growling]`): pirate phrases (Arrr, Ahoy, matey, landlubbers), short ordinary English around them. How to add a boss: the comment at the top **16 Dec 2026 (build 2026-12-15h): the Christmas party page's features moved in for all three bosses:** each boss has a `hero` (the class's child on the left at `HX` 11%: winter boy `pics/party/h-…`, pirate child `ph-…`, New Year child `nh-…`; `hero(k, move)`), the boss stands at `BX` 82% and throws AT the hero (`fightBack`; a throw's `mess: 1` picks the gooey pose, `splat` = burst colours), the angry thermometer (`therm-0..3` from pics/party, `therm-0w` without snowflakes), the super star (`st.charge`) and a shiny 4th card `k-super` that the class sets off (`superOk()`), big Wrong/Right (`.bb-qfoot`, `.bb-no`, `.bb-yes`), reactions held 1.6 s after his line, festive Fight! buttons (`.bb-start-<key>`), `flip` = poses mirrored to face the hero, Mr Frost's bar is his icy heart (`heart: true`). No `angry`/`cry`/`beg` lines any more (Mr Wobble keeps `low`). The kind endings: `ENDINGS.thaw` / `share` / `eye` (`boss.end`), with `pair()` = two characters in one picture (`x-pullover`, `x-gcoin`, `x-weye`), Skip button, then `party()` with `boss.title`. Party sounds come through `BossFx = makeGameAudio('party')`. **20 Dec 2026: weapon combos + sticker book:** 4 combos per boss (`combos` in `BOSSES`, 12 total; partner guaranteed in the next hand with a sparkle badge; +2 bonus damage, banner, 12 transparent `pics/boss/c-*.webp` combo poses and ElevenLabs `bb-*-combo-*` lines), plus `StickerBook` (`localStorage` `wg.bossStickers`, keyed by class id), openable from the Hub and the Party screen (`Combos found: X of 4`). |
| `js/games/watch-and-memorise.js` | Watch and memorise |
| `js/games/whats-missing.js` | What's missing? |
| `js/games/quick-flash.js` | Quick flash |
| `js/games/presentation-magic.js` | Presentation (scenic character progress bar `PM_BAR_THEMES`, option `bar`: Auto/Monkey/Santa/Hamster/Train/Off; tap badge/goal to switch live, milestone dots, swipe reactions, halfway spin + pop on 6+ words, steam puffs/snow, cheering trio + fireworks + `PmThemeSfx` finish sound on All done!), Magic cards |
| `js/games/christmas-music.js` | Christmas music (Web Audio, `XmasMusic`) + the tunes for Speed race's themes (`SR_MUSIC`) |
| `js/games/speed-race.js` | Speed race (+ `SR_THEMES` backgrounds). Full screen, Again / Answer buttons in the theme's colours. Options (24 Dec 2026): `look` (theme, `auto` = by date), `way` (`lr`, `sides`, `any` = harder), `run` (`brake` = stops in the middle, `big` = no stop) |
| `js/games/memory-pairs.js` | Memory pairs |
| `js/games/peek-a-boo.js` | Stop the squares, id `peek` (was Peek-a-boo door; Magic Theatre upgrade 22 Dec 2026): patterned jewel-tone mosaic tiles dissolve into pixel sparkles on `Stop!`, brass marquee frame, Gemini theatre stage backdrop (`pics/peek/stage-bg.webp`) + 4 transparent Gemini magician poses (`pics/peek/mag-{wait,zap,peek,cheer}.webp`), `SqAudio` music + recorded SFX (`Music` On/Off behind More options), Curtain Call gallery finale (~14 s + fireworks); also exports shared `bigCard`, `shell`, `gbtn`. Moving pictures: `SQ_MOVING` maps a still in `pics/words/` to a looping WebP in `pics/moving/` (Mouse in the Barn, 22 Dec 2026) |
| `js/games/mystery-box.js` | Mystery box; option Play = Keep or give (teams, 9 Dec 2026): say the word → a box worth +1…+5, 0 or −1/−2; keep it or give it to another team, then it opens) |
| `js/games/shadow-match.js` | Shadow match |
| `js/games/lucky-dip.js` | Lucky dip |
| `js/games/hide-and-seek.js` | Jungle Madness, id `hide` (20 Dec 2026, replaces Hide and seek; `JM_ART` in `pics/jungle-madness/`, `JmAudio` via `makeGameAudio('jungle')` with 31 ElevenLabs clips in `sounds/jungle/`, `JM_HAS_SOUNDS = true`, `JM_HAS_ACT_SOUNDS = true`): 12 animals run left→right chased by zookeeper, rush back right→middle into a cartoon kerfuffle and hide behind the word cards; zookeeper walks on, looks around, moves to the left cage showing the target's black silhouette; wrong animals cycle through shuffled funny poses (`JM_SILLY`, 54 poses across 12 animals persisted in `wg.jmSillyBag`/`wg.jmSillyLast`, every animal has both a toilet pose and a rainbow paint pose, paired with the 12 `act-*.mp3` action sounds) and stay alive on their cards; caught targets use standing poses to hop into the cage and remaining animals re-hide while keeping all cards on screen with funny left-behind symbols replacing plain "No!"; breakout ending frees all animals and tangles zookeeper in his net |
| `js/games/listen-and-tap.js` | Listen and tap |
| `js/games/sorting.js` | Sorting |
| `js/games/odd-one-out.js` | Odd one out |
| `js/games/spotlight.js` | Spotlight (uses `bigCard`, `shell`, `gbtn` from peek-a-boo.js) |
| `js/games/noughts-crosses.js` | Noughts & Crosses (2 teams) |
| `js/games/hungry-crocodile.js` | Hungry Crocodile (river scene drawn as SVG in the file); last stone = one of 13 funny endings from a shuffled pile kept on the iPad (`HcPile`, localStorage `wg.hcBag` / `wg.hcLast`: every ending before any comes back, never twice in a row): snap, coconut, ride (9 Dec) and sneeze, pelican, turtle taxi, tickle, umbrella, toothbrush, dinner time, hiccups, birthday cake, hippo bounce (15 Dec; Gemini pictures in `HC_ART`, ElevenLabs sounds `sounds/croc/` via `HcAudio`; moved with the Web Animations API: `anim`, `path`, `kidGo`, `crocGo`, `actor`, `bits`, `speech`; `L()` timers are dropped when the word changes) |
| `js/games/spinner-snap.js` | Spinner Snap (teams) |
| `js/games/blurry-picture.js` | Blurry picture (optional answer buttons and teams; moving pictures through `sqPic` in peek-a-boo.js) |
| `js/games/peg-drop.js` | Peg drop = Hungry Monsters (teams; new look 10 Dec 2026, same rules and scoring): say the word, pick a number 1–7, the team's hamster drops, fruit bursts +1 / golden apple +5, a monster eats it (10–50), burps and gives it back; power-ups Two balls / Big ball / Gold rush. `camera()` shows the whole board while the class picks (`mode` ask/pick), then follows the ball (`drop`). Mushrooms and spinning arms give no points; one Nudge per drop (More options). `PD_ART` in `pics/peg-drop/`, `PegAudio` |
| `js/games/spot-it.js` | Spot it (teams; from Baamboozle's Double Vision: two round cards share one picture; option Right card = Words for picture–word matching) |
| `js/games/four-in-a-row.js` | Four in a row (2 teams; pick a column, say the word, the counter drops; id `fourrow`) |
| `js/games/penalty.js` | Penalty shootout (teams; say the word, pick goal square 1–6, the keeper dives at random; option Goalkeeper Easy = one square / Normal = one side; `PK_ART` in pics/penalty/) |
| `js/games/baseball.js` | Baseball (teams; say the word, choose Single/Double/Triple/Home run with odds; runners per team, a run = 1 point, out = bases cleared; `BB_ART` in pics/baseball/) |
| `js/games/snakes-ladders.js` | Snakes and ladders (teams; tap the die, say the word, roll; ladders/snakes drawn as SVG and placed at random; star squares = Roll again / Jump 3 / Snake shield, all come back when the last is taken; four extra squares a board, 22 Dec 2026: boulder / mud / vine / magic doors / Do it!, `makeExtras` and `extra`, option Extra squares; finishing = 1 point, back to the start, the board shakes and the layout changes; options Turns, Board 24/30/36; tokens = Gemini animals `SL_TOKENS` in `pics/snakes/` (lion, frog, monkey, pig) on a disc in the team colour) |
| `js/games/bingo.js` | Bingo (no teams; print the cards from the hub: 3×3 or 4×4, pictures / words / both / blank, 8–24 cards, numbered, made from a saved seed in O.game.bingo; the TV calls with a spin-the-wheel (canvas, tap the wheel or Spin; the called word leaves the wheel and shows as a big card, with a vertical called strip on the right; Listen only shows blank segments); Bingo! asks the card number and shows that card with called squares marked and any line in orange; calling Picture + word / Picture / Word only / Listen only) |
| `js/games/snow-dig.js` | Snow dig (teams are winter animals in the corners of a snowy field; say the word → tap the die → pick one of 8 arrows → walk and clear the snow: presents +1, gold presents +3, holes end the turn, golden hat = an extra roll next turn; trees stop you (roll again), ice blocks bounce you, chimneys move you to another chimney; options Turns, Field Small/Medium/Large, Question, and each extra On/Off, Arrows only / Arrows + direction words ("up and left" … shown outside each arrow; the message says "Go … !"); Gemini pictures in `pics/snow-dig/` = `SD_ART`) |
| `js/games/team-letters.js` | Team letters (team hangman: teams take turns to choose letters on a 3-row keyboard; 1 point per letter found; a wrong letter pops one of the team's SVG balloons in its colour; no balloons = out for that word; Guess = say the word, Right gives the hidden letters + 2; Hint shows the picture, Hear it says the word; options Words 3/5/8, Balloons 3/5/8/No limit, Picture Hint button / Show it / Off, Right letter Next team / Go again) |
| `js/games/shot-choice.js` | `ShotChoice.court(box, {sfx, odds})` → `{el, choose(colour) → Promise<{pts, pick, made}>, destroy()}`: a basketball court (Gemini `SHOT_ART`, `pics/hoops/`) where the team picks 1/2/3 points (8/5/3 in 10 go in) and shoots. A ready-made "game part" for any game after a right answer (planned for the GrapeSEED grammar games). `RIM` = the rim's centre in % of the court (matches hoop.webp at right 4%, top 18%, height 70%) |
| `js/games/hoops.js` | Hoops (teams; say the word → Shot choice; options Shots 3/5/8 each, Question, Show the chances) |
| `js/games/boxes.js` | Boxes, id `dotboxes` (`boxes` is Open the box): dots and boxes in SVG; say the word → draw a line; closing a box wins it (+1, Gemini star boxes +2) and you draw again; ends when every line is drawn or Finish; options Board 3×3/4×3/5×4, Lines per right answer 1/2, Star boxes, Question; `teamTricks: false` |
| `js/games/hamster-course.js` | `HamCourse`: the Marble race course and physics only (no drawing, so Node can simulate it): `build('short'/'normal'/'long')`, `PIECES` (from Mark's Gravity Picker), `ZONES` bed/garden/fair, Pit Stops, the cat, rescue of stuck balls. Race times are set by `LENGTH` (Short ≈ 25 s, Normal ≈ 40 s, Long ≈ 65 s) |
| `js/games/marble-race.js` | Marble race = the Hamster Grand Prix (teams; new look 10 Dec 2026, same rules and prizes +5/+3/+1): part 1 right answer = one more hamster behind the gate, every team gets at least one; part 2 the race: camera follows the leaders, live leader board, Lily's calls (`voices/ham-…`), slow-motion finish, podium. Options Questions, Question, Race length; Music in More options; `teamTricks: false`. `MR_ART` in `pics/marble-race/`, `RaceAudio` |
| `js/games/claw-machine.js` | Claw machine, id `claw` (Whole class default + Teams option; Gemini arcade room `arcade-bg.webp` + twinkling marquee bulbs, themed arcade buttons matching Boss battle/skins with red `Wrong` left, Gemini brass plaque `arcade-sign.webp` `Word` middle, green `Right` right, and red-and-gold `Drop!`/`Scores`; three words = grip 1–3, then Drop!; small / medium / giant soft toys need grip 1 / 2 / 3 and give +1 / +2 / +3, no luck in the grip; won toys pop big in the centre then fly onto the oak prize shelves `shelf-wood.webp` (Whole class, 24 Dec 2026: down the left and right sides, `.cw-sides`, Grip strip above a bigger machine; Teams: bays along the bottom), ending with a ~14 s Grand Prize Show on `prize-stage.webp` + fireworks; `CwAudio` arcade tune + recorded SFX, Music On/Off in More options; `CW_ART`, `CW_TOYS`, `pics/claw/`) |
| `js/games/lava-tower.js` | Lava tower, id `lava` (redone 9 Dec 2026: whole class; a Gemini explorer (`LV_ART` poses help/stand/cheer/worried/jump/hot/toasted/bye) waves for help on a stone block; Right = a block with that picture (he cheers), Wrong = he looks worried; the Gemini lava strip (`lava.webp`, seamless, drifting) rises after every question; tower as high as the cliff (`GROUND`/`CLIFF` match `cliff.webp`) = he leaps onto the cliff and waves; lava first = hot feet, then sooty and smoking, Try again; options Tower to the cliff 5/6/8 blocks, Lava Slow/Normal/Fast, Question) |
| `js/games/pyramid-climb.js` | Pyramid climb, id `pyramid` (older classes; teams say the answer, bet Maybe +1 / Sure +2 −1 / Totally! +3 −2, then Right/Wrong moves the team's animal (`SL_TOKENS`) up or down an 8-step CSS pyramid on a Gemini desert `PY_ART`; first to the top wins, else the highest; score = steps; options Turns 4/6/8 each, Question; `teamTricks: false`) |
| `js/games/kingdoms.js` | Kingdoms (teams; a 5×4/6×4/7×5 board of the set's pictures; tap a free square, or another team's square that touches yours, say the word: Right = it's yours; score = your biggest group of joined squares (gold dot); options Board, Turns 5/8/12 each; `teamTricks: false`) |
| `js/games/tower-stack.js` | Tallest tower, id `tower` (teams each build a tower in their own column; Right = a block with that picture swings above it, Drop! lands it; the overhang breaks off, a near-perfect drop keeps the width, a miss falls; 1 point a block; Gemini building site `TW_ART`, `pics/tower/`; options Turns 4/6/8 each, Swing speed, Question; `teamTricks: false`) |
| `js/games/robot-run.js` | Robot run, id `robotrun` (TPR, no devices, no teams: four pictures = the four corners of the room; Go! → the iPad says one word, countdown, the robot (Magic cards robot) catches one or every wrong corner, the right corner is Safe; options Rounds, Countdown 3/5/8, Word on screen, Labels, The robot catches) |
| `js/games/secret-card.js` | Secret card, id `secretcard` (information gap: "Print secret cards" prints the set's pictures as numbered cards, numbered by a seed made from the set id so they never change; a child describes a card, the teacher taps its number, the class guesses from 6/9/12 pictures; each wrong guess moves the Gemini shark (`SC_ART`, `pics/secret/`) towards the submarine; found = +1 star; options Rounds, Pictures, Shark Slow/Fast, Word on the printed card) |
| `js/games/story-dice.js` | Story dice (1–6 CSS 3D picture dice; tap one to re-roll it; hub extras: dice 2, 4, 6 from another set, sentence frame like "Can a [1] [2]?" shown and said by the Sentence button; settings in `O.game.storydice.set2` / `.frame`) |
| `js/games/secret-guess.js` | Secret guess (U8 silhouette, `gsFrom: 8`; shadows by `sgShadow`) + The owl (U4: Chant mode from the GS TM script with silly-colour rounds; Guessing mode with a blurred view and colour clue `OWL_COLOUR`). Option Answers: the other team answers after a ✓/✗ (`sgSign`). `sgCutout(src, size)` lives here; loads after chunk-kit.js |
| `js/games/magic-eyes.js` | Magic eyes (redone 9 Dec 2026: no sound by default, no character; 3–8 cards, the teacher touches a card: it wobbles and spins away into sparkles, leaving a dotted outline; all gone → All said! → confetti, sparkles and a big "Magic eyes!", the cards fly back; options Cards, Words, Chant ("I see a …!" frame, text only), Sound Off/On) |
| `js/games/why-because.js` | Why? Because! (U8, id `why`; `WB_CARDS` question/answer per word of the Do You Know Why? set; reason pictures pics/why/*.webp; voices `u8-wb-*`) |
| `js/games/guess-blur.js` | Guess who (U8, id `guesswho`) + Sound clue (U4, id `soundclue`): `makeGuessBlur(SKIN)`, `GB_SKINS`, `GB_STEPS`; voices `u8-gb-*` / `u4-gb-*`; clue lines play from the word recordings via ChunkVoice's WordAudio fallback |
| `js/games/race-day.js` | Race day (U8, `gsFrom: 8`; Marvin's friends pictures via `sgCutout`; `RD_LANES`, `RD_GROUPS`; voices `u8-rd-*` in voices/lines.json) |
| `js/games/beehive-count.js` | Beehive count (U4, `gsFrom: 4`; `BH_ART` garden/hive/bees/sleepy bee; option Rhyme = the whole rhyme with team guesses (default) or First line only; uses `ME_EYE` from magic-eyes.js and `sgCutout`) |
| `js/games/name-picker.js` | `NamePicker`: who picks the next square (Treasure hunt option); names in `O.pickNames`, ticks in `O.pickDone` |
| `js/core/art.js` | `GAME_ART` (menu pictures, sample animals), `PET_ART` (hide-and-seek characters) |
| `js/core/eiken-section.js` | `EikenSection`: the separate Eiken section (Eiken button, or `index.html#eiken`): the Eiken treasure hunt (game id `eikenhunt`) and a link to the older Eiken Quiz (`eiken.html`). Uses the hub screen with a built-in set (`set.eiken`) |
| `js/core/homework.js` | homework links (QR) + pupil practice mode; `HOMEWORK_BASE_URL`, "What they do" options (`wg.hwOpts`, short `&o=` param), Eiken homework links `HW.openEiken()` (`wg.hwEikenOpts`, `?hw=e&g=5&k=…`) |
| `js/core/timer-tool.js` | `ClassTimer`: classroom countdown timer (presets 30s–10m, +/−, custom time, 5s soft ticks, chime + confetti/sparkles at zero) and stopwatch (laps), corner pill, top-bar buttons on Library, Hub and in-game |
| `js/games/hw-eiken.js` | homework-only pupil games, hidden from the classroom hub (`HUB_HIDDEN`): `hwgap` Missing word, `hwbridge` Rope bridge (lion walker, `pics/snakes/lion.webp`), `hweiken` Eiken practice (all 7 Eiken bank types, Grade 5 listening via `ChunkVoice`) |
| `js/games/sound-train.js` | Sound Train, id `soundtrain` (21 Dec 2026, whole-class GrapeSEED / ages 5–6 phonics blending): `ST_ART` in `pics/sound-train/`, `StAudio` via `makeGameAudio('sound-train')` with 29 pure British ElevenLabs phonemes (`ph-*.mp3`), train SFX & station music in `sounds/sound-train/`; segments decodable 3-sound CVC and digraph words (`c-a-t`, `sh-i-p`, `d-u-ck`) reusing pictures & Lily word recordings across GrapeSEED Units 1–8 and packs, shunts carriages together on Blend!, ends with a celebratory station parade |
| `js/core/boot.js` | class sets (`ClassSets`: packs), start-up, long labels (`FitLabels`), update check (`Updater`), picture preloader (`PreloadPics`) |

## Pictures in `pics/`
`game-art/` (menus, sample animals) · `treasure-island/` · `snowy-village/` (map, treasures, characters, plus `TH_SNOW` question-skin & clue art: `bg-village.webp`, `mug-hot/warm/cold.webp`, `bauble-red/green/blue/gold.webp`, `holly.webp`, `wood-sign.webp`) · `cafe/` (scenes and customers) ·
`birthday-table/` · `parcel/` (Pass the parcel) · `beehive/` · `wheres-the-ant/` · `colour-classroom/` (line art + object map: keep the map PNG lossless) ·
`boss/` (Boss battle) · `new-year-hill/` (Treasure hunt's New Year hill: map, treasures, Lucky the sheep, Mr Wobble's back/peek/fallen/roll/bags/proud poses) · `tug/` (Tug of war) · `balloon/` (Balloon pop) · `speed-race/` · `hide-and-seek/` · `peek/` (`stage-bg.webp`, `mag-wait/zap/peek/cheer.webp`) · `jungle-madness/` (101 WebPs: clearing, zookeeper poses, cages, kerfuffle clouds, 12 animals, 12 running poses, 54 funny wrong-animal poses, 12 symbols) · `penalty/` · `baseball/` · plus the chunk-game pictures directly in `pics/` (`u4-…`, `u8-…`).
`PreloadPics` (`js/core/boot.js`) loads every `pics/` path found in `GAME_ART`, `TH_ART`, `TH_SNOW`, `PET_ART`, `JM_ART`,
`SCENES`, `SR_THEMES` and `COLOUR_SCENES` a moment after start-up, so they show instantly and survive a wifi drop.
Add any new picture table to its list.

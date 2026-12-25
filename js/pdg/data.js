'use strict';
/* ===================== POP DING GO: what the new menus show =====================
   Only new.html loads this file (the normal page, index.html, doesn't). Loaded before js/core/boot.js.
   Pictures: pics/pdg/ (pop, ding, go, badge, logo, arrow, star), pics/pdg/cast/ (creatures),
   pics/pdg/games/<game id>.webp (what the game looks like). */

/* The groups agreed on 24 Dec 2026: [key, name, creature, game ids]. */
const PDG_GROUPS = [
  ['big', 'Big games', 'teeth', ['treasure', 'boss', 'gameshow', 'jeopardy']],
  ['new', 'New words', 'red', ['present', 'magic']],
  ['shout', 'Look and shout', 'kidney', ['flash', 'speed', 'peek', 'spotlight', 'blurry', 'mystery', 'shadow', 'missing', 'magiceyes', 'hide', 'listen', 'pairs', 'boxes', 'wheel', 'snap', 'spotit', 'bingo', 'claw']],
  ['play', 'Play and score', 'cyclops', ['sort', 'odd', 'memory', 'imagequiz', 'balloon', 'tug', 'noughts', 'kingdoms', 'pegdrop', 'marblerace', 'fourrow', 'dotboxes', 'penalty', 'hoops', 'baseball', 'snakes', 'lava', 'tower', 'storydice']],
  ['sounds', 'Phonics', 'worm', ['soundtrain', 'chsh']],
  ['read', 'Read and spell', 'potato', ['anagram', 'spell', 'croc', 'teamletters', 'pyramid', 'secretcard']],
  ['gram', 'Grammar', 'blob', ['sentence', 'cafe', 'thisthat', 'robot', 'ant', 'colour', 'carrot', 'owl', 'beehive', 'soundclue', 'bday', 'weather', 'lost', 'race', 'guesswho', 'why', 'secret']],
  ['party', 'Party', 'sun', ['xmasparty']]
];
/* A game that is in no group (a new one) still shows up: it goes in "Play and score". */
{ const placed = new Set(PDG_GROUPS.flatMap(g => g[3])); PDG_GROUPS.find(g => g[0] === 'play')[3].push(...Games.list.map(g => g.id).filter(id => !placed.has(id) && !HUB_HIDDEN.has(id))); }
/* The "Switch game" menu inside a game uses HUB_GROUPS (js/core/hub.js): give it the same groups on this page. */
HUB_GROUPS.splice(0, HUB_GROUPS.length, ...PDG_GROUPS.map(([, name, , ids]) => [name, '', ids]));

/* Each game's colour and the creature that peeks over its card. */
const PDG_LOOK = {
  present: ['#FFD430', 'red'],
  magic: ['#FF74B4', 'kidney'],
  flash: ['#FFD430', 'blob'],
  speed: ['#FF74B4', 'bean'],
  peek: ['#5BC763', 'tall'],
  spotlight: ['#FF9130', 'pear'],
  blurry: ['#6BA2FF', 'flip'],
  mystery: ['#FF7A72', 'potato'],
  shadow: ['#FFD430', 'bigeye'],
  missing: ['#FF74B4', 'lolly'],
  magiceyes: ['#5BC763', 'red'],
  hide: ['#FFD430', 'potato'],
  listen: ['#6BA2FF', 'blob'],
  pairs: ['#FF7A72', 'bean'],
  boxes: ['#FFD430', 'tall'],
  wheel: ['#FF74B4', 'pear'],
  snap: ['#5BC763', 'flip'],
  spotit: ['#FF9130', 'potato'],
  bingo: ['#6BA2FF', 'bigeye'],
  claw: ['#FF7A72', 'lolly'],
  sort: ['#FFD430', 'red'],
  odd: ['#FF74B4', 'kidney'],
  memory: ['#5BC763', 'blob'],
  imagequiz: ['#FF74B4', 'bigeye'],
  balloon: ['#FF7A72', 'sun'],
  tug: ['#6BA2FF', 'arms'],
  noughts: ['#FFD430', 'flip'],
  kingdoms: ['#FF74B4', 'potato'],
  pegdrop: ['#5BC763', 'bigeye'],
  marblerace: ['#FF74B4', 'runner'],
  fourrow: ['#FF7A72', 'red'],
  dotboxes: ['#FF74B4', 'kidney'],
  penalty: ['#FFD430', 'blob'],
  hoops: ['#FF74B4', 'bean'],
  baseball: ['#5BC763', 'tall'],
  snakes: ['#FFD430', 'worm'],
  lava: ['#6BA2FF', 'flip'],
  tower: ['#FF7A72', 'potato'],
  storydice: ['#FFD430', 'bigeye'],
  soundtrain: ['#FFD430', 'lolly'],
  chsh: ['#FF74B4', 'red'],
  anagram: ['#FFD430', 'kidney'],
  spell: ['#FF74B4', 'blob'],
  croc: ['#6BA2FF', 'shaggy'],
  teamletters: ['#FF9130', 'tall'],
  pyramid: ['#6BA2FF', 'pear'],
  secretcard: ['#FF7A72', 'flip'],
  gameshow: ['#FFD430', 'potato'],
  jeopardy: ['#FF74B4', 'bigeye'],
  treasure: ['#FF9130', 'teeth'],
  boss: ['#5BC763', 'cyclops'],
  sentence: ['#FFD430', 'kidney'],
  cafe: ['#FF74B4', 'blob'],
  thisthat: ['#5BC763', 'bean'],
  robot: ['#FF9130', 'tall'],
  ant: ['#6BA2FF', 'pear'],
  colour: ['#FF7A72', 'flip'],
  carrot: ['#FFD430', 'potato'],
  owl: ['#FF74B4', 'bigeye'],
  beehive: ['#5BC763', 'lolly'],
  soundclue: ['#FF9130', 'red'],
  bday: ['#6BA2FF', 'kidney'],
  weather: ['#FF7A72', 'blob'],
  lost: ['#FFD430', 'bean'],
  race: ['#FF74B4', 'tall'],
  guesswho: ['#5BC763', 'pear'],
  why: ['#FF9130', 'flip'],
  secret: ['#6BA2FF', 'potato'],
  xmasparty: ['#FFD430', 'bigeye']
};
/* Shorter text for the Start screen (the game's full text is under More choices). A game not listed uses its own text. */
const PDG_TEXT = {
  memory: "Pictures go into Go’s suitcase, into Pop’s tummy or onto the bus. Can you remember them all?",
  present: "Big flashcards for new words. Swipe up: they know it! Swipe left: Pop eats the card, and it comes back later.",
  magic: "Flashcards, but magic cards jump out of Go’s hat! Camera: strike a pose! Bomb: get down!",
  speed: "A picture races past, very fast! Ask “Is it a … or a …?” Each replay is slower.",
  peek: "A picture hides behind the squares. Go hops over them. Shout “Stop!” and that square is gone! What is it?",
  magiceyes: "Say all the cards. Touch one, and somebody takes it away! Can you still say them all? Then say them back, and the cards come home.",
  odd: "One picture doesn’t belong! Say it, and the zip comes down. Who’s inside the costume? Choose two sets, such as animals and food.",
  hide: "The animals have run away, and they hide behind the cards! Say the word and turn its card. Who does the zookeeper want? And … watch out!",
  shadow: "A shadow comes, a bit at a time. What is it? Too thin, upside down, too big … More! Then the sheet goes, and there it is!",
  penalty: "Say the words, and the octopus loses his gloves. Then say where to shoot, and kick! Every glove he still has saves one square.",
  spotit: "Round tummies, full of pictures! One picture is the same. Find it and say it: “There’s cheese in my tummy!” Or write it on a whiteboard.",
  spotlight: "It’s night! Go’s torch shines on a tricky bit of the picture first. What is it? More! Then the light goes on, and somebody is caught …",
  pyramid: "Say your answer, then bet: Maybe, Sure or Totally! Climb to the treasure door at the top.",
  lava: "Go is stuck in a volcano! Every right answer is a new block under his feet. Get to the top before the lava monster!",
  treasure: "Pick a square and answer its question. Right: dig for treasure! Wrong: the tide comes closer.",
  boss: "Choose an attack and answer its question. Right: your hero throws it at the boss!",
  cafe: "One team is the customer and asks for the food. The next team is the shopkeeper.",
  robot: "The robot says “This is a …!” but sometimes it’s wrong! Shout “Yes, it is!” or “No, it isn’t!”",
  colour: "Guess the colour: the key picture hides behind a curtain. “Is the door red?”",
  carrot: "The farmer can’t pull up his giant carrot! Everyone pulls: Pull! Pull! Pull!",
  owl: "The owl’s binoculars are blurry. “Can you see a crow?” “No, I can’t.” Look again!",
  beehive: "Say “The Beehive” with the actions. Guess how many bees are hiding, then count them.",
  bday: "Pass the parcel at Marvin’s birthday party! “May I have a present, please?” “Yes, you may!”",
  weather: "Listen to the weather behind the curtains and guess: “It’s rainy!” Then open the curtains!",
  lost: "Gary finds things by the pool. “Whose towel is this?” “It’s mine!”",
  race: "Marvin’s friends race! “The tiger is first. The kangaroo is next. The bear is last.”",
  guesswho: "A blurry worker and a line from the song. “Who do you think I am?” “A firefighter!”",
  why: "“Why is she reading a book?” “Because she likes to read!” The reason hides behind a curtain.",
  secret: "Two children are behind the curtain. Look at the shadow! “What are you doing?”",
  xmasparty: "Mr Frost hates Christmas! Hit him with Christmas things to warm his icy heart."
};
/* Games with more than one theme, map or character: the start screen shows them next to the card, with pictures (Mark, 25 Dec).
   key = the game's option, label = the question. short = names that fit under a small picture. today() = what "By date" means today.
   Pictures: pics/pdg/themes/<game>-<value>.webp and …-s.webp, taken by tools/shoot_themes.py. A new game with themes: add it here, then run that. */
const PDG_THEMES = {
  present: { key: 'climb', label: 'Who climbs up?', short: { mix: 'Surprise', space: 'Rocket', tree: 'Jungle', ladder: 'Bell tower', sea: 'Sea', summer: 'Summer', halloween: 'Halloween', xmas: 'Christmas', newyear: 'New Year', off: 'Nobody' } },
  speed: { key: 'look', label: 'Theme', short: { ocean: 'Ocean' }, today: () => PdgRace.byDate() },
  treasure: { key: 'map', label: 'Map', short: { island: 'Pirate island', snow: 'Snowy village', shrine: 'New Year hill' } },
  boss: { key: 'boss', label: 'Boss', short: { island: 'Grumble', snow: 'Mr Frost', shrine: 'Mr Wobble' } },
  gameshow: { key: 'host', label: 'Host', short: { sports: 'Sports', off: 'No host' }, today: () => hostByDate() },
  odd: { key: 'way', label: 'How do you play?', short: { inside: 'Who’s inside?', why: 'Say why!' } },
  spotit: { key: 'way', label: 'How do you play?', short: { each: 'One each', shirt: 'The shirt', race: 'The race' } },
  memory: { key: 'way', label: 'Where do they go?', short: { mix: 'Surprise', case: 'Suitcase', pop: 'Pop', bus: 'The bus' } },
  missing: { key: 'who', label: 'Who takes it?', short: { mix: 'Surprise', monkey: 'Monkey', wind: 'Wind', hungry: 'Hungry', juggler: 'Juggler', trap: 'Trapdoor', frog: 'Frog', ufo: 'UFO', ghost: 'Ghost' } }
};
/* Games where the start screen asks for more than one number: the keys of the game's options, in this order (four or more, or three next to the themes: small rows, with the option's `short` name). (Any other game: its rounds or turns.) */
const PDG_ASK = { memory: ['count', 'rounds'], shadow: ['shadows', 'text'], magiceyes: ['cards', 'say', 'sound'], spotlight: ['who', 'text'], penalty: ['words', 'text', 'aim', 'dive'], spotit: ['kids', 'text', 'answer'], hide: ['count', 'how'], odd: ['size', 'rounds'] };
/* Favourites until there is a history (then the most-played games win). */
const PDG_FAV = ['treasure', 'hide', 'boss', 'imagequiz', 'croc', 'balloon'];
/* The six on the home page. */
const PDG_HOME = {
  treasure: 'Dig up the treasure before the danger comes.', boss: 'Right answers beat the boss.', marblerace: 'Win hamsters, then watch them race.',
  tug: 'Pull the other team into the mud.', snakes: 'The board shakes and everything moves!', balloon: 'Say the words and burst the balloons.'
};
/* How each creature stands behind a card: [left %, px above the card, height px]. */
const PDG_PEEK = {
  teeth: [56, 76, 138], potato: [50, 74, 120], cyclops: [50, 71, 142], bigeye: [44, 78, 142], shaggy: [54, 71, 136], sun: [50, 77, 124],
  runner: [50, 77, 130], arms: [52, 78, 137], worm: [62, 76, 153], red: [50, 74, 122], kidney: [54, 78, 126], blob: [50, 74, 140],
  bean: [50, 74, 116], tall: [50, 80, 168], pear: [50, 76, 156], flip: [50, 72, 150], lolly: [50, 76, 164], hotdog: [50, 72, 110]
};
/* Games that are always played in teams: [the numbers of teams to choose from]. Only one number = nothing to choose. */
const PDG_TEAMS = {
  tug: [2], noughts: [2], fourrow: [2], kingdoms: [2, 3, 4], pegdrop: [2, 3, 4], marblerace: [2, 3, 4], dotboxes: [2, 3, 4], hoops: [2, 3, 4],
  baseball: [2, 3, 4], pyramid: [2, 3, 4], snap: [2, 3, 4]
};
/* Why a game can't be used with these words, when none of them fit it. */
const PDG_NEEDS = {
  chsh: 'Needs ch and sh words', sentence: 'Needs sentences', cafe: 'Needs food words', thisthat: 'Needs things with pictures',
  shadow: 'These pictures have no clear shadows',
  anagram: 'Needs words with letters', spell: 'Needs words with letters'
};
/* How wide each character's picture is compared with its height: the class photo needs it to give everybody enough room. */
const PDG_WIDE = { arms: 1.18, bean: 1.52, bigeye: 0.83, blob: 0.93, cloud: 1.27, cyclops: 0.9, flip: 0.61, hotdog: 1.5, kidney: 1.05, lolly: 0.52, pear: 0.55, plank: 0.63, potato: 1.25, red: 1.12, runner: 1.19, shaggy: 1.03, sun: 0.98, tall: 0.57, teeth: 0.81, three: 1.26, waver: 1.12, worm: 1.38, eek: 0.83, teehee: 0.85, zonk: 1.05, tada: 0.97, clip: 1.09, clop: 1.09, pop: 0.85, ding: 1.06, go: 0.95 };

// Writes the gear list (gear step, half B; approved by the user on 26
// November 2026, design/gear-draft.md): areas/gear.txt with every tier's
// weapons, armour and jewellery, and the four shops' "sells:" lines in
// areas/west-square.txt, plus Brannoc's barter list in areas/tribe-lands.txt
// (the tribe lands, approved 26 November 2026). Built from the approved formulas, never typed by
// hand.
// Usage: npm run make-gear          rewrite both
//        node scripts/make-gear.js --check   exit 1 if either is out of date
const fs = require('fs');
const path = require('path');
const { formatMoney } = require('../server/items');

const AREAS = path.join(__dirname, '..', 'areas');
const GEAR_FILE = path.join(AREAS, 'gear.txt');
const SHOP_FILE = path.join(AREAS, 'west-square.txt');
const TRIBE_FILE = path.join(AREAS, 'tribe-lands.txt');

const TIERS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
const WORD = { 5: 'sturdy', 10: 'fine', 15: 'dwarf-made', 20: 'guild-marked', 25: 'Hammerfall', 30: 'deep-forged', 35: 'star-touched', 40: 'Heart-forged', 45: 'ice-tempered', 50: 'storm-forged', 55: 'basalt-ground', 60: 'song-forged', 65: 'warden-cut', 70: 'hush-quenched', 75: 'wall-hammered', 80: 'giant-wrought', 85: 'watch-tempered', 90: 'oath-lacquered', 95: 'true-cast', 100: 'Torvah-made' };
const TIER_TEXT = {
  5: 'Plain, solid work from the lower city\'s forges.',
  10: 'Good work, carefully finished.',
  15: 'Dwarven work, made to last a lifetime underground.',
  20: 'It carries the stamp of one of the city\'s guilds.',
  25: 'It bears the hammer mark of the Hammerfall clan.',
  30: 'Forged deep under the mountain, dark and heavy.',
  35: 'The metal has a faint glitter, like frost under starlight.',
  40: 'Forged in the heat of the Heart of Fire itself.',
  45: 'Cooled in meltwater from the northern sea.',
  50: 'Forged on the far shore during a winter gale.',
  55: 'Ground to an edge on green basalt from under the ice.',
  60: 'Hammered in time to something the smith couldn\'t quite hear.',
  65: 'Made to a pattern the lizard folk have kept since the doors were shut.',
  70: 'Quenched in water that has never heard a sound.',
  75: 'Beaten flat between two blocks that were meant for the Rampart.',
  80: 'Made by somebody with very large hands and a great deal of patience.',
  85: 'Heated in a border watchfire, and cooled when the watch changed.',
  90: 'Nine coats of black lacquer, and a promise under each.',
  95: 'Poured, cooled and finished by a smith who could see what he was doing.',
  100: 'The best work the city can do, and it\'s stamped with the city\'s own mark.',
};
// Coins an hour of hunting at each tier (copper bits), from sim/pace.js:
// even kills back to back, 2 x level bits a kill. Measured 26 November
// 2026 with: node -e "...perKill..." (see design/gear-draft.md, section 4).
// Tiers 45 and 50: sim/northern-sea.js, 15 December 2026.
// Tiers 55 and 60: sim/deep-ice.js, the same day.
// Tiers 65 and 70: sim/below.js, the same day.
// Tiers 75 and 80: sim/rampart.js, the same day.
// Tiers 85 and 90: sim/border.js measures about the same, so they keep it.
// Tiers 95 and 100: sim/last-door.js, the same day.
const HOUR = { 5: 264, 10: 404, 15: 439, 20: 539, 25: 582, 30: 674, 35: 713, 40: 824, 45: 870, 50: 910, 55: 1030, 60: 1030, 65: 1160, 70: 1160, 75: 1290, 80: 1290, 85: 1290, 90: 1290, 95: 1530, 100: 1530 };
const a = (w) => (/^[aeiou]/i.test(w) ? `an ${w}` : `a ${w}`);
const nice = (bits) => (bits < 100 ? Math.max(10, Math.round(bits / 10) * 10) : Math.round(bits / 50) * 50);

// Weapons: [kind, name, keywords, share of an hour (today's level 1 proportions), description]
const WEAPONS = [
  ['dagger', 'dagger', 'dagger, knife', 0.375, 'A sharp dagger with a wrapped grip.'],
  ['sword', 'sword', 'sword, blade', 1, 'A straight, double-edged sword.'],
  ['axe', 'hand axe', 'axe, hand axe', 0.75, 'A hand axe with a bearded head.'],
  ['mace', 'mace', 'mace', 0.875, 'A flanged mace on an iron-bound haft.'],
  ['spear', 'spear', 'spear', 0.75, 'A long ash spear with a leaf-shaped head.'],
  ['greataxe', 'greataxe', 'greataxe, axe', 2.5, 'A two-handed axe with a broad, curved blade.'],
  ['maul', 'maul', 'maul, hammer', 2.25, 'A two-handed hammer with a heavy square head.'],
  ['staff', 'staff', 'staff', 0.125, 'A tall staff shod with metal at both ends.'],
  ['bow', 'bow', 'bow', 1.25, 'A recurved bow of horn and wood, with a waxed string.'],
  ['pistol', 'pistol', 'pistol, gun', 6.25, 'A wheel-lock pistol with a brass-capped butt.'],
  ['arquebus', 'arquebus', 'arquebus, gun', 10, 'A long matchlock gun with a forked rest.'],
  ['blunderbuss', 'blunderbuss', 'blunderbuss, gun', 8.75, 'A short gun with a wide, flared muzzle.'],
];
// Armour pieces by weight: [piece, slot, name, keywords, description].
const PIECES = {
  heavy: [
    ['chest', 'chest', 'breastplate', 'breastplate, plate', 'A breastplate of shaped plate over a padded jack.'],
    ['legs', 'legs', 'pair of greaves', 'greaves', 'Plate greaves with articulated knees.'],
    ['head', 'head', 'helm', 'helm, helmet', 'A plate helm with a hinged visor.'],
    ['hands', 'hands', 'pair of gauntlets', 'gauntlets', 'Plate gauntlets over leather gloves.'],
    ['feet', 'feet', 'pair of sabatons', 'sabatons, boots', 'Plated boots, heavy and loud on stone.'],
  ],
  medium: [
    ['chest', 'chest', 'mail shirt', 'mail, shirt', 'A shirt of riveted rings, heavy on the shoulders.'],
    ['legs', 'legs', 'pair of mail leggings', 'leggings, mail', 'Mail leggings laced over padded trousers.'],
    ['head', 'head', 'mail coif', 'coif, mail', 'A hood of mail that covers neck and shoulders.'],
    ['hands', 'hands', 'pair of mail mittens', 'mittens, mail', 'Mail mittens with leather palms.'],
    ['feet', 'feet', 'pair of mail boots', 'boots, mail', 'Leather boots with mail sewn over the tops.'],
  ],
  light: [
    ['chest', 'chest', 'leather jerkin', 'jerkin, leather', 'A jerkin of hardened leather, quiet when you move.'],
    ['legs', 'legs', 'pair of leather breeches', 'breeches, leather', 'Leather breeches, close-fitting and supple.'],
    ['head', 'head', 'leather cap', 'cap, leather', 'A close leather cap with ear flaps.'],
    ['hands', 'hands', 'pair of leather gloves', 'gloves, leather', 'Thin leather gloves that keep a feel for things.'],
    ['feet', 'feet', 'pair of leather boots', 'boots, leather', 'Soft-soled leather boots.'],
  ],
  cloth: [
    ['chest', 'chest', 'robe', 'robe', 'A long robe of heavy wool, lined against the cold.'],
    ['legs', 'legs', 'pair of quilted trousers', 'trousers', 'Quilted trousers stuffed with wool.'],
    ['head', 'head', 'hood', 'hood', 'A deep wool hood.'],
    ['hands', 'hands', 'pair of wool gloves', 'gloves, wool', 'Fingerless wool gloves.'],
    ['feet', 'feet', 'pair of felt shoes', 'shoes, felt', 'Felt shoes with leather soles.'],
  ],
};
// Jewellery: only ever mastercrafted or better, from drops and quests.
const JEWELLERY = [
  ['amulet', 'neck', 'amulet', 'amulet', 'An amulet on a fine chain.'],
  ['ring', 'finger', 'ring', 'ring', 'A heavy ring set with a small stone.'],
  ['charm', 'trinket', 'charm', 'charm', 'A small carved charm on a thong.'],
];
// Armour totals the tuning assumes, by weight (sim/rules.js), split over
// the pieces: chest 40%, legs 25%, head 15%, hands 10%, feet 10%.
const TOTAL = {
  heavy: (T) => 4 + T, medium: (T) => 4 + Math.floor((3 * T) / 4), light: (T) => 4 + Math.floor(T / 2), cloth: (T) => 1 + Math.floor(T / 4),
};
const SPLIT = [['chest', 0.4], ['legs', 0.25], ['head', 0.15], ['hands', 0.1], ['feet', 0.1]];
function split(total) {
  const raw = SPLIT.map(([p, s]) => [p, total * s]);
  const out = Object.fromEntries(raw.map(([p, v]) => [p, Math.floor(v)]));
  let left = total - Object.values(out).reduce((a, b) => a + b, 0);
  for (const [p] of [...raw].sort((a, b) => (b[1] % 1) - (a[1] % 1))) { if (left <= 0) break; out[p]++; left--; }
  return out;
}
const WEIGHT_SHARE = { heavy: 1, medium: 0.7, light: 0.5, cloth: 0.35 };
const PIECE_SHARE = { chest: 1, legs: 0.5, head: 0.25, hands: 0.25, feet: 0.25 };
const money = (bits) => formatMoney(bits).replace(/copper bits?/, 'bits').replace(/silver moons?/, 'moons').replace(/gold towers?/, 'towers').replace(/,/g, '')
  .replace(/\b1 moons\b/, '1 moon').replace(/\b1 towers\b/, '1 tower').replace(/\b1 bits\b/, '1 bit');

// Every item, as [id, fields, description], plus where it's sold.
function items() {
  const out = [];
  for (const T of TIERS) {
    const w = WORD[T];
    for (const [kind, name, kw, share, desc] of WEAPONS) {
      out.push({ id: `t${T}-${kind}`, T, kind: 'weapon', name: `${a(w)} ${name}`, lines: [`kind: weapon`, `weapon: ${kind}`], value: nice(HOUR[T] * share), keywords: `${kw}, ${w.toLowerCase()}`, desc: `${desc} ${TIER_TEXT[T]}`, weapon: kind });
    }
    for (const weight of ['heavy', 'medium', 'light', 'cloth']) {
      const ar = split(TOTAL[weight](T));
      for (const [piece, slot, name, kw, desc] of PIECES[weight]) {
        out.push({ id: `t${T}-${weight}-${piece}`, T, kind: 'armour', weight, name: `${a(w)} ${name}`, lines: ['kind: armour', `slot: ${slot}`, `weight: ${weight}`, `armour: ${ar[piece]}`], value: nice(HOUR[T] * WEIGHT_SHARE[weight] * PIECE_SHARE[piece]), keywords: `${kw}, ${w.toLowerCase()}`, desc: `${desc} ${TIER_TEXT[T]}` });
      }
    }
    for (const [id, slot, name, kw, desc] of JEWELLERY) {
      out.push({ id: `t${T}-${id}`, T, kind: 'armour', jewellery: true, name: `${a(w)} ${name}`, lines: ['kind: armour', `slot: ${slot}`, 'armour: 0'], value: nice(HOUR[T] * 0.5), keywords: `${kw}, ${w.toLowerCase()}`, desc: `${desc} ${TIER_TEXT[T]}` });
    }
  }
  return out;
}

function buildGearFile() {
  const lines = [
    '# The gear list: every tier\'s weapons, armour and jewellery (gear step,',
    '# half B; approved by the user on 26 November 2026, design/gear-draft.md).',
    '# Written by "npm run make-gear" from the approved formulas: do not edit',
    '# by hand. Good quality; mastercrafted versions drop from monsters with',
    '# their own stat bonus. Jewellery is never sold in shops.',
    '',
    'area: gear',
    'name: Gear by tier',
  ];
  for (const it of items()) {
    lines.push('', `item: ${it.id}`, `name: ${it.name}`, ...it.lines, `level: ${it.T}`, `value: ${money(it.value)}`, `keywords: ${it.keywords}`, 'description:', `  ${it.desc}`);
  }
  return `${lines.join('\n')}\n`;
}

// Which shop sells what, and stock: tiers 5 and 10 never run out; 15 to
// 25, 2 of each a day; 30 to 100, 1 a day (the user's "shops run short").
const stock = (T) => (T <= 10 ? '' : T <= 25 ? ' x2' : ' x1');
const SHOPS = {
  'broznez-smithy': (it) => (it.kind === 'weapon' && ['dagger', 'sword', 'axe', 'mace', 'spear', 'greataxe', 'maul'].includes(it.weapon))
    || (it.kind === 'armour' && ['heavy', 'medium'].includes(it.weight)),
  'pell-tailor': (it) => it.kind === 'armour' && ['light', 'cloth'].includes(it.weight),
  'ivas-goods': (it) => it.kind === 'weapon' && ['dagger', 'staff', 'bow'].includes(it.weapon),
  'icebreak-powder': (it) => it.kind === 'weapon' && ['pistol', 'arquebus', 'blunderbuss'].includes(it.weapon),
};
// Brannoc Many-Knots' barter (the tribe lands): item levels 20, 25 and 30;
// light and medium armour, spears, axes and bows (design/archive/tribe-lands-draft.md).
const TRIBE_SHOPS = {
  'crossing-camp': (it) => [20, 25, 30].includes(it.T)
    && ((it.kind === 'armour' && ['medium', 'light'].includes(it.weight))
      || (it.kind === 'weapon' && ['axe', 'spear', 'bow'].includes(it.weapon))),
};

// The shop file with each of the four shops' "sells:" line given its gear
// (today's own items kept first, any old gear entries replaced).
function buildShopFile(text = fs.readFileSync(SHOP_FILE, 'utf8'), shops = SHOPS) {
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const all = items();
  let out = text;
  for (const [room, sells] of Object.entries(shops)) {
    const re = new RegExp(`(room: ${room}(?:${nl}(?!room:)[^\\n]*)*?${nl}sells: )([^\\r\\n]*)`);
    const m = re.exec(out);
    if (!m) throw new Error(`No "sells:" line for ${room}.`);
    const own = m[2].split(',').map((s) => s.trim()).filter((s) => s && !s.startsWith('gear/'));
    const gear = all.filter((it) => sells(it)).map((it) => `gear/${it.id}${stock(it.T)}`);
    out = out.replace(re, `$1${[...own, ...gear].join(', ')}`);
  }
  return out;
}

function upToDate() {
  const gear = fs.existsSync(GEAR_FILE) ? fs.readFileSync(GEAR_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  const shops = fs.readFileSync(SHOP_FILE, 'utf8');
  const tribe = fs.readFileSync(TRIBE_FILE, 'utf8');
  return gear === buildGearFile() && shops === buildShopFile(shops) && tribe === buildShopFile(tribe, TRIBE_SHOPS);
}

if (require.main === module) {
  if (process.argv.includes('--check')) {
    if (!upToDate()) { console.log('The gear list is out of date. Run: npm run make-gear'); process.exit(1); }
    console.log('The gear list is up to date.');
  } else {
    fs.writeFileSync(GEAR_FILE, buildGearFile());
    fs.writeFileSync(SHOP_FILE, buildShopFile());
    fs.writeFileSync(TRIBE_FILE, buildShopFile(fs.readFileSync(TRIBE_FILE, 'utf8'), TRIBE_SHOPS));
    console.log(`Wrote areas/gear.txt (${items().length} items), the four shops' lists in areas/west-square.txt and Brannoc's list in areas/tribe-lands.txt.`);
  }
}

module.exports = { buildGearFile, buildShopFile, upToDate, items, TIERS, HOUR };

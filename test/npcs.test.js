// NPC descriptions and colors (approved 27 November 2026; the text is in
// design/archive/npc-descriptions-draft.md): "look <name>" and "examine <name>"
// show every NPC's description; NPC names are sky blue, things you can
// use bold bright white, dead monsters gray. Room descriptions stay plain.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { allNpcs } = require('../server/npcs');
const S = require('../server/zone-script');
const SHOP_TALK = require('../server/shop-talk');
const { CLASSES } = require('../server/class-data');
const { people } = require('../server/quest-script');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A level-5 character through the grey zone (or in it), raw text kept.
function game({ inZone = false } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.zone = inZone ? { started: true } : { started: true, done: true, offered: ['warrior', 'scout'] };
  ch.level = 5;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(t), () => {});
  made.game.command(player, 'prompt off');
  const at = (room) => { player.character.room = room; };
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, at, say };
}

// Where each NPC stands, and a word to look at them by.
function whereAll() {
  const out = [];
  for (const m of Object.values(S.mentors)) out.push({ name: m.name, room: S.YARD, word: m.keywords[0], zone: true });
  for (const p of Object.values(people)) if (!p.keeper) out.push({ name: p.name, room: p.room, word: p.keywords[0], onlyFor: p.onlyFor, step: p.fromStep || 0, onlyAfter: p.onlyAfter, description: p.description, choice: p.onlyChoice });
  for (const [room, k] of Object.entries(SHOP_TALK)) out.push({ name: k.name, room, word: k.keywords[0], zone: room.startsWith('grey/') });
  return out;
}

test('every NPC has a description, and "look" and "examine" show it where they stand', () => {
  const npcs = allNpcs();
  assert.equal(npcs.length, 82, '5 mentors, 64 quest people (Toska, Hesk, Nico, Livia and Ottavio in Overdue; Tuuli and Jarmo at the Prefect\'s Park; Aila, Jorn, Osku, Inka, Dorotka, Signe, Orvar, Sumi, Hanjo, Vilem and Dana in the side stories; Arvo on the sea ice; Stevko and Jasko in the old mines; Olen in the hill fort, Eyla on the Ruin, Halvar in Shut-Gate Keep; Marta, Matej, Zofka, Lenka, Jarek, Anezka and the Listener behind the Last Door; Benka, Tamo, Ruu and Sorai on the Empire\'s border; Ruta at the docks, Gritha and Oskel on the Giant\'s Rampart; Tessik, Issa and Ilse below the engine; Runa and Grusha for the deep ice; Halka, Sanna and Dov for the northern sea; Dorn and Rusk in the beast wastes; Karl at the inn; Brakka, Petr, Morak and Captain Marrow at the docks), 8 shopkeepers (Vesna the poisoner), 6 trainers; Urza once');
  for (const n of npcs) assert.ok(n.description && n.description.length > 40, `${n.name} has a description`);
  for (const spot of whereAll()) {
    const g = game({ inZone: spot.zone });
    if (spot.onlyFor) g.game.quests.state(g.ch).active[spot.onlyFor] = { step: spot.step };
    if (spot.onlyAfter) g.game.quests.state(g.ch).done[spot.onlyAfter] = 1;
    g.at(spot.room);
    if (spot.choice) g.game.standing.state(g.ch).foes['hill-fort/grell'] = true; // Olen, out on the path
    const desc = spot.description || npcs.find((n) => n.name === spot.name).description;
    const looked = plain(g.say(`look ${spot.word}`));
    assert.ok(looked.endsWith(desc), `look ${spot.word} at ${spot.room}: ${looked}`);
    assert.equal(plain(g.say(`examine ${spot.word}`)), looked);
    assert.equal(plain(g.say(`look at ${spot.word}`)), looked);
  }
  // Trainers, by first name (as "talk" shows).
  const g = game();
  for (const c of Object.values(CLASSES)) {
    const room = Object.values(g.game.rooms).find((r) => r.trainer === c.name);
    g.at(room.id);
    const word = c.trainer.replace(/^Sister /, '').split(' ')[0].toLowerCase();
    assert.ok(plain(g.say(`look ${word}`)).endsWith(c.trainerDescription), `look ${word}`);
  }
});

test('only NPCs who are here can be looked at; titles and surnames work', () => {
  const g = game();
  g.at('west-square/west-gate');
  for (const w of ['vorta', 'tyrus', 'captain', 'Captain Tyrus Vorta']) assert.match(plain(g.say(`look ${w}`)), /^Captain Tyrus Vorta: A lean human captain/);
  assert.match(g.say('look dobran'), /You don't see "dobran" here\./);
  g.at('west-square/temple');
  assert.match(plain(g.say('look sister')), /^Sister Hester: A gentle human woman/);
  // A mentor you follow can be looked at wherever you go in the zone.
  const z = game({ inZone: true });
  z.ch.zone.mentor = 'nix';
  z.at('grey/stores');
  assert.match(plain(z.say('look nix')), /^Nix: A small halfling/);
  assert.match(z.say('look bora'), /You don't see "bora" here\./);
});

test('NPC names are sky blue, but not in room descriptions or place names', () => {
  const g = game();
  g.at('west-square/hammerfall-yard');
  const yard = g.say('look');
  assert.match(yard, /\{npc\}Dobran Hammerfall\{\/\} trains warriors here\./);
  assert.match(yard, /^Hammerfall's Yard\nA yard of raked sand[^\n]*Dobran Hammerfall, a retired gate guard/, 'the room description is plain');
  assert.match(g.say('look dobran'), /^\{npc\}Dobran Hammerfall\{\/\}: /);
  g.at('west-square/ivas-goods');
  const ivas = g.say('look');
  assert.match(ivas, /^Ivas' Goods\n/);
  assert.match(ivas, /This is Ivas' Goods\. Type "list"[^\n]*talk to \{npc\}Ivas\{\/\}\./);
  g.at('west-square/icebreak-powder');
  assert.match(g.say('list'), /^Taras Icebreak's powder shop sells:/, 'a place named after someone stays plain');
  g.at('west-square/west-gate');
  assert.match(g.say('talk vorta'), /^\{npc\}Captain Vorta\{\/\} looks you over\./);
  const z = game({ inZone: true });
  z.at('grey/yard');
  assert.match(z.say('look'), /\{npc\}Bora Krenn\{\/\}, a scarred old sergeant/);
});

test('things you can use are bold white; dead monsters are gray', () => {
  const z = game({ inZone: true });
  z.at('grey/stores');
  const stores = z.say('look');
  assert.match(stores, /\{item\}A whetstone\{\/\} lies on the ground\./);
  assert.match(stores, /The \{item\}ledger\{\/\} on the counter is open/, 'something you can read');
  assert.match(z.say('list'), /^ {2}\{item\}a healing draught\{\/\}: /m);
  const inv = z.say('inventory');
  assert.match(inv, /^ {2}\{item\}a small bag\{\/\}/m);
  assert.match(inv, /In your hands: \{item\}a knotted club \(shoddy\)\{\/\}\./);
  assert.match(z.say('equipment'), /\{item\}worn clothes\{\/\}/);
  assert.match(z.say('examine club'), /^\{item\}A knotted club \(shoddy\)\{\/\}: /);
  // One phrase per readable thing, at its first mention ("One phrase
  // each", 27 November 2026); "read" still takes the other words.
  z.at('grey/yard-gate');
  assert.match(z.say('look'), /the \{item\}notice on the gatepost\{\/\} might say/);
  z.at('grey/practice-ring');
  const ring = z.say('look');
  assert.match(ring, /The \{item\}slate board\{\/\} by the rack has names chalked on it/);
  assert.equal((ring.match(/\{item\}/g) || []).length, 1, 'only the slate board, not "names"');
  const g = game();
  g.at('west-square/west-square');
  assert.match(g.say('look'), /a tall \{item\}signpost\{\/\} points/);
  // An even-match monster is plain text, not white ("Even monsters
  // plain", 27 November 2026); other danger colors stay.
  z.ch.level = 1; // the level-1 rat is an even match
  assert.match(z.say('look'), /^A fat yard rat is here\.$/m);
  assert.match(z.say('consider rat'), /\nThe fat yard rat would be a fair fight\.$/);
  z.at('grey/fog-gate');
  assert.match(z.say('look'), /\{yellow\}The gatekeeper\{\/\} is here\./, 'a harder monster keeps its color');
  // A dead monster's corpse.
  z.at('grey/practice-ring');
  const rat = z.game.combat.monstersIn('grey/practice-ring').find((m) => m.name === 'a fat yard rat');
  z.game.combat.monsterDies(rat, z.player);
  assert.match(z.say('look'), /\{grey\}The corpse of a fat yard rat\{\/\} lies here\./);
});

// The user, 29 November 2026: "karl isn't in the pig and shield". Lines
// approved ("Yes, build him").
test('Karl keeps the Pig and Shield: seen, looked at and talked to', () => {
  const g = game();
  g.at('west-square/pig-and-shield');
  const look = g.say('look');
  assert.match(look, /^The Pig and Shield\nKarl's common room/, 'the room text stays plain');
  assert.match(look, /\{npc\}Karl\{\/\} stands behind the long table, wiping a mug that is already clean\./);
  assert.match(g.say('look karl'), /^\{npc\}Karl\{\/\}: A broad, slow-spoken human with forearms like hams/);
  // With his daily (test/cellar-rats.test.js) done for today, his own words.
  assert.match(g.say('talk innkeeper'), /Rats in the Cellar/);
  g.game.quests.state(g.ch).done['cellar-rats'] = new Date().toISOString();
  assert.match(g.say('talk innkeeper'), /"Sit by the fire\. You'll mend faster in here than out there\. And no, I won't say which came first, the pig or the shield\."/);
});

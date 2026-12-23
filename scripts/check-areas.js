// Checks every area file, the quests (server/quest-script.js) against
// them, and that design/monsters.md is up to date, without starting the
// game.
// Usage: npm run check-areas
const path = require('path');
const { loadWorld, formatError } = require('../server/areas');
const { START_ROOM } = require('../server/config');
const { validate } = require('../server/quests');
const questScript = require('../server/quest-script');

const dir = path.join(__dirname, '..', 'areas');
const { rooms, monsters, items, errors } = loadWorld(dir, START_ROOM);
if (errors.length) {
  console.log(`Found ${errors.length} problem(s):`);
  for (const e of errors) console.log(`  ${formatError(e)}`);
  process.exit(1);
}
const questErrors = validate(questScript, { rooms, monsters, items });
// A room's "questdone:" line must name a real quest.
for (const r of Object.values(rooms)) {
  for (const q of r.questDone || []) {
    if (!questScript.quests[q.quest]) questErrors.push(`Room "${r.id}" changes for quest "${q.quest}" ("questdone:"), which doesn't exist.`);
  }
}
if (questErrors.length) {
  console.log(`Found ${questErrors.length} problem(s) in the quests:`);
  for (const e of questErrors) console.log(`  ${e}`);
  process.exit(1);
}
// What shopkeepers say must belong to real shops.
const talkErrors = [...require('../server/shops').validateTalk(rooms), ...require('../server/standing').validateStanding(questScript, { rooms, monsters, items })];
if (talkErrors.length) {
  console.log(`Found ${talkErrors.length} problem(s) in what shopkeepers say:`);
  for (const e of talkErrors) console.log(`  ${e}`);
  process.exit(1);
}
// Every NPC (mentors, quest people, shopkeepers, trainers) needs a
// description for "look <name>" (the user's request, 27 November 2026).
const npcs = require('../server/npcs').allNpcs();
const noDescription = npcs.filter((n) => !n.description || !String(n.description).trim());
if (noDescription.length) {
  console.log(`Found ${noDescription.length} NPC(s) with no description for "look": ${noDescription.map((n) => n.name).join(', ')}.`);
  process.exit(1);
}
// Every readable spot names the phrase colored in its hint ("shows"), and
// that phrase is really there (the user's pick, 27 November 2026).
const readSpots = [
  ...require('../server/zone-script').tasks.map((t) => [`grey zone task "${t.id}"`, t.hint, t.study]),
  ...Object.entries(questScript.quests).flatMap(([id, q]) => (q.steps || []).map((s, i) => [`quest "${id}" step ${i + 1}`, s.hint, s.study]).filter(([, , st]) => st)),
];
const badSpots = readSpots.filter(([, hint, st]) => !st.shows || !String(hint || '').includes(st.shows));
if (badSpots.length) {
  console.log(`Found ${badSpots.length} readable spot(s) whose "shows" phrase is missing or not in the hint: ${badSpots.map(([w]) => w).join(', ')}.`);
  process.exit(1);
}
const files = require('../server/areas').readAreaFiles(dir);
// The gear list must match its approved formulas.
if (!require('./make-gear').upToDate()) {
  console.log('The gear list (areas/gear.txt and the shops\' lists) is out of date. Run: npm run make-gear');
  process.exit(1);
}
// The master monster reference must match the area files.
if (!require('./monsters').upToDate(files)) {
  console.log('design/monsters.md is out of date. Run: npm run monsters');
  process.exit(1);
}
const count = (o) => Object.keys(o).length;
console.log(`All good: ${count(files)} area file(s), ${count(rooms)} rooms, ${count(monsters)} monsters, ${count(items)} items, ${count(questScript.people)} quest people, ${count(questScript.quests)} quests, ${npcs.length} NPCs described.`);

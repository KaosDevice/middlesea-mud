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
if (questErrors.length) {
  console.log(`Found ${questErrors.length} problem(s) in the quests:`);
  for (const e of questErrors) console.log(`  ${e}`);
  process.exit(1);
}
// What shopkeepers say must belong to real shops.
const talkErrors = require('../server/shops').validateTalk(rooms);
if (talkErrors.length) {
  console.log(`Found ${talkErrors.length} problem(s) in what shopkeepers say:`);
  for (const e of talkErrors) console.log(`  ${e}`);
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
console.log(`All good: ${count(files)} area file(s), ${count(rooms)} rooms, ${count(monsters)} monsters, ${count(items)} items, ${count(questScript.people)} quest people, ${count(questScript.quests)} quests.`);

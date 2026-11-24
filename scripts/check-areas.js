// Checks every area file without starting the game.
// Usage: npm run check-areas
const path = require('path');
const { loadWorld, formatError } = require('../server/areas');
const { START_ROOM } = require('../server/config');

const dir = path.join(__dirname, '..', 'areas');
const { rooms, monsters, items, errors } = loadWorld(dir, START_ROOM);
if (errors.length) {
  console.log(`Found ${errors.length} problem(s):`);
  for (const e of errors) console.log(`  ${formatError(e)}`);
  process.exit(1);
}
const files = require('../server/areas').readAreaFiles(dir);
const count = (o) => Object.keys(o).length;
console.log(`All good: ${count(files)} area file(s), ${count(rooms)} rooms, ${count(monsters)} monsters, ${count(items)} items.`);

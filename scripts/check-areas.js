// Checks every area file without starting the game.
// Usage: npm run check-areas
const path = require('path');
const { loadWorld, formatError } = require('../server/areas');
const { START_ROOM } = require('../server/config');

const dir = path.join(__dirname, '..', 'areas');
const { rooms, errors } = loadWorld(dir, START_ROOM);
if (errors.length) {
  console.log(`Found ${errors.length} problem(s):`);
  for (const e of errors) console.log(`  ${formatError(e)}`);
  process.exit(1);
}
const areas = new Set(Object.values(rooms).map((r) => r.area));
console.log(`All good: ${Object.keys(rooms).length} rooms in ${areas.size} area(s).`);

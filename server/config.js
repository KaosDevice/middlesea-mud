// Settings shared by the server and the tools.
const path = require('path');

// Rooms that were renamed. Save files from before the change still name
// the old rooms; accounts and shops move them over when they load. (East
// Square and the East Gate became West Square and the West Gate, the
// user's fix of 25 November 2026: "there is no gate to the east".)
const RENAMED_ROOMS = {
  'east-square/east-square': 'west-square/west-square',
  'east-square/east-gate': 'west-square/west-gate',
};
const RENAMED_AREAS = { 'east-square': 'west-square' };

// A room id as it is called now.
function currentRoom(id) {
  if (typeof id !== 'string') return id;
  if (RENAMED_ROOMS[id]) return RENAMED_ROOMS[id];
  const slash = id.indexOf('/');
  const area = slash === -1 ? null : id.slice(0, slash);
  return area && RENAMED_AREAS[area] ? `${RENAMED_AREAS[area]}${id.slice(slash)}` : id;
}

module.exports = {
  // Where new characters start: a cot in the grey zone's Hall (step 7).
  // Anyone stranded by a removed room goes back there, or, once through
  // the fog, to West Square (ARRIVAL_ROOM).
  START_ROOM: 'grey/hall',
  ARRIVAL_ROOM: 'west-square/west-square',
  AREAS_DIR: path.join(__dirname, '..', 'areas'),
  // Death (build step 6). If no menhir can be reached on foot from where
  // you die, you return at the first menhir, outside the West Gate.
  // "recover" moves your corpse to West Square.
  FIRST_MENHIR: 'west-square/menhir',
  RECOVER_ROOM: 'west-square/west-square',
  // The starting kit (the user's choice): a shoddy club, worn clothes, a
  // small bag and 5 silver moons (50 copper bits). Items are in
  // areas/common.txt.
  KIT: { wear: ['common/club-shoddy', 'common/worn-clothes'], carry: ['common/small-bag'], coins: 50 },
  RENAMED_ROOMS,
  currentRoom,
};

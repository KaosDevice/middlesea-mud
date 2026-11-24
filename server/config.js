// Settings shared by the server and the tools.
const path = require('path');

module.exports = {
  // Where new characters start, and where anyone stranded by a removed room
  // is moved. (Step 7 moves new characters to the newbie zone.)
  START_ROOM: 'east-square/east-square',
  AREAS_DIR: path.join(__dirname, '..', 'areas'),
  // The starting kit (the user's choice): a shoddy club, worn clothes, a
  // small bag and 5 silver moons (50 copper bits). Items are in
  // areas/common.txt.
  KIT: { wear: ['common/club-shoddy', 'common/worn-clothes'], carry: ['common/small-bag'], coins: 50 },
};

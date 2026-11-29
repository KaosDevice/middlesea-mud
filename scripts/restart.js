// Restarts the game so changes are picked up:
//
//   npm run restart
//
// Stops whatever game server is listening on port 4000 (and the
// "Iron Torvah server" window the desktop shortcut opened, if that's how it
// was started), then starts the game again through the "Iron Torvah"
// shortcut on the desktop, which also opens it in the browser.
// Anyone playing is dropped; characters are autosaved. Windows only.
// The stopping and starting are in scripts/game-process.js.

const { stop, start } = require('./game-process');

stop();
if (!start()) process.exit(1);

// Stopping and starting the game server on this computer, for
// scripts/restart.js and scripts/set-password.js. Windows only.

const { execFileSync } = require('child_process');

const PORT = 4000;

function ps(command) {
  return execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', command], { encoding: 'utf8' }).trim();
}

// Stops whatever game server is listening on port 4000 (and the
// "Iron Torvah server" window the desktop shortcut opened, if that's how it
// was started). Returns true if one was running.
function stop() {
  const found = ps(`
$c = Get-NetTCPConnection -LocalPort ${PORT} -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $c) { 'none'; exit }
$id = $c.OwningProcess; $top = $id
for ($i = 0; $i -lt 6; $i++) {
  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue
  if (-not $p) { break }
  if ($p.Name -eq 'powershell.exe' -and $p.CommandLine -match 'Iron Torvah server') { $top = $p.ProcessId; break }
  $id = $p.ParentProcessId
}
"$($c.OwningProcess) $top"`);

  if (found === 'none') {
    console.log(`No game server is running on port ${PORT}.`);
    return false;
  }
  const [server, top] = found.split(/\s+/).map(Number);
  execFileSync('taskkill', ['/PID', String(top), '/T', '/F'], { stdio: 'ignore' });
  console.log(top === server
    ? `Stopped the game server (process ${server}).`
    : 'Stopped the game server and its "Iron Torvah server" window.');
  return true;
}

// Starts the game through the "Iron Torvah" shortcut on the desktop, which
// also opens it in the browser. Returns false if the shortcut is missing.
function start() {
  const started = ps(`
$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Iron Torvah.lnk'
if (Test-Path $lnk) { Start-Process $lnk; 'ok' } else { 'missing' }`);
  if (started !== 'ok') {
    console.log('The "Iron Torvah" desktop shortcut is missing; start the game with "npm.cmd run start-lan".');
    return false;
  }
  console.log('Started the game again through the "Iron Torvah" shortcut; the browser opens in a few seconds.');
  return true;
}

module.exports = { PORT, stop, start };

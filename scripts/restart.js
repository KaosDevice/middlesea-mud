// Restarts the game so changes are picked up:
//
//   npm run restart
//
// Stops whatever game server is listening on port 4000 (and the
// "Iron Torvah server" window the desktop shortcut opened, if that's how it
// was started), then starts the game again through the "Iron Torvah"
// shortcut on the desktop, which also opens it in the browser.
// Anyone playing is dropped; characters are autosaved. Windows only.

const { execFileSync } = require('child_process');

const PORT = 4000;

function ps(command) {
  return execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', command], { encoding: 'utf8' }).trim();
}

// The process listening on the port, and the shortcut's PowerShell window above it, if any.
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
} else {
  const [server, top] = found.split(/\s+/).map(Number);
  execFileSync('taskkill', ['/PID', String(top), '/T', '/F'], { stdio: 'ignore' });
  console.log(top === server
    ? `Stopped the game server (process ${server}).`
    : `Stopped the game server and its "Iron Torvah server" window.`);
}

const started = ps(`
$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Iron Torvah.lnk'
if (Test-Path $lnk) { Start-Process $lnk; 'ok' } else { 'missing' }`);
if (started !== 'ok') {
  console.log('The "Iron Torvah" desktop shortcut is missing; start the game with "npm run start-lan".');
  process.exit(1);
}
console.log('Started the game again through the "Iron Torvah" shortcut; the browser opens in a few seconds.');

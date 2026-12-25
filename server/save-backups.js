// A copy of the saves each day (design/archive/test-characters-draft.md, section 7;
// approved 23 December 2026): every account, the shops, the appeals and the GM
// log, in data/save-backups/<day>/. The last 14 days are kept. They hold
// password hashes, so like the rest of data/ they never go in git.
// scripts/restore-saves.js puts one back.
const fs = require('fs');
const path = require('path');

const KEEP_DAYS = 14;
const LOOK_EVERY_MS = 10 * 60 * 1000; // how often it checks for a new day
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ASIDE = /^before-restore-/;

const two = (n) => String(n).padStart(2, '0');
const dayOf = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const jsonIn = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : []);

class SaveBackups {
  constructor(dataDir, { clock = () => new Date(), log = console.log, keep = KEEP_DAYS } = {}) {
    this.dataDir = dataDir;
    this.dir = path.join(dataDir, 'save-backups');
    this.clock = clock;
    this.log = log;
    this.keep = keep;
  }

  // The save files in a folder, as paths inside it.
  files(dir) {
    return [...jsonIn(path.join(dir, 'accounts')).map((f) => path.join('accounts', f)), ...jsonIn(dir)];
  }

  // Newest first; the copies put aside by a restore come after the days.
  list() {
    const all = fs.existsSync(this.dir) ? fs.readdirSync(this.dir) : [];
    const newest = (re) => all.filter((n) => re.test(n)).sort().reverse();
    return [...newest(DAY), ...newest(ASIDE)];
  }

  // Copied under another name first, so a half-made copy never looks finished.
  copy(name) {
    const made = path.join(this.dir, name);
    const tmp = path.join(this.dir, `making-${name}`);
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.mkdirSync(path.join(tmp, 'accounts'), { recursive: true });
    for (const f of this.files(this.dataDir)) fs.copyFileSync(path.join(this.dataDir, f), path.join(tmp, f));
    fs.renameSync(tmp, made);
    return made;
  }

  // Today's copy, if there isn't one, and then the oldest go. With no
  // accounts there's nothing worth copying, and no old copy is thrown away.
  // Never stops the game: a problem goes in the log.
  daily() {
    const today = dayOf(this.clock());
    try {
      if (!jsonIn(path.join(this.dataDir, 'accounts')).length || fs.existsSync(path.join(this.dir, today))) return false;
      this.copy(today);
      for (const old of this.list().filter((n) => DAY.test(n)).slice(this.keep)) fs.rmSync(path.join(this.dir, old), { recursive: true, force: true });
      return true;
    } catch (err) {
      if (this.failed !== today) this.log(`Today's copy of the saves FAILED (${err.message}). The game carries on, and will keep trying.`);
      this.failed = today;
      return false;
    }
  }

  start() {
    this.daily();
    this.timer = setInterval(() => this.daily(), LOOK_EVERY_MS);
    this.timer.unref();
  }

  // Put a copy back. The saves as they are go aside first. Returns the name
  // they were put under. Only while the game isn't running.
  restore(name) {
    if (!this.list().includes(name)) throw new Error(`There is no copy called "${name}".`);
    const from = path.join(this.dir, name);
    const files = this.files(from);
    for (const f of files) JSON.parse(fs.readFileSync(path.join(from, f), 'utf8')); // a damaged copy changes nothing
    const d = this.clock();
    const stamp = `before-restore-${dayOf(d)}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`;
    let aside = stamp;
    for (let n = 2; fs.existsSync(path.join(this.dir, aside)); n++) aside = `${stamp}-${n}`;
    this.copy(aside);
    fs.mkdirSync(path.join(this.dataDir, 'accounts'), { recursive: true });
    for (const f of files) {
      const to = path.join(this.dataDir, f);
      fs.copyFileSync(path.join(from, f), `${to}.tmp`);
      fs.renameSync(`${to}.tmp`, to);
    }
    for (const f of this.files(this.dataDir)) if (!files.includes(f)) fs.unlinkSync(path.join(this.dataDir, f)); // made since; kept aside
    return aside;
  }
}

module.exports = { SaveBackups, KEEP_DAYS };

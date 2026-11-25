// Save files: one readable JSON file per account, in data/accounts/.
const fs = require('fs');
const path = require('path');

class Store {
  constructor(dir) {
    this.dir = dir;
    this.accountsDir = path.join(dir, 'accounts');
    fs.mkdirSync(this.accountsDir, { recursive: true });
  }

  file(key) {
    return path.join(this.accountsDir, `${key}.json`);
  }

  loadAccount(key) {
    try {
      return JSON.parse(fs.readFileSync(this.file(key), 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return null;
      throw err;
    }
  }

  // Write to a temporary file first, then swap it in, so a crash mid-save
  // never leaves a half-written save file.
  saveAccount(account) {
    const file = this.file(account.key);
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(account, null, 2));
    fs.renameSync(tmp, file);
  }

  // Other saved game state, one JSON file each in data/ (e.g. shops.json).
  loadJson(name) {
    try {
      return JSON.parse(fs.readFileSync(path.join(this.dir, `${name}.json`), 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return null;
      throw err;
    }
  }

  saveJson(name, value) {
    const file = path.join(this.dir, `${name}.json`);
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
    fs.renameSync(tmp, file);
  }

  listAccounts() {
    return fs.readdirSync(this.accountsDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => this.loadAccount(f.slice(0, -5)))
      .filter(Boolean);
  }
}

module.exports = { Store };

// Accounts and characters. One login per person, up to 10 characters.
// Passwords are never stored as typed: only a salted scrypt hash is saved.
const crypto = require('crypto');
const { GameError } = require('./errors');
const { buildCharacter, pools, isReady } = require('./characters');
const { currentRoom } = require('./config');

const NAME_RE = /^[A-Za-z]{3,16}$/;
const MAX_CHARACTERS = 10;
const MIN_PASSWORD = 6;

const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

class Accounts {
  constructor(store, startRoom) {
    this.store = store;
    this.startRoom = startRoom;
    // Exactly one copy of each account in memory, shared by every tab and
    // character using it, so one copy can never save over another.
    this.cache = new Map();
    // Character names are unique across all accounts.
    this.characterOwner = new Map();
    for (const account of store.listAccounts()) {
      for (const ch of account.characters) this.characterOwner.set(ch.name.toLowerCase(), account.key);
    }
  }

  register(name, password) {
    if (typeof name !== 'string' || !NAME_RE.test(name)) {
      throw new GameError('Login names are 3 to 16 letters, with no spaces or numbers.');
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
      throw new GameError(`Passwords need at least ${MIN_PASSWORD} characters.`);
    }
    const key = name.toLowerCase();
    if (this.load(key)) throw new GameError('That login name is already taken.');
    const salt = crypto.randomBytes(16).toString('hex');
    const account = {
      key,
      name,
      salt,
      hash: hashPassword(password, salt),
      created: new Date().toISOString(),
      characters: [],
    };
    this.store.saveAccount(account);
    this.cache.set(key, account);
    return account;
  }

  // Returns the account, or null if the name or password is wrong.
  login(name, password) {
    if (typeof name !== 'string' || typeof password !== 'string') return null;
    const account = this.load(name.toLowerCase());
    if (!account) return null;
    const given = Buffer.from(hashPassword(password, account.salt), 'hex');
    const saved = Buffer.from(account.hash, 'hex');
    if (given.length !== saved.length || !crypto.timingSafeEqual(given, saved)) return null;
    return account;
  }

  load(key) {
    if (this.cache.has(key)) return this.cache.get(key);
    const account = this.store.loadAccount(key);
    if (account) {
      // Rooms renamed since the save was written (e.g. East Square, now West Square).
      for (const ch of account.characters || []) {
        if (ch.room) ch.room = currentRoom(ch.room);
        for (const c of ch.corpses || []) c.room = currentRoom(c.room);
      }
      this.cache.set(key, account);
    }
    return account;
  }

  save(account) {
    this.store.saveAccount(account);
  }

  // A new password for an account (npm run set-password; the user's yes,
  // 29 November 2026). Saves a fresh salt and hash only, never the password.
  setPassword(name, password) {
    const account = typeof name === 'string' ? this.load(name.toLowerCase()) : null;
    if (!account) throw new GameError(`There is no account called "${name}".`);
    if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
      throw new GameError(`Passwords need at least ${MIN_PASSWORD} characters.`);
    }
    account.salt = crypto.randomBytes(16).toString('hex');
    account.hash = hashPassword(password, account.salt);
    this.store.saveAccount(account);
    return account;
  }

  createCharacter(account, name) {
    if (typeof name !== 'string' || !NAME_RE.test(name)) {
      throw new GameError('Character names are 3 to 16 letters, with no spaces or numbers.');
    }
    if (account.characters.length >= MAX_CHARACTERS) {
      throw new GameError(`An account can have up to ${MAX_CHARACTERS} characters.`);
    }
    if (this.characterOwner.has(name.toLowerCase())) throw new GameError('That character name is already taken.');
    // zone: progress through the grey zone (step 7); its presence marks a
    // character made after the zone existed.
    const character = { name: capitalise(name), room: this.startRoom, created: new Date().toISOString(), zone: {} };
    account.characters.push(character);
    this.save(account);
    this.characterOwner.set(name.toLowerCase(), account.key);
    return character;
  }

  // For test characters only (test-characters.js checks that).
  deleteCharacter(account, character) {
    account.characters.splice(account.characters.indexOf(character), 1);
    this.characterOwner.delete(character.name.toLowerCase());
    this.save(account);
  }

  // Step 3: give a character its ancestry, stats and languages. A character
  // can only be set up once.
  finishCharacter(account, name, build) {
    const character = this.findCharacter(account, name);
    if (!character) throw new GameError('No character by that name on this account.');
    if (isReady(character)) throw new GameError(`${character.name} is already set up, and characters can't be changed.`);
    const made = buildCharacter(build);
    Object.assign(character, made, { level: 1, caster: null, speaking: 'common', prompt: true });
    const full = pools(character);
    Object.assign(character, { hits: full.hits, stamina: full.stamina, power: full.power });
    this.save(account);
    return character;
  }

  findCharacter(account, name) {
    if (typeof name !== 'string') return null;
    return account.characters.find((c) => c.name.toLowerCase() === name.toLowerCase()) || null;
  }
}

module.exports = { Accounts, MAX_CHARACTERS };

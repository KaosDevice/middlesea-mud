// Slowing down password guessing (notes 7.33). After a few wrong passwords in
// a row, the next try has to wait, and longer after each further wrong one.
// The wait is checked before the password is, because checking one takes
// long enough to hold the whole game up.
//
// Counted twice, in memory only (a restart clears it):
//   - for each login name from each address, so guessing at somebody's name
//     from one PC never keeps them out on their own;
//   - for each address over all names, so trying many names is slowed too.
const FREE_NAME = 5; // wrong ones in a row for one name before the first wait
const FREE_ADDRESS = 20; // and from one address, over all names
const FIRST_WAIT = 30; // seconds; doubles each time
const LONGEST_WAIT = 5 * 60;
const FORGET_AFTER = 15 * 60; // seconds with no wrong password

const waitWords = (seconds) => {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? '' : 's'}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
};

class LoginLimits {
  constructor(now = () => Date.now()) {
    this.now = now;
    this.counts = new Map(); // key -> { wrong, last, until }
  }

  // The same PC can show up as 127.0.0.1 or ::ffff:127.0.0.1.
  keys(address, name) {
    const from = String(address || '').replace(/^::ffff:/, '');
    return { name: `${from} ${String(name).toLowerCase()}`, address: from };
  }

  // Seconds until another try is allowed; 0 if it is now.
  wait(address, name) {
    const now = this.now();
    const left = Object.values(this.keys(address, name)).map((k) => {
      const c = this.counts.get(k);
      return c ? c.until - now : 0;
    });
    return Math.max(0, Math.ceil(Math.max(...left) / 1000));
  }

  wrong(address, name) {
    this.forget();
    const k = this.keys(address, name);
    this.count(k.name, FREE_NAME);
    this.count(k.address, FREE_ADDRESS);
  }

  count(key, free) {
    const now = this.now();
    const c = this.counts.get(key) || { wrong: 0, last: now, until: 0 };
    c.wrong += 1;
    c.last = now;
    if (c.wrong >= free) c.until = now + Math.min(LONGEST_WAIT, FIRST_WAIT * 2 ** (c.wrong - free)) * 1000;
    this.counts.set(key, c);
  }

  // The right password clears the name. The address keeps its count, or
  // logging in to your own account now and then would get round it.
  right(address, name) {
    this.counts.delete(this.keys(address, name).name);
  }

  forget() {
    const old = this.now() - FORGET_AFTER * 1000;
    for (const [key, c] of this.counts) if (c.last < old) this.counts.delete(key);
  }
}

module.exports = { LoginLimits, waitWords, FREE_NAME, FREE_ADDRESS, FIRST_WAIT, LONGEST_WAIT, FORGET_AFTER };

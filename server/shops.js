// Shops: list, buy, sell, value. Build step 5, half B.
//
// Buying costs an item's full value. Selling pays a quarter of it; a shop
// pays 40% for what it likes and 10% for what it dislikes, and won't buy
// what it refuses (the user's rule; reputation adjusts prices later).
// Items with a stock ("x30" in the area file) run out and refill once a
// day by the real calendar, saved in data/shops.json so the day is right
// even after the server has been off.
const I = require('./items');
const { currentRoom } = require('./config');

const SELL_SHARE = { normal: 0.25, likes: 0.4, dislikes: 0.1 };
const DEFAULT_AMMO_BUY = 10;

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Today's date by the server's own calendar, e.g. "2026-11-24".
function dayOf(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

class Shops {
  constructor(game, store, clock = () => new Date()) {
    this.game = game;
    this.store = store;
    this.clock = clock;
    const saved = (store && store.loadJson('shops')) || {}; // room -> { day, left: { item: n } }
    // Rooms renamed since the save was written (e.g. East Square, now West Square).
    this.state = Object.fromEntries(Object.entries(saved).map(([room, s]) => [currentRoom(room), s]));
  }

  shopHere(player) {
    const room = this.game.rooms[player.character.room];
    return room && room.shop ? { roomId: room.id, shop: room.shop } : null;
  }

  // What's left of each limited item today, refilled on a new day.
  stockFor(roomId, shop) {
    const today = dayOf(this.clock());
    let s = this.state[roomId];
    if (!s || s.day !== today) {
      s = { day: today, left: {} };
      for (const e of shop.sells) if (e.stock !== null) s.left[e.item] = e.stock;
      this.state[roomId] = s;
      this.save();
    }
    return s;
  }

  left(roomId, shop, entry) {
    if (entry.stock === null) return Infinity;
    const s = this.stockFor(roomId, shop);
    return s.left[entry.item] ?? 0;
  }

  save() {
    if (this.store) this.store.saveJson('shops', this.state);
  }

  matches(list, t, id) {
    return list.includes(t.kind) || list.includes(t.quality) || list.includes(id);
  }

  // What this shop would pay for an item, or null if it won't buy it.
  offer(shop, item) {
    const inv = this.game.inventory;
    const t = inv.t(item);
    if (!t) return null;
    if (this.matches(shop.refuses, t, item.t)) return null;
    const share = this.matches(shop.likes, t, item.t) ? SELL_SHARE.likes
      : this.matches(shop.dislikes, t, item.t) ? SELL_SHARE.dislikes : SELL_SHARE.normal;
    const count = t.kind === 'ammo' ? item.n || 0 : 1;
    return Math.floor(t.value * count * share);
  }

  // What this shop shows you: items above your level stay out of sight
  // (the user's rule, 25 November 2026: "the better gear at the shop
  // shouldn't be visible if you aren't of the level to use it").
  visible(shop, ch) {
    const inv = this.game.inventory;
    return shop.sells.filter((e) => inv.templates[e.item] && (inv.templates[e.item].level || 1) <= (ch.level || 1));
  }

  // Find something the shop sells (that you can see) by a word.
  findForSale(shop, word, ch) {
    const inv = this.game.inventory;
    return I.findBest(this.visible(shop, ch), (e) => inv.templates[e.item], word);
  }

  // ---------- Commands ----------

  // "list": level 1 items plus your own tier and the one below; "list
  // all": everything you can use (the user's pick, 26 November 2026).
  list(player, rest = '') {
    const here = this.shopHere(player);
    if (!here) return player.send('There\'s no shop here.');
    const { roomId, shop } = here;
    const inv = this.game.inventory;
    const all = this.visible(shop, player.character);
    const tier = Math.floor((player.character.level || 1) / 5) * 5;
    const near = (e) => { const lv = inv.templates[e.item].level || 1; return lv < 5 || lv >= tier - 5; };
    const showAll = /^all$/i.test(String(rest).trim());
    const sells = showAll ? all : all.filter(near);
    if (!sells.length) return player.send(`${cap(shop.name)} has nothing for sale just now.`);
    const lines = [`${cap(shop.name)} sells:`];
    for (const e of sells) {
      const t = inv.templates[e.item];
      const left = this.left(roomId, shop, e);
      const price = t.kind === 'ammo' ? `${I.formatMoney(t.value)} a shot` : I.formatMoney(t.value);
      const stock = left === Infinity ? '' : left <= 0 ? '  (sold out until tomorrow)' : `  (${left} left today)`;
      const q = I.qualityWord(t.quality);
      lines.push(`  ${t.name}${q ? ` (${q})` : ''}: ${price}${stock}`);
    }
    if (sells.length < all.length) lines.push(`(${all.length - sells.length} older items not shown. Type "list all" to see them.)`);
    lines.push(`You have ${I.formatMoney(player.character.coins || 0)}.`);
    return player.send(lines.join('\n'));
  }

  // buy <item> | buy <ammo> <count>
  buy(player, rest) {
    const here = this.shopHere(player);
    if (!here) return player.send('There\'s no shop here.');
    const { roomId, shop } = here;
    const ch = player.character;
    const inv = this.game.inventory;
    inv.setUp(ch);
    const m = /^(.+?)(?:\s+(\d+))?$/.exec(String(rest || '').trim());
    if (!m) return player.send('Buy what?');
    const entry = this.findForSale(shop, m[1], ch);
    if (!entry) return player.send(`${cap(shop.name)} doesn't sell "${m[1]}". Type "list" to see what it does.`);
    const t = inv.templates[entry.item];
    const count = t.kind === 'ammo' ? Number(m[2] || DEFAULT_AMMO_BUY) : 1;
    if (count < 1) return player.send('Buy how many?');
    const left = this.left(roomId, shop, entry);
    if (left <= 0) return player.send(`${cap(t.name)}: sold out until tomorrow.`);
    if (count > left) return player.send(`Only ${left} left today.`);
    const cost = t.value * count;
    if ((ch.coins || 0) < cost) return player.send(`That costs ${I.formatMoney(cost)}, and you have ${I.formatMoney(ch.coins || 0)}.`);

    // Shot and powder joins any stack you already carry.
    const stack = t.kind === 'ammo' ? ch.inventory.find((i) => i.t === entry.item) : null;
    const fits = stack
      ? inv.fits(ch, [{ t: entry.item, n: stack.n + count }], [stack])
      : inv.fits(ch, [t.kind === 'ammo' ? { t: entry.item, n: count } : { t: entry.item }]);
    if (!fits) return player.send('You have no room to carry it.');

    ch.coins -= cost;
    if (stack) stack.n += count;
    else ch.inventory.push(t.kind === 'ammo' ? { t: entry.item, n: count } : { t: entry.item });
    if (entry.stock !== null) {
      this.stockFor(roomId, shop).left[entry.item] = left - count;
      this.save();
    }
    this.game.save(player);
    const what = t.kind === 'ammo' ? `${count} shots of ${t.name}` : t.name;
    return player.send(`You buy ${what} for ${I.formatMoney(cost)}. You have ${I.formatMoney(ch.coins)} left.`);
  }

  sell(player, word) {
    const here = this.shopHere(player);
    if (!here) return player.send('There\'s no shop here.');
    const ch = player.character;
    const inv = this.game.inventory;
    inv.setUp(ch);
    if (!word) return player.send('Sell what?');
    const item = inv.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}". (Remove things you're wearing first.)`);
    const pay = this.offer(here.shop, item);
    if (pay === null) return player.send(`${cap(here.shop.name)} won't buy ${inv.name(item)}.`);
    if (pay <= 0) return player.send(`${cap(inv.name(item))} isn't worth anything here.`);
    const t = inv.t(item);
    if (t && t.kind === 'bag' && !inv.fits(ch, [], [item])) return player.send('Not that bag: everything in it wouldn\'t fit without it.');
    ch.inventory.splice(ch.inventory.indexOf(item), 1);
    ch.coins = (ch.coins || 0) + pay;
    this.game.save(player);
    return player.send(`You sell ${inv.name(item)} for ${I.formatMoney(pay)}. You have ${I.formatMoney(ch.coins)}.`);
  }

  value(player, word) {
    const here = this.shopHere(player);
    if (!here) return player.send('There\'s no shop here.');
    const ch = player.character;
    const inv = this.game.inventory;
    inv.setUp(ch);
    if (!word) return player.send('Value what?');
    const item = inv.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}". (Remove things you're wearing first.)`);
    const pay = this.offer(here.shop, item);
    if (pay === null) return player.send(`${cap(here.shop.name)} wouldn't buy ${inv.name(item)}.`);
    if (pay <= 0) return player.send(`${cap(inv.name(item))} isn't worth anything here.`);
    return player.send(`${cap(here.shop.name)} would pay ${I.formatMoney(pay)} for ${inv.name(item)}.`);
  }
}

module.exports = { Shops, dayOf, SELL_SHARE };

// Shops: list, buy, sell, value. Build step 5, half B.
//
// Buying costs an item's full value. Selling pays a quarter of it; a shop
// pays 40% for what it likes and 10% for what it dislikes, and won't buy
// what it refuses (the user's rule). People the city trusts pay a little
// less and are paid a little more (standing.js, design/archive/factions-draft.md).
// Items with a stock ("x30" in the area file) run out and refill once a
// day by the real calendar, saved in data/shops.json so the day is right
// even after the server has been off.
//
// Barter shops ("barter: goods"; the tribe lands, approved by the user on
// 26 November 2026, design/archive/tribe-lands-draft.md) take trade goods instead
// of coins. Any trade good counts as one. A weapon or a chest piece costs
// 5 goods (about an hour of hunting the region's animals), head and legs
// 3, other armour 2, a potion 1. They don't buy anything for coins.
//
// Shopkeepers talk (approved 26 November 2026,
// design/archive/shopkeeper-talk-draft.md): "talk <name>" (or "talk" in a shop)
// gives a greeting and a numbered menu from shop-talk.js; "ask <number>"
// picks from it; the last choice is Trade, the same as "list" (and
// "trade" works at any shop). Talking never changes prices or stock.
const I = require('./items');
const TALK = require('./shop-talk');
const { currentRoom } = require('./config');

const SELL_SHARE = { normal: 0.25, likes: 0.4, dislikes: 0.1 };
const DEFAULT_AMMO_BUY = 10;

// What an item costs in trade goods at a barter shop.
function goodsPrice(t) {
  if (t.kind === 'weapon') return 5;
  if (t.kind === 'armour') return t.slot === 'chest' ? 5 : ['head', 'legs'].includes(t.slot) ? 3 : 2;
  if (t.kind === 'shield') return 3;
  return 1;
}
const goodsWord = (n) => `${n} ${n === 1 ? 'good' : 'goods'}`;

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

  // The trade goods you carry.
  tradeGoods(ch) {
    const inv = this.game.inventory;
    return ch.inventory.filter((i) => { const t = inv.t(i); return t && t.trade && !t.unique; });
  }

  noCoins(shop) {
    return `${cap(shop.name)} doesn't deal in coins: trade goods (hides, pelts and tusks) buy what's on the list.`;
  }

  matches(list, t, id) {
    return list.includes(t.kind) || list.includes(t.quality) || list.includes(id);
  }

  // What this many of an item cost you here, in copper bits.
  cost(ch, roomId, t, count = 1) {
    return Math.ceil((t.value * count * (100 - this.game.standing.discount(ch, roomId))) / 100);
  }

  // What an item costs you here in trade goods.
  goodsCost(ch, roomId, t) {
    return Math.max(1, goodsPrice(t) - this.game.standing.goodsOff(ch, roomId));
  }

  // What this shop would pay you for an item, or null if it won't buy it.
  offer(shop, item, ch = null, roomId = null) {
    const inv = this.game.inventory;
    const t = inv.t(item);
    if (!t) return null;
    if (this.matches(shop.refuses, t, item.t)) return null;
    const share = this.matches(shop.likes, t, item.t) ? SELL_SHARE.likes
      : this.matches(shop.dislikes, t, item.t) ? SELL_SHARE.dislikes : SELL_SHARE.normal;
    const count = t.kind === 'ammo' ? item.n || 0 : 1;
    const pay = Math.floor(t.value * count * share);
    return Math.floor((pay * (100 + this.game.standing.discount(ch, roomId))) / 100);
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

  // ---------- Talking ----------

  // The shopkeeper here, if they talk.
  keeperHere(player) {
    const here = this.shopHere(player);
    return here && TALK[here.roomId] ? TALK[here.roomId] : null;
  }

  // "talk <name>", or "talk" on its own in a shop. Returns false if
  // there's no shopkeeper here by that name, so others can answer.
  talk(player, word = '') {
    const keeper = this.keeperHere(player);
    if (!keeper) return false;
    const w = String(word).trim().toLowerCase();
    if (w && !keeper.keywords.includes(w) && !keeper.name.toLowerCase().split(/\s+/).includes(w)
      && !keeper.keywords.some((k) => k.startsWith(w))) return false;
    const { quests } = this.game;
    // Handing in work to a shopkeeper, or a question of theirs (Taras).
    if (quests.keeperFirst(player)) { player.shopMenu = null; return true; }
    player.shopMenu = { room: player.character.room };
    const { standing } = this.game;
    const { room } = player.character;
    standing.news(player, { shop: room });
    const lines = [standing.shopGreeting(player.character, room) || keeper.greet];
    keeper.topics.forEach((t, i) => lines.push(`  ${i + 1}. ${t.label}`));
    lines.push(`  ${keeper.topics.length + 1}. Trade`, '(Type "ask <number>", or "trade".)');
    const slime = this.game.slimes && this.game.slimes.atSmithy(player);
    if (slime) lines.push(slime);
    player.send(lines.join('\n'));
    quests.keeperWork(player);
    return true;
  }

  // "ask <number>": an answer from the menu, while you're still in the shop.
  ask(player, rest = '') {
    const keeper = this.keeperHere(player);
    const menu = player.shopMenu;
    if (!keeper || !menu || menu.room !== player.character.room) {
      player.shopMenu = null;
      return player.send('Talk to someone first ("talk <name>"), then "ask <number>".');
    }
    const n = Number(String(rest).trim());
    const last = keeper.topics.length + 1;
    if (!Number.isInteger(n) || n < 1 || n > last) return player.send(`Ask which? Type "ask 1" to "ask ${last}".`);
    if (n === last) return this.list(player);
    return player.send(keeper.topics[n - 1].text);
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
    const off = this.game.standing.discount(player.character, roomId);
    for (const e of sells) {
      const t = inv.templates[e.item];
      const left = this.left(roomId, shop, e);
      const price = shop.barter ? goodsWord(this.goodsCost(player.character, roomId, t))
        // Part of a copper bit off each shot can't be shown, so ten together.
        : t.kind === 'ammo' ? (off ? `${I.formatMoney(this.cost(player.character, roomId, t, 10))} for 10 shots` : `${I.formatMoney(t.value)} a shot`)
          : I.formatMoney(this.cost(player.character, roomId, t));
      const stock = left === Infinity ? '' : left <= 0 ? '  (sold out until tomorrow)' : `  (${left} left today)`;
      const q = I.qualityWord(t.quality);
      lines.push(`  {item}${t.name}{/}${q ? ` (${q})` : ''}: ${price}${stock}`);
    }
    if (sells.length < all.length) lines.push(`(${all.length - sells.length} older items not shown. Type "list all" to see them.)`);
    if (shop.barter) {
      const n = this.tradeGoods(player.character).length;
      lines.push(`You carry ${n} trade ${n === 1 ? 'good' : 'goods'}.`);
      if (this.game.standing.goodsOff(player.character, roomId)) lines.push('(Prices for a friend: one good less each, but never below one.)');
    } else {
      if (off) lines.push(`(Your prices: ${off}% off, for your standing in the city.)`);
      lines.push(`You have ${I.formatMoney(player.character.coins || 0)}.`);
    }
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
    // Poisons are sold only to those who know Use Poison (design/archive/player-conditions-draft.md).
    if (t.coats && this.game.usePoison && !this.game.usePoison.knows(ch)) return player.send(`${cap(shop.name)} won't sell poison to someone who doesn't know how to use it. (Rogues learn Use Poison at 15, scouts at 25.)`);
    const second = inv.secondUnique(ch, { t: entry.item });
    if (second) return player.send(second);
    const count = t.kind === 'ammo' ? Number(m[2] || DEFAULT_AMMO_BUY) : 1;
    if (count < 1) return player.send('Buy how many?');
    const left = this.left(roomId, shop, entry);
    if (left <= 0) return player.send(`${cap(t.name)}: sold out until tomorrow.`);
    if (count > left) return player.send(`Only ${left} left today.`);
    if (shop.barter) return this.barterBuy(player, here, entry, t, left);
    const cost = this.cost(ch, roomId, t, count);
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

  // Buying one item for trade goods (no ammunition at barter shops).
  barterBuy(player, { roomId, shop }, entry, t, left) {
    const ch = player.character;
    const inv = this.game.inventory;
    const cost = this.goodsCost(ch, roomId, t);
    const goods = this.tradeGoods(ch);
    if (goods.length < cost) return player.send(`That costs ${goodsWord(cost)}, and you carry ${goodsWord(goods.length)}.`);
    const paid = goods.slice(0, cost);
    if (!inv.fits(ch, [{ t: entry.item }], paid)) return player.send('You have no room to carry it.');
    const names = paid.map((i) => inv.name(i));
    for (const i of paid) ch.inventory.splice(ch.inventory.indexOf(i), 1);
    ch.inventory.push({ t: entry.item });
    if (entry.stock !== null) {
      this.stockFor(roomId, shop).left[entry.item] = left - 1;
      this.save();
    }
    this.game.save(player);
    const rest = this.tradeGoods(ch).length;
    const what = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
    return player.send(`You trade ${what} for ${t.name}. You carry ${goodsWord(rest)} now.`);
  }

  // A shop with "buys: nothing" (the grey zone's stores; the user's
  // wording, 27 November 2026).
  notBuying(player) {
    const keeper = this.keeperHere(player);
    return `"I'm not buying anything today," says ${keeper ? keeper.name : 'the shopkeeper'}.`;
  }

  // A class kit item: trainer's issue, which shops won't buy (the user's
  // pick, 27 November 2026, "Shops won't buy them").
  notKit(player) {
    const keeper = this.keeperHere(player);
    return `"That's trainer's issue. I can't buy it," says ${keeper ? keeper.name : 'the shopkeeper'}.`;
  }

  sell(player, word) {
    const here = this.shopHere(player);
    if (!here) return player.send('There\'s no shop here.');
    if (here.shop.barter) return player.send(this.noCoins(here.shop));
    if (here.shop.buysNothing) return player.send(this.notBuying(player));
    const ch = player.character;
    const inv = this.game.inventory;
    inv.setUp(ch);
    if (!word) return player.send('Sell what?');
    const item = inv.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}". (Remove things you're wearing first.)`);
    if (item.kit) return player.send(this.notKit(player));
    if (inv.isUnique(item)) return player.send(inv.yoursAlone(item));
    const pay = this.offer(here.shop, item, ch, here.roomId);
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
    if (here.shop.barter) return player.send(this.noCoins(here.shop));
    if (here.shop.buysNothing) return player.send(this.notBuying(player));
    const ch = player.character;
    const inv = this.game.inventory;
    inv.setUp(ch);
    if (!word) return player.send('Value what?');
    const item = inv.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}". (Remove things you're wearing first.)`);
    if (item.kit) return player.send(this.notKit(player));
    if (inv.isUnique(item)) return player.send(inv.yoursAlone(item));
    const pay = this.offer(here.shop, item, ch, here.roomId);
    if (pay === null) return player.send(`${cap(here.shop.name)} wouldn't buy ${inv.name(item)}.`);
    if (pay <= 0) return player.send(`${cap(inv.name(item))} isn't worth anything here.`);
    return player.send(`${cap(here.shop.name)} would pay ${I.formatMoney(pay)} for ${inv.name(item)}.`);
  }
}

// Problems with shop-talk.js: every entry must be a shop room, with a
// name, keywords, a greeting and at least one topic.
function validateTalk(rooms, talk = TALK) {
  const errors = [];
  for (const [room, k] of Object.entries(talk)) {
    if (!rooms[room]) errors.push(`shop-talk: "${room}" isn't a room.`);
    else if (!rooms[room].shop) errors.push(`shop-talk: "${room}" isn't a shop.`);
    if (!k.name || !Array.isArray(k.keywords) || !k.keywords.length || !k.greet) errors.push(`shop-talk: "${room}" needs a name, keywords and a greeting.`);
    if (!Array.isArray(k.topics) || !k.topics.length || k.topics.some((t) => !t.label || !t.text)) errors.push(`shop-talk: "${room}" needs topics, each with a label and text.`);
  }
  return errors;
}

module.exports = { Shops, dayOf, SELL_SHARE, goodsPrice, validateTalk };

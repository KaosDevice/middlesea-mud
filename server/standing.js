// Standing: what the city, the camps and the free giants think of you.
// Approved by the user on 23 December 2026 ("Build it";
// design/archive/factions-draft.md). Each group has a number that only goes up:
// 10 for each of its stories you finish (5 for a short side story, the
// user's pick), 10 for a choice in its favor, 5 the first time you beat an enemy of its, and 1 for each patrol. It
// changes greetings, city prices and Brannoc's, and a friend gets one gift.
// Only favors for friends are kept from strangers (quests with "friends"),
// and nothing here touches a fight.
//
// Stories are counted from the character's list of finished quests, so
// characters from before this have their points already. The rest is saved
// on the character: standing = { patrols: { group: n }, foes: { monster:
// true }, choices: { id: option }, gifts: { group: true }, told: { ... } }.
const TALK = require('./shop-talk');

const POINTS = { story: 10, side: 5, choice: 10, foe: 5, patrol: 1 };
const RANKS = [
  { id: 'friend', at: 50, are: 'a friend' },
  { id: 'trusted', at: 25, are: 'trusted' },
  { id: 'known', at: 10, are: 'known' },
  { id: 'stranger', at: 0, are: 'not known yet' },
];
// City shops: how much less you pay, and how much more they pay you (%).
const DISCOUNT = { friend: 10, trusted: 5 };

const GROUPS = {
  city: {
    name: 'Iron Torvah', thinks: 'Iron Torvah thinks',
    people: ['vorta', 'danek', 'dorn', 'harg', 'karl', 'brakka', 'petr', 'morak', 'bogdan', 'radka', 'grusha', 'rusk', 'taras', 'dorotka'],
    // Vesna, in her back cellar, answers to nobody.
    shops: ['west-square/ivas-goods', 'west-square/broznez-smithy', 'west-square/pell-tailor', 'west-square/icebreak-powder', 'west-square/kos-apothecary'],
    foes: ['sewer/krupa'],
    gift: {
      from: 'vorta',
      item: 'west-square/gate-belt',
      text: 'Captain Vorta unhooks a belt from the nail behind the door. "It was going to the next guard I took on. You\'ve done more for this gate than most of them, so it\'s yours. The buckle sticks. You get used to it."',
    },
  },
  camps: {
    name: 'The camps', thinks: 'The camps think',
    people: ['kesh', 'urza', 'mirka', 'toruk', 'halka', 'sanna', 'runa', 'aila', 'osku'],
    shops: ['tribe-lands/crossing-camp'],
    foes: ['hill-fort/grell'],
    gift: {
      from: 'kesh',
      item: 'near-tundra/camp-cord',
      text: 'Kesh ties a beaded cord round your wrist, and pulls the knot tight. "One bead from each camp. I had to ask for them, and nobody said no. Mirka sent two and wants one back."',
    },
  },
  giants: {
    name: 'The free giants', thinks: 'The free giants think',
    people: ['gritha', 'oskel', 'signe'],
    shops: [],
    foes: ['rampart/ymra'],
    gift: {
      from: 'gritha',
      item: 'rampart/grithas-thimble',
      text: 'Gritha takes a thimble off her finger and sets it down in front of you. It comes up to your knee. "I\'ve got another. My mother wore that one sewing for all of us, and she never once got pricked. Put something in it, or put it on your head. It\'s yours."',
    },
  },
};

// Two choices, each made once with "ask 1" or "ask 2" (the draft, section
// 5). person: who asks. ready: what must have happened first. room: shown
// afterwards with "look" there. says: said once, the next time you talk to
// that person or shopkeeper. An option without a group gives no points.
const CHOICES = {
  'two-loads': {
    person: 'olen-out',
    foe: 'hill-fort/grell',
    text: '"There\'s two loads in that shed worth moving, and I\'ve got one team," says Olen. "There\'s the meal I was bringing up when they took me. That was for the camps. And there\'s smith\'s iron, and that\'s Ondra Broznez\'s, paid for in the spring. You did the hard part. You say which goes first."',
    options: [
      {
        label: 'The meal, to the camps', group: 'camps',
        text: '"The meal, then," says Olen, and starts loading sacks. "I\'ll come back for the iron. Ondra Broznez has waited since spring. Another week won\'t kill anybody, though I\'ll let you tell her that." He clicks his tongue, and the dogs lean into the harness.',
        room: { id: 'tribe-lands/crossing-camp', text: 'Sacks of meal are stacked by the fire, under a hide.' },
        says: { shop: 'tribe-lands/crossing-camp', text: '"Olen came in with the meal," says Brannoc. "He says you sent him here first." He ties a knot in the cord, and shows you which one it is.' },
      },
      {
        label: 'The iron, to the city', group: 'city',
        text: '"The iron, then," says Olen, and starts dragging bars. "I\'ll come back for the meal. The camps have got fish. They\'ll be sick of fish, but they\'ve got it." He clicks his tongue, and the dogs lean into the harness.',
        room: { id: 'west-square/broznez-smithy', text: 'Bars of new iron are stacked by the door, still tied with sledge rope.' },
        says: { shop: 'west-square/broznez-smithy', text: '"My iron came," says Ondra Broznez. "Half a year late, but it came. The driver says that was you. There are people who\'ve worked for me ten years and never got a delivery through."' },
      },
    ],
  },
  'one-small-collar': {
    person: 'oskel',
    quest: 'small-collars',
    text: 'Oskel reaches into the drain behind him and brings out one small brass collar. "I kept one. I thought I\'d throw it in the sea. Then I thought, somebody ought to see it. Then I thought, if your people see it, they\'ll look at Gritha and think of this. I don\'t know what to do with it. What would you do?"',
    options: [
      {
        label: 'Send it to Sergeant Dorn, on the east wall', group: 'city',
        text: '"All right," says Oskel. "Then they\'ll know what to watch for." He wraps it in a sock. "I\'ll give it to the captain with the ship. She shouts at me, but she shouts at everybody."',
        room: { id: 'west-square/east-wall', text: 'A small brass collar hangs from a nail by the winch.' },
        says: { person: 'dorn', text: '"That came on the Goose, in a sock," says Sergeant Dorn, and nods at the collar on the nail. "I had every guard on this wall try it on. It fits all of them. They\'ve stopped asking me why we count ships."' },
      },
      {
        label: 'Give it to Gritha, to put away', group: 'giants',
        text: '"All right," says Oskel. "She\'ll know where to put it." He looks at it a bit longer, and puts it in his pocket. "I\'ll take it over tonight. She does a stew."',
        room: { id: 'rampart/low-door', text: 'There is a patch of new mortar in the wall beside the fire.' },
        says: { person: 'gritha', text: '"It\'s in the wall," says Gritha, "with a good thick bed of mortar on it. Your people have got enough reasons to be afraid of us. They don\'t need one they can hold."' },
      },
    ],
  },
  // The Short Count (design/archive/short-count-draft.md): what goes in Taras's book.
  // Neither is the right answer, so neither gives points.
  'the-book': {
    person: 'taras',
    quest: 'short-count',
    text: '"Four people have told me what a brave thing it was," says Taras. "It was. It was also three of the king\'s kegs. I\'ve got to write something in the book. If I write the truth, the lad stands in front of the magistrate. If I write that the miners\' guild bought them, Bogdan will sign for it. He\'s offered. Then nobody asks. I\'ve never put a lie in that book. What would you do?"',
    options: [
      {
        label: 'Write the truth',
        text: 'Taras writes it down, all of it, and blows on the ink. "There," he says. Stevko has gone pale under the soot, but he nods. The magistrate sees him the same afternoon. He\'s fined the price of the powder, and he\'s to work it off with the blast engineers, who say he has a lot to learn.',
        room: { id: 'west-square/icebreak-powder', text: 'Three slips of paper are pinned up behind the counter. Each says "one keg, will pay", and each is stamped "paid".' },
        says: { shop: 'west-square/icebreak-powder', text: '"He wouldn\'t speak to me for a week," says Taras. "Then he came to supper, and told me about fuses for two hours. I think he likes it."' },
      },
      {
        label: 'Let Bogdan sign for it',
        text: 'Taras writes a short line and turns the book round, so that he doesn\'t have to look at it while the ink dries. Bogdan comes down from the adit and signs. "Good powder," he says, to nobody in particular. Stevko keeps his job. He\'ll pay his uncle back a little each week.',
        room: { id: 'west-square/icebreak-powder', text: 'Stevko Icebreak is stacking kegs at the back. He counts each one out loud.' },
        says: { shop: 'west-square/icebreak-powder', text: '"Every evening I count, and every evening it\'s right," says Taras. "And then I turn back to that page and have a look at it."' },
      },
    ],
  },
  // Overdue (design/archive/airship-draft.md): what Petr tells the agent. No points.
  'the-agent': {
    person: 'petr',
    quest: 'overdue',
    text: '"He\'s buying me dinner again tonight," says Petr. "I can tell him no airship has tied up at my mooring this autumn. That\'s true. He\'ll write her off and go home, and she\'s theirs, near enough. They\'d have to stay away from the Seven Cities, though. Or I show him the book. He\'ll see there\'s money in us after all, and he\'ll also see who\'s got his ship. What would you do?"',
    options: [
      {
        label: 'Say no airship has tied up',
        text: '"It\'s a very truthful sort of lie," says Petr. He has the fish. The next morning Ottavio Prell pays his bill, asks for a receipt, and goes home on the first ship that will take him.',
        room: { id: 'west-square/gulls-rest', text: 'The table with the view of the quay is empty. There\'s an airship drawn on it, very small, in pencil.' },
        says: { person: 'petr', text: '"They want to call here four times a year," says Petr. "After dark. I\'ve told them I go to bed early."' },
      },
      {
        label: 'Show the agent the book',
        text: 'Petr puts the book on the table between the plates. Ottavio Prell reads it, and gets out the other notebook, and adds something up. He adds it up again. "They told us it was all turnips here," he says. He docks the crew a season\'s pay for taking the ship, and puts the route back.',
        room: { id: 'west-square/gulls-rest', text: 'Ottavio Prell\'s table has a card on it: RESERVED, SPRING. Morak has put a plate on top of it.' },
        says: { person: 'petr', text: '"She\'s on the list again," says Petr. "Spring, twice in summer, and autumn. Captain Candro says a season\'s pay was cheap. She\'s told them so, too, which I wouldn\'t have."' },
      },
    ],
  },
  // Washed Hands (design/archive/washed-hands-draft.md): where Arvo lives. No points.
  'arvos-place': {
    person: 'toruk',
    quest: 'washed-hands',
    text: '"Half of them say Arvo can stay and work for the families of the dead," says Toruk. "The other half can\'t look at him. Sanna says she\'ll have him, out on the ice. He says he\'ll do whichever he\'s told. I can\'t choose, I\'m his brother. They want you to say, because you\'re a friend and you\'re nobody\'s cousin. What would you do?"',
    options: [
      {
        label: 'Let him stay and work for the families',
        text: '"All right," says Toruk. He goes and tells them, and there\'s some shouting, and then there isn\'t. Arvo picks up two buckets and asks somebody where they\'d like the water.',
        room: { id: 'tribe-lands/antler-camp', text: 'Arvo is carrying water from tent to tent. He leaves it at the door.' },
        says: { person: 'toruk', text: '"Old Ketta threw the water at him, the first week," says Toruk. "Now she just tells him he\'s late."' },
      },
      {
        label: 'Let him go to Sanna\'s hunters',
        text: '"All right," says Toruk. He goes and tells them, and nobody argues. "She says I can have him back for a week each spring." He walks Arvo up to Halka\'s sled himself, and carries his bag.',
        room: { id: 'northern-sea/hunters-camp', text: 'Arvo is mending a seal net. He has two boots on, and they nearly match.' },
        says: { person: 'sanna', text: '"He talks to the dogs all day, and he can\'t fish," says Sanna. "I\'d miss him, though."' },
      },
    ],
  },
  // The Big Pot (design/archive/big-pot-draft.md): what happens to it. No points.
  'grithas-pot': {
    person: 'gritha',
    quest: 'big-pot',
    text: 'There\'s a drum-runner at the door, holding an empty bowl. She has walked down by herself. "The spears get the ox," she says. "We got the soup." Gritha gives her stew, and watches her eat it, and comes over to you. "I hadn\'t thought of that," she says. "It\'s my pot. But there are more young ones up there than there are down here. If I send it up every other day, mine go short, and I\'m feeding people who\'d put them back under a net. What would you do?"',
    options: [
      {
        label: 'Keep the pot here',
        text: '"Then it stays," says Gritha. She fills the drum-runner\'s bowl again. "Tell the others where the door is," she says to her. "It\'s twenty feet high. They\'ll find it."',
        room: { id: 'rampart/low-door', text: 'A copper pot as big as a hay cart hangs over the fire. There\'s a line for it.' },
        says: { person: 'gritha', text: '"Four more came down last night," says Gritha. "They said they were only here for the stew. I\'ve given them blankets."' },
      },
      {
        label: 'Send it up every other day',
        text: '"Then it goes up," says Gritha. "Every other day, and it comes back clean." The drum-runner says she\'ll tell the cook. Gritha looks at the bread pan, and sighs, and gets the flour out.',
        room: { id: 'rampart/low-door', text: 'There\'s an empty hook over the fire. The pot has gone up the hill today.' },
        says: { person: 'oskel', text: '"I carry it up and I carry it down," says Oskel. "The young ones help me now. Two of them forgot to go back."' },
      },
    ],
  },
};

const groupOf = (pid) => Object.keys(GROUPS).find((g) => GROUPS[g].people.includes(pid)) || null;
const groupOfShop = (room) => Object.keys(GROUPS).find((g) => GROUPS[g].shops.includes(room)) || null;

class Standing {
  constructor(game) {
    this.game = game;
  }

  state(ch) {
    if (!ch.standing || typeof ch.standing !== 'object') ch.standing = {};
    for (const k of ['patrols', 'foes', 'choices', 'gifts', 'told']) if (!ch.standing[k] || typeof ch.standing[k] !== 'object') ch.standing[k] = {};
    return ch.standing;
  }

  // ---------- Points and ranks ----------

  points(ch, group) {
    const st = this.state(ch);
    const { quests } = this.game;
    const stories = Object.keys(quests.state(ch).done).map((id) => quests.quest(id))
      .filter((q) => q && !q.daily && groupOf(q.giver) === group)
      .reduce((sum, q) => sum + (q.side ? POINTS.side : POINTS.story), 0);
    const foes = GROUPS[group].foes.filter((id) => st.foes[id]).length;
    const choices = Object.entries(st.choices)
      .filter(([id, n]) => CHOICES[id] && (CHOICES[id].options[n] || {}).group === group).length;
    return stories + choices * POINTS.choice + foes * POINTS.foe + (st.patrols[group] || 0) * POINTS.patrol;
  }

  rank(ch, group) {
    const p = this.points(ch, group);
    return RANKS.find((r) => p >= r.at);
  }

  // Notes where you stand; call what it returns after something changed, and
  // it says so. Friends aren't told about every patrol.
  watch(player) {
    const ch = player.character;
    const before = Object.keys(GROUPS).map((g) => [g, this.points(ch, g), this.rank(ch, g)]);
    return () => {
      for (const [g, points, rank] of before) {
        if (rank.id === 'friend' || this.points(ch, g) <= points) continue;
        const now = this.rank(ch, g);
        player.send(`(${GROUPS[g].thinks} better of you.${now === rank ? '' : ` You are ${now.are} there.`})`);
      }
    };
  }

  patrol(ch, giver) {
    const g = groupOf(giver);
    if (g) this.state(ch).patrols[g] = (this.state(ch).patrols[g] || 0) + 1;
  }

  // An enemy of a group, the first time you beat it.
  onKill(player, monster) {
    const { foes } = this.state(player.character);
    if (foes[monster.template] || !Object.values(GROUPS).some((g) => g.foes.includes(monster.template))) return;
    const tell = this.watch(player);
    foes[monster.template] = true;
    tell();
    this.game.save(player);
  }

  // ---------- Greetings and gifts ----------

  // What someone says to a trusted visitor or a friend, if they have it.
  greeting(ch, who, group) {
    if (!group || !who) return null;
    const { id } = this.rank(ch, group);
    return (id === 'friend' && who.friend) || (id === 'trusted' && who.trusted) || null;
  }

  personGreeting(ch, pid) {
    return this.greeting(ch, this.game.quests.script.people[pid], groupOf(pid));
  }

  shopGreeting(ch, room) {
    return this.greeting(ch, TALK[room], groupOfShop(room));
  }

  // What came of a choice, said once by the person or shopkeeper it touched.
  news(player, where) {
    const st = this.state(player.character);
    for (const [id, n] of Object.entries(st.choices)) {
      const o = CHOICES[id] && CHOICES[id].options[n];
      if (!o || st.told[id] || !((where.person && o.says.person === where.person) || (where.shop && o.says.shop === where.shop))) continue;
      st.told[id] = true;
      player.send(o.says.text);
      this.game.save(player);
    }
  }

  gift(player, pid) {
    const ch = player.character;
    const g = groupOf(pid);
    if (!g || GROUPS[g].gift.from !== pid || this.state(ch).gifts[g] || this.rank(ch, g).id !== 'friend') return;
    this.state(ch).gifts[g] = true;
    player.send(GROUPS[g].gift.text);
    this.game.quests.receive(player, GROUPS[g].gift.item);
    this.game.save(player);
  }

  // ---------- Choices ----------

  // Waiting for this character to decide?
  pending(ch, id) {
    const c = CHOICES[id];
    const st = this.state(ch);
    if (!c || st.choices[id] !== undefined) return false;
    return c.foe ? Boolean(st.foes[c.foe]) : Boolean(this.game.quests.state(ch).done[c.quest]);
  }

  // "talk" to someone with a choice for you: they ask it last. True if they
  // have one.
  offer(player, pid) {
    const id = Object.keys(CHOICES).find((x) => CHOICES[x].person === pid && this.pending(player.character, x));
    if (!id) return false;
    player.choice = { id, room: player.character.room };
    player.send([CHOICES[id].text, ...CHOICES[id].options.map((o, i) => `  ${i + 1}. ${o.label}`), '(Type "ask 1" or "ask 2". You choose once.)'].join('\n'));
    return true;
  }

  // "ask <number>" while a choice is open. Returns false if there isn't one.
  ask(player, rest = '') {
    const ch = player.character;
    const open = player.choice;
    if (!open || open.room !== ch.room || !this.pending(ch, open.id)) { player.choice = null; return false; }
    const n = Number(String(rest).trim());
    const { options } = CHOICES[open.id];
    if (!Number.isInteger(n) || !options[n - 1]) { player.send('Type "ask 1" or "ask 2".'); return true; }
    player.choice = null;
    const tell = this.watch(player);
    this.state(ch).choices[open.id] = n - 1;
    player.send(options[n - 1].text);
    tell();
    this.game.save(player);
    return true;
  }

  describeRoom(player, roomId) {
    return Object.entries(this.state(player.character).choices)
      .map(([id, n]) => CHOICES[id] && CHOICES[id].options[n])
      .filter((o) => o && o.room.id === roomId)
      .map((o) => o.room.text);
  }

  // ---------- Prices ----------

  // The city's discount for you at this shop, in percent.
  discount(ch, room) {
    return ch && groupOfShop(room) === 'city' ? DISCOUNT[this.rank(ch, 'city').id] || 0 : 0;
  }

  // Trade goods off each item at Brannoc's.
  goodsOff(ch, room) {
    return ch && groupOfShop(room) === 'camps' && this.rank(ch, 'camps').id === 'friend' ? 1 : 0;
  }

  // ---------- Where you stand ----------

  describe(ch, group) {
    const p = this.points(ch, group);
    const rank = this.rank(ch, group);
    const next = RANKS[RANKS.indexOf(rank) - 1];
    return `${GROUPS[group].name}: ${rank.are}${next && p ? ` (${p} of ${next.at})` : ''}.`;
  }

  scoreLines(ch) {
    const groups = Object.keys(GROUPS).filter((g) => this.points(ch, g) > 0);
    return groups.length ? [`Standing: ${groups.map((g) => this.describe(ch, g)).join(' ')}`] : [];
  }

  show(player) {
    const ch = player.character;
    return player.send(['Where you stand:', ...Object.keys(GROUPS).map((g) => `  ${this.describe(ch, g)}`),
      '(Their stories count most, then patrols and beating their enemies. "help standing" says more.)'].join('\n'));
  }
}

// Problems with the data above, checked against the loaded world and quests.
function validateStanding(script, world) {
  const errors = [];
  const { people, quests } = script;
  const { rooms, monsters, items } = world;
  const bad = (text) => errors.push(`standing: ${text}`);
  for (const [g, group] of Object.entries(GROUPS)) {
    for (const p of group.people) if (!people[p] || (!people[p].keeper && !people[p].trusted) || (!people[p].keeper && !people[p].friend)) bad(`"${p}" (${g}) needs to exist, with "trusted" and "friend" greetings.`);
    for (const r of group.shops) if (!TALK[r] || !TALK[r].trusted || !TALK[r].friend) bad(`shop "${r}" (${g}) needs "trusted" and "friend" greetings.`);
    for (const m of group.foes) if (!monsters[m]) bad(`no monster "${m}".`);
    if (!items[group.gift.item] || !group.people.includes(group.gift.from)) bad(`the gift of "${g}" needs a real item and giver.`);
  }
  for (const [id, c] of Object.entries(CHOICES)) {
    if (!people[c.person] || (c.foe ? !monsters[c.foe] : !quests[c.quest])) bad(`choice "${id}" needs a real person, and a monster or quest.`);
    for (const o of c.options) {
      if ((o.group && !GROUPS[o.group]) || !rooms[o.room.id]) bad(`choice "${id}": "${o.label}" needs a real group and room.`);
      if (o.says.person ? !people[o.says.person] : !TALK[o.says.shop]) bad(`choice "${id}": nobody to say what came of "${o.label}".`);
    }
  }
  return errors;
}

module.exports = { Standing, GROUPS, CHOICES, POINTS, RANKS, DISCOUNT, groupOf, validateStanding };

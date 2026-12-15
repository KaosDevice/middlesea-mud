// Quest givers and quests: plain data, kept apart from the code so it is
// easy to edit (build step 8). Claude's draft of all the text, approved by
// the user on 25 November 2026 (design/quests-draft.md): three daily
// patrols for Captain Vorta and one story for Fire Master Harg, in the
// western road area (areas/west-road.txt).
//
// people: who can be talked to ("talk <name>"). Each stands in one room.
//   name, keywords, room, here (shown with "look"), greet (said before an
//   offer), nothing (said when there's no work). onlyFor: a quest id; the
//   person is only there for characters on that quest. onlyAfter: a quest id;
//   only there for characters who have finished it (Issa). hereDone: { quest,
//   text }: shown instead of "here" once you've finished that quest;
//   doneGreet and doneDescription work the same way.
//
// quests: { id: quest }. A quest:
//   giver: a person's id. title. daily: true for patrols (again 24 real
//   hours after you hand one in); otherwise a story quest, done once.
//   level: the suggested level (shown, not enforced). maxLevel: not
//   offered to characters above it (shown); once taken, it can be finished.
//   offer: what the giver says when offering it. accept: said on "accept".
//   after: a quest id; not offered until you have finished that quest
//   (Petr's daily after Brakka's story, 30 November 2026).
//   steps: done in order (see below). handIn: said when you hand it in.
//   reward: { coins (copper bits), xp, items: [item ids] }.
//
// Steps. Each has "journal": what your journal says to do next, and may
// have "done": a line shown when the step is finished.
//   { type: 'kill', monster: 'area/id', count }  kill that many.
//   { type: 'bring', item: 'area/id', count }  have them on you; the
//       giver takes them when you hand the quest in.
//   { type: 'go', room: 'area/id' }  get there.
//   { type: 'talk', person: id }  "talk" to that person.
//   { type: 'task', room, hint, and any of: fight: { monster, and optionally
//       count (how many to kill; 1 if left out) and text (said when it's done) },
//       sneak: text, talk: text, pray: text, study: { read: [words], text } }
//       solved the grey zone's ways: kill, sneak, say, pray or read.
//       blocks: { dir, text } (optional) stops you going that way while
//       the task is the step you're on.
// After the last step, you return to the giver and "talk" to hand in.

// Halka Long-Track runs the sled to the sea ice.
const HALKA = 'Halka doesn\'t look up from the harness. "I run to the sea ice and back. Say \'travel sea\' when you\'re ready. The hunters out there are my mother\'s people, and some of them are missing. And mind yourself. Out there the bears are the easy part."';

module.exports = {
  people: {
    vorta: {
      name: 'Captain Tyrus Vorta',
      keywords: ['vorta', 'tyrus', 'captain'],
      room: 'west-square/west-gate',
      here: 'Captain Tyrus Vorta of the militia stands in the gateway with a slate of duty rosters, watching the road.',
      description: 'A lean human captain of the militia in dark wool, with a slate of duty rosters under one arm and a sword that has seen use. Vorta watches the road west the way a farmer watches the sky.',
      greet: 'Captain Vorta looks you over. "Another one out of the fog. Good. The militia always needs hands."',
      nothing: '"Nothing for you today," says Captain Vorta. "Come back tomorrow; the road never stays quiet for long."',
    },
    harg: {
      name: 'Fire Master Harg',
      keywords: ['harg', 'fire', 'master', 'priest'],
      room: 'west-square/krakatal-temple',
      here: 'Fire Master Harg, high priest of Krakatal, tends the forge, sleeves rolled to the shoulder.',
      description: 'A broad dwarf, high priest of Krakatal, sleeves rolled to the shoulder and forearms scarred white by sparks. Harg\'s beard is braided tight against the fire, and the hammer at Harg\'s belt is worn smooth with use.',
      greet: 'Fire Master Harg looks up from the coals. "Krakatal\'s fire burns for anyone willing to work. Are you?"',
      nothing: 'Fire Master Harg turns back to the forge. "Not today. The fire will tell me when I need you."',
    },
    danek: {
      name: 'Corporal Ilka Danek',
      keywords: ['danek', 'ilka', 'corporal', 'sentry'],
      room: 'west-road/watchtower',
      here: 'Corporal Ilka Danek of the militia warms both hands at the brazier by the door.',
      description: 'A wiry human corporal of the militia, wrapped in a cloak that has been rained on too often. Danek keeps both hands near the brazier and both eyes on the road.',
      greet: 'Corporal Danek nods to you.',
      nothing: 'Corporal Danek nods. "Quiet out here, mostly. Mind the wolves."',
    },
    // Karl of the Pig and Shield (the user's report, 29 November 2026:
    // "karl isn't in the pig and shield"; lines approved). One daily, the
    // cellar rats (below).
    karl: {
      name: 'Karl',
      keywords: ['karl', 'innkeeper', 'keeper'],
      room: 'west-square/pig-and-shield',
      here: 'Karl stands behind the long table, wiping a mug that is already clean.',
      description: 'A broad, slow-spoken human with forearms like hams, and a face that remembers everyone who has ever owed him a copper. He keeps one eye on the door and one on the hearth.',
      greet: 'Karl looks at you a moment, the way he looks at everyone, as if filing you away.',
      nothing: 'Karl looks at you a moment, the way he looks at everyone, as if filing you away. "Sit by the fire. You\'ll mend faster in here than out there. And no, I won\'t say which came first, the pig or the shield."',
    },
    // ---------- Dockside (the user, 30 November 2026; design/ice-crabs-draft.md) ----------
    // The half-orc barkeep was the user's idea ("the barkeep could even be
    // our quest giver"); the name and lines are Claude's, approved. Petr
    // Solny is the approved cast's dockmaster, on Dockside since Sea Square
    // isn't built.
    brakka: {
      name: 'Brakka Ironfin',
      keywords: ['brakka', 'ironfin', 'barkeep', 'keeper'],
      room: 'west-square/ice-devils-horn',
      here: 'Brakka Ironfin is behind the bar, pouring a beer and listening to the fishers complain.',
      description: 'A broad half-orc with a shaved head, a gold ring through one tusk, and forearms covered in old net scars. Brakka fished these waters for twenty years before buying the tavern, and still checks the sky through the window every few minutes.',
      greet: 'Brakka Ironfin sets down the jug and leans on the bar.',
      nothing: '"Sit down, warm up, buy something," says Brakka Ironfin. "The horn? An ice devil\'s. No, I won\'t say who killed it."',
    },
    petr: {
      name: 'Petr Solny',
      keywords: ['petr', 'solny', 'dockmaster'],
      room: 'west-square/dockside',
      here: 'Petr Solny, the dockmaster, is here, checking a list of barrels against his ledger.',
      description: 'A lean, gray-bearded human in an oilskin coat, with a ledger under one arm and a pencil behind each ear. He counts every barrel that comes off a boat and frowns at the ones that are short.',
      greet: 'Petr Solny looks up from the ledger.',
      nothing: '"Busy," says Petr Solny, without looking up. "Come back when I\'m not."',
    },
    // ---------- The near tundra (step 9; approved 26 November 2026) ----------
    urza: {
      name: 'Urza Two-Rivers',
      keywords: ['urza', 'two-rivers', 'guide'],
      room: 'west-square/two-rivers-yard',
      here: 'Urza Two-Rivers is here, between lessons, with a map of the near tundra scratched on a hide.',
      description: 'A rangy half-orc with a weathered face and two blue lines tattooed down one cheek, one for each river of a western tribe\'s home. Urza wears tundra furs even in the city, and has a bowstring always half-restrung.',
      greet: 'Urza Two-Rivers looks up from the bowstring. "Looking for tundra work? I have hunts for anyone who can travel."',
      nothing: '"Nothing today," says Urza Two-Rivers. "The tundra will have more work tomorrow."',
    },
    kesh: {
      name: 'Kesh',
      keywords: ['kesh', 'go-between'],
      room: 'near-tundra/winter-camp',
      here: 'Kesh, the half-orc go-between for the tribes, stands by the empty hole in the middle of the camp.',
      hereDone: { quest: 'stolen-post', text: 'Kesh, the half-orc go-between for the tribes, stands by the ancestor post in the middle of the camp.' },
      description: 'A half-orc in layered furs, with the beads of several tribes worked into one long braid. Kesh stands very still, the way people do when they are holding something in.',
      greet: 'Kesh looks at you for a long moment before speaking.',
      nothing: '"The camp is grateful," says Kesh. "Go well. When you are stronger, the tribes\' own camps lie far to the west, round the shoulder of the mountains. Travel there from the Tundra\'s Edge, east of here."',
    },
    // ---------- The old mines (step 9; approved 26 November 2026) ----------
    bogdan: {
      name: 'Bogdan Mardelve',
      keywords: ['bogdan', 'mardelve', 'foreman'],
      room: 'old-mines/adit',
      here: 'Bogdan Mardelve, foreman of the miners\' guild, leans on the barrier, listening to the dark.',
      description: 'A stocky dwarf foreman of the miners\' guild, his beard gray with rock dust and a lamp hooked to his belt. Bogdan keeps glancing past the barrier into the dark, frowning.',
      greet: 'Bogdan Mardelve looks you over. "You\'ve a light? Good. We\'ve work below."',
      nothing: '"Nothing for you today," says Bogdan Mardelve. "The mountain keeps its own hours."',
    },
    radka: {
      name: 'Engineer Radka Icebreak',
      keywords: ['radka', 'icebreak', 'engineer'],
      room: 'old-mines/adit',
      here: 'Engineer Radka Icebreak of the blast engineers\' guild sits on a crate, sorting fuses by length.',
      description: 'A neat, careful dwarf of the blast engineers\' guild, eyebrows singed short, fingers quick and steady. Radka sorts fuses by length and never once looks at the lamp.',
      greet: 'Radka Icebreak glances up without stopping. "Careful hands? I need careful hands."',
      nothing: '"Nothing needs blowing up or fixing today," says Radka Icebreak. "Come back tomorrow."',
    },
    // ---------- The tribe lands (step 9; approved 26 November 2026) ----------
    mirka: {
      name: 'Elder Mirka Grey-Gull',
      keywords: ['mirka', 'grey-gull', 'elder'],
      room: 'tribe-lands/fish-weir-camp',
      here: 'Elder Mirka Grey-Gull sits by the fire with a net across both knees, mending it without looking.',
      description: 'An old woman of the shore tribe, weathered as driftwood, with a net across both knees and hands that mend it without needing her eyes. Mirka watches the sea while she works.',
      greet: 'Mirka Grey-Gull looks up from the net. "A traveller from the city. Sit. The fishers always need a strong back."',
      nothing: '"Nothing today," says Mirka Grey-Gull. "The sea is quiet, and so are we."',
    },
    // Brannoc Many-Knots, the trader at the Crossing Camp, is a barter shop
    // (areas/tribe-lands.txt), not a quest person.
    toruk: {
      name: 'Hunt-leader Toruk Far-Spear',
      keywords: ['toruk', 'far-spear', 'hunt-leader', 'leader'],
      room: 'tribe-lands/antler-camp',
      here: 'Hunt-leader Toruk Far-Spear, a broad half-orc with a grey braid, leans on a spear taller than any of the others.',
      description: 'A broad half-orc with a gray braid and a hunter\'s scars, leaning on a spear taller than any of the others. Toruk looks at you the way he might judge a frozen lake: where it will hold, and where it won\'t.',
      greet: 'Toruk Far-Spear looks you up and down. "You carry a weapon like you know the end that bites. Good."',
      nothing: '"No hunt for you today," says Toruk Far-Spear. "Rest. The land will still be here."',
    },
    // ---------- The beast wastes (step 9; approved 28 November 2026) ----------
    dorn: {
      name: 'Sergeant Ilka Dorn',
      keywords: ['dorn', 'ilka', 'sergeant'],
      room: 'west-square/east-wall',
      here: 'Sergeant Ilka Dorn is here, watching the wastes.',
      description: 'A broad, weathered woman in a guard\'s mail coat with the city\'s iron tower on the chest, a crossbow propped beside her. Names are chalked on the parapet behind her, and some are crossed out.',
      greet: 'Sergeant Dorn looks round. "Want to go over? We lower you on the rope. To come back, say \'rope\' from the bottom and we\'ll haul you up. Don\'t make us wait in the cold."',
      nothing: '"Nothing for you today," says Sergeant Dorn. "Watch yourself out there."',
    },
    rusk: {
      name: 'Mate Pavel Rusk',
      keywords: ['rusk', 'pavel', 'mate', 'sailor'],
      room: 'beast-wastes/gulls-promise',
      here: 'Mate Pavel Rusk is here, watching the beach through a crack in the hull.',
      description: 'A thin, sunburned sailor in a salt-stained coat, one arm in a sling made of sailcloth. He keeps a boat hook across his knees and watches the beach through a crack in the hull.',
      greet: 'Rusk looks round. "The tide threw us up here three weeks ago. I\'m the last. The rest went into the hills, or into the beastmen. The current runs in a circle round the whole Middle Sea, you know. Everything that\'s lost out there ends up on this shore sooner or later. Us too."',
      nothing: '"Nothing today," says Rusk. "Sit by the fire a while, if you like."',
    },
    // ---------- The northern sea (levels 40 to 50; approved 15 December 2026, design/northern-sea-draft.md) ----------
    // Halka gives no quests: she says the same thing every time.
    halka: {
      name: 'Halka Long-Track',
      keywords: ['halka', 'long-track', 'guide'],
      room: 'tribe-lands/sledge-camp',
      here: 'Halka Long-Track is here, checking her dogs\' harness.',
      description: 'A lean, wind-burned woman in sealskin, with frost scars across both cheeks. She checks each dog\'s paws before she looks at you.',
      greet: HALKA,
      nothing: HALKA,
    },
    sanna: {
      name: 'Sanna Seal-Caller',
      keywords: ['sanna', 'seal-caller', 'hunter'],
      room: 'northern-sea/hunters-camp',
      here: 'Sanna Seal-Caller is here, tending the seal-oil fire.',
      description: 'An old woman in a sealskin coat sewn with small bone fish. Her hands are burned by cold and rope. She keeps looking at the two dark snow houses.',
      doneDescription: { quest: 'the-taken', text: 'An old woman in a sealskin coat sewn with small bone fish. Her hands are burned by cold and rope. All five snow houses are lit now, and she still counts them.' },
      greet: 'Sanna moves over to make room by the fire. "Warm yourself. Sleep here if you need to. Nine of ours are gone, and it wasn\'t the sea that took them."',
      doneGreet: { quest: 'the-taken', text: 'Sanna moves over to make room by the fire. "Warm yourself. Sleep here if you need to. There\'s always a place for you."' },
      nothing: '"Nothing today," says Sanna. "If you go as far as the bay on the far shore, look at the ice before you stand on it. Grandmother Maw lives under it. She\'s older than our songs. Don\'t go to the bay alone."',
    },
    dov: {
      name: 'Dov Marrek',
      keywords: ['dov', 'marrek', 'carpenter'],
      room: 'northern-sea/echo-gallery',
      here: 'Dov Marrek is here, sitting with his back to the ice and his hands over his ears.',
      description: 'A thin man in a ship\'s carpenter\'s apron, with wool stuffed in his ears. There\'s a pale ring on his wrist where a shackle used to be.',
      greet: 'Dov puts a finger to his lips. "Keep your voice down. I was the Sorrow\'s carpenter. I never chose to be. I ran when I saw what they were digging at."',
      nothing: '"Nothing today," Dov whispers. "Go softly. Sound carries in here."',
    },
    // ---------- The deep ice (levels 50 to 60; approved 15 December 2026, design/deep-ice-draft.md) ----------
    runa: {
      name: 'Runa Seal-Caller',
      keywords: ['runa', 'seal-caller', 'hunter'],
      room: 'deep-ice/windbreak',
      here: 'Runa Seal-Caller is here, stuffing wool into a hat.',
      hereDone: { quest: 'the-walkers', text: 'Runa Seal-Caller is here, sewing wool into a very small hat.' },
      description: 'A young hunter with Sanna\'s eyes and a rope round her waist. The other end is tied to a spike in the ice, so that she can\'t walk off in her sleep.',
      doneDescription: { quest: 'the-walkers', text: 'A young hunter with Sanna\'s eyes and a wool hat pulled down hard over her ears. There\'s a spike in the ice beside her, with nothing tied to it.' },
      greet: 'Runa pulls the wool out of one ear. "Put wool in your ears when you sleep. I mean it. I\'m Sanna\'s daughter. I follow the ones who walk, and I bring back who I can."',
      nothing: '"Nothing today," says Runa. "If you can\'t hear yourself think, go and stand by the black stone. I don\'t know why it works."',
    },
    grusha: {
      name: 'Grusha Icebreak',
      keywords: ['grusha', 'icebreak', 'engineer'],
      room: 'deep-ice/tally-house',
      here: 'Grusha Icebreak is here, counting fuses in the dark.',
      description: 'A short, square dwarf with no eyebrows left at all and a satchel she doesn\'t let you stand near. The tower of Iron Torvah is stamped on the buckle.',
      greet: '"Blast engineers\' guild," Grusha whispers. "You\'ll know my sister, Radka. She sorts fuses. I light them. I\'m not here, and the king doesn\'t know. Somebody had to come and look. Now I\'ve looked, and I wish I\'d brought more powder."',
      doneGreet: { quest: 'the-long-song', text: '"Listen to that," says Grusha. "Nothing. Well, next to nothing. I\'m staying until I\'m sure. If you see my sister, Radka, tell her I used the long fuse."' },
      nothing: '"Nothing today," says Grusha. "There\'s a thing in the court to the west of the gate. My charges wouldn\'t scratch it. Take friends or leave it be."',
    },
    herder: {
      name: 'a chained herder',
      keywords: ['herder', 'captive', 'chained'],
      room: 'near-tundra/abandoned-camp',
      onlyFor: 'stolen-post',
      here: 'A herder sits chained to a stake by the fire, head down.',
      description: 'A young herder, thin and cold, chained by one ankle to a stake beside the cultists\' fire. Red paint has been daubed on the herder\'s forehead, and the herder keeps trying to rub it off.',
      greet: 'The herder looks up at you, afraid to hope.',
      nothing: 'The herder whispers, "Please. They\'ll come back."',
    },
    dusa: {
      name: 'Dusa Broznez',
      keywords: ['dusa', 'broznez', 'acolyte'],
      room: 'west-road/serpent-vault',
      onlyFor: 'cold-altar',
      here: 'Dusa Broznez, a young dwarf acolyte, sits against the wall with one ankle bound in a torn sleeve.',
      description: 'A young dwarf acolyte of Krakatal in a scorched apron, one ankle bound in a torn sleeve. A clay coal-pot sits beside Dusa, gone cold.',
      greet: 'Dusa looks up.',
      nothing: '"The altar," Dusa says. "It has to be lit."',
    },

    // ---------- Below the engine (levels 60 to 70; approved 15 December 2026, design/below-draft.md) ----------
    tessik: {
      name: 'Tessik',
      keywords: ['tessik', 'warden', 'lizard'],
      room: 'below/wardens-post',
      here: 'Tessik is here, sitting where he can see the door.',
      description: 'An old lizard man in a cloak of faded green, with a ring of keys too big for any lock you\'ve seen. One of the hooks on his belt is empty.',
      greet: '"Sit," says Tessik. "There is tea. My people were never slaves here. We were asked to hold the keys. My family has sat in this chair since the doors were shut, and it is I who was asleep in it."',
      doneGreet: { quest: 'the-shut-door', text: '"Sit," says Tessik. "There is tea, and there are two of us to make it. I have not slept since. Issa says that is not the lesson."' },
      nothing: '"Nothing today," says Tessik. "Beyond the digging there is a nest. She was their holy one. My mothers\' mothers could not kill her, and there were forty of them. Take friends, or leave her her skins."',
    },
    issa: {
      name: 'Issa',
      keywords: ['issa', 'sister'],
      room: 'below/wardens-post',
      onlyAfter: 'the-shut-door',
      here: 'Issa is here, in the other chair, with her hand round a cup.',
      description: 'A lizard woman, younger than her brother and a good deal thinner. There\'s a raw ring round one wrist. She watches the door, and now and then she watches him watch it.',
      greet: 'Issa lifts her cup to you.',
      nothing: 'Issa lifts her cup to you. "I lifted the bar," she says. "They held my wrist, but it was my hand. I will tell you about it some day. Not today."',
    },
    ilse: {
      name: 'Ilse Varga',
      keywords: ['ilse', 'varga', 'surgeon'],
      room: 'below/lost-camp',
      here: 'Ilse Varga is here, with her back against the last tent.',
      description: 'A thin woman with cropped gray hair and a Black Keep coat worn inside out. She has wool in her ears and candle wax over the wool.',
      greet: 'Ilse Varga watches your mouth. "Say it slowly," she says. "I was their surgeon. I sewed collars on people, and I told myself somebody worse would do it if I didn\'t. Ten of us walked into that wall of robes, one after another, smiling. I\'d put wax in."',
      doneGreet: { quest: 'what-they-dig', text: 'Ilse Varga watches your mouth. "It hasn\'t knocked again," she says. "I put my hand on the floor, most nights, to make sure."' },
      nothing: '"Nothing today," says Ilse. "Eat something. Sleep up at the warden\'s fire, not here. The beds are free, but I wouldn\'t."',
    },
  },

  quests: {
    // ---------- Captain Vorta's daily patrols ----------
    'shanty-watch': {
      giver: 'vorta',
      title: 'The Shanty Watch',
      daily: true,
      level: 5,
      offer: '"Footpads are working the shanties under the wall, robbing folk on their way to market. Thin them out. Three should do it."',
      accept: '"Go on, then. Mind your purse."',
      steps: [
        { type: 'kill', monster: 'west-road/footpad', count: 3, journal: 'Kill 3 footpads in the Wallside Shanties, north of the Tundra Road.' },
      ],
      handIn: '"That\'ll keep them quiet for a day or two. Here."',
      reward: { coins: 50, xp: 100 },
    },
    'frost-fields': {
      giver: 'vorta',
      title: 'Burrowers in the Frost Fields',
      daily: true,
      level: 6,
      offer: '"The farmers outside the wall say burrowers are tunnelling under the frost fields and eating the winter roots. Kill four of them."',
      accept: '"South of the road. Look for fresh mounds."',
      steps: [
        { type: 'kill', monster: 'west-road/burrower', count: 4, journal: 'Kill 4 frost burrowers in the Frost Fields or along the Cliff Path.' },
      ],
      handIn: '"The farmers will sleep better. So will I."',
      reward: { coins: 60, xp: 100 },
    },
    'western-round': {
      giver: 'vorta',
      title: 'The Western Round',
      daily: true,
      level: 7,
      offer: '"Walk the western round. Check in with Corporal Danek at the old watchtower, then clear the wolves out of the hollow before they take another goat."',
      accept: '"West along the road. Danek keeps the brazier lit."',
      steps: [
        {
          type: 'talk', person: 'danek', journal: 'Check in with Corporal Danek at the Old Watchtower.',
          done: 'Corporal Danek warms both hands at the brazier. "Quiet out here, apart from the wolves. You\'ll want the hollow, north of the waystation."',
        },
        { type: 'kill', monster: 'west-road/grey-wolf', count: 2, journal: 'Kill 2 grey wolves in Wolf Hollow, north of the Old Waystation.' },
      ],
      handIn: '"Good. The round\'s walked. Same again tomorrow."',
      reward: { coins: 70, xp: 100 },
    },

    // ---------- Karl's daily (the user, 29 November 2026) ----------
    // "rats in the basement are getting into the beets ... quest asks for 3
    // total with small exp and copper reward". Level limit 10 ("change
    // level caps to 10"); 25 bits and 50 experience (the user's pick).
    'cellar-rats': {
      giver: 'karl',
      title: 'Rats in the Cellar',
      daily: true,
      level: 8,
      maxLevel: 10,
      offer: '"Rats. In my cellar, in my beets. Three of them at least, big as cats. Clear them out and there\'s coin in it."',
      accept: '"Down the steps behind the bar. Mind the hams."',
      steps: [
        { type: 'kill', monster: 'west-square/cellar-rat', count: 3, journal: 'Kill 3 giant rats in the cellars under the Pig and Shield (down from the common room, and north into the root cellar).' },
      ],
      handIn: '"That\'s the beets safe for a day or two. Here."',
      reward: { coins: 25, xp: 50 },
    },

    // ---------- Dockside: Brakka's story and Petr's daily (30 November 2026) ----------
    // design/ice-crabs-draft.md: crabs first, then the big one; rewards "As
    // drafted"; no level limits; the daily only after the story.
    'docks-crabs': {
      giver: 'brakka',
      title: 'Crabs Under the Docks',
      level: 9,
      offer: '"You\'ve seen the nets drying on Net-Menders\' Street? Half of them are cut to pieces. Ice crabs. Every autumn when the water turns cold they come up under the docks, but never this many. And a big one, hungry, has started going for the fishers themselves. It took a bite out of old Yarek\'s leg yesterday. Clear them out from under there."',
      accept: '"Down the ladders on Dockside. Watch your footing, the planks are icy."',
      steps: [
        { type: 'kill', monster: 'west-square/ice-crab', count: 3, journal: 'Kill 3 ice crabs under the docks (down from Dockside) and under the wharf (east of there).' },
        { type: 'kill', monster: 'west-square/big-ice-crab', count: 1, journal: 'Kill the big hungry ice crab by the sewer outlet, east of Under the Wharf.' },
      ],
      handIn: '"Dead? Good. Yarek will want a claw for his mantel." Brakka slides a pouch across the bar, and a little charm made from a piece of the big crab\'s shell. "For luck. You\'ll need it, the way you live."',
      reward: { coins: 250, xp: 450, items: ['west-square/crab-shell-charm'] },
    },
    'clear-the-nets': {
      giver: 'petr',
      title: 'Clear the Nets',
      daily: true,
      level: 7,
      after: 'docks-crabs',
      offer: '"The ice crabs keep coming up the outlet. Three of them a day is about what the nets can stand. Kill three and I\'ll pay for it out of the harbor dues."',
      accept: '"Under the docks. You know the way."',
      steps: [
        { type: 'kill', monster: 'west-square/ice-crab', count: 3, journal: 'Kill 3 ice crabs under the docks or under the wharf.' },
      ],
      handIn: '"Three. Good." Petr Solny writes it in the ledger and counts out the coins.',
      reward: { coins: 50, xp: 100 },
    },

    // ---------- Fire Master Harg's story ----------
    'cold-altar': {
      giver: 'harg',
      title: 'The Cold Altar',
      level: 8,
      offer: '"One of my acolytes, Dusa Broznez, took a coal from this forge three days ago and walked west to the Serpent Stones, to light the old altar there, as we used to every autumn. Alone, and without asking me. Dusa should have been back by now. Find out what happened."',
      accept: '"Take the road west. The militia at the old watchtower will have seen anyone pass."',
      steps: [
        {
          type: 'talk', person: 'danek', journal: 'Ask Corporal Danek at the Old Watchtower whether Dusa passed that way.',
          done: '"A young dwarf with a covered firepot?" says Corporal Danek. "Went west to the Stones, two days back. Didn\'t come back this way."',
        },
        {
          type: 'task',
          room: 'west-road/serpent-stones',
          journal: 'Get down the stairway at the Serpent Stones, west of the watchtower.',
          hint: 'The stairway down is choked with web, and the web-mother, a spider as big as a pony, sits in the middle of it. You could fight it, sneak past, call down the stairs, pray, or read the carvings round the arch.',
          blocks: { dir: 'down', text: 'The stairway is choked with web, and the web-mother sits in the middle of it. You\'ll have to find a way past.' },
          fight: { monster: 'west-road/web-mother' },
          sneak: 'You wait until the web-mother turns to wrap something, and slip down the side of the stair along the wall.',
          talk: 'You call down the stairs. A faint voice answers: "Third pillar! There\'s a crawl under the third pillar!" You find it, and squeeze through.',
          pray: 'You pray to Krakatal and hold up a torch. The webs shrivel from the flame, and the web-mother backs into its hole.',
          study: { read: ['carvings', 'carving', 'arch', 'pillars'], shows: 'carvings', text: 'The carvings show the stair, and a second, narrow way under the third pillar. You find it and squeeze through.' },
          done: '(The way down is open.)',
        },
        {
          type: 'talk', person: 'dusa', journal: 'Find Dusa below the Serpent Stones.',
          done: 'Dusa is sitting against the wall, ankle bound in a torn sleeve, beside a cold firepot. "The altar," Dusa says. "Something\'s on it. It ate my fire."',
        },
        {
          type: 'task',
          room: 'west-road/serpent-vault',
          journal: 'Light the altar below the Serpent Stones.',
          hint: 'A cinder-wight, a shape of grey ash and frost, crouches on the altar. You could fight it, pray, read the runes round the altar\'s rim (you\'ll need a light to read down here), or ask Dusa how the rite goes.',
          fight: { monster: 'west-road/cinder-wight' },
          pray: 'You blow on the last spark in Dusa\'s firepot and pray. The spark catches, the wight hisses into ash, and the altar burns.',
          study: { read: ['runes', 'rune', 'rim', 'altar'], shows: 'runes', text: 'The runes are the words of the rite. You speak them, and fire runs round the rim. The wight falls apart into cold ash.' },
          talk: 'Dusa talks you through the rite, word by word. At the last word the altar catches, and the wight is gone.',
          done: 'The altar burns with a steady red fire. Dusa leans on your arm to stand.',
        },
      ],
      handIn: '"Lit? Truly? Then the road west is warded again, and Dusa is a fool who will make a fine priest. Take this, with the temple\'s thanks."',
      reward: { coins: 300, xp: 500, items: ['common/mail-shirt'] },
    },

    // ---------- The near tundra (step 9; approved 26 November 2026) ----------
    'wolves-on-ridge': {
      giver: 'urza',
      title: 'Wolves on the Ridge',
      daily: true,
      level: 11,
      offer: '"White wolves have come down early from the north, and they\'re taking the winter camp\'s dogs. One prowls the ridge above the road\'s end; one hunts the frozen lake. Kill two."',
      accept: '"Travel from the old watchtower. Watch the skyline: they come at you, not the other way round."',
      steps: [
        { type: 'kill', monster: 'near-tundra/white-wolf', count: 2, journal: 'Kill 2 white wolves on the near tundra (Wolf Ridge or the Frozen Lake). Travel there from the Old Watchtower.' },
      ],
      handIn: '"Two fewer. The camp will sleep." Urza counts coins into your hand.',
      reward: { coins: 120, xp: 400 },
    },
    'hides-for-winter': {
      giver: 'urza',
      title: 'Hides for the Winter',
      daily: true,
      level: 12,
      offer: '"The winter camp needs musk ox hides for the long cold, and I promised Kesh three. The herd grazes north of the frozen creek."',
      accept: '"Big beasts, slow to anger, hard to stop once they are. Mind the horns."',
      steps: [
        { type: 'bring', item: 'near-tundra/musk-ox-hide', count: 3, journal: 'Bring Urza 3 musk ox hides (the herd grazes north of the Frozen Creek, on the near tundra).' },
      ],
      handIn: '"Good hides. Kesh will be pleased; so am I."',
      reward: { coins: 200, xp: 450 },
    },
    'stolen-post': {
      giver: 'kesh',
      title: 'The Stolen Post',
      level: 13,
      offer: 'Kesh stands by the empty hole in the frozen ground. "Our ancestor post. Every family that winters here has carved a mark on it, for longer than anyone remembers. Two nights ago the blood-cultists who squat in the old camp to the south-west dug it up and carried it off. If they do what I think they mean to do with it, no family will come here again. Find it. Bring it home."',
      accept: '"The old camp is past the hollow, south and west of here. Be careful: they are not all mad, and the mad ones are worse."',
      steps: [
        {
          type: 'task',
          room: 'near-tundra/abandoned-camp',
          journal: 'Find out where the cultists took the post (the Abandoned Camp, south-west of the Winter Camp).',
          hint: 'Two blood-cultists squat by a fire of broken tent poles, and a herder sits chained to a stake nearby. Daubed marks on the stones point west. You could fight, listen in by sneaking, talk to the herder, pray, or read the marks.',
          fight: { monster: 'near-tundra/blood-cultist' },
          sneak: 'You creep close enough to hear them over the fire: the post has gone to the Serpent ruin, for the priest\'s rite.',
          talk: 'You whisper to the chained herder, who whispers back: "The ruin. They took it to the ruin, west, below the stones."',
          pray: 'You pray, and a cold wind blows the fire\'s smoke west, towards the old ruin, and holds it there.',
          study: { read: ['marks', 'mark', 'stones', 'signs'], shows: 'Daubed marks', text: 'The daubed marks are the cult\'s road signs: west, to the Serpent ruin, and down.' },
          done: '(They took it to the Serpent ruin.)',
        },
        {
          type: 'task',
          room: 'near-tundra/sunken-hall',
          journal: 'Take the post back from the Serpent ruin (west of Web Hollow, then down).',
          hint: 'The ancestor post lies across a Serpent altar, and a cult priest paints it with blood, chanting. You could fight the priest, sneak in and take the post, speak the camp\'s words for the dead, pray, or read the rite scrawled on the wall (you\'ll need a light to read down here).',
          fight: { monster: 'near-tundra/cult-priest' },
          sneak: 'While the priest\'s eyes are closed in the chant, you lift the post off the altar and back away into the dark.',
          talk: 'You speak the words Kesh\'s people say over the dead. The priest\'s chant stumbles and stops, and the post is only wood again. You take it.',
          pray: 'You pray over the post. The blood on it dries and flakes away, and the priest, shaking, lets you take it.',
          study: { read: ['rite', 'wall', 'scrawl', 'writing'], shows: 'rite', text: 'You read the rite aloud, backwards. The priest screams and flees up the stair, and you take the post.' },
          done: '(You have the ancestor post. It is heavy, and carved with a hundred marks.)',
        },
      ],
      handIn: 'Kesh runs a hand over the marks, sets the post back in its hole and stamps the earth down round it. "Every family will hear of this. Take this: it was carved from the old post\'s heartwood, the last time it was mended."',
      reward: { coins: 600, xp: 1200, items: ['near-tundra/spirit-post-charm'] },
    },

    // ---------- The old mines (step 9; approved 26 November 2026) ----------
    'clear-warrens': {
      giver: 'bogdan',
      title: 'Clear the Warrens',
      daily: true,
      level: 16,
      offer: '"Rats the size of dogs in the upper warrens, gnawing the props. Four fewer and the timbers might last the winter."',
      accept: '"Take a light. Down the gallery, off to the side."',
      steps: [
        { type: 'kill', monster: 'old-mines/tunnel-rat', count: 4, journal: 'Kill 4 giant tunnel rats in the Rat Warrens (the old mines, east off the Upper Gallery).' },
      ],
      handIn: '"Good. The props\'ll thank you, even if they can\'t say so."',
      reward: { coins: 150, xp: 200 },
    },
    'old-charges': {
      giver: 'radka',
      title: 'Old Charges',
      daily: true,
      level: 19,
      offer: '"There are old blasting charges left in the middle galleries from before my time. They sweat as they age, and then they go off on their own. Bring me three, and carry them gently."',
      accept: '"Gently. I mean it."',
      steps: [
        { type: 'bring', item: 'old-mines/old-charge', count: 3, journal: 'Bring Radka 3 old blasting charges from the middle galleries (the Long, Fungus and Collapsed Galleries).' },
      ],
      handIn: '"Three fewer surprises. Here."',
      reward: { coins: 150, xp: 350 },
    },
    'drowned-gallery': {
      giver: 'radka',
      title: 'The Drowned Gallery',
      level: 20,
      offer: '"The old pump in the middle galleries has stopped, and the flooded gallery is rising. Another week and it\'ll be into the fungus beds the harvesters still use. Find out why the pump\'s dead, and get it going."',
      accept: '"The sluice first, then the pump. And take a light."',
      steps: [
        {
          type: 'task',
          room: 'old-mines/flooded-gallery',
          journal: 'Shut the sluice in the Flooded Gallery (the middle galleries, north of the Pump Room).',
          hint: 'The old sluice gate is jammed open, and the water pours through. Something long and pale coils in the outflow. A brass plaque is fixed beside the gate.',
          fight: { monster: 'old-mines/blind-eel' },
          sneak: 'You wait until the eel turns away, slip into the water and haul the gate shut.',
          pray: 'You pray, and the water stills long enough for you to heave the gate shut.',
          study: { read: ['plaque', 'brass', 'gate'], shows: 'brass plaque', text: 'The plaque says the gate\'s crank turns backwards. You turn it backwards, and the gate swings shut.' },
          done: '(The sluice is shut.)',
        },
        {
          type: 'task',
          room: 'old-mines/pump-room',
          journal: 'Get the old pump going in the Pump Room.',
          hint: 'The old steam pump is cold. Notes are chalked on the wall beside the firebox.',
          study: { read: ['notes', 'wall', 'chalk'], shows: 'Notes', text: 'Prime it first, then light it. You prime it, light it, and it shudders into life.' },
          pray: 'You pray to Krakatal and touch a match to the firebox. The fire takes at once, and the pump begins to thump.',
          talk: 'You do what Radka told you: you swear at it the way the old engineers did, and kick it twice. It starts.',
          done: '(The pump is working again.)',
        },
      ],
      handIn: '"You got it going? Then the beds are safe, and so are the harvesters." Radka hands you a pair of gloves. "Proper engineer\'s gloves. Steady hands."',
      reward: { coins: 900, xp: 2700, items: ['old-mines/engineers-gloves'] },
    },
    'noises-below': {
      giver: 'bogdan',
      title: 'The Noises Below',
      level: 24,
      offer: '"Something\'s digging, down in the deep workings we closed forty years ago. Not ours. The guild won\'t send miners down until we know what it is. Go down, find it, and stop it."',
      accept: '"Take a light. Take two."',
      steps: [
        {
          type: 'task',
          room: 'old-mines/claw-gallery',
          journal: 'Find out what is digging in the deep workings (down the stair from the Collapsed Gallery, then north).',
          hint: 'Claw marks score the walls, cut over with rows of tally-marks, all leading east. A beastman scout prowls the gallery.',
          fight: { monster: 'old-mines/beastman-scout' },
          sneak: 'You keep to the shadows and follow fresh tracks east, to where the old face gives way to raw new tunnel.',
          pray: 'You pray to Grond and Krakatal both. The tally-marks seem to point, all of them, the same way: east.',
          study: { read: ['marks', 'tally', 'claws', 'walls'], shows: 'tally-marks', text: 'They\'re beastman tally-cuts, counting days of digging. Hundreds of them. The newest point east, to the breach.' },
          done: '(They came from the east, towards the breach.)',
        },
        {
          type: 'task',
          room: 'old-mines/breach',
          journal: 'Close the breach (east of the Claw Gallery, then north past the Old Face).',
          hint: 'A rough tunnel breaks into the workings from the east. The beastman war-leader stands in it, roaring orders down into the dark. An old survey map is nailed to a prop.',
          fight: { monster: 'old-mines/war-leader' },
          sneak: 'While the war-leader roars down the tunnel, you wedge Bogdan\'s blasting charge into the roof and light it. You\'re round the corner when the roof comes down.',
          pray: 'You pray, and fire fills the tunnel mouth from wall to wall. The beastmen fall back into the dark, and the old roof, cracked by the heat, comes down after them.',
          study: { read: ['map', 'survey', 'prop'], shows: 'survey map', text: 'The survey map shows the roof here was never shored. You knock out the last old prop and run. The roof comes down behind you.' },
          done: '(The breach is closed. For now.)',
        },
      ],
      handIn: '"Beastmen. Under the city." Bogdan is quiet a long while. "The guild needs to hear this, and the king. You\'ve done the mountain a service."',
      reward: { coins: 1200, xp: 3800, items: ['old-mines/foremans-ring'] },
    },

    // ---------- The tribe lands (step 9; approved 26 November 2026) ----------
    'walrus-weir': {
      giver: 'mirka',
      title: 'Walrus on the Weir',
      daily: true,
      level: 21,
      offer: '"The walrus bulls come up the stream mouth and break the weir stones looking for fish. Drive off two of them, and we eat this winter."',
      accept: '"West along the beach. Mind the tusks."',
      steps: [
        { type: 'kill', monster: 'tribe-lands/walrus', count: 2, journal: 'Kill 2 tusked walrus on the Shingle Beach, west of the Fish-weir Camp.' },
      ],
      handIn: '"The weir will hold another week. Thank you."',
      reward: { coins: 100, xp: 150 },
    },
    'hunters-trail': {
      giver: 'toruk',
      title: 'The Hunters\' Trail',
      daily: true,
      level: 24,
      offer: '"A frost wolf on the windward slope and a cave bear in the gorge have both had hunters this month. Kill them both, and the trail is ours again for a day or two."',
      accept: '"The slope\'s east of the pass; the gorge is north of it."',
      steps: [
        { type: 'kill', monster: 'tribe-lands/frost-wolf', count: 1, journal: 'Kill the frost wolf on the Windward Slope, east of the Shoulder Pass.' },
        { type: 'kill', monster: 'tribe-lands/cave-bear', count: 1, journal: 'Kill the cave bear in the Bear Gorge, north of the Windward Slope.' },
      ],
      handIn: '"Good. The young ones can hunt again."',
      reward: { coins: 150, xp: 300 },
    },
    'silent-drum': {
      giver: 'mirka',
      title: 'The Silent Drum',
      level: 23,
      offer: '"Our spirit drum went north with old Bera\'s sledge at the first snow, to be sung over at the Sledge Camp. Bera never got there. Without the drum, our dead go unsung. The sledge track runs along the shore past the whale bones. Find out what happened."',
      accept: '"Go carefully. The bones are full of webs now."',
      steps: [
        {
          type: 'task',
          room: 'tribe-lands/whale-bones',
          journal: 'Find Bera\'s sledge at the Whale Bones (west along the Shingle Beach), then bring the drum back to Mirka.',
          hint: 'A broken sledge lies among the whale ribs, wrapped in web. Two frost spiders crouch above it. Signs are scratched on the sledge\'s runner. You could fight, sneak in, pray, or read the signs.',
          fight: { monster: 'tribe-lands/frost-spider' },
          sneak: 'You creep under the ribs while the spiders sit still, cut the drum free of the web and slip away.',
          pray: 'You pray, and the cold eases for a moment. The spiders draw back into the bones, and you lift the drum free.',
          study: { read: ['signs', 'sign', 'runner', 'sledge'], shows: 'Signs', text: 'Bera scratched a warning: the spiders hate smoke. You light a fire of driftwood, and they scuttle off into the dark between the ribs.' },
          done: '(You have the spirit drum. Bera\'s sledge was wrecked here; of Bera there is no sign.)',
        },
      ],
      handIn: 'Mirka takes the drum and taps it once. "It still has its voice." A long pause. "Bera always said the ice in the north was singing louder this year. We laughed." Mirka hands you an amulet of carved bone. "For carrying our voice home."',
      reward: { coins: 1100, xp: 3500, items: ['tribe-lands/bone-amulet'] },
    },
    'burnt-camp': {
      giver: 'toruk',
      title: 'The Burnt Camp',
      level: 28,
      offer: '"Last month a hunters\' camp to the north was burned, with everyone in it. Blood-cultists: they paint their hands red and pray to something that isn\'t any god of ours. They\'re camped beyond it now. Find out who leads them, and end it."',
      accept: '"North past the thaw pools. The burnt camp first."',
      steps: [
        {
          type: 'task',
          room: 'tribe-lands/burnt-camp',
          journal: 'Find out what happened at the Burnt Camp (north of the Thaw Pools, which are north of the Frozen Falls).',
          hint: 'Black tent poles and a scorched drum. Red hand-marks on the stones lead north. Two blood-cult raiders pick through the ashes. You could fight, sneak, pray, or read the hand-marks.',
          fight: { monster: 'tribe-lands/cult-raider' },
          sneak: 'You keep low in the ashes while the raiders argue, and follow the hand-marks north.',
          pray: 'You pray for the dead of the camp. In the quiet afterwards the red marks stand out plainly, leading north.',
          study: { read: ['marks', 'mark', 'hand-marks', 'hands', 'stones'], shows: 'hand-marks', text: 'The marks are a cult sign: a count of the dead, and an arrow to the Skull Ring, where the warlord waits.' },
          done: '(The cult\'s warlord is at the Skull Ring, north beyond the moor.)',
        },
        {
          type: 'task',
          room: 'tribe-lands/skull-ring',
          journal: 'Break the Skull Ring (east of the Burnt Camp through the Ash Fields, north to the Red Cairns, then west across the High Moor).',
          hint: 'A ring of skulls on poles faces north round a fire pit. The blood-cult warlord stands in the middle, a bone maul across the shoulders, chanting. The fire pit is ringed with painted stones. You could fight, sneak, pray, or read the stones.',
          fight: { monster: 'tribe-lands/warlord' },
          sneak: 'While the warlord chants, you cut the skull poles one by one. When the last falls, the cultists see their ring broken and scatter, and the warlord goes with them, howling.',
          pray: 'You pray aloud over the chanting. The fire in the pit gutters out, and the cultists flee from the dark ring.',
          study: { read: ['stones', 'stone', 'painted', 'pit'], shows: 'painted stones', text: 'The stones name the thing the cult prays to. You say its name backwards, as the old tales say to, and the fire dies. The cultists run.' },
          done: '(The Skull Ring is broken.)',
        },
      ],
      handIn: 'Toruk is quiet a long time. "The camp can be sung over now." Toruk gives you a heavy fur cloak. "My father\'s. Wear it in the north."',
      reward: { coins: 1400, xp: 5100, items: ['tribe-lands/fur-cloak'] },
    },

    // ---------- The beast wastes (step 9; approved 28 November 2026) ----------
    'wall-foot': {
      giver: 'dorn',
      title: 'Clear the Wall Foot',
      daily: true,
      level: 32,
      offer: '"Two hyena-heads at the hanging trees pick off anyone we lower. Kill them both."',
      accept: '"East through the twisted wood. They giggle before they jump."',
      steps: [
        { type: 'kill', monster: 'beast-wastes/hyena-skulker', count: 2, journal: 'Kill the 2 hyena-headed skulkers at the Hanging Trees (east of the Twisted Wood and the Thornwood, below the east wall).' },
      ],
      handIn: '"Good. That\'ll keep them off the wall for a day."',
      reward: { coins: 50, xp: 220 },
    },
    wreckers: {
      giver: 'rusk',
      title: 'Wreckers',
      daily: true,
      level: 33,
      offer: '"Two jackal-heads strip the old keel every day, and they come here after. Kill them both."',
      accept: '"East along the shore, past the rock pools."',
      steps: [
        { type: 'kill', monster: 'beast-wastes/jackal-wrecker', count: 2, journal: 'Kill the 2 jackal-headed wreckers at the Broken Keel (east of the Tide Flats).' },
      ],
      handIn: '"That\'s another quiet night. Thank you."',
      reward: { coins: 25, xp: 100 },
    },
    'captains-chest': {
      giver: 'rusk',
      title: 'The Captain\'s Chest',
      level: 34,
      offer: '"The stern of the Gull\'s Promise broke off on the rocks. The captain\'s chest is still in it, with the ship\'s papers and the crew\'s pay. Three wreckers are prying at it now. Get it back before they do."',
      accept: '"Go at low water. The rocks are under the sea at high tide."',
      steps: [
        {
          type: 'task',
          room: 'beast-wastes/outer-wreck',
          journal: 'Get the captain\'s chest from the Outer Wreck (east of the Broken Keel), then bring it back to Rusk.',
          hint: 'Three beastman wreckers pry at the stern with iron bars. The captain\'s chest is wedged under a beam. Tide marks are painted on the hull. You could fight, sneak, pray, or read the tide marks.',
          fight: { monster: 'beast-wastes/wrecker' },
          sneak: 'You wade round the far side of the rocks, waist deep in freezing water, and drag the chest out while they argue over a barrel.',
          pray: 'You pray to the sea. A wave breaks over the rocks, and the wreckers scramble ashore cursing in Abyssal. The chest is yours.',
          study: { read: ['marks', 'mark', 'tide marks', 'tide', 'hull', 'timbers'], shows: 'tide marks', text: 'The marks say the tide is turning. You wait on the rocks until the sea rises round the wreckers and they run for the shore, then lift the chest out.' },
          done: '(You have the captain\'s chest.)',
        },
      ],
      handIn: 'Rusk opens the chest with one hand and sits looking at the papers a long time. "She\'d want the pay to go to the families. I\'ll see it does, if I ever get home." Rusk gives you a heavy silver ring. "The captain\'s. She\'d want it used."',
      reward: { coins: 1700, xp: 7450, items: ['beast-wastes/captains-ring'] },
    },
    'red-jaw': {
      giver: 'dorn',
      title: 'The Red Jaw',
      level: 39,
      offer: '"Bogdan\'s lot brought the roof down on that tunnel under the mines. Now the beastmen are digging again from the other side. Find where it comes out, find out who dug it and what they pray to, and stop whatever they\'re planning."',
      accept: '"The tunnel should come out in the hills to the north-east. Go carefully."',
      steps: [
        {
          type: 'task',
          room: 'beast-wastes/tunnel-mouth',
          journal: 'Find where the beastmen\'s tunnel comes out: the Tunnel Mouth, north of the Thornwood (or along the old mines\' Beast Tunnel).',
          hint: 'The clawed tunnel comes out in a hollow among broken rocks. Bones are piled at the mouth, and a red jaw is painted on a stone above it. A vulture-headed lookout watches from the rocks. You could fight, sneak, pray, or read the red jaw.',
          fight: { monster: 'beast-wastes/vulture-lookout' },
          sneak: 'You keep below the rocks while the lookout watches the tunnel, and get close enough to see the painted mark.',
          pray: 'You pray, and a gust of wind drives grit into the lookout\'s eyes. It shrieks and flaps off, and you study the mark in peace.',
          study: { read: ['jaw', 'red jaw', 'red', 'mark', 'stone', 'painted'], shows: 'red jaw', text: 'It is a tribe\'s mark: the Red Jaw. Tally cuts beside it count the days of digging, and an arrow points east to the ruins.' },
          done: '(The Red Jaw dug the tunnel. Their signs point east, to the Serpent ruins.)',
        },
        {
          type: 'task',
          room: 'beast-wastes/altar-of-hunger',
          journal: 'Find out what the Red Jaw pray to: the Altar of the Hunger, at the top of the Serpent Steps (east of the Bear Den).',
          hint: 'A Serpent altar, its carvings chiseled away and mouths painted over them. A hound of the Hunger lies across the steps. Words are scratched into the altar in Abyssal and bad Tennic. You could fight, sneak, pray, or read the words.',
          fight: { monster: 'beast-wastes/hound' },
          sneak: 'The hound is eyeless; you move with the wind and it never smells you. You copy the words scratched in the altar.',
          pray: 'You pray aloud. The hound shudders, steaming, and sinks into the stones until it is gone.',
          study: { read: ['words', 'word', 'altar', 'scratches'], shows: 'Words', text: 'Most of it is Abyssal, but the Tennic is plain enough: "Vorrhak, the Hunger. At the long night, under the wall and over it."' },
          done: '(The Red Jaw serve Vorrhak, the Hunger. Something happens at midwinter, under the wall and over it. Their war camp is north of here.)',
        },
        {
          type: 'task',
          room: 'beast-wastes/chiefs-tent',
          journal: 'Stop the Red Jaw\'s plan: their war-chief\'s tent, through the Red Jaw Gate (north of the Altar) and across the War Camp.',
          hint: 'Ghorrak Torvah-Bane sits on a pile of hides by a map scratched on a hide: the city, the east wall and the tunnel. A brazier burns beside the map. You could fight, sneak, pray, or read the map.',
          fight: { monster: 'beast-wastes/ghorrak' },
          sneak: 'While Ghorrak shouts at his captains, you slip the hide map off its pegs and into the brazier. It is ash before anyone looks.',
          pray: 'You pray. The brazier flares up white, and the map catches. The beastmen howl that Vorrhak has turned his face from them.',
          study: { read: ['map', 'hide', 'hide map'], shows: 'map', text: 'You read the plan: at midwinter one war band through the tunnel into the lower city, the rest at the east wall to draw the guards. You tear the map from its pegs and run.' },
          done: '(You know the Red Jaw\'s plan, and they\'ve lost their map.)',
        },
      ],
      handIn: 'Dorn listens without a word, then rubs out a name on the parapet and chalks in "Vorrhak". "So now we know who. I\'ll tell the captain of the wall. They\'ll come again, but not at midwinter." Dorn gives you a heavy wool cloak with the city\'s tower on it. "Wall guard\'s cloak. You\'ve earned it."',
      reward: { coins: 1900, xp: 9700, items: ['beast-wastes/wall-cloak'] },
    },

    // ---------- The northern sea (levels 40 to 50; approved 15 December 2026) ----------
    'break-the-raid': {
      giver: 'sanna',
      title: 'Break the Raid',
      daily: true,
      level: 43,
      offer: '"Two raiders wait in the empty camp for anyone who goes back for their things. Kill them both."',
      accept: '"North over the shore ice. They have nets. Watch your feet."',
      steps: [
        { type: 'kill', monster: 'northern-sea/raider', count: 2, journal: 'Kill the 2 Black Keep raiders at the Empty Camp (north of the Shore Ice).' },
      ],
      handIn: '"Then tonight we can hunt."',
      reward: { coins: 30, xp: 135 },
    },
    'the-taken': {
      giver: 'sanna',
      title: 'The Taken',
      level: 46,
      offer: '"The black ship took nine of us. The drag marks go north. Find our people and bring them home."',
      accept: '"Start at the empty camp. The snow will tell you."',
      steps: [
        {
          type: 'task',
          room: 'northern-sea/empty-camp',
          journal: 'Find out where the hunters were taken: start at the Empty Camp (north of the Shore Ice).',
          hint: 'Two Black Keep raiders sit by a cold fire. Drag marks lead away across the snow. You could fight them, sneak past, pray, or read the drag marks.',
          fight: { monster: 'northern-sea/raider' },
          sneak: 'You crawl behind the broken snow houses and listen. "The diggings," one says. "They don\'t last long in the diggings."',
          pray: 'You pray. Snow blows up in a sheet, and the raiders turn their backs to it. You look the camp over without being seen.',
          study: { read: ['marks', 'mark', 'drag marks', 'drag', 'snow', 'tracks'], shows: 'drag marks', text: 'Nine people, roped together. They went north to the ice road, then west into the blue caves.' },
          done: '(The hunters were taken to the diggings, in the ice caves to the north.)',
        },
        {
          type: 'task',
          room: 'northern-sea/slave-diggings',
          journal: 'Free the hunters from the Slave Diggings: west of the Slaver Picket, or east of the Echo Gallery if you come through the Blue Mouth.',
          hint: 'Two overseers watch the hunters dig. A work tally hangs on a post by the pit. You could fight them, sneak in, pray, or read the work tally.',
          fight: { monster: 'northern-sea/overseer' },
          sneak: 'You slide down the dark side of the pit and cut the rope. The hunters climb out behind you, one by one, without a sound.',
          pray: 'You pray. Every lamp in the pit goes out at once. The hunters know the dark better than any sailor.',
          study: { read: ['tally', 'work tally', 'work', 'post'], shows: 'work tally', text: 'The tally says the next shift is due. You shout "Shift\'s up!" in your best Black Keep voice, and walk the hunters out past the overseers.' },
          done: '(The hunters are free and on their way home.)',
        },
      ],
      handIn: 'Sanna counts them in under her breath. She gets to nine, and sits down. Then she takes a carved seal from round her neck and puts it round yours. "It was my daughter\'s. She says you should have it."',
      reward: { coins: 2100, xp: 11700, items: ['northern-sea/seal-callers-charm'] },
    },
    'the-overseers': {
      giver: 'dov',
      title: 'The Overseers',
      daily: true,
      level: 47,
      offer: '"Two overseers, just east of here. While they stand there, I can\'t get food. Kill them both."',
      accept: '"They watch the diggers. They don\'t watch the dark."',
      steps: [
        { type: 'kill', monster: 'northern-sea/overseer', count: 2, journal: 'Kill the 2 Black Keep overseers at the Slave Diggings (east of the Echo Gallery).' },
      ],
      handIn: '"I got a whole loaf. Here, take something for it."',
      reward: { coins: 15, xp: 75 },
    },
    'the-singing': {
      giver: 'dov',
      title: 'The Singing',
      level: 49,
      offer: '"You hear it too? The captain does. She\'s followed it since summer. Find out what she\'s after and where she thinks it is. Somebody has to know besides her."',
      accept: '"Start with the stair they\'re digging out. It\'s just north of here."',
      steps: [
        {
          type: 'task',
          room: 'northern-sea/green-stair',
          journal: 'Find out what the captain is digging for: look at the Green Stair (north of the Echo Gallery).',
          hint: 'A brass sentinel stands before a sealed door. Serpents are carved on every step. You could fight it, sneak past, pray, or read the carvings.',
          fight: { monster: 'northern-sea/brass-sentinel' },
          sneak: 'You step only when it ticks. It never turns its head. The door has no handle, no lock and no hinge.',
          pray: 'You pray. The ticking slows, and stops. For as long as you hold your breath, the sentinel is only a statue.',
          study: { read: ['carvings', 'carving', 'serpents', 'serpent', 'steps', 'step'], shows: 'carvings', text: 'You can\'t read Serpent, but every carved head faces the same way. North. It\'s a signpost.' },
          done: '(The stair is a marker. It points north, past the ship.)',
        },
        {
          type: 'task',
          room: 'northern-sea/black-chapel',
          journal: 'Find out who sent the captain: the Black Chapel, off the Deck of the Sorrow (the ship is north of the Slaver Picket).',
          hint: 'A hexer mutters before a black altar. Orders from the Black Keep are nailed to it. You could fight him, sneak in, pray, or read the orders.',
          fight: { monster: 'northern-sea/hexer' },
          sneak: 'You wait until his eyes roll back, then lift the orders off their nail.',
          pray: 'You pray out loud, over him. He stops in the middle of a word and can\'t find it again. He runs out holding his throat.',
          study: { read: ['orders', 'order', 'altar'], shows: 'Orders', text: 'Half is Abyssal. The rest says: "Follow the song. Mark the place. Touch nothing, and tell no one, until we come."' },
          done: '(The Black Keep knows about the singing. They\'ve told the captain to find the place and wait.)',
        },
        {
          type: 'task',
          room: 'northern-sea/captains-cabin',
          journal: 'Get the captain\'s sea chart: the Captain\'s Cabin, north of the Deck of the Sorrow. Then bring it back to Dov.',
          hint: 'Captain Sethra Vane stands over a sea chart. You could fight her, sneak in, pray, or read the sea chart.',
          fight: { monster: 'northern-sea/vane' },
          sneak: 'You come in through the stern window while she shouts at the watch, and leave the same way with the chart under your coat.',
          pray: 'You pray. The ship groans from end to end. Vane runs on deck to see if the hull is going, and leaves the chart.',
          study: { read: ['chart', 'sea chart', 'sea', 'charts'], shows: 'sea chart', text: 'One line, ruled due north from the last cairn into the deep ice. There\'s no name at the end of it, only a small empty circle.' },
          done: '(You have the chart. Whatever it is lies due north of the last cairn, in the deep ice.)',
        },
      ],
      handIn: 'Dov looks at the empty circle for a long time. "She doesn\'t know either," he says. "That\'s worse, isn\'t it?" He unpicks the hem of his apron and takes out a ring. "It was payment. I don\'t want it."',
      reward: { coins: 2300, xp: 12500, items: ['northern-sea/carpenters-ring'] },
    },

    // ---------- The deep ice (levels 50 to 60; approved 15 December 2026) ----------
    'cut-the-traces': {
      giver: 'runa',
      title: 'Cut the Traces',
      daily: true,
      level: 53,
      offer: '"The Keep pick up walkers on their sledges. Two of them are loading now, north of the herd. Kill them both."',
      accept: '"They can\'t hear you. They\'ve got wool in, the same as us."',
      steps: [
        { type: 'kill', monster: 'deep-ice/sledger', count: 2, journal: 'Kill the 2 Black Keep sledgers at the Sledge Park (north of the Frozen Herd).' },
      ],
      handIn: '"Two fewer. And I\'ve got their dogs."',
      reward: { coins: 40, xp: 190 },
    },
    'the-walkers': {
      giver: 'runa',
      title: 'The Walkers',
      level: 56,
      offer: '"Eleven people walked past here in one night, all in step. I tied down the one I could catch. Find where the rest went."',
      accept: '"Follow the line. Don\'t walk in time with it."',
      steps: [
        {
          type: 'task',
          room: 'deep-ice/walking-line',
          journal: 'Find out where the walkers went: start at the Walking Line (west of the Frozen Herd).',
          hint: 'One line of footprints goes north, every step the same length. You could read the footprints, pray, or sneak along beside them.',
          sneak: 'You keep low and off the line. Ahead, the last of them climbs down through the broken roof without using her hands.',
          pray: 'You pray, and for a breath the song stops. Far ahead you see them, ten small shapes climbing down into the ice.',
          study: { read: ['footprints', 'footprint', 'prints', 'print', 'line', 'tracks', 'track', 'snow'], shows: 'footprints', text: 'Ten people. One of them is a child. None of them ever stopped, or turned, or looked round. Near the black stone the steps go wrong, as if they had woken for a moment. Then they go on, down through the broken roof.' },
          done: '(The walkers went down into the city under the ice.)',
        },
        {
          type: 'task',
          room: 'deep-ice/hall-of-collars',
          journal: 'Find the ten walkers in the city: the Hall of Collars, north of the Basalt Street. The Fallen Roof, north of the Black Tooth, is a quiet way down.',
          hint: 'Two collar-wrights are fitting ten people with brass collars. Nobody is struggling. A fitting list hangs on a hook. You could fight them, sneak in, pray, or read the fitting list.',
          fight: { monster: 'deep-ice/collar-wright' },
          sneak: 'You stuff wool into ten pairs of ears, one after another, from behind. They blink. They see the collars. They run.',
          pray: 'You pray out loud, over the song. One by one the ten turn their heads. The child starts to cry, and then they\'re all awake.',
          study: { read: ['list', 'fitting list', 'fitting', 'hook'], shows: 'fitting list', text: 'The list has a word at the top of every page, in Serpent, with how to say it written underneath. You say it. Every collar in the hall falls open.' },
          done: '(The walkers are awake, and on their way back to Runa.)',
        },
      ],
      handIn: 'Runa hands out hats with wool sewn into them until she runs out, and gives the child her own. Then she unties the rope from her waist. "I don\'t need this tonight. It held me. It\'ll hold you."',
      reward: { coins: 2400, xp: 14300, items: ['deep-ice/runas-rope-belt'] },
    },
    'the-choir': {
      giver: 'grusha',
      title: 'The Choir',
      daily: true,
      level: 57,
      offer: '"There\'s a hexer next door, teaching the rest of them to sing. Stop the lesson."',
      accept: '"Hum something. Anything. It puts her off."',
      steps: [
        { type: 'kill', monster: 'deep-ice/song-hexer', count: 1, journal: 'Kill the song-hexer in the Choir Room (north of the Tally House).' },
      ],
      handIn: '"Quieter already. They\'ll send another one tomorrow."',
      reward: { coins: 20, xp: 85 },
    },
    'the-long-song': {
      giver: 'grusha',
      title: 'The Long Song',
      level: 59,
      offer: '"That engine calls people. The old man from the Wrack wants to call cities. I can stop it, but I need to know how it starts."',
      accept: '"Begin with the choir. They\'ve been writing it all down."',
      steps: [
        {
          type: 'task',
          room: 'deep-ice/choir-room',
          journal: 'Find out how the song works: the Choir Room (north of the Tally House).',
          hint: 'A song-hexer stands in the middle of the round room, humming two notes at once. Sheets of music are pinned round the wall. You could fight her, sneak in, pray, or read the music.',
          fight: { monster: 'deep-ice/song-hexer' },
          sneak: 'You walk round the wall when she breathes in, and stop when she breathes out. The last sheet is the one you want.',
          pray: 'You pray. The room turns your whisper into a shout, and she falls to her knees with her hands over her ears.',
          study: { read: ['music', 'sheets', 'sheet', 'sheets of music', 'sheet music', 'wall'], shows: 'music', text: 'It isn\'t music. It\'s a list of orders: wake, walk, kneel, work. The last page says only "sleep".' },
          done: '(The song is a set of orders. One of them is "sleep".)',
        },
        {
          type: 'task',
          room: 'deep-ice/map-room',
          journal: 'Find out how far the song can reach: the Map Room, east of the Engine Gate. The gate is north of the Long March, which is west of the Choir Room.',
          hint: 'Varn Thole kneels on the map, writing. Small lights are lit on the floor round him. You could fight him, sneak in, pray, or read the map.',
          fight: { monster: 'deep-ice/varn-thole' },
          sneak: 'He\'s talking to himself, very politely, about Iron Torvah. You take the notebook out of his coat while he measures it.',
          pray: 'You pray. All the lights on the floor go out but one, the one you\'re standing on. Thole bows to you, and leaves the room.',
          study: { read: ['map', 'floor', 'lights', 'light'], shows: 'map', text: 'There\'s a light for every place the song can reach. The reindeer camps. The hunters\' camp. One is just starting to glow, on the coast, where a mountain meets the sea. It\'s Iron Torvah.' },
          done: '(The song will soon be strong enough to reach Iron Torvah.)',
        },
        {
          type: 'task',
          room: 'deep-ice/engine-hall',
          journal: 'Put the engine to sleep: the Engine Hall, north of the Engine Gate. Then go back to Grusha.',
          hint: 'An engine tender moves among the wheels. One great wheel drives all the rest, and brass plates are set round its rim. You could fight the tender, sneak in, pray, or read the plates.',
          fight: { monster: 'deep-ice/engine-tender', text: 'You set Grusha\'s charge under the great wheel. It jumps off its pin, and the rest run down.' },
          sneak: 'You ride the great wheel round, flat on your back, and drop Grusha\'s charge where the pin goes in.',
          pray: 'You pray with both hands on the great wheel. It\'s a while before you notice that it\'s you who\'s moving, and not the wheel.',
          study: { read: ['plates', 'plate', 'brass plates', 'rim', 'wheel'], shows: 'plates', text: 'Wake, walk, kneel, work, sleep. You put your shoulder to the great wheel and turn it to the last plate.' },
          done: '(The engine slows. The song drops to a hum.)',
        },
      ],
      handIn: 'Grusha takes the wool out of one ear, and then the other. "It isn\'t dead," she says. "Listen. It\'s breathing. But it\'s asleep, and they\'ll be years finding that pin." She unbuckles her lucky goggles. "Saved my eyes twice. Not the eyebrows."',
      reward: { coins: 2600, xp: 15000, items: ['deep-ice/grushas-goggles'] },
    },

    // ---------- Below the engine (levels 60 to 70; approved 15 December 2026) ----------
    'back-to-bed': {
      giver: 'tessik',
      title: 'Back to Bed',
      daily: true,
      level: 63,
      offer: '"The sleepers are waking two at a time. Put two of them back. Not gently."',
      accept: '"Do not let them talk to you. They have had a long time to think about what to say."',
      steps: [
        { type: 'kill', monster: 'below/woken-sleeper', count: 2, journal: 'Kill the 2 woken sleepers in the Sleepers\' Hall (north of the Shed Gallery).' },
      ],
      handIn: '"Good. Two more will wake tomorrow. There are a great many shelves."',
      reward: { coins: 60, xp: 300 },
    },
    'the-shut-door': {
      giver: 'tessik',
      title: 'The Shut Door',
      level: 66,
      offer: '"That door was barred on this side, and only a warden\'s hand can lift the bar. Mine did not. My sister Issa had the watch before mine, and she is not here. Find out whose hand it was."',
      accept: '"Look at the second door. They tried that one first."',
      steps: [
        {
          type: 'task',
          room: 'below/scratched-door',
          journal: 'Look at the second door: the Scratched Door, north of the Open Door.',
          hint: 'A stone guardian stands with its back to you, facing a door covered in scratches. You could fight it, sneak past, pray, or read the scratches.',
          fight: { monster: 'below/turned-guardian' },
          sneak: 'You go round it on the side it isn\'t watching. On the floor by the door there\'s a lizard\'s claw mark in the dust, and beside it a long smooth track, close, like somebody holding an arm.',
          pray: 'You pray. The dust lifts off the floor and settles again, and for a moment there are tracks in it: two clawed feet, walking, and something long on each side of them.',
          study: { read: ['scratches', 'scratch', 'door'], shows: 'scratches', text: 'Thousands of them, low down, made by teeth. They had no hands to work the bar with. Then, at the height of a shoulder, there\'s one clean print of a palm with four claws.' },
          done: '(The cult had no hands, so they took a warden. Issa was led away, deeper in.)',
        },
        {
          type: 'task',
          room: 'below/hall-of-hands',
          journal: 'Find Issa, deeper in: the Hall of Hands, north of the Drain\'s Foot. The Counting Stair goes down from north of the Lost Camp. The Drain, north of the Root, is a quieter way down.',
          hint: 'Two hand-takers move along the wall of gloves. At the far end a lizard woman is chained to a hook by one wrist. A price list is nailed up beside her. You could fight them, sneak in, pray, or read the price list.',
          fight: { monster: 'below/hand-taker', count: 2, text: 'The key is on the second one\'s belt. Issa takes it from you and does the lock herself.' },
          sneak: 'You hang your gloves on a hook and walk along the wall as if you\'d always worked there. Issa doesn\'t even look surprised. She holds out her wrist.',
          pray: 'You pray, and every glove on the wall makes a fist. The hand-takers bolt. Issa laughs until she has to sit down.',
          study: { read: ['price list', 'list', 'price', 'prices'], shows: 'price list', text: 'It says what each hand is good for, and who may borrow it. You read out, loudly, that this one is wanted at the door. They unchain her and give her to you.' },
          done: '(Issa is free. She knows the way home.)',
        },
      ],
      handIn: 'Issa is in the other chair. She has her hand round a cup and is not saying anything, and neither is he. After a while Tessik takes the ring off his own finger. "I was asleep in the chair," he says. "You were not. Take this, and wake me if you see me nodding."',
      reward: { coins: 2900, xp: 16800, items: ['below/wardens-ring'] },
    },
    'rest-bosun': {
      giver: 'ilse',
      title: 'Rest, Bosun',
      daily: true,
      level: 69,
      offer: '"Joss was our bosun. He\'s in a cell past the robes, and he\'s still standing up. He gets up again every time. Put him down for me."',
      accept: '"He used to whistle. If he\'s whistling, don\'t listen to the tune."',
      steps: [
        { type: 'kill', monster: 'below/hollow-sailor', count: 1, journal: 'Kill the hollow sailor in the Listening Cell (north of the Robing Room, which is east of the Last Door).' },
      ],
      handIn: '"Thank you. He\'ll be up tomorrow. I\'d like him to have the night."',
      reward: { coins: 140, xp: 700 },
    },
    'what-they-dig': {
      giver: 'ilse',
      title: 'What They Dig',
      level: 69,
      offer: '"They wake people up and walk them down here, and then you hear picks. I want to know what they\'re digging for, and I want it stopped. I know how that sounds, from me."',
      accept: '"Start at the school. They teach everybody the same lesson."',
      steps: [
        {
          type: 'task',
          room: 'below/teaching-room',
          journal: 'Find out what they\'re digging for: the Teaching Room, north of the Stair\'s Foot.',
          hint: 'A teacher in a red robe points at a slate, and at empty benches. You could fight it, sneak in, pray, or read the slate.',
          fight: { monster: 'below/cult-teacher' },
          sneak: 'You sit down on the back bench. The teacher nods, pleased, and goes through the whole lesson again for you.',
          pray: 'You pray. The teacher stops, and looks at the slate as if it had never read it before. Then it wipes it clean, very carefully, and goes on wiping. You\'d already seen enough.',
          study: { read: ['slate', 'pictures', 'picture', 'lesson'], shows: 'slate', text: 'There are five pictures. A door. A wall beside the door. A pick. A hole. The last one isn\'t a picture. Somebody has rubbed it out with a thumb, again and again, every day.' },
          done: '(They\'re being taught to dig round the Last Door.)',
        },
        {
          type: 'task',
          room: 'below/robing-room',
          journal: 'Find out how far they\'ve got: the Robing Room, east of the Last Door. The Last Door is north of the Lightless Garden.',
          hint: 'The Speaker is dressing for something. A roll of days hangs by the door with most of them crossed off. You could fight it, sneak in, pray, or read the roll.',
          fight: { monster: 'below/speaker' },
          sneak: 'You put on a red robe and stand in the row with the others. The Speaker counts you, twice, and gets a different number.',
          pray: 'You pray. The Speaker answers you, in your own voice, half a word ahead. You stop. It can\'t. It\'s still praying when you leave.',
          study: { read: ['roll', 'roll of days', 'days', 'day'], shows: 'roll of days', text: 'Every day is crossed off but two. Beside the last one, in a small neat hand, it says: "Open. Bring lamps. It has never seen us."' },
          done: '(They\'ll be through in two days.)',
        },
        {
          type: 'task',
          room: 'below/dig',
          journal: 'Bring the tunnel down: the Dig, west of the Last Door. Then go back to Ilse.',
          hint: 'Two diggers swing their picks at the end of a low tunnel. Black Keep powder kegs, taken from the camp, are stacked by a prop. A label is tied to the top one. You could fight them, sneak in, pray, or read the label.',
          fight: { monster: 'below/digger', count: 2, text: 'You light what Ilse gave you and walk, not run. The tunnel comes down behind you.' },
          sneak: 'You crawl in behind the kegs and set the fuse in the dark by feel. The picks never miss a stroke.',
          pray: 'You pray. The diggers put their picks down and go home, in step. The prop you were leaning on begins to creak.',
          study: { read: ['label', 'kegs', 'keg'], shows: 'label', text: 'In Ilse\'s writing: "Wet. Do not use." The diggers can\'t read it. You look underneath, where the dry ones are.' },
          done: '(The tunnel is down. On the far side of it, something stops. Then it knocks, once.)',
        },
      ],
      handIn: 'Ilse watches your mouth the whole way through. At the knock she shuts her eyes. "It\'s polite," she says. "I hadn\'t expected it to be polite." She gives you a compass. "Ours. It stopped pointing north the day we came in. You\'ll want to know which way that is."',
      reward: { coins: 3100, xp: 17600, items: ['below/downward-compass'] },
    },
  },
};

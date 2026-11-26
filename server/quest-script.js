// Quest givers and quests: plain data, kept apart from the code so it is
// easy to edit (build step 8). Claude's draft of all the text, approved by
// the user on 25 November 2026 (design/quests-draft.md): three daily
// patrols for Captain Vorta and one story for Fire Master Harg, in the
// western road area (areas/west-road.txt).
//
// people: who can be talked to ("talk <name>"). Each stands in one room.
//   name, keywords, room, here (shown with "look"), greet (said before an
//   offer), nothing (said when there's no work). onlyFor: a quest id; the
//   person is only there for characters on that quest.
//
// quests: { id: quest }. A quest:
//   giver: a person's id. title. daily: true for patrols (again 24 real
//   hours after you hand one in); otherwise a story quest, done once.
//   level: the suggested level (shown, not enforced).
//   offer: what the giver says when offering it. accept: said on "accept".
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
//   { type: 'task', room, hint, and any of: fight: { monster },
//       sneak: text, talk: text, pray: text, study: { read: [words], text } }
//       solved the grey zone's ways: kill, sneak, say, pray or read.
//       blocks: { dir, text } (optional) stops you going that way while
//       the task is the step you're on.
// After the last step, you return to the giver and "talk" to hand in.

module.exports = {
  people: {
    vorta: {
      name: 'Captain Tyrus Vorta',
      keywords: ['vorta', 'tyrus', 'captain'],
      room: 'west-square/west-gate',
      here: 'Captain Tyrus Vorta of the militia stands in the gateway with a slate of duty rosters, watching the road.',
      greet: 'Captain Vorta looks you over. "Another one out of the fog. Good. The militia always needs hands."',
      nothing: '"Nothing for you today," says Captain Vorta. "Come back tomorrow; the road never stays quiet for long."',
    },
    harg: {
      name: 'Fire Master Harg',
      keywords: ['harg', 'fire', 'master', 'priest'],
      room: 'west-square/krakatal-temple',
      here: 'Fire Master Harg, high priest of Krakatal, tends the forge, sleeves rolled to the shoulder.',
      greet: 'Fire Master Harg looks up from the coals. "Krakatal\'s fire burns for anyone willing to work. Are you?"',
      nothing: 'Fire Master Harg turns back to the forge. "Not today. The fire will tell me when I need you."',
    },
    danek: {
      name: 'Corporal Ilka Danek',
      keywords: ['danek', 'ilka', 'corporal', 'sentry'],
      room: 'west-road/watchtower',
      here: 'Corporal Ilka Danek of the militia warms both hands at the brazier by the door.',
      greet: 'Corporal Danek nods to you.',
      nothing: 'Corporal Danek nods. "Quiet out here, mostly. Mind the wolves."',
    },
    // ---------- The near tundra (step 9; approved 26 November 2026) ----------
    urza: {
      name: 'Urza Two-Rivers',
      keywords: ['urza', 'two-rivers', 'guide'],
      room: 'west-square/two-rivers-yard',
      here: 'Urza Two-Rivers is here, between lessons, with a map of the near tundra scratched on a hide.',
      greet: 'Urza Two-Rivers looks up from the bowstring. "Looking for tundra work? I have hunts for anyone who can travel."',
      nothing: '"Nothing today," says Urza Two-Rivers. "The tundra will have more work tomorrow."',
    },
    kesh: {
      name: 'Kesh',
      keywords: ['kesh', 'go-between'],
      room: 'near-tundra/winter-camp',
      here: 'Kesh, the half-orc go-between for the tribes, stands by the empty hole in the middle of the camp.',
      greet: 'Kesh looks at you for a long moment before speaking.',
      nothing: '"The camp is grateful," says Kesh. "Go well."',
    },
    herder: {
      name: 'a chained herder',
      keywords: ['herder', 'captive', 'chained'],
      room: 'near-tundra/abandoned-camp',
      onlyFor: 'stolen-post',
      here: 'A herder sits chained to a stake by the fire, head down.',
      greet: 'The herder looks up at you, afraid to hope.',
      nothing: 'The herder whispers, "Please. They\'ll come back."',
    },
    dusa: {
      name: 'Dusa Broznez',
      keywords: ['dusa', 'broznez', 'acolyte'],
      room: 'west-road/serpent-vault',
      onlyFor: 'cold-altar',
      here: 'Dusa Broznez, a young dwarf acolyte, sits against the wall with one ankle bound in a torn sleeve.',
      greet: 'Dusa looks up.',
      nothing: '"The altar," Dusa says. "It has to be lit."',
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
          study: { read: ['carvings', 'carving', 'arch', 'pillars'], text: 'The carvings show the stair, and a second, narrow way under the third pillar. You find it and squeeze through.' },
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
          hint: 'A cinder-wight, a shape of grey ash and frost, crouches on the altar. You could fight it, pray, read the runes round the altar\'s rim, or ask Dusa how the rite goes.',
          fight: { monster: 'west-road/cinder-wight' },
          pray: 'You blow on the last spark in Dusa\'s firepot and pray. The spark catches, the wight hisses into ash, and the altar burns.',
          study: { read: ['runes', 'rune', 'rim', 'altar'], text: 'The runes are the words of the rite. You speak them, and fire runs round the rim. The wight falls apart into cold ash.' },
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
          study: { read: ['marks', 'mark', 'stones', 'signs'], text: 'The daubed marks are the cult\'s road signs: west, to the Serpent ruin, and down.' },
          done: '(They took it to the Serpent ruin.)',
        },
        {
          type: 'task',
          room: 'near-tundra/sunken-hall',
          journal: 'Take the post back from the Serpent ruin (west of Web Hollow, then down).',
          hint: 'The ancestor post lies across a Serpent altar, and a cult priest paints it with blood, chanting. You could fight the priest, sneak in and take the post, speak the camp\'s words for the dead, pray, or read the rite scrawled on the wall.',
          fight: { monster: 'near-tundra/cult-priest' },
          sneak: 'While the priest\'s eyes are closed in the chant, you lift the post off the altar and back away into the dark.',
          talk: 'You speak the words Kesh\'s people say over the dead. The priest\'s chant stumbles and stops, and the post is only wood again. You take it.',
          pray: 'You pray over the post. The blood on it dries and flakes away, and the priest, shaking, lets you take it.',
          study: { read: ['rite', 'wall', 'scrawl', 'writing'], text: 'You read the rite aloud, backwards. The priest screams and flees up the stair, and you take the post.' },
          done: '(You have the ancestor post. It is heavy, and carved with a hundred marks.)',
        },
      ],
      handIn: 'Kesh runs a hand over the marks, sets the post back in its hole and stamps the earth down round it. "Every family will hear of this. Take this: it was carved from the old post\'s heartwood, the last time it was mended."',
      reward: { coins: 600, xp: 1200, items: ['near-tundra/spirit-post-charm'] },
    },
  },
};

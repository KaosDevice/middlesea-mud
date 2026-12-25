// What shopkeepers say: "talk <name>" (or "talk" in a shop) gives a
// greeting and a numbered menu, "ask <number>" picks from it, and the last
// choice is always Trade (the shop's list). Approved by the user on 26
// November 2026 ("Approve, build it"; design/archive/shopkeeper-talk-draft.md).
// Plain data, keyed by shop room, easy to edit. Talking never changes
// prices or stock. trusted and friend take greet's place for people the
// city or the camps trust (standing.js). The deep ice is talked of on the tundra only (Brannoc),
// and only vaguely; the quartermaster says nothing about the grey zone.
//
// Each shop: name, keywords (what "talk <word>" finds them by), greet, and
// topics: [{ label (shown in the menu), text (the answer) }].

module.exports = {
  'west-square/ivas-goods': {
    name: 'Ivas',
    keywords: ['ivas', 'shopkeeper'],
    greet: 'Ivas looks up from a tally of socks. "Buying, selling or just listening? I do all three."',
    trusted: 'Ivas waves you past two people who were there first. "Buying, selling or just listening? They can wait. They only want string."',
    friend: 'Ivas has the kettle on before the door shuts behind you. "I\'ve got gossip, and nobody to tell it to who isn\'t in it."',
    description: 'A sharp-eyed human with a pencil behind one ear and a tally of socks on the counter. Ivas weighs every customer quickly and fairly, the same way Ivas weighs rope.',
    topics: [
      {
        label: 'Ask about the ships',
        text: '"Late, all of them. Storms out on the Middle Sea, and the grain ships from the Empire a week behind and counting. The airship\'s late too, but that\'s one ship; it\'s the ordinary traders I\'m waiting on. I\'ve put my prices up on the last of the tea, and I\'m not sorry."',
      },
      {
        label: 'Ask about the harbour',
        text: '"The old fishers say the bay will close early this year: ice at the edges already, and it\'s barely autumn. Once it\'s in, nothing sails till the thaw, and whatever\'s still at sea stays there. Buy your lamp oil now."',
      },
      {
        label: 'Ask what people are saying',
        text: '"That the beastmen are restless, out east. That the mines make noises at night. That someone angered the gods, far away, and we\'ll all pay for it. People say a lot of things. I sell rope either way."',
      },
    ],
  },
  'west-square/broznez-smithy': {
    name: 'Ondra Broznez',
    keywords: ['ondra', 'broznez', 'smith', 'shopkeeper'],
    greet: 'Ondra Broznez works the bellows a moment longer before turning. "Speak up. The forge doesn\'t stop for talk."',
    trusted: '"You know what good work looks like," says Ondra Broznez. "Look, then, and tell me what you need."',
    friend: '"I kept the better one back for you," says Ondra Broznez. "Don\'t tell the others I\'ve got a back."',
    description: 'A dwarf smith in a scorched leather apron, arms like bridge cables, beard tucked into a belt away from the sparks. Ondra looks every blade over twice before it goes up on the wall.',
    topics: [
      {
        label: 'Ask about the forge',
        text: '"Shoddy, good, mastercrafted: I make all three, and I\'ll tell you which is which. Anyone who sells you shoddy and calls it good is no smith. And I don\'t buy rubbish, so don\'t bring me rubbish."',
      },
      {
        label: 'Ask about the winter',
        text: '"The guild wants every blade and mail shirt it can get before the snow shuts the roads. The militia, the miners, the caravan guards: everyone\'s arming. Nobody says why."',
      },
    ],
  },
  'west-square/pell-tailor': {
    name: 'Zora Pell',
    keywords: ['zora', 'pell', 'tailor', 'shopkeeper'],
    greet: 'Zora Pell doesn\'t stop sewing. "Wool, canvas or leather? Sit, if you can find somewhere. Not on the red braid."',
    trusted: 'Zora Pell clears a pile of wool off the good chair. "Sit. I know your size by now."',
    friend: 'Zora Pell bites off a thread. "Give me that coat a minute. No, I\'m not charging you, I just can\'t look at that sleeve any longer."',
    description: 'A halfling of the weavers\' guild sitting cross-legged on the counter, a needle flashing in and out of dark wool. A strip of bright red braid is pinned on Zora\'s own collar, the same as the one in the window.',
    topics: [
      {
        label: 'Ask about the cold',
        text: '"Everyone wants wool at once. The sheep are being culled early for winter, so there\'s less fleece and more customers. If you\'re going out past the wall, line everything. Twice."',
      },
      {
        label: 'Ask about the ships',
        text: '"I\'m waiting on a bale of southern dye that\'s sitting in a trader\'s hold somewhere, riding out a storm. If it doesn\'t come before the bay freezes, it\'s grey and brown for everyone till spring. Again."',
      },
    ],
  },
  'west-square/icebreak-powder': {
    name: 'Taras Icebreak',
    keywords: ['taras', 'icebreak', 'shopkeeper'],
    greet: 'Taras Icebreak keeps both hands flat on the counter, well away from the kegs. "Licence first, questions second. What is it?"',
    trusted: 'Taras Icebreak takes one hand off the counter to wave. "I don\'t need to see your papers. I need to have asked. So, I\'ve asked."',
    friend: 'Taras Icebreak takes both hands off the counter, and looks surprised to have done it. "Come in. Stamp your feet out there, not in here."',
    description: 'A careful dwarf with both hands kept flat on the counter, well away from the kegs. Taras smells faintly of sulfur, and wears the royal licence\'s crown mark stitched on one sleeve.',
    topics: [
      {
        label: 'Ask about the powder',
        text: '"Royal powder, royal licence, royal count. Every keg is chalked and every shot is counted. When I\'m out, I\'m out: the stock comes up from below once a day and not a grain sooner."',
      },
      {
        label: 'Ask about the harbour',
        text: '"If the bay ices early the last powder ships can\'t go out, and the crown will want them gone. So the guild is working double shifts below, and I\'m short every morning. That\'s the whole of it."',
      },
    ],
  },
  'west-square/kos-apothecary': {
    name: 'Milena Kos',
    keywords: ['milena', 'kos', 'apothecary', 'shopkeeper'],
    greet: 'Milena Kos peers at you over a jar of something green. "You look whole. Mostly. What can I do?"',
    trusted: '"Show me your hands," says Milena Kos. "Good. All ten. I do worry, you know, with the places you go."',
    friend: '"You\'re late," says Milena Kos. "I look for you about this time. What is it today, and does it hurt when I do this?"',
    description: 'A brisk halfling with green-stained fingertips and a sprig of something drying in her hair. Milena looks at you the way she looks at a jar on the shelf: checking what\'s inside, and how much is left.',
    topics: [
      {
        label: 'Ask about the herbs',
        text: '"Half of what I use comes in by sea, and the ships are late: storms, and ice coming early. The other half comes from the tundra, which is why I\'ll buy pelts and herbs from anyone who brings them back alive."',
      },
      {
        label: 'Ask about the winter',
        text: '"Every winter, coughs and frostbite. This winter, the nearer tribes are sending their old ones and their little ones into the city early. That means more coughs, and more mouths, and fewer draughts to go round. Buy yours now."',
      },
    ],
  },
  // Players' poisons (design/archive/player-conditions-draft.md). Claude's draft words.
  'west-square/back-cellar': {
    name: 'Vesna',
    keywords: ['vesna', 'poisoner', 'shopkeeper'],
    greet: 'Vesna doesn\'t get up. "Lida sent you, or you found the door yourself. Either way, keep your hands where I can see them."',
    description: 'A small old woman wrapped in three shawls, with clever, stained fingers and no eyebrows. Vesna has the calm of someone who knows exactly what is in every pot on her shelves.',
    topics: [
      {
        label: 'Ask about the venom',
        text: '"Smear it on the edge, not your thumb. It\'ll stay wet for one good fight, no longer. Spiders on the western road, mostly, boiled down. They owe us that much."',
      },
      {
        label: 'Ask who she sells to',
        text: '"People who know what they\'re doing. Lida\'s lot, and Urza\'s, once they\'ve learned. I don\'t sell to fools. Fools end up poisoning themselves, and then their friends come looking for me."',
      },
    ],
  },
  'grey/stores': {
    name: 'the quartermaster',
    keywords: ['quartermaster', 'shopkeeper'],
    greet: 'The quartermaster looks at you over spectacles on a string. "Name? No, don\'t tell me. You\'ll be in the ledger already."',
    description: 'A tired, tidy person in gray with spectacles on a string and a pen worn to a stub. The quartermaster\'s ledger is open on the counter, and the quartermaster seems to know what\'s in it without looking.',
    topics: [
      {
        label: 'Ask about the stores',
        text: '"Everything here is counted. Everything. If you take something, it\'s written down. If you buy something, that\'s written down too. Nothing in this room goes missing. Nearly nothing."',
      },
    ],
  },
  'tribe-lands/crossing-camp': {
    name: 'Brannoc Many-Knots',
    keywords: ['brannoc', 'many-knots', 'trader', 'shopkeeper'],
    greet: 'Brannoc looks up from a string of knotted cords and pats the sledge beside the fire. "Sit. Warm your hands. Then we\'ll talk about what\'s in your pack."',
    trusted: 'Brannoc makes room on the sledge without being asked. "Sit. There\'s a cord for you now. Look, this knot\'s your first trade."',
    friend: '"I\'ll lose on this and be glad to," says Brannoc, and pats the sledge. "Don\'t let the others hear me. They think I\'m getting old."',
    description: 'An old trader wrapped in furs, sitting on a sledge with a string of knotted cords running through his fingers. Every knot is a trade remembered, and Brannoc remembers a great many.',
    topics: [
      {
        label: 'Ask about the camps',
        text: '"Fishers on the shore, hunters behind the antlers, herders up north with the reindeer, and me here where the tracks cross. We don\'t all agree, but we all trade. Since the burning in the north, the camps keep closer than they used to."',
      },
      {
        label: 'Ask about the north',
        text: 'Brannoc\'s fingers stop on the cords. "The herders won\'t take the reindeer near the ice this year. They say it sings at night. I\'ve lived a long time and never heard ice sing. I don\'t want to start now."',
      },
      {
        label: 'Ask how trading works',
        text: '"I don\'t want your coins. What would I do with coins out here? Bring me hides, pelts, tusks: one for one, it doesn\'t matter which. Five for a good spear or a good coat. Fewer for the small things. \'Examine\' anything you\'re unsure of."',
      },
    ],
  },
};

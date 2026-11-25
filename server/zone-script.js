// The grey zone's words: the mentors, their lessons, and the tasks. Plain
// data, kept apart from the code so it is easy to edit. Claude's first
// draft of all the text, for the user to change. (Build step 7, part 1.)
//
// Approaches: fight, sneak, talk, pray, study. The commands that use them:
// kill, sneak, say, pray, read.

module.exports = {
  AREA: 'grey',
  HALL: 'grey/hall',
  YARD: 'grey/yard',

  // The first moment, for a new character on their cot.
  wake: [
    'A voice somewhere above you says, "Up you get, there\'s work."',
    'You are lying on a cot in a long grey hall.',
    '(Type "look" to look around, then "stand" to get up.)',
  ],
  lying: 'You\'re still lying on your cot. Type "stand" to get up.',
  stood: [
    'You swing your legs off the cot and stand. The floor is cold.',
    '(Type "inventory" to see what you carry, and "say" to speak. The door east leads to the Yard.)',
  ],
  yardHint: 'Five people are waiting for you. Talk to each of them ("talk bora", "talk nix", "talk oska", "talk teodor", "talk sefira"), then "follow" the one you like best.',

  mentors: {
    bora: {
      name: 'Bora Krenn',
      approach: 'fight',
      keywords: ['bora', 'krenn', 'sergeant', 'soldier'],
      here: 'Bora Krenn, a scarred old sergeant, stands with arms folded.',
      lesson: [
        'Bora Krenn looks you up and down. "Fists up. Higher."',
        '"Pick a target. \'consider\' it first. Then \'kill\' it. You swing every round on your own. One. Two. Three."',
        '"Going badly? \'flee\'. No shame in it. Dead is shameful."',
        '"Dummies are in the ring, north. They don\'t hit back. Most things do."',
      ],
      follow: '"Good," says Bora Krenn. "Stay close. Keep your guard up."',
      with: 'Bora Krenn is here, watching your guard.',
    },
    nix: {
      name: 'Nix',
      approach: 'sneak',
      keywords: ['nix', 'halfling', 'small'],
      here: 'Nix, a small halfling, sits on a barrel swinging their feet.',
      lesson: [
        'You look down. Your boots are on the barrel next to Nix. You never felt a thing.',
        '"Lesson one," says Nix, tossing them back. "Not everything wants fighting. Most things want walking past."',
        '"When there\'s a way by, \'sneak\'. Quiet feet, quiet hands. Nobody remembers someone they never saw."',
      ],
      follow: '"Thought you might," says Nix. You don\'t hear them hop down, but they\'re beside you.',
      with: 'Nix is here somewhere. You think.',
    },
    oska: {
      name: 'Oska Vranj',
      approach: 'talk',
      keywords: ['oska', 'vranj', 'half-orc', 'orc'],
      here: 'Oska Vranj, a big half-orc, leans against the wall, listening.',
      lesson: [
        'Oska Vranj lets the silence run a while before he speaks.',
        '"People will tell you what they want, if you let them. Then you can trade."',
        '"When someone stands in your way, \'say\' something to them. Ask. Offer. Listen to the answer."',
      ],
      follow: '"Then let\'s go and listen to people," says Oska Vranj.',
      with: 'Oska Vranj is here, saying nothing, missing nothing.',
    },
    teodor: {
      name: 'Teodor Silvercoin',
      approach: 'pray',
      keywords: ['teodor', 'silvercoin', 'dwarf', 'priest'],
      here: 'Teodor Silvercoin, a dwarf, tends a little shrine of candles.',
      lesson: [
        'Teodor Silvercoin has a candle burning for every god you can name, and a few you can\'t.',
        '"Which one would you light?" Teodor asks, without waiting for an answer. "You don\'t need to know yet."',
        '"When you\'re stuck, \'pray\'. Sometimes the gods answer. Sometimes you just notice what you missed."',
      ],
      follow: '"May someone watch over you," says Teodor Silvercoin, pinching out a candle. "I will, anyway."',
      with: 'Teodor Silvercoin is here, murmuring over a candle stub.',
    },
    sefira: {
      name: 'Sefira',
      approach: 'study',
      keywords: ['sefira', 'elf', 'scholar'],
      here: 'Sefira, a dawn elf with ink-stained fingers, reads in the doorway.',
      lesson: [
        'Sefira looks up from a book mid-sentence. "Oh! A question. Have you got a question? Good."',
        '"Everything is written down somewhere. Notices, ledgers, labels. Most people never \'read\' them."',
        '"\'examine\' things closely. \'read\' what\'s written. The answer is usually there."',
      ],
      follow: '"Splendid," says Sefira, and hands you a pencil you didn\'t ask for.',
      with: 'Sefira is here, reading something over your shoulder.',
    },
  },

  // Tasks. Each can be solved once per character, by any approach.
  // worth: the monster whose experience the task gives (a fight gives it
  // by the kill itself). fight.monster: killing it solves the task.
  // study.read: words that "read <word>" accepts.
  tasks: [
    {
      id: 'sparring',
      room: 'grey/yard-gate',
      worth: 'grey/gorm',
      hint: 'Gorm stands in front of the gate, grinning. He wants a bout, but he also looks easy to talk to, easy to slip past, and the notice on the gatepost might say something useful.',
      mentorHints: {
        fight: 'Bora Krenn mutters, "He wants a bout. Give him one."',
        sneak: 'Nix whispers, "He only watches the front. Sneak."',
        talk: 'Oska Vranj says quietly, "Ask him what he really wants."',
        pray: 'Teodor Silvercoin nods at the sky. "Ask for patience. Pray."',
        study: 'Sefira taps the notice on the gatepost. "Read it."',
      },
      fight: { monster: 'grey/gorm' },
      sneak: 'You wait until Gorm turns to wave at someone across the yard, and slip along the wall behind him. By the time he turns back you are leaning on the gatepost.',
      talk: 'You ask Gorm what he wants. "A bout," he says, then sighs. "Mostly someone to say I\'m good at it." You tell him he looks very good at it. He beams and steps aside.',
      pray: 'You bow your head and pray for a way through. When you look up, Gorm has gone pink. "Can\'t fight someone who\'s praying," he mumbles, and steps aside.',
      study: { read: ['notice', 'post', 'gatepost'], text: 'The notice reads: "No bouts at the gate. By order." You read it aloud. Gorm scratches his head, says "Fair enough," and steps aside.' },
      done: 'Gorm leans on the wall, letting people by.',
    },
    {
      id: 'practice-sword',
      room: 'grey/practice-ring',
      worth: 'grey/yard-rat',
      hint: 'The practice sword rack is empty. A fat rat by the fence has something wooden in its teeth. The slate board by the rack has names chalked on it, and the ring-keeper\'s shed is closed but not locked.',
      mentorHints: {
        fight: 'Bora Krenn points at the rat. "Thief. Deal with it."',
        sneak: 'Nix glances at the ring-keeper\'s shed. "Spares in there. Sneak."',
        talk: 'Oska Vranj says, "Say something. Someone always knows where things went."',
        pray: 'Teodor Silvercoin says, "Lost things turn up. Pray."',
        study: 'Sefira peers at the slate board. "Somebody signed it out. Read it."',
      },
      fight: { monster: 'grey/yard-rat' },
      sneak: 'You ease the shed door open, find a spare practice sword behind the brooms, and are back at the rack before anyone looks round.',
      talk: 'You ask around the ring. A boy sweeping sawdust admits he leant the last practice sword behind the fence, and fetches it for you.',
      pray: 'You pray to find what was lost. A moment later you notice a wooden hilt sticking out of the sawdust by your foot.',
      study: { read: ['slate', 'board', 'names'], text: 'The slate board says the last practice sword was signed out by "Gorm, to the fence." You find it leaning behind the fence where he left it.' },
      reward: 'grey/practice-sword',
      done: 'The practice sword rack has been sorted out.',
    },
  ],

  // Messages for the task commands when nothing here needs them.
  nothing: {
    sneak: 'There\'s nothing here to sneak past.',
    pray: 'You pray quietly. Nothing here seems to need an answer.',
    read: 'There is nothing here to read.',
  },
};

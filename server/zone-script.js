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
  FOG_EDGE: 'grey/fog-edge', // going east from here needs level 5
  FOG: 'grey/fog', // the do-over is offered here; east leads out, one way
  LEAVE_LEVEL: 5,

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
      with: 'Bora Krenn is here, keeping an eye on you.',
      description: 'A scarred old sergeant with a soldier\'s haircut gone grey and a nose that has been broken more than once. Bora\'s arms stay folded and both eyes follow your hands, as if counting the swings you haven\'t made yet.',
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
      description: 'A small halfling in soft gray clothes with a dozen pockets, most of them full of things that used to belong to other people. Nix is always just where you weren\'t looking a moment ago.',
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
      description: 'A big half-orc with patient eyes and a weathered, unhurried face. He leans on the wall as if he has all day, and he listens the way other people stare.',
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
      description: 'A gray-bearded dwarf in a coat dotted with candle wax. A little shrine of candle stubs stands at Teodor\'s elbow, one for every god you can name, and a few you can\'t.',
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
      description: 'A dawn elf with ink on every finger and a book open in one hand, a pencil behind one ear and another tucked in her hair. Sefira looks up from the page as if you might be the most interesting question of the day.',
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
      blocks: { dir: 'east', text: 'Gorm steps in front of the gate, grinning. "Not till we\'ve sorted out our bout!"' },
      sneak: 'You wait until Gorm turns to wave at someone across the yard, and slip along the wall behind him. By the time he turns back you are leaning on the gatepost.',
      talk: 'You ask Gorm what he wants. "A bout," he says, then sighs. "Mostly someone to say I\'m good at it." You tell him he looks very good at it. He beams and steps aside.',
      pray: 'You bow your head and pray for a way through. When you look up, Gorm has gone pink. "Can\'t fight someone who\'s praying," he mumbles, and steps aside.',
      study: { read: ['notice', 'post', 'gatepost'], shows: 'notice on the gatepost', text: 'The notice reads: "No bouts at the gate. By order." You read it aloud. Gorm scratches his head, says "Fair enough," and steps aside.' },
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
      study: { read: ['slate', 'board', 'names'], shows: 'slate board', text: 'The slate board says the last practice sword was signed out by "Gorm, to the fence." You find it leaning behind the fence where he left it.' },
      reward: 'grey/practice-sword',
      done: 'The practice sword rack has been sorted out.',
    },

    // ---------- The Stores ----------
    {
      id: 'chit',
      room: 'grey/stores',
      worth: 'grey/crate-thief',
      hint: 'The quartermaster has a leather cap for every new arrival, but won\'t hand it over without a chit, and the chits have been stolen. Someone is hiding behind the crates: the thief who stole the chits. The ledger on the counter is open, and the quartermaster looks tired enough to be persuaded.',
      mentorHints: {
        fight: 'Bora Krenn jerks a thumb at the crates. "Thief. Flush him out."',
        sneak: 'Nix murmurs, "Caps are on the shelf behind the counter. Sneak."',
        talk: 'Oska Vranj says, "Say something to the quartermaster. Tired people want a reason to say yes."',
        pray: 'Teodor Silvercoin says, "Pray. Quartermasters have consciences too."',
        study: 'Sefira runs a finger down the open ledger. "Your name might be in here. Read it."',
      },
      fight: { monster: 'grey/crate-thief' },
      sneak: 'While the quartermaster counts boots, you reach over the counter and lift a cap off the shelf. Nobody notices; the ledger will balance itself somehow.',
      talk: 'You explain that the chits were stolen and that you\'ll vouch for yourself. The quartermaster sighs, writes "issued, no chit" in the ledger, and hands you a cap.',
      pray: 'You murmur a prayer at the counter. The quartermaster glances up, looks embarrassed, and hands you a cap without another word.',
      study: { read: ['ledger', 'book'], shows: 'ledger', text: 'You read down the ledger and find your own name already there, marked "one cap, owed". You point at it. The quartermaster grunts and hands one over.' },
      reward: 'common/leather-cap',
      done: 'The quartermaster nods at you. Your cap has been issued. ("wear cap" to put it on.)',
    },
    {
      id: 'grain',
      room: 'grey/granary',
      worth: 'grey/grain-rat',
      hint: 'Rats have been at the grain sacks. You could deal with the rats, block their hole quietly, ask the cat-keeper next door for help, pray over the grain, or read the label on the tin by the door.',
      mentorHints: {
        fight: 'Bora Krenn says, "Rats. You know what to do."',
        sneak: 'Nix points at a dark gap in the wall. "Their hole. Sneak over and block it."',
        talk: 'Oska Vranj says, "The cat-keeper next door owes the quartermaster a favour. Say so."',
        pray: 'Teodor Silvercoin says, "There\'s a saint for grain, I\'m sure. Pray."',
        study: 'Sefira squints at the tin by the door. "There\'s a label. Read it."',
      },
      fight: { monster: 'grey/grain-rat' },
      sneak: 'You creep along the sacks without a sound, find the rats\' hole, and wedge it shut with a brick. The scratching stops.',
      talk: 'You call through to the cat-keeper next door. A moment later a large, bored cat strolls in, and the rats leave in a hurry.',
      pray: 'You pray over the spilled grain. The rats go quiet, and when you look again, they have gone.',
      study: { read: ['label', 'tin'], shows: 'label on the tin', text: 'The label says: "Peppermint oil. Rats hate it. A few drops at the hole." You find the hole and do as it says. The rats leave in disgust.' },
      done: 'The grain sacks are safe from the rats.',
    },

    // ---------- The Wilds ----------
    {
      id: 'wolf',
      room: 'grey/campfire',
      worth: 'grey/young-wolf',
      hint: 'A young wolf keeps circling the campfire, too hungry to leave and too nervous to come close. You could fight it, slip away from it, talk to it calmly, pray, or read the hunters\' notes hanging on the post.',
      mentorHints: {
        fight: 'Bora Krenn says, "It\'s testing you. Show it teeth."',
        sneak: 'Nix says, "Wolves follow what runs. Don\'t run. Sneak."',
        talk: 'Oska Vranj says, "Animals hear the voice, not the words. Say something, low and steady."',
        pray: 'Teodor Silvercoin says, "The wild has its gods too. Pray to them."',
        study: 'Sefira taps the hunters\' notes. "Somebody has met this wolf before. Read them."',
      },
      fight: { monster: 'grey/young-wolf' },
      sneak: 'You move away from the fire slowly, keeping low and never turning your back. The wolf loses interest and trots off into the grass.',
      talk: 'You talk to the wolf, low and steady, about nothing at all. Its ears go back, then forward, and at last it lies down at the edge of the firelight and stays there, harmless.',
      pray: 'You pray quietly to whatever watches the wild places. The wolf lifts its head as if it heard something else, and lopes off into the dark.',
      study: { read: ['notes', 'hunters', 'book'], shows: 'hunters\' notes', text: 'The hunters\' notes say: "Young wolves: throw them the pot scrapings. They come back, but they don\'t bite." You throw the scrapings. The wolf takes them and slinks off.' },
      done: 'The young wolf keeps its distance from the fire now.',
    },
    {
      id: 'herder',
      room: 'grey/ridge',
      worth: 'grey/boar',
      hint: 'A herder is stuck up a thorn bush, held there by a bad-tempered boar. You could fight the boar, sneak the herder down behind it, call out to them, pray, or read the trail signs scratched on the stones.',
      mentorHints: {
        fight: 'Bora Krenn says, "Boar. Mind the tusks."',
        sneak: 'Nix says, "Boars look forward. Sneak round behind."',
        talk: 'Oska Vranj says, "The herder knows this boar. Say something to them and ask."',
        pray: 'Teodor Silvercoin says, "Pray. Herders have been rescued by stranger things."',
        study: 'Sefira crouches by the marked stones. "Trail signs. Read them."',
      },
      fight: { monster: 'grey/boar' },
      sneak: 'You circle behind the boar while it glares at the bush, and help the herder down the far side without it noticing.',
      talk: 'You call up to the herder, who shouts back that the boar hates whistling. You whistle. The boar snorts in disgust and wanders off.',
      pray: 'You pray for the herder. The boar suddenly remembers something important elsewhere and trots away.',
      study: { read: ['signs', 'marks', 'stones', 'trail'], shows: 'trail signs', text: 'The trail signs mark a boar\'s wallow to the east. You lead the boar there with a handful of acorns, and the herder climbs down.' },
      reward: 'common/healing-draught',
      rewardText: 'The grateful herder presses a healing draught into your hand.',
      done: 'The herder is safe, and the boar has calmed down.',
    },

    // ---------- The Fog ----------
    {
      id: 'gatekeeper',
      room: 'grey/fog-gate',
      worth: 'grey/gatekeeper',
      hint: 'The gatekeeper blocks the way to the fog. "Everyone who passes answers one question: who are you going to be? There\'s no wrong answer." Fight them, sneak past, "say" your answer, "pray", or "read slate".',
      mentorHints: {
        fight: 'Bora Krenn says, "They\'ll want to see it. Show them."',
        sneak: 'Nix says, "Gatekeepers write slowly. Sneak."',
        talk: 'Oska Vranj says, "Just answer the question. Say it."',
        pray: 'Teodor Silvercoin says, "Pray, and let them see you do it."',
        study: 'Sefira cranes to see the slate. "The answer is written there. Read it."',
      },
      fight: { monster: 'grey/gatekeeper' },
      sneak: 'You wait until the gatekeeper bends over the slate, then step past without a sound. "Hm," they say behind you, writing something down. "That\'s an answer too."',
      talk: 'You tell the gatekeeper who you mean to be. They listen, nod, and write it on the slate. "Go on, then."',
      pray: 'You bow your head and pray. The gatekeeper watches, then writes on the slate. "That\'s an answer," they say. "Go on."',
      study: { read: ['slate'], shows: 'slate', text: 'The slate says: "Anyone who reads this has answered." The gatekeeper smiles and waves you on.' },
      done: 'The gatekeeper nods to you as you pass.',
    },
    {
      id: 'last-lesson',
      room: 'grey/fog-edge',
      worth: 'grey/shape',
      hint: 'A shape stands in the path where the fog begins, and will not move. Your mentor watches to see what you do. A waystone by the path is carved with words.',
      mentorHints: {
        fight: 'Bora Krenn says, "Last lesson. Same as the first. Fists up."',
        sneak: 'Nix says, "Last lesson. It can\'t stop what it can\'t see. Sneak."',
        talk: 'Oska Vranj says, "Last lesson. Even this will listen. Say something."',
        pray: 'Teodor Silvercoin says, "Last lesson. Pray, and mean it."',
        study: 'Sefira says, "Last lesson. Read the waystone."',
      },
      fight: { monster: 'grey/shape' },
      sneak: 'You step into the fog beside the path, and the shape stares at the place where you were. When you look back, it has gone.',
      talk: 'You speak to the shape. It says nothing, but it listens, and when you finish it is no longer there.',
      pray: 'You pray, and the shape thins like breath on a cold morning until there is nothing left.',
      study: { read: ['waystone', 'stone', 'words'], shows: 'waystone', text: 'The waystone reads: "What stands in the fog is what you bring to it." You read it aloud, and the shape is gone.' },
      done: 'The path into the fog is clear.',
    },
  ],

  // ---------- Leaving through the fog ----------

  // Walking east into the fog before level 5.
  notReady: {
    mentor: '{mentor} stops you with a hand on your arm. "Not yet. Back to the Wilds, and come back stronger. You need to be level 5."',
    none: 'The fog pushes back at you like a wall. You are not ready. (You need to be level 5.)',
  },
  // Shown with "look" in the fog itself.
  // The thought before leaving: the user's wish, 27 November 2026.
  fogThought: 'You find yourself thinking: you should find a trainer, and choose a path for good. The city will have signs to point the way.',
  fogOffer: 'A voice in the fog asks, "Is this the life you want?" Walk on east into the city, one way only. Or type "start over" to go back to your cot at level 1 with only the club, clothes, bag and coins you started with.',
  startOverAsk: 'Starting over takes you back to level 1, with only the club, clothes, bag and coins you started with, on your cot in the grey hall. Your tally starts again too. This can\'t be undone. Type "start over yes" if you are sure.',
  startOverNotHere: 'Only in the fog can you start over.',
  startOverDone: 'The fog closes in, and everything you were falls away like a dream.',
  // Coming out of the fog into West Square.
  arrive: [
    'You walk on through the grey, and the grey thins. Cobbles appear under your feet, then walls, then a sky.',
    'You are standing in a city square, with no fog anywhere behind you.',
  ],
  // {first} and {second} become "a warrior", "an ...", and so on.
  offered: 'You have the makings of {first}, or perhaps {second}. The trainers of this city will know what to do with you. (Find their trainer and type "join". "help trainers" tells you more.)',
  // When a classless character's offer is worked out again on logging in.
  reoffered: '(Looking back on your time in the grey, you see you have the makings of {first}, or perhaps {second}. Find their trainer and type "join".)',

  // ---------- The fast start (build step 7, last piece) ----------
  // For accounts that already have a level 5+ character: offered on the
  // cot. Six questions, one per task before the Fog (each answer counts
  // as solving that task that way), then the mentor. The approaches come
  // in a different, fixed order in each question.
  fast: {
    GATE: 'grey/fog-gate',
    LEVEL: 5,
    offer: 'The voice adds, "Done this before, have you?" (Type "fast start" to answer seven quick questions and skip ahead to the edge of the fog at level 5. Or just "look" and "stand", and play the zone as normal.)',
    notAccount: 'Only accounts that already have a character of level 5 or more can take the fast start.',
    notFresh: 'The fast start is only for a new character still lying on their cot, before they have done anything else.',
    intro: [
      'The voice says, "Good. Tell me how you\'d handle a few things, and we\'ll skip the rest."',
      '(Type the number of your answer. "fast start stop" stops; nothing changes until the last answer.)',
    ],
    remind: 'Answer with a number from 1 to {n}, or type "fast start stop".',
    stopped: 'The voice says, "Suit yourself." Nothing has changed. You are still lying on your cot.',
    questions: [
      {
        task: 'sparring',
        ask: 'A grinning sparring partner blocks a gate and wants a bout before he\'ll let you through. You...',
        answers: [
          ['fight', 'give him his bout.'],
          ['talk', 'ask him what he really wants.'],
          ['study', 'read the notice nailed to the gatepost.'],
          ['sneak', 'wait until he looks away, and slip past.'],
          ['pray', 'bow your head and pray for patience.'],
        ],
      },
      {
        task: 'practice-sword',
        ask: 'The practice sword you need is missing, and a fat rat by the fence has something wooden in its teeth. You...',
        answers: [
          ['sneak', 'slip into the ring-keeper\'s shed and borrow a spare.'],
          ['fight', 'go after the rat.'],
          ['pray', 'pray to find what was lost.'],
          ['study', 'check the slate board to see who signed it out.'],
          ['talk', 'ask around until someone owns up.'],
        ],
      },
      {
        task: 'chit',
        ask: 'A tired quartermaster won\'t hand over your leather cap without a chit, and the chits have been stolen. You...',
        answers: [
          ['talk', 'talk the quartermaster round.'],
          ['study', 'look for your own name in the ledger.'],
          ['fight', 'flush out the thief hiding in a crate.'],
          ['pray', 'say a quiet prayer at the counter.'],
          ['sneak', 'lift what you need off the shelf while nobody\'s looking.'],
        ],
      },
      {
        task: 'grain',
        ask: 'Rats are at the grain sacks. You...',
        answers: [
          ['pray', 'pray over the grain.'],
          ['sneak', 'creep over and block their hole.'],
          ['talk', 'ask the cat-keeper next door for a favour.'],
          ['fight', 'deal with the rats yourself.'],
          ['study', 'read the label on the tin by the door.'],
        ],
      },
      {
        task: 'wolf',
        ask: 'A hungry young wolf keeps circling your campfire. You...',
        answers: [
          ['study', 'read the hunters\' notes hanging on the post.'],
          ['pray', 'pray to whatever watches the wild places.'],
          ['sneak', 'back away slowly, never turning your back.'],
          ['talk', 'talk to it, low and steady.'],
          ['fight', 'fight it.'],
        ],
      },
      {
        task: 'herder',
        ask: 'A bad-tempered boar has a herder stuck up a thorn bush. You...',
        answers: [
          ['sneak', 'circle behind the boar and help the herder down.'],
          ['talk', 'call up to the herder and ask what the boar hates.'],
          ['pray', 'pray for the herder.'],
          ['fight', 'fight the boar.'],
          ['study', 'read the trail signs scratched on the stones.'],
        ],
      },
    ],
    mentorAsk: '"Last one. Whose advice would you follow?"',
    mentorAnswers: [
      ['oska', 'Oska Vranj, the big half-orc who listens.'],
      ['sefira', 'Sefira, the dawn elf with ink-stained fingers.'],
      ['bora', 'Bora Krenn, the scarred old sergeant.'],
      ['teodor', 'Teodor Silvercoin, the dwarf with a candle for every god.'],
      ['nix', 'Nix, the small halfling who walks past things.'],
    ],
    // The task rewards a zone run gives (the user's "What a zone run gives").
    rewards: ['practice-sword', 'chit', 'herder'],
    done: [
      'The voice says, "That\'ll do."',
      'The hall, the yard, the stores and the wilds go by like a dream half remembered, and you find yourself at the edge of the Wilds, where the fog begins.',
      '(You are level 5. You have a wooden practice sword, a leather cap and a healing draught. Two tasks are left: the gatekeeper here, and the last lesson at the fog\'s edge, east.)',
    ],
  },

  // Messages for the task commands when nothing here needs them.
  nothing: {
    sneak: 'There\'s nothing here to sneak past.',
    pray: 'You pray quietly. Nothing here seems to need an answer.',
    read: 'There is nothing here to read.',
  },
};

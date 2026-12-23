// Player help: the topics shown by "help <topic>" in the game and on the
// /guide page, from one text. Approved by the user on 26 November 2026
// ("Approve, build it"; design/player-help-draft.md). Plain data, easy to
// edit: change the words here and both the game and the guide follow.
//
// Each topic: id, title, words (what "help <word>" finds it by) and text,
// a list of blocks: a string is a paragraph; an array is a list of points.
// **Bold** marks words to stand out (bold on the guide page; plain in the
// game). Keep it plain English, the rules plus where to go: no quest or
// monster details, and nothing about the grey zone beyond "Starting out".

module.exports = [
  {
    id: 'start',
    title: 'Starting out',
    words: ['start', 'new', 'newbie', 'begin'],
    text: [
      'Welcome to Iron Torvah, the dwarven city on the Middle Sea. The world is in flux, Autumn is here and Winter is on its way.',
      'New characters wake on a cot in the Grey Hall. What happens there is for you to find out; when you leave it, at level 5, you come out in West Square, just inside the city\'s west gate.',
      'A few things worth knowing from the start:',
      [
        'Type commands in the box at the bottom and press Enter. "look" (or "l") is always a good first step, and "help" (or just "?") lists the help topics.',
        'Most commands work by their first three letters or more: "kil rat", "att rat", "inv", "equ". If two commands start the same way ("loo" could be look or loot), type a few more letters. Commands you can\'t take back always need the whole word: quit, start over, abandon, join, raise and sell.',
        'The bar above the command box shows how you\'re doing: Hits, Stamina, Power, experience and coins, with the exits as buttons. Coins are short there: Wealth: 2g,6s,8c is 2 gold towers, 6 silver moons and 8 copper bits. "prompt on" also prints the numbers in brackets after each reply, [Hits 22/22 Stamina 22/22]; "prompt off" stops that.',
        'The game saves as you play. "quit" leaves; you come back where you left off.',
        'At level 5 you choose a class at a trainer in West Square (see Classes and gods).',
        'If an account already has a character of level 5 or more, a new character can type "fast start" on the cot to answer a few questions and skip ahead.',
      ],
    ],
  },
  {
    id: 'moving',
    title: 'Looking and moving',
    words: ['look', 'move', 'exits'],
    text: [
      '"look" shows the room you\'re in: what it\'s like, the ways out, who and what is here. Walk with north, east, south, west, up and down, or n, e, s, w, u, d. Some places also have diagonal ways: northeast, northwest, southeast and southwest, or ne, nw, se, sw. Where there is a door into a building, "enter" (or "in") goes inside and "exit" (or "out", "leave") comes back out.',
      'Some rooms say "From here you can travel: ...". That\'s a journey to another part of the world (see Travel and the regions).',
      'The box beside the text is your map, and "map" prints it (see The map).',
      '"examine <thing>" (or "exa") looks closely at an item or a monster. "who" shows who else is in the world.',
    ],
  },
  {
    id: 'map',
    title: 'The map',
    words: ['map', 'maps', 'mapping'],
    text: [
      'You draw your own map as you go. A room goes on it the first time you see it **with light**, and your map is kept with your character.',
      'The map shows one area at a time (West Square, the old mines, the beast wastes...) and one floor at a time. Going up or down a stair, ladder or shaft moves you to another floor; walking into another area starts that area\'s map.',
      '**The box** beside the game text shows the rooms around you, about seven across and five down, and moves with you:',
      [
        'The gold square is you.',
        'A small triangle on a room\'s corner is a way up (top) or down (bottom).',
        '$ is a shop or a trader. * is a person: someone with work for you, a trainer or a healer.',
        'Lines are paths between rooms. A short line leading off a room is a way you haven\'t explored yet; a blue one leads into another area.',
        'Hold the mouse over a room to see its name.',
      ],
      '**"map"** prints the whole floor you\'ve mapped, in plain letters:',
      [
        '[@] is you, [^] a way up, [v] a way down, [%] both, [$] a shop, [*] a person, [ ] any other room.',
        'Under the map it lists the ways off it into other areas, such as "North, from Gate Lane: to The old mines."',
      ],
      'The map is a sketch, not a survey. Some paths are drawn longer than others so that rooms don\'t sit on top of each other; a longer line doesn\'t mean a longer walk. Where a path loops round and doesn\'t quite meet up, the box draws a bent line and the printed map leaves it out.',
      '**In the dark** your map stays as it was: you show as a dashed outline (the printed map says the room isn\'t on your map yet), and the room only goes on your map once you see it with a torch or a lantern (see Darkness and lights).',
    ],
  },
  {
    id: 'talking',
    title: 'Talking, people and quests',
    words: ['talk', 'quests', 'journal', 'say'],
    text: [
      '"say <words>", or just \'<words>, speaks to everyone in the room. Each character speaks Common and at least one other language; "language" lists yours, and "language <name>" switches to it.',
      'Some people have work for you. "talk <name>" to hear what they offer, then "accept" (or "accept 2" when there\'s a list). Your journal keeps track: "journal", "j" or "quests" shows what you\'ve taken on, what to do next and where, and how far along you are. When a job is done, go back and "talk" to the person who gave it to collect your reward.',
      'Daily patrols can be done again 24 hours after you hand them in. Story quests are done once. "abandon <quest>" drops one.',
      'There will also be chain or story quests, with one part of the tale leading to the next as you look for answers.',
      'Some quests can be solved in more than one way: fighting, sneaking past, saying the right thing, praying, or reading what\'s written there. Look around: the quest usually hints at what might work. While you have something like that to do in a room, monsters there that attack on sight leave you be until you start a fight.',
    ],
  },
  {
    id: 'fighting',
    title: 'Fighting',
    words: ['fight', 'combat', 'kill', 'flee', 'share', 'sharing', 'group'],
    text: [
      '"consider <monster>" (or "con") tells you how dangerous it is. "kill <monster>" (or "k") starts a fight. After that you attack every round on your own; you can add moves and spells as you go (see Classes and gods).',
      'Fights have three distances: far, close and melee. Hand weapons work in melee; bows and guns reach further. Guns hit hard but fire every other round, and need shot and powder.',
      'Some monsters attack on sight. Most wait for you to start something.',
      'When several players hurt the same monster, the kill is shared. Two of you get 75% of the experience each, three get 60%, four or more 50%. If it is worth less to the highest-level player who helped, everyone gets that lower rate. The coins are split, and each item is set aside for one of you, taking turns: "loot" takes your part. After 2 minutes, anything left is free to anyone. You must be in the room, and alive, when it dies. Healing counts as helping: Mend a player who is fighting and you share that kill too.',
      '"flee" tries to run out a random exit. It works better with good Dexterity and when you\'re not in melee. Some hunters follow you.',
      'Now and then a blow is a critical hit and does half as much damage again; good Dexterity makes yours more likely, and monsters land them too, a little less often.',
      'A bad miss is a critical miss: you lose your next turn, and once in a while your weapon flies out of your hand and lands at your feet. You fight with your fists until you pick it up with "get" (in a fight that uses your turn). Monsters fumble too: they stumble, drop their weapons, or hurt themselves.',
      'A spell can misfire: rarely, the Power is spent and nothing happens.',
      '"numbers on" shows the damage numbers in fights.',
    ],
  },
  {
    id: 'classes',
    title: 'Classes and gods',
    words: ['classes', 'class', 'gods', 'trainers'],
    text: [
      'How you handled the grey zone decides which two classes you can take: mostly fighting points to warrior, sneaking to rogue or scout, talking to rogue or priest, praying to priest or holy warrior, and reading to mage. "score" shows your two. At level 5, go to one of their trainers: "talk <trainer>" to hear what they think of you, then "join" to take the class, for life. Your trainer also kits you out: a weapon, a full set of armor and a shield if your class uses one, good until about level 10. It is trainer\'s issue, so shops won\'t buy it. The signpost in West Square ("read sign") points the way. The trainers are along Trainers\' Row and around West Square:',
      [
        '**Warrior** (Dobran Hammerfall, Hammerfall\'s Yard): heavy armour, heavy blows, shields.',
        '**Rogue** (Lida Sokol, Sokol\'s Locks): light armour, hiding, dirty tricks.',
        '**Scout** (Urza Two-Rivers, the Butts Yard): light armour, bows, marking prey.',
        '**Mage** (Velimir Orlov, Velimir Orlov\'s Workshop, up the stairs from Trainers\' Row): cloth only, spells of fire and frost, using Power from Intellect.',
        '**Priest** (Sister Hester, the Temple of Ilomadar): medium armour, healing and blessings, using Power from Spirit.',
        '**Holy warrior** (Mirko Dalan, the Chapel of Praxas): heavy armour, a fighter with a god\'s gifts.',
      ],
      'Priests and holy warriors serve one of three gods, named when they join ("join krakatal"): **Ilomadar**, of Suffering and Healing; **Krakatal**, of Fire, the dwarves\' god of the forge; or **Praxas**, of Justice. Each god gives a gift, and allows its own weapons.',
      'How to use your skills and spells: see Using skills and spells ("help skills").',
    ],
  },
  {
    // Added 27 November 2026: the user's "help needs a using skills and
    // spells section", with the short forms they asked for (draft in
    // design/player-help-draft.md, section 5).
    id: 'skills',
    title: 'Using skills and spells',
    words: ['skills', 'spells', 'cast', 'moves', 'learn', 'spell', 'skill'],
    text: [
      'Once you have a class, "skills" lists what you know: what each one does, what it costs, and what to type. Moves cost Stamina; spells cost Power.',
      'Moves have their own short words: "heavy", "bash", "aim" and so on. Spells use "cast": "cast firebolt". Add a target to aim at someone ("bash rat"), or to start a fight with it ("cast firebolt rat"). Short forms work: the first three letters of a move ("hea rat"), "cas" for "cast", the start of a spell\'s name ("cas fir rat"), and the word self or me for spells on yourself ("cas mag self"). "stance" and "quickshot" need more letters, so they aren\'t mistaken for "stand" and "quit".',
      'When they happen:',
      [
        '**Readied moves** (such as Heavy blow, Aimed shot, Cleave, Hamstring, Sunder, Finishing blow, Heartseeker and Judgment) go with your next attack, and are paid for when it lands.',
        '**Actions** (such as Shield bash, Frost grip, Blessing, Second wind, Vanish, Ward, Volley and Sanctuary) take your attack for the round.',
        '**Quick ones** (Iron stance, Mark prey, Kindle, Divine Inspiration, Challenge, Guard, Bear the wound, Forgefire, Verdict, Shield wall, Quicken and Last stand) happen at once and don\'t cost your attack.',
        '**Long spells** (Firebolt, Frost Dart, Smite, Banish, Mend, Healing circle, Thunderclap, Chain lightning, Deep frost and Skyfall) take the whole round and land at its end. A hit while you cast may spoil the spell (never Banish), and the Power is spent anyway. Good Will makes that less likely; holding a shield makes it more likely. After "cast quicken", a mage\'s next long spell lands at once instead.',
        '**Fire, frost and lightning:** Firebolt, Skyfall, Kindle and Forgefire are fire; Frost Dart, Frost grip and Deep frost are frost; Chain lightning is lightning. A creature weak to one takes double from it, and one that resists it takes none (Frost grip and Deep frost still hold it back). "examine" doesn\'t say which; experience does.',
        '**Always on** (Two weapons, Deep cut, Arcane focus, Steady hand, Riposte, Rapid fire, Battle rhythm, Black venom and Unshaken): nothing to type.',
        '**For a friend:** Challenge draws the foes attacking your friends onto you, and "guard <name>" takes half of each blow meant for a friend. "cast bear <name>" takes a friend\'s wounds onto you, "cast ward <name>" soaks blows for them, and Shield wall and Healing circle cover everyone fighting beside you. Sunder splits a foe\'s armor for everyone who hits it. "cast sanctuary <name>" keeps every foe off a friend for 2 rounds, or until they attack: until they type "kill", a move or a spell at a foe, they hold back by themselves. Unshaken steadies everyone\'s Will. A friend is anyone fighting the same monster as you.',
      ],
      '**Once the fight is over,** "cast call back <name>" lets a priest bring back somebody who died in the last 10 minutes, if they agree (they type "return"). Stand where they fell.',
      'Snare is set before a fight ("snare"), and stays ready until one springs it.',
      'Out of a fight you can cast Mage Armour, Blessing, Renewal and Mend on yourself. Blessing, Renewal and Mend also work on another player in the same room, in a fight or out of one: "cast mend <name>". Blessing lasts only a few rounds, so cast it just before a fight. Mage Armour lasts 5 minutes, so keep it up while you explore.',
      'In a fight only Stamina comes back, slowly. Both refill after the fight, faster at inns and campsites.',
      'New skills come at levels 15, 25, 35, 45, 55, 65, 75, 85 and 95. Go back to your own trainer and type "learn <skill>": they cost 2, 6, 12, 18, 25, 33, 42, 52 and 63 gold towers. Your first skills are free when you join.',
    ],
  },
  {
    id: 'ancestries',
    title: 'Ancestries and languages',
    words: ['ancestry', 'races', 'languages'],
    text: [
      'You choose an ancestry when you make a character: dwarf, human, half-orc, halfling, or one of the elves (dawn, dusk or wood). Each has its own small gifts, shown when you choose. A few that matter out in the world: dwarves see in the dark; half-orcs and elves see in dim places; halflings are good at hiding.',
      'Everyone speaks Common. Dwarves also speak Dwarvish, half-orcs Orcish (the tribal tongue), halflings Halfling and elves Elvish; humans pick one extra language. The tribes out west speak Orcish among themselves.',
    ],
  },
  {
    id: 'stats',
    title: 'Stats and raises',
    words: ['stats', 'raise', 'hits', 'stamina', 'power'],
    text: [
      'Six stats: **Strength** (Hits, Stamina, and damage with hand weapons), **Dexterity** (hitting, dodging, critical blows, fleeing, and damage with bows), **Health** (Hits and Stamina), **Intellect** (a mage\'s Power), **Spirit** (a priest\'s Power, healing, and holy power) and **Will** (standing firm against fear, and staying on your feet after a terrible blow). "score" shows yours.',
      '**Hits** are your life. **Stamina** pays for fighters\' moves. **Power** pays for spells.',
      'Every 5 levels you get a stat raise: "raise <stat> <stat>" adds 1 to two different stats (up to 25). Raises wait until you spend them. Some gear adds to your stats too, while you wear it.',
    ],
  },
  {
    id: 'death',
    title: 'Death and menhirs',
    words: ['death', 'dying', 'menhir', 'corpse', 'recover', 'appeal', 'stuck'],
    text: [
      'If your Hits run out, you die, and wake beside the nearest menhir, one of the old standing stones that people and animals keep well away from, with a quarter of your Hits.',
      'Everything you were carrying, coins too, stays on your corpse where you fell; what you were wearing comes with you. Your corpse never rots, and only you can loot it: go back and type "loot". If you can\'t get back, "recover" carries your corpse to West Square, once an hour.',
      'A priest of level 95 or more can call you back within 10 minutes of your death, if they stand where you fell: you type "return", and you\'re there, with half your Hits and full experience again.',
      'For 30 minutes after dying (real time, whether you\'re playing or not) you earn half experience.',
      'Stuck? If something has gone wrong that "recover" can\'t fix (your corpse is somewhere you can\'t reach, or something looks like a bug), type "appeal" and say what\'s wrong: "appeal my corpse is under the ice". A GM will answer when they can; if you\'re not playing then, you\'ll see the answer when you next come in. "appeal" on its own shows your open appeals.',
    ],
  },
  {
    id: 'poison',
    title: 'Poison',
    words: ['poison', 'poisoned', 'venom', 'numbing', 'numbed', 'antidote', 'cure', 'cleanse', 'bite', 'spider'],
    text: [
      'Some creatures are poisonous: spiders, so far. Now and then a bite that lands poisons you. A round passes every 6 seconds out of a fight, and running from the fight doesn\'t stop the poison.',
      'Venom (the spiders on the western road) burns away 1 Hit a round for 5 rounds. Venom can kill you. Numbing poison (the frost spiders of the tundra and the tribe lands) makes your weapon blows 20% less likely to hit for 3 rounds; it does no damage, and spells aren\'t affected.',
      'Another bite while you\'re poisoned doesn\'t add more; it starts the rounds again. You carry one poison at a time. The status bar says "Poisoned" or "Numbed", and "score" shows how many rounds are left.',
      'To cure it: drink a vial of antidote (1 silver moon at Milena Kos\'s apothecary on Net-Menders\' Street; in a fight it costs your attack that round), have Sister Hester at the Temple of Ilomadar cure you with "heal" (a silver moon, on top of a copper bit a Hit), or ask a priest (level 15) or holy warrior (level 25) to "cast cleanse <your name>". Or wait for it to wear off.',
      'Logging out doesn\'t cure poison. It waits until you come back.',
      '**Using poison yourself:** rogues (level 15) and scouts (level 25) can learn Use Poison. Vesna sells pots of blade venom (2 silver moons) in the back cellar behind Lida Sokol\'s locks, only to those who know it. "apply venom" coats your weapon: out of a fight it lasts through your next fight; in a fight it costs your attack that round and lasts the rest of the fight. Each blow that lands has an even chance to poison the creature for 5 rounds, unless it shrugs it off (stronger creatures more often). Spirits can\'t be poisoned.',
    ],
  },
  {
    id: 'burning',
    title: 'Burning',
    words: ['burning', 'burn', 'fire', 'flames', 'roll', 'alight'],
    text: [
      'Some creatures attack with fire. Now and then a blow that lands sets you alight: you burn for 3 rounds, a few Hits each round (more from stronger creatures). A round passes every 6 seconds out of a fight, and running doesn\'t put the fire out. Burning can kill you.',
      'Another flame while you burn starts the 3 rounds again. Burning is separate from poison: you can be both at once. The status bar says "Burning", and "score" shows the rounds left.',
      'To put it out, type "roll": you drop and roll, and the flames go out. In a fight it costs your attack that round. Sister Hester\'s "heal" at the Temple of Ilomadar puts it out too. Logging out doesn\'t: it waits until you come back.',
    ],
  },
  {
    id: 'conditions',
    title: 'Paralysis and slow',
    words: ['conditions', 'paralysis', 'paralyzed', 'paralysed', 'frozen', 'slow', 'slowed', 'haste', 'hasted', 'swiftness', 'hold', 'held', 'undead', 'wail', 'fear'],
    text: [
      'Some creatures can paralyze you. Now and then a blow that lands freezes you for 2 rounds, unless your Will lets you shake it off. While you\'re frozen you can\'t attack, cast, drink, move or run away; you can still talk and look around. After it wears off you\'re safe from another freeze for 3 rounds.',
      'Some creatures can slow you. Now and then a blow that lands slows you for 5 rounds: you act only every other round, starting with the next one. Another slowing blow starts the 5 rounds again.',
      'A round passes every 6 seconds out of a fight. The status bar says "Paralyzed" or "Slowed", and "score" shows the rounds left.',
      'Mages can do this to creatures too: Slow (level 15) makes a creature act every other round for the rest of the fight, unless it shrugs it off.',
      'Priests can hold creatures still: Hold Person (level 15; holy warriors at 25) works on people, foes that fight with a weapon, and Hold Monster (priests at 35) on anything. The foe has to be next to you; unless it shrugs it off, it can\'t move or attack for 4 rounds. 3 Power, once a fight. "cast hold <foe>" uses whichever of the two works.',
      '**Haste** is the opposite: two turns a round for 3 rounds. Mages learn it at level 30 ("cast haste", or "cast haste <name>" on another player here); anyone can drink a swiftness draught (10 silver moons at Milena Kos\'s apothecary; in a fight, drinking costs that round). A damage spell or Mend is cast again on the second turn; anything else, you attack. If you are hasted and slowed at once, they cancel out and you act once a round. The status bar says "Hasted".',
      'Cleanse (from a priest or holy warrior) ends both. You can\'t cast it on yourself while frozen, so someone else has to. Sister Hester\'s "heal" at the Temple of Ilomadar ends slow, for nothing. Or wait them out. Logging out doesn\'t end them.',
      'Some foes are **undead**: Hold and venom don\'t work on them, and priests\' and holy warriors\' spells (Smite, Kindle) hurt them more. Some undead **wail**: every few rounds you make a Will roll (elves get +10%), or you cower and lose that turn.',
    ],
  },
  {
    id: 'healing',
    title: 'Healing and resting',
    words: ['healing', 'heal', 'rest', 'potions'],
    text: [
      'There is nothing to type to rest: just wait. Hits, Stamina and Power come back by themselves over time (a Hit about every 8 seconds), three times as fast at an inn (the Pig and Shield, on West Square) or a campsite (each region has one). Hurt badly, go to one before your next fight.',
      'At the Temple of Ilomadar, "heal" restores your Hits for a copper bit a Hit. Healing draughts (Milena Kos\'s apothecary) and the tribes\' healing remedies heal 10 Hits: "drink <potion>". In a fight, drinking costs you your attack that round. Priests (and holy warriors from level 25) can also heal: "cast mend" for yourself, "cast mend <name>" for another player here.',
      'Some places allow you to rest and heal more quickly, but you\'ll have to find out where on your own.',
    ],
  },
  {
    id: 'dark',
    title: 'Darkness and lights',
    words: ['dark', 'light', 'lantern', 'torch'],
    text: [
      'Old mines, deep halls and other dark places are pitch black without a light. In the dark you see only the way out, hear monsters rather than see them, can\'t read or examine anything, and fight at -20% to hit.',
      'Carry a light and you can see: a **lantern** (1 gold tower) never runs out; a **torch** (5 copper bits) burns for about half an hour in the dark. Ivas\' Goods sells both. One light lights the room for everyone in it. Dwarves see in the dark without one.',
    ],
  },
  {
    id: 'gear',
    title: 'Gear',
    words: ['gear', 'items', 'unique', 'discard', 'armour', 'weapons', 'wear'],
    text: [
      '"inventory" (or "i") shows what you carry; "equipment" (or "eq") shows what you wear and hold. "wear", "wield" or "hold" an item to use it; "remove" to take it off. "get", "drop" and "loot" pick things up and put them down. "give <item> to <player>" hands something to another player. Something you drop is gone after 20 minutes if nobody picks it up. You can carry 10 things loose; bags carry more. Guns take extra room.',
      'On the web page, the Gear box under the map lists what you\'re wearing, head to feet, then rings and trinkets, then weapons. Hold the mouse over an item for its full name, armor or damage; click it to examine it.',
      'Every item has a level, and you can\'t use gear above your level. Better gear comes every 5 levels. Quality runs from shoddy, through good and mastercrafted, to rare and unique. Shops sell good gear; better comes from monsters and quests. Mastercrafted and better armour and jewellery can add to your stats, and rare weapons can carry fire, frost or lightning, which some monsters fear and others shrug off.',
      'A few named items are **unique**: you can only have one of each, and it is yours alone. It can\'t be sold, dropped or given away. "examine" tells you which they are. To be rid of one, "discard <item>" destroys it for good (it asks first).',
      'Each class wears its own weight of armour or lighter: heavy for warriors and holy warriors, medium for priests, light for rogues and scouts, and cloth for mages. Priests and holy warriors use their god\'s weapons.',
    ],
  },
  {
    id: 'money',
    title: 'Money and shops',
    words: ['money', 'coins', 'give', 'giving', 'shops', 'buy', 'sell'],
    text: [
      'Iron Torvah mints its own coins: 10 copper bits make a silver moon, and 10 silver moons make a gold tower.',
      'To give coins to another player in the same place: "give 3 moons to <player>", or "give 2 towers 5 moons to <player>". It happens at once, and only the two of you see how much. You can\'t give in the middle of a fight, in the dark, or before you reach the city, and unique items and your trainer\'s kit can\'t be given at all.',
      'In a shop, "list" (or "trade") shows what\'s for sale at about your level ("list all" for everything you can use), "buy <item>" buys it, "value <item>" asks what the shop would pay, and "sell <item>" sells it. Shops pay about a quarter of an item\'s worth; some pay more for what they like, less for what they don\'t, and some won\'t buy at all. Better gear is limited: a shop may only have one or two a day.',
      'Shopkeepers will talk, too. "talk <name>", or just "talk" in a shop, gets a greeting and a few things to ask about: "ask <number>" picks one, and the last choice is always Trade. It\'s a good way to hear the news.',
      'The shops in the lower city, round West Square and Harbour Road: Ivas\' Goods (supplies, lights, daggers, staves, bows), Ondra Broznez\'s smithy (weapons, heavy and medium armour), Zora Pell\'s tailoring (light armour and cloth), Taras Icebreak\'s powder shop (guns, shot and powder) and Milena Kos\'s apothecary (healing draughts).',
    ],
  },
  {
    id: 'barter',
    title: 'Barter',
    words: ['barter', 'trade', 'hides'],
    text: [
      'Out in the tribe lands, the trader Brannoc Many-Knots doesn\'t take coins. Brannoc trades for **trade goods**: hides, pelts and tusks from the animals out there ("examine" shows when something is a trade good).',
      'Brannoc will talk, too ("talk brannoc"), and explains the trade in Brannoc\'s own words.',
      'Each trade good counts as one, whatever it is. "list" shows Brannoc\'s prices in goods, and how many you carry; "buy" takes them from your pack. A weapon or a chest piece is 5 goods, a helm or leggings 3, smaller pieces 2, a healing remedy 1. Brannoc trades good gear for levels 20, 25 and 30, of the kinds the tribes use. City shops buy trade goods too, but pay very little for them.',
    ],
  },
  {
    id: 'travel',
    title: 'Travel and the regions',
    words: ['travel', 'regions', 'where', 'levels'],
    text: [
      'Beyond the city walls the world is split into regions, joined by journeys. Where a journey starts, "look" says so ("From here you can travel: ..."). "travel <place>" takes you there at once, for free; the trip is described as you go. "travel" on its own lists the places from where you stand.',
      'Where to go, by level:',
      [
        '**The western road** (levels 5 to 10): west from the menhir outside the West Gate. The militia\'s Captain Vorta, at the gate, has work.',
        '**The docks** (levels 5 to 10): from West Square go east along Harbour Road to Net-Menders\' Street, then north to Dockside. Brakka Ironfin, the barkeep of the Ice Devil\'s Horn, has work; ice crabs are under the docks. A smugglers\' den in the sewer there is a dungeon for levels 15 to 20 ("help dungeons").',
        '**The near tundra** (levels 10 to 15): "travel tundra" from the Old Watchtower, out along the western road.',
        '**The Fallen Coast** (levels about 10 to 18): southwest from the Serpent Stones, out along the western road. Creatures come and go from the sea along its shore, and the cliff top is patrolled, so watch the sky and the heath. The lighthouse on its headland is barred to anyone under level 16, and what\'s inside changes every time.',
        '**The old mines** (levels 15 to 25): north from West Square through Trainers\' Row, at the top of Gate Lane: the Old Adit. Bring a light.',
        '**The tribe lands** (levels 20 to 30): "travel tribes" from the near tundra\'s Tundra\'s Edge, round the mountains to the west. The robbers\' hill fort there is a dungeon for one to four players ("help dungeons").',
        '**The beast wastes** (levels 30 to 40): east of the city, over the wall. From West Square go east along Harbour Road and Net-Menders\' Street to the Foot of the East Wall, climb up, and the guards lower you on a rope ("say rope" at the bottom to come back). Or walk through the old mines\' Beast Tunnel. Beastmen there fight in war bands of two or three.',
        '**The northern sea** (levels 40 to 50): "travel sea" from the Sledge Camp, at the north end of the tribe lands. Halka Long-Track\'s dog sled takes you out onto the sea ice. Black Keep slavers there fight in bands, and the bay on the far shore is no place to go alone. The slave ship Ruin, east of the Pressure Ridge, is a dungeon for one to four players ("help dungeons").',
        '**The deep ice** (levels 50 to 60): "travel ice" from the northern sea\'s Sled Landing, or walk north from the Last Cairn. Follow the singing. There\'s more than one way down, and one of them is quieter. Leave the court west of the great gate alone unless you have friends with you.',
        '**Below the engine** (levels 60 to 70): "travel below" from the deep ice\'s Tally House, or walk down the Throat to the one door that\'s open. There are two ways further down, and the Drain is the quieter one. Leave the nest past the digging alone unless you have friends with you.',
        '**The Giant\'s Rampart** (levels 70 to 80): "travel rampart" from Dockside, aboard Captain Ruta Maslen\'s ship, and "travel docks" from the Stone Landing to come home. The way up by the Bend, the Wind Gallery and the Long Stair is the quieter one. Leave the one who stands beside the High Seat alone unless you have friends with you. Shut-Gate Keep, south from the Stone Landing, is a dungeon for one to four players ("help dungeons").',
        '**The Empire\'s border** (levels 80 to 90): "travel border" from On the East Wall, by pony, or walk east from the beast wastes\' Eastward Lookout; "travel wall" from the Grass Sea brings you home. The way up by the Granary and the Shrine Grove is the quieter one. Leave the two warlords alone unless you have friends with you. When one of them falls, the other is weaker until the first comes back.',
        '**Behind the Last Door** (levels 90 to 100): "travel door" from Dockside, aboard Jarek Holub\'s boat, or from the Wardens\' Post below the engine; "travel docks" from the Doorway brings you home. The way round by the Quiet Fields, the Bear Wood and the Root is the quieter one. Leave the King\'s Hall and the Choir Loft alone unless you have friends with you. Neither of the two in there will attack you first.',
      ],
      'At level 100 there\'s a short cut. **The North Pass** runs along the back of the mountains, between the northern sea\'s Sled Landing (go east) and the beast wastes\' Frozen Flats (go west). Nothing on the road will attack you. A white dragon lives above it ("help dungeons").',
      'Each region has a campsite to rest at and a menhir, never in the same place.',
      'New regions and hidden paths open all the time, so keep your eyes peeled and revisit old areas now and then.',
    ],
  },
  {
    id: 'dungeons',
    title: 'Dungeons',
    words: ['dungeon', 'party', 'fort', 'sewer', 'smugglers'],
    text: [
      'A dungeon is a place for one to four players (ten, in the dragon\'s lair), and it\'s yours alone until you\'ve finished. What\'s inside is made to fit how many of you go in: one player can finish it, and a group meets more and tougher foes and earns more from the bosses.',
      'Meet at the way in. "enter" takes in everyone of the right level standing there, up to as many as it takes. "enter Anna, Bram" chooses who goes with you, and "enter alone" leaves the others outside.',
      'Many of those inside wait until you hit one, so gather first. Then everything in the room fights, spread over the players who are there. Some attack as soon as they see you. What you kill stays dead until you\'ve finished.',
      'If you die inside, you wake at the way in with everything you carried, and earn half experience for 30 minutes as usual. You can walk straight back in, and out and in again to rest. But if you fall or flee while others are fighting a boss, you can\'t go back to it until that fight is over. Bosses are meant to beat you sometimes. If everyone goes down, the boss heals, and you can all try again. Once none of you has been inside for 5 minutes, the visit is over. If you all stand about for 15 minutes without typing anything, you\'re put outside.',
      'You can go in afresh an hour after you last did.',
      '**Bosses outside the dungeons** (the ones with names of their own, like Grandmother Maw) are also made to fit you, but as you fight. One is weakest against one player, and gets stronger as each of you joins in, by fighting it or by healing someone who is. It doesn\'t get weaker again until the fight is over. Alone, at its level, you\'ll lose more often than you win. If you fall or flee while others fight on, you can\'t go back until it\'s over.',
      ['**The smugglers\' den** (level 15 and up, made for 15 to 20): "enter" from By the Sewer Outlet, under the docks, and again at the grate. A gang robs the warehouses and takes the goods out by boat. This one matches your group\'s level.',
        '**The hill fort** (level 23 and up, made for 25): east from the Windward Slope, in the tribe lands. Robbers hold it, and take what they like from the sledges on the pass.',
        '**The Ruin** (level 48 and up, made for 50): east from the Pressure Ridge, in the northern sea. A Black Keep slave ship, frozen in, with her crew camped beside her on the ice.',
        '**Shut-Gate Keep** (level 73 and up, made for 75): south from the Stone Landing, on the Giant\'s Rampart. A giant the other giants threw out lives there, with everybody he has hired.',
        '**Kethis\'s lair** (level 100, for one to ten players): "enter" from the Saddle, on the North Pass. A white dragon has lived there since the Serpent Empire, and there\'s nobody else in it. Her breath hits everyone who is fighting her, and each time it does, you can\'t be healed as high as before until the fight ends. She\'s harder than the other bosses, so expect to lose to her sometimes. When she\'s beaten she gives up and flies off, and everyone who fought her gets one thing from her heap that they don\'t have yet: "loot" takes yours.'],
    ],
  },
  {
    id: 'hiding',
    title: 'Hiding and sneaking',
    words: ['hide', 'sneak'],
    text: [
      'Rogues and scouts can "hide". While hidden, monsters that attack on sight don\'t see you, and your next "kill" is a strike from hiding. "sneak <direction>" moves you while staying hidden. Your chances grow with Dexterity and level; halflings, and some others in the right places, are better at it.',
      'Anyone can try "sneak" when a quest gives you the chance to slip past something.',
    ],
  },
];

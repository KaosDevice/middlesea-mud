// Classes, their skills and spells, the three gods, and training prices.
// Plain data, approved by the user on 25 November 2026 ("Approve the
// draft"; see design/classes-draft.md). The trainers' words are Claude's
// draft, for the user to edit. (Build step 7, part 2.)
//
// Each skill: its pool and cost (stamina or power; none for Two weapons
// and Hide), the word you type to use it (cast <word> for spells), and
// when it happens (half B):
//   next   - rides on your next basic attack (the attack still happens)
//   free   - happens at once and doesn't use your round
//   action - happens on your turn instead of your attack
//   long   - takes your turn and lands at the end of the round; a hit
//            while you're casting may spoil it (the Power is spent)
//   passive - always on
//   command - has its own command (Hide: "hide", "sneak <direction>")
// precast: may be used outside a fight.

const SKILLS = {
  'heavy-blow': { name: 'Heavy blow', pool: 'stamina', amount: 4, verb: 'heavy', timing: 'next', effect: 'Your next attack does +50% damage, at -10% to hit.' },
  'shield-bash': { name: 'Shield bash', pool: 'stamina', amount: 3, verb: 'bash', timing: 'action', effect: '1-3 damage, and a 30% chance to stun for a round. Needs a shield, in melee.' },
  'two-weapons': { name: 'Two weapons', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'An off-hand attack each round with a second one-handed weapon (no shield).' },
  cleave: { name: 'Cleave', pool: 'stamina', amount: 5, verb: 'cleave', timing: 'next', effect: 'Your next hit also strikes a second foe in melee.' },
  'iron-stance': { name: 'Iron stance', pool: 'stamina', amount: 6, verb: 'stance', timing: 'free', effect: 'Blows against you are reduced by 2 more for 5 rounds.' },
  hide: { name: 'Hide', pool: null, amount: 0, verb: 'hide', timing: 'command', effect: 'Hide out of a fight; your next "kill" is a strike from hiding (+20% to hit, double damage). "sneak <direction>" moves you hidden.' },
  'dirty-trick': { name: 'Dirty trick', pool: 'stamina', amount: 3, verb: 'trick', timing: 'action', effect: 'Your target is -10% to hit for 3 rounds. Takes your round; in melee.' },
  evade: { name: 'Evade', pool: 'stamina', amount: 5, verb: 'evade', timing: 'action', effect: '+10% to your Defence for 3 rounds. Takes your round.' },
  'precise-strike': { name: 'Precise strike', pool: 'stamina', amount: 4, verb: 'precise', timing: 'next', effect: 'Your next attack has +20% chance of a critical blow.' },
  'aimed-shot': { name: 'Aimed shot', pool: 'stamina', amount: 3, verb: 'aim', timing: 'next', effect: 'Your next ranged attack is +15% to hit.' },
  'quick-shot': { name: 'Quick shot', pool: 'stamina', amount: 5, verb: 'quickshot', timing: 'next', effect: 'A second bow shot this round. Once per fight.' },
  'mark-prey': { name: 'Mark prey', pool: 'stamina', amount: 4, verb: 'mark', timing: 'free', effect: 'Your attacks on the target do +2 damage for 5 rounds.' },
  firebolt: { name: 'Firebolt', pool: 'power', amount: 4, verb: 'firebolt', timing: 'long', effect: '3-8 fire damage plus your Intellect bonus, and a tenth more on top. Double against monsters weak to fire; nothing against those that resist it. Reaches far; takes the round to cast.' },
  // The user's idea and picks, 29 November 2026 (design/archive/burning-draft.md).
  'frost-dart': { name: 'Frost Dart', pool: 'power', amount: 4, verb: 'dart', timing: 'long', effect: '3-8 frost damage plus your Intellect bonus, and a tenth more on top. Double against monsters weak to frost; nothing against those that resist it. Reaches far; takes the round to cast.' },
  'mage-armour': { name: 'Mage Armour', pool: 'power', amount: 5, verb: 'armour', timing: 'action', precast: true, effect: 'Blows against you are reduced by 3 (+1 per 5 levels), and monsters are 10% less likely to hit you, for 50 rounds (5 minutes). Instant; can be cast before a fight.' },
  'frost-grip': { name: 'Frost grip', pool: 'power', amount: 5, verb: 'frost', timing: 'action', effect: '2-6 frost damage (double against monsters weak to frost, none against those that resist it), and the target can\'t move closer for 2 rounds. Reaches far; instant.' },
  thunderclap: { name: 'Thunderclap', pool: 'power', amount: 8, verb: 'thunderclap', timing: 'long', effect: '4-13 damage to every foe fighting you. Takes the round to cast.' },
  blink: { name: 'Blink', pool: 'power', amount: 6, verb: 'blink', timing: 'action', effect: 'Blink out of the fight: flee at once and escape the peril.' },
  mend: { name: 'Mend', pool: 'power', amount: 4, verb: 'mend', timing: 'long', precast: true, effect: 'Heal 4-8 Hits plus your Spirit bonus. On you or a player here: "cast mend" or "cast mend <name>". Takes the round to cast.' },
  blessing: { name: 'Blessing', pool: 'power', amount: 3, verb: 'blessing', timing: 'action', precast: true, effect: '+10% to hit for 5 rounds, on you or a player here: "cast blessing" or "cast blessing <name>". Instant; can be cast before a fight.' },
  'divine-inspiration': { name: 'Divine Inspiration', pool: 'power', amount: 5, verb: 'inspiration', timing: 'free', effect: 'One extra melee attack each round for 5 rounds. Doesn\'t use your round.' },
  smite: { name: 'Smite', pool: 'power', amount: 6, verb: 'smite', timing: 'long', effect: '4-10 damage plus your Spirit bonus. Reaches close; takes the round to cast. Costly: against a foe already at hand, a blow with Divine Inspiration usually does more. Best for a foe that\'s close but not yet at hand, or to finish one off.' },
  // Poison half B (the user's picks, 29 November 2026; design/archive/poison-draft.md).
  cleanse: { name: 'Cleanse', pool: 'power', amount: 3, verb: 'cleanse', timing: 'action', effect: 'Ends poison (venom or numbing), paralysis and slow on you or a player here: "cast cleanse" or "cast cleanse <name>". Instant; works out of a fight too.' },
  // Slow and Haste (design/archive/player-conditions-draft.md, the second piece; the user's picks, 29 November 2026).
  slow: { name: 'Slow', pool: 'power', amount: 3, verb: 'slow', timing: 'action', effect: 'Your target acts only every other round for the rest of the fight, unless it shrugs it off (stronger creatures more often). A boss with two or more people fighting it shakes it off after 6 rounds, and it won\'t work twice. Reaches far; instant.' },
  haste: { name: 'Haste', pool: 'power', amount: 8, verb: 'haste', timing: 'action', precast: true, effect: 'Two turns a round for 3 rounds, on you or a player here: "cast haste" or "cast haste <name>". A damage spell or Mend you cast is cast again on the second turn. Instant; can be cast before a fight. Haste and slow cancel each other out.' },
  // The holds (design/archive/player-conditions-draft.md, the third piece; the user's picks, 29 November 2026).
  'hold-person': { name: 'Hold Person', pool: 'power', amount: 3, verb: 'hold', timing: 'action', effect: 'A person-like foe next to you (one that fights with a weapon) can\'t move or attack for 4 rounds, unless it shrugs it off (stronger foes more often). Once a fight; instant.' },
  'hold-monster': { name: 'Hold Monster', pool: 'power', amount: 3, verb: 'hold', timing: 'action', effect: 'Any foe next to you can\'t move or attack for 4 rounds, unless it shrugs it off (stronger foes more often). Once a fight; instant.' },
  // Players' poisons (design/archive/player-conditions-draft.md; the user's picks, 29 November 2026).
  'use-poison': { name: 'Use Poison', pool: null, amount: 0, verb: 'apply', timing: 'command', effect: 'Coat your weapon with a dose of blade venom (sold only to those who know this, at Vesna\'s stall below Trainers\' Row): each blow that lands has a 50% chance to poison, for 1 to (2 + your level / 10) a round for 5 rounds, unless it shrugs it off. Out of a fight it lasts through your next fight; in one, it takes your attack and lasts that fight.' },
  // The level 45 skills (design/archive/northern-sea-draft.md, section 8; approved 15 December 2026).
  challenge: { name: 'Challenge', pool: 'stamina', amount: 4, verb: 'challenge', timing: 'free', effect: 'Every foe attacking a friend (anyone fighting the same monster as you) turns on you for 2 rounds, unless it shrugs it off. Doesn\'t use your round; one try a round.' },
  'deep-cut': { name: 'Deep cut', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'A strike from hiding does three times the damage, not double.' },
  'pinning-shot': { name: 'Pinning shot', pool: 'stamina', amount: 5, verb: 'pin', timing: 'next', effect: 'Your next ranged hit also stops the target moving closer for 2 rounds. Once a fight.' },
  'arcane-focus': { name: 'Arcane focus', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'Your spells do 15% more damage.' },
  renewal: { name: 'Renewal', pool: 'power', amount: 6, verb: 'renewal', timing: 'action', precast: true, effect: 'Heals 4 Hits plus half your Spirit bonus each round for 5 rounds, on you or a player here: "cast renewal" or "cast renewal <name>". Instant; can be cast before a fight.' },
  guard: { name: 'Guard', pool: 'stamina', amount: 4, verb: 'guard', timing: 'command', effect: 'For 5 rounds you take half of every blow that lands on one friend fighting the same monster: "guard <name>". Doesn\'t use your round. It never takes you below 1 Hit: the guard breaks instead.' },
  // The level 55 skills (design/archive/deep-ice-draft.md, section 8; approved 15 December 2026).
  'second-wind': { name: 'Second wind', pool: null, amount: 0, verb: 'wind', timing: 'action', effect: 'Get back a quarter of your Hits. Takes your round. Once a fight.' },
  vanish: { name: 'Vanish', pool: 'stamina', amount: 10, verb: 'vanish', timing: 'action', effect: 'Slip out of sight in the middle of a fight: nothing next to you can strike you this round, and your next blow is a strike from hiding. If a friend is fighting the same foes, they turn on your friend. Takes your round. Once a fight.' },
  'steady-hand': { name: 'Steady hand', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'Your ranged attacks do 3 more damage, 1 more every 10 levels after 55, and up to 8 more again between levels 70 and 100.' },
  'chain-lightning': { name: 'Chain lightning', pool: 'power', amount: 9, verb: 'chain', timing: 'long', effect: '5-12 lightning damage plus your Intellect bonus, and half as much to up to two other foes fighting you. Double against monsters weak to lightning; nothing against those that resist it. Costly: best against one strong foe in a short fight, as Firebolt goes further on the same Power and Thunderclap does more to a group. Reaches far; takes the round to cast.' },
  'oath-strike': { name: 'Oath strike', pool: 'power', amount: 6, verb: 'oath', timing: 'next', effect: 'Your next blow that lands also does your Spirit bonus twice over, and half as much again to the undead. A miss doesn\'t use it up.' },
  // The level 65 skills (design/archive/below-draft.md, section 8; approved 15 December 2026).
  'shield-wall': { name: 'Shield wall', pool: 'stamina', amount: 8, verb: 'wall', timing: 'free', effect: 'For 4 rounds, you and each friend fighting beside you take 3 less from every blow. Needs a shield. Doesn\'t use your round.' },
  hamstring: { name: 'Hamstring', pool: 'stamina', amount: 5, verb: 'hamstring', timing: 'next', effect: 'Your next melee hit also slows the target: it acts only every other round for 4 rounds, unless it shrugs it off. One try on each foe.' },
  snare: { name: 'Snare', pool: 'stamina', amount: 6, verb: 'snare', timing: 'command', effect: 'Set it before a fight, and it stays ready until a fight springs it. In that fight each foe that closes to melee with you is held for 3 rounds, once, unless it shrugs it off. It works when you are attacked on sight too.' },
  ward: { name: 'Ward', pool: 'power', amount: 10, verb: 'ward', timing: 'action', effect: 'Soaks the next damage from blows, up to half your level, on you or a player here who is fighting: "cast ward" or "cast ward <name>". Takes your round; it ends with the fight. Best against a crowd or for a friend: against one strong foe, a damage spell does more.' },
  'healing-circle': { name: 'Healing circle', pool: 'power', amount: 14, verb: 'circle', timing: 'long', effect: 'A Mend for you and everyone fighting beside you. Takes the round to cast.' },
  // The level 75 skills (design/archive/rampart-draft.md, section 8; approved 15 December 2026).
  sunder: { name: 'Sunder', pool: 'stamina', amount: 6, verb: 'sunder', timing: 'next', effect: 'Your next hit also halves the target\'s armor for 5 rounds, for everyone fighting it.' },
  riposte: { name: 'Riposte', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'When a blow in melee misses you, a 20% chance to strike back at once with your main weapon.' },
  'rapid-fire': { name: 'Rapid fire', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'When you shoot a bow, a 50% chance of a second arrow at another foe fighting you.' },
  'deep-frost': { name: 'Deep frost', pool: 'power', amount: 12, verb: 'deep', timing: 'long', effect: '8-22 frost damage to every foe fighting you (double against monsters weak to frost, none against those that resist it), and none of them can move closer for 2 rounds. Takes the round to cast. Without a weakness to frost, Thunderclap does about as much for less Power; this one also keeps them off.' },
  banish: { name: 'Banish', pool: 'power', amount: 10, verb: 'banish', timing: 'long', effect: '8-18 damage plus your Spirit bonus, doubled against the undead. Reaches close; takes the round to cast, but a hit can\'t spoil it. Costly: best against the undead. Against a living foe already at hand, blows with Divine Inspiration do about as well.' },
  // The level 85 skills (design/archive/border-draft.md, section 8; approved 15 December 2026).
  'battle-rhythm': { name: 'Battle rhythm', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'When you attack in melee, a 20% chance each round of one more blow with your main weapon.' },
  'black-venom': { name: 'Black venom', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'The venom you put on your weapon (Use Poison) does double damage, lasts 8 rounds instead of 5, and is shrugged off 10% less often.' },
  volley: { name: 'Volley', pool: 'stamina', amount: 10, verb: 'volley', timing: 'action', effect: 'One arrow at every foe fighting you, near or far. Needs a bow. Takes your round. Best against two foes or more.' },
  quicken: { name: 'Quicken', pool: 'power', amount: 8, verb: 'quicken', timing: 'free', effect: 'The next long spell you cast in this fight lands at once, before your foes can act, and can\'t be spoiled. The spell still takes your round, and its own Power. Once a fight.' },
  sanctuary: { name: 'Sanctuary', pool: 'power', amount: 12, verb: 'sanctuary', timing: 'action', effect: 'Nothing attacks you, or a player here who is fighting, for 2 rounds (this one and the next), or until they attack: "cast sanctuary" or "cast sanctuary <name>". Whoever is under it holds back their usual attack; a move or a spell at a foe, or "kill", ends it. Healing doesn\'t. Takes your round. Once a fight.' },
  unshaken: { name: 'Unshaken', pool: null, amount: 0, verb: null, timing: 'passive', effect: 'You and every friend fighting beside you get +15% on Will rolls: to stay on your feet, and against wails and paralysis.' },
  // The level 95 skills (design/archive/last-door-draft.md, section 8; approved 15 December 2026).
  'last-stand': { name: 'Last stand', pool: 'stamina', amount: 12, verb: 'last', timing: 'free', effect: 'For 3 rounds, nothing can take you below 1 Hit. Doesn\'t use your round. Once a fight.' },
  'finishing-blow': { name: 'Finishing blow', pool: 'stamina', amount: 10, verb: 'finish', timing: 'next', effect: 'Your next attack on a foe with under a quarter of its Hits left does double damage. It stays readied until there is one.' },
  heartseeker: { name: 'Heartseeker', pool: 'stamina', amount: 12, verb: 'heartseeker', timing: 'next', effect: 'Your next shot with a bow or a gun can\'t miss, and is a critical blow. Once a fight.' },
  skyfall: { name: 'Skyfall', pool: 'power', amount: 20, verb: 'skyfall', timing: 'long', effect: '19-49 fire damage plus one and a half times your Intellect bonus, to every foe fighting you (double against monsters weak to fire, none against those that resist it). Takes the round to cast. Once a fight. Cast it while something keeps your foes off you, such as Frost grip. It does over half as much again as Thunderclap, for more than twice the Power.' },
  'call-back': { name: 'Call back', pool: 'power', amount: 30, verb: 'call', timing: 'command', effect: 'Out of a fight: "cast call back <name>" brings back a player who died in the last 10 minutes, if they agree, with half their Hits and no experience penalty. Stand where they fell. "cast call back" on its own brings your own corpse to you; that shares its hour with "recover". Once an hour.' },
  judgment: { name: 'Judgment', pool: 'power', amount: 15, verb: 'judgment', timing: 'next', effect: 'Your next attack can\'t miss, does half as much damage again, and costs your target its next attack. Once a fight.' },
  // The gods' gifts.
  endure: { name: 'Endure', pool: 'power', amount: 4, verb: 'endure', timing: 'action', effect: 'For 5 rounds, a blow that would drop you to 0 leaves you at 1 Hit instead (once). Instant.' },
  kindle: { name: 'Kindle', pool: 'power', amount: 4, verb: 'kindle', timing: 'free', effect: 'Your weapon burns for 5 rounds: +1-3 fire damage on each hit (double against monsters weak to fire, none against those that resist it). Doesn\'t use your round.' },
  rebuke: { name: 'Rebuke', pool: 'power', amount: 4, verb: 'rebuke', timing: 'action', effect: 'Your target is -10% to hit and does 2 less damage for 5 rounds. Instant.' },
  // The gods' second gifts (priests at 55, holy warriors at 65; they don't use the round, the user's pick, 15 December 2026).
  'bear-the-wound': { name: 'Bear the wound', pool: 'power', amount: 8, verb: 'bear', timing: 'command', effect: 'Take up to 30 Hits of harm from a player here onto yourself, and lose only half of it: "cast bear <name>". It never takes you below 1 Hit. Doesn\'t use your round; once a round.' },
  forgefire: { name: 'Forgefire', pool: 'power', amount: 8, verb: 'forgefire', timing: 'free', effect: 'For 5 rounds, whatever strikes you is set alight and burns for 3 rounds (double against monsters weak to fire, none against those that resist it). Doesn\'t use your round.' },
  verdict: { name: 'Verdict', pool: 'power', amount: 8, verb: 'verdict', timing: 'free', effect: 'For 5 rounds, your target suffers a quarter of the damage it does to you. Doesn\'t use your round.' },
};
// The cost as words, e.g. "4 Stamina".
for (const s of Object.values(SKILLS)) s.cost = s.pool ? `${s.amount} ${s.pool === 'stamina' ? 'Stamina' : 'Power'}` : 'none';

// Each class: its trainer, its pools (caster: arcane = Power from
// Intellect, divine = Power from Spirit, holy = Stamina plus a small
// Spirit Power pool), whether it serves a god, and its skills by level.
// "gift" stands for the god's signature spell, "second-gift" for the one
// priests learn at 55 and holy warriors at 65.
const CLASSES = {
  warrior: {
    name: 'warrior', trainer: 'Dobran Hammerfall', caster: null, god: false,
    skills: [[5, 'heavy-blow'], [5, 'shield-bash'], [15, 'two-weapons'], [25, 'cleave'], [35, 'iron-stance'], [45, 'challenge'], [55, 'second-wind'], [65, 'shield-wall'], [75, 'sunder'], [85, 'battle-rhythm'], [95, 'last-stand']],
    welcome: 'Dobran Hammerfall claps you on the shoulder hard enough to hurt. "Good! Another one for the wall. Heavy blows and a shield in their teeth: that\'s the start of it."',
    trainerDescription: 'A retired dwarf gate guard with a bad knee, a loud voice and a shield dented in a dozen places. Dobran leans on a blunted sword like a walking stick, and watches your feet more than your blade.',
  },
  rogue: {
    name: 'rogue', trainer: 'Lida Sokol', caster: null, god: false,
    skills: [[5, 'two-weapons'], [5, 'hide'], [15, 'dirty-trick'], [15, 'use-poison'], [25, 'evade'], [35, 'precise-strike'], [45, 'deep-cut'], [55, 'vanish'], [65, 'hamstring'], [75, 'riposte'], [85, 'black-venom'], [95, 'finishing-blow']],
    welcome: 'Lida Sokol looks you over like a lock worth picking. "You\'ll do. Two blades, and learn to be where nobody\'s looking."',
    trainerDescription: 'A quiet human locksmith with a jeweler\'s loupe on a cord and a ring of picks at her belt. Lida never seems surprised to see anyone, even when the door was locked.',
  },
  scout: {
    name: 'scout', trainer: 'Urza Two-Rivers', caster: null, god: false,
    skills: [[5, 'aimed-shot'], [5, 'hide'], [15, 'two-weapons'], [25, 'quick-shot'], [25, 'use-poison'], [35, 'mark-prey'], [45, 'pinning-shot'], [55, 'steady-hand'], [65, 'snare'], [75, 'rapid-fire'], [85, 'volley'], [95, 'heartseeker']],
    welcome: 'Urza Two-Rivers nods once. "The tundra will try to kill you. Shoot first, and aim. I\'ll teach you the rest when you\'ve earned it."',
    trainerDescription: 'A rangy half-orc with a weathered face and two blue lines tattooed down one cheek, one for each river of a western tribe\'s home. Urza wears tundra furs even in the city, and has a bowstring always half-restrung.',
  },
  mage: {
    name: 'mage', trainer: 'Velimir Orlov', caster: 'arcane', god: false,
    skills: [[5, 'firebolt'], [5, 'frost-dart'], [5, 'mage-armour'], [15, 'frost-grip'], [15, 'slow'], [25, 'thunderclap'], [30, 'haste'], [35, 'blink'], [45, 'arcane-focus'], [55, 'chain-lightning'], [65, 'ward'], [75, 'deep-frost'], [85, 'quicken'], [95, 'skyfall']],
    welcome: 'Velimir Orlov shoos two apprentices aside to shake your hand. "Fire first, then armour. The rest is practice, and paying me."',
    trainerDescription: 'A thin, harried human in a robe singed at the cuffs, with two tired apprentices and a lot to say about the price of candles. Velimir talks about magic like any other trade: with chalk, figures and a scowl.',
  },
  priest: {
    name: 'priest', trainer: 'Sister Hester', caster: 'divine', god: true,
    skills: [[5, 'mend'], [5, 'blessing'], [5, 'divine-inspiration'], [5, 'gift'], [15, 'cleanse'], [15, 'hold-person'], [25, 'smite'], [35, 'hold-monster'], [45, 'renewal'], [55, 'second-gift'], [65, 'healing-circle'], [75, 'banish'], [85, 'sanctuary'], [95, 'call-back']],
    welcome: 'Sister Hester takes both your hands. "Then you\'ll heal, and bless, and suffer with the rest of us. Go gently."',
    trainerDescription: 'A gentle human woman in plain gray robes, with tired eyes and steady hands. Sister Hester moves between the pallets without hurrying, and always knows which patient needs her next.',
  },
  'holy warrior': {
    name: 'holy warrior', trainer: 'Mirko Dalan', caster: 'holy', god: true,
    skills: [[5, 'heavy-blow'], [5, 'gift'], [15, 'shield-bash'], [25, 'mend'], [25, 'cleanse'], [25, 'hold-person'], [35, 'blessing'], [45, 'guard'], [55, 'oath-strike'], [65, 'second-gift'], [75, 'divine-inspiration'], [85, 'unshaken'], [95, 'judgment']],
    welcome: 'Mirko Dalan rests a hand on a sword hilt. "Then swear, and mean it. A blade in one hand and your god in the other."',
    trainerDescription: 'A tall human in plain mail with the scale of Praxas worked on his breastplate and a sword worn plain and sharp. Mirko speaks as if every word were an oath, and keeps every one.',
  },
};

// The three gods to start (the user's choice). Each gives a signature
// spell and decides which melee weapons their faithful may use. Bows and
// firearms are open to everyone.
const GODS = {
  ilomadar: { name: 'Ilomadar', of: 'Suffering and Healing', gift: 'endure', secondGift: 'bear-the-wound', weapons: ['staff', 'club', 'mace'] },
  krakatal: { name: 'Krakatal', of: 'Fire', gift: 'kindle', secondGift: 'forgefire', weapons: ['mace', 'axe', 'maul', 'greataxe'] },
  praxas: { name: 'Praxas', of: 'Justice', gift: 'rebuke', secondGift: 'verdict', weapons: ['sword', 'spear', 'mace'] },
};

// Training prices in copper bits, by the level a skill is learned at.
// Level 5 skills come free on joining. (1 gold tower = 100 bits.)
// Level 30 (Haste, the only skill there): 900 bits, the user's pick, 29
// November 2026. Level 45: 1,800 (design/archive/northern-sea-draft.md).
// Level 55: 2,500 (design/archive/deep-ice-draft.md). Level 65: 3,300 (design/archive/below-draft.md).
// Level 75: 4,200 (design/archive/rampart-draft.md). Level 85: 5,200 (design/archive/border-draft.md).
// Level 95: 6,300 (design/archive/last-door-draft.md).
const PRICES = { 5: 0, 15: 200, 25: 600, 30: 900, 35: 1200, 45: 1800, 55: 2500, 65: 3300, 75: 4200, 85: 5200, 95: 6300 };

const JOIN_LEVEL = 5;

// The trainer's class kit, handed over on joining (approved 27 November
// 2026, design/archive/class-kits-draft.md): a level-5 "sturdy" weapon, a full
// level-5 armour set in the class's weight (chest, legs, head, hands,
// feet) and a shield where the class uses one. Kit items are trainer's
// issue: shops won't buy them (the user's pick). "line" is what the
// trainer says as they hand it over.
const KITS = {
  warrior: {
    weapon: 'gear/t5-sword', armour: 'heavy', shield: 'common/kite-shield',
    line: 'Dobran Hammerfall looks you up and down. "You won\'t last a week on the road dressed like that. Here." Dobran helps you buckle on a full set of gear.',
  },
  rogue: {
    weapon: 'gear/t5-dagger', offhand: 'gear/t5-dagger', armour: 'light',
    line: 'Lida Sokol tosses you a bundle. "Two blades, and leathers that don\'t creak. Don\'t say I never gave you anything."',
  },
  scout: {
    weapon: 'gear/t5-bow', armour: 'light',
    line: 'Urza Two-Rivers hands you a bundle. "A good bow and good boots. The tundra doesn\'t care how brave you are."',
  },
  mage: {
    weapon: 'gear/t5-staff', armour: 'cloth',
    line: 'Velimir Orlov digs a bundle out from under a pile of papers. "Guild issue. Try not to set it on fire."',
  },
  priest: {
    weapon: 'gear/t5-mace', armour: 'medium', shield: 'common/buckler',
    line: 'Sister Hester brings you a bundle from the temple stores. "The temple looks after its own. Wear it, and come back to us in one piece."',
  },
  'holy warrior': {
    weapon: { praxas: 'gear/t5-sword', krakatal: 'gear/t5-mace', ilomadar: 'gear/t5-mace' }, armour: 'heavy', shield: 'common/kite-shield',
    line: 'Mirko Dalan sets a bundle at your feet. "Your oath protects others. This protects you."',
  },
};
const KIT_ARMOUR_SLOTS = ['chest', 'legs', 'head', 'hands', 'feet'];

module.exports = { SKILLS, CLASSES, GODS, PRICES, JOIN_LEVEL, KITS, KIT_ARMOUR_SLOTS };

// Classes, their skills and spells, the three gods, and training prices.
// Plain data, approved by the user on 25 November 2026 ("Approve the
// draft"; see design/classes-draft.md). The trainers' words are Claude's
// draft, for the user to edit. (Build step 7, part 2.)
//
// Using the moves and spells in a fight comes in half B; "soon" marks a
// skill that isn't built yet (Hide comes with sneaking, in part 3).

const SKILLS = {
  'heavy-blow': { name: 'Heavy blow', cost: '4 Stamina', effect: 'Your next attack does +50% damage, at -10% to hit.' },
  'shield-bash': { name: 'Shield bash', cost: '3 Stamina', effect: '1-3 damage, and a 30% chance to stun for a round. Needs a shield.' },
  'two-weapons': { name: 'Two weapons', cost: 'none', effect: 'An off-hand attack each round with a second one-handed weapon (no shield).' },
  cleave: { name: 'Cleave', cost: '5 Stamina', effect: 'Your next hit also strikes a second foe in melee.' },
  'iron-stance': { name: 'Iron stance', cost: '6 Stamina', effect: 'Blows against you are reduced by 2 more for 5 rounds.' },
  hide: { name: 'Hide', cost: 'none', effect: 'Hide, and open a fight with a strike from hiding.', soon: true },
  'dirty-trick': { name: 'Dirty trick', cost: '3 Stamina', effect: 'Your target is -15% to hit for 3 rounds.' },
  evade: { name: 'Evade', cost: '5 Stamina', effect: '+20% to your Defence for 3 rounds.' },
  'precise-strike': { name: 'Precise strike', cost: '4 Stamina', effect: 'Your next attack has +20% chance of a critical blow.' },
  'aimed-shot': { name: 'Aimed shot', cost: '3 Stamina', effect: 'Your next ranged attack is +15% to hit.' },
  'quick-shot': { name: 'Quick shot', cost: '5 Stamina', effect: 'A second bow shot this round.' },
  'mark-prey': { name: 'Mark prey', cost: '4 Stamina', effect: 'Your attacks on the target do +2 damage for 5 rounds.' },
  firebolt: { name: 'Firebolt', cost: '4 Power', effect: '3-8 fire damage plus your Intellect bonus. Reaches far; takes the round to cast.' },
  'mage-armour': { name: 'Mage Armour', cost: '5 Power', effect: 'Blows against you are reduced by 3 (+1 per 5 levels) for 10 rounds. Instant; can be cast before a fight.' },
  'frost-grip': { name: 'Frost grip', cost: '5 Power', effect: '2-6 damage, and the target can\'t move closer for 2 rounds. Reaches far; instant.' },
  thunderclap: { name: 'Thunderclap', cost: '8 Power', effect: '2-6 damage to every foe fighting you. Takes the round to cast.' },
  blink: { name: 'Blink', cost: '6 Power', effect: 'Step back one range band at once. Instant.' },
  mend: { name: 'Mend', cost: '4 Power', effect: 'Heal 4-8 Hits plus your Spirit bonus. Touch; takes the round to cast.' },
  blessing: { name: 'Blessing', cost: '3 Power', effect: '+10% to hit for 5 rounds. Instant; can be cast before a fight.' },
  'divine-inspiration': { name: 'Divine Inspiration', cost: '5 Power', effect: 'One extra melee attack each round for 5 rounds. Doesn\'t use your round.' },
  smite: { name: 'Smite', cost: '6 Power', effect: '4-10 damage plus your Spirit bonus. Reaches close; takes the round to cast.' },
  // The gods' gifts.
  endure: { name: 'Endure', cost: '4 Power', effect: 'For 5 rounds, a blow that would drop you to 0 leaves you at 1 Hit instead (once). Instant.' },
  kindle: { name: 'Kindle', cost: '4 Power', effect: 'Your weapon burns for 5 rounds: +1-3 fire damage on each hit. Instant.' },
  rebuke: { name: 'Rebuke', cost: '4 Power', effect: 'Your target is -10% to hit and does 2 less damage for 5 rounds. Instant.' },
};

// Each class: its trainer, its pools (caster: arcane = Power from
// Intellect, divine = Power from Spirit, holy = Stamina plus a small
// Spirit Power pool), whether it serves a god, and its skills by level.
// "gift" stands for the god's signature spell.
const CLASSES = {
  warrior: {
    name: 'warrior', trainer: 'Dobran Hammerfall', caster: null, god: false,
    skills: [[5, 'heavy-blow'], [5, 'shield-bash'], [15, 'two-weapons'], [25, 'cleave'], [35, 'iron-stance']],
    welcome: 'Dobran Hammerfall claps you on the shoulder hard enough to hurt. "Good! Another one for the wall. Heavy blows and a shield in their teeth: that\'s the start of it."',
  },
  rogue: {
    name: 'rogue', trainer: 'Lida Sokol', caster: null, god: false,
    skills: [[5, 'two-weapons'], [5, 'hide'], [15, 'dirty-trick'], [25, 'evade'], [35, 'precise-strike']],
    welcome: 'Lida Sokol looks you over like a lock worth picking. "You\'ll do. Two blades, and learn to be where nobody\'s looking."',
  },
  scout: {
    name: 'scout', trainer: 'Urza Two-Rivers', caster: null, god: false,
    skills: [[5, 'aimed-shot'], [5, 'hide'], [15, 'two-weapons'], [25, 'quick-shot'], [35, 'mark-prey']],
    welcome: 'Urza Two-Rivers nods once. "The tundra will try to kill you. Shoot first, and aim. I\'ll teach you the rest when you\'ve earned it."',
  },
  mage: {
    name: 'mage', trainer: 'Velimir Orlov', caster: 'arcane', god: false,
    skills: [[5, 'firebolt'], [5, 'mage-armour'], [15, 'frost-grip'], [25, 'thunderclap'], [35, 'blink']],
    welcome: 'Velimir Orlov shoos two apprentices aside to shake your hand. "Fire first, then armour. The rest is practice, and paying me."',
  },
  priest: {
    name: 'priest', trainer: 'Sister Hester', caster: 'divine', god: true,
    skills: [[5, 'mend'], [5, 'blessing'], [5, 'divine-inspiration'], [5, 'gift'], [25, 'smite']],
    welcome: 'Sister Hester takes both your hands. "Then you\'ll heal, and bless, and suffer with the rest of us. Go gently."',
  },
  'holy warrior': {
    name: 'holy warrior', trainer: 'Mirko Dalan', caster: 'holy', god: true,
    skills: [[5, 'heavy-blow'], [5, 'gift'], [15, 'shield-bash'], [25, 'mend'], [35, 'blessing']],
    welcome: 'Mirko Dalan rests a hand on a sword hilt. "Then swear, and mean it. A blade in one hand and your god in the other."',
  },
};

// The three gods to start (the user's choice). Each gives a signature
// spell and decides which melee weapons their faithful may use. Bows and
// firearms are open to everyone.
const GODS = {
  ilomadar: { name: 'Ilomadar', of: 'Suffering and Healing', gift: 'endure', weapons: ['staff', 'club', 'mace'] },
  krakatal: { name: 'Krakatal', of: 'Fire', gift: 'kindle', weapons: ['mace', 'axe', 'maul', 'greataxe'] },
  praxas: { name: 'Praxas', of: 'Justice', gift: 'rebuke', weapons: ['sword', 'spear', 'mace'] },
};

// Training prices in copper bits, by the level a skill is learned at.
// Level 5 skills come free on joining. (1 gold tower = 100 bits.)
const PRICES = { 5: 0, 15: 200, 25: 600, 35: 1200 };

const JOIN_LEVEL = 5;

module.exports = { SKILLS, CLASSES, GODS, PRICES, JOIN_LEVEL };

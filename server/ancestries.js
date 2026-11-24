// The playable ancestries, as decided in iron-torvah-notes.md (4.2).
// Sea elves are not playable at the start, so they aren't listed.
const STATS = ['str', 'dex', 'hea', 'int', 'spi', 'wil'];
const STAT_NAMES = { str: 'Strength', dex: 'Dexterity', hea: 'Health', int: 'Intellect', spi: 'Spirit', wil: 'Will' };

const LANGUAGES = { common: 'Common', dwarvish: 'Dwarvish', orcish: 'Orcish', halfling: 'Halfling', elvish: 'Elvish' };

const ELF_SENSES = { name: 'Elf senses', text: 'See in dim rooms others find too dark; +10% on Will rolls against fear and mind effects.' };

const ANCESTRIES = {
  dwarf: {
    name: 'Dwarf',
    blurb: 'The people of the mountain, devoted to stone and fire.',
    plus: ['hea', 'wil'], minus: ['dex', 'int'],
    language: 'dwarvish',
    traits: [
      { name: 'Darksight', text: 'See in dark rooms without a light.' },
      { name: 'Steady', text: '+10% on Will rolls against being knocked down or stunned by big blows.' },
    ],
  },
  human: {
    name: 'Human',
    blurb: 'Folk from all over: the Churchlands, the tundra tribes, the Empire.',
    plus: [], minus: [],
    choice: 'human', // +1 to any two stats, -1 to two others; no stat gets both
    language: null,
    traits: [
      { name: 'Quick learners', text: '+10% experience from everything.' },
      { name: 'Well travelled', text: 'Start with one extra language of your choice.' },
    ],
  },
  'half-orc': {
    name: 'Half-orc',
    blurb: 'Mostly of the western tribes, treated like anyone else in the city.',
    plus: ['str'], minus: ['wil'],
    choice: 'half-orc', // then +1 to one other stat, -1 to a different one; not Strength or Will
    language: 'orcish',
    traits: [
      { name: 'Fierce', text: '+10% damage when below half Hits.' },
      { name: 'Night eyes', text: 'See in dim rooms others find too dark.' },
    ],
  },
  halfling: {
    name: 'Halfling',
    blurb: 'They fit in, have families and jobs, and don\'t make waves.',
    plus: ['dex', 'wil'], minus: ['str', 'hea'],
    language: 'halfling',
    traits: [
      { name: 'Small and unseen', text: '+15% to hide and sneak anywhere.' },
      { name: 'Lucky', text: 'Once per fight, a hit that would drop you to 0 Hits misses instead.' },
    ],
  },
  'dawn-elf': {
    name: 'Dawn elf',
    blurb: 'City-lovers drawn to magic, at ease in crowds, markets and libraries.',
    plus: ['int', 'spi'], minus: ['str', 'hea'],
    language: 'elvish',
    traits: [
      ELF_SENSES,
      { name: 'City arcana', text: 'Small harmless magic tricks anyone can see; +2 Power if you become a caster.' },
    ],
  },
  'dusk-elf': {
    name: 'Dusk elf',
    blurb: 'Quiet, careful elves at home in lamplight, dusk and cellars.',
    plus: ['dex', 'wil'], minus: ['str', 'hea'],
    language: 'elvish',
    traits: [
      ELF_SENSES,
      { name: 'Shadow-kin', text: '+15% to hide and sneak in dim or dark rooms; -10% to hit and spot in sunlit rooms.' },
    ],
  },
  'wood-elf': {
    name: 'Wood elf',
    blurb: 'Lean, quiet wanderers of the forests and wilds.',
    plus: ['dex', 'hea'], minus: ['int', 'spi'],
    language: 'elvish',
    traits: [
      ELF_SENSES,
      { name: 'Woodcraft', text: '+15% to hide and sneak in the wilds, and the "track" command.' },
    ],
  },
};

module.exports = { STATS, STAT_NAMES, LANGUAGES, ANCESTRIES };

// PLACEHOLDER rooms for build step 1. Step 2 replaces these with rooms
// loaded from area text files. Descriptions are stand-ins, kept short.
const START_ROOM = 'east-square';

const rooms = {
  'east-square': {
    name: 'East Square',
    description:
      'A cobbled square inside the east wall of the lower city. Shopfronts and ' +
      'trainers\' signs ring it, and the smell of fish and coal smoke hangs in the cold air.',
    exits: { north: 'north-lane', east: 'east-gate', south: 'south-row', west: 'west-street' },
  },
  'north-lane': {
    name: 'North Lane',
    description: 'A narrow lane climbing towards the mountain. Stone houses lean close on either side.',
    exits: { south: 'east-square' },
  },
  'east-gate': {
    name: 'The East Gate',
    description: 'The gate in the low east wall. Beyond it, the road runs out towards the tundra.',
    exits: { west: 'east-square' },
  },
  'south-row': {
    name: 'South Row',
    description: 'A row of workshops running down towards the harbour. Hammers ring somewhere nearby.',
    exits: { north: 'east-square' },
  },
  'west-street': {
    name: 'West Street',
    description: 'A busy street heading west across the lower city, muddy where the cobbles have sunk.',
    exits: { east: 'east-square' },
  },
};

module.exports = { rooms, START_ROOM };

# Classes from level 40 to 100: the approved plan

**Status: approved 15 December 2026 (section 8). Nothing above level 40 is
built; each step still gets its own draft (section 7).** The user, 15 December 2026:
"Plans for every character up to level 100." Read here as every player
class. Builds on `classes-draft.md` (levels 5 to 35) and the notes
("Level cap: 40 in the first version, eventually 100"; "After level 40:
all classes will gain new skills, abilities and spells").

Every skill, name and number below is Claude's proposal. Each skill is to
be measured in the simulator before it's kept, as the first lists were.

## 1. The growth rules have to change first

Today's growth mostly stops at 40: weapon skill stops at rank 20, and
stats can't be raised past 25. Monsters keep growing. So simply lifting
the level cap would make every class unplayable.

Measured with the game's own combat formulas, 1,000 fights a number. Each
cell is the win % against an even / yellow (+3) / red (+5) monster. The
goals are about 95 / 65 / under 20.

| Class | Level 40 now | Level 60, today's rules | Level 100, today's rules |
|---|---|---|---|
| Warrior | 99/80/38 | 79/23/5 | 3/0/0 |
| Rogue | 95/63/21 | 64/17/1 | 0/0/0 |
| Scout | 95/75/35 | 52/10/0 | 0/0/0 |
| Mage | 93/62/20 | 51/10/1 | 1/0/0 |
| Priest | 96/63/21 | 76/18/1 | 6/0/0 |
| Holy warrior | 97/62/19 | 54/5/1 | 0/0/0 |

Two fixes were tried on weapon skill, with no new class skills:

| Class | +1 every 2 levels: 60 | 80 | 100 | **+1 every 3 levels: 60** | **80** | **100** |
|---|---|---|---|---|---|---|
| Warrior | 100/86/53 | 99/88/60 | 100/96/80 | 97/64/24 | 93/49/17 | 93/56/20 |
| Rogue | 96/76/42 | 99/85/55 | 98/84/54 | 89/52/16 | 86/45/11 | 75/27/6 |
| Scout | 88/62/31 | 89/61/35 | 82/47/23 | 75/40/11 | 61/24/5 | 38/6/0 |
| Mage | 83/43/11 | 71/31/7 | 61/20/3 | 69/28/4 | 43/8/0 | 21/1/0 |
| Priest | 98/83/48 | 100/97/81 | 100/100/96 | 95/63/19 | 98/71/32 | 99/81/48 |
| Holy warrior | 97/67/21 | 100/82/45 | 100/91/65 | 88/34/6 | 85/35/5 | 87/30/4 |

**Recommended: weapon skill +1 every 3 levels past 40** (rank 20 at 40,
rank 40 at 100). Warriors and priests land near the goals, and the gaps
left for the others are what their new skills are for. At +1 every 2
levels, warriors, rogues, priests and holy warriors are already too
strong before they learn anything new.

What these runs assume: gear keeps growing as it does now (a new tier
every 5 levels, stat bonuses rising with it, at most +2 Dexterity);
raises stop at 25 in a stat and then go into another stat; buffs cast
first; one player against one monster. New skills aren't in them, and
neither are groups or named monsters. The seed is 12345.

**Weapon skill doesn't help spells.** Mages need a spell damage fix of
their own (Arcane focus, below), and scouts need more than the +1 in 3.

## 2. What carries on unchanged

- +1 Hit, and +1 Stamina or Power, a level.
- Two stat raises of +1 every 5 levels, 25 the highest. That's 12 more
  raises between 45 and 100.
- A new skill every 10 levels, at 45, 55, 65, 75, 85 and 95, bought from
  your trainer. At 100: a title, no new skill.
- New gear tiers every 5 levels (12 more tiers). Names, prices and drops
  get a draft of their own.

Rough pools, in gear of your level:

| Class | Level 40 | Level 60 | Level 80 | Level 100 |
|---|---|---|---|---|
| Warrior | 90 Hits, 90 Stamina | 123, 123 | 157, 157 | 188, 188 |
| Rogue | 84 Hits, 84 Stamina | 118, 118 | 152, 152 | 187, 187 |
| Scout | 83 Hits, 83 Stamina | 117, 117 | 151, 151 | 186, 186 |
| Mage | 67 Hits, 68 Power | 94, 94 | 122, 120 | 154, 144 |
| Priest | 81 Hits, 67 Power | 108, 93 | 134, 120 | 162, 144 |
| Holy warrior | 95 Hits, 89 Stamina, 32 Power | 128, 122, 45 | 161, 155, 59 | 194, 188, 72 |

An ordinary monster has 176 Hits and does 21-34 at 40, 256 and 31-49 at
60, 336 and 41-64 at 80, and 416 and 51-79 at 100.

## 3. The class plans

St = Stamina, P = Power. "Save" means the monster may shrug it off, with
the same roll as venom, Slow and the holds. "Passive" is always on.

### Warrior: the wall between the monsters and everyone else

Raise Strength and Health to 25, then Dexterity, then Will.

| Level | Skill | Cost | Effect |
|---|---|---|---|
| 45 | Challenge | 4 St | Every foe attacking a friend in the fight turns on you for 2 rounds; save |
| 55 | Second wind | - | Once a fight: get back a quarter of your Hits; takes your round |
| 65 | Shield wall | 8 St | With a shield: you and each friend in the fight take 3 less from every blow, 4 rounds |
| 75 | Sunder | 6 St | Your next hit halves the target's armor for 5 rounds |
| 85 | Battle rhythm | passive | 20% chance each round of one more main-hand attack |
| 95 | Last stand | 12 St | Once a fight: for 3 rounds nothing can take you below 1 Hit |

### Rogue: strike from the dark, then strike again

Raise Dexterity and Strength to 25, then Health, then Will.

| Level | Skill | Cost | Effect |
|---|---|---|---|
| 45 | Deep cut | passive | A strike from hiding does three times the damage, not double |
| 55 | Vanish | 10 St | Once a fight: slip into hiding mid-fight; your next blow is a strike from hiding |
| 65 | Hamstring | 5 St | Next hit also slows the target (the mages' Slow); save. *Changed 15 December 2026: 4 rounds, one try on each foe (`below-draft.md`)* |
| 75 | Riposte | passive | 20% chance to strike back when a blow in melee misses you |
| 85 | Black venom | passive | Your venom lasts 8 rounds, not 5, and monsters save 10% less often. *Changed 15 December 2026: double damage too (`border-draft.md`)* |
| 95 | Finishing blow | 10 St | Next attack does double damage to a foe under a quarter of its Hits |

### Scout: nothing reaches you unhurt

Raise Dexterity and Health to 25, then Strength, then Will.

| Level | Skill | Cost | Effect |
|---|---|---|---|
| 45 | Pinning shot | 5 St | Next ranged hit also stops the target moving closer for 2 rounds |
| 55 | Steady hand | passive | Ranged attacks do +3 damage, and +1 more every 10 levels after 55 |
| 65 | Snare | 6 St | Set before a fight: the first foe to reach you is held for 2 rounds; save. *Changed 15 December 2026: also when attacked on sight, every foe once, 3 rounds (`below-draft.md`)* |
| 75 | Rapid fire | passive | 35% chance each round of a second bow shot. *Changed 15 December 2026: 50%, at another foe fighting you (`rampart-draft.md`)* |
| 85 | Volley | 10 St | One arrow at every foe fighting you |
| 95 | Heartseeker | 12 St | Once a fight: your next shot can't miss and is always critical |

Steady hand and Rapid fire come where the measurements say scouts fall
behind.

### Mage: little armor, and the biggest spells in the game

Raise Intellect and Health to 25, then Will, then Dexterity.

| Level | Spell | Cost | Effect |
|---|---|---|---|
| 45 | Arcane focus | passive | Your spells do 15% more damage, and 5% more every 10 levels after 45 |
| 55 | Chain lightning | 9 P | 5-12 + Intellect bonus to the target, half to up to two others; long; lightning weakness counts |
| 65 | Ward | 10 P | Soaks the next (your level / 2) damage done to you or a friend; instant |
| 75 | Deep frost | 12 P | 4-10 frost to every foe, and none can move closer for 2 rounds; long. *Changed 15 December 2026: the dice are doubled, as Thunderclap's are (`rampart-draft.md`)* |
| 85 | Quicken | 8 P | Once a fight: your next long spell is instant and can't be spoiled |
| 95 | Skyfall | 20 P | Once a fight: 12-30 fire + Intellect bonus to the target, half to the rest; long. *Changed 15 December 2026: full damage to every foe (`last-door-draft.md`), then doubled (notes 7.15)* |

Dice grow with your level, as Firebolt's do. Arcane focus is the one to
tune first: mages are furthest behind in every run above.

### Priest: the healer, at last for other people

Raise Spirit and Dexterity to 25, then Health, then Will.

Mend and Blessing used to work only on yourself. They now work on friends
from level 5 (built 15 December 2026, section 8).

| Level | Spell | Cost | Effect |
|---|---|---|---|
| 45 | Renewal | 6 P | You or a friend heals 4 + half your Spirit bonus a round, 5 rounds; instant |
| 55 | Your god's second gift | 8 P | See section 4 |
| 65 | Healing circle | 14 P | Mend for everyone fighting beside you; long |
| 75 | Banish | 10 P | 8-18 + Spirit bonus, half as much again to the undead; long. *Changed 15 December 2026: double to the undead, and a hit can't spoil it (notes 7.13)* |
| 85 | Sanctuary | 12 P | Once a fight: nothing attacks you or a friend for 2 rounds, or until they attack |
| 95 | Call back | 30 P | Once an hour: a player who died in the last 10 minutes returns to their corpse, if they agree, with half their Hits and no experience penalty. *Changed 15 December 2026: it can also fetch your own corpse, sharing its hour with "recover" (`last-door-draft.md`)* |

Priests measure strongest late on, so theirs are mostly healing and
protection rather than damage.

### Holy warrior: an oath, a shield and a friend to stand in front of

Raise Strength and Spirit to 25, then Health, then Dexterity.

| Level | Skill or prayer | Cost | Effect |
|---|---|---|---|
| 45 | Guard | 4 St | You take half of every blow aimed at one friend, 5 rounds |
| 55 | Oath strike | 6 P | Next hit adds your Spirit bonus twice over, half as much again to the undead |
| 65 | Your god's second gift | 8 P | See section 4 |
| 75 | Divine Inspiration | 5 P | As the priest's |
| 85 | Unshaken | passive | You and friends in the fight get +15% on Will rolls |
| 95 | Judgment | 15 P | Once a fight: next hit can't miss, does double damage and stuns for a round |

## 4. The gods' second gifts

| God | Gift (8 P, instant) | Effect |
|---|---|---|
| Ilomadar | Bear the wound | Take up to 30 Hits of harm from a friend onto yourself; you lose only half of it. Can't take you below 1 |
| Krakatal | Forgefire | For 5 rounds, whatever strikes you in melee is set alight |
| Praxas | Verdict | For 5 rounds, the target suffers a quarter of the damage it does to you |

Alone, Bear the wound has no use. If that matters, it could heal you for
half the amount instead when no friend is there.

## 5. Training prices (starting figures)

Today: 2, 6 and 12 gold towers at 15, 25 and 35. Proposed: 18, 25, 33,
42, 52 and 63 at 45 to 95. Coin income is only measured up to 40, so these
need the loot-money run again before they're settled.

## 6. How long it would take

Kills only, alone. "Hours" uses the measured pace at level 39, about 7
minutes a kill including healing, so it's a rough guide.

| Experience past 40 | Kills, 40 to 100 | Hours |
|---|---|---|
| Keep today's curve | 8,640 | about 1,000 |
| Hold at level 40's 85 kills a level | 5,100 | about 600 |
| 50 kills a level | 3,000 | about 350 |

Levels 1 to 40 take 1,729 kills, about 152 hours. **Recommended: hold at
85 kills a level.** Quests and groups would shorten all three.

## 7. What each step needs

Raise the cap one step at a time, with somewhere to go at each: 50, then
60, and so on. Each step is one draft: the region, its monsters, two gear
tiers, the skills at that level, and a simulator run before the build.
There is nothing above level 40 in the world today (`world-map.html`).

Skills that need friends in the fight (Challenge, Shield wall, Guard,
Healing circle, Unshaken) use the same idea of "friend" as shared kills:
anyone fighting the same monster. See `sharing-draft.md`.

## 8. Decided (the user's picks, 15 December 2026)

1. The growth rule: "+1 every 3 levels" of weapon skill past 40.
2. Experience past 40: "85 kills a level".
3. The skill lists and the gods' second gifts: "Approve as written". Each
   is still measured in the simulator before it's kept.
4. Mend and Blessing on friends: "Yes, from level 5", built now as its own
   piece, with a proposal for how healers share in kills.

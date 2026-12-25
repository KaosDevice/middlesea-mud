# Iron Torvah: classes, skills and training (draft)

Claude's draft for build step 7, part 2, **approved by the user on 25
November 2026 ("Approve the draft")**. After simulating, the user chose
four fixes ("Yes, apply them", 25 November 2026), marked "fixed 25 Nov"
below; see `combat-numbers-draft.md`, sections 18 to 20. Built on the
user's decisions in `iron-torvah-notes.md` (5.2, "Decided before build step
7, part 2") and on the examples in `combat-numbers-draft.md` section 6.

Rules from the user that shape it: about 5 skills and spells per class,
two or three at level 5 and then one every 10 levels or so up to 40;
weapon skill grows by itself; holy warriors have full Stamina and a smaller
Power pool; three gods (Ilomadar, Krakatal, Praxas), each adding one
signature spell and setting which weapons their faithful may use;
two-weapon fighting is a rogue, scout and warrior skill; a priest healing
themself uses their round.

**Keeping the tuning:** the moves and spells the combat simulator already
uses (Heavy blow, Aimed shot, two daggers, Firebolt, Mage Armour, Mend,
Blessing, Divine Inspiration) all come at level 5, so the balance measured
so far still holds. Everything new is a later skill, and gets simulated
before it's built.

## Joining a class

- You walk out of the fog with two classes on offer (for example "warrior
  or scout"). You go to that class's trainer and type `join`. Until then
  you're classless, and `score` says which classes you're offered.
- Priests and holy warriors name their god as they join: `join krakatal`.
  Joining is for good.
- On joining you learn your class's level-5 skills, **free**. Later skills
  are bought from your trainer with `learn <skill>` once you reach their
  level. `skills` lists what you know and what's to come.

## Where the trainers are

From the approved cast. All on or near Trainers' Row, north of West Square,
except Sister Hester, who teaches priests at the Temple of Ilomadar.

| Class | Trainer | Where |
|---|---|---|
| Warrior | Dobran Hammerfall | a yard on Trainers' Row |
| Rogue | Lida Sokol | a locksmith's off Trainers' Row |
| Scout | Urza Two-Rivers | a yard on Trainers' Row |
| Mage | Velimir Orlov | a workshop on Trainers' Row |
| Priest | Sister Hester of Ilomadar | the Temple of Ilomadar |
| Holy warrior | Mirko Dalan, sworn to Praxas | a chapel yard on Trainers' Row |

## The lists

St = Stamina, P = Power. "Long" spells take the round to cast (a hit may
spoil them); "instant" ones don't wait. Numbers for new skills are drafts
to be simulated.

### Warrior (Stamina)

| Level | Skill | Cost | Effect |
|---|---|---|---|
| 5 | Heavy blow | 4 St | Next attack +50% damage, -10% to hit |
| 5 | Shield bash | 3 St | 1-3 damage; 30% chance to stun for a round (needs a shield) |
| 15 | Two weapons | - | An off-hand attack each round with a second one-handed weapon (no shield) |
| 25 | Cleave | 5 St | Your next hit also strikes a second foe in melee |
| 35 | Iron stance | 6 St | Blows against you are reduced by 2 more for 5 rounds |

### Rogue (Stamina)

| Level | Skill | Cost | Effect |
|---|---|---|---|
| 5 | Two weapons | - | As above (the simulator's rogue already fights with two daggers) |
| 5 | Hide | - | Hide, and open a fight with a strike from hiding (built in part 3, commit `3d4d137`) |
| 15 | Dirty trick | 3 St | Target -10% to hit for 3 rounds; takes your round; in melee (fixed 25 Nov) |
| 25 | Evade | 5 St | +10% to your Defence for 3 rounds; takes your round (fixed 25 Nov) |
| 35 | Precise strike | 4 St | Next attack: critical chance +20% |

### Scout (Stamina)

| Level | Skill | Cost | Effect |
|---|---|---|---|
| 5 | Aimed shot | 3 St | Next ranged attack +15% to hit |
| 5 | Hide | - | As the rogue's (built in part 3) |
| 15 | Two weapons | - | As above |
| 25 | Quick shot | 5 St | A second bow shot this round; once per fight (fixed 25 Nov) |
| 35 | Mark prey | 4 St | Your attacks on the target do +2 damage for 5 rounds |

### Mage (Power from Intellect)

| Level | Spell | Cost | Effect |
|---|---|---|---|
| 5 | Firebolt | 4 P | 3-8 + Intellect bonus, reaches far, long *(29 Nov 2026: double against weak to fire, nothing against resists fire; design/archive/burning-draft.md)* |
| 5 | Frost Dart *(added 29 Nov 2026, design/archive/burning-draft.md)* | 4 P | 3-8 frost + Intellect bonus, reaches far, long; double against weak to frost, nothing against resists frost |
| 5 | Mage Armour | 5 P | Blows reduced by 3 (+1 per 5 levels) for 10 rounds; instant; can be cast before a fight. **Since the mage fix (28 Nov 2026):** 50 rounds, and monsters 10% less likely to hit you; mage spells +25%, Thunderclap twice that again (`mage-fix-draft.md`) |
| 15 | Frost grip | 5 P | 2-6 damage, and the target can't move closer for 2 rounds; reaches far, instant *(29 Nov 2026: the damage follows the frost rules; the hold works on anything)* |
| 25 | Thunderclap | 8 P | 2-6 to every foe fighting you; long |
| 35 | Blink | 6 P | Flee at once, at the "nothing in melee" chance (since 30 November 2026; was: step back one range band) |

### Priest (Power from Spirit)

| Level | Spell | Cost | Effect |
|---|---|---|---|
| 5 | Mend | 4 P | Heal 4-8 + Spirit bonus; touch; long (uses your round, as the user chose) |
| 5 | Blessing | 3 P | +10% to hit for 5 rounds; instant; can be cast before a fight |
| 5 | Divine Inspiration | 5 P | One extra melee attack each round for 5 rounds; doesn't use your round |
| 5 | Your god's gift | 4 P | See below |
| 15 | Cleanse *(added 29 Nov 2026, poison half B)* | 3 P | Ends poison on you or a player here; instant; works out of a fight too |
| 25 | Smite | 6 P | 4-10 + Spirit bonus; reaches close; long |

### Holy warrior (Stamina, plus a small Power pool)

Power = half of (Spirit + level), rounded down: about half a priest's.
Holy warriors add their Spirit bonus to Defence, as priests do (fixed 25 Nov).

| Level | Skill or prayer | Cost | Effect |
|---|---|---|---|
| 5 | Heavy blow | 4 St | As the warrior's |
| 5 | Your god's gift | 4 P | See below |
| 15 | Shield bash | 3 St | As the warrior's |
| 25 | Mend | 4 P | As the priest's |
| 25 | Cleanse *(added 29 Nov 2026, poison half B)* | 3 P | As the priest's |
| 35 | Blessing | 3 P | As the priest's |

## The three gods

Each god gives one signature spell (priests and holy warriors) and sets
which melee weapons their faithful may use. Bows and firearms stay open to
everyone.

| God | Gift (4 P, instant) | Melee weapons allowed |
|---|---|---|
| Ilomadar (Suffering, Healing) | **Endure**: for 5 rounds, a blow that would drop you to 0 leaves you at 1 Hit instead (once) | staff, club, mace |
| Krakatal (Fire) | **Kindle**: your weapon burns for 5 rounds, +1-3 fire damage on each hit; doesn't use your round (fixed 25 Nov; 29 Nov: the fire is double against weak to fire, none against resists fire) | mace, axe, maul, greataxe |
| Praxas (Justice) | **Rebuke**: the target is -10% to hit and does 2 less damage for 5 rounds | sword, spear, mace |

## Training prices (to approve)

Measured loot money (combat draft, section 16): about 2 towers 6 moons an
hour at level 5, 4 towers at 10, 5 towers 4 moons at 20, 8 towers 2 moons
at 40.

| Skill level | Price | About this long in kills, at that level |
|---|---|---|
| 5 | free on joining | - |
| 15 | 2 gold towers | 30 minutes |
| 25 | 6 gold towers | 1 hour |
| 35 | 12 gold towers | 1 hour 30 minutes |

## Building it (two halves, each shown to the user; both built: `8ddacd1`, `97842fc`)

- **Half A:** trainer rooms and the trainers, `join` (with a god for
  priests and holy warriors), classes in `score`, Power pools for
  casters, `skills`, `learn` and the prices, and the god weapon rules.
- **Half B:** using the moves and spells in fights (commands like
  `bash`, `cast firebolt`), then a new simulator run over all six
  classes, holy warriors included for the first time, to check the new
  skills before they're kept.

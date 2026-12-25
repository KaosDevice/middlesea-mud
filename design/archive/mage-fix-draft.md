# The mage fix: draft for approval

Claude's draft, 28 November 2026. **Approved by the user on 28 November
2026 ("Approve, build it")**, with Claude's 3 additions. The user picked
the numbers on 28 November 2026: "A+B+F+I" from `node sim/mage-fixes.js`.
This file says what that means in the game, for the user's yes before
it's built. Asked for by the user: "Build mix, look at mages next", then
"Fix mages first" (for the beast wastes) and "start work on mages
please".

## 1. Why mages lose (measured)

- At level 40 a mage has 67 Hits and is hit 66% of the time; a warrior
  has 90 Hits and is hit 30% of the time. A mage's Defence comes only
  from skill and a Dexterity of 10 that the mage never raises.
- Mage Armour (10 rounds) is what keeps a mage alive. An ambush (a
  monster that attacks on sight) catches the mage without it: as built,
  mages win 16% of ambushes at level 34 and 1% at 39.
- Against war bands (two or three monsters at once) mages win 0% from
  level 30 up.
- Running out of Power is not the problem (about 18 left at the end of a
  level-35 fight).
- Mages get better in a step every 5 levels (spells and gear) and fall
  behind at each level in between, so 34 and 39 are their worst levels.

## 2. What changes (the user's pick, A+B+F+I)

| | Today | After |
| --- | --- | --- |
| **A.** How long Mage Armour lasts | 10 rounds | **50 rounds (5 minutes)**, so it's still up when something jumps you, if you cast it recently |
| **B.** What Mage Armour does | blows reduced by 3 (+1 per 5 levels) | the same, **and monsters are 10% less likely to hit you** |
| **F.** Mage spell damage (Firebolt, Frost grip, Thunderclap) | as listed | **+25%** (the whole roll, after the Intellect bonus, before the target's armor) |
| **I.** Thunderclap | 2-6 to every foe (scaled by level) | **double that**, on top of F (2.5 times today's) |

Unchanged: every cost (Mage Armour 5 Power, Firebolt 4, Frost grip 5,
Thunderclap 8, Blink 6), the spells' timing, other classes.

The game text changes to match: Mage Armour's "(..., 10 rounds.)" line
becomes "(..., 50 rounds.)" and says "-10% to hit you"; the class list,
"help skills" and the player guide show the new numbers.

## 3. The numbers (`node sim/mage-fixes.js`, 800 fights per line)

Mage win %, at levels 5, 10, 20, 30, 34 and 39. War bands: a pair 6
levels below you, three 10 below, both attacking on sight.

| Fight | The other 9 builds, average | Mage as built | Mage after |
| --- | --- | --- | --- |
| even, waits | 99 97 95 92 85 87 | 95 92 92 90 61 20 | 100 100 100 100 97 76 |
| even, on sight | 98 96 93 89 84 86 | 69 53 53 38 16 1 | 99 99 99 99 94 57 |
| pair, on sight | 100 100 98 88 74 77 | 74 90 32 0 0 0 | 100 100 97 99 95 57 |
| three, on sight | 99 100 100 93 83 85 | 7 96 28 0 0 0 | 84 100 100 100 98 75 |

- **Mages end up a little ahead** of the average at levels 5 to 34 and
  behind at 39.
- **What else was tried** (in `sim/mage-fixes.js`):
  - Each change on its own.
  - "Harder to hit" at 20% instead of 10% (stronger).
  - More Power, and a cheaper Firebolt (neither helps).
  - Spells that can't be spoiled.
  - A test mage that raises Dexterity (a build choice, not a rule).
- **Without the Thunderclap change**, war bands stay deadly for mages
  (a pair 1% at 34, three 8%).

**The beast wastes, re-measured** (`node sim/beast-wastes.js`, the mage
keeping Mage Armour up; `--before-mage-fix` gives the old numbers):
- Mages now win 62-84% against the region's lone monsters that attack on
  sight (as built: 2-14%).
- In war bands mages are no longer the lowest build in most lines.
- The band experience rule still pays 72-92% of hunting lone monsters.
- **Not fixed: named monsters.** Mages still win 0-4% against Ghorrak at
  any level tried, even with more Power. He hits a mage for about 14 Hits
  a round, and the mage dies before he does. The tribe lands' warlord
  was the same (mage 0% in that draft).

## 4. What gets built

- **Mage Armour:** lasts 50 rounds, and makes monsters -10% to hit you
  while it's up.
- **Spell damage:** mage spells +25%, and Thunderclap double on top.
- **Text:** the cast lines, the class list, "help skills" and the guide.
- **Tests:** for each change.
- **The skills fingerprint will change** (it measures mages), and the
  new one gets recorded in check-all. The precast fingerprint stays the
  same (it doesn't use these spells' new numbers).
- **Combat notes:** the numbers draft and the notes record the change.

**Added after approval (the user, 28 November 2026):** "Mages should
receive a notification when their mage armor flickers and dies." Picked
"Warn, then end" and "Yellow": 3 rounds before it ends, "Your Mage Armour
flickers. (3 rounds left.)"; at the end, "Your Mage Armour flickers and
dies." (instead of "(Your Mage Armour fades.)"); both yellow, in a fight
or out of one.

## 5. Claude's additions (each needs the user's yes)

1. **"5 minutes" as 50 rounds.** Out of a fight a round passes every 6
   seconds, as with every other effect.
2. **The +25%** applies after the Intellect bonus and before the
   target's armor, as the simulator measured it.
3. **The game's text** for Mage Armour adds "-10% to hit you".

# Critical misses, misfires and monster critical hits: draft for approval

**Approved 27 November 2026 ("Approve, build it (Recommended)").** The user: "a crit
miss should cause a missed next turn and a very small chance for a
dropped weapon or a spell misfire (spell power spent but no spell
effect). monsters should get crit hit/miss with weapon drops/spell
misfires/or slight self injury (for monsters that use tooth/claw/etc)".
The user's picks so far are in `iron-torvah-notes.md`, section 7.7
("Critical hits and misses").

## 1. You

- **Critical miss** (the user's pick, "5% of misses"): when one of your
  weapon blows misses, there is a 5% chance it's a critical miss. You
  lose your next turn.
  > You swing wide and lose your footing. (You lose your next turn.)
- **Dropped weapon** (the user's pick, "Pick it up, costs a turn"): 1 in
  10 critical misses also knock your weapon from your hand. It falls at
  your feet; you fight with your fists until you "get" it, and picking it
  up uses your turn in a fight.
  > Your sturdy sword flies out of your hand and lands at your feet!
  > ("get sword" to pick it up; in a fight that uses your turn.)
- **Spell misfire** (the user's pick, "Misfire only, no lost turn"):
  each spell you cast has a **2%** chance to misfire (my number, below):
  the Power is spent and nothing happens. You keep your next turn.
  > Your Firebolt fizzles out. (The Power is spent.)
- Critical hits stay as they are (5% plus 1% per 2 Dexterity over 10;
  1.5x damage).

How often, roughly: in an even fight you hit about 70% of the time, so
about 1 attack in 70 is a critical miss, and about 1 in 700 drops your
weapon.

## 2. Monsters

- **Critical hits** (the user's pick, "Weaker: 3%, 1.5x"): 3% of monster
  hits do half as much damage again.
  > The footpad lands a vicious blow! The footpad hits you hard.
- **Critical misses:** the same as yours, 5% of their misses; the monster
  loses its next attack.
  > The grey wolf lunges, misses and stumbles.
- **1 in 10 of those** depends on how the monster fights:
  - **With a weapon** (bandits, cultists, beastmen...): it drops it and
    loses another attack picking it up.
    > The tundra bandit's blade clatters to the ground.
  - **Tooth and claw** (animals, spiders, crawlers...): it hurts itself
    slightly, 1 to 3 Hits.
    > The cave bear overreaches and wrenches its leg.
  - **No body to hurt** (a frost wisp, the shape in the fog): only the
    lost attack.
- **Spell misfires for monsters:** no monster casts spells in the game
  yet (cult priests and bonecallers fight like the rest), so this waits
  until a monster does.

Which monsters use weapons: a new monster line in the area files,
`attacks: weapon` or `attacks: spirit`; anything without it fights tooth
and claw. My list:

| Fights with | Monsters |
|---|---|
| A weapon | Gorm, a chit thief, the gatekeeper, a footpad, a tundra bandit, a bandit, a cultist scout, a blood-cultist, a cult priest, a blood-cult raider, a cult hunter, a blood-cult bonecaller, the blood-cult warlord, beastman scouts, raiders and brutes, the beastman war-leader |
| Nothing to hurt (spirit) | a frost wisp, a shape in the fog, a cinder-wight |
| Tooth and claw | everything else: rats, hares, foxes, boars, wolves, bears, the mastodon, musk oxen, burrowers, spiders, the web-mother, grubs, crawlers, stalkers, the fungus shambler, the blind eel, walrus, elk, mammoth, rhinoceros, the tundra troll |

## 3. The numbers, measured (`node sim/crit-miss.js 4000`)

Win % against even / yellow (+3) / red (+5) monsters, 4,000 fights per
number, the same dice for every line, simulator only. "All" is everything
above.

| Class | | Level 5 | Level 15 | Level 25 | Level 40 |
|---|---|---|---|---|---|
| Warrior | as now | 100/73/23 | 97/71/33 | 99/85/63 | 100/99/96 |
| | all | 100/69/21 | 96/69/33 | 98/83/60 | 100/99/94 |
| Holy warrior | as now | 100/63/11 | 93/51/15 | 93/63/34 | 95/81/62 |
| | all | 100/60/10 | 91/48/16 | 91/57/31 | 95/77/55 |
| Priest | as now | 98/31/1 | 89/49/8 | 77/33/9 | 94/79/55 |
| | all | 97/29/1 | 88/47/8 | 75/33/10 | 94/77/53 |
| Scout | as now | 100/89/37 | 96/69/28 | 99/85/65 | 99/97/90 |
| | all | 100/89/35 | 96/69/30 | 98/85/64 | 99/97/90 |
| Rogue | as now | 95/18/0 | 79/30/4 | 90/59/27 | 98/91/79 |
| | all | 94/18/0 | 78/28/4 | 89/57/25 | 98/91/78 |
| Mage | as now | 95/39/0 | 87/40/1 | 90/49/11 | 35/10/2 |
| | all | 94/35/0 | 83/35/1 | 86/43/11 | 31/10/1 |

What this shows:
- Even fights barely change (0 to 2 points; mages up to 4). Harder fights
  lose 1 to 7 points, holy warriors and mages the most.
- Monster critical misses give back some of what monster critical hits
  take; without them, your critical misses, misfires and monster crits
  together cost up to 7 points.
- Mages lose most to misfires (2% of casts): 3 to 4 points at levels 15
  and 25. A 1% misfire would roughly halve that.
- The known balance gaps (rogues and mages, and mages at 35-40) are
  unchanged by this, and this draft doesn't try to fix them.

## 4. Claude's additions (each needs your yes)

1. **The misfire chance is 2% of casts** (you said "very small"; it's
   left to me). Every spell that costs Power can misfire, healing and
   blessings too.
2. **A weapon knocked from your hand counts as dropped**: if you leave it
   behind, it vanishes after 20 minutes like anything else you drop.
3. **Off-hand blows** can be critical misses too; a drop knocks the
   weapon that missed.
4. **The `attacks:` line** in the area files, with my list above, checked
   by the area checker (only `weapon` or `spirit` allowed), and shown in
   `design/monsters.md`.
5. **Help** ("Fighting" and the player guide) explains critical hits,
   critical misses, dropped weapons and misfires.

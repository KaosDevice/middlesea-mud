# Iron Torvah: combat numbers (Claude's draft)

**Status (25 November 2026):** the game plays with these numbers. Parts the
user approved are marked where they appear (the tuning changes the user
chose in section 13, the experience curve in 15, loot money in 16, the
skill fixes in 20, the hide chance in 21). The rest has not been formally
approved: the user paused tuning at level 40 "while we get the rest of the
world sorted" (section 14). The original note follows.

**Every number here is Claude's proposal, waiting for the user's approval.**
They are starting guesses, built on the combat rules in
`iron-torvah-notes.md` (section 5.3). Once approved, a seeded simulator will
check them by running many fights. Expect them to change after that.

Where a number needs something the user hasn't decided yet (for example how
fast stats grow), it's marked **Assumption** and only used for testing.

## 1. Targets: what a fight should feel like

These are the goals the numbers aim at. The simulator checks against them.

| Fight | Rounds to win | Hits you lose | You win |
|---|---|---|---|
| Even monster (same level) | 5–8 | 30–50% | about 95% |
| Yellow (3–4 levels above) | 7–10 | 60–80% | about 65% |
| Red (5+ above) | n/a | n/a | under 20% |
| Green (3–4 below) | 3–4 | 10–20% | almost always |
| Two even monsters at once | n/a | n/a | Dangerous (the user's choice); no number set |

At 6 seconds a round solo, an even fight lasts roughly 30–50 seconds.

## 2. Your attack and defence

- **Attack** = Dexterity + weapon skill + half your level (rounded down).
- **Defence** = Dexterity + defence skill + shield + half your level.
  Priests also add their Spirit bonus (never below 0); tuning change 5.
- **Weapon skill and defence skill:** ranks 0–20, bought from trainers.
  **Assumption** for testing: about one rank every two levels.
- **Shield:** +3 Defence (small), +5 (large). Not with two-handed weapons,
  bows or big blunderbusses.

## 3. Hit chance

- **Hit chance** = 70% + 2% for every point your Attack beats their Defence
  (or − 2% for every point it falls short).
- Never below 5%, never above 95%. Roll 1–100: at or under the chance is a hit.
- **Range:** bows and firearms get +10% at far. Two-handed firearms get −10%
  in melee. Pistols have no penalty in melee.
- **Two weapons:** the off-hand attack is a separate roll at −20%, with half
  the Strength bonus.

Example: a level 1 character with Dexterity 12 and no skill (Attack 12)
against a rat (Defence 8): 70 + 8 = 78% to hit.

## 4. Damage

- **Damage** = weapon roll + Strength bonus + skill bonus, minus the target's
  armour reduction. A hit always does at least 1.
- **Strength bonus:** (Strength − 10) ÷ 2, rounded down. Strength 6 gives −2;
  Strength 14 gives +2.
- **Skill bonus:** +1 for every 5 ranks of weapon skill.
- **Critical hit:** 5% chance, +1% for every 2 points of Dexterity over 10.
  A critical does 1.5 times the damage.
- **Opening strike from hiding** (rogues and scouts): +20% to hit and
  2 times the damage. It can also be a critical.

### Weapons (good quality, item level 1)

Damage goes up with the item's level: +1 to the low end and +2 to the high
end for every 5 item levels.

| Weapon | Hands | Damage | Notes |
|---|---|---|---|
| Dagger | One | 1–4 | Rogues get +5% critical chance with it |
| Sword, axe, mace | One | 2–6 | |
| Spear | Two | 2–8 | +5% to hit at close |
| Great axe, maul | Two | 3–10 | |
| Bow | Two | 2–6 | Every round; uses the Dexterity bonus, not Strength |
| Pistol | One | 4–10 | Every other round; no Strength bonus |
| Arquebus | Two | 6–16 | Every other round; no Strength bonus |
| Blunderbuss | Two | 5–14 | Every other round; +3 damage at close and melee |
| Unarmed | n/a | 1–2 | |

**Quality:** shoddy −1 to both ends, good ±0, mastercrafted +1, rare +2,
unique +3 (rare and unique items can also carry other bonuses).

### Armour

- Each worn piece has an armour value. Add them up for your **armour total**.
- **Armour reduction** = armour total ÷ 4, rounded down.
- A starting leather set is about 4 (reduces each hit by 1). A good plate set
  at level 40 is about 40 (reduces each hit by 10).

## 5. Your pools

These follow the rules already decided; only the speeds are new.

- **Hits** = Strength + Health + level. **Stamina** = Strength + Health +
  level. **Power** = Intellect or Spirit + level.
- **Out of a fight:** Stamina and Power come back 1 point every 4 seconds,
  Hits 1 point every 8 seconds. Three times as fast at inns and campsites.
- **In a fight:** only Stamina comes back, 1 point every 2 rounds.
- **Stat growth (the user's rule):** every 5 levels, raise two stats by 1
  each. **Assumption** for testing: the raises go to the class's main stats,
  and gear adds +1 to those stats and Health per 5 levels from level 10.

## 6. Stamina moves and spells (examples)

Enough to test with; the real class lists come later.

| Move or spell | Cost | Effect |
|---|---|---|
| Heavy blow (warrior) | 4 Stamina | Next attack +50% damage, −10% to hit |
| Shield bash (shield users) | 3 Stamina | 1–3 damage; 30% chance to stun for a round |
| Aimed shot (scout) | 3 Stamina | Next ranged attack +15% to hit |
| Firebolt (mage) | 4 Power | 3–8 + Intellect bonus, reach far, long (takes a round) |
| Spark (mage) | 2 Power | 1–4, reach far, instant |
| Mend (priest) | 4 Power | Heal 4–8 + Spirit bonus, touch (melee), long |
| Blessing (priest) | 3 Power | +10% to hit for 5 rounds, instant |
| Mage Armour (mage) | 5 Power | Armour reduction +3, plus 1 per 5 levels, for 10 rounds; instant |
| Divine Inspiration (priest) | 5 Power | One extra melee attack each round for 5 rounds; instant, and doesn't use your round |

Mage Armour and Divine Inspiration are the user's ideas (tuning change 2);
the numbers are Claude's. Casting Mage Armour uses your round; casting Divine
Inspiration doesn't (tuning change 4). Mage Armour and Blessing can be cast
before a fight.

Intellect and Spirit bonuses work like the Strength bonus.

**Spells grow with level** (tuning change 1, chosen by the user after the
first simulator run): +1 to the low end and +2 to the high end of a spell's
damage or healing for every 5 levels of the caster, the same as weapons do
with item level. Power costs stay the same. At level 40, Firebolt is 11–24
and Mend 12–24, before the Intellect or Spirit bonus.

**Spoiled spells:** if you're hit while casting a long spell, the chance it's
spoiled is 50% − 3% for every point of Will over 10 (never below 10%).
+10% if a mage is carrying a shield. The Power is spent either way.

## 7. Will

- **Will roll chance** = 50% + 3% for every point of Will over 10 (or − 3%
  for every point under). Never below 5% or above 95%.
- **Big blow:** a hit taking a third or more of your maximum Hits. Fail the
  roll and you're stunned: you lose your next round.
- **At 0 Hits:** roll Will at −10%. Pass and you stay up at 0 Hits until the
  next hit that lands. Once per fight.

## 8. Range bands

- Fights start at far, except: ambushes and monsters that attack on sight
  start at close; a successful opening strike starts at melee; tunnels and
  small rooms start at close (no far).
- Everyone moves one band a round; fast monsters (wolves, beastmen) move two.
- A melee fighter whose target isn't in melee moves in instead of attacking.
- Moving away uses your round.

## 9. Fleeing

- **Flee chance** = 60% + 3% for every point of Dexterity over 10, − 15% for
  every monster in melee with you, + 20% if nothing is in melee with you.
  Never below 5% or above 95%. (The base was 50% until 29 November 2026;
  the user: "fleeing needs to be a little easier", then picked "A: base
  60%" from `sim/flee.js`.)
- **Failure** uses your round.
- **Followers:** monsters marked as hunters (wolves, beastmen) follow you 50%
  of the time.

## 10. Morale (firearms)

- Monsters marked **gun-shy** roll morale whenever a firearm hits them:
  30% chance to run, 60% if the shot took a third of their Hits.
- A monster that runs leaves the room for 3 rounds, then may come back
  (50%).
- Draft list of gun-shy monsters: wolves, bears, mastodons and most animals.
  Not beastmen, cultists or demons. (Needs your yes.)

## 11. Monsters

### By level (an ordinary monster)

| Level | Hits | Damage | Attack | Defence | Armour reduction |
|---|---|---|---|---|---|
| 1 | 20 | 1–4 | 9 | 8 | 0 |
| 5 | 36 | 3–7 | 13 | 12 | 1 |
| 10 | 56 | 6–11 | 18 | 17 | 2 |
| 20 | 96 | 11–19 | 28 | 27 | 4 |
| 40 | 176 | 21–34 | 48 | 47 | 8 |

Formulas (rounded down): Hits = 16 + 4 × level. Damage = (level ÷ 2 + 1) to
(level × 3 ÷ 4 + 4). Attack = 8 + level. Defence = 7 + level.

**Hand check, level 1 only:** a character with Strength 12, Health 10,
Dexterity 12, a sword and leather (23 Hits) against an ordinary level 1
monster hits 78% of the time for about 5, so wins in about 5 rounds, and
loses about 5 Hits (about 21%). That's easier than the target in section 1,
so level 1 may need tougher monsters or no armour at the start. **Levels 5 to
40 are not checked**; they rest on the stat-growth assumption and are
exactly what the simulator is for. Claude's rough sum for level 40 suggests
even fights there may be too deadly.

**Kinds:** a weak critter has half the Hits; a tough monster (deep in the
mines) has double the Hits and +25% damage; a named monster has triple the
Hits, +50% damage and a special move.

### Examples

| Monster | Level | Kind | Starts fights | Notes |
|---|---|---|---|---|
| Practice dummy | 1 | n/a | Never | Never hits back |
| Mine rat | 1 | Weak | Waits | |
| Tundra wolf | 3 | Ordinary | Waits | Fast, hunter, gun-shy |
| Bandit | 4 | Ordinary | On sight | Some carry pistols |
| Beastman raider | 6 | Ordinary | On sight | Fast, hunter |
| Brown bear | 8 | Tough | Waits | Gun-shy |
| Cultist zealot | 8 | Ordinary | On sight | Casts spells from far |

## 12. Experience and resets

- **Base experience** for a kill = 10 × the monster's level (× 2 for tough,
  × 5 for named).
- **Level difference** (colour of the name):

| Colour | Monster's level | Experience |
|---|---|---|
| Grey | 5 or more below you | 5% |
| Green | 3–4 below | 50% |
| White | within 2 | 100% |
| Yellow | 3–4 above | 130% |
| Red | 5 or more above | 160% |

  (Your notes name grey, green, yellow and red; white is Claude's addition
  for monsters near your level.)
- **After dying:** experience earned is halved for 30 minutes. (The notes say
  "reduced"; half is the proposal.)
- **"Consider" messages:** grey "not worth your time", green "an easy kill",
  white "a fair fight", yellow "a hard fight", red "you would be mad to try".
- **Corpses** rot after 5 minutes. **Areas** refill every 10 minutes;
  named and rare monsters every 60 minutes.

Experience needed per level is part of growth, not combat; it will be
drafted separately.

## 13. Tuning log

Simulator: `sim/run.js`, 2,000 fights per matchup, seed 12345.

| Change | Mage, even fight (win %) | Priest, even fight (win %) |
|---|---|---|
| First draft | L1 99, L10 26, L20 5, L40 0 | L1 100, L10 70, L20 40, L40 19 |
| 1. Spells grow with level | L1 99, L10 75, L20 60, L40 30 | L1 100, L10 79, L20 59, L40 50 |

| 2. Mage Armour, Divine Inspiration (cast in the fight) | L1 97, L5 73, L10 81, L20 88, L40 58 | L1 100, L5 86, L10 88, L20 72, L40 64 |
| 2, with Mage Armour cast before the fight | L1 100, L5 98, L10 96, L20 95, L40 75 | (same as above) |

After changes 1 and 2, other classes were unchanged, line for line.

From here on, runs use Mage Armour cast before the fight.

**Change 3 (the user's):** stat raises are two +1s every 5 levels (replacing
Claude's +1 per level), Mage Armour +1, Divine Inspiration 5 rounds.
Even-fight wins:

| Class | L1 | L5 | L10 | L20 | L40 |
|---|---|---|---|---|---|
| Warrior | 100 | 100 | 100 | 100 | 100 |
| Warrior with an arquebus* | 98 | 74 | 49 | 24 | 28 |
| Rogue | 100 | 95 | 93 | 92 | 98 |
| Scout | 100 | 100 | 100 | 96 | 97 |
| Mage | 100 | 95 | 94 | 82 | 47 |
| Priest | 100 | 84 | 73 | 49 | 36 |

- The slower stat growth fixed most of "fighters too strong": warriors now
  lose 26–38% of their Hits in even fights from level 5 on (goal 30–50%),
  and no longer beat red monsters at level 40.
- Mage Armour +1 helped mages a little (L20 73 → 82, L40 40 → 47).
  Divine Inspiration at 5 rounds changed priests by under 2 points.
\* Not a class. Earlier logs called this test build a "gunner", which was
Claude's label and was never approved. It is a warrior carrying an
arquebus instead of a sword and shield, used to test firearms.

- Casters and the warrior with an arquebus now fall behind from level 10–20 on. Two monsters
  at once beat every class except the warrior from level 10 on.

**Diagnosis: why priests are slow** (`node sim/diagnose.js priest warrior`,
even fights):
- Priests hit often (80–84%, thanks to Blessing) but only attack in 28–53%
  of rounds. The rest go on Blessing (15%), Divine Inspiration (10–13%),
  Mend (13–37%) and moving in.
- Their damage per hit is about half a warrior's (L5: 4.6 against 10.2).
  The warrior's Heavy blow (+50%) and higher Strength make the difference;
  priests have no Stamina move.
- From level 20, they fall into a healing spiral. The test priest never
  raises Dexterity, so its Defence falls behind: at level 40 it takes 11
  damage a round against a warrior's 3.5, and spends 37% of its rounds on
  Mend.
- Part of that is Claude's test build, not the rules. A priest that puts
  raises into Dexterity wins 69–74% at level 40 instead of 33%, but fights
  still take about 18 rounds.

Options measured (current test priest; win %, then rounds per win):

| Option | L5 | L10 | L20 | L40 |
|---|---|---|---|---|
| As is | 84%, 11.9 | 75%, 12.6 | 49%, 15.6 | 33%, 18.3 |
| Blessing cast before the fight | 92%, 10.2 | 82%, 10.8 | 56%, 14.1 | 42%, 15.6 |
| Divine Inspiration doesn't use the round | 92%, 9.6 | 84%, 9.9 | 65%, 11.8 | 54%, 12.9 |
| Both | 96%, 7.6 | 92%, 7.7 | 74%, 10.0 | 63%, 10.7 |

**Change 4 (approved by the user: "Yes, both"):** priests cast Blessing
before the fight, and Divine Inspiration no longer uses the round. In the
full run, only priest results changed. Priest even fights now: L1 100%,
L5 96%, L10 91%, L20 75%, L40 63%, in 4.5–10.8 rounds. Still short at
levels 20 and 40 (falling Defence, see the diagnosis above), and priests
lose most fights against two monsters from level 5 on.

**Diagnosis: two-monster fights**
- **Claude's goals contradict each other.** Against two monsters you must
  deal twice the damage, so the fight lasts about twice as long, and for
  the first half you take double damage. That's roughly three times the
  Hits lost in a one-monster fight. A class that loses 35% of its Hits to
  one even monster loses about 105% against two. The goals in section 1
  (lose 30–50% to one, but still win about 60% against two) can't both be
  met.
- The results match this: every class and level that loses more than
  about 35% to one even monster wins under half its fights against two.
  Warriors lose the least (26–38%) and do best (43–98%).
- **Mages also run out of Power.** At level 5 a mage has 21 Power, enough
  for about five Firebolts, which is about 45 damage against the 72 needed
  for two monsters. After that it's down to its staff.
- **Rogues:** in two-monster fights they hold up only at level 1 and 40
  (53% and 40% wins); at levels 5–20 they win 6–11%.

Options measured (two even monsters, win %; seeded, 2,000 each):

| Version | Warrior | Rogue | Scout | Mage | Priest | Warrior with arquebus |
|---|---|---|---|---|---|---|
| Two ordinary monsters (now) | 44–99 | 6–53 | 10–100 | 0–21 | 1–98 | 0–48 |
| "Pack" monsters, 60% Hits | 88–100 | 56–97 | 69–100 | 1–94 | 22–100 | 1–80 |
| "Pack" monsters, 50% Hits and −1 damage | 96–100 | 83–100 | 90–100 | 13–99 | 40–100 | 6–90 |

(Ranges run across levels 1–40; the lowest numbers are mostly at level 40.)

**Priest Defence options** (even fights, win %, seeded, 2,000 each):

| Option | L5 | L10 | L20 | L40 |
|---|---|---|---|---|
| As is (test priest raises Spirit, Health, Strength) | 95 | 91 | 75 | 64 |
| Test build only: raises Spirit, Dexterity, Health (no rule change) | 96 | 88 | 82 | 84 |
| Rule: Spirit bonus added to Defence | 97 | 95 | 88 | 90 |
| Rule: priests may carry a large shield (+5) | 97 | 93 | 80 | 74 |
| Rule: priest armour as heavy as a warrior's | 100 | 97 | 89 | 81 |
| Build change plus Spirit bonus to Defence | 97 | 92 | 92 | 98 |

Fights stay at 7–12 rounds in every option; Hits lost stay at 26–39%.

**Firearms: left alone (the user's decision).** In the user's words, they
should be "a trap for lazy uncreative players". The warrior-with-arquebus
results are intended, and the simulator no longer marks that build against
the goals.

**Change 5 (the user chose "Build + Spirit bonus"):** priests add their
Spirit bonus to Defence, and the test priest now raises Spirit, Dexterity
and Health. In the full run, only priest results changed. Even fights: L1
100%, L5 97%, L10 93%, L20 92%, L40 98%, in 4.5–10.5 rounds.
Watch: at level 40 priests now win 90% against yellow monsters (goal about
65%), 78% against red (goal under 20%) and 70% against two at once, so
they may be too strong at the top end.

**Decision (the user): "Dangerous, keep it."** Two even monsters at once
stay dangerous; no pack monsters. Claude's old goal for this row (about 60%
wins) is dropped from section 1 and from the simulator's marks.

Notes on change 2:
- Cast during the fight, Mage Armour's 5 Power hurts low-level mages: at
  level 1 it costs about two Firebolts out of about 16 Power, so yellow
  fights drop from 35% wins to 3%. Cast before the fight (with Power then
  refilled), the mage meets the even-fight goal from level 5 to 20.
- Still weak: mages against two monsters at once (0–19% wins) and at
  level 40; priests are still slow (12–16 rounds for an even fight, goal
  5–8) and below 90% wins from level 5 on.

## 14. Where tuning stopped (24 November 2026)

The user paused tuning at level 40 "while we get the rest of the world
sorted", judging that things look OK up to then. Known gaps, left as they
are for now (all from the last full run, `node sim/run.js --precast`):

- **Level 40:** mages win under half their even fights; priests may be too
  strong (78% against red monsters).
- **Mages at level 20:** 82% of even fights won, losing 69% of their Hits.
- **Warriors and scouts beat tougher monsters too often:** against yellow
  monsters 75–92% (goal about 65%); against red, warriors 24–71% and scouts
  36–58% (goal under 20%).
- **Rogues** lose 55–57% of their Hits in even fights at levels 5–20 (goal
  30–50%) and win only 18–19% against yellow monsters at levels 1–5.
- **Not tested at all:** holy warriors, gun-shy morale, fleeing, fast
  monsters, the opening strike from hiding, and ambush starts.

## 15. Experience per level (approved by the user: "Approve the curve")

Measured with `node sim/xp-curve.js`: each test class's average even fight
at each level, plus the time to heal the Hits lost (1 Hit every 8 seconds),
plus 30 seconds to find the next monster. Kills only: no quests, inns,
travel or deaths.

Draft: experience to the next level = 10 x level x kills, where kills is
2, 3, 4 and 5 for levels 1-4, then 5 + 2 x level.

| Level | XP needed | Even kills | This level | Total so far |
|---|---|---|---|---|
| 1 | 20 | 2 | 3 min | 3 min |
| 2 | 60 | 3 | 6 min | 8 min |
| 3 | 120 | 4 | 9 min | 17 min |
| 4 | 200 | 5 | 13 min | 30 min |
| 5 | 750 | 15 | 34 min | 1.1 h |
| 10 | 2,500 | 25 | 1.2 h | 6.6 h |
| 20 | 9,000 | 45 | 3.3 h | 32 h |
| 30 | 19,500 | 65 | 5.8 h | 83 h |
| 39 | 32,370 | 83 | 9.7 h | 152 h to level 40 |

For comparison, the placeholder (100 x level squared) took 3.7 hours to
level 5 and 692 hours to level 40; a first draft took an hour to level 5.

## 16. Loot money (approved by the user: "Approve it")

Coins a monster carries: level to 3 x level copper bits (2 x level on
average); x0.5 weak, x2 tough, x5 named; animals carry none. Items drop by
the chances in each monster's "loot:" line (proving ground: wolf pelt
50%; bandit dagger 15% and leather cap 10%; beastman hand axe 10%).

Measured with `node sim/loot-money.js` (even, ordinary monsters that all
carry coins; no quests, selling, travel or deaths):

| Level | Coins per kill | Kills per hour | Coins per hour | Time to afford: sword (8 moons) | mail shirt (2 towers) | arquebus (8 towers) |
|---|---|---|---|---|---|---|
| 1 | 2 bits | 41 | 8 moons | 59 min | 2.4 h | 9.8 h |
| 5 | 1 moon | 26 | 2 towers 6 moons | 18 min | 45 min | 3.0 h |
| 10 | 2 moons | 20 | 4 towers | 12 min | 30 min | 2.0 h |
| 20 | 4 moons | 14 | 5 towers 4 moons | 9 min | 22 min | 1.5 h |
| 40 | 8 moons | 10 | 8 towers 2 moons | 6 min | 15 min | 58 min |

Notes:
- Real takings are lower: animals carry no coins.
- Shot and powder costs 5 bits a shot. An arquebus fires every other
  round, about 3 to 4 shots per kill, so 15 to 20 bits of shot per kill
  against about 10 bits of coins at level 5: guns cost more than kills pay
  until about level 10, in keeping with firearms being "a trap for lazy
  uncreative players".
- Prices here are for level 1 gear; better gear (higher item level and
  quality) would need higher prices, set item by item.

## 17. What the simulator would check

(Since built: `sim/run.js` and the other tools in `sim/`. The Haiku
playtesting agents have not been used yet.)

Once you approve these, and only after you say yes to building it:
a small command-line tool that fights a test character against each monster
type thousands of times with a fixed seed, at levels 1, 5, 10, 20 and 40, and
reports rounds, Hits lost and win rate against the targets in section 1.
Up to 5 Haiku agents could then each play a different class against the same
monsters and report what feels wrong.

## 18. The full skill lists, measured (25 November 2026)

Build step 7, part 2, half B. `node sim/run.js --precast --skills` runs
every class with its approved skills (`design/classes-draft.md`), priests
and holy warriors once per god, at levels 5, 15, 25, 35 and 40 (2000
fights a line, seed 12345; fingerprint `d40723d717a5`). The tuned run
without `--skills` is unchanged (`77a0b5d6b593`). The test characters'
tactics are Claude's (listed at the top of `sim/fight-skills.js`); the
numbers measure that way of playing.

Win % against even / yellow / red monsters (goals: about 95 / about 65 /
under 20):

| Class | Level 15 | Level 25 | Level 40 |
|---|---|---|---|
| Warrior | 97 / 73 / 35 | 99 / 84 / 61 | 100 / 99 / 95 |
| Rogue | 93 / 62 / 17 | 100 / 99 / 95 | 100 / 100 / 100 |
| Scout | 96 / 70 / 29 | 100 / 100 / 98 | 100 / 100 / 100 |
| Mage | 87 / 40 / 2 | 89 / 47 / 12 | 34 / 11 / 2 |
| Priest (Ilomadar) | 90 / 49 / 8 | 78 / 32 / 8 | 94 / 79 / 58 |
| Priest (Krakatal) | 87 / 43 / 9 | 68 / 21 / 4 | 89 / 68 / 38 |
| Priest (Praxas) | 92 / 52 / 9 | 85 / 46 / 15 | 97 / 86 / 65 |
| Holy warrior (Ilomadar) | 86 / 42 / 12 | 84 / 41 / 17 | 70 / 40 / 20 |
| Holy warrior (Krakatal) | 73 / 22 / 5 | 77 / 33 / 11 | 72 / 42 / 23 |
| Holy warrior (Praxas) | 88 / 42 / 10 | 87 / 45 / 19 | 82 / 54 / 31 |

What it shows, before any changes:
- **Rogues (Evade + Dirty trick, from 25) and scouts (Quick shot, from 25;
  Mark prey, 35) are far too strong:** they win nearly every fight, even
  against red monsters. Evade and Dirty trick are free and stack to -35%
  on the monster's hit chance; Quick shot doubles a scout's damage.
- **Holy warriors are too weak from level 15** (73-88% of even fights).
- **Mages stay weak** (the known gap from section 14); the new spells
  don't fix it.
- **Priests** lose a little to the time spent on their god's gift and
  Smite; Krakatal's Kindle is the weakest gift.
- Warriors look much as in the tuned run (strong against tougher monsters
  at high levels, the known gap).
- Two found in the tactics, not the skills, and fixed before these
  numbers: Shield bash every third round cost warriors more than it gave
  (now once per fight), and the mage re-cast Frost grip on a foe it was
  holding at a distance (now once per foe).

Nothing here has been changed in the approved numbers; tuning is the
user's call.

## 19. Fixes tried in the simulator (25 November 2026)

The user asked Claude to try fixes, simulator only. `node sim/tune-skills.js`
(2000 fights per number, seed 12345, the same dice for every line). Win %
against even / yellow / red (goals about 95 / about 65 / under 20). With
every switch off, the skills run's fingerprint is unchanged
(`d40723d717a5`).

**Rogue**

| Fix | Level 15 | Level 25 | Level 40 |
|---|---|---|---|
| Approved draft (Evade, Dirty trick free) | 95 / 60 / 17 | 100 / 99 / 95 | 100 / 100 / 100 |
| Both take your round | 82 / 34 / 3 | 97 / 76 / 45 | 100 / 97 / 91 |
| Free, but halved (10% each) | 91 / 50 / 12 | 100 / 93 / 74 | 100 / 99 / 98 |
| Take your round and halved | 80 / 29 / 4 | 90 / 56 / 29 | 99 / 92 / 78 |

**Scout** (a scout has far more Stamina than a fight uses, so a dearer
Quick shot still fires every round)

| Fix | Level 15 | Level 25 | Level 40 |
|---|---|---|---|
| Approved draft (Quick shot 5 Stamina) | 97 / 68 / 30 | 100 / 100 / 98 | 100 / 100 / 100 |
| 8 Stamina | same | 100 / 100 / 96 | 100 / 100 / 100 |
| Second arrow -20% to hit | same | 100 / 99 / 95 | 100 / 100 / 100 |
| 12 Stamina | same | 100 / 98 / 86 | 100 / 100 / 100 |
| Once per fight | same | 98 / 86 / 62 | 99 / 97 / 91 |
| Replaces Aimed shot, both -20% | same | 100 / 99 / 95 | 100 / 100 / 100 |
| No Quick shot at all (comparison) | same | 96 / 76 / 51 | 99 / 94 / 84 |

**Holy warrior (Praxas)**

| Fix | Level 15 | Level 25 | Level 40 |
|---|---|---|---|
| Approved draft | 88 / 41 / 10 | 84 / 44 / 19 | 83 / 55 / 31 |
| Stronger test build (a player's choice of stats) | 93 / 52 / 16 | 88 / 49 / 23 | 86 / 64 / 39 |
| Spirit bonus to Defence, like priests | 92 / 52 / 17 | 92 / 61 / 34 | 95 / 81 / 62 |
| Full Power (Spirit + level) | 88 / 41 / 10 | 84 / 43 / 17 | 79 / 50 / 26 |
| Stronger build + Spirit to Defence | 94 / 57 / 20 | 93 / 63 / 35 | 97 / 83 / 67 |

**Kindle (Krakatal)**

| Fix | Level 15 | Level 25 | Level 40 |
|---|---|---|---|
| Holy warrior, approved (Kindle takes your round) | 74 / 24 / 6 | 77 / 32 / 11 | 72 / 44 / 22 |
| Holy warrior, Kindle doesn't use your round | 88 / 47 / 16 | 85 / 47 / 21 | 75 / 44 / 23 |
| Priest, approved | 86 / 44 / 8 | 69 / 21 / 4 | 90 / 70 / 38 |
| Priest, Kindle doesn't use your round | 94 / 63 / 22 | 76 / 31 / 9 | 93 / 76 / 52 |

What these suggest (Claude's reading, for the user to decide):
- **Rogue:** "take your round and halved" brings rogues back to about
  where the tuned run had them before the new skills (that run: 98 / 92 /
  79 at level 40).
- **Scout:** only "once per fight" really works; scouts were already over
  the goals at high levels before Quick shot (the known gap).
- **Holy warrior:** "Spirit bonus to Defence" is the one rule change that
  helps; giving them more Power makes them slightly worse (more turns on
  prayers).
- **Kindle:** not using your round helps both priests and holy warriors.
- Not tried: mages (the known gap from section 14).

## 20. The four fixes, applied (25 November 2026)

The user: "Yes, apply them". Built into the game and made the
simulator's defaults: Evade and Dirty trick take your round and are 10%
each; Quick shot once per fight; holy warriors add their Spirit bonus to
Defence; Kindle doesn't use your round. `node sim/run.js --precast
--skills` now gives fingerprint `c7e9389a5421` (deliberately changed from
`d40723d717a5`); the tuned run is still `77a0b5d6b593`.

**Later, the mage fix (28 November 2026, `design/archive/mage-fix-draft.md`):**
Mage Armour lasts 50 rounds and makes monsters 10% less likely to hit
you; mage spells +25%; Thunderclap twice that again. The skills run's
fingerprint is now `f19072e1237b` (deliberately changed from
`c7e9389a5421`); the tuned run is still `77a0b5d6b593`.

Win % against even / yellow / red after the fixes:

| Class | Level 15 | Level 25 | Level 40 |
|---|---|---|---|
| Rogue | 80 / 30 / 3 | 91 / 58 / 27 | 98 / 92 / 79 |
| Scout | 96 / 70 / 29 | 98 / 86 / 66 | 100 / 97 / 92 |
| Holy warrior (Ilomadar) | 91 / 53 / 18 | 91 / 59 / 32 | 91 / 70 / 50 |
| Holy warrior (Krakatal) | 92 / 54 / 22 | 92 / 61 / 37 | 92 / 71 / 52 |
| Holy warrior (Praxas) | 94 / 50 / 16 | 94 / 61 / 33 | 95 / 82 / 61 |
| Priest (Krakatal) | 94 / 62 / 21 | 75 / 32 / 8 | 94 / 76 / 50 |

Still open (known gaps, not changed): rogues at level 15 are below the
even goal (80%), since halving their first new skill costs them there;
warriors and scouts beat tougher monsters too often at high levels (as
in the tuned run before any new skills); mages stay weak; priests dip
around level 25.

## 21. Hiding, measured (25 November 2026)

Build step 7, part 3. `node sim/hide.js`: rogues and scouts with their
full skills, fighting seen (starting at far) or from hiding (the opening
strike: +20% to hit, double damage), starting at melee or at close. Win %
against even / yellow / red (2000 fights each, seed 12345):

| | Seen | Hidden, start in melee | Hidden, start at close |
|---|---|---|---|
| Rogue, level 5 | 94 / 18 / 0 | 97 / 28 / 1 | 94 / 18 / 0 |
| Rogue, level 15 | 80 / 32 / 4 | 87 / 42 / 8 | 77 / 29 / 5 |
| Rogue, level 25 | 89 / 59 / 26 | 93 / 69 / 36 | 89 / 58 / 27 |
| Rogue, level 40 | 99 / 92 / 79 | 99 / 94 / 86 | 98 / 91 / 79 |
| Scout, level 5 | 100 / 89 / 36 | 100 / 81 / 30 | 100 / 91 / 42 |
| Scout, level 15 | 97 / 70 / 32 | 93 / 60 / 23 | 97 / 74 / 34 |
| Scout, level 25 | 98 / 86 / 62 | 97 / 80 / 53 | 99 / 88 / 69 |
| Scout, level 40 | 99 / 97 / 91 | 98 / 93 / 86 | 99 / 97 / 91 |

- A hand-weapon fighter gains from starting in melee; a bow user loses
  their range there, and gains from starting at close instead.
- Claude's draft hide chance, **40% + 3% per Dexterity point over 10 +
  your level (5% to 95%), +15% with an ancestry bonus where it applies**,
  gives the test rogue and scout 63% at level 5, 82% at 15 and 95% from
  25 on (78%, 95%, 95% with an ancestry bonus). Approved by the user on
  25 November 2026 ("Yes, build part 3"), with the opening strike starting
  in melee with a hand weapon and at close with a bow or gun.

## 22. Weapon effects, measured (draft, 25 November 2026)

For the gear step (notes, "The gear step"): rare and unique weapons from
item level 15 may carry an effect, and such weapons should be "a bit
rare" (the user). Claude's draft numbers, **approved by the user on 25
November 2026 ("Approve these numbers")**:

- **Extra element damage** on every hit: 1 to (2 + item level / 10)
  (1-3 at 15, 1-4 at 25, 1-5 at 35, 1-6 at 40). Armour doesn't reduce it.
  Doubled against a monster weak to the element, none against one that
  resists it.
- **A special on 10% of hits:** fire burns 3 rounds (the extra damage
  again each round); frost chills (-20% to hit you) for 3 rounds;
  lightning stuns (the target loses its next attack).

Measured with `node sim/effects.js` (1,000 fights per class build and
line; full skill lists; buffs cast first; average win % over the 10
builds, lowest build in brackets):

| Level, fight | Good weapon | Rare | Rare + fire | Rare + frost | Rare + lightning | Fire, weak foe | Fire, resisting foe |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 15, even | 91 (82) | 95 (88) | 98 (95) | 98 (96) | 98 (95) | 99 (97) | 96 (90) |
| 15, hard (+3) | 53 (29) | 69 (50) | 78 (65) | 80 (65) | 80 (66) | 85 (75) | 69 (50) |
| 25, even | 89 (75) | 92 (83) | 94 (88) | 94 (87) | 94 (86) | 95 (88) | 92 (79) |
| 25, hard (+3) | 57 (31) | 65 (41) | 70 (49) | 71 (48) | 71 (50) | 74 (50) | 64 (41) |
| 35, even | 87 (44) | 88 (48) | 90 (58) | 91 (61) | 91 (61) | 93 (68) | 89 (52) |
| 35, hard (+3) | 65 (12) | 69 (13) | 74 (21) | 75 (24) | 75 (22) | 77 (27) | 68 (12) |

About 0.3 to 0.5 specials per fight. The three elements come out about
even. An effect adds roughly 3 to 9 points of win rate on top of a rare
weapon (more at level 15, less at 35); a weak foe adds 2 to 7 more. The
simulator's effects are an option that is off unless asked for, so both
approved fingerprints are unchanged.

## 23. Gear against the tuning, measured (draft, 25 November 2026)

For the gear list (gear step, half B). `node sim/gear.js` (600 fights per
class build and line; full skill lists; buffs cast first; average win %
over the 10 builds, lowest build in brackets). "Shop, no bonuses" is a
character in the tier's good-quality shop gear only (weapon and armour as
the tuning assumes, but no stat bonuses, since good items are plain);
"half bonuses" adds jewellery worth +1 main stats and Health per 10
levels (half the tuning's assumption).

| Level | Tuned: even / hard | Shop, no bonuses | Shop + half bonuses |
| --- | --- | --- | --- |
| 15 | 91 (80) / 53 (29) | 75 (46) / 28 (5) | 86 (75) / 39 (20) |
| 20 | 95 (92) / 72 (63) | 75 (59) / 37 (17) | 89 (83) / 59 (41) |
| 25 | 90 (77) / 56 (31) | 57 (23) / 21 (4) | 75 (48) / 37 (12) |
| 30 | 91 (82) / 69 (49) | 57 (32) / 26 (9) | 80 (60) / 51 (23) |
| 35 | 86 (44) / 64 (9) | 47 (7) / 20 (1) | 71 (18) / 42 (4) |
| 40 | 90 (36) / 76 (10) | 53 (7) / 27 (1) | 80 (21) / 59 (4) |

Four levels behind (levels 19 to 39 still in the previous tier's gear)
costs a further 10 to 25 points on top. The stat bonuses the tuning
assumes (+1 main stats and Health per 5 levels from level 10; +7 each by
level 40) matter more than anything else in the gear: without them even
fights at level 25+ drop to about half won.

## 24. Balancing restarted: today's baseline (30 November 2026)

The user: "let's do the combat balancing and testing". Both fingerprints
match (`77a0b5d6b593`, `f19072e1237b`). `node sim/run.js --precast
--skills`, 2000 fights a line, seed 12345. Win % green / even / yellow /
red (goals almost always / about 95 / about 65 / under 20):

| Class | Level 5 | Level 15 | Level 25 | Level 35 | Level 40 |
|---|---|---|---|---|---|
| Warrior | 100/100/71/22 | 100/97/73/35 | 100/99/84/61 | 100/100/96/84 | 100/100/99/95 |
| Rogue | 100/94/19/0 | 99/80/30/3 | 99/91/58/27 | 100/95/82/58 | 100/98/92/79 |
| Scout | 100/100/90/35 | 100/96/70/29 | 100/98/86/66 | 100/99/94/83 | 100/100/97/92 |
| Mage | 100/100/79/21 | 100/100/92/52 | 100/100/94/74 | 100/92/71/40 | 100/90/68/42 |
| Priest (Ilomadar) | 100/98/32/1 | 100/90/49/8 | 96/78/32/8 | 99/87/59/31 | 100/94/79/58 |
| Priest (Krakatal) | 100/100/64/12 | 100/94/62/21 | 97/75/32/8 | 98/87/61/30 | 100/94/76/50 |
| Priest (Praxas) | 100/98/35/1 | 100/92/52/9 | 98/85/46/15 | 99/92/71/39 | 100/97/86/65 |
| Holy warrior (Ilomadar) | 100/100/54/9 | 100/91/53/18 | 99/91/59/32 | 97/83/51/27 | 99/91/70/50 |
| Holy warrior (Krakatal) | 100/100/68/21 | 100/92/54/22 | 99/92/61/37 | 98/84/53/27 | 99/92/71/52 |
| Holy warrior (Praxas) | 100/100/61/12 | 100/94/50/16 | 100/94/61/33 | 99/91/68/39 | 100/95/82/61 |

Even fights, % Hits lost / rounds (goals 30-50 / 5-8):

| Class | Level 5 | Level 15 | Level 25 | Level 35 | Level 40 |
|---|---|---|---|---|---|
| Warrior | 29/7.9 | 49/8.9 | 43/8.7 | 34/8.3 | 27/7.8 |
| Rogue | 57/8.8 | 68/9.9 | 55/10.2 | 44/9.0 | 36/8.7 |
| Scout | 21/5.3 | 51/7.7 | 42/7.4 | 35/7.0 | 31/7.0 |
| Mage | 10/4.5 | 21/6.7 | 37/7.6 | 44/9.3 | 50/10.2 |
| Priest (Ilomadar) | 32/7.1 | 35/10.2 | 49/15.1 | 41/15.2 | 34/15.0 |
| Priest (Krakatal) | 23/4.9 | 33/7.7 | 55/13.9 | 47/13.9 | 39/14.7 |
| Priest (Praxas) | 30/9.0 | 36/11.0 | 46/13.4 | 37/14.3 | 30/14.2 |
| Holy warrior (Ilomadar) | 35/8.3 | 61/10.3 | 40/12.1 | 44/15.0 | 40/14.2 |
| Holy warrior (Krakatal) | 28/7.0 | 53/9.0 | 44/10.9 | 52/13.2 | 44/12.8 |
| Holy warrior (Praxas) | 26/9.3 | 51/10.8 | 40/12.8 | 40/13.8 | 36/13.2 |

What stands out (Claude's reading):
- From level 25 nearly every class beats red monsters far too often
  (warriors 95% and scouts 92% at 40).
- Since the mage fix, mages are strong at levels 15-25 (52-74% against
  red), then fall back at 35-40.
- Rogues are weak at 5-15 (19-30% against yellow; 80% even at 15).
- Priests dip at level 25 (75-85% even), and priests' and holy warriors'
  fights run 12-15 rounds from level 25 (goal 5-8).
- These test characters carry the tuning's assumed gear bonuses (+1 main
  stats and Health per 5 levels from level 10). Section 23 found plain
  shop gear much weaker, so the high-level gap may partly be that
  assumption.

**Asked 30 November 2026; the user picked:**
1. Which kind of character to balance for: "Measure both first".
2. Which gap this chat works on first: "High-level runaway".

**Both gear kinds measured** (`node sim/gear-classes.js`, 2000 fights a
line, seed 12345). Win % against red monsters, tuned / shop gear plus half
bonuses / six mastercrafted pieces:

| Class | Level 25 | Level 35 | Level 40 |
|---|---|---|---|
| Warrior | 62 / 38 / 69 | 85 / 51 / 88 | 96 / 80 / 92 |
| Scout | 65 / 39 / 65 | 82 / 51 / 84 | 91 / 70 / 84 |
| Rogue | 26 / 9 / 27 | 60 / 24 / 63 | 78 / 54 / 73 |
| Mage | 73 / 54 / 80 | 38 / 18 / 45 | 43 / 24 / 40 |
| Priest (Praxas) | 14 / 4 / 19 | 40 / 12 / 45 | 66 / 33 / 59 |

In shop gear plus half bonuses, even fights fall well below the goal for
priests (49-65% at level 25), holy warriors (75-87%) and rogues (70-79%
at 15-35). Six mastercrafted pieces sit close to the tuned character.

**Why the high-level gap happens:** a player's Attack and Defence grow
about 1.4 a level (half the level, a skill rank every two levels,
Dexterity raises and gear); a monster's grow 1 a level. Against a red
monster (5 levels up), a tuned warrior hits 74% and is hit 58% at level
15, but hits 92% and is hit 40% at level 40.

**Asked 30 November 2026, which fixes to try in the simulator; the user
picked:** "Level gap counts" (2%, 3% and 4% a level).

**Level gap, measured** (simulator only: `node sim/gear-classes.js 2000
12345 --gap=N`; the option is off by default, so both approved
fingerprints are unchanged). Spells always land, so the gap touches
weapon blows and monsters' attacks only. Win % yellow / red, tuned
character, gap 0 / 2 / 3 / 4 % a level:

| Class | Level 15 | Level 25 | Level 40 |
|---|---|---|---|
| Warrior | 69/32, 54/11, 45/5, 36/2 | 85/62, 72/32, 63/20, 53/10 | 99/96, 97/82, 95/69, 91/56 |
| Scout | 70/30, 60/11, 50/4, 41/2 | 87/65, 80/45, 78/32, 73/20 | 97/91, 95/82, 93/76, 92/69 |
| Rogue | 32/3, 15/0, 11/0, 5/0 | 58/26, 36/6, 27/2, 21/1 | 90/78, 81/53, 76/36, 69/22 |
| Mage | 90/51, 88/41, 86/37, 85/34 | 93/73, 90/63, 87/52, 87/45 | 70/43, 59/28, 55/20, 49/14 |
| Priest (Praxas) | 51/8, 32/1, 23/0, 15/0 | 45/14, 28/3, 20/1, 14/0 | 85/66, 70/33, 61/18, 52/10 |
| Holy warrior (Praxas) | 52/16, 32/4, 23/2, 17/0 | 62/33, 41/9, 32/3, 22/1 | 81/62, 66/27, 55/15, 44/6 |

Shop gear plus half bonuses, gap 3: warriors 35/4, 37/6, 76/39; scouts
41/3, 56/11, 76/46; priests (Praxas) 11/0, 5/0, 33/5 at levels 15, 25
and 40.

Claude's reading: the gap pulls every class down by about the same
amount, but the classes start far apart. At 4% warriors and scouts still
beat red monsters 56-69% at level 40, while priests, holy warriors and
rogues fall to 5-25% against yellow monsters at levels 15-25 (goal about
65). The bigger problem is the spread between classes: warriors and
scouts grow much faster late on than the rest.

**Asked 30 November 2026, what to do next with the high-level gap; the
user picked:** "Pause here". Nothing in the game changed. The
recommended next step, not yet agreed: measure why warriors and scouts
grow faster late on, then try class-side trims in the simulator.

## 25. Why warriors and scouts pull ahead late on (30 November 2026)

The user: "ok back to combat balancing and testing". Asked 30 November
2026; the user picked:
1. Next step: "Find why W/S pull ahead" (measurement only).
2. Which character the balance aims at: "Tuned / 6 mastercrafted" (the
   tuned test character, which six mastercrafted pieces nearly match).

**No-dice breakdown** (`node sim/class-growth.js`, against a monster 5
levels up; weapon blows only, no spells, gifts or most skills). "Race" =
rounds you'd last / rounds you need to kill it (above 1 = you're ahead):
warrior 0.75 / 1.03 / 1.25 / 1.71 at levels 15 / 25 / 35 / 40; scout
0.46 / 0.62 / 0.73 / 0.90; rogue 0.40 / 0.69 / 0.91 / 1.13; holy warrior
0.58 / 0.67 / 0.66 / 0.82. A warrior's hit chance against red goes 64% to
82% and red's against the warrior 58% to 40%; damage per landed blow
grows 2.3 times while monster Health doubles. Holy warriors (same sword,
armour and Heavy blow, no Dexterity raises) stay flat.

**Taking one source of growth away at a time** (`node
sim/growth-whatif.js 2000 12345`). Win % yellow / red, tuned character:

| Class | Change | Level 15 | Level 25 | Level 35 | Level 40 |
|---|---|---|---|---|---|
| Warrior | as is | 71/35 | 85/62 | 96/82 | 99/96 |
| Warrior | no Dex growth | 45/13 | 47/18 | 51/25 | 63/39 |
| Warrior | armour 4 + level/2 | 55/22 | 71/42 | 87/69 | 95/86 |
| Warrior | no Heavy blow | 39/7 | 59/23 | 83/51 | 94/80 |
| Warrior | weapon stays item level 15 | 71/34 | 72/41 | 84/56 | 94/79 |
| Scout | as is | 69/32 | 86/65 | 93/83 | 97/91 |
| Scout | no Dex growth | 25/3 | 18/2 | 23/4 | 25/7 |
| Scout | weapon stays item level 15 | 68/30 | 64/33 | 71/42 | 75/55 |
| Rogue | as is | 32/3 | 57/28 | 82/61 | 91/79 |
| Rogue | no Dex growth | 10/0 | 11/1 | 18/5 | 22/8 |
| Rogue | weapon stays item level 15 | 30/3 | 25/5 | 38/12 | 50/21 |
| Holy warrior | as is | 46/14 | 60/33 | 53/26 | 72/48 |
| Holy warrior | no Dex growth | 45/14 | 59/33 | 53/24 | 72/50 |
| Holy warrior | armour 4 + level/2 | 29/8 | 38/16 | 29/10 | 44/22 |
| Holy warrior | no Heavy blow | 16/2 | 37/11 | 30/8 | 50/25 |
| Holy warrior | weapon stays item level 15 | 44/11 | 47/18 | 31/8 | 45/21 |

Claude's reading: Dexterity growth carries the late lead. Each point
adds 1 to both Attack and Defence (and crits; for bows, damage too).
Without it a warrior at 40 beats red 39% instead of 96%. Armour, Heavy
blow and weapon growth each matter much less. Most of the warrior's
Dexterity at 40 comes from the tuning's gear assumption (+7, against +5
from level raises; Dexterity 23 in all). Classes that don't raise
Dexterity (holy warriors, mages) don't run away. Scouts and rogues lean
on Dexterity at every level, so simply taking its growth away would
break them.

**Asked 30 November 2026, which fixes to try in the simulator; the user
picked:** "Dex counts half above 16" (each Dexterity point above the
threshold adds half a point to Attack and Defence; tried at 14, 16 and
18). Crits and bow damage still use full Dexterity in this trial.

**Dex counts half, measured** (`node sim/gear-classes.js 2000 12345
--only=tuned --dexcap=T`; simulator only, off by default). Win % against
red monsters at levels 15 / 25 / 35 / 40, today / threshold 14 / 16 / 18:

| Class | Today | Above 14 | Above 16 | Above 18 |
|---|---|---|---|---|
| Warrior | 32/62/85/96 | 28/52/65/82 | 32/57/70/87 | 32/62/77/90 |
| Scout | 30/65/82/91 | 18/45/67/78 | 20/49/69/80 | 25/55/71/82 |
| Rogue | 3/26/60/78 | 1/6/22/39 | 2/9/28/46 | 2/13/37/53 |
| Priest (Praxas) | 8/14/40/66 | 8/12/21/37 | 8/14/27/43 | 8/14/34/51 |

Mages and holy warriors don't change (their Dexterity stays below 14).
At threshold 16 rogues win 68-76% of even fights at levels 15-25 (goal
about 95) and 20-32% against yellow; Ilomadar and Krakatal priests 75-79%
of even fights at 25.

Claude's reading: it doesn't fit alone. Warriors still beat red monsters
87% at level 40 (goal under 20), while rogues, already the weakest
early on, lose most: they start with high Dexterity, so they pass the
threshold first. The spread between warriors and holy warriors barely
narrows (87 against 50-62 at 40).

**Asked 30 November 2026, what to try next; the user picked:** "Monsters
grow faster late" (from level 20, monsters' Attack and Defence grow 1.2,
1.3 or 1.4 a level instead of 1; simulator only).

**Monsters grow faster late, measured** (`node sim/gear-classes.js 2000
12345 --only=tuned --mgrow=X`; simulator only). Level 15 doesn't change
(its red monster is level 20). Level 40, win % even / red, today / 1.2 /
1.3 / 1.4 ("today" from section 24's first table, `sim/run.js`):

| Class | Today | 1.2 | 1.3 | 1.4 |
|---|---|---|---|---|
| Warrior | 100/95 | 100/82 | 99/66 | 97/56 |
| Scout | 100/92 | 99/82 | 98/74 | 97/69 |
| Rogue | 98/79 | 93/53 | 88/35 | 82/22 |
| Mage | 90/42 | 83/28 | 77/18 | 73/14 |
| Priest (Praxas) | 97/65 | 88/33 | 81/15 | 73/10 |
| Priest (Ilomadar / Krakatal) | 94/58, 94/50 | 81/23, 80/20 | 72/11, 71/9 | 63/6, 58/4 |
| Holy warrior (Praxas) | 95/61 | 85/27 | 77/14 | 65/6 |
| Holy warrior (Ilomadar / Krakatal) | 91/50, 92/52 | 77/19, 76/19 | 66/7, 65/8 | 52/4, 54/3 |

At level 35, 1.3: holy warriors win 56-69% of even fights, priests
64-74%, mages 85%. Priests' and holy warriors' fights grow to 14-17
rounds.

Claude's reading: it brings red wins near the goal for holy warriors,
priests and mages, but their even fights fall well below the goal (about
95) before warriors and scouts come anywhere near it (66-74% against red
at 1.3). It shows the real problem is the spread between classes, not
monsters overall: warriors and scouts need a trim of their own, and
holy warriors and priests are already at the edge on even fights.

**Asked 30 November 2026, what to try next; the user picked:** "Trim
warriors and scouts" (warriors: armour 4 + 3/4 of the level, Heavy blow
+35%; scouts: the bow adds half its Dexterity bonus; each alone, then
together, with monster growth off and at 1.2; simulator only).

**Warrior and scout trims, measured** (`node sim/trim-ws.js 2000 12345`;
simulator only, the same dice for every line). Win % even / yellow / red:

| Monsters grow | Trim | Level 15 | Level 25 | Level 35 | Level 40 |
|---|---|---|---|---|---|
| 1 (as built) | warrior as is | 97/70/34 | 99/85/62 | 100/97/84 | 100/99/96 |
| 1 | warrior armour 4 + 3/4 level | 95/62/28 | 97/76/51 | 99/93/79 | 100/98/91 |
| 1 | warrior Heavy blow +35% | 95/59/23 | 97/77/47 | 99/94/75 | 100/98/92 |
| 1 | warrior both | 91/51/17 | 94/65/37 | 98/89/67 | 99/95/84 |
| 1 | scout as is | 97/68/30 | 98/86/62 | 99/94/81 | 99/97/91 |
| 1 | scout bow half Dex | 87/43/10 | 91/63/32 | 95/84/58 | 97/88/72 |
| 1.2 from 20 | warrior as is | 97/70/34 | 98/75/49 | 99/87/64 | 99/93/82 |
| 1.2 | warrior both | 91/51/17 | 91/51/27 | 95/71/43 | 96/79/60 |
| 1.2 | scout as is | 97/68/30 | 98/82/56 | 98/90/73 | 99/92/84 |
| 1.2 | scout bow half Dex | 87/43/10 | 89/56/24 | 92/70/44 | 93/75/54 |

(Armour alone and Heavy blow alone at 1.2: warrior red 28/37/57/72 and
23/35/50/74.)

Claude's reading: these trims lower the whole curve by about the same
amount at every level, but the problem is the slope (warriors and scouts
gain too fast after 15). Strong enough to matter at 40, they already
push warriors and scouts below the goals at 15 (scouts with half bow
Dex: 87% even, 43% yellow). Warriors with both trims and monsters at 1.2
still beat red 60% at 40. What's needed is something that only grows
with level; of the measured causes, that's the Dexterity from the gear
assumption (+7 by 40, +2 at 15).

**Asked 30 November 2026, what next; the user picked:** "Revisit
late-game goals" (whether "under 20% against red" at levels 35-40 is the
right goal, before tuning further).

**Asked 30 November 2026, should the late-game goals change; the user
picked:** "Same goals at every level" (keep about 95 / 65 / under 20 at
every level; tuning should fix the slope itself, even if the fix is a
gear rule).

**Correction (Claude, same day):** the question said the late lead would
keep growing to about 3 times its level-40 size by level 100. That was
wrong. Weapon skill stops at rank 20 (reached at level 40) and stat
raises stop at 25 (`server/raises.js`), so past 40 a player's Attack and
Defence grow about half a point a level against monsters' 1: under
today's rules the lead shrinks after 40. The runaway is a problem of
levels 20-40, where skill ranks, raises and gear all still grow. Told to
the user straight away.

**Asked again after the correction; the user picked:** "Same goals; try
Dex gear cap" (gear adds at most +2 Dexterity; alone, then with monsters
at 1.2, then also with the warrior trims; simulator only).

**Dex gear cap, measured** (`node sim/gear-classes.js 2000 12345
--only=tuned --dexgear=2`, then adding `--mgrow=1.2`, then `--wtrim`;
simulator only). Win % even / yellow / red at levels 15 / 25 / 35 / 40
(level 15 never changes: gear gives only +2 there):

| Class | Today (yellow / red only, section 24, same tool and seed) | Cap +2 | Cap + monsters 1.2 | Cap + 1.2 + warrior trims |
|---|---|---|---|---|
| Warrior | 25: 85/62, 40: 99/96 | 25: 97/75/51, 40: 99/93/82 | 25: 96/65/38, 40: 97/76/55 | 15: 90/50/15, 25: 83/41/16, 40: 84/51/28 |
| Scout | 25: 87/65, 40: 97/91 | 25: 95/75/46, 40: 95/82/67 | 25: 94/70/38, 40: 90/70/49 | as before |
| Rogue | 25: 58/26, 40: 90/78 | 25: 84/44/15, 40: 91/72/51 | 25: 80/30/8, 40: 79/43/20 | as before |
| Priest (Praxas) | 25: 45/14, 40: 85/66 | 25: 79/32/9, 40: 84/59/32 | 25: 74/23/4, 40: 66/29/10 | as before |
| Priest (Ilomadar / Krakatal) | even / yellow / red from `sim/run.js` (another seed): 25: 78/32/8, 75/32/8; 40: 94/79/58, 94/76/50 | 25: 65/22/4, 66/20/4; 40: 77/47/22, 77/44/20 | 40: 57/17/6, 51/17/4 | as before |
| Holy warrior (all gods) | unchanged by the cap (no Dex raises) | same | 40: 76-85 / 39-52 / 19-27 | as before |

Even fights at 40 with all three: warriors lose 64% of their Hits over
10 rounds (goal 30-50 / 5-8).

Claude's reading: the cap does what it was meant to: it flattens the
late climb without touching level 15 (warriors against red at 40: 96 to
82; scouts 91 to 67; rogues 78 to 51). But priests raise Dexterity too,
and their even fights fall to 65-79% at level 25 (goal about 95). Adding
monster growth and the warrior trims brings warriors near the red goal
(15-28%), but their even fights drop to 83-90% and priests' to 51-66% at
40. Monster growth is too hard on priests and holy warriors. What's
left after the cap: scouts still beat red 49-67% at 40; priests and holy
warriors need lifting on even fights; rogues are still weak early.

## 26. What holds priests and holy warriors back (30 November 2026)

The user: "continue combat balancing". Asked 30 November 2026, with the
Dex gear cap as the working base, what to try next; the user picked:
"Find what holds priests" (measurement only: why priests and holy
warriors fall short on even fights, then fixes aimed at the real cause).

New tool: `sim/priest-whatif.js` (part 1: where the turns go; part 2: one
lift at a time). New switches in `sim/fight-skills.js` (blessFree,
mendAt, smiteFrom, smiteMult, holyPowerMult, holyDmg) are all off by
default; both fingerprints unchanged, 512 tests pass.

**Where the turns go** (`node sim/priest-whatif.js 2000 12345 --part=1`;
even fights, Dex gear cap +2). Damage a round is weapon + spell; Power
"dry" = under 4 Power left when the fight ends:

| Class | Level | Win % | Rounds | Damage a round | Power dry % | Top turns (% of turns) |
|---|---|---|---|---|---|---|
| Priest (Praxas) | 15 | 92 | 11.0 | 7.1 + 0 | 11 | blow 59, Mend 11, Bless 9 |
| Priest (Praxas) | 25 | 77 | 13.7 | 2.9 + 5.4 | 74 | Smite 42, blow with no Power 21, blow 16 |
| Priest (Praxas) | 40 | 86 | 15.4 | 2.5 + 8.9 | 49 | Smite 54, blow 12, blow with no Power 10 |
| Priest (Krakatal) | 25 | 66 | 13.8 | 3.9 + 3.9 | 89 | Smite 33, blow with no Power 28, blow 15 |
| Priest (Ilomadar) | 25 | 68 | 15.0 | 2.8 + 4.3 | 71 | Smite 37, blow with no Power 20, blow 16 |
| Holy warrior (Krakatal) | 35 | 84 | 13.2 | 12.1 + 0 | 60 | blow 41, Bless 18, Mend 13 |
| Holy warrior (Praxas) | 40 | 95 | 13.1 | 14.4 + 0 | 15 | blow 54, Bless 18, Mend 10 |
| Warrior (for comparison) | 25 / 40 | 97 / 99 | 9.0 / 8.6 | 14.0 / 22.4 | - | blow 78 |

Hit chances are not the problem: priests hit even monsters 80-88% and
are hit 32-48%, close to the warrior. Holy warriors hit 74-76% (no
Dexterity raises).

**One lift at a time** (`--part=2`, the same dice for every line). Win %
even / yellow / red:

| Class | Lift | Level 15 | Level 25 | Level 35 | Level 40 |
|---|---|---|---|---|---|
| Priest (Ilomadar) | cap (the base) | 89/48/8 | 66/21/4 | 71/35/11 | 79/49/22 |
| | no cap (today) | 89/48/8 | 77/32/8 | 88/61/29 | 95/78/57 |
| | free Bless | 93/56/13 | 69/24/5 | 74/42/14 | 80/54/28 |
| | Mend at 1/3 | 86/42/7 | 61/18/4 | 62/30/11 | 72/41/18 |
| | Power x1.5 | 90/50/11 | 76/30/8 | 73/40/13 | 80/52/30 |
| | armour 4 + level | 95/62/13 | 78/33/9 | 80/48/17 | 89/66/36 |
| | +2 damage | 95/64/23 | 74/28/7 | 73/39/15 | 81/52/28 |
| | Smite at 15 | 78/30/4 | 66/21/4 | 71/35/11 | 79/49/22 |
| | Smite x1.5 | 89/48/8 | 86/49/22 | 86/63/33 | 91/71/53 |
| Priest (Krakatal) | cap | 95/61/22 | 66/20/5 | 69/35/13 | 76/43/18 |
| | no cap | 95/61/22 | 76/30/8 | 86/62/32 | 94/77/50 |
| | free Bless | 96/69/27 | 71/24/6 | 74/42/15 | 80/48/23 |
| | Mend at 1/3 | 94/60/22 | 61/18/3 | 65/33/11 | 67/36/16 |
| | Power x1.5 | 95/63/23 | 77/32/9 | 73/41/13 | 80/52/28 |
| | armour 4 + level | 97/72/30 | 77/31/7 | 80/46/18 | 86/58/29 |
| | +2 damage | 97/73/36 | 74/29/7 | 75/41/17 | 79/49/25 |
| | Smite at 15 | 65/18/2 | 66/20/5 | 69/35/13 | 76/43/18 |
| | Smite x1.5 | 95/61/22 | 84/43/21 | 85/61/35 | 90/69/49 |
| Priest (Praxas) | cap | 91/50/8 | 77/33/9 | 79/45/17 | 86/56/31 |
| | no cap | 91/50/8 | 86/45/16 | 92/68/40 | 97/84/66 |
| | free Bless | 94/62/13 | 82/39/12 | 83/51/21 | 90/65/37 |
| | Mend at 1/3 | 89/48/8 | 74/32/8 | 73/38/13 | 80/51/25 |
| | Power x1.5 | 91/54/12 | 85/45/17 | 83/51/22 | 88/63/41 |
| | armour 4 + level | 96/65/13 | 86/47/13 | 86/56/23 | 94/74/45 |
| | +2 damage | 97/70/27 | 83/45/16 | 83/52/21 | 89/62/35 |
| | Smite at 15 | 84/34/4 | 77/33/9 | 79/45/17 | 86/56/31 |
| | Smite x1.5 | 91/50/8 | 94/72/46 | 95/78/53 | 97/85/69 |
| Holy warrior (Ilomadar) | cap (same as no cap) | 91/51/17 | 92/58/31 | 83/55/28 | 90/73/50 |
| | free Bless | 91/51/17 | 92/58/31 | 91/69/43 | 95/82/66 |
| | Mend at 1/3 | 91/51/17 | 90/52/26 | 79/47/22 | 87/63/39 |
| | Power x1.5 | 91/51/17 | 91/58/33 | 85/57/26 | 91/72/52 |
| | +2 damage | 95/67/31 | 93/66/40 | 87/59/33 | 92/75/56 |
| Holy warrior (Krakatal) | cap (same as no cap) | 92/54/21 | 92/61/35 | 83/55/27 | 92/72/49 |
| | free Bless | 92/54/21 | 92/61/35 | 92/71/46 | 96/83/67 |
| | Mend at 1/3 | 92/54/21 | 91/58/29 | 80/46/23 | 88/65/44 |
| | Power x1.5 | 92/54/21 | 92/63/36 | 87/58/30 | 92/74/51 |
| | +2 damage | 96/65/35 | 94/68/40 | 86/60/34 | 93/76/55 |
| Holy warrior (Praxas) | cap (same as no cap) | 92/52/16 | 93/58/35 | 92/65/39 | 94/81/59 |
| | free Bless | 92/52/16 | 93/58/35 | 92/71/45 | 95/85/69 |
| | Mend at 1/3 (*) | 92/52/16 | 90/54/28 | 88/60/33 | 93/74/52 |
| | Power x1.5 | 92/52/16 | 93/62/35 | 91/67/40 | 94/81/62 |
| | +2 damage | 96/66/30 | 94/69/43 | 94/70/47 | 97/85/67 |

(*) Run by a subagent, which mistyped this one row and then gave the
corrected row, used here.

Claude's reading:
- **Priests: the drop at 25 is Smite and Power.** From level 25 the test
  priest spends a third to half of its turns on Smite, and by the end of
  an even fight 49-89% have run out of Power. With no Power there's no
  Divine Inspiration (its extra blow), so weapon damage falls from about
  7-10 a round at 15 to about 3, and there's no Mend. Fights last 14-17
  rounds against the warrior's 9. Smite earlier makes it worse; Smite
  x1.5 is the only lift that reaches the even-fight goal for Praxas
  (94-97) but it overshoots red (46-69) and still leaves Ilomadar and
  Krakatal at 84-91 even.
- Part of this may be the test priest's tactics (Claude's sim choices,
  not game rules): it Smites whenever it has 10 Power, leaving little for
  Mend and Inspiration. A real player might hold Power back.
- **Holy warriors are close.** Even fights 91-95 except a dip at 35 for
  Ilomadar and Krakatal (83-84), where Blessing arrives and takes 18% of
  their turns. Free Blessing fixes 35 (91-92) but raises red at 40 to
  66-69.
- **Red fights at 40 are above the goal for every class here** (priests
  22-31 with the cap, holy warriors 49-59), so lifting even fights will
  push red further up. Their fights are long and swingy, so even and red
  results move together.

**Asked 30 November 2026, what to try next; the user picked:**
1. Priests: "Smarter priest tactics" (change only the test priest's
   play: Smite only while enough Power is kept back for Mend and
   Inspiration; try a few reserves).
2. Holy warriors: "Leave for now" (fix priests first).

**Power kept back before Smiting, measured** (`node sim/priest-whatif.js
2000 12345 --part=3`; tactics only, the new `smiteReserve` switch, 4 as
built; the same dice for every line, and the "as built" lines match part
2's). Win % even / yellow / red, then even fights' rounds:

| Priest | Reserve | Level 15 | Level 25 | Level 35 | Level 40 |
|---|---|---|---|---|---|
| Ilomadar | 4 (as built) | 89/48/8, 10.1 | 66/21/4, 15.1 | 71/35/11, 15.7 | 79/49/22, 16.5 |
| | 13 | same | 80/32/10, 13.1 | 78/43/16, 14.7 | 84/57/30, 15.2 |
| | 25 | same | 85/40/13, 12.5 | 83/50/20, 14.2 | 87/61/40, 14.3 |
| | never Smite | same | 89/53/19, 11.3 | 88/59/30, 11.5 | 91/72/47, 11.4 |
| Krakatal | 4 (as built) | 95/61/22, 7.6 | 66/20/5, 13.8 | 69/35/13, 14.3 | 76/43/18, 15.2 |
| | 13 | same | 65/24/5, 13.8 | 80/54/22, 12.9 | 85/61/34, 13.4 |
| | 25 | same | 85/44/18, 11.2 | 82/52/22, 12.7 | 86/64/38, 13.1 |
| | never Smite | same | 93/61/30, 9.3 | 90/70/40, 10.1 | 93/78/57, 10.0 |
| Praxas | 4 (as built) | 91/50/8, 11.0 | 77/33/9, 13.8 | 79/45/17, 15.0 | 86/56/31, 15.5 |
| | 13 | same | 87/47/18, 11.9 | 87/60/25, 13.3 | 91/71/41, 13.6 |
| | 25 | same | 92/58/27, 11.2 | 89/60/29, 13.0 | 92/75/52, 12.8 |
| | never Smite | same | 91/52/20, 12.3 | 90/65/33, 12.7 | 92/76/55, 12.3 |

(Reserves 9 and 17 fall between their neighbours; full output from the
command.) With no Smite, 0-6% of even fights end with no Power, against
50-88% as built.

Claude's reading:
- **Most of the priests' dip at 25 is how the test priest plays.** A
  priest that never Smites wins 89-93% of even fights at 25-40 (as built
  66-86%), in 9-12 rounds instead of 14-17. Smite as built is a worse
  use of a turn and Power than a weapon blow with Divine Inspiration
  (5 Power for an extra blow over 5 rounds) and Mend held in reserve.
- So **Smite is a trap as built**: a player who uses it on single foes
  does worse than one who doesn't. That's a rules question (Smite's cost
  or damage), separate from the test priest's tactics.
- Even with the better play, priests are still a little under the even
  goal (88-93 against about 95), and red rises above the goal at 35-40
  (30-57 against under 20): the same long, swingy fights seen for holy
  warriors.

**Asked 30 November 2026, what next; the user picked:** "Make Smite worth
it" (Smite cheaper, 6 to 4 Power, and/or stronger, x1.25 or x1.5, with
the test priest keeping Power back for Mend and Inspiration; simulator
only).

**Smite trials, measured** (`node sim/priest-whatif.js 2000 12345
--part=4`; new `smiteCost` switch, 6 as built; the same dice for every
line; the as-built, reserve-13 and never-Smite lines match part 3). Win %
even / yellow / red at levels 25 / 35 / 40 (Smite starts at 25), Power
kept back 13 unless shown:

| Smite | Ilomadar | Krakatal | Praxas |
|---|---|---|---|
| As built (cost 6, x1, keep 4) | 66/21/4, 71/35/11, 79/49/22 | 66/20/5, 69/35/13, 76/43/18 | 77/33/9, 79/45/17, 86/56/31 |
| Cost 6, x1 | 80/32/10, 78/43/16, 84/57/30 | 65/24/5, 80/54/22, 85/61/34 | 87/47/18, 87/60/25, 91/71/41 |
| Cost 4, x1 | 80/36/11, 76/45/16, 81/57/34 | 81/41/16, 78/45/19, 82/59/34 | 89/52/21, 85/54/26, 90/69/45 |
| Cost 6, x1.25 | 85/44/17, 83/55/25, 88/67/43 | 76/35/12, 84/59/31, 90/69/47 | 92/62/32, 93/70/43, 94/79/59 |
| Cost 4, x1.25 | 87/47/21, 82/53/27, 87/67/45 | 87/47/23, 82/56/29, 88/67/46 | 94/66/38, 91/70/42, 92/77/59 |
| Cost 6, x1.5 | 88/52/28, 87/64/38, 91/75/54 | 84/46/22, 88/67/43, 91/73/57 | 95/76/50, 95/82/56, 97/86/72 |
| Cost 4, x1.5 | 89/56/30, 87/63/38, 91/73/56 | 90/57/33, 87/67/38, 92/74/55 | 97/78/56, 95/80/59, 97/86/71 |
| Never Smite | 89/53/19, 88/59/30, 91/72/47 | 93/61/30, 90/70/40, 93/78/57 | 91/52/20, 90/65/33, 92/76/55 |

Keeping only 4 Power back is worse in every line (full output from the
command). With x1.5, even fights last 8-11 rounds (as built 14-17).

Claude's reading:
- **Damage matters, cost hardly does.** Cost 4 alone barely moves
  anything; x1.5 makes Smite about as good as not casting it for
  Ilomadar and Krakatal, and better for Praxas.
- **No Smite change gets Ilomadar and Krakatal to the even goal.** Their
  best is 88-93 (never Smiting, or x1.5), so the rest of their gap isn't
  Smite. Praxas reaches 95-97 with x1.5, thanks to Rebuke.
- **Even and red move together.** Every line that lifts even fights
  lifts red ones more: Praxas with x1.5 beats red 50-72% (goal under
  20). Warriors with the cap show the same shape (25: 97/75/51). Hitting
  "about 95 even and under 20 red" at once may not be possible for
  priests without changing how much tougher a red monster is (not yet
  measured).

**Asked 30 November 2026, what next; the user picked:** "Measure even vs
red gap" (why even and red results move together for every class: how
much tougher a red monster really is, no dice, before picking a Smite
number).

**Even against red, no dice** (`node sim/class-growth.js 0`, then `3` and
`5`; tuned character, weapon blows only, Dex uncapped). "Race" = rounds
you'd last / rounds you need to kill it. Red's race as a share of
even's:

| Class | Level 15 | Level 25 | Level 35 | Level 40 |
|---|---|---|---|---|
| Warrior (race even → red) | 2.08 → 0.75 (36%) | 2.39 → 1.03 (43%) | 2.59 → 1.25 (48%) | 3.39 → 1.71 (50%) |
| Holy warrior | 1.61 → 0.58 (36%) | 1.55 → 0.67 (43%) | 1.37 → 0.66 (48%) | 1.59 → 0.82 (52%) |
| Scout | 1.17 → 0.46 (39%) | 1.28 → 0.62 (48%) | 1.32 → 0.73 (55%) | 1.56 → 0.90 (58%) |
| Rogue | 1.16 → 0.40 (34%) | 1.54 → 0.69 (45%) | 1.77 → 0.91 (51%) | 2.12 → 1.13 (53%) |

Why the red step shrinks with level:
- **Hits:** a monster has 16 + 4 x level Hits, so 5 levels up is always
  +20 Hits: +26% at level 15, +17% at 25, +11% at 40.
- **Hit chances:** 5 levels up is always +5 Attack and Defence (10% each
  way), whatever the level. Scouts and rogues already hit 95% (the cap)
  at 35-40, so red's extra Defence does nothing to them.
- Monster damage grows a little (about +1 to +2 a blow).

Claude's reading: the goals (about 95 even, under 20 red) need red to be
about three times harder than even in race terms (a share of about 35%,
as at level 15, where warriors sit near the goals: 97/70/34). By 40 red
is only about twice as hard (50-58%), so **no class can meet both goals
late on** with today's monster steps, whatever is done to the class.
This is the high-level runaway seen in sections 24-25 from another side.
Two rule ideas follow from it (not yet tried together):
- the level-gap rule from section 24 (a monster above you hits more and
  is harder to hit, N% a level), which widens the red step without
  touching even fights; it was set aside because the classes were far
  apart, but the Dex gear cap has narrowed that;
- monster Hits growing faster than 4 a level, or 5 levels up adding a
  share of Hits rather than a flat 20 (this changes even fights too).

**Asked 30 November 2026, what to try next; the user picked:** "Dex cap +
level gap" (every class with the Dex gear cap plus the level-gap rule at
2, 3 and 4% a level; simulator only).

**Dex cap + level gap, measured** (`node sim/gear-classes.js 2000 12345
--only=tuned --dexgear=2 --gap=N`; gap 0 matches the cap results above).
The gap only touches monsters above you, so green and even fights and
even fights' Hits lost and rounds don't change. Even, then yellow / red
at gap 0 / 2 / 3 / 4:

| Class | Level | Even | Yellow, gap 0 / 2 / 3 / 4 | Red, gap 0 / 2 / 3 / 4 |
|---|---|---|---|---|
| Warrior | 15 | 97 | 69 / 54 / 45 / 36 | 32 / 11 / 5 / 2 |
| | 25 | 97 | 75 / 60 / 49 / 40 | 51 / 21 / 11 / 5 |
| | 35 | 98 | 87 / 71 / 64 / 55 | 64 / 30 / 19 / 10 |
| | 40 | 99 | 93 / 84 / 79 / 72 | 82 / 55 / 38 / 26 |
| Scout | 15 | 96 | 70 / 60 / 50 / 41 | 30 / 11 / 4 / 2 |
| | 25 | 95 | 75 / 66 / 63 / 54 | 46 / 26 / 14 / 7 |
| | 35 | 95 | 80 / 75 / 71 / 64 | 59 / 37 / 24 / 14 |
| | 40 | 95 | 82 / 76 / 72 / 69 | 67 / 49 / 34 / 22 |
| Rogue | 15 | 79 | 32 / 15 / 11 / 5 | 3 / 0 / 0 / 0 |
| | 25 | 84 | 44 / 25 / 18 / 11 | 15 / 3 / 1 / 0 |
| | 35 | 88 | 61 / 43 / 32 / 24 | 36 / 10 / 4 / 1 |
| | 40 | 91 | 72 / 55 / 47 / 34 | 51 / 20 / 11 / 4 |
| Mage | 15 | 99 | 90 / 88 / 86 / 85 | 51 / 41 / 37 / 34 |
| | 25 | 100 | 93 / 90 / 87 / 87 | 73 / 63 / 52 / 45 |
| | 35 | 92 | 68 / 61 / 55 / 52 | 38 / 25 / 18 / 11 |
| | 40 | 90 | 70 / 59 / 55 / 49 | 43 / 28 / 20 / 14 |
| Priest (Ilomadar) | 15 / 25 / 35 / 40 | 90 / 65 / 70 / 77 | 46-22-34-47 → gap 3: 19 / 6 / 12 / 21 | 9-4-11-22 → gap 3: 0 / 0 / 1 / 2 |
| Priest (Krakatal) | 15 / 25 / 35 / 40 | 94 / 66 / 69 / 77 | 62-20-38-44 → gap 3: 35 / 5 / 15 / 18 | 21-4-13-20 → gap 3: 2 / 0 / 2 / 1 |
| Priest (Praxas) | 15 / 25 / 35 / 40 | 91 / 79 / 80 / 84 | 51-32-46-59 → gap 3: 23 / 13 / 22 / 31 | 8-9-16-32 → gap 3: 0 / 1 / 1 / 4 |
| Holy warrior (Ilomadar) | 15 / 25 / 35 / 40 | 92 / 91 / 84 / 92 | 51-59-53-70 → gap 3: 21 / 30 / 26 / 41 | 20-31-27-50 → gap 3: 2 / 3 / 3 / 8 |
| Holy warrior (Krakatal) | 15 / 25 / 35 / 40 | 91 / 93 / 83 / 92 | 54-61-54-73 → gap 3: 27 / 34 / 27 / 44 | 21-33-26-50 → gap 3: 3 / 4 / 2 / 9 |
| Holy warrior (Praxas) | 15 / 25 / 35 / 40 | 93 / 93 / 91 / 95 | 52-62-66-81 → gap 3: 23 / 32 / 36 / 55 | 16-33-39-62 → gap 3: 2 / 3 / 5 / 15 |

(Priest and holy warrior rows give gap 0 at the four levels, then gap 3;
gaps 2 and 4 are in the command's output. The priests here use the
as-built Smite tactics: part 3 above showed better play lifts their even
fights at 25-40 to about 89-93.)

Claude's reading:
- **The cap plus a gap of about 3% puts warriors and scouts near every
  goal at every level** (even 95-99, yellow 45-79, red 4-24), except red
  at level 40 (34-38). That's the slope problem largely solved.
- **But it leaves the other classes too weak on yellow monsters:**
  rogues 11-47, priests 5-31, holy warriors 21-55 (goal about 65). They
  also sit below the even goal (rogues 79-91, priests 65-84 as built,
  holy warriors 83-95).
- **Mages stay strong at 15-25** (yellow 86-87, red 37-52 at gap 3).
- So with the cap and a gap as the base, what's left is class by class:
  lift rogues, priests and holy warriors, and trim mages at 15-25.

**Asked 30 November 2026, the base and the first class; the user
picked:** "Dex cap + gap 3%" (gear adds at most +2 Dex, monsters above
you 3% harder a level) as the working base for class-by-class trials,
and "Rogues" first. Simulator only; nothing in the game changed.


## 27. What holds rogues back (30 November 2026)

Simulator only; nothing in the game changed. The base is the user's pick
above: the tuned test character, gear adds at most +2 Dex, level gap 3%
a level. New tool `node sim/rogue-whatif.js 2000 12345 --part=1` to `4`
(new switches in `sim/fight-skills.js`, all as built by default: both
fingerprints unchanged). Goals: about 95 even, about 65 yellow, under 20
red.

**Part 1, where the fights go** (even, then yellow; damage a round is
main hand + off hand):

| Class | Level | Win even / yellow | Rounds (even) | Hits lost in even wins | Damage a round (even) | Hit you→it / it→you (even) | Hits, armour cut |
|---|---|---|---|---|---|---|---|
| Rogue | 15 | 80 / 10 | 9.6 | 66% | 4.8 + 3.0 = 7.8 | 92 / 50 | 43, 2 |
| | 25 | 85 / 19 | 10.3 | 60% | 7.1 + 4.2 = 11.3 | 95 / 46 | 59, 4 |
| | 35 | 88 / 31 | 9.4 | 57% | 11.1 + 5.8 = 16.9 | 95 / 44 | 76, 5 |
| | 40 | 91 / 46 | 9.3 | 51% | 12.4 + 7.1 = 19.5 | 95 / 40 | 84, 6 |
| Scout | 15 | 96 / 52 | 7.7 | 51% | 10.5 | 92 / 50 | 42, 2 |
| | 40 | 95 / 72 | 8.2 | 51% | 22.7 | 95 / 40 | 83, 6 |
| Warrior | 15 | 97 / 44 | 8.9 | 48% | 9.2 | 84 / 48 | 48, 4 |
| | 40 | 100 / 77 | 8.6 | 40% | 22.4 | 92 / 40 | 90, 11 |

Rogues' turns: blows 61-79%, closing in about 10%, Dirty trick 10-12%
at 15, Evade 11-18% from 25.

**Part 2, what rogues already have but the balance runs leave out**
(the test rogue's play only, no rule change):

| Variant | L15 | L25 | L35 | L40 |
|---|---|---|---|---|
| base | 80/9/0 | 83/18/1 | 88/35/4 | 90/44/10 |
| venom (coated before the fight, as built) | 87/19/0 | 90/28/2 | 91/42/7 | 94/56/14 |
| hidden (every fight opened from hiding) | 87/19/0 | 90/29/3 | 93/47/10 | 95/58/19 |
| venom + hidden | 92/30/1 | 93/39/5 | 95/54/15 | 96/68/26 |

**Part 3, the test rogue's tactics** (no rule change):

| Variant | L15 | L25 | L35 | L40 |
|---|---|---|---|---|
| as built | 80/9/0 | 83/18/1 | 88/35/4 | 90/44/10 |
| Dirty trick never | 82/12/0 | 84/20/1 | 89/37/5 | 92/49/11 |
| Dirty trick renewed when it runs out | 70/6/0 | 76/10/0 | 82/20/1 | 88/34/4 |
| Evade never | 80/9/0 | 89/25/1 | 92/45/7 | 93/58/17 |
| Evade at half Hits | 80/9/0 | 83/18/1 | 89/36/4 | 92/46/10 |
| Evade whenever it runs out | 80/9/0 | 83/15/1 | 87/31/4 | 90/43/9 |
| no Precise strike | 80/9/0 | 83/18/1 | 85/26/2 | 88/39/7 |

**Part 4, small rule lifts, one at a time:**

| Variant | L15 | L25 | L35 | L40 |
|---|---|---|---|---|
| as built | 80/9/0 | 83/18/1 | 88/35/4 | 90/44/10 |
| Dirty trick 15% | 83/11/0 | 86/19/1 | 90/38/5 | 93/50/13 |
| Evade 15% | 80/9/0 | 86/21/1 | 92/42/6 | 93/53/13 |
| both 15% | 83/11/0 | 90/25/2 | 95/44/7 | 95/57/15 |
| neither takes your round (10%) | 91/24/0 | 99/65/17 | 99/80/36 | 100/88/52 |
| off hand adds full Strength bonus | 85/13/0 | 87/23/2 | 91/41/7 | 93/52/14 |
| off hand -10% to hit (not -20%) | 83/14/0 | 86/23/1 | 89/37/5 | 92/50/13 |
| dagger critical chance +10 (not +5) | 81/11/0 | 83/20/1 | 89/37/5 | 92/46/12 |
| +1 Hit every 2 levels | 89/17/0 | 93/30/2 | 96/49/10 | 97/67/22 |
| priests' armour (4 + 3/4 of the level) | 86/16/0 | 88/22/1 | 93/41/6 | 95/55/14 |

Claude's reading:
- **Rogues hit as often as scouts but deal less damage a round** (74%
  of a scout's at 15, 86% at 40), so their fights last 1-2 rounds
  longer, and they lose more Hits winning (51-66% against 40-51%).
- **The rogue is shown short in the balance runs:** venom and hiding,
  which rogues already have, each lift yellow by about 10 points; both
  together lift even fights to 92-96 and yellow to 30-68. How often a
  player really coats a blade or opens from hiding hasn't been played.
- **Evade as built costs more than it gives:** a round spent for 10%
  less chance to be hit. Never using it is better at every level from
  25 (yellow +7 to +14). Dirty trick once a fight about breaks even;
  using it again whenever it runs out is clearly worse.
- **No single small lift reaches the yellow goal before 40.** The
  strongest is more Hits (+1 every 2 levels: yellow +8 to +23, red 22
  at 40). Freeing both skills from taking the round overshoots badly
  (red 36-52 at 35-40).
- Level 15 stays weakest in every trial (yellow 9-30).

**Asked 30 November 2026, rogues' next step; the user picked:** "New
play base, then lifts": the test rogue coats its blade with venom and
never Evades (both play only), with hiding kept as its own column; then
the strongest rule lifts on top, alone and in pairs. Simulator only.

**Part 5, the new play base plus lifts** (`node sim/rogue-whatif.js
2000 12345 --part=5`; the base coats with venom and never Evades).
Fights started seen, then every fight opened from hiding:

| Variant | L15 | L25 | L35 | L40 | Hidden: L15 | L25 | L35 | L40 |
|---|---|---|---|---|---|---|---|---|
| as built | 80/9/0 | 83/18/1 | 88/35/4 | 90/44/10 | 87/19/0 | 90/29/3 | 93/47/10 | 95/58/19 |
| new play base | 87/19/0 | 93/35/4 | 94/53/13 | 96/64/22 | 92/30/1 | 96/46/8 | 97/66/24 | 98/78/38 |
| +1 Hit / 2 levels | 95/30/1 | 98/52/8 | 99/71/24 | 99/83/40 | 97/44/2 | 99/68/17 | 99/83/40 | 100/90/58 |
| +1 Hit / 3 levels | 94/27/0 | 97/47/7 | 98/64/19 | 99/78/34 | 95/41/2 | 98/65/14 | 99/80/33 | 100/88/52 |
| +1 Hit / 4 levels | 91/24/0 | 96/45/5 | 97/62/15 | 98/76/33 | 94/37/1 | 98/59/13 | 98/77/30 | 99/86/49 |
| priests' armour | 93/25/0 | 96/41/4 | 97/62/15 | 98/71/29 | 95/39/1 | 98/55/10 | 99/77/30 | 99/83/47 |
| off hand full Str | 91/22/1 | 94/43/6 | 95/57/18 | 97/69/30 | 94/35/1 | 97/56/12 | 98/72/31 | 98/81/45 |
| off hand -10% | 90/23/1 | 94/42/6 | 95/56/15 | 96/67/28 | 94/35/2 | 96/54/10 | 97/71/28 | 98/80/42 |
| Dirty trick 15% | 89/20/0 | 94/38/5 | 96/56/13 | 96/67/26 | 94/31/1 | 97/53/11 | 98/68/26 | 98/80/41 |
| Hit/3 + full Str | 94/34/1 | 97/57/11 | 98/72/26 | 99/83/45 | 97/46/3 | 99/70/20 | 99/85/40 | 99/90/60 |
| Hit/3 + priests' armour | 97/34/1 | 98/54/9 | 99/75/26 | 99/85/42 | 98/48/2 | 99/69/17 | 100/86/43 | 100/91/58 |
| Hit/4 + full Str | 93/31/1 | 97/55/9 | 98/68/23 | 99/81/39 | 96/43/3 | 99/67/17 | 99/81/38 | 99/89/56 |
| armour + full Str | 94/33/1 | 96/49/8 | 98/68/22 | 99/78/37 | 97/44/2 | 98/62/15 | 99/81/39 | 99/87/52 |

Claude's reading:
- **Played well, rogues are already about right from 35** (seen: yellow
  53-64, red 13-22), with no rule change. What's left is levels 15-25:
  even 87-93, yellow 19-35.
- **Every lift that helps 15-25 overshoots at 35-40**, because each one
  grows with level (Hits per level, armour per level, Strength bonus).
  Opened from hiding, even the play base alone is over the red goal at
  35-40 (24-38).
- For comparison, with the same base (gap 3%) warriors get 45-50 and
  scouts 50-63 on yellow at 15-25 (section 26), so the yellow goal of
  65 isn't met by any class at 15.
- Not yet tried: a lift that doesn't grow with level (a flat number of
  Hits, or something that fades by 35).

**Asked 30 November 2026, rogues' next step; the user picked:** "Try
early-only lifts": on the new play base, a flat +4, +8 or +12 Hits, and
a bonus that fades out by level 35, seen and hidden. Simulator only.

**Part 6, early-only lifts** (`node sim/rogue-whatif.js 2000 12345
--part=6`, on the new play base). "Fading" = N x (35 - level) / 20
extra Hits: +16 fading is +16 at 15, +8 at 25, none from 35.

| Variant | L15 | L25 | L35 | L40 | Hidden: L15 | L25 | L35 | L40 |
|---|---|---|---|---|---|---|---|---|
| new play base | 87/19/0 | 93/35/4 | 94/53/13 | 96/64/22 | 92/30/1 | 96/46/8 | 97/66/24 | 98/78/38 |
| flat +4 Hits | 92/25/1 | 96/41/5 | 95/55/14 | 97/68/26 | 95/38/1 | 98/56/10 | 98/71/25 | 99/79/43 |
| flat +8 Hits | 96/30/1 | 97/47/7 | 97/62/15 | 98/74/30 | 97/44/3 | 98/65/14 | 98/77/30 | 99/83/46 |
| flat +12 Hits | 97/38/1 | 98/52/8 | 98/66/19 | 99/76/33 | 98/50/4 | 99/68/17 | 99/79/33 | 100/86/51 |
| +12 fading by 35 | 97/38/1 | 96/45/5 | 94/53/13 | 96/64/22 | 98/50/4 | 98/59/13 | 97/66/24 | 98/78/38 |
| +16 fading by 35 | 98/45/2 | 97/47/7 | 94/53/13 | 96/64/22 | 99/58/4 | 98/65/14 | 97/66/24 | 98/78/38 |

Claude's reading:
- **A flat +8 Hits** lifts even fights to 96-98 and yellow at 15-25 to
  30-47, but still nudges level 40 up (red 30 seen, against 22).
- **+16 fading by 35** gives the same early lift or more (seen: 98/45/2
  at 15, 97/47/7 at 25) and leaves 35-40 exactly as the play base. That
  puts rogues at 15-25 level with warriors (45-50 yellow) and near
  scouts (50-63).
- A rogue's Hits still rise every level with the fading bonus (e.g. 43
  + 16 = 59 at 15, 59 + 8 = 67 at 25, 76 at 35), but it's an odd rule to
  explain in the game; a front-loaded Hits rule for rogues (more Hits a
  level early, fewer later) would land the same place.
- Left as found at 35-40: red 22 seen at 40 and 24-38 opened from
  hiding, which is the general late problem from section 26, not a
  rogue one.

**Asked 30 November 2026, which rogue direction to draft; the user
picked:** "Front-loaded Hits" (rogues gain more Hits a level early and
fewer later, landing like "+16 fading by 35"). Drafting only; nothing
is built until the user approves the draft.

**Part 7, front-loaded Hits as a per-level rule** (`--part=7`, levels
5-40): drafted in `design/archive/rogue-hits-draft.md` (rogues gain 2 Hits a
level to 15, a quarter from 16 to 35, then 1), waiting for the user's yes.

**Asked 30 November 2026, the rogue draft; the user picked:** "Approve,
build with the base": the front-loaded Hits rule is approved, to be
built only together with the Dex gear cap and the 3% level gap once the
other classes are done. Nothing in the game changed yet.

**Next class (30 November 2026):** the user: "priests".

## 28. Priests on the base (30 November 2026)

Simulator only; nothing in the game changed. The base is the user's
pick: Dex gear cap +2, level gap 3%. `sim/priest-whatif.js` now takes
`--gap=N` (0 unless given, so section 26 still reproduces) and has a
part 5: `node sim/priest-whatif.js 2000 12345 --part=5 --gap=3`. The
play base is the test priest never casting Smite (the best play in
section 26, part 3); lifts are one at a time on top of it. Win % even /
yellow / red (goals about 95 / about 65 / under 20):

| Priest | Variant | L15 | L25 | L35 | L40 |
|---|---|---|---|---|---|
| Ilomadar | as built | 89/20/0 | 66/8/0 | 71/12/0 | 79/21/2 |
| | play base | 89/20/0 | 89/23/1 | 88/33/3 | 91/45/10 |
| | Mend at 1/3 (play) | 86/17/0 | 86/18/1 | 83/28/2 | 88/41/7 |
| | Smite x1.5, keep 13 | 89/20/0 | 88/30/5 | 87/38/8 | 91/50/17 |
| | free Blessing | 93/30/1 | 91/33/2 | 92/42/6 | 94/58/16 |
| | Power x1.5 | 90/23/0 | 89/24/1 | 88/33/3 | 91/46/10 |
| | +2 damage | 95/39/2 | 93/35/3 | 91/44/6 | 93/57/15 |
| | warriors' armour (4+L) | 95/34/1 | 95/40/3 | 93/49/6 | 96/67/23 |
| | flat +8 Hits | 94/36/0 | 93/37/2 | 92/45/5 | 94/56/14 |
| | +16 Hits fading by 35 | 97/43/1 | 93/37/2 | 88/33/3 | 91/45/10 |
| Krakatal | as built | 95/36/2 | 66/6/0 | 69/15/1 | 76/19/1 |
| | play base | 95/36/2 | 93/33/2 | 90/43/6 | 93/54/14 |
| | Mend at 1/3 (play) | 94/34/2 | 89/30/2 | 86/37/5 | 90/48/11 |
| | Smite x1.5, keep 13 | 95/36/2 | 84/25/3 | 88/43/8 | 91/52/18 |
| | free Blessing | 96/46/3 | 94/42/5 | 92/52/12 | 95/61/23 |
| | Power x1.5 | 95/37/2 | 93/34/3 | 91/43/6 | 93/54/13 |
| | +2 damage | 97/50/6 | 95/45/7 | 93/52/11 | 95/59/18 |
| | warriors' armour (4+L) | 97/47/4 | 97/50/6 | 96/57/12 | 98/73/32 |
| | flat +8 Hits | 98/52/4 | 96/48/6 | 95/55/10 | 97/65/19 |
| | +16 Hits fading by 35 | 99/63/6 | 96/48/6 | 90/43/6 | 93/54/14 |
| Praxas | as built | 91/22/0 | 77/12/0 | 79/21/2 | 86/30/5 |
| | play base | 91/22/0 | 91/24/1 | 90/34/3 | 92/48/9 |
| | Mend at 1/3 (play) | 89/20/0 | 86/21/1 | 86/27/2 | 89/39/7 |
| | Smite x1.5, keep 13 | 91/22/0 | 95/55/17 | 95/62/22 | 97/69/33 |
| | free Blessing | 94/33/0 | 94/37/3 | 94/47/8 | 95/61/17 |
| | Power x1.5 | 91/26/0 | 90/26/2 | 90/36/4 | 92/48/10 |
| | +2 damage | 97/42/2 | 94/37/5 | 93/45/6 | 95/57/15 |
| | warriors' armour (4+L) | 96/34/0 | 97/43/3 | 95/49/7 | 97/68/24 |
| | flat +8 Hits | 96/36/1 | 95/37/2 | 94/46/5 | 96/60/14 |
| | +16 Hits fading by 35 | 98/47/1 | 95/37/2 | 90/34/3 | 92/48/9 |

As built on this base (`--part=1 --gap=3`), from level 25 the test
priest spends 33-54% of its turns on Smite and ends 49-89% of even
fights with no Power, in 14-17 rounds (10-11 at level 15).

Claude's reading:
- **Never Smiting removes the dip at 25** (even 88-95 at every level),
  as in section 26. Priests are then a few points under the even goal
  and well under warriors on yellow (23-54, warriors 45-77).
- **Unlike rogues, priests are short at every level**, so a lift that
  fades doesn't fit: "+16 fading" helps only at 15.
- **A flat +8 Hits fits every goal but yellow**: even 92-98, red 0-19,
  yellow 36-65. +2 damage is close behind (even 91-97, red 2-18).
  Free Blessing helps less.
- **The warriors' armour curve** lifts even fights most (93-98) but
  pushes red at 40 to 23-32.
- **Smite x1.5 only pays for Praxas** (with Rebuke), where it
  overshoots red (17-33). Power x1.5 does nothing once Smite isn't cast.
- Smite as built is still a trap for a player who casts it on single
  foes. That's a separate question from the priests' numbers.

**Asked 30 November 2026, priests' next step; the user picked:** "Hits +
Smite fix trials": flat +6/+8/+10 Hits and +8 Hits with +2 damage on the
play base, and ways to make Smite worth casting without overshooting.
Simulator only.

**Part 6, flat Hits and Smite trials** (`node sim/priest-whatif.js 2000
12345 --part=6 --gap=3`). Smite rows: the priest casts Smite, keeping 13
Power back, with +8 Hits.

| Priest | Variant | L15 | L25 | L35 | L40 |
|---|---|---|---|---|---|
| Ilomadar | play base | 89/20/0 | 89/23/1 | 88/33/3 | 91/45/10 |
| | +6 Hits | 94/30/0 | 93/32/2 | 91/41/5 | 95/56/14 |
| | +8 Hits | 94/36/0 | 93/37/2 | 92/45/5 | 94/56/14 |
| | +10 Hits | 95/36/1 | 94/39/2 | 93/50/7 | 94/60/17 |
| | +8 Hits, +2 damage | 98/54/4 | 97/50/7 | 95/57/9 | 96/64/21 |
| | +8, Smite as built | 94/36/0 | 86/20/1 | 86/27/2 | 90/35/5 |
| | +8, Smite x1.25 | 94/36/0 | 90/29/4 | 90/40/6 | 92/48/12 |
| | +8, Smite x1.5 | 94/36/0 | 93/40/9 | 93/51/13 | 94/58/23 |
| | +8, Smite x1.25 cost 4 | 94/36/0 | 91/34/4 | 90/38/7 | 93/50/16 |
| Krakatal | play base | 95/36/2 | 93/33/2 | 90/43/6 | 93/54/14 |
| | +6 Hits | 98/47/4 | 95/43/5 | 93/51/8 | 96/62/18 |
| | +8 Hits | 98/52/4 | 96/48/6 | 95/55/10 | 97/65/19 |
| | +10 Hits | 98/54/6 | 96/49/6 | 95/58/11 | 97/67/22 |
| | +8 Hits, +2 damage | 99/67/12 | 98/61/14 | 96/65/18 | 97/69/28 |
| | +8, Smite as built | 98/52/4 | 73/10/0 | 88/34/3 | 91/41/7 |
| | +8, Smite x1.25 | 98/52/4 | 83/21/2 | 91/45/7 | 93/53/13 |
| | +8, Smite x1.5 | 98/52/4 | 90/34/7 | 93/52/14 | 96/59/23 |
| | +8, Smite x1.25 cost 4 | 98/52/4 | 92/35/5 | 90/41/8 | 93/51/14 |
| Praxas | play base | 91/22/0 | 91/24/1 | 90/34/3 | 92/48/9 |
| | +6 Hits | 95/32/0 | 94/33/2 | 93/43/5 | 96/60/14 |
| | +8 Hits | 96/36/1 | 95/37/2 | 94/46/5 | 96/60/14 |
| | +10 Hits | 97/37/1 | 95/38/2 | 95/52/7 | 97/63/16 |
| | +8 Hits, +2 damage | 99/58/5 | 97/52/8 | 97/57/10 | 98/68/22 |
| | +8, Smite as built | 96/36/1 | 93/34/3 | 92/41/5 | 95/51/11 |
| | +8, Smite x1.25 | 96/36/1 | 95/50/11 | 96/59/15 | 97/66/25 |
| | +8, Smite x1.5 | 96/36/1 | 97/67/25 | 98/72/29 | 99/78/40 |
| | +8, Smite x1.25 cost 4 | 96/36/1 | 96/56/16 | 94/57/15 | 95/65/26 |

Claude's reading:
- **+8 Hits with +2 weapon damage comes closest to every goal** for all
  three gods: even 95-99, yellow 50-69, red 4-28. Red at 40 (21-28) is
  the general late problem, not a priest one.
- +10 Hits adds little over +8; +6 is a little short.
- **Smite:** with +8 Hits, casting Smite as built still costs Ilomadar
  and Krakatal priests a lot (Krakatal at 25: 73 even, against 96 not
  casting). x1.5 makes casting it about as good as not for those two.
  For Praxas priests, Smite as built is already about even with not
  casting it, and any lift overshoots red. So a Smite fix would differ
  by god, or (simpler) leave Smite alone and say in its help that it's
  for finishing or for foes weak to holy power.
- Not yet measured: the whole package together (+8 Hits, +2 damage and
  a Smite change).

**Asked 30 November 2026, which priest package to measure and draft; the
user picked:** "+8 Hits, +2 dmg, Smite help": +8 Hits and +2 weapon
damage for priests, Smite's numbers left alone, its help saying it's for
finishing a foe or for foes weak to holy power; measured with and
without Smite before drafting.

**Part 7, the priest package from level 5** (`--part=7 --gap=3`):
drafted in `design/archive/priest-fix-draft.md` (+8 Hits, +2 weapon damage,
Smite's help line), waiting for the user's yes. Played without Smite it
meets every goal from 15 to 35; it overshoots at 5-20 (most for
Krakatal); casting Smite still costs 4-18 points on even fights from 25.

**Asked 30 November 2026, the priest draft; the user picked:** "Trim
early, then approve": measure the +8 Hits growing in to trim levels
5-10; if it holds, mark the draft approved, to be built with the base.

**Part 8, the early trim** (`--part=8 --gap=3`): the extra Hits growing
in (+2 at 5, +5 at 10, +8 from 15) keeps red at 5-10 to 1-11 (flat +8:
3-18), unchanged from 15. The trim held, so `design/archive/priest-fix-draft.md`
is approved, to be built with the base (the user: "Trim early, then
approve").


## 29. Holy warriors on the base (30 November 2026)

The user: "class balance and fine tuning holy warriors". Simulator only;
nothing in the game changed. The base is the user's pick: Dex gear cap
+2, level gap 3%. Commands: `node sim/priest-whatif.js 2000 12345
--part=1 --gap=3` and `--part=2 --gap=3` (no new code; run by a
subagent).

**Where the turns go** (part 1, even fights):

| Holy warrior | Level | Win % | Rounds | Damage a round | Power dry % | Top turns (% of turns) |
|---|---|---|---|---|---|---|
| Ilomadar | 15 / 25 / 35 / 40 | 92 / 91 / 83 / 91 | 10.4 / 12.2 / 14.7 / 14.2 | 7.8 / 10.0 / 10.7 / 13.0 | 0 / 17 / 29 / 21 | at 35: blow 45, Mend 19, Bless 18 |
| Krakatal | 15 / 25 / 35 / 40 | 92 / 92 / 84 / 91 | 9.1 / 10.8 / 13.2 / 12.8 | 9.0 / 11.4 / 12.1 / 14.5 | 12 / 36 / 60 / 43 | at 35: blow 41, Bless 18, Mend 13 |
| Praxas | 15 / 25 / 35 / 40 | 93 / 92 / 91 / 95 | 11.0 / 12.9 / 13.8 / 13.1 | 7.4 / 9.5 / 11.9 / 14.4 | 0 / 20 / 24 / 15 | at 35: blow 52, Bless 18, Mend 12 |
| Warrior (comparison) | 15 / 25 / 35 / 40 | 96 / 97 / 98 / 99 | 9.0 / 9.1 / 9.1 / 8.6 | 9.2 / 14.0 / 18.7 / 22.4 | - | blow 77-78 |

Holy warriors hit even monsters 74-76% (warriors 84-92) and are hit
42-52% (warriors 40-48).

**One lift at a time** (part 2). Win % even / yellow / red (goals about
95 / about 65 / under 20). "No cap" rows equal "cap" for every god (holy
warriors take no Dexterity raises), so they're left out:

| Holy warrior | Variant | L15 | L25 | L35 | L40 |
|---|---|---|---|---|---|
| Ilomadar | base | 91/25/1 | 92/29/3 | 83/25/3 | 90/43/8 |
| | free Blessing | 91/25/1 | 92/29/3 | 91/42/7 | 95/60/19 |
| | Mend at 1/3 | 91/25/1 | 90/24/2 | 79/20/2 | 87/33/6 |
| | Power x1.5 | 91/25/1 | 91/29/3 | 85/25/3 | 91/44/8 |
| | +2 damage | 95/40/4 | 93/36/5 | 87/31/4 | 92/47/11 |
| Krakatal | base | 92/27/2 | 92/31/4 | 83/27/2 | 92/40/9 |
| | free Blessing | 92/27/2 | 92/31/4 | 92/43/10 | 96/60/19 |
| | Mend at 1/3 | 92/27/2 | 91/29/3 | 80/22/2 | 88/37/8 |
| | Power x1.5 | 92/27/2 | 92/34/4 | 87/29/3 | 92/45/10 |
| | +2 damage | 96/40/6 | 94/40/6 | 86/31/3 | 93/49/13 |
| Praxas | base | 92/23/1 | 93/31/3 | 92/36/5 | 94/54/16 |
| | free Blessing | 92/23/1 | 93/31/3 | 92/43/8 | 95/62/20 |
| | Mend at 1/3 | 92/23/1 | 90/25/2 | 88/30/4 | 93/48/11 |
| | Power x1.5 | 92/23/1 | 93/32/3 | 91/40/6 | 94/56/14 |
| | +2 damage | 96/39/4 | 94/39/6 | 94/43/9 | 97/61/19 |

Claude's reading:
- **Red is already fine** (1-16), so there's room to lift.
- **Even fights are a few points short everywhere** (91-95), with a dip
  at 35 for Ilomadar and Krakatal (83-84). **Yellow is well short**
  (23-54, goal about 65).
- **The dip at 35 is Blessing.** It arrives at 35 and takes 18% of the
  turns; Krakatal also runs dry of Power in 60% of even fights there.
  Free Blessing removes the dip (91-92) and lifts 40 to 95-96.
- **The test holy warrior never casts Blessing before a fight**, though
  the spell says it can be (the simulator pre-casts it only for priests).
  That's Claude's simulator choice, not a game rule, and likely part of
  the dip: a real player would bless before engaging.
- **+2 damage is the only lift that helps at 15-25**, but alone it leaves
  yellow at 31-61.
- Like priests, holy warriors are short at every level, so a lift that
  fades with level won't fit; their damage grows much more slowly than
  the warrior's (7-9 to 13-14 a round, against 9 to 22).

**Asked 30 November 2026, what to try next; the user picked:** "Bless
first, then lifts": the test holy warrior casts Blessing before each
fight (tactics only), then lifts on top: +2 damage, flat +6/+8 Hits,
and the two together. Simulator only.

New switch `hwBlessFirst` in `sim/fight-skills.js` (off unless asked
for; both fingerprints unchanged): from 35 the test holy warrior starts
each fight blessed, at no Power cost, as the test priest already does.

**Part 9, blessing first, then lifts** (`node sim/priest-whatif.js 2000
12345 --part=9 --gap=3`; run by a subagent). Lifts are on top of
blessing first. Win % even / yellow / red:

| Holy warrior | Variant | L5 | L10 | L15 | L20 | L25 | L30 | L35 | L40 |
|---|---|---|---|---|---|---|---|---|---|
| Ilomadar | as built | 100/27/1 | 98/44/4 | 91/25/1 | 95/42/5 | 92/29/3 | 91/42/5 | 83/25/3 | 90/43/8 |
| | bless first (play) | 100/27/1 | 98/44/4 | 91/25/1 | 95/42/5 | 92/29/3 | 91/42/5 | 88/31/4 | 93/49/12 |
| | +2 damage | 100/56/7 | 99/63/12 | 95/40/4 | 97/54/11 | 93/36/5 | 93/47/8 | 90/36/6 | 94/56/15 |
| | +6 Hits | 100/37/1 | 99/56/5 | 95/31/2 | 97/49/9 | 94/35/5 | 94/46/7 | 90/37/5 | 94/56/14 |
| | +8 Hits | 100/43/2 | 99/59/6 | 96/34/2 | 97/51/9 | 95/36/3 | 94/47/7 | 92/38/5 | 95/56/15 |
| | +6 Hits, +2 damage | 100/67/11 | 100/74/17 | 98/47/6 | 98/61/15 | 96/44/7 | 96/52/10 | 92/43/8 | 96/62/19 |
| | +8 Hits, +2 damage | 100/71/13 | 100/78/19 | 98/52/6 | 99/63/17 | 97/43/8 | 96/54/11 | 93/44/8 | 96/62/20 |
| Krakatal | as built | 100/42/2 | 99/53/8 | 92/27/2 | 94/44/8 | 92/31/4 | 92/42/6 | 83/27/2 | 92/40/9 |
| | bless first (play) | 100/42/2 | 99/53/8 | 92/27/2 | 94/44/8 | 92/31/4 | 92/42/6 | 90/35/6 | 94/52/13 |
| | +2 damage | 100/64/12 | 100/69/16 | 96/40/6 | 97/53/13 | 94/40/6 | 95/53/10 | 92/41/8 | 95/59/18 |
| | +6 Hits | 100/57/6 | 100/64/11 | 96/36/4 | 97/53/10 | 96/38/5 | 95/49/9 | 93/40/7 | 96/56/17 |
| | +8 Hits | 100/62/7 | 100/68/13 | 97/38/4 | 97/56/11 | 96/39/6 | 95/52/9 | 93/40/7 | 96/59/17 |
| | +6 Hits, +2 damage | 100/77/19 | 100/78/24 | 98/49/9 | 98/64/19 | 96/48/10 | 96/56/12 | 94/47/9 | 96/62/22 |
| | +8 Hits, +2 damage | 100/80/22 | 100/80/27 | 98/52/11 | 99/65/20 | 96/51/10 | 96/58/13 | 94/49/10 | 96/65/22 |
| Praxas | as built | 100/34/1 | 99/52/5 | 92/23/1 | 95/38/5 | 93/31/3 | 93/42/5 | 92/36/5 | 94/54/16 |
| | bless first (play) | 100/34/1 | 99/52/5 | 92/23/1 | 95/38/5 | 93/31/3 | 93/42/5 | 88/31/4 | 93/51/14 |
| | +2 damage | 100/63/9 | 100/70/13 | 96/39/4 | 97/52/10 | 94/39/6 | 94/50/8 | 91/40/6 | 96/55/16 |
| | +6 Hits | 100/44/2 | 100/63/7 | 96/32/2 | 97/45/7 | 96/36/5 | 95/47/7 | 90/36/4 | 95/56/14 |
| | +8 Hits | 100/49/2 | 100/66/8 | 96/34/3 | 97/49/8 | 96/38/4 | 95/50/7 | 92/37/5 | 95/55/15 |
| | +6 Hits, +2 damage | 100/74/14 | 100/79/21 | 98/49/7 | 98/58/14 | 96/46/7 | 96/54/12 | 93/43/6 | 96/60/18 |
| | +8 Hits, +2 damage | 100/77/16 | 100/82/21 | 98/52/8 | 99/60/15 | 97/48/7 | 96/57/12 | 94/44/8 | 96/61/20 |

Claude's reading:
- **Blessing first helps Ilomadar and Krakatal at 35-40** (35: 83-84
  up to 88-90) but doesn't remove the dip alone. For Praxas it comes out
  lower at 35 (92 to 88), which isn't explained yet.
- **+2 damage does most of the work on yellow**; extra Hits alone barely
  move it. Together, +6 or +8 Hits with +2 damage give even 92-99 from
  15, yellow 43-65 and red 6-22.
- **Yellow stays short at 25-35** (43-58) with every variant. Warriors
  are short there too on this base (yellow 45-77), so this is partly the
  general yellow problem, not only a holy warrior one.
- **Levels 5-10 overshoot** with the packages (yellow 67-82, red 11-27,
  most for Krakatal), like the priests before their early trim.
- +6 and +8 Hits differ by only 1-4 points; +6 keeps Krakatal's red a
  little lower.

**Asked 30 November 2026, what next; the user picked:** "+6 Hits, +2
dmg, trim early": measure +6 Hits and +2 weapon damage with the Hits
growing in by 15; if it holds, draft it for approval, to be built with
the base.

**Part 10, the early trim** (`node sim/priest-whatif.js 2000 12345
--part=10 --gap=3`; blessing first; run by a subagent). Hits grow in as
6 x level / 15, at most 6 (+2 at 5, +4 at 10, +6 from 15). From 15 the
rows match part 9's "+6 Hits, +2 damage". Win % even / yellow / red:

| Holy warrior | Variant | L5 | L10 | L15 | L20 | L25 |
|---|---|---|---|---|---|---|
| Ilomadar | flat +6, +2 damage | 100/67/11 | 100/74/17 | 98/47/6 | 98/61/15 | 96/44/7 |
| | Hits grow in | 100/60/8 | 100/72/15 | same | same | same |
| | grow in, +1 damage below 15 | 100/46/4 | 99/65/10 | same | same | same |
| Krakatal | flat +6, +2 damage | 100/77/19 | 100/78/24 | 98/49/9 | 98/64/19 | 96/48/10 |
| | Hits grow in | 100/70/15 | 100/75/22 | same | same | same |
| | grow in, +1 damage below 15 | 100/60/7 | 100/68/15 | same | same | same |
| Praxas | flat +6, +2 damage | 100/74/14 | 100/79/21 | 98/49/7 | 98/58/14 | 96/46/7 |
| | Hits grow in | 100/66/10 | 100/77/18 | same | same | same |
| | grow in, +1 damage below 15 | 100/53/4 | 100/69/11 | same | same | same |

Claude's reading:
- **Growing the Hits in trims less than it did for priests** (red at 10:
  15-22, against 17-24 flat). For holy warriors the +2 damage does most
  of the early lift, and Krakatal stays over the red goal at 10 (22).
- **+1 damage below 15 (as well as the Hits growing in) meets every goal
  at 5-10** for all three gods: yellow 46-69, red 4-15.

**Asked 30 November 2026, which early trim to draft; the user picked:**
"Grow in, +1 dmg below 15". Drafted in
`design/archive/holy-warrior-fix-draft.md` (+6 Hits growing in by 15, +1 weapon
damage below 15 and +2 from 15). **Approved** (the user: "Approve"),
to be built with the base once the other classes are done. Next class
not yet chosen.


## 30. Mages on the base (30 November 2026)

The user: "mages next". Simulator only; nothing in the game changed. The
base is the user's pick: Dex gear cap +2 (it doesn't touch mages, who
don't raise Dexterity), level gap 3%. New tool `sim/mage-whatif.js`
(part 1); `sim/fight-skills.js` now counts a mage's turns (counting
only; both fingerprints unchanged). Run by a subagent: `node
sim/mage-whatif.js 2000 12345 --part=1`.

**Part 1a, win % even / yellow / red** (goals about 95 / about 65 /
under 20). "Waits" = Mage Armour cast first, starting far (as in every
balance run); "on sight" = the monster jumps you, close, no buffs:

| | L15 | L19 | L20 | L24 | L25 | L29 | L30 | L34 | L35 | L39 | L40 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Mage, waits | 99/86/36 | 96/43/15 | 100/94/62 | 97/62/28 | 100/88/51 | 98/64/30 | 100/94/63 | 97/70/34 | 92/56/17 | 77/20/5 | 90/55/21 |
| Mage, on sight | 92/37/4 | 70/8/0 | 89/44/7 | 66/11/1 | 87/28/4 | 71/12/1 | 86/40/7 | 66/16/2 | 38/4/0 | 20/1/0 | 35/5/0 |
| Warrior, waits | 97/45/6 | 89/19/1 | 98/62/15 | 95/36/6 | 98/48/11 | 94/32/5 | 98/66/21 | 96/50/12 | 98/63/20 | 96/47/12 | 99/80/37 |

**Part 1b, even fights ("waits") in detail:**

| | Level | Win % | Rounds | Damage a round | Hit you→it / it→you | Hits | Power dry % | Turns (% of turns) |
|---|---|---|---|---|---|---|---|---|
| Mage | 15 / 20 / 25 / 30 | 99 / 100 / 100 / 100 | 6.8 / 7.3 / 7.6 / 7.8 | 12.1 / 14.3 / 16.3 / 18.7 | 74-76 / 66-68 | 34 / 41 / 47 / 54 | 17 / 2 / 1 / 0 | Firebolt 83-87, Frost grip 13-15 |
| Mage | 34 | 97 | 8.7 | 18.6 | 76/66 | 58 | 0 | Firebolt 88, Frost grip 12 |
| Mage | 35 / 39 / 40 | 92 / 77 / 90 | 9.9 / 12.6 / 11.0 | 16.6 / 13.8 / 16.8 | 74-76 / 66-68 | 61 / 65 / 67 | 26 / 50 / 34 | Firebolt 56-69, Blink 13-22, blow with no Power 8-14, Frost grip 8-10 |
| Warrior | 15 / 25 / 35 / 40 | 98 / 97 / 98 / 99 | 8.6-9.1 | 9.2 / 13.9 / 18.7 / 22.4 | 84-92 / 40-48 | 48 / 65 / 82 / 90 | - | blow 77-79 |

(The "it→you" chance for mages is before Mage Armour's -10.)

Claude's reading:
- **Mages go up in steps.** Spell damage and Intellect rise every 5
  levels, monsters every level. Right at a step (15, 20, 25, 30) mages
  are far too strong: yellow 86-94, red 36-63. On the level before
  (19, 24, 29, 34) they're near the goals: yellow 43-70, red 15-34.
  Warriors step too, but much less.
- **From 35 the test mage spends 13-22% of its turns on Blink** (it
  blinks at half Hits in melee), runs out of Power in 26-50% of even
  fights, and its damage falls. That's the drop at 35-40 (even 77-92).
  The Blink habit is Claude's simulator choice, not a game rule, like
  the priests' Smite habit.
- **Jumped without Mage Armour, mages lose a lot** (even 66-71 on the
  levels before a step, 20-38 from 35). The balance goals are measured
  with buffs first; how often a real mage is caught without Mage Armour
  (it lasts 5 minutes) hasn't been played.
- Hit chances aren't the problem: mages hit 74-76% and are hit 56-58%
  with Mage Armour up.

**Asked 30 November 2026, what to try next; the user picked:** "Blink
first, then smooth": change only the test mage's Blink habit (never, or
only when very low), then rule trials to flatten the steps: spell damage
growing a little every level instead of every 5, with the +25% spell
damage trimmed (x1.1, x1.0). Simulator only.

New switches in `sim/fight-skills.js` (off unless asked for; both
fingerprints unchanged): `blinkAt` (the Hits share at which the test
mage Blinks in melee; half as built, a tactic) and `spellSmooth` (mage
spell dice grow about +0.3 a level on average instead of +1/+2 every 5
levels; the same as built at each step level, so it lifts the levels in
between).

**Part 2, Blink habit, smoothing and trims** (`node sim/mage-whatif.js
2000 12345 --part=2`; "waits" fights; run by a subagent). Win % even /
yellow / red:

| Variant | L15 | L19 | L20 | L24 | L25 | L29 | L30 | L34 | L35 | L39 | L40 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| as built | 99/86/36 | 96/43/15 | 100/94/62 | 97/62/28 | 100/88/51 | 98/64/30 | 100/94/63 | 97/70/34 | 92/56/17 | 77/20/5 | 90/55/21 |
| Blink at 1/4 | same | same | same | same | same | same | same | same | 99/81/41 | 89/41/15 | 97/80/44 |
| never Blink | same | same | same | same | same | same | same | same | 100/89/52 | 95/60/28 | 98/87/56 |
| Blink 1/4, smooth | 100/84/38 | 99/69/33 | 100/93/59 | 98/75/43 | 99/89/53 | 99/77/44 | 100/95/65 | 99/81/50 | 98/81/40 | 94/55/23 | 98/78/43 |
| Blink 1/4, x1.1 | 98/58/4 | 84/9/1 | 98/77/24 | 89/28/6 | 98/67/19 | 91/30/7 | 99/77/29 | 88/40/8 | 90/50/7 | 73/17/2 | 89/49/11 |
| Blink 1/4, x1.0 | 95/39/0 | 71/2/0 | 96/62/9 | 82/13/1 | 95/50/7 | 83/15/2 | 95/61/15 | 80/22/2 | 81/29/2 | 56/6/0 | 75/27/3 |
| Blink 1/4, smooth x1.1 | 98/59/5 | 94/29/6 | 99/75/24 | 94/47/17 | 98/67/19 | 95/46/15 | 99/77/30 | 94/51/16 | 91/50/8 | 83/25/6 | 87/47/9 |
| Blink 1/4, smooth x1.0 | 95/40/1 | 88/12/1 | 96/63/7 | 90/28/6 | 95/50/7 | 93/32/6 | 95/63/14 | 87/34/6 | 82/29/2 | 68/12/2 | 75/26/4 |
| no Blink, smooth | 100/84/38 | 99/69/33 | 100/93/59 | 98/75/43 | 99/89/53 | 99/77/44 | 100/95/65 | 99/81/50 | 99/89/54 | 97/73/42 | 99/87/55 |
| no Blink, x1.1 | 98/58/4 | 84/9/1 | 98/77/24 | 89/28/6 | 98/67/19 | 91/30/7 | 99/77/29 | 88/40/8 | 95/64/19 | 82/28/6 | 93/64/22 |
| no Blink, x1.0 | 95/39/0 | 71/2/0 | 96/62/9 | 82/13/1 | 95/50/7 | 83/15/2 | 95/61/15 | 80/22/2 | 90/44/7 | 72/12/2 | 84/40/7 |
| no Blink, smooth x1.1 | 98/59/5 | 94/29/6 | 99/75/24 | 94/47/17 | 98/67/19 | 95/46/15 | 99/77/30 | 94/51/16 | 95/65/17 | 90/40/13 | 92/62/21 |
| no Blink, smooth x1.0 | 95/40/1 | 88/12/1 | 96/63/7 | 90/28/6 | 95/50/7 | 93/32/6 | 95/63/14 | 87/34/6 | 90/45/5 | 79/22/4 | 85/41/8 |

(Blink comes at 35, so the Blink rows match "as built" below it.)

Claude's reading:
- **Never Blinking removes the drop at 35-40** (even 95-100) and then
  overshoots like 15-30 (red 28-56). Blink as built is a trap for the
  test mage, like Smite for priests: in a close fight it costs a turn
  and Power and the monster closes again.
- **Smoothing lifts the levels before each step but doesn't flatten the
  steps**: most of the jump comes from the stat raises and the gear
  assumption every 5 levels, which every class has.
- **A trim is what brings red down.** x1.1 alone leaves the levels
  before a step too weak (even 84-91 at 19-34); x1.0 is too weak
  everywhere.
- **"No Blink, smooth x1.1" comes closest:** even 90-99, yellow 29-77,
  red 5-30. That's about the warrior's shape on this base (even 89-99,
  yellow 19-80, red 1-37): the steps remain, as they do for warriors.
- Not yet measured: levels 5-10 and "on sight" fights with any of
  these.

**Asked 30 November 2026, what next; the user picked:** "check it then
draft" (measure "no Blink, smooth x1.1" from level 5 and on sight, then
draft it, with Blink's numbers unchanged and a line of advice in its
help), and asked: "does Blink help with mages trying to flee a combat?
I feel like it should."

**Blink and fleeing, tested in the real game** (a scratch test, not
kept: a level-35 mage in the proving yard Blinks away from a rat, a fire
imp and a grave ghoul, then flees). Claude first read the code as saying
yes; the test says **no, not as built**. Blink is resolved with the
round, and every monster closed back to melee in that same round ("The
mine rat closes to melee with you."), so the flee try after it was at
42% (one monster in melee), the same as without Blink. Typing flee
before the round ends doesn't help either: the flee roll happens at
once, while the monster is still in melee. So against monsters that
close in, Blink as built only spends a turn and 6 Power, in the game as
in the simulator. Fleeing (section 9): 60% + 3% a Dexterity point over
10, -15% for each monster in melee, +20% if none is.

**Part 3, the package from level 5** (`node sim/mage-whatif.js 2000
12345 --part=3`; package = smoothed spell dice, x1.1 spell damage, the
test mage never Blinking; run by a subagent). Win % even / yellow / red:

| Variant | L5 | L9 | L10 | L14 | L15 | L19 | L20 | L24 | L25 | L29 | L30 | L34 | L35 | L39 | L40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| as built, waits | 100/70/13 | 92/17/2 | 100/87/37 | 98/51/14 | 99/86/36 | 96/43/15 | 100/94/62 | 97/62/28 | 100/88/51 | 98/64/30 | 100/94/63 | 97/70/34 | 92/56/17 | 77/20/5 | 90/55/21 |
| package, waits | 100/47/1 | 91/14/1 | 99/69/11 | 96/41/8 | 98/59/5 | 94/29/6 | 99/75/24 | 94/47/17 | 98/67/19 | 95/46/15 | 99/77/30 | 94/51/16 | 95/65/17 | 90/40/13 | 92/62/21 |
| as built, on sight | 95/20/0 | 60/1/0 | 87/31/1 | 70/5/0 | 92/37/4 | 70/8/0 | 89/44/7 | 66/11/1 | 87/28/4 | 71/12/1 | 86/40/7 | 66/16/2 | 38/4/0 | 20/1/0 | 35/5/0 |
| package, on sight | 93/8/0 | 58/0/0 | 78/11/0 | 66/2/0 | 80/15/0 | 63/3/0 | 80/25/1 | 59/8/0 | 74/13/1 | 63/7/1 | 76/23/2 | 60/9/0 | 62/12/0 | 46/6/0 | 57/13/1 |

Claude's reading:
- **With buffs first, the package fits from level 5**: even 90-100, red
  1-30, over 20 only at the step levels 20, 30 and 40, as for warriors.
  Levels 5-10 come down from red 13-37 to 1-11.
- **Jumped without Mage Armour, the package is weaker at 5-30** (even
  58-93, about 2-13 below as built) because of the trim, and **stronger
  at 35-40** (46-62, against 20-38) because it never Blinks.

**Asked 30 November 2026, how Blink and fleeing should work; the user
picked:** "Blink flees by itself" (casting Blink tries to flee at once
at the "nothing in melee" chance; it no longer steps back a band).
Drafted with the package in `design/archive/mage-balance-draft.md`; Blink's
help line reworded by the user ("and escape the peril"). **Approved**
(the user: "Approve"), to be built with the base. Every class has now
been looked at on the base.


## 31. Every class together, then built (30 November 2026)

The user: "ok let's finish off the class balance stuff." **Asked how to
finish; the user picked:** "Check all, then build" (one simulator run of
the base with every approved fix switched on together, then build on a
yes).

**All classes together** (`node sim/all-classes.js 2000 12345`; new tool,
run by a subagent). "Base" = Dex gear cap +2 and gap 3% only; "fixed" =
the class's approved draft on the same base, with the test character's
play from the drafts (rogues: venom from 15, no Evade; priests never
Smite; holy warriors bless first from 35; mages never Blink). Buffs cast
first, starting far. Win % even / yellow / red (goals about 95 / about
65 / under 20):

| Row | L5 | L10 | L15 | L20 | L25 | L30 | L35 | L40 |
|---|---|---|---|---|---|---|---|---|
| warrior | 100/46/2 | 99/63/11 | 97/45/6 | 98/62/15 | 98/48/11 | 98/66/21 | 98/63/20 | 99/80/37 |
| scout | 100/73/6 | 100/86/20 | 97/51/5 | 96/66/16 | 96/62/14 | 92/58/15 | 96/69/26 | 95/73/35 |
| rogue base | 95/5/0 | 93/22/0 | 80/10/0 | 91/30/2 | 85/17/1 | 86/28/3 | 88/33/5 | 91/44/11 |
| rogue fixed | 98/10/0 | 99/43/1 | 97/42/2 | 98/62/11 | 97/48/7 | 95/55/10 | 94/55/11 | 95/65/21 |
| mage base | 100/71/12 | 100/86/34 | 100/86/38 | 100/93/63 | 99/88/53 | 100/93/64 | 92/53/19 | 90/53/20 |
| mage fixed | 100/47/1 | 98/68/10 | 98/57/5 | 99/76/26 | 97/68/20 | 98/76/29 | 95/65/18 | 92/62/21 |
| priest Ilo base | 98/10/0 | 93/28/0 | 90/21/0 | 91/32/2 | 67/6/0 | 67/11/1 | 71/13/0 | 76/20/2 |
| priest Ilo fixed | 100/47/1 | 99/65/5 | 97/55/4 | 97/66/12 | 95/48/7 | 95/62/13 | 95/55/12 | 96/64/22 |
| priest Kra base | 100/38/1 | 98/41/2 | 94/35/2 | 94/48/8 | 63/6/0 | 67/10/0 | 68/15/1 | 76/18/2 |
| priest Kra fixed | 100/73/9 | 100/78/12 | 100/66/11 | 99/74/26 | 98/59/14 | 97/70/20 | 96/63/17 | 97/69/28 |
| priest Pra base | 98/12/0 | 96/35/0 | 92/24/0 | 93/34/2 | 77/13/0 | 80/18/1 | 78/22/2 | 85/33/4 |
| priest Pra fixed | 100/54/2 | 100/71/8 | 99/59/6 | 98/65/15 | 96/51/7 | 97/65/13 | 96/59/11 | 97/67/23 |
| hw Ilo base | 100/27/1 | 98/45/4 | 92/23/2 | 95/39/5 | 91/30/3 | 90/40/6 | 84/24/3 | 91/43/9 |
| hw Ilo fixed | 100/46/2 | 99/63/10 | 98/46/6 | 98/58/15 | 95/43/8 | 96/52/10 | 92/39/8 | 96/59/18 |
| hw Kra base | 100/43/2 | 99/55/7 | 93/30/2 | 95/45/7 | 93/32/5 | 91/43/7 | 84/25/3 | 92/43/10 |
| hw Kra fixed | 100/59/7 | 100/70/16 | 98/52/8 | 98/61/16 | 97/48/9 | 96/54/11 | 94/46/10 | 96/61/22 |
| hw Pra base | 100/35/1 | 99/51/4 | 92/23/1 | 94/39/6 | 92/31/3 | 93/40/6 | 92/38/5 | 96/56/15 |
| hw Pra fixed | 100/55/4 | 100/68/10 | 98/46/6 | 98/61/15 | 97/46/9 | 97/55/12 | 94/42/8 | 96/62/17 |

Claude's reading:
- The fixes together match each one measured alone (they don't touch
  each other).
- Even fights: every class 92-100 at every level.
- Yellow: the fixed classes mostly 42-78, the same band as warriors
  (45-80). Weakest: holy warriors at 35 (39-46), rogues at 5-15 (10-43),
  mages at 5 (47).
- Red: under 20 for most cells to 35. Over it: level 40 for every class
  (fixed classes 17-28, warriors and scouts 35-37: the shrinking red step
  from section 26, a monster question, not a class one) and Krakatal
  priests (26 at 20, 28 at 40; yellow 73-78 at 5-10).

**Asked whether to build; the user:** "Yes, build it all". **Built 30
November 2026:**
- `server/combat-rules.js`: `GEAR_DEX_CAP` (2), `LEVEL_GAP_PCT` (3) and
  `levelGap()`, `classExtraHits()`, `holyWeaponDamage()`,
  `mageSpellSmooth()`; `MAGE_SPELL_MULT` 1.25 to 1.1.
- `server/characters.js`: gear's Dexterity bonus capped at +2 in
  `gearBonus()` (so score shows "+2 from gear"); the class's extra Hits
  in `pools()` (existing characters get them at once).
- `server/combat.js`: the level gap on your blows and monsters' blows
  (using the monster's own level, also for war band members);
  priests' and holy warriors' extra weapon damage (before Heavy blow and
  an opening blow multiply it); `flee()` takes `{ blink: true }`.
- `server/skills.js`: mage spell dice grow between steps (`spellDamage`,
  mages only); Blink calls the flee at the "nothing in melee" chance. A
  failed Blink says "You blink, but the fight holds you fast!" and
  doesn't cost the next round (its own round and Power are already
  spent); success says "You blink out of the fight and away <way>!"
  (Claude's wording; the room sees "<name> vanishes in a blink, away
  <way>!").
- `server/class-data.js`: Blink's help line (the user's wording); Smite's
  advice line (from `design/archive/priest-fix-draft.md`); Firebolt and Frost
  Dart "a tenth more on top" (was "a quarter"); Frost grip 2-6 (was 2-7)
  and Thunderclap 4-13 (was 5-15) at level 1.
- Simulator: new `sim/built.js` (the game as built, from the same rules
  file) used by `sim/all-classes.js` and `sim/run.js --skills`; the
  simulator's own defaults are unchanged, so the what-if tools of
  sections 24-30 still measure what they did. `node sim/run.js --precast
  --skills` is now **bbc65eda2884** (was f19072e1237b, now kept as
  `--before`); `node sim/run.js --precast` is unchanged (77a0b5d6b593:
  the plain tuned model has no level gap or class fixes).
- Tests: `test/class-balance.test.js` (new) and Blink and spell-smoothing
  tests in `test/mage-fix.test.js`; old tests updated for the new numbers.
  521 tests pass.

Not covered:
- **Two items carry +3 Dexterity on their own** (the engineer's gloves in
  the old mines, the captain's ring in the beast wastes); with the cap
  each now gives +2 and the two together +2. Not decided whether to
  change them.
- No browser check: no screen changed; the tests drive the game's own
  commands.
- Blink as an escape hasn't been played by a person.

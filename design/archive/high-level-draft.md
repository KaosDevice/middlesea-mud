# High-level balance

**Status: approved and built (23 December 2026), with the user's picks: "1 0.12 2 agreed
3 let's go 1.5 then". Section 8 has what was built, its numbers, and two side effects.**
The user asked: "draft the high-level balance". Sections 1 to 7 are the draft as proposed.

## 1. What's wrong

The goals, the same at every level, are to win about 95% of even fights, 65% against a
monster 3 levels above you, and under 20% against one 5 above.

**The numbers in the handoff were wrong.** They came from simulator characters with
stats the game doesn't allow, the mistake that made the bosses too strong
(`boss-stats-draft.md`). I measured again on the game's own code, with legal stats and
found gear (6 mastercrafted drops in each five levels, as for the bosses). Averages of
the six classes, alone, even / 3 above / 5 above:

| Level | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Win % now | 88/53/17 | 90/59/24 | 93/69/38 | 97/82/55 | 97/82/56 | 97/83/60 | 99/93/78 |

- **It gets too easy from about 60, not 40.**
- **Only monsters above you are too easy.** Even fights are about right throughout.
- **The likely reason:** three levels are a big step at level 20 and a small one at 100,
  when a monster 3 above has only about 3% more Hits. Found gear more than covers that.
- **Two classes are out of line.** Mages are too strong from 70, and holy warriors are
  the weakest from 50 to 90.

## 2. The proposal

### A. Monsters above you count for more as you level

Today a monster is 3% harder to hit, and 3% likelier to hit you, for each level it is
above you. Past level 50 that would grow by 0.1 a level:

| Your level | up to 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- |
| For each level it is above you | 3% | 4% | 5% | 6% | 7% | 8% |

Monsters at your level or below don't change at all.

### B. Mages: Arcane focus stops growing

It stays at 15% more spell damage. Today it gains 5% more every 10 levels, up to 40%
at level 95.

### C. Holy warriors: tougher from 40 to 80

+1 Hit a level and +1 weapon damage every five levels, from 40 to 80. That ends at +40
Hits and +8 damage. At 100 they'd have about 249 Hits, the most of any class. Warriors
have about 210.

## 3. What it does

Averages, even / 3 above / 5 above, with A, B and C together:

| Level | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- |
| Now | 90/59/24 | 93/69/38 | 97/82/55 | 97/82/56 | 97/83/60 | 99/93/78 |
| **After** | 91/61/25 | 95/64/24 | 97/71/30 | 97/64/22 | 97/61/18 | 99/75/30 |

Each class against a monster 3 above, now -> after (goal about 65):

| Class | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- |
| Warrior | 60 -> 58 | 71 -> 60 | 80 -> 64 | 74 -> 48 | 85 -> 52 | 94 -> 73 |
| Holy warrior | 27 -> 37 | 33 -> 36 | 45 -> 44 | 56 -> 54 | 54 -> 32 | 90 -> 78 |
| Priest | 77 -> 82 | 82 -> 74 | 89 -> 80 | 92 -> 77 | 96 -> 85 | 98 -> 90 |
| Rogue | 50 -> 51 | 74 -> 68 | 92 -> 83 | 89 -> 72 | 90 -> 69 | 92 -> 65 |
| Scout | 78 -> 77 | 82 -> 78 | 94 -> 89 | 90 -> 75 | 85 -> 55 | 83 -> 49 |
| Mage | 59 -> 58 | 73 -> 67 | 90 -> 67 | 92 -> 60 | 90 -> 70 | 99 -> 92 |

("Now" is 500 fights a number and "after" 1,000, on different dice. A few points either
way are chance: at 50, only the holy warriors' numbers really change.)

- **Bosses can stay as they are.** All 23 from level 45 to 100, for one to four
  players, still land within 8 points of their targets, and most within 4. Kethis is won
  40 to 47% of the time by two to ten players (targets 46 to 51), on only 60 fights a team.
- **Bands below you:** the same for most classes. Holy warriors gain up to 12 points.
  **Mages lose some around 60 to 70:** a pair 9 below, at level 70, goes from 77 to
  55%. The simulator's mage never casts Thunderclap before 75, so a person should do
  better than both numbers. From 80 mages still win 99% or more.
- **Plain shop gear:** a monster 3 above, with A alone, is won 15 to 28% of the time
  past 50. Now it's 28% at 60, 35% at 80 and 52% at 100. Even fights don't change.

## 4. What it doesn't fix

- **Holy warriors stay weak at 90** (32%), until Judgment at 95.
- **Mages at 95 to 100 stay too strong:** 87% against a monster 5 above at 100.
  That's Skyfall, which the user asked to have made stronger (question 3).
- **Priests stay strong,** 74 to 90%. I haven't tried a trim for them.
- **Scouts slide** from 89% at 70 to 49% at 100.
- **Level 40 is a little hard** (53%), most of all for holy warriors (36%) and mages
  (40%). Nothing here touches it.

## 5. What else was tried

Averages at level 90, 500 fights each:

| Instead of A | Even / 3 above / 5 above |
| --- | --- |
| Nothing | 97/83/59 |
| **A: 0.1 a level** | 97/61/25 |
| 0.08 a level | 97/66/30 |
| 0.12 a level | 97/58/20 |
| Monsters gain +0.1 more Attack and Defence a level | 94/71/40 |
| The same, +0.2 | 85/50/28 |
| Monsters have 1% more Hits for each level past 50 | 88/54/27 |
| Monsters do 1% more damage for each level past 50 | 83/51/23 |

Making the monsters themselves stronger, the idea in the handoff, makes even fights
too hard before it fixes the rest. It would also mean setting the bosses again.

## 6. Questions for the user

1. **How fast should the gap grow?** 0.1 a level (recommended), 0.08 (gentler) or 0.12
   (closer to "under 20%" against 5 above).
2. **How much help for holy warriors?** +40 Hits and +8 damage by 80 (recommended). Or
   +20 Hits and +8 damage by 60: about the same up to 80, but 26% rather than about
   33% at 90, against a monster 3 above.
3. **Skyfall?** Leave it, since you asked for it to be strong (recommended). Or make it
   half as strong again as first built, not double: against 3 / 5 above at 100, about
   86/73%, not 91/87%.

## 7. How it would be built

- `server/combat-rules.js`: `levelGap`, `arcaneFocus`, `classExtraHits` and
  `holyWeaponDamage`. The simulator's own copy of the gap (`sim/built.js`) too.
- Arcane focus's description, its test, new tests for A and C, and a line in the help
  about monsters above your level.
- Existing characters get the changes by themselves. Nothing in saves changes.
- Then measure the built game again. Nothing below level 41 changes, so the three
  fingerprints should stay the same.

**Not measured:** real players, holy warriors of Ilomadar and Krakatal (the runs used
Praxas), groups against ordinary monsters above them, and whole dungeon visits.

## 8. As built

The user's picks: the gap grows by 0.12 a level, holy warriors get the full +40 Hits and
+8 damage by 80, and Skyfall is 1.5 times its first strength, not double.

| Your level | up to 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- |
| Harder for each level it is above you | 3% | 4.2% | 5.4% | 6.6% | 7.8% | 9% |

Win % alone in found gear, even / 3 above / 5 above, 1,000 fights a number, measured on
the built game:

| | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- |
| **Average** | 91/61/25 | 95/61/22 | 97/70/26 | 97/61/17 | 97/55/14 | 99/66/22 |
| Warrior | 94/58/23 | 96/56/15 | 99/60/14 | 98/42/6 | 99/46/4 | 100/61/6 |
| Holy warrior | 85/37/8 | 91/36/5 | 93/42/4 | 98/50/2 | 98/24/0 | 100/68/14 |
| Priest | 98/82/41 | 98/73/30 | 99/79/25 | 100/77/22 | 99/86/19 | 100/85/23 |
| Rogue | 87/51/18 | 96/63/26 | 99/83/34 | 98/71/17 | 99/62/14 | 100/60/14 |
| Scout | 94/77/36 | 96/74/29 | 99/88/41 | 97/67/15 | 97/47/4 | 98/38/2 |
| Mage | 88/58/25 | 90/65/27 | 95/68/39 | 93/56/42 | 92/66/43 | 96/83/71 |

The 23 bosses from level 45 to 100 still land within 9 points of their targets.

**Two side effects the draft missed:**

- **Kethis is harder for big groups,** because the mages do less. The draft's check used
  too few fights to show it. Average of two runs, 250 fights for each team, on the same
  dice before and after:

  | Players | 5 | 6 | 7 | 8 | 9 | 10 |
  | --- | --- | --- | --- | --- | --- | --- |
  | Target | 48 | 48 | 48 | 48 | 48 | 51 |
  | Before | 48 | 45 | 46 | 53 | 45 | 53 |
  | Now | 43 | 41 | 34 | 39 | 40 | 46 |

  **Fixed the same day** (the user: "Lower his Hits"), for five or more players only.
  Checked on new dice, 600 fights for each team (1,200 for five players):

  | Players | 5 | 6 | 7 | 8 | 9 | 10 |
  | --- | --- | --- | --- | --- | --- | --- |
  | Hits before | 644% | 866% | 1050% | 1292% | 1412% | 1597% |
  | Hits now | 628% | 850% | 1013% | 1262% | 1384% | 1576% |
  | Won now | 51% | 50% | 49% | 48% | 50% | 51% |

  What he pays follows his Hits, so it drops by 1 to 4% for those groups.
- **Mages in plain shop gear lose far more even fights:** 59% won at 60, 48% at 80 and
  47% at 100. It was 68, 80 and 96%. In found gear they win 90 to 96%. For the
  other classes nothing about even fights changed, except that holy warriors do better.

**Code:** `levelGap`, `levelGapPct`, `holyGrowth`, `ARCANE_FOCUS` and `SKYFALL_MULT` in
`server/combat-rules.js`; the descriptions of Arcane focus and Skyfall; a line in the
fighting help. Tests in `test/class-balance.test.js`, `level-45` and `level-95`. The three
fingerprints are the same. Not played by a person.

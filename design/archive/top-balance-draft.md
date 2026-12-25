# Class balance at the top, levels 70 to 100

**Status: approved and built, 24 December 2026.** Sections 1 to 6 are the draft as proposed;
section 7 has the user's picks and the built game's numbers. The user picked "Class balance
at the top (Recommended)" as the next piece. It follows `high-level-draft.md`.

The goals are the same as before: alone in found gear, win about 95% of even fights, 65%
against a monster 3 levels above you, and under 20% against one 5 above.

## 1. What's wrong, and why

Win % against a monster 3 above / 5 above, today:

| Level | 85 | 90 | 95 | 100 |
| --- | --- | --- | --- | --- |
| Warrior | 48/7 | 47/5 | 62/8 | 62/7 |
| **Holy warrior** | 31/0 | 24/0 | 70/14 | 67/15 |
| Priest | 83/28 | 83/23 | 85/17 | 82/22 |
| Rogue | 67/21 | 63/15 | 57/14 | 58/15 |
| **Scout** | 60/9 | 46/6 | 40/3 | 36/3 |
| **Mage** | 53/39 | 61/50 | 77/72 | 81/77 |

- **Mages: spells never miss.** Each level a monster is above you makes your blows miss
  more, and since 23 December that grows past level 50. Spells ignore it. At 100, going
  from 3 above to 5 above cuts a warrior's damage by about half. A mage's stays the same
  (417 and 418 a fight).
- **Holy warriors: they miss the most.** At 90, only about 30% of their plain swings land
  against a monster 3 above. At 95 they get Judgment, one blow that can't miss and does
  double, and jump from 24 to 70%.
- **Scouts: their damage falls behind.** Monsters gain about 4 Hits a level. A scout's
  Dexterity stops at 25, and nothing else makes up for it.

## 2. The proposal

**A. Mages: spells do a little less to monsters above you.** From level 50 up, and only
for monsters above your level:

| Your level | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- |
| Less spell damage, for each level it is above you | 0.4% | 0.8% | 1.3% | 1.7% | 2.1% |

So a monster 5 above a level 100 mage takes about 10% less. Skyfall itself doesn't change,
since you've asked for it to be strong.

**B. Holy warriors: +6 Attack, growing in from 80 to 90.** That's 12% more likely to hit.
**Judgment does half as much again, not double,** so that 95 and up don't become too easy.

**C. Scouts: up to +8 damage with bows and guns, growing in from 70 to 100.** It would be
part of Steady hand, which they already have.

Warriors, rogues and priests don't change.

## 3. What it does

Now -> after, 3 above / 5 above, 350 fights a number, on dice that weren't used to choose it:

| Level | 85 | 90 | 95 | 100 |
| --- | --- | --- | --- | --- |
| Holy warrior | 31/0 -> 47/2 | 24/0 -> 51/2 | 70/14 -> 78/10 | 67/15 -> 73/8 |
| Scout | 60/9 -> 74/18 | 46/6 -> 69/13 | 40/3 -> 68/13 | 36/3 -> 67/15 |
| Mage | 53/39 -> 49/21 | 61/50 -> 47/24 | 77/72 -> 71/53 | 81/77 -> 70/45 |

- **Even fights** stay at 89 to 100% won.
- **Read these as within about 8 points.** The gear each test character finds is random.
  The mage's 53 at level 95 was 37 in another run with the same change.

**Bosses get a little easier.** The average over the test teams, now -> after (150 fights a
team; the holy warrior had +8 Attack here, so this is slightly generous):

| Boss | 1 player | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Ymra (80) | 34 -> 35 | 64 -> 65 | 69 -> 70 | 72 -> 76 |
| Khor-Tae (90) | 34 -> 37 | 67 -> 71 | 73 -> 73 | 75 -> 80 |
| Hessik (90) | 32 -> 38 | 84 -> 88 | 84 -> 88 | 90 -> 94 |
| Sessarine (100) | 33 -> 36 | 64 -> 69 | 71 -> 75 | 71 -> 77 |
| King from the Songs (100) | 29 -> 31 | 64 -> 69 | 69 -> 74 | 70 -> 78 |

**Kethis gets too easy for big groups:** 49 -> 71% for eight players, and 48 -> 72% for ten.
Five stay at about 60%. (Only 60 fights a team.) His Hits for six or more would have to go
up again, as part of this piece.

## 4. What it doesn't fix

- **Priests are the strongest class alone,** and by far against bosses: they win 80 to 95%
  of the time alone against the five bosses above. The others win 0 to 46%.
- **Mages almost never beat those bosses alone** (0 to 3%), because the fight outlasts
  their Power.
- **Mages stay above the goal** against monsters 5 above at 95 to 100, because of Skyfall.
- **Holy warriors at 80** (41 to 50% against 3 above) and **warriors at 80 to 90** (43 to
  50%) stay a bit under.

## 5. What else was tried

200 fights a number, 3 above / 5 above:

| Tried | Result |
| --- | --- |
| Spells suffer the whole gap, like blows | Mages win 6 to 26% against 3 above. Far too harsh |
| Half the gap | 29 to 46% against 3 above. Too harsh |
| 3% less a level at 100, instead of 2.1% | 100: 59/24, but only 40/15 at 80 |
| 1.5% less, and Skyfall at its first strength | 51/38 at 80, 49/27 at 90, 59/32 at 100 |
| Holy warriors +8 Attack, Judgment still double | 60/6 at 90, but 90/42 at 100 |
| Holy warriors +25 Hits, or +5 damage | 27 to 38% against 3 above at 90. Misses are the problem |
| Scouts +8 Attack instead of damage | 62/10 at 90 and 70/12 at 100. About as good |

## 6. How it would be built

- `server/combat-rules.js` holds the numbers. A is one line in `spellDamage`
  (`server/skills.js`), B is in `attackValue` (`server/combat.js`), and C is in `steadyHand`.
- The descriptions of Judgment and Steady hand change, and so does the line in the fighting
  help about monsters above you.
- Existing characters get it by themselves. Nothing in saves changes, and nothing changes
  below level 51.
- Kethis's Hits are set again for big groups. The other 22 bosses from 45 up are measured,
  and I'd show you any that end up more than 9 points off their target.

**Not measured:** real players, holy warriors of Ilomadar and Krakatal, plain shop gear, and
groups of ordinary monsters.

## 7. The user's picks, and as built (24 December 2026)

1. **Mages:** "2.1% less a level (Recommended)".
2. **Holy warriors:** "+6 Attack, trim Judgment (Recommended)".
3. **Scouts:** "Up to +8 damage (Recommended)".
4. "Build it (Recommended)", with more Hits for Kethis for groups of six or more.

The built game, even / 3 above / 5 above, 300 fights a number:

| Level | 60 | 70 | 80 | 85 | 90 | 95 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Warrior | 97/57/19 | 99/64/16 | 98/44/5 | 99/49/4 | 99/47/4 | 100/64/7 | 100/66/6 |
| Holy warrior | 88/37/6 | 93/37/5 | 98/51/2 | 99/48/1 | 98/53/4 | 100/83/15 | 100/81/9 |
| Priest | 98/75/34 | 100/76/26 | 99/81/23 | 99/83/24 | 100/84/22 | 100/84/17 | 100/84/27 |
| Rogue | 93/69/29 | 99/79/36 | 99/64/19 | 100/65/22 | 98/63/16 | 100/61/15 | 99/59/13 |
| Scout | 92/78/28 | 100/91/43 | 99/80/28 | 99/72/17 | 99/66/11 | 100/73/17 | 100/71/16 |
| Mage | 88/57/21 | 95/57/31 | 88/46/18 | 93/43/29 | 91/59/26 | 96/68/40 | 99/68/43 |

**Kethis,** win % by players, 400 fights a team:

| Players | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Target | 30 | 47 | 46 | 46 | 48 | 48 | 48 | 48 | 48 | 51 |
| Won now | 34 | 46 | 46 | 54 | 61 | 51 | 50 | 48 | 52 | 49 |
| Hits, before | 63% | 182% | 283% | 485% | 628% | 850% | 1013% | 1262% | 1384% | 1576% |
| Hits, now | same | same | same | same | same | 876% | 1043% | 1300% | 1426% | 1655% |

- **Five players win too often against Kethis:** 58% in a bigger run (800 fights a team). It
  was 46% before this piece, and the target is 48. The user, 24 December
  2026: "Leave five alone".
- **The other 23 bosses from level 45 up** are within 10 points of their targets, most
  within 4. The furthest is Sessarine against four players: 78% in a bigger run, target 70.

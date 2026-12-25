# The keep without a priest

**Status: approved and built, 24 December 2026.** The user picked "The keep without a priest",
then "Fix it" and "Leave them" (the keep's bosses). Sections 1 to 4 are the draft as proposed;
section 5 has what was built.

## 1. What was wrong

Four players without a priest were measured finishing only 18% of their visits to Shut-Gate
Keep, and a scout and a mage 20%. The keep's bosses turn out not to be the reason. From a fresh
start, a four without a priest beats each of the four minibosses 93-99% of the time.

There were three causes:

1. **A bug in the game.** If a friend lands the killing blow, your own fight never ends. Your
   next fight carries on from it, so your once-a-fight skills are still used up: Second wind,
   Vanish, Quicken, Quickshot, Pin, Heartseeker, Last stand, Sanctuary, Judgment and Skyfall.
   They come back once you finish off a fight's last foe yourself, flee or die. A fresh coat of
   venom isn't started either.
   - Shown with typed commands: a warrior uses Second wind, a friend kills the rat, and five
     minutes later a new fight says "You have already used Second wind in this fight."
   - It affects every group fight in the game, not only the keep. It has been there since before
     24 December's changes. Playing alone isn't affected.
2. **The test mage played badly.** That was put right with the boss strengths (notes 7.42).
3. **Two faults in the visit test.** After a bad fumble the test players never picked their
   weapon up, and fought on bare-handed. Scouts set their snare only once a visit.

## 2. What the fix does

100 visits for each team, level 75, in the gear they'd have found by then. "Finish" gives up
after three deaths for each player. The numbers can be off by 5 to 10 points by chance.

| Team | Finish, game as it is | Finish, bug fixed | Deaths a visit, before and after |
| --- | --- | --- | --- |
| Warrior, priest | 99% | 99% | 1.1, 1.3 |
| Rogue, priest | 93% | 93% | 2.2, 1.9 |
| Warrior, mage | 76% | 89% | 3.6, 2.7 |
| Scout, mage | 66% | 75% | 3.9, 3.3 |
| Warrior, mage, priest | 99% | 99% | 2.6, 1.5 |
| Holy warrior, scout, rogue | 92% | 97% | 5.7, 5.0 |
| Warrior, mage, scout | 71% | 91% | 6.6, 4.9 |
| Warrior, rogue, mage, priest | 99% | 100% | 4.0, 2.3 |
| Holy warrior, rogue, scout, mage | 65% | 86% | 10.3, 8.8 |

Both columns already have the visit test's own two faults put right.

## 3. What I'd do

1. **Fix the bug.** On the next tick of the clock, a fight with nobody left in it ends, and the
   player sees "The fight is over.", a line the game already has for this. It's four lines in
   `server/combat.js`. Tried in a copy: all 1,222 tests and the three fingerprints pass
   unchanged. It would get a test of its own.
2. **Fix the visit test** in `sim/group-skills.js`: pick weapons up, and set the snare again.
3. **Leave the keep's bosses alone.** Teams without a priest would finish 75-97% of visits, and
   teams with one 93-100%. A priest still makes it safer and quicker: four with one lose about
   2 lives, and four without about 9. That's an uneven matchup, not a wall.

The boss targets don't move, because single boss fights were always measured with every skill
ready. The fix makes the real game match them.

## 4. Not measured

- Real players.
- Whole visits to the other dungeons. Their old visit numbers have the same faults, so they are
  probably too low for groups.

## 5. As built

- The bug fix is in `fightTick` (`server/combat.js`), with a test in `test/level-65.test.js` that
  fails without it. The visit test's two faults are fixed in `sim/group-skills.js`.
- A second 100 visits for each team, on the finished code, agree with section 2 except for the
  pairs with a mage, which came out lower: a warrior and a mage 80%, a scout and a mage 65%.
  Over both runs those are about 85% and 70%, so "75-97%" in section 3 was a little high for the
  scout and the mage. Four without a priest finished 82%, and teams with a priest 99-100%.
- Alone, in the same run: 83% (mage) to 96% (holy warrior, rogue).

# Boss moves

**Status: approved and built, 23 December 2026.** The user said "draft the boss moves",
the second of five suggested improvements, then "Build it", with all three of section 8's
recommendations. Section 9 is what was built, with its measured numbers.

## 1. What's wrong

Of the 36 bosses, only Kethis does something you have to think about. The dead keeper
wails and the ritualist slows you, and the rest differ in Hits, damage and weaknesses.
So most boss fights are played the same way from start to finish.

## 2. The idea

Four bosses get one move each: the last boss of each dungeon. Each move has a warning
and an answer.

1. **The warning.** In the fourth round of your fight, the boss does something you can
   see, in yellow.
2. **You have two rounds** (8 seconds) to type an answer, or click it.
3. **The move lands** in the sixth round, instead of the boss's usual attack. Then it
   all starts again, so there's a move every six rounds.

**Two new commands, for everybody:**

- **"dodge"** gets you out of the way of something aimed at you.
- **"brace"** keeps you on your feet when something hits the whole room.

The right answer always works, with no dice. It uses your turn in the round the move
lands. The wrong answer uses your turn too, and the move still gets you. You can change
your answer until then. A skill you've already picked waits for your next turn.

The warning never says which to type. The words show you, and it's the same move every
time, so you learn it. "help dodge" and "help brace" explain the difference.

## 3. The four moves

Damage is for each move that lands. Armor doesn't lower it, as with Kethis's breath.

### Havel Krupa (16): dodge

He's a trapper.

- **Warning:** Krupa hooks a loop of wire off his belt, and looks at your feet.
- **Lands:** The loop goes tight round your ankle, and Krupa pulls. (6-12 damage, and you
  lose your next turn.)
- **Dodged:** You step out of the loop as it closes. Krupa winds it back in.
- **Who:** the person he's fighting.

### Grell (25): brace

The long table is the one already in the hall.

- **Warning:** Grell gets a shoulder under the end of the long table.
- **Lands:** The table comes down the hall on its side and takes your legs away.
  (4-8 damage, and you lose your next turn.)
- **Braced:** You set your feet and stop your end of the table with both hands.
- **Who:** everybody fighting Grell.

### Captain Uzhda Krazhul (50): dodge, or deal with Dhorg

Her brother watches what she's going to do, and does it too.

- **Warning:** Captain Krazhul puts the silver call to her lips and looks at you. Dhorg
  looks at you as well.
- **Lands:** They come at you from both sides at once. (29-45 damage.)
- **Dodged:** You get out from between them, and they nearly walk into each other.
- **Who:** the person she's fighting.
- **Another answer:** it takes two. If Dhorg is dead, held or stunned, there's no move.
  The first time after he dies, she blows the call and nobody comes.

### Vigmar Shut-Gate (75): brace

- **Warning:** Vigmar takes the hammer in both hands and lifts it as high as the roof
  lets him.
- **Lands:** The hammer hits the floor, and the floor throws you down. (14-22 damage, and
  you lose your next turn.)
- **Braced:** You bend your knees and ride it out. Vigmar takes a moment to straighten
  his.
- **Who:** everybody fighting Vigmar.

## 4. How it fits with skills

- **Stunning or holding the boss** when the move is due stops it for everybody. That
  gives Shield bash a good moment to be used.
- **Sanctuary** keeps it off whoever is under it.
- **Challenge and Guard don't move it.** It goes for whoever was warned.
- **Last stand** works as usual.
- **The buttons:** Dodge and Brace appear beside Flee and Drink, only in a fight with a
  boss that has a move. They're both there every time, so they don't give it away.
- **The Foes box** shows "getting ready" beside the boss, until the move lands.

## 5. What it does to the odds

I tried it on a scratch copy of the game: 300 fights for each team, in found gear, with
the new boss Hits. Average wins:

| Boss | Players | Now | Never answers | Half the time | Every time |
| --- | --- | --- | --- | --- | --- |
| Krupa | 1 / 2 / 3 / 4 | 70 / 68 / 71 / 72% | 51 / 58 / 62 / 63% | 59 / 64 / 71 / 73% | 69 / 70 / 77 / 78% |
| Grell | 1 / 2 / 3 / 4 | 71 / 71 / 71 / 68% | 62 / 58 / 55 / 48% | 70 / 63 / 61 / 57% | 72 / 71 / 71 / 68% |
| Krazhul | 1 / 2 / 3 / 4 | 70 / 68 / 71 / 72% | 54 / 56 / 60 / 65% | 61 / 64 / 67 / 67% | 68 / 71 / 75 / 73% |
| Vigmar | 1 / 2 / 3 / 4 | 71 / 69 / 72 / 68% | 60 / 57 / 56 / 47% | 63 / 63 / 67 / 54% | 69 / 71 / 69 / 66% |

- **If you answer every time, you win about as often as now,** near your target of
  65-75%. You lose a turn and so does the boss. So the bosses' Hits can stay as they are.
- **If you never answer, you win about 5 to 20 points less often.** You can still win.
- **It doesn't favor a class.** In an earlier test with harder moves, each class alone,
  answering every time, came within about 10 points of its wins now.
- **My first try was too hard.** With three to four times the damage from Grell and
  Vigmar, four players who never answered Vigmar won 8%.

**Not measured:** real people reading and typing in time; players who stun or hold the
boss on purpose, who would do a little better; and whole visits.

## 6. What doesn't change

- No boss's Hits, usual damage, drops or pay.
- The other 32 bosses, and every ordinary monster.
- The three fight fingerprints.

## 7. Build and test

- **In the area files:** a "move:" line for the boss, checked like the others, so more
  bosses can have one later without new code.
- **Tests:** the warning, the right and wrong answer, no answer, changing your mind, a
  stun, a hold, Sanctuary, Dhorg dead, somebody joining or leaving halfway, and the same
  for one and for four.
- **The simulator** gets a setting for how often players answer. All four bosses are then
  measured again on the real code.
- **In the browser:** Krupa and Vigmar with test characters, typing and clicking.
- **Help:** "dodge", "brace" and the dungeons page.

The clock for a move belongs to the fight, not to each player, so a group sees the
warning together. Somebody who joins after the warning is safe until the next one.

## 8. Questions for the user

1. **How plain should the warning be?** Recommended: as above. You see what the boss does
   and work out the answer. The other way is to add "(dodge)" or "(brace)" after it,
   which is easier, but then there's nothing to work out.
2. **Is 8 seconds right?** Recommended: yes, to start with. It's long enough to read a
   line and click. You're the best judge of this, and it's one number to change.
3. **Start with these four?** Recommended: yes. Play them with test characters, and if you
   like them, the nine smaller dungeon bosses and the outdoor ones can follow. The other
   way is to do all the dungeon bosses at once.

## 9. As built (23 December 2026)

- **Code:** `server/boss-moves.js` has the clock, the warning, the landing and the two
  commands. The clock is on the boss (`moveAt`, `warned`), never saved. 8 seconds and six
  rounds are `WARNING` and `EVERY_ROUNDS` at the top.
- **Area files:** `move:`, `warns:`, `lands:`, `missed:` and, for Krazhul, `together:`. The
  format is described at the top of `server/areas.js`, and the area checker checks them.
- **Alone, the warning comes after 28 seconds and the move at 36.** A round alone is 6
  seconds, not 4, so six rounds are longer. The 8 seconds to answer are the same. In a
  group it's 16 and 24.
- **Small choices made while building:** with nothing coming, "dodge" and "brace" say so
  and cost nothing. The buttons are grey until a warning, and the one you picked lights
  up. Frost or a pinning arrow that keeps the boss off you also stops a move aimed at you.
  A stun from before the warning doesn't stop it. When a move is stopped, everybody is told
  "... can't go through with it."

Measured on the real code: 300 fights for each team, in found gear, average wins
(`sim/group-skills.js --boss ... --worn=6 --answers=0`, `50` or `100`):

| Boss | Players | Never answers | Half the time | Every time |
| --- | --- | --- | --- | --- |
| Krupa | 1 / 2 / 3 / 4 | 54 / 56 / 67 / 68% | 60 / 63 / 66 / 72% | 66 / 71 / 76 / 77% |
| Grell | 1 / 2 / 3 / 4 | 63 / 61 / 54 / 51% | 67 / 66 / 62 / 61% | 71 / 71 / 70 / 70% |
| Krazhul | 1 / 2 / 3 / 4 | 58 / 56 / 64 / 62% | 64 / 63 / 67 / 66% | 70 / 70 / 74 / 73% |
| Vigmar | 1 / 2 / 3 / 4 | 59 / 61 / 58 / 51% | 65 / 64 / 65 / 60% | 72 / 71 / 69 / 69% |

**Not measured:** real people answering in time, and whole visits. The other 32 bosses
have no move yet; that waits until the user has played these four.

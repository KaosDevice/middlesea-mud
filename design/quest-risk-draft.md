# Risk in the quests' other ways

**Status: approved and built, 24 December 2026** (section 6 has the user's picks; notes
7.39). The user picked "Quest risk (Recommended)" as the next piece.

## 1. What's wrong

Story tasks can be done by fighting, sneaking, praying, reading or sometimes talking. Only
the fight can go wrong. Claude tried pray (or sneak, where there's no pray) on 66 of the 67
story tasks, as a level 5 character with 1 Hit. All 66 worked at once, and paid the same
experience as the fight.

- **Class doesn't matter.** A warrior reads as well as a mage and prays as well as a priest.
- **22 of the 33 stories are made only of these tasks,** so one word a room finishes them.
- **It wasn't a decision.** "Same as a fight" was picked for the experience in the grey
  zone. Whether a way could fail was never asked.

## 2. The proposal

**When you sneak, pray, read or talk at a story task with a foe, you roll. If it fails, the
foe attacks you.** You can fight it, which also finishes the task, or flee.

| Way | Your stat | Who it suits |
| --- | --- | --- |
| Sneak | Dexterity | Rogues, scouts, and warriors later on |
| Pray | Spirit | Priests and holy warriors |
| Read | Intellect | Mages |
| Talk ("say") | Will | Whoever has it |

**The chance is 50%, and 3% for each point of the stat over 10** (or less 3% for each point
under). Then:

- 5% less for each level the foe is above you.
- 10% less if it's a tough foe, 20% less if it's a named one.
- Sneaking adds the 15% that halflings, dusk elves and wood elves already get for hiding.
- Never under 5% or over 95%.

**The stat is your own, without gear.** With found gear, a level 99 mage has about 50
Intellect, and every roll would be 95%.

**You're told the odds first,** in words, after the hint:

> (Sneaking looks easy. Praying looks hard. Reading looks hard.)

Easy is 80% or more, fair is 60% or more, risky is 40% or more, and hard is under that.

**If it fails:**

- You see one line. Sneak: *You're nearly past when the great wolverine looks around.*
  Pray: *You pray. When you look up, the great wolverine is coming at you.* Read: *You're
  still reading when the great wolverine sees you.* Talk: *The footpad has heard enough.*
- That way is shut to you for 10 minutes, the time an area takes to refill. The others are
  still open, so nobody gets stuck.

**What stays the same:** the experience, the rewards, every story line already written, and
foes holding off until you've tried something. A task with no foe (6 of the 67) never fails.
Nor does one whose foe is dead or busy with somebody else.

**The grey zone doesn't change.** Its tasks are how new players find their class.

## 3. The numbers

Worked out from the rule, for all 61 tasks with a foe, at each quest's own level:

| Class | Sneak | Pray | Read | Best way |
| --- | --- | --- | --- | --- |
| Warrior | 73% | 31% | 31% | 73% |
| Rogue | 84% | 31% | 34% | 84% |
| Scout | 84% | 31% | 34% | 84% |
| Mage | 46% | 31% | 84% | 84% |
| Priest | 69% | 82% | 31% | 82% |
| Holy warrior | 46% | 76% | 31% | 76% |

A whole story, using only your best way, goes without a fight 56% of the time for a warrior,
61% for a holy warrior, 69% for a priest and 72% for the others.

Ten levels under the quest, the best way works 36 to 49% of the time.

**What a failure costs.** Each foe against each class, alone, at the quest's level, in found
gear, 100 fights each:

| Foe | Tasks | Warrior | Holy warrior | Priest | Rogue | Scout | Mage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ordinary | 49 | 96% | 93% | 96% | 93% | 92% | 86% |
| Tough | 3 | 95% | 97% | 99% | 89% | 56% | 52% |
| Named | 9 | 68% | 65% | 80% | 66% | 44% | 43% |

So a failure is usually a fight you win. The nine named foes are the real danger, most of
all Ghorrak in The Red Jaw (won 9 to 74% of the time).

- **These are fights to the end.** Nobody in them flees or drinks, so a person should do
  better.
- **Mages won none** against the hound in The Red Jaw or the brass sentinel in The Singing.
  Both resist fire, and the simulator's mage keeps casting Firebolt. A person can use Frost
  Dart instead: with it they won 64% against the hound and 95% against the sentinel
  (400 fights each, measured before building).

## 4. What else was looked at

- **A 60% start instead of 50%:** the best way works 82 to 90% of the time, and a mage or
  rogue gets through 81% of stories without a fight. Gentler, but failing gets rare.
- **Less experience for the other ways, with no roll:** simpler, but it makes fighting the
  only right answer.
- **Losing Hits on a failure, with no fight:** you'd rest and carry on, which is waiting,
  not risk.

## 5. How it would be built

- The chance goes in `server/combat-rules.js`, and the roll in `task()` in
  `server/quests.js`. It would roll its own dice, so scripted fights in the tests don't shift.
- The time each way was last failed is saved with the quest.
- The odds go after the hint, in "look". A line goes in the quest help.
- Tests: each way passing and failing, the 10 minutes, flee and come back, no foe, a dead
  foe, and old saves. The existing tests that sneak, pray or read would be given dice that
  pass.

## 6. The user's picks (24 December 2026)

1. **How risky?** "Start at 50% (Recommended)".
2. **What does a failure say?** "One line per way (Recommended)".
3. **Are the odds shown?** "Yes, in words (Recommended)".
4. **Build it?** "Build it (Recommended)".

**Measured in the built game,** 65,520 tries: every class and way came out within 2 points
of the table in section 3.

**Not measured:** groups, fleeing after a failure, and real players.

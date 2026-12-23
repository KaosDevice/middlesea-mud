# Faster leveling after 40

**Status: approved and built (23 December 2026), with all three recommendations
in section 7. Section 8 has what was built.** The user
asked: "draft the faster leveling after 40". It was the fourth of five suggested
improvements. Everything here is Claude's proposal, for the user to change.
Measured with `sim/leveling.js`.

## 1. What takes so long

Each level past 40 costs 85 kills, the user's pick on 15 December. That isn't what
makes the later levels slower than the earlier ones. The waiting is.

Fighting a monster of your own level alone, averaged over ten test characters:

| Level | The fight | Hits you have | Waiting for Hits and Power | One kill in all | Share spent waiting |
| --- | --- | --- | --- | --- | --- |
| 20 | 49 s | 56 | 3.3 min | 4.6 min | 72% |
| 40 | 59 s | 85 | 4.9 min | 6.4 min | 77% |
| 60 | 59 s | 116 | 6.5 min | 8.0 min | 81% |
| 80 | 56 s | 147 | 7.3 min | 8.7 min | 84% |
| 100 | 52 s | 178 | 8.2 min | 9.6 min | 86% |

You get a Hit back every 8 seconds at every level, but you have twice as many Hits
at 100 as at 40. Fights take no longer than before. From nearly dead to full takes
11 minutes at level 40 and 24 at level 100.

A campsite is three times as fast, and there's one 5 to 7 rooms from most of the
hunting past 40. So there are two sets of numbers below: for someone who always
walks back to camp when that's quicker, and for someone who rests where they stand.

## 2. What would help

Hours alone, hunting only:

| | 40 to 100, using camps | 90 to 100, using camps | 40 to 100, resting where you stand |
| --- | --- | --- | --- |
| **Now** | 359 | 66 | 699 |
| 50 kills a level instead of 85 | 211 | 39 | 411 |
| Rest speeds up, to x2.5 at 100 | 281 | 44 | 464 |
| **Rest speeds up, to x4 at 100** | **251** | **37** | **377** |
| That, and 60 kills a level | 177 | 26 | 266 |

For comparison, 30 to 40 takes 43 hours using camps.

**Fewer kills** saves the most hours for camp users, but you'd still spend most of
your time waiting. Each level would also bring fewer coins.

**Faster rest** removes the waiting and leaves the 85 kills alone.

## 3. The proposal

### Rest speeds up past level 40

Out of a fight, Hits, Stamina and Power come back a little faster with each level
past 40: twice as fast at 60, three times at 80, four times at 100. Camps and inns
are still three times as fast as anywhere else.

| Level | Rest | Empty to full, where you stand | One kill using camps, now | Then |
| --- | --- | --- | --- | --- |
| 40 | as now | 11 min | 3.6 min | 3.6 min |
| 60 | x2 | 15 min, then 8 | 4.2 min | 3.1 min |
| 80 | x3 | 20 min, then 7 | 4.4 min | 2.7 min |
| 100 | x4 | 24 min, then 6 | 4.6 min | 2.5 min |

Each ten levels would then take 37 to 49 hours, about the same as 30 to 40.

### Daily patrols pay 5% of a level

The first patrols, at levels 5 to 12, pay 3 to 14% of a level. The twelve past 40
pay about a third of one kill:

| Patrol | Level | Experience now | Then |
| --- | --- | --- | --- |
| Break the Raid | 43 | 135 | 1,850 |
| The Overseers | 47 | 75 | 2,000 |
| Cut the Traces | 53 | 190 | 2,250 |
| The Choir | 57 | 85 | 2,400 |
| Back to Bed | 63 | 300 | 2,700 |
| Rest, Bosun | 69 | 700 | 2,950 |
| Fewer Backs | 74 | 440 | 3,150 |
| The Brass Voice | 76 | 250 | 3,250 |
| Off My Rice | 82 | 260 | 3,500 |
| The Night Round | 86 | 280 | 3,650 |
| Wrong Wolves | 92 | 300 | 3,900 |
| Closing Time | 96 | 310 | 4,100 |

That's about four kills' worth each, once a day. Their coins stay the same. It
matters most to someone who only plays a little each day.

### Both together

Days from 40 to 100, alone, using camps, with the stories and two patrols a day:

| | Now | Faster rest | Patrols at 5% | Both |
| --- | --- | --- | --- | --- |
| An hour a day | 319 | 226 | 209 | **165** |
| Three hours a day | 110 | 77 | 93 | **68** |

These are estimates. The time spent on a patrol is counted as ordinary hunting.

## 4. What else it changes

- **Fights are the same.** Only Stamina comes back during a fight, and that isn't
  part of this. A monster you run from is back to full Hits once nobody is fighting
  it, so faster rest doesn't let you wear one down.
- **Dungeons take less time.** At level 75, visits to the keep took about half as
  long. How often teams finished stayed within what chance explains, except for a
  lone priest: 100% now and 95% with faster rest (180 visits each). Claude doesn't
  know why, and would find out before building it.
- **Drops per level stay the same,** because the kills do. So the bosses, just set
  for the gear a player finds by their level, don't need changing.
- **Coins per level stay the same, but come in faster.** Gear and training would
  take fewer hours to pay for: near level 100, about half as many as now.
- **Priests gain the least** and warriors and mages the most. Using camps, a priest
  goes from about 295 hours to 230, a warrior from 416 to 275, and a mage from 445
  to 276. The classes end up closer together.
- **Healing draughts and the temple** matter less at high levels.

## 5. How it would be built

- One rule in `server/combat-rules.js` for how fast rest is at each level, used
  where the game gives Hits, Stamina and Power back.
- "rest" and the help pages say "a Hit about every 8 seconds". "rest" would give
  your own rate, and the help would say it speeds up past 40.
- New experience for the twelve patrols in `server/quest-script.js`.
- Tests for the rate at 40, 41, 80 and 100, at camp and away from it, and for each
  patrol's pay.

## 6. Not part of this

- **Levels 1 to 40.** Waiting is 63-77% of the time there too.
- **Patrols from 16 to 33,** which pay 0.4-4% of a level.
- **The stories.** All of them past 40 together are worth 357 of the 5,100 kills.

**Not measured:** groups, real players, draughts, a priest's healing between fights,
dying, and dungeons as a way to level.

## 7. For the user to decide

1. **How much faster should rest get?** Up to four times at level 100
   (recommended), or a gentler two and a half times.
2. **Should kills per level stay at 85?** Yes (recommended), or drop to 60 as well,
   which makes 40 to 100 about 177 hours using camps.
3. **What should patrols past 40 pay?** 5% of a level (recommended), 10%, or as now.

## 8. As built

- `restSpeed` in `server/combat-rules.js`: 1 up to level 40, then 1/20 more each
  level. `game.tick` uses it for all three, on top of the camps' three times.
- "rest" gives your own rate, and the healing help page says it speeds up past 40.
- The twelve patrols pay what section 3 lists. Their coins didn't change.
- **Claude's addition:** below a patrol's level you get the same share of your own
  level, not the full amount. A patrol only needs you to help with one kill, so
  without this a level 20 character with strong friends would have earned nearly
  half a level a day from one patrol.
- Tests in `test/leveling.test.js`.

**The lone priest was a mistake in the simulator, not the game.** It stopped every
fight after 20 minutes and walked the priest to camp with the boss still attacking.
Lone priests fight slowly enough to reach that. With the limit at 200 minutes, a
lone priest finishes the keep 92% of the time with the old rest and 91% with the
new, and visits take 18 minutes instead of 25. **So the 100% for a lone priest in
`boss-gear-draft.md` was too high.** Boss fights had a limit too, of 200 rounds.
Without it, the 36 bosses' win rates move by 4 points at most, and most don't move,
so their strengths stay as they are.

# How often players should beat the bosses outside the dungeons

Built 23 December 2026. The user: "now extend the win-rate targets to fights
outside the dungeons". The targets themselves come from `dragon-draft.md`,
section 5.

## 1. What was wrong

There are 22 named monsters outside the dungeons. Each had one strength, however
many players fought it. Measured at the boss's own level, 200 fights for each
team, in plain gear:

| Players | Won, before |
| --- | --- |
| 1 | 0-5% for most classes (a priest up to 48%, a mage up to 18%) |
| 2 | 0% to 100%, depending on the classes |
| 3 | 90-100% against most; 30-99% against the huge ones |
| 4 | 95-100% |

No single strength can suit one player and four.

## 2. What the user picked

- **"Fit the group":** a boss's strength follows how many are fighting it. It gets
  tougher if more join, and never weaker during that fight.
- **Alone, "20-40%, like Kethis".**

Claude's choices, for the user to change:

- **Main bosses aim for 65-75%:** the mastodon, the war-leader, the blood-cult
  warlord, Ghorrak, Grandmother Maw, the First Overseer, the Coiled Saint, Ymra,
  both warlords on the border, the King from the Songs, Sessarine, and the
  lighthouse's two cellar bosses (measured with their guard first, and no rest).
- **Lesser ones aim for 80-90%:** the lighthouse's two lamp room bosses, Vukh,
  Dhol, the Speaker, Skarn, Ozh-Rin and Hessik.
- **Healing someone in the fight counts as joining it.** Otherwise a priest could
  stand outside the fight and heal for free.
- **What a boss pays doesn't change,** alone or in a group.
- **If you fall or flee while others fight on, you can't go back** until that fight
  is over, as with the dungeons' bosses ("shuts:"). Without it no strength works:
  the menhirs are 4 to 13 rooms away, and groups of three and four who walked back
  in won 99-100% (pairs 83-100%).

## 3. How it works

In an area file, `fits:` on a monster with no `lair:` (hits and damage only, for
one, two, three and four players). `combat.js`: `fitsFight`, `fitPct`,
`setStrength`, `joinsFight`. It counts everyone who has fought it, or healed
someone fighting it, since the fight began. Its wounds stay when it grows. Past
four players, each one adds as many Hits as the fourth did. When nobody is left it
heals, and it's as strong as for one again.

Hits are shares of the boss's old Hits. Blows are 100% of the old damage alone
(115% for the huge ones) and 140% for groups. Harder blows and fewer Hits brought
the classes closer together.

## 4. As built

**Hits went up again on 23 December 2026: see `boss-gear-draft.md`, section 9.**

400 fights for each team on a new seed, one try each, at the boss's level in plain
gear (`sim/group-skills.js --named`). Averages over 6 single classes, 6 pairs, 4
threes and 4 fours. Hits are for 1/2/3/4 players.

| Boss (level) | Hits | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| enraged mastodon (12) | 45/62/138/232% | 29% | 69% | 67% | 71% |
| scaled ritualist (16) | 22/48/112/203% | 30% | 71% | 70% | 69% |
| dead keeper (16) | 41/48/100/177% | 33% | 85% | 88% | 83% |
| drowned captain (16) | 23/49/112/203% | 30% | 72% | 73% | 71% |
| scaled expedition leader (17) | 45/54/113/190% | 28% | 85% | 85% | 84% |
| beastman war-leader (21) | 61/89/177/284% | 32% | 71% | 71% | 73% |
| blood-cult warlord (26) | 51/73/146/228% | 29% | 69% | 69% | 74% |
| Ghorrak Torvah-Bane (38) | 59/80/168/264% | 30% | 70% | 68% | 71% |
| Captain Zaghra Vukh (45) | 53/58/123/203% | 29% | 83% | 85% | 85% |
| Grandmother Maw (50) | 22/36/72/117% | 31% | 70% | 70% | 73% |
| Urzhan Dhol (54) | 45/44/103/168% | 30% | 87% | 85% | 87% |
| First Overseer (60) | 24/37/74/139% | 29% | 74% | 73% | 73% |
| Speaker (63) | 47/55/120/222% | 33% | 86% | 83% | 86% |
| Coiled Saint (70) | 27/43/90/168% | 29% | 73% | 70% | 69% |
| Marshal Skarn (73) | 53/59/136/258% | 31% | 86% | 83% | 88% |
| Ymra Never-Knelt (80) | 26/44/90/168% | 32% | 71% | 72% | 73% |
| Ozh-Rin Two-Tongues (83) | 57/63/132/271% | 30% | 84% | 86% | 85% |
| Khor-Tae Gate-Eater (90) | 27/46/90/171% | 29% | 70% | 74% | 72% |
| Yagh-Seo the Patient (90) | 25/44/92/171% | 35% | 72% | 68% | 72% |
| Hessik the Steward (90) | 63/70/152/300% | 31% | 86% | 82% | 86% |
| King from the Songs (100) | 30/59/113/200% | 32% | 71% | 70% | 68% |
| Sessarine, the First Singer (100) | 28/50/101/177% | 31% | 73% | 67% | 69% |

- **Which classes you bring still matters.** Alone, a mage wins 0-13% against most
  of them, 26-36% against three, and 80-86% against Ghorrak and the war-leader,
  who are weak to fire. A lone priest wins about 40-75% from level 45 up. Among pairs the range is about
  33% to 100%.
- **Five and six players** win 70-96%: a little more often than four, most of all
  against the lesser bosses.
- **Not measured:** real players and their better gear; groups of mixed levels;
  characters above the boss's level, who will win more, as before.
- **A drawback:** a low-level friend who joins in makes the boss as much stronger
  as anyone else would.

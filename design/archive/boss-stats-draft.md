# Bosses set with the stats players really have

**Status: built (23 December 2026).** The user said "Fix bosses first", after being
told that the boss simulator counted gear twice (`test-characters-draft.md`, section 12).
The targets, and the damage, are the ones agreed before. Only Hits moved, and they came
down. **These numbers replace the ones in `boss-gear-draft.md`, section 9, and in the
older drafts.**

## What was wrong

The simulator's characters had stats that already held a guess at the bonuses from gear.
In found gear, the real bonuses were then added on top, and nothing stopped at the cap
of 25. A level 100 warrior had 46 Strength before gear, and has 25 in the game. So the
bosses were set for players far stronger than any real one can be.

The "plain gear" runs before that had the same guess in them, so they were never quite
plain. `sim/group-skills.js` now uses only what raises give whenever `--worn` or
`--prizes` is given (`--worn=0` for plain shop gear). Without either, it still uses
the guess, which stands in for gear.

## The bosses now

For 1 / 2 / 3 / 4 players. "Won" is on fresh dice, 200 fights for each team, in found
gear at 6 drops in each five levels. Two targets mean alone, then in a group.

| Boss (level) | Hits before | Hits now | Target | Won |
| --- | --- | --- | --- | --- |
| the enraged mastodon (12) | 48/64/148/248% | 39/56/123/211% | 30, 70 | 34 / 69 / 74 / 74 |
| the dead keeper (16) | 48/57/124/211% | 38/43/93/152% | 30, 85 | 29 / 81 / 87 / 85 |
| the drowned captain (16) | 31/61/139/242% | 19/45/100/182% | 30, 70 | 30 / 70 / 71 / 71 |
| the scaled ritualist (16) | 32/61/131/242% | 18/43/98/174% | 30, 70 | 32 / 71 / 70 / 71 |
| Havel Krupa (16) | 36/79/143/206% | 27/61/107/155% | 70 | 69 / 67 / 71 / 72 |
| the scaled expedition leader (17) | 55/66/134/222% | 41/50/103/171% | 30, 85 | 33 / 86 / 86 / 85 |
| the beastman war-leader (21) | 71/109/207/332% | 55/76/155/256% | 30, 70 | 30 / 73 / 68 / 66 |
| Tovik (24) | 44/104/186/291% | 32/75/143/204% | 85 | 84 / 84 / 85 / 86 |
| Yeva (24) | 29/61/136/211% | 20/41/102/152% | 85 | 86 / 83 / 82 / 87 |
| Grell (25) | 46/110/210/303% | 31/77/151/218% | 70 | 75 / 70 / 72 / 68 |
| the blood-cult warlord (26) | 63/93/181/290% | 44/65/134/209% | 30, 70 | 33 / 70 / 68 / 72 |
| Ghorrak Torvah-Bane (38) | 85/118/222/362% | 55/74/155/246% | 30, 70 | 31 / 69 / 72 / 73 |
| Captain Zaghra Vukh (45) | 79/84/169/292% | 49/51/113/184% | 30, 85 | 28 / 86 / 85 / 89 |
| Skorvug Dhazh (48) | 47/117/192/380% | 30/76/138/220% | 90 | 88 / 88 / 89 / 94 |
| Bolzhug (48) | 58/131/254/418% | 41/89/173/247% | 90 | 88 / 89 / 88 / 91 |
| Ghezhk (49) | 40/104/169/268% | 26/68/113/180% | 90 | 90 / 89 / 92 / 90 |
| Grandmother Maw (50) | 35/54/106/190% | 22/34/68/112% | 30, 70 | 30 / 69* / 71 / 71 |
| Captain Uzhda Krazhul (50) | 37/96/158/243% | 24/60/103/146% | 70 | 70 / 71 / 73 / 70 |
| Urzhan Dhol (54) | 71/77/153/272% | 45/46/104/169% | 30, 85 | 31 / 86 / 88 / 84 |
| the First Overseer (60) | 41/55/109/218% | 25/39/74/142% | 30, 70 | 27 / 71 / 71 / 72 |
| the Speaker (63) | 84/87/170/337% | 52/59/116/226% | 30, 85 | 31 / 86 / 86 / 84 |
| the Coiled Saint (70) | 46/65/137/272% | 29/46/93/177% | 30, 70 | 30 / 71 / 70 / 65 |
| Mugg (73) | 60/142/197/428% | 41/95/132/278% | 90 | 90 / 90 / 92 / 90 |
| Marshal Skarn (73) | 98/101/203/423% | 59/66/136/288% | 30, 85 | 34 / 85 / 89 / 85 |
| Drosa of Kalymnos (74) | 52/117/176/387% | 35/77/118/259% | 90 | 89 / 90 / 90 / 91 |
| Radko Giant-Killer (74) | 44/101/169/396% | 28/62/125/257% | 90 | 91 / 92 / 90 / 89 |
| Asta (75) | 46/126/155/353% | 30/86/112/222% | 90 | 90 / 87 / 90 / 89 |
| Vigmar Shut-Gate (75) | 65/165/243/448% | 44/112/157/296% | 70 | 69 / 69 / 72* / 70 |
| Ymra Never-Knelt (80) | 49/69/141/272% | 28/47/93/182% | 30, 70 | 32 / 67 / 67 / 70 |
| Ozh-Rin Two-Tongues (83) | 107/99/201/453% | 61/66/135/299% | 30, 85 | 30 / 87 / 86 / 84 |
| Khor-Tae Gate-Eater (90) | 53/72/146/303% | 31/49/96/191% | 30, 70 | 30 / 72 / 69 / 69 |
| Yagh-Seo the Patient (90) | 54/74/149/289% | 30/50/94/191% | 30, 70 | 32 / 70 / 72 / 68 |
| Hessik the Steward (90) | 119/113/234/507% | 70/77/152/324% | 30, 85 | 29 / 83 / 87 / 86 |
| Sessarine, the First Singer (100) | 54/77/159/296% | 33/54/105/192% | 30, 70 | 30 / 72 / 73 / 73 |
| the King from the Songs (100) | 56/100/177/328% | 36/67/115/213% | 30, 70 | 29 / 71 / 69 / 72 |

\* Trimmed after that check, when they came out low (61% and 64%). These are from 500
fights for each team, at almost exactly the Hits they have now.

**What dungeon bosses pay came down too:** in the dungeons a boss's experience and coins
follow its Hits, so each pays less, by about the same share. Kethis too. Outside the
dungeons, what a boss pays is the same as before. So are all the drops.

Those who fight beside a boss came down by the same share: Dhorg, Yeva's bear, Button.

### Kethis

(His Hits for five to ten players came down again the same day, after the mages were
trimmed: `high-level-draft.md`, section 8.)

| Players | Hits before | Hits now | Won |
| --- | --- | --- | --- |
| 1 | 92% | 63% | 33% |
| 2 | 267% | 182% | 48% |
| 3 | 416% | 283% | 46% |
| 4 | 693% | 485% | 44% |
| 5 | 894% | 644% | 47% |
| 6 | 1170% | 866% | 43% |
| 7 | 1459% | 1050% | 46% |
| 8 | 1794% | 1292% | 51% |
| 9 | 1961% | 1412% | 47% |
| 10 | 2175% | 1597% | about 51* |

100 fights for each team. \* For ten, worked out between 58% at 1,566% and 46% at 1,613%
(360 fights for each team at each).

### Whole visits

40 visits for each team in found gear, with real stats. "Finish" gives up after three
deaths for each player.

| Dungeon | Finished before | Finish now |
| --- | --- | --- |
| The smugglers' den | 40-100%, average 81% | 90-100%, average 98% |
| The hill fort | 5-78%, average 39% | 65-98%, average 83% |
| The *Ruin* | 0-90%, average 35% | 33-100%, average 75% |
| Shut-Gate Keep | 0-98%, average 32% | 18-100%, average 66% |

The keep is still hard for groups with no priest: four of them finish 18% of visits, and
a scout and a mage 20%. The bosses there meet their targets; the rest is the ordinary
fights and the resting. Nothing was changed for that.

**Not measured:** real players, groups of mixed levels, and each skill's own numbers,
which were set with the simulator's older ways of running.

# Bosses for players with good gear

**Status: approved and built (23 December 2026), with all three recommendations
in section 7. Section 9 has what was built.** The user
asked for it after the dungeon loot was built (`dungeon-loot-draft.md`, section 8).
Everything here is Claude's proposal, for the user to change.

## 1. What's wrong

Every boss was set against test characters in plain shop gear, with no bonuses.
Real players don't stay in plain gear. The game drops about 12 mastercrafted items
in every five levels, for someone playing alone, and each adds to a stat.

Ordinary monsters were tuned as if you had about 6 of the 9 bonus places filled
(`gear-draft.md`, section 8). The bosses were tuned as if you had none.

The bonuses grow from +1 to +9, so the gap widens with level:

| Level | A warrior's places filled, of 10 | What that adds |
| --- | --- | --- |
| 25 | 5.6 to 7.4 | Strength +4 to +5, Health +3 |
| 50 | 8 to 10 | Strength +13 to +18, Health +6 to +8 |
| 75 | 10 | Strength +37, Health +11 |
| 100 | 10 | Strength +58, Health +13 |

(Ranges are for 6 and 12 drops in each five levels; 75 and 100 are for 12.)

## 2. How often bosses are beaten today

The test characters wore what they'd have found on the way, at **half** the usual
rate: 6 drops in each five levels. That's about right for someone who plays in a
group and shares the drops. 100 fights for each team, or 60 for Kethis.

| Bosses | Target | Won in found gear |
| --- | --- | --- |
| Dungeons' last bosses, 1 to 4 players | 65-75% | 79-96% |
| Dungeons' minibosses, 1 to 4 players | 80-90% | 90-99% |
| Outside, main bosses, 2 to 4 players, up to level 26 | 65-75% | 68-89% |
| Outside, main bosses, 2 to 4 players, level 38 and up | 65-75% | 85-100% |
| Outside, lesser bosses, 2 to 4 players | 80-90% | 92-100% |
| Outside, alone | 20-40% | 32-70% |
| Kethis, alone | 20-40% | 77% |
| Kethis, 4 or 10 players | 35-60% | 99-100% |

The mastodon (level 12) is the only one near its target. The two lighthouse bosses
in the cellar are left out of this table, because this run skipped the guard you
have to fight first.

## 3. The proposal

**Raise the bosses' Hits** until teams in found gear, at 6 drops in each five
levels, win as often as the targets say. Damage stays as it is, so a fight gets
longer, and no blow gets bigger.

I tried this on twelve bosses, with one, two and four players, and on Kethis:

| Boss (level) | Hits go up by | Rounds, four players |
| --- | --- | --- |
| Mastodon (12) | 2-11% | 21 to 22 |
| Krupa (15) | 15-27% | 27 to 28 |
| Tovik, Grell (25) | 11-27% | 21-28, about the same |
| Ghorrak (38) | 36-40% | 20 to 26 |
| Vukh (45) | 40-46% | 18 to 22 |
| Ghezhk, Krazhul (50) | 36-82% | 17-23 to 23-34 |
| Radko, Vigmar (75) | 40-90% | 20-28 to 29 |
| Ymra (80) | 52-96% | 28 to 37 |
| King from the Songs (100) | 65-82% | 29 to 38 |
| Kethis (100) | 46-71% | 30 to 34 |

Rounds are for the slowest team.

## 4. What it would mean for you

How often each kind of player would win afterward, across those twelve bosses:

| | Target | Plain gear | Found gear, 6 drops | Found gear, 12 drops |
| --- | --- | --- | --- | --- |
| Main and last bosses, level 25 and under, 2 or 4 players | 65-75% | 45-69% | about 70% | 71-81% |
| Main and last bosses, level 38 and up, 2 or 4 players | 65-75% | 3-45% | about 70% | 75-81% |
| Minibosses and lesser bosses, 2 or 4 players | 80-90% | 30-68% | about 85% | 84-91% |
| Outside, alone | 20-40% | 7-23% | about 30% | 30-38% |

- **A group in plain gear loses most fights with main bosses from level 38 up.** By then nobody
  should be in plain gear, unless they sell everything they find. The dungeon help
  page would say that bosses expect found gear.
- **Better gear still pays.** Twice as many drops means winning a little more, not
  every time.
- **Which class you bring still matters,** more than gear does in some fights. Alone
  against Kethis, a scout would win 1% and a mage 2%, but a holy warrior 54%.

## 5. What else changes

- **Experience and coins.** In the dungeons, a boss pays by its Hits, so these would
  pay 11 to 90% more. Outside, what a boss pays stays the same.
- **The dungeon pieces** built today would make a full set a little stronger than
  "found gear". I'd measure that at the end, and wouldn't tune for it.
- **Nothing else moves:** ordinary monsters, gear, drops and the targets.

## 6. How it would be built

1. Find the Hits for all 35 dungeon and outside bosses, for one to four players, and
   for Kethis, for one to ten. The lighthouse's cellar bosses get their guards first.
2. Check every one again with fresh dice and more fights, and correct any that miss.
3. Try whole visits to the dungeons, since longer boss fights cost more Hits and
   Power.
4. Update the tests, the help page and the notes.

## 7. Questions for the user

1. **What gear should bosses expect?** Recommended: 6 drops in each five levels.
   Setting them for 12 would be harder on groups, who share what drops. Going only
   halfway would be kinder to plain gear, but bosses would still fall too often.
2. **Kethis too?** Recommended: yes. She's meant to be the hardest fight in the
   game, and four players in found gear hardly ever lose to her.
3. **Dungeon bosses pay more?** Recommended: let them, since the fights are longer.
   The other way is to hold the pay where it is.

## 8. What isn't known

- No real player's gear was looked at. The drop rate is the game's own, but whether
  people wear the best of it, sell it or share it is a guess.
- Quest rewards and other rare items were left out, so some players will be stronger
  than this.
- The numbers in section 3 are first tries, from 90 fights for each team (60 for
  Kethis), and need checking. Kethis is the least sure: on fresh dice, ten players
  won 66% where I'd aimed for 50%.

## 9. As built

**These numbers were too high, and have been replaced: see `boss-stats-draft.md`.**

All 36 bosses have more Hits, and the same damage as before. Anyone who fights
beside a boss (Dhorg, Yeva's bear, Button) went up by the same share. The numbers
below are from fresh dice, 250 fights for each team, for 1 / 2 / 3 / 4 players.
"Won" is in found gear at 6 drops in each five levels. The last two columns are from
100 fights. To run it again: `node sim/tune-bosses.js check 8 "."`.

| Boss (level) | Hits before | Hits now | Target | Won | In plain gear | With 12 drops |
| --- | --- | --- | --- | --- | --- | --- |
| Enraged mastodon (12) | 45/62/138/232% | 48/64/148/248% | 30, 70 | 30 / 71 / 69 / 72 | 27 / 66 / 59 / 66 | 36 / 73 / 77 / 78 |
| Dead keeper (16) | 41/48/100/177% | 48/57/124/211% | 30, 85 | 30 / 83 / 81 / 80 | 18 / 76 / 66 / 68 | 34 / 88 / 87 / 87 |
| Drowned captain (16) | 23/49/112/203% | 31/61/139/242% | 30, 70 | 31 / 72 / 67 / 70 | 20 / 55 / 49 / 48 | 36 / 76 / 76 / 77 |
| Scaled ritualist (16) | 22/48/112/203% | 32/61/131/242% | 30, 70 | 26 / 68 / 71 / 67 | 16 / 58 / 54 / 48 | 35 / 77 / 80 / 75 |
| Havel Krupa (16) | 28/60/120/184% | 36/79/143/206% | 70 | 66 / 70 / 71 / 70 | 53 / 54 / 48 / 48 | 75 / 76 / 73 / 80 |
| Scaled expedition leader (17) | 45/54/113/190% | 55/66/134/222% | 30, 85 | 25 / 85 / 86 / 86 | 16 / 67 / 69 / 72 | 35 / 90 / 88 / 89 |
| Beastman war-leader (21) | 61/89/177/284% | 71/109/207/332% | 30, 70 | 33 / 71 / 71 / 69 | 22 / 55 / 47 / 50 | 40 / 73 / 75 / 78 |
| Tovik (24) | 40/85/150/235% | 44/104/186/291% | 85 | 87 / 84 / 87 / 84 | 72 / 68 / 66 / 62 | 90 / 91 / 91 / 89 |
| Yeva (24) | 25/50/110/170% | 29/61/136/211% | 85 | 85 / 86 / 84 / 88 | 70 / 67 / 66 / 64 | 88 / 90 / 88 / 90 |
| Grell (25) | 40/85/163/255% | 46/110/210/303% | 70 | 68 / 66 / 69 / 72 | 50 / 47 / 43 / 46 | 70 / 76 / 82 / 73 |
| Blood-cult warlord (26) | 51/73/146/228% | 63/93/181/290% | 30, 70 | 31 / 69 / 69 / 72 | 11 / 48 / 43 / 42 | 41 / 76 / 80 / 82 |
| Ghorrak Torvah-Bane (38) | 59/80/168/264% | 85/118/222/362% | 30, 70 | 28 / 69 / 72 / 68 | 12 / 43 / 37 / 32 | 34 / 73 / 77 / 79 |
| Captain Zaghra Vukh (45) | 53/58/123/203% | 79/84/169/292% | 30, 85 | 28 / 84 / 82 / 82 | 12 / 57 / 59 / 51 | 34 / 90 / 89 / 87 |
| Skorvug Dhazh (48) | 34/81/138/247% | 47/117/192/380% | 90 | 88 / 89 / 93 / 89 | 70 / 67 / 67 / 57 | 92 / 94 / 96 / 92 |
| Bolzhug (48) | 46/99/173/275% | 58/131/254/418% | 90 | 91 / 92 / 89 / 91 | 74 / 72 / 63 / 60 | 94 / 93 / 93 / 93 |
| Ghezhk (49) | 31/66/110/189% | 40/104/169/268% | 90 | 91 / 90 / 90 / 89 | 77 / 64 / 60 / 62 | 96 / 95 / 93 / 92 |
| Grandmother Maw (50) | 22/36/72/117% | 35/54/106/190% | 30, 70 | 31 / 70 / 67 / 67 | 10 / 33 / 27 / 21 | 33 / 77 / 75 / 77 |
| Captain Uzhda Krazhul (50) | 27/65/110/160% | 37/96/158/243% | 70 | 71 / 67 / 70 / 71 | 49 / 36 / 33 / 22 | 76 / 76 / 78 / 77 |
| Urzhan Dhol (54) | 45/44/103/168% | 71/77/153/272% | 30, 85 | 29 / 84 / 82 / 83 | 8 / 50 / 49 / 36 | 38 / 90 / 89 / 91 |
| First Overseer (60) | 24/37/74/139% | 41/55/109/218% | 30, 70 | 29 / 70 / 68 / 68 | 6 / 34 / 30 / 13 | 31 / 76 / 80 / 81 |
| Speaker (63) | 47/55/120/222% | 84/87/170/337% | 30, 85 | 31 / 86 / 85 / 89 | 4 / 50 / 44 / 29 | 34 / 91 / 93 / 92 |
| Coiled Saint (70) | 27/43/90/168% | 46/65/137/272% | 30, 70 | 32 / 72 / 68 / 68 | 6 / 33 / 22 / 5 | 35 / 78 / 76 / 78 |
| Mugg (73) | 43/97/148/286% | 60/142/197/428% | 90 | 90 / 89 / 90 / 86 | 68 / 58 / 64 / 49 | 92 / 93 / 89 / 92 |
| Marshal Skarn (73) | 53/59/136/258% | 98/101/203/423% | 30, 85 | 28 / 84 / 85 / 84 | 6 / 45 / 39 / 18 | 34 / 89 / 88 / 90 |
| Drosa of Kalymnos (74) | 35/76/131/252% | 52/117/176/387% | 90 | 88 / 91 / 90 / 91 | 64 / 60 / 62 / 45 | 92 / 94 / 93 / 89 |
| Radko Giant-Killer (74) | 28/58/131/252% | 44/101/169/396% | 90 | 89 / 90 / 91 / 89 | 66 / 63 / 71 / 39 | 92 / 94 / 90 / 91 |
| Asta (75) | 31/80/112/225% | 46/126/155/353% | 90 | 89 / 89 / 92 / 86 | 64 / 54 / 67 / 38 | 91 / 94 / 93 / 93 |
| Vigmar Shut-Gate (75) | 45/105/155/305% | 65/165/243/448% | 70 | 67 / 68 / 66 / 71 | 36 / 31 / 22 / 15 | 71 / 76 / 75 / 72 |
| Ymra Never-Knelt (80) | 26/44/90/168% | 49/69/141/272% | 30, 70 | 29 / 71 / 70 / 72 | 7 / 31 / 20 / 7 | 34 / 75 / 80 / 77 |
| Ozh-Rin Two-Tongues (83) | 57/63/132/271% | 107/99/201/453% | 30, 85 | 29 / 86 / 85 / 86 | 7 / 54 / 48 / 20 | 32 / 90 / 87 / 87 |
| Khor-Tae Gate-Eater (90) | 27/46/90/171% | 53/72/146/303% | 30, 70 | 30 / 71 / 72 / 66 | 6 / 29 / 23 / 7 | 34 / 75 / 76 / 72 |
| Yagh-Seo the Patient (90) | 25/44/92/171% | 54/74/149/289% | 30, 70 | 28 / 70 / 68 / 72 | 6 / 28 / 18 / 5 | 31 / 77 / 76 / 78 |
| Hessik the Steward (90) | 63/70/152/300% | 119/113/234/507% | 30, 85 | 30 / 86 / 85 / 84 | 9 / 54 / 44 / 16 | 33 / 90 / 90 / 89 |
| Sessarine, the First Singer (100) | 28/50/101/177% | 54/77/159/296% | 30, 70 | 29 / 71 / 74 / 71 | 8 / 30 / 18 / 5 | 36 / 79 / 77 / 76 |
| King from the Songs (100) | 30/59/113/200% | 56/100/177/328% | 30, 70 | 28 / 72 / 70 / 67 | 8 / 21 / 10 / 5 | 35 / 76 / 77 / 75 |

Two targets mean alone, then in a group.

### Kethis

| Players | Hits before | Hits now | Won |
| --- | --- | --- | --- |
| 1 | 55% | 92% | 28% |
| 2 | 160% | 267% | 47% |
| 3 | 270% | 416% | 41% |
| 4 | 465% | 693% | 50% |
| 5 | 600% | 894% | 46% |
| 6 | 785% | 1170% | 46% |
| 7 | 960% | 1459% | 42% |
| 8 | 1180% | 1794% | 47% |
| 9 | 1290% | 1961% | 44% |
| 10 | 1460% | 2175% | 49% |

She was aimed at 30% alone and about 47% on average for groups. For four players,
the team with a priest won 67%, and the two without won 29% and 59%. For ten, the
two with a priest won 33% and 68%, and the one without 47%.

### Whole visits

- **More Hits is hardest on mages.** A long fight uses up their Power. At first the
  keep's minibosses were set to be won 85% of the time, and then a scout and a mage
  finished only 3% of their visits. So they were eased to about 90%, as the user
  chose for the *Ruin*. The *Ruin*'s are still set for 90%.
- **Compared with when the dungeons were set up,** in plain gear, most teams finish
  the keep about as often or more often: a warrior, mage and priest 98% (80% then), a
  holy warrior, scout and rogue 90% (65%). A few do worse: a scout alone 27% (53%), a
  mage alone 40% (53%), a scout and a mage 20% (52%).
- **In the *Ruin*,** teams with a priest finish 97-100%. Without one, the worst are a
  warrior and a mage and four without a priest, both 40%.
- **In the hill fort** teams finish 60-100% of visits, and in the smugglers' den
  87-100%.
- **A lone priest's visits were measured wrong** (100% in the keep). It's about 92%:
  see `leveling-draft.md`, section 8.
- Visits are counted as failed after three deaths for each player. Real players can
  carry on. 60 visits for each team in the keep, and 30 in the others.

### The new dungeon pieces

With every piece for their class from that dungeon as well, teams win 83-88%
against Grell, 76-85% against Krazhul and 76-87% against Vigmar. Nothing was tuned
for that.

### Krupa at level 20

Krupa was set at level 15. At level 20, the top of the den's range, teams win 83% of
the time, above the 65-75% target. One set of numbers covers the whole range, so
the den gets easier as you approach 20.

**Not measured:** real players, groups of mixed levels, and whole visits to the den
above level 15.

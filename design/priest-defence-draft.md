# Priests against bosses

**Status: approved and built, 24 December 2026, with the user's own picks: "Half" and "At
every level".** Sections 1 to 6 are the draft as proposed (two thirds, fading in from 40);
section 7 has what was built. The user picked "Priests against bosses" as the next piece.

## 1. What's wrong, and why

Alone, a priest in found gear beats the top bosses most of the time. Nobody else does.
Win % alone, 200 fights each:

| Boss | Priest | Holy warrior | Warrior | Rogue | Scout | Mage |
| --- | --- | --- | --- | --- | --- | --- |
| Ymra (80) | 78 | 41 | 21 | 47 | 23 | 1 |
| Khor-Tae (90) | 86 | 46 | 30 | 37 | 11 | 0 |
| Hessik (90) | 94 | 51 | 32 | 28 | 7 | 0 |
| Sessarine (100) | 92 | 54 | 33 | 22 | 3 | 0 |
| King from the Songs (100) | 94 | 45 | 31 | 17 | 0 | 4 |

**It isn't the healing. The bosses can't hit them.** At 100 a boss lands 6 to 7% of its
blows on a priest, where 5% is the lowest the game allows. It lands about 40% on a warrior. The
priest wins a long, safe fight, with about three quarters of their Power still left.

**The cause is Spirit from gear.** Priests add their Spirit bonus to Defence (the user's pick:
"Build + Spirit bonus"). That was set at low levels, when gear gave little Spirit:

| Level | 20 | 40 | 60 | 80 | 100 |
| --- | --- | --- | --- | --- | --- |
| A priest's Spirit in found gear | 19 | 27 | 39 | 53 | 68 |
| What it adds to Defence | 4 | 8 | 14 | 21 | 29 |

Each point of Defence makes you 2% harder to hit, so at 100 that's 58%. The game already
has this rule for Dexterity, where gear counts for at most +2.

## 2. The proposal

**For a priest's Defence, only two thirds of the Spirit from gear counts.** It fades in from
level 40 (all of it) to level 60 (two thirds).

- Their own Spirit still counts in full.
- Healing, spells and Power still use all of it.
- Nothing changes up to level 40, where priests are about right.
- Holy warriors use the same rule for Defence, but they're left out. They're hit often enough
  already, and weak at 80.

## 3. What it does

**Against monsters,** even / 3 above / 5 above (goals about 95/65/under 20). 400 fights a
number at 40 to 60, and 300 above:

| Level | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Now | 95/63/20 | 99/75/41 | 98/77/30 | 99/77/23 | 99/76/30 | 100/83/22 | 100/85/28 |
| **After** | 95/63/20 | 98/76/36 | 97/56/17 | 97/65/12 | 99/60/8 | 99/67/4 | 100/69/5 |

**Alone against bosses,** 120 fights each:

| | Ymra | Khor-Tae | Hessik | Sessarine | King |
| --- | --- | --- | --- | --- | --- |
| Now | 83 | 89 | 89 | 91 | 92 |
| **After** | 58 | 77 | 79 | 82 | 77 |

**No boss needs new Hits.** All 23 bosses from level 45 up, for one to four players, land within
9 points of their targets. Kethis is within 6, except for five players: 63%, target 48, which
you've said to leave.

## 4. What it doesn't fix

- **Priests are still the best class alone against bosses.** The bosses' Hits for one player
  are set so the six classes average 30%. Bringing priests to that would mean lowering
  the bosses' Hits to make up for it.
- **Mages and scouts still almost never win alone** against the top bosses.

## 5. What else was tried

200 fights a number. Alone is the lowest and highest of the five bosses above:

| Tried | Level 100, 3 above / 5 above | Alone against bosses |
| --- | --- | --- |
| Two thirds of gear's Spirit | 64/3 | 58 to 82% |
| Half of it | 52/2 | 43 to 73% |
| At most +16 Defence from Spirit | 46/0 | 48 to 63% |
| At most +18 | 58/1 | Not tried |
| Only +2 Spirit from gear, like Dexterity | 14/0 | Not tried |
| Two thirds at every level, no fading in | The same at 100 | Drops level 40 from 61 to 46% against 3 above |

With half, most bosses get harder for teams with a priest: the King falls from 93 to 68% for
a warrior and a priest.

## 6. How it would be built

- The rule goes in `server/combat-rules.js`, and is used in `defenceValue` (`server/combat.js`).
- A line in the priest's help. Tests for the fade, for holy warriors staying the same,
  and for healing staying the same.
- Existing priests get it by themselves. Nothing in saves changes, and nothing changes up to
  level 40, so the three fingerprints should stay the same.

**Not measured:** real players, plain shop gear, whole dungeon visits, and priests of Praxas
and Krakatal past level 50 (the runs used Ilomadar).

## 7. The user's picks, and as built (24 December 2026)

1. **How much of gear's Spirit counts?** "Half", not the recommended two thirds.
2. **From when?** "At every level", not the recommended fade from 40 to 60.
3. "Build it (Recommended)".

Priests in the built game, even / 3 above / 5 above, 300 fights a number. "Before" is from
section 3's runs:

| Level | 10 | 20 | 30 | 40 | 50 |
| --- | --- | --- | --- | --- | --- |
| Before | 94/32/1 | 94/45/2 | 95/51/5 | 94/61/20 | 97/79/39 |
| **Built** | 96/29/0 | 90/39/6 | 93/45/4 | 93/51/12 | 97/69/24 |

| Level | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- |
| Before | 98/71/35 | 99/77/23 | 99/76/30 | 100/83/22 | 100/85/28 |
| **Built** | 96/59/16 | 96/60/7 | 95/44/4 | 100/59/2 | 99/65/1 |

Alone against bosses (400 fights each, now): Ymra 37%, Khor-Tae 56%, Hessik 64%, Sessarine
70%, the King from the Songs 64%. It was 78 to 94%.

- **Every boss in the game was checked,** all levels, one to four players (ten for Kethis), 150
  fights a team. All are within 7 points of their targets, and none needed new Hits.
- **Weak spot:** a level 80 priest wins 44% against a monster 3 above (goal 65), about the same
  as a warrior or a holy warrior there.
- **The class skills fingerprint changed** from bbc65eda2884 to fa3e1aec4762, on purpose. Only
  the three priest sections of that run differ. The other two fingerprints are the same.

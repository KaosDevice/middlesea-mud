# Rogues: front-loaded Hits (draft, 30 November 2026)

**Status: built 30 November 2026** (combat draft section 31; the user: "Yes, build it all"). Before that: approved. The user, 30 November 2026: "Approve, build with the base" (build it only together with the Dex gear cap and the 3% level gap, once the other classes are done, so the numbers match what was measured).

The user's picks so far (combat draft section 27): class-by-class work on
the base "Dex cap + gap 3%", rogues first; "New play base, then lifts";
"Try early-only lifts"; "Front-loaded Hits".

## The rule

Rogues gain extra Hits early and fewer later:

- **Up to level 15:** 2 Hits a level instead of 1 (extra Hits = your
  level).
- **Levels 16 to 35:** a quarter of a Hit a level instead of 1 (the
  extra shrinks by 3/4 a level).
- **From 35:** 1 a level, like everyone; no extra left.

| Level | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 |
|---|---|---|---|---|---|---|---|---|
| Extra Hits | 5 | 10 | 15 | 11 | 7 | 3 | 0 | 0 |
| Test rogue's Hits, as built | 26 | 34 | 43 | 51 | 59 | 68 | 76 | 84 |
| With the rule | 31 | 44 | 58 | 62 | 66 | 71 | 76 | 84 |

A rogue's Hits still rise every level (Health from raises and gear adds
to it); they just rise faster early.

In the game: `pools()` in `server/characters.js` works Hits out from the
level each time, so the extra would be one added term for rogues, and
existing rogue characters would get it at once. A character becoming a
rogue at level 5 gains 5 Hits on joining. Stamina is unchanged (it uses
the same sum today; this draft leaves it alone).

## Measured

`node sim/rogue-whatif.js 2000 12345 --part=7`, the test rogue played
with venom from 15 and without Evade (the "new play base"). Win % against
even / yellow / red (goals about 95 / about 65 / under 20):

| | L5 | L10 | L15 | L20 | L25 | L30 | L35 | L40 |
|---|---|---|---|---|---|---|---|---|
| as built | 94/5/0 | 94/22/0 | 80/9/0 | 90/30/2 | 83/18/1 | 87/31/3 | 88/35/4 | 90/44/10 |
| play base | 94/5/0 | 94/22/0 | 87/19/0 | 94/43/4 | 93/35/4 | 92/50/9 | 94/53/13 | 96/64/22 |
| **with the rule** | 99/10/0 | 99/43/0 | 98/44/2 | 98/63/9 | 96/47/6 | 95/55/10 | 94/53/13 | 96/64/22 |
| opened from hiding, with the rule | 100/19/0 | 99/58/1 | 99/57/4 | 99/77/19 | 98/62/13 | 97/69/21 | 97/66/24 | 98/78/38 |

A gentler version (half a Hit a level from 16 to 35, keeping 5 extra
from 35) was also measured: much the same to 25, then a little stronger
late (seen: 96/62/14 at 30, 97/70/26 at 40). Claude recommends the
quarter version, which leaves 35-40 exactly as the play base.

Claude's reading:
- Even fights reach the goal at every level (94-99).
- Yellow at 15-25 rises from 9-30 to 44-63: about level with warriors
  (45-50 on the same base) and scouts (50-63).
- 35-40 are unchanged. Red at 40 (22 seen, 38 from hiding) is the
  general late problem from section 26, not a rogue one.
- Levels 5-10 go a little over the even goal (99). Rogues there were
  already at 94.

## Not covered

- The rule is measured on the base "Dex cap + gap 3%", which isn't in
  the game yet. With today's numbers (no cap, no gap) the extra Hits
  would make rogues stronger than this table at every level up to 35.
- The new play base (venom, no Evade) is how the test rogue plays. How
  often a real player coats a blade, opens from hiding or Evades hasn't
  been played.
- As built, the test rogue dips at levels 15 and 25 (80 and 83 even,
  against 94 at 10 and 90 at 20). Dirty trick and Evade, which each take
  the round, arrive at those levels. The play base and the rule smooth
  this out, but the cause hasn't been pulled apart.
- Group fights and named monsters aren't simulated.

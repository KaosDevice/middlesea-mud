# Who has work: the empty journal

**Status: approved and built, 24 December 2026** ("Build it"; the user's picks are in section
6, what changed in the building in section 7). The user asked for it ("Draft the journal"),
from the suggestions in notes 7.45.

## 1. What's wrong

With no quests taken, `journal` says: "Your journal is empty. Quest givers will have work
for you." It doesn't say who they are or where. There are 60 quests, spread over 11
regions, and the only way to find one is to walk up to the right person and `talk`.

## 2. The proposal

**When you have no quests, the journal names up to three people with work near your level,
and where they stand.** A level 7 character who has done none of the stories would see:

```
Your journal is empty. These people have work near your level:
  Fire Master Harg, the Forge-Shrine of Krakatal, in the city: a story, level 8
  Brakka Ironfin, the Ice Devil's Horn, in the city: a story, level 9
  Captain Tyrus Vorta, the West Gate, in the city: patrols, levels 5 to 7
```

- **Near your level** is from 5 levels below you to 3 above.
- **One line for each person,** however many quests they have.
- **Stories come first,** then patrols, the closest to your level at the top.
- **If there's no story near your level,** one more line says where the next one is. At
  level 15:

```
  Later on: Engineer Radka Icebreak, the Old Adit, in the old mines: a story, level 20
```

- **Only work they would really offer you.** It uses the same rules as `talk`, so it leaves
  out finished stories, patrols still resting, favors for friends when you aren't one, and
  stories that need an earlier one first.
- **It doesn't give the quest's title or what it's about.** You hear that from the person.
- **In the grey zone** the journal stays as it is now. The mentors lead you there.
- The lines for resting patrols and finished stories stay below, as now.

## 3. Places you haven't been

The game already remembers which rooms you've seen, for the map. So:

- **If you've been to that region,** the line gives the person and the place, as above.
- **If you haven't,** it names only the region: "Someone in the tribe lands: a story, level
  22". You still have somewhere to head for, and meeting them is still yours.
- **Behind the Last Door is never named until you've been there.** It's the ending.

## 4. What was checked

The rule was tried at every level from 1 to 100, using the game's own offer rules, for a
character who had done every story below their level. (Section 3 was not part of the trial.)

| | Result |
| --- | --- |
| Lines shown, on average | 2.4 |
| Most lines at any level | 4 (three people and "Later on") |
| Levels with nothing to show | none |
| Levels with no story in range | 1 to 4, 14 to 16, 29, 30 and 100 |

At all of those but level 100, "Later on" has a story to point to. At 100 the stories are
finished, and one patrol is left.

A narrower range (2 levels either way) left four levels with nothing in range.

## 5. How it would be built

- `server/work.js` (new): who has work, and the lines; `journal` in `server/quests.js` asks it.
- A short table of how each region is said ("in the old mines", "on the Giant's Rampart").
- The `help quests` topic gets one sentence.
- Tests: the range, the order, one line a person, "Later on", friends-only favors, resting
  patrols, the grey zone, regions not visited, and the Last Door.
- No change to quests, rewards, fights or saves, so the three fingerprints should not move.

## 6. Decided (the user's picks, 24 December 2026)

1. **When it shows:** both. By itself when you have no quests, and any time with
   `journal work`.
2. **Places you haven't been:** only the region is named.
3. **Older stories you skipped** (more than 5 levels below you): one last line with the
   count, "You also passed by 9 older stories." `journal work` lists who has them.

## 7. As built

- **An unvisited region gets one line,** even if several people there have work.
- **From level 92** the only stories left are behind the Last Door. Until a character has been
  there, the journal says "Nobody you've heard of has work near your level." The journey there
  is still listed by `travel` in the city.
- **Older stories behind the Last Door** aren't counted either, until you've been there.
- Section 4's trial was run again on the built version, with regions hidden: apart from levels
  92 to 100, every level still has something to show.

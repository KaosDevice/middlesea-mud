# Ready-made test characters, and a daily copy of the saves: draft for approval

**Status: approved and built (23 December 2026), with all three recommendations in
section 10. Section 12 has what was built.** The user said "Draft it" to the first of
five suggested improvements, with the saves backup included.
Everything here is Claude's proposal, for the user to change.

## 1. What's wrong

**Most of the game hasn't been played by a person.** The highest real character is a
level 7 warrior. The regions, dungeons and bosses past that were set with the
simulator.

**A GM can't jump ahead fairly.** "gm level 50" gives you the level and nothing else:

| A real level 50 has | After "gm level 50" |
| --- | --- |
| A class and its skills | None, until you join one. Then only the first skills; the rest cost money |
| 10 stat raises spent | 10 waiting, to type in one by one |
| Gear for level 50, some of it mastercrafted | What you had before |
| Draughts and money | What you had before |

**The saves have no copy.** The Drive backup leaves them out on purpose, because they
hold password hashes. The game makes no other copy, so a damaged or deleted save is
gone.

## 2. Making a test character

A new box on the GM screen, **"Make a test character"**:

| Choice | Options | Starts as |
| --- | --- | --- |
| Name | anything the game allows | empty |
| Class | the six classes | warrior |
| God | the three gods; only for priests and holy warriors | Ilomadar |
| Level | 5 to 100 | 25 |
| Gear | found gear, or plain shop gear | found gear |
| Starts at | the camp that suits the level, or a dungeon's door | the camp |

Press "Make it", and the character is on your own account's character list. Pick it on
the game page and play. It has everything ready: no fog, no trainers, no shopping.

**Changing it later.** While playing one, type:

- **"gm remake 60"**: the same character at level 60, with new gear, at the camp for
  level 60.
- **"gm remake 60 mage"**: another class. Priests and holy warriors name a god too:
  "gm remake 60 priest praxas".

This only works on test characters. It can never change a real one.

## 3. What it has

- **Stats:** the ones the fights were tuned with, and every raise spent on the class's
  main stats. So what you feel can be compared with what the simulator says.
- **Skills:** all the class has by that level, without paying.
- **Found gear:** the best of 6 mastercrafted drops from each five levels, rolled by the
  game's own drop code. That's what the bosses are set for (`boss-gear-draft.md`).
  Two characters made the same way won't have the same gear, as with real players.
- **Plain shop gear:** the newest set for the level, with no bonuses.
- **No unique items.** You can still win those, or give them from the GM screen.
- **In the pack:** five healing draughts and three torches.
- **Money:** 10 gold towers.
- **Ancestry:** human, speaking Common and Dwarvish.

## 4. Where it starts

| Level | Camp |
| --- | --- |
| 5-9 | The Pig and Shield, in the city |
| 10-14 | The Winter Camp, near tundra |
| 15-19 | The Miners' Rest, old mines |
| 20-29 | The Crossing Camp, tribe lands |
| 30-39 | The Gull's Promise, beast wastes |
| 40-49 | The Hunters' Camp, northern sea |
| 50-59 | The Windbreak, deep ice |
| 60-69 | The Wardens' Post, below the engine |
| 70-79 | The Low Door, the Rampart |
| 80-89 | The Way-House, the border |
| 90-100 | The Doorway, behind the Last Door |

Dungeon doors on offer are the ones the level allows: the smugglers' den (15), the
hill fort (23), the *Ruin* (48), Shut-Gate Keep (73) and Kethis (100).

## 5. Stories it has already done

Some stories only open after an earlier one, and the city, the camps and the free
giants only offer their new quests to friends. A new character would see none of that.

So **stories below its level count as finished**, except the ones in the ten levels
just under it, which you can still play. A level 50 character has finished the stories
up to level 39. If an open story needs an earlier one first, that one counts as
finished too.

Finished stories add to standing by themselves, so higher characters may already be
known, trusted or friends. Choices aren't made for you; people will still ask.
Rewards from finished stories aren't handed out.

## 6. Keeping it apart from the real game

- Only GM accounts can make or remake one, checked by the server as well as the page.
- It's marked as a test character in its save, and shows "(test)" in "who".
- Making a level 100 one doesn't announce a new Warden to everybody.
- Each one made or remade goes in the GM log.
- It counts toward your 10 characters. **"Delete" on the GM screen removes a test
  character**, after asking. It refuses for real ones, and while it's in the world.
- **It's in the real world with everybody else.** It buys from the same shops and
  fights the same monsters. If you'd rather not mix them, make it on a test copy of the
  game instead.

## 7. The daily copy of the saves

- **When:** as the game starts, if there's no copy from today, and then once a day
  while it runs.
- **What:** every account, the shops, the appeals and the GM log.
- **Where:** `data/save-backups/`, a folder for each day. It's left out of git, like the
  rest of `data/`, because of the password hashes.
- **How many:** the last 14 days. They're tiny: today's saves come to about 10 KB.
- **If a copy fails,** the game says so in its log and carries on.
- **Getting one back:** stop the game, then `npm.cmd run restore-saves`. It lists the
  days and asks which one. It puts the current saves aside first, so a restore can be
  undone, and it refuses while the game is running. Everybody goes back to that day.

**What this doesn't cover:** the copies are on the same PC. They help with a damaged
save or a mistake, not with a lost or broken disk.

## 8. What was tried

A throwaway script made 200 characters with the game's own code: all ten class and god
builds, at every fifth level from 5 to 100. All 200 got their class, skills, raises and
gear, and saved and loaded again, with no problems. It took under 2 seconds in all, so
making one will feel instant.

| Build | Level 25 | Level 100 |
| --- | --- | --- |
| Warrior | 4 skills, 63 Hits | 11 skills, 202 Hits |
| Rogue | 5 skills, 63 Hits | 12 skills, 215 Hits |
| Scout | 5 skills, 54 Hits | 12 skills, 182 Hits |
| Mage | 6 skills, 46 Hits | 14 skills, 156 Hits |
| Priest of Ilomadar | 7 skills, 59 Hits | 14 skills, 169 Hits |
| Holy warrior of Ilomadar | 6 skills, 69 Hits | 13 skills, 191 Hits |

Hits change a little with the gear rolled.

**Not tried yet:** the GM screen box, the finished stories, the pack and the saves copy.

## 9. How it would be built

- `server/test-characters.js`: makes and remakes them, with the class's test stats and
  the found gear.
- The simulator picks found gear in its own way (`sim/group-skills.js`). It would share
  the new code where that changes none of its results.
- `server/save-backups.js` and `scripts/restore-saves.js`.
- The box on the GM screen, "gm remake", and both in "help gm".
- **Tests:** every build at every fifth level; players and GMs without a test character
  are refused; real characters can't be remade or deleted; every camp and story named
  here exists; copies are made, thinned to 14 and restored.
- A check in the browser at desktop size: make one, play it, remake it, delete it.
- **No fight rule, monster, price or drop changes.** The three fingerprints must stay
  the same.

## 10. For the user to decide

1. **Where should test characters live?** In the real game, on your GM account
   (recommended: nothing extra to start, and you can play beside friends). Or only on a
   separate test copy of the game, which keeps them fully apart.
2. **Should earlier stories count as finished?** Yes, as in section 5 (recommended). Or
   no: it starts with no stories done, and some quests stay closed.
3. **How many days of saves should be kept?** 14 (recommended), 7 or 30.

## 11. Not part of this

- Other people's characters, or test characters for players who aren't GMs.
- Copies of the saves on Google Drive or anywhere else off this PC.
- The other four suggestions: boss moves, high-level balance, more to do past 40, and
  the login and scrolling fixes.

## 12. As built

- `server/test-characters.js`, `server/save-backups.js`, `scripts/restore-saves.js`, the
  box on the GM screen (left column), and "gm remake". Tests in
  `test/test-characters.test.js` and `test/save-backups.test.js`.
- **No ammunition for scouts:** they get a bow, and bows don't use any.
- **"plain" at the end of "gm remake"** gives plain shop gear: "gm remake 60 mage plain".
- **"gm remake" isn't allowed in a fight,** and it replaces everything the character
  had, unique items too.
- **Stories needed first:** at level 100, two of the last three stories count as
  finished, because Everybody Home needs them. To play all of the last region's stories
  in order, make a level 93 character.
- **A test character that earns level 100** isn't announced as a new Warden either.
- **The simulator shares the found-gear code.** Three of its boss runs came out exactly
  the same before and after.
- **A restore can be undone:** what you had is put in the same list, as "before the
  restore of" a date. Those aren't thrown away after 14 days.

### Found while building: the bosses were set too strong

**Fixed the same day: see `boss-stats-draft.md`.**

The boss simulator (`sim/group-skills.js`) counts gear twice. Its characters' stats
already include the tuning's guess at gear bonuses, and "found gear" is then worn on
top. The stats also pass the cap of 25. A level 100 warrior has 46 Strength before gear
there, and 25 in the game.

How often teams win, 100 fights for each team, in found gear, for 1/2/3/4 players:

| Boss | Target | As the bosses were set | With stats the game allows |
| --- | --- | --- | --- |
| Mastodon (12) | 30/70/70/70 | 31/74/73/72 | 21/60/55/53 |
| Grell (25) | 70/70/70/70 | 70/68/70/68 | 40/31/23/29 |
| Ghorrak (38) | 30/70/70/70 | 29/69/69/70 | 9/41/32/25 |
| Captain Krazhul (50) | 70/70/70/70 | 70/69/73/68 | 41/31/26/20 |
| Vigmar (75) | 70/70/70/70 | 69/69/70/70 | 40/39/27/20 |
| Ymra (80) | 30/70/70/70 | 31/70/73/77 | 13/41/30/21 |
| Sessarine (100) | 30/70/70/70 | 29/72/70/69 | 16/45/26/26 |

Test characters have the stats the game allows,
so they meet the bosses as real players would.

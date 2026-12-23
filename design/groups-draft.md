# Groups and chat: draft for approval

**Status: approved and built (23 December 2026), with all three recommendations
in section 7.** The user picked
"Groups and chat" from five suggested improvements. Everything here is Claude's
proposal, for the user to change, except the "leave" command, which the user asked
for ("you'll also need a 'leave' command to leave a group").

## 1. What the game does today

| | Today |
| --- | --- |
| Talking | "say" only, heard in your own room. Nothing reaches a friend elsewhere |
| Finding people | "who" lists names, with no levels, classes or places |
| Groups | None. "follow" only chooses a mentor in the grey zone |
| Going into a dungeon | "enter" takes everyone of the right level in the room, strangers too, unless you type names |
| The lighthouse | Forcing the door takes everyone of the right level in the room. The user picked "Whoever is in the room" on 4 December as the rule "for now", because there were no groups |
| Sharing a kill | By who hurt the monster or healed someone fighting it. No group needed |

If you die in the open world, you wake at a menhir and can't tell your friends
where you are.

## 2. Talking

| You type | Who hears it |
| --- | --- |
| "say hello" or "'hello" | the room, as now |
| "tell Anna hello" | Anna, wherever she is |
| "reply hello" (or "r hello") | whoever last sent you a tell |
| "group say hello" (or "gt hello") | your group, wherever they are |
| "chat hello" | everybody playing, unless they've typed "chat off" |

What it looks like:

```
Anna tells you, "Are you still at the docks?"
You tell Anna, "Yes, by the sewer."
[Group] Bram: "Wait for me, I'm at the menhir."
[Chat] Cora: "Anyone for the hill fort?"
```

- **These are plain messages between players,** not magic or messengers in the
  story. They're always in Common, and people in the room don't hear them.
- **They work in the dark, in a fight, when you're frozen, and while hidden,**
  and they don't give a hidden rogue or scout away.
- **"ignore Bram"** stops his tells, chat and invitations. "ignore" alone lists
  who you're ignoring, and "ignore Bram" again undoes it. Bram isn't told. You
  can't ignore a GM.
- **Limits:** 300 characters a message, and five messages in ten seconds.
- **Invisible GMs:** a tell to one gets the same answer as a tell to somebody who
  isn't playing. A tell from one shows as "A GM tells you".
- **Nothing is kept.** Tells and group talk aren't saved or shown on the GM page.
  A player with a complaint uses "appeal", as now.

## 3. Groups

| You type | What it does |
| --- | --- |
| "group Anna" | Asks Anna to join you. She can be anywhere |
| "group yes" / "group no" | Answers. An invitation lasts two minutes |
| "group" | Shows who's in it, with level, class, Hits and where they are |
| "leave" (or "group leave") | You leave it, and the others are told |
| "group remove Bram" | The leader takes Bram out |
| "group leader Anna" | The leader hands it over |

```
Your group (3):
  Anna (leader)  level 25 warrior   Hits 88/104   Grell's Hall
  Bram           level 24 rogue     Hits 17/71    The Fort Path
  You            level 25 priest    Hits 60/76    Grell's Hall
```

- **Up to ten,** because Kethis's lair takes ten. Most dungeons still take four.
- **Anyone in the group can ask someone in.** Only the leader can take someone out.
- **"leave" already means "go out of a building",** like "exit" and "out". So in a
  group, "leave" always leaves the group and never moves you: *You leave the group.
  (To go outside, type "out".)* With no group, it goes out as it does now. "exit"
  and "out" don't change. It needs the whole word, because "lea" means "learn".
- **Leaving the group in a dungeon** doesn't put you out of it. You can finish the
  visit.
- **If the leader leaves,** whoever joined next leads. A group of one ends.
- **If you lose your connection,** your place is kept for ten minutes. If the
  leader is gone longer than that, whoever joined next leads. Restarting the game
  ends all groups. Typing "quit" gives your place up at once.
- **Not in the grey zone.** That part is meant to be played alone. Tells and chat
  do work there.

**What a group changes:**

- **Dungeons:** "enter" takes your group members who are standing there, and
  nobody else. If more are there than the dungeon takes, it asks you to say who.
  With no group, "enter" works as it does now, and so do "enter Anna, Bram" and
  "enter alone".
- **The lighthouse:** the same. Your group goes in, or whoever is in the room if
  you have no group.

**What it doesn't change:** experience, coins, loot, how strong bosses are, and
every fight. Those already go by who takes part, and a group mustn't become a way
to earn from fights you weren't in.

## 4. Following

"follow Anna" makes you walk when she walks, if she's in your group and in the
same room. "follow" alone, or walking off by yourself, stops it.

- You take each step yourself, so everything that stops you still stops you: a
  level lock, a barred way, a boss's "you can't go back in".
- You stop following if a fight starts, or if one of you flees, dies or travels.
- Someone who's sneaking can't be followed.
- In the grey zone "follow" still chooses your mentor.

## 5. On the page

- **A Group box** under the map, only when you're in a group: each person's name,
  a Hits bar, and their room if it isn't yours. Clicking a name starts a tell.
- **Colors:** tells, group talk and chat each get their own color, so they stand
  out in a fight.
- **An invitation** shows with Yes and No buttons.

This also covers the "who needs healing" half of the fight panel idea. Enemies and
skill buttons would still be a separate piece.

## 6. Build and test

- **Half A:** talking, groups, dungeon and lighthouse entry, help pages.
- **Half B:** following, the Group box, colors.

Each half is a commit of its own, when the user says so. Tests cover every command,
dropped connections, ignored players, invisible GMs and full groups. The three
fight fingerprints must not change. It will be tried in the browser with two test
characters at once.

**To fix along the way:** "say" has no length limit today, and lets a player type
the game's own color codes. The new messages won't, and "say" would get the same
clean-up.

## 7. Questions for the user

1. **Should "chat" reach everybody playing?** Recommended: yes, with "chat off".
   In a small game it's how you find people for a dungeon. The other way is tells
   and group talk only.
2. **Should tells and group talk stay private from GMs?** Recommended: yes, nothing
   is saved. The other way is to keep a log that GMs can read, and to say so in the
   help pages.
3. **Should "enter" take only your group when you have one?** Recommended: yes.
   Strangers standing nearby would be left outside unless you name them.

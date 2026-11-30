# Iron Torvah: playtest list

What the user reports from playing, in the user's own words, and what
became of each. Newest at the bottom of each section. Anyone can add a
line; Claude changes nothing in the game until the user has seen the
plan for it. The decisions behind each fix are in
`iron-torvah-notes.md`, section 7.7.

Status: **waiting** (nothing done yet), **fixed** (built, not yet
committed) or **committed** (with the commit).

## Waiting

- 26 Nov 2026. The user is American; game text and notes to move from
  British to American spelling (colour, behaviour...). The user:
  "please, but just note it for now". **Waiting** for the user to say go.
  (New text is already written in American spelling.)
- 27 Nov 2026. "are there wandering monsters?" (no: every monster stays
  in its room; hunters chase you when you flee, and gun-shy ones may run
  and creep back). The user wants it noted as an idea to plan later.
  **Waiting** for the user to say go.

## Done

- 26 Nov 2026. "in ancestry selection human is the only one that says
  common the others just list thier ancestral-should be common,
  (ancestral language)". **Committed** `258ed87`.
- 27 Nov 2026. Bora "watching your guard" bad phrasing. **Committed**
  `258ed87`.
- 27 Nov 2026. Quartermaster "tired enough to be talked round" makes no
  sense. **Committed** `258ed87`.
- 27 Nov 2026. "what is a crate thief". **Committed** `258ed87`.
- 27 Nov 2026. "what is all this kit business none of this makes sense".
  **Committed** `258ed87`.
- 27 Nov 2026. "can't seem to use weapons in training". **Committed** `258ed87`.
- 27 Nov 2026. "can't sell to vendor in start zone", then "maybe just
  have vendor say "I'm not buying anything today"". **Committed**
  `258ed87`.
- 27 Nov 2026. "when you attack it should say what weapon,
  spell,skill,etc you are using". **Committed** `258ed87`.
- 27 Nov 2026. "gatekeeper encounter could be clarified". **Committed**
  `258ed87`.
- 27 Nov 2026. "why do none of the creatures have descriptions when you
  look at them", and "when it involves a mob consider look examine should
  all produce the same result". **Committed** `258ed87`.
- 27 Nov 2026. "weapons don't show as equipped in inventory".
  **Committed** `258ed87`.
- 27 Nov 2026. "when in last fog room pc should have a thought like "you
  should find a trainer and choose a path for good. a sign in the city
  outside of fog should indicate direction of trainers." **Committed**
  `258ed87`.
- 27 Nov 2026. "trainer dobran isn't responding", then "there is nothing
  anywhere that explains how you are supposed to interact with trainers,
  why would burt get scout or holy warrior he never snuck or prayed".
  **Committed** `258ed87`.
- 27 Nov 2026. "pcs will always pick up items with an eye for resale,
  that might be a bad metric" (picked "Stop counting them").
  **Committed** `258ed87`.
- 27 Nov 2026. "npcs need to have descriptions that can be looked at".
  **Committed** `c7a1738`.
- 27 Nov 2026. "should NPC names be in a color like blue to make them
  stand out?", then "sky blue is good, maybe also white for interactable
  items and gray for dead mobs". **Committed** `c7a1738`.
- 27 Nov 2026. "help needs a using skills and spells section I assume it
  gets added to the player guide too". **Committed** `e8acb76`.
- 27 Nov 2026. "can we use 3 letter abbreviations of skills and spells
  like hea rat or cas mag self". **Committed** `e8acb76`.
- 27 Nov 2026. "do bags add slots in general or do you have to put things
  in them? do dropped items eventually go away?", then "dropped items
  should vanish after 20 minutes". **Committed** (the commit named
  "Dropped items vanish after 20 minutes").
- 27 Nov 2026. After a close fight between Burt and the footpads: "if i
  go with hea attack does it stay with that untill i choose something
  else?" (no: one attack per "hea"), then "heavy blow isn't great".
  The user picked "Too weak for the cost", then asked to "run burt vs a footpad
  using heavy blow every attack in a simulation". Measured (game combat
  code, 2,000 fights each, Burt's own stats): with his dagger and no real
  armour, he wins 41% without Heavy blow and 64% using it every attack;
  with a short sword 80% and 89%; with the level-5 sword and heavy armour
  100% either way. The gear, not Heavy blow, is most of the gap. Then:
  "if we keep early skills and spells the same we need to look at gearing
  options for starting characters or it will be a blood bath." Picked
  "Trainer gives a class kit (Recommended)"; draft approved. **Committed**
  (the commit named "Class kits from trainers"): trainers kit you out on
  joining; Heavy blow unchanged.
- 27 Nov 2026. "att and kil (target) not working" (picked "Any command,
  3+ letters"). **Committed** (the commit named "Any command by its first
  three letters").
- 27 Nov 2026. "do we have a critical hit and miss system?", then "a crit
  miss should cause a missed next turn and a very small chance for a
  dropped weapon or a spell misfire (spell power spent but no spell
  effect). monsters should get crit hit/miss with weapon drops/spell
  misfires/or slight self injury (for monsters that use tooth/claw/etc)".
  Draft approved. **Committed** (the commit named "Critical misses,
  misfires and monster critical hits").
- 27 Nov 2026. "are tundra bandits or spiders supposed to be aggro"
  (no: on the western road they wait, by the approved plan), then "why
  have waiting multiple mobs instead of aggro singles?", then "maybe a
  mix? chance of aggro single, waiting multiples, one aggro one wait
  multiples?". Measured (`sim/west-road-mix.js`), draft approved.
  **Committed** (the commit named "Mixed pairs on the western road").
  Weak mages next, separately.
- 27 Nov 2026. ""2 gold towers, 6 silver moons, 8 copper bits" should be
  shortened to "Wealth: #g,#s,#c" to save space in info bar" (picked
  "Always all three", zeros too, and "Wealth: 0g,0s,0c" with no coins).
  **Committed** (the commit named "Short coins in the info bar"): the
  info bar only; everything else keeps the full words.
- 28 Nov 2026. With the mage fix: "Mages should receive a notification
  when their mage armor flickers and dies." (It said "(Your Mage Armour
  fades.)" before.) Picked "Warn, then end" and "Yellow": 3 rounds
  before the end, "Your Mage Armour flickers. (3 rounds left.)", then
  "Your Mage Armour flickers and dies.", both in yellow. **Committed**
  (the commit named "Mage fix: longer Mage Armour, stronger spells").
- 28 Nov 2026. "when one mob attacks but the other doesn't when you
  attack back you always hit the static one and then you are fighting 2
  mobs you and" (the message stopped there). Cause: "kill <name>" picks
  the first monster in the room with that name, even when you're already
  fighting the other one, and attacking the waiting one pulls it into the
  fight. Picked "Fighting you first": if one with that name is already
  fighting you, "kill <name>" hits that one; otherwise it picks as
  before. Then "yes please" to moves and spells aimed by name mid-fight
  picking the same way. **Committed** (the commit named "Attack back
  the monster that is fighting you").
- 28 Nov 2026. "burrowers have no loot?" (no: the approved western-road
  plan, `design/quests-draft.md`, gives frost burrowers and tundra
  spiders no loot, and animals carry no coins; wolves drop a pelt half
  the time). Picked "Leave it (Recommended)": nothing changed.
- 28 Nov 2026. "statistically how should burt do vs the web-mother?"
  Measured (game combat code, 2,000 fights each, Burt's own level 7,
  stats, sword, armor and shield, starting at full Hits and Stamina):
  he wins 52% with plain attacks (losing 75% of his Hits when he wins)
  and 76% using Heavy blow whenever he can pay (losing 63%). The
  approved plan measured 89% for a level-8 fighter. Nothing changed.
- 29 Nov 2026. "can we have the runes under the serpent stones say
  something?" Picked "Worn away" (Most of the runes are worn smooth. You
  make out: "...KRAKATAL... fire... the road... never let it...") and
  "Dwarvish speakers" (others see a jumble). Built on "build it".
  **Committed** (the commit named "Readable runes, the ancestor post,
  the mastodon, easier fleeing").
- 29 Nov 2026. "what's the hole in the middle of the winter camp about?"
  (where the ancestor post stood: Kesh's quest, "The Stolen Post").
  Claude pointed out the room still shows the empty hole after the
  quest. The user: "I like that gap fix, implement it if you can". Once
  you've finished the quest, the hole reads "The ancestor post stands in
  the middle of the camp again." and Kesh stands by the post, for you
  only. **Committed** (the commit named "Readable runes, the ancestor
  post, the mastodon, easier fleeing").
- 29 Nov 2026. "enraged mastodon should always attack" (it waited, by
  the approved near-tundra plan). Then "yes": it now attacks on sight;
  its numbers are unchanged, and the beast wastes' mastodon still waits.
  **Committed** (the commit named "Readable runes, the ancestor post,
  the mastodon, easier fleeing").
- 29 Nov 2026. "fleeing needs to be a little easier". Measured (game
  combat code, 600 fights each, Burt): dying while trying to flee, today
  8% (enraged mastodon), 10% (web-mother), 38% (two bandits). Picked "A:
  base 60% (Recommended)": 4%, 5%, 25%. Then "yup": **Committed** (the
  commit named "Readable runes, the ancestor post, the mastodon, easier
  fleeing").
- 29 Nov 2026. "karl isn't in the pig and shield" (he's named in the
  approved cast and the inn's text, but was never placed in the game).
  Lines approved ("Yes, build him (Recommended)"): Karl stands behind
  the long table; "look karl" and "talk karl" work. **Committed** (the
  commit named "Karl at the Pig and Shield; a password reset").
- 29 Nov 2026. Three new rooms on the western road (the user's request,
  in their words in `design/west-road-additions-draft.md`). Picked "1
  level higher", fangs "Every time", loot "Like their kin". For the room
  "south west of the cliff path": "why can't we have diagonal exits?",
  then "Diagonals first (Recommended)". Diagonal exits drafted
  (`design/diagonal-exits-draft.md`) and approved ("Approve, build it",
  "Still north", "Short (NE, SW)"); built. The three rooms: "Approve,
  build them (Recommended)", built.
  **Committed** (the commit named "Diagonal exits; three new western-road
  rooms").
- 29 Nov 2026. "stilll need password for [the user's GM account]
  account reset" (login name left out), then "it clearly failed, look
  at the return", then "failing out". Cause: PowerShell on this PC won't
  run scripts, so plain "npm" is refused (npm.ps1). "npm.cmd run
  set-password" worked: the password is changed. But the game restarts
  through the desktop shortcut, which ran plain "npm run start-lan", so
  it failed the same way and the game stayed down. Picked "Use npm.cmd
  (Recommended)": the desktop shortcut now runs "npm.cmd run start-lan"
  (the shortcut is on the desktop, not in git), the "shortcut missing"
  message says npm.cmd, and the handoff says to type npm.cmd. Checked:
  the shortcut starts the game, and "restart" stops and starts it.
  **Committed** (the commit named "Start the game with npm.cmd, since
  PowerShell here blocks npm.ps1").
- 29 Nov 2026. "need gm invis (so gms can walk around invisible)",
  "gm kill instantly kills monster or mob", "gm revive that brings a
  player or mob back to full health/power/stamina/life" and "gm heal
  would clear all flags from a living player (like exp minuses,
  poisoned, paralyzed, etc.)". Picks in the notes (7.7, "GM invisible
  and GM kill"); then "Yes, build it (Recommended)". **Committed** (the
  commit named "GM commands: invis, kill, revive and heal").
- 29 Nov 2026. "NPCs shouldn't react to invisible GMs things that block
  visible pcs should block invisible gms", then straight after:
  "shouldn't block". Then "every way block" and "GM Invis should take
  you out of a fight immediately too"; picks in the notes (7.7,
  "Invisible GMs, blocks and NPCs"); "Yes, build it (Recommended)".
  **Committed** (the commit named "Invisible GMs pass blocks, leave
  fights and aren't heard by NPCs").
- 29 Nov 2026. An idea: "various types - a ticking damage kind that
  does X amount of damage over X turns, a disabling kind that causes a
  reduction to hit or damage over x time, one that drains X stamina or
  power over x time. A cure poison could stop the effect either as a
  potion or a spell." Claude's thoughts given in chat. Then "let's skip
  the draining poison then, poison can kill you, no stacking but timer
  restart is reasonable - draft it please". Drafted
  (`design/poison-draft.md`), measured, picks in the notes (6.5). Half A
  (venom): **Committed** (the commit named "Poison, half A: venomous
  spiders, the antidote and the temple cure"). Then "let's do half B":
  numbing and Cleanse **Committed** (the commit named "Poison, half B:
  numbing frost spiders and the Cleanse spell").
- 29 Nov 2026. "do we have burning damage rules in place?" (only for
  players burning monsters: fire weapons and Kindle). Then "make kindle
  and firebolt count weakness, let's have a damage over time ticking
  damage from flame attacks from monsters be ready to go and have a
  burning condition. draft it please." Drafted
  (`design/burning-draft.md`), measured, picks in the notes (6.5).
  Half A (Kindle, Firebolt and Frost grip counting weakness and
  resistance; Frost Dart): **Committed** (the commit named "Fire and
  frost follow weakness and resistance; the Frost Dart spell"). Then
  "let's do B and add orange": half B (burning, "roll", the fire imp,
  orange messages) **Committed** (the commit named "Burning, half B:
  flame attacks, roll, the fire imp and orange text").
- 29 Nov 2026. "do we have paralysis rules?" (no). Then: "I think
  paralysis would freeze you (no move/caast/flee) for X rounds,
  conditional of being cured, we could also have a slow effect that
  causes you to attack every other turn and at a minus also could be
  cured or X number of turns. oh and also a speed effect, attack or cast
  twice a turn for X number of turns." Then "Yes, draft all three".
  Drafted (`design/conditions-draft.md`), measured, picks in the notes
  (6.5); speed renamed Haste. "Yes, build half A": paralysis and slow,
  with the grave ghoul and mud-lurker test monsters, **Committed** (the
  commit named "Paralysis and slow, half A: freezing and slowing
  monster blows"). Half B (haste) was built with the player side,
  below.
- 29 Nov 2026. "so here's my thoughts about this stuff for players -
  only scouts and rogues get poisons, they are sold via a vendor by the
  trainer, they'd need to have the Use Poison skill to use them, Mages
  would have haste and slow spells slow first haste late, priests would
  get Paralyze (Hold Monster, Hold Person, ,etc)". Then "Yes, draft it":
  drafted (`design/player-conditions-draft.md`), measured, picks in the
  notes (6.5). "Yes, build it": the first piece (Use Poison, blade
  venom, Vesna's stall) **Committed** (the commit named "Use Poison:
  venom-coated weapons for rogues and scouts, and Vesna's stall").
- 29 Nov 2026. "build slow/haste piece please": Slow (mages 15), Haste
  (mages 30, 900 bits) and the swiftness draught (10 moons, the
  apothecary) **Committed** (the commit named "Slow and Haste for
  mages, and the swiftness draught").
- 29 Nov 2026. "build the hold piece": Hold Person (priests 15, holy
  warriors 25) and Hold Monster (priests 35) **Committed** (the commit
  named "Hold Person and Hold Monster for priests and holy warriors").
  The player-side draft is done.

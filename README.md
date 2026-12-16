# Middle Sea MUD: Iron Torvah

A text-based multi-user dungeon (a MUD), played in the web browser, set in
**Middle Sea**, an original fantasy world.

## The setting

The game takes place in the dwarven city of **Iron Torvah**, five months
after a disaster the city calls the Burn. It is early autumn. The city is
still grieving the mercenaries it lost, beastmen are tunnelling through the
abandoned mines toward its walls, and the tribes of the tundra speak of
something strange in the deep ice. Life goes on in the markets, temples,
taverns and docks, and there is always work for someone willing to take a
risk.

You start as a nobody, waking in a gray, fog-bound hall. You make your way
into the city, and from there fight, explore and trade your way out across
the lower city, the old mines, the western road, the tundra, a wrecked coast,
the beast wastes, the frozen northern sea, the deep ice beyond it, what
lies below that, the giants' wall far to the southwest, the Empire's border
in the east, and at last what is behind the Last Door.

## The mission

To build a classic MUD the way the old ones felt: a world you read rather
than watch, where every room is written by hand, every person has
something to say, and the danger is real. Then give it a world, story and
rules of its own, rather than a generic fantasy backdrop.

## The goals

- **A world worth exploring.** Hand-written rooms, people and creatures,
  grounded in the Middle Sea setting and its history, with regions that
  each feel different and reward going back.
- **Classic MUD play, with its own twist.** Levels, classes, gear, quests
  and death with real consequences, plus mechanics that belong to this
  world: ancestries with their own languages, darkness that needs a light,
  barter with the tundra tribes, poison, fire, frost and more.
- **Fair, tested numbers.** Fights are measured in a combat simulator before
  anything changes, so every class has a fair chance and the danger of each
  region matches its level.
- **Easy to play.** It runs in an ordinary web browser, with a map, a status
  bar and buttons for the common commands, and plain-English help for
  newcomers.
- **Easy to run and look after.** A small Node.js server with no add-on
  packages, plain text files for the world, and a game master's screen for
  editing rooms, helping players and keeping an eye on things.
- **A place for a small group of friends.** It's played solo and with a few
  friends for now, with the aim of running it on a small always-on server
  later.

## Where it stands

Playable from level 1 to 100, with six classes (warrior, rogue, scout, mage,
priest and holy warrior), seven ancestries, a starting zone, the lower
city, and regions out to the beast wastes, the northern sea, the deep ice, the halls below it, the Giant's Rampart, the Empire's border and the land behind the Last Door, plus quests, shops, trainers, a
map and the game master's screen. New areas and adventures are added one
piece at a time, each designed, measured and play-tested before it's built.

## How it's made

The world, its story and every design decision come from the project's
creator, who also steers and play-tests the game. The code is written
with Claude, an AI assistant from Anthropic, working from those decisions,
with automated tests for every piece and the combat simulator behind the
numbers.

## Running it yourself

1. Install [Node.js](https://nodejs.org/) (a recent version).
2. In the project folder, run `npm start` (on Windows PowerShell,
   `npm.cmd start`).
3. Open http://localhost:4000 in your browser and make an account.

`npm test` runs the tests.

## Rights

Copyright © 2026 the project's creator. All rights reserved. The Middle Sea
world, its story and characters, the game's text and the code are shared
here to read, and you may download and run the game for your own personal,
non-commercial play. No other license is granted: you may not copy,
change, share or reuse any of it for anything else.

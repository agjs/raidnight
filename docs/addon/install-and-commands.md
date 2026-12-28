# Install and commands

How to install the Raid Night addon, and every `/rn` command.

## Install

1. Download `RaidNight.zip` from the latest addon release on the
   [releases page](https://github.com/agjs/raidnight/releases).
2. Unzip it into `World of Warcraft\_forever_\Interface\AddOns\`. You should get `...\AddOns\RaidNight\RaidNight.toc`.
3. Restart the game. It finds new addons only when it starts.
4. Type `/rn check` in chat. It lists what this game client lets the addon do.

## Commands

| Command       | What it does                                                         |
| ------------- | -------------------------------------------------------------------- |
| `/rn`         | open or close the window                                             |
| `/rn plan`    | paste the raid plan from the site                                    |
| `/rn report`  | copy tonight's report for the site                                   |
| `/rn share`   | send the plan to the raid's addons (leader or assistant)             |
| `/rn sort`    | put the raid into the planned groups for the next boss               |
| `/rn finish`  | finish tonight's record, so the next pull starts a new one           |
| `/rn auto`    | hand out every loot by itself, or only by your click again           |
| `/rn quiet`   | stop or start saying rolls and winners in raid chat                  |
| `/rn check`   | list what this game client lets the addon do                         |
| `/rn clear`   | forget the loaded plan                                               |
| `/rn test`    | start or stop test mode, a pretend raid to try everything on alone   |

## Test mode

`/rn test` gives you a pretend raid, so you can click through the whole addon alone before a raid night. Type it
outside a group and out of combat. Type it again, or press **Leave test mode**, to stop.

- **The raid.** It is built from the plan you have loaded, with you as its leader. With no plan, it is a small sample
  raid of made-up players. A few players are missing and the groups are mixed up, so there is something to invite and
  to sort.
- **The Test tab.** Its buttons play the night forward: the missing players join, a ready check finishes, the raid
  wipes, the next boss dies, its loot drops, the players roll. **Reset the test** starts again from the beginning.
- **Handing out loot.** After **The boss's loot drops**, the Loot tab offers **Hand out this loot**, and `/rn auto`
  makes it always on, as on a raid night. Press **Players roll** when a roll is going. Two buttons show the rare
  cases: **The next hand-over fails (bags full)** lets you see the addon leave an item to your click, and **The same
  loot drops from another corpse** shows that a roll and a held item count for one corpse only. Pressing **The
  boss's loot drops** again opens the same loot with what is left in it. `/rn auto` typed in test mode lasts only
  for the test.
- **The other tabs.** They work as on a raid night. Sort the groups, start and end rolls, hand out loot, tell the raid
  about swaps, send the plan, copy the report.
- **Nothing reaches the game.** No chat line, addon message, invite, group move or item leaves your addon. What the
  raid would have read shows in your own chat, marked `[Test]`. The Test tab counts what was kept back.
- **Nothing of yours is changed.** Your loaded plan, the night you recorded and your settings are set aside and come
  back as they were when you leave. A reload or a logout ends test mode and saves nothing of it. A plan you paste
  during a test is used for the test only.
- **The report of a test.** You can open it on the Report tab to see what it looks like. Do not paste it on the site.
  It names a raid that does not exist, so the site answers that it is for another raid.
- **While it is on**, the window's title says *test mode*, every tab starts with a line that says so, and the addon
  hears nothing from the game. If you join a group, test mode ends by itself.

## Installing a build by hand

To try a build that is not released yet, such as `apps/addon/dist/RaidNight.zip` made by `python3 tools/package.py`:

1. Close the game, or be ready to restart it: it reads the list of an addon's files only when it starts.
2. In `World of Warcraft\_forever_\Interface\AddOns\`, delete the old `RaidNight` folder.
3. Unzip the build there. The folder must be named exactly `RaidNight`, after `RaidNight.toc` inside it:
   `...\AddOns\RaidNight\RaidNight.toc`. Under any other name the game does not load it.
4. Start the game. The chat line at login names the version.

After you replace the folder with a newer build, restart the game again. A `/reload` picks up changed files, but not
files a build adds.

Your saved plan and nights are not in that folder, so replacing it loses nothing.

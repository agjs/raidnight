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
| `/rn test`    | start or stop test mode: a tour of a raid night on a pretend raid    |

## Test mode

`/rn test` gives you a pretend raid and walks you through a raid night on it, alone, before your first real one.
Type it outside a group and out of combat, or press **Try it with a pretend raid** on the empty Raid tab. Type it
again, or press **Leave test mode**, to stop.

- **The tour.** A strip under the tabs says which step you are at, in one sentence, and what to press. It has ten
  steps: your raid with two players missing, the players join, you sort the groups, the boss dies, its loot drops, you
  hand it out, the raid rolls (a tie is rolled again), the held item goes to its player, the report, the end.
  - Where the game would act (players join, a boss dies), the strip has one filled button, such as **Next: they join**.
  - Where you would act, you press the real button in the window. It has a thick brass line around it.
- **The raid.** It is built from the plan you have loaded, with you as its leader. With no plan, it is a small sample
  raid of made-up players. A few players are missing and the groups are mixed up, so there is something to sort.
- **Explore freely.** This link in the strip leaves the tour and adds a **Test** tab. Each of its buttons has a
  sentence beside it that says what it simulates: the missing players join, a ready check finishes, the raid wipes,
  the next boss dies, its loot drops, the players roll. **Bags full** lets the next hand-over fail, so you see the
  addon leave an item to your click. **Second corpse** drops the same loot again, to show that a roll and a held item
  count for one corpse only. **Reset the test** starts again, and **Restart the tour** goes back to the first step.
- **The other tabs.** They work as on a raid night. Sort the groups, start and end rolls, hand out loot, tell the raid
  about swaps, send the plan, copy the report. `/rn auto` typed in test mode lasts only for the test.
- **Nothing reaches the game.** No chat line, addon message, invite, group move or item leaves your addon. The strip
  says so on every tab. What the raid would have read shows in your own chat, marked `[Test]`, and the Test tab counts
  what was kept back.
- **Nothing of yours is changed.** Your loaded plan, the night you recorded and your settings are set aside and come
  back as they were when you leave. A reload or a logout ends test mode and saves nothing of it. A plan you paste
  during a test is used for the test only.
- **The report of a test.** The tour opens it so you see what it looks like. Do not paste it on the site. It names a
  raid that does not exist, so the site answers that it is for another raid.
- **While it is on**, the addon hears nothing from the game. If you join a group, test mode ends by itself.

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

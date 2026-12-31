# Images for the CurseForge page

The logo, the gallery header and three design previews for the addon's CurseForge project, RaidNight.party.

## What is here

| File | Size | Use |
| --- | --- | --- |
| `icon-400.png` | 400 x 400 | The project logo: the raven mark on charcoal. |
| `header-1280x720.png` | 1280 x 720 | The first image of the gallery, made from `docs/assets/social-preview.png` (scaled to 720 high, sides trimmed). |
| `preview-1-plan.png` | 1280 x 720 | Design preview: no plan yet, the paste box, the Raid tab. |
| `preview-2-loot.png` | 1280 x 720 | Design preview: the Loot tab during and after a roll, while the loot is handed out, and after an item went out. |
| `preview-3-report.png` | 1280 x 720 | Design preview: the Report tab, the report to copy, and a step of test mode's tour. |

All of it is our own brand art or drawn from the addon's own texts. Nothing comes from the game.

## The previews are not screenshots

The three `preview-*.png` files are put together from pictures of the addon's window that
`apps/addon/tools/preview/` draws from the mock client (see
[Developing the addon](../../developing.md#looking-at-the-window-without-the-game)): the real addon code laid out with
a stand-in font, sample names and items, and a coloured square in place of each item's icon. Each carries the strip
"Design preview, not an in-game screenshot". They show what the window says and how it is laid out, not how the game
draws it.

To make them again after the window changes: `luajit tools/preview/states.lua <dumps>`, then
`node tools/preview/shoot.js <dumps> <pictures> --scale 2 --background none`, and place the pictures at half size in
two columns on `#23231f`, under the title line and over the strip, at 1280 x 720.

**Replace them with real screenshots before the first upload if the addon has run in the game by then, and otherwise
as soon as it has.** Delete the preview files when the screenshots are in.

## Screenshots to capture in the game

Capture at 1920 x 1080 or larger, interface scale at its default, with the window over a calm background (a city or
the raid's entrance, not a fight). Crop to 16:9. Use a test raid with made-up reserves, and hide the chat frames and
any name you have no permission to show. Save as PNG under the names below.

| File | Window and state | How to get there | Caption |
| --- | --- | --- | --- |
| `shot-1-raid-tab.png` | Raid tab, plan loaded, as leader in a raid group with one player missing and one sitting out | `/rn plan`, paste, Read the plan | The plan in game: the next boss, who is missing and who sits out |
| `shot-2-sort-groups.png` | Raid tab with "Groups: n to move" and the Sort the groups button, the game's raid window open beside it | join the raid with players in the wrong groups | One click puts the raid into the planned groups |
| `shot-3-paste.png` | The paste box with a plan text in it, before Read the plan | `/rn plan`, Ctrl+V | The plan comes from the raid's page as text you paste |
| `shot-4-loot-rolling.png` | Loot tab while a roll runs, with two rolls in | open a boss's loot, Start the roll, have two players /roll | Only players who reserved the item count |
| `shot-5-loot-result.png` | Loot tab after the roll, with the winner and the Give to button (master loot) | wait 20 seconds or End the roll | The winner, and one click to hand the item over |
| `shot-6-tooltip.png` | An item tooltip with the "Raid Night: reserved by" line | hover a reserved item in the loot window or a chat link | Reserves in every item tooltip |
| `shot-7-report-tab.png` | Report tab after at least one boss fight and one ready check | open the window, Report | The night is recorded without anyone doing anything |
| `shot-8-report-copy.png` | The report text, selected, ready to copy | `/rn report` | One text to paste on the raid's page |
| `shot-9-member.png` | Raid tab on a member's client: the plan "Sent by" the leader, no action buttons | join the leader's raid on a second account | Members paste nothing: the plan arrives from the leader |

Upload them in this order after the header. CurseForge shows the first image of the gallery in listings.

## Rules for every image

- No Blizzard logo, no game key art, no trademarked asset; game screenshots show only the addon in use.
- No real player's character name without their permission.
- No text that promises what the addon does not do.

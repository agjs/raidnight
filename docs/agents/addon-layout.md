# Layout

Data flows one way: game events, then pure modules, then the saved session, then pure views, then the window.

## Folders are layers

| Folder | Rank | May use | Holds |
| --- | --- | --- | --- |
| `Core/` | 0 | nothing in the addon | no game knowledge: text, JSON, codec, events, timers, saved data |
| `Services/` | 1 | Core | `Services/Api/`, the only code that calls game functions |
| `Features/` | 2 | Core, Services, other features' public names | one folder per feature |
| `UI/` | 3 | all of the above | views (pure rows) and the window (frames) |
| `Commands/` | 4 | all of the above | slash commands |
| `Init.lua` | 5 | everything | wiring on ADDON_LOADED, the only file at the top of `apps/addon/` |

A layer may not use a layer above it. `lint:meta` checks this from the `ns.module("...")` names.

## File names

Every non-test Lua file is `<Feature>[.<sub>].<role>.lua`, inside the folder named `<Feature>`:

- `types`: LuaLS annotations only, no code. Example: `Plan.types.lua`.
- `constants`: literal tables and strings only. Example: `Loot.constants.lua`.
- `utils`: pure functions, no game calls, no saved data. Example: `Loot.rolls.utils.lua`.
- `service`: touches saved data, state, timers, events or the game. Example: `LootDesk.roll.service.lua`.
- `ui`: creates or changes frames. Example: `Window.rows.ui.lua`.

Every `utils`, `service` and `ui` file has a sibling test with the same name and `.test.lua`, such as
`Loot.rolls.utils.test.lua`. Tests are never listed in the TOC.

## Modules

`ns.module("Layer.Feature")` returns the table all files of that feature extend. A third segment, as in
`ns.module("Features.Loot.Desk")`, is internal to that feature: nothing outside the feature may name it.
Internal helpers that several files of one feature share are such internal modules.

## Load order

`RaidNight.toc` lists every non-test file in load order: `Core/Namespace` first, `Init.lua` last, and
each feature's files together, after the features they use. The client loads files in that order only.
`lint:meta` checks that the TOC lists exactly the non-test files, once each, and that the order satisfies the
dependencies. Tests load the TOC through `tools/toc-files.lua`, so a test sees the same order the game does.

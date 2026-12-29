# Testing

How the addon is tested without the game: the runner, the mock client and the scenarios.

## Runner

`luajit tools/test.lua` runs every `*.test.lua` under `Core/`, `Services/`, `Features/`, `UI/`, `Commands/` and `Scenarios/`. A filter keeps only the paths that contain its text:
`luajit tools/test.lua Loot`. The runner is dependency-free: `describe`, `it`, `expect(...).toBe / toEqual / toBeTruthy /
toBeFalsy / toBeNil / toContain`, and `loadAddon(files)`, which loads the listed files like the client does.

## Unit tests

Each `utils`, `service` and `ui` file has a sibling test. Test what a player would see or what gets recorded, not internals.
Keep every existing assertion when you move a test; never delete, skip or weaken one.

## The mock client

`tools/wow-mock.lua` (with `tools/mock/`) is a strict mock of the client. It refuses an event the client does not have
(`tools/forever-events.lua`) and a method an interface object does not have (`tools/forever-widgets.lua`). Time moves
only when a test calls `mock.advance(seconds)`. `mock.loadToc` loads the real TOC in order.

## Scenarios

`Scenarios/` plays whole stories through the real addon, driven the way a player drives it: a raid night as
leader and as member, hidden values, plan sharing. Every scenario ends by checking that the game's error handler saw
nothing. Shared helpers are in `tools/scenarios.lua`.

## Vectors

`apps/addon/vectors/plan.txt`, `apps/addon/vectors/report.txt` and `apps/addon/vectors/report-deaths.txt` (the same
night from a client that counts deaths) are sample texts shared with the site. The Lua vector tests and
the site's tests read the same files. See [text-formats.md](addon-text-formats.md) before you change either.

## Not verified in the game client

The mock is built from the client's API export, but the addon has not run in the game yet. Anything a test cannot see
(how a window looks, what the client does at a real raid) is a question for the game. Say so when you report it.

# Code rules

The rules every Lua file in `apps/addon/` follows. The checks enforce most of them.

## One adapter for the game

Only `Services/Api/*.lua` may use game globals. A few plumbing files may too, each for its own job, and
they are listed by name in `.luacheckrc`: `Core/Events/*.service.lua` (the event frame), `Core/Scheduler/*.service.lua`
(timers) and `UI/Window/*.ui.lua` (frames). `luacheck` fails any other file that uses a game global.
Adding a game function means adding it to `.luacheckrc` and to `Services/Api/` together, after checking it in the client
export (see [client-api.md](addon-client-api.md)).

## Secret values

During a boss fight the client hands addons opaque values that raise an error when compared, joined to text or used as
a table key. Everything read from a unit, an aura or the meter goes through `Api.plain`, which turns a secret into nil.
`Core/Events` gives a handler nil in place of a secret, so handlers check their arguments' types.

## Pure first

Pure modules take data and return data. They never touch a global. The tests run them, and every decision lives there.

## Nothing from outside is trusted

Pasted text, addon messages and the saved file are checked before use: `Codec.unpack` (length, shape, checksum),
`Plan.read` (every field, every limit, a clean copy), `Store.load` (types, damaged sessions, a newer schema). A plan from
another player is accepted only from the group's leader or an assistant.

## Limits (enforced by `check.sh`)

| Rule | Limit | Where it is checked |
| --- | --- | --- |
| Lines per source file | 300 | `lint:meta` `file-length` |
| Lines per test file | 400 | `lint:meta` `file-length` |
| Lines per function | 40 | `lint:meta` `function-length` |
| Cyclomatic complexity per function | 10 | `luacheck` |
| Line width | 120 columns | `luacheck` and `stylua` |
| Identifier length | at least 2 characters; `_` and numeric-for `i`, `j`, `k` allowed | `lint:meta` `identifier-length` |
| Suppression comments | none: `luacheck:`, `---@diagnostic` and `stylua: ignore` are banned | `lint:meta` `no-inline-suppression` |

A limit is never relaxed to make a finding go away. Change the code.

## Performance

No `OnUpdate` anywhere. Bursty events are debounced with `Core/Scheduler`. The window does nothing while hidden. Frames
are created once and reused. A view returns rows (`{ kind = "line", text, right }`), and actions are data
(`{ type = "roll", item = 17064 }`) that the window carries out. Fields set on frames are never nil (use `false`).

## Words and look

Sentence case, plain language, whole sentences a player can act on. Every failure a player can cause says what to do next.
The look is the site's warm charcoal, ivory and brass, with no accent stripes.

# Text formats

Plans and reports travel as text between the site and the addon:

- `RN1:<Adler-32 checksum, 8 hex digits>:<base64 of JSON>`
- `RNZ1:<checksum of the JSON>:<base64 of deflate(JSON)>`, for long texts (the addon uses deflate only after checking it works)

The shapes are written at the top of `Features/Plan/Plan.types.lua` (a plan) and
`Features/Report/Report.types.lua` (a report), and in `apps/api/src/lib/addon/addon.ts` on the site.

## Changing a format

A change to either format changes both sides and the sample files. Write the samples again with:

```sh
cd apps/api && UPDATE_VECTORS=1 bun test tests/lib/addon/addon.test.ts # writes apps/addon/vectors/plan.txt
cd apps/addon && UPDATE_VECTORS=1 luajit tools/test.lua Vectors            # writes apps/addon/vectors/report.txt and report-deaths.txt
```

`report-deaths.txt` is written by the addon from version 0.3.0. A pull's optional `died` is how often each person died
during it, as `[person number, count]` rows like `dmg`; a pull without it has unknown deaths. `dead`, who was down
when the pull ended, is something else and is never read as a count. An optional field an older reader ignores needs
no new prefix.

A format change that an older addon or site cannot read needs a new prefix (`RN2`), never a silent change.

A reserve's `x` (the players with extra reserves on the item, as in `p = { 3, 4 }, x = { 4 }`) is an optional field
that an older reader ignores, so the prefix stays `RN1`: an older addon gives such a player one roll.

A reserve and a held item may carry `b`, the position (`bosses[].p`) of the boss that drops the item. It is optional
too, and the prefix stays `RN1`: without it the addon names no boss beside the item.

## Loot news between addons

The leader's addon tells the raid's addons about the loot in short lines of text, as addon messages under the prefix
`RaidNightLoot` (the plan travels under `RaidNight`). An addon from before this never registered that prefix, so the
game does not deliver these lines to it. They are written and read in `Features/Sync/Sync.loot.utils.lua`:

- `D~<part>~<parts>~<id>=<name>;<id>=<name>...` what dropped, in as many lines as it takes
- `S~<id>~<seconds>~<r or o>~<name>~<who>` a roll started: for the reservers (`r`) or open (`o`); `<who>` names who
  may roll only in the roll-off of a tie, otherwise each addon takes the reservers from its own plan
- `E~<id>~<main or off>~<high>~<winners>` a roll ended
- `X~<id>` a roll was called off

Names are joined with `;`. Only the group's leader and assistants are listened to, a line that does not fit is
dropped, and what is heard only changes what a player sees. A new kind of line needs a new first letter, which older
readers drop.


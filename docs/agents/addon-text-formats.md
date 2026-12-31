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
cd apps/addon && UPDATE_VECTORS=1 luajit tools/test.lua Vectors            # writes apps/addon/vectors/report.txt
```

A format change that an older addon or site cannot read needs a new prefix (`RN2`), never a silent change.

A reserve's `x` (the players with extra reserves on the item, as in `p = { 3, 4 }, x = { 4 }`) is an optional field
that an older reader ignores, so the prefix stays `RN1`: an older addon gives such a player one roll.

A reserve and a held item may carry `b`, the position (`bosses[].p`) of the boss that drops the item. It is optional
too, and the prefix stays `RN1`: without it the addon names no boss beside the item.

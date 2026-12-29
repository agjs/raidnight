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

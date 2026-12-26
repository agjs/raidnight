# The addon

The overview for work in `apps/addon/`, and the index of the addon guides.

- `apps/addon/` is the in-game addon (Lua) that brings a raid's plan into WoW and the night's record back.
  For players and developers, see [docs/addon/](../addon/README.md).
- The rules and guides for agents are below. Read only the one your task matches.
  - [Folder layers, file names, load order](addon-layout.md)
  - [Code rules: one adapter, secret values, pure first, limits](addon-code-rules.md)
  - [Types: LuaLS annotations and the generated client definitions](addon-types.md)
  - [Tests, the mock client, scenarios](addon-testing.md)
  - [The text formats shared with the site](addon-text-formats.md)
  - [`./check.sh` and the repo rules](addon-checks.md)
  - [Client API truth and regenerating the client lists](addon-client-api.md)
- `cd apps/addon && ./check.sh` runs every check and must pass before work is done.
- Its text format has a second half in `apps/api/src/lib/addon/addon.ts`. Change both together.

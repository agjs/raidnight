# Checks and the gate

`./check.sh` (from `apps/addon/`) is the one merge gate. It runs these steps in this order, and stops at the first failure:

1. **format**: `stylua --check` on every Lua file (not the generated `forever-*` lists).
2. **lint**: `luacheck --quiet Core Services Features UI Commands Scenarios Init.lua tools` (0 warnings; the rules are in `.luacheckrc`).
3. **types**: `tools/gen-types.py --check`, then `lua-language-server --check .` (no problems).
4. **meta rules**: the unit tests of the checker, then `tools/lintmeta/cli.py` (the repo rules), then `--check-docs`.
5. **tests**: `luajit tools/test.lua`.
6. **release tools**: `tools/publish_test.py`.
7. **package**: `tools/package.py` twice; the two builds must have the same sha256. It writes `dist/RaidNight-<version>.zip`, `dist/RaidNight.zip` and `dist/RaidNight.json`.

CI (`.github/workflows/ci.yml`, job `addon`) and the release (`addon-release.yml`) run this same script after installing
pinned tools: StyLua 2.7.0, LuaLS 3.19.4, and `luajit` and `luacheck` from apt. Downloads are checked with sha256.

## Repo rules (`lint:meta`)

`tools/lintmeta/` holds the rules as a registry (`registry.py`). Each rule has a name, a one-line description, and
fixture tests in `tools/lintmeta/tests/fixtures/`. `RULES.md` is generated from the registry:

```sh
cd apps/addon && python3 tools/lintmeta/cli.py --write-docs   # after you add or change a rule
cd apps/addon && python3 tools/lintmeta/cli.py --check-docs   # the gate: fails when RULES.md is stale
```

To add a rule: write the check in a `rules_*.py` file, register it in `registry.py`, add a passing and a failing fixture,
then write the docs.

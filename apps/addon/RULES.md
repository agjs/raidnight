# lint:meta rule catalog

Generated from `tools/lintmeta/registry.py`; do not edit by hand.

- Run the rules: `python3 tools/lintmeta/cli.py`
- Refresh this file: `python3 tools/lintmeta/cli.py --write-docs`

| Rule | What it guards |
| ---- | -------------- |
| `one-concern-per-file` | Each shipped file except Init.lua is <Layer>/<Feature>/<Feature>[.<sub>].<role>.lua with a known layer and role. |
| `file-length` | A Lua file has at most 300 lines, a test file at most 400. |
| `function-length` | A function has at most 40 lines; seen only where a line starts with `function` or has `= function(`, and closed by `end` at the same indentation (relies on StyLua formatting). |
| `identifier-length` | Locals, parameters and loop variables have at least 2 characters, except `_` and numeric counters i, j, k; table fields, globals and `self.x` members are not checked. |
| `layer-dependencies` | ns.module("Layer.Feature[.Sub]") reaches no higher layer and no other feature's Sub, and a file adds members only to its own feature; only literal names are seen. |
| `toc-load-order` | The TOC lists each shipped file once, Core/Namespace first, Init.lua last, features together and after what they reference, without cycles. |
| `sibling-test-exists` | Every utils, service and ui file has <name>.<role>.test.lua beside it. |
| `no-inline-suppression` | No `luacheck:`, `@diagnostic` or `stylua: ignore` comments in the addon's Lua. |
| `version-parity` | The TOC version, ns.version and the first version heading of CHANGELOG.md are the same. |
| `ci-runs-gate` | The addon and release jobs run ./check.sh in apps/addon/ and call no Lua tool directly outside `Lua tools` steps. |
| `actions-pinned` | Every `uses:` in the addon workflows names vX.Y.Z or a 40-character commit SHA. |
| `downloads-checksummed` | Every curl in the addon workflows is followed in its step by `sha256sum -c` (one check covers those before it). |

# Agent guides

Short single-topic guides for AI agents working in this repository. People are welcome to read them too.

The index is [AGENTS.md](../../AGENTS.md) at the repository root: find the row your task matches and read that one
guide. If a guide and the lint configuration disagree, the lint configuration wins.

## The product and the app

| Guide | What it covers |
| --- | --- |
| [Principles](principles.md) | The few rules behind every product decision. |
| [Layout](layout.md) | Where code, data and docs live. |
| [Look and feel](look-and-feel.md) | Colours, type, art and layout of the screens. |
| [Actions toolbar](toolbar.md) | Where an area's actions sit. |
| [Running the app](running-the-app.md) | The local database port, and what to run before work is done. |
| [Deploy](deploy.md) | The rules for changing `infra/k8s/` and releases. |
| [Commits and PR titles](commits.md) | Conventional Commits, as the hooks and CI check them. |

## The addon

| Guide | What it covers |
| --- | --- |
| [The addon](addon.md) | The overview, and the index of the guides below. |
| [Layout](addon-layout.md) | Folder layers, file names and load order. |
| [Code rules](addon-code-rules.md) | One adapter for the game, secret values, pure code first, limits. |
| [Types](addon-types.md) | LuaLS annotations and the generated client definitions. |
| [Testing](addon-testing.md) | The runner, the mock client and the scenarios. |
| [Text formats](addon-text-formats.md) | The plan and report texts shared with the site. |
| [Checks and the gate](addon-checks.md) | What `./check.sh` runs, and the repository rules. |
| [Client API truth](addon-client-api.md) | Where the game's API lists come from and how to regenerate them. |

## See also

- [Agent setup guide](../contributing/agent-setup.md), for setting the project up on a contributor's machine
- [Quality gates](../development/quality-gates.md)
- [All documentation](../README.md)

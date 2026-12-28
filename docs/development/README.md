# Development

Running, testing and gating the server (`apps/api`) and the web app (`apps/ui`).

| Page | What it covers |
| --- | --- |
| [Running the app locally](running-the-app.md) | Requirements, the first run, the local database, and where the code lives. |
| [Database migrations](migrations.md) | How the schema changes now that production has data: writing, testing and releasing a migration. |
| [Testing the app](testing.md) | The test commands and what the tests cover. |
| [Storybook](storybook.md) | Every primitive of the web app on its own: how to run it, where stories live, the rules. |
| [Quality gates](quality-gates.md) | Every gate and what it runs, the security checks, the git hooks and CI. |

## The commands that matter

Run these from the repository root.

```sh
bun install           # once: both apps and the git hooks
bun run dev           # the server on port 3000
bun run dev:web       # the web app on port 5173
bun run storybook     # the web app's primitives on port 6006
sh scripts/gate.sh    # every check, before a change is done
```

## See also

- [The server](../../apps/api/README.md) and [the web app](../../apps/ui/README.md)
- [Developing the addon](../addon/developing.md)
- [All documentation](../README.md)

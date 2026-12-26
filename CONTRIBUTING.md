# Contributing

Thank you for considering a contribution. Raid Night is maintained by one person, so the process is short.

| You want to | Start here |
| --- | --- |
| Share an idea or report a bug | [Open an issue](https://github.com/agjs/raidnight/issues/new/choose) |
| Contribute without writing code | [Help make Raid Night better, with your AI assistant](docs/contributing/README.md) |
| Change the code | The rest of this page |
| Report a security problem | [SECURITY.md](SECURITY.md), never an issue |

## Before you start

- Open an issue first for anything bigger than a small fix, so the approach can be agreed.
- Read [AGENTS.md](AGENTS.md). It indexes the guides for each area of the repository.
- Read [how the planner works](docs/product/design.md). It describes what the product does and how it decides.

## Set up

Local setup is in [docs/development/running-the-app.md](docs/development/running-the-app.md). It needs Bun 1.4 and
PostgreSQL 17, and the local database runs on port 54329.

## Run the checks

Run the gate for the part you changed. They all need `bun install` at the repository root first. The full list is
in [docs/development/quality-gates.md](docs/development/quality-gates.md).

| Part | Command |
| --- | --- |
| Everything | `sh scripts/gate.sh` |
| Server | `bun run --cwd apps/api validate` |
| Web app | `bun run --cwd apps/ui validate` |
| Addon | `cd apps/addon && ./check.sh` |

Check any change to a screen in a real browser, including a phone-sized view. The look and layout rules are in
[docs/agents/look-and-feel.md](docs/agents/look-and-feel.md).

## Commits and pull requests

- Use Conventional Commits for every commit and for the pull request title, for example
  `fix(api): keep the session after refresh`. See [docs/agents/commits.md](docs/agents/commits.md).
- Pull requests are squash-merged, so the title becomes the commit on `main`.
- Fill in the pull request template, including the checklist.
- Keep changes focused. Do not reformat files you did not otherwise change.

## Review and merging

Only the maintainer merges changes to `main`. A pull request needs the maintainer's review, and every review
conversation must be resolved before merging. The maintainer may take some time to reply.

## Data and generated files

Files under `data/seed/` are built by the tools in `tools/`. Do not edit them by hand: change the tool or its source
and rebuild. The same goes for `apps/ui/src/lib/api/schema.d.ts` and `apps/addon/RULES.md`, which are generated.

## Conduct

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Licence

Raid Night is published under the [MIT licence](LICENSE).

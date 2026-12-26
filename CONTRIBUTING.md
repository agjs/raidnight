# Contributing

Thank you for considering a contribution. Raid Night is maintained by one person, so the process is short.

**Not a programmer? Start here:** [docs/contributing/README.md](docs/contributing/README.md). You open an AI assistant and paste one prompt.

## Before you start

- Open an issue first for anything bigger than a small fix, so the approach can be agreed.
- Read [AGENTS.md](AGENTS.md). It indexes the guides for each area of the repository.
- The product design in [docs/product/design.md](docs/product/design.md) describes what the product does and how it decides.

## Run the checks

Run the gates for the area you changed. The full list is in [docs/development/quality-gates.md](docs/development/quality-gates.md).

```sh
sh scripts/gate.sh                    # everything (needs `bun install` at the repository root first)
cd apps/api && bun run validate       # server
cd apps/ui && bun run validate        # web app
cd apps/addon && ./check.sh           # in-game addon
```

Local setup for the app is in [docs/development/running-the-app.md](docs/development/running-the-app.md). Use the local Postgres on port 54329.

Check any change to a screen in a real browser. The repository's look and layout rules are in
[docs/agents/look-and-feel.md](docs/agents/look-and-feel.md).

## Commits and pull requests

- Use Conventional Commits for every commit and for the pull request title, for example
  `fix(app): keep the session after refresh`. See [docs/agents/commits.md](docs/agents/commits.md).
- Pull requests are squash-merged, so the title becomes the commit on `main`.
- Fill in the pull request template, including the checklist of gates.
- Keep changes focused. Do not reformat files you did not otherwise change.

## Review and merging

Only the maintainer merges changes to `main`. Pull requests need the maintainer's review, and every review
conversation must be resolved before merging. Please be patient; the maintainer may take some time to reply.

## Data and generated files

Files under `data/seed/` are built by the tools in `tools/`. Do not edit them by hand; change the tool or its source and rebuild.

## Conduct

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

Do not report security problems in issues or pull requests. See [SECURITY.md](SECURITY.md).

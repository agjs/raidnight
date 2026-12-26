<p align="center">
  <img src="docs/assets/readme-banner.png" alt="Raid Night: raid planning for WoW: Forever communities" width="100%" />
</p>

<p align="center">
  <a href="https://raidnight.party"><img src="https://img.shields.io/badge/raidnight.party-D4B36B?style=for-the-badge&logo=safari&logoColor=D4B36B&labelColor=090909" alt="raidnight.party"></a>
  <a href="docs/README.md"><img src="https://img.shields.io/badge/Docs-D4B36B?style=for-the-badge&logo=readthedocs&logoColor=D4B36B&labelColor=090909" alt="Docs"></a>
  <a href="docs/addon/"><img src="https://img.shields.io/badge/Addon-D4B36B?style=for-the-badge&logo=lua&logoColor=D4B36B&labelColor=090909" alt="Addon"></a>
  <a href="docs/self-hosting/"><img src="https://img.shields.io/badge/Self--hosting-D4B36B?style=for-the-badge&logo=docker&logoColor=D4B36B&labelColor=090909" alt="Self-hosting"></a>
</p>

<p align="center">
  <a href="https://github.com/agjs/raidnight/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/agjs/raidnight/ci.yml?branch=main&label=CI&style=for-the-badge&labelColor=090909" alt="CI"></a>
  <img src="https://img.shields.io/badge/License-MIT-e8e8ed?style=for-the-badge&labelColor=090909" alt="MIT">
  <a href="https://securityscorecards.dev/viewer/?uri=github.com/agjs/raidnight"><img src="https://img.shields.io/ossf-scorecard/github.com/agjs/raidnight?label=Scorecard&style=for-the-badge&labelColor=090909" alt="OpenSSF Scorecard"></a>
  <img src="https://img.shields.io/badge/Secrets-gitleaks-D4B36B?style=for-the-badge&labelColor=090909" alt="gitleaks">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=fbf0df&labelColor=090909" alt="Bun">
  <img src="https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=3178c6&labelColor=090909" alt="TypeScript">
  <img src="https://img.shields.io/badge/Elysia-D4B36B?style=for-the-badge&labelColor=090909" alt="Elysia">
  <img src="https://img.shields.io/badge/React-20232a?style=for-the-badge&logo=react&logoColor=61dafb&labelColor=090909" alt="React">
  <img src="https://img.shields.io/badge/Drizzle-C5F74F?style=for-the-badge&logo=drizzle&logoColor=C5F74F&labelColor=090909" alt="Drizzle">
  <img src="https://img.shields.io/badge/PostgreSQL-4169e1?style=for-the-badge&logo=postgresql&logoColor=4169e1&labelColor=090909" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Docker-2496ed?style=for-the-badge&logo=docker&logoColor=2496ed&labelColor=090909" alt="Docker">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=4B32C3&labelColor=090909" alt="ESLint">
  <img src="https://img.shields.io/badge/Conventional%20Commits-E8DFC9?style=for-the-badge&logo=conventionalcommits&logoColor=E8DFC9&labelColor=090909" alt="Conventional Commits">
</p>

<p align="center"><sub>Fan-made, not affiliated with Blizzard.</sub></p>

Raid Night is a raid planner for WoW: Forever communities. Players sign in with Discord and answer the bot's
direct messages; the web app shows the detail: fair rosters with per-boss swaps and role changes, soft reserves,
and the night's record. The in-game addon brings the plan into the game and sends the record back.

Live at [raidnight.party](https://raidnight.party).

## What it does

- **Sign-in and messages.** Players sign in with Discord. The Discord bot sends them their raids and asks for their
  availability in direct messages.
- **Rosters.** The system builds a fair roster from availability and the player's standing, and leaders can swap
  players per boss and change roles.
- **Soft reserves.** Players reserve items for their raid; the leader sees them when loot drops.
- **Groups for the raid.** Line-up groups are planned per boss and can take buffs into account.
- **In-game addon.** The addon reads the plan, shows who is missing and who swaps, sorts the groups, runs loot rolls
  and records attendance, loot and the game's meter totals for the site.

## Quick start

Requirements: [Bun](https://bun.sh) 1.4 and PostgreSQL 17 on your `PATH`.

```sh
cd app
bun install
bun run db:init        # a local Postgres cluster on port 54329
bun run db:migrate
bun run db:seed        # raids, bosses, items and drops, from data/
bun run db:dev-seed    # a sample community and upcoming raids (refused in production)
bun run dev            # API on port 3000, API docs at /swagger
bun run dev:web        # in another terminal: web app on port 5173
```

The full steps are in [docs/development/running-the-app.md](docs/development/running-the-app.md).

## Repository map

| Path | What it holds |
| --- | --- |
| [`apps/api/`](apps/README.md) | The server: one Bun service (API, job runner, Discord bot) that also serves the built web app. Postgres only. |
| [`apps/ui/`](apps/README.md) | The web app (Vite, React and Tailwind 4). |
| [`apps/addon/`](apps/addon/README.md) | The in-game addon (Lua 5.1). `./check.sh` runs its checks. |
| [`infra/`](infra/k8s/README.md) | `infra/compose/`: Docker Compose for one machine. `infra/k8s/`: Kubernetes manifests for a cluster. |
| [`scripts/`](scripts/gate.sh) | `gate.sh` runs every check; `ci/` holds the git hook scripts. |
| [`data/`](docs/maintainers/data.md) | Game data: the hand-kept raid list and the files built for the app's database. |
| [`tools/`](docs/maintainers/tools.md) | The hand-run tools that refresh `data/` and make the painted art. |
| [`docs/`](docs/README.md) | Everything written down: product, development, addon, self-hosting, and agent guides. |
| [`.github/`](.github/) | Issue and pull request templates, CODEOWNERS, and the CI and release workflows. |
| [`.claude/`](.claude/) | Skills for Claude Code, such as the raid art skill. |

## Quality gates

Every change should pass the gates for the area it touches. The full list is in
[docs/development/quality-gates.md](docs/development/quality-gates.md).

- **Everything:** `sh scripts/gate.sh` from the repository root.
- **App:** `bun run validate` in `apps/api` and in `apps/ui`.
- **Addon:** `cd apps/addon && ./check.sh` runs formatting, lint, types, the repository rules, tests and the package build.

Commit messages and PR titles follow Conventional Commits; see [docs/agents/commits.md](docs/agents/commits.md).

## Self-hosting

The app is one container image and needs one Postgres database. On one machine, use Docker Compose:
[docs/self-hosting/docker-compose.md](docs/self-hosting/docker-compose.md). On a Kubernetes cluster:
[docs/self-hosting/deploy.md](docs/self-hosting/deploy.md). Outside services are optional and listed in
[docs/self-hosting/integrations.md](docs/self-hosting/integrations.md).

## Documentation

Start at [docs/README.md](docs/README.md). The product design is in [docs/product/design.md](docs/product/design.md).
For agents and contributors, [AGENTS.md](AGENTS.md) indexes the guides.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports go through [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE).

---

Raid Night is a fan-made tool. It is not affiliated with, endorsed by, or sponsored by Blizzard Entertainment.

# Apps

The three parts of Raid Night that ship: the server, the web app and the in-game addon.

| Folder | What it is | Built with |
| --- | --- | --- |
| [`api/`](api/README.md) | The server: the HTTP API, the job runner and the Discord bot in one service. It also serves the built web app. | Bun, Elysia, Drizzle, PostgreSQL 17 |
| [`ui/`](ui/README.md) | The web app players and leaders open in a browser. | Vite, React, Tailwind 4 |
| [`addon/`](addon/README.md) | The in-game addon that brings a raid's plan into the game and the night's record back. | Lua 5.1 |

## How they fit together

- `api/` and `ui/` are one Bun workspace whose root is the repository root. Install once, and run commands from there.
- The web app calls the server through a typed client generated from the server's OpenAPI document.
- The addon never talks to the internet. A plan and a report travel as text that a player copies between the site and the game.

## Commands

Run these from the repository root.

| Command | What it does |
| --- | --- |
| `bun install` | Installs both apps and the git hooks. |
| `bun run dev` | Starts the server on port 3000. |
| `bun run dev:web` | Starts the web app on port 5173. |
| `sh scripts/gate.sh` | Runs every check for all three apps, then the repository rules. |

## See also

- [Running the app locally](../docs/development/running-the-app.md)
- [Testing](../docs/development/testing.md) and [quality gates](../docs/development/quality-gates.md)
- [The addon's documentation](../docs/addon/README.md)

# Layout

Where code, data and docs live in the repository.

- `apps/api`, `apps/ui`: the product. One Bun service (`apps/api`: Elysia API, job runner, Discord bot) that also
  serves the web app (`apps/ui`: Vite, React, Tailwind 4). Postgres only. Run it with [running the app](running-the-app.md).
- The repository root is the Bun workspace root: `package.json`, `bun.lock`, `.env.example` and the `Dockerfile` live there.
- `apps/ui/src/components/ui`: the interface primitives. Raw `button`, `input`, `select` and similar elements are
  written only there; everything else uses a primitive and picks one of its variants.
- `apps/ui/src/lib/api`: the typed API client, generated from the server's OpenAPI document. Features call it directly.
- `apps/ui/src/features`: one folder per area of the product.
- `apps/addon/`: the in-game addon (Lua). See [the addon](addon.md).
- The screens: the live app is the reference. The product is described in `docs/product/design.md`.
- `data/`, `tools/`: game data and the hand-run tools that refresh it. See [data](../maintainers/data.md) and [tools](../maintainers/tools.md).
- `infra/compose/`: Docker Compose for one machine. See [Docker Compose](../self-hosting/docker-compose.md).
- `infra/k8s/`: Kubernetes manifests for a self-hosted install. See [self-hosting](../self-hosting/deploy.md).
- `scripts/`: `gate.sh` runs every check; `db.sh` runs the local database; `ci/` holds the git hook scripts.
- `docs/`: everything written down. See [docs/README.md](../README.md).

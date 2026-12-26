# Docker Compose

Raid Night on one machine: the app and a PostgreSQL 17 database, started with one command.

| File | What it is |
| --- | --- |
| `compose.yaml` | The stack: the `app`, its `postgres` database, and a `sample-data` step that runs once. |
| `compose.dev.yaml` | Optional. Opens the database to this computer only, on port 15432, for your own tools. |
| `.env.example` | Every setting, described in plain words. Copy it to `.env`, which is git-ignored. |

## Start it

```sh
cp .env.example .env
docker compose up -d
docker compose ps        # wait until app shows (healthy)
```

Then open <http://localhost:8080>, choose **Sign in** and pick a sample player. The first start builds the image
and takes several minutes.

## Two modes

| Mode | `NODE_ENV` | What you get |
| --- | --- | --- |
| Try it | `development` | Sample data and a sample sign-in. Needs only Docker. |
| Run it for a community | `production` | Sign-in with Discord. Needs a Discord application, a public address with HTTPS and a backup plan. |

## See also

- [Self-hosting with Docker Compose](../../docs/self-hosting/docker-compose.md): the full guide, with updates, backups and troubleshooting
- [Outside services](../../docs/self-hosting/integrations.md)
- [Kubernetes manifests](../k8s/README.md), for a cluster

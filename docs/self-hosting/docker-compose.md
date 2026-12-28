# Self-hosting with Docker Compose

Run Raid Night on one machine with Docker Compose. Compose starts two containers: the app, and a PostgreSQL 17
database. Nothing else is needed. For a cluster, use the [Kubernetes guide](deploy.md) instead; its manifests live in
`infra/k8s/`.

The PostgreSQL version is set in one place: the `POSTGRES_IMAGE` line of `compose.yaml`. Moving to a different major
version needs a data upgrade first: dump the database (see below), start the new version with an empty volume, and
restore the dump.

The files are in [`infra/compose/`](../../infra/compose/):

- `compose.yaml`: the app and the database.
- `compose.dev.yaml`: optional. Lets you look at the database with your own tools.
- `.env.example`: every setting, in plain words. Copy it to `.env`.

## Two modes

| Mode | For | Needs |
| --- | --- | --- |
| **Try it** | Looking around, testing, contributing | Docker. Nothing else. Sample data and a sample sign-in. |
| **Run it for a community** | Your guild or community, for real | Docker, a Discord application, a public web address with HTTPS, a database backup plan. |

## Prerequisites

- Docker. On Windows and macOS, install Docker Desktop. On Linux, install Docker Engine and the Compose plugin.
  The Compose plugin must be version 2.24 or newer (`docker compose version`).
- About 4 GB of memory for Docker, and about 5 GB of free disk space for the first build.
- The code: clone this repository, or download it as a ZIP from GitHub and unzip it.

## Try it

1. Open a terminal in the `infra/compose` folder of the repository.
2. Copy the settings file:

   ```sh
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`.

3. Start the stack:

   ```sh
   docker compose up -d
   ```

   The first start builds the app image. That takes several minutes. Later starts take seconds.

4. Wait until the app is healthy. This takes about a minute on the first start:

   ```sh
   docker compose ps
   ```

   The `app` line shows `(healthy)`. The `sample-data` line shows `Exited (0)`: it loaded the sample community and
   then stopped on purpose.

5. Open <http://localhost:8080> in your browser. Choose **Sign in**, then pick a sample player from the list.
   The sample players only exist in Try it mode.

6. Stop the stack when you are done. Your data stays:

   ```sh
   docker compose stop
   ```

Try it mode needs only the `POSTGRES_PASSWORD` line in `.env`. The value in `.env.example` works for a try.
The Discord settings stay empty: without them the sign-in with Discord is off, and the Discord bot does not run.

## Run it for a community

Do the Try it steps first, to be sure the stack works. Then change the settings:

1. **Set a database password.** Replace `POSTGRES_PASSWORD` with a long random value, letters and digits only.
   Set it before the first start. Changing it later does not change a database that already exists.
2. **Set `NODE_ENV=production`.** This turns off the sample sign-in and the sample data. The app refuses the sample
   sign-in in production, and the sample data is not loaded.
3. **Create a Discord application** at <https://discord.com/developers/applications>.
   - On the **OAuth2** page, add the redirect `https://<your-host>/api/auth/discord/callback`.
   - Copy the **Client ID** and the **Client Secret** into `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET`.
   - Set `DISCORD_REDIRECT_URI` to the same address, exactly.
   - For the bot, create a bot user, copy its token into `DISCORD_BOT_TOKEN`, and keep it secret.
     Leave it empty to run without the bot.
   - For the bot to reach your players, make a Discord server of your own, add the bot to it with the Create Invite
     permission, and put the server's id in `DISCORD_HOME_GUILD_ID`. Signing in then adds each player to it. The
     steps are in [outside services](integrations.md#the-home-discord-server-so-the-bot-can-message-players).
     Without it the bot can message only players who already share a server with it.
4. **Set the public address.** `PUBLIC_URL` is the address people open, for example `https://raidnight.example.com`.
   Browsers accept the sign-in cookie only over HTTPS on a real domain, so put a reverse proxy with HTTPS in front of
   port 8080 (for example Caddy, which gets certificates itself, or Nginx Proxy Manager). The stack itself serves
   plain HTTP on the port.
5. **Set the admin.** `ADMIN_DISCORD_IDS` takes your Discord user id (numbers only). With Developer Mode on in Discord,
   right-click your name and choose Copy User ID.
6. **Add the outside services if you want them.** Battle.net, Warcraft Logs and the message reading are optional.
   Each is off while its line is empty. Their names are described in `.env.example`.
7. Start again with `docker compose up -d`. Then open `PUBLIC_URL` and sign in with Discord.

Register the bot's slash commands once, after the first start:

```sh
docker compose exec app bun apps/api/scripts/discord/discord-register.ts
```

Keep `.env` out of git and out of chat tools. It holds your secrets. `.env` is already git-ignored.

## Updating to a new version

Your data lives in the `postgres-data` volume, so an update keeps it.

1. Back up first (see below).
2. Get the new code: `git pull` in the repository, or download the new ZIP and copy your `.env` into it.
3. Rebuild and restart:

   ```sh
   docker compose up -d --build
   ```

The app runs its database migrations at start. Check that `docker compose ps` shows `app` as healthy.

To run a published image instead of building, set `RAIDNIGHT_IMAGE` in `.env` (for example
`ghcr.io/agjs/raidnight:0.3.11`), then run:

```sh
docker compose pull app
docker compose up -d --no-build
```

The published image is private at the moment. Pulling it needs a GitHub login with access to the package. If the
pull is refused, build from the repository instead.

## Backing up and restoring the database

Stop the app first, so nothing writes while you copy. The database keeps running.

```sh
docker compose stop app sample-data
docker compose exec postgres pg_dump -U raidplanner -d raidplanner --format=custom --file=/tmp/raidplanner.dump
docker compose cp postgres:/tmp/raidplanner.dump ./raidplanner-backup.dump
docker compose start app
```

Keep `raidplanner-backup.dump` somewhere safe and private. It holds your community's data.

To restore a backup into this stack (this replaces the current data):

```sh
docker compose stop app sample-data
docker compose cp ./raidplanner-backup.dump postgres:/tmp/raidplanner.dump
docker compose exec postgres pg_restore -U raidplanner -d raidplanner --clean --if-exists /tmp/raidplanner.dump
docker compose start app
```

Test a restore on a second copy of the stack before you rely on it. Run backups on a schedule, for example with a
task on the machine that runs the commands above every night.

## Where data lives

- **Database:** the Docker volume `raidnight_postgres-data` (the project name `raidnight` comes from `compose.yaml`).
  Docker keeps it until you remove it.
- **Settings:** `infra/compose/.env` on your disk.
- **Images:** the built app image, `raidnight-local:latest`, and the Postgres image.

## Stopping and removing

| You want to | Command | Data kept? |
| --- | --- | --- |
| Pause the stack | `docker compose stop` | Yes |
| Stop and remove the containers | `docker compose down` | Yes |
| Remove everything: containers, the database volume, the network | `docker compose down -v` | **No. The database is deleted.** |
| Also remove the built image | `docker image rm raidnight-local:latest` | Only the image |

Run `docker compose down -v` only when you are sure. Make a backup first.

## Looking at the database

Start with the database port open to this computer only:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up -d
```

Connect with any Postgres tool to `postgres://raidplanner:<POSTGRES_PASSWORD>@127.0.0.1:15432/raidplanner`.
Do not use this file on a server that other people can reach.

## Troubleshooting

**Docker says the port is already allocated or in use.**
Another program uses port 8080. Set `RAIDNIGHT_HOST_PORT` in `.env` to another number, such as `8090`. Then open
`http://localhost:8090`. In a community setup, change `PUBLIC_URL` and `DISCORD_REDIRECT_URI` to match.

**"Cannot connect to the Docker daemon" or "docker: command not found".**
Docker is not running, or not installed. On Windows and macOS, open Docker Desktop and wait until it says it is
running. Then try again.

**The build stops with "exit code 137" or "out of memory", or it is very slow.**
Docker does not have enough memory. In Docker Desktop, open Settings, then Resources, and give it at least 4 GB. Close
other large programs, then run `docker compose up -d --build` again.

**The build fails with a TypeScript error such as "error TS...".**
The code on your copy does not pass its type check. Do not change the Dockerfile to get past it. Use the latest
released code, or tell the maintainer which error you see.

**The app shows "unhealthy" or keeps restarting.**
Read its log: `docker compose logs app --tail 50`. Usually the database was not ready, or a setting is wrong. The
first start can take a minute. `docker compose ps` shows the state.

**Discord says the redirect URI does not match.**
`DISCORD_REDIRECT_URI` in `.env` must be exactly the address in the Discord application, including `https://`, the
host, the port and `/api/auth/discord/callback`. Change one of them and restart with `docker compose up -d`.

**The sign-in page has no sample players.**
The sample data loads only in Try it mode (`NODE_ENV=development`). Check `docker compose logs sample-data`.
Run `docker compose up -d` again to load it.

**"POSTGRES_PASSWORD ... is missing a value".**
Create `.env` from `.env.example` in the `infra/compose` folder, then try again.

## Related

- For a cluster (Kubernetes), see [Self-hosting on Kubernetes](deploy.md). Its manifests are in `infra/k8s/`. This
  Compose setup is for one machine; Kubernetes is for a cluster.
- The outside services are described in [integrations.md](integrations.md).
- Contributors who want to run the app for development: [development/running-the-app.md](../development/running-the-app.md).

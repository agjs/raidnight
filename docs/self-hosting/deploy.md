# Self-hosting on Kubernetes

Raid Night is one container image and one Postgres database. The manifests in `infra/k8s/` show one way to run it on a
Kubernetes cluster, with Kustomize and, optionally, Argo CD. For one machine with no cluster, use
[Docker Compose](docker-compose.md) instead; Kubernetes is for a cluster. Hostnames, the image path, the storage class and secret
paths are placeholders to replace for your own cluster.

What runs: one container image (built from `Dockerfile`) that serves the web app and its API, and a
second Deployment from the same image that runs the Discord bot and the scheduled jobs. PostgreSQL runs
through CloudNativePG, and a public ingress serves the site over TLS. Everything is plain Kubernetes YAML,
built with Kustomize. Nothing here runs `kubectl apply` for you: apply it yourself, or let a GitOps tool such
as Argo CD do it.

## What you need

- A Kubernetes cluster with:
  - an ingress controller (the example uses Traefik, the k3s default);
  - cert-manager, and a ClusterIssuer that solves DNS-01 challenges for your domain;
  - the CloudNativePG operator, for the bundled database. The base runs PostgreSQL 17, which CloudNativePG 1.26
    and later support;
  - HashiCorp Vault and the Vault Secrets Operator (VSO). The base reads every secret from Vault. If you do
    not run Vault, replace the `Vault*` objects in `base/vault-*.yaml` with your own way of creating the
    Kubernetes Secrets listed in `base/vault-secrets.yaml`. That is not covered here.
- A domain you control, with DNS pointing at your ingress.
- A Discord application for the bot and sign-in (see `apps/api/src/bot/README.md`). A Battle.net API client is
  optional.
- A container registry you can push to. The release workflow uses GitHub Container Registry.

## Layout

- `base/`: the generic deployment: namespace, ServiceAccount, Vault connection and auth, VaultStaticSecrets,
  CloudNativePG Cluster, scheduled backup, site Deployment, worker Deployment, Service. It contains
  `REPLACE-*` placeholders, so it does not apply on its own.
- `overlays/example/`: a working overlay that fills in every placeholder with example values. Copy it and
  change your values.

## Values you set

| Value                      | Where                                                                                  | What to put                                                                                                 |
| -------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Image                      | `images:` in your overlay (`REPLACE-OWNER` is the base's name)                         | `newName`: your registry path, for example `ghcr.io/<you>/raid-planner`. `newTag`: the version you pushed   |
| Public host                | `ingress.yaml`, `certificate.yaml`                                                     | your domain, for example `raid-planner.example.com`                                                         |
| TLS issuer                 | `certificate.yaml` (`letsencrypt-example`)                                             | the name of a ClusterIssuer you created                                                                     |
| Storage class              | `patches`, `REPLACE-STORAGE-CLASS` in `base/database.yaml`                             | a storage class from `kubectl get storageclass`                                                             |
| Backup bucket and endpoint | `patches`, `REPLACE-BACKUP-BUCKET` and `REPLACE-R2-ACCOUNT-ID` in `base/database.yaml` | an S3-compatible bucket. Remove the `backup:` block and `base/scheduled-backup.yaml` to run without backups |
| Vault address              | `patches`, `REPLACE-VAULT-ADDRESS` in `base/vault-connection.yaml`                     | the URL of your Vault server                                                                                |
| Backup keys path           | `patches`, `REPLACE-R2-VAULT-PATH` in `base/vault-secrets.yaml`                        | the KV v2 path (under `secret/`) that holds the bucket's access keys                                        |

The host must be the same in the ingress, the certificate, `PUBLIC_URL` and `DISCORD_REDIRECT_URI` in Vault.

## 1. Build and push the image

Run from the repository root, because the build needs `data/` for the game-data seed:

```sh
docker build -t ghcr.io/<you>/raid-planner:<version> .
docker push ghcr.io/<you>/raid-planner:<version>
```

Build for the architectures your nodes use. The release workflow builds `linux/amd64` and `linux/arm64`.
If the package is private, keep the `raid-planner-ghcr` pull secret (see step 3).

## 2. Make your overlay

```sh
cp -r infra/k8s/overlays/example infra/k8s/overlays/mine
```

Edit `infra/k8s/overlays/mine` using the table above. Check the result with:

```sh
kubectl kustomize infra/k8s/overlays/mine
```

No `REPLACE-` text may remain in the output. Use `grep REPLACE-` to find any left.

## 3. Create the secrets in Vault

Values never go in git. Create these KV v2 entries under the `secret` mount (the layout is in the header of
`base/vault-secrets.yaml`):

```sh
# Database password. Keep it URL-safe: hex, as below.
vault kv put secret/raid-planner/db-credentials username=raidplanner password="$(openssl rand -hex 32)"

# Discord and the public URL. Values come from the Discord developer portal.
vault kv put secret/raid-planner/app \
  DISCORD_BOT_TOKEN=... \
  DISCORD_CLIENT_ID=... \
  DISCORD_CLIENT_SECRET=... \
  DISCORD_REDIRECT_URI=https://<host>/api/auth/discord/callback \
  PUBLIC_URL=https://<host> \
  ADMIN_DISCORD_IDS=<your Discord user id> \
  BLIZZARD_CLIENT_ID=... \
  BLIZZARD_CLIENT_SECRET=...

# Pull secret for a private image. Use a token that can only read packages.
vault kv put secret/raid-planner/ghcr DOCKER_CONFIG_JSON=@"$HOME/.docker/config.json"

# Backup bucket keys, at the path you set in REPLACE-R2-VAULT-PATH (only if you back up).
vault kv put secret/<backup-keys-path> AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=...
```

Then the Vault policy and the Kubernetes role the VaultAuth uses:

```sh
vault policy write raid-planner - <<'POLICY'
path "secret/data/raid-planner/*" { capabilities = ["read"] }
path "secret/data/<backup-keys-path>" { capabilities = ["read"] }
POLICY
vault write auth/kubernetes/role/raid-planner \
  bound_service_account_names=raid-planner \
  bound_service_account_namespaces=raid-planner \
  policies=raid-planner ttl=1h
```

Create these before the first sync. Without them VSO reports an authentication error and the pods cannot start.
The secrets the operator creates are listed in `base/vault-secrets.yaml`. Keys in `secret/raid-planner/app`:
`DISCORD_BOT_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI`, `PUBLIC_URL`,
`ADMIN_DISCORD_IDS`, `DISCORD_HOME_GUILD_ID`, `BLIZZARD_CLIENT_ID`, `BLIZZARD_CLIENT_SECRET` (the last two are
optional). `DISCORD_HOME_GUILD_ID` is the id of your own Discord server with the bot in it; without it the bot can
message only players who already share a server with it. See
[outside services](integrations.md#the-home-discord-server-so-the-bot-can-message-players).

## 4. DNS, Discord and Battle.net

- Point a DNS record for your host at your ingress controller's load balancer. The host must be reachable from
  the internet, because Discord has to call the redirect URI.
- In the Discord developer portal, add `https://<host>/api/auth/discord/callback` as an OAuth2 redirect. Set up
  the bot as described in `apps/api/src/bot/README.md`, and add it to your home Discord server with the Create
  Invite permission.
- In the Battle.net developer portal (optional), add `https://<host>/api/auth/battlenet/callback` as a redirect
  URI. Without the two `BLIZZARD_` values the app runs, and "Verify with Battle.net" reports that it is not set up.

## 5. Apply

```sh
kubectl apply -k infra/k8s/overlays/mine
```

Or point an Argo CD Application at your overlay's path in your repository.

Check the rollout:

```sh
kubectl -n raid-planner get pods,cluster,certificate
kubectl -n raid-planner logs deploy/raid-planner | tail -20   # migrations applied, game data seeded, API listening
curl -s https://<host>/api/health                              # {"ok":true,"database":"up"}
```

The database Cluster should reach "Cluster in healthy state". Its `ContinuousArchiving` condition should be True
when backups are on. Register the bot's slash commands once:

```sh
kubectl -n raid-planner exec deploy/raid-planner -- bun apps/api/scripts/discord/discord-register.ts
```

Then open `https://<host>/` and sign in with Discord. The development sign-in is off in the production image
(`NODE_ENV=production`), so the first account is a real Discord account.

## Using your own PostgreSQL

To use a database you already run, copy `base/` into your own repository, remove `database.yaml` and
`scheduled-backup.yaml` from its `resources:` list, and change the host, port and database name in the
`DATABASE_URL` template in `base/vault-secrets.yaml`. Your database needs a role and a database that match
the Vault entry `secret/raid-planner/db-credentials`.

## Releases

Every merge to `main` that changes the app is a release, once the checks on `main` have passed for it. A commit whose
checks fail is not released; run the `release` workflow by hand to release the tip of `main` without waiting.
`.github/workflows/release.yml` works out the next version
(`feat` raises the minor number, anything else the patch number), pushes `ghcr.io/<owner>/<repository>:X.Y.Z` and tags
the commit `vX.Y.Z`. Do not use `latest`.

To have the release also deploy, keep your overlay in a repository of your own and set, in the `production`
environment: the variable `DEPLOY_REPOSITORY` (`owner/name`), the variable `DEPLOY_FILE` (the overlay's
`kustomization.yaml`), and the secret `DEPLOY_REPO_KEY` (the private half of a deploy key with write access to that
repository). The release then sets `newTag` there, and Argo CD or Flux rolls it out. Without them, set `newTag` yourself.

## Operating notes

- Replicas: one site pod and one worker pod. The worker runs the Discord bot, and the bot must run in exactly one
  place, so the worker uses the `Recreate` strategy.
- Probes: liveness and readiness call `/api/health`, which checks the database. A long database outage restarts
  the site pod; the liveness threshold is set high to limit that.
- Sizes: the database starts at 5Gi with 512Mi memory; the app requests 192Mi and is limited to 512Mi. Adjust
  after a week of real use.
- Network policy: none is included. Add one with your ingress and monitoring rules if your cluster requires it.
- Vault TLS: keep `skipTLSVerify: false` in `base/vault-connection.yaml` and trust your Vault's CA through
  `caCertSecretRef`. Do not disable verification.

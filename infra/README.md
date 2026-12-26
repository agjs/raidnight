# Infrastructure

Two ways to run Raid Night yourself: Docker Compose on one machine, or Kubernetes on a cluster.

| Folder | For | Guide |
| --- | --- | --- |
| [`compose/`](compose/README.md) | One machine. Two containers: the app and a PostgreSQL 17 database. | [Self-hosting with Docker Compose](../docs/self-hosting/docker-compose.md) |
| [`k8s/`](k8s/README.md) | A cluster. Kustomize manifests with an example overlay. | [Self-hosting on Kubernetes](../docs/self-hosting/deploy.md) |

Both run the same container image, built from the [`Dockerfile`](../Dockerfile) at the repository root. The
`release` workflow builds and publishes it when a version tag (`vX.Y.Z`) is pushed.

## See also

- [Outside services](../docs/self-hosting/integrations.md): Battle.net, Warcraft Logs and the reading model, all optional
- [Rules for changing the deploy files](../docs/agents/deploy.md)

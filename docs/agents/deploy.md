# Deploy

The rules for changing the deploy files and cutting a release.

- `infra/k8s/` holds the Kubernetes manifests. Read [the self-hosting guide](../self-hosting/deploy.md) before changing them.
- Images are built by the `release` workflow on a version tag (`vX.Y.Z`). See
  [.github/workflows/release.yml](../../.github/workflows/release.yml).

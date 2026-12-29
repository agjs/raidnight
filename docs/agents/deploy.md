# Deploy

The rules for changing the deploy files and cutting a release.

- `infra/k8s/` holds the Kubernetes manifests. Read [the self-hosting guide](../self-hosting/deploy.md) before changing them.
- A merge to `main` that changes the app is a release, once `ci` is green on `main`: the `release` workflow picks
  the version, builds the image, tags the commit and updates the maintainer's deploy files. Never tag `vX.Y.Z` by hand. See
  [.github/workflows/release.yml](../../.github/workflows/release.yml).

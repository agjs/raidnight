# infra/k8s

Kubernetes manifests (Kustomize) for running Raid Night on a cluster. The guide is in
[docs/self-hosting/deploy.md](../../docs/self-hosting/deploy.md); outside services are in
[docs/self-hosting/integrations.md](../../docs/self-hosting/integrations.md).

- `base/`: the generic deployment, with `REPLACE-*` placeholders. It does not apply on its own.
- `overlays/example/`: a working overlay with example values to copy.

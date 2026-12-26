# Kubernetes

Kustomize manifests for running Raid Night on a cluster.

| Folder | What it holds |
| --- | --- |
| `base/` | The generic deployment: the site, the worker that runs the bot and the scheduled jobs, the PostgreSQL cluster with its backup, and the secrets. It has `REPLACE-*` placeholders, so it does not apply on its own. |
| `overlays/example/` | A working overlay with example values, an ingress and a certificate. Copy it and set your own values. |

## Use it

```sh
cp -r infra/k8s/overlays/example infra/k8s/overlays/mine
kubectl kustomize infra/k8s/overlays/mine     # render it and read the result
kubectl apply -k infra/k8s/overlays/mine
```

Set your values in the copy before you apply it. The guide lists each one, and what the cluster needs first: an
ingress controller, cert-manager, the CloudNativePG operator, and Vault with the Vault Secrets Operator or your
own way to create the Secrets.

## See also

- [Self-hosting on Kubernetes](../../docs/self-hosting/deploy.md): the full guide
- [Outside services](../../docs/self-hosting/integrations.md)
- [Docker Compose](../compose/README.md), for one machine

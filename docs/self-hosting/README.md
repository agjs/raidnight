# Self-hosting

Raid Night is one container image and one PostgreSQL 17 database. Pick the guide that matches what you have.

| You have | Guide | Files |
| --- | --- | --- |
| One machine with Docker | [Self-hosting with Docker Compose](docker-compose.md) | [`infra/compose/`](../../infra/compose/README.md) |
| A Kubernetes cluster | [Self-hosting on Kubernetes](deploy.md) | [`infra/k8s/`](../../infra/k8s/README.md) |

The Compose guide has a **Try it** mode that needs only Docker and comes with sample data. Start there to look around.

## Optional services

Sign-in and the bot need a Discord application. Everything else is optional and stays off until its keys are set:
see [Outside services](integrations.md) for Battle.net (gear score), Warcraft Logs (results and attendance) and the
reading model (typed replies to the bot).

## See also

- [Running the app locally](../development/running-the-app.md), for development
- [All documentation](../README.md)

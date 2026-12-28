# Documentation

Every guide in the repository, grouped by what you came to do.

## Understand the product

| I want to | Read |
| --- | --- |
| Understand what the planner does and how it decides | [How the planner works](product/design.md) |
| Learn how communities, members and raids work | [Communities, members and raids](product/communities-and-raids.md) |
| See what a raid's gear bar asks for and how gear is scored | [The gear a raid asks for](product/gear-bar.md) |
| See what each class brings to a party and how the in-game groups are built | [Party and raid effects](product/party-effects.md) |
| Learn what the in-game addon does, and what it cannot do | [What the addon does](addon/what-it-does.md) |
| Install the addon, or look up its commands | [Install and commands](addon/install-and-commands.md) |

## Run it yourself

| I want to | Read |
| --- | --- |
| Try Raid Night on one machine, or run it for a community | [Self-hosting with Docker Compose](self-hosting/docker-compose.md) |
| Host Raid Night on a Kubernetes cluster | [Self-hosting on Kubernetes](self-hosting/deploy.md) |
| Turn on Battle.net, Warcraft Logs or the reading model | [Outside services](self-hosting/integrations.md) |

## Contribute

| I want to | Read |
| --- | --- |
| Help without writing code, with an AI assistant | [Help make Raid Night better](contributing/README.md) |
| Run the app on my machine | [Running the app locally](development/running-the-app.md) |
| Change the database schema | [Database migrations](development/migrations.md) |
| Run the tests | [Testing the app](development/testing.md) |
| See and try a control of the web app on its own | [Storybook](development/storybook.md) |
| Know which checks must pass before a change | [Quality gates](development/quality-gates.md) |
| Develop or release the addon | [Developing the addon](addon/developing.md), [Releasing the addon](addon/releasing.md) |
| Write a commit or a pull request title | [Commits and PR titles](agents/commits.md) |
| Work as an AI agent in this repository | [AGENTS.md](../AGENTS.md), [Agent guides](agents/README.md) |

## Maintain

| I want to | Read |
| --- | --- |
| Refresh the game data, or make the painted art | [Data](maintainers/data.md), [Tools](maintainers/tools.md) |
| Set up the repository's settings and protection | [Repository settings checklist](maintainers/repository-settings.md) |
| See the known bugs and gaps | [Open items](maintainers/open-items.md) |
| Fill in the addon's CurseForge page | [The CurseForge project](addon/curseforge/project-fields.md) |

## Folders

| Folder | What it holds |
| --- | --- |
| [`product/`](product/README.md) | What the planner does and the rules it applies. |
| [`self-hosting/`](self-hosting/README.md) | Running Raid Night on your own machine or cluster. |
| [`development/`](development/README.md) | Running, testing and gating the server and the web app. |
| [`addon/`](addon/README.md) | The in-game addon, for players and developers. |
| [`contributing/`](contributing/README.md) | Contributing with an AI assistant, and the guide the assistant follows. |
| [`agents/`](agents/README.md) | Short single-topic guides for AI agents, indexed from `AGENTS.md`. |
| [`maintainers/`](maintainers/README.md) | Data, tools, repository settings and open items. |
| [`assets/`](assets/README.md) | The banner, logo and social preview. |

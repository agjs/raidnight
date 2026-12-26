---
title: Running the app
---

# Running the app

- Setup, commands and the local database are in [running the app](../development/running-the-app.md).
- The local Postgres runs on port **54329**. Never use port 5432: it may belong to another service on
  the developer's machine, and it must be left alone.
- The web app always talks to a real server: the local one on the seeded database, or Docker Compose. There is no
  sample-data mode.
- Before calling app work done, run the gates in [quality gates](../development/quality-gates.md).

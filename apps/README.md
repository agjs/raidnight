# apps

The product: one Bun service (`api/`: API, job runner, Discord bot) that also serves the web app (`ui/`: Vite, React and Tailwind 4),
and the in-game addon (`addon/`: Lua 5.1, see its [README](addon/README.md)). `api/` and `ui/` are one Bun workspace whose root is the repository root.
Postgres only. To run it locally, see [docs/development/running-the-app.md](../docs/development/running-the-app.md);
tests and gates are in [docs/development/](../docs/development/).

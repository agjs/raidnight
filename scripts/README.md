# Scripts

The shell scripts behind the repository's commands: the gate, the local database and the git hooks.

| Script | What it does | Run it with |
| --- | --- | --- |
| `gate.sh` | Runs every check in order and stops at the first failure: server, web app, addon, repository rules. | `sh scripts/gate.sh` or `bun run gate` |
| `db.sh` | Runs the local PostgreSQL 17 cluster in `.pg/` on port 54329. It never touches port 5432. | `bun run db:init`, `db:start`, `db:stop` |
| `ci/install-git-hooks.sh` | Points git at the hooks in `.husky/`. | Runs on `bun install` |
| `ci/check-commit-title.sh` | Checks that a commit subject or a pull request title follows Conventional Commits. | The `commit-msg` hook, and CI |
| `ci/pre-push.sh` | Scans the pushed commits for secrets, then runs the checks of each part that changed. | The `pre-push` hook |

All of them run from the repository root, after `bun install`. The pre-push hook needs
[gitleaks](https://github.com/gitleaks/gitleaks) on your `PATH`.

## See also

- [Quality gates](../docs/development/quality-gates.md): what each gate runs, the hooks and CI
- [Running the app locally](../docs/development/running-the-app.md)
- [Commits and pull request titles](../docs/agents/commits.md)

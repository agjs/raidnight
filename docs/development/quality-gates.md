# Quality gates

Every change passes the gate for the part it touches. To run them all, from the repository root:

```sh
sh scripts/gate.sh          # or: bun run gate
```

It runs, in order, and stops at the first failure: the server gate, the web gate, the addon gate, and the repository rules.
It needs `bun install` at the repository root first (that also installs the git hooks).

## The gates

| Part | Command | What it runs |
| --- | --- | --- |
| server | `bun run --cwd apps/api validate` | `check` (below) then the test suite on PostgreSQL 17 |
| server | `bun run --cwd apps/api check` | `tsc --noEmit`, the native TypeScript compiler, Oxlint (`.oxlintrc.json`), ESLint (`eslint.remainder.config.mjs`), lint-meta, Prettier, knip |
| web | `bun run --cwd apps/ui validate` | `generate:api:check` (the generated API schema is current), `check`, then tests and the production build |
| web | `bun run --cwd apps/ui check` | the same checks as the server, for the web app |
| addon | `cd apps/addon && ./check.sh` | StyLua, luacheck, LuaLS types, repository rules, tests, the release package |
| repository | `node_modules/.bin/lint-meta --config meta.repo.config.mjs` | rules that look across files: workflows, pins, docs links, the agent index |

Other commands, each run by the gate above:

- `lint:fix` and `format` fix what they can. Run them before `check`.
- `eslint-locked verify --locked policy/eslint.locked.mjs` (in each app) checks that the lint config is not weaker than
  the locked baseline. It runs in CI.
- `knip` finds unused files, exports and dependencies.
- `typecheck:native` runs the Go-based TypeScript compiler. It catches what `tsc` does not.
- `bun run --cwd apps/ui build-storybook` builds [Storybook](storybook.md). It is not part of `scripts/gate.sh`; CI runs
  it as the `storybook` job, so a story that no longer builds fails a pull request.

## Security checks (CI)

- **gitleaks** (`.gitleaks.toml`): secrets in every commit. Also runs in the pre-push hook.
- **semgrep** (`.semgrep/app.yml`): our own rules over the server and web sources.
- **osv-scanner** (`osv-scanner.toml`): known vulnerabilities in `bun.lock`. Each accepted entry gives its reason and a date to look again.
- **CodeQL** (JavaScript and TypeScript) and **OpenSSF Scorecard** (`scorecard.yml`, weekly).
- **dependency review** on pull requests: fails on a new high-severity advisory.

## Git hooks

`bun install` at the repository root points git at `.husky/` (see `scripts/ci/install-git-hooks.sh`). The hooks run on new commits and pushes only:

- `pre-commit`: Oxlint, ESLint and Prettier on the staged files.
- `commit-msg`: the subject must be a Conventional Commits line (`fix(api): keep the session after refresh`). The same check runs on pull request titles.
- `pre-push`: gitleaks over the commits being pushed, then the checks of each part that changed since `origin/main`.

The pre-push hook needs `gitleaks` on the path. Without it the push stops with a message.

## CI

`.github/workflows/ci.yml` runs each gate as a job (`server`, `web`, `addon`, `repo-rules`, `secrets`, `semgrep`,
`osv-scanner`, `codeql`, `dependency-review` on pull requests, `pr-title` on pull requests). The job `merge-gate` waits
for all of them and is the one required check (see `docs/maintainers/repository-settings.md`). `release.yml` builds and
attests the image after every green `ci` run on `main` that leaves the app changed since the last release; `addon-release.yml` does the same for the addon zip
when a merge to `main` raises the addon's version.

## Repository rules

- The lint configuration in `apps/api` and `apps/ui` is the contract for layer boundaries, env access, logging, transactions and test
  placement. If a rule and this documentation disagree, the lint config wins. Say so and fix the drift.
- No inline `eslint-disable` comments. The configs set `noInlineConfig`, and the locked-config check fails if one is added.
  If a rule fights real intent, change the config and explain why in the pull request.
- Rules are `error` or off. There are no warnings.
- Exact versions only in `package.json` files; plugins from `@boring-stack-pkg` are pinned exactly.

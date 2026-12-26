---
title: Commits and PR titles
---

# Commits and PR titles

Use Conventional Commits. Every commit subject and PR title is:

    <type>(<optional scope>)!?: <summary>

- Types: `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `build`, `ci`, `chore`, `style`, `revert`, `deps`.
- At most 100 characters. Example: `fix(app): keep the session after refresh`.
- Pull requests are squash-merged, so the PR title becomes the commit on `main`. Write it to read well
  in `git log`.
- Git's own `fixup!`, `squash!`, `amend!`, merge and revert subjects are accepted.
- The PR title is checked by the `pr-title` job in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml), with the same script as the local commit-msg hook (`scripts/ci/check-commit-title.sh`).
  See [CONTRIBUTING.md](../../CONTRIBUTING.md).

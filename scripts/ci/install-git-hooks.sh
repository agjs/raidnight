#!/usr/bin/env sh
# Points git at the repository's .husky hooks. Run by `bun install` (package.json "prepare") and safe to re-run.
# It only sets core.hooksPath for this clone; it does not change or delete any existing hook file.
set -eu
root=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
cd "$root"
chmod +x .husky/commit-msg .husky/pre-commit .husky/pre-push 2>/dev/null || true
git config core.hooksPath .husky
echo "git hooks: core.hooksPath = .husky"

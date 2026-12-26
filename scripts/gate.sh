#!/usr/bin/env sh
# Runs every gate in order, from the repository root: the API, the web app, the addon, then the repository rules.
# Stops at the first failure. Needs `bun install` at the repository root first. Usage: sh scripts/gate.sh   (or: bun run gate)
set -eu
cd "$(dirname "$0")/.."

echo "== api (typecheck, lint, lint-meta, format, knip, tests)"
(cd apps/api && bun run validate)

echo "== ui (typecheck, lint, lint-meta, format, knip, tests, build)"
(cd apps/ui && bun run validate)

echo "== addon (format, lint, types, repo rules, tests, package)"
(cd apps/addon && ./check.sh)

echo "== repository rules (lint-meta over the whole repository)"
node_modules/.bin/lint-meta --config meta.repo.config.mjs

echo "gate: every check passed"

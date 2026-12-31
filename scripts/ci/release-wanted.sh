#!/usr/bin/env bash
# Prints `release=true|false` and `sha=<commit>`: whether the checked commit should be released, and which commit.
# Released is the tip of main, when it is the commit the checks ran on and the app differs from the last release.
# CHECKED_SHA is the commit the checks passed on. Needs the full history and the tags, with main checked out.
set -euo pipefail

# What a release is made of: a change to anything else is not a new version of the app.
APP_PATHS=(apps/api apps/ui data Dockerfile package.json bun.lock bunfig.toml)

tip="$(git rev-parse HEAD)"
echo "sha=${tip}"

# A newer commit is on main: its own checks decide, and its release carries this commit too.
if [ "${CHECKED_SHA:-}" != "$tip" ]; then
  echo "release=false"
  exit 0
fi

last="$(git tag --list 'v[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname | head -n 1)"
if [ -n "$last" ] && git diff --quiet "$last" HEAD -- "${APP_PATHS[@]}"; then
  echo "release=false"
  exit 0
fi

echo "release=true"

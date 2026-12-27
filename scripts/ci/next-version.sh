#!/usr/bin/env bash
# Prints `version=X.Y.Z`: the release after the newest vX.Y.Z tag.
# A `feat` commit since that tag raises the minor number; anything else raises the patch number.
# Needs the full history and the tags (checkout with fetch-depth 0).
set -euo pipefail

last="$(git tag --list 'v[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname | head -n 1)"
if [ -z "$last" ]; then
  echo "version=0.1.0"
  exit 0
fi

IFS=. read -r major minor patch <<<"${last#v}"
if git log --format=%s "${last}..HEAD" | grep -qE '^feat(\([^)]*\))?!?:'; then
  minor=$((minor + 1))
  patch=0
else
  patch=$((patch + 1))
fi
echo "version=${major}.${minor}.${patch}"

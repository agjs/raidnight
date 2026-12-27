#!/usr/bin/env bash
# Fails a pull request that changes what the addon ships without raising its version.
# The addon is released on merge to main under the version in RaidNight.toc; a version that is released already
# would not be released again, and players would never get the change.
# Usage: addon-version-raised.sh <base ref>   (run from the repository root; needs network for the tag lookup)
set -euo pipefail

base="${1:?base ref, e.g. origin/main}"
shipped="$(git diff --name-only "$base" HEAD -- apps/addon |
  grep -E '^apps/addon/(RaidNight\.toc$|.*\.lua$)' |
  grep -vE '\.test\.lua$|^apps/addon/(tools|types|vectors|docs|dist)/' || true)"
if [ -z "$shipped" ]; then
  echo "No shipped addon file changed."
  exit 0
fi

version="$(sed -n 's/^## Version:[[:space:]]*//p' apps/addon/RaidNight.toc)"
if [ -n "$(git ls-remote --tags origin "refs/tags/addon-v${version}")" ]; then
  echo "::error::The addon changed but version ${version} is released already. Raise the version (docs/addon/releasing.md)."
  printf '%s\n' "$shipped"
  exit 1
fi
echo "Addon ${version} is not released yet: this change ships with it."

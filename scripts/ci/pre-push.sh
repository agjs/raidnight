#!/usr/bin/env sh
# The fast gate before a push. Secrets first (gitleaks over the commits being pushed), then the checks of each part
# that changed since origin/main: the API and web app gates, and the addon's check.
set -eu

if ! command -v gitleaks >/dev/null 2>&1; then
  echo "pre-push: gitleaks is not installed. Install it (https://github.com/gitleaks/gitleaks) and push again." >&2
  exit 1
fi

base=$(git merge-base HEAD origin/main 2>/dev/null || git rev-list --max-parents=0 HEAD | tail -n 1)

gitleaks git --config .gitleaks.toml --redact --no-banner --log-opts "${base}..HEAD" .

changed=$(git diff --name-only "${base}...HEAD" 2>/dev/null || true)
changed="${changed}
$(git diff --name-only 2>/dev/null || true)
$(git diff --cached --name-only 2>/dev/null || true)"

if printf '%s\n' "$changed" | grep -q '^apps/api/'; then
  echo "pre-push: api gate"
  (cd apps/api && bun run check)
fi
if printf '%s\n' "$changed" | grep -q '^apps/ui/'; then
  echo "pre-push: ui gate"
  (cd apps/ui && bun run check)
fi
if printf '%s\n' "$changed" | grep -q '^apps/addon/'; then
  echo "pre-push: addon gate"
  (cd apps/addon && ./check.sh)
fi
echo "pre-push: passed"

#!/bin/sh
# Every check the addon must pass, in the order CI runs them. From apps/addon/: ./check.sh
# Format, lint, types, repo rules (lint:meta), tests, release tools, package. Nothing is skipped; any failure stops it.
set -e
cd "$(dirname "$0")"

LUA_FILES=$(find Core Services Features UI Commands Scenarios Init.lua tools types -name '*.lua' ! -name 'forever-*' ! -path 'tools/lintmeta/*' ! -path 'types/forever.lua' | sort)
LOG_DIR=$(mktemp -d)
trap 'rm -rf "$LOG_DIR"' EXIT

echo "format"
stylua --check $LUA_FILES

echo "lint"
luacheck --quiet Core Services Features UI Commands Scenarios Init.lua tools

echo "types"
python3 tools/gen-types.py --check
lua-language-server --check . --checklevel=Warning --configpath=.luarc.json --logpath="$LOG_DIR" \
  >"$LOG_DIR/out.txt" 2>&1 || true
sed 's/\x1b\[[0-9;]*m//g' "$LOG_DIR/out.txt" | grep -E "^[A-Za-z./_-]+:[0-9]+:" && {
  echo "lua-language-server reported problems"; exit 1; } || true
sed 's/\x1b\[[0-9;]*m//g' "$LOG_DIR/out.txt" | grep -q "no problems found" || {
  echo "lua-language-server did not finish cleanly"; exit 1; }

echo "meta rules"
python3 -m unittest discover -s tools/lintmeta/tests -t tools/lintmeta
python3 tools/lintmeta/cli.py
python3 tools/lintmeta/cli.py --check-docs

echo "tests"
luajit tools/test.lua

echo "release tools"
python3 tools/release_meta_test.py
python3 tools/publish_test.py

echo "package"
first=$(python3 tools/package.py)
second=$(python3 tools/package.py)
echo "$first"
[ "$first" = "$second" ] || { echo "the zip is not reproducible: two builds differ"; exit 1; }

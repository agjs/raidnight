#!/usr/bin/env python3
"""lint:meta, the addon's repo rules. See --help."""

import argparse
import sys
from pathlib import Path

sys.dont_write_bytecode = True

import docs  # noqa: E402
from registry import RULES  # noqa: E402
from runner import run  # noqa: E402

ADDON_ROOT = Path(__file__).resolve().parents[2]


def main(argv=None):
    parser = argparse.ArgumentParser(description="The addon's repo rules.")
    parser.add_argument("--root", type=Path, default=ADDON_ROOT, help="addon root (the directory holding tools/)")
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--write-docs", action="store_true", help="write RULES.md")
    action.add_argument("--check-docs", action="store_true", help="fail if RULES.md is missing or stale")
    options = parser.parse_args(argv)
    root = options.root.resolve()
    if options.write_docs:
        docs.write(root)
        print(f"lint:meta: wrote {docs.RULES_FILE}")
        return 0
    if options.check_docs:
        if docs.is_current(root):
            return 0
        print(f"lint:meta: {docs.RULES_FILE} is missing or stale; run with --write-docs")
        return 1
    violations = run(root)
    for item in violations:
        print(f"{item.path}:{item.line}: {item.rule}: {item.message}")
    print(f"lint:meta: {len(RULES)} rules, {len(violations)} violations")
    return 1 if violations else 0


if __name__ == "__main__":
    sys.exit(main())

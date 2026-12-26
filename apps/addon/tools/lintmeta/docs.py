"""Generates RULES.md from the registry."""

from registry import RULES

RULES_FILE = "RULES.md"
HEADER = """# lint:meta rule catalog

Generated from `tools/lintmeta/registry.py`; do not edit by hand.

- Run the rules: `python3 tools/lintmeta/cli.py`
- Refresh this file: `python3 tools/lintmeta/cli.py --write-docs`

| Rule | What it guards |
| ---- | -------------- |
"""


def render(rules=RULES):
    rows = "".join(f"| `{rule.name}` | {rule.description.replace('|', chr(92) + '|')} |\n" for rule in rules)
    return HEADER + rows


def write(root):
    (root / RULES_FILE).write_text(render(), encoding="utf-8")


def is_current(root):
    path = root / RULES_FILE
    return path.is_file() and path.read_text(encoding="utf-8") == render()

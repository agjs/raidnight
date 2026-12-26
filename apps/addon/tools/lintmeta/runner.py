"""Runs rules over an addon root."""

from dataclasses import replace

from registry import RULES


def run(root, rules=RULES):
    """Every violation, in registry order and then by path and line."""
    found = []
    for rule in rules:
        violations = sorted(rule.check(root), key=lambda item: (item.path, item.line, item.message))
        found.extend(replace(item, rule=rule.name) for item in violations)
    return found

"""Where files live and what sits beside them."""

from core import INIT, LAYERS, ROLES, TESTED_ROLES, Violation, placement, source_files


def one_concern_per_file(root):
    expected = "<Layer>/<Feature>/<Feature>[.<sub>].<role>.lua"
    for rel in source_files(root):
        if rel == INIT or placement(rel):
            continue
        layers, roles = ", ".join(LAYERS), ", ".join(ROLES)
        yield Violation(rel, 1, f"expected {expected} (layers: {layers}; roles: {roles})")


def sibling_test_exists(root):
    for rel in source_files(root):
        match = placement(rel)
        if not match or match["role"] not in TESTED_ROLES:
            continue
        sibling = rel[: -len(".lua")] + ".test.lua"
        if not (root / sibling).is_file():
            yield Violation(rel, 1, f"missing sibling test {sibling.rsplit('/', 1)[1]}")

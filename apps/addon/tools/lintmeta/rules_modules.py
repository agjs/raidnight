"""Which modules a file may reach, judged from its ns.module calls."""

import re

from core import INIT, INIT_RANK, LAYERS, Violation, folder_of, source_files
from lua import load


def parse_name(name):
    """The segments of a valid Layer.Feature[.Sub] name, or None."""
    parts = name.split(".")
    if len(parts) in (2, 3) and parts[0] in LAYERS and all(parts):
        return parts
    return None


def _extends(code, offset):
    """True when the call's result is bound to a local that this file then adds members to."""
    head = code[code.rfind("\n", 0, offset) + 1 : offset]
    binding = re.search(r"\blocal\s+([A-Za-z_]\w*)\s*=\s*$", head)
    if not binding:
        return False
    alias = re.escape(binding[1])
    member = rf"(?m)\bfunction\s+{alias}[.:]|^\s*{alias}(?:\.\w+|\[[^\]\n]*\])\s*=(?!=)"
    return re.search(member, code) is not None


def _problem(rel, parts, extends):
    own = folder_of(rel)
    rank = INIT_RANK if rel == INIT else LAYERS[own[0]]
    target = (parts[0], parts[1])
    name = ".".join(parts)
    if extends and rel != INIT and target != own:
        return f"adds to '{name}', which belongs to another feature"
    if LAYERS[parts[0]] > rank:
        return f"'{name}' is in a higher layer than this file"
    if len(parts) == 3 and target != own:
        return f"'{name}' is internal to {parts[0]}.{parts[1]}; use its public module"
    return None


def layer_dependencies(root):
    for rel in source_files(root):
        if rel != INIT and not folder_of(rel):
            continue
        source = load(root / rel)
        for offset, line, name in source.module_calls():
            parts = parse_name(name)
            if not parts:
                yield Violation(rel, line, f"module name '{name}' is not Layer.Feature or Layer.Feature.Sub")
                continue
            problem = _problem(rel, parts, _extends(source.code, offset))
            if problem:
                yield Violation(rel, line, problem)

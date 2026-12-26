"""One version number in the TOC, the code and the changelog."""

import re

from core import TOC, Violation, read, source_files
from lua import line_of, load

NAMESPACE = "Core/Namespace/Namespace.service.lua"
CHANGELOG = "CHANGELOG.md"


def _find(text, pattern):
    """(line, value) of the first match, or None."""
    match = re.search(pattern, text, re.MULTILINE)
    return (line_of(text, match.start()), match[1]) if match else None


def _namespace(root):
    if (root / NAMESPACE).is_file():
        return NAMESPACE
    others = (rel for rel in source_files(root) if rel.endswith("/Namespace.lua"))
    return next(others, NAMESPACE)


def version_parity(root):
    sources = [
        (TOC, r"^## Version:[ \t]*(\S+)", "a '## Version:' line"),
        (_namespace(root), r"\bns\.version\s*=\s*[\"'](\d+\.\d+\.\d+)[\"']", 'ns.version = "x.y.z"'),
        (CHANGELOG, r"^## \[?(\d+\.\d+\.\d+)\b", "a '## [x.y.z]' heading"),
    ]
    expected = None
    for index, (rel, pattern, wanted) in enumerate(sources):
        path = root / rel
        if not path.is_file():
            yield Violation(rel, 1, f"file is missing, so {wanted} cannot be read")
            continue
        text = load(path).uncommented if rel.endswith(".lua") else read(path)
        found = _find(text, pattern)
        if not found:
            yield Violation(rel, 1, f"no {wanted}")
        elif index == 0:
            expected = found[1]
        elif expected and found[1] != expected:
            yield Violation(rel, found[0], f"version {found[1]} differs from the TOC's {expected}")

"""The TOC lists every shipped file once, in an order that loads dependencies first."""

from core import INIT, TOC, Violation, folder_of, read, source_files
from lua import load
from rules_modules import parse_name

FIRST = ("Core", "Namespace")


def toc_entries(root):
    """(line, path relative to the root) of every file the TOC lists."""
    for number, line in enumerate(read(root / TOC).splitlines(), 1):
        line = line.strip()
        if line and not line.startswith("#"):
            yield number, line.replace("\\", "/")


def _membership(root, entries):
    on_disk, seen = set(source_files(root)), set()
    for line, rel in entries:
        if rel in seen:
            yield Violation(TOC, line, f"{rel} is listed twice")
        elif rel.endswith(".test.lua"):
            yield Violation(TOC, line, f"{rel} is a test and must not be listed")
        elif rel not in on_disk:
            yield Violation(TOC, line, f"{rel} does not exist")
        seen.add(rel)
    for rel in sorted(on_disk - seen):
        yield Violation(TOC, 1, f"{rel} is not listed")


def _ends(entries):
    if not entries:
        return
    line, rel = entries[0]
    if folder_of(rel) != FIRST:
        yield Violation(TOC, line, "Core/Namespace must be loaded first")
    line, rel = entries[-1]
    if rel != INIT:
        yield Violation(TOC, line, "Init.lua must be listed last")


def _graph(root):
    """feature -> the features its files reference."""
    graph = {}
    for rel in source_files(root):
        own = folder_of(rel)
        if not own:
            continue
        targets = graph.setdefault(own, set())
        for _, _, name in load(root / rel).module_calls():
            parts = parse_name(name)
            if parts and (parts[0], parts[1]) != own:
                targets.add((parts[0], parts[1]))
    return graph


def _reaches(graph, start, goal):
    pending, seen = [start], set()
    while pending:
        node = pending.pop()
        if node == goal:
            return True
        if node not in seen:
            seen.add(node)
            pending.extend(graph.get(node, ()))
    return False


def _blocks(entries):
    """feature -> (first index, last index, first line), and the contiguity violations."""
    spans, broken, previous = {}, [], None
    for index, (line, rel) in enumerate(entries):
        feature = folder_of(rel)
        if feature in spans:
            first, _, first_line = spans[feature]
            if feature != previous:
                broken.append(Violation(TOC, line, f"files of {'.'.join(feature)} are not together"))
            spans[feature] = (first, index, first_line)
        elif feature:
            spans[feature] = (index, index, line)
        previous = feature
    return spans, broken


def toc_load_order(root):
    if not (root / TOC).is_file():
        yield Violation(TOC, 1, "the TOC is missing")
        return
    entries = list(toc_entries(root))
    yield from _membership(root, entries)
    yield from _ends(entries)
    spans, broken = _blocks(entries)
    yield from broken
    graph = _graph(root)
    for feature, targets in sorted(graph.items()):
        for target in sorted(targets):
            names = ".".join(feature), ".".join(target)
            if _reaches(graph, target, feature):
                yield Violation(TOC, 1, f"dependency cycle: {names[0]} references {names[1]} and back")
            elif feature in spans and target in spans and spans[feature][0] < spans[target][1]:
                yield Violation(TOC, spans[feature][2], f"{names[0]} must be loaded after {names[1]}")

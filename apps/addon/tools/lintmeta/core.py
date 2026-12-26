"""Shared types, the addon's layout, and the file walking every rule uses."""

import re
from dataclasses import dataclass
from pathlib import Path

LAYERS = {"Core": 0, "Services": 1, "Features": 2, "UI": 3, "Commands": 4}
INIT_RANK = 5
ROLES = ("types", "constants", "utils", "service", "ui")
TESTED_ROLES = ("utils", "service", "ui")
# The addon root holds the source folders, Init.lua and the TOC. These top folders hold tools and data, not addon code.
NON_SOURCE = ("tools", "types", "vectors", "docs", "dist")
INIT = "Init.lua"
TOC = "RaidNight.toc"
LAYOUT = re.compile(
    r"^(?P<layer>[^/]+)/(?P<feature>[^/]+)/(?P<name>[^/.]+)"
    r"(?:\.(?P<sub>[A-Za-z]\w*))?\.(?P<role>" + "|".join(ROLES) + r")\.lua$"
)


@dataclass(frozen=True)
class Violation:
    path: str
    line: int
    message: str
    rule: str = ""


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def relative(root: Path, path: Path) -> str:
    return path.relative_to(root).as_posix()


def is_test(rel: str) -> bool:
    return rel.endswith(".test.lua")


def addon_files(root: Path) -> list:
    """Every Lua file of the addon, as sorted paths relative to the root: any folder but the non-source ones."""
    found = (
        path
        for path in root.rglob("*.lua")
        if path.is_file() and not path.relative_to(root).parts[0] in NON_SOURCE and not path.name.startswith(".")
    )
    return sorted(relative(root, path) for path in found)


def lua_files(root: Path) -> list:
    """The addon's own Lua: the addon files plus tools/ (subfolders too), without the generated API lists and fixtures."""
    tools = (
        path
        for path in (root / "tools").rglob("*.lua")
        if not path.name.startswith("forever-") and not path.relative_to(root).parts[:2] == ("tools", "lintmeta")
    )
    return addon_files(root) + sorted(relative(root, path) for path in tools if path.is_file())


def source_files(root: Path) -> list:
    """The addon files that ship: every addon file except tests."""
    return [rel for rel in addon_files(root) if not is_test(rel)]


def placement(rel: str):
    """The layout match of a well-placed file, or None."""
    match = LAYOUT.match(rel)
    if match and match["layer"] in LAYERS and match["name"] == match["feature"]:
        return match
    return None


def folder_of(rel: str):
    """(layer, feature) from a file's folders, whether or not its name is valid."""
    parts = rel.split("/")
    if len(parts) >= 3 and parts[0] in LAYERS:
        return parts[0], parts[1]
    return None

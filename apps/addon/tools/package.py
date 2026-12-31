#!/usr/bin/env python3
"""Builds the addon's zip for players and the website.

    python3 tools/package.py

Writes three files in dist/:
- RaidNight-<version>.zip: the release, named by version.
- RaidNight.zip: the same bytes under a stable name, so the website can always link to it.
- RaidNight.json: {"version", "file", "sha256", "bytes"} describing RaidNight.zip. No timestamp, so it is reproducible.

The zip has one top folder, RaidNight/, holding RaidNight.toc, the files the TOC lists and the pictures and fonts in
Media/. The game needs exactly that folder name. Only what the game loads goes in: tests and tools stay out. The build stops when the TOC and the files
disagree, so a file cannot be forgotten or shipped by accident. The zip is the same byte for byte whenever it is built
from the same files, so its checksum identifies a release.
"""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
TOC_NAME = "RaidNight.toc"
FOLDER = "RaidNight"
NON_SOURCE = ("tools", "types", "vectors", "docs", "dist")
FIXED_TIME = (2026, 1, 1, 0, 0, 0)
MEDIA = "Media"
# .txt: a font's licence has to travel with the font (Media/Fonts/OFL.txt)
MEDIA_KINDS = (".tga", ".ttf", ".txt")


def toc():
    version, files = None, []
    for line in (ROOT / TOC_NAME).read_text().splitlines():
        line = line.strip()
        if line.startswith("## Version:"):
            version = line.split(":", 1)[1].strip()
        elif line and not line.startswith("#"):
            files.append(line.replace("\\", "/"))
    return version, files


def on_disk():
    """Every non-test Lua file of the addon: any folder but the non-source ones, and Init.lua."""
    found = (
        p
        for p in ROOT.rglob("*.lua")
        if p.is_file() and p.relative_to(ROOT).parts[0] not in NON_SOURCE and not p.name.endswith(".test.lua")
    )
    return {p.relative_to(ROOT).as_posix() for p in found}


def media():
    """The pictures and fonts the addon draws with: the TOC does not list them, the code names them."""
    found = (p for p in (ROOT / MEDIA).rglob("*") if p.is_file() and p.suffix.lower() in MEDIA_KINDS)
    return sorted(p.relative_to(ROOT).as_posix() for p in found)


def build(out, files):
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name in [TOC_NAME, *sorted(files)]:
            info = zipfile.ZipInfo(f"{FOLDER}/{name}", FIXED_TIME)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, (ROOT / name).read_bytes())


def main():
    version, files = toc()
    if not version or not re.fullmatch(r"\d+\.\d+\.\d+", version):
        sys.exit(f"{TOC_NAME} has no usable version (got {version!r})")
    code = (ROOT / "Core/Namespace/Namespace.service.lua").read_text()
    if f'ns.version = "{version}"' not in code:
        sys.exit(f"Core/Namespace/Namespace.service.lua does not say version {version}: the TOC and the code must agree")
    missing = [f for f in files if not (ROOT / f).is_file()]
    if missing:
        sys.exit(f"{TOC_NAME} lists files that do not exist: {missing}")
    unlisted = sorted(on_disk() - set(files))
    if unlisted:
        sys.exit(f"these files are not in {TOC_NAME}, so the game would never load them: {unlisted}")
    if any(f.endswith(".test.lua") for f in files):
        sys.exit(f"{TOC_NAME} lists a test")

    DIST.mkdir(exist_ok=True)
    versioned = DIST / f"RaidNight-{version}.zip"
    files = files + media()
    build(versioned, files)
    stable = DIST / "RaidNight.zip"
    stable.write_bytes(versioned.read_bytes())

    data = stable.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    meta = {"version": version, "file": stable.name, "sha256": digest, "bytes": len(data)}
    (DIST / "RaidNight.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print(f"{versioned.relative_to(ROOT)}  {len(files) + 1} files  {len(data)} bytes  sha256 {digest}")


if __name__ == "__main__":
    main()

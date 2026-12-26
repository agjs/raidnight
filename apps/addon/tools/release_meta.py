#!/usr/bin/env python3
"""The facts of one addon release, worked out from the tag, the TOC and CHANGELOG.md. No network, only Python.

    python3 tools/release_meta.py tag addon-v0.1.0-beta       # key=value lines for $GITHUB_OUTPUT
    python3 tools/release_meta.py notes addon-v0.1.0          # that version's section of CHANGELOG.md
    python3 tools/release_meta.py metadata addon-v0.1.0       # the JSON CurseForge's upload API takes

A tag is addon-v<version>, optionally followed by -alpha or -beta (and .<number>): addon-v0.2.0-beta.1 is a beta
of 0.2.0. The version must be the one in the TOC, and CHANGELOG.md must have a section for it, or nothing is released.

The metadata fields are CurseForge's: https://support.curseforge.com/en/support/solutions/articles/9000197321
"""
import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOC = ROOT / "RaidNight.toc"
CHANGELOG = ROOT / "CHANGELOG.md"

TAG = re.compile(r"addon-v(\d+\.\d+\.\d+)(?:-(alpha|beta)(?:\.(\d+))?)?")
RELEASE_TYPES = ("alpha", "beta", "release")
CHANGELOG_TYPES = ("text", "html", "markdown")
METADATA_KEYS = {"changelog", "changelogType", "displayName", "gameVersions", "releaseType"}


class ReleaseError(Exception):
    """Something about the release is wrong; the message says what, in words the maintainer can act on."""


@dataclass(frozen=True)
class Release:
    version: str  # 0.2.0, as in the TOC and the zip's name
    release_type: str  # alpha, beta or release
    label: str  # 0.2.0-beta.1: what people see

    @property
    def prerelease(self):
        return self.release_type != "release"


def parse_tag(tag):
    match = TAG.fullmatch(tag or "")
    if not match:
        raise ReleaseError(f"'{tag}' is not a release tag: use addon-v1.2.3, addon-v1.2.3-beta or addon-v1.2.3-alpha.1")
    version, stage, number = match.groups()
    label = version + (f"-{stage}" if stage else "") + (f".{number}" if number else "")
    return Release(version, stage or "release", label)


def toc_fields(text):
    """{"Version": "0.1.0", "Interface": "16001, 16002", ...} from the TOC's `## Key: value` lines."""
    fields = {}
    for line in text.splitlines():
        match = re.fullmatch(r"##\s*([^:]+?)\s*:\s*(.*?)\s*", line)
        if match:
            fields.setdefault(match[1], match[2])
    return fields


def interface_versions(toc_text):
    """["1.60.1", "1.61.0"] from `## Interface: 16001, 16100`: the last two digits are the patch, the two before the minor."""
    numbers = re.findall(r"\d+", toc_fields(toc_text).get("Interface", ""))
    if not numbers:
        raise ReleaseError("the TOC has no '## Interface:' line with a number")
    out = []
    for number in numbers:
        value = int(number)
        if value < 10000:
            raise ReleaseError(f"interface number {number} is too short to be a client version")
        name = f"{value // 10000}.{value // 100 % 100}.{value % 100}"
        if name not in out:
            out.append(name)
    return out


def changelog_section(text, version):
    """The body under `## [version] - date` (or `## version`), up to the next `## ` heading, without link definitions."""
    heading = re.compile(rf"^## \[?{re.escape(version)}\]?(?:[ \t].*)?$", re.M)
    match = heading.search(text)
    if not match:
        raise ReleaseError(f"CHANGELOG.md has no section for {version}: add '## [{version}] - <date>' and what changed")
    rest = text[match.end():]
    following = re.search(r"^## ", rest, re.M)
    body = rest[: following.start()] if following else rest
    body = "\n".join(line for line in body.splitlines() if not re.match(r"\[[^\]]+\]:\s+\S+", line)).strip()
    if not body:
        raise ReleaseError(f"the CHANGELOG.md section for {version} is empty")
    return body


def build_metadata(release, changelog, game_version_ids):
    return {
        "changelog": changelog,
        "changelogType": "markdown",
        "displayName": f"Raid Night {release.label}",
        "gameVersions": list(game_version_ids),
        "releaseType": release.release_type,
    }


def validate_metadata(meta, for_upload=True):
    """Raises ReleaseError unless `meta` is what the upload API accepts. A dry run without a token has no ids yet."""
    if not isinstance(meta, dict) or set(meta) != METADATA_KEYS:
        raise ReleaseError(f"metadata must have exactly the fields {sorted(METADATA_KEYS)}")
    for key in ("changelog", "displayName"):
        if not isinstance(meta[key], str) or not meta[key].strip():
            raise ReleaseError(f"metadata.{key} must be text and not empty")
    if meta["changelogType"] not in CHANGELOG_TYPES:
        raise ReleaseError(f"metadata.changelogType must be one of {CHANGELOG_TYPES}")
    if meta["releaseType"] not in RELEASE_TYPES:
        raise ReleaseError(f"metadata.releaseType must be one of {RELEASE_TYPES}")
    ids = meta["gameVersions"]
    if not isinstance(ids, list) or any(type(i) is not int or i <= 0 for i in ids) or len(set(ids)) != len(ids):
        raise ReleaseError("metadata.gameVersions must be a list of different CurseForge game version ids (numbers)")
    if for_upload and not ids:
        raise ReleaseError("metadata.gameVersions is empty: CurseForge would not know which client the file is for")
    json.loads(json.dumps(meta))
    return meta


def release_for(tag, toc_text):
    """The release a tag names, after checking that the TOC carries the same version."""
    release = parse_tag(tag)
    toc_version = toc_fields(toc_text).get("Version")
    if toc_version != release.version:
        raise ReleaseError(f"tag {tag} names version {release.version}, but the TOC says {toc_version}")
    return release


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("what", choices=["tag", "notes", "metadata"])
    parser.add_argument("tag", help="the release tag, e.g. addon-v0.1.0")
    parser.add_argument("--game-version-id", type=int, action="append", default=[], help="repeat for each id")
    args = parser.parse_args(argv)
    try:
        release = release_for(args.tag, TOC.read_text(encoding="utf-8"))
        notes = changelog_section(CHANGELOG.read_text(encoding="utf-8"), release.version)
        if args.what == "tag":
            print(f"version={release.version}")
            print(f"release_type={release.release_type}")
            print(f"label={release.label}")
            print(f"prerelease={'true' if release.prerelease else 'false'}")
        elif args.what == "notes":
            print(notes)
        else:
            meta = build_metadata(release, notes, args.game_version_id)
            print(json.dumps(validate_metadata(meta, for_upload=bool(args.game_version_id)), indent=2))
    except ReleaseError as error:
        sys.exit(f"release: {error}")


if __name__ == "__main__":
    main()

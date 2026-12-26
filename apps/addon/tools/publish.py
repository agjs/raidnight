#!/usr/bin/env python3
"""Uploads the addon's zip to CurseForge. Run by the release workflow; needs nothing but Python.

    CF_API_KEY=... python3 tools/publish.py --tag addon-v0.1.0 --zip dist/RaidNight-0.1.0.zip --project 123456
    python3 tools/publish.py --tag addon-v0.1.0 --zip dist/RaidNight-0.1.0.zip --dry-run

It asks CurseForge for its list of game versions, finds the ones the TOC's Interface line names (16001 is client
1.60.1), and uploads the zip marked for them. The token is read from the environment and never printed.
With --dry-run it uploads nothing: it checks the zip and prints the metadata it would send. With a token the dry run
also looks the game version ids up (a read), so a missing game version shows before a real release.

CurseForge's upload API: https://support.curseforge.com/en/support/solutions/articles/9000197321
What tools/release_meta.py decides (tag, release type, changelog, metadata) is decided there, and tested there.
"""
import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
import uuid
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import release_meta  # noqa: E402
from release_meta import ReleaseError  # noqa: E402

API = "https://wow.curseforge.com/api"
FOLDER = "RaidNight"


def pick_game_versions(available, wanted):
    """The ids of CurseForge's game versions whose names are in `wanted`, and the wanted names it does not list."""
    by_name = {}
    for version in available:
        by_name.setdefault(version["name"], []).append(version["id"])
    ids = []
    for name in wanted:
        for found in by_name.get(name, []):
            if found not in ids:
                ids.append(found)
    return ids, [name for name in dict.fromkeys(wanted) if name not in by_name]


def check_zip(path, version):
    """The zip must be the one for this version: one top folder, RaidNight/, whose TOC says the version."""
    if path.name != f"{FOLDER}-{version}.zip" or not path.is_file():
        raise ReleaseError(f"{path} is not an existing {FOLDER}-{version}.zip")
    with zipfile.ZipFile(path) as archive:
        names = archive.namelist()
        outside = [name for name in names if not name.startswith(f"{FOLDER}/")]
        if outside or f"{FOLDER}/{FOLDER}.toc" not in names:
            raise ReleaseError(f"{path.name} must hold one folder, {FOLDER}/, with {FOLDER}.toc in it")
        toc_text = archive.read(f"{FOLDER}/{FOLDER}.toc").decode("utf-8")
    if release_meta.toc_fields(toc_text).get("Version") != version:
        raise ReleaseError(f"the TOC inside {path.name} does not say version {version}")
    return toc_text


def check_project(toc_text, project):
    """The TOC may name the CurseForge project (X-Curse-Project-ID); when it does, it must be the one uploaded to."""
    in_toc = release_meta.toc_fields(toc_text).get("X-Curse-Project-ID")
    if in_toc and project and in_toc != project:
        raise ReleaseError(f"the TOC's X-Curse-Project-ID is {in_toc}, but the upload is for project {project}")
    return in_toc


def request(url, token, data=None, content_type=None):
    headers = {"X-Api-Token": token, "User-Agent": "raid-night-addon-release", "Accept": "application/json"}
    if content_type:
        headers["Content-Type"] = content_type
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers), timeout=120) as res:
            return json.loads(res.read().decode())
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")[:500]
        raise ReleaseError(f"CurseForge answered {error.code} for {url}: {detail}") from None
    except (urllib.error.URLError, TimeoutError, ValueError) as error:
        raise ReleaseError(f"could not use {url}: {error}") from None


def multipart(fields):
    """A multipart/form-data body. Each field is (filename or None, bytes, content type or None)."""
    boundary = uuid.uuid4().hex
    parts = []
    for name, (filename, content, kind) in fields.items():
        head = f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"'
        head += f'; filename="{filename}"' if filename else ""
        head += f"\r\nContent-Type: {kind}" if kind else ""
        parts.append(head.encode() + b"\r\n\r\n" + content + b"\r\n")
    return b"".join(parts) + f"--{boundary}--\r\n".encode(), f"multipart/form-data; boundary={boundary}"


def game_version_ids(token, wanted):
    ids, unknown = pick_game_versions(request(f"{API}/game/versions", token), wanted)
    if unknown:
        print(f"::warning::CurseForge does not list these game versions, so the file is not marked for them: {unknown}")
    if not ids:
        raise ReleaseError(f"CurseForge lists none of the game versions {wanted}: nothing to mark the file for")
    return ids


def show(args, wanted, meta):
    print(json.dumps({"dry run": True, "file": args.zip.name, "game versions wanted": wanted, "metadata": meta}, indent=2))


def run(args, token):
    release = release_meta.release_for(args.tag, release_meta.TOC.read_text(encoding="utf-8"))
    toc_text = check_zip(args.zip, release.version)
    if args.project and not re.fullmatch(r"\d+", args.project):
        raise ReleaseError("the project id must be a number")
    if not check_project(toc_text, args.project):
        print("::notice::the TOC has no X-Curse-Project-ID line yet; add it once the CurseForge project exists")
    wanted = release_meta.interface_versions(toc_text)
    notes = release_meta.changelog_section(release_meta.CHANGELOG.read_text(encoding="utf-8"), release.version)

    if args.dry_run and not token:
        show(args, wanted, release_meta.validate_metadata(release_meta.build_metadata(release, notes, []), for_upload=False))
        print("No CF_API_KEY: the game version ids were not looked up.")
        return
    if not token:
        raise ReleaseError("CF_API_KEY is not set")
    meta = release_meta.validate_metadata(release_meta.build_metadata(release, notes, game_version_ids(token, wanted)))
    if args.dry_run:
        show(args, wanted, meta)
        return
    if not args.project:
        raise ReleaseError("--project is needed to upload")
    body, content_type = multipart({
        "metadata": (None, json.dumps(meta).encode(), None),
        "file": (args.zip.name, args.zip.read_bytes(), "application/zip"),
    })
    result = request(f"{API}/projects/{args.project}/upload-file", token, body, content_type)
    print(f"uploaded {args.zip.name} to CurseForge project {args.project} as {meta['releaseType']}: file {result.get('id')}")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--tag", required=True, help="the release tag, e.g. addon-v0.1.0 or addon-v0.2.0-beta")
    parser.add_argument("--zip", required=True, type=Path)
    parser.add_argument("--project", default="", help="the CurseForge project id; needed unless --dry-run")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args(argv)
    try:
        run(args, os.environ.get("CF_API_KEY", ""))
    except ReleaseError as error:
        sys.exit(f"publish: {error}")


if __name__ == "__main__":
    main()

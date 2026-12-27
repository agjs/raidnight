# Releasing the addon

A merge to `main` that changes the addon releases it. Nobody tags by hand.

1. In the pull request, set the new version in `RaidNight.toc` and `Core/Namespace/Namespace.service.lua`, and add
   its section to `CHANGELOG.md` as `## [<version>] - <date>`, written for players: it becomes the release notes.
   CI fails a pull request that changes what the addon ships and keeps a version that is released already.
2. `./check.sh` from `apps/addon/`.
3. Merge.

The `addon-release` workflow checks everything again, builds the zip, tags the commit `addon-v<version>`, and attaches
the zip with its sha256 checksum and the changelog section to a GitHub release. It uploads the same zip to CurseForge
when the repository has the project id and the token (below); without them it says so and the GitHub release still
happens.

To rehearse without publishing: on GitHub, Actions, addon-release, Run workflow, with dry run on. Locally:
`python3 tools/publish.py --tag addon-v<version> --zip dist/RaidNight-<version>.zip --dry-run`.

## Publishing on CurseForge, once

The project page's texts, images and the owner's steps are in [curseforge/](curseforge/project-fields.md). In short:

1. Create a World of Warcraft addon project at authors.curseforge.com. Ours is named RaidNight.party. New projects are reviewed by
   CurseForge before they are listed.
2. Create an API token in the author account.
3. In the GitHub repository, in the `publish` environment, add the token as the secret `CF_API_KEY` and the project
   id as the variable `CURSEFORGE_PROJECT_ID` (Settings, then Environments).
4. Add `## X-Curse-Project-ID: <id>` to `RaidNight.toc`.

The release tool reads the TOC's interface numbers (16001 is client 1.60.1) and asks CurseForge for the ids of the
game versions with those names when it runs.

Wago Addons and WoWInterface take the same zip by hand upload; nothing here automates them yet.

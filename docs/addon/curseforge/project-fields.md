# The CurseForge project: what to enter, and what the owner does once

The texts for the project page are in this folder: [summary.txt](summary.txt), [description.md](description.md) and
[images/](images/). The upload itself is automatic; see [releasing](../releasing.md).

## Fields of the "Create Project" form

The form at [authors.curseforge.com](https://authors.curseforge.com) has four steps: Choose Game, General,
Description, License.

| Field | Value |
| --- | --- |
| Game | World of Warcraft |
| Project name | `Raid Night` (the form asks for no class, category, version or game name in the title) |
| Logo | [images/icon-400.png](images/icon-400.png): our own raven mark, 400 x 400 |
| Summary | the one sentence in [summary.txt](summary.txt) (English, at most 250 characters) |
| Class | Addons (fixed) |
| Main category | Boss Encounters |
| Additional categories | Guild, Data Export |
| Allow comments | yes |
| Unlisted project | no |
| Social links | Website `https://raidnight.party`; Source `https://github.com/<owner>/<repo>`; Issues `https://github.com/<owner>/<repo>/issues` |
| Description | paste [description.md](description.md) with the editor set to Markdown, then replace `https://github.com/<owner>/<repo>` in its Links section |
| License | MIT License |

`https://github.com/<owner>/<repo>` stands for the public repository, which does not exist yet. Until it does, leave
the Source and Issues links empty and take the "Source code and issues" line out of the pasted description: a link
that does not open gets a project sent back in review.

Why these categories: the addon is used during boss encounters (who plays each boss, group sorting, loot rolls), it
serves a guild or community, and its report is an export of the night's data. Tooltip and Chat & Communication
describe small parts of it and would mislead someone browsing those lists.

## What the owner does, in order

1. **Create the project.** Sign in at authors.curseforge.com, press Create Project, choose World of Warcraft, and
   fill the form from the table above. Submit it. CurseForge reviews a new project before it is listed.
2. **Add the images.** On the project's Images page upload [images/header-1280x720.png](images/header-1280x720.png)
   and the previews, with the captions from [images/README.md](images/README.md). Replace the previews with real
   screenshots as soon as the addon has run in the game.
3. **Note the project id.** It is the number shown as "Project ID" on the project's page. The upload API's
   documentation says: "The ID of your project will be in the URL when you go to its overview page."
4. **Create an API token.** In the author account, open API Tokens and generate one named for this repository.
   Copy it once; it is not shown again. Never put it in a file, a commit or a chat.
5. **Tell the repository.** On GitHub, in Settings, Secrets and variables, Actions:
   - Variables tab, New repository variable: `CURSEFORGE_PROJECT_ID` = the project id.
   - Secrets tab, New repository secret: `CF_API_KEY` = the token.
   With the GitHub CLI: `gh variable set CURSEFORGE_PROJECT_ID --body <id>` and `gh secret set CF_API_KEY` (it asks
   for the value, so the token stays out of the shell history).
6. **Protect the publish step (optional).** The release jobs run in the `publish` environment. In Settings,
   Environments, `publish`, add yourself as a required reviewer, and a release then waits for your approval.
7. **Name the project in the TOC.** Add `## X-Curse-Project-ID: <id>` under `## X-License` in `apps/addon/RaidNight.toc`.
   The id is public. Addon managers use it to match an installed copy to the project, and the release tool refuses to
   upload when it differs from `CURSEFORGE_PROJECT_ID`.
8. **Rehearse.** On GitHub, Actions, addon-release, Run workflow, with dry run on. The `rehearsal` job asks CurseForge
   for its game versions with the token and prints the metadata it would send. It uploads nothing. If it reports that
   CurseForge lists none of the game versions, see below.
9. **Release.** Merge a pull request that raises the addon's version. The workflow tags the commit, publishes the GitHub release and uploads the same zip to
   CurseForge. The first file is reviewed by CurseForge before players can download it.

## Game versions

The release tool reads `## Interface:` from the TOC (16001 means client 1.60.1) and asks CurseForge's
`/api/game/versions` for the ids of the versions with those names. Nothing is hard-coded. Versions CurseForge does
not list yet are reported and left out; when it lists none of them the upload stops. In that case check on the
project's "Upload file" page what the game version is called there, and compare it with the TOC's interface numbers.

## Blizzard's addon rules

The project must stay inside Blizzard's addon policy, and the page should say nothing that suggests otherwise:

- free, with no paid version, no paid features and no in-game requests for donations or advertising;
- the code is readable, not obfuscated;
- it automates no gameplay: every action in the game follows a click by the leader;
- it puts no undue load on the realm: the plan is sent in pieces, one after the other.

## The project

Created as **RaidNight.party** ("Raid Night" was taken), project ID `1906900`. The ID is in `apps/addon/RaidNight.toc` and goes in the repository variable `CURSEFORGE_PROJECT_ID`.

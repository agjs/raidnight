# Tools

Scripts a maintainer runs by hand to refresh the game data and prepare the painted art. The app never runs them.

## Game data

Each tool fetches its source pages into `data/raw/` (git-ignored), builds one file in `data/seed/`, and checks it.
They use the Python standard library only.

| Tool | Builds | Notes |
| --- | --- | --- |
| `weights.py` | `data/seed/stat-weights.json` | The weight of each stat per spec. Run it first. |
| `loot.py` | `data/seed/loot.json` | Raids, bosses, items and drops, from `data/raids.json` and `data/loot-additions.json`. Run it second. |
| `bis.py` | `data/seed/bis.json` | Best-in-slot lists per spec. Reads the two files above. |
| `consumables.py` | `data/seed/consumables.json` | What each spec brings to a raid, and its enchants. |
| `recipes.py` | `data/seed/recipes.json` | What every crafting recipe makes. |
| `items.py` | `data/seed/item-levels.json` | The item level, quality and inventory type of gear items, for the gear score. Pinned to one client build; reads what `bis.py` fetched, `loot.json` and the hand-kept `data/item-level-additions.json`. |

```sh
python3 tools/loot.py all       # fetch, build, check
python3 tools/loot.py check     # exits 1 on a real problem, prints notes for known gaps
bun run db:seed                 # load the rebuilt files into the local database
```

Every tool takes `fetch`, `build` and `all`; all but `weights.py` also take `check`. The header of each file lists
its commands. `items.py` also takes `latest` (the newest client build there is) and `sample` (the sample characters'
worn gear for the development seed).

## Art

The source paintings live in `art/`, which is local and git-ignored. These tools turn them into the files the app
and the README show.

| Tool | What it does | Needs |
| --- | --- | --- |
| `art/generate.sh` | Generates or edits a painting from a prompt in `art/prompts/`. | The Codex CLI |
| `art/hero.py` | Cuts a heading painting to the shape every page heading uses. | Pillow |
| `art/icons.py` | Turns a painted icon sheet into a sheet with a see-through ground. | Pillow |
| `art/compose-readme-banner.py` | Builds the banner, logo and social preview in `docs/assets/`. | Node, `playwright-core` |

## See also

- [Tools](../docs/maintainers/tools.md): the maintainer's notes, with full command lines
- [Data](../docs/maintainers/data.md): what each data file is and its known gaps
- [The data folder](../data/README.md)

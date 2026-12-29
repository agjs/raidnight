# Tools

The hand-run tools in `tools/`: what each one builds and how to run it.

- `python3 tools/loot.py all` fetches, builds and checks the loot data (standard library only).
  `check` exits 1 on a real problem and prints notes for known gaps. `build` merges `data/loot-additions.json`, the
  hand-kept drops the source lacks, so a new fetch never loses them. `python3 tools/loot_test.py` tests the build.
- `tools/weights.py`, `tools/bis.py`, `tools/consumables.py` and `tools/recipes.py` build the other files in
  `data/seed/` the same way (`fetch`, then `build`; the header of each file lists its commands). Run `weights.py` and
  `loot.py` first: the others read their output. See [data](data.md).
- `python3 tools/items.py all` builds `data/seed/item-levels.json`, the item levels the gear score reads, from the
  game client's item tables for the build named in the tool, the pages `tools/bis.py` fetched, `loot.json` and the
  reviewed additions in `data/item-level-additions.json`. Run
  `bis.py fetch` and `loot.py` first. For a new client build: `python3 tools/items.py latest`, change `BUILD` in the
  tool, run `all`, then restart the server, which works every stored gear score out again. `sample` (part of `all`)
  rewrites the worn gear of the development seed's sample characters.
- `python3 tools/art/hero.py art/bg/<name>.png apps/ui/public/<name>.jpg` turns a heading painting into
  the picture `PageHero` shows: cut to its painted area and to one shape, so every heading looks the same.
  Needs Pillow.
- `python3 tools/art/icons.py art/ui/<sheet>.png apps/ui/public/<sheet>.png [width]` turns a painted icon sheet into
  the picture the app shows, with the dark ground made see-through. Needs Pillow.
- `python3 tools/art/compose-readme-banner.py` builds `docs/assets/readme-banner.png`, `logo.png` and
  `social-preview.png` from `docs/assets/readme-hero.png` and the app's sigil. Needs Node and `playwright-core`.
- Art: `art/` is local and git-ignored and holds the source paintings. Art generation: `tools/art/generate.sh` and the prompts in `tools/art/prompts/`. The tools in
  `tools/` run by hand; they are not part of the app's build.

# Tools

The hand-run tools in `tools/`: what each one builds and how to run it.

- `python3 tools/loot.py all` fetches, builds and checks the loot data (standard library only).
  `check` exits 1 on a real problem and prints notes for known gaps.
- `tools/weights.py`, `tools/bis.py`, `tools/consumables.py` and `tools/recipes.py` build the other files in
  `data/seed/` the same way (`fetch`, then `build`; the header of each file lists its commands). Run `weights.py` and
  `loot.py` first: the others read their output. See [data](data.md).
- `python3 tools/art/hero.py art/bg/<name>.png apps/ui/public/<name>.jpg` turns a heading painting into
  the picture `PageHero` shows: cut to its painted area and to one shape, so every heading looks the same.
  Needs Pillow.
- `python3 tools/art/icons.py art/ui/<sheet>.png apps/ui/public/<sheet>.png [width]` turns a painted icon sheet into
  the picture the app shows, with the dark ground made see-through. Needs Pillow.
- `python3 tools/art/compose-readme-banner.py` builds `docs/assets/readme-banner.png`, `logo.png` and
  `social-preview.png` from `docs/assets/readme-hero.png` and the app's sigil. Needs Node and `playwright-core`.
- Art: `art/` is local and git-ignored and holds the source paintings. Art generation: `tools/art/generate.sh` and the prompts in `tools/art/prompts/`. The tools in
  `tools/` run by hand; they are not part of the app's build.

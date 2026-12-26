# Data

What each file in `data/` is, and which ones are built and never edited.

- `data/raids.json`: hand-kept list of supported raids, sizes and boss order. Edit by hand.
- `data/raw/`: fetched source pages, kept locally and git-ignored. Never edit; re-fetch with the tools.
- `data/seed/loot.json`: built from the two above by `tools/loot.py`. What the database is seeded from. Never edit; rebuild.
- `data/seed/stat-weights.json`: the weight of each stat per spec, built by `tools/weights.py`. Never edit; rebuild.
- `data/seed/bis.json`: best-in-slot lists per spec, built by `tools/bis.py`. Never edit; rebuild.
- `data/seed/consumables.json`: what each spec brings to a raid and its enchants, built by
  `tools/consumables.py` (the enchants come from the pages `tools/bis.py` fetched). Never edit; rebuild.
- `data/seed/recipes.json`: what every crafting recipe makes, built by `tools/recipes.py`. Never edit; rebuild.

## Known gaps and assumptions

- Which classes can use an item is worked out from armour and weapon type using Classic rules. This
  assumes Forever kept those rules.
- Tier tokens and class-only items have no class list from the source. `check` lists them.
- Some bosses have no loot listed yet, and Hyjal Summit has items the source cannot tie to a boss.

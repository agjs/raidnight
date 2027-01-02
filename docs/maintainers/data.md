# Data

What each file in `data/` is, and which ones are built and never edited.

- `data/raids.json`: hand-kept list of supported raids, sizes and boss order. Edit by hand.
- `data/item-level-additions.json`: hand-kept list of worn gear that none of the item table's sources describes. Each
  entry gives the level, the quality, what the item is, how the level was established and when it was reviewed.
  `tools/items.py` merges it last; a source that knows the item wins, and `check` fails if they disagree.
- `data/loot-additions.json`: the drops the loot source lacks, because it lists gear only: quest items, bags, mounts,
  recipes, materials, what the trash drops, and gear it misses. One entry per item with the boss or group it drops
  from, where the fact comes from and how sure it is. Edit by hand; `tools/loot.py` merges it on every build. Its
  `not_loot` list names what a raid's report may call loot that no boss drops (what an enchanter makes of gear).
- `data/raw/`: fetched source pages, kept locally and git-ignored. Never edit; re-fetch with the tools.
- `data/seed/loot.json`: built from the three above by `tools/loot.py`. What the database is seeded from. Never edit; rebuild.
- `data/seed/stat-weights.json`: the weight of each stat per spec, built by `tools/weights.py`. Never edit; rebuild.
- `data/seed/bis.json`: best-in-slot lists per spec, built by `tools/bis.py`. Never edit; rebuild.
- `data/seed/consumables.json`: what each spec brings to a raid and its enchants, built by
  `tools/consumables.py` (the enchants come from the pages `tools/bis.py` fetched). Never edit; rebuild.
- `data/seed/recipes.json`: what every crafting recipe makes, built by `tools/recipes.py`. Never edit; rebuild.
- `data/seed/item-levels.json`: the item level, quality and inventory type of every gear item we can name, by item
  id, built by `tools/items.py` for one named client build (the `build` field). The server reads it from the file
  when it scores gear; it is not loaded into the database. Never edit; rebuild.

## Known gaps and assumptions

- Which classes can use an item is worked out from armour and weapon type using Classic rules. This
  assumes Forever kept those rules. One known difference is built in: druids can use polearms.
- Tier tokens and class-only items have no class list from the source. `check` lists them.
- The item table holds about 10,400 gear items of roughly 15,800: the client's base tables lack the items the game
  server sends on demand, and the two other sources add only the gear they describe. An old quest or world item a
  player wears may be missing; the score then counts it as the average of their other items, and the server logs its
  id (`gear_scores.unknown_items`). Never fill the gap from the older game's tables: about one level-50+ item in
  forty has another level there. A logged item goes into `data/item-level-additions.json` only when its level can be
  established from the tool's sources (for example a set piece whose slot has one level in every sibling set).
- The loot source lists gear only. Everything else a raid drops is in `data/loot-additions.json`, and only what a
  source names: the origin of most of the 28 epic recipes for crafted raid gear is not published yet, so three are
  listed. When a raid's report records an item the table lacks, the server keeps it for that raid and logs
  `loot.seen_in_raid` with the item ids; add those to `data/loot-additions.json` and rebuild.
- An item that is not gear has its kind in place of a slot (bag, quest, mount, recipe, material, other) and no stats.
- `other_drops` holds what belongs to no one boss: `Any boss` and `Trash`. The app lists them after the bosses.

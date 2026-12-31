# Game data

The raids, bosses, items and recipes the planner knows. The app reads them from its own database, never from an outside service.

| File | What it holds | How it changes |
| --- | --- | --- |
| `raids.json` | The supported raids, their sizes and the boss order. | Edited by hand. |
| `item-level-additions.json` | Worn gear no source describes: its level, quality and how the level was established. | Edited by hand, after review. |
| `loot-additions.json` | The drops the loot source lacks (quest items, bags, mounts, recipes, trash drops), each with its source. | Edited by hand. |
| `seed/loot.json` | Items and which boss or group drops them, gear or not. | Built by `tools/loot.py`. |
| `seed/stat-weights.json` | The weight of each stat per spec, for gear score. | Built by `tools/weights.py`. |
| `seed/bis.json` | Best-in-slot lists per spec. | Built by `tools/bis.py`. |
| `seed/consumables.json` | What each spec brings to a raid, and its enchants. | Built by `tools/consumables.py`. |
| `seed/recipes.json` | What every crafting recipe makes. | Built by `tools/recipes.py`. |
| `seed/item-levels.json` | The item level, quality and inventory type of gear items, by item id, for one named client build. | Built by `tools/items.py`, which adds `item-level-additions.json` last. |

Never edit a file in `seed/` by hand. Change the tool or `raids.json`, then rebuild.

## Load it

```sh
bun run db:seed     # from the repository root: loads everything here into the database
```

The container image includes this folder, and the app loads it when it starts. `seed/item-levels.json` is not loaded
into the database: the server reads the file itself when it scores a character's gear.

Each built file names where its facts come from in its own `source` field.

## See also

- [Data](../docs/maintainers/data.md): known gaps and assumptions
- [The tools that build these files](../tools/README.md)

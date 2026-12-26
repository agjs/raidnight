# Game data

The raids, bosses, items and recipes the planner knows. The app reads them from its own database, never from an outside service.

| File | What it holds | How it changes |
| --- | --- | --- |
| `raids.json` | The supported raids, their sizes and the boss order. | Edited by hand. |
| `seed/loot.json` | Items and which boss drops them. | Built by `tools/loot.py`. |
| `seed/stat-weights.json` | The weight of each stat per spec, for gear score. | Built by `tools/weights.py`. |
| `seed/bis.json` | Best-in-slot lists per spec. | Built by `tools/bis.py`. |
| `seed/consumables.json` | What each spec brings to a raid, and its enchants. | Built by `tools/consumables.py`. |
| `seed/recipes.json` | What every crafting recipe makes. | Built by `tools/recipes.py`. |

Never edit a file in `seed/` by hand. Change the tool or `raids.json`, then rebuild.

## Load it

```sh
bun run db:seed     # from the repository root: loads everything here into the database
```

The container image includes this folder, and the app loads it when it starts.

## See also

- [Data](../docs/maintainers/data.md): known gaps and assumptions
- [The tools that build these files](../tools/README.md)

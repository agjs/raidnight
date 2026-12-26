import type { ICatalogBody, ICatalogRaid } from "@/lib/catalog/Catalog.types";
import type { ISpec } from "@/lib/game/Game.types";
import { classOf } from "@/lib/game/Game.utils";
import { roleOfSpec } from "@/lib/game/specs";

/** The catalog as the screens read it: raid details by key, and the specs. */
export function toCatalog(raw: ICatalogBody) {
  return {
    raids: new Map(
      raw.raids.map((r) => [
        r.key,
        {
          name: r.name,
          size: r.size,
          guideUrl: r.guideUrl,
          requires: r.requires
        }
      ])
    ),
    specs: raw.specs.map((x): ISpec => ({
      id: x.id,
      cls: classOf(x.cls),
      name: x.name,
      role: roleOfSpec(x.id)
    }))
  };
}

export function toCatalogRaids(raids: ICatalogBody["raids"]): ICatalogRaid[] {
  return raids.map((r) => ({
    key: r.key,
    name: r.name,
    size: r.size,
    bosses: r.bosses
  }));
}

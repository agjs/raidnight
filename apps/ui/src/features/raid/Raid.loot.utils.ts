import { isText } from "@/lib/format/Text.utils";
import { classOf } from "@/lib/game/Game.utils";
import type {
  IBossLoot,
  IHold,
  IItem,
  ILootSurvey,
  IRaidLoot,
  ISale,
  LootEntry
} from "@/lib/loot/loot.types";

import { QUALITIES } from "@/features/raid/Raid.constants";
import type { IRaidLootBody } from "@/features/raid/Raid.types";

// An item only seen in a raid can have a quality no table told us: it is shown in the plain colour.
const qualityOf = (value: string): IItem["quality"] =>
  QUALITIES.find((quality) => quality === value) ?? "unknown";

/** The lock action the server takes for a reserve lock, from the leader's choice. */
export function lockActionOf(locked: boolean | null): "auto" | "lock" | "open" {
  if (locked === null) {
    return "auto";
  }

  return locked ? "lock" : "open";
}

// A vote still leaves a drop open for reserves. A hold or a decided sale does not.
function canSuggest(item: IRaidLootBody["items"][number]): boolean {
  return (
    item.best &&
    !item.hold &&
    item.sale?.status !== "sold" &&
    item.sale?.status !== "for_sale"
  );
}

export function toRaidLoot(
  raidId: string,
  loot: Pick<IRaidLootBody, "items" | "bestInSlot" | "wornKnown" | "gearReadAt">
): IRaidLoot {
  const reservedBy: Record<number, string[]> = {};
  const holds: Record<number, IHold> = {};
  const sales: Record<number, ISale> = {};
  const byBoss = new Map<number, IBossLoot>();

  for (const i of loot.items) {
    if (i.hold) {
      holds[i.id] = {
        itemId: i.id,
        itemName: i.name,
        playerId: i.hold.characterId,
        heldFor: i.hold.heldFor,
        reason: i.hold.reason,
        setBy: i.hold.setBy
      };
    }

    if (i.sale && i.sale.status !== "rejected") {
      const { buyer, ...rest } = i.sale;

      sales[i.id] = {
        ...rest,
        status: rest.status,
        buyer: buyer ? { playerId: buyer.characterId, name: buyer.name } : null
      };
    }

    const survey: ILootSurvey = {
      canEquip: i.canUse,
      score: i.score,
      tag: i.tag,
      suggested: canSuggest(i),
      bestInSlot: i.bestInSlot
    };
    const entry: LootEntry = {
      id: i.id,
      name: i.name,
      quality: qualityOf(i.quality),
      slot: i.slot,
      type: i.type,
      ilvl: i.ilvl,
      classes: i.classes,
      bind: i.bind,
      set: i.setName,
      stats: i.stats,
      level: i.level,
      upgrade: i.upgrade ?? undefined,
      icon: i.icon,
      link: i.link,
      ...(i.onlyClasses ? { only: i.onlyClasses.map((c) => classOf(c)) } : {}),
      ...(isText(i.uniqueEquipped) ? { unique: i.uniqueEquipped } : {}),
      ...(i.fromBoss ? {} : { fromGroup: true as const }),
      ...(i.seen ? { seen: true as const } : {}),
      ...survey
    };

    reservedBy[i.id] = i.reservedBy;
    const index = i.bossPosition - 1;
    const boss = byBoss.get(index) ?? {
      bossIndex: index,
      bossName: i.bossName,
      items: []
    };

    boss.items.push(entry);
    byBoss.set(index, boss);
  }

  return {
    raidId,
    bosses: [...byBoss.values()].sort((a, b) => a.bossIndex - b.bossIndex),
    reservedBy,
    holds,
    sales,
    bestInSlot: loot.bestInSlot,
    gearReadAt: loot.gearReadAt ?? undefined,
    wornKnown: loot.wornKnown
  };
}

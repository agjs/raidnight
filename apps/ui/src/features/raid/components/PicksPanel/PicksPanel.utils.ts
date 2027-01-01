import type { IRaidLoot, LootEntry } from "@/lib/loot/loot.types";
import type {
  IRaidInfo,
  IRaidPlan,
  IReserveState
} from "@/lib/raid/Raid.types";
import { countedOnce } from "@/lib/raid/reserves";
import { longDate, shortDate } from "@/lib/time/dates";

import type {
  IPicksCardRow,
  PicksCardFoot
} from "@/features/raid/components/PicksCard/index";
import {
  COPY,
  SUGGESTION_COUNT
} from "@/features/raid/components/PicksPanel/PicksPanel.constants";

/** " · Nyx too" after the boss name, when others reserved the item. */
function wantedBy(loot: IRaidLoot | undefined, itemId: number): string {
  const names = loot?.reservedBy[itemId] ?? [];

  if (names.length === 0) {
    return "";
  }

  const who =
    names.length === 1 ? names.join("") : `${String(names.length)} others`;

  return ` · ${who} too`;
}

export function pickedRows(
  loot: IRaidLoot | undefined,
  picks: number[]
): IPicksCardRow[] {
  const bosses = loot?.bosses ?? [];

  // a double reserve lists its item twice: it is one row here, marked as two
  return countedOnce(picks, (id) => id).flatMap(({ entry: id, times }) => {
    for (const boss of bosses) {
      const item = boss.items.find((entry) => entry.id === id);

      if (item !== undefined) {
        return [
          {
            item,
            bossName: boss.bossName,
            wantedBy: wantedBy(loot, id),
            times
          }
        ];
      }
    }

    return [];
  });
}

function isWorthSuggesting(
  entry: LootEntry,
  loot: IRaidLoot,
  picks: number[]
): boolean {
  if (!entry.canEquip || !entry.suggested || picks.includes(entry.id)) {
    return false;
  }

  return loot.holds[entry.id] === undefined;
}

function byStrength(
  first: { item: LootEntry },
  second: { item: LootEntry }
): number {
  const byGain =
    (second.item.upgrade?.percent ?? 0) - (first.item.upgrade?.percent ?? 0);

  if (byGain !== 0) {
    return byGain;
  }

  const bestFirst =
    Number(second.item.bestInSlot) - Number(first.item.bestInSlot);

  return bestFirst === 0 ? second.item.score - first.item.score : bestFirst;
}

/**
 * A short list to pick from without opening the loot browser: estimated gains first, then best in slot,
 * from bosses they play.
 */
export function suggestedRows(
  plan: IRaidPlan,
  loot: IRaidLoot | undefined,
  reserves: IReserveState
): IPicksCardRow[] {
  const me = plan.players.find((player) => player.isYou);

  if (me === undefined || loot === undefined) {
    return [];
  }

  if (reserves.locked || reserves.picks.length >= reserves.limit) {
    return [];
  }

  return loot.bosses
    .filter((boss) => me.slots[boss.bossIndex] !== "out")
    .flatMap((boss) =>
      boss.items
        .filter((entry) => isWorthSuggesting(entry, loot, reserves.picks))
        .map((item) => ({
          item,
          bossName: boss.bossName,
          wantedBy: wantedBy(loot, item.id)
        }))
    )
    .sort(byStrength)
    .slice(0, SUGGESTION_COUNT);
}

function reopenedNote(raid: IRaidInfo): string {
  return `${COPY.reopenedBy} ${raid.leaderName} ${COPY.afterStart}`;
}

function lockedNote(raid: IRaidInfo, reserves: IReserveState): string {
  if (reserves.leaderLock === true && !reserves.started) {
    return `${COPY.lockedEarlyBy} ${raid.leaderName}.`;
  }

  return COPY.lockedSinceStart;
}

export function cardFoot(
  raid: IRaidInfo,
  reserves: IReserveState,
  inLootTab: boolean,
  hasPicks: boolean,
  ended = false
): PicksCardFoot {
  // an ended raid's picks are a record: there is no lock left to explain
  if (ended) {
    return { kind: "none" };
  }

  if (reserves.locked) {
    return { kind: "note", note: lockedNote(raid, reserves) };
  }

  if (inLootTab) {
    const note = reserves.started
      ? reopenedNote(raid)
      : `${COPY.locksAtStart} ${longDate(raid.date)}, ${raid.start}.`;

    return { kind: "note", note };
  }

  return {
    kind: "browse",
    linkLabel: hasPicks ? COPY.change : COPY.seeAll,
    note: reserves.started
      ? reopenedNote(raid)
      : `${COPY.openUntil} ${shortDate(raid.date)}, ${raid.start}`
  };
}

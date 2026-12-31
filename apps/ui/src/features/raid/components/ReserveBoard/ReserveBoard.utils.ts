import type { IItem, IRaidLoot } from "@/lib/loot/loot.types";
import { countedOnce, timesMark } from "@/lib/raid/reserves";

import type {
  IBoardItem,
  IBoardPlayer,
  IReserveBoard
} from "@/features/raid/Raid.types";
import {
  formatGold,
  textOrNull
} from "@/features/raid/components/LootRowList/LootItems.utils";
import { COPY } from "@/features/raid/components/ReserveBoard/ReserveBoard.constants";
import type {
  IBoardBossSection,
  IBoardItemView,
  IBoardPlayerRow
} from "@/features/raid/components/ReserveBoard/ReserveBoard.types";

function plural(count: number, word: string): string {
  return `${String(count)} ${word}${count === 1 ? "" : "s"}`;
}

/**
 * The one line above the board: "14 reserves by 9 of 12 players". The players are those in the line-up, and anyone on
 * standby who reserved something all the same.
 */
export function summaryOf(board: IReserveBoard): string {
  const counted = board.players.filter(
    (player) => !player.standby || player.itemIds.length > 0
  );
  const reserves = counted.reduce(
    (sum, player) => sum + player.itemIds.length,
    0
  );
  const picked = counted.filter((player) => player.itemIds.length > 0).length;

  return `${plural(reserves, "reserve")} by ${String(picked)} of ${plural(counted.length, "player")}`;
}

/** Every item the loot knows, by id: what turns a name on the board into one with a tooltip. */
export function itemsById(loot: IRaidLoot | undefined): Map<number, IItem> {
  return new Map(
    (loot?.bosses ?? []).flatMap((boss) =>
      boss.items.map((item) => [item.id, item] as const)
    )
  );
}

function itemView(item: IBoardItem, known: Map<number, IItem>): IBoardItemView {
  return {
    key: String(item.id),
    name: item.name,
    item: known.get(item.id) ?? null,
    bossName: item.bossName
  };
}

/** What the raid does with an item it sells: voting, for sale at a price, or sold and to whom. */
export function saleTextOf(sale: IBoardItem["sale"]): string | null {
  if (sale === null) {
    return null;
  }

  const price = formatGold(sale.price);

  if (sale.status === "voting") {
    return `${COPY.voting}${COPY.separator}${price}`;
  }

  if (sale.status === "for_sale") {
    return `${COPY.forSale}${COPY.separator}${price}`;
  }

  const who =
    sale.buyer === null || sale.buyer === ""
      ? COPY.sold
      : `${COPY.soldTo}${sale.buyer}`;

  return `${who}${COPY.separator}${price}`;
}

/** The board by boss, in boss order: what a leader reads when an item drops. */
export function bossSections(
  board: IReserveBoard,
  known: Map<number, IItem>,
  holds: IRaidLoot["holds"] = {}
): IBoardBossSection[] {
  const bosses = [...new Set(board.items.map((item) => item.bossIndex))].sort(
    (first, second) => first - second
  );

  return bosses.map((bossIndex) => {
    const items = board.items.filter((item) => item.bossIndex === bossIndex);

    const name = items[0]?.bossName ?? "";
    // the trash and what any boss drops are not a numbered boss
    const isGroup = items.some(
      (item) => known.get(item.id)?.fromGroup === true
    );

    return {
      key: String(bossIndex),
      heading: isGroup
        ? name
        : `${String(bossIndex + 1)}${COPY.separator}${name}`,
      rows: items.map((item) => ({
        ...itemView(item, known),
        reservedBy: countedOnce(
          item.reservedBy,
          (person) => person.characterId
        ).map(({ entry, times }) => ({
          ...entry,
          timesText: timesMark(times)
        })),
        heldFor: item.heldFor,
        holdReason: textOrNull(holds[item.id]?.reason),
        saleText: saleTextOf(item.sale)
      }))
    };
  });
}

function playerRow(
  player: IBoardPlayer,
  board: IReserveBoard,
  known: Map<number, IItem>
): IBoardPlayerRow {
  return {
    key: player.characterId,
    characterId: player.characterId,
    name: player.name,
    standby: player.standby,
    items: countedOnce(player.itemIds, (itemId) => itemId).flatMap(
      ({ entry: itemId, times }) => {
        const item = board.items.find((entry) => entry.id === itemId);

        return item === undefined
          ? []
          : [{ ...itemView(item, known), timesText: timesMark(times) }];
      }
    )
  };
}

/** The board by player: those who reserved something, by name, and apart from them those who reserved nothing. */
export function playerRows(
  board: IReserveBoard,
  known: Map<number, IItem>
): { players: IBoardPlayerRow[]; without: IBoardPlayerRow[] } {
  const rows = board.players.map((player) => playerRow(player, board, known));

  return {
    players: rows.filter((row) => row.items.length > 0),
    without: rows.filter((row) => row.items.length === 0)
  };
}

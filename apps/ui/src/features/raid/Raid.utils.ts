import { MARK_FROM_SERVER } from "@/lib/attendance/Attendance.tables";
import type { AttendanceMark } from "@/lib/attendance/Attendance.types";
import { oneOf } from "@/lib/format/Text.utils";
import type { AwardHow } from "@/lib/raid/Raid.types";
import { localDate } from "@/lib/time/dates.local";

import { AWARD_HOWS } from "@/features/raid/Raid.constants";
import type {
  IAddonReportBody,
  IAddonReportView,
  IAwardsBody,
  ILootAward,
  IPastRaids,
  IPastRaidsBody,
  IReserveBoard,
  IReserveBoardBody
} from "@/features/raid/Raid.types";

/** The attendance mark of a server result word. Throws on an unknown word. */
function markOf(result: string): AttendanceMark {
  const mark = MARK_FROM_SERVER[result];

  if (mark === undefined) {
    throw new Error(`unknown attendance result ${result}`);
  }

  return mark;
}

export function toAddonReportView(view: IAddonReportBody): IAddonReportView {
  return {
    ...view,
    attendance: view.attendance.map((a) => ({
      ...a,
      result: markOf(a.result),
      was: a.was === null ? null : (MARK_FROM_SERVER[a.was] ?? null)
    })),
    loot: view.loot.map((l) => ({ ...l, how: awardHowOf(l.how) }))
  };
}

export function toAwards(rows: IAwardsBody): ILootAward[] {
  return rows.map((r) => ({ ...r, how: awardHowOf(r.how) }));
}

export const awardHowOf = (value: string): AwardHow =>
  oneOf(AWARD_HOWS, value, "award");

/** Everyone's reserves as the screens read them. A sale the raid voted down is not shown. */
export function toReserveBoard(board: IReserveBoardBody): IReserveBoard {
  return {
    locked: board.locked,
    players: board.players.map((player) => ({
      characterId: player.characterId,
      name: player.name,
      standby: player.standby,
      itemIds: player.itemIds
    })),
    items: board.items.map((item) => ({
      id: item.id,
      name: item.name,
      bossIndex: item.bossPosition - 1,
      bossName: item.bossName,
      reservedBy: item.reservedBy.map((who) => ({
        characterId: who.characterId,
        name: who.name
      })),
      heldFor: item.heldFor
        ? { characterId: item.heldFor.characterId, name: item.heldFor.name }
        : null,
      sale:
        item.sale === null || item.sale.status === "rejected"
          ? null
          : {
              status: item.sale.status,
              price: item.sale.price,
              buyer: item.sale.buyer
            }
    }))
  };
}

export function toPastRaids(body: IPastRaidsBody): IPastRaids {
  return {
    total: body.total,
    raids: body.raids.map((raid) => ({
      raidId: raid.raidId,
      name: raid.name,
      date: localDate(new Date(raid.startsAt)),
      lineUp: raid.lineUp,
      played: raid.played,
      mine: raid.mine
    }))
  };
}

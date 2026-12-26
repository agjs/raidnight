import type { IMember } from "@/lib/community/Community.types";
import type { IItem } from "@/lib/loot/loot.types";

import { COPY } from "@/features/raid/components/HoldDialog/HoldDialog.constants";

/** Only players whose class can use the item; an item with no class list is open to everyone. */
export function membersWhoCanUse(members: IMember[], item: IItem): IMember[] {
  if (item.classes.length === 0) {
    return members;
  }

  return members.filter((member) =>
    item.classes.includes(member.cls.toLowerCase())
  );
}

export function membersMatching(members: IMember[], query: string): IMember[] {
  const wanted = query.trim().toLowerCase();

  return members.filter((member) => member.name.toLowerCase().includes(wanted));
}

export function lostReservesText(reservedCount: number): string {
  if (reservedCount === 0) {
    return COPY.nobodyReserved;
  }

  const losers = reservedCount === 1 ? COPY.oneLoses : COPY.manyLose;

  return `${String(reservedCount)} ${losers} ${COPY.theirReserve}`;
}

export function whoIsToldText(confirmed: boolean): string {
  return confirmed ? COPY.everyoneTold : COPY.reserversTold;
}

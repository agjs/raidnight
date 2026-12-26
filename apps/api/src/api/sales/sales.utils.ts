import { type RaidRow } from "../raids";
import { holdsFrozen } from "../../lib/holds/holds";
import { type SaleStatus } from "../../lib/sales/sales.types";
import { nowMs } from "../../lib/time/now";

const SALE_STATUSES: readonly SaleStatus[] = [
  "voting",
  "for_sale",
  "rejected",
  "sold",
];

// Pure: a raid is frozen once it has started, or is over or cancelled; nothing about its sales changes then.
export function frozen(raid: RaidRow, now: number = nowMs()): boolean {
  return (
    holdsFrozen(raid.startsAt.getTime(), now) ||
    raid.status === "done" ||
    raid.status === "cancelled"
  );
}

// Sale rows keep the status as text; this returns the status it names, or undefined for anything else.
export function parseSaleStatus(value: string): SaleStatus | undefined {
  return SALE_STATUSES.find((status) => status === value);
}

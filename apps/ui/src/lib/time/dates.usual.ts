/**
 * The usual times a player is free: one weekday and quarter of an hour per slot.
 */
import type { IUsualSlot } from "@/lib/time/Time.types";

/** One slot as text, to look slots up by: "Tue-1350". */
export function slotKey(slot: IUsualSlot): string {
  return `${slot.day}-${String(slot.minute)}`;
}

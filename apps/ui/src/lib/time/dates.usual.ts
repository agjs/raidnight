/**
 * The usual times a player is free: one weekday and hour per slot.
 */
import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";

export function hasSlot(
  usual: IUsualSlot[],
  day: Weekday,
  hour: number
): boolean {
  return usual.some((slot) => slot.day === day && slot.hour === hour);
}

/** The usual times with one hour switched on or off. */
export function toggleSlot(
  usual: IUsualSlot[],
  slot: IUsualSlot
): IUsualSlot[] {
  if (hasSlot(usual, slot.day, slot.hour)) {
    return usual.filter(
      (current) => !(current.day === slot.day && current.hour === slot.hour)
    );
  }

  return [...usual, slot];
}

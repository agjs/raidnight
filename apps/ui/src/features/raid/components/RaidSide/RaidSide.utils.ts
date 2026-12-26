import type { IRaidPlan } from "@/lib/raid/Raid.types";

/** A boss to ask for, or a plan to ask about, exists only once somebody sits a boss out. */
export function hasSomeoneSittingOut({ players, bench }: IRaidPlan): boolean {
  if (bench.length > 0) {
    return true;
  }

  return players.some((player) => player.slots.includes("out"));
}

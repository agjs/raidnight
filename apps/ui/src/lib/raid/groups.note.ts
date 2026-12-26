import { ROLE_NAME, roleGroup } from "@/lib/game/specs";
import type { IRosterPlayer } from "@/lib/raid/Raid.types";
import { slotAt } from "@/lib/raid/groups.slots";

/** The short note under a player's frame: protected boss, a role they came from, or "you". */
export function noteFor(player: IRosterPlayer, bossIndex: number): string {
  if (player.protectedBoss === bossIndex) {
    return withYou(player, "★ protected");
  }

  const now = slotAt(player, bossIndex);
  const before = bossIndex > 0 ? slotAt(player, bossIndex - 1) : "out";

  if (
    before !== "out" &&
    now !== "out" &&
    roleGroup(before) !== roleGroup(now)
  ) {
    return withYou(player, `was ${ROLE_NAME[before].toLowerCase()}`);
  }

  return withYou(player, "");
}

/** A player's own frame always says "you". Another fact is added to it, never put in its place. */
function withYou(player: IRosterPlayer, note: string): string {
  if (!player.isYou) {
    return note;
  }

  return note === "" ? "you" : `you · ${note}`;
}

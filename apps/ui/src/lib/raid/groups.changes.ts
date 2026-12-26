import { ROLE_NAME, roleGroup } from "@/lib/game/specs";
import type { ILineUpChange, IRosterPlayer } from "@/lib/raid/Raid.types";
import { slotAt } from "@/lib/raid/groups.slots";

/**
 * What changes for each player between the boss before and this one. The same
 * rule as the server's.
 */
export function changesBefore(
  players: IRosterPlayer[],
  bossIndex: number
): ILineUpChange[] {
  // The first boss has no line-up before it.
  if (bossIndex === 0) {
    return [];
  }

  const changes: ILineUpChange[] = [];

  for (const player of players) {
    const change = changeOf(player, bossIndex);

    if (change !== null) {
      changes.push(change);
    }
  }

  return changes;
}

function changeOf(
  player: IRosterPlayer,
  bossIndex: number
): ILineUpChange | null {
  const before = slotAt(player, bossIndex - 1);
  const now = slotAt(player, bossIndex);

  if (before === "out" && now === "out") {
    return null;
  }

  if (before === "out") {
    return lineUpChange(player, "in", "comes in");
  }

  if (now === "out") {
    return lineUpChange(player, "out", "sits out");
  }

  if (roleGroup(before) === roleGroup(now)) {
    return null;
  }

  const text = `${ROLE_NAME[before].toLowerCase()} to ${ROLE_NAME[now].toLowerCase()}`;

  return lineUpChange(player, "switch", text);
}

function lineUpChange(
  player: IRosterPlayer,
  kind: ILineUpChange["kind"],
  text: string
): ILineUpChange {
  return { playerId: player.id, name: player.name, kind, text };
}

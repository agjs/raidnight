import type { BossSlot, IRosterPlayer } from "@/lib/raid/Raid.types";
import { slotAt } from "@/lib/raid/groups.slots";

/** Tank, melee, ranged, healer: the order players are placed in groups. */
const ORDER: BossSlot[] = ["tank", "melee", "ranged", "healer"];

const PARTY_SIZE = 5;

/**
 * Parties of five for one boss. Healers are spread one per party first, then the rest fill the parties in
 * tank, melee, ranged order. Returns the players of each party.
 */
export function buildGroups(
  players: IRosterPlayer[],
  bossIndex: number
): IRosterPlayer[][] {
  const inLine = players
    .filter((player) => slotAt(player, bossIndex) !== "out")
    .sort(
      (a, b) =>
        ORDER.indexOf(slotAt(a, bossIndex)) -
        ORDER.indexOf(slotAt(b, bossIndex))
    );

  if (inLine.length === 0) {
    return [];
  }

  const count = Math.ceil(inLine.length / PARTY_SIZE);
  const groups: IRosterPlayer[][] = Array.from({ length: count }, () => []);

  const healers = inLine.filter(
    (player) => slotAt(player, bossIndex) === "healer"
  );

  for (const [index, healer] of healers.entries()) {
    groups[index % count]?.push(healer);
  }

  const others = inLine.filter(
    (player) => slotAt(player, bossIndex) !== "healer"
  );
  let groupIndex = 0;

  for (const player of others) {
    while (partyLength(groups[groupIndex]) >= PARTY_SIZE) {
      groupIndex++;
    }

    groups[groupIndex]?.push(player);
  }

  return groups;
}

function partyLength(group: IRosterPlayer[] | undefined): number {
  return group?.length ?? 0;
}
